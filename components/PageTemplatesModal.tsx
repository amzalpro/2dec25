// ============================================
// Page Templates Modal Component
// Choose from predefined page layouts
// ============================================

import React, { useState } from 'react';
import { X, Search, Layout, Grid, Columns, Rows, Square, BookOpen, FileText, PenTool, Image as ImageIcon, List, CheckSquare } from 'lucide-react';

interface PageTemplate {
    id: string;
    name: string;
    description: string;
    category: 'layout' | 'content' | 'exercise' | 'cover';
    icon: React.ReactNode;
    preview: React.ReactNode;
    elements: Array<{
        type: string;
        x: number;
        y: number;
        width: number;
        height: number;
        content?: string;
    }>;
}

const PAGE_TEMPLATES: PageTemplate[] = [
    {
        id: 'blank',
        name: 'Page vierge',
        description: 'Commencez avec une page vide',
        category: 'layout',
        icon: <Square size={24} />,
        preview: (
            <div className="w-full h-full bg-white border-2 border-dashed border-slate-300 rounded" />
        ),
        elements: []
    },
    {
        id: 'title-content',
        name: 'Titre + Contenu',
        description: 'En-tête avec titre et zone de contenu',
        category: 'layout',
        icon: <Layout size={24} />,
        preview: (
            <div className="w-full h-full bg-white flex flex-col p-2 gap-2">
                <div className="h-6 bg-indigo-500 rounded" />
                <div className="flex-1 bg-slate-100 rounded" />
            </div>
        ),
        elements: [
            { type: 'SEQUENCE_TITLE', x: 40, y: 40, width: 514, height: 60, content: 'Titre de la séquence' },
            { type: 'TEXT', x: 40, y: 120, width: 514, height: 400, content: 'Contenu de la page...' }
        ]
    },
    {
        id: 'two-columns',
        name: 'Deux colonnes',
        description: 'Mise en page sur deux colonnes',
        category: 'layout',
        icon: <Columns size={24} />,
        preview: (
            <div className="w-full h-full bg-white flex p-2 gap-2">
                <div className="flex-1 bg-slate-100 rounded" />
                <div className="flex-1 bg-slate-100 rounded" />
            </div>
        ),
        elements: [
            { type: 'SECTION', x: 40, y: 40, width: 257, height: 500, content: '' },
            { type: 'SECTION', x: 307, y: 40, width: 257, height: 500, content: '' }
        ]
    },
    {
        id: 'three-columns',
        name: 'Trois colonnes',
        description: 'Mise en page sur trois colonnes',
        category: 'layout',
        icon: <Grid size={24} />,
        preview: (
            <div className="w-full h-full bg-white flex p-2 gap-1">
                <div className="flex-1 bg-slate-100 rounded" />
                <div className="flex-1 bg-slate-100 rounded" />
                <div className="flex-1 bg-slate-100 rounded" />
            </div>
        ),
        elements: [
            { type: 'SECTION', x: 30, y: 40, width: 170, height: 500, content: '' },
            { type: 'SECTION', x: 210, y: 40, width: 170, height: 500, content: '' },
            { type: 'SECTION', x: 390, y: 40, width: 170, height: 500, content: '' }
        ]
    },
    {
        id: 'image-text',
        name: 'Image + Texte',
        description: 'Image à gauche, texte à droite',
        category: 'content',
        icon: <ImageIcon size={24} />,
        preview: (
            <div className="w-full h-full bg-white flex p-2 gap-2">
                <div className="w-2/5 bg-indigo-100 rounded flex items-center justify-center">
                    <ImageIcon size={20} className="text-indigo-400" />
                </div>
                <div className="flex-1 flex flex-col gap-1">
                    <div className="h-3 bg-slate-200 rounded w-3/4" />
                    <div className="h-2 bg-slate-100 rounded" />
                    <div className="h-2 bg-slate-100 rounded" />
                    <div className="h-2 bg-slate-100 rounded w-2/3" />
                </div>
            </div>
        ),
        elements: [
            { type: 'SVG', x: 40, y: 100, width: 250, height: 300, content: '' },
            { type: 'TEXT', x: 310, y: 100, width: 244, height: 300, content: 'Ajoutez votre texte ici...' }
        ]
    },
    {
        id: 'text-image',
        name: 'Texte + Image',
        description: 'Texte à gauche, image à droite',
        category: 'content',
        icon: <FileText size={24} />,
        preview: (
            <div className="w-full h-full bg-white flex p-2 gap-2">
                <div className="flex-1 flex flex-col gap-1">
                    <div className="h-3 bg-slate-200 rounded w-3/4" />
                    <div className="h-2 bg-slate-100 rounded" />
                    <div className="h-2 bg-slate-100 rounded" />
                    <div className="h-2 bg-slate-100 rounded w-2/3" />
                </div>
                <div className="w-2/5 bg-indigo-100 rounded flex items-center justify-center">
                    <ImageIcon size={20} className="text-indigo-400" />
                </div>
            </div>
        ),
        elements: [
            { type: 'TEXT', x: 40, y: 100, width: 244, height: 300, content: 'Ajoutez votre texte ici...' },
            { type: 'SVG', x: 304, y: 100, width: 250, height: 300, content: '' }
        ]
    },
    {
        id: 'lesson',
        name: 'Leçon type',
        description: 'Structure classique de cours',
        category: 'content',
        icon: <BookOpen size={24} />,
        preview: (
            <div className="w-full h-full bg-white flex flex-col p-2 gap-1">
                <div className="h-5 bg-indigo-500 rounded" />
                <div className="h-3 bg-amber-400 rounded w-1/2" />
                <div className="flex-1 bg-slate-50 rounded p-1">
                    <div className="h-2 bg-slate-200 rounded mb-1" />
                    <div className="h-2 bg-slate-200 rounded w-3/4" />
                </div>
                <div className="h-10 bg-emerald-100 rounded" />
            </div>
        ),
        elements: [
            { type: 'SEQUENCE_TITLE', x: 40, y: 30, width: 514, height: 50, content: 'Titre de la leçon' },
            { type: 'PART_TITLE', x: 40, y: 100, width: 300, height: 40, content: 'I. Introduction' },
            { type: 'TEXT', x: 40, y: 160, width: 514, height: 200, content: 'Contenu de la leçon...' },
            { type: 'SECTION', x: 40, y: 380, width: 514, height: 150, content: '' }
        ]
    },
    {
        id: 'qcm-page',
        name: 'Page QCM',
        description: 'Page dédiée aux questionnaires',
        category: 'exercise',
        icon: <CheckSquare size={24} />,
        preview: (
            <div className="w-full h-full bg-white flex flex-col p-2 gap-2">
                <div className="h-4 bg-indigo-500 rounded" />
                <div className="flex-1 flex flex-col gap-1">
                    {[1, 2, 3].map(i => (
                        <div key={i} className="h-8 bg-slate-100 rounded p-1">
                            <div className="h-2 bg-slate-200 rounded w-3/4" />
                        </div>
                    ))}
                </div>
            </div>
        ),
        elements: [
            { type: 'H3_TITLE', x: 40, y: 30, width: 514, height: 40, content: 'Exercices - QCM' },
            { type: 'QCM', x: 40, y: 90, width: 514, height: 400, content: '' }
        ]
    },
    {
        id: 'exercise-mixed',
        name: 'Exercices variés',
        description: 'Plusieurs types d\'exercices',
        category: 'exercise',
        icon: <PenTool size={24} />,
        preview: (
            <div className="w-full h-full bg-white grid grid-cols-2 p-2 gap-1">
                <div className="bg-blue-50 rounded" />
                <div className="bg-green-50 rounded" />
                <div className="bg-amber-50 rounded" />
                <div className="bg-purple-50 rounded" />
            </div>
        ),
        elements: [
            { type: 'H3_TITLE', x: 40, y: 30, width: 514, height: 35, content: 'Exercices' },
            { type: 'QCM', x: 40, y: 80, width: 250, height: 200, content: '' },
            { type: 'TRUE_FALSE', x: 304, y: 80, width: 250, height: 200, content: '' },
            { type: 'FILL_IN_THE_BLANKS', x: 40, y: 300, width: 514, height: 150, content: '' }
        ]
    },
    {
        id: 'summary-list',
        name: 'Résumé à puces',
        description: 'Liste de points clés',
        category: 'content',
        icon: <List size={24} />,
        preview: (
            <div className="w-full h-full bg-white flex flex-col p-2 gap-1">
                <div className="h-4 bg-indigo-500 rounded" />
                {[1, 2, 3, 4].map(i => (
                    <div key={i} className="h-3 bg-slate-100 rounded flex items-center gap-1 px-1">
                        <div className="w-1.5 h-1.5 bg-indigo-400 rounded-full" />
                        <div className="flex-1 h-1.5 bg-slate-200 rounded" />
                    </div>
                ))}
            </div>
        ),
        elements: [
            { type: 'PART_TITLE', x: 40, y: 30, width: 514, height: 50, content: 'Points clés à retenir' },
            { type: 'TEXT', x: 40, y: 100, width: 514, height: 400, content: '• Point important 1\n• Point important 2\n• Point important 3\n• Point important 4' }
        ]
    }
];

