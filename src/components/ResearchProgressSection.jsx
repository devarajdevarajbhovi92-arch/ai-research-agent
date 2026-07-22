import React from 'react';
import { 
  PlayCircle, 
  PauseCircle, 
  CheckCircle2, 
  XCircle, 
  Clock, 
  Terminal, 
  ArrowRight,
  Sparkles,
  Zap,
  Activity
} from 'lucide-react';

export default function ResearchProgressSection({
  isResearching,
  currentApp,
  completedCount,
  totalApps,
  failedCount,
  logs,
  onPauseResume,
  onViewResults,
  onFastForward
}) {
  const remaining = Math.max(0, totalApps - completedCount - failedCount);
  const percentage = totalApps > 0 ? Math.round(((completedCount + failedCount) / totalApps) * 100) : 0;

  return (
    <div className="space-y-6">
      
      {/* Top Header Card */}
      <div className="bg-white rounded-2xl p-6 border border-slate-200 shadow-sm">
        <div className="flex items-center justify-between flex-wrap gap-4 mb-4">
          <div className="flex items-center space-x-3">
            <div className="w-10 h-10 rounded-xl bg-brand-50 border border-brand-200 text-brand-600 flex items-center justify-center">
              <Activity className={`w-5 h-5 ${isResearching ? 'animate-spin-slow' : ''}`} />
            </div>
            <div>
              <h2 className="text-lg font-bold text-slate-900 flex items-center gap-2">
                Live Research Execution
                {isResearching && (
                  <span className="inline-flex items-center px-2 py-0.5 rounded-full text-xs font-bold bg-amber-100 text-amber-800 animate-pulse">
                    Running...
                  </span>
                )}
                {percentage === 100 && (
                  <span className="inline-flex items-center px-2 py-0.5 rounded-full text-xs font-bold bg-emerald-100 text-emerald-800">
                    Complete!
                  </span>
                )}
              </h2>
              <p className="text-xs text-slate-500">Autonomous documentation scraping & schema extraction agent</p>
            </div>
          </div>

          <div className="flex items-center space-x-3">
            {isResearching && (
              <>
                <button
                  onClick={onPauseResume}
                  className="px-3.5 py-2 bg-slate-100 hover:bg-slate-200 text-slate-700 rounded-xl text-xs font-bold transition flex items-center gap-1.5"
                >
                  {isResearching ? <PauseCircle className="w-4 h-4 text-amber-600" /> : <PlayCircle className="w-4 h-4 text-emerald-600" />}
                  <span>{isResearching ? 'Pause' : 'Resume'}</span>
                </button>
                <button
                  onClick={onFastForward}
                  className="px-3.5 py-2 bg-brand-50 hover:bg-brand-100 border border-brand-200 text-brand-700 rounded-xl text-xs font-bold transition flex items-center gap-1.5"
                >
                  <Zap className="w-4 h-4 text-brand-600" />
                  <span>Fast Forward All</span>
                </button>
              </>
            )}

            {completedCount > 0 && (
              <button
                onClick={onViewResults}
                className="px-5 py-2 bg-slate-900 hover:bg-slate-800 text-white rounded-xl text-xs font-extrabold shadow-md transition flex items-center gap-2"
              >
                <span>View Results Table</span>
                <ArrowRight className="w-4 h-4" />
              </button>
            )}
          </div>
        </div>

        {/* Big Progress Bar */}
        <div className="space-y-2">
          <div className="flex justify-between items-center text-xs font-bold text-slate-700">
            <span>Overall Progress</span>
            <span className="text-brand-600 font-extrabold text-sm">{percentage}% ({completedCount}/{totalApps} Completed)</span>
          </div>
          <div className="w-full bg-slate-100 rounded-full h-4 p-0.5 border border-slate-200">
            <div
              className="bg-gradient-to-r from-brand-600 via-blue-500 to-cyan-500 h-full rounded-full transition-all duration-300 shadow-sm"
              style={{ width: `${percentage}%` }}
            />
          </div>
        </div>

        {/* Counter Cards */}
        <div className="grid grid-cols-2 sm:grid-cols-4 gap-4 mt-6">
          <div className="bg-slate-50 border border-slate-200 rounded-xl p-3 text-center">
            <span className="text-[11px] font-semibold text-slate-500 uppercase tracking-wider">Total Queue</span>
            <div className="text-xl font-extrabold text-slate-800 mt-1">{totalApps}</div>
          </div>
          <div className="bg-emerald-50 border border-emerald-200 rounded-xl p-3 text-center">
            <span className="text-[11px] font-semibold text-emerald-700 uppercase tracking-wider flex items-center justify-center gap-1">
              <CheckCircle2 className="w-3.5 h-3.5 text-emerald-600" /> Completed
            </span>
            <div className="text-xl font-extrabold text-emerald-700 mt-1">{completedCount}</div>
          </div>
          <div className="bg-amber-50 border border-amber-200 rounded-xl p-3 text-center">
            <span className="text-[11px] font-semibold text-amber-700 uppercase tracking-wider flex items-center justify-center gap-1">
              <Clock className="w-3.5 h-3.5 text-amber-600" /> Remaining
            </span>
            <div className="text-xl font-extrabold text-amber-700 mt-1">{remaining}</div>
          </div>
          <div className="bg-rose-50 border border-rose-200 rounded-xl p-3 text-center">
            <span className="text-[11px] font-semibold text-rose-700 uppercase tracking-wider flex items-center justify-center gap-1">
              <XCircle className="w-3.5 h-3.5 text-rose-600" /> Failed / Blocked
            </span>
            <div className="text-xl font-extrabold text-rose-700 mt-1">{failedCount}</div>
          </div>
        </div>
      </div>

      {/* Grid: Currently Researched App & Real-Time Terminal Logs */}
      <div className="grid grid-cols-1 lg:grid-cols-3 gap-6">
        
        {/* Currently Researched App Card */}
        <div className="bg-gradient-to-br from-slate-900 via-slate-800 to-brand-950 text-white rounded-2xl p-6 border border-slate-700 shadow-lg flex flex-col justify-between">
          <div>
            <div className="flex items-center justify-between mb-4">
              <span className="text-xs font-semibold text-brand-300 uppercase tracking-wider flex items-center gap-1">
                <Sparkles className="w-3.5 h-3.5" /> Active Target
              </span>
              {currentApp && (
                <span className="w-2.5 h-2.5 rounded-full bg-brand-400 animate-ping"></span>
              )}
            </div>

            {currentApp ? (
              <div className="space-y-4">
                <div>
                  <h3 className="text-2xl font-black text-white">{currentApp}</h3>
                  <p className="text-xs text-slate-400 mt-1">Analyzing official OpenAPI & authentication endpoints...</p>
                </div>

                <div className="p-3 rounded-xl bg-slate-900/80 border border-slate-700/80 text-xs font-mono space-y-1.5 text-slate-300">
                  <div className="flex justify-between">
                    <span className="text-slate-500">Status:</span>
                    <span className="text-emerald-400 font-semibold">Extracting Metadata</span>
                  </div>
                  <div className="flex justify-between">
                    <span className="text-slate-500">Protocol:</span>
                    <span className="text-brand-300">HTTPS REST / OAuth2</span>
                  </div>
                  <div className="flex justify-between">
                    <span className="text-slate-500">Source:</span>
                    <span className="text-slate-400">Official Developer Hub</span>
                  </div>
                </div>
              </div>
            ) : (
              <div className="py-12 text-center text-slate-400">
                {percentage === 100 ? (
                  <>
                    <CheckCircle2 className="w-12 h-12 text-emerald-400 mx-auto mb-2" />
                    <p className="font-bold text-white text-base">Research Pipeline Completed!</p>
                    <p className="text-xs text-slate-400 mt-1">All {totalApps} apps processed successfully.</p>
                  </>
                ) : (
                  <>
                    <Clock className="w-10 h-10 text-slate-500 mx-auto mb-2" />
                    <p className="text-sm font-semibold text-slate-300">Waiting for research trigger...</p>
                  </>
                )}
              </div>
            )}
          </div>

          <div className="mt-6 pt-4 border-t border-slate-800 text-[11px] text-slate-400 flex items-center justify-between">
            <span>Powered by AI Research Engine</span>
            <span className="text-brand-400 font-semibold">v1.2-MVP</span>
          </div>
        </div>

        {/* Real-time Console Terminal */}
        <div className="lg:col-span-2 bg-slate-950 rounded-2xl border border-slate-800 shadow-xl overflow-hidden flex flex-col justify-between">
          <div className="p-3.5 bg-slate-900/90 border-b border-slate-800 flex items-center justify-between">
            <div className="flex items-center space-x-2">
              <Terminal className="w-4 h-4 text-brand-400" />
              <span className="text-xs font-bold text-slate-200 font-mono">Agent Execution Console (stdout)</span>
            </div>
            <div className="flex items-center space-x-1.5">
              <span className="w-2.5 h-2.5 rounded-full bg-rose-500/80"></span>
              <span className="w-2.5 h-2.5 rounded-full bg-amber-500/80"></span>
              <span className="w-2.5 h-2.5 rounded-full bg-emerald-500/80"></span>
            </div>
          </div>

          <div className="p-4 font-mono text-[11px] leading-relaxed text-slate-300 h-64 overflow-y-auto terminal-scroll space-y-1.5">
            {logs.length === 0 ? (
              <div className="text-slate-600 italic py-8 text-center">
                Console output will appear here in real-time as the agent researches each app...
              </div>
            ) : (
              logs.map((log, index) => {
                let colorClass = 'text-slate-300';
                if (log.includes('[AgentInit]')) colorClass = 'text-cyan-400';
                if (log.includes('[DocFetcher]')) colorClass = 'text-blue-400';
                if (log.includes('[AuthParser]')) colorClass = 'text-purple-400';
                if (log.includes('[MCPChecker]')) colorClass = 'text-amber-400';
                if (log.includes('[VerdictEvaluator]')) colorClass = 'text-indigo-400';
                if (log.includes('[Complete]')) colorClass = 'text-emerald-400 font-semibold';
                if (log.includes('[Error]')) colorClass = 'text-rose-400 font-semibold';

                return (
                  <div key={index} className={`flex space-x-2 ${colorClass}`}>
                    <span className="text-slate-600 select-none">&gt;</span>
                    <span>{log}</span>
                  </div>
                );
              })
            )}
          </div>

          <div className="p-2.5 bg-slate-900/60 border-t border-slate-800 text-[10px] text-slate-500 flex justify-between font-mono">
            <span>Log stream: active</span>
            <span>{logs.length} events logged</span>
          </div>
        </div>

      </div>

    </div>
  );
}
