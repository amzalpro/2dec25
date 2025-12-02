import React from 'react';
import { X, Keyboard, Command } from 'lucide-react';
import { SHORTCUTS } from '../constants';

interface KeyboardShortcutsModalProps {
  isOpen: boolean;
  onClose: () => void;
}

const ShortcutRow: React.FC<{ shortcut: { key: string; ctrl?: boolean; label: string } }> = ({ shortcut }) => (
  <div className="flex items-center justify-between py-2 px-3 rounded-lg hover:bg-slate-50 transition-colors">
    <span className="text-sm text-slate-700">{shortcut.label}</span>
    <div className="flex items-center gap-1">
      {shortcut.ctrl && (
        <>
          <kbd className="px-2 py-1 bg-slate-100 border border-slate-200 rounded text-xs font-mono text-slate-600 shadow-sm">
            ⌘
          </kbd>
          <span className="text-slate-400 text-xs">+</span>
        </>
      )}
      <kbd className="px-2 py-1 bg-slate-100 border border-slate-200 rounded text-xs font-mono text-slate-600 shadow-sm min-w-[28px] text-center">
        {shortcut.key.toUpperCase()}
      </kbd>
    </div>
  </div>
);

export const KeyboardShortcutsModal: React.FC<KeyboardShortcutsModalProps> = ({ isOpen, onClose }) => {
  if (!isOpen) return null;

  const shortcutGroups = [
    {
      title: 'Fichiers',
      shortcuts: [
        SHORTCUTS.save,
        { key: 'o', ctrl: true, label: 'Ouvrir un projet' },
        { key: 'e', ctrl: true, label: 'Exporter' },
      ]
    },
    {
      title: 'Édition',
      shortcuts: [
        SHORTCUTS.undo,
        SHORTCUTS.redo,
        SHORTCUTS.copy,
        SHORTCUTS.paste,
        SHORTCUTS.delete,
        SHORTCUTS.selectAll,
      ]
    },
    {
      title: 'Affichage',
      shortcuts: [
        SHORTCUTS.preview,
        SHORTCUTS.grid,
        SHORTCUTS.zoomIn,
        SHORTCUTS.zoomOut,
        SHORTCUTS.zoomReset,
      ]
    },
    {
      title: 'Outils',
      shortcuts: [
        SHORTCUTS.ai,
        { key: 't', ctrl: true, label: 'Ajouter du texte' },
        { key: 'b', ctrl: true, label: 'Ajouter une image' },
      ]
    },
    {
      title: 'Navigation',
      shortcuts: [
        { key: '↑', ctrl: false, label: 'Page précédente' },
        { key: '↓', ctrl: false, label: 'Page suivante' },
        { key: 'Home', ctrl: true, label: 'Première page' },
        { key: 'End', ctrl: true, label: 'Dernière page' },
      ]
    },
  ];

  return (
    <div className="fixed inset-0 bg-slate-900/60 backdrop-blur-sm flex items-center justify-center z-[200] animate-in fade-in duration-200">
      <div className="bg-white rounded-2xl w-full max-w-2xl shadow-2xl overflow-hidden">
        
        {/* Header */}
        <div className="flex justify-between items-center p-5 border-b border-slate-100 bg-gradient-to-r from-slate-800 to-slate-700 text-white">
          <h2 className="text-xl font-bold flex items-center gap-3">
            <Keyboard size={24} />
            Raccourcis Clavier
          </h2>
          <button 
            onClick={onClose} 
            className="text-white/80 hover:text-white hover:bg-white/20 p-2 rounded-full transition-colors"
          >
            <X size={24} />
          </button>
        </div>

        {/* Content */}
        <div className="p-6 max-h-[70vh] overflow-y-auto">
          <div className="grid grid-cols-2 gap-6">
            {shortcutGroups.map((group, idx) => (
              <div key={idx} className="space-y-2">
                <h3 className="text-xs font-bold text-slate-400 uppercase tracking-wider flex items-center gap-2 mb-3">
                  <Command size={12} />
                  {group.title}
                </h3>
                <div className="bg-white border border-slate-100 rounded-xl overflow-hidden divide-y divide-slate-100">
                  {group.shortcuts.map((shortcut, sIdx) => (
                    <ShortcutRow key={sIdx} shortcut={shortcut} />
                  ))}
                </div>
              </div>
            ))}
          </div>
          
          {/* Tips */}
          <div className="mt-6 p-4 bg-indigo-50 border border-indigo-100 rounded-xl">
            <h4 className="text-sm font-bold text-indigo-800 mb-2">💡 Astuce</h4>
            <p className="text-xs text-indigo-700">
              Maintenez <kbd className="px-1.5 py-0.5 bg-white border border-indigo-200 rounded text-[10px] font-mono">Shift</kbd> pendant le glissement pour déplacer les éléments horizontalement ou verticalement uniquement.
            </p>
          </div>
        </div>

        {/* Footer */}
        <div className="p-4 border-t border-slate-100 bg-slate-50 flex justify-end">
          <button
            onClick={onClose}
            className="px-6 py-2 bg-slate-800 text-white rounded-lg text-sm font-medium hover:bg-slate-700 transition-colors"
          >
            Fermer
          </button>
        </div>
      </div>
    </div>
  );
};
