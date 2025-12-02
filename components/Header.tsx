import React, { useState } from 'react';
import { 
  BookOpen, Settings, HelpCircle, User, ChevronDown, 
  FileText, FolderOpen, Save, Download, Upload, 
  Printer, Eye, Undo2, Redo2, Zap, Moon, Sun,
  ExternalLink, MessageSquare, Keyboard, Info
} from 'lucide-react';
import { APP_NAME, APP_VERSION } from '../constants';

interface HeaderProps {
  projectName?: string;
  onSave?: () => void;
  onOpen?: () => void;
  onExport?: (format: string) => void;
  onPrint?: () => void;
  onPreview?: () => void;
  onSettings?: () => void;
  onHelp?: () => void;
  canUndo?: boolean;
  canRedo?: boolean;
  onUndo?: () => void;
  onRedo?: () => void;
  isSaving?: boolean;
  lastSaved?: Date | null;
}

interface MenuItemProps {
  icon?: React.ReactNode;
  label: string;
  shortcut?: string;
  onClick?: () => void;
  disabled?: boolean;
  danger?: boolean;
  separator?: boolean;
}

const MenuItem: React.FC<MenuItemProps> = ({ icon, label, shortcut, onClick, disabled, danger, separator }) => {
  if (separator) {
    return <div className="h-px bg-slate-100 my-1" />;
  }
  
  return (
    <button
      onClick={onClick}
      disabled={disabled}
      className={`w-full flex items-center gap-3 px-3 py-2 text-sm rounded-lg transition-all
        ${disabled ? 'text-slate-300 cursor-not-allowed' : ''}
        ${danger ? 'text-red-600 hover:bg-red-50' : 'text-slate-700 hover:bg-slate-50'}
      `}
    >
      {icon && <span className="w-4 h-4 flex items-center justify-center">{icon}</span>}
      <span className="flex-1 text-left">{label}</span>
      {shortcut && <span className="text-xs text-slate-400 font-mono">{shortcut}</span>}
    </button>
  );
};

const DropdownMenu: React.FC<{ 
  trigger: React.ReactNode; 
  children: React.ReactNode;
  align?: 'left' | 'right';
}> = ({ trigger, children, align = 'left' }) => {
  const [isOpen, setIsOpen] = useState(false);
  
  return (
    <div className="relative" onMouseLeave={() => setIsOpen(false)}>
      <div onMouseEnter={() => setIsOpen(true)}>
        {trigger}
      </div>
      {isOpen && (
        <div 
          className={`absolute top-full mt-1 w-56 bg-white rounded-xl shadow-xl border border-slate-100 py-2 z-50 animate-fadeIn
            ${align === 'right' ? 'right-0' : 'left-0'}
          `}
        >
          {children}
        </div>
      )}
    </div>
  );
};