interface PageTemplatesModalProps {
    isOpen: boolean;
    onClose: () => void;
    onSelectTemplate: (elements: PageTemplate['elements']) => void;
}

export const PageTemplatesModal: React.FC<PageTemplatesModalProps> = ({
    isOpen,
    onClose,
    onSelectTemplate
}) => {
    const [searchTerm, setSearchTerm] = useState('');
    const [selectedCategory, setSelectedCategory] = useState<string>('all');
    const [selectedTemplate, setSelectedTemplate] = useState<PageTemplate | null>(null);

    if (!isOpen) return null;

    const categories = [
        { id: 'all', label: 'Tous', icon: <Grid size={16} /> },
        { id: 'layout', label: 'Mise en page', icon: <Layout size={16} /> },
        { id: 'content', label: 'Contenu', icon: <FileText size={16} /> },
        { id: 'exercise', label: 'Exercices', icon: <PenTool size={16} /> }
    ];

    const filteredTemplates = PAGE_TEMPLATES.filter(template => {
        const matchesSearch = template.name.toLowerCase().includes(searchTerm.toLowerCase()) ||
                            template.description.toLowerCase().includes(searchTerm.toLowerCase());
        const matchesCategory = selectedCategory === 'all' || template.category === selectedCategory;
        return matchesSearch && matchesCategory;
    });

    const handleApply = () => {
        if (selectedTemplate) {
            onSelectTemplate(selectedTemplate.elements);
            onClose();
        }
    };

    return (
        <div className="fixed inset-0 bg-black/60 backdrop-blur-sm flex items-center justify-center z-[80] p-4">
            <div className="bg-white rounded-2xl shadow-2xl w-full max-w-4xl max-h-[85vh] flex flex-col overflow-hidden">
                {/* Header */}
                <div className="flex items-center justify-between p-6 border-b border-slate-200">
                    <div className="flex items-center gap-3">
                        <div className="w-10 h-10 bg-gradient-to-br from-indigo-500 to-purple-600 rounded-xl flex items-center justify-center">
                            <Layout size={20} className="text-white" />
                        </div>
                        <div>
                            <h2 className="text-xl font-bold text-slate-800">Modèles de page</h2>
                            <p className="text-sm text-slate-500">Choisissez un modèle pour votre nouvelle page</p>
                        </div>
                    </div>
                    <button
                        onClick={onClose}
                        className="p-2 text-slate-400 hover:text-slate-600 hover:bg-slate-100 rounded-lg transition-colors"
                    >
                        <X size={20} />
                    </button>
                </div>

                {/* Search and Filters */}
                <div className="p-4 border-b border-slate-100 flex flex-wrap gap-4">
                    {/* Search */}
                    <div className="relative flex-1 min-w-[200px]">
                        <Search size={18} className="absolute left-3 top-1/2 -translate-y-1/2 text-slate-400" />
                        <input
                            type="text"
                            value={searchTerm}
                            onChange={(e) => setSearchTerm(e.target.value)}
                            placeholder="Rechercher un modèle..."
                            className="w-full pl-10 pr-4 py-2.5 bg-slate-50 border border-slate-200 rounded-xl text-sm focus:outline-none focus:ring-2 focus:ring-indigo-500/20 focus:border-indigo-500"
                        />
                    </div>

                    {/* Category Filters */}
                    <div className="flex gap-2">
                        {categories.map(cat => (
                            <button
                                key={cat.id}
                                onClick={() => setSelectedCategory(cat.id)}
                                className={`px-4 py-2 rounded-lg text-sm font-medium flex items-center gap-2 transition-all ${
                                    selectedCategory === cat.id
                                        ? 'bg-indigo-100 text-indigo-700'
                                        : 'bg-slate-100 text-slate-600 hover:bg-slate-200'
                                }`}
                            >
                                {cat.icon}
                                {cat.label}
                            </button>
                        ))}
                    </div>
                </div>

                {/* Templates Grid */}
                <div className="flex-1 overflow-y-auto p-4">
                    <div className="grid grid-cols-2 sm:grid-cols-3 md:grid-cols-4 gap-4">
                        {filteredTemplates.map(template => (
                            <button
                                key={template.id}
                                onClick={() => setSelectedTemplate(template)}
                                className={`group relative flex flex-col items-center p-4 rounded-xl border-2 transition-all duration-200 ${
                                    selectedTemplate?.id === template.id
                                        ? 'border-indigo-500 bg-indigo-50 shadow-lg shadow-indigo-200/50'
                                        : 'border-slate-200 hover:border-slate-300 hover:bg-slate-50'
                                }`}
                            >
                                {/* Preview */}
                                <div className="w-full aspect-[3/4] bg-slate-100 rounded-lg overflow-hidden mb-3 shadow-sm">
                                    {template.preview}
                                </div>
                                
                                {/* Icon and Name */}
                                <div className="flex items-center gap-2 mb-1">
                                    <span className={`${selectedTemplate?.id === template.id ? 'text-indigo-600' : 'text-slate-500'}`}>
                                        {template.icon}
                                    </span>
                                    <span className={`font-medium text-sm ${
                                        selectedTemplate?.id === template.id ? 'text-indigo-700' : 'text-slate-700'
                                    }`}>
                                        {template.name}
                                    </span>
                                </div>
                                
                                {/* Description */}
                                <p className="text-xs text-slate-500 text-center line-clamp-2">
                                    {template.description}
                                </p>

                                {/* Selection indicator */}
                                {selectedTemplate?.id === template.id && (
                                    <div className="absolute -top-2 -right-2 w-6 h-6 bg-indigo-600 rounded-full flex items-center justify-center shadow-lg">
                                        <svg className="w-4 h-4 text-white" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                                            <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M5 13l4 4L19 7" />
                                        </svg>
                                    </div>
                                )}
                            </button>
                        ))}
                    </div>

                    {filteredTemplates.length === 0 && (
                        <div className="text-center py-12">
                            <Layout size={48} className="mx-auto text-slate-300 mb-4" />
                            <p className="text-slate-500">Aucun modèle trouvé</p>
                            <p className="text-sm text-slate-400">Essayez avec d'autres termes de recherche</p>
                        </div>
                    )}
                </div>

                {/* Footer */}
                <div className="p-4 border-t border-slate-200 flex justify-between items-center bg-slate-50">
                    <p className="text-sm text-slate-500">
                        {selectedTemplate ? (
                            <span>Sélectionné : <strong className="text-indigo-600">{selectedTemplate.name}</strong></span>
                        ) : (
                            <span>Sélectionnez un modèle pour commencer</span>
                        )}
                    </p>
                    <div className="flex gap-3">
                        <button
                            onClick={onClose}
                            className="px-4 py-2 text-slate-600 hover:bg-slate-200 rounded-lg transition-colors font-medium"
                        >
                            Annuler
                        </button>
                        <button
                            onClick={handleApply}
                            disabled={!selectedTemplate}
                            className={`px-6 py-2 rounded-lg font-medium transition-all ${
                                selectedTemplate
                                    ? 'bg-indigo-600 text-white hover:bg-indigo-700 shadow-lg shadow-indigo-200/50'
                                    : 'bg-slate-200 text-slate-400 cursor-not-allowed'
                            }`}
                        >
                            Appliquer le modèle
                        </button>
                    </div>
                </div>
            </div>
        </div>
    );
};
