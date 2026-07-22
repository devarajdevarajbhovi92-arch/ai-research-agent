import React, { useState } from 'react';
import Papa from 'papaparse';
import * as XLSX from 'xlsx';
import { 
  UploadCloud, 
  FileSpreadsheet, 
  Play, 
  Trash2, 
  Sparkles, 
  CheckCircle, 
  AlertCircle
} from 'lucide-react';

export default function UploadSection({ 
  pendingApps, 
  setPendingApps, 
  onStartResearch, 
  onClearAll 
}) {
  const [dragActive, setDragActive] = useState(false);
  const [uploadError, setUploadError] = useState(null);

  // File drop handler
  const handleDrag = (e) => {
    e.preventDefault();
    e.stopPropagation();
    if (e.type === 'dragenter' || e.type === 'dragover') {
      setDragActive(true);
    } else if (e.type === 'dragleave') {
      setDragActive(false);
    }
  };

  const handleDrop = (e) => {
    e.preventDefault();
    e.stopPropagation();
    setDragActive(false);
    if (e.dataTransfer.files && e.dataTransfer.files[0]) {
      processFile(e.dataTransfer.files[0]);
    }
  };

  const handleFileInput = (e) => {
    if (e.target.files && e.target.files[0]) {
      processFile(e.target.files[0]);
    }
  };

  const processFile = (file) => {
    setUploadError(null);
    const fileName = file.name.toLowerCase();

    if (fileName.endsWith('.csv')) {
      Papa.parse(file, {
        header: true,
        skipEmptyLines: true,
        complete: (results) => {
          extractAppNames(results.data);
        },
        error: (err) => {
          setUploadError(`CSV Parse Error: ${err.message}`);
        }
      });
    } else if (fileName.endsWith('.xlsx') || fileName.endsWith('.xls')) {
      const reader = new FileReader();
      reader.onload = (evt) => {
        try {
          const bstr = evt.target.result;
          const wb = XLSX.read(bstr, { type: 'binary' });
          const wsname = wb.SheetNames[0];
          const ws = wb.Sheets[wsname];
          const data = XLSX.utils.sheet_to_json(ws);
          extractAppNames(data);
        } catch (err) {
          setUploadError(`Excel Parse Error: ${err.message}`);
        }
      };
      reader.readAsBinaryString(file);
    } else {
      setUploadError("Unsupported format. Please upload a .csv, .xlsx, or .xls file.");
    }
  };

  const extractAppNames = (rows) => {
    if (!rows || rows.length === 0) {
      setUploadError("The uploaded file contains no rows.");
      return;
    }

    const appList = [];
    rows.forEach(row => {
      const keys = Object.keys(row);
      const appKey = keys.find(k => k.toLowerCase().includes('app') || k.toLowerCase().includes('name') || k.toLowerCase().includes('service')) || keys[0];
      const nameVal = row[appKey];
      if (nameVal && typeof nameVal === 'string' && nameVal.trim()) {
        appList.push(nameVal.trim());
      }
    });

    if (appList.length > 0) {
      const formatted = appList.map((name, idx) => ({
        id: `upload-${Date.now()}-${idx}`,
        appName: name,
        source: 'Uploaded File'
      }));
      setPendingApps(prev => [...prev, ...formatted]);
    } else {
      setUploadError("Could not find an App Name column in the file.");
    }
  };

  const handleRemoveApp = (id) => {
    setPendingApps(prev => prev.filter(item => item.id !== id));
  };

  const handleClearAll = () => {
    if (onClearAll) {
      onClearAll();
    } else {
      setPendingApps([]);
    }
  };

  return (
    <div className="space-y-6">
      
      {/* Hero Section */}
      <div className="bg-gradient-to-r from-slate-900 via-brand-950 to-slate-900 rounded-2xl p-6 text-white shadow-xl border border-slate-800">
        <div className="max-w-3xl">
          <div className="inline-flex items-center space-x-2 px-3 py-1 rounded-full bg-brand-500/20 border border-brand-400/30 text-brand-300 text-xs font-semibold mb-3">
            <Sparkles className="w-3.5 h-3.5" />
            <span>Research Workflow</span>
          </div>
          <h2 className="text-2xl sm:text-3xl font-extrabold tracking-tight">
            Automated Integration Research Engine
          </h2>
          <p className="mt-2 text-slate-300 text-sm leading-relaxed">
            Upload a CSV or Excel file containing application names to begin automated AI research. The agent will inspect official documentation, security schemes, API types, MCP compatibility, and buildability blockers.
          </p>
        </div>
      </div>

      {/* Primary Upload Dropzone Card */}
      <div className="bg-white rounded-2xl p-8 border border-slate-200 shadow-sm">
        <div className="flex items-center justify-between mb-4">
          <h3 className="text-base font-bold text-slate-900 flex items-center gap-2">
            <FileSpreadsheet className="w-5 h-5 text-brand-600" />
            Upload CSV or Excel File
          </h3>
          <span className="text-xs text-slate-500 font-medium">Supported Formats: .csv, .xlsx, .xls</span>
        </div>

        <div
          onDragEnter={handleDrag}
          onDragLeave={handleDrag}
          onDragOver={handleDrag}
          onDrop={handleDrop}
          className={`border-2 border-dashed rounded-2xl p-10 text-center transition cursor-pointer ${
            dragActive
              ? 'border-brand-500 bg-brand-50/50'
              : 'border-slate-300 hover:border-brand-400 bg-slate-50/50'
          }`}
        >
          <input
            type="file"
            accept=".csv, .xlsx, .xls"
            onChange={handleFileInput}
            className="hidden"
            id="file-upload"
          />
          <label htmlFor="file-upload" className="cursor-pointer block">
            <div className="w-14 h-14 rounded-2xl bg-brand-50 text-brand-600 mx-auto flex items-center justify-center mb-4 shadow-sm border border-brand-100">
              <UploadCloud className="w-7 h-7" />
            </div>
            <p className="text-base font-bold text-slate-900">
              Click to upload or drag & drop CSV or Excel file
            </p>
            <p className="text-xs text-slate-500 mt-1.5">
              File should contain a column titled "App Name", "App", or "Name"
            </p>
          </label>
        </div>

        {uploadError && (
          <div className="mt-4 p-3.5 rounded-xl bg-red-50 border border-red-200 text-red-700 text-xs flex items-center gap-2 font-medium">
            <AlertCircle className="w-4 h-4 flex-shrink-0" />
            <span>{uploadError}</span>
          </div>
        )}

        <div className="mt-4 pt-4 border-t border-slate-100 flex items-center justify-between text-xs text-slate-500">
          <span>Supports bulk upload up to 500 apps per file</span>
          <span className="font-semibold text-brand-600">Auto-Detect App Column</span>
        </div>
      </div>

      {/* Preview Table & Start Research Button */}
      <div className="bg-white rounded-2xl border border-slate-200 shadow-sm overflow-hidden">
        <div className="p-4 sm:p-6 bg-slate-50 border-b border-slate-200 flex items-center justify-between flex-wrap gap-4">
          <div>
            <div className="flex items-center space-x-2">
              <h3 className="text-base font-bold text-slate-900">
                Uploaded Apps Preview
              </h3>
              <span className="px-2.5 py-0.5 rounded-full bg-brand-100 text-brand-800 text-xs font-extrabold">
                {pendingApps.length} Apps Ready
              </span>
            </div>
            <p className="text-xs text-slate-500 mt-1">Review your uploaded list before launching the research process</p>
          </div>

          <div className="flex items-center space-x-3">
            {pendingApps.length > 0 && (
              <button
                onClick={handleClearAll}
                className="px-3.5 py-2 text-xs font-semibold text-rose-600 hover:text-rose-700 hover:bg-rose-50 rounded-xl transition"
              >
                Clear List
              </button>
            )}

            <button
              onClick={onStartResearch}
              disabled={pendingApps.length === 0}
              className="px-6 py-2.5 bg-gradient-to-r from-brand-600 to-blue-600 hover:from-brand-500 hover:to-blue-500 disabled:opacity-50 disabled:cursor-not-allowed text-white text-sm font-extrabold rounded-xl shadow-lg shadow-brand-600/30 transition flex items-center space-x-2"
            >
              <Play className="w-4 h-4 fill-white" />
              <span>Start Research ({pendingApps.length})</span>
            </button>
          </div>
        </div>

        {/* App List Table */}
        {pendingApps.length === 0 ? (
          <div className="p-12 text-center text-slate-400">
            <CheckCircle className="w-10 h-10 mx-auto text-slate-300 mb-2" />
            <p className="text-sm font-semibold text-slate-600">No applications uploaded yet.</p>
            <p className="text-xs text-slate-400 mt-1">
              Drag & drop a CSV or Excel file above to begin.
            </p>
          </div>
        ) : (
          <div className="overflow-x-auto max-h-80">
            <table className="min-w-full divide-y divide-slate-200 text-left text-xs">
              <thead className="bg-slate-100 text-slate-600 font-bold uppercase tracking-wider sticky top-0">
                <tr>
                  <th className="px-6 py-3">#</th>
                  <th className="px-6 py-3">App Name</th>
                  <th className="px-6 py-3">Source</th>
                  <th className="px-6 py-3 text-right">Action</th>
                </tr>
              </thead>
              <tbody className="divide-y divide-slate-100 bg-white">
                {pendingApps.map((item, idx) => (
                  <tr key={item.id} className="hover:bg-slate-50 transition">
                    <td className="px-6 py-2.5 font-medium text-slate-400">{idx + 1}</td>
                    <td className="px-6 py-2.5 font-bold text-slate-900">{item.appName}</td>
                    <td className="px-6 py-2.5 text-slate-500">
                      <span className="inline-flex items-center px-2 py-0.5 rounded text-[11px] font-medium bg-slate-100 text-slate-700 border border-slate-200">
                        {item.source || 'Uploaded'}
                      </span>
                    </td>
                    <td className="px-6 py-2.5 text-right">
                      <button
                        onClick={() => handleRemoveApp(item.id)}
                        className="p-1 text-slate-400 hover:text-rose-600 rounded transition"
                        title="Remove app"
                      >
                        <Trash2 className="w-4 h-4" />
                      </button>
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        )}
      </div>

    </div>
  );
}
