
import React, { useState, useMemo } from 'react';
import { Plus, Target, Trophy, Clock, Trash2, CheckCircle2, CheckSquare, Square, ChevronRight, ListPlus, Zap, Save, X as CloseIcon, LayoutDashboard, TrendingUp, History, ChevronDown, ChevronUp } from 'lucide-react';
import { Goal, GoalStep } from '../types';
import { translations, Language } from '../services/i18n';

interface GoalsViewProps {
  goals: Goal[];
  onUpdateGoals: (goals: Goal[]) => void;
  lang: Language;
}

const GoalsView: React.FC<GoalsViewProps> = ({ goals, onUpdateGoals, lang }) => {
  const [isAddingGoal, setIsAddingGoal] = useState(false);
  const [newGoal, setNewGoal] = useState({ title: '', targetDate: '' });
  const [addingStepToId, setAddingStepToId] = useState<string | null>(null);
  const [newStepTitle, setNewStepTitle] = useState('');
  const [showArchived, setShowArchived] = useState(false);
  
  const t = translations[lang];

  const calculateProgress = (steps: GoalStep[]): number => {
    if (steps.length === 0) return 0;
    const all: GoalStep[] = [];
    const flatten = (sList: GoalStep[]) => sList.forEach(s => { 
      all.push(s); 
      flatten(s.subSteps); 
    });
    flatten(steps);
    const completed = all.filter(s => s.completed).length;
    return Math.round((completed / all.length) * 100);
  };

  const activeGoals = useMemo(() => goals.filter(g => !g.isArchived), [goals]);
  const archivedGoals = useMemo(() => goals.filter(g => g.isArchived), [goals]);

  const globalStats = useMemo(() => {
    if (activeGoals.length === 0) return { avg: 0, completed: 0, total: 0 };
    const avg = Math.round(activeGoals.reduce((acc, g) => acc + g.progress, 0) / activeGoals.length);
    const completed = goals.filter(g => g.progress === 100).length;
    return { avg, completed, total: activeGoals.length };
  }, [activeGoals, goals]);

  const updateGoalFull = (updatedGoal: Goal) => {
    onUpdateGoals(goals.map(g => g.id === updatedGoal.id ? { ...updatedGoal, progress: calculateProgress(updatedGoal.steps) } : g));
  };

  const handleArchiveGoal = (goalId: string) => {
    onUpdateGoals(goals.map(g => g.id === goalId ? { ...g, isArchived: true } : g));
  };

  const handleAddGoal = (e: React.FormEvent) => {
    e.preventDefault();
    const goal: Goal = {
      id: Math.random().toString(36).substr(2, 9),
      title: newGoal.title,
      targetDate: newGoal.targetDate,
      progress: 0,
      steps: [],
      isArchived: false
    };
    onUpdateGoals([goal, ...goals]);
    setIsAddingGoal(false);
    setNewGoal({ title: '', targetDate: '' });
  };

  const handleAddMilestone = (goal: Goal) => {
    if (!newStepTitle.trim()) return;
    const newStep: GoalStep = { 
      id: Math.random().toString(36).substr(2, 9), 
      title: newStepTitle, 
      completed: false, 
      subSteps: [] 
    };
    updateGoalFull({ ...goal, steps: [...goal.steps, newStep] });
    setNewStepTitle('');
    setAddingStepToId(null);
  };

  const StepNode: React.FC<{ goal: Goal, step: GoalStep }> = ({ goal, step }) => {
    const [isAddingSub, setIsAddingSub] = useState(false);
    const [subTitle, setSubTitle] = useState('');

    const toggle = () => {
      const updateList = (list: GoalStep[]): GoalStep[] => list.map(s => {
        if (s.id === step.id) {
          const checkAll = (subs: GoalStep[], val: boolean): GoalStep[] => 
            subs.map(child => ({ ...child, completed: val, subSteps: checkAll(child.subSteps, val) }));
          return { ...s, completed: !s.completed, subSteps: checkAll(s.subSteps, !s.completed) };
        }
        return { ...s, subSteps: updateList(s.subSteps) };
      });
      updateGoalFull({ ...goal, steps: updateList(goal.steps) });
    };

    const addSub = () => {
      if (!subTitle.trim()) return;
      const updateList = (list: GoalStep[]): GoalStep[] => list.map(s => {
        if (s.id === step.id) {
          return { 
            ...s, 
            subSteps: [...s.subSteps, { id: Math.random().toString(36).substr(2, 9), title: subTitle, completed: false, subSteps: [] }] 
          };
        }
        return { ...s, subSteps: updateList(s.subSteps) };
      });
      updateGoalFull({ ...goal, steps: updateList(goal.steps) });
      setSubTitle('');
      setIsAddingSub(false);
    };

    const del = () => {
      const updateList = (list: GoalStep[]): GoalStep[] => list.filter(s => s.id !== step.id).map(s => ({ ...s, subSteps: updateList(s.subSteps) }));
      updateGoalFull({ ...goal, steps: updateList(goal.steps) });
    };

    return (
      <div className="ml-2 md:ml-4 border-l-2 border-indigo-100/50 pl-3 md:pl-5 py-2">
        <div className="flex items-center group gap-2">
          <button onClick={toggle} className={`flex-shrink-0 transition-colors ${step.completed ? 'text-green-500' : 'text-slate-300 hover:text-indigo-50'}`}>
            {step.completed ? <CheckSquare size={20} /> : <Square size={20} />}
          </button>
          <span className={`text-sm flex-1 leading-tight ${step.completed ? 'text-slate-400 line-through font-normal' : 'text-slate-700 font-semibold'}`}>{step.title}</span>
          {!goal.isArchived && (
            <div className="flex items-center gap-1 opacity-100 md:opacity-0 group-hover:opacity-100 transition-opacity">
              <button onClick={() => setIsAddingSub(!isAddingSub)} className="p-1.5 hover:bg-indigo-50 text-indigo-500 rounded-lg"><Plus size={16} /></button>
              <button onClick={del} className="p-1.5 hover:bg-red-50 text-red-500 rounded-lg"><Trash2 size={16} /></button>
            </div>
          )}
        </div>
        
        {isAddingSub && !goal.isArchived && (
          <div className="mt-2 flex gap-2 ml-7">
            <input 
              autoFocus
              className="flex-1 text-xs p-2 bg-white border border-indigo-200 rounded-lg focus:ring-2 focus:ring-indigo-500 outline-none shadow-sm"
              placeholder="Sub-step..."
              value={subTitle}
              onChange={e => setSubTitle(e.target.value)}
              onKeyDown={e => e.key === 'Enter' && addSub()}
            />
            <button onClick={addSub} className="p-2 bg-indigo-600 text-white rounded-lg shadow-md hover:bg-indigo-700"><Save size={14} /></button>
            <button onClick={() => setIsAddingSub(false)} className="p-2 bg-slate-100 text-slate-400 rounded-lg hover:bg-slate-200"><CloseIcon size={14} /></button>
          </div>
        )}

        <div className="mt-1">
          {step.subSteps.map(s => <StepNode key={s.id} goal={goal} step={s} />)}
        </div>
      </div>
    );
  };

  return (
    <div className="space-y-8 md:space-y-12 pb-16">
      {/* Header & Global Stats Card */}
      <div className="flex flex-col gap-8">
        <div className="flex flex-col md:flex-row justify-between items-start md:items-end gap-4 px-1 md:px-0">
          <div>
            <h2 className="text-4xl md:text-5xl font-black text-slate-900 tracking-tight leading-none">Strategic Hub</h2>
            <p className="text-slate-500 mt-3 font-medium flex items-center text-sm md:text-base">
              <Target size={20} className="mr-2 text-indigo-500" />
              Manage objectives and track execution milestones.
            </p>
          </div>
          <button 
            onClick={() => setIsAddingGoal(true)} 
            className="w-full md:w-auto px-10 py-5 bg-indigo-600 text-white font-black rounded-3xl shadow-2xl shadow-indigo-200 hover:bg-indigo-700 active:scale-95 transition-all flex items-center justify-center gap-2 group"
          >
            <Plus size={24} strokeWidth={3} className="group-hover:rotate-90 transition-transform" /> 
            Launch New Objective
          </button>
        </div>

        {activeGoals.length > 0 && (
          <div className="bg-white rounded-[2.5rem] p-8 md:p-10 border border-slate-100 shadow-sm flex flex-col md:flex-row gap-8 items-center">
            <div className="flex-1 w-full space-y-4">
              <div className="flex justify-between items-end">
                <div className="space-y-1">
                  <h3 className="text-[11px] font-black uppercase tracking-[0.2em] text-indigo-500 flex items-center gap-2">
                    <TrendingUp size={14} /> Global Mastery
                  </h3>
                  <p className="text-2xl font-black text-slate-900">Active Completion Score</p>
                </div>
                <span className="text-4xl font-black text-indigo-600">{globalStats.avg}%</span>
              </div>
              <div className="h-4 bg-slate-100 rounded-full overflow-hidden p-1 border border-slate-50 relative">
                <div 
                  className="h-full bg-gradient-to-r from-blue-500 via-indigo-600 to-indigo-800 rounded-full transition-all duration-1500 shadow-[0_0_15px_rgba(79,70,229,0.4)] relative" 
                  style={{ width: `${globalStats.avg}%` }}
                >
                  <div className="absolute inset-0 bg-[length:20px_20px] bg-gradient-to-r from-white/10 to-transparent animate-shimmer"></div>
                </div>
              </div>
            </div>
          </div>
        )}
      </div>

      {/* Goal Grid */}
      <div className="grid grid-cols-1 lg:grid-cols-2 gap-8 md:gap-12">
        {activeGoals.length === 0 && !isAddingGoal && (
          <div className="col-span-full py-24 bg-white border-4 border-dashed border-slate-100 rounded-[3.5rem] flex flex-col items-center justify-center text-slate-400">
            <Trophy size={60} className="mb-6 opacity-10" />
            <p className="font-black text-lg text-slate-300">No active objectives.</p>
          </div>
        )}

        {isAddingGoal && (
          <div className="bg-white p-8 md:p-12 rounded-[3rem] border-4 border-indigo-500 shadow-2xl space-y-8 animate-in zoom-in-95 duration-300">
            <h3 className="text-2xl font-black text-slate-900">Blueprint Objective</h3>
            <form onSubmit={handleAddGoal} className="space-y-6">
              <div>
                <label className="block text-[10px] font-black text-slate-400 uppercase tracking-[0.2em] mb-3">Goal Subject</label>
                <input required className="w-full px-7 py-5 bg-slate-50 border-none rounded-3xl focus:ring-4 focus:ring-indigo-50 text-xl font-bold" placeholder="e.g. Master React Architecture" value={newGoal.title} onChange={e => setNewGoal({...newGoal, title: e.target.value})} />
              </div>
              <div>
                <label className="block text-[10px] font-black text-slate-400 uppercase tracking-[0.2em] mb-3">Deadline</label>
                <input required type="date" className="w-full px-7 py-5 bg-slate-50 border-none rounded-3xl focus:ring-4 focus:ring-indigo-50 font-bold" value={newGoal.targetDate} onChange={e => setNewGoal({...newGoal, targetDate: e.target.value})} />
              </div>
              <div className="flex gap-4">
                <button type="submit" className="flex-1 py-5 bg-indigo-600 text-white font-black rounded-3xl">Initiate</button>
                <button type="button" onClick={() => setIsAddingGoal(false)} className="px-8 py-5 bg-slate-100 text-slate-500 font-bold rounded-3xl">Cancel</button>
              </div>
            </form>
          </div>
        )}

        {activeGoals.map(goal => (
          <div key={goal.id} className="bg-white rounded-[3rem] md:rounded-[4rem] border border-slate-100 shadow-xl p-8 md:p-12 flex flex-col group relative overflow-hidden">
            <div className="flex justify-between items-start mb-8">
              <div className="p-5 bg-indigo-50 text-indigo-600 rounded-[2rem]"><Trophy size={40} /></div>
              <button 
                onClick={() => confirm('Delete objective?') && onUpdateGoals(goals.filter(g => g.id !== goal.id))}
                className="p-4 text-slate-200 hover:text-red-500 transition-all bg-slate-50 rounded-2xl"
              >
                <Trash2 size={24} />
              </button>
            </div>
            
            <h3 className="text-3xl md:text-4xl font-black text-slate-900 mb-3 leading-tight tracking-tight">{goal.title}</h3>
            <p className="text-[11px] text-slate-400 font-black mb-10 flex items-center uppercase tracking-widest">
              <Clock size={16} className="mr-2" /> 
              Due: {new Date(goal.targetDate).toLocaleDateString()}
            </p>
            
            <div className="mb-10">
              <div className="flex justify-between items-end mb-4">
                <span className="text-[11px] font-black text-slate-400 uppercase tracking-[0.2em]">{t.progress}</span>
                <span className="text-3xl font-black text-slate-900 leading-none">{goal.progress}%</span>
              </div>
              <div className="h-6 bg-slate-100 rounded-full overflow-hidden p-1.5 border border-slate-50 shadow-inner">
                <div 
                  className="h-full bg-gradient-to-r from-indigo-500 via-indigo-600 to-indigo-800 rounded-full transition-all duration-1000 ease-out shadow-[0_0_15px_rgba(79,70,229,0.3)]" 
                  style={{ width: `${goal.progress}%` }}
                />
              </div>
            </div>

            <div className="flex-1 bg-slate-50/80 p-6 md:p-10 rounded-[3rem] border border-slate-100">
              <div className="flex items-center gap-3 mb-8">
                <div className="p-2.5 bg-indigo-600 text-white rounded-xl shadow-lg"><Zap size={18} /></div>
                <h4 className="text-[11px] font-black uppercase tracking-[0.2em] text-slate-500 leading-none">{t.milestones}</h4>
              </div>
              
              <div className="space-y-2 mb-8 max-h-[400px] overflow-y-auto custom-scrollbar pr-3">
                {goal.steps.map(step => <StepNode key={step.id} goal={goal} step={step} />)}
              </div>

              {!goal.isArchived && (
                <div className="mt-6">
                  {addingStepToId === goal.id ? (
                    <div className="flex flex-col gap-3 p-5 bg-white border-2 border-indigo-100 rounded-[2.5rem] shadow-2xl animate-in slide-in-from-bottom-4">
                      <input 
                        autoFocus
                        className="w-full text-base p-4 bg-slate-50 border-none rounded-2xl font-bold"
                        placeholder="Define next milestone..."
                        value={newStepTitle}
                        onChange={e => setNewStepTitle(e.target.value)}
                        onKeyDown={e => e.key === 'Enter' && handleAddMilestone(goal)}
                      />
                      <div className="flex gap-3">
                        <button onClick={() => handleAddMilestone(goal)} className="flex-1 py-4 bg-indigo-600 text-white font-black rounded-2xl shadow-lg">Save</button>
                        <button onClick={() => setAddingStepToId(null)} className="px-6 py-4 bg-slate-100 text-slate-500 font-bold rounded-2xl">X</button>
                      </div>
                    </div>
                  ) : (
                    <button 
                      onClick={() => setAddingStepToId(goal.id)}
                      className="w-full flex items-center justify-center gap-3 py-6 bg-white border-4 border-dashed border-indigo-100 text-indigo-600 font-black text-sm uppercase tracking-[0.15em] rounded-[2.5rem] hover:bg-indigo-600 hover:text-white transition-all group"
                    >
                      <Plus size={24} className="group-hover:rotate-180 transition-transform duration-500" />
                      Add Milestone
                    </button>
                  )}
                </div>
              )}
            </div>

            {goal.progress === 100 && (
              <div className="absolute inset-0 bg-white/60 backdrop-blur-[2px] z-20 flex flex-col items-center justify-center p-8 text-center animate-in fade-in duration-500">
                <div className="w-24 h-24 bg-green-500 text-white rounded-full flex items-center justify-center mb-6 shadow-2xl animate-bounce">
                  <CheckCircle2 size={48} />
                </div>
                <h3 className="text-3xl font-black text-slate-900 mb-2">Victory!</h3>
                <p className="text-slate-500 font-bold max-w-xs">Mission parameters fulfilled. Archive this objective for the history books.</p>
                <button 
                  onClick={() => handleArchiveGoal(goal.id)}
                  className="mt-8 px-10 py-4 bg-slate-900 text-white font-black rounded-3xl hover:bg-slate-800 shadow-xl transition-all"
                >
                  Archive Objective
                </button>
              </div>
            )}
          </div>
        ))}
      </div>

      {/* MISSION HISTORY (Archived Goals Subsection) */}
      {archivedGoals.length > 0 && (
        <section className="mt-16 border-t border-slate-200 pt-16">
          <button 
            onClick={() => setShowArchived(!showArchived)}
            className="flex items-center gap-4 group w-full text-left"
          >
            <div className="p-4 bg-slate-100 text-slate-400 rounded-2xl group-hover:bg-slate-200 transition-colors">
              <History size={24} />
            </div>
            <div className="flex-1">
              <h3 className="text-xl font-black text-slate-800 flex items-center gap-3 uppercase tracking-tighter">
                Mission History
                <span className="bg-slate-200 text-slate-500 px-3 py-0.5 rounded-full text-xs font-black">{archivedGoals.length}</span>
              </h3>
              <p className="text-xs text-slate-400 font-bold uppercase tracking-widest mt-1">Review finalized strategic objectives</p>
            </div>
            {showArchived ? <ChevronUp className="text-slate-400" /> : <ChevronDown className="text-slate-400" />}
          </button>

          {showArchived && (
            <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6 mt-10 animate-in slide-in-from-top-4">
              {archivedGoals.map(goal => (
                <div key={goal.id} className="bg-slate-50 border border-slate-200 p-8 rounded-[2.5rem] opacity-75 grayscale hover:grayscale-0 transition-all group">
                  <div className="flex justify-between items-center mb-6">
                    <Trophy size={24} className="text-slate-300" />
                    <button 
                      onClick={() => confirm('Delete forever?') && onUpdateGoals(goals.filter(g => g.id !== goal.id))}
                      className="p-2 text-slate-300 hover:text-red-500"
                    >
                      <Trash2 size={16} />
                    </button>
                  </div>
                  <h4 className="text-xl font-black text-slate-700 mb-2">{goal.title}</h4>
                  <div className="flex items-center justify-between text-[10px] font-black text-slate-400 uppercase tracking-widest mb-6">
                    <span>Final Success</span>
                    <span className="text-green-600">100%</span>
                  </div>
                  <div className="h-1.5 bg-slate-200 rounded-full overflow-hidden">
                    <div className="h-full bg-green-500 w-full" />
                  </div>
                  <p className="mt-6 text-[9px] font-bold text-slate-400 text-center uppercase tracking-widest">Completed on {new Date().toLocaleDateString()}</p>
                </div>
              ))}
            </div>
          )}
        </section>
      )}

      <style>{`
        @keyframes shimmer {
          0% { background-position: -100% 0; }
          100% { background-position: 100% 0; }
        }
        .animate-shimmer {
          animation: shimmer 2s linear infinite;
        }
        .custom-scrollbar::-webkit-scrollbar {
          width: 5px;
        }
        .custom-scrollbar::-webkit-scrollbar-track {
          background: transparent;
        }
        .custom-scrollbar::-webkit-scrollbar-thumb {
          background: #e2e8f0;
          border-radius: 10px;
        }
      `}</style>
    </div>
  );
};

export default GoalsView;
