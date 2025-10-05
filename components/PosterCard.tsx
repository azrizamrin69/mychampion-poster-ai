import React from 'react';
import { PosterResult } from '../types';
import { DownloadIcon, RegenerateIcon, PreviewIcon } from './icons';

interface PosterCardProps {
    result: PosterResult;
    index: number;
    isRegenerating: boolean;
    canRegenerate: boolean;
    onPreview: (index: number) => void;
    onRegenerate: (index: number) => void;
    onDownload: (index: number) => void;
}

const ActionButton: React.FC<{ onClick: () => void; children: React.ReactNode; disabled?: boolean; title: string; }> = ({ onClick, children, disabled, title }) => (
    <button
        onClick={onClick}
        disabled={disabled}
        title={title}
        className="flex-1 flex items-center justify-center p-3 bg-gray-700 hover:bg-gray-600 rounded-md transition duration-200 disabled:opacity-50 disabled:cursor-not-allowed"
    >
        {children}
    </button>
);

export const PosterCard: React.FC<PosterCardProps> = ({ result, index, isRegenerating, canRegenerate, onPreview, onRegenerate, onDownload }) => {
    return (
        <div className="bg-brand-dark rounded-lg shadow-lg overflow-hidden flex flex-col animate-fade-in">
            <div className="relative aspect-[4/5] bg-gray-800">
                <img
                    src={`data:image/png;base64,${result.base64}`}
                    alt={`Generated Poster ${index + 1}`}
                    className="w-full h-full object-contain"
                />
                {isRegenerating && (
                    <div className="absolute inset-0 bg-black bg-opacity-70 flex items-center justify-center">
                        <svg className="animate-spin h-10 w-10 text-white" xmlns="http://www.w3.org/2000/svg" fill="none" viewBox="0 0 24 24">
                            <circle className="opacity-25" cx="12" cy="12" r="10" stroke="currentColor" strokeWidth="4"></circle>
                            <path className="opacity-75" fill="currentColor" d="M4 12a8 8 0 018-8V0C5.373 0 0 5.373 0 12h4zm2 5.291A7.962 7.962 0 014 12H0c0 3.042 1.135 5.824 3 7.938l3-2.647z"></path>
                        </svg>
                    </div>
                )}
            </div>
            <div className="p-4 bg-gray-800">
                <div className="flex space-x-2 text-white">
                    <ActionButton title="Preview" onClick={() => onPreview(index)} disabled={isRegenerating}><PreviewIcon /></ActionButton>
                    <ActionButton title={canRegenerate ? "Regenerate" : "Cannot regenerate from a previous session"} onClick={() => onRegenerate(index)} disabled={isRegenerating || !canRegenerate}><RegenerateIcon /></ActionButton>
                    <ActionButton title="Download" onClick={() => onDownload(index)} disabled={isRegenerating}><DownloadIcon /></ActionButton>
                </div>
            </div>
        </div>
    );
};