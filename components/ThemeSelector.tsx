import React, { useState } from 'react';
import { X, Check, Palette, Sparkles, Search, Eye } from 'lucide-react';
import { DESIGN_THEMES, THEME_CATEGORIES, DesignTheme, getThemeById } from '../constants';

interface ThemeSelectorProps {
  isOpen: boolean;
  onClose: () => void;
  currentThemeId: string;
  onSelectTheme: (themeId: string) => void;
}

export const ThemeSelector: React.FC<ThemeSelectorProps> = ({
  isOpen,
  onClose,
  currentThemeId,
  onSelectTheme,
}) => {
  const [selectedCategory, setSelectedCategory] = useState<string>('all');
  const [searchQuery, setSearchQuery] = useState('');
  const [previewTheme, setPreviewTheme] = useState<DesignTheme | null>(null);

  if (!isOpen) return null;

  const filteredThemes = DESIGN_THEMES.filter(theme => {
    const matchesCategory = selectedCategory === 'all' || theme.category === selectedCategory;
    const matchesSearch = theme.name.toLowerCase().includes(searchQuery.toLowerCase()) ||
                         theme.description.toLowerCase().includes(searchQuery.toLowerCase());
    return matchesCategory && matchesSearch;
  });

  const currentTheme = getThemeById(currentThemeId);

  const ThemePreviewCard: React.FC<{ theme: DesignTheme }> = ({ theme }) => {
    const isSelected = theme.id === currentThemeId;
    
    return (
      <button
        onClick={() => onSelectTheme(theme.id)}
        onMouseEnter={() => setPreviewTheme(theme)}
        onMouseLeave={() => setPreviewTheme(null)}
        className={`
          relative p-4 rounded-xl border-2 transition-all duration-200 text-left group
          ${isSelected 
            ? 'border-indigo-500 bg-indigo-50 shadow-lg ring-2 ring-indigo-200' 
            : 'border-slate-200 bg-white hover:border-slate-300 hover:shadow-md'
          }
        `}
      >
        {/* Color Preview */}
        <div className="flex gap-1 mb-3">
          <div 
            className="w-8 h-8 rounded-lg shadow-inner" 
            style={{ backgroundColor: theme.colors.primary }}
          />
          <div 
            className="w-8 h-8 rounded-lg shadow-inner" 
            style={{ backgroundColor: theme.colors.secondary }}
          />
          <div 
            className="w-8 h-8 rounded-lg shadow-inner" 
            style={{ backgroundColor: theme.colors.accent }}
          />
          <div 
            className="w-8 h-8 rounded-lg shadow-inner border border-slate-200" 
            style={{ backgroundColor: theme.colors.background }}
          />
        </div>

        {/* Theme Info */}
        <h4 className="font-bold text-slate-800 text-sm mb-1 flex items-center gap-2">
          {theme.name}
          {isSelected && (
            <span className="bg-indigo-600 text-white text-[10px] px-1.5 py-0.5 rounded-full">
              Actif
            </span>
          )}
        </h4>
        <p className="text-xs text-slate-500 line-clamp-2">{theme.description}</p>

        {/* Category Badge */}
        <div className="mt-2">
          <span className="text-[10px] font-medium px-2 py-0.5 rounded-full bg-slate-100 text-slate-600 capitalize">
            {theme.category}
          </span>
        </div>

        {/* Selection Indicator */}
        {isSelected && (
          <div className="absolute top-2 right-2 w-6 h-6 bg-indigo-600 rounded-full flex items-center justify-center">
            <Check size={14} className="text-white" />
          </div>
        )}

        {/* Preview Button */}
        <button
          onClick={(e) => {
            e.stopPropagation();
            setPreviewTheme(theme);
          }}
          className="absolute bottom-2 right-2 opacity-0 group-hover:opacity-100 p-1.5 bg-slate-900 text-white rounded-lg transition-all text-xs flex items-center gap-1"
        >
          <Eye size={12} /> Aperçu
        </button>
      </button>
    );
  };

  // Live Preview Component
  const LivePreview: React.FC<{ theme: DesignTheme }> = ({ theme }) => (
    <div 
      className="rounded-xl overflow-hidden border shadow-lg"
      style={{ backgroundColor: theme.colors.background }}
    >
      {/* Header Preview */}
      <div 
        className="p-4 border-b"
        style={{ 
          backgroundColor: theme.colors.primary,
          borderColor: theme.colors.border 
        }}
      >
        <h3 
          className="font-bold text-lg"
          style={{ 
            fontFamily: theme.typography.headingFont,
            color: '#ffffff'
          }}
        >
          Titre de Séquence
        </h3>
      </div>

      {/* Content Preview */}
      <div className="p-4 space-y-3" style={{ backgroundColor: theme.colors.surface }}>
        <p 
          className="text-sm"
          style={{ 
            fontFamily: theme.typography.bodyFont,
            color: theme.colors.text 
          }}
        >
          Voici un exemple de contenu avec le thème <strong>{theme.name}</strong>.
        </p>

        {/* QCM Preview */}
        <div 
          className="p-3 border"
          style={{ 
            borderRadius: theme.borderRadius.lg,
            borderColor: theme.colors.border,
            backgroundColor: theme.colors.background
          }}
        >
          <p 
            className="font-semibold text-sm mb-2"
            style={{ color: theme.colors.text }}
          >
            Question exemple ?
          </p>
          {['Réponse A', 'Réponse B', 'Réponse C'].map((opt, i) => (
            <div 
              key={i}
              className="flex items-center gap-2 p-2 mb-1 border text-sm"
              style={{ 
                borderRadius: theme.borderRadius.md,
                borderColor: i === 0 ? theme.colors.primary : theme.colors.border,
                backgroundColor: i === 0 ? `${theme.colors.primary}15` : 'transparent',
                color: theme.colors.text
              }}
            >
              <div 
                className="w-4 h-4 rounded-full border-2"
                style={{ 
                  borderColor: i === 0 ? theme.colors.primary : theme.colors.border,
                  backgroundColor: i === 0 ? theme.colors.primary : 'transparent'
                }}
              />
              {opt}
            </div>
          ))}
        </div>

        {/* Button Preview */}
        <button 
          className="px-4 py-2 text-white text-sm font-medium"
          style={{ 
            backgroundColor: theme.colors.primary,
            borderRadius: theme.borderRadius.md,
            boxShadow: theme.shadows.md
          }}
        >
          Bouton exemple
        </button>
      </div>
    </div>
  );

  return (
    <div className="fixed inset-0 bg-slate-900/60 backdrop-blur-sm flex items-center justify-center z-[200] animate-in fade-in duration-200">
      <div className="bg-white rounded-2xl w-full max-w-5xl shadow-2xl overflow-hidden flex flex-col max-h-[90vh]">
        
        {/* Header */}
        <div className="flex justify-between items-center p-5 border-b border-slate-100 bg-gradient-to-r from-indigo-600 to-violet-600 text-white">
          <h2 className="text-xl font-bold flex items-center gap-3">
            <Palette size={24} />
            Thèmes de Design
          </h2>
          <button 
            onClick={onClose} 
            className="text-white/80 hover:text-white hover:bg-white/20 p-2 rounded-full transition-colors"
          >
            <X size={24} />
          </button>
        </div>

        <div className="flex flex-1 overflow-hidden">
          {/* Left Sidebar - Filters */}
          <div className="w-56 bg-slate-50 border-r border-slate-200 p-4 flex flex-col gap-4">
            {/* Search */}
            <div className="relative">
              <Search size={16} className="absolute left-3 top-1/2 -translate-y-1/2 text-slate-400" />
              <input
                type="text"
                placeholder="Rechercher..."
                value={searchQuery}
                onChange={(e) => setSearchQuery(e.target.value)}
                className="w-full pl-9 pr-3 py-2 border border-slate-200 rounded-lg text-sm focus:ring-2 focus:ring-indigo-500 outline-none"
              />
            </div>

            {/* Categories */}
            <div>
              <h3 className="text-xs font-bold text-slate-400 uppercase tracking-wider mb-2">
                Catégories
              </h3>
              <div className="flex flex-col gap-1">
                {THEME_CATEGORIES.map(cat => (
                  <button
                    key={cat.id}
                    onClick={() => setSelectedCategory(cat.id)}
                    className={`
                      flex items-center gap-2 px-3 py-2 rounded-lg text-sm transition-all text-left
                      ${selectedCategory === cat.id 
                        ? 'bg-indigo-100 text-indigo-700 font-medium' 
                        : 'text-slate-600 hover:bg-slate-100'
                      }
                    `}
                  >
                    <span>{cat.icon}</span>
                    {cat.label}
                  </button>
                ))}
              </div>
            </div>

            {/* Current Theme Info */}
            <div className="mt-auto p-3 bg-white rounded-xl border border-slate-200">
              <p className="text-xs text-slate-500 mb-1">Thème actuel</p>
              <div className="flex items-center gap-2">
                <div 
                  className="w-6 h-6 rounded-lg"
                  style={{ backgroundColor: currentTheme.colors.primary }}
                />
                <span className="font-medium text-sm text-slate-800">
                  {currentTheme.name}
                </span>
              </div>
            </div>
          </div>

          {/* Main Content - Theme Grid */}
          <div className="flex-1 p-6 overflow-y-auto">
            <div className="grid grid-cols-3 gap-4">
              {filteredThemes.map(theme => (
                <ThemePreviewCard key={theme.id} theme={theme} />
              ))}
            </div>

            {filteredThemes.length === 0 && (
              <div className="text-center py-12 text-slate-400">
                <Sparkles size={48} className="mx-auto mb-4 opacity-50" />
                <p>Aucun thème trouvé</p>
              </div>
            )}
          </div>

          {/* Right Sidebar - Live Preview */}
          <div className="w-72 bg-slate-50 border-l border-slate-200 p-4 flex flex-col">
            <h3 className="text-xs font-bold text-slate-400 uppercase tracking-wider mb-3 flex items-center gap-2">
              <Eye size={14} />
              Aperçu en direct
            </h3>
            <LivePreview theme={previewTheme || currentTheme} />
            
            <div className="mt-4 p-3 bg-white rounded-lg border border-slate-200 text-xs text-slate-500">
              <p className="font-medium text-slate-700 mb-1">
                {(previewTheme || currentTheme).name}
              </p>
              <p>Polices: {(previewTheme || currentTheme).typography.headingFont.split(',')[0]}</p>
              <p>Rayon: {(previewTheme || currentTheme).borderRadius.md}</p>
            </div>
          </div>
        </div>

        {/* Footer */}
        <div className="p-4 border-t border-slate-200 bg-slate-50 flex justify-between items-center">
          <p className="text-sm text-slate-500">
            {DESIGN_THEMES.length} thèmes disponibles
          </p>
          <div className="flex gap-3">
            <button
              onClick={onClose}
              className="px-4 py-2 text-slate-600 hover:bg-slate-100 rounded-lg text-sm font-medium transition-colors"
            >
              Annuler
            </button>
            <button
              onClick={onClose}
              className="px-6 py-2 bg-indigo-600 text-white rounded-lg text-sm font-bold hover:bg-indigo-700 transition-colors shadow-lg shadow-indigo-200"
            >
              Appliquer le thème
            </button>
          </div>
        </div>
      </div>
    </div>
  );
};
