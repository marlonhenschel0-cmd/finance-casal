
export enum TabType {
  DASHBOARD = 'DASHBOARD',
  BUDGET = 'BUDGET',
  INVESTMENTS = 'INVESTMENTS',
  ASSETS_DEBTS = 'ASSETS_DEBTS',
  GOALS = 'GOALS',
  AGENDA = 'AGENDA'
}

export interface BudgetEntry {
  goal: number;
  realMarlon: number; // Referente à Pessoa 1
  realCleia: number;  // Referente à Pessoa 2
}

export interface MonthData {
  receitaMarlon: number;
  receitaCleia: number;
  receitaExtraMarlon: number;
  receitaExtraCleia: number;
  categories: {
    [category: string]: {
      [item: string]: BudgetEntry;
    };
  };
}

export interface Goal {
  id: string;
  name: string;
  description: string;
  type: 'Financeiro' | 'Contagem';
  unit: string;
  targetValue: number;
  currentValue: number;
  deadline: string;
  category: string;
  priority: 'Alta' | 'Média' | 'Baixa';
  horizon: 'Anual' | 'Longo Prazo';
  year?: string;
}

export interface AgendaEvent {
  id: string;
  date: string; // Formato YYYY-MM-DD
  title: string;
  description: string;
  type: string; 
  status?: 'active' | 'canceled'; // Novo campo de status
}

export interface CategoryStructure {
  id: string;
  name: string;
  items: string[];
}

export interface AppConfig {
  person1Name: string;
  person2Name: string;
  categories: CategoryStructure[];
}

export interface AppState {
  config: AppConfig;
  years: {
    [year: string]: {
      [month: string]: MonthData;
    }
  };
  investments: Investment[];
  assets: PhysicalAsset[];
  debts: Debt[];
  goals: Goal[];
  agenda: AgendaEvent[];
}

export interface Investment {
  id: string;
  name: string;
  category: string;
  value: number;
  owner: string; // Dinâmico baseado nos nomes das pessoas
  purpose: string;
  monthlyReturn: number;
}

export interface PhysicalAsset {
  id: string;
  name: string;
  type: string;
  value: number;
}

export interface Debt {
  id: string;
  name: string;
  value: number;
}
