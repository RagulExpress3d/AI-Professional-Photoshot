
import React, { useState, useRef, useCallback } from 'react';
import { GeminiService } from './services/geminiService';
import { HeadshotStyle, GenerationState, StyleOption } from './types';
import { STYLE_OPTIONS } from './constants';

const App: React.FC = () => {
  const [state, setState] = useState<GenerationState>({
    originalImage: null,
    editedImage: null,
    isLoading: false,
    error: null,
    progressMessage: '',
  });

  const [selectedStyle, setSelectedStyle] = useState<StyleOption>(STYLE_OPTIONS[0]);
  const [customPrompt, setCustomPrompt] = useState('');
  const [showEditor, setShowEditor] = useState(false);
  
  const fileInputRef = useRef<HTMLInputElement>(null);
  const geminiRef = useRef(new GeminiService());

  const handleImageUpload = (event: React.ChangeEvent<HTMLInputElement>) => {
    const file = event.target.files?.[0];
    if (file) {
      const reader = new FileReader();
      reader.onloadend = () => {
        setState(prev => ({ 
          ...prev, 
          originalImage: reader.result as string,
          editedImage: null,
          error: null 
        }));
      };
      reader.readAsDataURL(file);
    }
  };

  const triggerUpload = () => {
    fileInputRef.current?.click();
  };

  const handleGenerate = async (useStyle: boolean) => {
    if (!state.originalImage) return;

    setState(prev => ({ 
      ...prev, 
      isLoading: true, 
      error: null, 
      progressMessage: 'Initializing AI Engine...' 
    }));

    try {
      const prompt = useStyle ? selectedStyle.prompt : customPrompt;
      const result = await geminiRef.current.generateHeadshot(
        state.originalImage,
        prompt,
        (msg) => setState(prev => ({ ...prev, progressMessage: msg }))
      );
      
      setState(prev => ({ 
        ...prev, 
        editedImage: result, 
        isLoading: false, 
        progressMessage: '' 
      }));
    } catch (err: any) {
      setState(prev => ({ 
        ...prev, 
        isLoading: false, 
        error: err.message, 
        progressMessage: '' 
      }));
    }
  };

  const handleCustomEdit = async () => {
    if (!state.editedImage && !state.originalImage) return;
    if (!customPrompt.trim()) return;

    setState(prev => ({ 
      ...prev, 
      isLoading: true, 
      error: null, 
      progressMessage: 'Applying custom edits...' 
    }));

    try {
      const sourceImage = state.editedImage || state.originalImage;
      const result = await geminiRef.current.editImage(
        sourceImage!,
        customPrompt,
        (msg) => setState(prev => ({ ...prev, progressMessage: msg }))
      );
      
      setState(prev => ({ 
        ...prev, 
        editedImage: result, 
        isLoading: false, 
        progressMessage: '' 
      }));
      setCustomPrompt('');
    } catch (err: any) {
      setState(prev => ({ 
        ...prev, 
        isLoading: false, 
        error: err.message, 
        progressMessage: '' 
      }));
    }
  };

  const downloadImage = () => {
    if (!state.editedImage) return;
    const link = document.createElement('a');
    link.href = state.editedImage;
    link.download = 'persona-ai-headshot.png';
    document.body.appendChild(link);
    link.click();
    document.body.removeChild(link);
  };

  const reset = () => {
    setState({
      originalImage: null,
      editedImage: null,
      isLoading: false,
      error: null,
      progressMessage: '',
    });
    setCustomPrompt('');
  };

  return (
    <div className="min-h-screen flex flex-col">
      {/* Navigation */}
      <nav className="bg-white border-b border-slate-200 sticky top-0 z-50">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
          <div className="flex justify-between h-16 items-center">
            <div className="flex items-center space-x-2">
              <div className="w-8 h-8 bg-indigo-600 rounded-lg flex items-center justify-center text-white">
                <i className="fas fa-camera-retro"></i>
              </div>
              <span className="text-xl font-bold text-slate-900 tracking-tight">Persona AI</span>
            </div>
            {state.originalImage && (
              <button 
                onClick={reset}
                className="text-sm font-medium text-slate-500 hover:text-slate-800 transition-colors"
              >
                Start Over
              </button>
            )}
          </div>
        </div>
      </nav>

      <main className="flex-grow">
        <div className="max-w-7xl mx-auto px-4 py-8 sm:px-6 lg:px-8">
          
          {/* Hero Section */}
          {!state.originalImage && (
            <div className="text-center py-12 sm:py-20">
              <h1 className="text-4xl sm:text-6xl font-extrabold text-slate-900 mb-6 tracking-tight">
                Your Professional Studio <br />
                <span className="text-transparent bg-clip-text bg-gradient-to-r from-indigo-600 to-violet-600">
                  Powered by Gemini 2.5
                </span>
              </h1>
              <p className="text-lg text-slate-600 mb-10 max-w-2xl mx-auto">
                Turn any casual selfie into a high-quality professional headshot in seconds. 
                Perfect for LinkedIn, portfolios, and company directories.
              </p>
              
              <div className="flex flex-col items-center">
                <button
                  onClick={triggerUpload}
                  className="group relative inline-flex items-center justify-center px-8 py-4 font-bold text-white transition-all duration-200 bg-indigo-600 font-pj rounded-xl focus:outline-none focus:ring-2 focus:ring-offset-2 focus:ring-indigo-600 hover:bg-indigo-700 shadow-xl"
                >
                  <i className="fas fa-upload mr-3"></i>
                  Upload Your Selfie
                </button>
                <input 
                  type="file" 
                  ref={fileInputRef} 
                  onChange={handleImageUpload} 
                  accept="image/*" 
                  className="hidden" 
                />
                <p className="mt-4 text-xs text-slate-400">
                  Supports JPG, PNG. Your photo is processed securely.
                </p>
              </div>

              {/* Styles Preview */}
              <div className="mt-20 grid grid-cols-2 md:grid-cols-5 gap-4 opacity-50 grayscale hover:grayscale-0 hover:opacity-100 transition-all duration-500">
                {STYLE_OPTIONS.map(style => (
                  <div key={style.id} className="p-4 bg-white rounded-xl shadow-sm border border-slate-100 flex flex-col items-center">
                    <i className={`fas ${style.icon} text-2xl text-indigo-500 mb-2`}></i>
                    <span className="text-xs font-semibold uppercase tracking-wider">{style.name}</span>
                  </div>
                ))}
              </div>
            </div>
          )}

          {/* Editor Workspace */}
          {state.originalImage && (
            <div className="grid grid-cols-1 lg:grid-cols-12 gap-8">
              
              {/* Left Column: Image Previews */}
              <div className="lg:col-span-7 space-y-6">
                <div className="bg-white rounded-2xl shadow-xl overflow-hidden border border-slate-200 relative">
                  <div className="p-4 border-b border-slate-100 flex justify-between items-center bg-slate-50/50">
                    <h3 className="font-semibold text-slate-700">Studio Preview</h3>
                    <div className="flex space-x-2">
                      <div className="w-3 h-3 rounded-full bg-red-400"></div>
                      <div className="w-3 h-3 rounded-full bg-amber-400"></div>
                      <div className="w-3 h-3 rounded-full bg-green-400"></div>
                    </div>
                  </div>
                  
                  <div className="aspect-[4/5] bg-slate-100 relative group">
                    {!state.editedImage ? (
                      <div className="w-full h-full flex flex-col items-center justify-center text-slate-400 p-8">
                         <img 
                          src={state.originalImage} 
                          alt="Original" 
                          className="w-full h-full object-cover rounded shadow-inner" 
                        />
                        <div className="absolute inset-0 bg-black/40 flex items-center justify-center opacity-0 group-hover:opacity-100 transition-opacity">
                          <span className="text-white font-medium">Original Selfie</span>
                        </div>
                      </div>
                    ) : (
                      <img 
                        src={state.editedImage} 
                        alt="Generated Headshot" 
                        className="w-full h-full object-cover animate-in fade-in duration-700" 
                      />
                    )}

                    {state.isLoading && (
                      <div className="absolute inset-0 bg-slate-900/60 backdrop-blur-sm flex flex-col items-center justify-center text-white p-6 text-center">
                        <div className="w-16 h-16 border-4 border-indigo-400 border-t-transparent rounded-full animate-spin mb-6"></div>
                        <p className="text-xl font-bold mb-2">Generating Excellence...</p>
                        <p className="text-indigo-200 animate-pulse">{state.progressMessage}</p>
                      </div>
                    )}
                  </div>

                  {state.editedImage && (
                    <div className="p-4 bg-white border-t border-slate-100 flex justify-between items-center">
                      <button 
                        onClick={() => setState(prev => ({ ...prev, editedImage: null }))}
                        className="text-sm font-medium text-indigo-600 hover:text-indigo-800"
                      >
                        <i className="fas fa-undo mr-1"></i> See Original
                      </button>
                      <button 
                        onClick={downloadImage}
                        className="bg-indigo-600 text-white px-6 py-2 rounded-lg font-bold hover:bg-indigo-700 transition-all shadow-md active:scale-95"
                      >
                        <i className="fas fa-download mr-2"></i> Download Headshot
                      </button>
                    </div>
                  )}
                </div>

                {state.error && (
                  <div className="bg-red-50 border border-red-200 rounded-xl p-4 flex items-start space-x-3 text-red-700">
                    <i className="fas fa-exclamation-circle mt-1 text-lg"></i>
                    <div>
                      <p className="font-bold">Error Processing Image</p>
                      <p className="text-sm">{state.error}</p>
                    </div>
                  </div>
                )}
              </div>

              {/* Right Column: Controls */}
              <div className="lg:col-span-5 space-y-6">
                
                {/* Style Selection */}
                <div className="bg-white rounded-2xl shadow-lg border border-slate-200 p-6">
                  <h3 className="text-lg font-bold text-slate-800 mb-4 flex items-center">
                    <i className="fas fa-magic text-indigo-600 mr-2"></i>
                    Choose Studio Style
                  </h3>
                  <div className="space-y-3">
                    {STYLE_OPTIONS.map((style) => (
                      <button
                        key={style.id}
                        onClick={() => setSelectedStyle(style)}
                        className={`w-full flex items-center p-4 rounded-xl border-2 transition-all text-left ${
                          selectedStyle.id === style.id 
                            ? 'border-indigo-600 bg-indigo-50/50 shadow-sm' 
                            : 'border-slate-100 hover:border-indigo-200 bg-white'
                        }`}
                      >
                        <div className={`w-10 h-10 rounded-lg flex items-center justify-center mr-4 ${
                          selectedStyle.id === style.id ? 'bg-indigo-600 text-white' : 'bg-slate-100 text-slate-500'
                        }`}>
                          <i className={`fas ${style.icon} text-lg`}></i>
                        </div>
                        <div className="flex-1">
                          <p className={`font-bold ${selectedStyle.id === style.id ? 'text-indigo-900' : 'text-slate-800'}`}>
                            {style.name}
                          </p>
                          <p className="text-xs text-slate-500 line-clamp-1">{style.description}</p>
                        </div>
                        {selectedStyle.id === style.id && (
                          <div className="text-indigo-600">
                            <i className="fas fa-check-circle"></i>
                          </div>
                        )}
                      </button>
                    ))}
                  </div>

                  <button
                    onClick={() => handleGenerate(true)}
                    disabled={state.isLoading}
                    className="w-full mt-6 py-4 bg-slate-900 text-white rounded-xl font-bold text-lg hover:bg-black transition-all shadow-lg active:scale-[0.98] disabled:opacity-50 disabled:cursor-not-allowed"
                  >
                    Generate {selectedStyle.name}
                  </button>
                </div>

                {/* Custom Edit / Refinement */}
                <div className="bg-white rounded-2xl shadow-lg border border-slate-200 p-6">
                  <h3 className="text-lg font-bold text-slate-800 mb-4 flex items-center">
                    <i className="fas fa-wand-magic-sparkles text-violet-600 mr-2"></i>
                    Custom Refinement
                  </h3>
                  <p className="text-xs text-slate-500 mb-4 italic">
                    "Add a vintage film look", "Remove the background objects", "Change tie to red"
                  </p>
                  <div className="relative">
                    <textarea
                      value={customPrompt}
                      onChange={(e) => setCustomPrompt(e.target.value)}
                      placeholder="Type custom instructions here..."
                      className="w-full p-4 pr-12 rounded-xl border-2 border-slate-100 focus:border-violet-500 focus:ring-0 transition-all resize-none h-24 text-sm"
                    />
                    <button
                      onClick={handleCustomEdit}
                      disabled={state.isLoading || !customPrompt.trim()}
                      className="absolute right-3 bottom-3 w-10 h-10 bg-violet-600 text-white rounded-lg flex items-center justify-center hover:bg-violet-700 transition-all disabled:opacity-30 disabled:hover:bg-violet-600"
                      title="Apply Custom Edit"
                    >
                      <i className="fas fa-arrow-right"></i>
                    </button>
                  </div>
                </div>

                {/* Tips */}
                <div className="p-4 bg-indigo-50 border border-indigo-100 rounded-xl">
                  <p className="text-xs text-indigo-700 font-medium leading-relaxed">
                    <i className="fas fa-lightbulb mr-1"></i>
                    <strong>Pro Tip:</strong> For the best results, use a high-resolution selfie with good natural lighting and a clear view of your face. Gemini works best when it can clearly identify your facial features.
                  </p>
                </div>

              </div>
            </div>
          )}
        </div>
      </main>

      {/* Footer */}
      <footer className="bg-white border-t border-slate-200 py-8">
        <div className="max-w-7xl mx-auto px-4 text-center">
          <p className="text-slate-400 text-sm">
            Powered by <strong>Gemini 2.5 Flash Image</strong>. High-fidelity AI portrait generation.
          </p>
          <div className="flex justify-center space-x-6 mt-4">
            <a href="#" className="text-slate-400 hover:text-indigo-600 transition-colors"><i className="fab fa-linkedin text-xl"></i></a>
            <a href="#" className="text-slate-400 hover:text-indigo-600 transition-colors"><i className="fab fa-twitter text-xl"></i></a>
            <a href="#" className="text-slate-400 hover:text-indigo-600 transition-colors"><i className="fab fa-instagram text-xl"></i></a>
          </div>
        </div>
      </footer>
    </div>
  );
};

export default App;
