
import React, { useState, useMemo } from 'react';
import { ChevronLeft, ChevronRight, Plus, Clock, X, AlertCircle, RefreshCcw, CheckCircle2, History, ChevronDown, ChevronUp, CheckSquare, Square } from 'lucide-react';
import { Task } from '../types';
import { translations, Language } from '../services/i18n';

interface CalendarViewProps {
  tasks: Task[];
  onAddTask: (task: Task) => void;
  onUpdateTasks: (tasks: Task[]) => void;
  lang: Language;
}

const CalendarView: React.FC<CalendarViewProps> = ({ tasks, onAddTask, onUpdateTasks, lang }) => {
  const [currentDate, setCurrentDate] = useState(new Date());
  const [isAdding, setIsAdding] = useState(false);
  const [newTask, setNewTask] = useState({ title: '', startTime: '', description: '' });
  const [showLog, setShowLog] = useState(false);
  
  const t = translations[lang];

  const daysInMonth = new Date(currentDate.getFullYear(), currentDate.getMonth() + 1, 0).getDate();
  const firstDayOfMonth = new Date(currentDate.getFullYear(), currentDate.getMonth(), 1).getDay();
  const monthNames = ["January", "February", "March", "April", "May", "June", "July", "August", "September", "October", "November", "December"];

  const handleAddTaskSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    const start = new Date(newTask.startTime);
    const end = new Date(start.getTime() + 60 * 60 * 1000);

    const task: Task = {
      id: Math.random().toString(36).substr(2, 9),
      title: newTask.title || 'Untitled Task',
      description: newTask.description,
      startTime: newTask.startTime,
      endTime: end.toISOString(),
      color: '#' + Math.floor(Math.random()*16777215).toString(16).padStart(6, '0'),
      completed: false
    };
    onAddTask(task);
    setIsAdding(false);
    setNewTask({ title: '', startTime: '', description: '' });
  };

  const toggleTaskCompletion = (taskId: string) => {
    onUpdateTasks(tasks.map(t => t.id === taskId ? { ...t, completed: !t.completed } : t));
  };

  const handleResolveConflict = (task: Task) => {
    const newStartTime = prompt('Set new start time (e.g. 2024-07-15T10:00):', task.startTime.slice(0, 16));
    if (newStartTime) {
      const updatedTasks = tasks.map(t => {
        if (t.id === task.id) {
          const start = new Date(newStartTime);
          return {
            ...t,
            startTime: start.toISOString(),
            endTime: new Date(start.getTime() + 60 * 60 * 1000).toISOString(),
            conflictingWith: [],
            completed: false
          };
        }
        if (t.conflictingWith?.includes(task.id)) {
          return { ...t, conflictingWith: t.conflictingWith.filter(id => id !== task.id) };
        }
        return t;
      });
      onUpdateTasks(updatedTasks);
    }
  };

  const getDayTasks = (day: number) => {
    return tasks.filter(task => {
      const taskDate = new Date(task.startTime);
      return taskDate.getDate() === day && 
             taskDate.getMonth() === currentDate.getMonth() && 
             taskDate.getFullYear() === currentDate.getFullYear();
    });
  };

  const completedTasks = useMemo(() => 
    tasks.filter(t => t.completed).sort((a, b) => new Date(b.startTime).getTime() - new Date(a.startTime).getTime()), 
    [tasks]
  );

  return (
    <div className="space-y-10 pb-20">
      <div className="flex flex-col sm:flex-row justify-between items-start sm:items-center gap-4 px-1">
        <h2 className="text-3xl md:text-4xl font-black text-slate-900 tracking-tight leading-none">
          {monthNames[currentDate.getMonth()]} {currentDate.getFullYear()}
        </h2>
        <div className="flex items-center space-x-3 w-full sm:w-auto">
          <div className="flex bg-white rounded-xl shadow-sm border border-slate-200 flex-1 sm:flex-none overflow-hidden">
            <button onClick={() => setCurrentDate(new Date(currentDate.getFullYear(), currentDate.getMonth() - 1, 1))} className="flex-1 p-3 hover:bg-slate-50 border-r border-slate-200 flex justify-center"><ChevronLeft size={20} /></button>
            <button onClick={() => setCurrentDate(new Date(currentDate.getFullYear(), currentDate.getMonth() + 1, 1))} className="flex-1 p-3 hover:bg-slate-50 flex justify-center"><ChevronRight size={20} /></button>
          </div>
          <button onClick={() => setIsAdding(true)} className="flex-1 sm:flex-none flex items-center justify-center px-6 py-3 bg-blue-600 text-white rounded-xl font-bold hover:bg-blue-700 shadow-xl shadow-blue-100 transition-all active:scale-95">
            <Plus size={20} className="mr-2" strokeWidth={3} /> {t.newTask}
          </button>
        </div>
      </div>

      <div className="overflow-x-auto rounded-[2.5rem] border border-slate-200 bg-slate-200 shadow-2xl custom-scrollbar">
        <div className="min-w-[800px] grid grid-cols-7 gap-px">
          {['Sun', 'Mon', 'Tue', 'Wed', 'Thu', 'Fri', 'Sat'].map(day => (
            <div key={day} className="bg-slate-50 p-4 text-center text-[10px] font-black text-slate-400 uppercase tracking-widest">{day}</div>
          ))}
          {Array.from({ length: 42 }).map((_, i) => {
            const day = i - firstDayOfMonth + 1;
            const isCurrentMonth = day > 0 && day <= daysInMonth;
            const dayTasks = isCurrentMonth ? getDayTasks(day) : [];

            return (
              <div key={i} className={`min-h-[160px] bg-white p-3 transition-colors ${!isCurrentMonth ? 'bg-slate-50/50 opacity-30' : 'hover:bg-slate-50/20'}`}>
                {isCurrentMonth && (
                  <>
                    <span className={`text-sm font-black mb-3 block ${day === new Date().getDate() && currentDate.getMonth() === new Date().getMonth() ? 'text-blue-600 bg-blue-50 w-8 h-8 rounded-full flex items-center justify-center shadow-sm border border-blue-200' : 'text-slate-400'}`}>{day}</span>
                    <div className="space-y-2">
                      {dayTasks.map(task => {
                        const isConflicting = !task.completed && (task.conflictingWith?.length ?? 0) > 0;
                        return (
                          <div 
                            key={task.id} 
                            className={`group relative text-[10px] p-2 rounded-xl border-l-4 transition-all ${task.completed ? 'bg-slate-50 border-slate-200 opacity-60' : isConflicting ? 'border-red-500 bg-red-50/50 ring-2 ring-red-100 animate-pulse-subtle' : 'bg-white border-slate-100 shadow-sm border'}`}
                            style={{ borderLeftColor: task.completed ? '#cbd5e1' : isConflicting ? '#EF4444' : task.color }}
                          >
                            <div className="flex justify-between items-start gap-1">
                              <button 
                                onClick={() => toggleTaskCompletion(task.id)}
                                className={`flex-shrink-0 mt-0.5 ${task.completed ? 'text-blue-500' : 'text-slate-200 hover:text-blue-400'} transition-colors`}
                              >
                                {task.completed ? <CheckSquare size={12} /> : <Square size={12} />}
                              </button>
                              <div className="flex-1 min-w-0">
                                <div className={`font-black mb-0.5 truncate ${task.completed ? 'text-slate-400 line-through' : 'text-slate-800'}`}>{task.title}</div>
                                <div className="text-slate-400 font-bold">{new Date(task.startTime).toLocaleTimeString([], { hour: '2-digit', minute: '2-digit' })}</div>
                              </div>
                            </div>
                            {isConflicting && (
                              <button 
                                onClick={() => handleResolveConflict(task)}
                                className="mt-2 w-full flex items-center justify-center gap-1.5 py-1.5 bg-red-600 text-white font-black rounded-lg text-[8px] uppercase tracking-tighter hover:bg-red-700 transition-colors shadow-sm"
                              >
                                <RefreshCcw size={10} /> Resolve
                              </button>
                            )}
                          </div>
                        );
                      })}
                    </div>
                  </>
                )}
              </div>
            );
          })}
        </div>
      </div>

      {/* COMPLETED TASKS SUBSECTION (Task Log) */}
      {completedTasks.length > 0 && (
        <section className="mt-12 border-t border-slate-100 pt-12">
          <button 
            onClick={() => setShowLog(!showLog)}
            className="flex items-center gap-4 group w-full text-left"
          >
            <div className="p-4 bg-slate-50 text-slate-300 rounded-2xl group-hover:bg-slate-100 transition-colors">
              <History size={24} />
            </div>
            <div className="flex-1">
              <h3 className="text-xl font-black text-slate-800 flex items-center gap-3 uppercase tracking-tighter">
                Completed Task Log
                <span className="bg-slate-200 text-slate-500 px-3 py-0.5 rounded-full text-xs font-black">{completedTasks.length}</span>
              </h3>
              <p className="text-xs text-slate-400 font-bold uppercase tracking-widest mt-1">Audit trail for month execution</p>
            </div>
            {showLog ? <ChevronUp className="text-slate-400" /> : <ChevronDown className="text-slate-400" />}
          </button>

          {showLog && (
            <div className="mt-8 space-y-3 animate-in slide-in-from-top-2">
              {completedTasks.map(task => (
                <div key={task.id} className="flex items-center gap-6 p-5 bg-white border border-slate-100 rounded-2xl shadow-sm group">
                  <CheckCircle2 size={24} className="text-green-500" />
                  <div className="flex-1">
                    <h4 className="font-bold text-slate-700">{task.title}</h4>
                    <p className="text-[10px] text-slate-400 font-bold uppercase tracking-widest mt-0.5">
                      {new Date(task.startTime).toLocaleDateString()} at {new Date(task.startTime).toLocaleTimeString([], { hour: '2-digit', minute: '2-digit' })}
                    </p>
                  </div>
                  <button 
                    onClick={() => onUpdateTasks(tasks.filter(t => t.id !== task.id))}
                    className="p-3 text-slate-100 hover:text-red-500 hover:bg-red-50 rounded-xl transition-all"
                  >
                    <X size={18} />
                  </button>
                </div>
              ))}
            </div>
          )}
        </section>
      )}

      {isAdding && (
        <div className="fixed inset-0 bg-slate-900/70 backdrop-blur-xl flex items-center justify-center z-[200] p-4">
          <div className="bg-white rounded-[2.5rem] shadow-2xl w-full max-w-md p-8 md:p-10 animate-in zoom-in-95 duration-200">
            <div className="flex justify-between items-center mb-8">
              <h3 className="text-2xl font-black text-slate-900">{t.newTask}</h3>
              <button onClick={() => setIsAdding(false)} className="p-2 text-slate-400 hover:text-slate-600 bg-slate-100 rounded-xl transition-all"><X size={20} /></button>
            </div>
            <form onSubmit={handleAddTaskSubmit} className="space-y-6">
              <div>
                <label className="block text-[10px] font-black text-slate-400 uppercase tracking-widest mb-2">Subject</label>
                <input required type="text" value={newTask.title} onChange={e => setNewTask({...newTask, title: e.target.value})} className="w-full px-5 py-4 bg-slate-50 border-none rounded-2xl focus:ring-4 focus:ring-blue-100 text-lg font-bold" placeholder="Focus for today..." />
              </div>
              <div>
                <label className="block text-[10px] font-black text-slate-400 uppercase tracking-widest mb-2">Time Slot</label>
                <input required type="datetime-local" value={newTask.startTime} onChange={e => setNewTask({...newTask, startTime: e.target.value})} className="w-full px-5 py-4 bg-slate-50 border-none rounded-2xl focus:ring-4 focus:ring-blue-100 font-bold" />
              </div>
              <button type="submit" className="w-full py-5 bg-blue-600 text-white font-black rounded-2xl shadow-xl shadow-blue-100 hover:bg-blue-700 transition-all active:scale-[0.98]">{t.save}</button>
            </form>
          </div>
        </div>
      )}

      <style>{`
        @keyframes pulse-subtle {
          0%, 100% { opacity: 1; transform: scale(1); }
          50% { opacity: 0.97; transform: scale(0.995); }
        }
        .animate-pulse-subtle {
          animation: pulse-subtle 2s cubic-bezier(0.4, 0, 0.6, 1) infinite;
        }
      `}</style>
    </div>
  );
};

export default CalendarView;
