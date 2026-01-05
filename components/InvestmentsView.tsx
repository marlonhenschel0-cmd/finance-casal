
import React, { useState } from 'react';
import { AppState, Investment } from '../types';
import { INVESTMENT_CATEGORIES, INVESTMENT_PURPOSES } from '../constants';
import { SmartInput } from './SmartInput';
import { formatCurrency, formatCompact } from '../utils';
import { 
  Plus, Trash2, Landmark, PieChart, Baby, Users, 
  Target, Car, Plane, GraduationCap, Umbrella, Home, 
  TrendingUp, Heart, Briefcase, HelpCircle, ArrowUpRight, DollarSign
} from 'lucide-react';

interface InvestmentsViewProps {
  state: AppState;
  onUpdate: (updatedState: AppState) => void;
}

const PurposeIcon = ({ purpose, className = "w-4 h-4" }: { purpose: string, className?: string }) => {
  switch (purpose) {
    case "Aposentadoria": return <TrendingUp className={className} />;
    case "Troca de Carro": return <Car className={className} />;
    case "Viagem dos Sonhos": return <Plane className={className} />;
    case "Faculdade Filho": return <GraduationCap className={className} />;
    case "Reserva de Emergência": return <Umbrella className={className} />;
    case "Casa Própria": return <Home className={className} />;
    case "Independência Financeira": return <Landmark className={className} />;
    case "Casamento": return <Heart className={className} />;
    case "Empreendimento": return <Briefcase className={className} />;
    default: return <HelpCircle className={className} />;
  }
};

