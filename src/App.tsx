/**
 * @license
 * SPDX-License-Identifier: Apache-2.0
 */

import React, { useState, useEffect } from 'react';
import { motion, AnimatePresence } from 'motion/react';
import { 
  ShieldAlert, 
  TrendingUp, 
  Users, 
  FileCheck, 
  Download,
  Plus,
  ArrowRight,
  Mail,
  Lock,
  Loader2
} from 'lucide-react';
import { Sidebar, Header } from './components/Layout';
import { UploadModule } from './components/UploadModule';
import { DetectionCard } from './components/DetectionCard';
import { AnalyticsDashboard } from './components/AnalyticsDashboard';
import { Card, Button, Badge, AnimeCharacter, MediaModal, Toast } from './components/Shared';
import { MOCK_DETECTIONS, MOCK_ACTIVITIES, MATCH_TEMPLATES, CONTENT_DATASET } from './constants';
import { DetectionResult, Activity, ContentType, RiskLevel } from './types';
import jsPDF from 'jspdf';
import html2canvas from 'html2canvas';

export default function App() {
  const [isLoggedIn, setIsLoggedIn] = useState(false);
  const [activeTab, setActiveTab] = useState('dashboard');
  const [detections, setDetections] = useState<DetectionResult[]>(MOCK_DETECTIONS);
  const [isGeneratingReport, setIsGeneratingReport] = useState(false);
  const [hasUploaded, setHasUploaded] = useState(false);
  const [isScanning, setIsScanning] = useState(false);
  const [scanningStatus, setScanningStatus] = useState<string>('');
  const [toasts, setToasts] = useState<{ id: string, message: string, type: 'success' | 'danger' | 'warning' }[]>([]);
  const [activities, setActivities] = useState<Activity[]>(MOCK_ACTIVITIES);

  // Modal state
  const [modalState, setModalState] = useState<{ isOpen: boolean, url: string, type: 'video' | 'image' }>({
    isOpen: false,
    url: '',
    type: 'image'
  });

  // Persist login state and force dark mode
  useEffect(() => {
    const loggedInStatus = localStorage.getItem('isLoggedIn') === 'true';
    if (loggedInStatus) {
      setIsLoggedIn(true);
    }
    document.documentElement.classList.add('dark');
  }, []);

  const handleLogin = (e: React.FormEvent) => {
    e.preventDefault();
    setIsLoggedIn(true);
    localStorage.setItem('isLoggedIn', 'true');
  };

  const handleLogout = () => {
    setIsLoggedIn(false);
    localStorage.removeItem('isLoggedIn');
    sessionStorage.clear();
    setActiveTab('dashboard');
    addToast('Logged out successfully', 'success');
  };

  const handleAction = (id: string, action: 'takedown' | 'safe' | 'save') => {
    setDetections(prev => prev.map(d => {
      if (d.id === id) {
        if (action === 'takedown') {
          addToast('Takedown request initiated (demo)', 'success');
          return { ...d, status: 'takedown_sent' as const };
        }
        if (action === 'safe') {
          addToast('Marked as safe', 'success');
          return { ...d, status: 'marked_safe' as const };
        }
        if (action === 'save') {
          addToast('Saved for review', 'success');
          return { ...d, status: 'saved_for_review' as const };
        }
      }
      return d;
    }));
  };

  const handleView = (url: string, type: 'video' | 'image') => {
    setModalState({ isOpen: true, url, type });
  };

  const addToast = (message: string, type: 'success' | 'danger' | 'warning') => {
    const id = Math.random().toString(36).substr(2, 9);
    setToasts(prev => [...prev, { id, message, type }]);
    setTimeout(() => {
      setToasts(prev => prev.filter(t => t.id !== id));
    }, 5000);
  };

  const addActivity = (message: string, type: 'upload' | 'detection' | 'action') => {
    const newActivity: Activity = {
      id: Math.random().toString(36).substr(2, 9),
      type,
      message,
      timestamp: 'Just now'
    };
    setActivities(prev => [newActivity, ...prev.slice(0, 4)]);
  };

  const getClassification = (similarity: number): { type: ContentType, risk: RiskLevel } => {
    if (similarity > 85) return { type: 'Unauthorized', risk: 'High' };
    if (similarity >= 65) return { type: 'Modified', risk: 'Medium' };
    return { type: 'Safe', risk: 'Low' };
  };

  const calculateSimilarityHeuristic = (query: string, title: string) => {
    const qWords = query.toLowerCase().split(/\s+/).filter(w => w.length > 3);
    const tLower = title.toLowerCase();
    
    if (qWords.length === 0) return 40; // Fallback

    const matches = qWords.filter(word => tLower.includes(word)).length;
    const matchRatio = matches / qWords.length;
    
    // Strict scoring: if half the keywords match, it's very likely related
    let score = 50 + (matchRatio * 50);
    
    // Penalty if no keywords match at all
    if (matches === 0) score = 10 + (Math.random() * 20); 

    return Math.min(Math.floor(score), 100);
  };
  const getWhyFlagged = (similarity: number) => {
  if (similarity > 85) return "Strong title and content similarity detected";
  if (similarity >= 65) return "Partial keyword and pattern match found";
  return "Low similarity — likely fan-modified content";
};

  const fetchYouTubeMatches = async (query: string) => {
  const apiKey = import.meta.env.VITE_YOUTUBE_API_KEY;

  

  await new Promise(r => setTimeout(r, 1000));

  if (!apiKey) {
    console.warn('YouTube API Key missing. Falling back to simulation.');
    addToast('API key not loaded. Check .env.local file.', 'danger');
    return [];
  }

  try {
    const response = await fetch(
      `https://www.googleapis.com/youtube/v3/search?part=snippet&maxResults=8&q=${encodeURIComponent(query)}&type=video&key=${apiKey}`
    );

    if (!response.ok) {
      const errorData = await response.json().catch(() => ({}));
      throw new Error(errorData.error?.message || `YouTube API error: ${response.status}`);
    }

    const data = await response.json();

    return (data.items || []).map((item: any) => ({
      id: item.id.videoId,
      title: item.snippet.title,
      thumbnail: item.snippet.thumbnails.high.url
    }));

  } catch (error) {
    console.error('YouTube API Error:', error);
    addToast('YouTube API failed. Check key or restrictions.', 'danger');
    return [];
  }
};

  const startLiveSimulation = async (uploadedPreview: string, query: string) => {
    try {
      setIsScanning(true);
      setScanningStatus('Fetching YouTube matches...');
      addActivity(`Searching YouTube for: "${query}"`, 'action');

      const rawResults = await fetchYouTubeMatches(query);
      
      // Calculate scores and filter immediately
      const scoredResults = rawResults.map(match => ({
        ...match,
        similarity: calculateSimilarityHeuristic(query, match.title)
      }))
      .filter(m => m.similarity >= 60) // Only relevant results
      .sort((a, b) => b.similarity - a.similarity)
      .slice(0, 8); // Top 8

      if (scoredResults.length === 0) {
  addToast('No strong matches found. Content appears safe.', 'success');
  addActivity('No unauthorized usage detected.', 'action');

  setDetections(prev => [
    {
      id: Math.random().toString(36).substr(2, 9),
      uploadId: 'u-live',
      platform: 'YouTube',
      title: 'No matching content found',
      similarity: 0,
      type: 'Safe',
      thumbnail: uploadedPreview,
      sourceUrl: '',
      status: 'marked_safe',
      riskLevel: 'Low',
      timestamp: 'Just now',
    },
    ...prev
  ]);

  setIsScanning(false);
  setScanningStatus('');
  return;
}

      setScanningStatus('Analyzing similarity patterns...');
      await new Promise(r => setTimeout(r, 1500));
      
      let discoveries = 0;
      const interval = setInterval(() => {
        if (discoveries >= scoredResults.length) {
          clearInterval(interval);
          setIsScanning(false);
          setScanningStatus('');
          addToast(`Detection complete. ${scoredResults.length} relevant matches identified.`, 'success');
          return;
        }

        const match = scoredResults[discoveries];
        const classification = getClassification(match.similarity);
        
        const newDetection: DetectionResult = {
          id: Math.random().toString(36).substr(2, 9),
          uploadId: 'u-live',
          platform: 'YouTube',
          title: match.title,
          similarity: match.similarity,
          type: classification.type,
          thumbnail: match.thumbnail,
          sourceUrl: `https://www.youtube.com/watch?v=${match.id}`,
          status: 'pending',
          riskLevel: classification.risk,
          timestamp: 'Just now',
          reason: getWhyFlagged(match.similarity),
        };

        setDetections(prev => [newDetection, ...prev]);
        addActivity(`High relevance match on YouTube (${match.similarity}%): "${match.title}"`, 'detection');
        
        if (classification.type === 'Unauthorized') {
          addToast(`Critical match detected on YouTube (${match.similarity}%)!`, 'danger');
        } else if (classification.type === 'Modified') {
          addToast(`Detected modified content: ${match.similarity}% match.`, 'warning');
        }

        discoveries++;
      }, 1500);
    } catch (err) {
      console.error('Simulation error:', err);
      setIsScanning(false);
      setScanningStatus('');
      addToast('Plagiarism detection system encountered an error.', 'danger');
    }
  };

  const generateReport = async () => {
    setIsGeneratingReport(true);
    const doc = new jsPDF();
    
    doc.setFontSize(22);
    doc.text('SportShield AI - Content Analysis Report', 20, 20);
    
    doc.setFontSize(12);
    doc.text(`Date: ${new Date().toLocaleDateString()}`, 20, 30);
    doc.text(`Organization: Global Sports Network`, 20, 37);
    
    doc.line(20, 45, 190, 45);
    
    doc.setFontSize(16);
    doc.text('Summary', 20, 55);
    doc.setFontSize(12);
    doc.text(`Total Detections: ${detections.length}`, 20, 65);
    doc.text(`Unauthorized Content: ${detections.filter(d => d.type === 'Unauthorized').length}`, 20, 72);
    doc.text(`Modified Content: ${detections.filter(d => d.type === 'Modified').length}`, 20, 79);
    doc.text(`Safe Content: ${detections.filter(d => d.type === 'Safe').length}`, 20, 86);
    
    doc.text('Recent Detections:', 20, 100);
    detections.forEach((d, i) => {
      doc.text(`${i + 1}. ${d.platform} - ${d.similarity}% Match (${d.type})`, 25, 110 + (i * 10));
    });

    doc.save('SportShield-AI-Report.pdf');
    setIsGeneratingReport(false);
  };

  const handleUploadComplete = (file: File, preview: string, options: { sourceUrl?: string; keywords?: string }) => {
    // If this is the first upload, clear the mock data 
    if (!hasUploaded) {
      setDetections([]);
      setHasUploaded(true);
    }

    addActivity(`Uploaded "${file.name}" for analysis ${options.keywords ? `(${options.keywords})` : ''}.`, 'upload');
    addToast('Fingerprint generated. Connected to YouTube API...', 'success');
    
    // Start similarity detection simulation against YouTube
    startLiveSimulation(preview, options.keywords || file.name);
    
    setActiveTab('detections');
  };

  if (!isLoggedIn) {
    return (
      <div className="min-h-screen bg-slate-50 dark:bg-slate-900 flex items-center justify-center p-6 relative overflow-hidden transition-colors duration-300">
        <motion.div 
          initial={{ opacity: 0, scale: 0.9 }}
          animate={{ opacity: 1, scale: 1 }}
          className="w-full max-w-md z-10"
        >
          <Card className="p-10">
            <div className="flex flex-col items-center mb-10">
              <div className="w-16 h-16 gradient-blue rounded-2xl flex items-center justify-center shadow-xl mb-6">
                <ShieldAlert className="text-white w-10 h-10" />
              </div>
              <h1 className="text-3xl font-bold text-slate-800 dark:text-slate-100">SportShield AI</h1>
              <p className="text-slate-500 dark:text-slate-400 mt-2">Protecting the game, one frame at a time.</p>
            </div>

            <form className="space-y-6" onSubmit={handleLogin}>
              <div>
                <label className="block text-sm font-bold text-slate-700 dark:text-slate-300 mb-2">Organization Email</label>
                <div className="relative">
                  <Mail className="absolute left-4 top-1/2 -translate-y-1/2 text-slate-400" size={18} />
                  <input 
                    type="email" 
                    placeholder="admin@sportsorg.com"
                    className="w-full bg-slate-50 dark:bg-slate-800/50 border border-slate-200 dark:border-slate-800 rounded-2xl py-3 pl-12 pr-4 focus:outline-none focus:ring-2 focus:ring-blue-400 transition-all dark:text-white"
                    required
                  />
                </div>
              </div>

              <div>
                <label className="block text-sm font-bold text-slate-700 dark:text-slate-300 mb-2">Password</label>
                <div className="relative">
                  <Lock className="absolute left-4 top-1/2 -translate-y-1/2 text-slate-400" size={18} />
                  <input 
                    type="password" 
                    placeholder="••••••••"
                    className="w-full bg-slate-50 dark:bg-slate-800/50 border border-slate-200 dark:border-slate-800 rounded-2xl py-3 pl-12 pr-4 focus:outline-none focus:ring-2 focus:ring-blue-400 transition-all dark:text-white"
                    required
                  />
                </div>
              </div>

              <Button className="w-full py-4 text-lg">
                Sign In <ArrowRight className="inline ml-2" size={20} />
              </Button>
            </form>

            <div className="mt-8 text-center">
              <p className="text-slate-500 dark:text-slate-400 text-sm">
                Don't have an account? <span className="text-blue-600 dark:text-blue-400 font-bold cursor-pointer hover:underline">Contact Sales</span>
              </p>
            </div>
          </Card>
        </motion.div>
      </div>
    );
  }

  return (
    <div className="min-h-screen bg-slate-50 dark:bg-slate-900 flex transition-colors duration-300">
      <Sidebar activeTab={activeTab} setActiveTab={setActiveTab} onLogout={handleLogout} />
      
      <main className="flex-1 ml-64 min-h-screen relative">
        <Header isScanning={isScanning} />
        
        <div className="pt-28 px-8 pb-12 max-w-7xl mx-auto">
          <AnimatePresence mode="wait">
            {activeTab === 'dashboard' && (
              <motion.div
                key="dashboard"
                initial={{ opacity: 0, y: 20 }}
                animate={{ opacity: 1, y: 0 }}
                exit={{ opacity: 0, y: -20 }}
                className="space-y-8"
              >
                <div className="flex justify-between items-end">
                  <div>
                    <h2 className="text-3xl font-bold text-slate-800 dark:text-slate-100 transition-colors">Welcome back, Admin!</h2>
                    <div className="flex items-center gap-3 mt-1">
                      <p className="text-slate-500 dark:text-slate-400 transition-colors">Here's what's happening with your media today.</p>
                      {isScanning && (
                        <div className="flex items-center gap-2 bg-blue-50 dark:bg-blue-900/20 text-blue-600 dark:text-blue-400 px-3 py-1 rounded-full text-xs font-bold animate-pulse">
                          <div className="w-2 h-2 bg-blue-600 dark:bg-blue-400 rounded-full animate-ping" />
                          {scanningStatus || 'LIVE MONITORING ACTIVE'}
                        </div>
                      )}
                    </div>
                  </div>
                  <Button onClick={() => setActiveTab('upload')} className="flex items-center gap-2">
                    <Plus size={20} /> New Upload
                  </Button>
                </div>

                <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-6">
                  {[
                    { label: 'Total Matches', value: detections.length, icon: FileCheck, color: 'text-blue-600 dark:text-blue-400', bg: 'bg-blue-100 dark:bg-blue-950/40' },
                    { label: 'Unauthorized', value: detections.filter(d => d.type === 'Unauthorized').length, icon: ShieldAlert, color: 'text-red-600 dark:text-red-400', bg: 'bg-red-100 dark:bg-red-950/40' },
                    { label: 'Modified', value: detections.filter(d => d.type === 'Modified').length, icon: Users, color: 'text-orange-600 dark:text-orange-400', bg: 'bg-orange-100 dark:bg-orange-950/40' },
                    { label: 'Safe Content', value: detections.filter(d => d.type === 'Safe').length, icon: TrendingUp, color: 'text-green-600 dark:text-green-400', bg: 'bg-green-100 dark:bg-green-950/40' },
                  ].map((stat, i) => (
                    <Card key={i} className="flex items-center gap-5">
                      <div className={`w-14 h-14 ${stat.bg} rounded-2xl flex items-center justify-center transition-colors`}>
                        <stat.icon className={`${stat.color} w-7 h-7`} />
                      </div>
                      <div>
                        <p className="text-sm font-medium text-slate-500 dark:text-slate-400">{stat.label}</p>
                        <p className="text-2xl font-bold text-slate-800 dark:text-white tabular-nums">{stat.value}</p>
                      </div>
                    </Card>
                  ))}
                </div>

                <div className="grid grid-cols-1 lg:grid-cols-3 gap-8">
                  <div className="lg:col-span-2 space-y-8">
                    <Card>
                      <div className="flex justify-between items-center mb-8">
                        <h3 className="text-xl font-bold text-slate-800 dark:text-white">Recent Detections</h3>
                        <button onClick={() => setActiveTab('detections')} className="text-blue-600 dark:text-blue-400 font-bold text-sm hover:underline">
                          View All
                        </button>
                      </div>
                      <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
                        {detections.slice(0, 2).map(d => (
                          <DetectionCard key={d.id} detection={d} onAction={handleAction} onView={handleView} />
                        ))}
                      </div>
                    </Card>
                  </div>

                  <div className="space-y-8">
                    <Card>
                      <div className="flex justify-between items-center mb-6">
                        <h3 className="text-xl font-bold text-slate-800 dark:text-white">Live Detection Feed</h3>
                        {isScanning && <Loader2 className="animate-spin text-blue-500" size={20} />}
                      </div>
                      <div className="space-y-6">
                        <AnimatePresence initial={false}>
                          {activities.map((activity) => (
                            <motion.div 
                              key={activity.id} 
                              initial={{ opacity: 0, x: -20 }}
                              animate={{ opacity: 1, x: 0 }}
                              className="flex gap-4"
                            >
                              <div className={`w-2 h-2 rounded-full mt-2 shrink-0 ${
                                activity.type === 'upload' ? 'bg-blue-500' : 
                                activity.type === 'detection' ? 'bg-red-500' : 'bg-green-500'
                              } ${activity.timestamp === 'Just now' ? 'animate-pulse' : ''}`} />
                              <div>
                                <p className="text-sm font-medium text-slate-700 dark:text-slate-300">{activity.message}</p>
              <p className="text-xs text-slate-500 dark:text-slate-400 mt-1 uppercase font-bold tracking-wider transition-colors">{activity.timestamp}</p>
                              </div>
                            </motion.div>
                          ))}
                        </AnimatePresence>
                      </div>
                    </Card>
                    
                    <Card className="gradient-blue text-white overflow-hidden relative">
                      <div className="relative z-10">
                        <h3 className="text-xl font-bold mb-2">Need a Report?</h3>
                        <p className="text-blue-100 text-sm mb-6">Generate a detailed analysis of all content matches and risk levels.</p>
                        <Button 
                          variant="outline" 
                          className="w-full bg-white/20 border-white/30 text-white hover:bg-white hover:text-blue-600"
                          onClick={generateReport}
                          disabled={isGeneratingReport}
                        >
                          {isGeneratingReport ? 'Generating...' : <><Download size={18} className="inline mr-2" /> Download PDF</>}
                        </Button>
                      </div>
                      <ShieldAlert className="absolute -bottom-6 -right-6 w-32 h-32 text-white/10 rotate-12" />
                    </Card>
                  </div>
                </div>
              </motion.div>
            )}

            {activeTab === 'upload' && (
              <motion.div
                key="upload"
                initial={{ opacity: 0, scale: 0.95 }}
                animate={{ opacity: 1, scale: 1 }}
                exit={{ opacity: 0, scale: 0.95 }}
                className="py-12"
              >
                <UploadModule onUploadComplete={handleUploadComplete} />
              </motion.div>
            )}

            {activeTab === 'detections' && (
              <motion.div
                key="detections"
                initial={{ opacity: 0, x: 20 }}
                animate={{ opacity: 1, x: 0 }}
                exit={{ opacity: 0, x: -20 }}
                className="space-y-8"
              >
                <div className="flex justify-between items-center">
                  <div>
                    <h2 className="text-3xl font-bold text-slate-800 dark:text-slate-100">Content Detections</h2>
                    <div className="flex items-center gap-3 mt-1">
                      <p className="text-slate-500 dark:text-slate-400">Manage unauthorized usage and fan interactions.</p>
                      {isScanning && (
                        <div className="flex items-center gap-2 bg-slate-100 dark:bg-slate-800/50 text-slate-600 dark:text-slate-400 px-3 py-1 rounded-full text-xs font-bold uppercase tracking-widest">
                          <Loader2 className="animate-spin" size={12} />
                          {scanningStatus || 'Scanning for matches...'}
                        </div>
                      )}
                    </div>
                  </div>
                  <div className="flex gap-3">
                    <Badge variant="danger">{detections.filter(d => d.type === 'Unauthorized').length} Unauthorized</Badge>
                    <Badge variant="warning">{detections.filter(d => d.type === 'Modified').length} Modified</Badge>
                    <Badge variant="success">{detections.filter(d => d.type === 'Safe').length} Safe</Badge>
                  </div>
                </div>

                <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-8">
                  {detections.map(d => (
                    <DetectionCard key={d.id} detection={d} onAction={handleAction} onView={handleView} />
                  ))}
                </div>
              </motion.div>
            )}

            {activeTab === 'analytics' && (
              <motion.div
                key="analytics"
                initial={{ opacity: 0, y: 20 }}
                animate={{ opacity: 1, y: 0 }}
                exit={{ opacity: 0, y: -20 }}
                className="space-y-8"
              >
                <div>
                  <h2 className="text-3xl font-bold text-slate-800 dark:text-slate-100">Analytics Insights</h2>
                  <p className="text-slate-500 dark:text-slate-400 mt-1">Deep dive into content spread and platform distribution.</p>
                </div>
                <AnalyticsDashboard detections={detections} />
              </motion.div>
            )}
          </AnimatePresence>
        </div>
      </main>

      <MediaModal 
        isOpen={modalState.isOpen} 
        onClose={() => setModalState(prev => ({ ...prev, isOpen: false }))} 
        url={modalState.url} 
        type={modalState.type} 
      />

      <AnimatePresence>
        {toasts.map(toast => (
          <Toast 
            key={toast.id} 
            message={toast.message} 
            type={toast.type} 
            onClose={() => setToasts(prev => prev.filter(t => t.id !== toast.id))} 
          />
        ))}
      </AnimatePresence>
    </div>
  );
}
