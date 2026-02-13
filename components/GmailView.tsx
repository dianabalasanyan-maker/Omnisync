
import React, { useState } from 'react';
import { Mail, RefreshCw, Send, Star, ExternalLink, Calendar, Loader2, Target, User } from 'lucide-react';
import { GmailMessage, Task, Goal } from '../types';
import { extractTaskFromEmail, extractGoalFromEmail } from '../services/geminiService';

interface GmailViewProps {
  onImportTask: (task: Task) => void;
  onImportGoal: (goal: Goal) => void;
  lang: string;
}

const GmailView: React.FC<GmailViewProps> = ({ onImportTask, onImportGoal, lang }) => {
  const [messages, setMessages] = useState<GmailMessage[]>([
    {
      id: '1',
      sender: 'Project Mercury',
      subject: 'Strategy for Q3 Launch',
      snippet: 'Hi, we need to outline our primary objectives for the Mercury launch. Steps include finalizing the PR, testing the API, and running a pilot.',
      date: '11:20 AM',
      isRead: false
    },
    {
      id: '2',
      sender: 'Flight Support',
      subject: 'Your booking is confirmed',
      snippet: 'Departure: SF - London, July 14, 2024 at 11:30 PM. Please arrive 3 hours early.',
      date: 'Yesterday',
      isRead: true
    },
    {
      id: '3',
      sender: 'Language Lab',
      subject: 'Ready to learn Spanish?',
      snippet: 'Our 12-week course starts next Monday. You will learn basic grammar, conversation, and advanced vocabulary by the end.',
      date: 'Monday',
      isRead: false
    }
  ]);
  const [loadingId, setLoadingId] = useState<string | null>(null);

  const handleImportTask = async (msg: GmailMessage) => {
    setLoadingId(msg.id + '-task');
    const extracted = await extractTaskFromEmail(msg.snippet);
    
    if (extracted) {
      const task: Task = {
        id: Math.random().toString(36).substr(2, 9),
        title: extracted.title || msg.subject,
        description: extracted.description || msg.snippet,
        startTime: extracted.suggestedTime || new Date().toISOString(),
        endTime: new Date(new Date(extracted.suggestedTime || Date.now()).getTime() + (extracted.durationMinutes || 60) * 60000).toISOString(),
        color: '#EA4335',
        isGmailImport: true
      };
      onImportTask(task);
    }
    setLoadingId(null);
  };

  const handleImportGoal = async (msg: GmailMessage) => {
    setLoadingId(msg.id + '-goal');
    const extracted = await extractGoalFromEmail(msg.snippet);
    
    if (extracted) {
      const goal: Goal = {
        id: Math.random().toString(36).substr(2, 9),
        title: extracted.title || msg.subject,
        targetDate: extracted.targetDate || new Date().toISOString().split('T')[0],
        progress: 0,
        steps: (extracted.steps || []).map((s: string) => ({
          id: Math.random().toString(36).substr(2, 9),
          title: s,
          completed: false,
          subSteps: []
        }))
      };
      onImportGoal(goal);
    }
    setLoadingId(null);
  };

  return (
    <div className="space-y-6 md:space-y-10 pb-10">
      <div className="flex flex-col md:flex-row justify-between items-start md:items-center gap-4">
        <div>
          <h2 className="text-2xl md:text-3xl font-black text-slate-900 tracking-tight">Gmail Intelligence</h2>
          <p className="text-slate-500 mt-1 text-sm md:text-base font-medium">Extract structured actions from communications.</p>
        </div>
        <button className="w-full md:w-auto flex items-center justify-center px-6 py-3.5 bg-white border border-slate-200 text-slate-700 font-bold rounded-2xl hover:bg-slate-50 shadow-sm transition-all active:scale-95">
          <RefreshCw size={18} className="mr-2" />
          Fetch New
        </button>
      </div>

      <div className="bg-white rounded-[2rem] md:rounded-[3rem] border border-slate-100 shadow-xl overflow-hidden">
        <div className="bg-slate-50/50 px-6 md:px-10 py-5 border-b border-slate-100 hidden md:flex items-center justify-between">
          <div className="flex items-center space-x-8 text-[10px] font-black text-slate-400 uppercase tracking-widest">
            <button className="text-indigo-600 border-b-2 border-indigo-600 pb-4">Primary Inbox</button>
            <button className="hover:text-slate-600 pb-4">Updates</button>
          </div>
        </div>

        <div className="divide-y divide-slate-100">
          {messages.map(msg => (
            <div 
              key={msg.id} 
              className={`p-5 md:p-10 flex flex-col md:flex-row items-start group hover:bg-slate-50/50 transition-all ${!msg.isRead ? 'bg-indigo-50/10' : ''}`}
            >
              {/* Header Info - Desktop View */}
              <div className="hidden md:flex flex-shrink-0 pt-1 items-center space-x-6 mr-8">
                <Star size={20} className="text-slate-200 hover:text-yellow-400 cursor-pointer transition-colors" />
                <div className={`w-12 h-12 rounded-2xl flex items-center justify-center font-black text-white shadow-lg transform group-hover:rotate-6 transition-transform ${!msg.isRead ? 'bg-gradient-to-br from-indigo-500 to-blue-600' : 'bg-slate-300'}`}>
                  {msg.sender.charAt(0)}
                </div>
              </div>

              {/* Header Info - Mobile View */}
              <div className="flex md:hidden items-center justify-between w-full mb-3">
                 <div className="flex items-center gap-3">
                    <div className={`w-10 h-10 rounded-xl flex items-center justify-center font-black text-white shadow-sm ${!msg.isRead ? 'bg-indigo-600' : 'bg-slate-300'}`}>
                      {msg.sender.charAt(0)}
                    </div>
                    <div>
                      <h4 className={`text-sm ${!msg.isRead ? 'font-black text-slate-900' : 'text-slate-600'}`}>{msg.sender}</h4>
                      <span className="text-[10px] text-slate-400 font-bold uppercase tracking-widest">{msg.date}</span>
                    </div>
                 </div>
                 <Star size={18} className="text-slate-200" />
              </div>

              <div className="flex-1 min-w-0 w-full">
                <div className="hidden md:flex justify-between items-center mb-1">
                  <h4 className={`text-lg truncate ${!msg.isRead ? 'font-black text-slate-900' : 'text-slate-600'}`}>
                    {msg.sender}
                  </h4>
                  <span className="text-xs text-slate-400 font-bold bg-slate-100 px-3 py-1 rounded-lg tracking-wider">{msg.date}</span>
                </div>
                <h5 className={`text-base mb-2 truncate ${!msg.isRead ? 'font-bold text-slate-800' : 'text-slate-500'}`}>
                  {msg.subject}
                </h5>
                <p className="text-sm text-slate-400 line-clamp-2 leading-relaxed mb-6 md:mb-0">{msg.snippet}</p>
              </div>

              {/* Action Buttons */}
              <div className="md:ml-8 flex items-center gap-4 w-full md:w-auto md:opacity-0 group-hover:opacity-100 transition-all transform md:translate-x-4 group-hover:translate-x-0">
                <button 
                  disabled={!!loadingId}
                  onClick={() => handleImportTask(msg)}
                  className="flex-1 md:flex-none p-4 md:p-3.5 bg-blue-600 text-white rounded-2xl shadow-xl shadow-blue-100 hover:bg-blue-700 flex items-center justify-center gap-2 transform active:scale-95 transition-all"
                >
                  {loadingId === msg.id + '-task' ? <Loader2 size={20} className="animate-spin" /> : <Calendar size={20} />}
                  <span className="md:hidden font-bold text-xs uppercase tracking-widest">Import Task</span>
                </button>
                <button 
                   disabled={!!loadingId}
                   onClick={() => handleImportGoal(msg)}
                   className="flex-1 md:flex-none p-4 md:p-3.5 bg-indigo-600 text-white rounded-2xl shadow-xl shadow-indigo-100 hover:bg-indigo-700 flex items-center justify-center gap-2 transform active:scale-95 transition-all"
                >
                  {loadingId === msg.id + '-goal' ? <Loader2 size={20} className="animate-spin" /> : <Target size={20} />}
                  <span className="md:hidden font-bold text-xs uppercase tracking-widest">Define Goal</span>
                </button>
              </div>
            </div>
          ))}
        </div>
        
        <div className="p-12 md:p-20 text-center bg-slate-50/40 border-t border-slate-50">
          <div className="w-16 h-16 bg-white rounded-[2rem] flex items-center justify-center mx-auto mb-6 shadow-md border border-slate-100 text-indigo-100">
            <Mail size={32} />
          </div>
          <h4 className="text-slate-500 font-black uppercase tracking-widest text-sm">Inbox Zero Achieved</h4>
          <p className="text-xs text-slate-400 mt-2 font-medium">All actionable communications have been addressed.</p>
        </div>
      </div>
    </div>
  );
};

export default GmailView;
