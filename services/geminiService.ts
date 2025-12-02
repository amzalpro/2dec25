import { GoogleGenAI, Modality } from "@google/genai";
import { Project, Page, PageElement, ElementType, PageType } from '../types';

// Access API key safely
const apiKey = process.env.API_KEY;
// Global instance for standard calls
const ai = new GoogleGenAI({ apiKey: apiKey || 'dummy' });

// --- COMMON PROMPTS ---
const HTML_FORMAT_INSTRUCTION = `Retourne UNIQUEMENT le code HTML brut (avec <style> et <script> inclus) sans balises markdown ni \`\`\`html.`;
const STYLE_INSTRUCTION = `
IMPORTANT - CHARTE GRAPHIQUE OBLIGATOIRE (Modern Science/Industrial):
Utilise impérativement ce style CSS dans la balise <style>:
:root { --primary: #4f46e5; --primary-hover: #4338ca; --bg: #ffffff; --text: #1e293b; --border: #e2e8f0; --success: #16a34a; --error: #dc2626; }
body { margin: 0; padding: 10px; width: 100%; height: 100vh; overflow: hidden; display: flex; flex-direction: column; align-items: center; justify-content: center; font-family: 'Inter', system-ui, sans-serif; background-color: var(--bg); color: var(--text); box-sizing: border-box; }
* { box-sizing: border-box; }
h2 { font-size: 1.2rem; color: #0f172a; text-transform: uppercase; letter-spacing: 0.05em; text-align: center; margin-bottom: 1rem; }
button { background: var(--primary); color: white; border: none; padding: 8px 16px; border-radius: 6px; font-weight: 600; cursor: pointer; transition: all 0.2s; box-shadow: 0 2px 4px rgba(79, 70, 229, 0.15); }
button:hover { background: var(--primary-hover); transform: translateY(-1px); box-shadow: 0 4px 6px rgba(79, 70, 229, 0.2); }
button:disabled { background: #cbd5e1; cursor: not-allowed; transform: none; }
.card { background: white; border: 1px solid var(--border); border-radius: 12px; padding: 20px; box-shadow: 0 4px 6px -1px rgba(0,0,0,0.05); width: 95%; max-width: 100%; max-height: 95vh; overflow-y: auto; }
`;

// --- HELPERS ---

// Helper to convert Uint8Array to Base64 string safely
function uint8ToBase64(uint8arr: Uint8Array): string {
    let binary = '';
    for (let i = 0; i < uint8arr.byteLength; i++) {
        binary += String.fromCharCode(uint8arr[i]);
    }
    return btoa(binary);
}

function pcmToWav(base64Pcm: string, sampleRate: number = 24000): string {
    const binaryString = atob(base64Pcm);
    const len = binaryString.length;
    const bytes = new Uint8Array(len);
    for (let i = 0; i < len; i++) {
        bytes[i] = binaryString.charCodeAt(i);
    }

    const wavHeader = new ArrayBuffer(44);
    const view = new DataView(wavHeader);

    // RIFF identifier
    writeString(view, 0, 'RIFF');
    // file length
    view.setUint32(4, 36 + bytes.length, true);
    // RIFF type
    writeString(view, 8, 'WAVE'); 
    // format chunk identifier
    writeString(view, 12, 'fmt ');
    // format chunk length
    view.setUint32(16, 16, true);
    // sample format (raw)
    view.setUint16(20, 1, true);
    // channel count
    view.setUint16(22, 1, true);
    // sample rate
    view.setUint32(24, sampleRate, true);
    // byte rate (sampleRate * blockAlign)
    view.setUint32(28, sampleRate * 2, true);
    // block align (channel count * bytes per sample)
    view.setUint16(32, 2, true);
    // bits per sample
    view.setUint16(34, 16, true);
    // data chunk identifier
    writeString(view, 36, 'data');
    // data chunk length
    view.setUint32(40, bytes.length, true);

    // Combine header and data
    const wavBytes = new Uint8Array(wavHeader.byteLength + bytes.byteLength);
    wavBytes.set(new Uint8Array(wavHeader), 0);
    wavBytes.set(bytes, wavHeader.byteLength);

    // Convert back to base64
    return uint8ToBase64(wavBytes);
}

function writeString(view: DataView, offset: number, string: string) {
    for (let i = 0; i < string.length; i++) {
        view.setUint8(offset + i, string.charCodeAt(i));
    }
}

