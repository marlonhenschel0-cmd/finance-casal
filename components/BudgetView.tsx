
import React, { useState, useRef } from 'react';
import { AppState, BudgetEntry, MonthData, CategoryStructure } from '../types';
import { MONTHS } from '../constants';
import { SmartInput } from './SmartInput';
import { formatCurrency, formatCompact } from '../utils';
import { GoogleGenAI } from "@google/genai";
import { 
  Calendar, ChevronRight, ChevronDown, 
  Landmark, Sparkles, CalendarDays, 
  TrendingDown, Wallet, ArrowUpCircle, 
  ArrowDownCircle, UserCircle2, Settings2,
  Plus, Trash2, Edit3, X, Check,
  FileUp, Loader2, AlertCircle, FileText,
  User, Layers, TableProperties, Sheet,
  Calculator, UserEdit
} from 'lucide-react';

interface ExtractedTransaction {
  id: string;
  date: string;
  description: string;
  amount: number;
  category: string;
  selectedPerson: 'person1' | 'person2';
}

interface ExtractedAnnualGoal {
  category: string;
  item: string;
  month: string;
  value: number;
}

interface BudgetViewProps {
  state: AppState;
  currentMonth: string;
  currentYear: string;
  onUpdate: (updatedState: AppState) => void;
  onMonthChange: (month: string) => void;
  onYearChange: (year: string) => void;
}

