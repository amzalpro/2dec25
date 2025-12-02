import React, { useState, useEffect, useRef, useCallback } from 'react';
import { PageElement, ElementType, Page, PageBackground } from '../types';
import { 
  Trash2, AlignLeft, AlignCenter, AlignRight, AlignJustify, Bold, 
  Type as TypeIcon, Wand2, Code, Layers, ArrowUp, ArrowDown, Eraser, 
  Square, Grid, FileText, MoreHorizontal, Link2, Palette, Sparkles, 
  Loader2, ImagePlus, X, Ban, Columns, Unlink, Video, Search, PlayCircle, 
  Volume2, QrCode, Heading1, Heading2, Heading3, Heading4, BoxSelect, 
  PenTool, CheckSquare, Binary, Box, LayoutTemplate, Puzzle, ListChecks, 
  Clock, Network, MonitorPlay, RotateCcw, Edit3, Upload, ChevronDown,
  ChevronRight, Settings2, Move, Maximize2, Eye, EyeOff, Lock, Unlock,
  Copy, RotateCw
} from 'lucide-react';
import { analyzeAndImproveText, generatePageTexture, searchYoutubeVideos, modifyCodeWithAI, editImageWithGemini } from '../services/geminiService';
import { COLORS } from '../constants';

// ============================================================================
// Types & Interfaces
// ============================================================================

interface PropertiesPanelProps {
  elements: PageElement[];
  currentPage?: Page;
  onUpdate: (id: string, updates: Partial<PageElement>) => void;
  onDelete: (id: string) => void;
  onUpdatePage?: (id: string, updates: Partial<Page>) => void;
  availableBackgrounds?: string[];
  onRegisterBackground?: (url: string) => void;
}

// ============================================================================
// Constants
// ============================================================================

const TYPE_LABELS: Partial<Record<ElementType, { label: string, icon: any, color: string }>> = {
    [ElementType.TEXT]: { label: 'Texte', icon: TypeIcon, color: 'text-blue-600' },
    [ElementType.IMAGE]: { label: 'Image', icon: ImagePlus, color: 'text-green-600' },
    [ElementType.VIDEO]: { label: 'Vidéo', icon: Video, color: 'text-red-600' },
    [ElementType.AUDIO]: { label: 'Audio', icon: Volume2, color: 'text-purple-600' },
    [ElementType.QR_CODE]: { label: 'QR Code', icon: QrCode, color: 'text-slate-600' },
    [ElementType.SHAPE]: { label: 'Forme', icon: Square, color: 'text-orange-600' },
    [ElementType.SECTION]: { label: 'Zone IA', icon: BoxSelect, color: 'text-indigo-600' },
    [ElementType.HTML]: { label: 'Code / Mini-App', icon: Code, color: 'text-pink-600' },
    [ElementType.SVG]: { label: 'SVG', icon: PenTool, color: 'text-cyan-600' },
    [ElementType.QCM]: { label: 'QCM', icon: CheckSquare, color: 'text-emerald-600' },
    [ElementType.CONNECT_DOTS]: { label: 'Points à Relier', icon: Binary, color: 'text-amber-600' },
    [ElementType.THREED_MODEL]: { label: 'Modèle 3D', icon: Box, color: 'text-violet-600' },
    [ElementType.SEQUENCE_TITLE]: { label: 'Titre Séquence', icon: Heading1, color: 'text-indigo-600' },
    [ElementType.PART_TITLE]: { label: 'Titre Partie', icon: Heading2, color: 'text-indigo-500' },
    [ElementType.H3_TITLE]: { label: 'Sous-titre H3', icon: Heading3, color: 'text-indigo-400' },
    [ElementType.H4_TITLE]: { label: 'Sous-titre H4', icon: Heading4, color: 'text-indigo-300' },
    [ElementType.TOC]: { label: 'Sommaire', icon: FileText, color: 'text-slate-600' },
    [ElementType.COLUMNS]: { label: 'Colonnes', icon: Columns, color: 'text-teal-600' },
    [ElementType.FLASHCARDS]: { label: 'Flashcards', icon: LayoutTemplate, color: 'text-yellow-600' },
    [ElementType.MATCHING]: { label: 'Appariement', icon: Puzzle, color: 'text-rose-600' },
    [ElementType.TRUE_FALSE]: { label: 'Vrai / Faux', icon: ListChecks, color: 'text-lime-600' },
    [ElementType.TIMELINE]: { label: 'Frise Chrono', icon: Clock, color: 'text-sky-600' },
    [ElementType.MIND_MAP]: { label: 'Carte Mentale', icon: Network, color: 'text-fuchsia-600' },
    [ElementType.FILL_IN_THE_BLANKS]: { label: 'Texte à Trous', icon: MonitorPlay, color: 'text-orange-500' },
};

// ============================================================================
// Collapsible Section Component
// ============================================================================

const Section: React.FC<{
  title: string;
  icon: React.ElementType;
  defaultOpen?: boolean;
  badge?: string | number;
  children: React.ReactNode;
}> = ({ title, icon: Icon, defaultOpen = true, badge, children }) => {
  const [isOpen, setIsOpen] = useState(defaultOpen);
  
  return (
    <div className="border-b border-slate-100 last:border-b-0">
      <button
        onClick={() => setIsOpen(!isOpen)}
        className="w-full flex items-center justify-between py-3 px-1 hover:bg-slate-50/50 transition-colors"
      >
        <div className="flex items-center gap-2">
          <Icon size={14} className="text-slate-400" />
          <span className="text-xs font-semibold text-slate-600 uppercase tracking-wide">{title}</span>
          {badge && (
            <span className="px-1.5 py-0.5 text-[10px] font-bold bg-indigo-100 text-indigo-600 rounded-full">
              {badge}
            </span>
          )}
        </div>
        {isOpen ? <ChevronDown size={14} className="text-slate-400" /> : <ChevronRight size={14} className="text-slate-400" />}
      </button>
      {isOpen && <div className="pb-4 px-1">{children}</div>}
    </div>
  );
};

// ============================================================================
// Code Editor Component
// ============================================================================

