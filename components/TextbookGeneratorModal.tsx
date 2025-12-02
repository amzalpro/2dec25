
import React, { useState } from 'react';
import { X, Sparkles, Loader2, Book, GraduationCap, Layers, Palette, FileText, CheckCircle2, Sliders, Layout, Percent, CheckSquare, Edit3 } from 'lucide-react';
import { Project } from '../types';
import { generateFullProject, modifyFullProject } from '../services/geminiService';

interface TextbookGeneratorModalProps {
  isOpen: boolean;
  onClose: () => void;
  onProjectGenerated: (project: Project) => void;
  currentProject: Project; // Pass the current project for modification
}

type Mode = 'create' | 'modify';

const CONTENT_OPTIONS = [
    { id: 'intro', label: 'Introduction & Objectifs' },
    { id: 'theory', label: 'Cours Théorique Détailé' },
    { id: 'definitions', label: 'Définitions & Vocabulaire' },
    { id: 'examples', label: 'Exemples Concrets' },
    { id: 'exercises', label: 'Exercices d\'application' },
    { id: 'qcm', label: 'Quiz / QCM' },
    { id: 'summary', label: 'Résumé / Fiche de révision' },
    { id: 'illustration', label: 'Illustrations & Schémas' },
    { id: 'didyouknow', label: 'Le Saviez-vous ?' },
    { id: 'bibliography', label: 'Sources / Pour aller plus loin' }
];

