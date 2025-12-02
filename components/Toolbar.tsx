import React, { useRef, useState, useCallback } from 'react';
import { 
  Type, Image as ImageIcon, Square, Sparkles, Printer, BoxSelect, Save, FolderOpen, Grid, 
  Heading1, Heading2, Heading3, Heading4, BookTemplate, FileJson, Undo2, Redo2, Trash2, Copy, AlignLeft, 
  AlignCenter, AlignRight, AlignVerticalJustifyCenter, ArrowUp, ArrowDown, QrCode, Volume2, Eye, Settings,
  Zap, FileDown, MoreVertical, MousePointer2, Columns, Video, Cloud, Database, BookType, Box,
  ChevronDown, Clipboard, Lock, Unlock, Layers, FlipHorizontal, FlipVertical, RotateCcw,
  PenTool, CheckSquare, Binary, LayoutTemplate, Puzzle, Clock, Network, ListChecks, PencilRuler,
  Maximize2, Minimize2, Hand, Move, Palette
} from 'lucide-react';
import { ElementType } from '../types';

interface ToolbarProps {
  onAddElement: (type: ElementType) => void;
  onOpenAI: () => void;
  onPrint: () => void;
  onImageUpload: (file: File) => void;
  onStlUpload: (file: File) => void;
  onImportDrive: () => void;
  onSaveProject: () => void;
  onOpenLoadProject: () => void;
  onExportHTML: () => void;
  onPreview: () => void;
  onViewSource: () => void;
  onOpenSettings: () => void;
  onLoadDemo: () => void; 
  onExportPDF: () => void;
  onOpenData: () => void;
  onOpenTextbookGen: () => void;
  onOpenThemes: () => void;
  showGrid: boolean;
  onToggleGrid: () => void;
  
  // Edit Actions
  canUndo: boolean;
  canRedo: boolean;
  onUndo: () => void;
  onRedo: () => void;
  onDelete: () => void;
  onCopy: () => void;
  onPaste?: () => void;
  onLock?: () => void;
  onUnlock?: () => void;
  
  // Selection Info
  selectionCount: number;
  onAlign: (type: 'left' | 'center' | 'right' | 'top' | 'middle' | 'bottom' | 'distribute-h' | 'distribute-v') => void;
  onLayer?: (action: 'front' | 'back' | 'up' | 'down') => void;
}

// Separator Component
const Divider = () => <div className="w-px h-8 bg-slate-200 mx-1.5 flex-shrink-0" />;

// Tool Button Component
const ToolButton: React.FC<{ 
  onClick: () => void; 
  icon: React.ReactNode; 
  label: string; 
  active?: boolean; 
  disabled?: boolean;
  variant?: 'default' | 'primary' | 'danger' | 'success' | 'magic' | 'ghost';
  size?: 'sm' | 'md';
}> = ({ onClick, icon, label, active, disabled, variant = 'default', size = 'md' }) => {
  const baseClass = "relative group flex items-center justify-center rounded-lg transition-all duration-150";
  const sizeClass = size === 'sm' ? 'p-1.5' : 'p-2';
  
  let colorClass = "text-slate-500 hover:text-slate-700 hover:bg-slate-100";
  if (active) colorClass = "bg-indigo-50 text-indigo-600 ring-1 ring-indigo-200";
  if (variant === 'primary') colorClass = "bg-indigo-600 text-white hover:bg-indigo-700 shadow-sm shadow-indigo-200/50";
  if (variant === 'magic') colorClass = "bg-gradient-to-r from-violet-600 to-indigo-600 text-white hover:from-violet-700 hover:to-indigo-700 shadow-sm shadow-violet-200/50";
  if (variant === 'success') colorClass = "bg-emerald-600 text-white hover:bg-emerald-700 shadow-sm";
  if (variant === 'danger') colorClass = "text-red-500 hover:text-red-600 hover:bg-red-50";
  if (variant === 'ghost') colorClass = "text-slate-400 hover:text-slate-600 hover:bg-slate-50";
  
  if (disabled) colorClass = "text-slate-300 cursor-not-allowed";

  return (
    <button 
      onClick={disabled ? undefined : onClick}
      className={`${baseClass} ${sizeClass} ${colorClass}`}
      disabled={disabled}
      title={label}
    >
      {icon}
      {/* Enhanced Tooltip */}
      <div className="absolute top-full mt-2 left-1/2 -translate-x-1/2 px-2.5 py-1.5 bg-slate-900 text-white text-xs rounded-lg opacity-0 group-hover:opacity-100 pointer-events-none transition-all duration-200 z-[60] whitespace-nowrap shadow-xl flex items-center gap-1.5">
        <span>{label}</span>
        <div className="absolute -top-1 left-1/2 -translate-x-1/2 w-2 h-2 bg-slate-900 rotate-45" />
      </div>
    </button>
  );
};

