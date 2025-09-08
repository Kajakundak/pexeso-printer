// App.tsx

import React, { useState, useCallback, ChangeEvent, useMemo } from 'react';
import jsPDF from 'jspdf';
import html2canvas from 'html2canvas';
import heic2any from 'heic2any';
import type { AppStep, UploadedImage, ImageTransform, ConfigOptions } from './types';
import { UploadIcon, ResetIcon, SettingsIcon, EditIcon, ExportIcon, SpinnerIcon } from './components/icons';
import PrintableSheet from './components/PrintableSheet';
import ImageEditor from './components/ImageEditor';
import ConfigScreen from './components/ConfigScreen'; // Assuming ConfigScreen is in a separate file now

const Stepper: React.FC<{ currentStep: AppStep }> = ({ currentStep }) => { const steps: { id: AppStep; name: string; icon: JSX.Element}[] = [ { id: 'config', name: 'Format', icon: <SettingsIcon /> }, { id: 'upload', name: 'Upload', icon: <UploadIcon /> }, { id: 'edit', name: 'Edit', icon: <EditIcon /> }, { id: 'preview', name: 'Export', icon: <ExportIcon /> }, ]; const currentStepIndex = steps.findIndex(s => s.id === currentStep); return ( <nav aria-label="Progress"> <ol role="list" className="flex items-center"> {steps.map((step, stepIdx) => ( <li key={step.name} className={`relative ${stepIdx !== steps.length - 1 ? 'pr-8 sm:pr-20' : ''}`}> {stepIdx < currentStepIndex ? ( <><div className="absolute inset-0 flex items-center" aria-hidden="true"><div className="h-0.5 w-full bg-indigo-600" /></div><div className="relative flex h-9 w-9 items-center justify-center rounded-full bg-indigo-600"><div className="h-6 w-6 text-white">{step.icon}</div></div></> ) : stepIdx === currentStepIndex ? ( <><div className="absolute inset-0 flex items-center" aria-hidden="true"><div className="h-0.5 w-full bg-gray-200" /></div><div className="relative flex h-9 w-9 items-center justify-center rounded-full border-2 border-indigo-600 bg-white" aria-current="step"><div className="h-6 w-6 text-indigo-600">{step.icon}</div></div></> ) : ( <><div className="absolute inset-0 flex items-center" aria-hidden="true"><div className="h-0.5 w-full bg-gray-200" /></div><div className="group relative flex h-9 w-9 items-center justify-center rounded-full border-2 border-gray-300 bg-white"><div className="h-6 w-6 text-gray-400">{step.icon}</div></div></> )} <span className="absolute top-10 -ml-4 text-center w-20 text-xs font-semibold text-slate-600 dark:text-slate-300">{step.name}</span> </li> ))} </ol> </nav> ); };

