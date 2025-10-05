import React from 'react';
import { GenerationOptions } from '../types';
import { ASPECT_RATIOS, STYLE_PRESETS, WATERMARK_POSITIONS, WATERMARK_SIZES } from '../constants';
import { UploadIcon, CloseIcon } from './icons';

interface ControlPanelProps {
    options: GenerationOptions;
    setOptions: React.Dispatch<React.SetStateAction<GenerationOptions>>;
    isGenerating: boolean;
    onGenerate: () => void;
}

const Label: React.FC<{ htmlFor: string; children: React.ReactNode; className?: string }> = ({ htmlFor, children, className }) => (
    <label htmlFor={htmlFor} className={`block text-sm font-medium text-gray-300 mb-2 ${className}`}>{children}</label>
);

const Select: React.FC<React.SelectHTMLAttributes<HTMLSelectElement>> = (props) => (
    <select {...props} className={`w-full bg-brand-dark border border-gray-600 rounded-md shadow-sm py-2 px-3 focus:outline-none focus:ring-brand-primary focus:border-brand-primary text-white ${props.className}`} />
);

const Input: React.FC<React.InputHTMLAttributes<HTMLInputElement>> = (props) => (
    <input {...props} className={`w-full bg-brand-dark border border-gray-600 rounded-md shadow-sm py-2 px-3 focus:outline-none focus:ring-brand-primary focus:border-brand-primary text-white ${props.className}`} />
);

const Textarea: React.FC<React.TextareaHTMLAttributes<HTMLTextAreaElement>> = (props) => (
    <textarea {...props} className={`w-full bg-brand-dark border border-gray-600 rounded-md shadow-sm py-2 px-3 focus:outline-none focus:ring-brand-primary focus:border-brand-primary text-white ${props.className}`} />
);

const Toggle: React.FC<{ checked: boolean; onChange: (checked: boolean) => void; label: string }> = ({ checked, onChange, label }) => (
    <label className="flex items-center cursor-pointer">
        <div className="relative">
            <input type="checkbox" className="sr-only" checked={checked} onChange={(e) => onChange(e.target.checked)} />
            <div className={`block w-14 h-8 rounded-full ${checked ? 'bg-brand-primary' : 'bg-gray-600'}`}></div>
            <div className={`dot absolute left-1 top-1 bg-white w-6 h-6 rounded-full transition-transform ${checked ? 'transform translate-x-6' : ''}`}></div>
        </div>
        <div className="ml-3 text-gray-300 font-medium">{label}</div>
    </label>
);

const MultiFileInput: React.FC<{
    id: string;
    label: string;
    files: File[];
    onFilesChange: (files: File[]) => void;
    maxFiles?: number;
}> = ({ id, label, files, onFilesChange, maxFiles = 4 }) => {
    
    const handleFileChange = (e: React.ChangeEvent<HTMLInputElement>) => {
        if (e.target.files) {
            const newFiles = Array.from(e.target.files);
            // Enforce max file limit
            const combined = [...files, ...newFiles].slice(0, maxFiles);
            onFilesChange(combined);
            // Reset input value to allow re-uploading the same file
            e.target.value = '';
        }
    };

    const handleRemoveFile = (indexToRemove: number) => {
        onFilesChange(files.filter((_, index) => index !== indexToRemove));
    };

    return (
        <div>
            <Label htmlFor={id}>{label}</Label>
            {files.length > 0 && (
                <div className="grid grid-cols-2 gap-2 mb-4">
                    {files.map((file, index) => (
                        <div key={index} className="relative group">
                            <img src={URL.createObjectURL(file)} alt={file.name} className="w-full h-20 object-cover rounded-md" />
                            <div className="absolute inset-0 bg-black bg-opacity-50 flex items-center justify-center opacity-0 group-hover:opacity-100 transition-opacity">
                                <p className="text-xs text-white text-center p-1 truncate">{file.name}</p>
                            </div>
                            <button onClick={() => handleRemoveFile(index)} className="absolute -top-2 -right-2 bg-red-600 text-white rounded-full p-0.5 hover:bg-red-700 transition">
                                <CloseIcon className="w-4 h-4" />
                            </button>
                        </div>
                    ))}
                </div>
            )}
            {files.length < maxFiles && (
                 <div className="mt-1 flex justify-center px-6 pt-5 pb-6 border-2 border-gray-600 border-dashed rounded-md">
                    <div className="space-y-1 text-center">
                        <UploadIcon className="mx-auto h-12 w-12 text-gray-500" />
                        <div className="flex text-sm text-gray-400">
                            <label htmlFor={id} className="relative cursor-pointer bg-brand-dark rounded-md font-medium text-brand-primary hover:text-blue-400 focus-within:outline-none focus-within:ring-2 focus-within:ring-offset-2 focus-within:ring-offset-brand-dark focus-within:ring-brand-primary">
                                <span>Upload files</span>
                                <input id={id} name={id} type="file" className="sr-only" multiple accept="image/png, image/jpeg, image/webp" onChange={handleFileChange} />
                            </label>
                            <p className="pl-1">or drag and drop</p>
                        </div>
                        <p className="text-xs text-gray-500">{files.length} / {maxFiles} files added. PNG, JPG, WEBP.</p>
                    </div>
                </div>
            )}
        </div>
    );
};