// Dropdown Button Component
const DropdownButton: React.FC<{
  icon: React.ReactNode;
  label: string;
  items: { icon: React.ReactNode; label: string; onClick: () => void; disabled?: boolean }[];
  variant?: 'default' | 'primary';
}> = ({ icon, label, items, variant = 'default' }) => {
  const [isOpen, setIsOpen] = useState(false);
  const timeoutRef = useRef<NodeJS.Timeout | null>(null);
  
  const bgClass = variant === 'primary' 
    ? 'bg-indigo-600 text-white hover:bg-indigo-700' 
    : 'bg-slate-100 text-slate-600 hover:bg-slate-200';

  const handleMouseEnter = () => {
    if (timeoutRef.current) {
      clearTimeout(timeoutRef.current);
      timeoutRef.current = null;
    }
    setIsOpen(true);
  };

  const handleMouseLeave = () => {
    timeoutRef.current = setTimeout(() => {
      setIsOpen(false);
    }, 150);
  };
  
  return (
    <div 
      className="relative"
      onMouseEnter={handleMouseEnter}
      onMouseLeave={handleMouseLeave}
    >
      <button
        onClick={() => setIsOpen(!isOpen)}
        className={`flex items-center gap-1.5 px-3 py-2 rounded-lg text-sm font-medium transition-all ${bgClass}`}
      >
        {icon}
        <span className="hidden xl:inline">{label}</span>
        <ChevronDown size={14} className={`transition-transform ${isOpen ? 'rotate-180' : ''}`} />
      </button>
      
      {isOpen && (
        <div 
          className="absolute top-full left-0 pt-1 z-[9999]"
          onMouseEnter={handleMouseEnter}
          onMouseLeave={handleMouseLeave}
        >
          <div className="w-52 bg-white rounded-xl shadow-2xl border border-slate-200 py-1.5 max-h-80 overflow-y-auto">
            {items.map((item, idx) => (
              <button
                key={idx}
                onClick={() => { item.onClick(); setIsOpen(false); }}
                disabled={item.disabled}
                className="w-full flex items-center gap-3 px-4 py-2.5 text-sm text-slate-700 hover:bg-indigo-50 hover:text-indigo-700 disabled:opacity-50 disabled:cursor-not-allowed transition-colors"
              >
                <span className="w-5 h-5 flex items-center justify-center text-slate-400">{item.icon}</span>
                {item.label}
              </button>
            ))}
          </div>
        </div>
      )}
    </div>
  );
};

// Tool Group Component
const ToolGroup: React.FC<{
  label?: string;
  children: React.ReactNode;
}> = ({ label, children }) => (
  <div className="flex items-center gap-0.5">
    {label && (
      <span className="text-[9px] font-bold text-slate-400 uppercase tracking-wider mr-1 hidden 2xl:block rotate-180 [writing-mode:vertical-rl]">
        {label}
      </span>
    )}
    <div className="flex items-center gap-0.5 bg-slate-50/50 rounded-lg p-0.5">
      {children}
    </div>
  </div>
);