// Helper to normalize image to ensuring valid base64 and compatible MIME type
const normalizeImageForGemini = async (input: string): Promise<{ data: string; mimeType: string } | null> => {
    return new Promise((resolve) => {
        if (!input || typeof input !== 'string') {
            console.warn("normalizeImageForGemini: Empty or invalid input");
            resolve(null);
            return;
        }

        // Validate that input looks like an image source to avoid loading text prompts as URL
        const isUrl = input.startsWith('http://') || input.startsWith('https://');
        const isDataUri = input.startsWith('data:');
        const isBlob = input.startsWith('blob:');

        if (!isUrl && !isDataUri && !isBlob) {
             console.warn("normalizeImageForGemini: Input is not a valid image source (URL or Data URI). Skipping normalization.");
             resolve(null);
             return;
        }

        const img = new Image();
        
        // Only set crossOrigin if it is NOT a data URI to avoid potential issues with some browsers/environments
        if (!input.startsWith('data:')) {
            img.crossOrigin = "Anonymous";
        }
        
        img.onload = () => {
            try {
                const canvas = document.createElement('canvas');
                // Limit max size to prevent payload issues (e.g. 1024px max dimension for editing is safer and faster)
                let width = img.width;
                let height = img.height;
                const maxDim = 1024;
                
                if (width > maxDim || height > maxDim) {
                    const ratio = width / height;
                    if (width > height) {
                        width = maxDim;
                        height = width / ratio;
                    } else {
                        height = maxDim;
                        width = height * ratio;
                    }
                }
                
                canvas.width = width;
                canvas.height = height;
                
                const ctx = canvas.getContext('2d');
                if (!ctx) {
                    resolve(null);
                    return;
                }
                
                // White background to handle transparent PNGs converting to JPEG (Gemini prefers standard images)
                ctx.fillStyle = '#FFFFFF';
                ctx.fillRect(0, 0, width, height);
                ctx.drawImage(img, 0, 0, width, height);
                
                // Export as JPEG for compatibility and compression
                const dataUrl = canvas.toDataURL('image/jpeg', 0.85);
                const parts = dataUrl.split('base64,');
                
                if (parts.length === 2) {
                    resolve({
                        mimeType: 'image/jpeg',
                        data: parts[1]
                    });
                } else {
                    console.error("Failed to extract base64 data from canvas");
                    resolve(null);
                }
            } catch (e) {
                console.error("Canvas processing error:", e);
                resolve(null);
            }
        };

        img.onerror = (err) => {
            // Silently resolve null if load fails (expected for text placeholders)
            console.warn("Image load error in normalizeImageForGemini. Input might be invalid or restricted.");
            resolve(null);
        };

        img.src = input;
    });
};

// Helper function to strip heavy assets from project before sending to AI
const stripAssets = (project: Project): { strippedProject: Project, assetMap: Map<string, string> } => {
    const assetMap = new Map<string, string>();
    const strippedProject = JSON.parse(JSON.stringify(project)) as Project; // Deep copy

    for (const page of strippedProject.pages) {
        if (page.backgroundImage && page.backgroundImage.startsWith('data:')) {
            const key = `BG_${page.id}`;
            assetMap.set(key, page.backgroundImage);
            page.backgroundImage = `{{ASSET_BG:${key}}}`;
        }

        for (const el of page.elements) {
            // Check for base64 content or very large text content (e.g. huge SVG or HTML)
            // Limit set to ~1000 chars to allow for some text content but strip heavy stuff
            if (el.content && (el.content.startsWith('data:') || el.content.length > 2000)) {
                // Keep the ID as key, but if multiple elements have same ID (shouldn't happen), use a composite
                assetMap.set(el.id, el.content);
                el.content = `{{ASSET:${el.id}}}`;
            }
        }
    }
    return { strippedProject, assetMap };
};

// Helper function to restore assets after AI modification
const restoreAssets = (project: Project, assetMap: Map<string, string>): Project => {
    for (const page of project.pages) {
        if (page.backgroundImage && page.backgroundImage.startsWith('{{ASSET_BG:')) {
            const key = page.backgroundImage.replace('{{ASSET_BG:', '').replace('}}', '');
            if (assetMap.has(key)) {
                page.backgroundImage = assetMap.get(key);
            }
        }

        for (const el of page.elements) {
            if (el.content && el.content.startsWith('{{ASSET:')) {
                const key = el.content.replace('{{ASSET:', '').replace('}}', '');
                if (assetMap.has(key)) {
                    el.content = assetMap.get(key) || "";
                }
            }
        }
    }
    return project;
};


