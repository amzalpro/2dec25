import React from 'react';
import { X, BarChart3, FileText, Layers, Image, Type, Box, Play, Clock, HardDrive, PieChart } from 'lucide-react';
import { Page, PageElement, ElementType } from '../types';

interface ProjectStatsModalProps {
  isOpen: boolean;
  onClose: () => void;
  pages: Page[];
  projectName: string;
  createdAt?: number;
  updatedAt: number;
}

export const ProjectStatsModal: React.FC<ProjectStatsModalProps> = ({
  isOpen,
  onClose,
  pages,
  projectName,
  createdAt,
  updatedAt
}) => {
  if (!isOpen) return null;

  // Calculate stats
  const totalElements = pages.reduce((acc, p) => acc + p.elements.length, 0);
  
  const elementsByType: Record<string, number> = {};
  pages.forEach(page => {
    page.elements.forEach(el => {
      elementsByType[el.type] = (elementsByType[el.type] || 0) + 1;
    });
  });

  const pagesByType = {
    cover: pages.filter(p => p.type === 'cover').length,
    standard: pages.filter(p => p.type === 'standard').length,
    summary: pages.filter(p => p.type === 'summary').length,
    white: pages.filter(p => p.type === 'white').length,
    back_cover: pages.filter(p => p.type === 'back_cover').length,
  };

  // Estimate file size
  const jsonSize = JSON.stringify(pages).length;
  const formatBytes = (bytes: number) => {
    if (bytes < 1024) return `${bytes} B`;
    if (bytes < 1024 * 1024) return `${(bytes / 1024).toFixed(1)} KB`;
    return `${(bytes / (1024 * 1024)).toFixed(2)} MB`;
  };

  // Top element types
  const sortedTypes = Object.entries(elementsByType)
    .sort(([, a], [, b]) => b - a)
    .slice(0, 6);

  const typeIcons: Record<string, React.ReactNode> = {
    [ElementType.TEXT]: <Type size={14} />,
    [ElementType.IMAGE]: <Image size={14} />,
    [ElementType.QCM]: <FileText size={14} />,
    [ElementType.HTML]: <Box size={14} />,
    [ElementType.VIDEO]: <Play size={14} />,
  };

  const typeLabels: Record<string, string> = {
    [ElementType.TEXT]: 'Textes',
    [ElementType.IMAGE]: 'Images',
    [ElementType.QCM]: 'QCM',
    [ElementType.HTML]: 'HTML',
    [ElementType.VIDEO]: 'Vidéos',
    [ElementType.SHAPE]: 'Formes',
    [ElementType.SECTION]: 'Sections',
    [ElementType.SEQUENCE_TITLE]: 'Titres Séquence',
    [ElementType.PART_TITLE]: 'Titres Partie',
    [ElementType.H3_TITLE]: 'Titres H3',
    [ElementType.H4_TITLE]: 'Titres H4',
    [ElementType.SVG]: 'SVG',
    [ElementType.AUDIO]: 'Audio',
    [ElementType.TOC]: 'Sommaire',
    [ElementType.THREED_MODEL]: 'Modèles 3D',
    [ElementType.TIMELINE]: 'Chronologies',
    [ElementType.MIND_MAP]: 'Cartes mentales',
    [ElementType.FLASHCARDS]: 'Flashcards',
    [ElementType.CONNECT_DOTS]: 'Points à relier',
    [ElementType.TRUE_FALSE]: 'Vrai/Faux',
    [ElementType.FILL_IN_THE_BLANKS]: 'Textes à trous',
    [ElementType.MATCHING]: 'Associations',
    [ElementType.COLUMNS]: 'Colonnes',
    [ElementType.QR_CODE]: 'QR Codes',
  };

  const StatCard: React.FC<{ icon: React.ReactNode; label: string; value: string | number; color: string }> = 
    ({ icon, label, value, color }) => (
      <div className={`p-4 rounded-xl ${color} flex items-center gap-3`}>
        <div className="w-10 h-10 bg-white/80 rounded-lg flex items-center justify-center shadow-sm">
          {icon}
        </div>
        <div>
          <p className="text-2xl font-bold">{value}</p>
          <p className="text-xs opacity-80">{label}</p>
        </div>
      </div>
    );

  return (
    <div className="fixed inset-0 bg-slate-900/60 backdrop-blur-sm flex items-center justify-center z-[200] animate-in fade-in duration-200">
      <div className="bg-white rounded-2xl w-full max-w-2xl shadow-2xl overflow-hidden">
        
        {/* Header */}
        <div className="flex justify-between items-center p-5 border-b border-slate-100 bg-gradient-to-r from-emerald-600 to-teal-600 text-white">
          <h2 className="text-xl font-bold flex items-center gap-3">
            <BarChart3 size={24} />
            Statistiques du Projet
          </h2>
          <button 
            onClick={onClose} 
            className="text-white/80 hover:text-white hover:bg-white/20 p-2 rounded-full transition-colors"
          >
            <X size={24} />
          </button>
        </div>

        {/* Content */}
        <div className="p-6">
          {/* Project Info */}
          <div className="mb-6 pb-4 border-b border-slate-100">
            <h3 className="font-bold text-slate-800 text-lg">{projectName}</h3>
            <div className="flex items-center gap-4 mt-2 text-xs text-slate-500">
              {createdAt && (
                <span className="flex items-center gap-1">
                  <Clock size={12} />
                  Créé le {new Date(createdAt).toLocaleDateString('fr-FR')}
                </span>
              )}
              <span className="flex items-center gap-1">
                <Clock size={12} />
                Modifié le {new Date(updatedAt).toLocaleDateString('fr-FR', { 
                  day: 'numeric', 
                  month: 'short', 
                  hour: '2-digit', 
                  minute: '2-digit' 
                })}
              </span>
            </div>
          </div>

          {/* Main Stats Grid */}
          <div className="grid grid-cols-3 gap-3 mb-6">
            <StatCard 
              icon={<FileText size={20} className="text-blue-600" />}
              label="Pages totales"
              value={pages.length}
              color="bg-blue-50 text-blue-800"
            />
            <StatCard 
              icon={<Layers size={20} className="text-purple-600" />}
              label="Éléments"
              value={totalElements}
              color="bg-purple-50 text-purple-800"
            />
            <StatCard 
              icon={<HardDrive size={20} className="text-slate-600" />}
              label="Taille estimée"
              value={formatBytes(jsonSize)}
              color="bg-slate-100 text-slate-800"
            />
          </div>

          {/* Element Types Breakdown */}
          <div className="mb-6">
            <h4 className="text-sm font-bold text-slate-700 mb-3 flex items-center gap-2">
              <PieChart size={14} />
              Répartition des éléments
            </h4>
            <div className="grid grid-cols-2 gap-2">
              {sortedTypes.map(([type, count]) => {
                const percentage = Math.round((count / totalElements) * 100);
                return (
                  <div key={type} className="flex items-center gap-2 p-2 bg-slate-50 rounded-lg">
                    <div className="w-6 h-6 bg-white rounded flex items-center justify-center text-slate-600">
                      {typeIcons[type] || <Box size={14} />}
                    </div>
                    <div className="flex-1 min-w-0">
                      <div className="flex items-center justify-between text-xs">
                        <span className="font-medium text-slate-700 truncate">
                          {typeLabels[type] || type}
                        </span>
                        <span className="text-slate-500">{count}</span>
                      </div>
                      <div className="h-1.5 bg-slate-200 rounded-full mt-1 overflow-hidden">
                        <div 
                          className="h-full bg-indigo-500 rounded-full transition-all"
                          style={{ width: `${percentage}%` }}
                        />
                      </div>
                    </div>
                  </div>
                );
              })}
            </div>
            {Object.keys(elementsByType).length > 6 && (
              <p className="text-xs text-slate-400 mt-2 text-center">
                + {Object.keys(elementsByType).length - 6} autres types
              </p>
            )}
          </div>

          {/* Page Types */}
          <div>
            <h4 className="text-sm font-bold text-slate-700 mb-3">Types de pages</h4>
            <div className="flex flex-wrap gap-2">
              {Object.entries(pagesByType).map(([type, count]) => count > 0 && (
                <div key={type} className="px-3 py-1.5 bg-slate-100 rounded-lg text-xs font-medium text-slate-600">
                  {type === 'cover' && '📕 Couverture'}
                  {type === 'standard' && `📄 Standard (${count})`}
                  {type === 'summary' && '📑 Sommaire'}
                  {type === 'white' && '⬜ Vierge'}
                  {type === 'back_cover' && '📗 4ème de couv.'}
                </div>
              ))}
            </div>
          </div>
        </div>

        {/* Footer */}
        <div className="p-4 border-t border-slate-100 bg-slate-50 flex justify-end">
          <button
            onClick={onClose}
            className="px-6 py-2 bg-emerald-600 text-white rounded-lg text-sm font-medium hover:bg-emerald-700 transition-colors"
          >
            Fermer
          </button>
        </div>
      </div>
    </div>
  );
};