export const ControlPanel: React.FC<ControlPanelProps> = ({ options, setOptions, isGenerating, onGenerate }) => {
    
    const handleOptionChange = <K extends keyof GenerationOptions,>(key: K, value: GenerationOptions[K]) => {
        setOptions(prev => ({ ...prev, [key]: value }));
    };

    return (
        <div className="w-full lg:w-1/3 xl:w-1/4 h-full overflow-y-auto bg-brand-dark p-6 space-y-6 scrollbar-thin scrollbar-thumb-gray-600 scrollbar-track-brand-dark">
            <h2 className="text-2xl font-bold text-white">Poster Generator AI</h2>

            <div>
                 <MultiFileInput id="source-images" label="1. Upload Images (up to 4)" files={options.uploadedImages} onFilesChange={files => handleOptionChange('uploadedImages', files)} />
            </div>
            
            <div>
                <Label htmlFor="customIdea">2. Composition Idea (Optional)</Label>
                <Textarea id="customIdea" rows={3} value={options.customIdea} onChange={e => handleOptionChange('customIdea', e.target.value)} placeholder="e.g., Combine the two products on a wooden table, with the model holding one of them." />
            </div>

            <div>
                 <h3 className="text-lg font-semibold text-white mb-2">3. Poster Text</h3>
                <Toggle label="Add Text to Poster" checked={options.addTextToPoster} onChange={v => handleOptionChange('addTextToPoster', v)} />
                {options.addTextToPoster && (
                    <div className="mt-4 space-y-4 p-4 border border-gray-700 rounded-lg animate-fade-in">
                        <div>
                            <Label htmlFor="posterText">Text Content</Label>
                            <Textarea id="posterText" rows={4} value={options.posterText} onChange={e => handleOptionChange('posterText', e.target.value)} placeholder="e.g., Grand Opening Sale! 50% Off Everything!" />
                        </div>
                        <div className="space-y-3">
                            <Toggle label="Text Accuracy Mode" checked={options.textAccuracyMode} onChange={v => handleOptionChange('textAccuracyMode', v)} />
                            <Toggle label="Improve Text Legibility" checked={options.improveTextLegibility} onChange={v => handleOptionChange('improveTextLegibility', v)} />
                        </div>
                    </div>
                )}
            </div>

            <div>
                <Label htmlFor="aspectRatio">4. Aspect Ratio</Label>
                <Select id="aspectRatio" value={options.aspectRatio} onChange={e => handleOptionChange('aspectRatio', e.target.value as GenerationOptions['aspectRatio'])}>
                    {ASPECT_RATIOS.map(r => <option key={r.value} value={r.value}>{r.label}</option>)}
                </Select>
            </div>
            
            <div>
                <Label htmlFor="stylePreset">5. Style Preset</Label>
                <Select id="stylePreset" value={options.stylePreset} onChange={e => handleOptionChange('stylePreset', e.target.value as GenerationOptions['stylePreset'])}>
                    {STYLE_PRESETS.map(s => <option key={s} value={s}>{s}</option>)}
                </Select>
            </div>

            <div>
                <Label htmlFor="brandAccentColor">6. Brand Accent Color</Label>
                <div className="flex items-center space-x-4">
                    <Input id="brandAccentColor" type="color" value={options.brandAccentColor} onChange={e => handleOptionChange('brandAccentColor', e.target.value)} className="p-1 h-10" disabled={options.autoBrandAccent}/>
                    <div className="flex-grow"><Toggle label="Auto-detect from Image" checked={options.autoBrandAccent} onChange={v => handleOptionChange('autoBrandAccent', v)} /></div>
                </div>
            </div>
            
            <div>
                 <h3 className="text-lg font-semibold text-white mb-2">7. Watermark (Optional)</h3>
                <Toggle label="Add Watermark" checked={options.useWatermark} onChange={v => handleOptionChange('useWatermark', v)} />
                {options.useWatermark && (
                    <div className="mt-4 space-y-4 p-4 border border-gray-700 rounded-lg animate-fade-in">
                        <Input type="text" placeholder="Watermark text" value={options.watermarkText} onChange={e => handleOptionChange('watermarkText', e.target.value)} />
                        <div className="grid grid-cols-2 gap-4">
                            <Select value={options.watermarkPosition} onChange={e => handleOptionChange('watermarkPosition', e.target.value as GenerationOptions['watermarkPosition'])}>
                                {WATERMARK_POSITIONS.map(p => <option key={p} value={p}>{p}</option>)}
                            </Select>
                            <Select value={options.watermarkSize} onChange={e => handleOptionChange('watermarkSize', e.target.value as GenerationOptions['watermarkSize'])}>
                                {WATERMARK_SIZES.map(s => <option key={s} value={s}>{s}</option>)}
                            </Select>
                        </div>
                        <div>
                             <Label htmlFor="watermarkTransparency">Transparency: {options.watermarkTransparency}%</Label>
                            <Input id="watermarkTransparency" type="range" min="30" max="70" value={options.watermarkTransparency} onChange={e => handleOptionChange('watermarkTransparency', parseInt(e.target.value))} />
                        </div>
                    </div>
                )}
            </div>
            
            <div>
                <Label htmlFor="numVariations">8. Number of Variations</Label>
                <div className="flex space-x-2">
                    {[1, 2, 3].map(n => (
                        <button key={n} onClick={() => handleOptionChange('numVariations', n)} className={`w-full py-2 rounded-md transition ${options.numVariations === n ? 'bg-brand-primary text-white' : 'bg-brand-dark border border-gray-600 hover:bg-gray-700'}`}>
                            {n}
                        </button>
                    ))}
                </div>
            </div>

            <button
                onClick={onGenerate}
                disabled={isGenerating || options.uploadedImages.length === 0}
                className="w-full bg-brand-primary text-white font-bold py-3 px-4 rounded-md hover:bg-blue-600 transition duration-300 disabled:bg-gray-500 disabled:cursor-not-allowed flex items-center justify-center"
            >
                {isGenerating ? (
                    <>
                        <svg className="animate-spin -ml-1 mr-3 h-5 w-5 text-white" xmlns="http://www.w3.org/2000/svg" fill="none" viewBox="0 0 24 24">
                            <circle className="opacity-25" cx="12" cy="12" r="10" stroke="currentColor" strokeWidth="4"></circle>
                            <path className="opacity-75" fill="currentColor" d="M4 12a8 8 0 018-8V0C5.373 0 0 5.373 0 12h4zm2 5.291A7.962 7.962 0 014 12H0c0 3.042 1.135 5.824 3 7.938l3-2.647z"></path>
                        </svg>
                        Generating...
                    </>
                ) : 'Generate Posters'}
            </button>
        </div>
    );
};