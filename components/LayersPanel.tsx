// ============================================
// Layers Panel Component
// Manage element stacking order and visibility
// ============================================

import React, { useState, useMemo } from 'react';
import { 
    X, Layers, Eye, EyeOff, Lock, Unlock, ChevronUp, ChevronDown, 
    GripVertical, Type, Image, Square, Shapes, Music, Film, Box,
    CheckSquare, Clock, Brain, BookOpen, Code, Sparkles
} from 'lucide-react';
import { PageElement, ElementType } from '../types';

interface LayersPanelProps {
    isOpen: boolean;
    onClose: () => void;
    elements: PageElement[];
    selectedElementId: string | null;
    onSelectElement: (id: string) => void;
    onToggleVisibility: (id: string) => void;
    onToggleLock: (id: string) => void;
    onMoveLayer: (id: string, direction: 'up' | 'down' | 'top' | 'bottom') => void;
    onReorderElements: (elements: PageElement[]) => void;
}

export const LayersPanel: React.FC<LayersPanelProps> = ({
    isOpen,
    onClose,
    elements,
    selectedElementId,
    onSelectElement,
    onToggleVisibility,
    onToggleLock,
    onMoveLayer,
    onReorderElements
}) => {
    const [draggedId, setDraggedId] = useState<string | null>(null);
    const [dragOverId, setDragOverId] = useState<string | null>(null);
    const [searchTerm, setSearchTerm] = useState('');
    const [filterType, setFilterType] = useState<string | null>(null);

    // Sort elements by z-index (highest first for the layer view)
    const sortedElements = useMemo(() => {
        return [...elements].sort((a, b) => 
            (b.style?.zIndex || 0) - (a.style?.zIndex || 0)
        );
    }, [elements]);

    // Filter elements
    const filteredElements = useMemo(() => {
        return sortedElements.filter(el => {
            const matchesSearch = el.content?.toLowerCase().includes(searchTerm.toLowerCase()) || 
                                el.type.toLowerCase().includes(searchTerm.toLowerCase());
            const matchesType = !filterType || el.type === filterType;
            return matchesSearch && matchesType;
        });
    }, [sortedElements, searchTerm, filterType]);

    // Get icon for element type
    const getElementIcon = (type: ElementType) => {
        const icons: Record<string, React.ReactNode> = {
            TEXT: <Type size={14} />,
            IMAGE: <Image size={14} />,
            SVG: <Shapes size={14} />,
            SHAPE: <Square size={14} />,
            SECTION: <Layers size={14} />,
            AUDIO: <Music size={14} />,
            VIDEO: <Film size={14} />,
            THREED_MODEL: <Box size={14} />,
            QCM: <CheckSquare size={14} />,
            TRUE_FALSE: <CheckSquare size={14} />,
            TIMELINE: <Clock size={14} />,
            MIND_MAP: <Brain size={14} />,
            SEQUENCE_TITLE: <BookOpen size={14} />,
            PART_TITLE: <BookOpen size={14} />,
            H3_TITLE: <Type size={14} />,
            H4_TITLE: <Type size={14} />,
            HTML: <Code size={14} />,
            TOC: <Layers size={14} />
        };
        return icons[type] || <Sparkles size={14} />;
    };

    // Get readable name for element type
    const getElementTypeName = (type: ElementType) => {
        const names: Record<string, string> = {
            TEXT: 'Texte',
            IMAGE: 'Image',
            SVG: 'SVG',
            SHAPE: 'Forme',
            SECTION: 'Section',
            AUDIO: 'Audio',
            VIDEO: 'Vidéo',
            THREED_MODEL: 'Modèle 3D',
            QCM: 'QCM',
            TRUE_FALSE: 'Vrai/Faux',
            TIMELINE: 'Frise',
            MIND_MAP: 'Carte mentale',
            SEQUENCE_TITLE: 'Titre séquence',
            PART_TITLE: 'Titre partie',
            H3_TITLE: 'Titre H3',
            H4_TITLE: 'Titre H4',
            HTML: 'HTML',
            TOC: 'Sommaire',
            FILL_IN_THE_BLANKS: 'Texte à trous',
            MATCHING: 'Association',
            FLASHCARDS: 'Flashcards',
            CONNECT_DOTS: 'Relier points'
        };
        return names[type] || type;
    };

    // Get element preview text
    const getElementPreview = (element: PageElement) => {
        if (element.content) {
            const text = element.content.substring(0, 30);
            return text.length < element.content.length ? `${text}...` : text;
        }
        return getElementTypeName(element.type);
    };

    // Handle drag start
    const handleDragStart = (e: React.DragEvent, id: string) => {
        setDraggedId(id);
        e.dataTransfer.effectAllowed = 'move';
    };

    // Handle drag over
    const handleDragOver = (e: React.DragEvent, id: string) => {
        e.preventDefault();
        if (draggedId !== id) {
            setDragOverId(id);
        }
    };

    // Handle drop
    const handleDrop = (e: React.DragEvent, targetId: string) => {
        e.preventDefault();
        if (draggedId && draggedId !== targetId) {
            const draggedIndex = sortedElements.findIndex(el => el.id === draggedId);
            const targetIndex = sortedElements.findIndex(el => el.id === targetId);
            
            const newElements = [...elements];
            const draggedElement = newElements.find(el => el.id === draggedId);
            const targetElement = newElements.find(el => el.id === targetId);
            
            if (draggedElement && targetElement) {
                // Swap z-indexes
                const draggedZ = draggedElement.style?.zIndex || 0;
                const targetZ = targetElement.style?.zIndex || 0;
                
                draggedElement.style = { ...draggedElement.style, zIndex: targetZ };
                targetElement.style = { ...targetElement.style, zIndex: draggedZ };
                
                onReorderElements(newElements);
            }
        }
        setDraggedId(null);
        setDragOverId(null);
    };

    // Get unique element types for filter
    const elementTypes = useMemo(() => {
        const types = new Set(elements.map(el => el.type));
        return Array.from(types);
    }, [elements]);

    if (!isOpen) return null;

    return (
        <div className="fixed left-4 top-20 z-[70] w-72 bg-white rounded-2xl shadow-2xl border border-slate-200 overflow-hidden animate-in slide-in-from-left duration-200">
            {/* Header */}
            <div className="flex items-center justify-between p-4 bg-gradient-to-r from-slate-50 to-white border-b border-slate-200">
                <div className="flex items-center gap-3">
                    <div className="w-9 h-9 bg-gradient-to-br from-indigo-500 to-purple-600 rounded-xl flex items-center justify-center">
                        <Layers size={18} className="text-white" />
                    </div>
                    <div>
                        <h3 className="font-bold text-slate-800">Calques</h3>
                        <p className="text-xs text-slate-500">{elements.length} élément{elements.length > 1 ? 's' : ''}</p>
                    </div>
                </div>
                <button
                    onClick={onClose}
                    className="p-1.5 text-slate-400 hover:text-slate-600 hover:bg-slate-100 rounded-lg transition-colors"
                >
                    <X size={18} />
                </button>
            </div>

            {/* Search & Filter */}
            <div className="p-3 border-b border-slate-100 space-y-2">
                <input
                    type="text"
                    value={searchTerm}
                    onChange={(e) => setSearchTerm(e.target.value)}
                    placeholder="Rechercher un élément..."
                    className="w-full px-3 py-2 bg-slate-50 border border-slate-200 rounded-lg text-sm focus:outline-none focus:ring-2 focus:ring-indigo-500/20"
                />
                
                {elementTypes.length > 1 && (
                    <div className="flex gap-1 flex-wrap">
                        <button
                            onClick={() => setFilterType(null)}
                            className={`px-2 py-1 text-xs rounded-md transition-colors ${
                                !filterType ? 'bg-indigo-100 text-indigo-700' : 'bg-slate-100 text-slate-600 hover:bg-slate-200'
                            }`}
                        >
                            Tous
                        </button>
                        {elementTypes.slice(0, 4).map(type => (
                            <button
                                key={type}
                                onClick={() => setFilterType(type === filterType ? null : type)}
                                className={`px-2 py-1 text-xs rounded-md transition-colors flex items-center gap-1 ${
                                    filterType === type ? 'bg-indigo-100 text-indigo-700' : 'bg-slate-100 text-slate-600 hover:bg-slate-200'
                                }`}
                            >
                                {getElementIcon(type as ElementType)}
                            </button>
                        ))}
                    </div>
                )}
            </div>

            {/* Layers List */}
            <div className="max-h-80 overflow-y-auto">
                {filteredElements.length === 0 ? (
                    <div className="p-8 text-center">
                        <Layers size={32} className="mx-auto text-slate-300 mb-3" />
                        <p className="text-slate-500 text-sm">Aucun élément</p>
                        <p className="text-slate-400 text-xs">Ajoutez des éléments à la page</p>
                    </div>
                ) : (
                    <div className="p-2 space-y-1">
                        {filteredElements.map((element, index) => {
                            const isSelected = element.id === selectedElementId;
                            const isDragOver = element.id === dragOverId;
                            const isHidden = element.style?.opacity === 0;
                            const isLocked = element.style?.locked;

                            return (
                                <div
                                    key={element.id}
                                    draggable
                                    onDragStart={(e) => handleDragStart(e, element.id)}
                                    onDragOver={(e) => handleDragOver(e, element.id)}
                                    onDrop={(e) => handleDrop(e, element.id)}
                                    onClick={() => onSelectElement(element.id)}
                                    className={`group flex items-center gap-2 px-2 py-2 rounded-lg cursor-pointer transition-all ${
                                        isSelected
                                            ? 'bg-indigo-50 border-2 border-indigo-300'
                                            : isDragOver
                                                ? 'bg-indigo-100 border-2 border-indigo-400 border-dashed'
                                                : 'hover:bg-slate-50 border-2 border-transparent'
                                    } ${isHidden ? 'opacity-50' : ''}`}
                                >
                                    {/* Drag Handle */}
                                    <div className="cursor-grab active:cursor-grabbing text-slate-300 hover:text-slate-400">
                                        <GripVertical size={14} />
                                    </div>

                                    {/* Element Icon */}
                                    <div className={`w-7 h-7 rounded-lg flex items-center justify-center ${
                                        isSelected ? 'bg-indigo-100 text-indigo-600' : 'bg-slate-100 text-slate-500'
                                    }`}>
                                        {getElementIcon(element.type)}
                                    </div>

                                    {/* Element Info */}
                                    <div className="flex-1 min-w-0">
                                        <div className={`text-sm font-medium truncate ${
                                            isSelected ? 'text-indigo-700' : 'text-slate-700'
                                        }`}>
                                            {getElementPreview(element)}
                                        </div>
                                        <div className="text-xs text-slate-400 flex items-center gap-1">
                                            <span>{getElementTypeName(element.type)}</span>
                                            <span>•</span>
                                            <span>z:{element.style?.zIndex || 0}</span>
                                        </div>
                                    </div>

                                    {/* Layer Controls */}
                                    <div className="flex items-center gap-1 opacity-0 group-hover:opacity-100 transition-opacity">
                                        <button
                                            onClick={(e) => { e.stopPropagation(); onMoveLayer(element.id, 'up'); }}
                                            disabled={index === 0}
                                            className="p-1 text-slate-400 hover:text-slate-600 hover:bg-slate-100 rounded disabled:opacity-30"
                                            title="Monter"
                                        >
                                            <ChevronUp size={14} />
                                        </button>
                                        <button
                                            onClick={(e) => { e.stopPropagation(); onMoveLayer(element.id, 'down'); }}
                                            disabled={index === filteredElements.length - 1}
                                            className="p-1 text-slate-400 hover:text-slate-600 hover:bg-slate-100 rounded disabled:opacity-30"
                                            title="Descendre"
                                        >
                                            <ChevronDown size={14} />
                                        </button>
                                    </div>

                                    {/* Visibility Toggle */}
                                    <button
                                        onClick={(e) => { e.stopPropagation(); onToggleVisibility(element.id); }}
                                        className={`p-1.5 rounded transition-colors ${
                                            isHidden 
                                                ? 'text-slate-300 hover:text-slate-500' 
                                                : 'text-slate-400 hover:text-slate-600'
                                        }`}
                                        title={isHidden ? 'Afficher' : 'Masquer'}
                                    >
                                        {isHidden ? <EyeOff size={14} /> : <Eye size={14} />}
                                    </button>

                                    {/* Lock Toggle */}
                                    <button
                                        onClick={(e) => { e.stopPropagation(); onToggleLock(element.id); }}
                                        className={`p-1.5 rounded transition-colors ${
                                            isLocked 
                                                ? 'text-amber-500 hover:text-amber-600' 
                                                : 'text-slate-300 hover:text-slate-400'
                                        }`}
                                        title={isLocked ? 'Déverrouiller' : 'Verrouiller'}
                                    >
                                        {isLocked ? <Lock size={14} /> : <Unlock size={14} />}
                                    </button>
                                </div>
                            );
                        })}
                    </div>
                )}
            </div>

            {/* Footer */}
            <div className="p-3 bg-slate-50 border-t border-slate-200">
                <div className="flex items-center justify-between text-xs text-slate-500">
                    <span>Glissez pour réorganiser</span>
                    <span className="flex items-center gap-2">
                        <Eye size={12} /> Visible
                        <Lock size={12} /> Verrouillé
                    </span>
                </div>
            </div>
        </div>
    );
};