// --- GENERATORS ---

export const generateEducationalText = async (prompt: string, level: string, type: 'standard' | 'definition' = 'standard', options?: { useSearch?: boolean, useThinking?: boolean }): Promise<string> => {
  if (!apiKey) return "Erreur: Clé API manquante.";
  
  let systemInstruction = `Tu es un assistant pédagogique expert. Niveau: ${level}.`;
  if (type === 'definition') systemInstruction += " Définition claire et académique.";
  else systemInstruction += " Contenu éducatif clair et concis.";

  try {
    let model = 'gemini-2.5-flash-lite'; // Default to fast model
    let config: any = { systemInstruction };

    // Apply advanced configurations
    if (options?.useThinking) {
        // Thinking Mode using Gemini 3 Pro
        model = 'gemini-3-pro-preview';
        config = {
            thinkingConfig: { thinkingBudget: 32768 } // Max budget for deep reasoning
        };
    } else if (options?.useSearch) {
        // Search Grounding using Gemini 2.5 Flash
        model = 'gemini-2.5-flash';
        config = {
            systemInstruction,
            tools: [{ googleSearch: {} }]
        };
    }

    const response = await ai.models.generateContent({ 
        model, 
        contents: `Sujet: ${prompt}.`, 
        config 
    });
    
    return response.text || "Aucun contenu.";
  } catch (e) { 
      console.error(e);
      return "Erreur lors de la génération."; 
  }
};

export const editImageWithGemini = async (base64Image: string, prompt: string): Promise<string | null> => {
    if (!apiKey) return null;
    try {
        // Normalize image using canvas to ensure clean JPEG base64
        const normalized = await normalizeImageForGemini(base64Image);
        
        if (!normalized) {
            console.warn("editImageWithGemini: Failed to normalize image. Content might be text or invalid.");
            return null;
        }

        // Use Gemini 2.5 Flash Image for editing (Nano Banana)
        const response = await ai.models.generateContent({
            model: 'gemini-2.5-flash-image',
            contents: [
                {
                    parts: [
                        { inlineData: { data: normalized.data, mimeType: normalized.mimeType } },
                        { text: prompt }
                    ]
                }
            ]
        });

        const candidate = response.candidates?.[0];
        if (candidate?.content?.parts) {
            for (const part of candidate.content.parts) {
                if (part.inlineData) {
                    return `data:${part.inlineData.mimeType};base64,${part.inlineData.data}`;
                }
            }
        }
        return null;
    } catch (e: any) {
        console.error("Image editing error:", e.message || e);
        return null;
    }
};

export const generateEducationalImage = async (prompt: string): Promise<string | null> => {
  if (!apiKey) return null;
  try {
    // Try High Quality model first (Gemini 3 Pro Image)
    const response = await ai.models.generateContent({
        model: 'gemini-3-pro-image-preview',
        contents: {
            parts: [{ text: `Illustration pédagogique scolaire, style clair: ${prompt}` }]
        },
        config: {
            imageConfig: {
                aspectRatio: "4:3",
                imageSize: "1K"
            }
        }
    });

    for (const part of response.candidates?.[0]?.content?.parts || []) {
        if (part.inlineData) {
            return `data:${part.inlineData.mimeType};base64,${part.inlineData.data}`;
        }
    }
    return null;
  } catch (e: any) {
      // Check for Resource Exhausted (429) specifically
      if (e.message && (e.message.includes('429') || e.message.includes('RESOURCE_EXHAUSTED'))) {
          console.warn("Quota exceeded for image generation (Gemini 3 Pro). Skipping fallback to preserve quota.");
          return null;
      }

      console.warn("Gemini 3 Pro Image gen failed, trying fallback...", e.message);
      
      // Fallback to Flash Image if Pro fails (e.g. 403 Permission Denied or other non-quota errors)
      if (e.message && (e.message.includes('403') || e.message.includes('PERMISSION_DENIED') || e.message.includes('400'))) {
          try {
              const fallbackResponse = await ai.models.generateContent({
                  model: 'gemini-2.5-flash-image',
                  contents: {
                      parts: [{ text: `Illustration pédagogique scolaire: ${prompt}` }]
                  },
                  config: {
                      imageConfig: {
                          aspectRatio: "4:3"
                      }
                  }
              });
              
              for (const part of fallbackResponse.candidates?.[0]?.content?.parts || []) {
                  if (part.inlineData) {
                      return `data:${part.inlineData.mimeType};base64,${part.inlineData.data}`;
                  }
              }
          } catch (fallbackError: any) {
              if (fallbackError.message && (fallbackError.message.includes('429') || fallbackError.message.includes('RESOURCE_EXHAUSTED'))) {
                  console.warn("Quota exceeded for fallback image generation.");
              } else {
                  console.error("Fallback image gen failed:", fallbackError);
              }
          }
      }
      
      return null; 
  }
};