export const BudgetView: React.FC<BudgetViewProps> = ({ 
  state, 
  currentMonth, 
  currentYear, 
  onUpdate, 
  onMonthChange,
  onYearChange
}) => {
  const [view, setView] = useState<'MONTH' | 'YEAR'>('MONTH');
  const [expandedCategories, setExpandedCategories] = useState<string[]>(state.config.categories.map(c => c.name));
  const [isEditingNames, setIsEditingNames] = useState(false);
  const [editingCategory, setEditingCategory] = useState<{id: string, name: string} | null>(null);
  const [editingItem, setEditingItem] = useState<{catId: string, oldName: string, newName: string} | null>(null);
  
  // Estados para Importação de IA
  const [isImporting, setIsImporting] = useState(false);
  const [isProcessing, setIsProcessing] = useState(false);
  const [isProcessingAnnual, setIsProcessingAnnual] = useState(false);
  const [extractedData, setExtractedData] = useState<ExtractedTransaction[]>([]);
  
  const fileInputRef = useRef<HTMLInputElement>(null);
  const annualFileInputRef = useRef<HTMLInputElement>(null);

  const yearsOptions = Array.from({ length: 8 }, (_, i) => (2023 + i).toString());

  const toggleCategory = (name: string) => {
    setExpandedCategories(prev => 
      prev.includes(name) ? prev.filter(n => n !== name) : [...prev, name]
    );
  };

  const updateConfig = (newConfig: Partial<typeof state.config>) => {
    onUpdate({
      ...state,
      config: { ...state.config, ...newConfig }
    });
  };

  // --- Funções de IA (Gemini) ---

  const handleFileUpload = async (e: React.ChangeEvent<HTMLInputElement>) => {
    const file = e.target.files?.[0];
    if (!file) return;

    setIsProcessing(true);
    try {
      const reader = new FileReader();
      reader.onload = async () => {
        const base64Data = (reader.result as string).split(',')[1];
        await processInvoice(base64Data, file.type);
      };
      reader.readAsDataURL(file);
    } catch (error) {
      console.error("Erro ao ler arquivo:", error);
      alert("Erro ao ler o arquivo selecionado.");
      setIsProcessing(false);
    }
  };

  const processInvoice = async (base64Data: string, mimeType: string) => {
    try {
      const ai = new GoogleGenAI({ apiKey: process.env.API_KEY });
      const prompt = `
        Analise esta fatura de cartão de crédito e extraia os gastos.
        Retorne um JSON puro (sem markdown) no formato: 
        Array de { "date": "string", "description": "string", "amount": number, "category": "string" }.
        
        IMPORTANTE: Tente mapear cada gasto para uma destas categorias existentes: 
        ${state.config.categories.map(c => c.name).join(', ')}.
        Se não encontrar uma correspondência exata, escolha a mais próxima.
      `;

      const response = await ai.models.generateContent({
        model: 'gemini-3-flash-preview',
        contents: [
          {
            parts: [
              { text: prompt },
              { inlineData: { data: base64Data, mimeType } }
            ]
          }
        ],
        config: { responseMimeType: "application/json" }
      });

      const transactions = JSON.parse(response.text || "[]") as any[];
      const mapped = transactions.map((t, idx) => ({
        id: `ext-${Date.now()}-${idx}`,
        date: t.date || '',
        description: t.description || 'Gasto desconhecido',
        amount: Math.abs(t.amount || 0),
        category: state.config.categories.some(c => c.name === t.category) ? t.category : state.config.categories[0].name,
        selectedPerson: 'person1' as const
      }));

      setExtractedData(mapped);
      setIsImporting(true);
    } catch (error) {
      console.error("Erro no processamento IA:", error);
      alert("Não foi possível processar a fatura. Verifique se o arquivo é nítido e tente novamente.");
    } finally {
      setIsProcessing(false);
    }
  };

  const handleAnnualUpload = async (e: React.ChangeEvent<HTMLInputElement>) => {
    const file = e.target.files?.[0];
    if (!file) return;

    setIsProcessingAnnual(true);
    try {
      if (file.type === 'text/csv' || file.name.endsWith('.csv')) {
        const reader = new FileReader();
        reader.onload = async () => {
          const text = reader.result as string;
          await processAnnualSpreadsheet(undefined, undefined, text);
        };
        reader.readAsText(file);
      } else {
        const reader = new FileReader();
        reader.onload = async () => {
          const base64Data = (reader.result as string).split(',')[1];
          await processAnnualSpreadsheet(base64Data, file.type);
        };
        reader.readAsDataURL(file);
      }
    } catch (error) {
      console.error("Erro ao ler planilha:", error);
      setIsProcessingAnnual(false);
    }
  };

  const processAnnualSpreadsheet = async (base64Data?: string, mimeType?: string, textContent?: string) => {
    try {
      const ai = new GoogleGenAI({ apiKey: process.env.API_KEY });
      const prompt = `
        Analise esta planilha de planejamento anual financeiro para o ano de ${currentYear}. 
        Extraia os valores de meta (goal) para cada item de gasto em cada mês do ano.
        Retorne um JSON puro no formato: { "data": [ { "category": "string", "item": "string", "month": "string", "value": number } ] }.
        
        REGRAS DE EXTRAÇÃO:
        1. Use exatamente estes nomes de meses em português: ${MONTHS.join(', ')}.
        2. Tente associar os itens aos existentes no sistema: ${state.config.categories.map(c => `${c.name}: [${c.items.join(', ')}]`).join('; ')}.
      `;

      const parts: any[] = [{ text: prompt }];
      if (base64Data && mimeType) {
        parts.push({ inlineData: { data: base64Data, mimeType } });
      } else if (textContent) {
        parts.push({ text: `CONTEÚDO DO CSV:\n${textContent}` });
      }

      const response = await ai.models.generateContent({
        model: 'gemini-3-flash-preview',
        contents: [{ parts }],
        config: { responseMimeType: "application/json" }
      });

      const extractedResult = JSON.parse(response.text || "{}");
      const extracted = extractedResult.data as ExtractedAnnualGoal[];
      
      if (!extracted || !Array.isArray(extracted)) {
        throw new Error("Formato de resposta da IA inválido.");
      }

      const newState = JSON.parse(JSON.stringify(state)) as AppState;
      if (!newState.years[currentYear]) {
        newState.years[currentYear] = {};
        MONTHS.forEach(m => {
          newState.years[currentYear][m] = {
            receitaMarlon: 0, receitaCleia: 0, receitaExtraMarlon: 0, receitaExtraCleia: 0,
            categories: {}
          };
        });
      }

      let count = 0;
      extracted.forEach(goal => {
        const monthName = MONTHS.find(m => m.toLowerCase() === goal.month.toLowerCase());
        if (monthName) {
          const monthData = newState.years[currentYear][monthName];
          const category = state.config.categories.find(c => c.name.toLowerCase() === goal.category.toLowerCase());
          if (category) {
            const item = category.items.find(i => i.toLowerCase() === goal.item.toLowerCase()) || category.items[0];
            if (!monthData.categories[category.name]) monthData.categories[category.name] = {};
            if (!monthData.categories[category.name][item]) {
              monthData.categories[category.name][item] = { goal: 0, realMarlon: 0, realCleia: 0 };
            }
            monthData.categories[category.name][item].goal = goal.value;
            count++;
          }
        }
      });

      onUpdate(newState);
      alert(`Sucesso! Importamos ${count} metas para o planejamento anual de ${currentYear}.`);
    } catch (error) {
      console.error("Erro no processamento da planilha:", error);
    } finally {
      setIsProcessingAnnual(false);
    }
  };

  const confirmImport = () => {
    const newState = JSON.parse(JSON.stringify(state)) as AppState;
    const monthData = newState.years[currentYear][currentMonth];
    extractedData.forEach(trans => {
      const cat = state.config.categories.find(c => c.name === trans.category);
      if (cat) {
        let itemName = cat.items.find(i => trans.description.toLowerCase().includes(i.toLowerCase())) || cat.items[0] || "Outros";
        if (!monthData.categories[trans.category]) monthData.categories[trans.category] = {};
        if (!monthData.categories[trans.category][itemName]) {
          monthData.categories[trans.category][itemName] = { goal: 0, realMarlon: 0, realCleia: 0 };
        }
        if (trans.selectedPerson === 'person1') {
          monthData.categories[trans.category][itemName].realMarlon += trans.amount;
        } else {
          monthData.categories[trans.category][itemName].realCleia += trans.amount;
        }
      }
    });
    onUpdate(newState);
    setIsImporting(false);
    setExtractedData([]);
  };

  // --- Funções de Gestão de Estrutura ---
  const addCategory = () => {
    const name = prompt("Nome da nova categoria:");
    if (!name) return;
    const newCat: CategoryStructure = { id: `cat-${Date.now()}`, name, items: [] };
    updateConfig({ categories: [...state.config.categories, newCat] });
  };

  const renameCategory = (id: string, newName: string) => {
    const oldName = state.config.categories.find(c => c.id === id)?.name;
    if (!oldName || oldName === newName) return;
    const newCategories = state.config.categories.map(c => c.id === id ? { ...c, name: newName } : c);
    const newState = { ...state, config: { ...state.config, categories: newCategories } };
    Object.keys(newState.years).forEach(y => {
      Object.keys(newState.years[y]).forEach(m => {
        const monthData = newState.years[y][m];
        if (monthData.categories[oldName]) {
          monthData.categories[newName] = monthData.categories[oldName];
          delete monthData.categories[oldName];
        }
      });
    });
    onUpdate(newState);
    setEditingCategory(null);
  };

  const removeCategory = (id: string) => {
    if (!confirm("Tem certeza que deseja excluir esta categoria?")) return;
    const catToRemove = state.config.categories.find(c => c.id === id);
    if (!catToRemove) return;
    const newCategories = state.config.categories.filter(c => c.id !== id);
    const newState = { ...state, config: { ...state.config, categories: newCategories } };
    Object.keys(newState.years).forEach(y => {
      Object.keys(newState.years[y]).forEach(m => {
        if (newState.years[y][m].categories) delete newState.years[y][m].categories[catToRemove.name];
      });
    });
    onUpdate(newState);
  };

  const addItem = (catId: string) => {
    const itemName = prompt("Nome do novo item:");
    if (!itemName) return;
    const newCategories = state.config.categories.map(c => c.id === catId ? { ...c, items: [...c.items, itemName] } : c);
    updateConfig({ categories: newCategories });
  };

  const renameItem = (catId: string, oldName: string, newName: string) => {
    const cat = state.config.categories.find(c => c.id === catId);
    if (!cat) return;
    const newCategories = state.config.categories.map(c => c.id === catId ? { ...c, items: c.items.map(i => i === oldName ? newName : i) } : c);
    const newState = { ...state, config: { ...state.config, categories: newCategories } };
    Object.keys(newState.years).forEach(y => {
      Object.keys(newState.years[y]).forEach(m => {
        const catData = newState.years[y][m].categories[cat.name];
        if (catData && catData[oldName]) {
          catData[newName] = catData[oldName];
          delete catData[oldName];
        }
      });
    });
    onUpdate(newState);
    setEditingItem(null);
  };

  const removeItem = (catId: string, itemName: string) => {
    if (!confirm("Tem certeza que deseja excluir este item?")) return;
    const cat = state.config.categories.find(c => c.id === catId);
    if (!cat) return;
    const newCategories = state.config.categories.map(c => c.id === catId ? { ...c, items: c.items.filter(i => i !== itemName) } : c);
    const newState = { ...state, config: { ...state.config, categories: newCategories } };
    Object.keys(newState.years).forEach(y => {
      Object.keys(newState.years[y]).forEach(m => {
        if (newState.years[y][m].categories[cat.name]) delete newState.years[y][m].categories[cat.name][itemName];
      });
    });
    onUpdate(newState);
  };

  const updateReceita = (field: keyof Omit<MonthData, 'categories'>, value: number) => {
    const newState = { ...state };
    if (!newState.years[currentYear]?.[currentMonth]) return;
    (newState.years[currentYear][currentMonth] as any)[field] = value;
    onUpdate(newState);
  };

  const updateEntry = (category: string, item: string, field: keyof BudgetEntry, value: number) => {
    const newState = { ...state };
    const monthData = newState.years[currentYear][currentMonth];
    if (!monthData.categories[category]) monthData.categories[category] = {};
    if (!monthData.categories[category][item]) {
      monthData.categories[category][item] = { goal: 0, realMarlon: 0, realCleia: 0 };
    }
    monthData.categories[category][item][field] = value;
    onUpdate(newState);
  };

  const monthData = state.years[currentYear]?.[currentMonth] || { 
    receitaMarlon: 0, receitaCleia: 0, receitaExtraMarlon: 0, receitaExtraCleia: 0, categories: {} 
  };

  const totalReceita = monthData.receitaMarlon + monthData.receitaCleia + monthData.receitaExtraMarlon + monthData.receitaExtraCleia;
  let totalDespesas = 0;
  Object.values(monthData.categories).forEach(cat => Object.values(cat).forEach(item => totalDespesas += (item.realMarlon + item.realCleia)));
  const saldoRestante = totalReceita - totalDespesas;

  const getMonthlyTotalGoal = (month: string) => {
    let total = 0;
    const data = state.years[currentYear]?.[month];
    if (data) {
      Object.values(data.categories).forEach(cat => {
        Object.values(cat).forEach(item => { total += item.goal; });
      });
    }
    return total;
  };

  return (
    <div className="space-y-6 relative">
      {/* Botão de Importação IA */}
      {view === 'MONTH' && (
        <div className="fixed bottom-32 right-8 z-40 hidden md:block">
          <input type="file" ref={fileInputRef} className="hidden" accept="image/*,application/pdf" onChange={handleFileUpload} />
          <button 
            onClick={() => fileInputRef.current?.click()}
            disabled={isProcessing}
            className="bg-emerald-800 text-white w-16 h-16 rounded-full shadow-2xl hover:scale-110 transition-all flex items-center justify-center group relative overflow-hidden"
          >
            {isProcessing ? <Loader2 className="w-8 h-8 animate-spin" /> : <FileUp className="w-8 h-8" />}
            <div className="absolute inset-0 bg-white/10 opacity-0 group-hover:opacity-100 transition-opacity" />
          </button>
        </div>
      )}

      <div className="flex flex-col md:flex-row justify-between items-start md:items-center gap-4">
        <div className="flex flex-col sm:flex-row sm:items-center gap-4">
          <div>
            <h2 className="text-3xl font-bold text-emerald-900">Orçamento</h2>
            <p className="text-emerald-600">Gestão personalizada da família.</p>
          </div>
          
          <div className="flex items-center gap-2 bg-emerald-100/50 px-4 py-2 rounded-2xl border border-emerald-100">
            <CalendarDays className="w-4 h-4 text-emerald-700" />
            <span className="text-xs font-bold text-emerald-700 uppercase tracking-tighter">Ano:</span>
            <select value={currentYear} onChange={(e) => onYearChange(e.target.value)} className="bg-transparent text-emerald-900 font-black outline-none cursor-pointer">
              {yearsOptions.map(y => <option key={y} value={y}>{y}</option>)}
            </select>
          </div>
        </div>
        
        <div className="flex items-center gap-4">
          <div className="flex p-1 bg-emerald-100 rounded-2xl">
            <button onClick={() => setView('MONTH')} className={`px-6 py-2 rounded-xl text-sm font-bold transition-all ${view === 'MONTH' ? 'bg-white text-emerald-800 shadow-sm' : 'text-emerald-600 hover:text-emerald-800'}`}>Mensal</button>
            <button onClick={() => setView('YEAR')} className={`px-6 py-2 rounded-xl text-sm font-bold transition-all ${view === 'YEAR' ? 'bg-white text-emerald-800 shadow-sm' : 'text-emerald-600 hover:text-emerald-800'}`}>Plano Anual</button>
          </div>
        </div>
      </div>

      <div className="flex items-center gap-4 overflow-x-auto pb-2 no-scrollbar">
        {MONTHS.map(m => (
          <button key={m} onClick={() => onMonthChange(m)} className={`px-4 py-2 rounded-full whitespace-nowrap text-sm font-semibold transition-all ${currentMonth === m ? 'bg-emerald-800 text-white shadow-lg scale-105' : 'bg-white text-emerald-600 border border-emerald-100 hover:bg-emerald-50'}`}>
            {m}
          </button>
        ))}
      </div>

      {view === 'MONTH' && (
        <div className="space-y-6 animate-in slide-in-from-left-4 duration-300">
          <div className="grid grid-cols-1 md:grid-cols-3 gap-4">
            <div className="glass-card p-6 rounded-[2rem] border-2 border-emerald-100 shadow-sm flex items-center gap-4">
              <div className="bg-emerald-100 p-3 rounded-2xl text-emerald-600"><ArrowUpCircle className="w-6 h-6" /></div>
              <div>
                <p className="text-[10px] font-bold text-emerald-500 uppercase tracking-widest">Receita Total</p>
                <p className="text-xl font-black text-emerald-900">{formatCurrency(totalReceita)}</p>
              </div>
            </div>
            <div className="glass-card p-6 rounded-[2rem] border-2 border-rose-100 shadow-sm flex items-center gap-4">
              <div className="bg-rose-100 p-3 rounded-2xl text-rose-700"><ArrowDownCircle className="w-6 h-6" /></div>
              <div>
                <p className="text-[10px] font-bold text-rose-500 uppercase tracking-widest">Despesas Reais</p>
                <p className="text-xl font-black text-emerald-900">{formatCurrency(totalDespesas)}</p>
              </div>
            </div>
            <div className={`glass-card p-6 rounded-[2rem] border-2 shadow-sm flex items-center gap-4 ${saldoRestante >= 0 ? 'border-emerald-500 bg-emerald-50/30' : 'border-rose-500 bg-rose-50/30'}`}>
              <div className={`p-3 rounded-2xl ${saldoRestante >= 0 ? 'bg-emerald-600 text-white' : 'bg-rose-600 text-white'}`}><Wallet className="w-6 h-6" /></div>
              <div>
                <p className={`text-[10px] font-bold uppercase tracking-widest ${saldoRestante >= 0 ? 'text-emerald-600' : 'text-rose-600'}`}>Saldo Restante</p>
                <p className={`text-xl font-black ${saldoRestante >= 0 ? 'text-emerald-900' : 'text-rose-900'}`}>{formatCurrency(saldoRestante)}</p>
              </div>
            </div>
          </div>

          <div className="glass-card p-8 rounded-[2.5rem] border-2 border-emerald-100 shadow-sm space-y-6">
            <div className="flex justify-between items-center">
              <h3 className="text-sm font-bold text-emerald-800 uppercase tracking-widest flex items-center gap-2">
                <Landmark className="w-4 h-4" /> Detalhes das Receitas
              </h3>
              <button 
                onClick={() => setIsEditingNames(!isEditingNames)}
                className={`flex items-center gap-2 px-3 py-1.5 rounded-xl transition-all ${isEditingNames ? 'bg-emerald-800 text-white shadow-lg' : 'bg-emerald-50 text-emerald-600 hover:bg-emerald-100'}`}
              >
                {isEditingNames ? <Check className="w-4 h-4" /> : <Edit3 className="w-4 h-4" />}
                <span className="text-[10px] font-black uppercase tracking-widest">{isEditingNames ? 'Salvar Nomes' : 'Editar Nomes'}</span>
              </button>
            </div>

            <div className="grid grid-cols-1 md:grid-cols-2 gap-8">
               <div className="space-y-4">
                 <div className="flex items-center gap-3">
                   <div className="w-2 h-2 rounded-full bg-emerald-500" />
                   {isEditingNames ? (
                     <div className="flex-1 relative group">
                        <input 
                          autoFocus
                          value={state.config.person1Name} 
                          onChange={(e) => updateConfig({ person1Name: e.target.value })} 
                          className="w-full bg-white border-2 border-emerald-200 rounded-xl px-4 py-2 text-sm font-black text-emerald-900 outline-none focus:border-emerald-500 transition-all" 
                          placeholder="Nome Pessoa 1"
                        />
                     </div>
                   ) : (
                     <h4 className="text-emerald-800 font-black uppercase text-xs tracking-tighter flex items-center gap-2">
                       {state.config.person1Name}
                     </h4>
                   )}
                 </div>
                 <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
                   <div>
                     <label className="text-[10px] font-bold text-emerald-500 uppercase mb-1 block">Receita Base</label>
                     <SmartInput value={monthData.receitaMarlon} onChange={(v) => updateReceita('receitaMarlon', v)} />
                   </div>
                   <div>
                     <label className="text-[10px] font-bold text-emerald-500 uppercase mb-1 block">Receita Extra</label>
                     <SmartInput value={monthData.receitaExtraMarlon} onChange={(v) => updateReceita('receitaExtraMarlon', v)} />
                   </div>
                 </div>
               </div>
               <div className="space-y-4 border-t md:border-t-0 md:border-l border-emerald-50 pt-4 md:pt-0 md:pl-8">
                 <div className="flex items-center gap-3">
                   <div className="w-2 h-2 rounded-full bg-rose-400" />
                   {isEditingNames ? (
                      <div className="flex-1 relative group">
                        <input 
                          value={state.config.person2Name} 
                          onChange={(e) => updateConfig({ person2Name: e.target.value })} 
                          className="w-full bg-white border-2 border-rose-200 rounded-xl px-4 py-2 text-sm font-black text-rose-900 outline-none focus:border-rose-500 transition-all" 
                          placeholder="Nome Pessoa 2"
                        />
                      </div>
                   ) : (
                     <h4 className="text-rose-800 font-black uppercase text-xs tracking-tighter flex items-center gap-2">
                       {state.config.person2Name}
                     </h4>
                   )}
                 </div>
                 <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
                   <div>
                     <label className="text-[10px] font-bold text-rose-500 uppercase mb-1 block">Receita Base</label>
                     <SmartInput value={monthData.receitaCleia} onChange={(v) => updateReceita('receitaCleia', v)} />
                   </div>
                   <div>
                     <label className="text-[10px] font-bold text-rose-500 uppercase mb-1 block">Receita Extra</label>
                     <SmartInput value={monthData.receitaExtraCleia} onChange={(v) => updateReceita('receitaExtraCleia', v)} />
                   </div>
                 </div>
               </div>
            </div>
          </div>

          <div className="glass-card rounded-[2.5rem] overflow-hidden shadow-sm border border-emerald-50">
            <div className="overflow-x-auto">
              <table className="w-full border-collapse">
                <thead>
                  <tr className="bg-emerald-800 text-white text-left">
                    <th className="p-5 font-bold text-sm uppercase tracking-wider">Categoria / Item</th>
                    <th className="p-5 font-bold text-sm uppercase tracking-wider text-center">Meta</th>
                    <th className="p-5 font-bold text-sm uppercase tracking-wider text-center">
                      {isEditingNames ? (
                        <input 
                          value={state.config.person1Name}
                          onChange={(e) => updateConfig({ person1Name: e.target.value })}
                          className="bg-emerald-700 text-white border-none rounded px-2 py-1 w-24 text-center text-[10px] font-black uppercase outline-none focus:ring-1 focus:ring-white/50"
                        />
                      ) : state.config.person1Name}
                    </th>
                    <th className="p-5 font-bold text-sm uppercase tracking-wider text-center">
                      {isEditingNames ? (
                        <input 
                          value={state.config.person2Name}
                          onChange={(e) => updateConfig({ person2Name: e.target.value })}
                          className="bg-emerald-700 text-white border-none rounded px-2 py-1 w-24 text-center text-[10px] font-black uppercase outline-none focus:ring-1 focus:ring-white/50"
                        />
                      ) : state.config.person2Name}
                    </th>
                    <th className="p-5 font-bold text-sm uppercase tracking-wider text-center">Saldo</th>
                  </tr>
                </thead>
                <tbody>
                  {state.config.categories.map(cat => (
                    <React.Fragment key={cat.id}>
                      <tr className="bg-emerald-50/50 group/row hover:bg-emerald-100/50 transition-colors">
                        <td colSpan={5} className="p-4">
                          <div className="flex items-center justify-between">
                            <div className="flex items-center gap-2 font-bold text-emerald-900 cursor-pointer" onClick={() => toggleCategory(cat.name)}>
                              {expandedCategories.includes(cat.name) ? <ChevronDown className="w-4 h-4" /> : <ChevronRight className="w-4 h-4" />}
                              {editingCategory?.id === cat.id ? (
                                <div className="flex items-center gap-2">
                                  <input autoFocus value={editingCategory.name} onChange={(e) => setEditingCategory({...editingCategory, name: e.target.value})} onKeyDown={(e) => e.key === 'Enter' && renameCategory(cat.id, editingCategory.name)} className="bg-white border-2 border-emerald-500 rounded px-2 py-0.5 text-sm outline-none" />
                                  <button onClick={() => renameCategory(cat.id, editingCategory.name)} className="p-1 bg-emerald-600 text-white rounded hover:bg-emerald-700"><Check className="w-3 h-3"/></button>
                                  <button onClick={() => setEditingCategory(null)} className="p-1 bg-rose-600 text-white rounded hover:bg-rose-700"><X className="w-3 h-3"/></button>
                                </div>
                              ) : cat.name}
                            </div>
                            <div className="flex items-center gap-2 opacity-0 group-hover/row:opacity-100 transition-opacity">
                              <button onClick={() => addItem(cat.id)} className="p-1.5 bg-emerald-100 text-emerald-700 rounded-lg hover:bg-emerald-200" title="Novo Item"><Plus className="w-3.5 h-3.5"/></button>
                              <button onClick={() => setEditingCategory({id: cat.id, name: cat.name})} className="p-1.5 bg-indigo-100 text-indigo-700 rounded-lg hover:bg-indigo-200" title="Editar Nome"><Edit3 className="w-3.5 h-3.5"/></button>
                              <button onClick={() => removeCategory(cat.id)} className="p-1.5 bg-rose-100 text-rose-700 rounded-lg hover:bg-rose-200" title="Excluir Categoria"><Trash2 className="w-3.5 h-3.5"/></button>
                            </div>
                          </div>
                        </td>
                      </tr>
                      {expandedCategories.includes(cat.name) && cat.items.map((item, idx) => {
                        const entry = monthData.categories[cat.name]?.[item] || { goal: 0, realMarlon: 0, realCleia: 0 };
                        const totalReal = entry.realMarlon + entry.realCleia;
                        const saldoItem = entry.goal - totalReal;
                        return (
                          <tr key={`${cat.id}-${item}-${idx}`} className="group border-b border-emerald-50 hover:bg-white/40 transition-colors">
                            <td className="p-4 pl-10 text-emerald-800 font-medium text-sm">
                               <div className="flex items-center justify-between">
                                {editingItem?.catId === cat.id && editingItem.oldName === item ? (
                                  <div className="flex items-center gap-2">
                                    <input autoFocus value={editingItem.newName} onChange={(e) => setEditingItem({...editingItem, newName: e.target.value})} onKeyDown={(e) => e.key === 'Enter' && renameItem(cat.id, item, editingItem.newName)} className="bg-white border-2 border-emerald-500 rounded px-2 py-0.5 text-xs outline-none" />
                                    <button onClick={() => renameItem(cat.id, item, editingItem.newName)} className="p-1 text-emerald-600"><Check className="w-3 h-3"/></button>
                                  </div>
                                ) : (
                                  <span>{item}</span>
                                )}
                                <div className="flex items-center gap-1 opacity-0 group-hover:opacity-100 transition-opacity">
                                  <button onClick={() => setEditingItem({catId: cat.id, oldName: item, newName: item})} className="text-indigo-300 hover:text-indigo-600"><Edit3 className="w-3.5 h-3.5"/></button>
                                  <button onClick={() => removeItem(cat.id, item)} className="text-rose-300 hover:text-rose-600"><Trash2 className="w-3.5 h-3.5"/></button>
                                </div>
                              </div>
                            </td>
                            <td className="p-3 w-40"><SmartInput value={entry.goal} onChange={(val) => updateEntry(cat.name, item, 'goal', val)} /></td>
                            <td className="p-3 w-40"><SmartInput value={entry.realMarlon} onChange={(val) => updateEntry(cat.name, item, 'realMarlon', val)} /></td>
                            <td className="p-3 w-40"><SmartInput value={entry.realCleia} onChange={(val) => updateEntry(cat.name, item, 'realCleia', val)} /></td>
                            <td className="p-3 text-center">
                              <span className={`px-3 py-1 rounded-full text-[11px] font-black min-w-[70px] inline-block ${saldoItem >= 0 ? 'bg-emerald-100 text-emerald-700' : 'bg-rose-100 text-rose-700'}`}>
                                {saldoItem >= 0 ? '+' : ''}{formatCompact(saldoItem)}
                              </span>
                            </td>
                          </tr>
                        );
                      })}
                    </React.Fragment>
                  ))}
                </tbody>
              </table>
            </div>
          </div>
        </div>
      )}

      {view === 'YEAR' && (
        <div className="space-y-6 animate-in slide-in-from-right-4 duration-300">
          <div className="glass-card rounded-[2.5rem] p-4 md:p-8 overflow-hidden shadow-sm bg-white border border-emerald-50">
            <div className="overflow-x-auto">
              <table className="w-full border-collapse">
                <thead>
                  <tr className="border-b border-emerald-100">
                    <th className="p-3 text-left font-bold text-emerald-900 text-xs min-w-[200px] sticky left-0 z-10 bg-white">Item / Categoria</th>
                    {MONTHS.map(m => (
                      <th key={m} className="p-2 text-center font-bold text-emerald-600 text-[10px] uppercase tracking-tighter">{m.substring(0, 3)}</th>
                    ))}
                  </tr>
                </thead>
                <tbody>
                  {state.config.categories.map(cat => (
                    <React.Fragment key={cat.id}>
                      <tr className="bg-emerald-800 text-white">
                        <td className="p-2 font-bold text-[10px] uppercase tracking-widest sticky left-0 z-10 bg-emerald-800">{cat.name}</td>
                        {MONTHS.map(m => <td key={m} className="bg-emerald-800/90" />)}
                      </tr>
                      {cat.items.map((item, idx) => (
                        <tr key={`${cat.id}-${item}-${idx}`} className="border-b border-emerald-50 hover:bg-emerald-50/30 transition-colors">
                          <td className="p-2 pl-4 text-emerald-800 text-[11px] font-semibold sticky left-0 z-10 bg-white">{item}</td>
                          {MONTHS.map(m => {
                            const val = state.years[currentYear]?.[m]?.categories[cat.name]?.[item]?.goal || 0;
                            return (
                              <td key={m} className="p-1 min-w-[65px]">
                                <SmartInput 
                                  value={val} showPrefix={false} placeholder="0" 
                                  onChange={(newVal) => {
                                    const newState = { ...state };
                                    if (!newState.years[currentYear][m].categories[cat.name]) newState.years[currentYear][m].categories[cat.name] = {};
                                    if (!newState.years[currentYear][m].categories[cat.name][item]) newState.years[currentYear][m].categories[cat.name][item] = { goal: 0, realMarlon: 0, realCleia: 0 };
                                    newState.years[currentYear][m].categories[cat.name][item].goal = newVal;
                                    onUpdate(newState);
                                  }} 
                                  className="!p-0 !min-h-0"
                                />
                              </td>
                            );
                          })}
                        </tr>
                      ))}
                    </React.Fragment>
                  ))}
                  <tr className="bg-emerald-50/50 border-t-2 border-emerald-200">
                    <td className="p-4 text-emerald-900 font-black text-xs uppercase tracking-widest sticky left-0 z-10 bg-emerald-50/95 flex items-center gap-2">
                      <Calculator className="w-4 h-4 text-emerald-600" /> Total Mensal
                    </td>
                    {MONTHS.map(m => (
                      <td key={m} className="p-2 text-center">
                        <span className="text-xs font-black text-emerald-800 bg-white px-2 py-1 rounded-lg border border-emerald-100 shadow-sm inline-block min-w-[60px]">
                          {formatCompact(getMonthlyTotalGoal(m))}
                        </span>
                      </td>
                    ))}
                  </tr>
                </tbody>
              </table>
            </div>
          </div>
        </div>
      )}
    </div>
  );
};
