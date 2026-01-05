
import { CategoryStructure } from './types';

export const CATEGORIES: CategoryStructure[] = [
  {
    id: "casa",
    name: "Casa",
    items: ["Água", "Energia", "Telefone", "Iptu", "Internet", "Seguro Casa", "Dizimo", "Assinaturas", "Outros", "Faxina"]
  },
  {
    id: "saude",
    name: "Saúde",
    items: ["Remédio", "Convênios", "Outros", "Academia", "Dentista"]
  },
  {
    id: "transporte",
    name: "Transporte",
    items: ["Seguro Carro", "Combustível", "Ipva", "Sem Parar", "Manutenção Carro"]
  },
  {
    id: "lazer",
    name: "Lazer",
    items: ["Restaurante", "Presentes", "Pescaria", "Viagem familia"]
  },
  {
    id: "supermercado",
    name: "Supermercado",
    items: ["Hortfruti", "Açougue", "Alimentação geral", "Outros"]
  },
  {
    id: "cuidados-pessoais",
    name: "Cuidados Pessoais",
    items: ["Cosméticos", "Roupas", "Salão Cabeleireiro"]
  },
  {
    id: "outros",
    name: "Outros",
    items: ["Cursos", "Emergencias", "Investimentos"]
  }
];

export const MONTHS = [
  "Janeiro", "Fevereiro", "Março", "Abril", "Maio", "Junho",
  "Julho", "Agosto", "Setembro", "Outubro", "Novembro", "Dezembro"
];

export const INVESTMENT_CATEGORIES = [
  "CDB", "Ações", "FIIs", "Tesouro", "Cripto", "Reserva Emergência", "Outros"
];

export const INVESTMENT_PURPOSES = [
  "Aposentadoria",
  "Troca de Carro",
  "Viagem dos Sonhos",
  "Faculdade Filho",
  "Reserva de Emergência",
  "Casa Própria",
  "Independência Financeira",
  "Casamento",
  "Empreendimento",
  "Outros"
];
