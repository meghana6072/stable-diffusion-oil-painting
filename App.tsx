
import React, { useState, useCallback, useRef } from 'react';
import { ART_STYLES } from './constants';
import { generateStyledImage } from './services/geminiService';
import type { Style, GeneratedImage } from './types';

// --- Helper & Icon Components (defined outside main component) ---

const UploadIcon: React.FC<{ className?: string }> = ({ className }) => (
  <svg className={className} xmlns="http://www.w3.org/2000/svg" fill="none" viewBox="0 0 24 24" strokeWidth={1.5} stroke="currentColor">
    <path strokeLinecap="round" strokeLinejoin="round" d="M3 16.5v2.25A2.25 2.25 0 0 0 5.25 21h13.5A2.25 2.25 0 0 0 21 18.75V16.5m-13.5-9L12 3m0 0 4.5 4.5M12 3v13.5" />
  </svg>
);

const MagicWandIcon: React.FC<{ className?: string }> = ({ className }) => (
    <svg className={className} xmlns="http://www.w3.org/2000/svg" fill="none" viewBox="0 0 24 24" strokeWidth={1.5} stroke="currentColor">
        <path strokeLinecap="round" strokeLinejoin="round" d="M9.53 16.122a3 3 0 0 0-5.78 1.128 2.25 2.25 0 0 1-2.475 2.118 2.25 2.25 0 0 1-2.475-2.118c0-.493.211-.962.57-1.32a3 3 0 0 0-5.78-1.128 2.25 2.25 0 0 1 2.475-2.118 2.25 2.25 0 0 1 2.475 2.118c0 .493-.211.962-.57 1.32a3 3 0 0 0 5.78 1.128Zm-4.5-5.642a3 3 0 0 0-5.78 1.128 2.25 2.25 0 0 1-2.475 2.118 2.25 2.25 0 0 1-2.475-2.118c0-.493.211-.962.57-1.32a3 3 0 0 0-5.78-1.128 2.25 2.25 0 0 1 2.475-2.118 2.25 2.25 0 0 1 2.475 2.118c0 .493-.211.962-.57 1.32a3 3 0 0 0 5.78 1.128Z" />
    </svg>
);

const Spinner: React.FC = () => (
  <div className="flex flex-col items-center justify-center space-y-2">
    <div className="animate-spin rounded-full h-10 w-10 border-b-2 border-t-2 border-cyan-400"></div>
    <p className="text-cyan-300 text-sm">Styling your image...</p>
  </div>
);

// --- Main Application Component ---

