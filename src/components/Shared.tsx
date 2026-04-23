import React from 'react';
import { motion } from 'motion/react';
import { X, ShieldAlert, FileCheck } from 'lucide-react';
import { ANIME_CHARACTERS } from '../constants';

export const AnimeCharacter: React.FC<{ index?: number }> = ({ index = 0 }) => {
  const character = ANIME_CHARACTERS[index % ANIME_CHARACTERS.length];
  
  return (
    <motion.div
      className={`fixed ${character.position} w-32 h-32 z-0 pointer-events-none opacity-40 md:opacity-60`}
      animate={{
        y: [0, -20, 0],
        rotate: [0, 5, -5, 0],
      }}
      transition={{
        duration: 6,
        repeat: Infinity,
        ease: "easeInOut"
      }}
    >
      <img src={character.url} alt={character.name} className="w-full h-full" />
    </motion.div>
  );
};

export const Card: React.FC<{ children: React.ReactNode, className?: string }> = ({ children, className }) => (
  <div className={`glass rounded-3xl p-6 ${className}`}>
    {children}
  </div>
);

export const Button: React.FC<{ 
  children: React.ReactNode, 
  onClick?: () => void, 
  variant?: 'primary' | 'secondary' | 'outline' | 'danger',
  className?: string,
  disabled?: boolean
}> = ({ children, onClick, variant = 'primary', className, disabled }) => {
  const variants = {
    primary: 'gradient-blue text-white shadow-blue-200 dark:shadow-blue-900/20',
    secondary: 'gradient-green text-white shadow-green-200 dark:shadow-green-900/20',
    outline: 'bg-white dark:bg-slate-800 border-2 border-slate-200 dark:border-slate-700 text-slate-600 dark:text-slate-300 hover:border-blue-400 dark:hover:border-blue-500 hover:text-blue-500 dark:hover:text-blue-400',
    danger: 'bg-red-500 text-white shadow-red-200 dark:shadow-red-900/20',
  };

  return (
    <motion.button
      whileHover={{ scale: 1.02 }}
      whileTap={{ scale: 0.98 }}
      onClick={onClick}
      disabled={disabled}
      className={`relative px-6 py-3 rounded-2xl font-semibold transition-all shadow-lg disabled:opacity-50 disabled:cursor-not-allowed ${variants[variant]} ${className}`}
    >
      <Sparkles />
      <span className="relative z-10">{children}</span>
    </motion.button>
  );
};

export const Badge: React.FC<{ children: React.ReactNode, variant?: 'success' | 'warning' | 'danger' | 'info', className?: string }> = ({ children, variant = 'info', className }) => {
  const variants = {
    success: 'bg-green-100 dark:bg-green-950/40 text-green-700 dark:text-green-400 border-green-200 dark:border-green-900/50',
    warning: 'bg-orange-100 dark:bg-orange-950/40 text-orange-700 dark:text-orange-400 border-orange-200 dark:border-orange-900/50',
    danger: 'bg-red-100 dark:bg-red-950/40 text-red-700 dark:text-red-400 border-red-200 dark:border-red-900/50',
    info: 'bg-blue-100 dark:bg-blue-950/40 text-blue-700 dark:text-blue-400 border-blue-200 dark:border-blue-900/50',
  };

  return (
    <span className={`px-3 py-1 rounded-full text-xs font-bold border ${variants[variant]} ${className}`}>
      {children}
    </span>
  );
};

export const Sparkles: React.FC = () => (
  <div className="absolute inset-0 pointer-events-none overflow-hidden">
    {[...Array(6)].map((_, i) => (
      <motion.div
        key={i}
        className="absolute w-1 h-1 bg-white rounded-full"
        initial={{ 
          x: Math.random() * 100 + '%', 
          y: Math.random() * 100 + '%',
          scale: 0,
          opacity: 0 
        }}
        animate={{ 
          scale: [0, 1, 0],
          opacity: [0, 0.8, 0],
        }}
        transition={{ 
          duration: 2 + Math.random() * 2, 
          repeat: Infinity,
          delay: Math.random() * 2
        }}
      />
    ))}
  </div>
);

