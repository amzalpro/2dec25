// ============================================
// EDUBOOK PRO - Professional Educational Content Editor
// Application Constants & Configuration
// ============================================

// Application Information
export const APP_NAME = "EduBook Pro";
export const APP_VERSION = "2.1.0";
export const APP_DESCRIPTION = "Éditeur professionnel de manuels scolaires interactifs";
export const APP_AUTHOR = "EduBook Team";

// API Configuration - Google AI Studio / Gemini
export const API_VERSION = "v1";
export const DEFAULT_MODEL_ID = 'gemini-2.5-flash';
export const PRO_MODEL_ID = 'gemini-2.5-pro-preview-05-06';
export const IMAGE_MODEL_ID = 'gemini-2.0-flash-exp';
export const THINKING_MODEL_ID = 'gemini-2.5-flash-thinking';
export const VIDEO_MODEL_ID = 'veo-2.0-generate-001';
export const AUDIO_MODEL_ID = 'gemini-2.5-flash-preview-tts';

// Layout Constants (A4 at 96 DPI)
export const A4_WIDTH_PX = 794;
export const A4_HEIGHT_PX = 1123;
export const A4_WIDTH_MM = 210;
export const A4_HEIGHT_MM = 297;

// Editor Configuration
export const GRID_SIZE = 10;
export const SNAP_THRESHOLD = 5;
export const MAX_ZOOM = 2;
export const MIN_ZOOM = 0.25;
export const ZOOM_STEP = 0.1;
export const MAX_HISTORY = 50;
export const MAX_TOC_ITEMS = 22;
export const AUTO_SAVE_INTERVAL = 30000; // 30 seconds

// Margins & Spacing (px)
export const PAGE_MARGIN = 40;
export const ELEMENT_GAP = 20;
export const HEADER_HEIGHT = 64;
export const TOOLBAR_HEIGHT = 56;
export const SIDEBAR_WIDTH = 320;
export const STATUSBAR_HEIGHT = 32;

// Default Font Stack
export const FONTS = [
    { name: 'Inter', value: 'Inter', category: 'Sans-serif' },
    { name: 'Merriweather', value: 'Merriweather', category: 'Serif' },
    { name: 'Roboto', value: 'Roboto', category: 'Sans-serif' },
    { name: 'Open Sans', value: 'Open Sans', category: 'Sans-serif' },
    { name: 'Lato', value: 'Lato', category: 'Sans-serif' },
    { name: 'Playfair Display', value: 'Playfair Display', category: 'Serif' },
    { name: 'Source Code Pro', value: 'Source Code Pro', category: 'Monospace' },
];

// Color Palette - Professional Theme
export const COLORS = {
    primary: {
        50: '#eef2ff',
        100: '#e0e7ff',
        200: '#c7d2fe',
        300: '#a5b4fc',
        400: '#818cf8',
        500: '#6366f1',
        600: '#4f46e5',
        700: '#4338ca',
        800: '#3730a3',
        900: '#312e81',
    },
    success: {
        500: '#22c55e',
        600: '#16a34a',
    },
    warning: {
        500: '#f59e0b',
        600: '#d97706',
    },
    error: {
        500: '#ef4444',
        600: '#dc2626',
    },
    neutral: {
        50: '#f8fafc',
        100: '#f1f5f9',
        200: '#e2e8f0',
        300: '#cbd5e1',
        400: '#94a3b8',
        500: '#64748b',
        600: '#475569',
        700: '#334155',
        800: '#1e293b',
        900: '#0f172a',
    }
};

