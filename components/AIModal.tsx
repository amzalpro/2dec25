import React, { useState, useEffect, useCallback, useMemo } from 'react';
import { 
  X, Sparkles, Image as ImageIcon, BookOpen, Loader2, Code, PenTool, 
  CheckSquare, ALargeSmall, LayoutTemplate, Puzzle, PencilRuler, Clock, 
  ListChecks, Network, Box, Video, Binary, Wallpaper, Volume2, Globe, 
  Brain, Database, ChevronRight, Wand2, History, AlertCircle, Info,
  Zap, GraduationCap, Palette
} from 'lucide-react';
import { 
  generateEducationalText, 
  generateEducationalImage, 
  generateEducationalSvg, 
  generateMiniApp, 
  generateQCM,
  generateCoverPage,
  generateFillInTheBlanks,
  generateMatchingExercise,
  generateTimeline,
  generateFlashcards,
  generateTrueFalse,
  generateMindMap,
  generate3DModel,
  generateEducationalVideo,
  generateConnectDots,
  generatePageTexture,
  generateSpeech
} from '../services/geminiService';
import { PageType, DataSource } from '../types';
import { EDUCATION_LEVELS, COLORS } from '../constants';

// ============================================================================
// Types
// ============================================================================

interface AIModalProps {
  isOpen: boolean;
  onClose: () => void;
  onGenerated: (content: string, type: 'text' | 'image' | 'html' | 'svg' | 'qcm' | 'cover' | 'fill_in_the_blanks' | 'matching' | 'timeline' | 'flashcards' | 'true_false' | 'mind_map' | 'threed_model' | 'video' | 'connect_dots' | 'texture' | 'audio', prompt?: string) => void;
  currentPageType: PageType;
  dataSources?: DataSource[];
}

type GenerationType = 'text' | 'definition' | 'image' | 'svg' | 'app' | 'qcm' | 'cover' | 'fill_in_the_blanks' | 'matching' | 'timeline' | 'flashcards' | 'true_false' | 'mind_map' | 'threed_model' | 'video' | 'connect_dots' | 'texture' | 'audio';

type CategoryType = 'content' | 'exercises' | 'media' | 'advanced';

interface GenerationOption {
  id: GenerationType;
  label: string;
  icon: React.ElementType;
  category: CategoryType;
  description: string;
  badge?: string;
}

// ============================================================================
// Constants
// ============================================================================

const GENERATION_OPTIONS: GenerationOption[] = [
  // Content
  { id: 'text', label: 'Texte Pédagogique', icon: BookOpen, category: 'content', description: 'Génère du contenu éducatif structuré' },
  { id: 'definition', label: 'Définition', icon: ALargeSmall, category: 'content', description: 'Définitions claires et concises' },
  { id: 'timeline', label: 'Frise Chronologique', icon: Clock, category: 'content', description: 'Événements historiques ordonnés' },
  { id: 'mind_map', label: 'Carte Mentale', icon: Network, category: 'content', description: 'Visualisation de concepts' },
  { id: 'flashcards', label: 'Flashcards', icon: LayoutTemplate, category: 'content', description: 'Cartes de révision interactives' },
  
  // Exercises
  { id: 'qcm', label: 'QCM', icon: CheckSquare, category: 'exercises', description: 'Questions à choix multiples' },
  { id: 'true_false', label: 'Vrai/Faux', icon: ListChecks, category: 'exercises', description: 'Exercices de validation' },
  { id: 'fill_in_the_blanks', label: 'Texte à Trous', icon: PencilRuler, category: 'exercises', description: 'Complétion de phrases' },
  { id: 'matching', label: 'Appariement', icon: Puzzle, category: 'exercises', description: 'Associer des éléments' },
  { id: 'connect_dots', label: 'Points à Relier', icon: Binary, category: 'exercises', description: 'Exercice de liaison' },
  
  // Media
  { id: 'image', label: 'Illustration', icon: ImageIcon, category: 'media', description: 'Images générées par IA' },
  { id: 'svg', label: 'Schéma SVG', icon: PenTool, category: 'media', description: 'Diagrammes vectoriels' },
  { id: 'audio', label: 'Audio / Voix', icon: Volume2, category: 'media', description: 'Synthèse vocale' },
  { id: 'video', label: 'Vidéo', icon: Video, category: 'media', description: 'Vidéo générée avec Veo', badge: 'Beta' },
  { id: 'texture', label: 'Texture de Fond', icon: Wallpaper, category: 'media', description: 'Arrière-plans décoratifs' },
  
  // Advanced
  { id: 'threed_model', label: 'Modèle 3D', icon: Box, category: 'advanced', description: 'Objets 3D interactifs', badge: 'Pro' },
  { id: 'app', label: 'Mini App', icon: Code, category: 'advanced', description: 'Application interactive', badge: 'Pro' },
  { id: 'cover', label: 'Couverture A4', icon: LayoutTemplate, category: 'advanced', description: 'Page de couverture complète' },
];

