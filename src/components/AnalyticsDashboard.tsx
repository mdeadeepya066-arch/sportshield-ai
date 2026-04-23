import React from 'react';
import { motion } from 'motion/react';
import { 
  BarChart, 
  Bar, 
  XAxis, 
  YAxis, 
  CartesianGrid, 
  Tooltip, 
  ResponsiveContainer, 
  PieChart, 
  Pie, 
  Cell,
  LineChart,
  Line,
  AreaChart,
  Area,
  Cell as RechartsCell
} from 'recharts';
import { Card, Badge } from './Shared';
import { 
  ShieldAlert, 
  AlertTriangle, 
  CheckCircle2, 
  BarChart3, 
  PieChart as PieChartIcon, 
  TrendingUp,
  Activity,
  Zap,
  ShieldCheck,
  ShieldX
} from 'lucide-react';
import { DetectionResult } from '../types';
import { PLATFORM_COLORS } from '../constants';

interface AnalyticsDashboardProps {
  detections: DetectionResult[];
}

export const AnalyticsDashboard: React.FC<AnalyticsDashboardProps> = ({ detections }) => {
  const FALLBACK_TRENDS = [
    { name: 'Mon', detections: 12 },
    { name: 'Tue', detections: 19 },
    { name: 'Wed', detections: 15 },
    { name: 'Thu', detections: 22 },
    { name: 'Fri', detections: 30 },
    { name: 'Sat', detections: 25 },
    { name: 'Sun', detections: 18 },
  ];

  const FALLBACK_PLATFORMS = [
    { name: 'YouTube', count: 45 },
    { name: 'Instagram', count: 32 },
    { name: 'TikTok', count: 28 },
    { name: 'Twitter', count: 15 },
    { name: 'Facebook', count: 10 },
  ];

  // 1. Calculate Risk Data (High, Medium, Low)
  const total = detections.length || 1;
  const highRiskCount = detections.filter(d => d.similarity > 85).length;
  const mediumRiskCount = detections.filter(d => d.similarity >= 60 && d.similarity <= 85).length;
  const lowRiskCount = detections.filter(d => d.similarity < 60).length;

  const riskData = [
    { name: 'High Risk', value: Math.round((highRiskCount / total) * 100), color: '#ef4444' },
    { name: 'Medium Risk', value: Math.round((mediumRiskCount / total) * 100), color: '#f59e0b' },
    { name: 'Low Risk', value: Math.round((lowRiskCount / total) * 100), color: '#10b981' },
  ];

  const mostRisky = detections.length > 0 
    ? [...detections].sort((a, b) => b.similarity - a.similarity)[0] 
    : null;

  // 2. Calculate Platform Distribution
  const platformCounts: Record<string, number> = {};
  detections.forEach(d => {
    platformCounts[d.platform] = (platformCounts[d.platform] || 0) + 1;
  });

  const platformData = Object.entries(platformCounts).map(([name, count]) => ({
    name,
    count
  })).sort((a, b) => b.count - a.count);

  // 3. Trends (Simulated over last 7 entries for reactivity)
  const lineData = detections.slice(-7).map((d, i) => ({
    name: `M${i + 1}`,
    detections: d.similarity
  }));

  const tooltipStyle = { 
    borderRadius: '32px', 
    border: 'none', 
    boxShadow: '0 30px 60px rgba(0,0,0,0.15)', 
    padding: '20px', 
    backgroundColor: '#1e293b', 
    color: '#f1f5f9' 
  };

  const getDynamicInsight = () => {
    if (detections.length === 0) return "No significant content misuse detected";
    if (highRiskCount >= mediumRiskCount && highRiskCount >= lowRiskCount) {
      return "⚠️ Majority of detected content is high-risk — immediate attention recommended";
    }
    if (mediumRiskCount >= highRiskCount && mediumRiskCount >= lowRiskCount) {
      return "Moderate level of content reuse detected";
    }
    return "Most content appears safe with minimal risk";
  };

  return (
    <div className="space-y-8">
      {/* Dynamic Insight Banner */}
      <motion.div 
        initial={{ opacity: 0, y: -10 }}
        animate={{ opacity: 1, y: 0 }}
        className="bg-blue-600/10 border border-blue-500/20 rounded-2xl p-4 flex items-center justify-between group overflow-hidden relative"
      >
        <div className="absolute inset-0 bg-blue-500/5 translate-x-[-100%] group-hover:translate-x-[100%] transition-transform duration-1000" />
        <div className="flex items-center gap-3 relative z-10">
          <div className="w-8 h-8 rounded-full bg-blue-500 flex items-center justify-center shadow-lg shadow-blue-500/30">
            <Zap size={16} className="text-white fill-white" />
          </div>
          <p className="text-sm font-black uppercase tracking-[0.15em] text-blue-400">
            System Insight: <span className="text-white ml-2">{getDynamicInsight()}</span>
          </p>
        </div>
        <Badge variant="info" className="relative z-10 bg-blue-500 text-white font-black border-none animate-pulse">
          LIVE DATA
        </Badge>
      </motion.div>

      {/* Risk Alert Summary Card */}
      <Card className="p-0 overflow-hidden border-none shadow-2xl bg-gradient-to-br from-slate-900 to-slate-800 dark:from-slate-950 dark:to-slate-900 text-white relative group">
        <div className="absolute inset-0 bg-[url('https://www.transparenttextures.com/patterns/carbon-fibre.png')] opacity-10 pointer-events-none" />
        <div className="p-8 md:p-12 flex flex-col md:flex-row justify-between items-center gap-10 relative overflow-hidden">
          <div className="absolute top-0 right-0 w-96 h-96 bg-blue-600/10 rounded-full blur-[100px] -mr-32 -mt-32" />
          <div className="absolute bottom-0 left-0 w-96 h-96 bg-red-600/10 rounded-full blur-[100px] -ml-32 -mb-32" />
          
          <div className="relative z-10 text-center md:text-left flex-1">
            <div className="flex items-center gap-4 mb-6 justify-center md:justify-start">
              <div className="w-14 h-14 rounded-2xl bg-white/5 backdrop-blur-2xl flex items-center justify-center border border-white/10 shadow-2xl group-hover:scale-105 transition-transform duration-500">
                <ShieldAlert className="text-blue-400" size={32} />
              </div>
              <div>
                <h2 className="text-3xl font-black tracking-tighter uppercase leading-none mb-1">Risk Intelligence</h2>
                <p className="text-[10px] font-black tracking-[0.3em] text-blue-500 uppercase">Executive Overview</p>
              </div>
            </div>
            <p className="text-slate-300 text-lg max-w-lg font-medium leading-relaxed">
              Global content scan complete. Identified 
              <span className="text-red-500 font-black mx-2 underline decoration-red-500/30 underline-offset-4">{highRiskCount} critical</span> 
              infringements across {Object.keys(platformCounts).length} monitored platforms.
            </p>
          </div>

          <div className="flex flex-wrap justify-center gap-6 relative z-10 w-full md:w-auto">
            <div className="bg-white/5 backdrop-blur-2xl px-8 py-6 rounded-[40px] border border-white/10 text-center shadow-2xl transition-all hover:bg-white/10">
              <p className="text-[10px] font-black tracking-widest text-red-500 uppercase mb-3">High Priority</p>
              <p className="text-5xl font-black text-white tabular-nums tracking-tighter">{highRiskCount}</p>
            </div>
            <div className="bg-white/5 backdrop-blur-2xl px-8 py-6 rounded-[40px] border border-white/10 text-center shadow-2xl transition-all hover:bg-white/10">
              <p className="text-[10px] font-black tracking-widest text-orange-500 uppercase mb-3">Moderate</p>
              <p className="text-5xl font-black text-white tabular-nums tracking-tighter">{mediumRiskCount}</p>
            </div>
          </div>
        </div>
        
        {highRiskCount > 0 ? (
          <div className="bg-red-500/10 px-12 py-4 flex items-center justify-between gap-4 border-t border-white/5 backdrop-blur-md">
            <div className="flex items-center gap-3">
              <Zap size={18} className="text-red-500 animate-pulse" />
              <span className="text-sm font-black tracking-widest uppercase text-red-400">
                Action Required: High-risk content detected on {platformData[0]?.name || 'YouTube'}
              </span>
            </div>
            <Badge variant="danger" className="border-red-500/50 bg-red-500/20 text-red-200">URGENT</Badge>
          </div>
        ) : (
          <div className="bg-green-500/10 px-12 py-4 flex items-center gap-3 border-t border-white/5 backdrop-blur-md">
            <ShieldCheck size={18} className="text-green-500" />
            <span className="text-sm font-black tracking-widest uppercase text-green-400">
              System Clear: No immediate threats identified in the latest scan
            </span>
          </div>
        )}
      </Card>

      {/* Highlights Grid */}
      <div className="grid grid-cols-1 lg:grid-cols-3 gap-8">
        {mostRisky && (
          <Card className="lg:col-span-1 p-0 overflow-hidden group hover:shadow-2xl transition-all duration-500 border-none bg-slate-900 dark:bg-slate-950 shadow-xl">
            <div className="relative aspect-square">
              <img src={mostRisky.thumbnail} className="absolute inset-0 w-full h-full object-cover opacity-60 group-hover:scale-110 transition-transform duration-700" alt="Critical" />
              <div className="absolute inset-0 bg-gradient-to-t from-slate-900 dark:from-slate-950 via-slate-900/40 to-transparent" />
              <div className="absolute top-6 left-6">
                <div className="flex items-center gap-2 bg-red-600 text-white px-3 py-1.5 rounded-full text-[10px] font-black tracking-[0.2em] uppercase shadow-2xl">
                  <ShieldX size={12} />
                  Most Critical Case
                </div>
              </div>
              <div className="absolute bottom-6 left-6 right-6">
                <p className="text-[10px] font-black text-blue-400 uppercase tracking-widest mb-2 flex items-center gap-2">
                  <Activity size={10} />
                  Match Score: {mostRisky.similarity}%
                </p>
                <h4 className="text-xl font-bold text-white line-clamp-2 leading-tight mb-4">
                  {mostRisky.title}
                </h4>
                <div className="flex items-center justify-between p-3 bg-white/5 backdrop-blur-md rounded-2xl border border-white/10">
                  <span className={`text-[10px] font-black uppercase ${PLATFORM_COLORS[mostRisky.platform] || 'text-white'}`}>{mostRisky.platform}</span>
                  <span className="text-[10px] font-bold text-slate-400 italic">Reference ID: #{mostRisky.id.slice(0, 8)}</span>
                </div>
              </div>
            </div>
          </Card>
        )}

        <Card className={`hover:shadow-2xl transition-all duration-500 group ${mostRisky ? 'lg:col-span-2' : 'lg:col-span-3'}`}>
          <div className="flex items-center justify-between mb-8">
            <div className="flex items-center gap-3">
              <div className="w-10 h-10 rounded-2xl bg-blue-50 dark:bg-blue-950/40 text-blue-500 flex items-center justify-center group-hover:scale-110 transition-transform duration-500 shadow-sm">
                <PieChartIcon size={24} />
              </div>
              <h3 className="text-xl font-black tracking-tight text-slate-800 dark:text-slate-100 uppercase transition-colors">Risk Analysis Overview</h3>
            </div>
            {total > 0 && (
              <Badge variant="info" className="font-black">{total} TOTAL SCANS</Badge>
            )}
          </div>
          
          <div className="flex flex-col md:flex-row items-center gap-10">
            <div className="w-full md:w-1/2 h-64">
              <ResponsiveContainer width="100%" height="100%">
                <PieChart>
                  <Pie
                    data={riskData}
                    cx="50%"
                    cy="50%"
                    innerRadius={70}
                    outerRadius={95}
                    paddingAngle={8}
                    dataKey="value"
                    animationBegin={0}
                    animationDuration={1500}
                    stroke="none"
                  >
                    {riskData.map((entry, index) => (
                      <Cell key={`cell-${index}`} fill={entry.color} />
                    ))}
                  </Pie>
                  <Tooltip 
                    contentStyle={tooltipStyle}
                  />
                </PieChart>
              </ResponsiveContainer>
            </div>
            
            <div className="w-full md:w-1/2 space-y-4">
              {riskData.map(item => (
                <div key={item.name} className="flex items-center justify-between p-4 rounded-[24px] bg-slate-50 dark:bg-slate-800/50 border border-slate-100/50 dark:border-slate-700/50 hover:bg-white dark:hover:bg-slate-800 transition-all hover:shadow-xl hover:scale-[1.02] cursor-default">
                  <div className="flex items-center gap-4">
                    <div className="w-4 h-4 rounded-full shadow-lg" style={{ backgroundColor: item.color }} />
                    <span className="text-sm font-black text-slate-700 dark:text-slate-300 uppercase tracking-wider transition-colors">{item.name}</span>
                  </div>
                  <span className="text-lg font-black text-slate-900 dark:text-white tabular-nums transition-colors">{item.value}%</span>
                </div>
              ))}
            </div>
          </div>

          <div className="mt-10 pt-8 border-t border-slate-100 dark:border-slate-800 transition-colors">
            <div className="flex items-start gap-4 p-5 rounded-[32px] bg-blue-50/50 dark:bg-blue-900/10 border border-blue-100/50 dark:border-blue-900/20 shadow-inner overflow-hidden">
              <div className="mt-1 shrink-0 w-8 h-8 rounded-full bg-blue-500/10 flex items-center justify-center">
                <TrendingUp size={18} className="text-blue-500" />
              </div>
              <p className="text-sm font-medium text-slate-600 dark:text-slate-400 leading-relaxed italic transition-colors">
                Insight: {
                  highRiskCount > (total * 0.4) ? "Analysis vectors indicate a systematic breach pattern. Majority of detections fall under high-risk, immediate enforcement is advised." : 
                  highRiskCount > 0 ? "Strategic scan results confirm isolated high-risk infringements. Targeted removal of matches with >85% similarity is recommended." : 
                  "Current content spread shows low-impact modification. No critical direct infringements detected in the observed timeframe."
                }
              </p>
            </div>
          </div>
        </Card>
      </div>

      <div className="grid grid-cols-1 lg:grid-cols-2 gap-8">
        <Card className="hover:shadow-2xl transition-all duration-500 group">
          <div className="flex items-center justify-between mb-8">
            <div className="flex items-center gap-3">
              <div className="w-10 h-10 rounded-2xl bg-red-50 dark:bg-red-950/40 text-red-500 flex items-center justify-center group-hover:scale-110 transition-transform duration-500 shadow-sm">
                <Activity size={24} />
              </div>
              <h3 className="text-xl font-black tracking-tight text-slate-800 dark:text-slate-100 uppercase transition-colors">Detection Trends</h3>
            </div>
          </div>
          <div className="h-72">
            <ResponsiveContainer width="100%" height="100%">
              <AreaChart data={lineData.length > 0 ? lineData : FALLBACK_TRENDS}>
                <defs>
                  <linearGradient id="colorDetections" x1="0" y1="0" x2="0" y2="1">
                    <stop offset="5%" stopColor="#3b82f6" stopOpacity={0.3}/>
                    <stop offset="95%" stopColor="#3b82f6" stopOpacity={0}/>
                  </linearGradient>
                </defs>
                <CartesianGrid strokeDasharray="3 3" vertical={false} stroke="#334155" opacity={0.1} />
                <XAxis dataKey="name" axisLine={false} tickLine={false} tick={{ fill: '#94a3b8', fontSize: 10, fontWeight: 900 }} dy={10} />
                <YAxis axisLine={false} tickLine={false} tick={{ fill: '#94a3b8', fontSize: 10, fontWeight: 900 }} dx={-10} domain={[0, 100]} />
                <Tooltip 
                  cursor={{ stroke: '#3b82f6', strokeWidth: 2, strokeDasharray: '5 5' }}
                  contentStyle={tooltipStyle}
                />
                <Area 
                  type="monotone" 
                  dataKey="detections" 
                  stroke="#3b82f6" 
                  strokeWidth={5}
                  fillOpacity={1} 
                  fill="url(#colorDetections)" 
                  animationDuration={2000}
                />
              </AreaChart>
            </ResponsiveContainer>
          </div>
          <div className="mt-8 pt-6 border-t border-slate-100 dark:border-slate-800 transition-colors">
            <div className="p-5 rounded-[32px] bg-slate-50 dark:bg-slate-800/50 border border-slate-100 dark:border-slate-700/50 flex items-center gap-4">
              <div className="w-8 h-8 rounded-full bg-blue-500/10 flex items-center justify-center">
                <Zap size={16} className="text-blue-500" />
              </div>
              <p className="text-sm font-bold text-slate-600 dark:text-slate-400 transition-colors">
                Pattern Analysis: {highRiskCount > 0 ? "Similarity peaks observed in recent scans. High-confidence infringements are occurring more frequently." : "Average similarity remains within safe thresholds across the latest observation period."}
              </p>
            </div>
          </div>
        </Card>

        <Card className="hover:shadow-2xl transition-all duration-500 group">
          <div className="flex items-center gap-3 mb-8">
            <div className="w-10 h-10 rounded-2xl bg-green-50 dark:bg-green-950/40 text-green-500 flex items-center justify-center group-hover:scale-110 transition-transform duration-500 shadow-sm">
              <BarChart3 size={24} />
            </div>
            <h3 className="text-xl font-black tracking-tight text-slate-800 dark:text-slate-100 uppercase transition-colors">Content Spread by Platform</h3>
          </div>
          <div className="h-80">
            <ResponsiveContainer width="100%" height="100%">
              <BarChart data={platformData.length > 0 ? platformData : FALLBACK_PLATFORMS}>
                <CartesianGrid strokeDasharray="3 3" vertical={false} stroke="#334155" opacity={0.1} />
                <XAxis dataKey="name" axisLine={false} tickLine={false} tick={{ fill: '#94a3b8', fontSize: 10, fontWeight: 900 }} dy={10} />
                <YAxis axisLine={false} tickLine={false} tick={{ fill: '#94a3b8', fontSize: 10, fontWeight: 900 }} dx={-10} />
                <Tooltip 
                  cursor={{ fill: '#3b82f6', fillOpacity: 0.05 }}
                  contentStyle={tooltipStyle}
                />
                <Bar 
                  dataKey="count" 
                  fill="#3b82f6" 
                  radius={[12, 12, 12, 12]} 
                  barSize={36}
                  animationDuration={1500}
                >
                  {(platformData.length > 0 ? platformData : FALLBACK_PLATFORMS).map((entry, index) => (
                    <RechartsCell key={`cell-${index}`} fill={index === 0 ? '#3b82f6' : '#94a3b8'} fillOpacity={index === 0 ? 1 : 0.25} />
                  ))}
                </Bar>
              </BarChart>
            </ResponsiveContainer>
          </div>
          <div className="mt-8 pt-6 border-t border-slate-100 dark:border-slate-800 transition-colors">
            <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
              <div className="p-5 rounded-[32px] bg-blue-500/5 dark:bg-blue-900/10 border border-blue-100 dark:border-blue-900/20 flex items-center gap-4">
                <div className="w-8 h-8 rounded-full bg-blue-500/10 flex items-center justify-center">
                  <Activity size={16} className="text-blue-500" />
                </div>
                <p className="text-xs font-black text-slate-600 dark:text-slate-400 uppercase tracking-widest transition-colors">
                  Primary Vector: {platformData[0]?.name || 'YouTube'}
                </p>
              </div>
              <div className="p-5 rounded-[32px] bg-green-500/5 dark:bg-green-900/10 border border-green-100 dark:border-green-900/20 flex items-center gap-4">
                <div className="w-8 h-8 rounded-full bg-green-500/10 flex items-center justify-center">
                  <CheckCircle2 size={16} className="text-green-500" />
                </div>
                <p className="text-xs font-black text-slate-500 dark:text-slate-400 uppercase tracking-widest transition-colors">
                  Content misuse is concentrated on {platformData[0]?.name || 'YouTube'}.
                </p>
              </div>
            </div>
          </div>
        </Card>
      </div>
    </div>
  );
};
