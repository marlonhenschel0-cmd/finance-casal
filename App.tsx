
import React, { useState, useEffect } from 'react';
import { TabType, AppState, MonthData, AppConfig, CategoryStructure } from './types';
import { MONTHS, CATEGORIES } from './constants';
import { Dashboard } from './components/Dashboard';
import { BudgetView } from './components/BudgetView';
import { InvestmentsView } from './components/InvestmentsView';
import { AssetsDebtsView } from './components/AssetsDebtsView';
import { GoalsView } from './components/GoalsView';
import { AgendaView } from './components/AgendaView';
import { 
  LayoutDashboard, 
  ReceiptText, 
  Landmark, 
  Wallet2, 
  Sparkles, 
  Target,
  ChevronRight,
  CalendarDays
} from 'lucide-react';

const STORAGE_KEY = 'FINANCAS_FAMILIA_PRO_V5';

const generateDefaultConfig = (): AppConfig => ({
  person1Name: 'Marlon',
  person2Name: 'Cléia',
  categories: CATEGORIES.map((cat) => ({
    id: cat.id,
    name: cat.name,
    items: [...cat.items]
  }))
});

const getGoalValue = (category: string, item: string, month: string): number => {
  const data: Record<string, Record<string, number>> = {
    "Casa": {
      "Água": 50, "Energia": 65, "Telefone": 200, "Iptu": 0, 
      "Internet": 100, "Seguro Casa": 100, "Dizimo": 50, 
      "Assinaturas": 100, "Outros": 400, "Faxina": 260
    },
    "Saúde": {
      "Remédio": 350, "Convênios": 250, "Outros": 250, 
      "Academia": 250, "Dentista": 600
    },
    "Transporte": {
      "Seguro Carro": 150, "Combustível": 550, "Ipva": 270, 
      "Sem Parar": 180, "Manutenção Carro": 160
    },
    "Lazer": {
      "Restaurante": 500, "Presentes": 200, "Pescaria": 200, 
      "Viagem familia": 600
    },
    "Supermercado": {
      "Hortfruti": 400, "Açougue": 350, "Alimentação geral": 800, 
      "Outros": 100
    },
    "Cuidados Pessoais": {
      "Cosméticos": 150, "Roupas": 600, "Salão Cabeleireiro": 500
    },
    "Outros": {
      "Cursos": 500, "Emergencias": 500, "Investimentos": 1000
    }
  };

  if (category === "Casa" && item === "Iptu") {
    return month === "Março" ? 300 : 0;
  }

  return data[category]?.[item] || 0;
};

const generateMonthData = (month: string, categories: CategoryStructure[]): MonthData => {
  const monthData: MonthData = {
    receitaMarlon: 5450,
    receitaCleia: 5450,
    receitaExtraMarlon: 0,
    receitaExtraCleia: 0,
    categories: {}
  };

  categories.forEach(cat => {
    monthData.categories[cat.name] = {};
    cat.items.forEach(item => {
      monthData.categories[cat.name][item] = {
        goal: getGoalValue(cat.name, item, month),
        realMarlon: 0,
        realCleia: 0
      };
    });
  });

  return monthData;
};

const generateInitialState = (): AppState => {
  const config = generateDefaultConfig();
  const years: any = {};
  const year = '2025';
  years[year] = {};

  MONTHS.forEach((month) => {
    years[year][month] = generateMonthData(month, config.categories);
  });

  return {
    config,
    years,
    investments: [],
    assets: [],
    debts: [],
    goals: [],
    agenda: []
  };
};

