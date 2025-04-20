"use client";
import { useState, useCallback, useEffect } from 'react';
import CameraPreview from '../component/video';
import { Button } from '@/components/ui/button';

export default function Home() {
  const [geminiResponse, setGeminiResponse] = useState<string | null>(null);
  const [showNotification, setShowNotification] = useState(false);

  const handleTranscription = useCallback((transcription: string) => {
    setGeminiResponse(transcription);
    setShowNotification(true);
  }, []);

  useEffect(() => {
    if (showNotification) {
      const timer = setTimeout(() => {
        setShowNotification(false);
      }, 5000); 
      return () => clearTimeout(timer);
    }
  }, [showNotification]);

  return (
    <div className="min-h-screen bg-zinc-100 flex flex-col items-center p-8">
      <h1 className="text-3xl font-bold text-zinc-800 mb-8">
       Ask AI
      </h1>
      
      <div className="relative w-full max-w-2xl">
        <CameraPreview onTranscription={handleTranscription} />
        
      
        <div className="absolute -bottom-6 right-0">
          <Button 
            variant="secondary" 
            className="rounded-full w-14 h-14 p-0 bg-blue-600 hover:bg-blue-700 text-white shadow-lg"
            onClick={() => setShowNotification(prev => !prev)}
          >
            <span className="text-xl">G</span>
          </Button>
        </div>

      
        {showNotification && geminiResponse && (
          <div className="absolute -bottom-24 right-0 bg-white p-4 rounded-lg shadow-xl border border-zinc-200 max-w-xs animate-fade-in">
            <div className="flex items-start gap-2">
              <div className="bg-blue-100 text-blue-800 rounded-full w-6 h-6 flex items-center justify-center text-xs font-bold">G</div>
              <p className="text-sm text-zinc-800">{geminiResponse}</p>
            </div>
          </div>
        )}
      </div>

      <p className="mt-16 text-zinc-600 text-center max-w-md">
        Press the button to show/hide responses or speak to get real-time AI feedback.
      </p>
    </div>
  );
}