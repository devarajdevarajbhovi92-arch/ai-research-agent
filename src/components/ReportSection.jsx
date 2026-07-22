import React, { useState } from 'react';
import confetti from 'canvas-confetti';
import { generateHTMLReport } from '../services/reportGenerator';
import { calculateVerificationMetrics } from '../services/verificationEngine';
import { 
  Download, 
  Copy, 
  FileCode, 
  Check, 
  Eye, 
  Sparkles, 
  Printer,
  FileText
} from 'lucide-react';

export default function ReportSection({ researchedApps }) {
  const [copied, setCopied] = useState(false);
  const [activeTab, setActiveTab] = useState('preview');

  const verificationData = calculateVerificationMetrics(researchedApps);
  const htmlContent = generateHTMLReport(researchedApps, {}, verificationData);

  const handleDownload = () => {
    const blob = new Blob([htmlContent], { type: 'text/html;charset=utf-8;' });
    const url = URL.createObjectURL(blob);
    const link = document.createElement('a');
    link.href = url;
    link.setAttribute('download', `AI_Research_Report_${Date.now()}.html`);
    document.body.appendChild(link);
    link.click();
    document.body.removeChild(link);

    confetti({
      particleCount: 70,
      spread: 60,
      origin: { y: 0.7 }
    });
  };

  const handleCopy = () => {
    navigator.clipboard.writeText(htmlContent);
    setCopied(true);
    setTimeout(() => setCopied(false), 2000);
  };

  const handlePrint = () => {
    const printWindow = window.open('', '_blank');
    if (printWindow) {
      printWindow.document.write(htmlContent);
      printWindow.document.close();
      printWindow.focus();
      printWindow.print();
    }
  };

  return (
    <div className="space-y-6">
      
      {/* Action Header Card */}
      <div className="bg-gradient-to-r from-slate-900 via-brand-950 to-slate-900 rounded-2xl p-6 text-white shadow-xl flex items-center justify-between flex-wrap gap-4">
        <div>
          <div className="inline-flex items-center space-x-2 px-3 py-1 rounded-full bg-brand-500/20 border border-brand-400/30 text-brand-300 text-xs font-semibold mb-2">
            <FileText className="w-3.5 h-3.5" />
            <span>Executive Deliverable</span>
          </div>
          <h2 className="text-xl sm:text-2xl font-extrabold">
            Standalone HTML Integration Report
          </h2>
          <p className="text-xs text-slate-300 mt-1">
            Complete executive report with raw tables, charts, verification metrics, and CSS styling.
          </p>
        </div>

        {/* Primary Download CTAs */}
        <div className="flex items-center space-x-3">
          <button
            onClick={handleCopy}
            className="px-4 py-2.5 bg-slate-800 hover:bg-slate-700 text-slate-200 rounded-xl text-xs font-bold transition flex items-center gap-2 border border-slate-700"
          >
            {copied ? <Check className="w-4 h-4 text-emerald-400" /> : <Copy className="w-4 h-4" />}
            <span>{copied ? 'Copied HTML!' : 'Copy HTML Code'}</span>
          </button>

          <button
            onClick={handlePrint}
            className="px-4 py-2.5 bg-slate-800 hover:bg-slate-700 text-slate-200 rounded-xl text-xs font-bold transition flex items-center gap-2 border border-slate-700"
          >
            <Printer className="w-4 h-4" />
            <span>Print PDF</span>
          </button>

          <button
            onClick={handleDownload}
            disabled={researchedApps.length === 0}
            className="px-6 py-2.5 bg-gradient-to-r from-brand-600 to-blue-600 hover:from-brand-500 hover:to-blue-500 disabled:opacity-50 text-white rounded-xl text-xs font-extrabold shadow-lg shadow-brand-600/30 transition flex items-center gap-2"
          >
            <Download className="w-4 h-4" />
            <span>Download HTML Report</span>
          </button>
        </div>
      </div>

      {/* Mode Switcher: Live Preview vs HTML Source Code */}
      <div className="bg-white rounded-2xl border border-slate-200 shadow-sm overflow-hidden">
        <div className="p-4 bg-slate-50 border-b border-slate-200 flex items-center justify-between">
          <div className="flex space-x-2">
            <button
              onClick={() => setActiveTab('preview')}
              className={`px-4 py-2 rounded-xl text-xs font-bold transition flex items-center gap-2 ${
                activeTab === 'preview'
                  ? 'bg-slate-900 text-white shadow-sm'
                  : 'text-slate-600 hover:bg-slate-200'
              }`}
            >
              <Eye className="w-4 h-4" />
              <span>Interactive HTML Preview</span>
            </button>

            <button
              onClick={() => setActiveTab('source')}
              className={`px-4 py-2 rounded-xl text-xs font-bold transition flex items-center gap-2 ${
                activeTab === 'source'
                  ? 'bg-slate-900 text-white shadow-sm'
                  : 'text-slate-600 hover:bg-slate-200'
              }`}
            >
              <FileCode className="w-4 h-4" />
              <span>Raw HTML Source</span>
            </button>
          </div>

          <span className="text-xs text-slate-500 font-mono">
            {researchedApps.length} Apps included
          </span>
        </div>

        {/* Content Body */}
        {activeTab === 'preview' ? (
          <div className="p-4 bg-slate-200 min-h-[600px]">
            <iframe
              srcDoc={htmlContent}
              title="Report Preview"
              className="w-full h-[700px] bg-white rounded-xl border border-slate-300 shadow-md"
            />
          </div>
        ) : (
          <div className="p-4 bg-slate-950 font-mono text-xs text-brand-300 h-[600px] overflow-y-auto leading-relaxed select-all">
            <pre>{htmlContent}</pre>
          </div>
        )}
      </div>

    </div>
  );
}
