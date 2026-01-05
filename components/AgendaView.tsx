
import React, { useState } from 'react';
import { AppState, AgendaEvent } from '../types';
import { 
  ChevronLeft, ChevronRight, Plus, Trash2, 
  Calendar, Clock, Tag, FileText, X, Check,
  Plane, Stethoscope, Briefcase, GraduationCap,
  Sparkles, MapPin, Bell, Ban, RotateCcw
} from 'lucide-react';

interface AgendaViewProps {
  state: AppState;
  onUpdate: (updatedState: AppState) => void;
}

export const AgendaView: React.FC<AgendaViewProps> = ({ state, onUpdate }) => {
  const [currentDate, setCurrentDate] = useState(new Date());
  const [selectedDate, setSelectedDate] = useState<string>(new Date().toISOString().split('T')[0]);
  const [isAdding, setIsAdding] = useState(false);
  const [newEvent, setNewEvent] = useState<Partial<AgendaEvent>>({
    title: '',
    description: '',
    type: ''
  });

  const months = [
    "Janeiro", "Fevereiro", "Março", "Abril", "Maio", "Junho",
    "Julho", "Agosto", "Setembro", "Outubro", "Novembro", "Dezembro"
  ];

  const daysInMonth = (month: number, year: number) => new Date(year, month + 1, 0).getDate();
  const firstDayOfMonth = (month: number, year: number) => new Date(year, month, 1).getDay();

  const handlePrevMonth = () => {
    setCurrentDate(new Date(currentDate.getFullYear(), currentDate.getMonth() - 1, 1));
  };

  const handleNextMonth = () => {
    setCurrentDate(new Date(currentDate.getFullYear(), currentDate.getMonth() + 1, 1));
  };

  const handleYearChange = (year: number) => {
    setCurrentDate(new Date(year, currentDate.getMonth(), 1));
  };

  const addEvent = () => {
    if (!newEvent.title) return;
    const event: AgendaEvent = {
      id: Date.now().toString(),
      date: selectedDate,
      title: newEvent.title || 'Compromisso',
      description: newEvent.description || '',
      type: newEvent.type || 'Geral',
      status: 'active'
    };

    onUpdate({
      ...state,
      agenda: [...(state.agenda || []), event]
    });

    setNewEvent({ title: '', description: '', type: '' });
    setIsAdding(false);
  };

  const removeEvent = (id: string) => {
    onUpdate({
      ...state,
      agenda: state.agenda.filter(e => e.id !== id)
    });
  };

  const toggleEventStatus = (id: string) => {
    onUpdate({
      ...state,
      agenda: state.agenda.map(e => {
        if (e.id === id) {
          return { ...e, status: e.status === 'canceled' ? 'active' : 'canceled' };
        }
        return e;
      })
    });
  };

  const year = currentDate.getFullYear();
  const month = currentDate.getMonth();
  const days = daysInMonth(month, year);
  const firstDay = firstDayOfMonth(month, year);

  const yearsOptions = Array.from({ length: 10 }, (_, i) => year - 5 + i);

  const eventsOnDay = (dateStr: string) => {
    return (state.agenda || []).filter(e => e.date === dateStr);
  };

  const renderCalendar = () => {
    const calendarDays = [];
    for (let i = 0; i < firstDay; i++) {
      calendarDays.push(<div key={`empty-${i}`} className="h-14 md:h-24" />);
    }

    for (let d = 1; d <= days; d++) {
      const dateStr = `${year}-${String(month + 1).padStart(2, '0')}-${String(d).padStart(2, '0')}`;
      const isSelected = selectedDate === dateStr;
      const dayEvents = eventsOnDay(dateStr);
      const isToday = new Date().toISOString().split('T')[0] === dateStr;

      calendarDays.push(
        <button
          key={d}
          onClick={() => setSelectedDate(dateStr)}
          className={`h-14 md:h-24 border border-emerald-50 transition-all flex flex-col p-2 relative group ${
            isSelected ? 'bg-emerald-100/50 ring-2 ring-inset ring-emerald-500 z-10' : 'bg-white hover:bg-emerald-50/30'
          }`}
        >
          <span className={`text-xs md:text-sm font-bold ${isSelected ? 'text-emerald-900' : isToday ? 'text-emerald-600 bg-emerald-50 px-1.5 rounded-full' : 'text-emerald-400'}`}>
            {d}
          </span>
          <div className="flex flex-wrap gap-0.5 mt-1 overflow-hidden">
            {dayEvents.map(e => (
              <div key={e.id} className={`w-1.5 h-1.5 rounded-full md:w-full md:h-1 md:rounded-sm ${e.status === 'canceled' ? 'bg-emerald-200' : 'bg-emerald-600'} md:opacity-40`} />
            ))}
          </div>
          {dayEvents.length > 0 && (
            <div className="hidden md:block text-[8px] font-black uppercase text-emerald-800 mt-auto truncate opacity-60">
              {dayEvents.filter(e => e.status !== 'canceled').length} Ativos
            </div>
          )}
        </button>
      );
    }

    return calendarDays;
  };

  const selectedEvents = eventsOnDay(selectedDate);
  const formattedSelectedDate = new Date(selectedDate + 'T00:00:00').toLocaleDateString('pt-BR', { 
    weekday: 'long', day: 'numeric', month: 'long' 
  });

  return (
    <div className="space-y-8 animate-in fade-in duration-500 max-w-6xl mx-auto">
      <header className="flex flex-col md:flex-row justify-between items-start md:items-center gap-6">
        <div>
          <h2 className="text-4xl font-black text-emerald-900 tracking-tight">Agenda Familiar</h2>
          <p className="text-emerald-600 font-medium flex items-center gap-2">
            <Sparkles className="w-4 h-4" /> Planeje seus momentos juntos.
          </p>
        </div>
        
        <div className="flex items-center gap-4 w-full md:w-auto">
          <button 
            onClick={() => setIsAdding(true)}
            className="flex-1 md:flex-none bg-emerald-800 text-white px-8 py-4 rounded-2xl shadow-xl hover:bg-emerald-700 transition-all flex items-center gap-3 font-bold justify-center"
          >
            <Plus className="w-5 h-5" />
            Novo Compromisso
          </button>
        </div>
      </header>

      <div className="grid grid-cols-1 lg:grid-cols-12 gap-8">
        <div className="lg:col-span-8 glass-card rounded-[2.5rem] p-4 md:p-8 shadow-sm border border-emerald-100">
          <div className="flex items-center justify-between mb-8">
            <div className="flex items-center gap-4">
              <h3 className="text-2xl font-black text-emerald-900">{months[month]}</h3>
              <select 
                value={year} 
                onChange={(e) => handleYearChange(Number(e.target.value))}
                className="bg-emerald-50 text-emerald-800 font-black px-4 py-1.5 rounded-xl border-none outline-none cursor-pointer text-sm"
              >
                {yearsOptions.map(y => <option key={y} value={y}>{y}</option>)}
              </select>
            </div>
            <div className="flex gap-2">
              <button onClick={handlePrevMonth} className="p-2 bg-emerald-50 text-emerald-600 rounded-xl hover:bg-emerald-100 transition-all">
                <ChevronLeft className="w-5 h-5" />
              </button>
              <button onClick={handleNextMonth} className="p-2 bg-emerald-50 text-emerald-600 rounded-xl hover:bg-emerald-100 transition-all">
                <ChevronRight className="w-5 h-5" />
              </button>
            </div>
          </div>

          <div className="grid grid-cols-7 gap-0 border border-emerald-100 rounded-2xl overflow-hidden shadow-sm">
            {['Dom', 'Seg', 'Ter', 'Qua', 'Qui', 'Sex', 'Sáb'].map(day => (
              <div key={day} className="bg-emerald-800 text-white text-[10px] font-black uppercase tracking-widest text-center py-3">
                {day}
              </div>
            ))}
            {renderCalendar()}
          </div>
        </div>

        <div className="lg:col-span-4 space-y-6">
          <div className="glass-card rounded-[2.5rem] p-8 shadow-sm border border-emerald-100 bg-emerald-50/20 h-full flex flex-col">
            <div className="mb-6">
              <p className="text-[10px] font-black text-emerald-400 uppercase tracking-widest mb-1">Agenda para</p>
              <h4 className="text-xl font-black text-emerald-900 capitalize">{formattedSelectedDate}</h4>
            </div>

            <div className="flex-1 space-y-4 overflow-y-auto no-scrollbar max-h-[500px]">
              {selectedEvents.length === 0 ? (
                <div className="py-12 text-center space-y-3">
                  <div className="w-12 h-12 bg-emerald-100 text-emerald-300 rounded-full flex items-center justify-center mx-auto">
                    <Calendar className="w-6 h-6" />
                  </div>
                  <p className="text-emerald-400 font-medium text-sm">Nenhum compromisso para este dia.</p>
                </div>
              ) : (
                selectedEvents.map(event => (
                  <div key={event.id} className={`bg-white p-5 rounded-3xl border border-emerald-50 shadow-sm group hover:border-emerald-200 transition-all ${event.status === 'canceled' ? 'opacity-50' : ''}`}>
                    <div className="flex justify-between items-start mb-2">
                      <span className={`px-3 py-1 text-[9px] font-black uppercase rounded-full ${event.status === 'canceled' ? 'bg-gray-100 text-gray-400' : 'bg-emerald-100 text-emerald-700'}`}>
                        {event.status === 'canceled' ? 'Cancelado' : event.type}
                      </span>
                      <div className="flex items-center gap-1">
                        <button 
                          onClick={() => toggleEventStatus(event.id)}
                          className="p-1.5 text-emerald-300 hover:text-emerald-600 transition-colors"
                          title={event.status === 'canceled' ? 'Reativar Evento' : 'Cancelar Evento'}
                        >
                          {event.status === 'canceled' ? <RotateCcw className="w-4 h-4" /> : <Ban className="w-4 h-4" />}
                        </button>
                        <button 
                          onClick={() => removeEvent(event.id)}
                          className="p-1.5 text-rose-200 hover:text-rose-500 transition-colors"
                          title="Excluir Permanentemente"
                        >
                          <Trash2 className="w-4 h-4" />
                        </button>
                      </div>
                    </div>
                    <h5 className={`font-black text-emerald-900 text-base leading-tight ${event.status === 'canceled' ? 'line-through decoration-emerald-300' : ''}`}>
                      {event.title}
                    </h5>
                    {event.description && (
                      <p className="text-xs text-emerald-600 mt-2 line-clamp-2 italic">{event.description}</p>
                    )}
                  </div>
                ))
              )}
            </div>
          </div>
        </div>
      </div>

      {isAdding && (
        <div className="fixed inset-0 z-[60] flex items-center justify-center p-4 bg-emerald-950/80 backdrop-blur-md animate-in fade-in duration-300">
          <div className="glass-card w-full max-w-lg rounded-[3rem] shadow-2xl border-4 border-white/20 p-8 overflow-hidden relative">
            <div className="flex justify-between items-center mb-8">
              <h3 className="text-2xl font-black text-emerald-900 flex items-center gap-3">
                <Bell className="w-8 h-8 text-emerald-600" /> Novo Evento
              </h3>
              <button onClick={() => setIsAdding(false)} className="p-2 hover:bg-emerald-50 rounded-full transition-all text-emerald-300">
                <X className="w-6 h-6" />
              </button>
            </div>

            <div className="space-y-6">
              <div>
                <label className="block text-[10px] font-black text-emerald-400 uppercase mb-2 tracking-widest">Título do Compromisso</label>
                <div className="relative">
                  <FileText className="absolute left-4 top-1/2 -translate-y-1/2 w-5 h-5 text-emerald-200" />
                  <input 
                    autoFocus
                    type="text" 
                    value={newEvent.title}
                    onChange={(e) => setNewEvent({...newEvent, title: e.target.value})}
                    placeholder="O que está planejado?"
                    className="w-full bg-emerald-50/50 border-2 border-emerald-100 rounded-2xl pl-12 pr-6 py-4 outline-none focus:border-emerald-500 transition-all font-bold text-emerald-900"
                  />
                </div>
              </div>

              <div className="grid grid-cols-2 gap-4">
                <div>
                  <label className="block text-[10px] font-black text-emerald-400 uppercase mb-2 tracking-widest">Data</label>
                  <input 
                    type="date" 
                    value={selectedDate}
                    onChange={(e) => setSelectedDate(e.target.value)}
                    className="w-full bg-emerald-50/50 border-2 border-emerald-100 rounded-2xl px-4 py-4 outline-none font-bold text-emerald-900 cursor-pointer"
                  />
                </div>
                <div>
                  <label className="block text-[10px] font-black text-emerald-400 uppercase mb-2 tracking-widest">Tipo (Livre)</label>
                  <div className="relative">
                    <Tag className="absolute left-4 top-1/2 -translate-y-1/2 w-4 h-4 text-emerald-200" />
                    <input 
                      type="text" 
                      value={newEvent.type}
                      onChange={(e) => setNewEvent({...newEvent, type: e.target.value})}
                      placeholder="Ex: Viagem, Médico..."
                      className="w-full bg-emerald-50/50 border-2 border-emerald-100 rounded-2xl pl-10 pr-4 py-4 outline-none font-bold text-emerald-900"
                    />
                  </div>
                </div>
              </div>

              <div>
                <label className="block text-[10px] font-black text-emerald-400 uppercase mb-2 tracking-widest">Descrição / Notas</label>
                <textarea 
                  value={newEvent.description}
                  onChange={(e) => setNewEvent({...newEvent, description: e.target.value})}
                  placeholder="Detalhes adicionais ou localização..."
                  className="w-full bg-emerald-50/50 border-2 border-emerald-100 rounded-2xl px-6 py-4 outline-none focus:border-emerald-500 h-24 resize-none font-medium"
                />
              </div>
            </div>

            <div className="flex gap-4 mt-8">
              <button 
                onClick={addEvent}
                className="flex-1 bg-emerald-800 text-white font-black py-5 rounded-2xl hover:bg-emerald-700 transition-all shadow-lg uppercase tracking-widest text-xs"
              >
                Salvar na Agenda
              </button>
              <button 
                onClick={() => setIsAdding(false)}
                className="px-8 py-5 border-2 border-emerald-100 text-emerald-800 font-bold rounded-2xl hover:bg-emerald-50 transition-all"
              >
                Cancelar
              </button>
            </div>
          </div>
        </div>
      )}
    </div>
  );
};
