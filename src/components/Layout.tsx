import React from 'react';
import { 
  LayoutDashboard, 
  Upload, 
  ShieldAlert, 
  BarChart3, 
  LogOut,
  Bell,
  Search,
  User,
  Loader2,
  Sun,
  Moon
} from 'lucide-react';
import { motion } from 'motion/react';

interface SidebarProps {
  activeTab: string;
  setActiveTab: (tab: string) => void;
  onLogout: () => void;
}

export const Sidebar: React.FC<SidebarProps> = ({ activeTab, setActiveTab, onLogout }) => {
  const menuItems = [
    { id: 'dashboard', icon: LayoutDashboard, label: 'Dashboard' },
    { id: 'upload', icon: Upload, label: 'Upload Media' },
    { id: 'detections', icon: ShieldAlert, label: 'Detections' },
    { id: 'analytics', icon: BarChart3, label: 'Analytics' },
  ];

  return (
    <div className="w-64 h-screen glass border-r border-white/20 dark:border-slate-800/40 flex flex-col p-6 fixed left-0 top-0 z-20 transition-colors duration-300">
      <div className="flex items-center gap-3 mb-10 px-2">
        <div className="w-10 h-10 gradient-blue rounded-xl flex items-center justify-center shadow-lg">
          <ShieldAlert className="text-white w-6 h-6" />
        </div>
        <h1 className="text-xl font-bold bg-clip-text text-transparent bg-gradient-to-r from-blue-600 to-blue-400 dark:from-blue-400 dark:to-blue-300 transition-all">
          SportShield AI
        </h1>
      </div>

      <nav className="flex-1 space-y-2">
        {menuItems.map((item) => (
          <button
            key={item.id}
            onClick={() => setActiveTab(item.id)}
            className={`w-full flex items-center gap-4 px-4 py-3 rounded-2xl transition-all ${
              activeTab === item.id 
                ? 'gradient-blue text-white shadow-lg shadow-blue-100 dark:shadow-blue-900/20' 
                : 'text-slate-500 dark:text-slate-400 hover:bg-white/50 dark:hover:bg-slate-800/50 hover:text-blue-500'
            }`}
          >
            <item.icon size={20} />
            <span className="font-medium">{item.label}</span>
          </button>
        ))}
      </nav>

      <div className="pt-6 border-t border-slate-100 dark:border-slate-800 relative transition-colors">
        <button 
          onClick={onLogout}
          className="w-full flex items-center gap-4 px-4 py-3 rounded-2xl text-slate-500 dark:text-slate-400 hover:bg-red-50 dark:hover:bg-red-950/30 hover:text-red-500 transition-all"
        >
          <LogOut size={20} />
          <span className="font-medium">Logout</span>
        </button>
      </div>
    </div>
  );
};

interface HeaderProps {
  isScanning?: boolean;
}

export const Header: React.FC<HeaderProps> = ({ isScanning }) => {
  return (
    <header className="h-20 glass border-b border-white/20 dark:border-slate-800/40 flex items-center justify-between px-8 fixed top-0 right-0 left-64 z-10 transition-colors duration-300">
      <div className="flex items-center gap-6 flex-1">
        <div className="relative w-96">
          <Search className="absolute left-4 top-1/2 -translate-y-1/2 text-slate-400" size={18} />
          <input 
            type="text" 
            placeholder="Search detections, uploads..." 
            className="w-full bg-white/50 dark:bg-slate-800/50 border border-slate-200 dark:border-slate-700 rounded-2xl py-2.5 pl-12 pr-4 focus:outline-none focus:ring-2 focus:ring-blue-400 transition-all text-slate-800 dark:text-slate-100"
          />
        </div>
        {isScanning && (
          <motion.div 
            initial={{ opacity: 0, scale: 0.8 }}
            animate={{ opacity: 1, scale: 1 }}
            className="flex items-center gap-2 px-3 py-1.5 bg-blue-50/80 dark:bg-blue-900/20 backdrop-blur-md rounded-full border border-blue-100 dark:border-blue-800/50 shadow-sm"
          >
            <Loader2 size={14} className="animate-spin text-blue-600 dark:text-blue-400" />
            <span className="text-[10px] font-black text-blue-600 dark:text-blue-400 tracking-tighter uppercase transition-colors">Live Scanning</span>
          </motion.div>
        )}
      </div>

      <div className="flex items-center gap-6">
        <button className="relative p-2 text-slate-500 dark:text-slate-400 hover:bg-white/50 dark:hover:bg-slate-800/50 rounded-xl transition-all">
          <Bell size={22} />
          <span className="absolute top-2 right-2 w-2.5 h-2.5 bg-red-500 border-2 border-white dark:border-slate-900 rounded-full"></span>
        </button>
        
        <div className="flex items-center gap-3 pl-6 border-l border-slate-200 dark:border-slate-800 transition-colors">
          <div className="text-right hidden md:block">
            <p className="text-sm font-bold text-slate-800 dark:text-slate-100">Deepya M</p>
            <p className="text-xs text-slate-500 dark:text-slate-400">Admin Account</p>
          </div>
          <div className="w-10 h-10 rounded-xl bg-slate-200 dark:bg-slate-800 overflow-hidden border-2 border-white dark:border-slate-700 shadow-sm">
            <img src="https://api.dicebear.com/7.x/avataaars/svg?seed=admin" alt="User" />
          </div>
        </div>
      </div>
    </header>
  );
};