export const Header: React.FC<HeaderProps> = ({
  projectName = "Nouveau Projet",
  onSave,
  onOpen,
  onExport,
  onPrint,
  onPreview,
  onSettings,
  onHelp,
  canUndo,
  canRedo,
  onUndo,
  onRedo,
  isSaving,
  lastSaved
}) => {
  const formatLastSaved = () => {
    if (!lastSaved) return null;
    const diff = Date.now() - lastSaved.getTime();
    if (diff < 60000) return 'À l\'instant';
    if (diff < 3600000) return `Il y a ${Math.floor(diff / 60000)} min`;
    return lastSaved.toLocaleTimeString('fr-FR', { hour: '2-digit', minute: '2-digit' });
  };

  return (
    <header className="h-14 bg-white border-b border-slate-200 flex items-center px-4 gap-2 no-print z-50 flex-shrink-0">
      {/* Logo & Brand */}
      <div className="flex items-center gap-3 pr-4 border-r border-slate-200">
        <div className="w-9 h-9 bg-gradient-to-br from-indigo-600 to-purple-600 rounded-xl flex items-center justify-center shadow-lg shadow-indigo-200">
          <BookOpen className="w-5 h-5 text-white" />
        </div>
        <div className="hidden sm:block">
          <h1 className="font-bold text-slate-900 text-sm leading-tight">{APP_NAME}</h1>
          <p className="text-[10px] text-slate-400 font-medium">v{APP_VERSION}</p>
        </div>
      </div>

      {/* Main Menu */}
      <nav className="flex items-center gap-1">
        {/* File Menu */}
        <DropdownMenu
          trigger={
            <button className="flex items-center gap-1 px-3 py-1.5 text-sm font-medium text-slate-600 hover:text-slate-900 hover:bg-slate-50 rounded-lg transition-all">
              Fichier
              <ChevronDown size={14} />
            </button>
          }
        >
          <MenuItem icon={<FileText size={14} />} label="Nouveau projet" shortcut="⌘N" />
          <MenuItem icon={<FolderOpen size={14} />} label="Ouvrir..." shortcut="⌘O" onClick={onOpen} />
          <MenuItem separator />
          <MenuItem icon={<Save size={14} />} label="Sauvegarder" shortcut="⌘S" onClick={onSave} />
          <MenuItem icon={<Download size={14} />} label="Exporter" />
          <MenuItem separator />
          <MenuItem icon={<Printer size={14} />} label="Imprimer..." shortcut="⌘P" onClick={onPrint} />
        </DropdownMenu>

        {/* Edit Menu */}
        <DropdownMenu
          trigger={
            <button className="flex items-center gap-1 px-3 py-1.5 text-sm font-medium text-slate-600 hover:text-slate-900 hover:bg-slate-50 rounded-lg transition-all">
              Édition
              <ChevronDown size={14} />
            </button>
          }
        >
          <MenuItem icon={<Undo2 size={14} />} label="Annuler" shortcut="⌘Z" onClick={onUndo} disabled={!canUndo} />
          <MenuItem icon={<Redo2 size={14} />} label="Rétablir" shortcut="⌘⇧Z" onClick={onRedo} disabled={!canRedo} />
          <MenuItem separator />
          <MenuItem label="Couper" shortcut="⌘X" />
          <MenuItem label="Copier" shortcut="⌘C" />
          <MenuItem label="Coller" shortcut="⌘V" />
          <MenuItem separator />
          <MenuItem label="Tout sélectionner" shortcut="⌘A" />
        </DropdownMenu>

        {/* View Menu */}
        <DropdownMenu
          trigger={
            <button className="flex items-center gap-1 px-3 py-1.5 text-sm font-medium text-slate-600 hover:text-slate-900 hover:bg-slate-50 rounded-lg transition-all">
              Affichage
              <ChevronDown size={14} />
            </button>
          }
        >
          <MenuItem icon={<Eye size={14} />} label="Aperçu" shortcut="⌘P" onClick={onPreview} />
          <MenuItem separator />
          <MenuItem label="Zoom avant" shortcut="⌘+" />
          <MenuItem label="Zoom arrière" shortcut="⌘-" />
          <MenuItem label="Zoom 100%" shortcut="⌘0" />
          <MenuItem separator />
          <MenuItem label="Afficher la grille" shortcut="⌘G" />
          <MenuItem label="Afficher les guides" />
        </DropdownMenu>

        {/* AI Menu */}
        <DropdownMenu
          trigger={
            <button className="flex items-center gap-1 px-3 py-1.5 text-sm font-medium text-slate-600 hover:text-slate-900 hover:bg-slate-50 rounded-lg transition-all">
              <Zap size={14} className="text-amber-500" />
              IA
              <ChevronDown size={14} />
            </button>
          }
        >
          <MenuItem icon={<Zap size={14} />} label="Assistant IA" shortcut="⌘I" />
          <MenuItem label="Générateur de Manuel" />
          <MenuItem separator />
          <MenuItem label="Améliorer le texte" />
          <MenuItem label="Générer une image" />
          <MenuItem label="Créer un exercice" />
        </DropdownMenu>

        {/* Help Menu */}
        <DropdownMenu
          trigger={
            <button className="flex items-center gap-1 px-3 py-1.5 text-sm font-medium text-slate-600 hover:text-slate-900 hover:bg-slate-50 rounded-lg transition-all">
              Aide
              <ChevronDown size={14} />
            </button>
          }
        >
          <MenuItem icon={<HelpCircle size={14} />} label="Centre d'aide" onClick={onHelp} />
          <MenuItem icon={<Keyboard size={14} />} label="Raccourcis clavier" />
          <MenuItem icon={<MessageSquare size={14} />} label="Feedback" />
          <MenuItem separator />
          <MenuItem icon={<ExternalLink size={14} />} label="Documentation API" />
          <MenuItem icon={<Info size={14} />} label="À propos" />
        </DropdownMenu>
      </nav>

      {/* Project Name & Status */}
      <div className="flex-1 flex items-center justify-center gap-3">
        <div className="flex items-center gap-2 px-3 py-1.5 bg-slate-50 rounded-lg border border-slate-100">
          <FileText size={14} className="text-slate-400" />
          <span className="text-sm font-medium text-slate-700 max-w-[200px] truncate">{projectName}</span>
          {isSaving ? (
            <span className="text-xs text-amber-500 animate-pulse">Sauvegarde...</span>
          ) : lastSaved ? (
            <span className="text-xs text-slate-400">{formatLastSaved()}</span>
          ) : null}
        </div>
      </div>

      {/* Right Actions */}
      <div className="flex items-center gap-2">
        {/* Preview Button */}
        <button 
          onClick={onPreview}
          className="flex items-center gap-2 px-3 py-1.5 text-sm font-medium text-slate-600 hover:text-slate-900 hover:bg-slate-50 rounded-lg transition-all"
        >
          <Eye size={16} />
          <span className="hidden lg:inline">Aperçu</span>
        </button>

        {/* Save Button */}
        <button 
          onClick={onSave}
          className="flex items-center gap-2 px-4 py-1.5 bg-indigo-600 hover:bg-indigo-700 text-white text-sm font-medium rounded-lg transition-all shadow-sm"
        >
          <Save size={16} />
          <span className="hidden lg:inline">Sauvegarder</span>
        </button>

        {/* Settings */}
        <button 
          onClick={onSettings}
          className="p-2 text-slate-400 hover:text-slate-600 hover:bg-slate-50 rounded-lg transition-all"
          title="Paramètres"
        >
          <Settings size={18} />
        </button>

        {/* User Avatar */}
        <div className="w-8 h-8 bg-gradient-to-br from-slate-100 to-slate-200 rounded-full flex items-center justify-center border border-slate-200 cursor-pointer hover:border-slate-300 transition-all">
          <User size={16} className="text-slate-500" />
        </div>
      </div>
    </header>
  );
};