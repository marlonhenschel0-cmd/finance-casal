
import React, { useState } from 'react';
import { AppState, Goal } from '../types';
import { SmartInput } from './SmartInput';
import { formatCurrency, formatCompact } from '../utils';
import { 
  Target, Plus, Trash2, Calendar, 
  Trophy, Star, Flame, Clock, 
  Plane, Home, Car, GraduationCap, Heart, Gift,
  Info, Sparkles, LayoutList, History, CheckCircle2,
  TrendingUp, Activity, PlusCircle, CalendarDays
} from 'lucide-react';

interface GoalsViewProps {
  state: AppState;
  onUpdate: (updatedState: AppState) => void;
}

// Define interface for GoalCard props to fix TypeScript "key" error
interface GoalCardProps {
  goal: Goal;
  onRemove: () => void;
  onUpdateValue: (id: string, field: 'currentValue' | 'targetValue', value: number) => void;
  onIncrement: () => void;
}

const CategoryIcon = ({ category, className = "w-5 h-5" }: { category: string, className?: string }) => {
  switch (category) {
    case "Viagem": return <Plane className={className} />;
    case "Imóvel": return <Home className={className} />;
    case "Veículo": return <Car className={className} />;
    case "Educação": return <GraduationCap className={className} />;
    case "Família": return <Heart className={className} />;
    case "Saúde": return <Activity className={className} />;
    case "Presente": return <Gift className={className} />;
    default: return <Star className={className} />;
  }
};

const PriorityBadge = ({ priority }: { priority: string }) => {
  const styles = {
    'Alta': 'bg-rose-100 text-rose-700 border-rose-200',
    'Média': 'bg-amber-100 text-amber-700 border-amber-200',
    'Baixa': 'bg-emerald-100 text-emerald-700 border-emerald-200'
  }[priority] || 'bg-gray-100 text-gray-700';

  return (
    <span className={`px-3 py-0.5 rounded-full text-[9px] font-black uppercase border ${styles}`}>
      {priority}
    </span>
  );
};

// Fixed GoalCard by using React.FC and GoalCardProps interface to handle the 'key' prop correctly.
// Also defined before GoalsView to ensure it is initialized before usage in JSX.
const GoalCard: React.FC<GoalCardProps> = ({ goal, onRemove, onUpdateValue, onIncrement }) => {
  const progress = goal.targetValue > 0 ? (goal.currentValue / goal.targetValue) * 100 : 0;
  const isCompleted = progress >= 100;

  return (
    <div className={`glass-card p-6 rounded-[2.5rem] group hover:shadow-xl transition-all border-2 flex flex-col justify-between ${isCompleted ? 'border-emerald-500 bg-emerald-50/50 shadow-emerald-100' : 'border-transparent hover:border-emerald-100'}`}>
      <div className="space-y-4">
        <div className="flex justify-between items-start">
          <div className={`p-3 rounded-2xl ${goal.type === 'Financeiro' ? 'bg-emerald-100 text-emerald-700' : 'bg-indigo-100 text-indigo-700'}`}>
            <CategoryIcon category={goal.category} className="w-6 h-6" />
          </div>
          <div className="flex gap-2">
            <PriorityBadge priority={goal.priority} />
            <button onClick={onRemove} className="p-2 text-rose-300 hover:text-rose-600 rounded-xl transition-all opacity-0 group-hover:opacity-100">
              <Trash2 className="w-4 h-4" />
            </button>
          </div>
        </div>

        <div>
          <h4 className="text-xl font-black text-emerald-950 flex items-center gap-2">
            {goal.name}
            {isCompleted && <CheckCircle2 className="w-5 h-5 text-emerald-500" />}
          </h4>
          <p className="text-xs text-emerald-600 mt-1 line-clamp-2">{goal.description}</p>
        </div>

        <div className="bg-white/40 p-4 rounded-3xl border border-emerald-50 space-y-3 relative overflow-visible">
           {/* Botão de Incremento - Garantindo visibilidade e área de clique */}
           {goal.type === 'Contagem' && !isCompleted && (
             <button 
               onClick={(e) => {
                 e.stopPropagation();
                 onIncrement();
               }}
               className="absolute -top-3 -right-3 bg-indigo-600 text-white p-3 rounded-2xl shadow-xl hover:bg-indigo-700 active:scale-95 transition-all flex items-center gap-2 text-xs font-black z-30 group/btn"
             >
               <PlusCircle className="w-5 h-5 group-btn-hover:rotate-90 transition-transform" /> 
               <span className="pr-1">Mais 1 {goal.unit}</span>
             </button>
           )}

           <div className="flex justify-between items-end relative z-10">
              <div>
                <p className="text-[10px] font-black text-emerald-400 uppercase tracking-widest">Concluído</p>
                <span className="text-3xl font-black text-emerald-900">{progress.toFixed(0)}%</span>
              </div>
              <div className="text-right">
                <p className="text-xs font-bold text-emerald-700">
                  {goal.type === 'Financeiro' ? formatCompact(goal.currentValue) : goal.currentValue} 
                  <span className="text-[10px] text-emerald-400 ml-1">/ {goal.type === 'Financeiro' ? formatCompact(goal.targetValue) : goal.targetValue} {goal.type === 'Contagem' ? goal.unit : ''}</span>
                </p>
              </div>
           </div>
           
           <div className="w-full bg-emerald-100/50 h-3 rounded-full overflow-hidden">
              <div 
                className={`h-full transition-all duration-1000 ${isCompleted ? 'bg-emerald-500' : 'bg-emerald-600'}`} 
                style={{ width: `${Math.min(progress, 100)}%` }} 
              />
           </div>
        </div>
      </div>

      <div className="mt-6 pt-4 border-t border-emerald-50 grid grid-cols-2 gap-4">
        <div>
          <label className="text-[9px] font-black text-emerald-400 uppercase mb-1 block">Atual</label>
          {goal.type === 'Financeiro' ? (
            <SmartInput value={goal.currentValue} onChange={(v) => onUpdateValue(goal.id, 'currentValue', v)} className="!p-0 border-none bg-transparent" />
          ) : (
            <input 
              type="number" 
              value={goal.currentValue} 
              onChange={(e) => onUpdateValue(goal.id, 'currentValue', Number(e.target.value))}
              className="w-full bg-transparent font-bold text-emerald-900 text-sm outline-none"
            />
          )}
        </div>
        <div>
          <label className="text-[9px] font-black text-emerald-400 uppercase mb-1 block">Meta</label>
          {goal.type === 'Financeiro' ? (
            <SmartInput value={goal.targetValue} onChange={(v) => onUpdateValue(goal.id, 'targetValue', v)} className="!p-0 border-none bg-transparent" />
          ) : (
            <input 
              type="number" 
              value={goal.targetValue} 
              onChange={(e) => onUpdateValue(goal.id, 'targetValue', Number(e.target.value))}
              className="w-full bg-transparent font-bold text-emerald-900 text-sm outline-none"
            />
          )}
        </div>
      </div>
    </div>
  );
};

