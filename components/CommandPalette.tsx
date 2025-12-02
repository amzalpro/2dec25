// ============================================
// Command Palette Component
// Quick access to all actions via keyboard
// ============================================

import React, { useState, useEffect, useRef, useMemo } from 'react';
import { 
    Search, Command, Plus, FileText, Image, Layers, Settings, Download, 
    Eye, Code, Save, FolderOpen, Palette, Sparkles, HelpCircle, Keyboard,
    Layout, PenTool, Shapes, Music, Film, Box, GitBranch, Zap, BookOpen,
    List, CheckSquare, ToggleLeft, Brain, Clock, LinkIcon, ArrowRight
} from 'lucide-react';

interface CommandItem {
    id: string;
    label: string;
    description?: string;
    icon: React.ReactNode;
    category: string;
    shortcut?: string;
    action: () => void;
}

interface CommandPaletteProps {
    isOpen: boolean;
    onClose: () => void;
    onAddElement: (type: string) => void;
    onOpenModal: (modal: string) => void;
    onAction: (action: string) => void;
}

export const CommandPalette: React.FC<CommandPaletteProps> = ({
    isOpen,
    onClose,
    onAddElement,
    onOpenModal,
    onAction
}) => {
    const [searchTerm, setSearchTerm] = useState('');
    const [selectedIndex, setSelectedIndex] = useState(0);
    const inputRef = useRef<HTMLInputElement>(null);
    const listRef = useRef<HTMLDivElement>(null);

    // All available commands
    const allCommands: CommandItem[] = useMemo(() => [
        // File commands
        { id: 'save', label: 'Enregistrer le projet', icon: <Save size={18} />, category: 'Fichier', shortcut: '⌘S', action: () => onAction('save') },
        { id: 'open', label: 'Ouvrir un projet', icon: <FolderOpen size={18} />, category: 'Fichier', shortcut: '⌘O', action: () => onOpenModal('load') },
        { id: 'export', label: 'Exporter le projet', icon: <Download size={18} />, category: 'Fichier', shortcut: '⌘E', action: () => onAction('export') },
        { id: 'preview', label: 'Aperçu du manuel', icon: <Eye size={18} />, category: 'Fichier', shortcut: '⌘P', action: () => onOpenModal('preview') },
        { id: 'source', label: 'Voir le code source', icon: <Code size={18} />, category: 'Fichier', action: () => onOpenModal('source') },
        
        // Element commands
        { id: 'add-text', label: 'Ajouter du texte', description: 'Bloc de texte formaté', icon: <FileText size={18} />, category: 'Éléments', action: () => onAddElement('TEXT') },
        { id: 'add-image', label: 'Ajouter une image', description: 'Image ou illustration', icon: <Image size={18} />, category: 'Éléments', action: () => onAddElement('IMAGE') },
        { id: 'add-svg', label: 'Ajouter un SVG', description: 'Graphique vectoriel', icon: <Shapes size={18} />, category: 'Éléments', action: () => onAddElement('SVG') },
        { id: 'add-shape', label: 'Ajouter une forme', description: 'Rectangle, cercle, etc.', icon: <Layout size={18} />, category: 'Éléments', action: () => onAddElement('SHAPE') },
        { id: 'add-section', label: 'Ajouter une section', description: 'Zone de contenu', icon: <Layers size={18} />, category: 'Éléments', action: () => onAddElement('SECTION') },
        { id: 'add-audio', label: 'Ajouter un audio', description: 'Fichier audio ou synthèse', icon: <Music size={18} />, category: 'Éléments', action: () => onAddElement('AUDIO') },
        { id: 'add-video', label: 'Ajouter une vidéo', description: 'Vidéo intégrée', icon: <Film size={18} />, category: 'Éléments', action: () => onAddElement('VIDEO') },
        { id: 'add-3d', label: 'Ajouter un modèle 3D', description: 'Modèle STL interactif', icon: <Box size={18} />, category: 'Éléments', action: () => onAddElement('THREED_MODEL') },
        
        // Title commands
        { id: 'add-sequence', label: 'Titre de séquence', description: 'Titre principal', icon: <BookOpen size={18} />, category: 'Titres', action: () => onAddElement('SEQUENCE_TITLE') },
        { id: 'add-part', label: 'Titre de partie', description: 'Sous-titre niveau 2', icon: <PenTool size={18} />, category: 'Titres', action: () => onAddElement('PART_TITLE') },
        { id: 'add-h3', label: 'Titre H3', description: 'Sous-titre niveau 3', icon: <FileText size={18} />, category: 'Titres', action: () => onAddElement('H3_TITLE') },
        { id: 'add-h4', label: 'Titre H4', description: 'Sous-titre niveau 4', icon: <FileText size={18} />, category: 'Titres', action: () => onAddElement('H4_TITLE') },
        
        // Exercise commands
        { id: 'add-qcm', label: 'Ajouter un QCM', description: 'Questions à choix multiples', icon: <CheckSquare size={18} />, category: 'Exercices', action: () => onAddElement('QCM') },
        { id: 'add-truefalse', label: 'Vrai ou Faux', description: 'Questions vrai/faux', icon: <ToggleLeft size={18} />, category: 'Exercices', action: () => onAddElement('TRUE_FALSE') },
        { id: 'add-blanks', label: 'Texte à trous', description: 'Compléter les phrases', icon: <PenTool size={18} />, category: 'Exercices', action: () => onAddElement('FILL_IN_THE_BLANKS') },
        { id: 'add-matching', label: 'Association', description: 'Relier des éléments', icon: <LinkIcon size={18} />, category: 'Exercices', action: () => onAddElement('MATCHING') },
        { id: 'add-flashcards', label: 'Flashcards', description: 'Cartes de révision', icon: <List size={18} />, category: 'Exercices', action: () => onAddElement('FLASHCARDS') },
        { id: 'add-connectdots', label: 'Relier les points', description: 'Exercice de connexion', icon: <GitBranch size={18} />, category: 'Exercices', action: () => onAddElement('CONNECT_DOTS') },
        
        // Visualization commands
        { id: 'add-timeline', label: 'Frise chronologique', description: 'Événements dans le temps', icon: <Clock size={18} />, category: 'Visualisation', action: () => onAddElement('TIMELINE') },
        { id: 'add-mindmap', label: 'Carte mentale', description: 'Diagramme de concepts', icon: <Brain size={18} />, category: 'Visualisation', action: () => onAddElement('MIND_MAP') },
        
        // AI commands
        { id: 'ai-modal', label: 'Assistant IA', description: 'Générer du contenu avec l\'IA', icon: <Sparkles size={18} />, category: 'IA', shortcut: '⌘I', action: () => onOpenModal('ai') },
        { id: 'ai-generate', label: 'Générer un manuel complet', description: 'Création automatique', icon: <Zap size={18} />, category: 'IA', action: () => onOpenModal('textbook') },
        
        // Settings commands
        { id: 'settings', label: 'Paramètres', icon: <Settings size={18} />, category: 'Paramètres', shortcut: '⌘,', action: () => onOpenModal('settings') },
        { id: 'themes', label: 'Thèmes', description: 'Personnaliser l\'apparence', icon: <Palette size={18} />, category: 'Paramètres', action: () => onOpenModal('themes') },
        { id: 'templates', label: 'Modèles de page', description: 'Appliquer un modèle', icon: <Layout size={18} />, category: 'Paramètres', action: () => onOpenModal('templates') },
        { id: 'shortcuts', label: 'Raccourcis clavier', icon: <Keyboard size={18} />, category: 'Aide', shortcut: '⌘K', action: () => onOpenModal('shortcuts') },
        { id: 'help', label: 'Aide', icon: <HelpCircle size={18} />, category: 'Aide', shortcut: 'F1', action: () => onAction('help') },
        
        // Page commands
        { id: 'new-page', label: 'Nouvelle page', icon: <Plus size={18} />, category: 'Pages', shortcut: '⌘N', action: () => onAction('newPage') },
        { id: 'duplicate-page', label: 'Dupliquer la page', icon: <Layers size={18} />, category: 'Pages', action: () => onAction('duplicatePage') },
    ], [onAction, onAddElement, onOpenModal]);

    // Filter commands based on search
    const filteredCommands = useMemo(() => {
        if (!searchTerm) return allCommands;
        
        const term = searchTerm.toLowerCase();
        return allCommands.filter(cmd => 
            cmd.label.toLowerCase().includes(term) ||
            cmd.description?.toLowerCase().includes(term) ||
            cmd.category.toLowerCase().includes(term)
        );
    }, [allCommands, searchTerm]);

    // Group commands by category
    const groupedCommands = useMemo(() => {
        const groups: Record<string, CommandItem[]> = {};
        filteredCommands.forEach(cmd => {
            if (!groups[cmd.category]) groups[cmd.category] = [];
            groups[cmd.category].push(cmd);
        });
        return groups;
    }, [filteredCommands]);

    // Reset selection when search changes
    useEffect(() => {
        setSelectedIndex(0);
    }, [searchTerm]);

    // Focus input when opened
    useEffect(() => {
        if (isOpen) {
            inputRef.current?.focus();
            setSearchTerm('');
            setSelectedIndex(0);
        }
    }, [isOpen]);

    // Handle keyboard navigation
    useEffect(() => {
        if (!isOpen) return;

        const handleKeyDown = (e: KeyboardEvent) => {
            switch (e.key) {
                case 'ArrowDown':
                    e.preventDefault();
                    setSelectedIndex(i => Math.min(i + 1, filteredCommands.length - 1));
                    break;
                case 'ArrowUp':
                    e.preventDefault();
                    setSelectedIndex(i => Math.max(i - 1, 0));
                    break;
                case 'Enter':
                    e.preventDefault();
                    if (filteredCommands[selectedIndex]) {
                        filteredCommands[selectedIndex].action();
                        onClose();
                    }
                    break;
                case 'Escape':
                    onClose();
                    break;
            }
        };

        window.addEventListener('keydown', handleKeyDown);
        return () => window.removeEventListener('keydown', handleKeyDown);
    }, [isOpen, selectedIndex, filteredCommands, onClose]);

    // Scroll selected item into view
    useEffect(() => {
        const selectedElement = listRef.current?.querySelector(`[data-index="${selectedIndex}"]`);
        selectedElement?.scrollIntoView({ block: 'nearest' });
    }, [selectedIndex]);

    if (!isOpen) return null;

    let currentIndex = -1;

    return (
        <div 
            className="fixed inset-0 bg-black/50 backdrop-blur-sm flex items-start justify-center z-[100] pt-[10vh]"
            onClick={onClose}
        >
            <div 
                className="bg-white rounded-2xl shadow-2xl w-full max-w-xl overflow-hidden animate-in fade-in slide-in-from-top-4 duration-200"
                onClick={e => e.stopPropagation()}
            >
                {/* Search Input */}
                <div className="flex items-center gap-3 p-4 border-b border-slate-200">
                    <Command size={20} className="text-slate-400 flex-shrink-0" />
                    <input
                        ref={inputRef}
                        type="text"
                        value={searchTerm}
                        onChange={e => setSearchTerm(e.target.value)}
                        placeholder="Rechercher une commande..."
                        className="flex-1 text-lg bg-transparent outline-none placeholder:text-slate-400"
                    />
                    <kbd className="px-2 py-1 bg-slate-100 text-slate-500 text-xs rounded-md font-mono">ESC</kbd>
                </div>

                {/* Commands List */}
                <div ref={listRef} className="max-h-[60vh] overflow-y-auto p-2">
                    {(Object.entries(groupedCommands) as [string, CommandItem[]][]).map(([category, commands]) => (
                        <div key={category} className="mb-4">
                            <div className="px-3 py-2 text-xs font-semibold text-slate-400 uppercase tracking-wide">
                                {category}
                            </div>
                            {commands.map(cmd => {
                                currentIndex++;
                                const isSelected = currentIndex === selectedIndex;
                                const idx = currentIndex;
                                
                                return (
                                    <button
                                        key={cmd.id}
                                        data-index={idx}
                                        onClick={() => {
                                            cmd.action();
                                            onClose();
                                        }}
                                        onMouseEnter={() => setSelectedIndex(idx)}
                                        className={`w-full flex items-center gap-3 px-3 py-2.5 rounded-lg transition-colors ${
                                            isSelected 
                                                ? 'bg-indigo-50 text-indigo-700' 
                                                : 'text-slate-700 hover:bg-slate-50'
                                        }`}
                                    >
                                        <span className={isSelected ? 'text-indigo-600' : 'text-slate-400'}>
                                            {cmd.icon}
                                        </span>
                                        <div className="flex-1 text-left">
                                            <div className="font-medium">{cmd.label}</div>
                                            {cmd.description && (
                                                <div className="text-xs text-slate-500">{cmd.description}</div>
                                            )}
                                        </div>
                                        {cmd.shortcut && (
                                            <kbd className={`px-2 py-1 text-xs rounded font-mono ${
                                                isSelected 
                                                    ? 'bg-indigo-100 text-indigo-600' 
                                                    : 'bg-slate-100 text-slate-500'
                                            }`}>
                                                {cmd.shortcut}
                                            </kbd>
                                        )}
                                        {isSelected && (
                                            <ArrowRight size={16} className="text-indigo-500" />
                                        )}
                                    </button>
                                );
                            })}
                        </div>
                    ))}

                    {filteredCommands.length === 0 && (
                        <div className="text-center py-8">
                            <Search size={32} className="mx-auto text-slate-300 mb-3" />
                            <p className="text-slate-500">Aucune commande trouvée</p>
                            <p className="text-sm text-slate-400">Essayez avec d'autres termes</p>
                        </div>
                    )}
                </div>

                {/* Footer */}
                <div className="px-4 py-3 bg-slate-50 border-t border-slate-200 flex items-center justify-between text-xs text-slate-500">
                    <div className="flex items-center gap-4">
                        <span className="flex items-center gap-1">
                            <kbd className="px-1.5 py-0.5 bg-white border border-slate-200 rounded text-[10px]">↑</kbd>
                            <kbd className="px-1.5 py-0.5 bg-white border border-slate-200 rounded text-[10px]">↓</kbd>
                            <span>naviguer</span>
                        </span>
                        <span className="flex items-center gap-1">
                            <kbd className="px-1.5 py-0.5 bg-white border border-slate-200 rounded text-[10px]">↵</kbd>
                            <span>sélectionner</span>
                        </span>
                    </div>
                    <span>{filteredCommands.length} commande{filteredCommands.length > 1 ? 's' : ''}</span>
                </div>
            </div>
        </div>
    );
};
