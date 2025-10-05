import React, { useState, useEffect, useCallback } from 'react';
import { ControlPanel } from './components/ControlPanel';
import { ResultsDisplay } from './components/ResultsDisplay';
import { PreviewModal } from './components/PreviewModal';
import { generatePosters } from './services/geminiService';
import { GenerationOptions, PosterResult } from './types';

// --- IndexedDB Storage Helpers ---
const DB_NAME = 'PosterGeneratorDB';
const STORE_NAME = 'results';
const DB_VERSION = 1;
let dbPromise: Promise<IDBDatabase> | null = null;

const getDB = (): Promise<IDBDatabase> => {
    if (!dbPromise) {
        dbPromise = new Promise((resolve, reject) => {
            const request = indexedDB.open(DB_NAME, DB_VERSION);
            request.onerror = () => {
                console.error("IndexedDB error:", request.error);
                reject(new Error("IndexedDB could not be opened."));
            };
            request.onsuccess = () => resolve(request.result);
            request.onupgradeneeded = (event) => {
                const db = (event.target as IDBOpenDBRequest).result;
                if (!db.objectStoreNames.contains(STORE_NAME)) {
                    db.createObjectStore(STORE_NAME, { keyPath: 'id' });
                }
            };
        });
    }
    return dbPromise;
};

const saveResults = async (results: PosterResult[]): Promise<void> => {
    const db = await getDB();
    const transaction = db.transaction(STORE_NAME, 'readwrite');
    const store = transaction.objectStore(STORE_NAME);
    
    // Clear previous results before adding new ones
    store.clear();
    
    results.forEach(result => {
        // File objects cannot be stored in IndexedDB, so we create a storable version.
        const { uploadedImages, ...restOptions } = result.options;
        const storableResult = { ...result, options: restOptions };
        store.put(storableResult);
    });

    return new Promise((resolve, reject) => {
        transaction.oncomplete = () => resolve();
        transaction.onerror = () => reject(transaction.error);
    });
};

const loadResults = async (): Promise<PosterResult[]> => {
    const db = await getDB();
    const transaction = db.transaction(STORE_NAME, 'readonly');
    const store = transaction.objectStore(STORE_NAME);
    const request = store.getAll();

    return new Promise((resolve, reject) => {
        request.onsuccess = () => resolve(request.result || []);
        request.onerror = () => reject(request.error);
    });
};
// --- End IndexedDB ---

const initialOptions: GenerationOptions = {
    uploadedImages: [],
    posterText: '',
    addTextToPoster: true,
    textAccuracyMode: true,
    improveTextLegibility: true,
    aspectRatio: "4:5",
    stylePreset: "Auto Preset",
    customIdea: '',
    brandAccentColor: '#FFC107',
    autoBrandAccent: true,
    numVariations: 3,
    useWatermark: false,
    watermarkText: '',
    watermarkPosition: 'bottom-right',
    watermarkSize: 'medium',
    watermarkTransparency: 50,
};

// --- Download Helpers ---
const base64ToFile = async (base64: string, filename: string): Promise<File> => {
    const res = await fetch(`data:image/png;base64,${base64}`);
    const blob = await res.blob();
    return new File([blob], filename, { type: 'image/png' });
};

const downloadFileDesktop = (base64: string, fileName: string) => {
    const link = document.createElement('a');
    link.href = `data:image/png;base64,${base64}`;
    link.download = fileName;
    document.body.appendChild(link);
    link.click();
    document.body.removeChild(link);
};
// --- End Download Helpers ---


