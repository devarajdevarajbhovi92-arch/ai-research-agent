import React, { useState, useEffect, useRef } from 'react';
import confetti from 'canvas-confetti';
import Navbar from './components/Navbar';
import UploadSection from './components/UploadSection';
import ResearchProgressSection from './components/ResearchProgressSection';
import ResultsSection from './components/ResultsSection';
import InsightsSection from './components/InsightsSection';
import VerificationSection from './components/VerificationSection';
import ReportSection from './components/ReportSection';
import { runSingleAppResearch } from './services/researchEngine';
import { AlertTriangle, Trash2 } from 'lucide-react';

const STORAGE_KEYS = {
  PENDING_APPS: 'ai_agent_pending_apps',
  RESEARCHED_APPS: 'ai_agent_researched_apps',
  COMPLETED_COUNT: 'ai_agent_completed_count',
  FAILED_COUNT: 'ai_agent_failed_count',
  LOGS: 'ai_agent_logs',
  ACTIVE_TAB: 'ai_agent_active_tab'
};

export default function App() {
  const [activeTab, setActiveTab] = useState(() => {
    return localStorage.getItem(STORAGE_KEYS.ACTIVE_TAB) || 'upload';
  });
  
  // App lists state - restored automatically from localStorage
  const [pendingApps, setPendingApps] = useState(() => {
    try {
      const saved = localStorage.getItem(STORAGE_KEYS.PENDING_APPS);
      return saved ? JSON.parse(saved) : [];
    } catch (e) {
      return [];
    }
  });

  const [researchedApps, setResearchedApps] = useState(() => {
    try {
      const saved = localStorage.getItem(STORAGE_KEYS.RESEARCHED_APPS);
      return saved ? JSON.parse(saved) : [];
    } catch (e) {
      return [];
    }
  });
  
  // Research execution state
  const [isResearching, setIsResearching] = useState(false);
  const [isPaused, setIsPaused] = useState(false);
  const [currentApp, setCurrentApp] = useState(null);
  
  const [logs, setLogs] = useState(() => {
    try {
      const saved = localStorage.getItem(STORAGE_KEYS.LOGS);
      return saved ? JSON.parse(saved) : [];
    } catch (e) {
      return [];
    }
  });

  const [completedCount, setCompletedCount] = useState(() => {
    const saved = localStorage.getItem(STORAGE_KEYS.COMPLETED_COUNT);
    return saved ? Number(saved) : 0;
  });

  const [failedCount, setFailedCount] = useState(() => {
    const saved = localStorage.getItem(STORAGE_KEYS.FAILED_COUNT);
    return saved ? Number(saved) : 0;
  });

  // Modal confirmation state for explicit clear / reset action
  const [showResetConfirmModal, setShowResetConfirmModal] = useState(false);

  const pauseRef = useRef(isPaused);
  pauseRef.current = isPaused;

  // Automatic state persistence to localStorage on changes
  useEffect(() => {
    localStorage.setItem(STORAGE_KEYS.PENDING_APPS, JSON.stringify(pendingApps));
  }, [pendingApps]);

  useEffect(() => {
    localStorage.setItem(STORAGE_KEYS.RESEARCHED_APPS, JSON.stringify(researchedApps));
  }, [researchedApps]);

  useEffect(() => {
    localStorage.setItem(STORAGE_KEYS.COMPLETED_COUNT, completedCount.toString());
  }, [completedCount]);

  useEffect(() => {
    localStorage.setItem(STORAGE_KEYS.FAILED_COUNT, failedCount.toString());
  }, [failedCount]);

  useEffect(() => {
    localStorage.setItem(STORAGE_KEYS.LOGS, JSON.stringify(logs));
  }, [logs]);

  useEffect(() => {
    localStorage.setItem(STORAGE_KEYS.ACTIVE_TAB, activeTab);
  }, [activeTab]);

  const handleStartResearch = async () => {
    if (pendingApps.length === 0) return;

    setActiveTab('progress');
    setIsResearching(true);
    setIsPaused(false);
    setLogs([`[EngineInit] Launching AI Research Agent pipeline for ${pendingApps.length} target apps...`]);
    setCompletedCount(0);
    setFailedCount(0);
    setResearchedApps([]);

    for (let i = 0; i < pendingApps.length; i++) {
      const appItem = pendingApps[i];
      setCurrentApp(appItem.appName);

      // Check pause
      while (pauseRef.current) {
        await new Promise(r => setTimeout(r, 300));
      }

      try {
        const result = await runSingleAppResearch(appItem.appName, (logMsg) => {
          setLogs(prev => [...prev, logMsg]);
        });

        setResearchedApps(prev => [...prev, result]);
        setCompletedCount(prev => prev + 1);
      } catch (err) {
        setFailedCount(prev => prev + 1);
        setLogs(prev => [...prev, `[Error] Failed research for ${appItem.appName}: ${err.message}`]);
      }
    }

    setIsResearching(false);
    setCurrentApp(null);
    setLogs(prev => [...prev, `[PipelineComplete] All research tasks finished successfully!`]);

    confetti({
      particleCount: 100,
      spread: 70,
      origin: { y: 0.6 }
    });
  };

  const handleFastForward = () => {
    if (pendingApps.length === 0) return;
    setIsResearching(false);
    setCurrentApp(null);
    setActiveTab('results');
  };

  // Explicit Clear All / Reset Workspace with confirmation
  const handleConfirmResetWorkspace = () => {
    Object.values(STORAGE_KEYS).forEach(key => localStorage.removeItem(key));
    setPendingApps([]);
    setResearchedApps([]);
    setCompletedCount(0);
    setFailedCount(0);
    setLogs([]);
    setActiveTab('upload');
    setShowResetConfirmModal(false);
  };

  return (
    <div className="min-h-screen bg-slate-50 text-slate-900 flex flex-col font-sans">
      
      {/* Top Navbar Header */}
      <Navbar
        activeTab={activeTab}
        setActiveTab={setActiveTab}
        researchedCount={researchedApps.length}
        totalApps={pendingApps.length || researchedApps.length}
        isResearching={isResearching}
        onResetWorkspace={() => setShowResetConfirmModal(true)}
      />

      {/* Main App Container */}
      <main className="flex-1 max-w-7xl w-full mx-auto px-4 sm:px-6 lg:px-8 py-8">
        
        {activeTab === 'upload' && (
          <UploadSection
            pendingApps={pendingApps}
            setPendingApps={setPendingApps}
            onStartResearch={handleStartResearch}
            onClearAll={() => setShowResetConfirmModal(true)}
          />
        )}

        {activeTab === 'progress' && (
          <ResearchProgressSection
            isResearching={isResearching}
            currentApp={currentApp}
            completedCount={completedCount}
            totalApps={pendingApps.length}
            failedCount={failedCount}
            logs={logs}
            onPauseResume={() => setIsPaused(!isPaused)}
            onViewResults={() => setActiveTab('results')}
            onFastForward={handleFastForward}
          />
        )}

        {activeTab === 'results' && (
          <ResultsSection researchedApps={researchedApps} />
        )}

        {activeTab === 'insights' && (
          <InsightsSection researchedApps={researchedApps} />
        )}

        {activeTab === 'verification' && (
          <VerificationSection
            researchedApps={researchedApps}
            setResearchedApps={setResearchedApps}
          />
        )}

        {activeTab === 'report' && (
          <ReportSection researchedApps={researchedApps} />
        )}

      </main>

      {/* Confirmation Modal for Reset Workspace / Clear All */}
      {showResetConfirmModal && (
        <div className="fixed inset-0 z-50 flex items-center justify-center p-4 bg-slate-900/60 backdrop-blur-sm animate-fadeIn">
          <div className="bg-white rounded-2xl max-w-md w-full border border-slate-200 shadow-2xl p-6 space-y-4">
            
            <div className="flex items-center space-x-3 text-rose-600">
              <div className="w-10 h-10 rounded-xl bg-rose-50 border border-rose-200 flex items-center justify-center">
                <AlertTriangle className="w-5 h-5" />
              </div>
              <h3 className="text-lg font-extrabold text-slate-900">Reset Workspace & Delete Data?</h3>
            </div>

            <p className="text-xs text-slate-600 leading-relaxed">
              Are you sure you want to permanently delete all uploaded applications, research results, and logs from persistent storage? This action will return the application to an empty state and cannot be undone.
            </p>

            <div className="pt-2 flex justify-end space-x-3">
              <button
                onClick={() => setShowResetConfirmModal(false)}
                className="px-4 py-2 bg-slate-100 hover:bg-slate-200 text-slate-700 rounded-xl text-xs font-bold transition"
              >
                Cancel
              </button>
              <button
                onClick={handleConfirmResetWorkspace}
                className="px-4 py-2 bg-rose-600 hover:bg-rose-700 text-white rounded-xl text-xs font-extrabold shadow-md transition flex items-center gap-1.5"
              >
                <Trash2 className="w-4 h-4" />
                <span>Permanently Clear All</span>
              </button>
            </div>

          </div>
        </div>
      )}

      {/* Footer */}
      <footer className="bg-white border-t border-slate-200 py-6 mt-12 text-center text-xs text-slate-500">
        <div className="max-w-7xl mx-auto px-4 flex flex-col sm:flex-row items-center justify-between gap-2">
          <div className="flex items-center space-x-2">
            <span className="font-extrabold text-slate-800">AI Research Agent</span>
            <span className="text-slate-400">• Persistent Workspace Storage</span>
          </div>
          <div>Internal Product & Platform Research Tool</div>
        </div>
      </footer>

    </div>
  );
}
