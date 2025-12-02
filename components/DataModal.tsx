
import React, { useState } from 'react';
import { X, Database, Plus, Trash2, Link2, Download, Check, AlertCircle, FileJson, Loader2, FileCode } from 'lucide-react';
import { DataSource } from '../types';
import { v4 as uuidv4 } from 'uuid';

interface DataModalProps {
  isOpen: boolean;
  onClose: () => void;
  onImportData: (sources: DataSource[]) => void;
  existingSources: DataSource[];
}

interface InputField {
    id: string;
    name: string;
    url: string;
    status: 'idle' | 'loading' | 'success' | 'error';
    errorMsg?: string;
}

export const DataModal: React.FC<DataModalProps> = ({ isOpen, onClose, onImportData, existingSources = [] }) => {
  const [activeTab, setActiveTab] = useState<'models' | 'manual' | 'view'>('models');
  
  // Dynamic Inputs State
  const [inputs, setInputs] = useState<InputField[]>([
      { id: uuidv4(), name: 'Modèle 1', url: '', status: 'idle' }
  ]);

  // Manual JSON State
  const [manualJson, setManualJson] = useState('');
  const [manualName, setManualName] = useState('Mon Jeu de Données');

  if (!isOpen) return null;

  const handleAddField = () => {
      setInputs([...inputs, { id: uuidv4(), name: `Modèle ${inputs.length + 1}`, url: '', status: 'idle' }]);
  };

  const handleRemoveField = (id: string) => {
      if (inputs.length > 1) {
          setInputs(inputs.filter(i => i.id !== id));
      }
  };

  const updateInput = (id: string, field: keyof InputField, value: string) => {
      setInputs(inputs.map(i => i.id === id ? { ...i, [field]: value, status: 'idle' } : i));
  };

  const processGoogleDriveLink = (url: string): string => {
      // Convert Viewer link to Download link for JSON fetching
      const idMatch = url.match(/\/d\/([a-zA-Z0-9_-]+)/);
      if (idMatch && idMatch[1]) {
          return `https://drive.google.com/uc?export=download&id=${idMatch[1]}`;
      }
      return url;
  };

  const handleImport = async () => {
      const newSources: DataSource[] = [];
      const updatedInputs = [...inputs];
      let hasErrors = false;

      for (let i = 0; i < updatedInputs.length; i++) {
          const input = updatedInputs[i];
          if (!input.url.trim()) continue;

          updatedInputs[i].status = 'loading';
          updatedInputs[i].errorMsg = undefined;
          setInputs([...updatedInputs]); 

          try {
              let fetchUrl = processGoogleDriveLink(input.url);
              let response;
              
              // Attempt 1: Direct Fetch
              try {
                  const controller = new AbortController();
                  const id = setTimeout(() => controller.abort(), 5000); // 5s timeout for direct
                  response = await fetch(fetchUrl, { signal: controller.signal });
                  clearTimeout(id);
              } catch (e) {
                  // Network error (likely CORS or timeout), swallow and try proxy
                  console.warn("Direct fetch failed:", e);
              }

              // Attempt 2: CORS Proxy 1 (AllOrigins)
              if (!response || !response.ok) {
                  console.log("Direct fetch failed, trying proxy 1 (AllOrigins)...");
                  const proxyUrl = `https://api.allorigins.win/raw?url=${encodeURIComponent(fetchUrl)}`;
                  try {
                       const controller = new AbortController();
                       const id = setTimeout(() => controller.abort(), 10000); // 10s timeout
                       response = await fetch(proxyUrl, { signal: controller.signal });
                       clearTimeout(id);
                  } catch(e) { 
                      console.warn("Proxy 1 failed:", e);
                      response = undefined; 
                  }
              }

              // Attempt 3: CORS Proxy 2 (Corsproxy.io) - Fallback
              if (!response || !response.ok) {
                   console.log("Proxy 1 failed, trying proxy 2 (CorsProxy.io)...");
                   // Note: corsproxy.io appends the url directly
                   const proxyUrl2 = `https://corsproxy.io/?${encodeURIComponent(fetchUrl)}`;
                   try {
                       const controller = new AbortController();
                       const id = setTimeout(() => controller.abort(), 10000); // 10s timeout
                       response = await fetch(proxyUrl2, { signal: controller.signal });
                       clearTimeout(id);
                   } catch(e) { 
                       console.warn("Proxy 2 failed:", e);
                       response = undefined; 
                   }
              }

              if (!response || !response.ok) {
                  let statusMsg = "Échec connexion";
                  if (response) {
                      if (response.status === 408) statusMsg = "Timeout Serveur (408)";
                      else statusMsg = `HTTP ${response.status}`;
                  }
                  throw new Error(statusMsg);
              }
              
              const text = await response.text();
              let jsonData;
              try {
                jsonData = JSON.parse(text);
              } catch (e) {
                 throw new Error("Le contenu n'est pas un JSON valide.");
              }
              
              updatedInputs[i].status = 'success';
              newSources.push({
                  id: uuidv4(),
                  name: input.name,
                  sourceUrl: input.url,
                  data: jsonData,
                  timestamp: Date.now()
              });

          } catch (err: any) {
              console.error(err);
              updatedInputs[i].status = 'error';
              updatedInputs[i].errorMsg = err.message || "Erreur chargement";
              hasErrors = true;
          }
      }

      setInputs(updatedInputs);

      if (newSources.length > 0) {
          onImportData(newSources);
          if (!hasErrors) {
              setTimeout(() => {
                  onClose();
                  setInputs([{ id: uuidv4(), name: 'Modèle 1', url: '', status: 'idle' }]);
              }, 1500);
          }
      }
  };

  const handleManualImport = () => {
      try {
          if (!manualJson.trim()) return;
          const parsed = JSON.parse(manualJson);
          onImportData([{
              id: uuidv4(),
              name: manualName,
              sourceUrl: 'Manuelle',
              data: parsed,
              timestamp: Date.now()
          }]);
          onClose();
          setManualJson('');
      } catch (e) {
          alert("Le texte saisi n'est pas un JSON valide.");
      }
  };

  return (
    <div className="fixed inset-0 bg-black/50 flex items-center justify-center z-[150] no-print backdrop-blur-sm">
      <div className="bg-white rounded-xl w-full max-w-2xl shadow-2xl overflow-hidden flex flex-col h-[80vh] animate-in fade-in zoom-in duration-200">
        
        {/* Header */}
        <div className="flex justify-between items-center p-4 border-b border-slate-200 bg-slate-50">
          <h2 className="text-lg font-bold text-slate-800 flex items-center gap-2">
            <Database className="text-indigo-600" size={20} />
            Gestion des Données (Data)
          </h2>
          <button onClick={onClose} className="text-slate-400 hover:text-slate-600 p-1 rounded transition-colors">
            <X size={20} />
          </button>
        </div>

        {/* Tabs */}
        <div className="flex border-b border-slate-200 bg-white px-4">
            <button 
                onClick={() => setActiveTab('models')}
                className={`py-3 px-4 text-sm font-medium border-b-2 transition-colors ${activeTab === 'models' ? 'border-indigo-600 text-indigo-600' : 'border-transparent text-slate-500 hover:text-slate-700'}`}
            >
                Importer URL
            </button>
            <button 
                onClick={() => setActiveTab('manual')}
                className={`py-3 px-4 text-sm font-medium border-b-2 transition-colors ${activeTab === 'manual' ? 'border-indigo-600 text-indigo-600' : 'border-transparent text-slate-500 hover:text-slate-700'}`}
            >
                JSON Manuel
            </button>
            <button 
                onClick={() => setActiveTab('view')}
                className={`py-3 px-4 text-sm font-medium border-b-2 transition-colors ${activeTab === 'view' ? 'border-indigo-600 text-indigo-600' : 'border-transparent text-slate-500 hover:text-slate-700'}`}
            >
                Données Chargées ({existingSources.length})
            </button>
        </div>

        {/* Content */}
        <div className="flex-1 overflow-y-auto p-6 bg-slate-50/50">
            {activeTab === 'models' && (
                <div className="flex flex-col gap-4">
                    <div className="bg-blue-50 border border-blue-200 rounded-lg p-3 text-xs text-blue-700 flex items-start gap-2 mb-2">
                        <AlertCircle size={16} className="flex-shrink-0 mt-0.5" />
                        <div>
                            Collez les liens <strong>Google Drive</strong> (fichiers JSON) ou autres liens directs.<br/>
                            Le système utilise des proxies pour contourner les restrictions CORS. Si l'erreur <strong>HTTP 408</strong> persiste, utilisez l'onglet <strong>JSON Manuel</strong>.
                        </div>
                    </div>

                    {inputs.map((input, idx) => (
                        <div key={input.id} className="bg-white p-4 rounded-xl border border-slate-200 shadow-sm animate-in slide-in-from-bottom-2">
                            <div className="flex gap-3 mb-2">
                                <div className="flex-1">
                                    <label className="text-xs font-bold text-slate-500 mb-1 block">Nom</label>
                                    <input 
                                        type="text" 
                                        value={input.name} 
                                        onChange={(e) => updateInput(input.id, 'name', e.target.value)}
                                        className="w-full border border-slate-200 rounded px-2 py-1.5 text-sm focus:ring-2 focus:ring-indigo-500 outline-none"
                                    />
                                </div>
                                <div className="w-[60%]">
                                    <label className="text-xs font-bold text-slate-500 mb-1 block">URL JSON</label>
                                    <div className="relative">
                                        <Link2 className="absolute left-2.5 top-2 text-slate-400" size={14} />
                                        <input 
                                            type="text" 
                                            value={input.url} 
                                            onChange={(e) => updateInput(input.id, 'url', e.target.value)}
                                            className="w-full border border-slate-200 rounded pl-8 pr-2 py-1.5 text-sm focus:ring-2 focus:ring-indigo-500 outline-none"
                                            placeholder="https://drive.google.com/..."
                                        />
                                    </div>
                                </div>
                                <div className="flex items-end">
                                    <button 
                                        onClick={() => handleRemoveField(input.id)}
                                        className="p-2 text-slate-400 hover:text-red-500 hover:bg-red-50 rounded transition-colors"
                                        disabled={inputs.length === 1}
                                    >
                                        <Trash2 size={18} />
                                    </button>
                                </div>
                            </div>
                            
                            {input.status !== 'idle' && (
                                <div className="flex items-center gap-2 text-xs mt-2 border-t border-slate-100 pt-2">
                                    {input.status === 'loading' && <span className="text-indigo-600 flex items-center gap-1"><Loader2 size={12} className="animate-spin"/> Chargement (Tentative connexion)...</span>}
                                    {input.status === 'success' && <span className="text-green-600 flex items-center gap-1"><Check size={12}/> Chargé !</span>}
                                    {input.status === 'error' && <span className="text-red-500 flex items-center gap-1 font-semibold"><AlertCircle size={12}/> {input.errorMsg}</span>}
                                </div>
                            )}
                        </div>
                    ))}

                    <div className="flex justify-center mt-2">
                        <button onClick={handleAddField} className="flex items-center gap-2 text-indigo-600 bg-indigo-50 hover:bg-indigo-100 px-4 py-2 rounded-full text-sm font-medium transition-colors border border-indigo-200">
                            <Plus size={16} /> Ajouter un autre fichier
                        </button>
                    </div>
                </div>
            )}

            {activeTab === 'manual' && (
                <div className="flex flex-col gap-4 h-full">
                     <div className="bg-amber-50 border border-amber-200 rounded-lg p-3 text-xs text-amber-800 flex items-start gap-2">
                        <AlertCircle size={16} className="flex-shrink-0 mt-0.5" />
                        <div>
                            Si l'import URL échoue, ouvrez votre fichier JSON dans un éditeur de texte, copiez tout le contenu, et collez-le ici.
                        </div>
                     </div>
                     <div>
                        <label className="text-xs font-bold text-slate-500 mb-1 block">Nom du Jeu de Données</label>
                        <input 
                            type="text" 
                            value={manualName} 
                            onChange={(e) => setManualName(e.target.value)}
                            className="w-full border border-slate-200 rounded px-2 py-1.5 text-sm focus:ring-2 focus:ring-indigo-500 outline-none"
                        />
                    </div>
                    <div className="flex-1 flex flex-col">
                        <label className="text-xs font-bold text-slate-500 mb-1 block">Contenu JSON</label>
                        <textarea 
                            value={manualJson}
                            onChange={(e) => setManualJson(e.target.value)}
                            className="flex-1 w-full border border-slate-200 rounded-lg p-3 text-xs font-mono focus:ring-2 focus:ring-indigo-500 outline-none resize-none"
                            placeholder='[{"id": 1, "nom": "Exemple"}, ...]'
                        />
                    </div>
                </div>
            )}

            {activeTab === 'view' && (
                <div className="flex flex-col gap-4">
                    {existingSources.length === 0 ? (
                        <div className="text-center py-10 text-slate-400 italic">Aucune donnée importée.</div>
                    ) : (
                        existingSources.map(source => (
                            <div key={source.id} className="bg-white p-4 rounded-xl border border-slate-200 shadow-sm flex justify-between items-start">
                                <div>
                                    <h4 className="font-bold text-slate-800 flex items-center gap-2">
                                        <FileJson size={16} className="text-indigo-500" /> 
                                        {source.name}
                                    </h4>
                                    <div className="text-[10px] text-blue-500 mt-1 truncate max-w-[300px] flex items-center gap-1">
                                        {source.sourceUrl === 'Manuelle' ? <FileCode size={10} /> : <Link2 size={10} />}
                                        {source.sourceUrl}
                                    </div>
                                    <div className="text-xs text-slate-500 mt-2">
                                        JSON valide ({JSON.stringify(source.data).length} octets)
                                    </div>
                                </div>
                                <div className="text-[10px] text-slate-400 bg-slate-100 px-2 py-1 rounded">
                                    {new Date(source.timestamp).toLocaleDateString()}
                                </div>
                            </div>
                        ))
                    )}
                </div>
            )}
        </div>

        {/* Footer */}
        <div className="p-4 border-t border-slate-200 bg-white flex justify-end">
            {activeTab === 'models' && (
                <button 
                    onClick={handleImport}
                    className="flex items-center gap-2 px-6 py-2.5 bg-indigo-600 text-white rounded-lg shadow-lg shadow-indigo-200 hover:bg-indigo-700 transition-all font-medium"
                >
                    <Download size={18} /> Importer
                </button>
            )}
            {activeTab === 'manual' && (
                <button 
                    onClick={handleManualImport}
                    disabled={!manualJson.trim()}
                    className="flex items-center gap-2 px-6 py-2.5 bg-indigo-600 text-white rounded-lg shadow-lg shadow-indigo-200 hover:bg-indigo-700 transition-all font-medium disabled:opacity-50"
                >
                    <Check size={18} /> Valider le JSON
                </button>
            )}
        </div>
      </div>
    </div>
  );
};