export const Toolbar: React.FC<ToolbarProps> = ({ 
  onAddElement, onOpenAI, onPrint, onImageUpload, onStlUpload, onImportDrive, onSaveProject, onOpenLoadProject, 
  onExportHTML, onPreview, onViewSource, onOpenSettings, onLoadDemo, onExportPDF, onOpenData, onOpenTextbookGen, onOpenThemes,
  showGrid, onToggleGrid,
  canUndo, canRedo, onUndo, onRedo, onDelete, onCopy, onPaste, onLock, onUnlock,
  selectionCount, onAlign, onLayer
}) => {
  const fileInputRef = useRef<HTMLInputElement>(null);
  const stlInputRef = useRef<HTMLInputElement>(null);

  const handleFileChange = (e: React.ChangeEvent<HTMLInputElement>) => {
    if (e.target.files?.[0]) {
      onImageUpload(e.target.files[0]);
      e.target.value = '';
    }
  };

  const handleStlChange = (e: React.ChangeEvent<HTMLInputElement>) => {
    if (e.target.files?.[0]) {
      onStlUpload(e.target.files[0]);
      e.target.value = '';
    }
  };

  // Hidden file inputs
  const fileInputs = (
    <>
      <input ref={fileInputRef} type="file" accept="image/*" onChange={handleFileChange} className="hidden" />
      <input ref={stlInputRef} type="file" accept=".stl" onChange={handleStlChange} className="hidden" />
    </>
  );

  return (
    <div className="w-full bg-white border-b border-slate-200 px-3 py-2 flex items-center gap-2 overflow-visible no-print scrollbar-hide flex-shrink-0 relative z-50">
      {fileInputs}
      
      {/* History Group */}
      <ToolGroup>
        <ToolButton onClick={onUndo} icon={<Undo2 size={18} />} label="Annuler (⌘Z)" disabled={!canUndo} />
        <ToolButton onClick={onRedo} icon={<Redo2 size={18} />} label="Rétablir (⌘⇧Z)" disabled={!canRedo} />
      </ToolGroup>

      <Divider />

      {/* Clipboard Group */}
      <ToolGroup>
        <ToolButton onClick={onCopy} icon={<Copy size={18} />} label="Copier (⌘C)" disabled={selectionCount === 0} />
        {onPaste && <ToolButton onClick={onPaste} icon={<Clipboard size={18} />} label="Coller (⌘V)" />}
        <ToolButton onClick={onDelete} icon={<Trash2 size={18} />} label="Supprimer (Del)" disabled={selectionCount === 0} variant="danger" />
      </ToolGroup>

      <Divider />

      {/* Insert Elements Dropdown */}
      <DropdownButton
        icon={<Type size={16} />}
        label="Insérer"
        items={[
          { icon: <Type size={14} />, label: 'Texte', onClick: () => onAddElement(ElementType.TEXT) },
          { icon: <ImageIcon size={14} />, label: 'Image', onClick: () => fileInputRef.current?.click() },
          { icon: <Square size={14} />, label: 'Forme', onClick: () => onAddElement(ElementType.SHAPE) },
          { icon: <Video size={14} />, label: 'Vidéo', onClick: () => onAddElement(ElementType.VIDEO) },
          { icon: <Volume2 size={14} />, label: 'Audio', onClick: () => onOpenAI() },
          { icon: <QrCode size={14} />, label: 'QR Code', onClick: () => onAddElement(ElementType.QR_CODE) },
          { icon: <Box size={14} />, label: 'Modèle 3D', onClick: () => stlInputRef.current?.click() },
          { icon: <Cloud size={14} />, label: 'Depuis Drive', onClick: onImportDrive },
        ]}
      />

      {/* Structure Elements Dropdown */}
      <DropdownButton
        icon={<Heading1 size={16} />}
        label="Structure"
        items={[
          { icon: <Heading1 size={14} />, label: 'Titre Séquence (H1)', onClick: () => onAddElement(ElementType.SEQUENCE_TITLE) },
          { icon: <Heading2 size={14} />, label: 'Titre Partie (H2)', onClick: () => onAddElement(ElementType.PART_TITLE) },
          { icon: <Heading3 size={14} />, label: 'Sous-titre (H3)', onClick: () => onAddElement(ElementType.H3_TITLE) },
          { icon: <Heading4 size={14} />, label: 'Sous-titre (H4)', onClick: () => onAddElement(ElementType.H4_TITLE) },
          { icon: <Columns size={14} />, label: 'Colonnes', onClick: () => onAddElement(ElementType.COLUMNS) },
          { icon: <AlignLeft size={14} />, label: 'Sommaire', onClick: () => onAddElement(ElementType.TOC) },
          { icon: <BoxSelect size={14} />, label: 'Zone IA', onClick: () => onAddElement(ElementType.SECTION) },
        ]}
      />

      {/* Exercises Dropdown */}
      <DropdownButton
        icon={<CheckSquare size={16} />}
        label="Exercices"
        items={[
          { icon: <CheckSquare size={14} />, label: 'QCM', onClick: () => onOpenAI() },
          { icon: <ListChecks size={14} />, label: 'Vrai / Faux', onClick: () => onOpenAI() },
          { icon: <PencilRuler size={14} />, label: 'Texte à Trous', onClick: () => onOpenAI() },
          { icon: <Puzzle size={14} />, label: 'Appariement', onClick: () => onOpenAI() },
          { icon: <Binary size={14} />, label: 'Points à Relier', onClick: () => onOpenAI() },
          { icon: <LayoutTemplate size={14} />, label: 'Flashcards', onClick: () => onOpenAI() },
          { icon: <Clock size={14} />, label: 'Frise Chronologique', onClick: () => onOpenAI() },
          { icon: <Network size={14} />, label: 'Carte Mentale', onClick: () => onOpenAI() },
        ]}
      />

      <Divider />

      {/* AI Actions */}
      <ToolGroup>
        <ToolButton 
          onClick={onOpenAI} 
          icon={<Sparkles size={18} />} 
          label="Assistant IA (⌘I)" 
          variant="primary" 
        />
        <ToolButton 
          onClick={onOpenTextbookGen} 
          icon={<BookType size={18} />} 
          label="Générateur de Manuel" 
          variant="magic" 
        />
      </ToolGroup>

      <Divider />

      {/* Alignment (Conditional - when multiple selected) */}
      {selectionCount > 1 && (
        <>
          <ToolGroup label="Aligner">
            <ToolButton onClick={() => onAlign('left')} icon={<AlignLeft size={16} />} label="Aligner à gauche" size="sm" />
            <ToolButton onClick={() => onAlign('center')} icon={<AlignCenter size={16} />} label="Centrer horizontalement" size="sm" />
            <ToolButton onClick={() => onAlign('right')} icon={<AlignRight size={16} />} label="Aligner à droite" size="sm" />
            <div className="w-px h-5 bg-slate-200 mx-0.5" />
            <ToolButton onClick={() => onAlign('top')} icon={<ArrowUp size={16} />} label="Aligner en haut" size="sm" />
            <ToolButton onClick={() => onAlign('middle')} icon={<AlignVerticalJustifyCenter size={16} />} label="Centrer verticalement" size="sm" />
            <ToolButton onClick={() => onAlign('bottom')} icon={<ArrowDown size={16} />} label="Aligner en bas" size="sm" />
          </ToolGroup>
          <Divider />
        </>
      )}

      {/* Layer Controls (when selected) */}
      {selectionCount > 0 && onLayer && (
        <>
          <ToolGroup>
            <ToolButton onClick={() => onLayer('front')} icon={<Maximize2 size={16} />} label="Premier plan" size="sm" />
            <ToolButton onClick={() => onLayer('back')} icon={<Minimize2 size={16} />} label="Arrière plan" size="sm" />
            {onLock && <ToolButton onClick={onLock} icon={<Lock size={16} />} label="Verrouiller" size="sm" />}
            {onUnlock && <ToolButton onClick={onUnlock} icon={<Unlock size={16} />} label="Déverrouiller" size="sm" />}
          </ToolGroup>
          <Divider />
        </>
      )}

      {/* Spacer */}
      <div className="flex-1" />

      {/* Right Side - Utilities */}
      <ToolGroup>
        <ToolButton onClick={onOpenData} icon={<Database size={18} />} label="Données & Modèles" variant="ghost" />
        <ToolButton onClick={onOpenThemes} icon={<Palette size={18} />} label="Thèmes de design" variant="ghost" />
        <ToolButton onClick={onToggleGrid} icon={<Grid size={18} />} label="Afficher la grille (⌘G)" active={showGrid} />
        <ToolButton onClick={onOpenSettings} icon={<Settings size={18} />} label="Paramètres" variant="ghost" />
      </ToolGroup>

      <Divider />

      {/* Quick Actions */}
      <div className="flex items-center gap-1 bg-slate-100 rounded-lg p-1">
        <ToolButton onClick={onPreview} icon={<Eye size={16} />} label="Aperçu (⌘⇧P)" size="sm" />
        <div className="w-px h-5 bg-slate-200" />
        <ToolButton onClick={onSaveProject} icon={<Save size={16} />} label="Sauvegarder (⌘S)" size="sm" />
        <ToolButton onClick={onOpenLoadProject} icon={<FolderOpen size={16} />} label="Ouvrir un projet" size="sm" />
        <div className="w-px h-5 bg-slate-200" />
        <ToolButton onClick={onExportPDF} icon={<FileDown size={16} />} label="Exporter en PDF" size="sm" />
        <ToolButton onClick={onExportHTML} icon={<BookTemplate size={16} />} label="Exporter en HTML" size="sm" />
      </div>

      {/* Demo Button */}
      <ToolButton 
        onClick={onLoadDemo} 
        icon={<Zap size={18} />} 
        label="Charger la démo" 
        variant="success" 
      />
    </div>
  );
};