
import React from 'react';
import { X, Shield, Trash2, Globe, Moon, Bell } from 'lucide-react';
import { Language, translations } from '../services/i18n';

interface SettingsModalProps {
  isOpen: boolean;
  onClose: () => void;
  onClearData: () => void;
  lang: Language;
  onLangChange: (l: Language) => void;
}

const SettingsModal: React.FC<SettingsModalProps> = ({ isOpen, onClose, onClearData, lang, onLangChange }) => {
  if (!isOpen) return null;
  const t = translations[lang];

  return (
    <div className="fixed inset-0 bg-slate-900/40 backdrop-blur-sm flex items-center justify-center z-[200] p-4">
      <div className="bg-white rounded-3xl shadow-2xl w-full max-w-lg overflow-hidden flex flex-col animate-in zoom-in-95 duration-200">
        <div className="p-6 border-b border-slate-100 flex justify-between items-center">
          <h2 className="text-xl font-bold flex items-center">
            <Shield className="mr-3 text-blue-600" size={24} />
            {t.settings}
          </h2>
          <button onClick={onClose} className="p-2 hover:bg-slate-100 rounded-full text-slate-400"><X size={20} /></button>
        </div>

        <div className="flex-1 overflow-y-auto p-6 space-y-8">
          <section>
            <h3 className="text-xs font-bold text-slate-400 uppercase tracking-widest mb-4">{t.language}</h3>
            <div className="grid grid-cols-2 gap-3">
              {(['en', 'es', 'fr', 'de'] as Language[]).map(l => (
                <button 
                  key={l} 
                  onClick={() => onLangChange(l)}
                  className={`px-4 py-3 rounded-2xl font-bold text-sm transition-all border ${lang === l ? 'bg-indigo-600 text-white border-indigo-600 shadow-lg shadow-indigo-100' : 'bg-slate-50 text-slate-600 border-transparent hover:border-slate-200'}`}
                >
                  {l.toUpperCase()}
                </button>
              ))}
            </div>
          </section>

          <section>
            <h3 className="text-xs font-bold text-red-400 uppercase tracking-widest mb-4">Maintenance</h3>
            <button onClick={() => confirm('Wipe all data?') && onClearData()} className="w-full flex items-center justify-center p-4 bg-red-50 text-red-600 font-bold rounded-2xl hover:bg-red-100 transition-all">
              <Trash2 className="mr-2" size={18} />
              {t.clearData}
            </button>
          </section>
        </div>

        <div className="p-6 bg-slate-50 text-center text-xs text-slate-400">OmniSync All-in-One • 2025</div>
      </div>
    </div>
  );
};

export default SettingsModal;