const CATEGORIES: { id: CategoryType; label: string; icon: React.ElementType }[] = [
  { id: 'content', label: 'Contenu', icon: BookOpen },
  { id: 'exercises', label: 'Exercices', icon: GraduationCap },
  { id: 'media', label: 'Médias', icon: Palette },
  { id: 'advanced', label: 'Avancé', icon: Zap },
];

// ============================================================================
// Sub-Components
// ============================================================================

const CategoryTab: React.FC<{
  category: typeof CATEGORIES[0];
  isActive: boolean;
  onClick: () => void;
}> = ({ category, isActive, onClick }) => (
  <button
    onClick={onClick}
    className={`
      flex items-center gap-2 px-4 py-2 text-sm font-medium rounded-lg transition-all
      ${isActive 
        ? 'bg-indigo-100 text-indigo-700 shadow-sm' 
        : 'text-slate-600 hover:bg-slate-100 hover:text-slate-800'
      }
    `}
  >
    <category.icon size={16} />
    <span>{category.label}</span>
  </button>
);

const OptionCard: React.FC<{
  option: GenerationOption;
  isSelected: boolean;
  onClick: () => void;
}> = ({ option, isSelected, onClick }) => (
  <button
    onClick={onClick}
    className={`
      relative flex flex-col items-start gap-2 p-3 rounded-xl border-2 transition-all text-left
      ${isSelected 
        ? 'border-indigo-500 bg-indigo-50 shadow-md' 
        : 'border-slate-200 bg-white hover:border-slate-300 hover:shadow-sm'
      }
    `}
  >
    {option.badge && (
      <span className={`
        absolute top-1 right-1 px-1.5 py-0.5 text-[10px] font-bold rounded-full
        ${option.badge === 'Pro' ? 'bg-purple-100 text-purple-700' : 'bg-amber-100 text-amber-700'}
      `}>
        {option.badge}
      </span>
    )}
    <div className={`
      p-2 rounded-lg 
      ${isSelected ? 'bg-indigo-500 text-white' : 'bg-slate-100 text-slate-600'}
    `}>
      <option.icon size={18} />
    </div>
    <div>
      <p className={`text-sm font-semibold ${isSelected ? 'text-indigo-700' : 'text-slate-700'}`}>
        {option.label}
      </p>
      <p className="text-xs text-slate-500 line-clamp-1">{option.description}</p>
    </div>
  </button>
);

