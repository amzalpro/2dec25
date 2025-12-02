// ============================================
// Onboarding Tour Component
// Interactive tutorial for new users
// ============================================

import React, { useState, useEffect, useCallback } from 'react';
import { X, ChevronLeft, ChevronRight, Sparkles, Layers, FileText, Palette, Download, Settings, CheckCircle, Play, BookOpen } from 'lucide-react';

interface TourStep {
    id: string;
    target?: string; // CSS selector for highlight
    title: string;
    content: string;
    icon: React.ReactNode;
    position: 'center' | 'top' | 'bottom' | 'left' | 'right';
    action?: string;
}

const TOUR_STEPS: TourStep[] = [
    {
        id: 'welcome',
        title: 'Bienvenue dans EduBook Pro ! 🎉',
        content: 'Découvrez comment créer des manuels scolaires interactifs et professionnels en quelques minutes.',
        icon: <BookOpen size={32} className="text-indigo-500" />,
        position: 'center'
    },
    {
        id: 'toolbar',
        target: '[data-tour="toolbar"]',
        title: 'La barre d\'outils',
        content: 'Ajoutez des éléments comme du texte, des images, des exercices interactifs et bien plus encore. Utilisez les menus déroulants pour découvrir toutes les options.',
        icon: <Layers size={24} className="text-indigo-500" />,
        position: 'bottom'
    },
    {
        id: 'canvas',
        target: '[data-tour="canvas"]',
        title: 'L\'espace de travail',
        content: 'C\'est ici que vous construisez vos pages. Glissez-déposez les éléments, redimensionnez-les et positionnez-les librement.',
        icon: <FileText size={24} className="text-indigo-500" />,
        position: 'center'
    },
    {
        id: 'ai',
        target: '[data-tour="ai-button"]',
        title: 'L\'Assistant IA ✨',
        content: 'Générez automatiquement du contenu éducatif : textes, images, QCM, exercices... L\'IA adapte le contenu au niveau scolaire sélectionné.',
        icon: <Sparkles size={24} className="text-indigo-500" />,
        position: 'bottom'
    },
    {
        id: 'themes',
        target: '[data-tour="themes"]',
        title: 'Thèmes et Personnalisation',
        content: 'Choisissez parmi 10 thèmes visuels pour personnaliser l\'apparence de vos exercices et titres. Chaque thème offre une ambiance unique.',
        icon: <Palette size={24} className="text-indigo-500" />,
        position: 'bottom'
    },
    {
        id: 'pages',
        target: '[data-tour="pages"]',
        title: 'Navigation des Pages',
        content: 'Naviguez entre les pages de votre manuel. Ajoutez, dupliquez ou supprimez des pages selon vos besoins.',
        icon: <Layers size={24} className="text-indigo-500" />,
        position: 'left'
    },
    {
        id: 'export',
        target: '[data-tour="export"]',
        title: 'Export et Partage',
        content: 'Exportez votre manuel en PDF, en flipbook HTML interactif ou au format SCORM pour les plateformes LMS.',
        icon: <Download size={24} className="text-indigo-500" />,
        position: 'bottom'
    },
    {
        id: 'settings',
        target: '[data-tour="settings"]',
        title: 'Paramètres',
        content: 'Configurez votre clé API Gemini, les préférences par défaut et personnalisez les templates d\'éléments.',
        icon: <Settings size={24} className="text-indigo-500" />,
        position: 'bottom'
    },
    {
        id: 'finish',
        title: 'Prêt à créer ! 🚀',
        content: 'Vous connaissez maintenant les bases. N\'hésitez pas à explorer et à expérimenter. Utilisez ⌘K ou Ctrl+K pour ouvrir la palette de commandes.',
        icon: <CheckCircle size={32} className="text-emerald-500" />,
        position: 'center'
    }
];

interface OnboardingTourProps {
    isOpen: boolean;
    onClose: () => void;
    onComplete: () => void;
}

