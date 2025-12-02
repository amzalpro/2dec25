
// ============================================
// EDUBOOK PRO - Type Definitions
// ============================================

import React from 'react';

/**
 * Enumération des types d'éléments disponibles dans l'éditeur
 */
export enum ElementType {
  // Contenu de base
  TEXT = 'TEXT',
  IMAGE = 'IMAGE',
  SHAPE = 'SHAPE',
  SECTION = 'SECTION',
  
  // Code & Graphiques
  HTML = 'HTML',
  SVG = 'SVG',
  
  // Exercices interactifs
  QCM = 'QCM',
  TRUE_FALSE = 'TRUE_FALSE',
  FILL_IN_THE_BLANKS = 'FILL_IN_THE_BLANKS',
  MATCHING = 'MATCHING',
  FLASHCARDS = 'FLASHCARDS',
  CONNECT_DOTS = 'CONNECT_DOTS',
  
  // Structure de document
  SEQUENCE_TITLE = 'SEQUENCE_TITLE',
  PART_TITLE = 'PART_TITLE',
  H3_TITLE = 'H3_TITLE',
  H4_TITLE = 'H4_TITLE',
  TOC = 'TOC',
  
  // Visualisations
  TIMELINE = 'TIMELINE',
  MIND_MAP = 'MIND_MAP',
  THREED_MODEL = 'THREED_MODEL',
  
  // Médias
  VIDEO = 'VIDEO',
  AUDIO = 'AUDIO',
  QR_CODE = 'QR_CODE',
  
  // Layout
  COLUMNS = 'COLUMNS'
}

/**
 * Styles applicables aux éléments
 */
export interface ElementStyle {
    // Typographie
    fontSize?: number;
    fontWeight?: string;
    fontFamily?: string;
    color?: string;
    textAlign?: 'left' | 'center' | 'right' | 'justify';
    lineHeight?: number;
    letterSpacing?: number;
    
    // Background & Bordures
    backgroundColor?: string;
    borderRadius?: number;
    borderWidth?: number;
    borderColor?: string;
    borderStyle?: 'solid' | 'dashed' | 'dotted' | 'none';
    
    // Effets
    boxShadow?: string;
    opacity?: number;
    
    // Layout
    zIndex?: number;
    gap?: number;
    padding?: number;
    
    // États
    locked?: boolean;
    hidden?: boolean;
}

/**
 * Élément de page
 */
export interface PageElement {
  id: string;
  type: ElementType;
  x: number;
  y: number;
  width: number;
  height: number;
  content: string;
  style: ElementStyle & { zIndex: number };
  
  // Rotation (en degrés)
  rotation?: number;
  
  // Conteneur (pour éléments dans des colonnes)
  containerId?: string;
  containerColIndex?: number;

  // Métadonnées IA
  prompt?: string;
  regenerating?: boolean;
  generatedAt?: number;
  model?: string;
  
  // Accessibilité
  altText?: string;
  ariaLabel?: string;
  
  // Liens & Actions
  link?: string;
  onClick?: string;
}

/**
 * Types de pages
 */
export type PageType = 'standard' | 'cover' | 'white' | 'summary' | 'back_cover';

/**
 * Motifs de fond de page
 */
export type PageBackground = 'none' | 'lines' | 'grid' | 'seyes' | 'dots' | 'graph';

/**
 * Page du document
 */
export interface Page {
  id: string;
  type: PageType;
  elements: PageElement[];
  
  // Apparence
  background?: PageBackground;
  backgroundColor?: string;
  backgroundImage?: string;
  
  // Métadonnées
  title?: string;
  notes?: string;
  tags?: string[];
  
  // Numérotation personnalisée
  customNumber?: string;
  showNumber?: boolean;
}

/**
 * Source de données externe
 */
export interface DataSource {
    id: string;
    name: string;
    sourceUrl: string;
    data: any;
    timestamp: number;
    type?: 'json' | 'csv' | 'api' | 'manual';
}

/**
 * Projet complet
 */
export interface Project {
  id: string;
  name: string;
  version: string;
  pages: Page[];
  updatedAt: number;
  createdAt?: number;
  
  // Métadonnées du projet
  author?: string;
  description?: string;
  subject?: string;
  level?: string;
  language?: string;
  
  // Sources et ressources
  dataSources?: DataSource[];
  assets?: Record<string, string>;
  
  // Configuration
  settings?: Partial<AppSettings>;
}

/**
 * Guide d'alignement
 */
export interface AlignmentGuide {
    type: 'vertical' | 'horizontal';
    position: number;
    isCenter?: boolean;
}

/**
 * Paramètres par défaut des éléments
 */
export interface ElementDefaults {
    style: Partial<ElementStyle>;
    width?: number;
    height?: number;
}

/**
 * Configuration de l'API IA
 */
export interface AIConfig {
    defaultModel: string;
    proModel: string;
    imageModel: string;
    thinkingModel: string;
    videoModel: string;
    audioModel: string;
    maxTokens?: number;
    temperature?: number;
}

/**
 * Thème de l'application
 */
export interface AppTheme {
    id: string;
    name: string;
    colors: {
        primary: string;
        secondary: string;
        accent: string;
        background: string;
        surface: string;
        text: string;
        textSecondary: string;
        border: string;
        success: string;
        warning: string;
        error: string;
    };
}

/**
 * Paramètres globaux de l'application
 */
export interface AppSettings {
    // Page par défaut
    defaultPage: {
        backgroundColor: string;
        background: PageBackground;
    };
    
    // Styles par défaut des éléments
    elementDefaults: Partial<Record<ElementType, ElementStyle>>;
    
    // Templates personnalisés
    customTemplates?: Partial<Record<ElementType, string>>;
    
    // Configuration IA (compatible Google AI Studio)
    aiConfig?: AIConfig;
    
    // Préférences utilisateur
    preferences?: {
        autoSave: boolean;
        autoSaveInterval: number;
        showGrid: boolean;
        snapToGrid: boolean;
        showGuides: boolean;
        theme: 'light' | 'dark' | 'system';
        language: string;
        defaultLevel: string;
        defaultSubject: string;
    };
    
    // Export
    exportSettings?: {
        includeInteractivity: boolean;
        compressImages: boolean;
        embedFonts: boolean;
    };
}

/**
 * État de l'historique pour undo/redo
 */
export interface HistoryState {
    pages: Page[];
    timestamp: number;
    action?: string;
}

/**
 * Message Toast
 */
export interface ToastMessage {
    id: string;
    message: string;
    type: 'success' | 'error' | 'warning' | 'info';
    duration?: number;
    action?: {
        label: string;
        onClick: () => void;
    };
}

/**
 * Élément du menu contextuel
 */
export interface ContextMenuItem {
    id: string;
    label: string;
    icon?: React.ReactNode;
    shortcut?: string;
    disabled?: boolean;
    danger?: boolean;
    separator?: boolean;
    onClick?: () => void;
    children?: ContextMenuItem[];
}

/**
 * Statistiques du projet
 */
export interface ProjectStats {
    totalPages: number;
    totalElements: number;
    elementsByType: Record<string, number>;
    lastModified: number;
    fileSize?: number;
}