export const generatePageTexture = async (prompt: string): Promise<string | null> => {
    if (!apiKey) return null;
    try {
      // Gemini 2.5 Flash Image (Nano Banana) for textures
      const response = await ai.models.generateContent({
          model: 'gemini-2.5-flash-image',
          contents: {
              parts: [{ text: `Background texture, seamless pattern, subtle, educational stationery style: ${prompt}` }]
          },
          config: {
              imageConfig: {
                  aspectRatio: "3:4" // Portrait for page background
              }
          }
      });
      
      for (const part of response.candidates?.[0]?.content?.parts || []) {
        if (part.inlineData) {
            return `data:${part.inlineData.mimeType};base64,${part.inlineData.data}`;
        }
      }
      return null;
    } catch (e) { 
        console.error("Texture gen error:", e);
        return null; 
    }
};

export const generateEducationalVideo = async (prompt: string, aspectRatio: '16:9' | '9:16' = '16:9'): Promise<string | null> => {
  const win = window as any;
  if (win.aistudio) {
    const hasKey = await win.aistudio.hasSelectedApiKey();
    if (!hasKey) {
        await win.aistudio.openSelectKey();
    }
  }

  const currentApiKey = process.env.API_KEY;
  if (!currentApiKey) return null;

  // Re-instantiate with potentially updated key
  const localAi = new GoogleGenAI({ apiKey: currentApiKey });

  try {
    let operation = await localAi.models.generateVideos({
      model: 'veo-3.1-fast-generate-preview',
      prompt: prompt,
      config: {
        numberOfVideos: 1,
        resolution: '720p',
        aspectRatio: aspectRatio
      }
    });

    while (!operation.done) {
      await new Promise(resolve => setTimeout(resolve, 2000));
      operation = await localAi.operations.getVideosOperation({operation: operation});
    }

    const downloadLink = operation.response?.generatedVideos?.[0]?.video?.uri;
    if (!downloadLink) return null;

    // Use currentApiKey as it might have been set by the user picker
    const response = await fetch(`${downloadLink}&key=${currentApiKey}`);
    const blob = await response.blob();
    return URL.createObjectURL(blob);
  } catch (e: any) {
    console.error("Video generation error:", e);
    if (e.message && e.message.includes("Requested entity was not found")) {
        const win = window as any;
        if (win.aistudio) {
            await win.aistudio.openSelectKey();
        }
    }
    return null;
  }
};

export const searchYoutubeVideos = async (query: string): Promise<{title: string, url: string, description: string}[]> => {
    if (!apiKey) return [];
    try {
        const response = await ai.models.generateContent({
            model: 'gemini-2.5-flash',
            contents: `Trouve 4 vidéos éducatives pertinentes sur YouTube ou autre à propos de : "${query}".
            Retourne UNIQUEMENT un tableau JSON valide.
            Format attendu: [{"title": "Titre", "url": "Lien URL", "description": "Court résumé"}]
            N'ajoute pas de texte avant ou après le JSON.`,
            config: {
                tools: [{ googleSearch: {} }],
            }
        });
        
        let text = response.text || "[]";
        text = text.replace(/```json/g, '').replace(/```/g, '').trim();
        
        if (text) {
            return JSON.parse(text);
        }
        return [];
    } catch (e) {
        console.error("Video search error", e);
        return [];
    }
};

export const generateSpeech = async (text: string): Promise<string | null> => {
    if (!apiKey) return null;
    try {
        const response = await ai.models.generateContent({
            model: "gemini-2.5-flash-preview-tts",
            contents: { parts: [{ text: text }] },
            config: {
                responseModalities: [Modality.AUDIO],
                speechConfig: {
                    voiceConfig: {
                        prebuiltVoiceConfig: { voiceName: 'Kore' },
                    },
                },
            },
        });

        const rawPcm = response.candidates?.[0]?.content?.parts?.[0]?.inlineData?.data;
        if (!rawPcm) return null;

        const wavBase64 = pcmToWav(rawPcm, 24000);
        return `data:audio/wav;base64,${wavBase64}`;
    } catch (e) {
        console.error("Speech generation error:", e);
        return null;
    }
};

