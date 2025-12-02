import React, { useState } from 'react';
import { X, Clock, RotateCcw, Eye, Trash2, CheckCircle, AlertTriangle } from 'lucide-react';

interface VersionHistoryProps {
  isOpen: boolean;
  onClose: () => void;
  versions: VersionEntry[];
  onRestore: (version: VersionEntry) => void;
  onPreview?: (version: VersionEntry) => void;
  onDelete?: (version: VersionEntry) => void;
}

export interface VersionEntry {
  id: string;
  timestamp: number;
  label: string;
  pageCount: number;
  elementCount: number;
  isAutoSave?: boolean;
  thumbnail?: string;
}

const formatTimeAgo = (timestamp: number): string => {
  const now = Date.now();
  const diff = now - timestamp;
  
  const minutes = Math.floor(diff / 60000);
  const hours = Math.floor(diff / 3600000);
  const days = Math.floor(diff / 86400000);
  
  if (minutes < 1) return 'À l\'instant';
  if (minutes < 60) return `Il y a ${minutes} min`;
  if (hours < 24) return `Il y a ${hours}h`;
  if (days < 7) return `Il y a ${days} jour${days > 1 ? 's' : ''}`;
  
  return new Date(timestamp).toLocaleDateString('fr-FR', {
    day: 'numeric',
    month: 'short',
    hour: '2-digit',
    minute: '2-digit'
  });
};

export const VersionHistory: React.FC<VersionHistoryProps> = ({
  isOpen,
  onClose,
  versions,
  onRestore,
  onPreview,
  onDelete
}) => {
  const [selectedId, setSelectedId] = useState<string | null>(null);
  const [confirmRestore, setConfirmRestore] = useState<string | null>(null);

  if (!isOpen) return null;

  const handleRestore = (version: VersionEntry) => {
    if (confirmRestore === version.id) {
      onRestore(version);
      setConfirmRestore(null);
      onClose();
    } else {
      setConfirmRestore(version.id);
      setTimeout(() => setConfirmRestore(null), 3000);
    }
  };

  return (
    <div className="fixed inset-0 bg-slate-900/60 backdrop-blur-sm flex items-center justify-center z-[200] animate-in fade-in duration-200">
      <div className="bg-white rounded-2xl w-full max-w-lg shadow-2xl overflow-hidden flex flex-col max-h-[80vh]">
        
        {/* Header */}
        <div className="flex justify-between items-center p-5 border-b border-slate-100 bg-gradient-to-r from-amber-500 to-orange-500 text-white">
          <h2 className="text-xl font-bold flex items-center gap-3">
            <Clock size={24} />
            Historique des Versions
          </h2>
          <button 
            onClick={onClose} 
            className="text-white/80 hover:text-white hover:bg-white/20 p-2 rounded-full transition-colors"
          >
            <X size={24} />
          </button>
        </div>

        {/* Content */}
        <div className="flex-1 overflow-y-auto p-4">
          {versions.length === 0 ? (
            <div className="text-center py-12 text-slate-400">
              <Clock size={48} className="mx-auto mb-4 opacity-30" />
              <p className="font-medium">Aucune version sauvegardée</p>
              <p className="text-sm mt-1">Les versions apparaîtront ici après chaque sauvegarde</p>
            </div>
          ) : (
            <div className="space-y-2">
              {versions.map((version, idx) => (
                <div
                  key={version.id}
                  onClick={() => setSelectedId(selectedId === version.id ? null : version.id)}
                  className={`
                    p-4 rounded-xl border-2 cursor-pointer transition-all
                    ${selectedId === version.id 
                      ? 'border-amber-400 bg-amber-50' 
                      : 'border-slate-100 hover:border-slate-200 bg-white hover:bg-slate-50'
                    }
                    ${idx === 0 ? 'ring-2 ring-green-200' : ''}
                  `}
                >
                  <div className="flex items-start justify-between">
                    <div className="flex-1">
                      <div className="flex items-center gap-2 mb-1">
                        <h4 className="font-semibold text-slate-800">
                          {version.label}
                        </h4>
                        {idx === 0 && (
                          <span className="px-2 py-0.5 bg-green-100 text-green-700 text-[10px] font-bold rounded-full">
                            ACTUEL
                          </span>
                        )}
                        {version.isAutoSave && (
                          <span className="px-2 py-0.5 bg-blue-100 text-blue-700 text-[10px] font-medium rounded-full">
                            Auto
                          </span>
                        )}
                      </div>
                      <p className="text-xs text-slate-500">
                        {formatTimeAgo(version.timestamp)}
                      </p>
                    </div>
                    
                    <div className="text-right text-xs text-slate-400">
                      <p>{version.pageCount} pages</p>
                      <p>{version.elementCount} éléments</p>
                    </div>
                  </div>

                  {/* Actions (expanded) */}
                  {selectedId === version.id && idx !== 0 && (
                    <div className="mt-3 pt-3 border-t border-slate-100 flex items-center gap-2 animate-in slide-in-from-top-2 duration-200">
                      <button
                        onClick={(e) => { e.stopPropagation(); handleRestore(version); }}
                        className={`
                          flex items-center gap-2 px-3 py-1.5 rounded-lg text-xs font-medium transition-colors
                          ${confirmRestore === version.id 
                            ? 'bg-amber-600 text-white' 
                            : 'bg-amber-100 text-amber-700 hover:bg-amber-200'
                          }
                        `}
                      >
                        {confirmRestore === version.id ? (
                          <>
                            <AlertTriangle size={14} />
                            Confirmer ?
                          </>
                        ) : (
                          <>
                            <RotateCcw size={14} />
                            Restaurer
                          </>
                        )}
                      </button>
                      
                      {onPreview && (
                        <button
                          onClick={(e) => { e.stopPropagation(); onPreview(version); }}
                          className="flex items-center gap-2 px-3 py-1.5 bg-slate-100 text-slate-600 rounded-lg text-xs font-medium hover:bg-slate-200 transition-colors"
                        >
                          <Eye size={14} />
                          Aperçu
                        </button>
                      )}
                      
                      {onDelete && (
                        <button
                          onClick={(e) => { e.stopPropagation(); onDelete(version); }}
                          className="flex items-center gap-2 px-3 py-1.5 text-red-600 hover:bg-red-50 rounded-lg text-xs font-medium transition-colors ml-auto"
                        >
                          <Trash2 size={14} />
                        </button>
                      )}
                    </div>
                  )}
                </div>
              ))}
            </div>
          )}
        </div>

        {/* Footer */}
        <div className="p-4 border-t border-slate-100 bg-slate-50 flex justify-between items-center">
          <p className="text-xs text-slate-500">
            {versions.length} version{versions.length > 1 ? 's' : ''} sauvegardée{versions.length > 1 ? 's' : ''}
          </p>
          <button
            onClick={onClose}
            className="px-4 py-2 text-slate-600 hover:bg-slate-100 rounded-lg text-sm font-medium transition-colors"
          >
            Fermer
          </button>
        </div>
      </div>
    </div>
  );
};
