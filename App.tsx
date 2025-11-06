
import React, { useState, useCallback, useRef } from 'react';
import type { Chat } from '@google/genai';
import { ImageUploader } from './components/ImageUploader';
import { StyleCarousel } from './components/StyleCarousel';
import { ImageComparator } from './components/ImageComparator';
import { ChatInterface } from './components/ChatInterface';
import { Loader } from './components/Loader';
import { generateImage, startChat, sendMessage } from './services/geminiService';
import { DESIGN_STYLES } from './constants';
import type { ChatMessage, DesignStyle } from './types';

export default function App() {
  const [originalImage, setOriginalImage] = useState<File | null>(null);
  const [originalImageUrl, setOriginalImageUrl] = useState<string | null>(null);
  const [generatedImage, setGeneratedImage] = useState<string | null>(null);
  const [currentStyle, setCurrentStyle] = useState<DesignStyle | null>(null);

  const [isLoading, setIsLoading] = useState<boolean>(false);
  const [isChatLoading, setIsChatLoading] = useState<boolean>(false);
  const [error, setError] = useState<string | null>(null);

  const [chatHistory, setChatHistory] = useState<ChatMessage[]>([]);
  const [imageRefinePrompt, setImageRefinePrompt] = useState<string>('');

  const chatRef = useRef<Chat | null>(null);

  const handleImageUpload = (file: File) => {
    setOriginalImage(file);
    setOriginalImageUrl(URL.createObjectURL(file));
    setGeneratedImage(null);
    setCurrentStyle(null);
    setChatHistory([]);
    chatRef.current = null;
    setError(null);
  };

  const handleGenerate = useCallback(async (style: DesignStyle, baseImage: File) => {
    if (!baseImage) return;

    setIsLoading(true);
    setError(null);
    setGeneratedImage(null);
    setCurrentStyle(style);
    
    try {
      const prompt = `Reimagine this room in a ${style.prompt} style.`;
      const newImageBase64 = await generateImage(prompt, baseImage);
      setGeneratedImage(`data:image/jpeg;base64,${newImageBase64}`);

      // Start a new chat session with context
      setChatHistory([]);
      const systemInstruction = `You are an expert interior design assistant. The user has just generated an image of their room in a "${style.name}" style. Be helpful and provide creative suggestions. When asked for products, suggest items that fit the style and provide realistic (but fictional) shopping links.`;
      chatRef.current = startChat(systemInstruction);
      
    } catch (e) {
      console.error(e);
      setError('Failed to generate image. Please try again.');
    } finally {
      setIsLoading(false);
    }
  }, []);
  
  const handleImageRefine = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!generatedImage || !imageRefinePrompt) return;
    
    setIsLoading(true);
    setError(null);
    
    try {
        // Convert base64 URL to Blob, then to File
        const response = await fetch(generatedImage);
        const blob = await response.blob();
        const generatedFile = new File([blob], "generated_image.jpg", { type: blob.type });

        const newImageBase64 = await generateImage(imageRefinePrompt, generatedFile);
        setGeneratedImage(`data:image/jpeg;base64,${newImageBase64}`);
        setImageRefinePrompt('');
    } catch (e) {
        console.error(e);
        setError('Failed to refine image. Please try again.');
    } finally {
        setIsLoading(false);
    }
  };


  const handleSendMessage = async (message: string) => {
    if (!chatRef.current) {
        setError("Chat is not initialized. Please generate a design first.");
        return;
    }
    
    setChatHistory(prev => [...prev, { role: 'user', content: message }]);
    setIsChatLoading(true);
    setError(null);

    try {
        const responseText = await sendMessage(chatRef.current, message);
        setChatHistory(prev => [...prev, { role: 'model', content: responseText }]);
    } catch (e) {
        console.error(e);
        setError("Failed to get a response. Please try again.");
        setChatHistory(prev => prev.slice(0, -1)); // Remove user message on failure
    } finally {
        setIsChatLoading(false);
    }
  };


  return (
    <div className="min-h-screen bg-gray-900 text-gray-100 flex flex-col items-center p-4 sm:p-6 md:p-8">
      <header className="w-full max-w-6xl text-center mb-8">
        <h1 className="text-4xl sm:text-5xl font-bold text-transparent bg-clip-text bg-gradient-to-r from-indigo-400 to-purple-500">
          AI Interior Design Consultant
        </h1>
        <p className="text-gray-400 mt-2 text-lg">Upload your room, pick a style, and let AI do the rest.</p>
      </header>
      
      <main className="w-full max-w-6xl flex-grow">
        {!originalImage ? (
          <ImageUploader onImageUpload={handleImageUpload} />
        ) : (
          <div className="flex flex-col lg:flex-row gap-8">
            {/* Left/Top Column */}
            <div className="lg:w-1/2 flex flex-col gap-6">
              <div className="bg-gray-800 rounded-xl p-4 shadow-lg">
                <h2 className="text-2xl font-semibold mb-4 text-indigo-400">1. Choose a Style</h2>
                <StyleCarousel 
                  styles={DESIGN_STYLES} 
                  onSelectStyle={(style) => handleGenerate(style, originalImage)}
                  isLoading={isLoading}
                  currentStyle={currentStyle}
                />
              </div>

              <div className="relative bg-gray-800 rounded-xl shadow-lg aspect-video flex items-center justify-center overflow-hidden">
                {isLoading && (
                  <div className="absolute inset-0 bg-black/50 flex flex-col items-center justify-center z-20">
                    <Loader />
                    <p className="mt-4 text-lg animate-pulse">Generating your masterpiece...</p>
                  </div>
                )}
                {originalImageUrl && (generatedImage || isLoading) ? (
                    <ImageComparator original={originalImageUrl} modified={generatedImage || originalImageUrl} />
                ) : originalImageUrl ? (
                    <div className='flex flex-col items-center text-gray-400'>
                        <img src={originalImageUrl} alt="Original room" className="max-h-[60vh] object-contain rounded-lg"/>
                        <p className='mt-4'>Select a style above to begin the transformation.</p>
                    </div>
                ) : null}
              </div>
              
              {error && <div className="bg-red-900/50 border border-red-700 text-red-300 p-3 rounded-lg text-center">{error}</div>}
            </div>

            {/* Right/Bottom Column */}
            <div className="lg:w-1/2 flex flex-col gap-6">
              <div className="bg-gray-800 rounded-xl p-4 shadow-lg flex-grow flex flex-col">
                <h2 className="text-2xl font-semibold mb-4 text-indigo-400">2. Refine & Discuss</h2>
                {generatedImage ? (
                  <>
                    <form onSubmit={handleImageRefine} className="mb-4">
                      <label htmlFor="refine-prompt" className="block text-sm font-medium text-gray-300 mb-1">
                        Refine the generated image:
                      </label>
                      <div className="flex gap-2">
                        <input
                          id="refine-prompt"
                          type="text"
                          value={imageRefinePrompt}
                          onChange={(e) => setImageRefinePrompt(e.target.value)}
                          placeholder='e.g., "Add a retro filter" or "Make the sofa blue"'
                          className="flex-grow bg-gray-700 border border-gray-600 rounded-md p-2 focus:ring-2 focus:ring-indigo-500 focus:border-indigo-500 outline-none transition"
                          disabled={isLoading}
                        />
                        <button type="submit" className="bg-indigo-600 hover:bg-indigo-700 disabled:bg-indigo-900/50 disabled:cursor-not-allowed text-white font-bold py-2 px-4 rounded-md transition" disabled={isLoading || !imageRefinePrompt}>
                          Apply
                        </button>
                      </div>
                    </form>
                    <div className="border-t border-gray-700 my-4"></div>
                    <ChatInterface 
                      history={chatHistory} 
                      onSendMessage={handleSendMessage}
                      isLoading={isChatLoading}
                    />
                  </>
                ) : (
                  <div className="flex-grow flex items-center justify-center text-center text-gray-500">
                    <p>Generate a design to start a conversation with your AI design assistant.</p>
                  </div>
                )}
              </div>
            </div>
          </div>
        )}
      </main>
    </div>
  );
}