const CodeEditor: React.FC<{ content: string; onChange: (val: string) => void }> = ({ content, onChange }) => {
    const [value, setValue] = useState(content);
    useEffect(() => { if (content !== value) setValue(content); }, [content]);

    const handleChange = (e: React.ChangeEvent<HTMLTextAreaElement>) => {
        const newValue = e.target.value;
        setValue(newValue);
        onChange(newValue);
    };
    
    return (
        <div className="flex flex-col gap-2">
            <div className="flex justify-end gap-2">
                <button 
                  onClick={() => { setValue(''); onChange(''); }} 
                  className="text-xs flex items-center gap-1 text-slate-400 hover:text-red-500 transition-colors px-2 py-1 rounded hover:bg-red-50"
                >
                  <Eraser size={12} /> Effacer
                </button>
            </div>
            <textarea 
              value={value} 
              onChange={handleChange} 
              className="w-full border border-slate-200 rounded-lg px-3 py-2 text-xs font-mono bg-slate-50 min-h-[200px] focus:ring-2 focus:ring-indigo-200 focus:border-indigo-400 outline-none transition-all" 
              spellCheck={false} 
              placeholder="Code..." 
            />
        </div>
    );
};

// ============================================================================
// Quick Action Button Component
// ============================================================================

const QuickAction: React.FC<{
  icon: React.ElementType;
  label: string;
  onClick: () => void;
  variant?: 'default' | 'primary' | 'danger';
  disabled?: boolean;
  loading?: boolean;
}> = ({ icon: Icon, label, onClick, variant = 'default', disabled, loading }) => {
  const variants = {
    default: 'bg-slate-100 text-slate-600 hover:bg-slate-200 border-slate-200',
    primary: 'bg-indigo-100 text-indigo-600 hover:bg-indigo-200 border-indigo-200',
    danger: 'bg-red-50 text-red-600 hover:bg-red-100 border-red-200',
  };

  return (
    <button
      onClick={onClick}
      disabled={disabled || loading}
      className={`
        flex items-center gap-1.5 px-2 py-1.5 text-xs font-medium rounded-lg border
        transition-all disabled:opacity-50 disabled:cursor-not-allowed
        ${variants[variant]}
      `}
      title={label}
    >
      {loading ? <Loader2 size={12} className="animate-spin" /> : <Icon size={12} />}
      <span className="hidden sm:inline">{label}</span>
    </button>
  );
};

// ============================================================================
// Main Component
// ============================================================================