// Element Size Presets
export const ELEMENT_SIZES: Record<string, { width: number; height: number }> = {
    TEXT: { width: 400, height: 120 },
    IMAGE: { width: 300, height: 300 },
    SHAPE: { width: 150, height: 150 },
    SECTION: { width: 500, height: 350 },
    VIDEO: { width: 480, height: 270 },
    AUDIO: { width: 350, height: 64 },
    QR_CODE: { width: 150, height: 150 },
    QCM: { width: 450, height: 400 },
    SEQUENCE_TITLE: { width: A4_WIDTH_PX, height: 160 },
    PART_TITLE: { width: 550, height: 60 },
    H3_TITLE: { width: 450, height: 50 },
    H4_TITLE: { width: 350, height: 42 },
    TOC: { width: A4_WIDTH_PX - 80, height: 1043 },
    THREED_MODEL: { width: 400, height: 400 },
    TIMELINE: { width: 600, height: 300 },
    MIND_MAP: { width: 500, height: 400 },
    FLASHCARDS: { width: 400, height: 300 },
    CONNECT_DOTS: { width: 400, height: 400 },
    COLUMNS: { width: 700, height: 400 },
    HTML: { width: 400, height: 300 },
    SVG: { width: 350, height: 280 },
};

// Education Levels
export const EDUCATION_LEVELS = [
    { id: 'primaire', label: 'Primaire (CP-CM2)', value: 'Primaire (CP-CM2)' },
    { id: 'college', label: 'Collège (6ème-3ème)', value: 'Collège (6ème-3ème)' },
    { id: 'lycee', label: 'Lycée (2nde-Terminale)', value: 'Lycée (2nde-Terminale)' },
    { id: 'superieur', label: 'Enseignement Supérieur', value: 'Enseignement Supérieur' },
    { id: 'professionnel', label: 'Formation Professionnelle', value: 'Formation Professionnelle' },
];

// Subjects / Disciplines
export const SUBJECTS = [
    { id: 'maths', label: 'Mathématiques', icon: '📐' },
    { id: 'french', label: 'Français', icon: '📖' },
    { id: 'science', label: 'Sciences', icon: '🔬' },
    { id: 'history', label: 'Histoire-Géographie', icon: '🗺️' },
    { id: 'english', label: 'Anglais', icon: '🇬🇧' },
    { id: 'physics', label: 'Physique-Chimie', icon: '⚛️' },
    { id: 'bio', label: 'SVT', icon: '🧬' },
    { id: 'tech', label: 'Technologie', icon: '🔧' },
    { id: 'arts', label: 'Arts Plastiques', icon: '🎨' },
    { id: 'music', label: 'Éducation Musicale', icon: '🎵' },
    { id: 'sport', label: 'EPS', icon: '⚽' },
    { id: 'philosophy', label: 'Philosophie', icon: '💭' },
    { id: 'economics', label: 'SES', icon: '📊' },
    { id: 'other', label: 'Autre', icon: '📚' },
];

// Template Categories for AI Generation
export const TEMPLATE_CATEGORIES = [
    { id: 'exercises', label: 'Exercices', types: ['QCM', 'TRUE_FALSE', 'FILL_IN_THE_BLANKS', 'MATCHING', 'CONNECT_DOTS'] },
    { id: 'content', label: 'Contenu', types: ['TEXT', 'IMAGE', 'SVG', 'VIDEO'] },
    { id: 'structure', label: 'Structure', types: ['SEQUENCE_TITLE', 'PART_TITLE', 'H3_TITLE', 'H4_TITLE'] },
    { id: 'interactive', label: 'Interactif', types: ['FLASHCARDS', 'TIMELINE', 'MIND_MAP', 'THREED_MODEL', 'HTML'] },
    { id: 'media', label: 'Médias', types: ['AUDIO', 'QR_CODE'] },
];

// Keyboard Shortcuts
export const SHORTCUTS = {
    save: { key: 's', ctrl: true, label: 'Sauvegarder' },
    undo: { key: 'z', ctrl: true, label: 'Annuler' },
    redo: { key: 'y', ctrl: true, label: 'Rétablir' },
    copy: { key: 'c', ctrl: true, label: 'Copier' },
    paste: { key: 'v', ctrl: true, label: 'Coller' },
    delete: { key: 'Delete', ctrl: false, label: 'Supprimer' },
    selectAll: { key: 'a', ctrl: true, label: 'Tout sélectionner' },
    preview: { key: 'p', ctrl: true, label: 'Aperçu' },
    ai: { key: 'i', ctrl: true, label: 'Assistant IA' },
    grid: { key: 'g', ctrl: true, label: 'Afficher grille' },
    zoomIn: { key: '+', ctrl: true, label: 'Zoom +' },
    zoomOut: { key: '-', ctrl: true, label: 'Zoom -' },
    zoomReset: { key: '0', ctrl: true, label: 'Zoom 100%' },
};

