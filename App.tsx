import React, { useState, useRef } from 'react';
import DrawingCanvas, { DrawingCanvasRef } from './components/DrawingCanvas';
import Toolbar from './components/Toolbar';
import SettingsModal from './components/SettingsModal';
import { DrawingSettings, ToolType, GenerationState } from './types';
import { generateRealImageFromSketch } from './services/geminiService';
import { ArrowDownTrayIcon, PhotoIcon, SparklesIcon, Cog6ToothIcon } from '@heroicons/react/24/outline';

function App() {
  const canvasRef = useRef<DrawingCanvasRef>(null);
  const [isSettingsOpen, setIsSettingsOpen] = useState(false);
  const [prompt, setPrompt] = useState("");
  const [settings, setSettings] = useState<DrawingSettings>({
    color: '#000000',
    brushSize: 4,
    tool: ToolType.PEN
  });

  const [genState, setGenState] = useState<GenerationState>({
    isGenerating: false,
    resultImage: null,
    error: null
  });

  const handleSettingsChange = (newSettings: Partial<DrawingSettings>) => {
    setSettings(prev => ({ ...prev, ...newSettings }));
  };

  const handleClear = () => {
    canvasRef.current?.clearCanvas();
    setGenState(prev => ({ ...prev, resultImage: null, error: null }));
  };

  const handleGenerate = async () => {
    if (!canvasRef.current) return;
    if (canvasRef.current.isEmpty()) {
      alert("Please draw something first!");
      return;
    }

    setGenState({ isGenerating: true, resultImage: null, error: null });

    try {
      const base64Sketch = canvasRef.current.getCanvasData();
      const result = await generateRealImageFromSketch(base64Sketch, prompt);
      setGenState({ isGenerating: false, resultImage: result, error: null });
    } catch (error: any) {
      setGenState({ 
        isGenerating: false, 
        resultImage: null, 
        error: error.message || "Something went wrong. Please try again." 
      });
    }
  };

  const handleDownload = () => {
    if (genState.resultImage) {
      const link = document.createElement('a');
      link.href = genState.resultImage;
      link.download = `doodle-real-${Date.now()}.png`;
      document.body.appendChild(link);
      link.click();
      document.body.removeChild(link);
    }
  };

  return (
    <div className="min-h-screen bg-slate-50 text-slate-900 font-sans selection:bg-indigo-100 selection:text-indigo-900">
      
      {/* Header */}
      <header className="bg-white border-b border-slate-200 sticky top-0 z-10">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 h-16 flex items-center justify-between">
          <div className="flex items-center gap-2">
            <div className="bg-indigo-600 p-1.5 rounded-lg">
                <SparklesIcon className="w-6 h-6 text-white" />
            </div>
            <h1 className="text-xl font-bold bg-clip-text text-transparent bg-gradient-to-r from-indigo-600 to-violet-600">
              DoodleReal
            </h1>
          </div>
          
          <div className="flex items-center gap-4">
            <div className="text-sm text-slate-500 hidden sm:block">
              Powered by Gemini 2.5 Flash
            </div>
            <button 
              onClick={() => setIsSettingsOpen(true)}
              className="p-2 rounded-lg text-slate-500 hover:bg-slate-100 hover:text-slate-700 transition-colors"
              aria-label="Settings"
            >
              <Cog6ToothIcon className="w-6 h-6" />
            </button>
          </div>
        </div>
      </header>

      <main className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-8">
        
        <div className="grid grid-cols-1 lg:grid-cols-12 gap-8">
          
          {/* Left Column: Canvas & Input (8 cols) */}
          <div className="lg:col-span-8 flex flex-col gap-6">
            
            {/* Prompt Input */}
            <div className="bg-white p-4 rounded-xl shadow-sm border border-slate-100">
               <label htmlFor="prompt" className="block text-sm font-medium text-slate-700 mb-2">
                 What are you drawing? <span className="text-slate-400 font-normal">(Optional, helps the AI)</span>
               </label>
               <div className="relative">
                 <div className="absolute inset-y-0 left-0 pl-3 flex items-center pointer-events-none">
                   <SparklesIcon className="h-5 w-5 text-gray-400" />
                 </div>
                 <input
                   id="prompt"
                   type="text"
                   value={prompt}
                   onChange={(e) => setPrompt(e.target.value)}
                   placeholder="e.g. A duck dancing on a wire in front of Mount Fuji"
                   className="w-full pl-10 pr-4 py-2.5 bg-gray-50 border border-gray-200 rounded-lg text-sm focus:ring-2 focus:ring-gray-900 focus:border-transparent outline-none transition-all font-mono"
                 />
               </div>
            </div>

            {/* Drawing Area */}
            <div className="aspect-square sm:aspect-[4/3] w-full bg-white rounded-2xl shadow-sm border border-slate-200 overflow-hidden relative group">
               <DrawingCanvas 
                  ref={canvasRef} 
                  settings={settings} 
               />
            </div>

          </div>

          {/* Right Column: Controls & Result (4 cols) */}
          <div className="lg:col-span-4 flex flex-col gap-6">
            
            {/* Toolbar */}
            <Toolbar 
              settings={settings}
              onSettingsChange={handleSettingsChange}
              onClear={handleClear}
              isGenerating={genState.isGenerating}
              onGenerate={handleGenerate}
              disabled={genState.isGenerating}
            />

            {/* Result Area */}
            <div className="bg-white rounded-xl shadow-sm border border-slate-100 overflow-hidden flex flex-col min-h-[300px]">
               <div className="p-4 border-b border-slate-100 bg-slate-50/50 flex justify-between items-center">
                  <h3 className="font-semibold text-slate-700 flex items-center gap-2">
                    <PhotoIcon className="w-5 h-5 text-indigo-500" />
                    Result
                  </h3>
                  {genState.resultImage && (
                    <button 
                      onClick={handleDownload}
                      className="text-xs flex items-center gap-1 text-indigo-600 hover:text-indigo-700 font-medium"
                    >
                      <ArrowDownTrayIcon className="w-4 h-4" />
                      Save
                    </button>
                  )}
               </div>
               
               <div className="flex-1 p-4 flex items-center justify-center bg-slate-50/30 relative">
                  {genState.isGenerating ? (
                    <div className="flex flex-col items-center gap-3 text-center animate-pulse">
                      <div className="w-16 h-16 rounded-full bg-indigo-100 flex items-center justify-center">
                         <SparklesIcon className="w-8 h-8 text-indigo-500 animate-spin-slow" />
                      </div>
                      <p className="text-slate-500 text-sm font-medium">Transforming your doodle...</p>
                    </div>
                  ) : genState.error ? (
                    <div className="text-center p-4">
                      <div className="inline-flex items-center justify-center w-12 h-12 rounded-full bg-red-100 mb-3">
                        <span className="text-2xl">⚠️</span>
                      </div>
                      <p className="text-red-600 text-sm font-medium">{genState.error}</p>
                    </div>
                  ) : genState.resultImage ? (
                    <div className="relative w-full h-full group">
                        <img 
                          src={genState.resultImage} 
                          alt="Generated result" 
                          className="w-full h-auto rounded-lg shadow-md object-contain max-h-[500px]"
                        />
                    </div>
                  ) : (
                    <div className="text-center text-slate-400 p-8">
                      <div className="mx-auto w-16 h-16 border-2 border-dashed border-slate-200 rounded-lg flex items-center justify-center mb-2">
                        <PhotoIcon className="w-8 h-8 text-slate-300" />
                      </div>
                      <p className="text-sm">Your realistic image will appear here</p>
                    </div>
                  )}
               </div>
            </div>

            {/* Instructions / Tips */}
            <div className="bg-indigo-50 p-4 rounded-xl border border-indigo-100">
              <h4 className="text-indigo-900 font-semibold text-sm mb-2">Tips for better results:</h4>
              <ul className="text-xs text-indigo-800 space-y-1.5 list-disc list-inside">
                <li>Use different colors to distinguish objects.</li>
                <li>Add a text description to guide the AI.</li>
                <li>Keep sketches simple but clear.</li>
                <li>Try drawing landscapes or distinct characters.</li>
              </ul>
            </div>

          </div>
        </div>
      </main>

      <SettingsModal 
        isOpen={isSettingsOpen} 
        onClose={() => setIsSettingsOpen(false)} 
      />
    </div>
  );
}

export default App;