export const MediaModal: React.FC<{ 
  isOpen: boolean, 
  onClose: () => void, 
  url: string, 
  type: 'video' | 'image' 
}> = ({ isOpen, onClose, url, type }) => {
  if (!isOpen) return null;

  const isYouTube = url.includes('youtube.com') || url.includes('youtu.be');
  let embedUrl = url;
  if (isYouTube) {
    const videoId = url.split('v=')[1]?.split('&')[0] || url.split('/').pop();
    embedUrl = `https://www.youtube.com/embed/${videoId}`;
  }

  return (
    <motion.div 
      initial={{ opacity: 0 }}
      animate={{ opacity: 1 }}
      exit={{ opacity: 0 }}
      className="fixed inset-0 z-50 flex items-center justify-center p-4 bg-black/80 backdrop-blur-sm"
      onClick={onClose}
    >
      <motion.div 
        initial={{ scale: 0.9, opacity: 0 }}
        animate={{ scale: 1, opacity: 1 }}
        className="relative max-w-5xl w-full bg-white dark:bg-slate-900 rounded-3xl overflow-hidden shadow-2xl transition-colors duration-300"
        onClick={e => e.stopPropagation()}
      >
        <button 
          onClick={onClose}
          className="absolute top-4 right-4 z-10 p-2 bg-white/10 text-white rounded-full hover:bg-white/20 transition-all"
        >
          <X size={24} />
        </button>
        
        <div className="aspect-video w-full flex items-center justify-center bg-black">
          {isYouTube ? (
            <iframe 
              src={embedUrl} 
              className="w-full h-full" 
              allow="accelerometer; autoplay; clipboard-write; encrypted-media; gyroscope; picture-in-picture" 
              allowFullScreen
            />
          ) : type === 'video' ? (
            <video src={url} controls autoPlay className="max-h-full max-w-full" />
          ) : (
            <img src={url} alt="Media" className="max-h-full max-w-full object-contain" />
          )}
        </div>
      </motion.div>
    </motion.div>
  );
};

export const Toast: React.FC<{ 
  message: string, 
  type: 'success' | 'danger' | 'warning',
  onClose: () => void 
}> = ({ message, type, onClose }) => (
  <motion.div
    initial={{ x: 100, opacity: 0 }}
    animate={{ x: 0, opacity: 1 }}
    exit={{ x: 100, opacity: 0 }}
    className={`fixed bottom-8 right-8 z-[60] p-4 rounded-2xl shadow-2xl border-l-4 flex items-center gap-4 min-w-[320px] backdrop-blur-md bg-white/90 dark:bg-slate-900/90 ${
      type === 'danger' ? 'border-red-500 text-red-700 dark:text-red-400' :
      type === 'success' ? 'border-green-500 text-green-700 dark:text-green-400' :
      'border-orange-500 text-orange-700 dark:text-orange-400'
    }`}
  >
    <div className={`w-10 h-10 rounded-full flex items-center justify-center ${
      type === 'danger' ? 'bg-red-100 dark:bg-red-950/40' :
      type === 'success' ? 'bg-green-100 dark:bg-green-950/40' :
      'bg-orange-100 dark:bg-orange-950/40'
    }`}>
      {type === 'danger' ? < ShieldAlert size={20} /> : <FileCheck size={20} />}
    </div>
    <div className="flex-1">
      <p className="font-bold text-sm leading-tight text-slate-800 dark:text-slate-100">{type === 'danger' ? 'Unauthorized Detected!' : 'System Alert'}</p>
      <p className="text-xs opacity-80 mt-1 text-slate-500 dark:text-slate-400">{message}</p>
    </div>
    <button onClick={onClose} className="text-slate-400 hover:text-slate-600 transition-colors">
      <X size={16} />
    </button>
  </motion.div>
);