export const generateEducationalSvg = async (prompt: string): Promise<string> => {
  if (!apiKey) return "";
  try {
    const response = await ai.models.generateContent({ model: 'gemini-2.5-flash', contents: `Illustration SVG vectorielle pédagogique sur: ${prompt}. viewBox défini, width/height 100%. Code SVG brut uniquement.` });
    return (response.text || "").replace(/```xml/g, '').replace(/```svg/g, '').replace(/```/g, '');
  } catch (e) { return ""; }
};

export const generateMiniApp = async (prompt: string): Promise<string> => {
  if (!apiKey) return "";
  try {
    const response = await ai.models.generateContent({ 
        model: 'gemini-3-pro-preview', // Pro for complex coding
        contents: `Génère un composant web interactif éducatif complet (mini-app) sur: ${prompt}. ${HTML_FORMAT_INSTRUCTION} ${STYLE_INSTRUCTION} Le code doit être autonome, responsive et didactique.` 
    });
    return (response.text || "").replace(/```html/g, '').replace(/```/g, '');
  } catch (e) { console.error(e); return ""; }
};

export const generateQCM = async (prompt: string, level: string, count: number = 3): Promise<string> => {
  if (!apiKey) return "[]";
  try {
    const response = await ai.models.generateContent({
        model: 'gemini-2.5-flash-lite',
        contents: `Génère un QCM JSON éducatif sur : "${prompt}". Niveau: ${level}.
        Nombre de questions: ${count}.
        Format JSON strict: [{"question": "...", "options": ["A", "B", "C"], "correctIndex": 0}, ...].
        Pas de markdown.`
    });
    return (response.text || "[]").replace(/```json/g, '').replace(/```/g, '').trim();
  } catch (e) { console.error(e); return "[]"; }
};

export const generateCoverPage = async (title: string, subtitle: string, author: string, description: string): Promise<string> => {
    if (!apiKey) return "";
    try {
        const response = await ai.models.generateContent({
            model: 'gemini-3-pro-preview', // Pro for creative design
            contents: `Crée le code HTML/CSS complet d'une page de couverture de manuel scolaire professionnel et moderne.
            Titre: ${title}
            Sous-titre: ${subtitle}
            Auteur: ${author}
            Description visuelle: ${description}
            
            ${HTML_FORMAT_INSTRUCTION}
            
            Consignes design:
            - Utilise des dégradés, des formes géométriques ou des motifs abstraits élégants en CSS/SVG.
            - Typographie soignée (Inter, Merriweather).
            - Mise en page centrée ou asymétrique moderne.
            - Utilise des couleurs harmonieuses.
            - Pas d'images externes (sauf placeholders si nécessaire, mais préférer CSS/SVG).
            - Doit remplir exactement 794x1123 pixels (A4).`
        });
        return (response.text || "").replace(/```html/g, '').replace(/```/g, '');
    } catch (e) { console.error(e); return ""; }
};

export const generateFillInTheBlanks = async (prompt: string): Promise<string> => {
    if (!apiKey) return "";
    try {
        const response = await ai.models.generateContent({
            model: 'gemini-2.5-flash',
            contents: `Génère un exercice à trous interactif HTML/JS sur : ${prompt}.
            ${HTML_FORMAT_INSTRUCTION} ${STYLE_INSTRUCTION}
            L'utilisateur doit pouvoir saisir ou glisser des mots. Feedback immédiat.`
        });
        return (response.text || "").replace(/```html/g, '').replace(/```/g, '');
    } catch(e) { console.error(e); return ""; }
};

export const generateMatchingExercise = async (prompt: string): Promise<string> => {
    if (!apiKey) return "";
    try {
        const response = await ai.models.generateContent({
            model: 'gemini-2.5-flash',
            contents: `Génère un exercice d'appariement (relier des éléments) HTML/JS sur : ${prompt}.
            ${HTML_FORMAT_INSTRUCTION} ${STYLE_INSTRUCTION}
            Utilise SVG pour dessiner les lignes ou drag & drop.`
        });
        return (response.text || "").replace(/```html/g, '').replace(/```/g, '');
    } catch(e) { console.error(e); return ""; }
};