export const PropertiesPanel: React.FC<PropertiesPanelProps> = ({ 
  elements, 
  currentPage, 
  onUpdate, 
  onDelete, 
  onUpdatePage, 
  availableBackgrounds = [], 
  onRegisterBackground 
}) => {
  const [isImproving, setIsImproving] = React.useState(false);
  
  // AI Texture State
  const [texturePrompt, setTexturePrompt] = useState('');
  const [lastTexturePrompt, setLastTexturePrompt] = useState('');
  const [isGeneratingTexture, setIsGeneratingTexture] = useState(false);

  // Video Search State
  const [videoSearchQuery, setVideoSearchQuery] = useState('');
  const [isVideoSearching, setIsVideoSearching] = useState(false);
  const [videoSearchResults, setVideoSearchResults] = useState<{title: string, url: string, description: string}[]>([]);

  // AI Code Modification State
  const [aiModificationPrompt, setAiModificationPrompt] = useState('');
  const [isModifyingCode, setIsModifyingCode] = useState(false);

  // AI Image Edit State
  const [imageEditPrompt, setImageEditPrompt] = useState('');
  const [isEditingImage, setIsEditingImage] = useState(false);

  // Bg Input ref
  const bgFileInputRef = useRef<HTMLInputElement>(null);
  const stlFileInputRef = useRef<HTMLInputElement>(null);

  const handleGenerateTexture = async (specificPrompt?: string) => {
      const promptToUse = specificPrompt || texturePrompt;
      if (!currentPage || !onUpdatePage || !promptToUse.trim()) return;
      
      if (!specificPrompt) setLastTexturePrompt(promptToUse);
      
      setIsGeneratingTexture(true);
      const textureUrl = await generatePageTexture(promptToUse);
      if (textureUrl) {
          onUpdatePage(currentPage.id, { backgroundImage: textureUrl });
          if(onRegisterBackground) onRegisterBackground(textureUrl);
      } else {
          alert("Erreur de génération de texture.");
      }
      setIsGeneratingTexture(false);
      if (!specificPrompt) setTexturePrompt('');
  };

  const handleBgUpload = (e: React.ChangeEvent<HTMLInputElement>) => {
      const file = e.target.files?.[0];
      if (file && onUpdatePage && currentPage) {
          const reader = new FileReader();
          reader.onload = (evt) => {
              const result = evt.target?.result as string;
              if (result) {
                  onUpdatePage(currentPage.id, { backgroundImage: result });
                  if (onRegisterBackground) onRegisterBackground(result);
              }
          };
          reader.readAsDataURL(file);
      }
      // Reset input
      if (bgFileInputRef.current) bgFileInputRef.current.value = '';
  };

  const handleStlUpload = (e: React.ChangeEvent<HTMLInputElement>) => {
      const file = e.target.files?.[0];
      if (file && !isMulti) {
          const reader = new FileReader();
          reader.onload = (evt) => {
              const result = evt.target?.result as string;
              if (result) {
                  handleContentChange(result);
              }
          };
          reader.readAsDataURL(file);
      }
      if (stlFileInputRef.current) stlFileInputRef.current.value = '';
  };

  const handleVideoSearch = async () => {
      if (!videoSearchQuery.trim()) return;
      setIsVideoSearching(true);
      const results = await searchYoutubeVideos(videoSearchQuery);
      setVideoSearchResults(results);
      setIsVideoSearching(false);
  };

  const handleImageEdit = async () => {
      if (!imageEditPrompt.trim() || elements[0].type !== ElementType.IMAGE) return;
      
      setIsEditingImage(true);
      const newImage = await editImageWithGemini(elements[0].content, imageEditPrompt);
      if (newImage) {
          onUpdate(elements[0].id, { content: newImage });
          setImageEditPrompt('');
      } else {
          alert("Impossible de modifier l'image. Vérifiez la connexion ou le prompt.");
      }
      setIsEditingImage(false);
  };

  // Helper for Color Picker with Transparent option
  const renderColorControl = (label: string, value: string | undefined, onChange: (val: string) => void) => {
      const isTransparent = value === 'transparent' || value === 'rgba(0,0,0,0)';
      return (
          <div>
              <label className="text-xs text-slate-500 mb-1 block">{label}</label>
              <div className="flex gap-2">
                   <div className="relative flex-1">
                       {isTransparent && (
                           <div className="absolute inset-0 flex items-center justify-center bg-white border border-slate-200 rounded pointer-events-none z-10">
                               <span className="text-[10px] text-slate-400 italic">Transparent</span>
                           </div>
                       )}
                       <input 
                          type="color" 
                          value={isTransparent ? '#ffffff' : (value || '#000000')} 
                          onChange={(e) => onChange(e.target.value)} 
                          className="h-8 w-full rounded cursor-pointer border border-slate-200" 
                       />
                   </div>
                   <button 
                      onClick={() => onChange('transparent')}
                      className={`px-2 rounded border text-xs flex items-center justify-center ${isTransparent ? 'bg-slate-800 text-white border-slate-800' : 'bg-white border-slate-200 text-slate-500 hover:bg-slate-50'}`}
                      title="Rendre transparent"
                   >
                      <Ban size={14} />
                   </button>
              </div>
          </div>
      );
  };

  // --- PAGE PROPERTIES (No Element Selected) ---
  if (elements.length === 0) {
    return (
      <div 
        className="w-full h-full bg-white border-l border-slate-200 no-print flex flex-col overflow-hidden" 
        onClick={(e) => e.stopPropagation()}
      >
        {/* Header */}
        <div className="px-4 py-3 border-b border-slate-100 bg-gradient-to-r from-slate-50 to-white">
          <div className="flex items-center gap-2">
            <div className="p-1.5 bg-slate-100 rounded-lg">
              <FileText size={16} className="text-slate-600" />
            </div>
            <div>
              <h3 className="font-semibold text-slate-700">Propriétés de la page</h3>
              <p className="text-[10px] text-slate-400">Page {currentPage?.type === 'cover' ? 'de couverture' : 'standard'}</p>
            </div>
          </div>
        </div>
        
        {/* Scrollable Content */}
        <div className="flex-1 overflow-y-auto px-4 py-2">
          {currentPage && onUpdatePage && (
            <>
              {/* Background Color Section */}
              <Section title="Couleur de fond" icon={Palette} defaultOpen>
                {renderColorControl(
                  "Couleur unie", 
                  currentPage.backgroundColor || '#ffffff', 
                  (val) => onUpdatePage(currentPage.id, { backgroundColor: val })
                )}
              </Section>

              {/* Patterns Section */}
              <Section title="Motif papier" icon={Grid} defaultOpen>
                <div className="grid grid-cols-3 gap-2">
                  {[
                    { id: 'none', label: 'Aucun', preview: <div className="w-6 h-6 bg-white border border-slate-200 rounded-sm" /> },
                    { id: 'lines', label: 'Ligné', preview: (
                      <div className="w-6 h-6 bg-white border border-slate-200 rounded-sm flex flex-col justify-evenly px-0.5">
                        <div className="h-px bg-slate-300 w-full" />
                        <div className="h-px bg-slate-300 w-full" />
                        <div className="h-px bg-slate-300 w-full" />
                      </div>
                    )},
                    { id: 'grid', label: 'Quadrillé', preview: (
                      <div className="w-6 h-6 bg-white border border-slate-200 rounded-sm" style={{backgroundImage: 'linear-gradient(#cbd5e1 1px, transparent 1px), linear-gradient(90deg, #cbd5e1 1px, transparent 1px)', backgroundSize: '4px 4px'}} />
                    )},
                    { id: 'seyes', label: 'Seyès', preview: (
                      <div className="w-6 h-6 bg-white border border-slate-200 rounded-sm flex flex-col justify-evenly relative overflow-hidden">
                        <div className="absolute inset-0 opacity-50" style={{backgroundImage: 'linear-gradient(#cbd5e1 1px, transparent 1px)', backgroundSize: '100% 3px'}} />
                        <div className="h-px bg-blue-400 w-full relative z-10" />
                        <div className="h-px bg-blue-400 w-full relative z-10" />
                      </div>
                    )},
                    { id: 'dots', label: 'Points', preview: (
                      <div className="w-6 h-6 bg-white border border-slate-200 rounded-sm" style={{backgroundImage: 'radial-gradient(#94a3b8 1px, transparent 1px)', backgroundSize: '4px 4px'}} />
                    )},
                  ].map(pattern => (
                    <button 
                      key={pattern.id}
                      onClick={() => onUpdatePage(currentPage.id, { background: pattern.id as any })} 
                      className={`
                        h-16 rounded-lg border-2 flex flex-col items-center justify-center gap-1 text-[10px] font-medium transition-all
                        ${(!currentPage.background || currentPage.background === 'none') && pattern.id === 'none' || currentPage.background === pattern.id 
                          ? 'border-indigo-500 bg-indigo-50 text-indigo-600 shadow-sm' 
                          : 'border-slate-200 hover:border-slate-300 hover:bg-slate-50 text-slate-500'}
                      `}
                    >
                      {pattern.preview}
                      {pattern.label}
                    </button>
                  ))}
                </div>
              </Section>

              {/* Background Image Section */}
              <Section title="Image de fond" icon={ImagePlus} defaultOpen={!!currentPage.backgroundImage}>
                <div className="flex flex-col gap-3">
                  {/* AI Generation */}
                  <div className="flex gap-1">
                    <input 
                      type="text" 
                      value={texturePrompt} 
                      onChange={(e) => setTexturePrompt(e.target.value)} 
                      className="flex-1 border border-slate-200 rounded-lg px-3 py-2 text-xs focus:ring-2 focus:ring-indigo-200 focus:border-indigo-400 outline-none transition-all" 
                      placeholder="Décrivez la texture..."
                      onKeyDown={(e) => e.key === 'Enter' && handleGenerateTexture()}
                    />
                    <button 
                      onClick={() => handleGenerateTexture()} 
                      disabled={isGeneratingTexture || !texturePrompt.trim()}
                      className="bg-gradient-to-r from-indigo-500 to-purple-500 text-white p-2 rounded-lg disabled:opacity-50 shadow-sm hover:shadow transition-all"
                      title="Générer avec IA"
                    >
                      {isGeneratingTexture ? <Loader2 size={16} className="animate-spin" /> : <Wand2 size={16} />}
                    </button>
                    <button
                      onClick={() => bgFileInputRef.current?.click()}
                      className="bg-slate-100 border border-slate-200 text-slate-600 p-2 rounded-lg hover:bg-slate-200 transition-all"
                      title="Importer une image"
                    >
                      <Upload size={16} />
                    </button>
                    <input ref={bgFileInputRef} type="file" accept="image/*" onChange={handleBgUpload} className="hidden" />
                  </div>
                  
                  <p className="text-[10px] text-slate-400 flex items-center gap-1">
                    <Sparkles size={10} /> Générez une texture IA ou importez votre image
                  </p>

                  {/* Active Image Preview */}
                  {currentPage.backgroundImage && (
                    <div className="relative w-full h-32 rounded-xl border-2 border-slate-200 overflow-hidden group shadow-inner">
                      <img src={currentPage.backgroundImage} className="w-full h-full object-cover" alt="Background" />
                      <div className="absolute inset-0 bg-gradient-to-t from-black/50 to-transparent opacity-0 group-hover:opacity-100 transition-opacity" />
                      <button 
                        onClick={() => onUpdatePage(currentPage.id, { backgroundImage: undefined })}
                        className="absolute top-2 right-2 bg-white p-1.5 rounded-full text-red-500 hover:bg-red-50 shadow-lg opacity-0 group-hover:opacity-100 transition-all z-10"
                        title="Supprimer l'image"
                      >
                        <X size={14} />
                      </button>
                    </div>
                  )}

                  {/* Available Backgrounds Grid */}
                  {availableBackgrounds.length > 0 && (
                    <div className="mt-2">
                      <label className="text-[10px] font-bold text-slate-400 uppercase tracking-wider mb-2 block">
                        Récents ({availableBackgrounds.length})
                      </label>
                      <div className="grid grid-cols-4 gap-2">
                        {availableBackgrounds.slice(0, 8).map((bg, idx) => (
                          <button 
                            key={idx}
                            onClick={() => onUpdatePage(currentPage.id, { backgroundImage: bg })}
                            className={`
                              relative w-full aspect-square rounded-lg border-2 overflow-hidden hover:scale-105 transition-all
                              ${currentPage.backgroundImage === bg ? 'ring-2 ring-indigo-500 border-indigo-500' : 'border-slate-200 hover:border-slate-300'}
                            `}
                          >
                            <img src={bg} className="w-full h-full object-cover" alt={`Bg ${idx}`} />
                          </button>
                        ))}
                      </div>
                    </div>
                  )}
                </div>
              </Section>
            </>
          )}
        </div>
        
        {/* Footer Hint */}
        <div className="px-4 py-3 border-t border-slate-100 bg-slate-50/50">
          <p className="text-xs text-slate-400 text-center flex items-center justify-center gap-1">
            <BoxSelect size={12} />
            Sélectionnez un élément pour modifier ses propriétés
          </p>
        </div>
      </div>
    );
  }

  // --- ELEMENT PROPERTIES ---
  const isMulti = elements.length > 1;
  const firstEl = elements[0];
  const typeInfo = TYPE_LABELS[firstEl.type];
  
  // Helper to apply to all selected
  const handleStyleChange = (key: string, value: any) => {
    elements.forEach(el => {
        onUpdate(el.id, { style: { ...el.style, [key]: value } });
    });
  };

  const handleContentChange = (val: string) => {
      if (!isMulti) onUpdate(firstEl.id, { content: val });
  };

  const handleAIImprove = async () => {
    if (isMulti || firstEl.type !== ElementType.TEXT) return;
    setIsImproving(true);
    const improved = await analyzeAndImproveText(firstEl.content);
    onUpdate(firstEl.id, { content: improved });
    setIsImproving(false);
  };

  // AI Code Modification Handler
  const handleModifyCode = async () => {
      if (!aiModificationPrompt.trim()) return;
      setIsModifyingCode(true);
      const newCode = await modifyCodeWithAI(firstEl.content, aiModificationPrompt);
      if (newCode) {
          onUpdate(firstEl.id, { content: newCode });
          setAiModificationPrompt('');
      } else {
          alert("Impossible de modifier le code avec l'IA.");
      }
      setIsModifyingCode(false);
  };

  // Helper to extract/update .card background in HTML content
  const getCardColor = (content: string) => {
      if (!content) return '#ffffff';
      const match = content.match(/\.card\s*\{[^}]*background:\s*([^;!}]+)/);
      if (match) {
          const c = match[1].trim();
          if (c === 'white') return '#ffffff';
          if (c.startsWith('#')) return c;
      }
      return '#ffffff';
  };

  // Handle Layers
  const handleLayer = (action: 'front' | 'back' | 'up' | 'down') => {
      elements.forEach(el => {
          let newZ = el.style.zIndex;
          if (action === 'front') newZ = 100;
          if (action === 'back') newZ = 1;
          if (action === 'up') newZ += 1;
          if (action === 'down') newZ = Math.max(0, newZ - 1);
          onUpdate(el.id, { style: { ...el.style, zIndex: newZ } });
      });
  };

  const isHtmlType = [
      ElementType.HTML, ElementType.QCM, ElementType.FILL_IN_THE_BLANKS, 
      ElementType.MATCHING, ElementType.TIMELINE, ElementType.FLASHCARDS, 
      ElementType.TRUE_FALSE, ElementType.MIND_MAP, ElementType.SVG, ElementType.CONNECT_DOTS
  ].includes(firstEl.type);

  // --- COLUMNS EDITOR LOGIC ---
  const renderColumnsEditor = () => {
      if (firstEl.type !== ElementType.COLUMNS) return null;
      
      let columns: string[] = [];
      try { columns = JSON.parse(firstEl.content || '[]'); } catch(e) { columns = []; }
      
      const updateColumnCount = (count: number) => {
          let newCols = [...columns];
          if (count > newCols.length) {
              while(newCols.length < count) newCols.push("Nouvelle colonne");
          } else if (count < newCols.length) {
              newCols = newCols.slice(0, count);
          }
          handleContentChange(JSON.stringify(newCols));
      };

      return (
        <Section title="Configuration colonnes" icon={Columns} defaultOpen>
          <div className="flex flex-col gap-3">
            <div>
              <label className="text-xs text-slate-500 mb-1 block">Nombre de colonnes ({columns.length})</label>
              <input 
                type="range" min="2" max="4" step="1" 
                value={columns.length} 
                onChange={(e) => updateColumnCount(parseInt(e.target.value))}
                className="w-full accent-indigo-600"
              />
            </div>
            <div>
              <label className="text-xs text-slate-500 mb-1 block">Espacement</label>
              <input 
                type="number" min="0" max="100" 
                value={firstEl.style.gap || 20} 
                onChange={(e) => handleStyleChange('gap', parseInt(e.target.value))}
                className="w-full border border-slate-200 rounded-lg px-3 py-2 text-xs focus:ring-2 focus:ring-indigo-200 outline-none"
              />
            </div>
            <p className="text-[10px] text-slate-400 italic bg-slate-50 p-2 rounded-lg">
              💡 Glissez des objets sur la zone pour les ajouter dans une colonne.
            </p>
          </div>
        </Section>
      );
  };

  return (
    <div 
      className="w-full h-full bg-white border-l border-slate-200 no-print flex flex-col overflow-hidden" 
      onClick={(e) => e.stopPropagation()}
    >
      {/* Header */}
      <div className="px-4 py-3 border-b border-slate-100 bg-gradient-to-r from-slate-50 to-white">
        <div className="flex items-center justify-between">
          <div className="flex items-center gap-2">
            {isMulti ? (
              <>
                <div className="p-1.5 bg-indigo-100 rounded-lg">
                  <BoxSelect size={16} className="text-indigo-600" />
                </div>
                <div>
                  <h3 className="font-semibold text-slate-700">{elements.length} éléments</h3>
                  <p className="text-[10px] text-slate-400">Sélection multiple</p>
                </div>
              </>
            ) : (
              <>
                <div className={`p-1.5 bg-slate-100 rounded-lg ${typeInfo?.color || ''}`}>
                  {typeInfo?.icon && React.createElement(typeInfo.icon, { size: 16 })}
                </div>
                <div>
                  <h3 className="font-semibold text-slate-700">{typeInfo?.label || 'Élément'}</h3>
                  <p className="text-[10px] text-slate-400">ID: {firstEl.id.slice(0, 8)}...</p>
                </div>
              </>
            )}
          </div>
          <button 
            onClick={() => elements.forEach(el => onDelete(el.id))} 
            className="p-2 text-red-500 hover:bg-red-50 rounded-lg transition-colors" 
            title="Supprimer"
          >
            <Trash2 size={16} />
          </button>
        </div>
        
        {/* Quick Actions */}
        <div className="flex gap-1 mt-3 flex-wrap">
          <QuickAction icon={ArrowUp} label="Avant" onClick={() => handleLayer('up')} />
          <QuickAction icon={ArrowDown} label="Arrière" onClick={() => handleLayer('down')} />
          {!isMulti && firstEl.type === ElementType.TEXT && (
            <QuickAction 
              icon={Wand2} 
              label="Améliorer" 
              onClick={handleAIImprove} 
              variant="primary"
              loading={isImproving}
            />
          )}
        </div>
      </div>
      
      {/* Scrollable Content */}
      <div className="flex-1 overflow-y-auto px-4 py-2">
        {/* Dimensions - Single selection only */}
        {!isMulti && (
          <Section title="Dimensions" icon={Maximize2} defaultOpen>
            <div className="grid grid-cols-2 gap-3">
              <div>
                <label className="text-xs text-slate-500 mb-1 block">Largeur</label>
                <input 
                  type="number" 
                  value={firstEl.width} 
                  onChange={(e) => onUpdate(firstEl.id, { width: parseInt(e.target.value) })} 
                  disabled={firstEl.type === ElementType.SEQUENCE_TITLE || !!firstEl.containerId} 
                  className="w-full border border-slate-200 rounded-lg px-3 py-2 text-sm disabled:bg-slate-50 disabled:text-slate-400 focus:ring-2 focus:ring-indigo-200 outline-none" 
                />
              </div>
              <div>
                <label className="text-xs text-slate-500 mb-1 block">Hauteur</label>
                <input 
                  type="number" 
                  value={firstEl.height} 
                  onChange={(e) => onUpdate(firstEl.id, { height: parseInt(e.target.value) })} 
                  className="w-full border border-slate-200 rounded-lg px-3 py-2 text-sm focus:ring-2 focus:ring-indigo-200 outline-none" 
                />
              </div>
            </div>
          </Section>
        )}

        {/* Container Logic: Detach Button */}
        {firstEl.containerId && (
          <div className="mb-3 p-3 bg-indigo-50 border border-indigo-200 rounded-xl">
            <div className="flex items-center justify-between">
              <span className="text-xs font-semibold text-indigo-700 flex items-center gap-1">
                <Columns size={12}/> Dans une colonne
              </span>
              <button 
                onClick={() => onUpdate(firstEl.id, { containerId: undefined, containerColIndex: undefined })}
                className="flex items-center gap-1 bg-white border border-indigo-200 text-indigo-600 hover:bg-indigo-100 px-2 py-1 rounded-lg text-xs font-medium transition-colors"
              >
                <Unlink size={12} /> Détacher
              </button>
            </div>
          </div>
        )}

        {/* Layers */}
        <Section title="Calques" icon={Layers}>
          <div className="flex gap-1">
            <button onClick={() => handleLayer('back')} className="flex-1 bg-slate-100 hover:bg-slate-200 p-2 rounded-lg text-xs text-slate-600 font-medium transition-colors">Arrière</button>
            <button onClick={() => handleLayer('down')} className="flex-1 bg-slate-100 hover:bg-slate-200 p-2 rounded-lg text-slate-600 transition-colors"><ArrowDown size={14} className="mx-auto"/></button>
            <button onClick={() => handleLayer('up')} className="flex-1 bg-slate-100 hover:bg-slate-200 p-2 rounded-lg text-slate-600 transition-colors"><ArrowUp size={14} className="mx-auto"/></button>
            <button onClick={() => handleLayer('front')} className="flex-1 bg-slate-100 hover:bg-slate-200 p-2 rounded-lg text-xs text-slate-600 font-medium transition-colors">Avant</button>
          </div>
        </Section>

        {/* Content Editors (Single Selection Only) */}
        {!isMulti && (
          <>
            {/* Text Content */}
            {(firstEl.type === ElementType.TEXT || firstEl.type === ElementType.SEQUENCE_TITLE || firstEl.type === ElementType.PART_TITLE || firstEl.type === ElementType.H3_TITLE || firstEl.type === ElementType.H4_TITLE) && (
              <Section title="Contenu texte" icon={TypeIcon} defaultOpen>
                <div className="flex flex-col gap-3">
                  {firstEl.type === ElementType.TEXT && (
                    <div className="flex justify-end">
                      <QuickAction 
                        icon={Wand2} 
                        label="Améliorer avec IA" 
                        onClick={handleAIImprove}
                        variant="primary"
                        loading={isImproving}
                      />
                    </div>
                  )}
                  <textarea 
                    value={firstEl.content} 
                    onChange={(e) => handleContentChange(e.target.value)} 
                    className="w-full border border-slate-200 rounded-lg px-3 py-2 text-sm min-h-[100px] focus:ring-2 focus:ring-indigo-200 outline-none resize-none" 
                  />
                </div>
              </Section>
            )}
            
            {/* Columns Editor */}
            {renderColumnsEditor()}

            {/* AI Image Editing */}
            {firstEl.type === ElementType.IMAGE && (
              <Section title="Édition IA" icon={Edit3} defaultOpen>
                <div className="p-3 bg-gradient-to-br from-indigo-50 to-purple-50 rounded-xl border border-indigo-100">
                  <div className="flex flex-col gap-3">
                    <p className="text-xs text-indigo-600 font-medium flex items-center gap-1">
                      <Sparkles size={12} /> Gemini 2.5 Flash Image
                    </p>
                    <textarea 
                      value={imageEditPrompt}
                      onChange={(e) => setImageEditPrompt(e.target.value)}
                      placeholder="Ex: Ajouter un filtre rétro, supprimer le fond, ajouter un chat..."
                      className="w-full border border-indigo-200 rounded-lg px-3 py-2 text-xs min-h-[60px] focus:ring-2 focus:ring-indigo-300 outline-none bg-white/80"
                    />
                    <button 
                      onClick={handleImageEdit}
                      disabled={isEditingImage || !imageEditPrompt.trim()}
                      className="w-full bg-gradient-to-r from-indigo-600 to-purple-600 text-white text-xs py-2 rounded-lg font-medium hover:from-indigo-700 hover:to-purple-700 disabled:opacity-50 flex items-center justify-center gap-2 transition-all shadow-sm"
                    >
                      {isEditingImage ? <Loader2 size={14} className="animate-spin" /> : <Wand2 size={14} />}
                      Modifier l'image
                    </button>
                  </div>
                </div>
              </Section>
            )}

            {/* Audio Source */}
            {firstEl.type === ElementType.AUDIO && (
              <Section title="Source audio" icon={Volume2} defaultOpen>
                <div className="flex flex-col gap-2">
                  <input 
                    type="text" 
                    value={firstEl.content} 
                    onChange={(e) => handleContentChange(e.target.value)} 
                    className="w-full border border-slate-200 rounded-lg px-3 py-2 text-sm focus:ring-2 focus:ring-indigo-200 outline-none" 
                    placeholder="https://..." 
                  />
                  <p className="text-[10px] text-slate-400 bg-slate-50 p-2 rounded-lg">
                    💡 URL valide ou Data URI (généré par IA)
                  </p>
                </div>
              </Section>
            )}

            {/* QR Code */}
            {firstEl.type === ElementType.QR_CODE && (
              <Section title="Lien QR Code" icon={Link2} defaultOpen>
                <div className="flex flex-col gap-2">
                  <input 
                    type="text" 
                    value={firstEl.content} 
                    onChange={(e) => handleContentChange(e.target.value)} 
                    className="w-full border border-slate-200 rounded-lg px-3 py-2 text-sm focus:ring-2 focus:ring-indigo-200 outline-none" 
                    placeholder="https://..." 
                  />
                  <p className="text-[10px] text-slate-400">URL vers laquelle le QR Code pointe.</p>
                </div>
              </Section>
            )}

            {/* Video */}
            {firstEl.type === ElementType.VIDEO && (
              <Section title="Source vidéo" icon={Video} defaultOpen>
                <div className="flex flex-col gap-3">
                  <div>
                    <label className="text-xs text-slate-500 mb-1 block">URL Vidéo</label>
                    <input 
                      type="text" 
                      value={firstEl.content.startsWith('<iframe') ? '' : firstEl.content} 
                      onChange={(e) => !firstEl.content.startsWith('<iframe') && handleContentChange(e.target.value)} 
                      className="w-full border border-slate-200 rounded-lg px-3 py-2 text-sm focus:ring-2 focus:ring-indigo-200 outline-none" 
                      placeholder="https://youtube.com/..." 
                      disabled={firstEl.content.startsWith('<iframe')}
                    />
                  </div>
                  
                  <div>
                    <label className="text-xs text-slate-500 mb-1 block flex items-center gap-1">
                      <Code size={12} /> Code d'intégration (Embed)
                    </label>
                    <textarea 
                      value={firstEl.content} 
                      onChange={(e) => handleContentChange(e.target.value)} 
                      className="w-full border border-slate-200 rounded-lg px-3 py-2 text-xs font-mono h-24 bg-slate-50 focus:ring-2 focus:ring-indigo-200 outline-none" 
                      placeholder="<iframe src='...' ...></iframe>" 
                    />
                  </div>
                  
                  {/* Video Search Integration */}
                  <div className="p-3 bg-slate-50 rounded-xl border border-slate-200">
                    <label className="text-xs font-semibold text-slate-600 flex items-center gap-1 mb-2">
                      <Search size={12} /> Recherche Web Vidéo
                    </label>
                    <div className="flex gap-2 mb-2">
                      <input 
                        type="text" 
                        value={videoSearchQuery}
                        onChange={(e) => setVideoSearchQuery(e.target.value)}
                        onKeyDown={(e) => e.key === 'Enter' && handleVideoSearch()}
                        className="flex-1 border border-slate-200 rounded-lg px-3 py-2 text-xs focus:ring-2 focus:ring-indigo-200 outline-none" 
                        placeholder="Ex: Volcans, Photosynthèse..."
                      />
                      <button 
                        onClick={handleVideoSearch}
                        disabled={isVideoSearching || !videoSearchQuery.trim()}
                        className="bg-indigo-600 text-white p-2 rounded-lg disabled:opacity-50 hover:bg-indigo-700 transition-colors"
                      >
                        {isVideoSearching ? <Loader2 size={14} className="animate-spin" /> : <Search size={14} />}
                      </button>
                    </div>
                    
                    {videoSearchResults.length > 0 && (
                      <div className="flex flex-col gap-1 max-h-[200px] overflow-y-auto">
                        {videoSearchResults.map((res, i) => (
                          <button 
                            key={i} 
                            onClick={() => handleContentChange(res.url)}
                            className="flex items-start gap-2 p-2 bg-white border border-slate-200 rounded-lg hover:border-indigo-300 hover:bg-indigo-50 transition-all text-left group"
                          >
                            <PlayCircle size={16} className="text-red-500 flex-shrink-0 mt-0.5" />
                            <div>
                              <span className="text-xs font-medium text-slate-800 group-hover:text-indigo-700 line-clamp-1 block">{res.title}</span>
                              <span className="text-[10px] text-slate-500 line-clamp-1 block">{res.description}</span>
                            </div>
                          </button>
                        ))}
                      </div>
                    )}
                  </div>
                </div>
              </Section>
            )}

            {/* 3D Model */}
            {firstEl.type === ElementType.THREED_MODEL && (
              <Section title="Modèle 3D (STL)" icon={Box} defaultOpen>
                <div className="flex flex-col gap-3">
                  <button 
                    onClick={() => stlFileInputRef.current?.click()}
                    className="w-full flex items-center justify-center gap-2 bg-slate-100 border border-slate-200 text-slate-600 py-2.5 rounded-lg text-sm hover:bg-slate-200 transition-colors"
                  >
                    <Upload size={16} /> Importer fichier STL
                  </button>
                  <input ref={stlFileInputRef} type="file" accept=".stl" onChange={handleStlUpload} className="hidden" />
                  
                  <div>
                    <label className="text-xs text-slate-500 mb-1 block">Code ASCII STL</label>
                    <textarea 
                      value={firstEl.content.startsWith('data:') ? '(Fichier binaire importé)' : firstEl.content} 
                      onChange={(e) => handleContentChange(e.target.value)} 
                      disabled={firstEl.content.startsWith('data:')}
                      className="w-full border border-slate-200 rounded-lg px-3 py-2 text-xs font-mono h-32 bg-slate-50 disabled:text-slate-400 focus:ring-2 focus:ring-indigo-200 outline-none" 
                      placeholder="solid object..." 
                    />
                  </div>
                  
                  {firstEl.content.startsWith('data:') && (
                    <button 
                      onClick={() => handleContentChange('')} 
                      className="text-xs text-red-500 hover:text-red-600 flex items-center gap-1"
                    >
                      <X size={12} /> Effacer le fichier
                    </button>
                  )}
                </div>
              </Section>
            )}

            {/* HTML/Code Editor */}
            {isHtmlType && (
              <Section title="Code source" icon={Code} defaultOpen>
                <div className="flex flex-col gap-3">
                  <CodeEditor content={firstEl.content} onChange={handleContentChange} />
                  
                  {/* AI Code Modifier */}
                  <div className="p-3 bg-gradient-to-br from-indigo-50 to-purple-50 rounded-xl border border-indigo-100">
                    <p className="text-xs text-indigo-600 font-medium flex items-center gap-1 mb-2">
                      <Sparkles size={12} /> Modifier avec l'IA
                    </p>
                    <div className="flex flex-col gap-2">
                      <textarea 
                        value={aiModificationPrompt}
                        onChange={(e) => setAiModificationPrompt(e.target.value)}
                        placeholder="Ex: Change la couleur du bouton en rouge, ajoute un titre..."
                        className="w-full border border-indigo-200 rounded-lg px-3 py-2 text-xs min-h-[60px] focus:ring-2 focus:ring-indigo-300 outline-none bg-white/80"
                      />
                      <button 
                        onClick={handleModifyCode}
                        disabled={isModifyingCode || !aiModificationPrompt.trim()}
                        className="w-full bg-gradient-to-r from-indigo-600 to-purple-600 text-white text-xs py-2 rounded-lg font-medium hover:from-indigo-700 hover:to-purple-700 disabled:opacity-50 flex items-center justify-center gap-2 transition-all shadow-sm"
                      >
                        {isModifyingCode ? <Loader2 size={14} className="animate-spin" /> : <Wand2 size={14} />}
                        Appliquer les changements
                      </button>
                    </div>
                  </div>
                </div>
              </Section>
            )}
            
            {/* .card CSS Color Picker */}
            {isHtmlType && firstEl.content.includes('.card') && (
              <Section title="Style carte" icon={Palette}>
                <div className="p-3 bg-indigo-50/50 rounded-xl">
                  <label className="text-xs text-slate-500 mb-2 block">Couleur de fond (.card)</label>
                  <input 
                    type="color" 
                    value={getCardColor(firstEl.content)} 
                    onChange={(e) => {
                      const newColor = e.target.value;
                      const regex = /(\.card\s*\{[^}]*background:\s*)([^;!}]+)/;
                      if (regex.test(firstEl.content)) {
                        const newContent = firstEl.content.replace(regex, `$1${newColor}`);
                        onUpdate(firstEl.id, { content: newContent });
                      }
                    }}
                    className="h-10 w-full rounded-lg cursor-pointer border border-slate-200" 
                  />
                  <p className="text-[10px] text-slate-400 mt-2">
                    Modifie le CSS "background" de .card
                  </p>
                </div>
              </Section>
            )}
          </>
        )}

        {/* Styles Common to Multi-Select */}
        <Section title="Apparence" icon={Palette} defaultOpen>
          <div className="flex flex-col gap-4">
            {/* Background Color */}
            {renderColorControl(
              "Couleur de fond",
              firstEl.style.backgroundColor || '#ffffff',
              (val) => handleStyleChange('backgroundColor', val)
            )}

            {/* Text Color & Font Size */}
            <div className="grid grid-cols-2 gap-3">
              <div>
                {renderColorControl(
                  "Couleur texte",
                  firstEl.style.color || '#000000',
                  (val) => handleStyleChange('color', val)
                )}
              </div>
              <div>
                <label className="text-xs text-slate-500 mb-1 block">Taille police</label>
                <select 
                  value={firstEl.style.fontSize || 16} 
                  onChange={(e) => handleStyleChange('fontSize', parseInt(e.target.value))} 
                  className="h-9 w-full border border-slate-200 rounded-lg text-sm px-2 focus:ring-2 focus:ring-indigo-200 outline-none"
                >
                  {[10, 12, 14, 16, 18, 20, 24, 30, 36, 48, 60, 72].map(s => <option key={s} value={s}>{s}px</option>)}
                </select>
              </div>
            </div>

            {/* Font Style Buttons */}
            <div className="flex gap-2">
              <button 
                onClick={() => handleStyleChange('fontWeight', firstEl.style.fontWeight === 'bold' ? 'normal' : 'bold')} 
                className={`
                  p-2.5 rounded-lg flex-1 flex justify-center items-center gap-2 text-sm font-medium transition-all
                  ${firstEl.style.fontWeight === 'bold' 
                    ? 'bg-indigo-100 text-indigo-700 border-2 border-indigo-300' 
                    : 'bg-white border-2 border-slate-200 text-slate-600 hover:border-slate-300'
                  }
                `}
              >
                <Bold size={16} /> Gras
              </button>
              <button 
                onClick={() => handleStyleChange('fontFamily', firstEl.style.fontFamily === 'Merriweather' ? 'Inter' : 'Merriweather')} 
                className={`
                  p-2.5 rounded-lg flex-1 flex justify-center items-center gap-2 text-sm font-medium transition-all
                  ${firstEl.style.fontFamily === 'Merriweather' 
                    ? 'bg-indigo-100 text-indigo-700 border-2 border-indigo-300' 
                    : 'bg-white border-2 border-slate-200 text-slate-600 hover:border-slate-300'
                  }
                `}
              >
                <TypeIcon size={16} /> Serif
              </button>
            </div>

            {/* Alignment Buttons */}
            <div>
              <label className="text-xs text-slate-500 mb-1.5 block">Alignement</label>
              <div className="flex gap-1 bg-slate-100 p-1 rounded-lg">
                {[
                  { align: 'left', icon: AlignLeft },
                  { align: 'center', icon: AlignCenter },
                  { align: 'right', icon: AlignRight },
                  { align: 'justify', icon: AlignJustify },
                ].map(({ align, icon: Icon }) => (
                  <button 
                    key={align} 
                    onClick={() => handleStyleChange('textAlign', align)} 
                    className={`
                      p-2 rounded-md flex-1 flex justify-center transition-all
                      ${firstEl.style.textAlign === align 
                        ? 'bg-white shadow-sm text-indigo-600' 
                        : 'text-slate-400 hover:text-slate-600'
                      }
                    `}
                  >
                    <Icon size={16} />
                  </button>
                ))}
              </div>
            </div>

            {/* Border Radius */}
            <div>
              <label className="text-xs text-slate-500 mb-1.5 block">
                Arrondi des coins ({firstEl.style.borderRadius || 0}px)
              </label>
              <input 
                type="range" 
                min="0" 
                max="100" 
                value={firstEl.style.borderRadius || 0} 
                onChange={(e) => handleStyleChange('borderRadius', parseInt(e.target.value))} 
                className="w-full accent-indigo-600 h-2 rounded-lg" 
              />
            </div>
            
            {/* Border */}
            <div className="grid grid-cols-2 gap-3">
              <div>
                <label className="text-xs text-slate-500 mb-1 block">Épaisseur bordure</label>
                <input 
                  type="number" 
                  min="0" 
                  max="20" 
                  value={firstEl.style.borderWidth || 0} 
                  onChange={(e) => handleStyleChange('borderWidth', parseInt(e.target.value))} 
                  className="w-full border border-slate-200 rounded-lg px-3 py-2 focus:ring-2 focus:ring-indigo-200 outline-none" 
                />
              </div>
              <div>
                {renderColorControl(
                  "Couleur bordure", 
                  firstEl.style.borderColor || '#000000',
                  (val) => handleStyleChange('borderColor', val)
                )}
              </div>
            </div>
          </div>
        </Section>

        {/* Shadows */}
        <Section title="Ombre portée" icon={Square}>
          <div className="grid grid-cols-3 gap-2">
            {[
              { label: 'Aucune', value: 'none', preview: '' },
              { label: 'Léger', value: '0 1px 2px 0 rgb(0 0 0 / 0.05)', preview: 'shadow-sm' },
              { label: 'Moyen', value: '0 4px 6px -1px rgb(0 0 0 / 0.1)', preview: 'shadow-md' },
              { label: 'Fort', value: '0 10px 15px -3px rgb(0 0 0 / 0.1)', preview: 'shadow-lg' },
              { label: 'XL', value: '0 20px 25px -5px rgb(0 0 0 / 0.1)', preview: 'shadow-xl' },
              { label: '2XL', value: '0 25px 50px -12px rgb(0 0 0 / 0.25)', preview: 'shadow-2xl' },
            ].map(shadow => (
              <button 
                key={shadow.label}
                onClick={() => handleStyleChange('boxShadow', shadow.value)} 
                className={`
                  p-3 text-xs font-medium rounded-lg border-2 transition-all
                  ${firstEl.style.boxShadow === shadow.value 
                    ? 'border-indigo-500 bg-indigo-50 text-indigo-700' 
                    : 'border-slate-200 hover:border-slate-300 text-slate-600'
                  }
                  ${shadow.preview}
                `}
              >
                {shadow.label}
              </button>
            ))}
          </div>
        </Section>
      </div>
    </div>
  );
};