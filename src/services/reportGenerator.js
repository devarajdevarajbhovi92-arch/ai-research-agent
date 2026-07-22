import { calculateVerificationMetrics } from './verificationEngine';

// Robust helper function to check MCP support handling ✓ Yes, Yes, spaces, or symbols
const isMcpSupported = (val) => {
  if (!val) return false;
  const str = String(val).trim().toLowerCase();
  return str.includes('yes') || str.includes('✓') || str === 'official' || str.includes('community');
};

/**
 * Generates a clean, standalone, downloadable HTML report.
 * All verification metrics and executive summary statistics are calculated dynamically
 * from the actual uploaded dataset and research results.
 */
export function generateHTMLReport(appsList = [], metrics = {}, inputVerificationData = {}) {
  const timestamp = new Date().toLocaleString();
  const totalApps = appsList.length;
  
  // Calculate dynamic metrics from uploaded dataset
  const vMetrics = calculateVerificationMetrics(appsList);

  const selfServeCount = appsList.filter(a => (a.selfServeOrGated || '').toLowerCase().includes('self')).length;
  const highVerdictCount = appsList.filter(a => a.verdict === 'High').length;
  const mcpCount = appsList.filter(a => isMcpSupported(a.mcpSupport)).length;
  const oauthCount = appsList.filter(a => (a.authMethod || '').toLowerCase().includes('oauth')).length;

  const tableRows = appsList.map((app, index) => {
    const verdictColor = 
      app.verdict === 'High' ? 'background: #dcfce7; color: #166534;' :
      app.verdict === 'Medium' ? 'background: #fef9c3; color: #854d0e;' :
      app.verdict === 'Low' ? 'background: #ffedd5; color: #9a3412;' :
      'background: #fee2e2; color: #991b1b;';

    const selfServeBadge = (app.selfServeOrGated || '').toLowerCase().includes('self')
      ? 'background: #e0f2fe; color: #075985;'
      : 'background: #f3e8ff; color: #6b21a8;';

    const hasMcp = isMcpSupported(app.mcpSupport);

    return `
      <tr>
        <td style="padding: 10px 12px; border-bottom: 1px solid #e2e8f0; font-weight: 600; color: #0f172a;">${index + 1}. ${escapeHtml(app.appName)}</td>
        <td style="padding: 10px 12px; border-bottom: 1px solid #e2e8f0; color: #475569;">${escapeHtml(app.category || 'General')}</td>
        <td style="padding: 10px 12px; border-bottom: 1px solid #e2e8f0; color: #475569; font-size: 13px;">${escapeHtml(app.description || '')}</td>
        <td style="padding: 10px 12px; border-bottom: 1px solid #e2e8f0; color: #1e293b; font-family: monospace; font-size: 12px;">${escapeHtml(app.authMethod || '')}</td>
        <td style="padding: 10px 12px; border-bottom: 1px solid #e2e8f0;">
          <span style="display: inline-block; padding: 4px 8px; border-radius: 9999px; font-size: 11px; font-weight: 600; ${selfServeBadge}">
            ${escapeHtml(app.selfServeOrGated || 'Self-Serve')}
          </span>
        </td>
        <td style="padding: 10px 12px; border-bottom: 1px solid #e2e8f0; color: #475569; font-size: 13px;">${escapeHtml(app.apiType || '')}</td>
        <td style="padding: 10px 12px; border-bottom: 1px solid #e2e8f0; font-weight: 600; color: ${hasMcp ? '#15803d' : '#64748b'};">${escapeHtml(app.mcpSupport || '✕ No')}</td>
        <td style="padding: 10px 12px; border-bottom: 1px solid #e2e8f0;">
          <span style="display: inline-block; padding: 4px 8px; border-radius: 6px; font-size: 12px; font-weight: 700; ${verdictColor}">
            ${escapeHtml(app.verdict || 'High')}
          </span>
        </td>
        <td style="padding: 10px 12px; border-bottom: 1px solid #e2e8f0; color: #dc2626; font-size: 12px;">${escapeHtml(app.mainBlocker || 'None')}</td>
        <td style="padding: 10px 12px; border-bottom: 1px solid #e2e8f0; text-align: center;">
          ${app.evidenceUrl ? `<a href="${escapeHtml(app.evidenceUrl)}" target="_blank" style="color: #2563eb; text-decoration: none; font-weight: 600; font-size: 12px;">View Docs ↗</a>` : '-'}
        </td>
      </tr>
    `;
  }).join('');

  return `<!DOCTYPE html>
<html lang="en">
<head>
  <meta charset="UTF-8">
  <meta name="viewport" content="width=device-width, initial-scale=1.0">
  <title>AI Research Agent - Executive Integration Report</title>
  <style>
    body {
      font-family: -apple-system, BlinkMacSystemFont, "Segoe UI", Roboto, Helvetica, Arial, sans-serif;
      background-color: #f8fafc;
      color: #0f172a;
      margin: 0;
      padding: 0;
      line-height: 1.5;
    }
    .header {
      background: linear-gradient(135deg, #1e3a8a 0%, #2563eb 100%);
      color: white;
      padding: 32px 40px;
    }
    .header h1 {
      margin: 0 0 8px 0;
      font-size: 28px;
      font-weight: 800;
      letter-spacing: -0.5px;
    }
    .header p {
      margin: 0;
      color: #bfdbfe;
      font-size: 14px;
    }
    .container {
      max-width: 1200px;
      margin: 0 auto;
      padding: 32px 24px;
    }
    .kpi-grid {
      display: grid;
      grid-template-columns: repeat(auto-fit, minmax(220px, 1fr));
      gap: 16px;
      margin-bottom: 32px;
    }
    .kpi-card {
      background: white;
      border: 1px solid #e2e8f0;
      border-radius: 12px;
      padding: 20px;
      box-shadow: 0 1px 3px rgba(0,0,0,0.05);
    }
    .kpi-title {
      font-size: 12px;
      font-weight: 700;
      color: #64748b;
      text-transform: uppercase;
      letter-spacing: 0.5px;
    }
    .kpi-value {
      font-size: 28px;
      font-weight: 800;
      color: #1e293b;
      margin-top: 8px;
    }
    .section-title {
      font-size: 20px;
      font-weight: 700;
      color: #0f172a;
      margin: 32px 0 16px 0;
      padding-bottom: 8px;
      border-bottom: 2px solid #e2e8f0;
    }
    .table-container {
      background: white;
      border: 1px solid #e2e8f0;
      border-radius: 12px;
      overflow-x: auto;
      box-shadow: 0 1px 3px rgba(0,0,0,0.05);
    }
    table {
      width: 100%;
      border-collapse: collapse;
      text-align: left;
      font-size: 13px;
    }
    th {
      background-color: #f1f5f9;
      color: #334155;
      padding: 12px;
      font-weight: 700;
      font-size: 11px;
      text-transform: uppercase;
      letter-spacing: 0.5px;
      border-bottom: 1px solid #cbd5e1;
    }
    .footer {
      text-align: center;
      padding: 24px;
      color: #64748b;
      font-size: 12px;
      border-top: 1px solid #e2e8f0;
      margin-top: 48px;
    }
    @media print {
      body { background-color: white; }
      .header { background: #1e3a8a !important; -webkit-print-color-adjust: exact; }
    }
  </style>
</head>
<body>
  <div class="header">
    <div style="max-width: 1200px; margin: 0 auto;">
      <h1>⚡ AI Research Agent - Executive Integration Report</h1>
      <p>Automated API & Integration Technical Assessment • Generated on ${timestamp}</p>
    </div>
  </div>

  <div class="container">
    <!-- Dynamic Executive Summary KPIs -->
    <div class="kpi-grid">
      <div class="kpi-card">
        <div class="kpi-title">Total Applications</div>
        <div class="kpi-value">${totalApps}</div>
      </div>
      <div class="kpi-card">
        <div class="kpi-title">High Buildability</div>
        <div class="kpi-value" style="color: #16a34a;">${highVerdictCount} (${Math.round((highVerdictCount/totalApps)*100 || 0)}%)</div>
      </div>
      <div class="kpi-card">
        <div class="kpi-title">Self-Serve Rate</div>
        <div class="kpi-value" style="color: #0284c7;">${selfServeCount} (${Math.round((selfServeCount/totalApps)*100 || 0)}%)</div>
      </div>
      <div class="kpi-card">
        <div class="kpi-title">MCP Compatible</div>
        <div class="kpi-value" style="color: #9333ea;">${mcpCount} (${Math.round((mcpCount/totalApps)*100 || 0)}%)</div>
      </div>
      <div class="kpi-card">
        <div class="kpi-title">Verified Accuracy</div>
        <div class="kpi-value" style="color: #2563eb;">${vMetrics.postVerificationAccuracy}%</div>
      </div>
    </div>

    <!-- Executive Summary Text with Dynamic Calculations -->
    <div style="background: white; border: 1px solid #e2e8f0; border-radius: 12px; padding: 24px; margin-bottom: 32px;">
      <h3 style="margin: 0 0 12px 0; color: #1e3a8a; font-size: 18px;">Executive Summary</h3>
      <p style="margin: 0 0 12px 0; color: #334155; line-height: 1.6;">
        This integration report presents technical findings for <strong>${totalApps} targeted applications</strong>. The analysis evaluates public developer APIs, security standards, self-serve accessibility, and MCP tool compatibility to accelerate ecosystem integration roadmap execution.
      </p>
      <ul style="margin: 0; padding-left: 20px; color: #475569; line-height: 1.6;">
        <li><strong>Buildability Rate:</strong> <strong>${highVerdictCount} of ${totalApps} applications (${Math.round((highVerdictCount/totalApps)*100 || 0)}%)</strong> offer open developer access and standard API specifications without sales gating.</li>
        <li><strong>Authentication Standards:</strong> <strong>${oauthCount} applications (${Math.round((oauthCount/totalApps)*100 || 0)}%)</strong> mandate OAuth 2.0 security flows, while the remaining support static API Keys or token-based authorization.</li>
        <li><strong>Verification Flow:</strong> Initial AI documentation extraction achieved <strong>${vMetrics.initialAccuracy}% accuracy</strong> (${vMetrics.matchCount} verified matches, ${vMetrics.mismatchCount} initial mismatches), reaching <strong>${vMetrics.postVerificationAccuracy}% accuracy</strong> following ground-truth documentation audit and ${vMetrics.correctedCount} applied corrections.</li>
      </ul>
    </div>

    <!-- Key Integration Insights -->
    <h2 class="section-title">1. Key Integration Insights</h2>
    <div style="display: grid; grid-template-columns: repeat(auto-fit, minmax(280px, 1fr)); gap: 16px; margin-bottom: 32px;">
      <div style="background: white; border: 1px solid #e2e8f0; border-radius: 12px; padding: 20px;">
        <h4 style="margin: 0 0 8px 0; color: #1e3a8a; font-size: 14px; font-weight: 700;">Auth Protocol Trends</h4>
        <p style="margin: 0; color: #475569; font-size: 13px; line-height: 1.5;">
          OAuth 2.0 accounts for ${Math.round((oauthCount/totalApps)*100 || 0)}% of analyzed applications, dominating SaaS workspace integrations, whereas developer tools & infrastructure APIs rely primarily on Bearer Tokens and Personal Access Tokens (PAT).
        </p>
      </div>
      <div style="background: white; border: 1px solid #e2e8f0; border-radius: 12px; padding: 20px;">
        <h4 style="margin: 0 0 8px 0; color: #1e3a8a; font-size: 14px; font-weight: 700;">Developer Accessibility</h4>
        <p style="margin: 0; color: #475569; font-size: 13px; line-height: 1.5;">
          ${selfServeCount} of ${totalApps} applications offer instant self-serve developer sandbox registration. Enterprise suites require formal partner portal gating and tenant provisioning.
        </p>
      </div>
      <div style="background: white; border: 1px solid #e2e8f0; border-radius: 12px; padding: 20px;">
        <h4 style="margin: 0 0 8px 0; color: #1e3a8a; font-size: 14px; font-weight: 700;">MCP & Tool Standardization</h4>
        <p style="margin: 0; color: #475569; font-size: 13px; line-height: 1.5;">
          ${mcpCount} applications present structured REST/GraphQL OpenAPI schemas directly mapable into Model Context Protocol (MCP) tool action definitions.
        </p>
      </div>
    </div>

    <!-- Detailed Research Table -->
    <h2 class="section-title">2. Master Research Table</h2>
    <div class="table-container">
      <table>
        <thead>
          <tr>
            <th>App Name</th>
            <th>Category</th>
            <th>Description</th>
            <th>Auth Method</th>
            <th>Access</th>
            <th>API Type</th>
            <th>MCP</th>
            <th>Verdict</th>
            <th>Main Blocker</th>
            <th>Evidence</th>
          </tr>
        </thead>
        <tbody>
          ${tableRows}
        </tbody>
      </table>
    </div>

    <!-- Agent Workflow Methodology -->
    <h2 class="section-title">3. Agent Workflow Methodology</h2>
    <div style="background: white; border: 1px solid #e2e8f0; border-radius: 12px; padding: 24px;">
      <p style="margin-top: 0; color: #334155;">
        The AI Research Agent employs an automated multi-stage document extraction pipeline:
      </p>
      <ol style="color: #475569; padding-left: 20px; margin-bottom: 0; line-height: 1.8;">
        <li><strong>Discovery & Portal Resolution:</strong> Resolves official developer hubs and public API documentation URLs.</li>
        <li><strong>Documentation & Specification Analysis:</strong> Parses OpenAPI specifications, GraphQL introspection schemas, and developer guides.</li>
        <li><strong>Authentication & Protocol Mapping:</strong> Analyzes security flows (OAuth2, Bearer Tokens, API Keys) and endpoint architectures (REST, GraphQL, Webhooks).</li>
        <li><strong>Verification & Accuracy Auditing:</strong> Cross-references extracted security schemes against documentation snippets to verify accuracy.</li>
      </ol>
    </div>

    <div class="footer">
      Generated automatically by AI Research Agent • Internal Research Platform
    </div>
  </div>
</body>
</html>`;
}

function escapeHtml(str) {
  if (!str) return '';
  return String(str)
    .replace(/&/g, '&amp;')
    .replace(/</g, '&lt;')
    .replace(/>/g, '&gt;')
    .replace(/"/g, '&quot;');
}