export const generateTimeline = async (prompt: string): Promise<string> => {
    if (!apiKey) return "";
    try {
        const response = await ai.models.generateContent({
            model: 'gemini-2.5-flash',
            contents: `Génère une frise chronologique interactive HTML/CSS sur : ${prompt}.
            ${HTML_FORMAT_INSTRUCTION} ${STYLE_INSTRUCTION}
            Design vertical ou horizontal, scrollable si besoin.`
        });
        return (response.text || "").replace(/```html/g, '').replace(/```/g, '');
    } catch(e) { console.error(e); return ""; }
};

export const generateFlashcards = async (prompt: string): Promise<string> => {
    if (!apiKey) return "";
    try {
        const response = await ai.models.generateContent({
            model: 'gemini-2.5-flash',
            contents: `Génère un set de flashcards (cartes mémoire) interactives HTML/JS sur : ${prompt}.
            ${HTML_FORMAT_INSTRUCTION} ${STYLE_INSTRUCTION}
            Click pour retourner la carte. Navigation entre les cartes.`
        });
        return (response.text || "").replace(/```html/g, '').replace(/```/g, '');
    } catch(e) { console.error(e); return ""; }
};

export const generateTrueFalse = async (prompt: string): Promise<string> => {
    if (!apiKey) return "";
    try {
        const response = await ai.models.generateContent({
            model: 'gemini-2.5-flash',
            contents: `Génère un exercice Vrai/Faux interactif HTML/JS sur : ${prompt}.
            ${HTML_FORMAT_INSTRUCTION} ${STYLE_INSTRUCTION}
            Liste d'affirmations avec boutons Vrai/Faux et correction.`
        });
        return (response.text || "").replace(/```html/g, '').replace(/```/g, '');
    } catch(e) { console.error(e); return ""; }
};

export const generateMindMap = async (prompt: string): Promise<string> => {
    if (!apiKey) return "";
    try {
        const response = await ai.models.generateContent({
            model: 'gemini-2.5-flash',
            contents: `Génère une carte mentale (Mind Map) interactive HTML/SVG sur : ${prompt}.
            ${HTML_FORMAT_INSTRUCTION} ${STYLE_INSTRUCTION}
            Nœuds colorés, branches connectées.`
        });
        return (response.text || "").replace(/```html/g, '').replace(/```/g, '');
    } catch(e) { console.error(e); return ""; }
};

export const generate3DModel = async (prompt: string): Promise<string> => {
    if (!apiKey) return "";
    try {
        // Using Thinking Mode to generate accurate ASCII STL geometry
        const response = await ai.models.generateContent({
            model: 'gemini-3-pro-preview',
            contents: `Génère le code ASCII STL valide pour un modèle 3D simple représentant : ${prompt}.
            Format STL ASCII standard (solid ... endsolid).
            Assure-toi que la géométrie est valide et fermée.
            Retourne UNIQUEMENT le code STL, sans explications ni markdown.`,
            config: {
                thinkingConfig: { thinkingBudget: 4096 }
            }
        });
        return (response.text || "").replace(/```stl/g, '').replace(/```/g, '').trim();
    } catch(e) { console.error(e); return ""; }
};

export const generateConnectDots = async (prompt: string): Promise<string> => {
    if (!apiKey) return "[]";
    try {
        const response = await ai.models.generateContent({
            model: 'gemini-2.5-flash',
            contents: `Pour un jeu de "points à relier" sur le thème : "${prompt}".
            Génère une liste de points (coordonnées x, y entre 10 et 90) qui dessinent une forme reconnaissable simplifiée.
            Format JSON strict : [{"x": 10, "y": 20}, {"x": 15, "y": 25}, ...].
            L'ordre des points doit suivre le tracé.
            Retourne UNIQUEMENT le JSON.`
        });
        return (response.text || "[]").replace(/```json/g, '').replace(/```/g, '').trim();
    } catch (e) { console.error(e); return "[]"; }
};

export const analyzeAndImproveText = async (text: string): Promise<string> => {
    if (!apiKey) return text;
    try {
        const response = await ai.models.generateContent({
            model: 'gemini-2.5-flash',
            contents: `Améliore le texte pédagogique suivant pour qu'il soit plus clair, engageant et structuré (garde le même sens) : "${text}"`
        });
        return response.text || text;
    } catch (e) { return text; }
};

export const modifyCodeWithAI = async (code: string, instruction: string): Promise<string> => {
    if (!apiKey) return code;
    try {
        const response = await ai.models.generateContent({
            model: 'gemini-3-pro-preview',
            contents: `Voici un code HTML/JS/CSS :
            ${code}
            
            Instruction de modification : ${instruction}
            
            Applique la modification et retourne le code complet mis à jour.
            ${HTML_FORMAT_INSTRUCTION}`
        });
        return (response.text || code).replace(/```html/g, '').replace(/```/g, '');
    } catch (e) { return code; }
};