const ToggleSwitch: React.FC<{
  checked: boolean;
  onChange: () => void;
  icon: React.ElementType;
  label: string;
  description?: string;
  color?: 'blue' | 'purple' | 'green';
}> = ({ checked, onChange, icon: Icon, label, description, color = 'blue' }) => {
  const colorClasses = {
    blue: { bg: 'bg-blue-50 border-blue-200', text: 'text-blue-700', active: 'bg-blue-500' },
    purple: { bg: 'bg-purple-50 border-purple-200', text: 'text-purple-700', active: 'bg-purple-500' },
    green: { bg: 'bg-green-50 border-green-200', text: 'text-green-700', active: 'bg-green-500' },
  }[color];

  return (
    <label className={`
      flex items-center gap-3 p-3 rounded-lg border cursor-pointer transition-all
      ${checked ? colorClasses.bg : 'bg-white border-slate-200 hover:border-slate-300'}
    `}>
      <div className={`
        p-2 rounded-lg transition-colors
        ${checked ? `${colorClasses.active} text-white` : 'bg-slate-100 text-slate-500'}
      `}>
        <Icon size={16} />
      </div>
      <div className="flex-1">
        <p className={`text-sm font-medium ${checked ? colorClasses.text : 'text-slate-700'}`}>
          {label}
        </p>
        {description && <p className="text-xs text-slate-500">{description}</p>}
      </div>
      <div className={`
        w-10 h-5 rounded-full transition-colors relative
        ${checked ? colorClasses.active : 'bg-slate-300'}
      `}>
        <div className={`
          absolute top-0.5 w-4 h-4 bg-white rounded-full shadow-sm transition-transform
          ${checked ? 'translate-x-5' : 'translate-x-0.5'}
        `} />
      </div>
      <input type="checkbox" checked={checked} onChange={onChange} className="hidden" />
    </label>
  );
};

const FormField: React.FC<{
  label: string;
  required?: boolean;
  hint?: string;
  children: React.ReactNode;
}> = ({ label, required, hint, children }) => (
  <div className="space-y-1.5">
    <label className="flex items-center gap-1 text-sm font-medium text-slate-700">
      {label}
      {required && <span className="text-red-500">*</span>}
    </label>
    {children}
    {hint && <p className="text-xs text-slate-500 flex items-center gap-1"><Info size={12} /> {hint}</p>}
  </div>
);

// ============================================================================
// Main Component
// ============================================================================

