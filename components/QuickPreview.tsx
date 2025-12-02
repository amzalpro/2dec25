import React from 'react';
import { X, Maximize2, ExternalLink, Download, Printer, Share2 } from 'lucide-react';
import { PageElement } from '../types';
import { ElementRenderer } from './ElementRenderer';

interface QuickPreviewProps {
  isOpen: boolean;
  onClose: () => void;
  element: PageElement | null;
  themeId?: string;
}

export const QuickPreview: React.FC<QuickPreviewProps> = ({ 
  isOpen, 
  onClose, 
  element,
  themeId 
}) => {
  if (!isOpen || !element) return null;

  return (
    <div className="fixed inset-0 bg-slate-900/80 backdrop-blur-sm flex items-center justify-center z-[250] animate-in fade-in duration-200">
      <div className="bg-white rounded-2xl w-full max-w-4xl h-[80vh] shadow-2xl overflow-hidden flex flex-col">
        
        {/* Header */}
        <div className="flex justify-between items-center p-4 border-b border-slate-200 bg-slate-50">
          <div className="flex items-center gap-3">
            <div className="w-10 h-10 bg-indigo-100 rounded-xl flex items-center justify-center">
              <Maximize2 size={20} className="text-indigo-600" />
            </div>
            <div>
              <h2 className="font-bold text-slate-800">Aperçu de l'élément</h2>
              <p className="text-xs text-slate-500">{element.type} • {element.width}x{element.height}px</p>
            </div>
          </div>
          
          <div className="flex items-center gap-2">
            <button className="p-2 text-slate-400 hover:text-slate-600 hover:bg-slate-100 rounded-lg transition-colors">
              <Download size={18} />
            </button>
            <button className="p-2 text-slate-400 hover:text-slate-600 hover:bg-slate-100 rounded-lg transition-colors">
              <Share2 size={18} />
            </button>
            <button className="p-2 text-slate-400 hover:text-slate-600 hover:bg-slate-100 rounded-lg transition-colors">
              <Printer size={18} />
            </button>
            <div className="w-px h-6 bg-slate-200 mx-1" />
            <button 
              onClick={onClose}
              className="p-2 text-slate-400 hover:text-slate-600 hover:bg-slate-100 rounded-lg transition-colors"
            >
              <X size={20} />
            </button>
          </div>
        </div>

        {/* Preview Area */}
        <div className="flex-1 bg-slate-100 p-8 overflow-auto flex items-center justify-center">
          <div 
            className="bg-white shadow-xl rounded-xl overflow-hidden"
            style={{
              width: Math.min(element.width * 1.2, 700),
              height: Math.min(element.height * 1.2, 500),
            }}
          >
            <ElementRenderer 
              element={{
                ...element,
                x: 0,
                y: 0,
                width: Math.min(element.width * 1.2, 700),
                height: Math.min(element.height * 1.2, 500),
              }}
              isPrint={false}
              isInteracting={true}
              themeId={themeId}
            />
          </div>
        </div>

        {/* Footer Info */}
        <div className="p-4 border-t border-slate-200 bg-white">
          <div className="flex items-center justify-between text-xs text-slate-500">
            <div className="flex items-center gap-4">
              <span>Position: ({element.x}, {element.y})</span>
              <span>•</span>
              <span>Taille: {element.width} × {element.height}</span>
              {element.rotation && (
                <>
                  <span>•</span>
                  <span>Rotation: {element.rotation}°</span>
                </>
              )}
            </div>
            <div className="flex items-center gap-2">
              <span className="px-2 py-1 bg-slate-100 rounded text-[10px] font-medium">
                Z-Index: {element.style.zIndex}
              </span>
              {element.style.locked && (
                <span className="px-2 py-1 bg-red-100 text-red-600 rounded text-[10px] font-medium">
                  Verrouillé
                </span>
              )}
            </div>
          </div>
        </div>
      </div>
    </div>
  );
};
