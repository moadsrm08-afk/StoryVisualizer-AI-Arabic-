import React, { useState, useRef } from 'react';
import { AppStep, StoryAnalysis, Character, Scene, ImageStyle, AspectRatio } from './types';
import { analyzeStory } from './services/geminiService';
import { StepIndicator } from './components/StepIndicator';
import { StoryInput } from './components/StoryInput';
import { CharacterEditor } from './components/CharacterEditor';
import { SceneRenderer } from './components/SceneRenderer';
import { Download, Upload, FileJson } from 'lucide-react';

const App: React.FC = () => {
  const [currentStep, setCurrentStep] = useState<AppStep>(AppStep.INPUT_STORY);
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState<string | null>(null);
  const fileInputRef = useRef<HTMLInputElement>(null);
  
  // Data State
  const [storyData, setStoryData] = useState<StoryAnalysis | null>(null);
  const [selectedStyle, setSelectedStyle] = useState<ImageStyle>('cinematic');
  const [selectedAspectRatio, setSelectedAspectRatio] = useState<AspectRatio>('16:9');

  const handleAnalyzeStory = async (text: string, sceneCount: number) => {
    setLoading(true);
    setError(null);
    try {
      const result = await analyzeStory(text, sceneCount);
      setStoryData(result);
      setCurrentStep(AppStep.REVIEW_CHARACTERS);
    } catch (err: any) {
      setError(err.message || "حدث خطأ غير متوقع");
    } finally {
      setLoading(false);
    }
  };

  const handleConfirmCharacters = (updatedCharacters: Character[], style: ImageStyle, ratio: AspectRatio) => {
    if (storyData) {
      setStoryData({
        ...storyData,
        characters: updatedCharacters
      });
      setSelectedStyle(style);
      setSelectedAspectRatio(ratio);
      setCurrentStep(AppStep.GENERATE_SCENES);
    }
  };

  const handleUpdateScene = (id: string, updates: Partial<Scene>) => {
    if (!storyData) return;
    setStoryData(prev => {
      if (!prev) return null;
      return {
        ...prev,
        scenes: prev.scenes.map(s => s.id === id ? { ...s, ...updates } : s)
      };
    });
  };

  const handleRestart = () => {
    if(window.confirm("هل أنت متأكد؟ سيتم حذف جميع الصور الحالية.")){
        setStoryData(null);
        setCurrentStep(AppStep.INPUT_STORY);
        setError(null);
    }
  };

  // Export Logic
  const exportProject = () => {
    if (!storyData) return;
    const projectData = {
      storyData,
      selectedStyle,
      selectedAspectRatio,
      currentStep,
      version: "1.0",
      exportedAt: new Date().toISOString()
    };
    
    const blob = new Blob([JSON.stringify(projectData, null, 2)], { type: 'application/json' });
    const url = URL.createObjectURL(blob);
    const link = document.createElement('a');
    link.href = url;
    link.download = `story-project-${new Date().getTime()}.json`;
    document.body.appendChild(link);
    link.click();
    document.body.removeChild(link);
    URL.revokeObjectURL(url);
  };

  // Import Logic
  const handleImportClick = () => {
    fileInputRef.current?.click();
  };

  const onFileChange = (event: React.ChangeEvent<HTMLInputElement>) => {
    const file = event.target.files?.[0];
    if (!file) return;

    const reader = new FileReader();
    reader.onload = (e) => {
      try {
        const content = e.target?.result as string;
        const project = JSON.parse(content);
        
        if (project.storyData) {
          setStoryData(project.storyData);
          setSelectedStyle(project.selectedStyle || 'cinematic');
          setSelectedAspectRatio(project.selectedAspectRatio || '16:9');
          setCurrentStep(project.currentStep || AppStep.GENERATE_SCENES);
          setError(null);
          alert("تم استيراد المشروع بنجاح!");
        } else {
          throw new Error("تنسيق الملف غير صحيح");
        }
      } catch (err) {
        alert("فشل في استيراد الملف. تأكد من أنه ملف مشروع صالح.");
      }
    };
    reader.readAsText(file);
    // Reset input
    event.target.value = '';
  };

  return (
    <div className="min-h-screen w-full bg-[#0f172a] text-[#f8fafc] font-sans selection:bg-primary-500 selection:text-white">
      {/* Hidden File Input */}
      <input 
        type="file" 
        ref={fileInputRef} 
        className="hidden" 
        accept=".json" 
        onChange={onFileChange} 
      />

      {/* Header */}
      <header className="py-4 px-4 border-b border-secondary-800 bg-secondary-900/50 backdrop-blur-sm sticky top-0 z-50">
        <div className="max-w-7xl mx-auto flex flex-col md:flex-row items-center justify-between gap-4">
          <div className="flex items-center gap-3">
            <div className="w-10 h-10 rounded-lg bg-gradient-to-br from-primary-500 to-purple-600 flex items-center justify-center shadow-lg shadow-primary-500/20">
              <span className="text-2xl">🎨</span>
            </div>
            <h1 className="text-xl md:text-2xl font-bold bg-clip-text text-transparent bg-gradient-to-r from-white to-gray-400">
              راوي القصص المصور
            </h1>
          </div>

          <div className="flex items-center gap-2">
            <button 
              onClick={handleImportClick}
              className="flex items-center gap-2 px-4 py-2 bg-secondary-800 hover:bg-secondary-700 border border-secondary-700 rounded-lg text-sm font-bold transition-all text-gray-300"
              title="استيراد مشروع سابق"
            >
              <Upload size={16} />
              <span className="hidden sm:inline">استيراد</span>
            </button>
            
            <button 
              onClick={exportProject}
              disabled={!storyData}
              className={`flex items-center gap-2 px-4 py-2 rounded-lg text-sm font-bold transition-all
                ${!storyData 
                  ? 'bg-secondary-900 text-gray-600 cursor-not-allowed opacity-50' 
                  : 'bg-primary-600 hover:bg-primary-500 text-white shadow-lg shadow-primary-500/20'}
              `}
              title="تصدير المشروع الحالي"
            >
              <Download size={16} />
              <span className="hidden sm:inline">تصدير المشروع</span>
            </button>

            <div className="h-6 w-px bg-secondary-800 mx-2"></div>
            
            <div className="text-xs font-mono text-gray-500 border border-secondary-800 px-3 py-1 rounded-full hidden lg:block">
              Gemini 2.5 AI Powered
            </div>
          </div>
        </div>
      </header>

      <main className="max-w-7xl mx-auto px-4 py-8">
        <StepIndicator currentStep={currentStep} />

        {error && (
          <div className="max-w-3xl mx-auto mb-8 p-4 bg-red-900/20 border border-red-500/50 rounded-xl flex items-center gap-3 text-red-200">
             <span className="text-2xl">⚠️</span>
             <p>{error}</p>
          </div>
        )}

        <div className="mt-8">
          {currentStep === AppStep.INPUT_STORY && (
            <StoryInput 
              onAnalyze={handleAnalyzeStory} 
              isAnalyzing={loading} 
            />
          )}

          {currentStep === AppStep.REVIEW_CHARACTERS && storyData && (
            <CharacterEditor 
              characters={storyData.characters} 
              onConfirm={handleConfirmCharacters}
              onBack={() => setCurrentStep(AppStep.INPUT_STORY)}
            />
          )}

          {currentStep === AppStep.GENERATE_SCENES && storyData && (
            <SceneRenderer 
              scenes={storyData.scenes}
              characters={storyData.characters}
              style={selectedStyle}
              aspectRatio={selectedAspectRatio}
              onUpdateScene={handleUpdateScene}
              onRestart={handleRestart}
            />
          )}
        </div>
      </main>
      
      {/* Background Decor */}
      <div className="fixed top-0 left-0 w-full h-full pointer-events-none -z-10 overflow-hidden">
         <div className="absolute top-[-10%] right-[-10%] w-[500px] h-[500px] bg-primary-600/10 rounded-full blur-[100px]"></div>
         <div className="absolute bottom-[-10%] left-[-10%] w-[500px] h-[500px] bg-purple-600/10 rounded-full blur-[100px]"></div>
      </div>
    </div>
  );
};

export default App;