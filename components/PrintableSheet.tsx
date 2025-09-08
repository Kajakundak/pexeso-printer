// src/components/PrintableSheet.tsx

import React, { useMemo } from 'react';
import { UploadedImage, ConfigOptions } from '../types';

interface PrintableSheetProps {
    images: UploadedImage[];
    backImage: string | null;
    config: ConfigOptions;
}

type CardWithPairId = UploadedImage & { pairId: number };

const CardBack: React.FC<{ backImage: string | null }> = ({ backImage }) => {
    if (backImage) {
        return <img src={backImage} alt="Card Back" className="w-full h-full object-cover rounded-lg" />;
    }
    return (
        <div className="w-full h-full bg-slate-700 flex flex-col items-center justify-center p-2 text-white font-bold rounded-lg border-2 border-slate-800 shadow-inner">
            <div className="text-center transform -rotate-6 bg-white text-slate-700 px-3 py-1 rounded-md shadow-lg">
                <span className="text-2xl block tracking-wider font-black">PEXESO</span>
                <span className="text-sm block font-semibold">PRINTER</span>
            </div>
        </div>
    );
};

const PrintableSheet: React.FC<PrintableSheetProps> = ({ images, backImage, config }) => {
    const { cols, rows, startNumber } = config;
    const cardsPerPage = cols * rows;

    const cardPages = useMemo(() => {
        const numberedCards: CardWithPairId[] = images.map((img, index) => ({
            ...img,
            pairId: index + (startNumber || 1),
        }));
        
        const pages: CardWithPairId[][] = [];
        for (let i = 0; i < numberedCards.length; i += cardsPerPage) {
            pages.push(numberedCards.slice(i, i + cardsPerPage));
        }
        return pages;
    }, [images, cardsPerPage, startNumber]);

    const textShadowStyle = { textShadow: '0 1px 3px rgba(0,0,0,0.8)' };

    return (
        <div className="printable-area">
            <div className="no-print w-full max-w-4xl mx-auto">
                 <div className="p-4 mb-4 bg-indigo-100 dark:bg-indigo-900/30 border border-indigo-300 dark:border-indigo-700 rounded-lg text-center">
                    <h3 className="font-bold text-lg text-indigo-800 dark:text-indigo-200">Ready to Export!</h3>
                    <p className="text-sm text-indigo-700 dark:text-indigo-300">
                        Use the "Export Game" button above. To create pairs, simply print the final PDF document twice.
                    </p>
                </div>
                <h2 className="text-xl font-bold mb-4 text-center">Card Fronts</h2>
            </div>
            
            {cardPages.map((page, pageIndex) => (
                <div key={`front-page-${pageIndex}`} className="printable-page p-2 mx-auto" style={{ aspectRatio: '1 / 1.414', width: '210mm' }}>
                    <div
                        className="grid gap-1 h-full"
                        style={{ gridTemplateColumns: `repeat(${cols}, 1fr)`, gridTemplateRows: `repeat(${rows}, 1fr)` }}
                    >
                        {page.map((card) => (
                            <div key={card.id} className="relative w-full h-full rounded-lg overflow-hidden bg-slate-100">
                                {/* MODIFIED: Matched image rendering with editor for WYSIWYG */}
                                <img
                                    src={card.src}
                                    alt={card.name}
                                    className="absolute top-0 left-0 w-full h-full object-contain"
                                    style={{
                                        transformOrigin: 'center center',
                                        transform: `translate(${card.transform.position.x}px, ${card.transform.position.y}px) scale(${card.transform.scale})`,
                                    }}
                                />
                                <div className="absolute top-0 left-0 px-2 py-0.5 bg-black/60 text-white text-xs font-bold rounded-br-lg" style={textShadowStyle}>
                                    {card.pairId}
                                </div>
                                {card.comment && (
                                    <div className="absolute bottom-0 left-0 right-0 p-1 bg-black/60 text-white text-center text-xs font-semibold" style={textShadowStyle}>
                                        {card.comment}
                                    </div>
                                )}
                            </div>
                        ))}
                    </div>
                </div>
            ))}

            <div className="no-print w-full max-w-4xl mx-auto">
                <h2 className="text-xl font-bold my-4 text-center">Card Backs</h2>
            </div>

            {cardPages.map((page, pageIndex) => (
                <div key={`back-page-${pageIndex}`} className="printable-page p-2 mx-auto" style={{ aspectRatio: '1 / 1.414', width: '210mm' }}>
                    <div
                        className="grid gap-1 h-full"
                        style={{ gridTemplateColumns: `repeat(${cols}, 1fr)`, gridTemplateRows: `repeat(${rows}, 1fr)` }}
                    >
                        {page.map((_, index) => (
                            <div key={`back-${pageIndex}-${index}`} className="w-full h-full">
                                <CardBack backImage={backImage} />
                            </div>
                        ))}
                    </div>
                </div>
            ))}
        </div>
    );
};

export default PrintableSheet;