export const InvestmentsView: React.FC<InvestmentsViewProps> = ({ state, onUpdate }) => {
  const [isAdding, setIsAdding] = useState(false);
  const [newInv, setNewInv] = useState<Partial<Investment>>({ 
    name: '', 
    category: 'CDB', 
    value: 0,
    owner: 'Casal',
    purpose: 'Aposentadoria',
    monthlyReturn: 0
  });

  const addInvestment = () => {
    if (!newInv.name || !newInv.value) return;
    const newState = { 
      ...state, 
      investments: [
        ...state.investments, 
        { ...newInv, id: Date.now().toString(), monthlyReturn: newInv.monthlyReturn || 0 } as Investment
      ] 
    };
    onUpdate(newState);
    setNewInv({ name: '', category: 'CDB', value: 0, owner: 'Casal', purpose: 'Aposentadoria', monthlyReturn: 0 });
    setIsAdding(false);
  };

  const updateInvestmentValue = (id: string, field: keyof Investment, value: number) => {
    const newState = {
      ...state,
      investments: state.investments.map(inv => 
        inv.id === id ? { ...inv, [field]: value } : inv
      )
    };
    onUpdate(newState);
  };

  const removeInvestment = (id: string) => {
    const newState = { ...state, investments: state.investments.filter(i => i.id !== id) };
    onUpdate(newState);
  };

  const totalGeral = state.investments.reduce((acc, i) => acc + i.value, 0);
  const totalRentabilidade = state.investments.reduce((acc, i) => acc + (i.monthlyReturn || 0), 0);
  const totalCasal = state.investments.filter(i => (i.owner || 'Casal') === 'Casal').reduce((acc, i) => acc + i.value, 0);
  const totalFilho = state.investments.filter(i => i.owner === 'Filho').reduce((acc, i) => acc + i.value, 0);

  const purposesSummary = INVESTMENT_PURPOSES.map(p => ({
    name: p,
    total: state.investments.filter(i => i.purpose === p).reduce((acc, i) => acc + i.value, 0)
  })).filter(p => p.total > 0).sort((a, b) => b.total - a.total);

  return (
    <div className="space-y-8 animate-in slide-in-from-bottom-4 duration-500">
      <div className="flex justify-between items-center">
        <div>
          <h2 className="text-3xl font-bold text-emerald-900">Investimentos</h2>
          <p className="text-emerald-600">Património da família e futuro do vosso filho.</p>
        </div>
        <button 
          onClick={() => setIsAdding(true)}
          className="bg-emerald-800 text-white p-4 rounded-full shadow-lg hover:bg-emerald-700 transition-all flex items-center gap-2"
        >
          <Plus className="w-6 h-6" />
          <span className="hidden md:inline font-bold pr-2">Novo Investimento</span>
        </button>
      </div>

      <div className="grid grid-cols-1 lg:grid-cols-3 gap-8">
        <div className="lg:col-span-2 space-y-6">
          {isAdding && (
            <div className="glass-card p-8 rounded-[2.5rem] shadow-lg border-2 border-emerald-100 animate-in zoom-in-95 duration-200">
              <h3 className="text-xl font-bold text-emerald-900 mb-6 flex items-center gap-2">
                <Target className="w-6 h-6 text-emerald-600" /> Registar Ativo com Propósito
              </h3>
              <div className="grid grid-cols-1 md:grid-cols-2 gap-6 mb-6">
                <div className="md:col-span-2">
                  <label className="block text-xs font-bold text-emerald-600 uppercase mb-2">Titular do Investimento</label>
                  <div className="flex gap-4">
                    <button 
                      onClick={() => setNewInv({...newInv, owner: 'Casal'})}
                      className={`flex-1 flex items-center justify-center gap-2 py-3 rounded-2xl border-2 transition-all font-bold ${newInv.owner === 'Casal' ? 'bg-emerald-100 border-emerald-500 text-emerald-900' : 'bg-white border-emerald-50 text-emerald-400'}`}
                    >
                      <Users className="w-5 h-5" /> Casal
                    </button>
                    <button 
                      onClick={() => setNewInv({...newInv, owner: 'Filho'})}
                      className={`flex-1 flex items-center justify-center gap-2 py-3 rounded-2xl border-2 transition-all font-bold ${newInv.owner === 'Filho' ? 'bg-indigo-100 border-indigo-500 text-indigo-900' : 'bg-white border-indigo-50 text-indigo-400'}`}
                    >
                      <Baby className="w-5 h-5" /> Filho
                    </button>
                  </div>
                </div>

                <div>
                  <label className="block text-xs font-bold text-emerald-600 uppercase mb-2">Nome do Ativo</label>
                  <input 
                    type="text" 
                    value={newInv.name}
                    onChange={(e) => setNewInv({...newInv, name: e.target.value})}
                    placeholder="Ex: Tesouro Selic 2029"
                    className="w-full bg-white/50 border border-emerald-100 rounded-xl px-4 py-2 outline-none focus:ring-2 focus:ring-emerald-500"
                  />
                </div>

                <div>
                  <label className="block text-xs font-bold text-emerald-600 uppercase mb-2">Objetivo / Propósito</label>
                  <select 
                    value={newInv.purpose}
                    onChange={(e) => setNewInv({...newInv, purpose: e.target.value})}
                    className="w-full bg-white/50 border border-emerald-100 rounded-xl px-4 py-2 outline-none focus:ring-2 focus:ring-emerald-500"
                  >
                    {INVESTMENT_PURPOSES.map(p => <option key={p} value={p}>{p}</option>)}
                  </select>
                </div>

                <div>
                  <label className="block text-xs font-bold text-emerald-600 uppercase mb-2">Categoria</label>
                  <select 
                    value={newInv.category}
                    onChange={(e) => setNewInv({...newInv, category: e.target.value})}
                    className="w-full bg-white/50 border border-emerald-100 rounded-xl px-4 py-2 outline-none"
                  >
                    {INVESTMENT_CATEGORIES.map(c => <option key={c} value={c}>{c}</option>)}
                  </select>
                </div>

                <div className="grid grid-cols-2 gap-4">
                  <div>
                    <label className="block text-xs font-bold text-emerald-600 uppercase mb-2">Valor Atual</label>
                    <SmartInput value={newInv.value || 0} onChange={(val) => setNewInv({...newInv, value: val})} />
                  </div>
                  <div>
                    <label className="block text-xs font-bold text-emerald-600 uppercase mb-2 text-blue-600">Rent. Mês</label>
                    <SmartInput value={newInv.monthlyReturn || 0} onChange={(val) => setNewInv({...newInv, monthlyReturn: val})} prefix="+" />
                  </div>
                </div>
              </div>
              <div className="flex gap-4">
                <button 
                  onClick={addInvestment}
                  className="flex-1 bg-emerald-800 text-white font-bold py-3 rounded-2xl hover:bg-emerald-700 transition-all"
                >
                  Confirmar Investimento
                </button>
                <button 
                  onClick={() => setIsAdding(false)}
                  className="px-6 py-3 border border-emerald-200 text-emerald-800 font-bold rounded-2xl hover:bg-emerald-50 transition-all"
                >
                  Cancelar
                </button>
              </div>
            </div>
          )}

          <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
            {state.investments.length === 0 ? (
              <div className="col-span-2 p-12 text-center text-emerald-400 font-medium bg-white/40 rounded-[2.5rem] border border-dashed border-emerald-200">
                Nenhum investimento registado ainda.
              </div>
            ) : (
              state.investments.map(inv => (
                <div key={inv.id} className="glass-card p-6 rounded-[2rem] group hover:shadow-md transition-all border border-transparent hover:border-emerald-100 flex flex-col justify-between h-full relative">
                  <div className="space-y-3">
                    <div className="flex flex-wrap gap-2">
                      <span className="inline-block px-3 py-0.5 rounded-full bg-emerald-100 text-emerald-700 text-[9px] font-black uppercase">
                        {inv.category}
                      </span>
                      <span className={`inline-flex items-center gap-1 px-3 py-0.5 rounded-full text-[9px] font-black uppercase ${inv.owner === 'Filho' ? 'bg-indigo-100 text-indigo-700' : 'bg-emerald-800 text-white'}`}>
                        {inv.owner === 'Filho' ? <Baby className="w-3 h-3" /> : <Users className="w-3 h-3" />}
                        {inv.owner || 'Casal'}
                      </span>
                    </div>
                    
                    <div className="flex justify-between items-start">
                      <div className="space-y-1">
                        <h4 className="text-lg font-bold text-emerald-900 leading-tight">{inv.name}</h4>
                        <div className="flex items-center gap-2 text-emerald-500 font-bold text-[11px] uppercase tracking-wide">
                          <PurposeIcon purpose={inv.purpose || 'Aposentadoria'} className="w-3.5 h-3.5" />
                          <span>{inv.purpose || 'Aposentadoria'}</span>
                        </div>
                      </div>
                      <button 
                        onClick={() => removeInvestment(inv.id)}
                        className="p-2 text-rose-300 hover:text-rose-500 hover:bg-rose-50 rounded-xl transition-all opacity-0 group-hover:opacity-100"
                      >
                        <Trash2 className="w-5 h-5" />
                      </button>
                    </div>
                  </div>
                  
                  <div className="mt-6 space-y-4 pt-4 border-t border-emerald-50">
                    <div>
                      <label className="text-[9px] font-bold text-emerald-500 uppercase flex items-center gap-1 mb-1">
                        <DollarSign className="w-3 h-3" /> Valor Atual (Editável)
                      </label>
                      <SmartInput 
                        value={inv.value} 
                        onChange={(val) => updateInvestmentValue(inv.id, 'value', val)}
                        className="!p-0 border-none bg-transparent"
                      />
                    </div>
                    
                    <div>
                      <label className="text-[9px] font-bold text-blue-500 uppercase flex items-center gap-1 mb-1">
                        <ArrowUpRight className="w-3 h-3" /> Rentabilidade Mês
                      </label>
                      <SmartInput 
                        value={inv.monthlyReturn || 0} 
                        prefix="+"
                        onChange={(val) => updateInvestmentValue(inv.id, 'monthlyReturn', val)}
                        className="!p-0 border-none bg-transparent text-blue-700 font-bold"
                      />
                    </div>
                  </div>
                </div>
              ))
            )}
          </div>
        </div>

        <div className="space-y-6">
          <div className="glass-card p-8 rounded-[2.5rem] shadow-sm bg-emerald-800 text-white space-y-6">
            <div className="text-center">
              <Landmark className="w-12 h-12 mx-auto mb-4 opacity-50" />
              <h3 className="text-xs font-bold uppercase opacity-80 tracking-widest">Património Investido</h3>
              <p className="text-4xl font-black mt-1">{formatCurrency(totalGeral)}</p>
            </div>
            
            <div className="grid grid-cols-2 gap-4 pt-4 border-t border-white/10">
              <div className="text-center">
                <p className="text-[10px] font-bold uppercase opacity-60">Rentab. Total Mês</p>
                <p className="text-lg font-bold text-emerald-300">+{formatCompact(totalRentabilidade)}</p>
              </div>
              <div className="text-center border-l border-white/10">
                <p className="text-[10px] font-bold uppercase opacity-60">Percentual</p>
                <p className="text-lg font-bold">
                  {totalGeral > 0 ? ((totalRentabilidade / totalGeral) * 100).toFixed(2) : 0}%
                </p>
              </div>
            </div>

            <div className="grid grid-cols-2 gap-4 pt-4 border-t border-white/10">
              <div className="text-center">
                <p className="text-[10px] font-bold uppercase opacity-60">Casal</p>
                <p className="text-lg font-bold">{formatCompact(totalCasal)}</p>
              </div>
              <div className="text-center border-l border-white/10">
                <p className="text-[10px] font-bold uppercase opacity-60">Filho</p>
                <p className="text-lg font-bold text-indigo-200">{formatCompact(totalFilho)}</p>
              </div>
            </div>
          </div>

          <div className="glass-card p-8 rounded-[2.5rem] shadow-sm">
            <h3 className="text-lg font-bold text-emerald-900 mb-6 flex items-center gap-2">
              <Target className="w-5 h-5" /> Meus Objetivos
            </h3>
            <div className="space-y-4">
              {purposesSummary.map(p => {
                const perc = totalGeral > 0 ? (p.total / totalGeral) * 100 : 0;
                return (
                  <div key={p.name} className="space-y-2 group">
                    <div className="flex justify-between items-center text-xs font-bold text-emerald-900">
                      <div className="flex items-center gap-2">
                        <div className="p-1.5 rounded-lg bg-emerald-100 text-emerald-600 group-hover:bg-emerald-600 group-hover:text-white transition-colors">
                          <PurposeIcon purpose={p.name} className="w-3 h-3" />
                        </div>
                        <span>{p.name}</span>
                      </div>
                      <span className="text-emerald-500">{formatCompact(p.total)}</span>
                    </div>
                    <div className="w-full bg-emerald-50 h-2 rounded-full overflow-hidden">
                      <div className="bg-emerald-600 h-full transition-all duration-1000" style={{ width: `${perc}%` }} />
                    </div>
                  </div>
                );
              })}
            </div>
          </div>

          <div className="glass-card p-8 rounded-[2.5rem] shadow-sm">
            <h3 className="text-lg font-bold text-emerald-900 mb-6 flex items-center gap-2">
              <PieChart className="w-5 h-5" /> Tipos de Ativos
            </h3>
            <div className="space-y-4">
              {INVESTMENT_CATEGORIES.map(cat => {
                const catTotal = state.investments.filter(i => i.category === cat).reduce((acc, i) => acc + i.value, 0);
                const perc = totalGeral > 0 ? (catTotal / totalGeral) * 100 : 0;
                if (catTotal === 0) return null;
                return (
                  <div key={cat} className="space-y-2">
                    <div className="flex justify-between text-xs font-bold text-emerald-900">
                      <span>{cat}</span>
                      <span>{perc.toFixed(1)}%</span>
                    </div>
                    <div className="w-full bg-emerald-50 h-1.5 rounded-full overflow-hidden">
                      <div className="bg-blue-500 h-full transition-all duration-1000" style={{ width: `${perc}%` }} />
                    </div>
                  </div>
                );
              })}
            </div>
          </div>
        </div>
      </div>
    </div>
  );
};
