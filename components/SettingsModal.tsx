import React, { useState, useEffect } from 'react';
import { 
  X, Save, RotateCcw, Palette, Type as TypeIcon, Square, Volume2, 
  Heading1, Heading2, Heading3, Heading4, BoxSelect, Ban, Cloud, LogOut, 
  Check, Loader2, User, Code, Settings, Layers, FileText, Monitor,
  ChevronRight, Sparkles, Info
} from 'lucide-react';
import { AppSettings, PageBackground, ElementType, ElementStyle } from '../types';
import { APP_NAME, APP_VERSION, COLORS } from '../constants';

// ============================================================================
// Types & Interfaces
// ============================================================================

interface SettingsModalProps {
  isOpen: boolean;
  onClose: () => void;
  settings: AppSettings;
  onSave: (newSettings: AppSettings) => void;
  onReset: () => void;
}

type SettingsTab = ElementType | 'drive' | 'about';

// ============================================================================
// Constants
// ============================================================================

const ELEMENT_LABELS: Partial<Record<ElementType, { label: string, icon: React.ReactNode, hasTemplate?: boolean, description?: string }>> = {
    [ElementType.TEXT]: { label: 'Texte Standard', icon: <TypeIcon size={16} />, description: 'Bloc de texte principal' },
    [ElementType.SEQUENCE_TITLE]: { label: 'Titre Séquence', icon: <Heading1 size={16} />, hasTemplate: true, description: 'Titre principal de séquence' },
    [ElementType.PART_TITLE]: { label: 'Titre Partie', icon: <Heading2 size={16} />, hasTemplate: true, description: 'Titre de section' },
    [ElementType.H3_TITLE]: { label: 'Sous-titre H3', icon: <Heading3 size={16} />, hasTemplate: true, description: 'Sous-titre niveau 3' },
    [ElementType.H4_TITLE]: { label: 'Sous-titre H4', icon: <Heading4 size={16} />, description: 'Sous-titre niveau 4' },
    [ElementType.SHAPE]: { label: 'Forme', icon: <Square size={16} />, description: 'Forme géométrique' },
    [ElementType.SECTION]: { label: 'Zone IA', icon: <BoxSelect size={16} />, description: 'Zone de contenu IA' },
    [ElementType.AUDIO]: { label: 'Lecteur Audio', icon: <Volume2 size={16} />, description: 'Lecteur audio intégré' },
};

const PATTERNS: { id: PageBackground; label: string }[] = [
    { id: 'none', label: 'Aucun' },
    { id: 'lines', label: 'Ligné' },
    { id: 'grid', label: 'Quadrillé' },
    { id: 'seyes', label: 'Seyès' },
    { id: 'dots', label: 'Points' },
];

const FONTS = ['Inter', 'Merriweather', 'Georgia', 'Arial'];

// ============================================================================
// Sub-Components
// ============================================================================

const SidebarSection: React.FC<{ title: string; children: React.ReactNode }> = ({ title, children }) => (
  <div className="mb-4">
    <h3 className="text-[10px] font-bold text-slate-400 uppercase tracking-wider mb-2 px-2">{title}</h3>
    {children}
  </div>
);

const SidebarItem: React.FC<{
  icon: React.ReactNode;
  label: string;
  isActive: boolean;
  onClick: () => void;
  badge?: string;
  color?: string;
}> = ({ icon, label, isActive, onClick, badge, color }) => (
  <button
    onClick={onClick}
    className={`
      w-full flex items-center gap-2 px-3 py-2.5 rounded-lg text-sm transition-all
      ${isActive 
        ? `bg-gradient-to-r ${color || 'from-indigo-500 to-purple-500'} text-white shadow-md` 
        : 'text-slate-600 hover:bg-slate-100'
      }
    `}
  >
    <span className={isActive ? 'text-white' : 'text-slate-400'}>{icon}</span>
    <span className="flex-1 text-left font-medium">{label}</span>
    {badge && (
      <span className={`
        text-[10px] px-1.5 py-0.5 rounded-full font-bold
        ${isActive ? 'bg-white/20 text-white' : 'bg-slate-200 text-slate-600'}
      `}>
        {badge}
      </span>
    )}
  </button>
);

// ============================================================================
// Main Component
// ============================================================================

