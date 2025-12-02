
import React, { useState, useRef, useCallback, useEffect, useMemo } from 'react';
import { Toolbar } from './components/Toolbar';
import { PropertiesPanel } from './components/PropertiesPanel';
import { AIModal } from './components/AIModal';
import { PageNavigator } from './components/PageNavigator';
import { SourceViewModal } from './components/SourceViewModal';
import { PreviewModal } from './components/PreviewModal';
import { SettingsModal } from './components/SettingsModal'; 
import { GoogleDriveModal } from './components/GoogleDriveModal';
import { DataModal } from './components/DataModal';
import { LoadProjectModal } from './components/LoadProjectModal';
import { TextbookGeneratorModal } from './components/TextbookGeneratorModal';
import { PageElement, ElementType, Page, PageType, AppSettings, ElementStyle, Project, DataSource, AlignmentGuide } from './types';
import { ElementRenderer } from './components/ElementRenderer';
import { v4 as uuidv4 } from 'uuid';
import { generateFlipbookHtml } from './services/exportService';
import { Copy, Trash2, Layers, Lock, Unlock, ArrowUp, ArrowDown } from 'lucide-react';
import { 
    generateEducationalImage, generateEducationalSvg, generateQCM, generate3DModel, 
    generateTimeline, generateMindMap, generateConnectDots, generateFillInTheBlanks, 
    generateMatchingExercise, generateFlashcards, generateTrueFalse, generateMiniApp, 
    generateSpeech, analyzeAndImproveText, generateEducationalText 
} from './services/geminiService';

const A4_WIDTH_PX = 794; 
const A4_HEIGHT_PX = 1123;
const GRID_SIZE = 10; // Finer grid for pro feel
const SNAP_THRESHOLD = 5;
const MAX_TOC_ITEMS = 22;

const DEFAULT_TEMPLATES = {
    [ElementType.SEQUENCE_TITLE]: `<div style="width: 100%; height: 100%; position: relative; overflow: hidden; display: flex; flex-direction: column; justify-content: start; padding-top: 16px;">
    <svg viewBox="0 0 100 100" preserveAspectRatio="none" style="position: absolute; inset: 0; width: 100%; height: 100%;">
        <path d="M0 0 L100 0 L100 85 Q50 100 0 85 Z" fill="{{backgroundColor}}" />
    </svg>
    <div style="position: relative; z-index: 10; padding: 0 40px; display: flex; flex-direction: column; align-items: center; text-align: center; width: 100%;">
        <span style="font-size: 10px; opacity: 0.8; font-family: monospace; text-transform: uppercase; letter-spacing: 0.2em; margin-bottom: 4px; color: {{color}};">Module Éducatif</span>
        <h1 style="font-size: 30px; font-weight: bold; text-transform: uppercase; letter-spacing: 0.05em; margin: 0; color: {{color}}; font-family: {{fontFamily}};">{{content}}</h1>
    </div>
</div>`,
    [ElementType.PART_TITLE]: `<div style="width: 100%; height: 100%; display: flex; align-items: center; padding-left: 24px; position: relative; overflow: hidden; background-color: {{backgroundColor}}; border-left: 4px solid {{borderColor}};">
    <div style="position: absolute; inset: 0; background: linear-gradient(to right, #ffffff, transparent); opacity: 0.5;"></div>
    <h2 style="font-size: 20px; font-weight: bold; text-transform: uppercase; font-family: {{fontFamily}}; margin: 0; position: relative; z-index: 10; color: {{color}};">
        {{content}}
    </h2>
    <div style="position: absolute; bottom: 0; left: 0; width: 100%; height: 1px; background-color: #e2e8f0;"></div>
</div>`,
    [ElementType.H3_TITLE]: `<div style="width: 100%; height: 100%; display: flex; align-items: flex-end; padding-bottom: 8px; border-bottom: 2px solid #e2e8f0;">
    <h3 style="font-size: 18px; font-weight: bold; margin: 0; color: {{color}}; font-family: {{fontFamily}};">
        {{content}}
    </h3>
</div>`
};

const DEFAULT_SETTINGS: AppSettings = {
    defaultPage: {
        backgroundColor: '#ffffff',
        background: 'none'
    },
    elementDefaults: {
        [ElementType.TEXT]: { fontSize: 16, color: '#000000', fontFamily: 'Inter', backgroundColor: 'transparent' },
        [ElementType.SHAPE]: { backgroundColor: '#cbd5e1', borderWidth: 0, borderRadius: 0 },
        [ElementType.SECTION]: { borderRadius: 12, borderWidth: 2, borderColor: '#cbd5e1', backgroundColor: 'transparent' },
        [ElementType.AUDIO]: { backgroundColor: '#ffffff', borderRadius: 12, borderWidth: 1, borderColor: '#e2e8f0', boxShadow: '0 1px 3px 0 rgb(0 0 0 / 0.1)' },
        [ElementType.SEQUENCE_TITLE]: { color: '#ffffff', backgroundColor: '#4f46e5', fontFamily: 'Inter' },
        [ElementType.PART_TITLE]: { color: '#1e293b', backgroundColor: '#f8fafc', borderColor: '#4f46e5', fontFamily: 'Inter' },
        [ElementType.H3_TITLE]: { color: '#334155', fontFamily: 'Inter', fontSize: 18, fontWeight: 'bold' },
        [ElementType.H4_TITLE]: { color: '#475569', fontFamily: 'Inter', fontSize: 16, fontWeight: 'bold' },
        [ElementType.TOC]: { backgroundColor: '#ffffff' },
        [ElementType.QCM]: { backgroundColor: 'transparent' },
        [ElementType.TRUE_FALSE]: { backgroundColor: 'transparent' },
        [ElementType.FILL_IN_THE_BLANKS]: { backgroundColor: 'transparent' },
        [ElementType.MATCHING]: { backgroundColor: 'transparent' },
        [ElementType.FLASHCARDS]: { backgroundColor: 'transparent' },
        [ElementType.TIMELINE]: { backgroundColor: 'transparent' },
        [ElementType.MIND_MAP]: { backgroundColor: 'transparent', borderWidth: 1, borderColor: '#e2e8f0', borderRadius: 12 },
        [ElementType.THREED_MODEL]: { backgroundColor: 'transparent', borderRadius: 12 },
        [ElementType.CONNECT_DOTS]: { backgroundColor: 'transparent' },
        [ElementType.HTML]: { backgroundColor: 'transparent' },
        [ElementType.SVG]: { backgroundColor: 'transparent' }
    },
    customTemplates: DEFAULT_TEMPLATES
};

const Toast: React.FC<{ message: string, type?: 'success' | 'error' | 'info', onClose: () => void }> = ({ message, type = 'info', onClose }) => {
    useEffect(() => {
        const timer = setTimeout(onClose, 3000);
        return () => clearTimeout(timer);
    }, [onClose]);

    const bg = type === 'success' ? 'bg-green-600' : type === 'error' ? 'bg-red-600' : 'bg-slate-800';

    return (
        <div className={`fixed bottom-12 right-4 ${bg} text-white px-4 py-2 rounded-lg shadow-lg z-[100] text-sm animate-in slide-in-from-bottom-5 fade-in duration-300 flex items-center gap-2`}>
            {message}
        </div>
    );
};

const ContextMenu: React.FC<{ 
    x: number; 
    y: number; 
    visible: boolean;
    onClose: () => void; 
    onAction: (action: string) => void; 
    hasSelection: boolean 
}> = ({ x, y, visible, onClose, onAction, hasSelection }) => {
    useEffect(() => {
        if (!visible) return;
        const handleClick = () => onClose();
        window.addEventListener('click', handleClick);
        return () => window.removeEventListener('click', handleClick);
    }, [visible, onClose]);

    if (!visible || !hasSelection) return null;

    return (
        <div 
            className="fixed z-[9999] bg-white rounded-lg shadow-xl border border-slate-200 py-1 min-w-[180px] animate-in fade-in zoom-in-95 duration-100"
            style={{ top: y, left: x }}
            onContextMenu={(e) => e.preventDefault()}
        >
            <button onClick={() => onAction('copy')} className="w-full text-left px-4 py-2 text-sm text-slate-700 hover:bg-slate-50 flex items-center gap-2"><Copy size={14} /> Copier</button>
            <button onClick={() => onAction('paste')} className="w-full text-left px-4 py-2 text-sm text-slate-700 hover:bg-slate-50 flex items-center gap-2">Coller</button>
            <div className="h-px bg-slate-100 my-1" />
            <button onClick={() => onAction('front')} className="w-full text-left px-4 py-2 text-sm text-slate-700 hover:bg-slate-50 flex items-center gap-2"><ArrowUp size={14} /> Premier plan</button>
            <button onClick={() => onAction('back')} className="w-full text-left px-4 py-2 text-sm text-slate-700 hover:bg-slate-50 flex items-center gap-2"><ArrowDown size={14} /> Arrière plan</button>
            <div className="h-px bg-slate-100 my-1" />
            <button onClick={() => onAction('lock')} className="w-full text-left px-4 py-2 text-sm text-slate-700 hover:bg-slate-50 flex items-center gap-2"><Lock size={14} /> Verrouiller</button>
            <button onClick={() => onAction('unlock')} className="w-full text-left px-4 py-2 text-sm text-slate-700 hover:bg-slate-50 flex items-center gap-2"><Unlock size={14} /> Déverrouiller</button>
            <div className="h-px bg-slate-100 my-1" />
            <button onClick={() => onAction('delete')} className="w-full text-left px-4 py-2 text-sm text-red-600 hover:bg-red-50 flex items-center gap-2"><Trash2 size={14} /> Supprimer</button>
        </div>
    );
};

