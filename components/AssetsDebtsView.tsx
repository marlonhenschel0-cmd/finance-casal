
import React, { useState } from 'react';
import { AppState, PhysicalAsset, Debt } from '../types';
import { SmartInput } from './SmartInput';
import { formatCurrency } from '../utils';
import { Building2, ShieldAlert, Plus, Trash2, Tag } from 'lucide-react';

interface AssetsDebtsViewProps {
  state: AppState;
  onUpdate: (updatedState: AppState) => void;
}

export const AssetsDebtsView: React.FC<AssetsDebtsViewProps> = ({ state, onUpdate }) => {
  const [newAsset, setNewAsset] = useState({ name: '', type: '', value: 0 });
  const [newDebt, setNewDebt] = useState({ name: '', value: 0 });

  const addAsset = () => {
    if (!newAsset.name || !newAsset.value || !newAsset.type) return;
    const newState = { ...state, assets: [...state.assets, { ...newAsset, id: Date.now().toString() }] };
    onUpdate(newState);
    setNewAsset({ name: '', type: '', value: 0 });
  };

  const addDebt = () => {
    if (!newDebt.name || !newDebt.value) return;
    const newState = { ...state, debts: [...state.debts, { ...newDebt, id: Date.now().toString() }] };
    onUpdate(newState);
    setNewDebt({ name: '', value: 0 });
  };

  const removeAsset = (id: string) => {
    onUpdate({ ...state, assets: state.assets.filter(a => a.id !== id) });
  };

  const removeDebt = (id: string) => {
    onUpdate({ ...state, debts: state.debts.filter(d => d.id !== id) });
  };

  const totalBens = state.assets.reduce((acc, a) => acc + a.value, 0);
  const totalDividas = state.debts.reduce((acc, d) => acc + d.value, 0);

  return (
    <div className="space-y-8 animate-in zoom-in-95 duration-500">
      <header className="flex flex-col md:flex-row justify-between items-start md:items-center gap-4">
        <div>
          <h2 className="text-3xl font-bold text-emerald-900">Património e Dívidas</h2>
          <p className="text-emerald-600">Gestão de bens físicos e obrigações financeiras.</p>
        </div>
        <div className="bg-emerald-900 text-white px-6 py-3 rounded-2xl shadow-lg">
          <p className="text-[10px] uppercase font-bold opacity-60">Património Líquido (Físico)</p>
          <p className="text-xl font-black">{formatCurrency(totalBens - totalDividas)}</p>
        </div>
      </header>

      <div className="grid grid-cols-1 lg:grid-cols-2 gap-8">
        {/* Assets Section */}
        <section className="space-y-6">
          <div className="flex items-center gap-3 text-emerald-800 font-bold text-xl px-4">
            <Building2 className="w-6 h-6" />
            <h3>Bens (Ativos Físicos)</h3>
          </div>
          
          <div className="glass-card p-6 rounded-[2.5rem] border-2 border-emerald-100 shadow-sm space-y-4">
            <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
              <div>
                <label className="text-[10px] font-bold text-emerald-500 uppercase mb-1 ml-1">Descrição</label>
                <input 
                  type="text" 
                  placeholder="Ex: Apartamento" 
                  value={newAsset.name}
                  onChange={(e) => setNewAsset({...newAsset, name: e.target.value})}
                  className="w-full bg-white rounded-xl px-4 py-2 border border-emerald-100 outline-none focus:ring-2 focus:ring-emerald-500 transition-all"
                />
              </div>
              <div>
                <label className="text-[10px] font-bold text-emerald-500 uppercase mb-1 ml-1">Tipo</label>
                <input 
                  type="text" 
                  placeholder="Ex: Imóvel" 
                  value={newAsset.type}
                  onChange={(e) => setNewAsset({...newAsset, type: e.target.value})}
                  className="w-full bg-white rounded-xl px-4 py-2 border border-emerald-100 outline-none focus:ring-2 focus:ring-emerald-500 transition-all"
                />
              </div>
            </div>
            <div>
              <label className="text-[10px] font-bold text-emerald-500 uppercase mb-1 ml-1 block">Valor Estimado</label>
              <SmartInput value={newAsset.value} onChange={(v) => setNewAsset({...newAsset, value: v})} />
            </div>
            <button 
              onClick={addAsset}
              className="w-full bg-emerald-800 text-white font-bold py-3 rounded-xl flex items-center justify-center gap-2 hover:bg-emerald-700 transition-all shadow-md active:scale-95"
            >
              <Plus className="w-5 h-5" /> Adicionar Bem
            </button>
          </div>

          <div className="space-y-3">
            {state.assets.length === 0 ? (
              <p className="text-center py-8 text-emerald-400 font-medium italic">Nenhum bem registado.</p>
            ) : (
              state.assets.map(asset => (
                <div key={asset.id} className="flex justify-between items-center bg-white/70 p-5 rounded-[2rem] border border-emerald-50 shadow-sm group hover:border-emerald-200 transition-all">
                  <div className="flex items-center gap-4">
                    <div className="bg-emerald-50 p-3 rounded-2xl text-emerald-600">
                      <Building2 className="w-5 h-5" />
                    </div>
                    <div>
                      <div className="flex items-center gap-2">
                        <p className="text-sm font-bold text-emerald-900">{asset.name}</p>
                        <span className="flex items-center gap-1 px-2 py-0.5 rounded-full bg-emerald-100 text-emerald-700 text-[9px] font-black uppercase">
                          <Tag className="w-2 h-2" /> {asset.type}
                        </span>
                      </div>
                      <p className="text-lg font-black text-emerald-600">{formatCurrency(asset.value)}</p>
                    </div>
                  </div>
                  <button onClick={() => removeAsset(asset.id)} className="p-2 text-rose-300 hover:text-rose-500 hover:bg-rose-50 rounded-xl opacity-0 group-hover:opacity-100 transition-all">
                    <Trash2 className="w-5 h-5" />
                  </button>
                </div>
              ))
            )}
          </div>
        </section>

        {/* Debts Section */}
        <section className="space-y-6">
          <div className="flex items-center gap-3 text-rose-800 font-bold text-xl px-4">
            <ShieldAlert className="w-6 h-6" />
            <h3>Dívidas (Passivos)</h3>
          </div>

          <div className="glass-card p-6 rounded-[2.5rem] border-2 border-rose-100 shadow-sm space-y-4">
            <div>
              <label className="text-[10px] font-bold text-rose-500 uppercase mb-1 ml-1 block">Descrição da Dívida</label>
              <input 
                type="text" 
                placeholder="Ex: Financiamento Veicular" 
                value={newDebt.name}
                onChange={(e) => setNewDebt({...newDebt, name: e.target.value})}
                className="w-full bg-white rounded-xl px-4 py-2 border border-rose-100 outline-none focus:ring-2 focus:ring-rose-500 transition-all"
              />
            </div>
            <div>
              <label className="text-[10px] font-bold text-rose-500 uppercase mb-1 ml-1 block">Valor Devedor</label>
              <SmartInput value={newDebt.value} onChange={(v) => setNewDebt({...newDebt, value: v})} />
            </div>
            <button 
              onClick={addDebt}
              className="w-full bg-rose-600 text-white font-bold py-3 rounded-xl flex items-center justify-center gap-2 hover:bg-rose-700 transition-all shadow-md active:scale-95"
            >
              <Plus className="w-5 h-5" /> Adicionar Dívida
            </button>
          </div>

          <div className="space-y-3">
            {state.debts.length === 0 ? (
              <p className="text-center py-8 text-rose-300 font-medium italic">Nenhuma dívida registada.</p>
            ) : (
              state.debts.map(debt => (
                <div key={debt.id} className="flex justify-between items-center bg-white/70 p-5 rounded-[2rem] border border-rose-50 shadow-sm group hover:border-rose-200 transition-all">
                  <div className="flex items-center gap-4">
                    <div className="bg-rose-50 p-3 rounded-2xl text-rose-600">
                      <ShieldAlert className="w-5 h-5" />
                    </div>
                    <div>
                      <p className="text-sm font-bold text-rose-900">{debt.name}</p>
                      <p className="text-lg font-black text-rose-600">{formatCurrency(debt.value)}</p>
                    </div>
                  </div>
                  <button onClick={() => removeDebt(debt.id)} className="p-2 text-rose-300 hover:text-rose-500 hover:bg-rose-50 rounded-xl opacity-0 group-hover:opacity-100 transition-all">
                    <Trash2 className="w-5 h-5" />
                  </button>
                </div>
              ))
            )}
          </div>
        </section>
      </div>
    </div>
  );
};
