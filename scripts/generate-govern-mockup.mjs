import fs from 'node:fs';
import path from 'node:path';
import { fileURLToPath } from 'node:url';
import { chromium } from '@playwright/test';

const __filename = fileURLToPath(import.meta.url);
const __dirname = path.dirname(__filename);
const ROOT_DIR = path.resolve(__dirname, '..');
const OUTPUT_FILE = path.join(ROOT_DIR, 'public/nist-csf/govern.png');

const HTML_GOVERN = `<!DOCTYPE html>
<html lang="en">
<head>
<meta charset="UTF-8">
<link rel="preconnect" href="https://fonts.googleapis.com">
<link rel="preconnect" href="https://fonts.gstatic.com" crossorigin>
<link href="https://fonts.googleapis.com/css2?family=Plus+Jakarta+Sans:wght@500;600;700;800&family=Inter:wght@400;500;600;700&display=swap" rel="stylesheet">
<style>
  * { box-sizing: border-box; margin: 0; padding: 0; }
  body {
    width: 906px;
    height: 1024px;
    background-color: #ebf3fe;
    background-image: radial-gradient(#cadbf4 1.7px, transparent 1.7px);
    background-size: 22px 22px;
    font-family: 'Plus Jakarta Sans', -apple-system, BlinkMacSystemFont, 'Segoe UI', Roboto, sans-serif;
    position: relative;
    overflow: hidden;
    padding: 0;
    -webkit-font-smoothing: antialiased;
  }

  /* Main Dashboard Window Card */
  .main-card {
    position: absolute;
    top: 48px;
    right: -15px;
    left: 84px;
    bottom: -40px;
    background: #ffffff;
    border-radius: 28px;
    border: 1.5px solid #e2e8f0;
    box-shadow: 0 24px 60px -12px rgba(15, 23, 42, 0.12), 0 0 0 1px rgba(0, 0, 0, 0.03);
    padding: 32px 42px 40px 38px;
    display: flex;
    flex-direction: column;
    overflow: hidden;
  }

  /* Top Bar with Logo & Search */
  .top-bar {
    display: flex;
    align-items: center;
    justify-content: space-between;
    gap: 18px;
    padding-bottom: 22px;
    border-bottom: 1.5px solid #f1f5f9;
  }
  .brand-logo {
    display: flex;
    align-items: center;
    gap: 10px;
    flex-shrink: 0;
  }
  .logo-icon {
    width: 34px;
    height: 34px;
    border-radius: 10px;
    background: linear-gradient(135deg, #305CDE, #5B7FE8);
    display: flex;
    align-items: center;
    justify-content: center;
    color: #ffffff;
    box-shadow: 0 4px 12px rgba(48, 92, 222, 0.28);
  }
  .brand-text {
    font-size: 22px;
    font-weight: 800;
    letter-spacing: -0.03em;
    color: #0f172a;
  }
  .brand-text span {
    color: #305CDE;
  }

  .search-box {
    flex: 1;
    max-width: 440px;
    background: #f8fafc;
    border: 1.5px solid #e2e8f0;
    border-radius: 14px;
    padding: 9px 16px;
    display: flex;
    align-items: center;
    gap: 10px;
    color: #94a3b8;
    font-size: 13.5px;
    font-weight: 500;
  }
  .search-key {
    margin-left: auto;
    background: #ffffff;
    border: 1px solid #cbd5e1;
    border-radius: 6px;
    padding: 2px 7px;
    font-size: 11px;
    font-weight: 700;
    color: #64748b;
  }

  .top-actions {
    display: flex;
    align-items: center;
    gap: 12px;
    flex-shrink: 0;
  }
  .bell-btn {
    position: relative;
    width: 38px;
    height: 38px;
    border-radius: 12px;
    border: 1.5px solid #e2e8f0;
    display: flex;
    align-items: center;
    justify-content: center;
    color: #475569;
    background: #ffffff;
  }
  .bell-badge {
    position: absolute;
    top: -4px;
    right: -4px;
    background: #ef4444;
    color: #ffffff;
    font-size: 10px;
    font-weight: 800;
    width: 18px;
    height: 18px;
    border-radius: 50%;
    display: flex;
    align-items: center;
    justify-content: center;
    border: 2px solid #ffffff;
  }

  /* Page Header Title */
  .page-header {
    margin-top: 24px;
  }
  .page-title {
    font-size: 26px;
    font-weight: 800;
    color: #0f172a;
    letter-spacing: -0.02em;
    display: flex;
    align-items: center;
    gap: 10px;
  }
  .tag-govern {
    font-size: 11px;
    font-weight: 800;
    letter-spacing: 0.08em;
    text-transform: uppercase;
    color: #305CDE;
    background: #eff6ff;
    border: 1px solid #bfdbfe;
    padding: 3px 10px;
    border-radius: 999px;
  }
  .page-sub {
    font-size: 14px;
    color: #64748b;
    margin-top: 5px;
    font-weight: 500;
  }

  /* Subnav Tabs */
  .subnav-tabs {
    display: flex;
    align-items: center;
    gap: 8px;
    margin-top: 18px;
    border-bottom: 1.5px solid #f1f5f9;
    padding-bottom: 12px;
  }
  .subnav-tab {
    padding: 6px 14px;
    border-radius: 8px;
    font-size: 13px;
    font-weight: 600;
    color: #64748b;
  }
  .subnav-tab.active {
    background: #eff6ff;
    color: #305CDE;
    font-weight: 700;
  }

  /* Continue Assessment Card */
  .continue-card {
    background: #ffffff;
    border: 1.5px solid #e2e8f0;
    border-radius: 20px;
    padding: 22px 26px;
    margin-top: 20px;
    box-shadow: 0 8px 24px -6px rgba(15, 23, 42, 0.06);
  }
  .continue-header {
    display: flex;
    align-items: center;
    gap: 14px;
  }
  .target-icon-wrap {
    width: 44px;
    height: 44px;
    border-radius: 12px;
    background: #eff6ff;
    display: flex;
    align-items: center;
    justify-content: center;
    color: #305CDE;
  }
  .continue-title {
    font-size: 18px;
    font-weight: 700;
    color: #0f172a;
    letter-spacing: -0.01em;
  }
  .continue-sub {
    font-size: 13px;
    color: #64748b;
    margin-top: 2px;
    font-weight: 500;
  }

  .section-meta {
    margin-top: 18px;
    display: flex;
    align-items: center;
    gap: 12px;
  }
  .meta-label {
    font-size: 12px;
    font-weight: 600;
    color: #64748b;
  }
  .meta-pill {
    background: #f8fafc;
    border: 1px solid #cbd5e1;
    border-radius: 999px;
    padding: 4px 14px;
    font-size: 12px;
    font-weight: 700;
    color: #0f172a;
  }
  .fn-badge {
    font-size: 11px;
    font-weight: 800;
    letter-spacing: 0.06em;
    color: #305CDE;
    text-transform: uppercase;
  }

  .progress-wrap {
    margin-top: 16px;
  }
  .progress-header {
    display: flex;
    justify-content: space-between;
    font-size: 12px;
    font-weight: 700;
    color: #475569;
    margin-bottom: 6px;
  }
  .progress-header span:last-child {
    color: #305CDE;
  }
  .progress-bar-bg {
    height: 8px;
    background: #e2e8f0;
    border-radius: 999px;
    overflow: hidden;
  }
  .progress-bar-fill {
    width: 67%;
    height: 100%;
    background: linear-gradient(90deg, #305CDE, #5B7FE8);
    border-radius: 999px;
  }

  .continue-btn {
    display: inline-flex;
    align-items: center;
    justify-content: center;
    gap: 8px;
    width: 100%;
    margin-top: 16px;
    background: #305CDE;
    color: #ffffff;
    border-radius: 12px;
    padding: 12px 20px;
    font-size: 14px;
    font-weight: 700;
    box-shadow: 0 4px 14px rgba(48, 92, 222, 0.35);
  }

  /* Assessment Overview Row placed to the right */
  .overview-section {
    margin-top: 24px;
    display: flex;
    flex-direction: column;
    align-items: flex-end;
  }
  .overview-title {
    font-size: 11.5px;
    font-weight: 700;
    color: #64748b;
    margin-bottom: 10px;
    text-transform: uppercase;
    letter-spacing: 0.07em;
  }
  .stat-grid {
    display: flex;
    gap: 14px;
  }
  .stat-box {
    background: #ffffff;
    border: 1.5px solid #e2e8f0;
    border-radius: 16px;
    padding: 14px 22px;
    min-width: 175px;
    box-shadow: 0 4px 12px rgba(15, 23, 42, 0.04);
    text-align: left;
  }
  .stat-label {
    font-size: 11px;
    font-weight: 700;
    color: #64748b;
    text-transform: uppercase;
    letter-spacing: 0.05em;
  }
  .stat-val {
    font-size: 24px;
    font-weight: 800;
    margin-top: 4px;
    line-height: 1.1;
  }
  .stat-val.blue { color: #305CDE; }
  .stat-val.green { color: #16a34a; }
  .stat-val.slate { color: #0f172a; }

  /* Floating Overlapping Activity Card (exact replica of user's popup) */
  .floating-activity-card {
    position: absolute;
    bottom: 32px;
    left: 24px;
    width: 415px;
    background: #ffffff;
    border-radius: 22px;
    border: 1.5px solid #e2e8f0;
    box-shadow: 0 30px 70px -10px rgba(15, 23, 42, 0.22), 0 0 0 1px rgba(0, 0, 0, 0.04);
    padding: 20px 22px;
    z-index: 20;
  }
  .activity-header {
    display: flex;
    align-items: center;
    justify-content: space-between;
    margin-bottom: 14px;
    padding-bottom: 10px;
    border-bottom: 1px solid #f1f5f9;
  }
  .activity-title-wrap {
    display: flex;
    align-items: center;
    gap: 10px;
  }
  .act-icon {
    width: 32px;
    height: 32px;
    border-radius: 10px;
    background: #eff6ff;
    color: #305CDE;
    display: flex;
    align-items: center;
    justify-content: center;
  }
  .act-title {
    font-size: 15px;
    font-weight: 800;
    color: #0f172a;
    line-height: 1.2;
  }
  .act-sub {
    font-size: 11px;
    color: #64748b;
    font-weight: 500;
  }
  .mark-read {
    font-size: 11px;
    font-weight: 700;
    color: #305CDE;
    display: flex;
    align-items: center;
    gap: 4px;
  }

  /* Activity Feed Items */
  .act-feed {
    display: flex;
    flex-direction: column;
    gap: 10px;
  }
  .act-item {
    border-radius: 14px;
    padding: 11px 14px;
    display: flex;
    align-items: flex-start;
    gap: 12px;
  }
  .act-item.success {
    background: #f0fdf4;
    border: 1px solid #bbf7d0;
  }
  .act-item.warning {
    background: #fffbeb;
    border: 1px solid #fde68a;
  }
  .act-item.critical {
    background: #fef2f2;
    border: 1px solid #fecaca;
  }

  .item-icon-box {
    width: 28px;
    height: 28px;
    border-radius: 8px;
    display: flex;
    align-items: center;
    justify-content: center;
    flex-shrink: 0;
    margin-top: 1px;
  }
  .act-item.success .item-icon-box { background: #dcfce7; color: #16a34a; }
  .act-item.warning .item-icon-box { background: #fef3c7; color: #d97706; }
  .act-item.critical .item-icon-box { background: #fee2e2; color: #dc2626; }

  .item-body {
    flex: 1;
    min-width: 0;
  }
  .item-headline {
    font-size: 13px;
    font-weight: 700;
    color: #0f172a;
    line-height: 1.3;
  }
  .item-desc {
    font-size: 11px;
    color: #475569;
    margin-top: 2px;
    line-height: 1.35;
  }
  .item-tags {
    display: flex;
    align-items: center;
    gap: 6px;
    margin-top: 6px;
  }
  .pill-tag {
    font-size: 9px;
    font-weight: 800;
    letter-spacing: 0.06em;
    text-transform: uppercase;
    padding: 1px 6px;
    border-radius: 4px;
  }
  .pill-tag.gray { background: #e2e8f0; color: #475569; }
  .pill-tag.green { background: #bbf7d0; color: #166534; }
  .pill-tag.amber { background: #fde68a; color: #92400e; }
  .pill-tag.red { background: #fecaca; color: #991b1b; }

  .activity-footer {
    display: flex;
    align-items: center;
    justify-content: space-between;
    margin-top: 12px;
    padding-top: 10px;
    border-top: 1px solid #f1f5f9;
    font-size: 11px;
    font-weight: 700;
    color: #64748b;
  }
  .activity-footer a {
    color: #305CDE;
    text-decoration: none;
  }
</style>
</head>
<body>
  <!-- Main Dashboard Card -->
  <div class="main-card">
    <!-- Top Bar -->
    <div class="top-bar">
      <div class="brand-logo">
        <div class="logo-icon">
          <svg width="20" height="20" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2.5" stroke-linecap="round" stroke-linejoin="round">
            <path d="M12 22s8-4 8-10V5l-8-3-8 3v7c0 6 8 10 8 10z"/>
            <path d="m9 12 2 2 4-4"/>
          </svg>
        </div>
        <div class="brand-text">Certify<span>GRC</span></div>
      </div>

      <div class="search-box">
        <svg width="16" height="16" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2.3">
          <circle cx="11" cy="11" r="8"/>
          <line x1="21" y1="21" x2="16.65" y2="16.65"/>
        </svg>
        <span>Search controls, risks, evidence, users...</span>
        <span class="search-key">⌘ F</span>
      </div>

      <div class="top-actions">
        <div class="bell-btn">
          <svg width="18" height="18" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2">
            <path d="M18 8A6 6 0 0 0 6 8c0 7-3 9-3 9h18s-3-2-3-9"/>
            <path d="M13.73 21a2 2 0 0 1-3.46 0"/>
          </svg>
          <div class="bell-badge">24</div>
        </div>
      </div>
    </div>

    <!-- Page Header -->
    <div class="page-header">
      <div class="page-title">
        <span>NIST CSF 2.0 Assessment &amp; Governance</span>
        <span class="tag-govern">Govern NEW 2.0</span>
      </div>
      <div class="page-sub">
        Manage cybersecurity strategy, organizational policies, and executive oversight
      </div>
    </div>

    <!-- Subnav Tabs -->
    <div class="subnav-tabs">
      <div class="subnav-tab active">Overview</div>
      <div class="subnav-tab">Governance Controls</div>
      <div class="subnav-tab">Risk Strategy</div>
      <div class="subnav-tab">Policies &amp; Roles</div>
      <div class="subnav-tab">Oversight Evidence</div>
    </div>

    <!-- Continue Assessment Card -->
    <div class="continue-card">
      <div class="continue-header">
        <div class="target-icon-wrap">
          <svg width="24" height="24" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2.3">
            <circle cx="12" cy="12" r="10"/>
            <circle cx="12" cy="12" r="6"/>
            <circle cx="12" cy="12" r="2"/>
          </svg>
        </div>
        <div>
          <div class="continue-title">Continue Assessment</div>
          <div class="continue-sub">Resume your NIST CSF 2.0 governance assessment</div>
        </div>
      </div>

      <div class="section-meta">
        <span class="meta-label">Current Section:</span>
        <span class="meta-pill">GV.OC – Organizational Context</span>
        <span class="fn-badge">• Function: GOVERN</span>
      </div>

      <div class="progress-wrap">
        <div class="progress-header">
          <span>Progress in this section</span>
          <span>67% complete</span>
        </div>
        <div class="progress-bar-bg">
          <div class="progress-bar-fill"></div>
        </div>
      </div>

      <div class="continue-btn">
        <span>Continue Assessment</span>
        <svg width="16" height="16" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2.5">
          <line x1="5" y1="12" x2="19" y2="12"/>
          <polyline points="12 5 19 12 12 19"/>
        </svg>
      </div>
    </div>

    <!-- Assessment Overview Row shifted right to give room for floating card -->
    <div class="overview-section">
      <div class="overview-title">Assessment Overview</div>
      <div class="stat-grid">
        <div class="stat-box">
          <div class="stat-label">Governance Progress</div>
          <div class="stat-val blue">93%</div>
          <div style="font-size: 11px; color: #64748b; font-weight: 500; margin-top: 3px;">84 of 106 controls mapped</div>
        </div>
        <div class="stat-box">
          <div class="stat-label">Audit Readiness</div>
          <div class="stat-val green">84%</div>
          <div style="font-size: 11px; color: #16a34a; font-weight: 600; margin-top: 3px;">Tier 3 • Managed Posture</div>
        </div>
      </div>
    </div>
  </div>

  <!-- Floating Overlapping Activity Card (exact replica of user's popup) -->
  <div class="floating-activity-card">
    <div class="activity-header">
      <div class="activity-title-wrap">
        <div class="act-icon">
          <svg width="18" height="18" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2.3">
            <path d="M18 8A6 6 0 0 0 6 8c0 7-3 9-3 9h18s-3-2-3-9"/>
            <path d="M13.73 21a2 2 0 0 1-3.46 0"/>
          </svg>
        </div>
        <div>
          <div class="act-title">Activity</div>
          <div class="act-sub">24 unread · compliance &amp; security alerts</div>
        </div>
      </div>
      <div class="mark-read">
        <svg width="14" height="14" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2.5">
          <polyline points="20 6 9 17 4 12"/>
        </svg>
        <span>Mark all read</span>
      </div>
    </div>

    <div class="act-feed">
      <!-- Item 1: Success -->
      <div class="act-item success">
        <div class="item-icon-box">
          <svg width="16" height="16" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2.5">
            <path d="M14 2H6a2 2 0 0 0-2 2v16a2 2 0 0 0 2 2h12a2 2 0 0 0 2-2V8z"/>
            <polyline points="14 2 14 8 20 8"/>
            <line x1="16" y1="13" x2="8" y2="13"/>
            <line x1="16" y1="17" x2="8" y2="17"/>
            <polyline points="10 9 9 9 8 9"/>
          </svg>
        </div>
        <div class="item-body">
          <div class="item-headline">Maturity score improved</div>
          <div class="item-desc">GV.OC-01 maturity increased from Tier 1 → Tier 3.</div>
          <div class="item-tags">
            <span class="pill-tag gray">ASSESSMENT</span>
            <span class="pill-tag green">SUCCESS</span>
          </div>
        </div>
      </div>

      <!-- Item 2: Warning -->
      <div class="act-item warning">
        <div class="item-icon-box">
          <svg width="16" height="16" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2.5">
            <path d="M10.29 3.86L1.82 18a2 2 0 0 0 1.71 3h16.94a2 2 0 0 0 1.71-3L13.71 3.86a2 2 0 0 0-3.42 0z"/>
            <line x1="12" y1="9" x2="12" y2="13"/>
            <line x1="12" y1="17" x2="12.01" y2="17"/>
          </svg>
        </div>
        <div class="item-body">
          <div class="item-headline">GV.PO-01 marked as PARTIAL</div>
          <div class="item-desc">Policy roles &amp; responsibilities need quarterly update.</div>
          <div class="item-tags">
            <span class="pill-tag gray">GOVERN</span>
            <span class="pill-tag amber">WARNING</span>
          </div>
        </div>
      </div>

      <!-- Item 3: Critical -->
      <div class="act-item critical">
        <div class="item-icon-box">
          <svg width="16" height="16" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2.5">
            <path d="M12 22s8-4 8-10V5l-8-3-8 3v7c0 6 8 10 8 10z"/>
            <line x1="12" y1="8" x2="12" y2="12"/>
            <line x1="12" y1="16" x2="12.01" y2="16"/>
          </svg>
        </div>
        <div class="item-body">
          <div class="item-headline">Compliance check failed — GV.RM-01</div>
          <div class="item-desc">Risk strategy requires formal executive sign-off.</div>
          <div class="item-tags">
            <span class="pill-tag gray">GOVERN</span>
            <span class="pill-tag red">CRITICAL</span>
          </div>
        </div>
      </div>
    </div>

    <div class="activity-footer">
      <span>✕ Clear all notifications</span>
      <a href="#compliance">View compliance dashboard →</a>
    </div>
  </div>
</body>
</html>`;

async function run() {
  console.log('Rendering refined Govern mockup via Playwright...');
  let browser;
  try {
    browser = await chromium.launch({ channel: 'msedge', headless: true });
  } catch {
    browser = await chromium.launch({ headless: true });
  }

  const page = await browser.newPage({
    viewport: { width: 906, height: 1024 },
    deviceScaleFactor: 2, // High DPI / Retina crispness
  });

  await page.setContent(HTML_GOVERN, { waitUntil: 'networkidle' });
  await page.evaluate(() => document.fonts.ready);
  await page.waitForTimeout(600);

  await page.screenshot({ path: OUTPUT_FILE, type: 'png' });
  console.log('Successfully written to:', OUTPUT_FILE);
  await browser.close();
}

run().catch((err) => {
  console.error(err);
  process.exit(1);
});