function App() {
    const [options, setOptions] = useState<GenerationOptions>(initialOptions);
    const [results, setResults] = useState<PosterResult[]>([]);
    const [isGenerating, setIsGenerating] = useState(false);
    const [regeneratingIndices, setRegeneratingIndices] = useState<number[]>([]);
    const [error, setError] = useState<string | null>(null);
    const [preview, setPreview] = useState<{ isOpen: boolean; index: number }>({ isOpen: false, index: 0 });
    const [isLoadingFromDB, setIsLoadingFromDB] = useState(true);

    useEffect(() => {
        setIsLoadingFromDB(true);
        loadResults()
            .then(savedResults => {
                if (savedResults.length > 0) {
                    setResults(savedResults);
                }
            })
            .catch(err => {
                console.error("Error loading results from IndexedDB:", err);
                setError("Could not load previously saved posters. Your browser might be in private mode.");
            })
            .finally(() => {
                setIsLoadingFromDB(false);
            });
    }, []);

    useEffect(() => {
        if (isLoadingFromDB) {
            return;
        }
        saveResults(results).catch(err => {
            console.error("Error saving results to IndexedDB:", err);
            setError("Could not save posters for the next session.");
        });
    }, [results, isLoadingFromDB]);

    const handleGenerate = async () => {
        if (options.uploadedImages.length === 0) {
            setError("Please upload at least one image.");
            return;
        }
        setIsGenerating(true);
        setError(null);
        setResults([]);

        try {
            const imageBases64 = await generatePosters(options);
            const newResults: PosterResult[] = imageBases64.map(base64 => ({
                id: crypto.randomUUID(),
                base64,
                options
            }));
            setResults(newResults);
        } catch (e) {
            console.error(e);
            setError(e instanceof Error ? e.message : "An unknown error occurred during generation.");
        } finally {
            setIsGenerating(false);
        }
    };

    const handleRegenerate = useCallback(async (index: number) => {
        const targetResult = results[index];
        if (!targetResult) return;
        
        const targetOptions = targetResult.options;
        if (!targetOptions.uploadedImages || targetOptions.uploadedImages.length === 0) {
            setError("Cannot regenerate this poster. The original images are not available from the previous session. Please start a new generation.");
            return;
        }

        setRegeneratingIndices(prev => [...prev, index]);
        setError(null);
        
        try {
            const [newImageBase64] = await generatePosters({ ...targetOptions, numVariations: 1 });
            setResults(prev => {
                const newResults = [...prev];
                newResults[index] = { ...newResults[index], base64: newImageBase64, id: crypto.randomUUID() };
                return newResults;
            });
        } catch (e) {
             console.error(e);
            setError(e instanceof Error ? e.message : "An unknown error occurred during regeneration.");
        } finally {
            setRegeneratingIndices(prev => prev.filter(i => i !== index));
        }
    }, [results]);
    
    const handleDownload = async (index: number) => {
        const result = results[index];
        const fileName = `poster_${index + 1}.png`;
        const isMobile = /Mobi/i.test(window.navigator.userAgent);

        try {
            const file = await base64ToFile(result.base64, fileName);
            // Use Web Share API on mobile if available, for a native "save to photos" experience
            if (isMobile && navigator.share && navigator.canShare({ files: [file] })) {
                 await navigator.share({ files: [file], title: 'Poster' });
            } else {
                // Fallback to direct download for desktop and other cases
                downloadFileDesktop(result.base64, fileName);
            }
        } catch (err) {
            // User canceling the share dialog is expected behavior, not an error.
            if (err instanceof DOMException && err.name === 'AbortError') {
                console.log('Share action was canceled by the user.');
                return;
            }
            console.error("Download/Share failed:", err);
            setError("Sharing failed. Falling back to direct download.");
            // Fallback to desktop method on any real error
            downloadFileDesktop(result.base64, fileName);
        }
    };

    const handleDownloadAll = () => {
        // Use the reliable desktop download method for all images to avoid multiple share pop-ups on mobile
        results.forEach((result, index) => {
            downloadFileDesktop(result.base64, `poster_${index + 1}.png`);
        });
    };
    
    const handlePreview = (index: number) => {
        setPreview({ isOpen: true, index });
    };

    const handleClosePreview = () => {
        setPreview({ isOpen: false, index: 0 });
    };

    const handlePreviewNavigate = (newIndex: number) => {
        setPreview(prev => ({ ...prev, index: newIndex }));
    };

    return (
        <div className="flex flex-col lg:flex-row h-screen font-sans bg-brand-darker">
            <ControlPanel options={options} setOptions={setOptions} isGenerating={isGenerating} onGenerate={handleGenerate} />
            <main className="flex-1 flex flex-col h-full">
                {error && (
                    <div className="bg-red-500 text-white p-4 text-center">
                        <strong>Error:</strong> {error}
                        <button onClick={() => setError(null)} className="ml-4 font-bold">X</button>
                    </div>
                )}
                <ResultsDisplay 
                    results={results}
                    isGenerating={isGenerating}
                    regeneratingIndices={regeneratingIndices}
                    onPreview={handlePreview}
                    onRegenerate={handleRegenerate}
                    onDownload={handleDownload}
                    onDownloadAll={handleDownloadAll}
                />
            </main>
            {preview.isOpen && (
                <PreviewModal
                    results={results}
                    currentIndex={preview.index}
                    onClose={handleClosePreview}
                    onNavigate={handlePreviewNavigate}
                />
            )}
        </div>
    );
}

export default App;