export const GoalsView: React.FC<GoalsViewProps> = ({ state, onUpdate }) => {
  const [isAdding, setIsAdding] = useState(false);
  const [viewYear, setViewYear] = useState<string>(new Date().getFullYear().toString());
  const [newGoal, setNewGoal] = useState<Partial<Goal>>({
    name: '',
    description: '',
    type: 'Financeiro',
    unit: 'R$',
    targetValue: 0,
    currentValue: 0,
    deadline: '',
    category: 'Geral',
    priority: 'Média',
    horizon: 'Anual'
  });

  const yearsOptions = Array.from({ length: 8 }, (_, i) => (2023 + i).toString());

  // Garantir que goals sempre seja um array para evitar erros de map/filter
  const safeGoals = state.goals || [];

  const addGoal = () => {
    if (!newGoal.name) return;
    
    const goalToAdd: Goal = {
      id: Date.now().toString(),
      name: newGoal.name,
      description: newGoal.description || '',
      type: newGoal.type || 'Financeiro',
      unit: newGoal.type === 'Financeiro' ? 'R$' : (newGoal.unit || 'Dias'),
      targetValue: Number(newGoal.targetValue) || 0,
      currentValue: Number(newGoal.currentValue) || 0,
      deadline: newGoal.deadline || '',
      category: newGoal.category || 'Geral',
      priority: (newGoal.priority as any) || 'Média',
      horizon: (newGoal.horizon as any) || 'Anual',
      year: newGoal.horizon === 'Anual' ? viewYear : undefined
    };

    onUpdate({ ...state, goals: [...safeGoals, goalToAdd] });
    setNewGoal({ name: '', description: '', type: 'Financeiro', unit: 'R$', targetValue: 0, currentValue: 0, deadline: '', category: 'Geral', priority: 'Média', horizon: 'Anual' });
    setIsAdding(false);
  };

  const removeGoal = (id: string) => {
    onUpdate({ ...state, goals: safeGoals.filter(g => g.id !== id) });
  };

  const updateGoalValue = (id: string, field: 'currentValue' | 'targetValue', value: number) => {
    onUpdate({
      ...state,
      goals: safeGoals.map(g => g.id === id ? { ...g, [field]: value } : g)
    });
  };

  const incrementGoal = (id: string) => {
    onUpdate({
      ...state,
      goals: safeGoals.map(g => g.id === id ? { ...g, currentValue: Number(g.currentValue) + 1 } : g)
    });
  };

  const annualGoals = safeGoals.filter(g => g.horizon === 'Anual' && g.year === viewYear);
  const longTermGoals = safeGoals.filter(g => g.horizon === 'Longo Prazo');

  return (
    <div className="space-y-10 animate-in slide-in-from-bottom-4 duration-500 pb-12">
      <div className="flex flex-col md:flex-row justify-between items-start md:items-center gap-6">
        <div className="flex flex-col sm:flex-row sm:items-center gap-6">
          <div>
            <h2 className="text-4xl font-black text-emerald-900 tracking-tight">Mapa de Sonhos</h2>
            <p className="text-emerald-600 font-medium flex items-center gap-2">
              <Sparkles className="w-4 h-4" /> Transformando esforço em realidade.
            </p>
          </div>
          
          <div className="flex items-center gap-2 bg-emerald-100/50 px-4 py-2 rounded-2xl border border-emerald-100">
            <CalendarDays className="w-4 h-4 text-emerald-700" />
            <span className="text-xs font-bold text-emerald-700 uppercase tracking-tighter">Ver Ano:</span>
            <select 
              value={viewYear}
              onChange={(e) => setViewYear(e.target.value)}
              className="bg-transparent text-emerald-900 font-black outline-none cursor-pointer"
            >
              {yearsOptions.map(y => <option key={y} value={y}>{y}</option>)}
            </select>
          </div>
        </div>

        <button 
          onClick={() => setIsAdding(true)}
          className="bg-emerald-800 text-white px-8 py-4 rounded-[1.5rem] shadow-xl hover:bg-emerald-700 transition-all flex items-center gap-3 font-bold group w-full md:w-auto justify-center"
        >
          <Plus className="w-5 h-5" />
          Nova Meta
        </button>
      </div>

      <div className="lg:col-span-3 space-y-12">
        {isAdding && (
          <div className="glass-card p-8 rounded-[3rem] shadow-2xl border-4 border-emerald-50 animate-in zoom-in-95 duration-300 relative overflow-hidden">
            <h3 className="text-2xl font-black text-emerald-900 mb-8 flex items-center gap-3">
              <Flame className="w-8 h-8 text-orange-500" /> Definir Novo Objetivo
            </h3>
            
            <div className="grid grid-cols-1 md:grid-cols-2 gap-8 mb-8">
              <div className="md:col-span-2">
                <label className="block text-xs font-black text-emerald-800 uppercase mb-2 tracking-widest">Nome da Meta / Hábito</label>
                <input 
                  type="text" 
                  value={newGoal.name}
                  onChange={(e) => setNewGoal({...newGoal, name: e.target.value})}
                  placeholder="Ex: 200 dias de caminhada ou Viagem 2026"
                  className="w-full bg-emerald-50/50 border-2 border-emerald-100 rounded-2xl px-6 py-4 outline-none focus:border-emerald-500 transition-all font-bold text-emerald-900"
                />
              </div>

              <div>
                <label className="block text-xs font-black text-emerald-800 uppercase mb-2 tracking-widest">Tipo de Meta</label>
                <div className="grid grid-cols-2 gap-3">
                  <button 
                    onClick={() => setNewGoal({...newGoal, type: 'Financeiro', unit: 'R$'})}
                    className={`py-3 rounded-xl border-2 font-bold transition-all text-xs ${newGoal.type === 'Financeiro' ? 'bg-emerald-100 border-emerald-500 text-emerald-900' : 'bg-white border-emerald-50 text-emerald-400'}`}
                  >
                    Dinheiro (R$)
                  </button>
                  <button 
                    onClick={() => setNewGoal({...newGoal, type: 'Contagem', unit: 'Dias'})}
                    className={`py-3 rounded-xl border-2 font-bold transition-all text-xs ${newGoal.type === 'Contagem' ? 'bg-indigo-100 border-indigo-500 text-indigo-900' : 'bg-white border-emerald-50 text-emerald-400'}`}
                  >
                    Hábito (Dias/Vezes)
                  </button>
                </div>
              </div>

              {newGoal.type === 'Contagem' && (
                <div>
                  <label className="block text-xs font-black text-emerald-800 uppercase mb-2 tracking-widest">Unidade (Ex: Dias, Livros)</label>
                  <input 
                    type="text" 
                    value={newGoal.unit}
                    onChange={(e) => setNewGoal({...newGoal, unit: e.target.value})}
                    className="w-full bg-emerald-50/50 border-2 border-emerald-100 rounded-2xl px-6 py-3.5 outline-none font-bold text-emerald-900"
                  />
                </div>
              )}

              <div className="md:col-span-2">
                <label className="block text-xs font-black text-emerald-800 uppercase mb-2 tracking-widest">Descrição</label>
                <textarea 
                  value={newGoal.description}
                  onChange={(e) => setNewGoal({...newGoal, description: e.target.value})}
                  placeholder="Detalhes sobre este objetivo..."
                  className="w-full bg-emerald-50/50 border-2 border-emerald-100 rounded-2xl px-6 py-4 outline-none focus:border-emerald-500 h-24 resize-none"
                />
              </div>

              <div>
                <label className="block text-xs font-black text-emerald-800 uppercase mb-2 tracking-widest">Valor Objetivo</label>
                {newGoal.type === 'Financeiro' ? (
                  <SmartInput value={newGoal.targetValue || 0} onChange={(val) => setNewGoal({...newGoal, targetValue: val})} />
                ) : (
                  <input 
                    type="number" 
                    value={newGoal.targetValue}
                    onChange={(e) => setNewGoal({...newGoal, targetValue: Number(e.target.value)})}
                    className="w-full bg-emerald-50/50 border-2 border-emerald-100 rounded-2xl px-6 py-3.5 outline-none font-bold text-emerald-900"
                  />
                )}
              </div>

              <div>
                <label className="block text-xs font-black text-emerald-800 uppercase mb-2 tracking-widest">Horizonte</label>
                <div className="grid grid-cols-2 gap-3">
                   <button 
                    onClick={() => setNewGoal({...newGoal, horizon: 'Anual'})}
                    className={`py-3 rounded-xl border-2 font-bold transition-all text-xs ${newGoal.horizon === 'Anual' ? 'bg-emerald-100 border-emerald-500 text-emerald-900' : 'bg-white border-emerald-50 text-emerald-400'}`}
                  >
                    Anual ({viewYear})
                  </button>
                  <button 
                    onClick={() => setNewGoal({...newGoal, horizon: 'Longo Prazo'})}
                    className={`py-3 rounded-xl border-2 font-bold transition-all text-xs ${newGoal.horizon === 'Longo Prazo' ? 'bg-amber-100 border-amber-500 text-amber-900' : 'bg-white border-emerald-50 text-emerald-400'}`}
                  >
                    Longo Prazo
                  </button>
                </div>
              </div>
            </div>
            
            <div className="flex flex-col sm:flex-row gap-4">
              <button 
                onClick={addGoal}
                className="flex-1 bg-emerald-800 text-white font-black py-5 rounded-[1.5rem] hover:bg-emerald-700 transition-all shadow-lg uppercase"
              >
                Confirmar Plano para {newGoal.horizon === 'Anual' ? viewYear : 'Sempre'}
              </button>
              <button 
                onClick={() => setIsAdding(false)}
                className="px-10 py-5 border-2 border-emerald-100 text-emerald-800 font-bold rounded-[1.5rem] hover:bg-emerald-50 transition-all"
              >
                Cancelar
              </button>
            </div>
          </div>
        )}

        <section className="space-y-6">
          <h3 className="text-xl font-black text-emerald-900 flex items-center gap-3 uppercase">
            <LayoutList className="w-5 h-5" /> Objetivos de {viewYear}
          </h3>
          <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6">
            {annualGoals.map(goal => (
              <GoalCard 
                key={goal.id} 
                goal={goal} 
                onRemove={() => removeGoal(goal.id)} 
                onUpdateValue={updateGoalValue}
                onIncrement={() => incrementGoal(goal.id)}
              />
            ))}
            {annualGoals.length === 0 && !isAdding && (
              <div className="col-span-full p-12 text-center text-emerald-300 border-2 border-dashed border-emerald-100 rounded-[2.5rem] font-bold">
                Nenhum objetivo definido para o ano de {viewYear}.
              </div>
            )}
          </div>
        </section>

        <section className="space-y-6">
          <h3 className="text-xl font-black text-emerald-900 flex items-center gap-3 uppercase">
            <History className="w-5 h-5" /> Longo Prazo (Vitalícios)
          </h3>
          <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6">
            {longTermGoals.map(goal => (
              <GoalCard 
                key={goal.id} 
                goal={goal} 
                onRemove={() => removeGoal(goal.id)} 
                onUpdateValue={updateGoalValue}
                onIncrement={() => incrementGoal(goal.id)}
              />
            ))}
            {longTermGoals.length === 0 && !isAdding && (
              <div className="col-span-full p-12 text-center text-emerald-300 border-2 border-dashed border-emerald-100 rounded-[2.5rem] font-bold">
                Nenhum objetivo de longo prazo definido.
              </div>
            )}
          </div>
        </section>
      </div>
    </div>
  );
};
