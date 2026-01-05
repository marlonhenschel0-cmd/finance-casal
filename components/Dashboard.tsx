
import React from 'react';
import { AppState } from '../types';
import { formatCurrency, formatCompact } from '../utils';
import { 
  TrendingUp, TrendingDown, Wallet, Landmark, 
  PieChart, Coins, ArrowUpRight, CalendarDays,
  Clock, Bell, ChevronRight, Sparkles
} from 'lucide-react';

interface DashboardProps {
  state: AppState;
  currentYear: string;
  currentMonth: string;
}

export const Dashboard: React.FC<DashboardProps> = ({ state, currentYear, currentMonth }) => {
  const monthData = state.years[currentYear]?.[currentMonth] || { 
    receitaMarlon: 0, 
    receitaCleia: 0, 
    receitaExtraMarlon: 0, 
    receitaExtraCleia: 0, 
    categories: {} 
  };
  
  const totalReceita = monthData.receitaMarlon + monthData.receitaCleia + monthData.receitaExtraMarlon + monthData.receitaExtraCleia;

  const totalInvested = state.investments.reduce((acc, inv) => acc + inv.value, 0);
  const totalMonthlyReturn = state.investments.reduce((acc, inv) => acc + (inv.monthlyReturn || 0), 0);
  const totalAssets = state.assets.reduce((acc, asset) => acc + asset.value, 0);
  const totalDebts = state.debts.reduce((acc, debt) => acc + debt.value, 0);
  const netWorth = totalInvested + totalAssets - totalDebts;

  let monthlyGoalTotal = 0;
  let monthlySpentTotal = 0;
  let marlonSpentTotal = 0;
  let cleiaSpentTotal = 0;

  Object.values(monthData.categories).forEach(cat => {
    Object.values(cat).forEach(item => {
      monthlyGoalTotal += item.goal;
      marlonSpentTotal += item.realMarlon;
      cleiaSpentTotal += item.realCleia;
    });
  });
  monthlySpentTotal = marlonSpentTotal + cleiaSpentTotal;

  const budgetPerformance = monthlyGoalTotal > 0 ? (monthlySpentTotal / monthlyGoalTotal) * 100 : 0;
  const savingsAmount = totalReceita - monthlySpentTotal;

  const p1 = state.config.person1Name;
  const p2 = state.config.person2Name;

  // Filtro de Agenda para Hoje - Ignora os cancelados
  const todayStr = new Date().toISOString().split('T')[0];
  const todayEvents = (state.agenda || []).filter(e => e.date === todayStr && e.status !== 'canceled');

  return (
    <div className="space-y-8 animate-in fade-in duration-500">
      <header className="flex flex-col md:flex-row md:items-center justify-between gap-4">
        <div>
          <h2 className="text-3xl font-bold text-emerald-900 leading-tight">Planejamento Familiar</h2>
          <p className="text-emerald-600 font-medium">Resumo financeiro de {currentMonth}, {currentYear}</p>
        </div>
        <div className="flex gap-4">
          <div className="bg-emerald-800 text-white px-6 py-3 rounded-2xl shadow-lg border border-emerald-700">
             <p className="text-[10px] uppercase font-bold opacity-60">Receita do Mês</p>
             <p className="text-xl font-black">{formatCurrency(totalReceita)}</p>
          </div>
        </div>
      </header>

      <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-6">
        <KPICard title="Património Líquido" value={netWorth} icon={<Wallet className="w-6 h-6" />} bgColor="bg-emerald-100" iconColor="text-emerald-600" />
        <KPICard title="Investimentos" value={totalInvested} icon={<Landmark className="w-6 h-6" />} bgColor="bg-blue-100" iconColor="text-blue-600" />
        <KPICard title="Rendimento (Mês)" value={totalMonthlyReturn} icon={<ArrowUpRight className="w-6 h-6" />} bgColor="bg-emerald-50" iconColor="text-emerald-500" />
        <KPICard title="Saldo Livre" value={savingsAmount} icon={<Coins className="w-6 h-6" />} bgColor="bg-indigo-100" iconColor="text-indigo-600" />
      </div>

      <div className="grid grid-cols-1 lg:grid-cols-12 gap-8">
        <div className="lg:col-span-8 space-y-8">
          <div className="glass-card rounded-[2.5rem] p-8 shadow-sm border border-white/50">
            <div className="flex justify-between items-center mb-6">
              <h3 className="text-xl font-bold text-emerald-900 flex items-center gap-2">
                <PieChart className="w-5 h-5" /> Saúde do Orçamento
              </h3>
              <span className={`px-4 py-1 rounded-full text-[10px] font-black uppercase tracking-wider ${savingsAmount >= 0 ? 'bg-emerald-100 text-emerald-700' : 'bg-rose-100 text-rose-700'}`}>
                {savingsAmount >= 0 ? 'Superávit' : 'Déficit'}
              </span>
            </div>

            <div className="flex flex-col md:flex-row gap-8 items-center">
              <div className="relative w-48 h-48 flex items-center justify-center">
                 <svg className="w-full h-full -rotate-90">
                  <circle cx="96" cy="96" r="80" fill="none" stroke="#f0fdf4" strokeWidth="16" />
                  <circle 
                    cx="96" cy="96" r="80" fill="none" 
                    stroke={monthlySpentTotal <= monthlyGoalTotal ? "#10b981" : "#f43f5e"} 
                    strokeWidth="16" 
                    strokeDasharray={502} 
                    strokeDashoffset={502 - (502 * Math.min(budgetPerformance, 100)) / 100} 
                    className="transition-all duration-1000 ease-out" 
                  />
                </svg>
                <div className="absolute inset-0 flex flex-col items-center justify-center">
                  <span className="text-3xl font-black text-emerald-900">{budgetPerformance.toFixed(0)}%</span>
                  <span className="text-[10px] text-emerald-500 uppercase font-bold tracking-widest">Gasto</span>
                </div>
              </div>

              <div className="flex-1 space-y-4 w-full">
                <div className="p-5 bg-emerald-50/50 rounded-3xl border border-emerald-100">
                  <div className="flex justify-between items-end">
                    <div>
                      <p className="text-[10px] text-emerald-600 font-bold uppercase tracking-widest mb-1">Meta Mensal</p>
                      <p className="text-2xl font-black text-emerald-900">{formatCurrency(monthlyGoalTotal)}</p>
                    </div>
                    <TrendingUp className="text-emerald-400 w-8 h-8 opacity-20" />
                  </div>
                </div>
                <div className="p-5 bg-white/50 rounded-3xl border border-emerald-100">
                  <div className="flex justify-between items-end">
                    <div>
                      <p className="text-[10px] text-emerald-600 font-bold uppercase tracking-widest mb-1">Total Gasto Real</p>
                      <p className="text-2xl font-black text-emerald-900">{formatCurrency(monthlySpentTotal)}</p>
                    </div>
                    <TrendingDown className={`${monthlySpentTotal > monthlyGoalTotal ? "text-rose-400" : "text-emerald-400"} w-8 h-8 opacity-20`} />
                  </div>
                </div>
              </div>
            </div>
          </div>

          <div className="glass-card rounded-[2.5rem] p-8 shadow-sm border border-emerald-100/30">
            <div className="flex justify-between items-center mb-6">
              <h3 className="text-xl font-black text-emerald-900 flex items-center gap-3">
                <CalendarDays className="w-6 h-6 text-emerald-600" /> Agenda de Hoje
              </h3>
              <div className="bg-emerald-50 px-3 py-1 rounded-full text-[10px] font-black text-emerald-600 uppercase">
                {new Date().toLocaleDateString('pt-BR', { day: '2-digit', month: 'long' })}
              </div>
            </div>

            {todayEvents.length === 0 ? (
              <div className="flex flex-col items-center justify-center py-10 bg-emerald-50/30 rounded-[2rem] border border-dashed border-emerald-200">
                <Sparkles className="w-10 h-10 text-emerald-200 mb-3" />
                <p className="text-sm font-bold text-emerald-400">Tudo tranquilo por aqui hoje!</p>
                <p className="text-[10px] text-emerald-300 uppercase tracking-widest font-black mt-1 italic">"Um dia sem compromissos é um convite ao descanso"</p>
              </div>
            ) : (
              <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                {todayEvents.map(event => (
                  <div key={event.id} className="bg-white/80 p-5 rounded-3xl border border-emerald-50 shadow-sm flex items-start gap-4 hover:shadow-md transition-all">
                    <div className="bg-emerald-100 p-2.5 rounded-xl text-emerald-600">
                      <Clock className="w-5 h-5" />
                    </div>
                    <div className="flex-1 min-w-0">
                      <div className="flex items-center gap-2 mb-1">
                        <span className="text-[9px] font-black text-emerald-500 uppercase px-2 py-0.5 bg-emerald-50 rounded-full border border-emerald-100">
                          {event.type}
                        </span>
                      </div>
                      <h4 className="font-black text-emerald-950 truncate text-base">{event.title}</h4>
                      {event.description && (
                        <p className="text-xs text-emerald-500 mt-1 line-clamp-1 opacity-70 italic">{event.description}</p>
                      )}
                    </div>
                  </div>
                ))}
              </div>
            )}
          </div>
        </div>

        <div className="lg:col-span-4 space-y-8">
          <div className="glass-card rounded-[2.5rem] p-8 shadow-sm flex flex-col justify-center border border-white/50 h-full">
              <h3 className="text-lg font-bold text-emerald-900 mb-6">Divisão por Responsável</h3>
              <div className="space-y-6">
                <div className="space-y-2">
                   <div className="flex justify-between items-center">
                      <span className="text-xs text-emerald-700 font-bold uppercase tracking-widest flex items-center gap-2">
                        <div className="w-2 h-2 rounded-full bg-emerald-600" /> {p1}
                      </span>
                      <span className="text-sm font-black text-emerald-900">{formatCurrency(marlonSpentTotal)}</span>
                   </div>
                   <div className="w-full bg-emerald-100 h-4 rounded-full overflow-hidden">
                     <div className="bg-emerald-600 h-full transition-all duration-700" style={{ width: `${(marlonSpentTotal / (monthlySpentTotal || 1)) * 100}%` }} />
                   </div>
                </div>

                <div className="space-y-2">
                   <div className="flex justify-between items-center">
                      <span className="text-xs text-rose-700 font-bold uppercase tracking-widest flex items-center gap-2">
                        <div className="w-2 h-2 rounded-full bg-rose-500" /> {p2}
                      </span>
                      <span className="text-sm font-black text-emerald-900">{formatCurrency(cleiaSpentTotal)}</span>
                   </div>
                   <div className="w-full bg-rose-100 h-4 rounded-full overflow-hidden">
                     <div className="bg-rose-500 h-full transition-all duration-700" style={{ width: `${(cleiaSpentTotal / (monthlySpentTotal || 1)) * 100}%` }} />
                   </div>
                </div>
                
                <div className="pt-10 border-t border-emerald-50 mt-auto">
                  <div className="bg-emerald-900 text-white p-6 rounded-[2rem] shadow-xl relative overflow-hidden">
                    <Bell className="absolute -right-4 -bottom-4 w-24 h-24 opacity-10 rotate-12" />
                    <p className="text-[10px] text-emerald-400 font-black uppercase tracking-widest mb-1">Dica Financeira</p>
                    <p className="text-xs text-white font-medium leading-relaxed italic relative z-10">
                      "Poupando juntos, realizamos os sonhos da família mais rápido."
                    </p>
                  </div>
                </div>
              </div>
          </div>
        </div>
      </div>
    </div>
  );
};

const KPICard = ({ title, value, icon, bgColor, iconColor }: { title: string, value: number, icon: React.ReactNode, bgColor: string, iconColor: string }) => {
  return (
    <div className="glass-card p-6 rounded-[2rem] shadow-sm hover:shadow-md transition-all group border border-white/30">
      <div className="flex justify-between items-start mb-4">
        <div className={`p-3 rounded-2xl ${bgColor} ${iconColor} group-hover:scale-110 transition-transform`}>
          {icon}
        </div>
        <span className={`text-xl font-black ${value < 0 ? 'text-rose-600' : 'text-emerald-900'}`}>{formatCompact(value)}</span>
      </div>
      <p className="text-xs font-bold text-emerald-600/80 uppercase tracking-wider">{title}</p>
    </div>
  );
};
