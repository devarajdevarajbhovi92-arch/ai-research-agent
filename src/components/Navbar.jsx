import React from 'react';
import { 
  Upload, 
  PlayCircle, 
  Table, 
  BarChart3, 
  CheckCircle2, 
  FileText,
  Zap,
  RotateCcw
} from 'lucide-react';

export default function Navbar({ 
  activeTab, 
  setActiveTab, 
  researchedCount, 
  totalApps, 
  isResearching,
  onResetWorkspace
}) {
  const navItems = [
    { id: 'upload', label: '1. Upload & Preview', icon: Upload },
    { id: 'progress', label: '2. Progress', icon: PlayCircle, badge: isResearching ? 'Active' : null },
    { id: 'results', label: '3. Results', icon: Table, count: researchedCount },
    { id: 'insights', label: '4. Insights', icon: BarChart3 },
    { id: 'verification', label: '5. Verification', icon: CheckCircle2 },
    { id: 'report', label: '6. HTML Report', icon: FileText },
  ];

  return (
    <header className="bg-slate-900 text-white border-b border-slate-800 sticky top-0 z-50 shadow-md">
      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
        <div className="flex items-center justify-between h-16">
          
          {/* Brand & Logo */}
          <div className="flex items-center space-x-3">
            <div className="w-10 h-10 rounded-xl bg-gradient-to-tr from-brand-600 via-blue-500 to-cyan-400 p-0.5 flex items-center justify-center shadow-lg shadow-brand-500/20">
              <div className="w-full h-full bg-slate-950 rounded-[10px] flex items-center justify-center">
                <Zap className="w-5 h-5 text-brand-400 fill-brand-400/20" />
              </div>
            </div>
            <div>
              <h1 className="font-extrabold text-lg tracking-tight bg-gradient-to-r from-white via-slate-100 to-slate-300 bg-clip-text text-transparent">
                AI Research Agent
              </h1>
              <p className="text-xs text-slate-400 font-medium">
                Internal Research Platform
              </p>
            </div>
          </div>

          {/* Controls: Reset Workspace & Status */}
          <div className="flex items-center space-x-3">
            <button
              onClick={onResetWorkspace}
              className="px-3 py-1.5 bg-slate-800 hover:bg-rose-950/40 text-slate-300 hover:text-rose-400 border border-slate-700 hover:border-rose-700/60 rounded-lg text-xs font-semibold transition flex items-center gap-1.5"
              title="Clear all stored data and reset workspace"
            >
              <RotateCcw className="w-3.5 h-3.5" />
              <span>Reset Workspace</span>
            </button>

            {isResearching ? (
              <div className="flex items-center space-x-2 px-3 py-1.5 rounded-full bg-amber-500/10 border border-amber-500/30 text-amber-300 text-xs font-semibold animate-pulse">
                <span className="w-2 h-2 rounded-full bg-amber-400"></span>
                <span>Researching ({researchedCount}/{totalApps})</span>
              </div>
            ) : researchedCount > 0 ? (
              <div className="flex items-center space-x-2 px-3 py-1.5 rounded-full bg-emerald-500/10 border border-emerald-500/30 text-emerald-300 text-xs font-semibold">
                <span className="w-2 h-2 rounded-full bg-emerald-400"></span>
                <span>Completed ({researchedCount} Apps)</span>
              </div>
            ) : null}
          </div>

        </div>

        {/* Tab Navigation */}
        <div className="flex space-x-1 overflow-x-auto py-2 border-t border-slate-800/80 scrollbar-none">
          {navItems.map((item) => {
            const Icon = item.icon;
            const isActive = activeTab === item.id;
            return (
              <button
                key={item.id}
                onClick={() => setActiveTab(item.id)}
                className={`flex items-center space-x-2 px-3.5 py-2 rounded-lg text-xs font-semibold transition whitespace-nowrap ${
                  isActive
                    ? 'bg-brand-600 text-white shadow-sm'
                    : 'text-slate-400 hover:text-slate-200 hover:bg-slate-800/60'
                }`}
              >
                <Icon className={`w-4 h-4 ${isActive ? 'text-white' : 'text-slate-400'}`} />
                <span>{item.label}</span>
                {item.count !== undefined && item.count > 0 && (
                  <span className={`px-1.5 py-0.5 rounded-full text-[10px] font-bold ${
                    isActive ? 'bg-brand-800 text-white' : 'bg-slate-800 text-slate-300'
                  }`}>
                    {item.count}
                  </span>
                )}
                {item.badge && (
                  <span className="px-1.5 py-0.5 text-[9px] uppercase font-bold bg-amber-500 text-slate-950 rounded-full animate-pulse">
                    {item.badge}
                  </span>
                )}
              </button>
            );
          })}
        </div>
      </div>
    </header>
  );
}
