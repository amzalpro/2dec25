import React, { useState } from 'react';
import { AlertCircle, Sparkles, RotateCcw, ChevronRight, Trophy, XCircle, CheckCircle2, HelpCircle } from 'lucide-react';
import { getThemeById, DesignTheme, DEFAULT_THEME_ID } from '../constants';

interface QCMRendererProps {
  jsonContent: string;
  isPrint?: boolean;
  themeId?: string;
}

export const QCMRenderer: React.FC<QCMRendererProps> = ({ jsonContent, isPrint = false, themeId = DEFAULT_THEME_ID }) => {
  const [answers, setAnswers] = useState<Record<number, number | null>>({});
  const [currentStep, setCurrentStep] = useState(0);
  const [showScore, setShowScore] = useState(false);

  const theme = getThemeById(themeId);

  let questions: any[] = [];
  try {
    questions = JSON.parse(jsonContent);
  } catch (e) {
    return (
      <div className="flex items-center justify-center h-full text-red-400 text-xs gap-2 bg-slate-50 rounded-xl border border-dashed border-slate-300">
        <AlertCircle size={16}/> Erreur format QCM
      </div>
    );
  }

  if (!Array.isArray(questions) || questions.length === 0) {
    return (
      <div className="flex items-center justify-center h-full text-slate-400 text-sm italic bg-slate-50 rounded-xl border border-dashed border-slate-300">
        QCM vide
      </div>
    );
  }

  // --- MODE IMPRESSION (Liste statique propre) ---
  if (isPrint) {
    return (
      <div 
        className="flex flex-col h-full p-6 border"
        style={{ 
          fontFamily: theme.typography.bodyFont,
          backgroundColor: theme.colors.surface,
          borderColor: theme.colors.border,
          borderRadius: theme.borderRadius.xl
        }}
      >
        <div 
          className="mb-6 pb-2"
          style={{ borderBottom: `3px solid ${theme.colors.primary}` }}
        >
          <h2 
            className="text-xl font-bold uppercase tracking-wider"
            style={{ 
              fontFamily: theme.typography.headingFont,
              color: theme.colors.text 
            }}
          >
            Quiz d'évaluation
          </h2>
          <p style={{ color: theme.colors.textLight }} className="text-xs">
            Cochez la bonne réponse pour chaque question.
          </p>
        </div>
        {questions.map((q, idx) => (
          <div key={idx} className="mb-6 break-inside-avoid">
            <div className="flex gap-3 mb-3">
              <span 
                className="flex items-center justify-center w-6 h-6 text-white font-bold text-xs rounded-full flex-shrink-0"
                style={{ backgroundColor: theme.colors.primary }}
              >
                {idx + 1}
              </span>
              <h3 
                className="font-bold text-sm leading-snug mt-0.5"
                style={{ 
                  fontFamily: theme.typography.headingFont,
                  color: theme.colors.text 
                }}
              >
                {q.question}
              </h3>
            </div>
            <div className="pl-9 grid grid-cols-1 gap-2">
              {q.options?.map((opt: string, oIdx: number) => (
                <div 
                  key={oIdx} 
                  className="flex items-center gap-3 text-sm p-2 border"
                  style={{ 
                    borderColor: theme.colors.border,
                    borderRadius: theme.borderRadius.md,
                    color: theme.colors.text
                  }}
                >
                  <div 
                    className="w-4 h-4 border-2 rounded flex-shrink-0"
                    style={{ borderColor: theme.colors.primary }}
                  />
                  <span>{opt}</span>
                </div>
              )) || <div className="text-xs text-red-400">Options manquantes</div>}
            </div>
          </div>
        ))}
      </div>
    );
  }

  // --- MODE INTERACTIF (Design App Moderne) ---
  const currentQuestion = questions[currentStep];
  const totalQuestions = questions.length;

  if (!currentQuestion) {
    return <div className="flex items-center justify-center h-full text-red-500 text-xs">Erreur de chargement de la question</div>;
  }

  const handleAnswer = (optionIndex: number) => {
    if (answers[currentStep] !== undefined) return;
    setAnswers(prev => ({...prev, [currentStep]: optionIndex}));
  };

  const calculateScore = () => {
    let correct = 0;
    questions.forEach((q, idx) => {
      if (answers[idx] === q.correctIndex) correct++;
    });
    return correct;
  };

  if (showScore) {
    const score = calculateScore();
    const percentage = Math.round((score / totalQuestions) * 100);
    
    return (
      <div 
        className="flex flex-col items-center justify-center h-full p-8 text-center animate-in fade-in shadow-inner"
        style={{ 
          backgroundColor: theme.colors.surface,
          borderRadius: theme.borderRadius.xl,
          fontFamily: theme.typography.bodyFont
        }}
      >
        <div className="relative mb-6">
          <div 
            className="w-24 h-24 rounded-full flex items-center justify-center border-4 shadow-lg"
            style={{ 
              backgroundColor: percentage >= 50 ? `${theme.colors.success}20` : `${theme.colors.error}20`,
              borderColor: percentage >= 50 ? theme.colors.success : theme.colors.error,
              color: percentage >= 50 ? theme.colors.success : theme.colors.error
            }}
          >
            {percentage === 100 ? <Trophy size={40} /> : <Sparkles size={40} />}
          </div>
          <div 
            className="absolute -bottom-2 -right-2 text-white text-xs font-bold px-2 py-1 rounded-full shadow"
            style={{ backgroundColor: theme.colors.primary }}
          >
            {percentage}%
          </div>
        </div>
        
        <h3 
          className="text-2xl font-bold mb-1"
          style={{ 
            fontFamily: theme.typography.headingFont,
            color: theme.colors.text 
          }}
        >
          {percentage === 100 ? 'Excellent !' : percentage >= 50 ? 'Bien joué !' : 'À revoir'}
        </h3>
        <p style={{ color: theme.colors.textLight }} className="mb-8 font-medium">
          Vous avez obtenu <span style={{ color: theme.colors.primary }} className="font-bold">{score}</span> sur <span style={{ color: theme.colors.text }}>{totalQuestions}</span>
        </p>

        <button 
          onClick={() => {
            setAnswers({});
            setCurrentStep(0);
            setShowScore(false);
          }}
          className="flex items-center gap-2 px-6 py-3 text-white text-sm font-bold transition-all hover:shadow-lg transform hover:-translate-y-0.5"
          style={{ 
            backgroundColor: theme.colors.primary,
            borderRadius: theme.borderRadius.lg,
            boxShadow: theme.shadows.md
          }}
        >
          <RotateCcw size={16} /> Recommencer le Quiz
        </button>
      </div>
    );
  }

  return (
    <div 
      className="flex flex-col h-full overflow-hidden relative group"
      style={{ 
        backgroundColor: `${theme.colors.background}cc`,
        borderRadius: theme.borderRadius.xl,
        fontFamily: theme.typography.bodyFont
      }}
    >
      {/* Background Pattern */}
      <div 
        className="absolute inset-0 opacity-[0.03] pointer-events-none" 
        style={{
          backgroundImage: `radial-gradient(${theme.colors.primary} 1px, transparent 1px)`, 
          backgroundSize: '16px 16px'
        }}
      />

      {/* Header / Progress */}
      <div className="flex flex-col px-6 pt-5 pb-2 z-10">
        <div className="flex justify-between items-end mb-2">
          <span 
            className="text-[10px] font-bold uppercase tracking-widest px-2 py-1 rounded shadow-sm border"
            style={{ 
              color: theme.colors.primary,
              backgroundColor: `${theme.colors.primary}10`,
              borderColor: `${theme.colors.primary}30`
            }}
          >
            Question {currentStep + 1} / {totalQuestions}
          </span>
          <HelpCircle size={16} style={{ color: theme.colors.border }} />
        </div>
        
        {/* Progress Bar */}
        <div 
          className="h-1.5 w-full rounded-full overflow-hidden flex"
          style={{ backgroundColor: theme.colors.border }}
        >
          {questions.map((_, i) => {
            let color = theme.colors.border;
            if (i < currentStep) {
              color = answers[i] === questions[i].correctIndex ? theme.colors.success : theme.colors.error;
            } else if (i === currentStep) {
              color = theme.colors.primary;
            }
            
            return (
              <div 
                key={i} 
                className="h-full flex-1 border-r border-white/50 last:border-0 transition-all duration-500"
                style={{ backgroundColor: color }}
              />
            );
          })}
        </div>
      </div>

      {/* Content Card */}
      <div className="flex-1 px-6 py-2 overflow-y-auto flex flex-col justify-center z-10">
        <div 
          className="p-5 mb-4 border"
          style={{ 
            backgroundColor: theme.colors.surface,
            borderColor: theme.colors.border,
            borderRadius: theme.borderRadius.xl,
            boxShadow: theme.shadows.sm
          }}
        >
          <h3 
            className="text-lg font-bold leading-snug"
            style={{ 
              fontFamily: theme.typography.headingFont,
              color: theme.colors.text 
            }}
          >
            {currentQuestion.question}
          </h3>
        </div>
        
        <div className="flex flex-col gap-2.5">
          {currentQuestion.options ? currentQuestion.options.map((opt: string, idx: number) => {
            const isSelected = answers[currentStep] === idx;
            const isAnswered = answers[currentStep] !== undefined;
            const isCorrect = idx === currentQuestion.correctIndex;
            
            let bgColor = theme.colors.surface;
            let borderColor = theme.colors.border;
            let textColor = theme.colors.text;
            let icon = null;

            if (isAnswered) {
              if (isCorrect) {
                bgColor = `${theme.colors.success}15`;
                borderColor = theme.colors.success;
                textColor = theme.colors.success;
                icon = <CheckCircle2 size={18} style={{ color: theme.colors.success }} />;
              } else if (isSelected) {
                bgColor = `${theme.colors.error}15`;
                borderColor = theme.colors.error;
                textColor = theme.colors.error;
                icon = <XCircle size={18} style={{ color: theme.colors.error }} />;
              } else {
                bgColor = theme.colors.background;
                borderColor = theme.colors.border;
                textColor = theme.colors.textLight;
              }
            } else if (isSelected) {
              bgColor = `${theme.colors.primary}10`;
              borderColor = theme.colors.primary;
              textColor = theme.colors.primary;
            }

            return (
              <button
                key={idx}
                onClick={() => handleAnswer(idx)}
                disabled={isAnswered}
                className="relative text-left p-3.5 border-2 transition-all duration-200 text-sm font-medium flex items-center justify-between group"
                style={{ 
                  backgroundColor: bgColor,
                  borderColor: borderColor,
                  color: textColor,
                  borderRadius: theme.borderRadius.lg,
                  opacity: isAnswered && !isCorrect && !isSelected ? 0.6 : 1
                }}
              >
                <span className="pr-6">{opt}</span>
                {icon ? icon : (
                  <div 
                    className="w-4 h-4 rounded-full border-2 transition-colors"
                    style={{ 
                      borderColor: isSelected ? theme.colors.primary : theme.colors.border,
                      backgroundColor: isSelected ? theme.colors.primary : 'transparent'
                    }}
                  />
                )}
              </button>
            );
          }) : (
            <div 
              className="text-center text-xs p-4 border rounded"
              style={{ 
                color: theme.colors.error,
                borderColor: theme.colors.error,
                backgroundColor: `${theme.colors.error}10`
              }}
            >
              Erreur : Aucune option disponible pour cette question.
            </div>
          )}
        </div>
      </div>

      {/* Footer Navigation */}
      <div 
        className="p-4 border-t flex justify-end items-center z-10"
        style={{ 
          borderColor: `${theme.colors.border}60`,
          backgroundColor: `${theme.colors.surface}80`,
          backdropFilter: 'blur(8px)'
        }}
      >
        <button 
          onClick={() => {
            if (currentStep < totalQuestions - 1) setCurrentStep(prev => prev + 1);
            else setShowScore(true);
          }}
          disabled={answers[currentStep] === undefined}
          className="flex items-center gap-2 px-5 py-2.5 text-white text-sm font-bold transition-all disabled:opacity-50 disabled:transform-none"
          style={{ 
            backgroundColor: theme.colors.primary,
            borderRadius: theme.borderRadius.md,
            boxShadow: answers[currentStep] !== undefined ? theme.shadows.lg : 'none'
          }}
        >
          {currentStep === totalQuestions - 1 ? 'Voir Résultats' : 'Suivant'} 
          <ChevronRight size={16} />
        </button>
      </div>
    </div>
  );
};