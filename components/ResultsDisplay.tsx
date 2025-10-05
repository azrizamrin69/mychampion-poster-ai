import React from 'react';
import { PosterResult } from '../types';
import { PosterCard } from './PosterCard';
import { DownloadIcon } from './icons';

interface ResultsDisplayProps {
    results: PosterResult[];
    isGenerating: boolean;
    regeneratingIndices: number[];
    onPreview: (index: number) => void;
    onRegenerate: (index: number) => void;
    onDownload: (index: number) => void;
    onDownloadAll: () => void;
}

const SkeletonCard = () => (
    <div className="bg-brand-dark rounded-lg shadow-lg overflow-hidden flex flex-col">
        <div className="aspect-[4/5] bg-gray-800 animate-pulse-fast"></div>
        <div className="p-4 bg-gray-800">
            <div className="flex space-x-2">
                <div className="flex-1 h-12 bg-gray-700 rounded-md animate-pulse-fast"></div>
                <div className="flex-1 h-12 bg-gray-700 rounded-md animate-pulse-fast"></div>
                <div className="flex-1 h-12 bg-gray-700 rounded-md animate-pulse-fast"></div>
            </div>
        </div>
    </div>
);


export const ResultsDisplay: React.FC<ResultsDisplayProps> = ({ results, isGenerating, regeneratingIndices, onPreview, onRegenerate, onDownload, onDownloadAll }) => {
    
    const renderContent = () => {
        if (isGenerating) {
            return (
                <div className="grid grid-cols-1 md:grid-cols-2 xl:grid-cols-3 gap-6">
                    {Array(3).fill(0).map((_, i) => <SkeletonCard key={i} />)}
                </div>
            );
        }

        if (results.length > 0) {
            return (
                <>
                    <div className="flex justify-between items-center mb-6">
                        <h2 className="text-2xl font-bold text-white">Your Posters</h2>
                        <button
                            onClick={onDownloadAll}
                            className="bg-brand-primary text-white font-bold py-2 px-4 rounded-md hover:bg-blue-600 transition duration-300 flex items-center space-x-2"
                        >
                            <DownloadIcon className="w-5 h-5" />
                            <span>Download All</span>
                        </button>
                    </div>
                    <div className="grid grid-cols-1 md:grid-cols-2 xl:grid-cols-3 gap-6">
                        {results.map((result, index) => (
                            <PosterCard
                                key={result.id}
                                result={result}
                                index={index}
                                isRegenerating={regeneratingIndices.includes(index)}
                                canRegenerate={!!result.options.uploadedImages && result.options.uploadedImages.length > 0}
                                onPreview={onPreview}
                                onRegenerate={onRegenerate}
                                onDownload={onDownload}
                            />
                        ))}
                    </div>
                </>
            );
        }

        return (
            <div className="flex flex-col items-center justify-center h-full text-center text-gray-500">
                <svg xmlns="http://www.w3.org/2000/svg" className="w-24 h-24 mb-4" fill="none" viewBox="0 0 24 24" stroke="currentColor" strokeWidth="1">
                    <path strokeLinecap="round" strokeLinejoin="round" d="M4 16l4.586-4.586a2 2 0 012.828 0L16 16m-2-2l1.586-1.586a2 2 0 012.828 0L20 14m-6-6h.01M6 20h12a2 2 0 002-2V6a2 2 0 00-2-2H6a2 2 0 00-2 2v12a2 2 0 002 2z" />
                </svg>
                <h3 className="text-xl font-semibold">Your generated posters will appear here</h3>
                <p className="mt-2 max-w-md">Upload one or more images, describe your idea, and click "Generate Posters" to start.</p>
            </div>
        );
    };

    return (
        <div className="flex-1 h-full overflow-y-auto bg-brand-darker p-8">
            {renderContent()}
        </div>
    );
};