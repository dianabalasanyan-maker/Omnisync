
import React, { useState, useEffect } from 'react';
import { Calendar, Book, Target, Mail, Plus, Bell, Settings, Search, Menu, X } from 'lucide-react';
import { AppTab, Task, DiaryEntry, Goal } from './types';
import CalendarView from './components/CalendarView';
import DiaryView from './components/DiaryView';
import GoalsView from './components/GoalsView';
import GmailView from './components/GmailView';
import SettingsModal from './components/SettingsModal';
import { translations, Language } from './services/i18n';

const App: React.FC = () => {
  const [activeTab, setActiveTab] = useState<AppTab>('calendar');
  const [isSidebarOpen, setSidebarOpen] = useState(true);
  const [isSettingsOpen, setIsSettingsOpen] = useState(false);
  const [lang, setLang] = useState<Language>('en');
  const [tasks, setTasks] = useState<Task[]>([]);
  const [diaryEntries, setDiaryEntries] = useState<DiaryEntry[]>([]);
  const [goals, setGoals] = useState<Goal[]>([]);
  const [notifications, setNotifications] = useState<string[]>([]);

  const t = translations[lang];

  useEffect(() => {
    const savedTasks = localStorage.getItem('omni_tasks');
    const savedDiary = localStorage.getItem('omni_diary');
    const savedGoals = localStorage.getItem('omni_goals');
    const savedLang = localStorage.getItem('omni_lang') as Language;
    
    if (savedTasks) setTasks(JSON.parse(savedTasks));
    if (savedDiary) setDiaryEntries(JSON.parse(savedDiary));
    if (savedGoals) setGoals(JSON.parse(savedGoals));
    if (savedLang) setLang(savedLang);
  }, []);

  useEffect(() => {
    localStorage.setItem('omni_tasks', JSON.stringify(tasks));
    localStorage.setItem('omni_diary', JSON.stringify(diaryEntries));
    localStorage.setItem('omni_goals', JSON.stringify(goals));
    localStorage.setItem('omni_lang', lang);
  }, [tasks, diaryEntries, goals, lang]);

  const addTask = (task: Task) => {
    const updatedTasks = [...tasks];
    const newConflicts: string[] = [];

    updatedTasks.forEach((existingTask, idx) => {
      const startA = new Date(existingTask.startTime).getTime();
      const endA = new Date(existingTask.endTime).getTime();
      const startB = new Date(task.startTime).getTime();
      const endB = new Date(task.endTime).getTime();

      if (startB < endA && endB > startA) {
        newConflicts.push(existingTask.id);
        // Mark existing task as conflicting with the new one
        updatedTasks[idx] = {
          ...existingTask,
          conflictingWith: [...(existingTask.conflictingWith || []), task.id]
        };
      }
    });

    if (newConflicts.length > 0) {
      task.conflictingWith = newConflicts;
      setNotifications(prev => [...prev, `Scheduling Conflict: "${task.title}" overlaps with ${newConflicts.length} item(s)`]);
    }

    setTasks([...updatedTasks, task]);
  };

  const addGoal = (goal: Goal) => {
    setGoals(prev => [goal, ...prev]);
  };

  const clearData = () => {
    localStorage.clear();
    setTasks([]);
    setDiaryEntries([]);
    setGoals([]);
    window.location.reload();
  };

  const navItems = [
    { id: 'calendar', icon: Calendar, label: t.schedule },
    { id: 'diary', icon: Book, label: t.diary },
    { id: 'goals', icon: Target, label: t.goals },
    { id: 'gmail', icon: Mail, label: t.gmail },
  ];

  return (
    <div className="flex h-screen bg-slate-50 overflow-hidden font-sans">
      {/* Desktop Sidebar */}
      <aside className={`hidden md:flex bg-white border-r border-slate-200 transition-all duration-300 flex-col ${isSidebarOpen ? 'w-64' : 'w-20'}`}>
        <div className="p-6 flex items-center justify-between">
          {isSidebarOpen && <h1 className="text-xl font-bold bg-gradient-to-r from-blue-600 to-indigo-600 bg-clip-text text-transparent">OmniSync</h1>}
          <button onClick={() => setSidebarOpen(!isSidebarOpen)} className="p-2 hover:bg-slate-100 rounded-lg">
            {isSidebarOpen ? <X size={20} /> : <Menu size={20} />}
          </button>
        </div>

        <nav className="flex-1 px-4 space-y-2 mt-4">
          {navItems.map((item) => (
            <button
              key={item.id}
              onClick={() => setActiveTab(item.id as AppTab)}
              className={`w-full flex items-center p-3 rounded-xl transition-all ${
                activeTab === item.id 
                ? 'bg-blue-50 text-blue-600' 
                : 'text-slate-500 hover:bg-slate-50 hover:text-slate-900'
              }`}
            >
              <item.icon size={22} />
              {isSidebarOpen && <span className="ml-4 font-medium">{item.label}</span>}
            </button>
          ))}
        </nav>

        <div className="p-4 border-t border-slate-100">
          <button 
            onClick={() => setIsSettingsOpen(true)}
            className="flex items-center w-full p-3 text-slate-500 hover:text-slate-900 hover:bg-slate-50 rounded-xl transition-all"
          >
            <Settings size={22} />
            {isSidebarOpen && <span className="ml-4 font-medium">{t.settings}</span>}
          </button>
        </div>
      </aside>

      {/* Main Content */}
      <main className="flex-1 flex flex-col overflow-hidden pb-20 md:pb-0">
        <header className="h-16 bg-white border-b border-slate-200 px-4 md:px-8 flex items-center justify-between flex-shrink-0 z-30">
          <div className="flex items-center bg-slate-100 px-4 py-2 rounded-full w-full max-w-xs md:max-w-md">
            <Search size={18} className="text-slate-400" />
            <input 
              type="text" 
              placeholder="Search..." 
              className="bg-transparent border-none focus:ring-0 ml-2 text-sm w-full"
            />
          </div>
          <div className="flex items-center space-x-3 md:space-x-4 ml-4">
            <button className="p-2 hover:bg-slate-100 rounded-full transition-all text-slate-500 relative">
              <Bell size={20} />
              {notifications.length > 0 && (
                <span className="absolute top-1 right-1 w-2.5 h-2.5 bg-red-500 rounded-full border-2 border-white"></span>
              )}
            </button>
            <div className="hidden sm:flex w-9 h-9 md:w-10 md:h-10 rounded-full bg-blue-600 items-center justify-center text-white font-bold text-xs md:text-base">U</div>
          </div>
        </header>

        <section className="flex-1 overflow-y-auto p-4 md:p-8 custom-scrollbar">
          <div className="max-w-7xl mx-auto">
            {activeTab === 'calendar' && <CalendarView tasks={tasks} onAddTask={addTask} onUpdateTasks={setTasks} lang={lang} />}
            {activeTab === 'diary' && <DiaryView entries={diaryEntries} onUpdateEntries={setDiaryEntries} lang={lang} />}
            {activeTab === 'goals' && <GoalsView goals={goals} onUpdateGoals={setGoals} lang={lang} />}
            {activeTab === 'gmail' && <GmailView onImportTask={addTask} onImportGoal={addGoal} lang={lang} />}
          </div>
        </section>
      </main>

      {/* Mobile Bottom Tab Bar */}
      <nav className="md:hidden fixed bottom-0 left-0 right-0 bg-white border-t border-slate-200 flex justify-around items-center h-20 px-2 z-[100] shadow-[0_-4px_20px_rgba(0,0,0,0.05)]">
        {navItems.map((item) => (
          <button
            key={item.id}
            onClick={() => setActiveTab(item.id as AppTab)}
            className={`flex flex-col items-center justify-center w-full h-full transition-all rounded-xl ${
              activeTab === item.id ? 'text-blue-600 bg-blue-50/50' : 'text-slate-400'
            }`}
          >
            <item.icon size={22} strokeWidth={activeTab === item.id ? 2.5 : 2} />
            <span className={`text-[10px] mt-1.5 font-black uppercase tracking-wider ${activeTab === item.id ? 'opacity-100' : 'opacity-60'}`}>{item.label}</span>
          </button>
        ))}
      </nav>

      <SettingsModal 
        isOpen={isSettingsOpen} 
        onClose={() => setIsSettingsOpen(false)} 
        onClearData={clearData} 
        lang={lang}
        onLangChange={setLang}
      />
    </div>
  );
};

export default App;