const App: React.FC = () => {
  const [state, setState] = useState<AppState>(() => {
    const stored = localStorage.getItem(STORAGE_KEY);
    if (stored) {
      const parsed = JSON.parse(stored);
      if (!parsed.config) parsed.config = generateDefaultConfig();
      if (!parsed.agenda) parsed.agenda = [];
      return parsed;
    }
    return generateInitialState();
  });

  const [activeTab, setActiveTab] = useState<TabType>(TabType.DASHBOARD);
  const [currentMonth, setCurrentMonth] = useState<string>(MONTHS[new Date().getMonth()]);
  const [currentYear, setCurrentYear] = useState<string>(new Date().getFullYear().toString());

  useEffect(() => {
    localStorage.setItem(STORAGE_KEY, JSON.stringify(state));
  }, [state]);

  const updateState = (newState: AppState) => {
    setState({ ...newState });
  };

  const handleYearChange = (year: string) => {
    if (!state.years[year]) {
      const newState = { ...state };
      newState.years[year] = {};
      MONTHS.forEach((month) => {
        newState.years[year][month] = generateMonthData(month, state.config.categories);
      });
      setState(newState);
    }
    setCurrentYear(year);
  };

  const renderContent = () => {
    switch (activeTab) {
      case TabType.DASHBOARD:
        return <Dashboard state={state} currentYear={currentYear} currentMonth={currentMonth} />;
      case TabType.BUDGET:
        return (
          <BudgetView 
            state={state} 
            currentMonth={currentMonth} 
            currentYear={currentYear} 
            onUpdate={updateState} 
            onMonthChange={setCurrentMonth}
            onYearChange={handleYearChange}
          />
        );
      case TabType.INVESTMENTS:
        return <InvestmentsView state={state} onUpdate={updateState} />;
      case TabType.ASSETS_DEBTS:
        return <AssetsDebtsView state={state} onUpdate={updateState} />;
      case TabType.GOALS:
        return <GoalsView state={state} onUpdate={updateState} />;
      case TabType.AGENDA:
        return <AgendaView state={state} onUpdate={updateState} />;
      default:
        return null;
    }
  };

  const p1 = state.config.person1Name;
  const p2 = state.config.person2Name;

  return (
    <div className="min-h-screen pb-24 md:pb-0 md:pl-24 lg:pl-72 flex flex-col transition-all duration-300">
      <nav className="fixed bottom-0 left-0 right-0 md:bottom-auto md:top-0 md:h-screen w-full md:w-24 lg:w-72 glass-card md:border-r border-emerald-100/50 z-50 flex md:flex-col overflow-hidden">
        <div className="hidden md:flex flex-col items-center lg:items-start lg:px-8 py-10 mb-4">
          <div className="bg-emerald-800 p-3 rounded-2xl shadow-lg shadow-emerald-200 mb-3">
            <Sparkles className="text-white w-6 h-6" />
          </div>
          <h1 className="hidden lg:block text-emerald-900 font-black text-xl leading-tight">
            {p1[0]}&{p2[0]} <span className="text-emerald-500">Wealth</span>
            <br/><span className="text-[10px] uppercase opacity-40 font-black tracking-[0.2em]">Família {currentYear}</span>
          </h1>
        </div>

        <div className="flex flex-row md:flex-col items-center justify-around md:justify-start w-full md:px-3 lg:px-6 gap-1 md:gap-8 flex-1 py-4 md:py-0 overflow-x-auto no-scrollbar">
          <div className="flex flex-row md:flex-col w-full gap-1">
            <div className="hidden lg:flex items-center gap-2 px-4 mb-2">
              <span className="text-[9px] font-black text-emerald-300 uppercase tracking-widest">Gestão Diária</span>
              <div className="h-[1px] flex-1 bg-emerald-50" />
            </div>
            <NavItem active={activeTab === TabType.DASHBOARD} onClick={() => setActiveTab(TabType.DASHBOARD)} icon={<LayoutDashboard />} label="Resumo" />
            <NavItem active={activeTab === TabType.BUDGET} onClick={() => setActiveTab(TabType.BUDGET)} icon={<ReceiptText />} label="Contas" />
            <NavItem active={activeTab === TabType.AGENDA} onClick={() => setActiveTab(TabType.AGENDA)} icon={<CalendarDays />} label="Agenda" />
          </div>

          <div className="flex flex-row md:flex-col w-full gap-1">
            <div className="hidden lg:flex items-center gap-2 px-4 mb-2">
              <span className="text-[9px] font-black text-emerald-300 uppercase tracking-widest">Estratégico</span>
              <div className="h-[1px] flex-1 bg-emerald-50" />
            </div>
            <NavItem active={activeTab === TabType.GOALS} onClick={() => setActiveTab(TabType.GOALS)} icon={<Target />} label="Metas" />
            <NavItem active={activeTab === TabType.INVESTMENTS} onClick={() => setActiveTab(TabType.INVESTMENTS)} icon={<Landmark />} label="Investir" />
          </div>

          <div className="flex flex-row md:flex-col w-full gap-1">
            <div className="hidden lg:flex items-center gap-2 px-4 mb-2">
              <span className="text-[9px] font-black text-emerald-300 uppercase tracking-widest">Patrimônio</span>
              <div className="h-[1px] flex-1 bg-emerald-50" />
            </div>
            <NavItem active={activeTab === TabType.ASSETS_DEBTS} onClick={() => setActiveTab(TabType.ASSETS_DEBTS)} icon={<Wallet2 />} label="Bens" />
          </div>
        </div>

        <div className="hidden lg:block p-8 border-t border-emerald-50">
           <div className="bg-emerald-50 rounded-2xl p-4">
              <p className="text-[10px] font-black text-emerald-800 uppercase mb-1">Status do Plano</p>
              <div className="flex items-center gap-2">
                <div className="w-2 h-2 rounded-full bg-emerald-500 animate-pulse" />
                <span className="text-xs font-bold text-emerald-600 tracking-tight">Família Conectada</span>
              </div>
           </div>
        </div>
      </nav>

      <main className="flex-1 w-full max-w-7xl mx-auto p-6 md:p-12 md:pb-24">
        {renderContent()}
      </main>

      <footer className="hidden lg:block fixed bottom-12 left-72 right-12 text-right pointer-events-none">
        <p className="text-emerald-200 font-bold text-xs select-none">Finanças {p1} & {p2} &copy; 2025</p>
      </footer>
    </div>
  );
};

const NavItem = ({ active, onClick, icon, label }: { active: boolean, onClick: () => void, icon: React.ReactNode, label: string }) => {
  return (
    <button 
      onClick={onClick} 
      className={`relative group flex flex-col lg:flex-row items-center gap-1 lg:gap-4 w-full lg:px-4 py-3 transition-all duration-300 rounded-2xl md:rounded-[1.5rem] ${active ? 'text-emerald-900' : 'text-emerald-400 hover:text-emerald-700'}`}
    >
      {active && (
        <div className="absolute left-[-12px] top-1/2 -translate-y-1/2 w-2 h-8 bg-emerald-800 rounded-r-full hidden md:block" />
      )}
      
      <div className={`p-2.5 rounded-xl transition-all duration-300 ${active ? 'bg-emerald-100 shadow-inner scale-105' : 'group-hover:bg-emerald-50'}`}>
        {React.isValidElement(icon) && React.cloneElement(icon as React.ReactElement<any>, { 
          className: `w-5 h-5 lg:w-5 lg:h-5 ${active ? 'text-emerald-800' : ''}` 
        })}
      </div>
      
      <span className={`text-[10px] lg:text-[13px] font-black uppercase tracking-wider md:hidden lg:flex items-center justify-between flex-1`}>
        {label}
        {active && <ChevronRight className="w-3 h-3 text-emerald-800 hidden lg:block" />}
      </span>

      {active && (
        <div className="absolute bottom-1 w-1 h-1 bg-emerald-800 rounded-full md:hidden" />
      )}
    </button>
  );
};

export default App;