const App: React.FC = () => {
    const [step, setStep] = useState<AppStep>('config');
    const [config, setConfig] = useState<ConfigOptions>({ aspectRatio: '1:1', cols: 4, rows: 6, startNumber: 1 });
    const [images, setImages] = useState<UploadedImage[]>([]);
    const [backImage, setBackImage] = useState<string | null>(null);
    const [isDragging, setIsDragging] = useState(false);
    const [showExportModal, setShowExportModal] = useState(false);
    const [isExporting, setIsExporting] = useState(false);
    
    // MODIFIED: Calculate total cards required, not pairs.
    const imagesRequired = useMemo(() => config.cols * config.rows, [config]);

    const handleFiles = useCallback(async (files: FileList | null) => { if (!files) return; const acceptedFiles = Array.from(files).slice(0, imagesRequired - images.length); const filePromises = acceptedFiles.map(file => { return new Promise<UploadedImage | null>(async (resolve) => { const isHeic = file.name.toLowerCase().endsWith('.heic') || file.name.toLowerCase().endsWith('.heif'); try { let fileToProcess: Blob = file; if (isHeic) { const convertedBlob = await heic2any({ blob: file, toType: "image/png" }); fileToProcess = Array.isArray(convertedBlob) ? convertedBlob[0] : convertedBlob; if (!fileToProcess) { throw new Error("HEIC conversion failed to produce an image."); } } const reader = new FileReader(); reader.onload = (e) => { if (e.target?.result) { resolve({ id: `${file.name}-${Date.now()}-${Math.random()}`, src: e.target.result as string, name: file.name, comment: '', transform: { scale: 1, position: { x: 0, y: 0 } } }); } else { resolve(null); } }; reader.onerror = (error) => { console.error("FileReader error:", error); throw new Error("Could not read the file content."); }; reader.readAsDataURL(fileToProcess); } catch (error) { console.error(`Error processing file: "${file.name}"`, error); let message = "An unknown error occurred."; if (error instanceof Error) { message = error.message; } alert(`Could not process the file "${file.name}".\n\nReason: ${message}`); resolve(null); } }); }); const newImages = (await Promise.all(filePromises)).filter((img): img is UploadedImage => img !== null); if (newImages.length > 0) { setImages(prev => { const updatedImages = [...prev, ...newImages]; if (updatedImages.length >= imagesRequired) { setStep('edit'); } return updatedImages; }); } }, [images.length, imagesRequired]);
    const handleBackImageFile = (files: FileList | null) => { const file = files?.[0]; if (!file) return; const reader = new FileReader(); reader.onload = (e) => { setBackImage(e.target?.result as string); }; reader.readAsDataURL(file); };
    const handleDragEnter = (e: React.DragEvent<HTMLLabelElement>) => { e.preventDefault(); e.stopPropagation(); setIsDragging(true); };
    const handleDragLeave = (e: React.DragEvent<HTMLLabelElement>) => { e.preventDefault(); e.stopPropagation(); setIsDragging(false); };
    const handleDragOver = (e: React.DragEvent<HTMLLabelElement>) => { e.preventDefault(); e.stopPropagation(); };
    const handleDrop = (e: React.DragEvent<HTMLLabelElement>) => { e.preventDefault(); e.stopPropagation(); setIsDragging(false); handleFiles(e.dataTransfer.files); };
    const handleFileChange = (e: ChangeEvent<HTMLInputElement>) => { handleFiles(e.target.files); e.target.value = ''; };
    const removeImage = (id: string) => setImages(prev => prev.filter(img => img.id !== id));
    const handleCommentChange = (id: string, comment: string) => setImages(prev => prev.map(img => img.id === id ? { ...img, comment } : img));
    const handleTransformChange = (id: string, transform: ImageTransform) => setImages(prev => prev.map(img => img.id === id ? { ...img, transform } : img));
    const handleReset = () => { setImages([]); setBackImage(null); setConfig({ aspectRatio: '1:1', cols: 4, rows: 6, startNumber: 1 }); setStep('config'); };
    const handleExportPDF = async () => { setIsExporting(true); try { const doc = new jsPDF({ orientation: 'portrait', unit: 'mm', format: 'a4' }); const pages = document.querySelectorAll('.printable-page'); for (let i = 0; i < pages.length; i++) { const canvas = await html2canvas(pages[i] as HTMLElement, { scale: 3 }); const imgData = canvas.toDataURL('image/png'); if (i > 0) { doc.addPage(); } doc.addImage(imgData, 'PNG', 0, 0, 210, 297, '', 'FAST'); } doc.save('pexeso.pdf'); } catch (error) { console.error("Failed to export PDF:", error); alert("Sorry, there was an error creating the PDF file."); } setIsExporting(false); setShowExportModal(false); };
    const handleExportPNG = async () => { setIsExporting(true); try { const pages = document.querySelectorAll('.printable-page'); for (let i = 0; i < pages.length; i++) { const canvas = await html2canvas(pages[i] as HTMLElement, { scale: 3 }); const link = document.createElement('a'); link.download = `pexeso-page-${i + 1}.png`; link.href = canvas.toDataURL('image/png'); link.click(); } } catch (error) { console.error("Failed to export PNGs:", error); alert("Sorry, there was an error creating the image files."); } setIsExporting(false); setShowExportModal(false); };

    return (
        <div className="min-h-screen text-slate-800 dark:text-slate-200 transition-colors duration-300">
            <header className="no-print p-4 bg-white/80 dark:bg-slate-900/80 backdrop-blur-sm sticky top-0 z-10 shadow-md">
                <div className="container mx-auto flex justify-between items-center">
                    <h1 className="text-2xl font-bold tracking-tight text-slate-900 dark:text-white">Pexeso <span className="text-indigo-500">Printer</span></h1>
                    <div className="flex items-center gap-4">
                        {step !== 'config' && (<button onClick={handleReset} className="flex items-center justify-center px-4 py-2 bg-slate-600 text-white font-semibold rounded-lg shadow-md hover:bg-slate-700 focus:outline-none focus:ring-2 focus:ring-slate-400 focus:ring-opacity-75 transition-transform transform hover:scale-105"><ResetIcon />Start Over</button>)}
                        {step === 'preview' && (<button onClick={() => setStep('edit')} className="flex items-center justify-center px-4 py-2 bg-slate-200 dark:bg-slate-700 text-slate-800 dark:text-slate-200 font-semibold rounded-lg shadow-md hover:bg-slate-300 dark:hover:bg-slate-600 transition-colors">Back to Edit</button>)}
                        {step === 'preview' && (<button onClick={() => setShowExportModal(true)} className="flex items-center justify-center px-4 py-2 bg-indigo-600 text-white font-semibold rounded-lg shadow-md hover:bg-indigo-700 focus:outline-none focus:ring-2 focus:ring-indigo-400 focus:ring-opacity-75 transition-transform transform hover:scale-105"><ExportIcon />Export Game</button>)}
                    </div>
                </div>
                <div className="container mx-auto flex justify-center pt-8 pb-4"><Stepper currentStep={step} /></div>
            </header>
            
            {step === 'preview' ? (
                <PrintableSheet images={images} backImage={backImage} config={config} />
            ) : (
                <main className="container mx-auto p-4 md:p-8">
                    {step === 'config' && (<ConfigScreen config={config} onConfigChange={setConfig} onContinue={() => setStep('upload')} />)}
                    {step === 'upload' && (
                        <div className="flex flex-col gap-8 max-w-3xl mx-auto">
                            <div>
                                <h2 className="text-xl font-bold mb-1 text-center">2. Upload Photos ({images.length} / {imagesRequired})</h2>
                                {/* MODIFIED: Updated help text */}
                                <p className="text-sm text-slate-600 dark:text-slate-400 mb-4 text-center">Upload {imagesRequired} unique photos. To make pairs, print the final document twice.</p>
                                <label onDragEnter={handleDragEnter} onDragLeave={handleDragLeave} onDragOver={handleDragOver} onDrop={handleDrop} htmlFor="file-upload" className={`relative block w-full border-2 border-dashed rounded-lg p-12 text-center hover:border-indigo-400 dark:hover:border-indigo-500 cursor-pointer transition-all duration-300 ${isDragging ? 'border-indigo-500 bg-indigo-50 dark:bg-indigo-900/20' : 'border-slate-300 dark:border-slate-600'}`}>
                                    <UploadIcon /><span className="mt-2 block text-sm font-semibold text-slate-900 dark:text-slate-100">Drag & drop photos here, or click to select</span><span className="mt-1 block text-xs text-slate-500 dark:text-slate-400">Supports PNG, JPG, GIF, HEIC</span>
                                    <input id="file-upload" type="file" multiple className="sr-only" onChange={handleFileChange} accept="image/*,.heic,.heif" />
                                </label>
                                {images.length > 0 && <p className="mt-4 text-center font-medium text-lg text-slate-700 dark:text-slate-300">{images.length} / {imagesRequired} images uploaded</p>}
                            </div>
                            {images.length > 0 && (<div className="grid grid-cols-4 sm:grid-cols-6 md:grid-cols-8 gap-2">{images.map(image => (<img key={image.id} src={image.src} alt="thumbnail" className="aspect-square object-cover rounded-md" />))}</div>)}
                            <div className="flex justify-center gap-4 mt-4">
                                <button onClick={() => setStep('config')} className="px-6 py-2 bg-slate-200 dark:bg-slate-700 text-slate-800 dark:text-slate-200 font-semibold rounded-lg shadow-md hover:bg-slate-300 dark:hover:bg-slate-600 transition-colors">Back</button>
                                <button onClick={() => setStep('edit')} className="px-6 py-2 bg-indigo-600 text-white font-semibold rounded-lg shadow-lg hover:bg-indigo-700 transition-colors disabled:bg-slate-400 disabled:cursor-not-allowed" disabled={images.length < imagesRequired}>Next: Edit Photos</button>
                            </div>
                        </div>
                    )}
                    {step === 'edit' && (
                        <div>
                            <div className="text-center mb-6"><h2 className="text-xl font-bold mb-1">3. Adjust Photos &amp; Add Comments</h2><p className="text-sm text-slate-600 dark:text-slate-400">Click and drag to pan, use slider to zoom. Add optional comments below each image.</p></div>
                            <div className="grid grid-cols-2 sm:grid-cols-3 md:grid-cols-4 lg:grid-cols-6 gap-4">{images.map(image => (<ImageEditor key={image.id} image={image} onRemove={removeImage} onCommentChange={handleCommentChange} onTransformChange={handleTransformChange} aspectRatio={config.aspectRatio} />))}</div>
                            <div className="mt-8 text-center flex justify-center gap-4"><button onClick={() => setStep('upload')} className="px-6 py-2 bg-slate-200 dark:bg-slate-700 text-slate-800 dark:text-slate-200 font-semibold rounded-lg shadow-md hover:bg-slate-300 dark:hover:bg-slate-600 transition-colors">Back</button><button onClick={() => { setStep('preview'); window.scrollTo(0, 0); }} className="px-8 py-3 bg-indigo-600 text-white text-lg font-semibold rounded-lg shadow-lg hover:bg-indigo-700 focus:outline-none focus:ring-2 focus:ring-indigo-400 focus:ring-opacity-75 transition-transform transform hover:scale-105">Generate for Export</button></div>
                            <div className="mt-12"><h3 className="text-lg font-bold mb-4 text-slate-800 dark:text-slate-200 text-center">Upload a Custom Card Back (Optional)</h3><div className="flex gap-4 items-center justify-center"><label htmlFor="back-image-upload" className="relative flex-shrink-0 block w-40 h-40 border-2 border-dashed rounded-lg text-center hover:border-indigo-400 dark:hover:border-indigo-500 cursor-pointer transition-all duration-300 border-slate-300 dark:border-slate-600 flex flex-col justify-center items-center p-4"><UploadIcon /><span className="mt-1 block text-xs text-slate-500 dark:text-slate-400">Upload Back</span><input id="back-image-upload" name="back-image-upload" type="file" className="sr-only" onChange={(e) => handleBackImageFile(e.target.files)} accept="image/*" /></label>{backImage && (<div><p className="text-sm font-semibold mb-2">Back Image Preview:</p><img src={backImage} alt="Card back preview" className="w-24 h-24 object-cover rounded-lg shadow-md" /></div>)}</div></div>
                        </div>
                    )}
                </main>
            )}
            
            {showExportModal && (
                <div className="no-print fixed inset-0 bg-black/50 z-50 flex items-center justify-center" onClick={() => !isExporting && setShowExportModal(false)}>
                    <div className="bg-white dark:bg-slate-800 rounded-lg shadow-xl p-8 max-w-sm w-full" onClick={e => e.stopPropagation()}>
                        <h2 className="text-xl font-bold text-center mb-4">Export Pexeso</h2><p className="text-center text-sm text-slate-600 dark:text-slate-400 mb-6">Choose your preferred format to save the game.</p>
                        <div className="flex flex-col gap-4">
                            <button onClick={handleExportPDF} disabled={isExporting} className="w-full flex items-center justify-center px-6 py-3 bg-red-600 text-white font-semibold rounded-lg shadow-md hover:bg-red-700 disabled:bg-slate-400 disabled:cursor-wait transition-colors">{isExporting ? <><SpinnerIcon /> Processing...</> : 'Export as PDF'}</button>
                            <button onClick={handleExportPNG} disabled={isExporting} className="w-full flex items-center justify-center px-6 py-3 bg-blue-600 text-white font-semibold rounded-lg shadow-md hover:bg-blue-700 disabled:bg-slate-400 disabled:cursor-wait transition-colors">{isExporting ? <><SpinnerIcon /> Processing...</> : 'Export as Images (PNG)'}</button>
                        </div>
                        <button onClick={() => !isExporting && setShowExportModal(false)} className="w-full mt-6 text-center text-sm text-slate-500 hover:text-slate-700 dark:hover:text-slate-300">Cancel</button>
                    </div>
                </div>
            )}
        </div>
    );
};

export default App;