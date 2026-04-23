import React, { useState, useRef } from 'react';
import { motion, AnimatePresence } from 'motion/react';
import { Upload as UploadIcon, FileVideo, FileImage, X, CheckCircle2, Loader2, Fingerprint } from 'lucide-react';
import { Button, Card } from './Shared';

interface UploadModuleProps {
  onUploadComplete: (file: File, preview: string, options: { sourceUrl?: string; keywords?: string }) => void;
}

export const UploadModule: React.FC<UploadModuleProps> = ({ onUploadComplete }) => {
  const [file, setFile] = useState<File | null>(null);
  const [preview, setPreview] = useState<string | null>(null);
  const [sourceUrl, setSourceUrl] = useState<string | undefined>(undefined);
  const [keywords, setKeywords] = useState<string>('');
  const [isUploading, setIsUploading] = useState(false);
  const [progress, setProgress] = useState(0);
  const [step, setStep] = useState<'idle' | 'uploading' | 'fingerprinting' | 'complete'>('idle');
  const fileInputRef = useRef<HTMLInputElement>(null);

  const handleFileChange = (e: React.ChangeEvent<HTMLInputElement>) => {
    const selectedFile = e.target.files?.[0];
    if (selectedFile) {
      setFile(selectedFile);
      setSourceUrl(undefined);
      const reader = new FileReader();
      reader.onloadend = () => setPreview(reader.result as string);
      reader.readAsDataURL(selectedFile);
    }
  };

  const startUpload = () => {
    if (!file || !preview) return;
    setIsUploading(true);
    setStep('uploading');
    
    // Simulate upload progress
    let p = 0;
    const interval = setInterval(() => {
      p += 5;
      setProgress(p);
      if (p >= 100) {
        clearInterval(interval);
        setStep('fingerprinting');
        setTimeout(() => {
          setStep('complete');
          setTimeout(() => {
            onUploadComplete(file, preview, { sourceUrl, keywords: keywords || file.name });
            reset();
          }, 1500);
        }, 3000);
      }
    }, 100);
  };

  const reset = () => {
    setFile(null);
    setPreview(null);
    setSourceUrl(undefined);
    setKeywords('');
    setIsUploading(false);
    setProgress(0);
    setStep('idle');
  };

  const handleDragOver = (e: React.DragEvent) => {
    e.preventDefault();
    e.stopPropagation();
  };

  const handleDrop = (e: React.DragEvent) => {
    e.preventDefault();
    e.stopPropagation();
    
    const droppedFiles = e.dataTransfer.files;
    if (droppedFiles && droppedFiles.length > 0) {
      const selectedFile = droppedFiles[0];
      if (selectedFile.type.startsWith('video/') || selectedFile.type.startsWith('image/')) {
        setFile(selectedFile);
        setSourceUrl(undefined);
        const reader = new FileReader();
        reader.onloadend = () => setPreview(reader.result as string);
        reader.readAsDataURL(selectedFile);
      }
    } else {
      // Handle dropped links (e.g. YouTube links)
      const link = e.dataTransfer.getData('text/plain');
      if (link && (link.includes('youtube.com') || link.includes('youtu.be'))) {
        // Use a sports-related placeholder for links
        setPreview('https://images.unsplash.com/photo-1540747913346-19e32dc3e97e?w=800&q=80'); // Stadium placeholder
        setSourceUrl(link);
        setFile(new File([], "YouTube Video Link", { type: 'video/mp4' }));
      }
    }
  };

  return (
    <Card className="max-w-2xl mx-auto">
      <div className="text-center mb-8">
        <h2 className="text-2xl font-bold text-slate-800 dark:text-slate-100 mb-2 transition-colors">Upload Sports Media</h2>
        <p className="text-slate-500 dark:text-slate-400 transition-colors">Protect your original content with AI fingerprinting</p>
      </div>

      <AnimatePresence mode="wait">
        {step === 'idle' && (
          <motion.div
            key="idle"
            initial={{ opacity: 0, y: 10 }}
            animate={{ opacity: 1, y: 0 }}
            exit={{ opacity: 0, scale: 0.95 }}
            onDragOver={handleDragOver}
            onDrop={handleDrop}
            className="border-2 border-dashed border-slate-200 dark:border-slate-800 rounded-3xl p-12 flex flex-col items-center justify-center bg-slate-50/50 dark:bg-slate-800/30 hover:bg-blue-50/30 dark:hover:bg-blue-900/10 hover:border-blue-300 dark:hover:border-blue-700 transition-all cursor-pointer group"
            onClick={() => fileInputRef.current?.click()}
          >
            <input 
              type="file" 
              ref={fileInputRef} 
              className="hidden" 
              onChange={handleFileChange}
              accept="video/*,image/*"
            />
            
            {preview ? (
              <div className="relative w-full aspect-video rounded-2xl overflow-hidden shadow-lg border border-slate-200 dark:border-slate-700">
                {file?.type.startsWith('video') ? (
                  <video src={preview} className="w-full h-full object-cover" />
                ) : (
                  <img src={preview} alt="Preview" className="w-full h-full object-cover" />
                )}
                <button 
                  onClick={(e) => { e.stopPropagation(); reset(); }}
                  className="absolute top-3 right-3 p-2 bg-black/50 text-white rounded-full hover:bg-black/70 transition-all"
                >
                  <X size={16} />
                </button>
              </div>
            ) : (
              <>
                <div className="w-20 h-20 bg-blue-100 dark:bg-blue-900/30 rounded-full flex items-center justify-center mb-6 group-hover:scale-110 transition-all duration-500">
                  <UploadIcon className="text-blue-600 dark:text-blue-400 w-10 h-10" />
                </div>
                <p className="text-lg font-semibold text-slate-700 dark:text-slate-200 mb-1 transition-colors">Drag & drop your files here</p>
                <p className="text-sm text-slate-500 dark:text-slate-400 transition-colors">Supports MP4, MOV, JPG, PNG (Max 500MB)</p>
              </>
            )}
          </motion.div>
        )}

        {step === 'idle' && preview && (
          <motion.div
            initial={{ opacity: 0, height: 0 }}
            animate={{ opacity: 1, height: 'auto' }}
            className="mt-6 space-y-4 px-4"
          >
            <div>
              <label className="block text-sm font-bold text-slate-700 dark:text-slate-300 mb-2 transition-colors">Describe Your Content</label>
              <input 
                type="text" 
                value={keywords}
                onChange={(e) => setKeywords(e.target.value)}
                placeholder="e.g., Cristiano Ronaldo goal vs Juventus 2018"
                className="w-full bg-slate-50 dark:bg-slate-800/50 border border-slate-200 dark:border-slate-700 rounded-2xl py-3 px-4 focus:outline-none focus:ring-2 focus:ring-blue-400 transition-all font-medium dark:text-white"
              />
              <p className="text-[10px] text-slate-500 dark:text-slate-400 mt-1.5 px-1 leading-relaxed transition-colors">
                Provide specific details (team, date, player) to help the AI perform an exact search 
                across YouTube to detect unauthorized usage of your content.
              </p>
            </div>
            <div className="flex justify-center pt-2">
              <Button onClick={startUpload} className="w-full shadow-lg shadow-blue-100 dark:shadow-blue-900/10 py-4 text-base">
                Protect & Start Detection Scan
              </Button>
            </div>
          </motion.div>
        )}

        {step !== 'idle' && (
          <motion.div
            key="processing"
            initial={{ opacity: 0, scale: 0.95 }}
            animate={{ opacity: 1, scale: 1 }}
            className="p-12 flex flex-col items-center justify-center text-center"
          >
            {step === 'uploading' && (
              <>
                <div className="w-24 h-24 mb-8 relative">
                  <svg className="w-full h-full transform -rotate-90">
                    <circle
                      cx="48"
                      cy="48"
                      r="44"
                      stroke="currentColor"
                      strokeWidth="8"
                      fill="transparent"
                      className="text-slate-100 dark:text-slate-800"
                    />
                    <circle
                      cx="48"
                      cy="48"
                      r="44"
                      stroke="currentColor"
                      strokeWidth="8"
                      fill="transparent"
                      strokeDasharray={276}
                      strokeDashoffset={276 - (276 * progress) / 100}
                      className="text-blue-500 transition-all duration-300"
                    />
                  </svg>
                  <div className="absolute inset-0 flex items-center justify-center font-bold text-xl text-blue-600 dark:text-blue-400 tabular-nums">
                    {progress}%
                  </div>
                </div>
                <h3 className="text-xl font-bold text-slate-800 dark:text-slate-100 mb-2 transition-colors">Uploading Media...</h3>
                <p className="text-slate-500 dark:text-slate-400 transition-colors">Securing your content on our servers</p>
              </>
            )}

            {step === 'fingerprinting' && (
              <>
                <motion.div
                  animate={{ 
                    scale: [1, 1.1, 1],
                    rotate: [0, 10, -10, 0]
                  }}
                  transition={{ duration: 2, repeat: Infinity }}
                  className="w-24 h-24 bg-blue-100 dark:bg-blue-900/30 rounded-full flex items-center justify-center mb-8"
                >
                  <Fingerprint className="text-blue-600 dark:text-blue-400 w-12 h-12" />
                </motion.div>
                <h3 className="text-xl font-bold text-slate-800 dark:text-slate-100 mb-2 transition-colors">Generating Digital Fingerprint...</h3>
                <p className="text-slate-500 dark:text-slate-400 transition-colors">Our AI is creating a unique cryptographic ID for your media</p>
                <div className="mt-6 flex gap-2">
                  {[1, 2, 3].map(i => (
                    <motion.div
                      key={i}
                      animate={{ opacity: [0.3, 1, 0.3] }}
                      transition={{ duration: 1, repeat: Infinity, delay: i * 0.2 }}
                      className="w-2 h-2 bg-blue-500 rounded-full"
                    />
                  ))}
                </div>
              </>
            )}

            {step === 'complete' && (
              <>
                <motion.div
                  initial={{ scale: 0 }}
                  animate={{ scale: 1 }}
                  className="w-24 h-24 bg-green-100 dark:bg-green-900/30 rounded-full flex items-center justify-center mb-8"
                >
                  <CheckCircle2 className="text-green-600 dark:text-green-400 w-12 h-12" />
                </motion.div>
                <h3 className="text-xl font-bold text-slate-800 dark:text-slate-100 mb-2 transition-colors">Fingerprint Generated!</h3>
                <p className="text-slate-500 dark:text-slate-400 mb-6 transition-colors">Your content is now protected and being monitored</p>
                <div className="flex items-center gap-2 px-4 py-2 bg-blue-50 dark:bg-blue-900/20 text-blue-600 dark:text-blue-400 rounded-2xl text-xs font-bold animate-pulse">
                  <Loader2 size={14} className="animate-spin" />
                  STARTING CONTINUOUS MONITORING...
                </div>
              </>
            )}
          </motion.div>
        )}
      </AnimatePresence>
    </Card>
  );
};