// File Export Formats
export const EXPORT_FORMATS = [
    { id: 'json', label: 'Projet EduBook (.json)', extension: '.json', mimeType: 'application/json' },
    { id: 'pdf', label: 'Document PDF (.pdf)', extension: '.pdf', mimeType: 'application/pdf' },
    { id: 'html', label: 'Flipbook Interactif (.html)', extension: '.html', mimeType: 'text/html' },
    { id: 'scorm', label: 'Package SCORM (.zip)', extension: '.zip', mimeType: 'application/zip' },
];

// Default Element Templates (HTML/CSS)
export const DEFAULT_TEMPLATES = {
    SEQUENCE_TITLE: `<div style="width: 100%; height: 100%; position: relative; overflow: hidden; display: flex; flex-direction: column; justify-content: center; padding: 24px 40px;">
    <svg viewBox="0 0 100 100" preserveAspectRatio="none" style="position: absolute; inset: 0; width: 100%; height: 100%;">
        <defs>
            <linearGradient id="grad1" x1="0%" y1="0%" x2="100%" y2="100%">
                <stop offset="0%" style="stop-color:{{backgroundColor}};stop-opacity:1" />
                <stop offset="100%" style="stop-color:{{backgroundColor}};stop-opacity:0.85" />
            </linearGradient>
        </defs>
        <path d="M0 0 L100 0 L100 85 Q50 100 0 85 Z" fill="url(#grad1)" />
    </svg>
    <div style="position: relative; z-index: 10; display: flex; flex-direction: column; align-items: flex-start; text-align: left;">
        <span style="font-size: 11px; opacity: 0.85; font-family: monospace; text-transform: uppercase; letter-spacing: 0.25em; margin-bottom: 8px; color: {{color}}; font-weight: 600;">{{sequenceLabel}}</span>
        <h1 style="font-size: 32px; font-weight: 800; text-transform: uppercase; letter-spacing: 0.02em; margin: 0; color: {{color}}; font-family: {{fontFamily}}; line-height: 1.2;">{{content}}</h1>
    </div>
</div>`,
    PART_TITLE: `<div style="width: 100%; height: 100%; display: flex; align-items: center; padding-left: 20px; position: relative; overflow: hidden; background: linear-gradient(90deg, {{backgroundColor}} 0%, transparent 100%); border-left: 5px solid {{borderColor}};">
    <h2 style="font-size: 20px; font-weight: 700; text-transform: uppercase; font-family: {{fontFamily}}; margin: 0; position: relative; z-index: 10; color: {{color}}; letter-spacing: 0.03em;">
        <span style="color: {{borderColor}}; font-size: 14px; margin-right: 8px;">{{partLabel}}</span>
        {{content}}
    </h2>
</div>`,
    H3_TITLE: `<div style="width: 100%; height: 100%; display: flex; align-items: flex-end; padding-bottom: 10px; border-bottom: 3px solid {{borderColor}};">
    <h3 style="font-size: 18px; font-weight: 700; margin: 0; color: {{color}}; font-family: {{fontFamily}};">
        {{content}}
    </h3>
</div>`,
    DEFINITION_BOX: `<div style="background: linear-gradient(135deg, #f0f9ff 0%, #e0f2fe 100%); border-left: 4px solid #0ea5e9; padding: 20px 24px; font-family: 'Inter', sans-serif; border-radius: 0 12px 12px 0; box-shadow: 0 4px 12px -2px rgba(14, 165, 233, 0.15);">
    <div style="display: flex; align-items: center; gap: 8px; margin-bottom: 12px;">
        <span style="font-size: 18px;">💡</span>
        <span style="font-weight: 700; color: #0369a1; text-transform: uppercase; font-size: 11px; letter-spacing: 0.1em;">Définition</span>
    </div>
    <div style="color: #0c4a6e; font-size: 15px; line-height: 1.6;">
        <strong style="color: #0284c7;">{{term}}</strong> : {{definition}}
    </div>
</div>`,
};

