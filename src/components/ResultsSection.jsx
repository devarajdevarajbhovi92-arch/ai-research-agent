import React, { useState, useMemo } from 'react';
import Papa from 'papaparse';
import { 
  Search, 
  ExternalLink, 
  Download, 
  Eye, 
  X, 
  ShieldAlert, 
  Info
} from 'lucide-react';

export default function ResultsSection({ researchedApps }) {
  const [searchTerm, setSearchTerm] = useState('');
  const [selectedCategory, setSelectedCategory] = useState('ALL');
  const [selectedVerdict, setSelectedVerdict] = useState('ALL');
  const [selectedAccess, setSelectedAccess] = useState('ALL');
  const [selectedMcp, setSelectedMcp] = useState('ALL');
  const [detailModalApp, setDetailModalApp] = useState(null);

  // Extract unique categories for dropdown filter
  const categories = useMemo(() => {
    const set = new Set(researchedApps.map(a => a.category).filter(Boolean));
    return ['ALL', ...Array.from(set)];
  }, [researchedApps]);

  // Filtering logic
  const filteredApps = useMemo(() => {
    return researchedApps.filter(app => {
      const matchSearch = 
        !searchTerm ||
        app.appName.toLowerCase().includes(searchTerm.toLowerCase()) ||
        (app.category || '').toLowerCase().includes(searchTerm.toLowerCase()) ||
        (app.description || '').toLowerCase().includes(searchTerm.toLowerCase()) ||
        (app.authMethod || '').toLowerCase().includes(searchTerm.toLowerCase());

      const matchCategory = selectedCategory === 'ALL' || app.category === selectedCategory;
      const matchVerdict = selectedVerdict === 'ALL' || app.verdict === selectedVerdict;
      
      const matchAccess = selectedAccess === 'ALL' || app.selfServeOrGated === selectedAccess;
      const matchMcp = selectedMcp === 'ALL' || app.mcpSupport === selectedMcp;

      return matchSearch && matchCategory && matchVerdict && matchAccess && matchMcp;
    });
  }, [researchedApps, searchTerm, selectedCategory, selectedVerdict, selectedAccess, selectedMcp]);

  // CSV Export handler with exact research columns
  const handleExportCSV = () => {
    if (filteredApps.length === 0) return;
    const exportData = filteredApps.map(a => ({
      "App Name": a.appName,
      "Category": a.category,
      "Authentication": a.authMethod,
      "Access Model": a.selfServeOrGated,
      "API Type": a.apiType,
      "MCP": a.mcpSupport,
      "Verdict": a.verdict,
      "Main Blocker": a.mainBlocker,
      "Evidence": a.evidenceUrl,
      "Details": a.details || a.description
    }));

    const csv = Papa.unparse(exportData);
    const blob = new Blob([csv], { type: 'text/csv;charset=utf-8;' });
    const url = URL.createObjectURL(blob);
    const link = document.createElement('a');
    link.href = url;
    link.setAttribute('download', `App_Research_Spreadsheet_${Date.now()}.csv`);
    document.body.appendChild(link);
    link.click();
    document.body.removeChild(link);
  };

  return (
    <div className="space-y-6">
      
      {/* Header Controls */}
      <div className="bg-white rounded-2xl p-6 border border-slate-200 shadow-sm space-y-4">
        <div className="flex items-center justify-between flex-wrap gap-4">
          <div>
            <h2 className="text-lg font-bold text-slate-900 flex items-center gap-2">
              App Integration Master Spreadsheet
              <span className="px-2.5 py-0.5 rounded-full bg-brand-100 text-brand-800 text-xs font-extrabold">
                {filteredApps.length} / {researchedApps.length} Apps
              </span>
            </h2>
            <p className="text-xs text-slate-500">Verified integration profiles extracted from official developer documentation</p>
          </div>

          <button
            onClick={handleExportCSV}
            disabled={filteredApps.length === 0}
            className="px-4 py-2 bg-slate-900 hover:bg-slate-800 disabled:opacity-50 text-white rounded-xl text-xs font-bold transition flex items-center gap-2 shadow-sm"
          >
            <Download className="w-4 h-4" />
            <span>Export Spreadsheet ({filteredApps.length})</span>
          </button>
        </div>

        {/* Search & Filters Toolbar */}
        <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-5 gap-3 pt-2">
          
          {/* Search Input */}
          <div className="lg:col-span-2 relative">
            <Search className="w-4 h-4 text-slate-400 absolute left-3 top-2.5" />
            <input
              type="text"
              value={searchTerm}
              onChange={(e) => setSearchTerm(e.target.value)}
              placeholder="Search by app name, category, auth method..."
              className="w-full pl-9 pr-3 py-2 bg-slate-50 border border-slate-300 rounded-xl text-xs focus:ring-brand-500 focus:border-brand-500 font-medium"
            />
            {searchTerm && (
              <button 
                onClick={() => setSearchTerm('')}
                className="absolute right-2.5 top-2.5 text-slate-400 hover:text-slate-600"
              >
                <X className="w-3.5 h-3.5" />
              </button>
            )}
          </div>

          {/* Category Dropdown */}
          <div>
            <select
              value={selectedCategory}
              onChange={(e) => setSelectedCategory(e.target.value)}
              className="w-full py-2 px-3 bg-slate-50 border border-slate-300 rounded-xl text-xs font-medium text-slate-700 focus:ring-brand-500 focus:border-brand-500"
            >
              <option value="ALL">All Categories</option>
              {categories.filter(c => c !== 'ALL').map(cat => (
                <option key={cat} value={cat}>{cat}</option>
              ))}
            </select>
          </div>

          {/* Access Model Filter */}
          <div>
            <select
              value={selectedAccess}
              onChange={(e) => setSelectedAccess(e.target.value)}
              className="w-full py-2 px-3 bg-slate-50 border border-slate-300 rounded-xl text-xs font-medium text-slate-700 focus:ring-brand-500 focus:border-brand-500"
            >
              <option value="ALL">All Access Models</option>
              <option value="Self-Serve">Self-Serve</option>
              <option value="Partner/Gated">Partner/Gated</option>
              <option value="No Public API">No Public API</option>
            </select>
          </div>

          {/* Verdict Filter */}
          <div>
            <select
              value={selectedVerdict}
              onChange={(e) => setSelectedVerdict(e.target.value)}
              className="w-full py-2 px-3 bg-slate-50 border border-slate-300 rounded-xl text-xs font-medium text-slate-700 focus:ring-brand-500 focus:border-brand-500"
            >
              <option value="ALL">All Verdicts</option>
              <option value="High">High</option>
              <option value="Medium">Medium</option>
              <option value="Low">Low</option>
            </select>
          </div>

        </div>
      </div>

      {/* Main Spreadsheet Table */}
      <div className="bg-white rounded-2xl border border-slate-200 shadow-sm overflow-hidden">
        {filteredApps.length === 0 ? (
          <div className="p-12 text-center text-slate-400">
            <Info className="w-10 h-10 mx-auto text-slate-300 mb-2" />
            <p className="text-sm font-semibold text-slate-700">No applications match your search filters.</p>
            <p className="text-xs text-slate-400 mt-1">Try clearing your search query or dropdown filters.</p>
          </div>
        ) : (
          <div className="overflow-x-auto">
            <table className="w-full text-left text-xs divide-y divide-slate-200">
              <thead className="bg-slate-100 text-slate-700 font-extrabold uppercase tracking-wider sticky top-0">
                <tr>
                  <th className="px-4 py-3">App Name & Category</th>
                  <th className="px-4 py-3">Authentication</th>
                  <th className="px-4 py-3">Access Model</th>
                  <th className="px-4 py-3">API Type</th>
                  <th className="px-4 py-3 text-center">MCP</th>
                  <th className="px-4 py-3">Verdict</th>
                  <th className="px-4 py-3">Main Blocker</th>
                  <th className="px-4 py-3 text-center">Evidence</th>
                  <th className="px-4 py-3 text-right">Details</th>
                </tr>
              </thead>
              <tbody className="divide-y divide-slate-100 bg-white">
                {filteredApps.map((app) => {
                  const isSelf = app.selfServeOrGated === 'Self-Serve';
                  const isNoApi = app.selfServeOrGated === 'No Public API';

                  // Verdict badge styles
                  let verdictStyle = 'bg-emerald-100 text-emerald-800 border-emerald-200';
                  if (app.verdict === 'Medium') verdictStyle = 'bg-amber-100 text-amber-800 border-amber-200';
                  if (app.verdict === 'Low') verdictStyle = 'bg-rose-100 text-rose-800 border-rose-200';

                  // MCP badge style: ✓ Yes (emerald) vs ✕ No (slate)
                  const hasMcp = app.mcpSupport === '✓ Yes';

                  return (
                    <tr key={app.id} className="hover:bg-slate-50/80 transition group">
                      
                      {/* App Name & Category */}
                      <td className="px-4 py-3">
                        <div className="font-extrabold text-slate-900 text-sm group-hover:text-brand-600 transition">
                          {app.appName}
                        </div>
                        <div className="text-[11px] text-slate-500 font-semibold">
                          {app.category || 'Other'}
                        </div>
                      </td>

                      {/* Authentication Method */}
                      <td className="px-4 py-3 font-mono text-[11px] text-slate-700 font-medium">
                        {app.authMethod}
                      </td>

                      {/* Access Model */}
                      <td className="px-4 py-3">
                        <span className={`inline-flex items-center px-2 py-0.5 rounded-full text-[10px] font-extrabold border ${
                          isSelf ? 'bg-sky-50 text-sky-700 border-sky-200' :
                          isNoApi ? 'bg-rose-50 text-rose-700 border-rose-200' :
                          'bg-purple-50 text-purple-700 border-purple-200'
                        }`}>
                          {app.selfServeOrGated}
                        </span>
                      </td>

                      {/* API Type */}
                      <td className="px-4 py-3 text-slate-700 font-medium">
                        {app.apiType}
                      </td>

                      {/* MCP Availability (✓ Yes / ✕ No) */}
                      <td className="px-4 py-3 text-center">
                        <span className={`inline-flex items-center px-2.5 py-0.5 rounded-md text-[11px] font-black border ${
                          hasMcp ? 'bg-emerald-100 text-emerald-800 border-emerald-300' : 'bg-slate-100 text-slate-500 border-slate-200'
                        }`}>
                          {app.mcpSupport}
                        </span>
                      </td>

                      {/* Verdict */}
                      <td className="px-4 py-3">
                        <span className={`inline-flex items-center px-2.5 py-1 rounded-lg text-[11px] font-extrabold border ${verdictStyle}`}>
                          {app.verdict}
                        </span>
                      </td>

                      {/* Main Blocker */}
                      <td className="px-4 py-3 text-[11px]">
                        {app.mainBlocker && !app.mainBlocker.startsWith('None') ? (
                          <span className="text-rose-600 font-medium flex items-center gap-1">
                            <ShieldAlert className="w-3.5 h-3.5 flex-shrink-0 text-rose-500" />
                            <span className="truncate max-w-[180px]" title={app.mainBlocker}>{app.mainBlocker}</span>
                          </span>
                        ) : (
                          <span className="text-slate-400 font-normal">None - Ready</span>
                        )}
                      </td>

                      {/* Evidence Link */}
                      <td className="px-4 py-3 text-center">
                        {app.evidenceUrl && app.evidenceUrl !== '-' ? (
                          <a
                            href={app.evidenceUrl}
                            target="_blank"
                            rel="noopener noreferrer"
                            className="inline-flex items-center space-x-1 text-brand-600 hover:text-brand-700 font-bold hover:underline"
                          >
                            <span>Official Docs</span>
                            <ExternalLink className="w-3 h-3" />
                          </a>
                        ) : (
                          <span className="text-slate-300">-</span>
                        )}
                      </td>

                      {/* Action Details Drawer trigger */}
                      <td className="px-4 py-3 text-right">
                        <button
                          onClick={() => setDetailModalApp(app)}
                          className="p-1.5 text-slate-400 hover:text-slate-700 hover:bg-slate-200 rounded-lg transition"
                          title="View Details"
                        >
                          <Eye className="w-4 h-4" />
                        </button>
                      </td>

                    </tr>
                  );
                })}
              </tbody>
            </table>
          </div>
        )}
      </div>

      {/* App Detail Modal Drawer */}
      {detailModalApp && (
        <div className="fixed inset-0 z-50 flex items-center justify-center p-4 bg-slate-900/60 backdrop-blur-sm animate-fadeIn">
          <div className="bg-white rounded-2xl max-w-2xl w-full border border-slate-200 shadow-2xl overflow-hidden flex flex-col max-h-[90vh]">
            
            {/* Modal Header */}
            <div className="p-6 bg-slate-900 text-white flex items-center justify-between">
              <div className="flex items-center space-x-3">
                <div className="w-10 h-10 rounded-xl bg-brand-500 text-white flex items-center justify-center font-black text-lg">
                  {detailModalApp.appName.charAt(0)}
                </div>
                <div>
                  <h3 className="text-xl font-extrabold">{detailModalApp.appName}</h3>
                  <p className="text-xs text-slate-300 font-medium">{detailModalApp.category}</p>
                </div>
              </div>
              <button
                onClick={() => setDetailModalApp(null)}
                className="p-1.5 rounded-lg text-slate-400 hover:text-white hover:bg-slate-800 transition"
              >
                <X className="w-5 h-5" />
              </button>
            </div>

            {/* Modal Content Body */}
            <div className="p-6 overflow-y-auto space-y-6">
              
              {/* Grid Attributes */}
              <div className="grid grid-cols-2 gap-4">
                <div className="p-3.5 rounded-xl bg-slate-50 border border-slate-200">
                  <span className="text-[10px] font-bold text-slate-400 uppercase">Category</span>
                  <p className="text-xs font-bold text-slate-800 mt-0.5">{detailModalApp.category}</p>
                </div>

                <div className="p-3.5 rounded-xl bg-slate-50 border border-slate-200">
                  <span className="text-[10px] font-bold text-slate-400 uppercase">Authentication</span>
                  <p className="text-xs font-mono font-bold text-slate-800 mt-0.5">{detailModalApp.authMethod}</p>
                </div>

                <div className="p-3.5 rounded-xl bg-slate-50 border border-slate-200">
                  <span className="text-[10px] font-bold text-slate-400 uppercase">Access Model</span>
                  <p className="text-xs font-bold text-slate-800 mt-0.5">{detailModalApp.selfServeOrGated}</p>
                </div>

                <div className="p-3.5 rounded-xl bg-slate-50 border border-slate-200">
                  <span className="text-[10px] font-bold text-slate-400 uppercase">API Type</span>
                  <p className="text-xs font-bold text-slate-800 mt-0.5">{detailModalApp.apiType}</p>
                </div>

                <div className="p-3.5 rounded-xl bg-slate-50 border border-slate-200">
                  <span className="text-[10px] font-bold text-slate-400 uppercase">MCP Support</span>
                  <p className="text-xs font-bold text-slate-800 mt-0.5">{detailModalApp.mcpSupport}</p>
                </div>

                <div className="p-3.5 rounded-xl bg-slate-50 border border-slate-200">
                  <span className="text-[10px] font-bold text-slate-400 uppercase">Integration Verdict</span>
                  <p className="text-xs font-extrabold text-slate-800 mt-0.5">{detailModalApp.verdict}</p>
                </div>
              </div>

              {/* Main Blocker */}
              <div className="p-4 rounded-xl bg-rose-50 border border-rose-200 space-y-1">
                <span className="text-[10px] font-bold text-rose-700 uppercase">Main Integration Blocker</span>
                <p className="text-xs text-rose-950 font-semibold">{detailModalApp.mainBlocker || 'None'}</p>
              </div>

              {/* Details Explanation */}
              <div className="p-4 rounded-xl bg-slate-50 border border-slate-200 space-y-1">
                <span className="text-[10px] font-bold text-slate-400 uppercase">Verdict Explanation & Integration Details</span>
                <p className="text-xs text-slate-700 leading-relaxed font-medium">
                  {detailModalApp.details || detailModalApp.description}
                </p>
              </div>

              {/* Official Documentation Link */}
              {detailModalApp.evidenceUrl && detailModalApp.evidenceUrl !== '-' && (
                <div className="pt-2">
                  <a
                    href={detailModalApp.evidenceUrl}
                    target="_blank"
                    rel="noopener noreferrer"
                    className="w-full py-3 bg-slate-900 hover:bg-slate-800 text-white rounded-xl font-bold text-xs flex items-center justify-center gap-2 transition"
                  >
                    <span>Open Official Developer Portal Documentation</span>
                    <ExternalLink className="w-4 h-4" />
                  </a>
                </div>
              )}

            </div>
          </div>
        </div>
      )}

    </div>
  );
}