export const SettingsModal: React.FC<SettingsModalProps> = ({ isOpen, onClose, settings, onSave, onReset }) => {
  const [tempSettings, setTempSettings] = React.useState<AppSettings>(settings);
  const [activeTab, setActiveTab] = useState<SettingsTab>(ElementType.TEXT);
  const [mode, setMode] = useState<'visual' | 'code'>('visual');
  
  // Google Drive Mock State
  const [isDriveConnected, setIsDriveConnected] = useState(false);
  const [isConnecting, setIsConnecting] = useState(false);

  React.useEffect(() => {
    if (isOpen) {
        setTempSettings(settings);
        const connected = localStorage.getItem('google_drive_connected') === 'true';
        setIsDriveConnected(connected);
        setMode('visual');
    }
  }, [isOpen, settings]);

  if (!isOpen) return null;

  const handlePageChange = (key: string, value: any) => {
    setTempSettings(prev => ({
        ...prev,
        defaultPage: { ...prev.defaultPage, [key]: value }
    }));
  };

  const handleElementChange = (type: ElementType, key: keyof ElementStyle, value: any) => {
      setTempSettings(prev => ({
          ...prev,
          elementDefaults: {
              ...prev.elementDefaults,
              [type]: {
                  ...(prev.elementDefaults[type] || {}),
                  [key]: value
              }
          }
      }));
  };
  
  const handleTemplateChange = (type: ElementType, value: string) => {
      setTempSettings(prev => ({
          ...prev,
          customTemplates: {
              ...prev.customTemplates,
              [type]: value
          }
      }));
  };

  const handleDriveConnect = () => {
      setIsConnecting(true);
      setTimeout(() => {
          setIsConnecting(false);
          setIsDriveConnected(true);
          localStorage.setItem('google_drive_connected', 'true');
      }, 1500);
  };

  const handleDriveDisconnect = () => {
      setIsDriveConnected(false);
      localStorage.removeItem('google_drive_connected');
  };

  const renderColorInput = (label: string, value: string | undefined, onChange: (v: string) => void) => {
      const isTransparent = value === 'transparent';
      return (
          <div>
              <label className="text-xs text-slate-500 mb-1.5 block font-medium">{label}</label>
              <div className="flex gap-2">
                  <div className="relative flex-1 h-10">
                       <input 
                          type="color" 
                          value={isTransparent ? '#ffffff' : (value || '#000000')} 
                          onChange={(e) => onChange(e.target.value)}
                          className="w-full h-full rounded-lg border border-slate-200 cursor-pointer absolute inset-0 opacity-0 z-10"
                       />
                       <div className="w-full h-full rounded-lg border border-slate-200 flex items-center px-3 bg-white hover:border-slate-300 transition-colors">
                           {isTransparent ? (
                             <span className="text-xs text-slate-400 italic">Transparent</span>
                           ) : (
                               <>
                                <div className="w-5 h-5 rounded-md border border-slate-200 mr-2 shadow-inner" style={{backgroundColor: value}} />
                                <span className="text-xs text-slate-600 font-mono">{value}</span>
                               </>
                           )}
                       </div>
                  </div>
                  <button 
                    onClick={() => onChange('transparent')} 
                    className={`
                      p-2.5 border rounded-lg transition-all
                      ${isTransparent 
                        ? 'border-indigo-500 bg-indigo-50 text-indigo-600' 
                        : 'border-slate-200 hover:border-slate-300 text-slate-400 hover:text-slate-600'
                      }
                    `}
                    title="Transparent"
                  >
                      <Ban size={14} />
                  </button>
              </div>
          </div>
      );
  };

  // Render Content based on Active Tab
  const renderContent = () => {
      // About Tab
      if (activeTab === 'about') {
          return (
              <div className="flex flex-col gap-6 animate-in fade-in duration-200">
                  <div className="flex items-center gap-4 mb-2 pb-4 border-b border-slate-100">
                      <div className="p-3 bg-gradient-to-br from-indigo-500 to-purple-500 rounded-xl shadow-lg">
                          <Sparkles size={24} className="text-white" />
                      </div>
                      <div>
                          <h3 className="text-xl font-bold text-slate-800">{APP_NAME}</h3>
                          <p className="text-sm text-slate-500">Version {APP_VERSION}</p>
                      </div>
                  </div>

                  <div className="bg-gradient-to-br from-slate-50 to-indigo-50 rounded-xl p-6 border border-slate-200">
                      <h4 className="font-bold text-slate-700 mb-3">À propos</h4>
                      <p className="text-sm text-slate-600 leading-relaxed">
                        {APP_NAME} est un éditeur professionnel de manuels scolaires avec génération de contenu par IA. 
                        Créez des documents pédagogiques riches incluant des exercices interactifs, des médias générés par IA, 
                        et des mises en page professionnelles au format A4.
                      </p>
                      
                      <div className="mt-4 pt-4 border-t border-slate-200 grid grid-cols-2 gap-4 text-xs">
                          <div className="flex items-center gap-2 text-slate-500">
                              <Code size={14} /> React 19 + TypeScript
                          </div>
                          <div className="flex items-center gap-2 text-slate-500">
                              <Sparkles size={14} /> Gemini API
                          </div>
                      </div>
                  </div>

                  <div className="p-4 bg-amber-50 border border-amber-200 rounded-xl">
                      <div className="flex items-start gap-2">
                          <Info size={16} className="text-amber-600 mt-0.5" />
                          <div>
                              <h4 className="font-semibold text-amber-800 text-sm">Note importante</h4>
                              <p className="text-xs text-amber-700 mt-1">
                                Cette application est conçue pour être utilisée avec Google AI Studio. 
                                Les fonctionnalités IA nécessitent une clé API Gemini valide.
                              </p>
                          </div>
                      </div>
                  </div>
              </div>
          );
      }

      // Google Drive Tab
      if (activeTab === 'drive') {
          return (
              <div className="flex flex-col gap-6 animate-in fade-in duration-200">
                  <div className="flex items-center gap-4 mb-2 pb-4 border-b border-slate-100">
                      <div className="p-3 bg-gradient-to-br from-blue-500 to-cyan-500 rounded-xl shadow-lg">
                          <Cloud size={24} className="text-white" />
                      </div>
                      <div>
                          <h3 className="text-xl font-bold text-slate-800">Google Drive</h3>
                          <p className="text-sm text-slate-500">Synchronisation cloud</p>
                      </div>
                  </div>

                  <div className="bg-white border border-slate-200 rounded-xl p-6 shadow-sm">
                      {isDriveConnected ? (
                          <div className="flex flex-col gap-6">
                              <div className="flex items-center gap-4 bg-gradient-to-r from-green-50 to-emerald-50 border border-green-200 p-4 rounded-xl">
                                  <div className="w-12 h-12 bg-white rounded-full flex items-center justify-center border border-green-100 text-green-600 shadow-sm">
                                      <User size={24} />
                                  </div>
                                  <div className="flex-1">
                                      <div className="flex items-center gap-2">
                                          <h4 className="font-bold text-slate-800">Compte Connecté</h4>
                                          <span className="bg-green-100 text-green-700 text-[10px] px-2 py-0.5 rounded-full font-bold flex items-center gap-1">
                                              <Check size={10} /> Actif
                                          </span>
                                      </div>
                                      <p className="text-sm text-slate-600">utilisateur@gmail.com</p>
                                  </div>
                              </div>

                              <div className="space-y-2">
                                  <div className="flex justify-between text-xs text-slate-500 font-medium">
                                      <span>Espace utilisé</span>
                                      <span>12.5 GB / 15 GB</span>
                                  </div>
                                  <div className="w-full h-3 bg-slate-100 rounded-full overflow-hidden">
                                      <div className="h-full bg-gradient-to-r from-blue-500 to-cyan-500 w-[83%] rounded-full" />
                                  </div>
                              </div>

                              <div className="pt-4 border-t border-slate-100">
                                  <button 
                                      onClick={handleDriveDisconnect}
                                      className="flex items-center gap-2 px-4 py-2.5 text-red-600 hover:bg-red-50 rounded-lg text-sm font-medium transition-colors border border-red-200"
                                  >
                                      <LogOut size={16} /> Déconnecter le compte
                                  </button>
                              </div>
                          </div>
                      ) : (
                          <div className="flex flex-col items-center text-center py-8">
                              <div className="w-20 h-20 bg-gradient-to-br from-slate-100 to-slate-200 rounded-full flex items-center justify-center mb-4">
                                  <Cloud size={36} className="text-slate-400" />
                              </div>
                              <h4 className="text-lg font-bold text-slate-800 mb-2">Connectez votre compte</h4>
                              <p className="text-sm text-slate-500 max-w-xs mb-6">
                                  Liez votre Google Drive pour sauvegarder vos projets et importer vos fichiers.
                              </p>
                              <button 
                                  onClick={handleDriveConnect}
                                  disabled={isConnecting}
                                  className="flex items-center gap-2 px-6 py-3 bg-gradient-to-r from-blue-600 to-cyan-600 text-white rounded-xl hover:from-blue-700 hover:to-cyan-700 transition-all shadow-lg disabled:opacity-70"
                              >
                                  {isConnecting ? (
                                      <>
                                          <Loader2 size={18} className="animate-spin" /> Connexion...
                                      </>
                                  ) : (
                                      <>
                                          <Cloud size={18} /> Se connecter avec Google
                                      </>
                                  )}
                              </button>
                          </div>
                      )}
                  </div>
              </div>
          );
      }

      // Element Editor
      const selectedType = activeTab as ElementType;
      const currentStyle = tempSettings.elementDefaults[selectedType] || {};
      const elementInfo = ELEMENT_LABELS[selectedType];
      const hasTemplate = elementInfo?.hasTemplate;

      const renderPreviewElement = () => {
          const template = tempSettings.customTemplates?.[selectedType];
          
          if (hasTemplate && template) {
                let content = "TITRE EXEMPLE";
                let label = "1.1";
                if (selectedType === ElementType.SEQUENCE_TITLE) { content = "TITRE SÉQUENCE"; label = "SÉQUENCE 1"; }
                if (selectedType === ElementType.PART_TITLE) { content = "TITRE PARTIE"; label = "1 -"; }
                if (selectedType === ElementType.H3_TITLE) { content = "Sous-titre H3"; label = "1.1 -"; }

                const html = template
                  .replace(/{{content}}/g, content)
                  .replace(/{{color}}/g, currentStyle.color || '#000')
                  .replace(/{{backgroundColor}}/g, currentStyle.backgroundColor || 'transparent')
                  .replace(/{{borderColor}}/g, currentStyle.borderColor || 'transparent')
                  .replace(/{{fontFamily}}/g, currentStyle.fontFamily || 'Inter')
                  .replace(/{{label}}/g, label);
                
                return <div className="w-full h-full min-h-[60px] max-w-md flex items-center justify-center" dangerouslySetInnerHTML={{ __html: html }} />;
          }

          return (
                <div style={{
                    backgroundColor: currentStyle.backgroundColor || 'transparent',
                    color: currentStyle.color || '#000',
                    fontFamily: currentStyle.fontFamily,
                    fontSize: `${currentStyle.fontSize}px`,
                    borderRadius: `${currentStyle.borderRadius}px`,
                    borderWidth: `${currentStyle.borderWidth}px`,
                    borderColor: currentStyle.borderColor || 'transparent',
                    borderStyle: currentStyle.borderWidth ? 'solid' : 'none',
                    padding: '16px 24px',
                    boxShadow: currentStyle.boxShadow,
                    minWidth: '200px',
                    textAlign: 'center',
                    ...(selectedType === ElementType.PART_TITLE ? { borderLeftWidth: '4px', borderLeftColor: currentStyle.borderColor, borderTopWidth: 0, borderRightWidth: 0, borderBottomWidth: 0 } : {})
                }}>
                    {selectedType === ElementType.TEXT ? 'Exemple de texte' :
                    selectedType === ElementType.SEQUENCE_TITLE ? 'TITRE SÉQUENCE' :
                    selectedType === ElementType.PART_TITLE ? 'TITRE PARTIE' :
                    selectedType === ElementType.H3_TITLE ? 'Sous-titre H3' :
                    selectedType === ElementType.H4_TITLE ? 'Sous-titre H4' :
                    selectedType === ElementType.SECTION ? 'Zone IA' :
                    'Élément'}
                </div>
          );
      };

      return (
          <div className="flex flex-col gap-0 h-full animate-in fade-in duration-200">
                {/* Header */}
                <div className="flex items-center gap-4 mb-6 pb-4 border-b border-slate-100 flex-shrink-0">
                    <div className="p-3 bg-gradient-to-br from-indigo-500 to-purple-500 rounded-xl shadow-lg text-white">
                        {elementInfo?.icon}
                    </div>
                    <div className="flex-1">
                        <h3 className="text-xl font-bold text-slate-800">{elementInfo?.label}</h3>
                        <p className="text-sm text-slate-500">{elementInfo?.description}</p>
                    </div>
                    {hasTemplate && (
                        <div className="flex bg-slate-100 p-1 rounded-lg">
                            <button 
                              onClick={() => setMode('visual')} 
                              className={`px-4 py-1.5 text-xs rounded-md transition-all font-medium ${mode === 'visual' ? 'bg-white shadow text-indigo-600' : 'text-slate-500 hover:text-slate-700'}`}
                            >
                              Visuel
                            </button>
                            <button 
                              onClick={() => setMode('code')} 
                              className={`px-4 py-1.5 text-xs rounded-md transition-all flex items-center gap-1 font-medium ${mode === 'code' ? 'bg-white shadow text-indigo-600' : 'text-slate-500 hover:text-slate-700'}`}
                            >
                              <Code size={12}/> Template
                            </button>
                        </div>
                    )}
                </div>

                {/* Content */}
                <div className="flex-1 overflow-y-auto pr-2 flex flex-col gap-6">
                    <div className="flex-1">
                        {mode === 'code' && hasTemplate ? (
                             <div className="h-full flex flex-col gap-4">
                                 <div className="bg-gradient-to-r from-amber-50 to-orange-50 border border-amber-200 rounded-xl p-4 text-xs text-amber-800">
                                     <h4 className="font-bold flex items-center gap-2 mb-2"><Code size={14}/> Mode Template Avancé</h4>
                                     <p>Modifiez le code HTML/SVG qui définit la structure. Variables disponibles :</p>
                                     <div className="mt-2 grid grid-cols-2 gap-1 font-mono text-[10px] bg-white/50 p-2 rounded-lg">
                                         <span>{`{{content}}`} - Texte</span>
                                         <span>{`{{color}}`} - Couleur texte</span>
                                         <span>{`{{backgroundColor}}`} - Fond</span>
                                         <span>{`{{borderColor}}`} - Bordure</span>
                                         <span>{`{{fontFamily}}`} - Police</span>
                                         <span>{`{{label}}`} - Étiquette</span>
                                     </div>
                                 </div>
                                 <textarea 
                                    value={tempSettings.customTemplates?.[selectedType] || ''}
                                    onChange={(e) => handleTemplateChange(selectedType, e.target.value)}
                                    className="flex-1 w-full border border-slate-200 rounded-xl p-4 font-mono text-xs bg-slate-900 text-green-400 focus:ring-2 focus:ring-indigo-500 outline-none resize-none min-h-[250px]"
                                    spellCheck={false}
                                    placeholder="<!-- Entrez votre template HTML ici -->"
                                 />
                             </div>
                        ) : (
                            <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
                                {/* Typography */}
                                <div className="bg-slate-50 rounded-xl p-4 border border-slate-100">
                                    <h4 className="text-sm font-bold text-slate-700 mb-4 flex items-center gap-2">
                                        <TypeIcon size={14} /> Typographie
                                    </h4>
                                    <div className="space-y-4">
                                        {renderColorInput("Couleur Texte", currentStyle.color, (v) => handleElementChange(selectedType, 'color', v))}
                                        <div>
                                            <label className="text-xs text-slate-500 mb-1.5 block font-medium">Taille (px)</label>
                                            <input 
                                              type="number" 
                                              value={currentStyle.fontSize || 16} 
                                              onChange={(e) => handleElementChange(selectedType, 'fontSize', parseInt(e.target.value))} 
                                              className="w-full h-10 border border-slate-200 rounded-lg px-3 focus:ring-2 focus:ring-indigo-200 outline-none" 
                                            />
                                        </div>
                                        <div>
                                            <label className="text-xs text-slate-500 mb-1.5 block font-medium">Police</label>
                                            <select 
                                              value={currentStyle.fontFamily || 'Inter'} 
                                              onChange={(e) => handleElementChange(selectedType, 'fontFamily', e.target.value)} 
                                              className="w-full h-10 border border-slate-200 rounded-lg px-3 text-sm bg-white focus:ring-2 focus:ring-indigo-200 outline-none"
                                            >
                                                {FONTS.map(f => <option key={f} value={f}>{f}</option>)}
                                            </select>
                                        </div>
                                    </div>
                                </div>

                                {/* Appearance */}
                                <div className="bg-slate-50 rounded-xl p-4 border border-slate-100">
                                    <h4 className="text-sm font-bold text-slate-700 mb-4 flex items-center gap-2">
                                        <Palette size={14} /> Apparence
                                    </h4>
                                    <div className="space-y-4">
                                        {renderColorInput("Couleur de Fond", currentStyle.backgroundColor, (v) => handleElementChange(selectedType, 'backgroundColor', v))}
                                        
                                        {selectedType === ElementType.PART_TITLE && renderColorInput("Bordure Gauche", currentStyle.borderColor, (v) => handleElementChange(selectedType, 'borderColor', v))}

                                        <div>
                                            <label className="text-xs text-slate-500 mb-1.5 block font-medium">
                                              Arrondi ({currentStyle.borderRadius || 0}px)
                                            </label>
                                            <input 
                                              type="range" 
                                              min="0" 
                                              max="50" 
                                              value={currentStyle.borderRadius || 0} 
                                              onChange={(e) => handleElementChange(selectedType, 'borderRadius', parseInt(e.target.value))} 
                                              className="w-full accent-indigo-600 h-2" 
                                            />
                                        </div>

                                        <div className="grid grid-cols-2 gap-3">
                                            <div>
                                                <label className="text-xs text-slate-500 mb-1.5 block font-medium">Bordure</label>
                                                <input 
                                                  type="number" 
                                                  min="0" 
                                                  value={currentStyle.borderWidth || 0} 
                                                  onChange={(e) => handleElementChange(selectedType, 'borderWidth', parseInt(e.target.value))} 
                                                  className="w-full h-10 border border-slate-200 rounded-lg px-3 focus:ring-2 focus:ring-indigo-200 outline-none" 
                                                />
                                            </div>
                                            {selectedType !== ElementType.PART_TITLE && (
                                              <div>
                                                {renderColorInput("Couleur", currentStyle.borderColor, (v) => handleElementChange(selectedType, 'borderColor', v))}
                                              </div>
                                            )}
                                        </div>
                                    </div>
                                </div>
                            </div>
                        )}
                    </div>

                    {/* Live Preview */}
                    <div className="mt-auto pt-4 border-t border-slate-100">
                        <h4 className="text-sm font-bold text-slate-700 mb-4 flex items-center gap-2">
                            <Monitor size={14}/> Aperçu en direct
                        </h4>
                        <div className="bg-gradient-to-br from-slate-100 to-slate-200 p-8 rounded-xl flex items-center justify-center border border-slate-200 min-h-[120px] relative overflow-hidden">
                            <div className="absolute inset-0 opacity-5 pointer-events-none" style={{backgroundImage: 'linear-gradient(45deg, #000 25%, transparent 25%), linear-gradient(-45deg, #000 25%, transparent 25%), linear-gradient(45deg, transparent 75%, #000 75%), linear-gradient(-45deg, transparent 75%, #000 75%)', backgroundSize: '20px 20px', backgroundPosition: '0 0, 0 10px, 10px -10px, -10px 0px'}} />
                            <div className="relative z-10 w-full flex justify-center">
                                {renderPreviewElement()}
                            </div>
                        </div>
                    </div>
                </div>
          </div>
      );
  };

  return (
    <div className="fixed inset-0 bg-black/60 flex items-center justify-center z-[100] no-print backdrop-blur-sm">
      <div 
        className="bg-white rounded-2xl w-full max-w-4xl shadow-2xl overflow-hidden flex flex-col h-[85vh]"
        style={{ animation: 'slideUp 0.2s ease-out' }}
      >
        {/* Header */}
        <div className="flex justify-between items-center px-6 py-4 border-b border-slate-100 bg-gradient-to-r from-slate-50 to-white">
          <div className="flex items-center gap-3">
            <div className="p-2 bg-gradient-to-br from-indigo-500 to-purple-500 rounded-xl shadow-lg">
              <Settings size={20} className="text-white" />
            </div>
            <div>
              <h2 className="text-lg font-bold text-slate-800">Paramètres</h2>
              <p className="text-xs text-slate-500">Personnalisez les styles par défaut</p>
            </div>
          </div>
          <button 
            onClick={onClose} 
            className="p-2 text-slate-400 hover:text-slate-600 hover:bg-slate-100 rounded-lg transition-all"
          >
            <X size={20} />
          </button>
        </div>

        <div className="flex-1 flex overflow-hidden">
            {/* Sidebar */}
            <div className="w-64 bg-gradient-to-b from-slate-50 to-slate-100 border-r border-slate-200 p-4 overflow-y-auto">
                {/* Page Settings */}
                <SidebarSection title="Pages">
                    <div className="p-4 bg-white border border-slate-200 rounded-xl shadow-sm space-y-4">
                        <div>
                            <label className="text-xs font-medium text-slate-500 mb-1.5 block">Couleur de fond</label>
                            <input 
                              type="color" 
                              value={tempSettings.defaultPage.backgroundColor} 
                              onChange={(e) => handlePageChange('backgroundColor', e.target.value)} 
                              className="w-full h-10 rounded-lg border border-slate-200 cursor-pointer" 
                            />
                        </div>
                        
                        <div>
                            <label className="text-xs font-medium text-slate-500 mb-1.5 block">Motif papier</label>
                            <select 
                              value={tempSettings.defaultPage.background} 
                              onChange={(e) => handlePageChange('background', e.target.value)} 
                              className="w-full h-10 border border-slate-200 rounded-lg px-3 text-sm bg-white focus:ring-2 focus:ring-indigo-200 outline-none"
                            >
                                {PATTERNS.map(p => <option key={p.id} value={p.id}>{p.label}</option>)}
                            </select>
                        </div>
                    </div>
                </SidebarSection>

                {/* Element Settings */}
                <SidebarSection title="Éléments">
                    <div className="flex flex-col gap-1">
                        {Object.entries(ELEMENT_LABELS).map(([type, info]) => (
                            <SidebarItem
                                key={type}
                                icon={info.icon}
                                label={info.label}
                                isActive={activeTab === type}
                                onClick={() => { setActiveTab(type as ElementType); setMode('visual'); }}
                            />
                        ))}
                    </div>
                </SidebarSection>

                {/* Integrations */}
                <SidebarSection title="Intégrations">
                    <SidebarItem
                        icon={<Cloud size={16} />}
                        label="Google Drive"
                        isActive={activeTab === 'drive'}
                        onClick={() => setActiveTab('drive')}
                        badge={isDriveConnected ? '✓' : undefined}
                        color="from-blue-500 to-cyan-500"
                    />
                </SidebarSection>

                {/* About */}
                <SidebarSection title="Informations">
                    <SidebarItem
                        icon={<Info size={16} />}
                        label="À propos"
                        isActive={activeTab === 'about'}
                        onClick={() => setActiveTab('about')}
                        color="from-slate-500 to-slate-600"
                    />
                </SidebarSection>
            </div>

            {/* Editor Area */}
            <div className="flex-1 p-6 overflow-y-auto bg-white">
                {renderContent()}
            </div>
        </div>

        {/* Footer */}
        <div className="px-6 py-4 border-t border-slate-100 bg-slate-50/50 flex justify-between items-center">
            <button 
              onClick={() => { onReset(); onClose(); }} 
              className="flex items-center gap-2 px-4 py-2.5 text-slate-500 hover:text-red-600 hover:bg-red-50 rounded-lg transition-colors text-sm font-medium"
            >
                <RotateCcw size={16} /> Rétablir les défauts
            </button>
            <div className="flex gap-2">
                <button
                    onClick={onClose}
                    className="px-4 py-2.5 text-sm font-medium text-slate-600 hover:bg-slate-100 rounded-lg transition-colors"
                >
                    Annuler
                </button>
                <button 
                  onClick={() => { onSave(tempSettings); onClose(); }} 
                  className="flex items-center gap-2 px-6 py-2.5 bg-gradient-to-r from-indigo-600 to-purple-600 text-white rounded-lg hover:from-indigo-700 hover:to-purple-700 transition-all shadow-lg shadow-indigo-200 text-sm font-medium"
                >
                    <Save size={16} /> Enregistrer
                </button>
            </div>
        </div>
      </div>
    </div>
  );
};