// --- PROJECT GENERATION HELPER ---
const hydrateProjectWithAssets = async (project: Project, level: string, onProgress?: (msg: string) => void) => {
    for (let i = 0; i < project.pages.length; i++) {
        const page = project.pages[i];
        if (onProgress) onProgress(`Génération des médias page ${i+1}/${project.pages.length}...`);

        // Process elements of this page in parallel to speed up
        await Promise.all(page.elements.map(async (el) => {
             // Heuristics to skip already valid/generated content
             const isData = el.content.startsWith('data:') || el.content.startsWith('<') || el.content.startsWith('[');
             if (isData) return;

             // Store original prompt if not already present
             if (!el.prompt) el.prompt = el.content;

             // Skip short text (likely real content) but process "prompts" for complex types
             try {
                 if (el.type === ElementType.IMAGE) {
                     const img = await generateEducationalImage(el.content);
                     if (img) el.content = img;
                 } else if (el.type === ElementType.SVG) {
                     const svg = await generateEducationalSvg(el.content);
                     if (svg) el.content = svg;
                 } else if (el.type === ElementType.QCM) {
                     const qcm = await generateQCM(el.content, level);
                     if (qcm) el.content = qcm;
                 } else if (el.type === ElementType.THREED_MODEL) {
                     const stl = await generate3DModel(el.content);
                     if (stl) el.content = stl;
                 } else if (el.type === ElementType.TIMELINE) {
                     const tl = await generateTimeline(el.content);
                     if (tl) el.content = tl;
                 } else if (el.type === ElementType.MIND_MAP) {
                     const mm = await generateMindMap(el.content);
                     if (mm) el.content = mm;
                 } else if (el.type === ElementType.CONNECT_DOTS) {
                     const cd = await generateConnectDots(el.content);
                     if (cd) el.content = cd;
                 } else if (el.type === ElementType.FILL_IN_THE_BLANKS) {
                     const fitb = await generateFillInTheBlanks(el.content);
                     if (fitb) el.content = fitb;
                 } else if (el.type === ElementType.MATCHING) {
                     const mat = await generateMatchingExercise(el.content);
                     if (mat) el.content = mat;
                 } else if (el.type === ElementType.FLASHCARDS) {
                     const fl = await generateFlashcards(el.content);
                     if (fl) el.content = fl;
                 } else if (el.type === ElementType.TRUE_FALSE) {
                     const tf = await generateTrueFalse(el.content);
                     if (tf) el.content = tf;
                 }
             } catch (e) {
                 console.error(`Failed to hydrate asset ${el.type}`, e);
             }
        }));
    }
    return project;
};

