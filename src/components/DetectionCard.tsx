import React from 'react';
import { motion } from 'motion/react';
import { 
  ShieldAlert, 
  CheckCircle2, 
  ExternalLink, 
  AlertTriangle,
  Send,
  Eye,
  MoreVertical,
  Play,
  ShieldCheck,
  ShieldX,
  AlertCircle,
  Star,
  BookmarkCheck
} from 'lucide-react';
import { DetectionResult } from '../types';
import { Card, Badge, Button } from './Shared';
import { PLATFORM_COLORS } from '../constants';

interface DetectionCardProps {
  detection: DetectionResult;
  onAction: (id: string, action: 'takedown' | 'safe' | 'save') => void;
  onView?: (url: string, type: 'video' | 'image') => void;
}

export const DetectionCard: React.FC<DetectionCardProps> = ({ detection, onAction, onView }) => {
  const isVideo = !!detection.sourceUrl;
  
  const getRiskBadge = () => {
    if (detection.similarity > 85) return { label: 'High Risk', color: 'bg-red-500', icon: ShieldX };
    if (detection.similarity >= 65) return { label: 'Medium Risk', color: 'bg-orange-500', icon: AlertCircle };
    return { label: 'Low Risk', color: 'bg-green-500', icon: ShieldCheck };
  };

  const risk = getRiskBadge();

  const getExplanation = () => {
    if (detection.similarity > 85) return "High similarity detected due to strong title and visual match";
    if (detection.similarity >= 60) return "Moderate similarity detected based on partial keyword and content match";
    return "Low similarity — likely fan-generated or modified content";
  };

  const getStatusBorder = () => {
    if (detection.status === 'takedown_sent') return 'border-red-500/50';
    if (detection.status === 'marked_safe') return 'border-green-500/50';
    if (detection.status === 'saved_for_review') return 'border-blue-500/50';
    return '';
  };

  return (
    <motion.div
      layout
      initial={{ opacity: 0, y: 20 }}
      animate={{ opacity: 1, y: 0 }}
      whileHover={{ y: -5 }}
      transition={{ duration: 0.3 }}
      className="group cursor-pointer"
      onClick={() => onView?.(detection.sourceUrl || detection.thumbnail, isVideo ? 'video' : 'image')}
    >
      <Card className={`overflow-hidden p-0 h-full flex flex-col transition-all duration-300 group-hover:shadow-[0_20px_50px_rgba(59,130,246,0.15)] group-hover:border-blue-200/50 dark:group-hover:shadow-[0_20px_50px_rgba(59,130,246,0.05)] ${getStatusBorder()}`}>
        <div className="relative aspect-video overflow-hidden">
          <img 
            src={detection.thumbnail} 
            alt="Content" 
            className="w-full h-full object-cover transition-transform duration-700 group-hover:scale-105"
          />
          <div className="absolute inset-0 bg-gradient-to-t from-black/80 via-black/20 to-transparent opacity-0 group-hover:opacity-100 transition-opacity duration-300 flex items-center justify-center">
            <div className="w-14 h-14 bg-white/10 backdrop-blur-xl rounded-full flex items-center justify-center text-white border border-white/20 transform scale-90 group-hover:scale-100 transition-transform duration-300">
              {isVideo ? <Play size={28} fill="white" className="ml-1" /> : <Eye size={28} />}
            </div>
          </div>
          <div className="absolute top-3 left-3 flex flex-col gap-2">
            <Badge variant={
              detection.type === 'Unauthorized' ? 'danger' : 
              detection.type === 'Modified' ? 'warning' : 
              'success'
            }>
              {detection.type}
            </Badge>
            {detection.timestamp === 'Just now' && (
              <motion.div
                initial={{ scale: 0 }}
                animate={{ scale: 1 }}
                className="bg-blue-600 text-white text-[10px] font-black tracking-widest px-2 py-0.5 rounded-full shadow-lg border border-blue-400"
              >
                NEW MATCH
              </motion.div>
            )}
          </div>
          <div className="absolute top-3 right-3 flex flex-col gap-2 items-end">
            <div className="bg-white/95 dark:bg-slate-800/95 backdrop-blur-sm px-2 py-1 rounded-lg text-[10px] font-black shadow-sm flex items-center gap-1 border border-slate-100 dark:border-slate-700 transition-colors text-slate-800 dark:text-slate-100">
              <span className="w-1.5 h-1.5 rounded-full bg-blue-500 animate-pulse" />
              {detection.similarity}% SIMILARITY
            </div>
            <div className={`${risk.color} text-white px-2 py-1 rounded-lg text-[10px] font-black shadow-lg flex items-center gap-1 border border-white/20`}>
              <risk.icon size={10} />
              {risk.label.toUpperCase()}
            </div>
          </div>
        </div>

        <div className="p-5 flex-1 flex flex-col relative overflow-hidden">
          <div className="absolute top-0 right-0 w-32 h-32 bg-blue-50/50 dark:bg-blue-900/10 rounded-full blur-3xl -mr-16 -mt-16 pointer-events-none transition-colors" />
          
          <div className="flex justify-between items-start mb-3 relative z-10">
            <div>
              <p className={`font-black text-[10px] tracking-widest uppercase ${PLATFORM_COLORS[detection.platform]}`}>
                {detection.platform}
              </p>
              <p className="text-[10px] text-slate-500 dark:text-slate-400 font-medium mt-0.5 transition-colors">{detection.timestamp}</p>
            </div>
            <button className="text-slate-300 hover:text-blue-500 transition-colors">
              <MoreVertical size={18} />
            </button>
          </div>

          <h4 className="text-sm font-bold text-slate-800 dark:text-slate-100 line-clamp-2 mb-2 leading-snug group-hover:text-blue-600 dark:group-hover:text-blue-400 transition-colors relative z-10">
            {detection.title || 'Untitled Upload'}
          </h4>

          <div className="bg-slate-50 dark:bg-slate-800/50 p-3 rounded-xl mb-4 border border-slate-100 dark:border-slate-800 relative z-10">
            <p className="text-[10px] font-bold text-slate-400 dark:text-slate-500 uppercase tracking-widest mb-1 flex items-center gap-1">
              <ShieldAlert size={10} />
              Reason for Flag
            </p>
            <p className="text-[11px] text-slate-600 dark:text-slate-400 leading-relaxed transition-colors">
              {getExplanation()}
            </p>
          </div>

          <div className="mt-auto space-y-2 relative z-10">
            {detection.status === 'pending' ? (
              <>
                <div className="flex gap-2">
                  <Button 
                    variant="danger" 
                    className="flex-1 py-1.5 px-2 text-[10px] uppercase tracking-tighter"
                    onClick={() => onAction(detection.id, 'takedown')}
                  >
                    🚫 Takedown
                  </Button>
                  <Button 
                    variant="outline" 
                    className="flex-1 py-1.5 px-2 text-[10px] uppercase tracking-tighter"
                    onClick={() => onAction(detection.id, 'safe')}
                  >
                    ✅ Safe
                  </Button>
                </div>
                <Button 
                  variant="outline" 
                  className="w-full py-1.5 text-[10px] uppercase tracking-tighter border-blue-200 dark:border-blue-800/50 bg-blue-50/30 dark:bg-blue-900/10 text-blue-600 dark:text-blue-400"
                  onClick={() => onAction(detection.id, 'save')}
                >
                  ⭐ Save for Review
                </Button>
              </>
            ) : (
              <div className={`w-full py-2.5 rounded-xl text-center text-xs font-bold font-black flex items-center justify-center gap-2 transition-colors ${
                detection.status === 'takedown_sent' ? 'bg-red-500 text-white shadow-lg shadow-red-200 dark:shadow-red-900/20' : 
                detection.status === 'marked_safe' ? 'bg-green-500 text-white shadow-lg shadow-green-200 dark:shadow-green-900/20' :
                'bg-blue-500 text-white shadow-lg shadow-blue-200 dark:shadow-blue-900/20'
              }`}>
                {detection.status === 'takedown_sent' && <><ShieldX size={14} /> TAKEDOWN INITIATED</>}
                {detection.status === 'marked_safe' && <><CheckCircle2 size={14} /> MARKED AS SAFE</>}
                {detection.status === 'saved_for_review' && <><BookmarkCheck size={14} /> SAVED FOR REVIEW</>}
              </div>
            )}
          </div>
        </div>
      </Card>
    </motion.div>
  );
};