const App: React.FC = () => {
  const [settings, setSettings] = useState<AppSettings>(() => {
      const saved = localStorage.getItem('appSettings_v4');
      return saved ? { ...DEFAULT_SETTINGS, ...JSON.parse(saved) } : DEFAULT_SETTINGS;
  });

  useEffect(() => {
      localStorage.setItem('appSettings_v4', JSON.stringify(settings));
  }, [settings]);

  const [initialPages] = useState(() => {
      const cover: Page = { id: uuidv4(), type: 'cover', elements: [] };
      const white: Page = { id: uuidv4(), type: 'white', elements: [] };
      const summary: Page = { 
          id: uuidv4(), 
          type: 'summary', 
          elements: [{
              id: uuidv4(),
              type: ElementType.TOC,
              x: 40, y: 40,
              width: A4_WIDTH_PX - 80,
              height: 1043,
              content: '',
              style: { zIndex: 1, backgroundColor: 'transparent', borderWidth: 0, borderColor: 'transparent', boxShadow: 'none' }
          }] 
      };
      const standard: Page = { 
          id: uuidv4(), 
          type: 'standard', 
          elements: [], 
          backgroundColor: settings.defaultPage.backgroundColor,
          background: settings.defaultPage.background 
      };
      const back: Page = { id: uuidv4(), type: 'back_cover', elements: [] };
      return [cover, white, summary, standard, back];
  });

  const [pages, setPages] = useState<Page[]>(initialPages);
  const [currentPageId, setCurrentPageId] = useState<string>(initialPages[0].id);
  const [showGrid, setShowGrid] = useState(false);
  const [dataSources, setDataSources] = useState<DataSource[]>([]);
  const [backgroundHistory, setBackgroundHistory] = useState<string[]>([]);

  const [history, setHistory] = useState<Page[][]>([initialPages]);
  const [historyIndex, setHistoryIndex] = useState(0);

  // FIX: Initialize selectedIds as a Set<string>
  const [selectedIds, setSelectedIds] = useState<Set<string>>(new Set());
  const [clipboard, setClipboard] = useState<PageElement[] | null>(null);
  const [interactingId, setInteractingId] = useState<string | null>(null);

  // Modals state
  const [isAIModalOpen, setIsAIModalOpen] = useState(false);
  const [isSourceModalOpen, setIsSourceModalOpen] = useState(false);
  const [isPreviewModalOpen, setIsPreviewModalOpen] = useState(false);
  const [isSettingsModalOpen, setIsSettingsModalOpen] = useState(false);
  const [isDriveModalOpen, setIsDriveModalOpen] = useState(false);
  const [isDataModalOpen, setIsDataModalOpen] = useState(false);
  const [isLoadProjectModalOpen, setIsLoadProjectModalOpen] = useState(false);
  const [isTextbookModalOpen, setIsTextbookModalOpen] = useState(false);
  
  // UI Interaction state
  const [toast, setToast] = useState<{msg: string, type: 'success' | 'error' | 'info'} | null>(null);
  const [isPrinting, setIsPrinting] = useState(false); 
  const [isNativePrinting, setIsNativePrinting] = useState(false);
  const [targetSectionId, setTargetSectionId] = useState<string | null>(null);
  const [guides, setGuides] = useState<AlignmentGuide[]>([]);
  const [contextMenu, setContextMenu] = useState<{ x: number, y: number, visible: boolean } | null>(null);

  const [resizeState, setResizeState] = useState<{
      isResizing: boolean;
      direction: string | null;
      startX: number;
      startY: number;
      initialX: number;
      initialY: number;
      initialWidth: number;
      initialHeight: number;
      elementId: string | null;
  }>({
      isResizing: false,
      direction: null,
      startX: 0,
      startY: 0,
      initialX: 0,
      initialY: 0,
      initialWidth: 0,
      initialHeight: 0,
      elementId: null
  });

  const [dragInfo, setDragInfo] = useState<{ startX: number, startY: number, initialPos: {id: string, x: number, y: number}[] } | null>(null);
  const [zoomLevel, setZoomLevel] = useState(1);
  const pageRefs = useRef<{[key: string]: HTMLDivElement | null}>({});

  const canvasRef = useRef<HTMLDivElement>(null);
  const printContainerRef = useRef<HTMLDivElement>(null);

  const showToast = (msg: string, type: 'success' | 'error' | 'info' = 'info') => setToast({ msg, type });
  
  const getCurrentPage = () => (pages || []).find(p => p.id === currentPageId) || (pages || [])[0];
  const currentPage = getCurrentPage();
  const currentElements = currentPage?.elements || [];

  const snapToGrid = (value: number) => showGrid ? Math.round(value / GRID_SIZE) * GRID_SIZE : value;

  const resolveCollisions = (elements: PageElement[]): PageElement[] => {
      // Simplified collision logic - prioritized dragging position over auto-layout to prevent fighting the user
      return elements;
  };

  const applyGravity = (elements: PageElement[]): PageElement[] => {
      // Classic gravity for auto-layout (Delete/Reflow)
      const sorted = [...elements].sort((a, b) => a.y - b.y);
      const GAP = 20;
      const MARGIN_TOP = 40;
      const processed: PageElement[] = [];

      for (const el of sorted) {
          if (el.style.locked) { processed.push(el); continue; }

          if (el.type === ElementType.SEQUENCE_TITLE) {
              processed.push({ ...el, y: 0, x: 0 }); 
              continue;
          }

          let newY = MARGIN_TOP;
          
          const seqTitle = elements.find(e => e.type === ElementType.SEQUENCE_TITLE);
          if (seqTitle) {
              newY = Math.max(newY, seqTitle.height + GAP);
          }

          for (const placed of processed) {
              const isHorizontallyOverlapping = 
                  (el.x < placed.x + placed.width) && 
                  (el.x + el.width > placed.x);
              
              if (isHorizontallyOverlapping) {
                  newY = Math.max(newY, placed.y + placed.height + GAP);
              }
          }
          // Only move up, never push down unexpectedly
          if (newY < el.y) {
              processed.push({ ...el, y: newY });
          } else {
              processed.push(el);
          }
      }
      return processed;
  };

  const findSmartPosition = (elements: PageElement[], width: number, height: number, defaultX: number = 40): { x: number, y: number } | null => {
      const MARGIN_TOP = 40;
      const MARGIN_BOTTOM = 40;
      const GAP = 20;
      const MAX_Y = A4_HEIGHT_PX - MARGIN_BOTTOM;

      const lowestPoint = elements.length > 0 ? Math.max(...elements.map(e => e.y + e.height)) : MARGIN_TOP;
      const targetY = elements.length > 0 ? lowestPoint + GAP : MARGIN_TOP;

      if (targetY + height <= MAX_Y) {
          return { x: defaultX, y: targetY };
      }
      return null;
  };

  const saveToHistory = useCallback((newPages: Page[]) => {
      const newHistory = history.slice(0, historyIndex + 1);
      newHistory.push(newPages);
      if (newHistory.length > 50) newHistory.shift();
      setHistory(newHistory);
      setHistoryIndex(newHistory.length - 1);
      setPages(newPages);
  }, [history, historyIndex]);

  const handleUndo = () => {
      if (historyIndex > 0) {
          setHistoryIndex(historyIndex - 1);
          setPages(history[historyIndex - 1]);
      }
  };

  const handleRedo = () => {
      if (historyIndex < history.length - 1) {
          setHistoryIndex(historyIndex + 1);
          setPages(history[historyIndex + 1]);
      }
  };

  const updatePages = (newPages: Page[]) => {
      saveToHistory(newPages);
  };

  // --- ACTIONS ---

  const handleCopy = () => {
     if(selectedIds.size > 0) { 
         setClipboard(currentElements.filter(el => selectedIds.has(el.id))); 
         showToast("Copié !", "success"); 
     }
  };

  const handlePaste = () => {
      if(clipboard) {
          const newElements = clipboard.map(el => ({ ...el, id: uuidv4(), x: el.x + 20, y: el.y + 20 }));
          newElements.forEach(el => { 
              if(el.x+el.width > A4_WIDTH_PX) el.x = A4_WIDTH_PX - el.width; 
              if(el.y+el.height > A4_HEIGHT_PX) el.y = A4_HEIGHT_PX - el.height; 
          });
          const updatedPageElements = [...currentElements, ...newElements];
          const newPages = pages.map(p => p.id === currentPageId ? { ...p, elements: updatedPageElements } : p);
          updatePages(newPages);
          setSelectedIds(new Set(newElements.map(el => el.id)));
          showToast("Collé !", "success");
      }
  };

  const handleDelete = () => {
      if (selectedIds.size > 0) {
            const newPages = pages.map(p => {
                if (p.id === currentPageId) {
                    const remaining = (p.elements || []).filter(el => !selectedIds.has(el.id));
                    // Optional: auto-reflow on delete
                    // const compacted = applyGravity(remaining);
                    return { ...p, elements: remaining };
                }
                return p;
            });
            updatePages(newPages);
            setSelectedIds(new Set());
      }
  };

  const handleLayer = (action: 'front' | 'back') => {
      const newPages = pages.map(p => {
          if (p.id === currentPageId) {
              const updatedElements = p.elements.map(el => {
                  if (selectedIds.has(el.id)) {
                      return { ...el, style: { ...el.style, zIndex: action === 'front' ? 100 : 0 } };
                  }
                  return el;
              });
              return { ...p, elements: updatedElements };
          }
          return p;
      });
      updatePages(newPages);
  };

  const handleLock = (locked: boolean) => {
      const newPages = pages.map(p => {
          if (p.id === currentPageId) {
              const updatedElements = p.elements.map(el => {
                  if (selectedIds.has(el.id)) {
                      return { ...el, style: { ...el.style, locked } };
                  }
                  return el;
              });
              return { ...p, elements: updatedElements };
          }
          return p;
      });
      updatePages(newPages);
      setSelectedIds(new Set()); // Deselect to show effect
      showToast(locked ? "Éléments verrouillés" : "Éléments déverrouillés", "info");
  };

  // --- PAGE MANAGEMENT ---

  const handleAddPage = () => {
    const newPage: Page = { 
        id: uuidv4(), 
        type: 'standard', 
        elements: [],
        backgroundColor: settings.defaultPage.backgroundColor,
        background: settings.defaultPage.background 
    };
    
    const currentIndex = pages.findIndex(p => p.id === currentPageId);
    let insertIndex = currentIndex >= 0 ? currentIndex + 1 : pages.length;

    const backCoverIndex = pages.findIndex(p => p.type === 'back_cover');
    if (backCoverIndex !== -1) {
        if (currentIndex === backCoverIndex) insertIndex = backCoverIndex;
        else if (insertIndex > backCoverIndex) insertIndex = backCoverIndex;
    }

    const newPages = [...pages];
    newPages.splice(insertIndex, 0, newPage);
    updatePages(newPages);
    setCurrentPageId(newPage.id);
  };

  const handleDeletePage = (id: string) => {
    if (pages.length <= 1) {
        showToast("Impossible de supprimer la dernière page", "error");
        return;
    }
    const idx = pages.findIndex(p => p.id === id);
    const newPages = pages.filter(p => p.id !== id);
    updatePages(newPages);
    if (currentPageId === id) {
      const newIdx = Math.max(0, idx - 1);
      setCurrentPageId(newPages[newIdx].id);
    }
  };

  const handleDuplicatePage = (id: string) => {
    const page = pages.find(p => p.id === id);
    if (!page) return;
    const newElements = (page.elements || []).map(el => ({...el, id: uuidv4()}));
    const newPage: Page = {
        id: uuidv4(),
        type: page.type,
        elements: newElements,
        background: page.background,
        backgroundColor: page.backgroundColor,
        backgroundImage: page.backgroundImage
    };
    const idx = pages.findIndex(p => p.id === id);
    const newPages = [...pages];
    newPages.splice(idx + 1, 0, newPage);
    updatePages(newPages);
    setCurrentPageId(newPage.id);
  };

  const handleToggleStructure = (type: PageType) => {
    const exists = pages.some(p => p.type === type);
    let newPages = [...pages];
    if (exists) {
        const deletedPage = pages.find(p => p.type === type);
        newPages = newPages.filter(p => p.type !== type);
        if (deletedPage && currentPageId === deletedPage.id) {
             setCurrentPageId(newPages[0]?.id || '');
        }
    } else {
        let initialElements: PageElement[] = [];
        if (type === 'summary') {
            initialElements.push({
                id: uuidv4(),
                type: ElementType.TOC,
                x: 40, y: 40,
                width: A4_WIDTH_PX - 80,
                height: 1043,
                content: '',
                style: { zIndex: 1, backgroundColor: 'transparent', borderWidth: 0, borderColor: 'transparent', boxShadow: 'none' }
            });
        }
        const newPage: Page = { 
            id: uuidv4(), 
            type, 
            elements: initialElements,
        };
        if (type === 'cover') newPages.unshift(newPage);
        else if (type === 'white') {
            const coverIdx = newPages.findIndex(p => p.type === 'cover');
            newPages.splice(coverIdx + 1, 0, newPage);
        }
        else if (type === 'summary') {
             let insertIdx = -1;
             const whiteIdx = newPages.findIndex(p => p.type === 'white');
             const coverIdx = newPages.findIndex(p => p.type === 'cover');
             if (whiteIdx !== -1) insertIdx = whiteIdx;
             else if (coverIdx !== -1) insertIdx = coverIdx;
             newPages.splice(insertIdx + 1, 0, newPage);
        }
        else if (type === 'back_cover') {
            newPages.push(newPage);
        }
        setCurrentPageId(newPage.id);
    }
    updatePages(newPages);
  };

  const handleUpdatePage = (id: string, updates: Partial<Page>) => {
      const newPages = pages.map(p => p.id === id ? { ...p, ...updates } : p);
      updatePages(newPages);
  };

  const structureData = useMemo(() => {
    const numberingMap: Record<string, string> = {};
    const tocList: any[] = [];
    let sequenceCount = 0, partCount = 0, h3Count = 0, h4Count = 0, standardPageCount = 0;

    (pages || []).forEach(page => {
        if (page.type === 'standard') {
            standardPageCount++;
            const sortedElements = [...(page.elements || [])].sort((a, b) => a.y - b.y);
            sortedElements.forEach(el => {
                if (el.type === ElementType.SEQUENCE_TITLE) {
                    sequenceCount++; partCount = 0; h3Count = 0; h4Count = 0;
                    const label = `SÉQUENCE ${sequenceCount}`;
                    numberingMap[el.id] = label;
                    tocList.push({ pageNum: standardPageCount, title: el.content, label, type: ElementType.SEQUENCE_TITLE, id: el.id, targetPageId: page.id });
                } else if (el.type === ElementType.PART_TITLE) {
                    partCount++; h3Count = 0; h4Count = 0;
                    const label = `${partCount} -`;
                    numberingMap[el.id] = label;
                    tocList.push({ pageNum: standardPageCount, title: el.content, label, type: ElementType.PART_TITLE, id: el.id, targetPageId: page.id });
                } else if (el.type === ElementType.H3_TITLE) {
                    h3Count++; h4Count = 0;
                    const label = `${partCount}.${h3Count} -`;
                    numberingMap[el.id] = label;
                } else if (el.type === ElementType.H4_TITLE) {
                    h4Count++;
                    const label = `${partCount}.${h3Count}.${h4Count} -`;
                    numberingMap[el.id] = label;
                }
            });
        }
    });
    return { numberingMap, tocList };
  }, [pages]);

  // Sync TOC pages
  useEffect(() => {
    const summaryPages = (pages || []).filter(p => p.type === 'summary');
    if (summaryPages.length === 0) return;

    const totalItems = structureData.tocList.length;
    const requiredPages = Math.max(1, Math.ceil(totalItems / MAX_TOC_ITEMS));
    
    if (summaryPages.length !== requiredPages) {
        const newPages = [...pages];
        if (summaryPages.length < requiredPages) {
            let lastSummaryIndex = -1;
            for (let i = newPages.length - 1; i >= 0; i--) {
                if (newPages[i].type === 'summary') { lastSummaryIndex = i; break; }
            }
            const needed = requiredPages - summaryPages.length;
            for(let i=0; i<needed; i++) {
                const newPage: Page = {
                    id: uuidv4(),
                    type: 'summary',
                    elements: [{
                        id: uuidv4(), type: ElementType.TOC, x: 40, y: 40, width: A4_WIDTH_PX - 80, height: 1043, content: '',
                        style: { zIndex: 1, backgroundColor: 'transparent', borderWidth: 0, borderColor: 'transparent', boxShadow: 'none' }
                    }]
                };
                newPages.splice(lastSummaryIndex + 1 + i, 0, newPage);
            }
        } else {
            const summaryIds = summaryPages.map(p => p.id);
            const idsToRemove = new Set(summaryIds.slice(requiredPages));
            let i = newPages.length;
            while (i--) { if (idsToRemove.has(newPages[i].id)) newPages.splice(i, 1); }
        }
        updatePages(newPages);
    }
  }, [structureData.tocList.length, (pages || []).filter(p => p.type === 'summary').length, pages]); // Added pages to dependency array

  const addElement = (type: ElementType, content: string = '') => {
    const id = uuidv4();
    let width = 200, height = 200, defaultX = 40;

    if (type === ElementType.TEXT) { width = 300; height = 100; }
    else if (type === ElementType.SECTION) { width = 400; height = 300; }
    else if (type === ElementType.QCM) { width = 400; height = 350; }
    else if (type === ElementType.VIDEO) { width = 400; height = 225; }
    else if (type === ElementType.QR_CODE) { width = 150; height = 150; content = "https://www.google.com"; }
    else if (type === ElementType.CONNECT_DOTS) { width = 400; height = 400; }
    else if (type === ElementType.AUDIO) { width = 300; height = 60; }
    else if (type === ElementType.SEQUENCE_TITLE) { width = A4_WIDTH_PX; height = 150; defaultX = 0; content = "TITRE SÉQUENCE"; }
    else if (type === ElementType.PART_TITLE) { width = 500; height = 60; content = "TITRE PARTIE"; }
    else if (type === ElementType.H3_TITLE) { width = 400; height = 50; content = "Sous-titre H3"; }
    else if (type === ElementType.H4_TITLE) { width = 300; height = 40; content = "Sous-titre H4"; }
    else if (type === ElementType.TOC) { width = A4_WIDTH_PX - 80; height = 1043; }
    else if (type === ElementType.THREED_MODEL) { width = 400; height = 400; }

    let targetPageId = currentPageId;
    let targetPages = [...pages];
    let pos: { x: number, y: number } | null = null;

    if (type === ElementType.SEQUENCE_TITLE) {
        const hasH1 = currentElements.some(el => el.type === ElementType.SEQUENCE_TITLE);
        if (hasH1) {
             if (window.confirm("Cette page contient déjà un Titre Séquence (H1). Voulez-vous créer une nouvelle page pour ce titre ?")) {
                 const newPageId = uuidv4();
                 const newPage: Page = {
                    id: newPageId, type: 'standard', elements: [],
                    backgroundColor: settings.defaultPage.backgroundColor, background: settings.defaultPage.background
                 };
                 const currentIndex = targetPages.findIndex(p => p.id === currentPageId);
                 let insertIndex = currentIndex >= 0 ? currentIndex + 1 : targetPages.length;
                 const backCoverIndex = targetPages.findIndex(p => p.type === 'back_cover');
                 if (backCoverIndex !== -1) {
                     if (currentIndex === backCoverIndex) insertIndex = backCoverIndex;
                     else if (insertIndex > backCoverIndex) insertIndex = backCoverIndex;
                 }
                 targetPages.splice(insertIndex, 0, newPage);
                 targetPageId = newPageId;
                 pos = { x: defaultX, y: 40 }; 
                 showToast("Nouvelle page créée pour le titre", "success");
             } else { return; }
        }
    }

    if (!pos) {
        pos = findSmartPosition(currentElements, width, height, defaultX);
        if (!pos) {
            const newPageId = uuidv4();
            const newPage: Page = {
                id: newPageId, type: 'standard', elements: [],
                backgroundColor: settings.defaultPage.backgroundColor, background: settings.defaultPage.background
            };
            const idx = targetPages.findIndex(p => p.id === currentPageId);
            let insertIdx = idx + 1;
            const backCoverIndex = targetPages.findIndex(p => p.type === 'back_cover');
            if (backCoverIndex !== -1 && insertIdx > backCoverIndex) insertIdx = backCoverIndex;
            targetPages.splice(insertIdx, 0, newPage);
            targetPageId = newPageId;
            pos = { x: defaultX, y: 40 };
            showToast("Nouvelle page ajoutée par manque d'espace", "info");
        }
    }
    
    const defaultStyles = settings.elementDefaults[type] || {};
    const targetPage = targetPages.find(p => p.id === targetPageId);
    const existingElements = targetPage?.elements || [];
    
    let styleConfig: ElementStyle & { zIndex: number } = {
        fontSize: 16, color: '#000000', backgroundColor: 'transparent', textAlign: 'left', fontFamily: 'Inter',
        zIndex: existingElements.length + 1, borderWidth: 0, borderColor: '#cbd5e1', borderRadius: 0, boxShadow: 'none',
        ...defaultStyles
    };

    const newElement: PageElement = {
      id, type, x: pos.x, y: pos.y, width, height,
      content: content || (type === ElementType.TEXT ? 'Texte...' : ''),
      style: styleConfig
    };

    const updatedPages = targetPages.map(p => p.id === targetPageId ? { ...p, elements: [...(p.elements || []), newElement] } : p);
    updatePages(updatedPages);
    setCurrentPageId(targetPageId); 
    setSelectedIds(new Set([id]));
  };

  const updateElement = (id: string, updates: Partial<PageElement>) => {
    const newPages = pages.map(p => p.id === currentPageId ? { ...p, elements: (p.elements || []).map(el => el.id === id ? { ...el, ...updates } : el) } : p);
    updatePages(newPages);
  };

  const deleteElement = (id: string) => {
    const newPages = pages.map(p => {
        if (p.id === currentPageId) {
            const remaining = (p.elements || []).filter(el => el.id !== id);
            const compacted = applyGravity(remaining);
            return { ...p, elements: compacted };
        }
        return p;
    });
    updatePages(newPages);
    setSelectedIds(prev => { const s = new Set(prev); s.delete(id); return s; });
  };

  const handleRegisterBackground = (url: string) => {
      setBackgroundHistory(prev => prev.includes(url) ? prev : [...prev, url]);
  };

  const handleAIGenerated = (content: string, type: 'text' | 'image' | 'html' | 'svg' | 'qcm' | 'cover' | 'fill_in_the_blanks' | 'matching' | 'timeline' | 'flashcards' | 'true_false' | 'mind_map' | 'threed_model' | 'video' | 'connect_dots' | 'texture' | 'audio' | 'app', prompt?: string) => {
    if (type === 'texture') {
        if (content) {
            handleUpdatePage(currentPageId, { backgroundImage: content });
            handleRegisterBackground(content);
            showToast("Texture de fond appliquée", "success");
        }
        return;
    }
    if (type === 'cover') {
        const coverPage = (pages || []).find(p => p.type === 'cover');
        if (coverPage) {
            const coverEl: PageElement = {
                id: uuidv4(), type: ElementType.HTML, x: 0, y: 0, width: A4_WIDTH_PX, height: A4_HEIGHT_PX,
                content, style: { zIndex: 1, borderWidth: 0, borderColor: 'transparent', backgroundColor: 'transparent' },
                prompt: prompt
            };
            const newPages = pages.map(p => p.id === coverPage.id ? { ...p, elements: [coverEl] } : p);
            updatePages(newPages);
            setCurrentPageId(coverPage.id);
            showToast("Couverture générée", "success");
        }
        return;
    }
    
    let elementType = ElementType.TEXT;
    if (type === 'image') elementType = ElementType.IMAGE;
    else if (type === 'html' || type === 'app') elementType = ElementType.HTML;
    else if (type === 'svg') elementType = ElementType.SVG;
    else if (type === 'qcm') elementType = ElementType.QCM;
    else if (type === 'fill_in_the_blanks') elementType = ElementType.FILL_IN_THE_BLANKS;
    else if (type === 'matching') elementType = ElementType.MATCHING;
    else if (type === 'timeline') elementType = ElementType.TIMELINE;
    else if (type === 'flashcards') elementType = ElementType.FLASHCARDS;
    else if (type === 'true_false') elementType = ElementType.TRUE_FALSE;
    else if (type === 'mind_map') elementType = ElementType.MIND_MAP;
    else if (type === 'threed_model') elementType = ElementType.THREED_MODEL;
    else if (type === 'video') elementType = ElementType.VIDEO;
    else if (type === 'connect_dots') elementType = ElementType.CONNECT_DOTS;
    else if (type === 'audio') elementType = ElementType.AUDIO;

    // Use prompt as content if no result generated (fallback, or for Section placeholder)
    // Actually addElement sets content. We should update addElement to accept prompt too or update after.
    // For now, let's update addElement logic inline here by calling updateElement immediately after adding if needed,
    // or modify addElement signature. Let's keep addElement simple and update via state.
    // Actually addElement sets the element into state. We need to pass the prompt there.
    
    // Instead of modifying addElement, let's just add it manually here to include the prompt
    const id = uuidv4();
    let width = 200, height = 200, defaultX = 40;

    // Dimensions logic duplicated from addElement (simplified)
    if (elementType === ElementType.TEXT) { width = 300; height = 100; }
    else if (elementType === ElementType.SECTION) { width = 400; height = 300; }
    else if (elementType === ElementType.QCM) { width = 400; height = 350; }
    else if (elementType === ElementType.VIDEO) { width = 400; height = 225; }
    else if (elementType === ElementType.CONNECT_DOTS) { width = 400; height = 400; }
    else if (elementType === ElementType.AUDIO) { width = 300; height = 60; }
    else if (elementType === ElementType.THREED_MODEL) { width = 400; height = 400; }
    
    const pos = findSmartPosition(currentElements, width, height, defaultX) || { x: defaultX, y: 40 };
    const defaultStyles = settings.elementDefaults[elementType] || {};
    
    const newElement: PageElement = {
        id, type: elementType, x: pos.x, y: pos.y, width, height,
        content: content,
        prompt: prompt, // Save the prompt!
        style: {
            fontSize: 16, color: '#000000', backgroundColor: 'transparent', textAlign: 'left', fontFamily: 'Inter',
            zIndex: currentElements.length + 1, borderWidth: 0, borderColor: '#cbd5e1', borderRadius: 0, boxShadow: 'none',
            ...defaultStyles
        } as ElementStyle & { zIndex: number }
    };
    
    const updatedPages = pages.map(p => p.id === currentPageId ? { ...p, elements: [...(p.elements || []), newElement] } : p);
    updatePages(updatedPages);
    setSelectedIds(new Set([id]));

    showToast("Contenu généré avec succès", "success");
  };

  // Regenerate Element Logic
  const handleRegenerateElement = async (elementId: string) => {
      const element = currentElements.find(el => el.id === elementId);
      if (!element) return;
      
      // Determine prompt to use: saved prompt OR content if it's text-based placeholder
      const promptToUse = element.prompt || (
          // Heuristic: if content is short and not base64/url, it might be a prompt
          (!element.content.startsWith('data:') && !element.content.startsWith('http') && element.content.length < 500) 
          ? element.content 
          : null
      );

      if (!promptToUse) {
          showToast("Impossible de régénérer : Prompt introuvable.", "error");
          return;
      }

      // Set loading state
      updateElement(elementId, { regenerating: true });
      showToast("Régénération en cours...", "info");

      try {
          let newContent = null;
          // Determine generation function based on type
          switch (element.type as ElementType) {
              case ElementType.IMAGE:
                  newContent = await generateEducationalImage(promptToUse);
                  break;
              case ElementType.SVG:
                  newContent = await generateEducationalSvg(promptToUse);
                  break;
              case ElementType.QCM:
                  newContent = await generateQCM(promptToUse, "Collège"); // Default level if unknown
                  break;
              case ElementType.THREED_MODEL:
                  newContent = await generate3DModel(promptToUse);
                  break;
              case ElementType.TIMELINE:
                  newContent = await generateTimeline(promptToUse);
                  break;
              case ElementType.MIND_MAP:
                  newContent = await generateMindMap(promptToUse);
                  break;
              case ElementType.CONNECT_DOTS:
                  newContent = await generateConnectDots(promptToUse);
                  break;
              case ElementType.FILL_IN_THE_BLANKS:
                  newContent = await generateFillInTheBlanks(promptToUse);
                  break;
              case ElementType.MATCHING:
                  newContent = await generateMatchingExercise(promptToUse);
                  break;
              case ElementType.FLASHCARDS:
                  newContent = await generateFlashcards(promptToUse);
                  break;
              case ElementType.TRUE_FALSE:
                  newContent = await generateTrueFalse(promptToUse);
                  break;
              case ElementType.HTML:
                  newContent = await generateMiniApp(promptToUse);
                  break;
              case ElementType.TEXT:
                  // For text, we usually want to improve or re-generate
                  newContent = await generateEducationalText(promptToUse, "Collège");
                  break;
              case ElementType.SECTION:
                  // Special case: Section implies generic generation, often text or image based on user intent
                  // Since we don't know the intent, we assume Image for visuals or Text. 
                  // But Section is usually a placeholder. Let's try Image as it's common for "Zone IA" visual blocks
                  // Or better, check if prompt implies image
                  if (promptToUse.toLowerCase().includes('image') || promptToUse.toLowerCase().includes('dessin') || promptToUse.toLowerCase().includes('photo')) {
                       newContent = await generateEducationalImage(promptToUse);
                       if (newContent) {
                           // If successful, we might want to change type to IMAGE?
                           // For now, keep as SECTION but update background? Or update content.
                           // Actually, let's upgrade the element to IMAGE
                           updateElement(elementId, { type: ElementType.IMAGE, content: newContent, regenerating: false });
                           return;
                       }
                  } else {
                       newContent = await generateEducationalText(promptToUse, "Collège");
                       if (newContent) {
                           updateElement(elementId, { type: ElementType.TEXT, content: newContent, regenerating: false });
                           return;
                       }
                  }
                  break;
              case ElementType.AUDIO:
                   const textToSay = await generateEducationalText(promptToUse, "Collège");
                   newContent = await generateSpeech(textToSay.replace(/[#*`]/g, ''));
                   break;
          }

          if (newContent) {
              updateElement(elementId, { content: newContent, regenerating: false });
              showToast("Contenu régénéré !", "success");
          } else {
              updateElement(elementId, { regenerating: false });
              showToast("Échec de la régénération.", "error");
          }

      } catch (e) {
          console.error(e);
          updateElement(elementId, { regenerating: false });
          showToast("Erreur lors de la régénération.", "error");
      }
  };

  const handleImageUpload = (file: File) => {
    const reader = new FileReader();
    reader.onload = (e) => {
      if (e.target?.result) addElement(ElementType.IMAGE, e.target.result as string);
    };
    reader.readAsDataURL(file);
  };

  const handleStlUpload = (file: File) => {
      const reader = new FileReader();
      reader.onload = (e) => {
          if (e.target?.result) {
              addElement(ElementType.THREED_MODEL, e.target.result as string);
              showToast("Fichier STL importé", "success");
          }
      };
      reader.readAsDataURL(file);
  };

  const handleSaveProject = () => {
    const project: Project = {
      id: uuidv4(), name: "Mon Manuel Scolaire", version: "1.0.0", pages, updatedAt: Date.now(), dataSources
    };
    const blob = new Blob([JSON.stringify(project, null, 2)], { type: 'application/json' });
    const url = URL.createObjectURL(blob);
    const a = document.createElement('a');
    a.href = url;
    a.download = `projet-manuel-${new Date().toISOString().slice(0,10)}.json`;
    a.click();
    showToast("Projet sauvegardé", "success");
  };

  const handleLoadProject = (file: File) => {
    const reader = new FileReader();
    reader.onload = (e) => {
      try {
        const project = JSON.parse(e.target?.result as string) as Project;
        if (project.pages && Array.isArray(project.pages)) {
            const sanitizedPages = project.pages.map(p => ({
                ...p, elements: (p.elements || []).map(el => ({ ...el, style: { zIndex: 1, ...(el.style || {}) } }))
            }));
            updatePages(sanitizedPages);
            if (project.dataSources) setDataSources(project.dataSources);
            setCurrentPageId(sanitizedPages[0].id);
            showToast("Projet chargé avec succès", "success");
        }
      } catch (err) { console.error(err); showToast("Erreur lors du chargement du fichier", "error"); }
    };
    reader.readAsText(file);
  };

  const handleLoadFromSource = (source: DataSource) => {
      if (source.data && source.data.pages && Array.isArray(source.data.pages)) {
          const project = source.data as Project;
          const sanitizedPages = project.pages.map(p => ({
              ...p, elements: (p.elements || []).map(el => ({ ...el, style: { zIndex: 1, ...(el.style || {}) } }))
          }));
          updatePages(sanitizedPages);
          if (project.dataSources) setDataSources(project.dataSources);
          setCurrentPageId(sanitizedPages[0].id);
          showToast(`Projet "${source.name}" chargé`, "success");
      } else {
          showToast("Ce modèle ne contient pas de structure de projet valide.", "error");
      }
  };
  
  const handleProjectGenerated = (project: Project) => {
        // Sanitize project to ensure compatibility and safe IDs
        const sanitizedPages = project.pages.map(p => ({
            ...p,
            id: uuidv4(),
            elements: (p.elements || []).map(el => ({
                 ...el,
                 id: uuidv4(),
                 style: { zIndex: 1, ...el.style }
            }))
        }));
        
        updatePages(sanitizedPages);
        if (project.dataSources) setDataSources(project.dataSources);
        setCurrentPageId(sanitizedPages[0].id);
        showToast("Manuel généré avec succès !", "success");
  };

  const handleExportHTML = () => {
      const project: Project = { id: uuidv4(), name: "Manuel Export", version: "1.0", pages, updatedAt: Date.now() };
      const html = generateFlipbookHtml(project);
      const blob = new Blob([html], { type: 'text/html' });
      const url = URL.createObjectURL(blob);
      const a = document.createElement('a');
      a.href = url;
      a.download = `manuel-interactif.html`;
      a.click();
      showToast("Export HTML terminé", "success");
  };

  const handleExportPDF = () => {
      setIsPrinting(true);
      setTimeout(() => {
          const element = printContainerRef.current;
          if (!element) { setIsPrinting(false); return; }
          const opt = { margin: 0, filename: 'mon-manuel-scolaire.pdf', image: { type: 'jpeg', quality: 0.98 }, html2canvas: { scale: 2, useCORS: true, logging: false }, jsPDF: { unit: 'mm', format: 'a4', orientation: 'portrait' } };
          // @ts-ignore
          html2pdf().set(opt).from(element).save().then(() => { setIsPrinting(false); showToast("PDF Téléchargé", "success"); });
      }, 500); 
  };
  
  const handlePrint = () => {
      // Show print container before browser print dialog
      setIsNativePrinting(true);
      
      // Allow React to render the hidden print content first
      setTimeout(() => {
          window.print();
          // Reset after print dialog is closed (or after a reasonable timeout)
          // Chrome/Firefox pause JS execution during print dialog, so this runs after close
          setIsNativePrinting(false);
      }, 500);
  };

  const handleDataImport = (sources: DataSource[]) => {
      setDataSources(prev => [...prev, ...sources]);
      showToast(`${sources.length} modèles de données importés.`, "success");
  };

  // Comprehensive Demo Loader
  const handleLoadDemo = () => {
      const demoPages: Page[] = [];
      const coverId = uuidv4(), whiteId = uuidv4(), tocId = uuidv4(), p1Id = uuidv4(), p2Id = uuidv4(), p3Id = uuidv4(), p4Id = uuidv4(), p5Id = uuidv4(), p6Id = uuidv4(), p7Id = uuidv4(), backId = uuidv4();

      const coverHtml = `<style>:root{--primary:#6366f1;--secondary:#ec4899;--text:#f8fafc}body{margin:0;height:100%;display:flex;flex-direction:column;align-items:center;justify-content:center;font-family:'Inter',sans-serif;background:linear-gradient(135deg,#0f172a 0%,#1e1b4b 100%);color:var(--text)}.glass{background:rgba(255,255,255,0.05);backdrop-filter:blur(20px);border:1px solid rgba(255,255,255,0.1);padding:80px 60px;border-radius:32px;text-align:center;box-shadow:0 25px 50px -12px rgba(0,0,0,0.5);width:80%;position:relative;overflow:hidden}.glass::before{content:'';position:absolute;top:-50%;left:-50%;width:200%;height:200%;background:radial-gradient(circle,rgba(99,102,241,0.2) 0%,transparent 70%);animation:rotate 20s linear infinite}@keyframes rotate{0%{transform:rotate(0deg)}100%{transform:rotate(360deg)}}h1{font-size:4rem;font-weight:900;margin:0;background:linear-gradient(to right,#c084fc,#6366f1);-webkit-background-clip:text;color:transparent;line-height:1.1}h2{font-size:1.5rem;font-weight:300;margin:20px 0 40px;color:#94a3b8;letter-spacing:0.1em;text-transform:uppercase}.badge{display:inline-block;padding:8px 24px;background:var(--primary);color:white;border-radius:50px;font-weight:bold;font-size:1rem;box-shadow:0 10px 15px -3px rgba(99,102,241,0.4)}.footer{margin-top:60px;display:flex;justify-content:center;gap:20px;font-size:0.9rem;color:#64748b}.icon{width:40px;height:40px;background:rgba(255,255,255,0.1);border-radius:50%;display:flex;align-items:center;justify-content:center}</style><div class="glass"><h2>Manuel Interactif</h2><h1>EXPLORATION<br>SPATIALE</h1><div class="badge">NIVEAU AVANCÉ</div><div class="footer"><div class="icon">⚛</div><div class="icon">★</div><div class="icon">☾</div></div></div>`;
      demoPages.push({ id: coverId, type: 'cover', elements: [{ id: uuidv4(), type: ElementType.HTML, x: 0, y: 0, width: A4_WIDTH_PX, height: A4_HEIGHT_PX, content: coverHtml, style: { zIndex: 1, borderWidth: 0, borderColor: 'transparent', backgroundColor: 'transparent' } }] });
      demoPages.push({ id: whiteId, type: 'white', elements: [] });
      demoPages.push({ id: tocId, type: 'summary', elements: [{ id: uuidv4(), type: ElementType.TOC, x: 40, y: 40, width: A4_WIDTH_PX - 80, height: 1043, content: '', style: { zIndex: 1, backgroundColor: 'transparent', borderWidth: 0, borderColor: 'transparent', boxShadow: 'none' } }] });

      demoPages.push({ id: p1Id, type: 'standard', background: 'dots', elements: [
          { id: uuidv4(), type: ElementType.SEQUENCE_TITLE, x: 0, y: 40, width: A4_WIDTH_PX, height: 160, content: "Le Système Solaire", style: { zIndex: 1, backgroundColor: '#0f172a', color: '#fff', borderWidth: 0, borderColor: 'transparent' } },
          { id: uuidv4(), type: ElementType.PART_TITLE, x: 40, y: 240, width: 500, height: 60, content: "Une Odyssée Gravitationnelle", style: { zIndex: 2, borderColor: '#6366f1', borderWidth: 0 } },
          { id: uuidv4(), type: ElementType.TEXT, x: 40, y: 330, width: 700, height: 100, content: "Le Système solaire est notre foyer dans la Voie Lactée. Il est constitué d'une étoile, le Soleil, et des objets célestes gravitant autour d'elle.", style: { zIndex: 3, fontSize: 16, textAlign: 'justify', borderWidth: 0, borderColor: 'transparent' } },
          { id: uuidv4(), type: ElementType.HTML, x: 40, y: 450, width: 700, height: 160, content: `<style>.def-box{background:#f0f9ff;border-left:4px solid #0ea5e9;padding:20px;font-family:'Inter',sans-serif;border-radius:0 8px 8px 0;box-shadow:0 4px 6px -1px rgba(0,0,0,0.1)}.title{font-weight:bold;color:#0369a1;text-transform:uppercase;font-size:12px;margin-bottom:8px;display:flex;align-items:center;gap:6px}strong{color:#0284c7}</style><div class="def-box"><div class="title"><span>💡</span>DÉFINITION CLÉ</div><strong>La Gravité</strong> est la force attractive qui s'exerce entre deux corps massifs.</div>`, style: { zIndex: 4, borderWidth: 0, borderColor: 'transparent' } },
          { id: uuidv4(), type: ElementType.H3_TITLE, x: 40, y: 640, width: 400, height: 40, content: "Écoutez l'introduction", style: { zIndex: 5, color: '#0369a1', borderWidth: 0, borderColor: 'transparent' } },
          { id: uuidv4(), type: ElementType.AUDIO, x: 40, y: 700, width: 350, height: 70, content: "https://www2.cs.uic.edu/~i101/SoundFiles/BabyElephantWalk60.wav", style: { zIndex: 6, borderRadius: 12, borderWidth: 1, borderColor: '#e2e8f0' } }
      ] });

      const pyramidStl = `solid pyramid\nfacet normal 0 0 -1\nouter loop\nvertex 0 0 0\nvertex 10 0 0\nvertex 0 10 0\nendloop\nendfacet\nfacet normal 0 0 -1\nouter loop\nvertex 10 10 0\nvertex 0 10 0\nvertex 10 0 0\nendloop\nendfacet\nfacet normal 0.7 0.7 0.7\nouter loop\nvertex 0 0 0\nvertex 0 10 0\nvertex 5 5 10\nendloop\nendfacet\nfacet normal 0.7 0.7 0.7\nouter loop\nvertex 10 0 0\nvertex 0 0 0\nvertex 5 5 10\nendloop\nendfacet\nfacet normal 0.7 0.7 0.7\nouter loop\nvertex 10 10 0\nvertex 10 0 0\nvertex 5 5 10\nendloop\nendfacet\nfacet normal 0.7 0.7 0.7\nouter loop\nvertex 0 10 0\nvertex 10 10 0\nvertex 5 5 10\nendloop\nendfacet\nendsolid pyramid`;
      const orbitSvg = `<svg viewBox="0 0 400 300" xmlns="http://www.w3.org/2000/svg"><defs><radialGradient id="sunGrad" cx="50%" cy="50%" r="50%" fx="50%" fy="50%"><stop offset="0%" stop-color="#fcd34d"/><stop offset="100%" stop-color="#f59e0b"/></radialGradient></defs><rect width="400" height="300" fill="#0f172a"/><circle cx="200" cy="150" r="30" fill="url(#sunGrad)"/><circle cx="200" cy="150" r="60" fill="none" stroke="#334155" stroke-dasharray="4"/><circle cx="200" cy="150" r="100" fill="none" stroke="#334155" stroke-dasharray="4"/><circle cx="200" cy="150" r="140" fill="none" stroke="#334155" stroke-dasharray="4"/><circle cx="260" cy="150" r="8" fill="#94a3b8"/><circle cx="120" cy="100" r="12" fill="#3b82f6"/><circle cx="100" cy="200" r="10" fill="#ef4444"/><text x="200" y="290" text-anchor="middle" fill="#64748b" font-family="sans-serif" font-size="12">Modèle Simplifié des Orbites</text></svg>`;

      demoPages.push({ id: p2Id, type: 'standard', backgroundColor: '#fff', elements: [
          { id: uuidv4(), type: ElementType.PART_TITLE, x: 40, y: 40, width: 500, height: 60, content: "Exploration Visuelle", style: { zIndex: 1, borderColor: '#ec4899', borderWidth: 0 } },
          { id: uuidv4(), type: ElementType.H4_TITLE, x: 40, y: 120, width: 300, height: 40, content: "Artefact Alien (Modèle 3D STL)", style: { zIndex: 2, borderWidth: 0, borderColor: 'transparent' } },
          { id: uuidv4(), type: ElementType.THREED_MODEL, x: 40, y: 170, width: 340, height: 300, content: pyramidStl, style: { zIndex: 3, backgroundColor: '#f8fafc', borderWidth: 1, borderColor: '#e2e8f0', borderRadius: 12 } },
          { id: uuidv4(), type: ElementType.H4_TITLE, x: 400, y: 120, width: 300, height: 40, content: "Orbites Planétaires (SVG)", style: { zIndex: 4, borderWidth: 0, borderColor: 'transparent' } },
          { id: uuidv4(), type: ElementType.SVG, x: 400, y: 170, width: 350, height: 260, content: orbitSvg, style: { zIndex: 5, borderRadius: 12, borderWidth: 0, borderColor: 'transparent' } },
      ] });

      const qcmJson = JSON.stringify([{question: "Quelle est la planète la plus proche du Soleil ?", options: ["Vénus", "Mercure", "Terre"], correctIndex: 1}, {question: "Laquelle est une planète gazeuse ?", options: ["Mars", "Jupiter", "Terre"], correctIndex: 1}]);
      demoPages.push({ id: p3Id, type: 'standard', backgroundColor: '#f0fdf4', elements: [
          { id: uuidv4(), type: ElementType.PART_TITLE, x: 40, y: 40, width: 500, height: 60, content: "Testez vos connaissances", style: { zIndex: 1, borderColor: '#16a34a', borderWidth: 0 } },
          { id: uuidv4(), type: ElementType.QCM, x: 40, y: 170, width: 340, height: 350, content: qcmJson, style: { zIndex: 3, borderWidth: 0, borderColor: 'transparent' } },
      ] });

      demoPages.push({ id: backId, type: 'back_cover', elements: [] });
      updatePages(demoPages);
      setCurrentPageId(coverId);
      showToast("Démonstration complète chargée !", "success");
  };

  const getPageBackgroundStyle = (page: Page) => {
      if (!page) return { backgroundColor: '#ffffff' };
      const bgColor = page.backgroundColor || '#ffffff';
      let style: React.CSSProperties = { backgroundColor: bgColor };
      let backgroundImages = [], backgroundSizes = [];
      if (page.background === 'lines') { backgroundImages.push('linear-gradient(#94a3b8 1px, transparent 1px)'); backgroundSizes.push('100% 2rem'); } 
      else if (page.background === 'grid') { backgroundImages.push('linear-gradient(#cbd5e1 1px, transparent 1px), linear-gradient(90deg, #cbd5e1 1px, transparent 1px)'); backgroundSizes.push('20px 20px'); } 
      else if (page.background === 'dots') { backgroundImages.push('radial-gradient(#94a3b8 1px, transparent 1px)'); backgroundSizes.push('20px 20px'); } 
      else if (page.background === 'seyes') { backgroundImages.push('linear-gradient(90deg, #ef4444 0.5px, transparent 0.5px), linear-gradient(#3b82f6 1px, transparent 1px), linear-gradient(#e2e8f0 1px, transparent 1px)'); backgroundSizes.push('8rem 100%, 100% 2rem, 100% 0.5rem'); }
      if (page.backgroundImage) { backgroundImages.push(`url(${page.backgroundImage})`); backgroundSizes.push('cover'); }
      if (backgroundImages.length > 0) { style.backgroundImage = backgroundImages.join(', '); style.backgroundSize = backgroundSizes.join(', '); }
      return style;
  };

  const handleAlign = (type: 'left' | 'center' | 'right' | 'top' | 'middle' | 'bottom' | 'distribute-h' | 'distribute-v') => {
      if (selectedIds.size < 2) return;
      const selectedEls = currentElements.filter(el => selectedIds.has(el.id));
      let newElements = [...currentElements];
      if (type === 'left') { const minX = Math.min(...selectedEls.map(el => el.x)); selectedEls.forEach(el => { const idx = newElements.findIndex(e => e.id === el.id); newElements[idx] = {...el, x: minX}; }); }
      else if (type === 'right') { const maxX = Math.max(...selectedEls.map(el => el.x + el.width)); selectedEls.forEach(el => { const idx = newElements.findIndex(e => e.id === el.id); newElements[idx] = {...el, x: maxX - el.width}; }); }
      else if (type === 'center') { const minX = Math.min(...selectedEls.map(el => el.x)); const maxX = Math.max(...selectedEls.map(el => el.x + el.width)); const center = (minX + maxX) / 2; selectedEls.forEach(el => { const idx = newElements.findIndex(e => e.id === el.id); newElements[idx] = {...el, x: center - el.width / 2}; }); }
      else if (type === 'top') { const minY = Math.min(...selectedEls.map(el => el.y)); selectedEls.forEach(el => { const idx = newElements.findIndex(e => e.id === el.id); newElements[idx] = {...el, y: minY}; }); }
      else if (type === 'bottom') { const maxY = Math.max(...selectedEls.map(el => el.y + el.height)); selectedEls.forEach(el => { const idx = newElements.findIndex(e => e.id === el.id); newElements[idx] = {...el, y: maxY - el.height}; }); }
      else if (type === 'middle') { const minY = Math.min(...selectedEls.map(el => el.y)); const maxY = Math.max(...selectedEls.map(el => el.y + el.height)); const middle = (minY + maxY) / 2; selectedEls.forEach(el => { const idx = newElements.findIndex(e => e.id === el.id); newElements[idx] = {...el, y: middle - el.height / 2}; }); }
      else if (type === 'distribute-v') { selectedEls.sort((a, b) => a.y - b.y); const start = selectedEls[0].y; const end = selectedEls[selectedEls.length - 1].y; const totalH = end - start; const gap = totalH / (selectedEls.length - 1); selectedEls.forEach((el, i) => { const idx = newElements.findIndex(e => e.id === el.id); newElements[idx] = {...el, y: start + (gap * i)}; }); }
      const newPages = pages.map(p => p.id === currentPageId ? { ...p, elements: newElements } : p);
      updatePages(newPages);
  };

  const handleMouseDown = (e: React.MouseEvent, id: string) => {
    e.stopPropagation();
    // Handle context menu close
    if (contextMenu?.visible) setContextMenu(null);

    const clickedPage = pages.find(p => p.elements?.some(el => el.id === id));
    if (clickedPage && clickedPage.id !== currentPageId) setCurrentPageId(clickedPage.id);
    let newSelection = new Set(selectedIds);
    if (e.shiftKey) { if (newSelection.has(id)) newSelection.delete(id); else newSelection.add(id); } else { if (!newSelection.has(id)) { newSelection.clear(); newSelection.add(id); } }
    setSelectedIds(newSelection); setInteractingId(null);
    const selectedEls = currentElements.filter(el => newSelection.has(el.id));
    setDragInfo({ startX: e.clientX, startY: e.clientY, initialPos: selectedEls.map(el => ({ id: el.id, x: el.x, y: el.y })) });
  };

  const handleCanvasMouseDown = (e: React.MouseEvent, pageId: string) => {
      // Handle context menu close
      if (contextMenu?.visible) setContextMenu(null);
      
      if (pageId !== currentPageId) setCurrentPageId(pageId);
      setSelectedIds(new Set()); setInteractingId(null);
  };

  const handleContextMenu = (e: React.MouseEvent) => {
      e.preventDefault();
      if (selectedIds.size > 0) {
          setContextMenu({ x: e.clientX, y: e.clientY, visible: true });
      }
  };

  const handleContextAction = (action: string) => {
      setContextMenu(null);
      switch(action) {
          case 'copy': handleCopy(); break;
          case 'paste': handlePaste(); break;
          case 'delete': handleDelete(); break;
          case 'front': handleLayer('front'); break;
          case 'back': handleLayer('back'); break;
          case 'lock': handleLock(true); break;
          case 'unlock': handleLock(false); break;
      }
  };

  useEffect(() => { const el = pageRefs.current[currentPageId]; if (el) el.scrollIntoView({ behavior: 'smooth', block: 'center' }); }, [currentPageId]);

  useEffect(() => {
      const handleMouseMove = (e: MouseEvent) => {
          if (dragInfo) {
              const dx = (e.clientX - dragInfo.startX) / zoomLevel;
              const dy = (e.clientY - dragInfo.startY) / zoomLevel;
              const newElements = [...currentElements];
              const activeGuides: AlignmentGuide[] = [];

              dragInfo.initialPos.forEach(item => {
                  const elIdx = newElements.findIndex(el => el.id === item.id);
                  if (elIdx !== -1) {
                      const el = newElements[elIdx];
                      let nx = item.x + dx;
                      let ny = item.y + dy;
                      
                      if (el.type === ElementType.SEQUENCE_TITLE) {
                          nx = 0; ny = 0;
                      } else {
                          let snappedX = false;
                          let snappedY = false;
                          const cx = nx + el.width / 2;
                          const cy = ny + el.height / 2;
                          const right = nx + el.width;
                          const bottom = ny + el.height;

                          if (Math.abs(cx - A4_WIDTH_PX / 2) < SNAP_THRESHOLD) {
                              nx = A4_WIDTH_PX / 2 - el.width / 2;
                              activeGuides.push({ type: 'vertical', position: A4_WIDTH_PX / 2 });
                              snappedX = true;
                          }

                          currentElements.forEach(other => {
                              if (other.id === el.id || selectedIds.has(other.id)) return;
                              const ocx = other.x + other.width / 2;
                              const ocy = other.y + other.height / 2;
                              const oright = other.x + other.width;
                              const obottom = other.y + other.height;

                              if (!snappedX) {
                                  if (Math.abs(nx - other.x) < SNAP_THRESHOLD) { nx = other.x; activeGuides.push({ type: 'vertical', position: other.x }); snappedX = true; }
                                  else if (Math.abs(nx - oright) < SNAP_THRESHOLD) { nx = oright; activeGuides.push({ type: 'vertical', position: oright }); snappedX = true; }
                                  else if (Math.abs(cx - ocx) < SNAP_THRESHOLD) { nx = ocx - el.width / 2; activeGuides.push({ type: 'vertical', position: ocx }); snappedX = true; }
                                  else if (Math.abs(right - other.x) < SNAP_THRESHOLD) { nx = other.x - el.width; activeGuides.push({ type: 'vertical', position: other.x }); snappedX = true; }
                                  else if (Math.abs(right - oright) < SNAP_THRESHOLD) { nx = oright - el.width; activeGuides.push({ type: 'vertical', position: oright }); snappedX = true; }
                              }

                              if (!snappedY) {
                                  if (Math.abs(ny - other.y) < SNAP_THRESHOLD) { ny = other.y; activeGuides.push({ type: 'horizontal', position: other.y }); snappedY = true; }
                                  else if (Math.abs(ny - obottom) < SNAP_THRESHOLD) { ny = obottom; activeGuides.push({ type: 'horizontal', position: obottom }); snappedY = true; }
                                  else if (Math.abs(cy - ocy) < SNAP_THRESHOLD) { ny = ocy - el.height / 2; activeGuides.push({ type: 'horizontal', position: ocy }); snappedY = true; }
                                  else if (Math.abs(bottom - other.y) < SNAP_THRESHOLD) { ny = other.y - el.height; activeGuides.push({ type: 'horizontal', position: other.y }); snappedY = true; }
                                  else if (Math.abs(bottom - obottom) < SNAP_THRESHOLD) { ny = obottom - el.height; activeGuides.push({ type: 'horizontal', position: obottom }); snappedY = true; }
                              }
                          });

                          if (!snappedX && showGrid) nx = snapToGrid(nx);
                          if (!snappedY && showGrid) ny = snapToGrid(ny);
                      }

                      if (nx < 0) nx = 0; if (nx + el.width > A4_WIDTH_PX) nx = A4_WIDTH_PX - el.width;
                      if (ny < 0) ny = 0; if (ny + el.height > A4_HEIGHT_PX) ny = A4_HEIGHT_PX - el.height;

                      newElements[elIdx] = { ...el, x: nx, y: ny };
                  }
              });
              
              setGuides(activeGuides);
              setPages(prev => prev.map(p => p.id === currentPageId ? { ...p, elements: newElements } : p));
          } else if (resizeState.isResizing && resizeState.elementId) {
              const dx = (e.clientX - resizeState.startX) / zoomLevel;
              const dy = (e.clientY - resizeState.startY) / zoomLevel;
              const currentEl = currentElements.find(el => el.id === resizeState.elementId);
              if (currentEl) {
                  let nw = Math.max(50, resizeState.initialWidth + dx);
                  let nh = Math.max(50, resizeState.initialHeight + dy);
                  if (showGrid) { nw = snapToGrid(nw); nh = snapToGrid(nh); }
                  
                  if (currentEl.x + nw > A4_WIDTH_PX) nw = A4_WIDTH_PX - currentEl.x;
                  if (currentEl.y + nh > A4_HEIGHT_PX) nh = A4_HEIGHT_PX - currentEl.y;
                  if (nw > 0 && nh > 0) {
                      const updated = { ...currentEl, width: nw, height: nh };
                      const newElements = currentElements.map(el => el.id === resizeState.elementId ? updated : el);
                      setPages(prev => prev.map(p => p.id === currentPageId ? { ...p, elements: newElements } : p));
                  }
              }
          }
      };
      const handleMouseUp = () => {
          if (dragInfo) {
              const updatedElements = resolveCollisions(applyGravity(currentElements));
              setPages(prev => prev.map(p => p.id === currentPageId ? { ...p, elements: updatedElements } : p));
              updatePages(pages.map(p => p.id === currentPageId ? { ...p, elements: updatedElements } : p));
              setDragInfo(null);
              setGuides([]);
          }
          if (resizeState.isResizing) {
              setResizeState({ isResizing: false, direction: null, startX: 0, startY: 0, initialX: 0, initialY: 0, initialWidth: 0, initialHeight: 0, elementId: null });
              updatePages(pages);
          }
      };
      window.addEventListener('mousemove', handleMouseMove); window.addEventListener('mouseup', handleMouseUp);
      return () => { window.removeEventListener('mousemove', handleMouseMove); window.removeEventListener('mouseup', handleMouseUp); };
  }, [dragInfo, resizeState, currentElements, currentPageId, pages, showGrid, zoomLevel, selectedIds]);

  useEffect(() => {
    const handleKeyDown = (e: KeyboardEvent) => {
      const target = e.target as HTMLElement;
      if (target.tagName === 'INPUT' || target.tagName === 'TEXTAREA' || target.isContentEditable) return;
      if (e.key === 'Delete' || e.key === 'Backspace') {
        if (selectedIds.size > 0) {
            const newPages = pages.map(p => {
                if (p.id === currentPageId) {
                    const remaining = (p.elements || []).filter(el => !selectedIds.has(el.id));
                    const compacted = applyGravity(remaining);
                    return { ...p, elements: compacted };
                }
                return p;
            });
            updatePages(newPages);
            setSelectedIds(new Set());
        }
      } else if (e.metaKey || e.ctrlKey) {
          if (e.key === 'z') { e.preventDefault(); handleUndo(); }
          if (e.key === 'y') { e.preventDefault(); handleRedo(); }
          if (e.key === 'c') { e.preventDefault(); if(selectedIds.size > 0) { setClipboard(currentElements.filter(el => selectedIds.has(el.id))); showToast("Copié !", "success"); } }
          if (e.key === 'v') { e.preventDefault(); if(clipboard) {
                  const newElements = clipboard.map(el => ({ ...el, id: uuidv4(), x: el.x + 20, y: el.y + 20 }));
                  newElements.forEach(el => { if(el.x+el.width>A4_WIDTH_PX) el.x=A4_WIDTH_PX-el.width; if(el.y+el.height>A4_HEIGHT_PX) el.y=A4_HEIGHT_PX-el.height; });
                  const updatedPageElements = [...currentElements, ...newElements];
                  const newPages = pages.map(p => p.id === currentPageId ? { ...p, elements: updatedPageElements } : p);
                  updatePages(newPages);
                  setSelectedIds(new Set(newElements.map(el => el.id)));
                  showToast("Collé !", "success");
              }
          }
      }
    };
    window.addEventListener('keydown', handleKeyDown);
    return () => window.removeEventListener('keydown', handleKeyDown);
  }, [selectedIds, pages, currentPageId, clipboard, history, historyIndex, currentElements, handleUndo, handleRedo]); // FIX: Changed handleRed to handleRedo

  return (
    <div className="flex flex-col h-screen w-screen overflow-hidden bg-slate-100 font-sans text-slate-900" onContextMenu={(e) => e.preventDefault()}>
      
      <ContextMenu 
         x={contextMenu?.x || 0} 
         y={contextMenu?.y || 0} 
         visible={contextMenu?.visible || false}
         onClose={() => setContextMenu(null)}
         onAction={handleContextAction}
         hasSelection={selectedIds.size > 0}
      />

      <Toolbar 
        onAddElement={addElement} 
        onOpenAI={() => setIsAIModalOpen(true)}
        onPrint={handlePrint}
        onImageUpload={handleImageUpload}
        onStlUpload={handleStlUpload}
        onImportDrive={() => setIsDriveModalOpen(true)}
        onSaveProject={handleSaveProject}
        onOpenLoadProject={() => setIsLoadProjectModalOpen(true)}
        onExportHTML={handleExportHTML}
        onPreview={() => setIsPreviewModalOpen(true)}
        onViewSource={() => setIsSourceModalOpen(true)}
        onOpenSettings={() => setIsSettingsModalOpen(true)}
        onLoadDemo={handleLoadDemo}
        onExportPDF={handleExportPDF}
        onOpenData={() => setIsDataModalOpen(true)} 
        onOpenTextbookGen={() => setIsTextbookModalOpen(true)}
        showGrid={showGrid}
        onToggleGrid={() => setShowGrid(!showGrid)}
        canUndo={historyIndex > 0}
        canRedo={historyIndex < history.length - 1}
        onUndo={handleUndo}
        onRedo={handleRedo}
        onDelete={() => selectedIds.forEach(id => deleteElement(id))}
        onCopy={handleCopy}
        selectionCount={selectedIds.size}
        onAlign={handleAlign}
      />

      <div className="flex-1 flex overflow-hidden relative">
          <div className="w-48 bg-white border-r border-slate-200 h-full z-20 flex-shrink-0">
             <PageNavigator 
                pages={pages || []}
                currentPageId={currentPageId} 
                onSelectPage={(id) => {
                    setCurrentPageId(id);
                    const el = pageRefs.current[id];
                    if (el) el.scrollIntoView({ behavior: 'smooth', block: 'center' });
                }} 
                onAddPage={handleAddPage} 
                onDeletePage={handleDeletePage}
                onDuplicatePage={handleDuplicatePage}
                onToggleStructure={handleToggleStructure}
                settings={settings}
            />
          </div>

          <div className="flex-1 bg-slate-100 overflow-auto flex flex-col items-center p-8 relative z-0 gap-8" onMouseDown={(e) => handleCanvasMouseDown(e, '')}>
              <div style={{ transform: `scale(${zoomLevel})`, transformOrigin: 'top center', display: 'flex', flexDirection: 'column', gap: '40px' }}>
                  {(pages || []).map((page, index) => (
                      <div 
                        key={page.id}
                        ref={(el) => { pageRefs.current[page.id] = el; }}
                        className={`relative bg-white shadow-lg transition-all duration-200 ${page.id === currentPageId ? 'ring-4 ring-indigo-500/20' : ''}`} 
                        style={{ width: A4_WIDTH_PX, height: A4_HEIGHT_PX, ...getPageBackgroundStyle(page) }}
                        onMouseDown={(e) => { e.stopPropagation(); handleCanvasMouseDown(e, page.id); }}
                        onContextMenu={handleContextMenu}
                      >
                          <div className="absolute -left-12 top-0 text-xs font-bold text-slate-400 bg-slate-200 px-2 py-1 rounded">{index + 1}</div>
                          {showGrid && <div className="absolute inset-0 pointer-events-none z-0" style={{ backgroundImage: 'linear-gradient(#e2e8f0 1px, transparent 1px), linear-gradient(90deg, #e2e8f0 1px, transparent 1px)', backgroundSize: '20px 20px' }}></div>}
                          
                          {/* Alignment Guides */}
                          {page.id === currentPageId && guides.map((guide, i) => (
                              <div 
                                key={i}
                                className="absolute bg-indigo-500 z-[100] pointer-events-none"
                                style={{
                                    left: guide.type === 'vertical' ? guide.position : 0,
                                    top: guide.type === 'horizontal' ? guide.position : 0,
                                    width: guide.type === 'vertical' ? '1px' : '100%',
                                    height: guide.type === 'vertical' ? '100%' : '1px'
                                }}
                              />
                          ))}

                          {(page.elements || []).map(el => (
                              <div
                                  key={el.id}
                                  style={{ position: 'absolute', left: el.x, top: el.y, width: el.width, height: el.height, zIndex: el.style?.zIndex ?? 1, cursor: interactingId === el.id ? 'default' : (selectedIds.has(el.id) ? 'move' : 'pointer') }}
                                  onMouseDown={(e) => handleMouseDown(e, el.id)}
                                  className={`group ${selectedIds.has(el.id) ? 'ring-2 ring-indigo-500 z-50' : 'hover:ring-1 hover:ring-indigo-300'}`}
                              >
                                  <ElementRenderer 
                                     element={el} 
                                     isSelected={selectedIds.has(el.id)} 
                                     isDragging={!!dragInfo && selectedIds.has(el.id)}
                                     isResizing={resizeState.isResizing && resizeState.elementId === el.id}
                                     isInteracting={interactingId === el.id}
                                     onInteract={() => setInteractingId(el.id)}
                                     onOpenAI={(id) => { setTargetSectionId(id); setIsAIModalOpen(true); }}
                                     onRegenerate={handleRegenerateElement}
                                     onNavigate={(targetId) => {
                                         setCurrentPageId(targetId);
                                         const el = pageRefs.current[targetId];
                                         if (el) el.scrollIntoView({ behavior: 'smooth', block: 'center' });
                                     }}
                                     labelPrefix={structureData.numberingMap[el.id]}
                                     extraData={el.type === ElementType.TOC ? (() => {
                                         const summaryPages = (pages || []).filter(p => p.type === 'summary');
                                         const tocPageIndex = summaryPages.findIndex(p => p.id === page.id);
                                         const tocTotalPages = summaryPages.length;
                                         const start = tocPageIndex * MAX_TOC_ITEMS;
                                         const slice = structureData.tocList.slice(start, start + MAX_TOC_ITEMS);
                                         return { items: slice, pageIndex: tocPageIndex + 1, totalPages: tocTotalPages, isContinuation: tocPageIndex > 0 };
                                     })() : undefined}
                                     settings={settings}
                                  />
                                  {selectedIds.has(el.id) && !interactingId && (
                                      <div 
                                          className="absolute bottom-0 right-0 w-4 h-4 bg-white border-2 border-indigo-500 rounded-full cursor-se-resize z-50 hover:scale-125 transition-transform shadow-sm"
                                          onMouseDown={(e) => {
                                              e.stopPropagation();
                                              setResizeState({ isResizing: true, direction: 'se', startX: e.clientX, startY: e.clientY, initialX: el.x, initialY: el.y, initialWidth: el.width, initialHeight: el.height, elementId: el.id });
                                          }}
                                      />
                                  )}
                              </div>
                          ))}
                      </div>
                  ))}
              </div>
          </div>

          <div className="w-80 bg-white border-l border-slate-200 h-full z-20 flex-shrink-0">
             <PropertiesPanel 
                elements={currentElements.filter(el => selectedIds.has(el.id))} 
                currentPage={currentPage}
                onUpdate={updateElement} 
                onDelete={deleteElement} 
                onUpdatePage={handleUpdatePage}
                availableBackgrounds={backgroundHistory}
                onRegisterBackground={handleRegisterBackground}
             />
          </div>
      </div>

      <footer className="h-10 bg-slate-900 text-slate-400 text-xs flex items-center justify-between px-4 z-50 flex-shrink-0 border-t border-slate-800">
          <div className="flex items-center gap-3">
              <span className="text-white font-bold tracking-tight">Editeur Manuel Scolaire Pro</span>
              <span className="bg-indigo-600 text-white px-1.5 py-0.5 rounded text-[10px] font-bold">v2.1</span>
          </div>
          <div className="flex items-center gap-2 bg-slate-800 rounded px-2 py-1">
              <button onClick={() => setZoomLevel(Math.max(0.25, zoomLevel - 0.1))} className="text-white hover:text-indigo-400 font-bold px-2">-</button>
              <span className="min-w-[40px] text-center font-mono text-white">{Math.round(zoomLevel * 100)}%</span>
              <button onClick={() => setZoomLevel(Math.min(2, zoomLevel + 0.1))} className="text-white hover:text-indigo-400 font-bold px-2">+</button>
              <button onClick={() => setZoomLevel(1)} className="text-[10px] text-slate-500 hover:text-white ml-2 border-l border-slate-700 pl-2">Reset</button>
          </div>
          <div className="flex items-center gap-4">
               <span>{(pages || []).length} page(s)</span>
               <span className="opacity-50">|</span>
               <span>A4 Portrait (794 x 1123 px)</span>
          </div>
      </footer>

      {(isPrinting || isNativePrinting) && (
          <div className="print-only" ref={printContainerRef} style={{ display: 'block', position: 'absolute', top: 0, left: 0, zIndex: -50, width: '210mm' }}>
             {(pages || []).map((page, idx) => (
                 <div key={page.id} className="page-a4-print" style={{ position: 'relative', width: '210mm', height: '297mm', pageBreakAfter: 'always', ...getPageBackgroundStyle(page) }}>
                     {(page.elements || []).map(el => (
                         <div key={el.id} style={{ position: 'absolute', left: el.x, top: el.y, width: el.width, height: el.height, zIndex: el.style?.zIndex ?? 1 }}>
                             <ElementRenderer element={el} isPrint={true} labelPrefix={structureData.numberingMap[el.id]} settings={settings} />
                         </div>
                     ))}
                     {page.type === 'standard' && <div className="print-page-number">{idx + 1}</div>}
                 </div>
             ))}
          </div>
      )}

      <AIModal 
        isOpen={isAIModalOpen} 
        onClose={() => { setIsAIModalOpen(false); setTargetSectionId(null); }} 
        onGenerated={(content, type, prompt) => {
             if (targetSectionId) {
                 // Determine element type dynamically based on AI result
                 let newType = ElementType.HTML;
                 if (type === 'image') newType = ElementType.IMAGE;
                 else if (type === 'svg') newType = ElementType.SVG;
                 else if (type === 'qcm') newType = ElementType.QCM;
                 else if (type === 'fill_in_the_blanks') newType = ElementType.FILL_IN_THE_BLANKS;
                 else if (type === 'matching') newType = ElementType.MATCHING;
                 else if (type === 'timeline') newType = ElementType.TIMELINE;
                 else if (type === 'flashcards') newType = ElementType.FLASHCARDS;
                 else if (type === 'true_false') newType = ElementType.TRUE_FALSE;
                 else if (type === 'mind_map') newType = ElementType.MIND_MAP;
                 else if (type === 'threed_model') newType = ElementType.THREED_MODEL;
                 else if (type === 'video') newType = ElementType.VIDEO;
                 else if (type === 'connect_dots') newType = ElementType.CONNECT_DOTS;
                 else if (type === 'audio') newType = ElementType.AUDIO;
                 else if (type === 'text') newType = ElementType.TEXT;
                 else if (type === 'html') newType = ElementType.HTML;

                 const currentEl = currentElements.find(e => e.id === targetSectionId);
                 const baseStyle = currentEl ? { ...currentEl.style } : { zIndex: 1, backgroundColor: 'transparent' };
                 const bg = 'backgroundColor' in baseStyle ? baseStyle.backgroundColor : 'transparent';

                 updateElement(targetSectionId, { 
                     type: newType, 
                     content, 
                     prompt: prompt,
                     style: { 
                         ...baseStyle, 
                         backgroundColor: (newType === ElementType.IMAGE || newType === ElementType.THREED_MODEL || newType === ElementType.SVG) ? 'transparent' : bg, 
                         borderWidth: 0,
                         borderColor: 'transparent',
                         zIndex: baseStyle.zIndex || 1
                     } 
                 });
             } else {
                 handleAIGenerated(content, type, prompt); 
             }
        }} 
        currentPageType={currentPage?.type || 'standard'}
        dataSources={dataSources}
      />
      
      <SettingsModal 
         isOpen={isSettingsModalOpen}
         onClose={() => setIsSettingsModalOpen(false)}
         settings={settings}
         onSave={setSettings}
         onReset={() => setSettings(DEFAULT_SETTINGS)}
      />

      <GoogleDriveModal 
         isOpen={isDriveModalOpen}
         onClose={() => setIsDriveModalOpen(false)}
         onImport={addElement}
         projectData={{ id: uuidv4(), name: "Mon Manuel Scololaire", version: "1.0.0", pages: pages || [], updatedAt: Date.now() }}
      />

      <DataModal 
          isOpen={isDataModalOpen}
          onClose={() => setIsDataModalOpen(false)}
          onImportData={handleDataImport}
          existingSources={dataSources}
      />

      <LoadProjectModal 
          isOpen={isLoadProjectModalOpen}
          onClose={() => setIsLoadProjectModalOpen(false)}
          dataSources={dataSources}
          onLoadSource={handleLoadFromSource}
          onLoadLocal={handleLoadProject}
      />
      
      <TextbookGeneratorModal 
          isOpen={isTextbookModalOpen} 
          onClose={() => setIsTextbookModalOpen(false)}
          onProjectGenerated={handleProjectGenerated}
          currentProject={{ id: "temp", name: "Current Project", version: "1.0.0", pages: pages || [], updatedAt: Date.now(), dataSources: dataSources }} // Pass current project with version
      />

      <PreviewModal isOpen={isPreviewModalOpen} onClose={() => setIsPreviewModalOpen(false)} projectData={{ id: uuidv4(), name: "Aperçu", version: "1.0.0", pages: pages || [], updatedAt: Date.now(), dataSources }} />
      <SourceViewModal isOpen={isSourceModalOpen} onClose={() => setIsSourceModalOpen(false)} projectData={{ id: uuidv4(), name: "Projet", version: "1.0.0", pages: pages || [], updatedAt: Date.now(), dataSources }} />
      
      {toast && <Toast message={toast.msg} type={toast.type} onClose={() => setToast(null)} />}
    </div>
  );
};

export default App;