export const AIModal: React.FC<AIModalProps> = ({ isOpen, onClose, onGenerated, currentPageType, dataSources }) => {
  // State
  const [activeCategory, setActiveCategory] = useState<CategoryType>('content');
  const [activeType, setActiveType] = useState<GenerationType>('text');
  const [prompt, setPrompt] = useState('');
  const [level, setLevel] = useState('Collège (6ème-3ème)');
  const [qcmCount, setQcmCount] = useState(3);
  const [videoAspectRatio, setVideoAspectRatio] = useState<'16:9' | '9:16'>('16:9');
  
  // Advanced Toggles
  const [useSearch, setUseSearch] = useState(false);
  const [useThinking, setUseThinking] = useState(false);
  const [selectedSourceId, setSelectedSourceId] = useState<string>('');

  // Audio fields
  const [audioMode, setAudioMode] = useState<'direct' | 'ai'>('direct');

  // Cover Page Fields
  const [coverMode, setCoverMode] = useState<'ai' | 'manual'>('ai');
  const [coverTitle, setCoverTitle] = useState('');
  const [coverSubtitle, setCoverSubtitle] = useState('');
  const [coverAuthor, setCoverAuthor] = useState('');
  const [coverDescription, setCoverDescription] = useState('');
  const [manualHtml, setManualHtml] = useState('');

  const [isLoading, setIsLoading] = useState(false);
  const [error, setError] = useState<string | null>(null);

  // Memoized values
  const filteredOptions = useMemo(() => {
    let options = GENERATION_OPTIONS.filter(opt => opt.category === activeCategory);
    if (currentPageType === 'cover') {
      options = options.filter(opt => opt.id === 'cover');
    } else {
      options = options.filter(opt => opt.id !== 'cover');
    }
    return options;
  }, [activeCategory, currentPageType]);

  const selectedOption = useMemo(() => 
    GENERATION_OPTIONS.find(opt => opt.id === activeType),
    [activeType]
  );

  // Effects
  useEffect(() => {
    if (isOpen) {
      setError(null);
      if (currentPageType === 'cover') {
        setActiveType('cover');
        setActiveCategory('advanced');
      } else {
        setActiveType('text');
        setActiveCategory('content');
      }
    }
  }, [isOpen, currentPageType]);

  // Auto-switch category when type changes
  useEffect(() => {
    const option = GENERATION_OPTIONS.find(opt => opt.id === activeType);
    if (option && option.category !== activeCategory) {
      setActiveCategory(option.category);
    }
  }, [activeType]);

  if (!isOpen) return null;

  // Handlers
  const handleGenerate = useCallback(async () => {
    setError(null);
    
    if (activeType === 'cover' && coverMode === 'manual') {
      if (!manualHtml.trim()) return;
      onGenerated(manualHtml, 'cover');
      onClose();
      return;
    }

    if (activeType !== 'cover' && !prompt.trim()) return;
    if (activeType === 'cover' && !coverTitle.trim()) return;

    setIsLoading(true);
    
    // Append Data Context if selected
    let finalPrompt = prompt;
    if (selectedSourceId && dataSources) {
      const source = dataSources.find(s => s.id === selectedSourceId);
      if (source) {
        finalPrompt += `\n\n[CONTEXTE DE DONNÉES - ${source.name}]\nVoici les données JSON à utiliser pour cette génération :\n${JSON.stringify(source.data, null, 2)}`;
      }
    }

    try {
      switch (activeType) {
        case 'text': onGenerated(await generateEducationalText(finalPrompt, level, 'standard', { useSearch, useThinking }), 'text', finalPrompt); break;
        case 'definition': onGenerated(await generateEducationalText(finalPrompt, level, 'definition', { useSearch, useThinking }), 'text', finalPrompt); break;
        case 'image': 
          const img = await generateEducationalImage(finalPrompt);
          if (img) onGenerated(img, 'image', finalPrompt);
          else throw new Error("Échec de la génération d'image");
          break;
        case 'texture':
          const texture = await generatePageTexture(finalPrompt);
          if (texture) onGenerated(texture, 'texture', finalPrompt);
          else throw new Error("Échec de la génération de texture");
          break;
        case 'video':
          const video = await generateEducationalVideo(finalPrompt, videoAspectRatio);
          if (video) onGenerated(video, 'video', finalPrompt);
          else throw new Error("Échec de la génération vidéo");
          break;
        case 'audio':
          let textToSay = finalPrompt;
          if (audioMode === 'ai') {
            textToSay = await generateEducationalText(finalPrompt, level, 'standard');
            textToSay = textToSay.replace(/[#*`]/g, '');
          }
          const audioData = await generateSpeech(textToSay);
          if (audioData) onGenerated(audioData, 'audio', finalPrompt);
          else throw new Error("Échec de la synthèse vocale");
          break;
        case 'svg': onGenerated(await generateEducationalSvg(finalPrompt), 'svg', finalPrompt); break;
        case 'app': onGenerated(await generateMiniApp(finalPrompt), 'html', finalPrompt); break;
        case 'qcm': onGenerated(await generateQCM(finalPrompt, level, qcmCount), 'qcm', finalPrompt); break;
        case 'fill_in_the_blanks': onGenerated(await generateFillInTheBlanks(finalPrompt), 'fill_in_the_blanks', finalPrompt); break;
        case 'matching': onGenerated(await generateMatchingExercise(finalPrompt), 'matching', finalPrompt); break;
        case 'timeline': onGenerated(await generateTimeline(finalPrompt), 'timeline', finalPrompt); break;
        case 'flashcards': onGenerated(await generateFlashcards(finalPrompt), 'flashcards', finalPrompt); break;
        case 'true_false': onGenerated(await generateTrueFalse(finalPrompt), 'true_false', finalPrompt); break;
        case 'mind_map': onGenerated(await generateMindMap(finalPrompt), 'mind_map', finalPrompt); break;
        case 'threed_model': onGenerated(await generate3DModel(finalPrompt), 'threed_model', finalPrompt); break;
        case 'connect_dots': onGenerated(await generateConnectDots(finalPrompt), 'connect_dots', finalPrompt); break;
        case 'cover': onGenerated(await generateCoverPage(coverTitle, coverSubtitle, coverAuthor, coverDescription), 'cover', `${coverTitle} ${coverSubtitle} ${coverDescription}`); break;
      }
      setIsLoading(false);
      onClose();
      setPrompt('');
    } catch (e: any) {
      console.error(e);
      setError(e.message || "Une erreur est survenue lors de la génération");
      setIsLoading(false);
    }
  }, [activeType, prompt, coverMode, manualHtml, coverTitle, selectedSourceId, dataSources, level, useSearch, useThinking, audioMode, videoAspectRatio, qcmCount, coverSubtitle, coverAuthor, coverDescription, onGenerated, onClose]);

  const isGenerateDisabled = useMemo(() => {
    if (isLoading) return true;
    if (activeType === 'cover' && coverMode === 'ai' && !coverTitle.trim()) return true;
    if (activeType === 'cover' && coverMode === 'manual' && !manualHtml.trim()) return true;
    if (activeType !== 'cover' && !prompt.trim()) return true;
    return false;
  }, [isLoading, activeType, coverMode, coverTitle, manualHtml, prompt]);

  // Render helpers
  const renderContentOptions = () => {
    if (['text', 'definition', 'qcm', 'audio'].includes(activeType)) {
      return (
        <FormField label="Niveau Scolaire" required>
          <select 
            value={level} 
            onChange={(e) => setLevel(e.target.value)} 
            className="w-full border border-slate-200 rounded-lg px-3 py-2.5 text-sm focus:ring-2 focus:ring-indigo-500 focus:border-indigo-500 outline-none bg-white transition-shadow"
          >
            {EDUCATION_LEVELS.map(lvl => (
              <option key={lvl.value} value={lvl.label}>{lvl.label}</option>
            ))}
          </select>
        </FormField>
      );
    }
    return null;
  };

  const renderAdvancedToggles = () => {
    if (['text', 'definition'].includes(activeType)) {
      return (
        <div className="space-y-2">
          <p className="text-xs font-medium text-slate-500 uppercase tracking-wide">Options avancées</p>
          <div className="grid grid-cols-2 gap-2">
            <ToggleSwitch
              checked={useSearch}
              onChange={() => { setUseSearch(!useSearch); setUseThinking(false); }}
              icon={Globe}
              label="Recherche Web"
              color="blue"
            />
            <ToggleSwitch
              checked={useThinking}
              onChange={() => { setUseThinking(!useThinking); setUseSearch(false); }}
              icon={Brain}
              label="Mode Réflexion"
              color="purple"
            />
          </div>
        </div>
      );
    }
    return null;
  };

  const renderDataSourceSelector = () => {
    if (dataSources && dataSources.length > 0 && activeType !== 'cover') {
      return (
        <div className="p-3 rounded-lg bg-gradient-to-r from-slate-50 to-slate-100 border border-slate-200">
          <div className="flex items-center gap-2 mb-2">
            <Database size={14} className="text-slate-500" />
            <span className="text-xs font-semibold text-slate-600">Source de données</span>
          </div>
          <select 
            value={selectedSourceId} 
            onChange={(e) => setSelectedSourceId(e.target.value)}
            className="w-full border border-slate-200 rounded-lg px-3 py-2 text-sm focus:ring-2 focus:ring-indigo-500 outline-none bg-white"
          >
            <option value="">Aucune (Prompt uniquement)</option>
            {dataSources.map(source => (
              <option key={source.id} value={source.id}>{source.name}</option>
            ))}
          </select>
          <p className="text-[10px] text-slate-400 mt-1.5">
            Les données sélectionnées enrichiront la génération IA.
          </p>
        </div>
      );
    }
    return null;
  };

  const renderTypeSpecificOptions = () => {
    switch (activeType) {
      case 'audio':
        return (
          <div className="flex rounded-lg bg-slate-100 p-1">
            <button 
              onClick={() => setAudioMode('direct')} 
              className={`flex-1 flex items-center justify-center gap-2 py-2 text-sm font-medium rounded-md transition-all ${audioMode === 'direct' ? 'bg-white shadow text-indigo-600' : 'text-slate-500 hover:text-slate-700'}`}
            >
              <Volume2 size={14} /> Texte à lire
            </button>
            <button 
              onClick={() => setAudioMode('ai')} 
              className={`flex-1 flex items-center justify-center gap-2 py-2 text-sm font-medium rounded-md transition-all ${audioMode === 'ai' ? 'bg-white shadow text-indigo-600' : 'text-slate-500 hover:text-slate-700'}`}
            >
              <Sparkles size={14} /> Générer le texte
            </button>
          </div>
        );

      case 'qcm':
        return (
          <FormField label={`Nombre de questions : ${qcmCount}`}>
            <input 
              type="range" 
              min="1" 
              max="10" 
              value={qcmCount} 
              onChange={(e) => setQcmCount(parseInt(e.target.value))} 
              className="w-full accent-indigo-600 h-2 rounded-lg appearance-none bg-slate-200 cursor-pointer"
            />
            <div className="flex justify-between text-xs text-slate-400">
              <span>1</span>
              <span>5</span>
              <span>10</span>
            </div>
          </FormField>
        );

      case 'video':
        return (
          <FormField label="Format Vidéo" hint="Génération via Google Veo - peut prendre quelques minutes">
            <div className="flex gap-2">
              <button 
                onClick={() => setVideoAspectRatio('16:9')} 
                className={`flex-1 py-3 border-2 rounded-lg text-sm font-medium transition-all ${videoAspectRatio === '16:9' ? 'bg-indigo-50 border-indigo-500 text-indigo-600' : 'border-slate-200 hover:border-slate-300'}`}
              >
                <div className="w-10 h-6 bg-current opacity-20 rounded mx-auto mb-1" />
                Paysage (16:9)
              </button>
              <button 
                onClick={() => setVideoAspectRatio('9:16')} 
                className={`flex-1 py-3 border-2 rounded-lg text-sm font-medium transition-all ${videoAspectRatio === '9:16' ? 'bg-indigo-50 border-indigo-500 text-indigo-600' : 'border-slate-200 hover:border-slate-300'}`}
              >
                <div className="w-6 h-10 bg-current opacity-20 rounded mx-auto mb-1" />
                Portrait (9:16)
              </button>
            </div>
          </FormField>
        );

      case 'cover':
        return (
          <div className="space-y-4">
            <div className="flex rounded-lg bg-slate-100 p-1">
              <button 
                onClick={() => setCoverMode('ai')} 
                className={`flex-1 flex items-center justify-center gap-2 py-2 text-sm font-medium rounded-md transition-all ${coverMode === 'ai' ? 'bg-white shadow text-indigo-600' : 'text-slate-500 hover:text-slate-700'}`}
              >
                <Wand2 size={14} /> Génération IA
              </button>
              <button 
                onClick={() => setCoverMode('manual')} 
                className={`flex-1 flex items-center justify-center gap-2 py-2 text-sm font-medium rounded-md transition-all ${coverMode === 'manual' ? 'bg-white shadow text-indigo-600' : 'text-slate-500 hover:text-slate-700'}`}
              >
                <Code size={14} /> HTML Manuel
              </button>
            </div>

            {coverMode === 'ai' ? (
              <div className="space-y-3 animate-in fade-in duration-200">
                <FormField label="Titre du Manuel" required>
                  <input 
                    type="text" 
                    value={coverTitle} 
                    onChange={(e) => setCoverTitle(e.target.value)} 
                    className="w-full border border-slate-200 rounded-lg px-3 py-2.5 text-sm focus:ring-2 focus:ring-indigo-500 outline-none" 
                    placeholder="Ex: Physique-Chimie 3ème" 
                  />
                </FormField>
                <FormField label="Sous-titre / Module">
                  <input 
                    type="text" 
                    value={coverSubtitle} 
                    onChange={(e) => setCoverSubtitle(e.target.value)} 
                    className="w-full border border-slate-200 rounded-lg px-3 py-2.5 text-sm focus:ring-2 focus:ring-indigo-500 outline-none" 
                    placeholder="Ex: La matière" 
                  />
                </FormField>
                <FormField label="Auteur">
                  <input 
                    type="text" 
                    value={coverAuthor} 
                    onChange={(e) => setCoverAuthor(e.target.value)} 
                    className="w-full border border-slate-200 rounded-lg px-3 py-2.5 text-sm focus:ring-2 focus:ring-indigo-500 outline-none" 
                    placeholder="Ex: Jean Dupont" 
                  />
                </FormField>
                <FormField label="Style & Description" hint="Décrivez le style visuel souhaité">
                  <textarea 
                    value={coverDescription} 
                    onChange={(e) => setCoverDescription(e.target.value)} 
                    className="w-full border border-slate-200 rounded-lg px-3 py-2.5 text-sm focus:ring-2 focus:ring-indigo-500 outline-none resize-none" 
                    rows={2} 
                    placeholder="Ex: Style moderne, couleurs vives..." 
                  />
                </FormField>
              </div>
            ) : (
              <div className="animate-in fade-in duration-200">
                <FormField label="Code HTML/CSS">
                  <textarea 
                    value={manualHtml} 
                    onChange={(e) => setManualHtml(e.target.value)} 
                    className="w-full border border-slate-200 rounded-lg px-3 py-2.5 text-xs font-mono h-[200px] focus:ring-2 focus:ring-indigo-500 outline-none resize-none bg-slate-50" 
                    spellCheck={false}
                    placeholder="<div style='...'>"
                  />
                </FormField>
              </div>
            )}
          </div>
        );

      default:
        return null;
    }
  };

  const getPlaceholder = () => {
    switch (activeType) {
      case 'video': return 'Ex: Un système solaire en mouvement, style cinématique...';
      case 'texture': return 'Ex: Papier ancien avec motif géométrique subtil...';
      case 'audio': return audioMode === 'direct' 
        ? 'Entrez le texte à lire par la voix de synthèse...' 
        : 'Ex: Explique les fractions aux élèves de CM2...';
      case 'image': return 'Ex: Un schéma illustrant la photosynthèse...';
      case 'svg': return 'Ex: Diagramme du cycle de l\'eau...';
      case 'qcm': return 'Ex: La révolution française...';
      case 'text': return 'Ex: Explique le théorème de Pythagore...';
      case 'definition': return 'Ex: Définition de la photosynthèse...';
      default: return 'Décrivez ce que vous souhaitez générer...';
    }
  };

  return (
    <div className="fixed inset-0 bg-black/60 flex items-center justify-center z-[100] no-print backdrop-blur-sm">
      <div 
        className="bg-white rounded-2xl w-full max-w-2xl shadow-2xl overflow-hidden flex flex-col max-h-[90vh]"
        style={{ animation: 'slideUp 0.2s ease-out' }}
      >
        {/* Header */}
        <div className="flex justify-between items-center px-6 py-4 border-b border-slate-100 bg-gradient-to-r from-indigo-50 to-purple-50">
          <div className="flex items-center gap-3">
            <div className="p-2 bg-gradient-to-br from-indigo-500 to-purple-500 rounded-xl shadow-lg">
              <Sparkles className="text-white" size={20} />
            </div>
            <div>
              <h2 className="text-lg font-bold text-slate-800">Assistant IA Gemini</h2>
              <p className="text-xs text-slate-500">Génération de contenu pédagogique</p>
            </div>
          </div>
          <button 
            onClick={onClose} 
            className="p-2 text-slate-400 hover:text-slate-600 hover:bg-slate-100 rounded-lg transition-all"
          >
            <X size={20} />
          </button>
        </div>

        {/* Category Tabs */}
        <div className="px-6 py-3 border-b border-slate-100 bg-slate-50/50">
          <div className="flex gap-2">
            {CATEGORIES.map((cat) => (
              <CategoryTab
                key={cat.id}
                category={cat}
                isActive={activeCategory === cat.id}
                onClick={() => setActiveCategory(cat.id)}
              />
            ))}
          </div>
        </div>

        {/* Option Grid */}
        <div className="px-6 py-4 border-b border-slate-100 bg-white">
          <div className="grid grid-cols-3 sm:grid-cols-4 md:grid-cols-5 gap-2">
            {filteredOptions.map((option) => (
              <OptionCard
                key={option.id}
                option={option}
                isSelected={activeType === option.id}
                onClick={() => setActiveType(option.id)}
              />
            ))}
          </div>
          {filteredOptions.length === 0 && (
            <p className="text-center text-slate-500 py-4">Aucune option dans cette catégorie</p>
          )}
        </div>

        {/* Form Area */}
        <div className="flex-1 overflow-y-auto px-6 py-4 space-y-4">
          {/* Error message */}
          {error && (
            <div className="flex items-center gap-2 p-3 bg-red-50 border border-red-200 rounded-lg text-red-700 text-sm">
              <AlertCircle size={16} />
              {error}
            </div>
          )}

          {/* Level Selector */}
          {renderContentOptions()}

          {/* Advanced Toggles */}
          {renderAdvancedToggles()}

          {/* Data Source */}
          {renderDataSourceSelector()}

          {/* Type Specific Options */}
          {renderTypeSpecificOptions()}

          {/* Prompt Input - Only for non-cover types */}
          {activeType !== 'cover' && (
            <FormField label="Description du contenu" required>
              <textarea 
                value={prompt} 
                onChange={(e) => setPrompt(e.target.value)} 
                placeholder={getPlaceholder()}
                className="w-full border border-slate-200 rounded-lg px-4 py-3 text-sm focus:ring-2 focus:ring-indigo-500 outline-none resize-none min-h-[100px] transition-shadow"
              />
            </FormField>
          )}
        </div>

        {/* Footer */}
        <div className="px-6 py-4 border-t border-slate-100 bg-slate-50/50">
          <div className="flex items-center justify-between">
            <div className="flex items-center gap-2 text-xs text-slate-500">
              {selectedOption && (
                <>
                  <selectedOption.icon size={14} />
                  <span>{selectedOption.label}</span>
                  {selectedOption.badge && (
                    <span className="px-1.5 py-0.5 bg-purple-100 text-purple-700 rounded-full text-[10px] font-bold">
                      {selectedOption.badge}
                    </span>
                  )}
                </>
              )}
            </div>
            <div className="flex gap-2">
              <button
                onClick={onClose}
                disabled={isLoading}
                className="px-4 py-2.5 text-sm font-medium text-slate-600 hover:bg-slate-100 rounded-lg transition-colors disabled:opacity-50"
              >
                Annuler
              </button>
              <button 
                onClick={handleGenerate}
                disabled={isGenerateDisabled}
                className="flex items-center gap-2 px-5 py-2.5 bg-gradient-to-r from-indigo-600 to-purple-600 hover:from-indigo-700 hover:to-purple-700 text-white font-medium rounded-lg transition-all shadow-lg shadow-indigo-200 disabled:opacity-50 disabled:cursor-not-allowed disabled:shadow-none"
              >
                {isLoading ? (
                  <>
                    <Loader2 className="animate-spin" size={16} />
                    <span>Génération...</span>
                  </>
                ) : (
                  <>
                    <Wand2 size={16} />
                    <span>Générer</span>
                    <ChevronRight size={14} />
                  </>
                )}
              </button>
            </div>
          </div>
        </div>
      </div>
    </div>
  );
};