export const OnboardingTour: React.FC<OnboardingTourProps> = ({
    isOpen,
    onClose,
    onComplete
}) => {
    const [currentStep, setCurrentStep] = useState(0);
    const [highlightRect, setHighlightRect] = useState<DOMRect | null>(null);

    const step = TOUR_STEPS[currentStep];
    const isFirst = currentStep === 0;
    const isLast = currentStep === TOUR_STEPS.length - 1;
    const progress = ((currentStep + 1) / TOUR_STEPS.length) * 100;

    // Update highlight position
    useEffect(() => {
        if (!isOpen || !step.target) {
            setHighlightRect(null);
            return;
        }

        const element = document.querySelector(step.target);
        if (element) {
            const rect = element.getBoundingClientRect();
            setHighlightRect(rect);
        } else {
            setHighlightRect(null);
        }

        // Re-calculate on resize
        const handleResize = () => {
            const el = document.querySelector(step.target!);
            if (el) setHighlightRect(el.getBoundingClientRect());
        };
        window.addEventListener('resize', handleResize);
        return () => window.removeEventListener('resize', handleResize);
    }, [isOpen, step.target, currentStep]);

    const handleNext = useCallback(() => {
        if (isLast) {
            onComplete();
        } else {
            setCurrentStep(prev => prev + 1);
        }
    }, [isLast, onComplete]);

    const handlePrev = useCallback(() => {
        if (!isFirst) {
            setCurrentStep(prev => prev - 1);
        }
    }, [isFirst]);

    const handleSkip = useCallback(() => {
        onClose();
    }, [onClose]);

    // Keyboard navigation
    useEffect(() => {
        if (!isOpen) return;

        const handleKeyDown = (e: KeyboardEvent) => {
            switch (e.key) {
                case 'ArrowRight':
                case 'Enter':
                    handleNext();
                    break;
                case 'ArrowLeft':
                    handlePrev();
                    break;
                case 'Escape':
                    handleSkip();
                    break;
            }
        };

        window.addEventListener('keydown', handleKeyDown);
        return () => window.removeEventListener('keydown', handleKeyDown);
    }, [isOpen, handleNext, handlePrev, handleSkip]);

    if (!isOpen) return null;

    // Calculate tooltip position
    const getTooltipStyle = (): React.CSSProperties => {
        if (!highlightRect || step.position === 'center') {
            return {
                top: '50%',
                left: '50%',
                transform: 'translate(-50%, -50%)'
            };
        }

        const padding = 20;
        const tooltipWidth = 380;
        const tooltipHeight = 220;

        switch (step.position) {
            case 'bottom':
                return {
                    top: highlightRect.bottom + padding,
                    left: Math.max(padding, Math.min(
                        highlightRect.left + highlightRect.width / 2 - tooltipWidth / 2,
                        window.innerWidth - tooltipWidth - padding
                    ))
                };
            case 'top':
                return {
                    top: highlightRect.top - tooltipHeight - padding,
                    left: Math.max(padding, Math.min(
                        highlightRect.left + highlightRect.width / 2 - tooltipWidth / 2,
                        window.innerWidth - tooltipWidth - padding
                    ))
                };
            case 'left':
                return {
                    top: highlightRect.top + highlightRect.height / 2 - tooltipHeight / 2,
                    left: highlightRect.left - tooltipWidth - padding
                };
            case 'right':
                return {
                    top: highlightRect.top + highlightRect.height / 2 - tooltipHeight / 2,
                    left: highlightRect.right + padding
                };
            default:
                return {
                    top: '50%',
                    left: '50%',
                    transform: 'translate(-50%, -50%)'
                };
        }
    };

    return (
        <div className="fixed inset-0 z-[9999]">
            {/* Overlay with cutout */}
            <div className="absolute inset-0 bg-slate-900/70 backdrop-blur-sm">
                {highlightRect && (
                    <div
                        className="absolute bg-transparent rounded-lg ring-4 ring-indigo-400 ring-offset-4 ring-offset-transparent shadow-2xl shadow-indigo-500/30 transition-all duration-300"
                        style={{
                            top: highlightRect.top - 8,
                            left: highlightRect.left - 8,
                            width: highlightRect.width + 16,
                            height: highlightRect.height + 16,
                            boxShadow: '0 0 0 9999px rgba(15, 23, 42, 0.7)'
                        }}
                    />
                )}
            </div>

            {/* Tooltip Card */}
            <div
                className="absolute bg-white rounded-2xl shadow-2xl overflow-hidden animate-in zoom-in-95 fade-in duration-300"
                style={{
                    ...getTooltipStyle(),
                    width: 380,
                    maxWidth: 'calc(100vw - 40px)'
                }}
            >
                {/* Progress Bar */}
                <div className="h-1 bg-slate-100">
                    <div 
                        className="h-full bg-gradient-to-r from-indigo-500 to-purple-500 transition-all duration-300"
                        style={{ width: `${progress}%` }}
                    />
                </div>

                {/* Content */}
                <div className="p-6">
                    <div className="flex items-start justify-between mb-4">
                        <div className="w-12 h-12 bg-indigo-50 rounded-xl flex items-center justify-center">
                            {step.icon}
                        </div>
                        <button
                            onClick={handleSkip}
                            className="text-slate-400 hover:text-slate-600 p-1 hover:bg-slate-100 rounded-lg transition-colors"
                        >
                            <X size={18} />
                        </button>
                    </div>

                    <h3 className="text-xl font-bold text-slate-800 mb-2">
                        {step.title}
                    </h3>
                    <p className="text-slate-600 text-sm leading-relaxed mb-6">
                        {step.content}
                    </p>

                    {/* Step Indicators */}
                    <div className="flex items-center justify-center gap-1.5 mb-6">
                        {TOUR_STEPS.map((_, idx) => (
                            <button
                                key={idx}
                                onClick={() => setCurrentStep(idx)}
                                className={`w-2 h-2 rounded-full transition-all ${
                                    idx === currentStep
                                        ? 'w-6 bg-indigo-500'
                                        : idx < currentStep
                                            ? 'bg-indigo-300'
                                            : 'bg-slate-200'
                                }`}
                            />
                        ))}
                    </div>

                    {/* Navigation */}
                    <div className="flex items-center justify-between">
                        <button
                            onClick={handleSkip}
                            className="text-sm text-slate-500 hover:text-slate-700 transition-colors"
                        >
                            Passer le tutoriel
                        </button>

                        <div className="flex gap-2">
                            {!isFirst && (
                                <button
                                    onClick={handlePrev}
                                    className="flex items-center gap-1 px-4 py-2 text-slate-600 hover:bg-slate-100 rounded-lg transition-colors"
                                >
                                    <ChevronLeft size={16} />
                                    Précédent
                                </button>
                            )}
                            <button
                                onClick={handleNext}
                                className="flex items-center gap-1 px-5 py-2 bg-indigo-600 text-white rounded-lg hover:bg-indigo-700 transition-colors font-medium"
                            >
                                {isLast ? (
                                    <>
                                        Commencer
                                        <Play size={16} />
                                    </>
                                ) : (
                                    <>
                                        Suivant
                                        <ChevronRight size={16} />
                                    </>
                                )}
                            </button>
                        </div>
                    </div>
                </div>

                {/* Keyboard hint */}
                <div className="px-6 py-3 bg-slate-50 border-t border-slate-100 flex items-center justify-center gap-4 text-xs text-slate-500">
                    <span className="flex items-center gap-1">
                        <kbd className="px-1.5 py-0.5 bg-white border border-slate-200 rounded text-[10px]">←</kbd>
                        <kbd className="px-1.5 py-0.5 bg-white border border-slate-200 rounded text-[10px]">→</kbd>
                        naviguer
                    </span>
                    <span className="flex items-center gap-1">
                        <kbd className="px-1.5 py-0.5 bg-white border border-slate-200 rounded text-[10px]">ESC</kbd>
                        fermer
                    </span>
                </div>
            </div>
        </div>
    );
};

// Hook to manage tour state
export const useTour = () => {
    const [isOpen, setIsOpen] = useState(false);
    const [hasCompleted, setHasCompleted] = useState(() => {
        return localStorage.getItem('edubook_tour_completed') === 'true';
    });

    const startTour = useCallback(() => {
        setIsOpen(true);
    }, []);

    const closeTour = useCallback(() => {
        setIsOpen(false);
    }, []);

    const completeTour = useCallback(() => {
        setIsOpen(false);
        setHasCompleted(true);
        localStorage.setItem('edubook_tour_completed', 'true');
    }, []);

    const resetTour = useCallback(() => {
        setHasCompleted(false);
        localStorage.removeItem('edubook_tour_completed');
    }, []);

    // Auto-start tour for new users
    useEffect(() => {
        if (!hasCompleted) {
            const timer = setTimeout(() => {
                startTour();
            }, 1500);
            return () => clearTimeout(timer);
        }
    }, [hasCompleted, startTour]);

    return {
        isOpen,
        hasCompleted,
        startTour,
        closeTour,
        completeTour,
        resetTour
    };
};
