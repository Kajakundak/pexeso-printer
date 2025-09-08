// src/components/ImageEditor.tsx

import React, { useRef } from 'react';
import type { UploadedImage, ImageTransform } from '../types';
import { DeleteIcon, RevertIcon } from './icons';

interface ImageEditorProps {
    image: UploadedImage;
    onRemove: (id: string) => void;
    onCommentChange: (id: string, comment: string) => void;
    onTransformChange: (id: string, transform: ImageTransform) => void;
    aspectRatio: string;
}

const ImageEditor: React.FC<ImageEditorProps> = ({ image, onRemove, onCommentChange, onTransformChange, aspectRatio }) => {
    const startPos = useRef({ x: 0, y: 0, posX: 0, posY: 0 });

    const handleMouseDown = (e: React.MouseEvent<HTMLDivElement>) => {
        e.preventDefault();
        startPos.current = { x: e.clientX, y: e.clientY, posX: image.transform.position.x, posY: image.transform.position.y };
        const handleMouseMove = (moveEvent: globalThis.MouseEvent) => {
            const dx = moveEvent.clientX - startPos.current.x;
            const dy = moveEvent.clientY - startPos.current.y;
            onTransformChange(image.id, { ...image.transform, position: { x: startPos.current.posX + dx, y: startPos.current.posY + dy } });
        };
        const handleMouseUp = () => {
            window.removeEventListener('mousemove', handleMouseMove);
            window.removeEventListener('mouseup', handleMouseUp);
        };
        window.addEventListener('mousemove', handleMouseMove);
        window.addEventListener('mouseup', handleMouseUp);
    };
    
    const handleZoomChange = (e: React.ChangeEvent<HTMLInputElement>) => {
        onTransformChange(image.id, { ...image.transform, scale: parseFloat(e.target.value) });
    };

    const handleResetTransform = () => {
        onTransformChange(image.id, { scale: 1, position: { x: 0, y: 0 } });
    };

    return (
        <div className="flex flex-col gap-2">
            <div className="relative group bg-slate-200 dark:bg-slate-800 rounded-lg shadow-md overflow-hidden" style={{ aspectRatio: aspectRatio.replace(':', ' / ') }}>
                {/* MODIFIED: Changed to object-contain for default view */}
                <img
                    src={image.src}
                    alt={image.name}
                    className="absolute top-0 left-0 w-full h-full object-contain transition-transform duration-100"
                    style={{
                        transformOrigin: 'center center',
                        transform: `translate(${image.transform.position.x}px, ${image.transform.position.y}px) scale(${image.transform.scale})`,
                    }}
                />
                
                <div
                    className="absolute top-0 left-0 w-full h-full cursor-grab active:cursor-grabbing"
                    onMouseDown={handleMouseDown}
                />

                <div className="absolute inset-0 bg-black/60 opacity-0 group-hover:opacity-100 transition-opacity flex flex-col items-center justify-center rounded-lg p-2 space-y-2 pointer-events-none">
                    <div className="absolute top-1 right-1 flex gap-1 pointer-events-auto">
                        <button onClick={handleResetTransform} className="bg-slate-500/80 hover:bg-slate-600 rounded-full p-1.5" title="Reset Position & Zoom"><RevertIcon /></button>
                        <button onClick={() => onRemove(image.id)} className="bg-red-500/80 hover:bg-red-600 rounded-full p-1.5" title="Remove Image"><DeleteIcon /></button>
                    </div>
                    <div className="w-full px-2 pointer-events-auto">
                        <label htmlFor={`zoom-${image.id}`} className="text-white text-xs font-semibold">Zoom</label>
                        <input id={`zoom-${image.id}`} type="range" min="1" max="3" step="0.05" value={image.transform.scale} onChange={handleZoomChange} className="w-full h-2 bg-slate-300/50 rounded-lg appearance-none cursor-pointer" />
                    </div>
                     <p className="text-xs text-slate-300">Click and drag to move</p>
                </div>
            </div>
            <input 
                type="text" 
                placeholder="Add a comment..." 
                value={image.comment || ''} 
                onChange={(e) => onCommentChange(image.id, e.target.value)} 
                className="w-full text-sm px-2 py-1 rounded-md border bg-slate-100 dark:bg-slate-700 border-slate-300 dark:border-slate-600 text-slate-900 dark:text-slate-200 placeholder:text-slate-400 dark:placeholder:text-slate-500 focus:ring-indigo-500 focus:border-indigo-500" 
            />
        </div>
    );
};

export default ImageEditor;