// Status Messages
export const STATUS_MESSAGES = {
    saving: 'Sauvegarde en cours...',
    saved: 'Projet sauvegardé',
    loading: 'Chargement...',
    generating: 'Génération IA en cours...',
    exporting: 'Export en cours...',
    error: 'Une erreur est survenue',
    ready: 'Prêt',
};

// ============================================
// DESIGN THEMES - Thèmes visuels pour les éléments
// ============================================

export interface DesignTheme {
    id: string;
    name: string;
    description: string;
    category: 'modern' | 'classic' | 'playful' | 'minimal' | 'academic';
    preview: string; // Couleur principale pour aperçu
    colors: {
        primary: string;
        secondary: string;
        accent: string;
        background: string;
        surface: string;
        text: string;
        textLight: string;
        border: string;
        success: string;
        error: string;
        warning: string;
    };
    typography: {
        headingFont: string;
        bodyFont: string;
        monoFont: string;
    };
    borderRadius: {
        sm: string;
        md: string;
        lg: string;
        xl: string;
    };
    shadows: {
        sm: string;
        md: string;
        lg: string;
    };
}

export const DESIGN_THEMES: DesignTheme[] = [
    {
        id: 'indigo-pro',
        name: 'Indigo Pro',
        description: 'Thème professionnel moderne avec accents indigo',
        category: 'modern',
        preview: '#4f46e5',
        colors: {
            primary: '#4f46e5',
            secondary: '#6366f1',
            accent: '#818cf8',
            background: '#f8fafc',
            surface: '#ffffff',
            text: '#1e293b',
            textLight: '#64748b',
            border: '#e2e8f0',
            success: '#10b981',
            error: '#ef4444',
            warning: '#f59e0b',
        },
        typography: {
            headingFont: 'Inter, system-ui, sans-serif',
            bodyFont: 'Inter, system-ui, sans-serif',
            monoFont: 'JetBrains Mono, monospace',
        },
        borderRadius: { sm: '6px', md: '8px', lg: '12px', xl: '16px' },
        shadows: {
            sm: '0 1px 2px rgba(0,0,0,0.05)',
            md: '0 4px 6px -1px rgba(0,0,0,0.1)',
            lg: '0 10px 15px -3px rgba(0,0,0,0.1)',
        },
    },
    {
        id: 'emerald-nature',
        name: 'Émeraude Nature',
        description: 'Tons verts apaisants inspirés de la nature',
        category: 'modern',
        preview: '#059669',
        colors: {
            primary: '#059669',
            secondary: '#10b981',
            accent: '#34d399',
            background: '#f0fdf4',
            surface: '#ffffff',
            text: '#14532d',
            textLight: '#4ade80',
            border: '#bbf7d0',
            success: '#22c55e',
            error: '#dc2626',
            warning: '#eab308',
        },
        typography: {
            headingFont: 'Nunito, sans-serif',
            bodyFont: 'Open Sans, sans-serif',
            monoFont: 'Fira Code, monospace',
        },
        borderRadius: { sm: '8px', md: '12px', lg: '16px', xl: '24px' },
        shadows: {
            sm: '0 1px 3px rgba(5,150,105,0.08)',
            md: '0 4px 8px rgba(5,150,105,0.12)',
            lg: '0 8px 16px rgba(5,150,105,0.15)',
        },
    },
    {
        id: 'sunset-warm',
        name: 'Coucher de Soleil',
        description: 'Couleurs chaudes et accueillantes',
        category: 'playful',
        preview: '#ea580c',
        colors: {
            primary: '#ea580c',
            secondary: '#f97316',
            accent: '#fb923c',
            background: '#fff7ed',
            surface: '#ffffff',
            text: '#431407',
            textLight: '#9a3412',
            border: '#fed7aa',
            success: '#16a34a',
            error: '#dc2626',
            warning: '#d97706',
        },
        typography: {
            headingFont: 'Poppins, sans-serif',
            bodyFont: 'Lato, sans-serif',
            monoFont: 'Source Code Pro, monospace',
        },
        borderRadius: { sm: '6px', md: '10px', lg: '14px', xl: '20px' },
        shadows: {
            sm: '0 2px 4px rgba(234,88,12,0.1)',
            md: '0 6px 12px rgba(234,88,12,0.15)',
            lg: '0 12px 24px rgba(234,88,12,0.2)',
        },
    },
    {
        id: 'ocean-deep',
        name: 'Océan Profond',
        description: 'Bleus profonds et sereins',
        category: 'academic',
        preview: '#0369a1',
        colors: {
            primary: '#0369a1',
            secondary: '#0284c7',
            accent: '#38bdf8',
            background: '#f0f9ff',
            surface: '#ffffff',
            text: '#0c4a6e',
            textLight: '#0ea5e9',
            border: '#bae6fd',
            success: '#059669',
            error: '#e11d48',
            warning: '#ca8a04',
        },
        typography: {
            headingFont: 'Merriweather, serif',
            bodyFont: 'Source Sans Pro, sans-serif',
            monoFont: 'Roboto Mono, monospace',
        },
        borderRadius: { sm: '4px', md: '6px', lg: '8px', xl: '12px' },
        shadows: {
            sm: '0 1px 2px rgba(3,105,161,0.08)',
            md: '0 3px 6px rgba(3,105,161,0.12)',
            lg: '0 6px 12px rgba(3,105,161,0.16)',
        },
    },
    {
        id: 'royal-purple',
        name: 'Violet Royal',
        description: 'Élégance et créativité',
        category: 'modern',
        preview: '#7c3aed',
        colors: {
            primary: '#7c3aed',
            secondary: '#8b5cf6',
            accent: '#a78bfa',
            background: '#faf5ff',
            surface: '#ffffff',
            text: '#3b0764',
            textLight: '#7e22ce',
            border: '#e9d5ff',
            success: '#22c55e',
            error: '#f43f5e',
            warning: '#fbbf24',
        },
        typography: {
            headingFont: 'Playfair Display, serif',
            bodyFont: 'Quicksand, sans-serif',
            monoFont: 'JetBrains Mono, monospace',
        },
        borderRadius: { sm: '8px', md: '12px', lg: '18px', xl: '24px' },
        shadows: {
            sm: '0 2px 4px rgba(124,58,237,0.1)',
            md: '0 6px 12px rgba(124,58,237,0.15)',
            lg: '0 12px 24px rgba(124,58,237,0.2)',
        },
    },
    {
        id: 'rose-soft',
        name: 'Rose Doux',
        description: 'Tons roses délicats et féminins',
        category: 'playful',
        preview: '#db2777',
        colors: {
            primary: '#db2777',
            secondary: '#ec4899',
            accent: '#f472b6',
            background: '#fdf2f8',
            surface: '#ffffff',
            text: '#500724',
            textLight: '#be185d',
            border: '#fbcfe8',
            success: '#10b981',
            error: '#dc2626',
            warning: '#f59e0b',
        },
        typography: {
            headingFont: 'Pacifico, cursive',
            bodyFont: 'Nunito Sans, sans-serif',
            monoFont: 'Fira Code, monospace',
        },
        borderRadius: { sm: '10px', md: '14px', lg: '20px', xl: '28px' },
        shadows: {
            sm: '0 2px 6px rgba(219,39,119,0.1)',
            md: '0 6px 14px rgba(219,39,119,0.15)',
            lg: '0 14px 28px rgba(219,39,119,0.2)',
        },
    },
    {
        id: 'slate-minimal',
        name: 'Ardoise Minimaliste',
        description: 'Design épuré en niveaux de gris',
        category: 'minimal',
        preview: '#475569',
        colors: {
            primary: '#475569',
            secondary: '#64748b',
            accent: '#94a3b8',
            background: '#f8fafc',
            surface: '#ffffff',
            text: '#0f172a',
            textLight: '#64748b',
            border: '#e2e8f0',
            success: '#22c55e',
            error: '#ef4444',
            warning: '#eab308',
        },
        typography: {
            headingFont: 'Inter, system-ui, sans-serif',
            bodyFont: 'Inter, system-ui, sans-serif',
            monoFont: 'SF Mono, monospace',
        },
        borderRadius: { sm: '4px', md: '6px', lg: '8px', xl: '10px' },
        shadows: {
            sm: '0 1px 2px rgba(0,0,0,0.04)',
            md: '0 2px 4px rgba(0,0,0,0.06)',
            lg: '0 4px 8px rgba(0,0,0,0.08)',
        },
    },
    {
        id: 'dark-elegance',
        name: 'Élégance Sombre',
        description: 'Mode sombre professionnel',
        category: 'modern',
        preview: '#1e293b',
        colors: {
            primary: '#3b82f6',
            secondary: '#60a5fa',
            accent: '#93c5fd',
            background: '#0f172a',
            surface: '#1e293b',
            text: '#f1f5f9',
            textLight: '#94a3b8',
            border: '#334155',
            success: '#22c55e',
            error: '#f43f5e',
            warning: '#fbbf24',
        },
        typography: {
            headingFont: 'Space Grotesk, sans-serif',
            bodyFont: 'Inter, system-ui, sans-serif',
            monoFont: 'JetBrains Mono, monospace',
        },
        borderRadius: { sm: '6px', md: '8px', lg: '12px', xl: '16px' },
        shadows: {
            sm: '0 2px 4px rgba(0,0,0,0.3)',
            md: '0 4px 8px rgba(0,0,0,0.4)',
            lg: '0 8px 16px rgba(0,0,0,0.5)',
        },
    },
    {
        id: 'classic-sepia',
        name: 'Classique Sépia',
        description: 'Style traditionnel et académique',
        category: 'classic',
        preview: '#92400e',
        colors: {
            primary: '#92400e',
            secondary: '#b45309',
            accent: '#d97706',
            background: '#fffbeb',
            surface: '#fef3c7',
            text: '#451a03',
            textLight: '#78350f',
            border: '#fde68a',
            success: '#15803d',
            error: '#b91c1c',
            warning: '#a16207',
        },
        typography: {
            headingFont: 'Libre Baskerville, serif',
            bodyFont: 'Crimson Text, serif',
            monoFont: 'Courier Prime, monospace',
        },
        borderRadius: { sm: '2px', md: '4px', lg: '6px', xl: '8px' },
        shadows: {
            sm: '0 1px 2px rgba(146,64,14,0.08)',
            md: '0 2px 4px rgba(146,64,14,0.12)',
            lg: '0 4px 8px rgba(146,64,14,0.16)',
        },
    },
    {
        id: 'kids-rainbow',
        name: 'Arc-en-ciel Enfants',
        description: 'Couleurs vives et joyeuses pour les plus jeunes',
        category: 'playful',
        preview: '#ef4444',
        colors: {
            primary: '#ef4444',
            secondary: '#f97316',
            accent: '#fbbf24',
            background: '#fefce8',
            surface: '#ffffff',
            text: '#1f2937',
            textLight: '#6b7280',
            border: '#fde047',
            success: '#22c55e',
            error: '#dc2626',
            warning: '#f59e0b',
        },
        typography: {
            headingFont: 'Fredoka One, cursive',
            bodyFont: 'Comic Neue, cursive',
            monoFont: 'Fira Code, monospace',
        },
        borderRadius: { sm: '12px', md: '16px', lg: '24px', xl: '32px' },
        shadows: {
            sm: '0 4px 0 rgba(0,0,0,0.1)',
            md: '0 6px 0 rgba(0,0,0,0.12)',
            lg: '0 8px 0 rgba(0,0,0,0.15)',
        },
    },
];

// Default Theme
export const DEFAULT_THEME_ID = 'indigo-pro';

// Get theme by ID
export const getThemeById = (id: string): DesignTheme => {
    return DESIGN_THEMES.find(t => t.id === id) || DESIGN_THEMES[0];
};

// Theme categories for filtering
export const THEME_CATEGORIES = [
    { id: 'all', label: 'Tous', icon: '🎨' },
    { id: 'modern', label: 'Moderne', icon: '✨' },
    { id: 'classic', label: 'Classique', icon: '📜' },
    { id: 'playful', label: 'Ludique', icon: '🎈' },
    { id: 'minimal', label: 'Minimaliste', icon: '⬜' },
    { id: 'academic', label: 'Académique', icon: '🎓' },
];