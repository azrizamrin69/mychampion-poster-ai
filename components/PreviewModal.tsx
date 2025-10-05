
import React, { useState, useEffect, useRef } from 'react';
import { PosterResult } from '../types';
import { CloseIcon, ArrowLeftIcon, ArrowRightIcon } from './icons';

interface PreviewModalProps {
    results: PosterResult[];
    currentIndex: number;
    onClose: () => void;
    onNavigate: (newIndex: number) => void;
}

export const PreviewModal: React.FC<PreviewModalProps> = ({ results, currentIndex, onClose, onNavigate }) => {
    const [transform, setTransform] = useState({ scale: 1, x: 0, y: 0 });
    const imgRef = useRef<HTMLImageElement>(null);
    const touchStartRef = useRef<{ x: number, y: number } | null>(null);

    const resetTransform = () => {
        setTransform({ scale: 1, x: 0, y: 0 });
    };

    const handleNext = () => {
        onNavigate((currentIndex + 1) % results.length);
        resetTransform();
    };

    const handlePrev = () => {
        onNavigate((currentIndex - 1 + results.length) % results.length);
        resetTransform();
    };

    useEffect(() => {
        const handleKeyDown = (e: KeyboardEvent) => {
            if (e.key === 'ArrowRight') handleNext();
            if (e.key === 'ArrowLeft') handlePrev();
            if (e.key === 'Escape') onClose();
        };
        window.addEventListener('keydown', handleKeyDown);
        return () => window.removeEventListener('keydown', handleKeyDown);
        // eslint-disable-next-line react-hooks/exhaustive-deps
    }, [currentIndex, results.length]);

    const handleWheel = (e: React.WheelEvent) => {
        e.preventDefault();
        const scaleAmount = e.deltaY > 0 ? -0.1 : 0.1;
        let newScale = transform.scale + scaleAmount;
        newScale = Math.min(Math.max(0.5, newScale), 5); // Clamp scale
        setTransform(prev => ({ ...prev, scale: newScale }));
    };

    const handleTouchStart = (e: React.TouchEvent) => {
        if (e.touches.length === 1) {
            touchStartRef.current = { x: e.touches[0].clientX, y: e.touches[0].clientY };
        }
    };
    
    const handleTouchEnd = (e: React.TouchEvent) => {
        if (e.changedTouches.length === 1 && touchStartRef.current) {
            const touchEnd = { x: e.changedTouches[0].clientX, y: e.changedTouches[0].clientY };
            const dx = touchEnd.x - touchStartRef.current.x;
            const dy = touchEnd.y - touchStartRef.current.y;

            if (Math.abs(dx) > Math.abs(dy) && Math.abs(dx) > 50) { // Horizontal swipe
                if (dx > 0) {
                    handlePrev();
                } else {
                    handleNext();
                }
            }
        }
        touchStartRef.current = null;
    };


    if (!results || results.length === 0) return null;

    const currentImage = results[currentIndex];

    return (
        <div className="fixed inset-0 bg-black bg-opacity-80 flex items-center justify-center z-50 animate-fade-in" onClick={onClose}>
            <div className="relative w-full h-full flex items-center justify-center" onClick={e => e.stopPropagation()}>
                <button onClick={onClose} className="absolute top-4 right-4 text-white bg-black bg-opacity-50 rounded-full p-2 hover:bg-opacity-75 z-50">
                    <CloseIcon className="w-8 h-8" />
                </button>
                
                {results.length > 1 && (
                    <>
                        <button onClick={handlePrev} className="absolute left-4 top-1/2 -translate-y-1/2 text-white bg-black bg-opacity-50 rounded-full p-2 hover:bg-opacity-75 z-50">
                            <ArrowLeftIcon className="w-8 h-8" />
                        </button>
                        <button onClick={handleNext} className="absolute right-4 top-1/2 -translate-y-1/2 text-white bg-black bg-opacity-50 rounded-full p-2 hover:bg-opacity-75 z-50">
                            <ArrowRightIcon className="w-8 h-8" />
                        </button>
                    </>
                )}

                <div className="w-full h-full overflow-hidden flex items-center justify-center p-4">
                    <img
                        ref={imgRef}
                        src={`data:image/png;base64,${currentImage.base64}`}
                        alt="Generated Poster Preview"
                        className="max-w-full max-h-full object-contain cursor-grab transition-transform duration-200"
                        style={{ transform: `scale(${transform.scale}) translate(${transform.x}px, ${transform.y}px)` }}
                        onWheel={handleWheel}
                        onTouchStart={handleTouchStart}
                        onTouchEnd={handleTouchEnd}
                    />
                </div>
            </div>
        </div>
    );
};
