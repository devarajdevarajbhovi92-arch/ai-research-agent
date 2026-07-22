import React, { useMemo } from 'react';
import { 
  ResponsiveContainer, 
  PieChart, 
  Pie, 
  Cell, 
  BarChart, 
  Bar, 
  XAxis, 
  YAxis, 
  Tooltip, 
  Legend 
} from 'recharts';
import { 
  BarChart3, 
  ShieldCheck, 
  Key, 
  Zap, 
  Lock, 
  Sparkles, 
  Layers,
  CheckCircle,
  ExternalLink
} from 'lucide-react';

const COLORS = ['#2563eb', '#0284c7', '#0d9488', '#16a34a', '#d97706', '#dc2626', '#9333ea'];

// Robust MCP count check helper handling ✓ Yes, Yes, leading/trailing spaces
const isMcpSupported = (val) => {
  if (!val) return false;
  const str = String(val).trim().toLowerCase();
  return str.includes('yes') || str.includes('✓') || str === 'official' || str.includes('community');
};

export default function InsightsSection({ researchedApps }) {
  
  // KPI Metrics Calculation
  const totalApps = researchedApps.length;
  const selfServeCount = researchedApps.filter(a => (a.selfServeOrGated || '').toLowerCase().includes('self')).length;
  const highVerdictCount = researchedApps.filter(a => a.verdict === 'High').length;
  const mcpReadyCount = researchedApps.filter(a => isMcpSupported(a.mcpSupport)).length;
  const oauthCount = researchedApps.filter(a => (a.authMethod || '').toLowerCase().includes('oauth')).length;

  // 1. Auth Method Distribution
  const authData = useMemo(() => {
    const counts = {};
    researchedApps.forEach(a => {
      let auth = a.authMethod || 'Unknown';
      if (auth.toLowerCase().includes('oauth')) auth = 'OAuth 2.0';
      else if (auth.toLowerCase().includes('api key')) auth = 'API Key';
      else if (auth.toLowerCase().includes('basic')) auth = 'HTTP Basic';
      else if (auth.toLowerCase().includes('saml')) auth = 'SAML / Enterprise';
      counts[auth] = (counts[auth] || 0) + 1;
    });
    return Object.keys(counts).map(key => ({ name: key, value: counts[key] }));
  }, [researchedApps]);

  // 2. Self-Serve vs Gated Distribution
  const accessData = useMemo(() => {
    const self = researchedApps.filter(a => (a.selfServeOrGated || '').toLowerCase().includes('self')).length;
    const gated = researchedApps.filter(a => (a.selfServeOrGated || '').toLowerCase().includes('gated')).length;
    return [
      { name: 'Self-Serve', count: self, fill: '#0284c7' },
      { name: 'Gated Enterprise', count: gated, fill: '#9333ea' }
    ];
  }, [researchedApps]);

  // 3. API Type Distribution
  const apiTypeData = useMemo(() => {
    const counts = {};
    researchedApps.forEach(a => {
      let type = a.apiType || 'REST';
      if (type.includes('GraphQL') && type.includes('REST')) type = 'REST & GraphQL';
      else if (type.includes('GraphQL')) type = 'GraphQL';
      else if (type.includes('REST')) type = 'REST';
      else if (type.includes('SOAP')) type = 'SOAP / OData';
      counts[type] = (counts[type] || 0) + 1;
    });
    return Object.keys(counts).map(key => ({ name: key, count: counts[key] }));
  }, [researchedApps]);

  // 4. Category Breakdown
  const categoryData = useMemo(() => {
    const counts = {};
    researchedApps.forEach(a => {
      const cat = a.category || 'Other';
      counts[cat] = (counts[cat] || 0) + 1;
    });
    return Object.keys(counts)
      .map(key => ({ name: key, count: counts[key] }))
      .sort((a, b) => b.count - a.count);
  }, [researchedApps]);

  // 5. Most Common Blockers
  const blockerData = useMemo(() => {
    const counts = {};
    researchedApps.forEach(a => {
      const blocker = a.mainBlocker || 'None - Ready to Build';
      if (blocker !== 'None - Ready to Build') {
        counts[blocker] = (counts[blocker] || 0) + 1;
      }
    });
    return Object.keys(counts).map(key => ({ name: key, count: counts[key] }));
  }, [researchedApps]);

  // 6. Easy-Win Integrations (High verdict + Self-serve + MCP Ready)
  const easyWins = useMemo(() => {
    return researchedApps.filter(a => 
      a.verdict === 'High' && 
      (a.selfServeOrGated || '').toLowerCase().includes('self') && 
      isMcpSupported(a.mcpSupport)
    ).slice(0, 6);
  }, [researchedApps]);

  if (totalApps === 0) {
    return (
      <div className="bg-white rounded-2xl p-12 border border-slate-200 text-center text-slate-400">
        <BarChart3 className="w-12 h-12 mx-auto text-slate-300 mb-2" />
        <h3 className="text-base font-bold text-slate-800">No Insights Data Yet</h3>
        <p className="text-xs text-slate-500 mt-1">Please start research on your app list to generate charts and analytics.</p>
      </div>
    );
  }

  return (
    <div className="space-y-6">
      
      {/* Top KPI Metric Cards */}
      <div className="grid grid-cols-2 lg:grid-cols-4 gap-4">
        <div className="bg-white rounded-2xl p-5 border border-slate-200 shadow-sm flex items-center justify-between">
          <div>
            <span className="text-xs font-bold text-slate-500 uppercase tracking-wider">High Buildability</span>
            <div className="text-2xl font-black text-emerald-600 mt-1">{highVerdictCount} / {totalApps}</div>
            <span className="text-[11px] text-slate-400 font-medium">Ready for integration</span>
          </div>
          <div className="w-10 h-10 rounded-xl bg-emerald-50 text-emerald-600 flex items-center justify-center">
            <CheckCircle className="w-5 h-5" />
          </div>
        </div>

        <div className="bg-white rounded-2xl p-5 border border-slate-200 shadow-sm flex items-center justify-between">
          <div>
            <span className="text-xs font-bold text-slate-500 uppercase tracking-wider">Self-Serve Rate</span>
            <div className="text-2xl font-black text-sky-600 mt-1">
              {Math.round((selfServeCount / totalApps) * 100)}%
            </div>
            <span className="text-[11px] text-slate-400 font-medium">{selfServeCount} apps self-serve</span>
          </div>
          <div className="w-10 h-10 rounded-xl bg-sky-50 text-sky-600 flex items-center justify-center">
            <Zap className="w-5 h-5" />
          </div>
        </div>

        <div className="bg-white rounded-2xl p-5 border border-slate-200 shadow-sm flex items-center justify-between">
          <div>
            <span className="text-xs font-bold text-slate-500 uppercase tracking-wider">OAuth 2.0 Auth</span>
            <div className="text-2xl font-black text-brand-600 mt-1">
              {Math.round((oauthCount / totalApps) * 100)}%
            </div>
            <span className="text-[11px] text-slate-400 font-medium">{oauthCount} apps use OAuth</span>
          </div>
          <div className="w-10 h-10 rounded-xl bg-brand-50 text-brand-600 flex items-center justify-center">
            <Key className="w-5 h-5" />
          </div>
        </div>

        <div className="bg-white rounded-2xl p-5 border border-slate-200 shadow-sm flex items-center justify-between">
          <div>
            <span className="text-xs font-bold text-slate-500 uppercase tracking-wider">MCP Compatible</span>
            <div className="text-2xl font-black text-purple-600 mt-1">{mcpReadyCount} Apps</div>
            <span className="text-[11px] text-slate-400 font-medium">Model Context Protocol ready</span>
          </div>
          <div className="w-10 h-10 rounded-xl bg-purple-50 text-purple-600 flex items-center justify-center">
            <Sparkles className="w-5 h-5" />
          </div>
        </div>
      </div>

      {/* Grid: Charts Section */}
      <div className="grid grid-cols-1 lg:grid-cols-2 gap-6">
        
        {/* Chart 1: Auth Method Distribution */}
        <div className="bg-white rounded-2xl p-6 border border-slate-200 shadow-sm">
          <h3 className="text-sm font-bold text-slate-900 mb-1 flex items-center gap-2">
            <Key className="w-4 h-4 text-brand-600" />
            Authentication Method Distribution
          </h3>
          <p className="text-xs text-slate-500 mb-4">Breakdown of primary security protocols required</p>

          <div className="h-64">
            <ResponsiveContainer width="100%" height="100%">
              <PieChart>
                <Pie
                  data={authData}
                  cx="50%"
                  cy="50%"
                  innerRadius={55}
                  outerRadius={85}
                  paddingAngle={4}
                  dataKey="value"
                  label={({ name, percent }) => `${name} (${(percent * 100).toFixed(0)}%)`}
                >
                  {authData.map((entry, index) => (
                    <Cell key={`cell-${index}`} fill={COLORS[index % COLORS.length]} />
                  ))}
                </Pie>
                <Tooltip formatter={(value) => [`${value} Apps`, 'Count']} />
              </PieChart>
            </ResponsiveContainer>
          </div>
        </div>

        {/* Chart 2: Self-Serve vs Gated Access */}
        <div className="bg-white rounded-2xl p-6 border border-slate-200 shadow-sm">
          <h3 className="text-sm font-bold text-slate-900 mb-1 flex items-center gap-2">
            <Lock className="w-4 h-4 text-brand-600" />
            Self-Serve vs. Gated Enterprise Access
          </h3>
          <p className="text-xs text-slate-500 mb-4">Availability of instant developer sandbox access</p>

          <div className="h-64">
            <ResponsiveContainer width="100%" height="100%">
              <BarChart data={accessData} margin={{ top: 20, right: 30, left: 0, bottom: 5 }}>
                <XAxis dataKey="name" stroke="#64748b" fontSize={12} />
                <YAxis stroke="#64748b" fontSize={12} />
                <Tooltip formatter={(value) => [`${value} Apps`, 'Count']} />
                <Bar dataKey="count" radius={[8, 8, 0, 0]}>
                  {accessData.map((entry, index) => (
                    <Cell key={`cell-access-${index}`} fill={entry.fill} />
                  ))}
                </Bar>
              </BarChart>
            </ResponsiveContainer>
          </div>
        </div>

        {/* Chart 3: API Type Breakdown */}
        <div className="bg-white rounded-2xl p-6 border border-slate-200 shadow-sm">
          <h3 className="text-sm font-bold text-slate-900 mb-1 flex items-center gap-2">
            <Layers className="w-4 h-4 text-brand-600" />
            API Protocol & Architecture
          </h3>
          <p className="text-xs text-slate-500 mb-4">REST vs GraphQL vs Webhooks vs SOAP</p>

          <div className="h-64">
            <ResponsiveContainer width="100%" height="100%">
              <BarChart data={apiTypeData} margin={{ top: 20, right: 30, left: 0, bottom: 5 }}>
                <XAxis dataKey="name" stroke="#64748b" fontSize={11} />
                <YAxis stroke="#64748b" fontSize={12} />
                <Tooltip formatter={(value) => [`${value} Apps`, 'Count']} />
                <Bar dataKey="count" fill="#2563eb" radius={[6, 6, 0, 0]} />
              </BarChart>
            </ResponsiveContainer>
          </div>
        </div>

        {/* Chart 4: Category Distribution */}
        <div className="bg-white rounded-2xl p-6 border border-slate-200 shadow-sm">
          <h3 className="text-sm font-bold text-slate-900 mb-1 flex items-center gap-2">
            <BarChart3 className="w-4 h-4 text-brand-600" />
            Application Category Breakdown
          </h3>
          <p className="text-xs text-slate-500 mb-4">Distribution by business sector</p>

          <div className="h-64">
            <ResponsiveContainer width="100%" height="100%">
              <BarChart data={categoryData} layout="vertical" margin={{ top: 10, right: 30, left: 40, bottom: 5 }}>
                <XAxis type="number" stroke="#64748b" fontSize={12} />
                <YAxis dataKey="name" type="category" stroke="#64748b" fontSize={11} width={100} />
                <Tooltip formatter={(value) => [`${value} Apps`, 'Count']} />
                <Bar dataKey="count" fill="#0d9488" radius={[0, 6, 6, 0]} />
              </BarChart>
            </ResponsiveContainer>
          </div>
        </div>

      </div>

      {/* Easy-Win Integrations Highlights */}
      <div className="bg-gradient-to-r from-slate-900 via-brand-950 to-slate-900 rounded-2xl p-6 text-white shadow-xl">
        <div className="flex items-center space-x-2 mb-4">
          <Sparkles className="w-5 h-5 text-amber-400" />
          <h3 className="text-lg font-bold text-white">Recommended Easy-Win Integrations</h3>
        </div>
        <p className="text-xs text-slate-300 mb-6">
          Applications with High Buildability, Self-Serve API access, and full MCP support ready for immediate launch:
        </p>

        <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-4">
          {easyWins.map(app => (
            <div key={app.id} className="bg-slate-900/80 border border-slate-700/80 rounded-xl p-4 space-y-2 hover:border-brand-500 transition">
              <div className="flex justify-between items-start">
                <span className="font-extrabold text-white text-base">{app.appName}</span>
                <span className="px-2 py-0.5 rounded text-[10px] font-bold bg-emerald-500/20 text-emerald-300 border border-emerald-500/30">
                  High Priority
                </span>
              </div>
              <p className="text-xs text-slate-400 line-clamp-2">{app.description}</p>
              <div className="pt-2 border-t border-slate-800/80 flex items-center justify-between text-[11px] text-brand-300">
                <span>Auth: {app.authMethod}</span>
                {app.evidenceUrl && (
                  <a href={app.evidenceUrl} target="_blank" rel="noopener noreferrer" className="hover:underline flex items-center gap-1 font-bold">
                    <span>Docs</span>
                    <ExternalLink className="w-3 h-3" />
                  </a>
                )}
              </div>
            </div>
          ))}
        </div>
      </div>

    </div>
  );
}