export default function App() {
  const [originalFile, setOriginalFile] = useState<File | null>(null);
  const [originalImagePreview, setOriginalImagePreview] = useState<string | null>(null);
  const [generatedImages, setGeneratedImages] = useState<GeneratedImage[]>([]);
  const [isLoading, setIsLoading] = useState<boolean>(false);
  const [error, setError] = useState<string | null>(null);
  const [currentStyle, setCurrentStyle] = useState<string | null>(null);

  const fileInputRef = useRef<HTMLInputElement>(null);

  const handleFileChange = (event: React.ChangeEvent<HTMLInputElement>) => {
    const file = event.target.files?.[0];
    if (file) {
      setOriginalFile(file);
      setOriginalImagePreview(URL.createObjectURL(file));
      setGeneratedImages([]); // Clear previous results
      setError(null);
    }
  };

  const handleGenerateClick = useCallback(async (style: Style) => {
    if (!originalFile) {
      setError("Please upload an image first.");
      return;
    }

    setIsLoading(true);
    setCurrentStyle(style.name);
    setError(null);

    try {
      const generatedSrc = await generateStyledImage(originalFile, style);
      const newImage: GeneratedImage = {
        id: `${style.name}-${Date.now()}`,
        src: generatedSrc,
        style: style.name,
      };
      setGeneratedImages(prev => [newImage, ...prev]);
    } catch (err: any) {
      setError(err.toString());
    } finally {
      setIsLoading(false);
      setCurrentStyle(null);
    }
  }, [originalFile]);

  return (
    <div className="min-h-screen bg-gray-900 text-gray-100 font-sans p-4 sm:p-6 lg:p-8">
      <div className="max-w-7xl mx-auto">
        <header className="text-center mb-8">
          <h1 className="text-4xl sm:text-5xl font-extrabold text-transparent bg-clip-text bg-gradient-to-r from-cyan-400 to-purple-500 mb-2">
            AI Image Styler
          </h1>
          <p className="text-lg text-gray-400">
            Transform your photos into stunning works of art with Gemini.
          </p>
        </header>

        <main className="grid grid-cols-1 lg:grid-cols-2 gap-8">
          {/* Left Column: Uploader and Controls */}
          <div className="flex flex-col space-y-6">
            <div className="bg-gray-800 p-6 rounded-2xl shadow-lg">
              <h2 className="text-2xl font-bold mb-4 text-cyan-300 flex items-center">
                <span className="text-cyan-400 bg-gray-700 p-2 rounded-full mr-3">1</span>
                Upload Your Image
              </h2>
              <input
                type="file"
                ref={fileInputRef}
                className="hidden"
                accept="image/png, image/jpeg, image/webp"
                onChange={handleFileChange}
              />
              <div 
                className="border-2 border-dashed border-gray-600 rounded-xl p-8 text-center cursor-pointer hover:border-cyan-400 hover:bg-gray-700/50 transition-all duration-300"
                onClick={() => fileInputRef.current?.click()}
              >
                {originalImagePreview ? (
                  <img src={originalImagePreview} alt="Original upload" className="max-h-60 mx-auto rounded-lg shadow-md"/>
                ) : (
                  <div className="flex flex-col items-center text-gray-400">
                    <UploadIcon className="w-12 h-12 mb-3"/>
                    <p className="font-semibold">Click to browse or drag & drop</p>
                    <p className="text-sm">PNG, JPG, or WEBP</p>
                  </div>
                )}
              </div>
              {originalFile && (
                <div className="text-center mt-4 text-sm text-gray-400">
                  <p>Original: <span className="font-medium text-gray-300">{originalFile.name}</span></p>
                </div>
              )}
            </div>

            {originalFile && (
              <div className="bg-gray-800 p-6 rounded-2xl shadow-lg">
                 <h2 className="text-2xl font-bold mb-4 text-cyan-300 flex items-center">
                    <span className="text-cyan-400 bg-gray-700 p-2 rounded-full mr-3">2</span>
                    Choose a Style
                </h2>
                <div className="grid grid-cols-2 sm:grid-cols-3 gap-3">
                  {ART_STYLES.map((style) => (
                    <button
                      key={style.name}
                      onClick={() => handleGenerateClick(style)}
                      disabled={isLoading}
                      className="group flex items-center justify-center p-3 bg-gray-700 rounded-lg text-sm font-semibold hover:bg-cyan-500 hover:text-white disabled:bg-gray-600 disabled:cursor-not-allowed disabled:opacity-50 transition-all duration-200"
                    >
                      {isLoading && currentStyle === style.name ? (
                        <div className="animate-spin rounded-full h-5 w-5 border-b-2 border-white"></div>
                      ) : (
                        <>
                          <MagicWandIcon className="w-4 h-4 mr-2 opacity-70 group-hover:opacity-100 transition-opacity" />
                          {style.name}
                        </>
                      )}
                    </button>
                  ))}
                </div>
              </div>
            )}
          </div>

          {/* Right Column: Generated Images */}
          <div className="bg-gray-800 p-6 rounded-2xl shadow-lg min-h-[500px] flex flex-col">
            <h2 className="text-2xl font-bold mb-4 text-purple-300">Generated Artwork</h2>
            <div className="flex-grow rounded-lg bg-gray-900/50 flex items-center justify-center p-4">
              {isLoading && !generatedImages.length ? (
                <Spinner />
              ) : error ? (
                <div className="text-center text-red-400">
                  <p className="font-bold">An Error Occurred</p>
                  <p className="text-sm mt-1 max-w-sm">{error}</p>
                </div>
              ) : generatedImages.length === 0 && !isLoading ? (
                 <div className="text-center text-gray-500">
                  <p className="text-lg font-medium">Your styled images will appear here.</p>
                  <p className="text-sm">Upload an image and select a style to begin.</p>
                </div>
              ) : (
                <div className="w-full h-full overflow-y-auto pr-2 space-y-6">
                   {isLoading && (
                     <div className="flex justify-center p-4">
                       <Spinner/>
                     </div>
                   )}
                   {generatedImages.map((image) => (
                    <div key={image.id} className="bg-gray-700/50 p-4 rounded-xl shadow-md animate-fade-in">
                       <h3 className="font-bold text-lg mb-3 text-purple-300">{image.style}</h3>
                       <img src={image.src} alt={`Generated in ${image.style} style`} className="w-full rounded-lg"/>
                     </div>
                   ))}
                </div>
              )}
            </div>
          </div>
        </main>
      </div>
    </div>
  );
}

// Simple fade-in animation for Tailwind
const style = document.createElement('style');
style.innerHTML = `
  @keyframes fade-in {
    from { opacity: 0; transform: translateY(10px); }
    to { opacity: 1; transform: translateY(0); }
  }
  .animate-fade-in {
    animation: fade-in 0.5s ease-out forwards;
  }
`;
document.head.appendChild(style);
