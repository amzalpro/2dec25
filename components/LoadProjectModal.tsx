import React, { useRef } from 'react';
import { X, FileJson, HardDrive, Database } from 'lucide-react';
import { DataSource } from '../types';

interface LoadProjectModalProps {
  isOpen: boolean;
  onClose: () => void;
  dataSources: DataSource[];
  onLoadSource: (source: DataSource) => void;
  onLoadLocal: (file: File) => void;
}

export const LoadProjectModal: React.FC<LoadProjectModalProps> = ({ 
    isOpen, onClose, dataSources, onLoadSource, onLoadLocal 
}) => {
  const fileInputRef = useRef<HTMLInputElement>(null);

  if (!isOpen) return null;

  const handleFileChange = (e: React.ChangeEvent<HTMLInputElement>) => {
      if (e.target.files?.[0]) {
          onLoadLocal(e.target.files[0]);
          onClose();
      }
  };

  return (
    <div className="fixed inset-0 bg-black/50 flex items-center justify-center z-[150] animate-in fade-in duration-200">
      <div className="bg-white rounded-xl w-full max-w-md shadow-2xl overflow-hidden flex flex-col">
        <div className="flex justify-between items-center p-4 border-b border-slate-100 bg-slate-50">
          <h2 className="text-lg font-bold text-slate-800 flex items-center gap-2">
            <FileJson className="text-indigo-600" size={20} />
            Ouvrir un Projet
          </h2>
          <button onClick={onClose} className="text-slate-400 hover:text-slate-600 p-1 rounded transition-colors">
            <X size={20} />
          </button>
        </div>

        <div className="p-6 flex flex-col gap-6">
            <button 
                onClick={() => fileInputRef.current?.click()}
                className="flex items-center gap-3 p-4 border-2 border-dashed border-slate-300 rounded-xl hover:border-indigo-500 hover:bg-indigo-50 transition-all group text-left"
            >
                <div className="p-3 bg-white rounded-full border border-slate-200 group-hover:border-indigo-200 shadow-sm">
                    <HardDrive size={24} className="text-slate-500 group-hover:text-indigo-600" />
                </div>
                <div>
                    <span className="block font-bold text-slate-700 group-hover:text-indigo-700">Fichier Local (.json)</span>
                    <span className="text-xs text-slate-500">Parcourir votre ordinateur...</span>
                </div>
            </button>

            <div className="relative">
                <div className="absolute inset-0 flex items-center">
                    <div className="w-full border-t border-slate-200"></div>
                </div>
                <div className="relative flex justify-center text-xs uppercase">
                    <span className="bg-white px-2 text-slate-500 font-medium">Ou choisir un modèle</span>
                </div>
            </div>

            <div className="flex flex-col gap-2 max-h-[300px] overflow-y-auto">
                <h3 className="text-xs font-bold text-slate-400 uppercase tracking-wider mb-1">Modèles / Données Chargées</h3>
                
                {dataSources.length === 0 ? (
                    <div className="text-center py-4 text-slate-400 italic text-sm bg-slate-50 rounded-lg">
                        Aucun modèle chargé via le menu Données.
                    </div>
                ) : (
                    dataSources.map(source => (
                        <button
                            key={source.id}
                            onClick={() => { onLoadSource(source); onClose(); }}
                            className="flex items-center gap-3 p-3 bg-slate-50 border border-slate-200 rounded-lg hover:border-indigo-400 hover:shadow-sm transition-all text-left"
                        >
                            <Database size={16} className="text-indigo-500 flex-shrink-0" />
                            <div className="flex-1 min-w-0">
                                <span className="block text-sm font-semibold text-slate-700 truncate">{source.name}</span>
                                <span className="block text-[10px] text-slate-500 truncate">{new Date(source.timestamp).toLocaleDateString()} • {source.sourceUrl}</span>
                            </div>
                        </button>
                    ))
                )}
            </div>
        </div>
        
        <input type="file" ref={fileInputRef} onChange={handleFileChange} accept=".json" className="hidden" />
      </div>
    </div>
  );
};