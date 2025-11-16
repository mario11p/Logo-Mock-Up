
import React, { useState, useCallback, useMemo } from 'react';
import { generateImage, editImage } from './services/geminiService';
import { fileToBase64 } from './utils/fileUtils';
import type { ImageData, AppStep } from './types';
import { UploadIcon, MagicWandIcon, SparklesIcon } from './components/Icons';


const Spinner = () => (
    <div className="animate-spin rounded-full h-6 w-6 border-b-2 border-slate-300"></div>
);

interface CardProps {
  children: React.ReactNode;
  className?: string;
}
const Card: React.FC<CardProps> = ({ children, className }) => (
  <div className={`bg-slate-800/50 border border-slate-700 rounded-2xl p-6 md:p-8 shadow-2xl backdrop-blur-sm ${className}`}>
    {children}
  </div>
);

const App = () => {
  const [step, setStep] = useState<AppStep>('GENERATE');
  const [generationPrompt, setGenerationPrompt] = useState<string>('A plain white t-shirt on a wooden hanger, studio lighting.');
  const [editPrompt, setEditPrompt] = useState<string>('Place the logo on the center of the t-shirt, making it look natural.');
  
  const [mockupImage, setMockupImage] = useState<ImageData | null>(null);
  const [logoFile, setLogoFile] = useState<File | null>(null);
  
  const [finalImage, setFinalImage] = useState<ImageData | null>(null);
  
  const [isLoading, setIsLoading] = useState<boolean>(false);
  const [error, setError] = useState<string | null>(null);

  const logoPreviewUrl = useMemo(() => {
    if (!logoFile) return null;
    return URL.createObjectURL(logoFile);
  }, [logoFile]);

  const handleGenerateMockup = useCallback(async () => {
    if (!generationPrompt.trim()) {
      setError('Please enter a prompt to generate a mockup.');
      return;
    }
    setIsLoading(true);
    setError(null);
    try {
      const image = await generateImage(generationPrompt);
      setMockupImage(image);
      setStep('EDIT');
    } catch (e: any) {
      setError(e.message || 'An unknown error occurred.');
    } finally {
      setIsLoading(false);
    }
  }, [generationPrompt]);

  const handleLogoUpload = (event: React.ChangeEvent<HTMLInputElement>) => {
    const file = event.target.files?.[0];
    if (file) {
      setLogoFile(file);
    }
  };

  const handleApplyLogo = useCallback(async () => {
    if (!mockupImage || !logoFile) {
      setError('Mockup image and logo file are required.');
      return;
    }
    setIsLoading(true);
    setError(null);
    try {
      const logoBase64 = await fileToBase64(logoFile);
      const logoImageData: ImageData = { data: logoBase64, mimeType: logoFile.type };

      const finalImg = await editImage(mockupImage, logoImageData, editPrompt);
      setFinalImage(finalImg);
      setStep('RESULT');
    } catch (e: any) {
      setError(e.message || 'An unknown error occurred.');
    } finally {
      setIsLoading(false);
    }
  }, [mockupImage, logoFile, editPrompt]);

  const handleStartOver = () => {
    setStep('GENERATE');
    setMockupImage(null);
    setLogoFile(null);
    setFinalImage(null);
    setError(null);
    setIsLoading(false);
  };

  const renderStepContent = () => {
    switch (step) {
      case 'GENERATE':
        return (
          <Card>
            <h2 className="text-2xl font-bold text-cyan-300 mb-2 flex items-center gap-3"><MagicWandIcon className="w-7 h-7" /> Step 1: Generate a Product Mockup</h2>
            <p className="text-slate-400 mb-6">Describe the product you want to create a mockup for. Be specific for the best results.</p>
            <div className="space-y-4">
              <textarea
                value={generationPrompt}
                onChange={(e) => setGenerationPrompt(e.target.value)}
                placeholder="e.g., A black coffee mug on a rustic wooden table"
                className="w-full bg-slate-900/70 border border-slate-600 rounded-lg p-3 focus:ring-2 focus:ring-cyan-500 focus:outline-none transition duration-200 h-24 resize-none"
                rows={3}
              />
              <button
                onClick={handleGenerateMockup}
                disabled={isLoading}
                className="w-full flex items-center justify-center gap-2 bg-cyan-600 hover:bg-cyan-500 disabled:bg-slate-700 disabled:text-slate-400 disabled:cursor-not-allowed text-white font-bold py-3 px-4 rounded-lg transition duration-200"
              >
                {isLoading ? <Spinner /> : <SparklesIcon className="w-5 h-5" />}
                {isLoading ? 'Generating...' : 'Generate Mockup'}
              </button>
            </div>
          </Card>
        );
      case 'EDIT':
        return (
          <Card>
            <h2 className="text-2xl font-bold text-purple-300 mb-6 flex items-center gap-3"><UploadIcon className="w-7 h-7" /> Step 2: Add Your Logo</h2>
            <div className="grid md:grid-cols-2 gap-8">
              <div className="flex flex-col items-center">
                 <p className="text-slate-400 mb-2 font-medium">Generated Mockup</p>
                {mockupImage && (
                  <img src={`data:${mockupImage.mimeType};base64,${mockupImage.data}`} alt="Generated mockup" className="rounded-lg w-full aspect-square object-cover border-2 border-slate-600" />
                )}
              </div>
              <div className="space-y-4">
                <div>
                  <label htmlFor="logo-upload" className="block text-slate-400 mb-2 font-medium">Upload Logo</label>
                  <div className="flex items-center justify-center w-full">
                      <label htmlFor="logo-upload" className="flex flex-col items-center justify-center w-full h-32 border-2 border-slate-600 border-dashed rounded-lg cursor-pointer bg-slate-900/50 hover:bg-slate-800/50 transition">
                          <div className="flex flex-col items-center justify-center pt-5 pb-6">
                              {logoPreviewUrl ? (
                                <img src={logoPreviewUrl} alt="Logo preview" className="max-h-24 object-contain"/>
                              ) : (
                                <>
                                  <UploadIcon className="w-8 h-8 mb-3 text-slate-500" />
                                  <p className="mb-2 text-sm text-slate-500"><span className="font-semibold">Click to upload</span></p>
                                  <p className="text-xs text-slate-600">PNG, JPG, WEBP</p>
                                </>
                              )}
                          </div>
                          <input id="logo-upload" type="file" accept="image/*" className="hidden" onChange={handleLogoUpload}/>
                      </label>
                  </div>
                </div>
                <div>
                  <label htmlFor="edit-prompt" className="block text-slate-400 mb-2 font-medium">Editing Instructions</label>
                  <textarea
                    id="edit-prompt"
                    value={editPrompt}
                    onChange={(e) => setEditPrompt(e.target.value)}
                    placeholder="e.g., Place the logo on the front of the mug"
                    className="w-full bg-slate-900/70 border border-slate-600 rounded-lg p-3 focus:ring-2 focus:ring-purple-500 focus:outline-none transition duration-200 h-24 resize-none"
                    rows={3}
                  />
                </div>
                <button
                  onClick={handleApplyLogo}
                  disabled={isLoading || !logoFile}
                  className="w-full flex items-center justify-center gap-2 bg-purple-600 hover:bg-purple-500 disabled:bg-slate-700 disabled:text-slate-400 disabled:cursor-not-allowed text-white font-bold py-3 px-4 rounded-lg transition duration-200"
                >
                  {isLoading ? <Spinner /> : <SparklesIcon className="w-5 h-5" />}
                  {isLoading ? 'Applying Logo...' : 'Apply Logo'}
                </button>
              </div>
            </div>
          </Card>
        );
      case 'RESULT':
        return (
          <Card className="flex flex-col items-center">
            <h2 className="text-2xl font-bold text-emerald-300 mb-6">Your Mockup is Ready!</h2>
            {finalImage && (
              <img src={`data:${finalImage.mimeType};base64,${finalImage.data}`} alt="Final mockup with logo" className="rounded-lg w-full max-w-lg mb-6 border-2 border-slate-600" />
            )}
            <button
              onClick={handleStartOver}
              className="bg-slate-600 hover:bg-slate-500 text-white font-bold py-3 px-6 rounded-lg transition duration-200"
            >
              Create Another Mockup
            </button>
          </Card>
        );
      default:
        return null;
    }
  };

  return (
    <div className="bg-slate-900 text-white min-h-screen font-sans">
      <div className="absolute top-0 left-0 w-full h-full bg-gradient-to-br from-slate-900 via-slate-900 to-cyan-900/30"></div>
      <main className="container mx-auto px-4 py-8 md:py-16 relative z-10">
        <header className="text-center mb-10">
            <div className="inline-block bg-cyan-400/10 p-4 rounded-full border border-cyan-500/30">
                <MagicWandIcon className="w-12 h-12 text-cyan-300"/>
            </div>
            <h1 className="text-4xl md:text-5xl font-extrabold mt-4 bg-clip-text text-transparent bg-gradient-to-r from-slate-200 to-cyan-300">
                AI Logo Mockup Generator
            </h1>
            <p className="text-slate-400 mt-2 max-w-2xl mx-auto">
                Generate product mockups and apply your logo instantly with the power of Gemini.
            </p>
        </header>

        <div className="max-w-4xl mx-auto">
            {error && (
            <div className="mb-6 p-4 bg-red-900/50 text-red-300 border border-red-700 rounded-lg">
                <p><strong>Oops! Something went wrong.</strong></p>
                <p>{error}</p>
            </div>
            )}
            {renderStepContent()}
        </div>
      </main>
    </div>
  );
};

export default App;
