import React from 'react';
import { 
  ZoomIn, ZoomOut, Maximize2, Grid3X3, Mouse, 
  Layers, FileText, Clock, Wifi, WifiOff,
  AlertCircle, CheckCircle2, Loader2
} from 'lucide-react';
import { APP_NAME, APP_VERSION } from '../constants';

interface StatusBarProps {
  // Zoom
  zoomLevel: number;
  onZoomChange: (zoom: number) => void;
  
  // Page Info
  currentPage: number;
  totalPages: number;
  
  // Selection
  selectedCount: number;
  
  // Status
  status?: 'ready' | 'saving' | 'loading' | 'error' | 'generating';
  statusMessage?: string;
  
  // Grid
  showGrid: boolean;
  onToggleGrid: () => void;
  
  // Connection (for future cloud sync)
  isOnline?: boolean;
  
  // Last action
  lastAction?: string;
}

export const StatusBar: React.FC<StatusBarProps> = ({
  zoomLevel,
  onZoomChange,
  currentPage,
  totalPages,
  selectedCount,
  status = 'ready',
  statusMessage,
  showGrid,
  onToggleGrid,
  isOnline = true,
  lastAction
}) => {
  
  const zoomPresets = [0.25, 0.5, 0.75, 1, 1.25, 1.5, 2];
  
  const getStatusIcon = () => {
    switch (status) {
      case 'saving':
      case 'loading':
      case 'generating':
        return <Loader2 size={12} className="animate-spin text-amber-500" />;
      case 'error':
        return <AlertCircle size={12} className="text-red-500" />;
      default:
        return <CheckCircle2 size={12} className="text-emerald-500" />;
    }
  };
  
  const getStatusText = () => {
    if (statusMessage) return statusMessage;
    switch (status) {
      case 'saving': return 'Sauvegarde...';
      case 'loading': return 'Chargement...';
      case 'generating': return 'Génération IA...';
      case 'error': return 'Erreur';
      default: return 'Prêt';
    }
  };

  return (
    <footer className="h-8 bg-slate-800 text-slate-300 flex items-center px-3 text-xs font-medium no-print z-40 flex-shrink-0 select-none">
      
      {/* Left Section - Status */}
      <div className="flex items-center gap-4">
        {/* App Info */}
        <div className="flex items-center gap-1.5 text-slate-500">
          <span>{APP_NAME}</span>
          <span className="text-slate-600">•</span>
          <span>v{APP_VERSION}</span>
        </div>
        
        <div className="w-px h-4 bg-slate-700" />
        
        {/* Status */}
        <div className="flex items-center gap-1.5">
          {getStatusIcon()}
          <span className={status === 'error' ? 'text-red-400' : 'text-slate-400'}>
            {getStatusText()}
          </span>
        </div>
        
        {/* Last Action */}
        {lastAction && (
          <>
            <div className="w-px h-4 bg-slate-700" />
            <div className="flex items-center gap-1.5 text-slate-500">
              <Clock size={11} />
              <span className="max-w-[150px] truncate">{lastAction}</span>
            </div>
          </>
        )}
      </div>
      
      {/* Center Section - Page Info */}
      <div className="flex-1 flex items-center justify-center gap-4">
        {/* Page Counter */}
        <div className="flex items-center gap-1.5 bg-slate-700/50 px-2 py-0.5 rounded">
          <FileText size={11} />
          <span>Page {currentPage} / {totalPages}</span>
        </div>
        
        {/* Selection Info */}
        {selectedCount > 0 && (
          <div className="flex items-center gap-1.5 bg-indigo-600/30 text-indigo-300 px-2 py-0.5 rounded">
            <Layers size={11} />
            <span>{selectedCount} élément{selectedCount > 1 ? 's' : ''}</span>
          </div>
        )}
      </div>
      
      {/* Right Section - Controls */}
      <div className="flex items-center gap-3">
        
        {/* Connection Status */}
        <div className={`flex items-center gap-1 ${isOnline ? 'text-emerald-400' : 'text-red-400'}`}>
          {isOnline ? <Wifi size={12} /> : <WifiOff size={12} />}
        </div>
        
        <div className="w-px h-4 bg-slate-700" />
        
        {/* Grid Toggle */}
        <button 
          onClick={onToggleGrid}
          className={`flex items-center gap-1 px-1.5 py-0.5 rounded transition-colors ${
            showGrid 
              ? 'bg-indigo-600/30 text-indigo-300' 
              : 'hover:bg-slate-700 text-slate-400'
          }`}
          title="Afficher/Masquer la grille (⌘G)"
        >
          <Grid3X3 size={12} />
        </button>
        
        <div className="w-px h-4 bg-slate-700" />
        
        {/* Zoom Controls */}
        <div className="flex items-center gap-1">
          <button 
            onClick={() => onZoomChange(Math.max(0.25, zoomLevel - 0.1))}
            className="p-1 hover:bg-slate-700 rounded transition-colors"
            disabled={zoomLevel <= 0.25}
            title="Zoom arrière (⌘-)"
          >
            <ZoomOut size={14} />
          </button>
          
          <div className="relative group">
            <button 
              className="min-w-[60px] px-2 py-0.5 bg-slate-700 hover:bg-slate-600 rounded text-center transition-colors"
              title="Cliquer pour réinitialiser à 100%"
              onClick={() => onZoomChange(1)}
            >
              {Math.round(zoomLevel * 100)}%
            </button>
            
            {/* Zoom Presets Dropdown */}
            <div className="absolute bottom-full mb-1 left-1/2 -translate-x-1/2 bg-slate-900 rounded-lg shadow-xl border border-slate-700 py-1 hidden group-hover:block min-w-[80px] z-50">
              {zoomPresets.map(preset => (
                <button
                  key={preset}
                  onClick={() => onZoomChange(preset)}
                  className={`w-full px-3 py-1 text-left hover:bg-slate-700 transition-colors ${
                    Math.abs(zoomLevel - preset) < 0.01 ? 'text-indigo-400' : 'text-slate-300'
                  }`}
                >
                  {Math.round(preset * 100)}%
                </button>
              ))}
            </div>
          </div>
          
          <button 
            onClick={() => onZoomChange(Math.min(2, zoomLevel + 0.1))}
            className="p-1 hover:bg-slate-700 rounded transition-colors"
            disabled={zoomLevel >= 2}
            title="Zoom avant (⌘+)"
          >
            <ZoomIn size={14} />
          </button>
          
          <button 
            onClick={() => onZoomChange(1)}
            className="p-1 hover:bg-slate-700 rounded transition-colors ml-1"
            title="Ajuster à la fenêtre"
          >
            <Maximize2 size={14} />
          </button>
        </div>
        
        <div className="w-px h-4 bg-slate-700" />
        
        {/* Cursor Position (for future) */}
        <div className="flex items-center gap-1 text-slate-500 min-w-[80px]">
          <Mouse size={11} />
          <span className="font-mono text-[10px]">X: 0 Y: 0</span>
        </div>
      </div>
    </footer>
  );
};