export const generateFullProject = async (params: {
    title: string;
    subject: string;
    level: string;
    topics: string;
    pageCount: number;
    pageTolerance: number;
    density: 'low' | 'medium' | 'high';
    tone: string;
    includedContentTypes: string[];
    onStatusUpdate?: (msg: string) => void;
}): Promise<Project | null> => {
    if (!apiKey) return null;

    try {
        // High density instruction
        const densityInstruction = params.density === 'high' 
            ? "DENSITÉ MAXIMALE : Utilise absolument TOUT l'espace disponible. Pas de grands espaces vides. Utilise des colonnes (Element COLUMNS), des encadrés, des images larges. Une page doit contenir au moins 6-8 éléments." 
            : "Mise en page équilibrée.";

        const prompt = `
        Tu es un architecte pédagogique expert et un graphiste professionnel.
        Ton objectif est de générer un **projet de manuel scolaire complet** au format JSON pour l'application "Editeur Manuel Scolaire Pro".
        
        **Sujet du manuel :** ${params.title}
        **Matière :** ${params.subject}
        **Niveau :** ${params.level}
        **Thèmes clés :** ${params.topics}
        **Ton :** ${params.tone}
        
        **Contraintes Structurelles :**
        - Nombre de pages visé : ${params.pageCount} (tolérance +/- ${params.pageTolerance}).
        - Structure obligatoire : Couverture -> Page de Garde -> Sommaire -> [Pages de Contenu Standard] -> 4ème de Couverture.
        - Types de contenus demandés : ${params.includedContentTypes.join(', ')}.
        - ${densityInstruction}
        - IMPORTANT : Pour les éléments génératifs (IMAGE, SVG, QCM, 3D, TIMELINE, etc.), mets une description détaillée (PROMPT) dans le champ "content". L'application générera le média réel ensuite. NE METS PAS D'URL IMAGINAIRE.
        - Pour les textes, sois didactique, précis et adapté au niveau ${params.level}.
        - Pour la mise en page, calcule des coordonnées X/Y logiques pour un format A4 (794x1123 pixels).
        - Utilise "COLUMNS" pour le texte dense sur plusieurs colonnes.
        
        **Format de Sortie JSON Strict :**
        {
          "id": "uuid",
          "name": "${params.title}",
          "version": "1.0",
          "updatedAt": number,
          "pages": [
            {
              "id": "uuid",
              "type": "cover" | "white" | "summary" | "standard" | "back_cover",
              "backgroundColor": "#ffffff",
              "background": "none" | "lines" | "grid" | "seyes" | "dots",
              "elements": [
                {
                  "id": "uuid",
                  "type": "TEXT" | "IMAGE" | "SEQUENCE_TITLE" | "PART_TITLE" | "H3_TITLE" | "COLUMNS" | "QCM" | "QR_CODE" | ...,
                  "x": number,
                  "y": number,
                  "width": number,
                  "height": number,
                  "content": "string",
                  "style": { "fontSize": number, "color": "hex", "backgroundColor": "hex", ... }
                }
              ]
            }
          ]
        }
        
        Génère UNIQUEMENT le JSON valide, sans markdown.
        `;

        const response = await ai.models.generateContent({
            model: 'gemini-3-pro-preview',
            contents: prompt,
            config: {
                responseMimeType: "application/json",
                // Large token budget for full book generation
                thinkingConfig: { thinkingBudget: 16384 } 
            }
        });

        const jsonText = response.text || "{}";
        const projectData = JSON.parse(jsonText) as Project;

        // Post-process: Hydrate assets
        if (params.onStatusUpdate) params.onStatusUpdate("Génération des illustrations et exercices interactifs...");
        const hydratedProject = await hydrateProjectWithAssets(projectData, params.level, params.onStatusUpdate);
        
        return hydratedProject;

    } catch (e) {
        console.error("Full project generation error:", e);
        return null;
    }
};

export const modifyFullProject = async (currentProject: Project, instruction: string, onStatusUpdate?: (msg: string) => void): Promise<Project | null> => {
    if (!apiKey) return null;

    try {
        // 1. Strip heavy assets to reduce token count
        const { strippedProject, assetMap } = stripAssets(currentProject);
        const projectStr = JSON.stringify(strippedProject);

        const prompt = `
        Tu es un éditeur de manuel scolaire expert.
        Voici le JSON d'un projet de manuel existant (les contenus lourds comme les images sont remplacés par des marqueurs {{ASSET:...}}):
        ${projectStr}

        **Instruction de modification :**
        "${instruction}"

        **Tâche :**
        1. Analyse la structure du projet.
        2. Applique scrupuleusement les modifications demandées.
        3. Conserve la cohérence globale et le format JSON strict.
        4. IMPORTANT : Si tu conserves ou déplaces un élément existant qui contient un marqueur "{{ASSET:...}}", tu dois IMPÉRATIVEMENT garder ce marqueur tel quel dans le champ "content". Ne le modifie pas.
        5. Si tu ajoutes des NOUVEAUX éléments (IMAGES, QCM, SVG), mets une description (prompt) dans le champ "content" pour qu'ils soient générés ensuite.
        6. Retourne le JSON complet modifié.

        Génère UNIQUEMENT le JSON valide, sans markdown.
        `;

        const response = await ai.models.generateContent({
            model: 'gemini-3-pro-preview',
            contents: prompt,
            config: {
                responseMimeType: "application/json",
                thinkingConfig: { thinkingBudget: 16384 }
            }
        });

        const jsonText = response.text || "{}";
        const modifiedProject = JSON.parse(jsonText) as Project;

        // 2. Restore assets
        const restoredProject = restoreAssets(modifiedProject, assetMap);

        // 3. Hydrate potentially new assets
        if (onStatusUpdate) onStatusUpdate("Mise à jour des illustrations et exercices...");
        const level = "Collège"; 
        return await hydrateProjectWithAssets(restoredProject, level, onStatusUpdate);

    } catch (e) {
        console.error("Project modification error:", e);
        return null;
    }
};