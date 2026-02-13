
import React, { useState, useEffect } from 'react';
import { BookOpen, Image as ImageIcon, Video, FileText, Trash2, Calendar, Plus, Save, Edit3 } from 'lucide-react';
import { DiaryEntry, MediaItem } from '../types';
import { translations, Language } from '../services/i18n';

interface DiaryViewProps {
  entries: DiaryEntry[];
  onUpdateEntries: (entries: DiaryEntry[]) => void;
  lang: Language;
}

const DiaryView: React.FC<DiaryViewProps> = ({ entries, onUpdateEntries, lang }) => {
  const [activeEntryId, setActiveEntryId] = useState<string | null>(null);
  const [isEditing, setIsEditing] = useState(false);
  const [editForm, setEditForm] = useState({ title: '', content: '' });
  const t = translations[lang];

  const activeEntry = entries.find(e => e.id === activeEntryId);

  // Synchronize edit form when switching entries
  useEffect(() => {
    if (activeEntry && !isEditing) {
      setEditForm({ title: activeEntry.title, content: activeEntry.content });
    }
  }, [activeEntryId, entries]);

  const handleCreateNew = () => {
    const newEntryId = Math.random().toString(36).substr(2, 9);
    const newEntry: DiaryEntry = {
      id: newEntryId,
      date: new Date().toISOString(),
      title: '',
      content: '',
      media: []
    };
    onUpdateEntries([newEntry, ...entries]);
    setActiveEntryId(newEntryId);
    setEditForm({ title: '', content: '' });
    setIsEditing(true);
  };

  const handleSave = () => {
    if (!activeEntryId) return;
    const updated = entries.map(e => 
      e.id === activeEntryId ? { ...e, title: editForm.title || 'Untitled Note', content: editForm.content } : e
    );
    onUpdateEntries(updated);
    setIsEditing(false);
  };

  const handleDelete = (id: string, e: React.MouseEvent) => {
    e.stopPropagation();
    if (confirm('Delete this entry?')) {
      onUpdateEntries(entries.filter(e => e.id !== id));
      if (activeEntryId === id) setActiveEntryId(null);
    }
  };

  const handleMediaUpload = (e: React.ChangeEvent<HTMLInputElement>) => {
    if (!e.target.files?.[0] || !activeEntryId) return;
    const file = e.target.files[0];
    const reader = new FileReader();
    reader.onload = (event) => {
      const mediaItem: MediaItem = {
        id: Math.random().toString(36).substr(2, 9),
        type: file.type.startsWith('video') ? 'video' : 'image',
        url: event.target?.result as string,
        name: file.name
      };
      const updated = entries.map(ent => 
        ent.id === activeEntryId ? { ...ent, media: [...ent.media, mediaItem] } : ent
      );
      onUpdateEntries(updated);
    };
    reader.readAsDataURL(file);
  };

  return (
    <div className="h-full flex gap-8">
      {/* Sidebar - Entry List */}
      <div className="w-80 flex flex-col gap-4 flex-shrink-0">
        <div className="flex justify-between items-center px-2">
          <h2 className="text-2xl font-bold text-slate-800">{t.diary}</h2>
          <button 
            onClick={handleCreateNew} 
            className="p-2.5 bg-indigo-600 text-white rounded-2xl hover:bg-indigo-700 shadow-lg shadow-indigo-100 transition-all active:scale-95"
          >
            <Plus size={20} />
          </button>
        </div>
        <div className="flex-1 overflow-y-auto space-y-3 pr-2 custom-scrollbar">
          {entries.length === 0 && (
            <div className="py-20 text-center bg-white/40 border-2 border-dashed border-slate-200 rounded-[2.5rem]">
               <BookOpen size={40} className="mx-auto mb-3 text-slate-300" />
               <p className="text-sm text-slate-400">No notes yet.</p>
            </div>
          )}
          {entries.map(entry => (
            <div 
              key={entry.id}
              onClick={() => {
                setActiveEntryId(entry.id);
                setIsEditing(false);
              }}
              className={`p-6 rounded-[2rem] cursor-pointer transition-all border ${activeEntryId === entry.id ? 'bg-white border-indigo-200 shadow-xl ring-4 ring-indigo-50/50' : 'bg-white border-slate-100 hover:border-slate-200 shadow-sm'}`}
            >
              <div className="flex justify-between items-start mb-2">
                <span className="text-[10px] font-black text-indigo-500 uppercase tracking-widest">{new Date(entry.date).toLocaleDateString()}</span>
                <Trash2 size={14} className="text-slate-200 hover:text-red-500 transition-colors" onClick={(e) => handleDelete(entry.id, e)} />
              </div>
              <h3 className="font-bold text-slate-800 truncate">{entry.title || 'Untitled Note'}</h3>
              <p className="text-xs text-slate-400 line-clamp-1 mt-1">{entry.content || 'Start writing...'}</p>
            </div>
          ))}
        </div>
      </div>

      {/* Editor/Reader Area */}
      <div className="flex-1 bg-white rounded-[2.5rem] border border-slate-100 shadow-2xl overflow-hidden flex flex-col relative">
        {activeEntry ? (
          <>
            <div className="p-8 border-b border-slate-100 flex justify-between items-center bg-white/80 backdrop-blur-xl sticky top-0 z-20">
              <div className="flex items-center gap-4">
                <div className="p-3.5 bg-indigo-50 text-indigo-600 rounded-2xl"><FileText size={24} /></div>
                <div className="min-w-0">
                  {isEditing ? (
                    <input 
                      autoFocus 
                      className="text-2xl font-black bg-transparent border-none focus:ring-0 w-full text-slate-900 placeholder-slate-200" 
                      value={editForm.title} 
                      onChange={e => setEditForm({...editForm, title: e.target.value})} 
                      placeholder="Title of your note..." 
                    />
                  ) : (
                    <h2 className="text-2xl font-black text-slate-900 truncate">{activeEntry.title || 'Untitled Note'}</h2>
                  )}
                  <div className="flex items-center text-slate-400 text-xs font-bold mt-1">
                    <Calendar size={12} className="mr-1.5" />
                    {new Date(activeEntry.date).toLocaleDateString('en-US', { weekday: 'long', year: 'numeric', month: 'long', day: 'numeric' })}
                  </div>
                </div>
              </div>
              <div className="flex items-center gap-3">
                <label className="p-2.5 text-slate-400 hover:text-indigo-600 hover:bg-indigo-50 rounded-2xl cursor-pointer border border-transparent hover:border-indigo-100 transition-all">
                  <ImageIcon size={22} />
                  <input type="file" className="hidden" accept="image/*,video/*" onChange={handleMediaUpload} />
                </label>
                {isEditing ? (
                  <button 
                    onClick={handleSave} 
                    className="flex items-center px-7 py-3 bg-indigo-600 text-white font-bold rounded-2xl shadow-lg shadow-indigo-100 hover:bg-indigo-700 transition-all"
                  >
                    <Save size={18} className="mr-2" />
                    {t.save}
                  </button>
                ) : (
                  <button 
                    onClick={() => setIsEditing(true)} 
                    className="flex items-center px-7 py-3 border border-slate-200 font-bold rounded-2xl hover:bg-slate-50 transition-all text-slate-600"
                  >
                    <Edit3 size={18} className="mr-2" />
                    {t.edit}
                  </button>
                )}
              </div>
            </div>

            <div className="flex-1 overflow-y-auto p-12 custom-scrollbar">
              {isEditing ? (
                <textarea 
                  className="w-full h-full text-lg text-slate-700 bg-transparent border-none focus:ring-0 resize-none leading-relaxed placeholder-slate-200" 
                  value={editForm.content} 
                  onChange={e => setEditForm({...editForm, content: e.target.value})} 
                  placeholder="The sky is the limit. Write your thoughts..." 
                />
              ) : (
                <div className="prose prose-slate max-w-none">
                  <p className="text-xl text-slate-600 leading-relaxed whitespace-pre-wrap">{activeEntry.content || 'This note is empty. Click edit to begin writing.'}</p>
                </div>
              )}

              {activeEntry.media.length > 0 && (
                <div className="mt-16">
                  <h4 className="text-[10px] font-black text-slate-400 uppercase tracking-[0.2em] mb-8 flex items-center">
                    <span className="w-8 h-px bg-slate-200 mr-4"></span>
                    Attachments ({activeEntry.media.length})
                  </h4>
                  <div className="grid grid-cols-2 lg:grid-cols-3 gap-6">
                    {activeEntry.media.map(item => (
                      <div key={item.id} className="relative aspect-square rounded-[2rem] overflow-hidden border border-slate-100 shadow-sm group bg-slate-50">
                        {item.type === 'image' ? (
                          <img src={item.url} className="w-full h-full object-cover group-hover:scale-105 transition-transform duration-500" />
                        ) : (
                          <video src={item.url} className="w-full h-full object-cover" controls />
                        )}
                        <button 
                          onClick={() => onUpdateEntries(entries.map(e => e.id === activeEntryId ? { ...e, media: e.media.filter(m => m.id !== item.id) } : e))} 
                          className="absolute top-4 right-4 p-2 bg-red-500 text-white rounded-xl opacity-0 group-hover:opacity-100 transition-all hover:scale-110"
                        >
                          <Trash2 size={16} />
                        </button>
                      </div>
                    ))}
                  </div>
                </div>
              )}
            </div>
          </>
        ) : (
          <div className="flex-1 flex flex-col items-center justify-center text-slate-300 p-20 text-center">
            <div className="w-32 h-32 bg-indigo-50 rounded-full flex items-center justify-center mb-8">
              <BookOpen size={64} className="text-indigo-200" />
            </div>
            <h3 className="text-2xl font-bold text-slate-800">Select an entry</h3>
            <p className="text-slate-400 mt-3 max-w-xs leading-relaxed">Choose a note from the sidebar or create a new one to document your journey.</p>
            <button 
              onClick={handleCreateNew} 
              className="mt-10 px-8 py-3.5 bg-indigo-600 text-white font-bold rounded-2xl shadow-xl shadow-indigo-100 hover:bg-indigo-700 transition-all flex items-center"
            >
              <Plus size={20} className="mr-2" />
              Start New Entry
            </button>
          </div>
        )}
      </div>
    </div>
  );
};

export default DiaryView;