export const TextbookGeneratorModal: React.FC<TextbookGeneratorModalProps> = ({ isOpen, onClose, onProjectGenerated, currentProject }) => {
  const [mode, setMode] = useState<Mode>('create');

  // Basic Info for 'create' mode
  const [title, setTitle] = useState('');
  const [subject, setSubject] = useState('Histoire-Géographie');
  const [level, setLevel] = useState('Collège (4ème)');
  const [topics, setTopics] = useState('');
  
  // Advanced Config for 'create' mode
  const [targetPages, setTargetPages] = useState(4);
  const [pageTolerance, setPageTolerance] = useState(1);
  const [density, setDensity] = useState<'low' | 'medium' | 'high'>('high');
  const [tone, setTone] = useState('Académique & Structuré');
  
  // Content Checklist for 'create' mode
  const [selectedContent, setSelectedContent] = useState<string[]>(['intro', 'theory', 'definitions', 'illustration']);

  // State for 'modify' mode
  const [modificationInstruction, setModificationInstruction] = useState('');

  const [isLoading, setIsLoading] = useState(false);
  const [status, setStatus] = useState<string>('');

  if (!isOpen) return null;

  const toggleContent = (id: string) => {
      setSelectedContent(prev => 
          prev.includes(id) ? prev.filter(c => c !== id) : [...prev, id]
      );
  };

  const handleGenerate = async () => {
    setIsLoading(true);
    
    // Status update callback
    const handleStatusUpdate = (msg: string) => {
        setStatus(msg);
    };

    try {
        let project: Project | null = null;

        if (mode === 'create') {
            if (!title || !subject) {
                alert("Veuillez renseigner le titre et la matière.");
                setIsLoading(false);
                return;
            }
            setStatus("Initialisation de l'architecte pédagogique (Gemini 3 Pro)...");
            
            project = await generateFullProject({
                title,
                subject,
                level,
                topics,
                pageCount: targetPages,
                pageTolerance,
                density,
                tone,
                includedContentTypes: selectedContent.map(id => CONTENT_OPTIONS.find(o => o.id === id)?.label || id),
                onStatusUpdate: handleStatusUpdate
            });
        } else { // mode === 'modify'
            if (!modificationInstruction.trim()) {
                alert("Veuillez saisir des instructions de modification.");
                setIsLoading(false);
                return;
            }
            setStatus("Analyse du manuel actuel et application des modifications (Gemini 3 Pro)...");
            
            project = await modifyFullProject(currentProject, modificationInstruction, handleStatusUpdate);
        }

        if (project) {
            setStatus("Terminé !");
            onProjectGenerated(project);
            onClose();
        } else {
            alert("La génération/modification a échoué. Veuillez réessayer.");
        }
    } catch (e) {
      console.error(e);
      alert("Une erreur technique est survenue.");
    } finally {
      setIsLoading(false);
      setStatus('');
    }
  };

  return (
    <div className="fixed inset-0 bg-slate-900/80 backdrop-blur-sm flex items-center justify-center z-[150] animate-in fade-in duration-200">
      <div className="bg-white rounded-2xl w-full max-w-4xl shadow-2xl overflow-hidden flex flex-col max-h-[90vh]">
        
        {/* Header */}
        <div className="flex justify-between items-center p-5 border-b border-slate-100 bg-gradient-to-r from-indigo-600 to-violet-600 text-white">
          <h2 className="text-xl font-bold flex items-center gap-3">
            <Sparkles size={24} className="text-yellow-300" />
            Générateur de Manuel Scolaire (IA)
          </h2>
          <button onClick={onClose} className="text-white/80 hover:text-white hover:bg-white/20 p-2 rounded-full transition-colors">
            <X size={24} />
          </button>
        </div>

        {/* Mode Selector */}
        <div className="flex bg-slate-100 p-2 border-b border-slate-200">
            <button 
                onClick={() => setMode('create')}
                className={`flex-1 py-2 text-sm rounded-lg font-medium transition-all flex items-center justify-center gap-2 ${mode === 'create' ? 'bg-white shadow text-indigo-700' : 'text-slate-500 hover:text-slate-700 hover:bg-white/50'}`}
            >
                <Book size={16} /> Créer un nouveau manuel
            </button>
            <button 
                onClick={() => setMode('modify')}
                disabled={currentProject.pages.length <= 1} // Disable if no actual content pages
                className={`flex-1 py-2 text-sm rounded-lg font-medium transition-all flex items-center justify-center gap-2 ${mode === 'modify' ? 'bg-white shadow text-indigo-700' : 'text-slate-500 hover:text-slate-700 hover:bg-white/50'} disabled:opacity-50 disabled:cursor-not-allowed`}
            >
                <Edit3 size={16} /> Modifier le manuel actuel
            </button>
        </div>

        <div className="flex flex-1 overflow-hidden">
            {mode === 'create' ? (
                <>
                    {/* Left Column: Core Info */}
                    <div className="w-1/3 bg-slate-50 border-r border-slate-200 p-6 flex flex-col gap-6 overflow-y-auto">
                        <h3 className="text-sm font-bold text-slate-400 uppercase tracking-wider flex items-center gap-2">
                            <Book size={14} /> Informations Générales
                        </h3>

                        <div>
                            <label className="block text-xs font-bold text-slate-700 mb-1">Titre du Manuel *</label>
                            <input 
                                type="text" 
                                value={title} 
                                onChange={(e) => setTitle(e.target.value)} 
                                className="w-full border border-slate-300 rounded-lg px-3 py-2 text-sm focus:ring-2 focus:ring-indigo-500 outline-none"
                                placeholder="Ex: Les Fractions"
                            />
                        </div>

                        <div>
                            <label className="block text-xs font-bold text-slate-700 mb-1">Matière</label>
                            <select value={subject} onChange={(e) => setSubject(e.target.value)} className="w-full border border-slate-300 rounded-lg px-3 py-2 text-sm focus:ring-2 focus:ring-indigo-500 bg-white">
                                <option>Histoire-Géographie</option>
                                <option>Mathématiques</option>
                                <option>Sciences (SVT/Physique)</option>
                                <option>Français / Littérature</option>
                                <option>Langues Vivantes</option>
                                <option>Technologie / Info</option>
                                <option>Économie / Droit</option>
                                <option>Philosophie</option>
                            </select>
                        </div>

                        <div>
                            <label className="block text-xs font-bold text-slate-700 mb-1">Niveau Cible</label>
                            <select value={level} onChange={(e) => setLevel(e.target.value)} className="w-full border border-slate-300 rounded-lg px-3 py-2 text-sm focus:ring-2 focus:ring-indigo-500 bg-white">
                                <option>Primaire (CP-CE2)</option>
                                <option>Primaire (CM1-CM2)</option>
                                <option>Collège (6ème)</option>
                                <option>Collège (5ème)</option>
                                <option>Collège (4ème)</option>
                                <option>Collège (3ème)</option>
                                <option>Lycée (2nde)</option>
                                <option>Lycée (1ère)</option>
                                <option>Lycée (Terminale)</option>
                                <option>Supérieur / Pro</option>
                            </select>
                        </div>

                        <div>
                            <label className="block text-xs font-bold text-slate-700 mb-1">Sujets / Mots-clés</label>
                            <textarea 
                                value={topics} 
                                onChange={(e) => setTopics(e.target.value)} 
                                className="w-full border border-slate-300 rounded-lg px-3 py-2 text-sm focus:ring-2 focus:ring-indigo-500 resize-none"
                                rows={4}
                                placeholder="Points spécifiques à aborder..."
                            />
                        </div>
                    </div>

                    {/* Right Column: Advanced Config */}
                    <div className="flex-1 p-8 flex flex-col gap-8 overflow-y-auto">
                        
                        {/* 1. Dimensions & Constraints */}
                        <div>
                            <h3 className="text-sm font-bold text-slate-800 border-b border-slate-100 pb-2 mb-4 flex items-center gap-2">
                                <Layers size={16} className="text-indigo-600" /> Structure & Volume
                            </h3>
                            <div className="flex gap-8">
                                <div className="flex-1">
                                    <label className="block text-xs font-bold text-slate-600 mb-2">Nombre de pages cible: <span className="text-indigo-600 text-lg">{targetPages}</span></label>
                                    <input 
                                        type="range" min="2" max="20" step="1"
                                        value={targetPages} 
                                        onChange={(e) => setTargetPages(parseInt(e.target.value))} 
                                        className="w-full accent-indigo-600"
                                    />
                                </div>
                                <div className="flex-1">
                                    <label className="block text-xs font-bold text-slate-600 mb-2">Tolérance IA: <span className="text-slate-900">+/- {pageTolerance} pages</span></label>
                                    <input 
                                        type="range" min="0" max="5" step="1"
                                        value={pageTolerance} 
                                        onChange={(e) => setPageTolerance(parseInt(e.target.value))} 
                                        className="w-full accent-slate-400"
                                    />
                                </div>
                            </div>
                        </div>

                        {/* 2. Content Checklist */}
                        <div>
                            <h3 className="text-sm font-bold text-slate-800 border-b border-slate-100 pb-2 mb-4 flex items-center gap-2">
                                <CheckSquare size={16} className="text-indigo-600" /> Contenu à inclure
                            </h3>
                            <div className="grid grid-cols-2 gap-3">
                                {CONTENT_OPTIONS.map((opt) => (
                                    <button
                                        key={opt.id}
                                        onClick={() => toggleContent(opt.id)}
                                        className={`flex items-center gap-2 px-3 py-2 rounded-lg border text-sm transition-all text-left ${selectedContent.includes(opt.id) ? 'bg-indigo-50 border-indigo-200 text-indigo-700 shadow-sm' : 'bg-white border-slate-200 text-slate-600 hover:border-slate-300'}`}
                                    >
                                        <div className={`w-4 h-4 rounded border flex items-center justify-center ${selectedContent.includes(opt.id) ? 'bg-indigo-600 border-indigo-600' : 'bg-white border-slate-300'}`}>
                                            {selectedContent.includes(opt.id) && <CheckCircle2 size={12} className="text-white" />}
                                        </div>
                                        {opt.label}
                                    </button>
                                ))}
                            </div>
                        </div>

                        {/* 3. Style & Layout */}
                        <div>
                            <h3 className="text-sm font-bold text-slate-800 border-b border-slate-100 pb-2 mb-4 flex items-center gap-2">
                                <Palette size={16} className="text-indigo-600" /> Mise en page & Ton
                            </h3>
                            <div className="grid grid-cols-2 gap-6">
                                <div>
                                    <label className="block text-xs font-bold text-slate-600 mb-2">Densité de l'information</label>
                                    <div className="flex bg-slate-100 rounded-lg p-1">
                                        <button onClick={() => setDensity('low')} className={`flex-1 py-1.5 text-xs rounded-md transition-all ${density === 'low' ? 'bg-white shadow text-indigo-600 font-bold' : 'text-slate-500'}`}>Aéré</button>
                                        <button onClick={() => setDensity('medium')} className={`flex-1 py-1.5 text-xs rounded-md transition-all ${density === 'medium' ? 'bg-white shadow text-indigo-600 font-bold' : 'text-slate-500'}`}>Normal</button>
                                        <button onClick={() => setDensity('high')} className={`flex-1 py-1.5 text-xs rounded-md transition-all ${density === 'high' ? 'bg-white shadow text-indigo-600 font-bold' : 'text-slate-500'}`}>Compact</button>
                                    </div>
                                    <p className="text-[10px] text-slate-400 mt-1 italic">
                                        {density === 'high' ? "Optimise tout l'espace disponible (colonnes, encadrés)." : "Laisse plus d'espaces blancs et marges."}
                                    </p>
                                </div>
                                <div>
                                    <label className="block text-xs font-bold text-slate-600 mb-2">Ton & Style</label>
                                    <select value={tone} onChange={(e) => setTone(e.target.value)} className="w-full border border-slate-200 rounded-lg px-2 py-1.5 text-sm bg-white">
                                        <option>Académique & Structuré</option>
                                        <option>Ludique & Illustré</option>
                                        <option>Minimaliste & Épuré</option>
                                        <option>Journalistique / Magazine</option>
                                    </select>
                                </div>
                            </div>
                        </div>

                    </div>
                </>
            ) : ( // Mode 'modify'
                <div className="flex-1 p-8 flex flex-col gap-6 overflow-y-auto animate-in fade-in slide-in-from-right-4 duration-300">
                    <div className="bg-indigo-50 border border-indigo-200 rounded-lg p-4 text-sm text-indigo-800 flex items-start gap-3">
                        <Edit3 size={20} className="flex-shrink-0" />
                        <div>
                            <h3 className="font-bold mb-1">Modification du Manuel Actuel</h3>
                            <p className="text-xs">
                                L'IA (Gemini 3 Pro) va relire votre manuel actuel et appliquer les modifications que vous décrivez.
                                Soyez précis dans vos instructions (ex: "Ajoute un QCM de 5 questions sur la Seconde Guerre Mondiale à la fin du chapitre 2", "Réécris l'introduction de la page 3 dans un ton plus ludique", "Supprime la section sur les volcans de la page 5").
                            </p>
                        </div>
                    </div>

                    <div>
                        <label className="block text-sm font-bold text-slate-700 mb-1">Instructions de modification pour l'IA *</label>
                        <textarea
                            value={modificationInstruction}
                            onChange={(e) => setModificationInstruction(e.target.value)}
                            className="w-full border border-slate-300 rounded-lg px-3 py-2 text-sm focus:ring-2 focus:ring-indigo-500 resize-none min-h-[200px]"
                            rows={8}
                            placeholder="Décrivez les changements que vous souhaitez apporter au manuel actuel..."
                        />
                    </div>

                </div>
            )}
        </div>

        {/* Footer */}
        <div className="p-5 border-t border-slate-200 bg-slate-50 flex justify-between items-center">
             <div className="text-xs text-slate-500 flex flex-col">
                 <span>Modèle: <strong>Gemini 3 Pro</strong> (Thinking Mode)</span>
                 <span>Estimation: ~30-60 secondes</span>
             </div>
             <button 
                onClick={handleGenerate}
                disabled={isLoading || (mode === 'create' && !title) || (mode === 'modify' && !modificationInstruction.trim())}
                className="bg-indigo-600 hover:bg-indigo-700 text-white font-bold py-3 px-8 rounded-xl transition-all shadow-lg shadow-indigo-200 disabled:opacity-50 disabled:cursor-not-allowed flex items-center gap-3"
             >
                {isLoading ? (
                    <>
                        <Loader2 className="animate-spin" size={20} />
                        <span className="flex flex-col items-start text-left leading-tight">
                            <span>{mode === 'create' ? 'Génération en cours...' : 'Modification en cours...'}</span>
                            <span className="text-[10px] font-normal opacity-80">{status}</span>
                        </span>
                    </>
                ) : (
                    <>
                        <Sparkles size={20} />
                        {mode === 'create' ? 'Générer le Manuel Complet' : 'Appliquer les Modifications'}
                    </>
                )}
             </button>
        </div>
      </div>
    </div>
  );
};
