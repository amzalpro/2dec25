// ============================================
// History Panel Component
// Visual undo/redo history with snapshots
// ============================================

import React, { useState, useMemo } from 'react';
import { X, RotateCcw, RotateCw, Clock, Layers, Type, Image, Trash2, Move, Palette, Plus, Minus, Eye, ChevronDown, ChevronUp } from 'lucide-react';

interface HistoryAction {
    id: string;
    type: 'add' | 'delete' | 'move' | 'resize' | 'style' | 'content' | 'page_add' | 'page_delete' | 'bulk';
    timestamp: Date;
    description: string;
    elementType?: string;
    pageIndex?: number;
    details?: string;
}

interface HistoryPanelProps {
    isOpen: boolean;
    onClose: () => void;
    historyIndex: number;
    historyLength: number;
    onUndo: () => void;
    onRedo: () => void;
    onJumpToState: (index: number) => void;
    recentActions?: HistoryAction[];
}

export const HistoryPanel: React.FC<HistoryPanelProps> = ({
    isOpen,
    onClose,
    historyIndex,
    historyLength,
    onUndo,
    onRedo,
    onJumpToState,
    recentActions = []
}) => {
    const [isExpanded, setIsExpanded] = useState(false);
    const [hoveredIndex, setHoveredIndex] = useState<number | null>(null);

    // Generate mock actions for demonstration
    const actions = useMemo<HistoryAction[]>(() => {
        if (recentActions.length > 0) return recentActions;
        
        // Generate placeholder actions based on history length
        const mockActions: HistoryAction[] = [];
        const actionTypes: Array<{ type: HistoryAction['type']; desc: string; icon: string }> = [
            { type: 'add', desc: 'Élément ajouté', icon: 'plus' },
            { type: 'move', desc: 'Élément déplacé', icon: 'move' },
            { type: 'style', desc: 'Style modifié', icon: 'palette' },
            { type: 'content', desc: 'Contenu modifié', icon: 'type' },
            { type: 'delete', desc: 'Élément supprimé', icon: 'trash' },
            { type: 'resize', desc: 'Élément redimensionné', icon: 'resize' }
        ];

        for (let i = 0; i < historyLength; i++) {
            const actionType = actionTypes[i % actionTypes.length];
            mockActions.push({
                id: `action-${i}`,
                type: actionType.type,
                timestamp: new Date(Date.now() - (historyLength - i) * 60000),
                description: actionType.desc,
                elementType: ['TEXT', 'IMAGE', 'SHAPE', 'SECTION'][i % 4],
                pageIndex: Math.floor(i / 3) + 1
            });
        }
        return mockActions;
    }, [historyLength, recentActions]);

    const getActionIcon = (type: HistoryAction['type']) => {
        const icons = {
            add: <Plus size={14} className="text-emerald-500" />,
            delete: <Trash2 size={14} className="text-red-500" />,
            move: <Move size={14} className="text-blue-500" />,
            resize: <Layers size={14} className="text-purple-500" />,
            style: <Palette size={14} className="text-amber-500" />,
            content: <Type size={14} className="text-indigo-500" />,
            page_add: <Plus size={14} className="text-emerald-500" />,
            page_delete: <Minus size={14} className="text-red-500" />,
            bulk: <Layers size={14} className="text-slate-500" />
        };
        return icons[type] || <Clock size={14} className="text-slate-400" />;
    };

    const formatTime = (date: Date) => {
        const now = new Date();
        const diff = now.getTime() - date.getTime();
        const minutes = Math.floor(diff / 60000);
        
        if (minutes < 1) return "À l'instant";
        if (minutes < 60) return `Il y a ${minutes} min`;
        const hours = Math.floor(minutes / 60);
        if (hours < 24) return `Il y a ${hours}h`;
        return date.toLocaleDateString('fr-FR');
    };

    const canUndo = historyIndex > 0;
    const canRedo = historyIndex < historyLength - 1;

    if (!isOpen) return null;

    return (
        <div className="fixed right-4 top-20 z-[70] w-80 bg-white rounded-2xl shadow-2xl border border-slate-200 overflow-hidden animate-in slide-in-from-right duration-200">
            {/* Header */}
            <div className="flex items-center justify-between p-4 bg-gradient-to-r from-slate-50 to-white border-b border-slate-200">
                <div className="flex items-center gap-3">
                    <div className="w-9 h-9 bg-gradient-to-br from-slate-600 to-slate-800 rounded-xl flex items-center justify-center">
                        <Clock size={18} className="text-white" />
                    </div>
                    <div>
                        <h3 className="font-bold text-slate-800">Historique</h3>
                        <p className="text-xs text-slate-500">{historyLength} état{historyLength > 1 ? 's' : ''} enregistré{historyLength > 1 ? 's' : ''}</p>
                    </div>
                </div>
                <button
                    onClick={onClose}
                    className="p-1.5 text-slate-400 hover:text-slate-600 hover:bg-slate-100 rounded-lg transition-colors"
                >
                    <X size={18} />
                </button>
            </div>

            {/* Undo/Redo Controls */}
            <div className="p-4 border-b border-slate-100">
                <div className="flex gap-2">
                    <button
                        onClick={onUndo}
                        disabled={!canUndo}
                        className={`flex-1 flex items-center justify-center gap-2 px-4 py-2.5 rounded-xl font-medium transition-all ${
                            canUndo
                                ? 'bg-slate-100 text-slate-700 hover:bg-slate-200'
                                : 'bg-slate-50 text-slate-300 cursor-not-allowed'
                        }`}
                    >
                        <RotateCcw size={18} />
                        <span>Annuler</span>
                    </button>
                    <button
                        onClick={onRedo}
                        disabled={!canRedo}
                        className={`flex-1 flex items-center justify-center gap-2 px-4 py-2.5 rounded-xl font-medium transition-all ${
                            canRedo
                                ? 'bg-slate-100 text-slate-700 hover:bg-slate-200'
                                : 'bg-slate-50 text-slate-300 cursor-not-allowed'
                        }`}
                    >
                        <RotateCw size={18} />
                        <span>Rétablir</span>
                    </button>
                </div>

                {/* Progress Bar */}
                <div className="mt-3">
                    <div className="flex items-center justify-between text-xs text-slate-500 mb-1">
                        <span>Position dans l'historique</span>
                        <span>{historyIndex + 1} / {historyLength}</span>
                    </div>
                    <div className="h-2 bg-slate-100 rounded-full overflow-hidden">
                        <div 
                            className="h-full bg-gradient-to-r from-indigo-500 to-purple-500 transition-all duration-300 rounded-full"
                            style={{ width: `${((historyIndex + 1) / historyLength) * 100}%` }}
                        />
                    </div>
                </div>
            </div>

            {/* Actions List */}
            <div className="max-h-80 overflow-y-auto">
                <div className="p-2">
                    <button
                        onClick={() => setIsExpanded(!isExpanded)}
                        className="w-full flex items-center justify-between px-3 py-2 text-sm text-slate-600 hover:bg-slate-50 rounded-lg"
                    >
                        <span className="font-medium">Actions récentes</span>
                        {isExpanded ? <ChevronUp size={16} /> : <ChevronDown size={16} />}
                    </button>

                    {isExpanded && (
                        <div className="mt-2 space-y-1">
                            {actions.slice(0, Math.min(historyLength, 20)).map((action, idx) => {
                                const stateIndex = historyLength - 1 - idx;
                                const isCurrent = stateIndex === historyIndex;
                                const isPast = stateIndex < historyIndex;
                                const isFuture = stateIndex > historyIndex;

                                return (
                                    <button
                                        key={action.id}
                                        onClick={() => onJumpToState(stateIndex)}
                                        onMouseEnter={() => setHoveredIndex(stateIndex)}
                                        onMouseLeave={() => setHoveredIndex(null)}
                                        className={`w-full flex items-center gap-3 px-3 py-2 rounded-lg transition-all text-left ${
                                            isCurrent
                                                ? 'bg-indigo-50 border-2 border-indigo-200'
                                                : hoveredIndex === stateIndex
                                                    ? 'bg-slate-100'
                                                    : isPast
                                                        ? 'bg-white hover:bg-slate-50 opacity-60'
                                                        : 'bg-white hover:bg-slate-50'
                                        }`}
                                    >
                                        <div className={`w-7 h-7 rounded-lg flex items-center justify-center ${
                                            isCurrent 
                                                ? 'bg-indigo-100' 
                                                : isFuture 
                                                    ? 'bg-slate-50' 
                                                    : 'bg-slate-100'
                                        }`}>
                                            {getActionIcon(action.type)}
                                        </div>
                                        <div className="flex-1 min-w-0">
                                            <div className={`text-sm font-medium truncate ${
                                                isCurrent ? 'text-indigo-700' : 'text-slate-700'
                                            }`}>
                                                {action.description}
                                            </div>
                                            <div className="text-xs text-slate-400 flex items-center gap-2">
                                                <span>{formatTime(action.timestamp)}</span>
                                                {action.elementType && (
                                                    <>
                                                        <span>•</span>
                                                        <span>{action.elementType}</span>
                                                    </>
                                                )}
                                            </div>
                                        </div>
                                        {isCurrent && (
                                            <div className="flex-shrink-0">
                                                <Eye size={14} className="text-indigo-500" />
                                            </div>
                                        )}
                                    </button>
                                );
                            })}
                        </div>
                    )}

                    {!isExpanded && historyLength > 0 && (
                        <div className="px-3 py-4 text-center text-sm text-slate-500">
                            Cliquez pour voir les {Math.min(historyLength, 20)} dernières actions
                        </div>
                    )}
                </div>
            </div>

            {/* Footer */}
            <div className="p-4 bg-slate-50 border-t border-slate-200">
                <div className="flex items-center justify-between text-xs text-slate-500">
                    <span className="flex items-center gap-1.5">
                        <kbd className="px-1.5 py-0.5 bg-white border border-slate-200 rounded text-[10px]">⌘Z</kbd>
                        <span>Annuler</span>
                    </span>
                    <span className="flex items-center gap-1.5">
                        <kbd className="px-1.5 py-0.5 bg-white border border-slate-200 rounded text-[10px]">⌘⇧Z</kbd>
                        <span>Rétablir</span>
                    </span>
                </div>
            </div>
        </div>
    );
};
