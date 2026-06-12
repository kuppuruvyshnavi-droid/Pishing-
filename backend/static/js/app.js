// PhishGuard AI - Single Page Application Engine

// Global Application State
let token = localStorage.getItem('phishguard_token') || null;
let currentUser = null;
let activePage = 'home';
let lastScannedResult = null;
let dbHistory = [];
let adminScans = [];
let adminUsers = [];
let adminActiveTab = 'scans';

// Initialize App
window.addEventListener('DOMContentLoaded', async () => {
  // Setup responsive mobile icons initial load
  lucide.createIcons();
  
  // Verify token and restore profile session
  if (token) {
    await restoreSession();
  } else {
    updateAuthUI();
  }
  
  // Parse URL hash for subrouting or default to home
  const initialHash = window.location.hash.replace('#', '') || 'home';
  navigate(initialHash);
});

// Restore operator session if JWT exists
async function restoreSession() {
  try {
    const data = await apiRequest('/api/auth/profile');
    currentUser = data.user;
    updateAuthUI();
  } catch (e) {
    console.error("Session restoration failed:", e);
    clearAuthSession();
  }
}

// REST request wrapper targeting Python backend
async function apiRequest(endpoint, options = {}) {
  const headers = {
    'Content-Type': 'application/json',
    ...options.headers
  };
  
  if (token) {
    headers['Authorization'] = `Bearer ${token}`;
  }
  
  const config = {
    ...options,
    headers
  };
  
  if (options.body && typeof options.body === 'object') {
    config.body = JSON.stringify(options.body);
  }
  
  const response = await fetch(endpoint, config);
  const data = await response.json().catch(() => ({}));
  
  if (!response.ok) {
    if (response.status === 401) {
      clearAuthSession();
      navigate('login');
      throw new Error(data.message || 'Access credentials expired. Please log in again.');
    }
    throw new Error(data.message || 'REST query failed.');
  }
  
  return data;
}

function clearAuthSession() {
  localStorage.removeItem('phishguard_token');
  token = null;
  currentUser = null;
  updateAuthUI();
}

// Update DOM elements matching guest, user, and admin access levels
function updateAuthUI() {
  const guestActions = document.getElementById('guest-actions');
  const userActions = document.getElementById('user-actions');
  const navUsername = document.getElementById('nav-username');
  const mobUsername = document.getElementById('mob-username');
  const mobGuest = document.getElementById('mobile-guest-actions');
  const mobUser = document.getElementById('mobile-user-actions');
  
  const authLinks = document.querySelectorAll('.auth-only');
  const adminLinks = document.querySelectorAll('.admin-only');

  if (currentUser) {
    // Authenticated state
    guestActions.style.display = 'none';
    userActions.style.display = 'flex';
    navUsername.textContent = currentUser.username;
    mobUsername.textContent = currentUser.username;
    
    mobGuest.style.display = 'none';
    mobUser.style.display = 'block';

    // Toggle links visibility
    authLinks.forEach(el => el.style.display = 'block');
    
    if (currentUser.role === 'admin') {
      adminLinks.forEach(el => el.style.display = 'block');
    } else {
      adminLinks.forEach(el => el.style.display = 'none');
    }
  } else {
    // Guest State
    guestActions.style.display = 'flex';
    userActions.style.display = 'none';
    
    mobGuest.style.display = 'block';
    mobUser.style.display = 'none';

    authLinks.forEach(el => el.style.display = 'none');
    adminLinks.forEach(el => el.style.display = 'none');
  }
  
  lucide.createIcons();
}

// Main navigation router handler
function navigate(pageId) {
  // Route Guards
  const authPages = ['dashboard', 'analytics', 'profile'];
  const adminPages = ['admin'];

  if (authPages.includes(pageId) && !currentUser) {
    navigate('login');
    return;
  }
  
  if (adminPages.includes(pageId) && (!currentUser || currentUser.role !== 'admin')) {
    navigate('home');
    return;
  }

  // Update URL hash without reload
  window.location.hash = pageId;
  activePage = pageId;

  // Toggle Page Sections visibility
  document.querySelectorAll('.page-view').forEach(p => p.style.display = 'none');
  
  const targetPage = document.getElementById(`page-${pageId}`);
  if (targetPage) {
    targetPage.style.display = 'block';
  }

  // Toggle Active Navbar Class Highlight
  document.querySelectorAll('.nav-link').forEach(link => link.classList.remove('active'));
  const activeLink = document.getElementById(`link-${pageId}`);
  if (activeLink) activeLink.classList.add('active');

  // Load page-specific assets
  if (pageId === 'dashboard') {
    fetchDashboardData();
  } else if (pageId === 'analytics') {
    fetchAnalyticsData();
  } else if (pageId === 'admin') {
    fetchAdminData();
  } else if (pageId === 'profile') {
    renderProfileView();
  }

  // Close mobile navigation dropdown if open
  document.getElementById('mobile-dropdown').style.display = 'none';
  document.getElementById('menu-icon').setAttribute('data-lucide', 'menu');
  lucide.createIcons();
}

function toggleMobileMenu() {
  const dropdown = document.getElementById('mobile-dropdown');
  const icon = document.getElementById('menu-icon');
  
  if (dropdown.style.display === 'none') {
    dropdown.style.display = 'flex';
    icon.setAttribute('data-lucide', 'x');
  } else {
    dropdown.style.display = 'none';
    icon.setAttribute('data-lucide', 'menu');
  }
  lucide.createIcons();
}

// ================= AUTHENTICATION ACTIONS =================

async function handleLoginSubmit(e) {
  e.preventDefault();
  const ident = document.getElementById('login-ident').value;
  const pass = document.getElementById('login-pass').value;
  const errorBox = document.getElementById('login-error');
  
  errorBox.style.display = 'none';
  errorBox.textContent = '';
  
  try {
    const data = await apiRequest('/api/auth/login', {
      method: 'POST',
      body: { identifier: ident, password: pass }
    });
    
    token = data.token;
    currentUser = data.user;
    localStorage.setItem('phishguard_token', token);
    
    updateAuthUI();
    navigate('dashboard');
  } catch (err) {
    errorBox.textContent = err.message;
    errorBox.style.display = 'flex';
  }
}

async function handleRegisterSubmit(e) {
  e.preventDefault();
  const username = document.getElementById('reg-username').value;
  const email = document.getElementById('reg-email').value;
  const pass = document.getElementById('reg-pass').value;
  const confirm = document.getElementById('reg-confirm').value;
  const errorBox = document.getElementById('register-error');

  errorBox.style.display = 'none';
  errorBox.textContent = '';

  if (pass.length < 6) {
    errorBox.textContent = "Password must be at least 6 characters.";
    errorBox.style.display = 'flex';
    return;
  }

  if (pass !== confirm) {
    errorBox.textContent = "Passwords do not match.";
    errorBox.style.display = 'flex';
    return;
  }

  try {
    const data = await apiRequest('/api/auth/register', {
      method: 'POST',
      body: { username, email, password: pass }
    });
    
    token = data.token;
    currentUser = data.user;
    localStorage.setItem('phishguard_token', token);
    
    updateAuthUI();
    navigate('dashboard');
  } catch (err) {
    errorBox.textContent = err.message;
    errorBox.style.display = 'flex';
  }
}

async function handleForgotSubmit(e) {
  e.preventDefault();
  const email = document.getElementById('forgot-email').value;
  const errorBox = document.getElementById('forgot-error');
  const successBox = document.getElementById('forgot-success-box');
  const form = document.getElementById('forgot-form');

  errorBox.style.display = 'none';
  errorBox.textContent = '';

  try {
    await apiRequest('/api/auth/forgot-password', {
      method: 'POST',
      body: { email }
    });
    
    form.style.display = 'none';
    successBox.style.display = 'flex';
    lucide.createIcons();
  } catch (err) {
    errorBox.textContent = err.message;
    errorBox.style.display = 'flex';
  }
}

function handleLogout() {
  clearAuthSession();
  navigate('home');
}

function renderProfileView() {
  if (!currentUser) return;
  document.getElementById('profile-username-val').textContent = currentUser.username;
  document.getElementById('profile-email-val').textContent = currentUser.email;
  
  const badge = document.getElementById('profile-role-badge');
  badge.textContent = currentUser.role;
  badge.className = `badge ${currentUser.role === 'admin' ? 'badge-admin' : 'badge-user'}`;

  const dateVal = document.getElementById('profile-date-val');
  if (currentUser.created_at) {
    dateVal.textContent = new Date(currentUser.created_at).toLocaleDateString(undefined, {
      year: 'numeric', month: 'long', day: 'numeric'
    });
  }
}


// ================= URL SCANNING LOGIC =================

const SCAN_MOCK_STEPS = [
  "Resolving target domain coordinates...",
  "Extracting URL lexical parameters...",
  "Analyzing subdomain directory depth...",
  "Querying internal threat blacklists...",
  "Evaluating SSL certification status...",
  "Injecting feature vectors to ML Model...",
  "Compiling predictive safety metrics..."
];

async function handleUrlScan(e) {
  e.preventDefault();
  const urlInput = document.getElementById('scan-url-input');
  const errorBox = document.getElementById('scan-error');
  const loader = document.getElementById('scan-loader');
  const resultPanel = document.getElementById('scan-result');
  const stepText = document.getElementById('scanning-step-text');
  
  errorBox.style.display = 'none';
  resultPanel.style.display = 'none';
  lastScannedResult = null;

  const url = urlInput.value.trim();
  if (!url) return;

  loader.style.display = 'flex';
  
  // Cycle simulated loader texts
  let stepIdx = 0;
  const stepInterval = setInterval(() => {
    stepIdx = (stepIdx + 1) % SCAN_MOCK_STEPS.length;
    stepText.textContent = SCAN_MOCK_STEPS[stepIdx];
  }, 400);

  try {
    const data = await apiRequest('/api/scan', {
      method: 'POST',
      body: { url }
    });
    
    // Artificially delay slightly to let the radar scan visual complete a loop
    await new Promise(resolve => setTimeout(resolve, 1500));
    
    clearInterval(stepInterval);
    loader.style.display = 'none';
    
    lastScannedResult = data;
    renderScanResult();
  } catch (err) {
    clearInterval(stepInterval);
    loader.style.display = 'none';
    errorBox.textContent = err.message;
    errorBox.style.display = 'flex';
  }
}

function renderScanResult() {
  if (!lastScannedResult) return;
  const { scan, report, features } = lastScannedResult;
  const resultPanel = document.getElementById('scan-result');
  
  // Card border verdict colors
  const card = document.getElementById('result-summary-card');
  const isSafe = scan.status === 'safe';
  
  card.className = `glass-card result-summary-card ${isSafe ? 'border-safe' : 'border-phish'}`;
  
  // Icon
  const wrap = document.getElementById('verdict-icon-wrap');
  wrap.className = `verdict-icon-container ${isSafe ? 'v-safe' : 'v-phish'}`;
  wrap.innerHTML = `<i data-lucide="${isSafe ? 'shield-check' : 'shield-alert'}" style="width:36px; height:36px;"></i>`;
  
  // Status Title
  const statusText = document.getElementById('verdict-status-text');
  statusText.textContent = scan.status.toUpperCase();
  statusText.className = isSafe ? 'text-safe' : 'text-phish';

  // Confidence ring gauge
  const circleBar = document.getElementById('score-circle-bar');
  const percent = Math.round(scan.confidence);
  document.getElementById('score-circle-value').textContent = `${percent}%`;
  
  const circ = 2 * Math.PI * 40; // ~251.3
  circleBar.style.strokeDasharray = circ;
  circleBar.style.strokeDashoffset = circ * (1 - percent / 100);
  circleBar.style.stroke = isSafe ? 'var(--color-safe)' : 'var(--color-phish)';

  // Severity banner
  const riskText = document.getElementById('severity-risk-text');
  riskText.textContent = `${scan.risk_level} Risk`;
  riskText.className = `severity-text ${scan.risk_level.toLowerCase()}-risk`;
  document.getElementById('severity-summary').textContent = report.summary;

  // Recommendations mapping
  const recsBox = document.getElementById('result-recommendations-list');
  recsBox.innerHTML = '';
  report.recommendations.split('\n').forEach(rec => {
    if (rec.trim()) {
      const item = document.createElement('div');
      item.className = 'recommendation-item';
      item.innerHTML = `
        <i data-lucide="check" class="text-safe" style="width:14px; height:14px; margin-top:3px; flex-shrink:0;"></i>
        <span>${rec.replace(/^-\s*/, '')}</span>
      `;
      recsBox.appendChild(item);
    }
  });

  // Diagnostics lists
  const diagGrid = document.getElementById('diagnostics-grid-wrap');
  diagGrid.innerHTML = '';
  
  const mapping = {
    'url_length': 'URL Length Checks',
    'having_ip_address': 'Contains IP Domain',
    'shortening_service': 'Uses Link Shortener',
    'having_at_symbol': 'Contains @ Split',
    'double_slash_redirecting': 'Double Slash Redirect',
    'prefix_suffix': 'Domain Separators (Hyphen)',
    'sub_domains': 'Subdomains Dots Pattern',
    'ssl_final_state': 'SSL Validation (HTTPS)',
    'https_token': 'Contains Https Token',
    'url_depth': 'Path Depth Slashes'
  };

  Object.entries(features).forEach(([k, val]) => {
    let badge = 'tag-warning';
    let label = 'Warning';
    
    if (k === 'url_depth') {
      label = `${val} Slashes`;
      badge = val > 3 ? 'tag-warning' : 'tag-safe';
    } else if (val === 1) {
      label = k === 'ssl_final_state' ? 'HTTPS Ok' : 'Safe';
      badge = 'tag-safe';
    } else if (val === 0) {
      label = 'Neutral';
      badge = 'tag-neutral';
    } else if (val === -1) {
      label = k === 'ssl_final_state' ? 'Insecure HTTP' : 'Alert';
      badge = 'tag-danger';
    }

    const row = document.createElement('div');
    row.className = 'diagnostic-row';
    row.innerHTML = `
      <span class="diagnostic-key">${mapping[k] || k}</span>
      <span class="diagnostic-status-tag ${badge}">${label}</span>
    `;
    diagGrid.appendChild(row);
  });

  resultPanel.style.display = 'block';
  lucide.createIcons();
}

function downloadCurrentPDF() {
  if (!lastScannedResult) return;
  generatePDFReport(lastScannedResult);
}


// ================= USER DASHBOARD ACTIONS =================

async function fetchDashboardData() {
  document.getElementById('db-loading').style.display = 'block';
  document.getElementById('db-empty').style.display = 'none';
  document.getElementById('db-table-wrapper').style.display = 'none';
  
  try {
    const stats = await apiRequest('/api/dashboard/stats');
    
    document.getElementById('db-total-scans').textContent = stats.totalScans;
    document.getElementById('db-safe-scans').textContent = stats.safeScans;
    document.getElementById('db-phish-scans').textContent = stats.phishingScans;
    document.getElementById('db-score').textContent = `${stats.securityScore}%`;
    
    const historyData = await apiRequest('/api/dashboard/history');
    dbHistory = historyData.history;
    
    renderHistoryTable(dbHistory);
  } catch (err) {
    console.error("Dashboard pull error:", err);
  } finally {
    document.getElementById('db-loading').style.display = 'none';
  }
}

function renderHistoryTable(records) {
  const tbody = document.getElementById('db-history-rows');
  const emptyBox = document.getElementById('db-empty');
  const wrapper = document.getElementById('db-table-wrapper');

  tbody.innerHTML = '';
  if (records.length === 0) {
    emptyBox.style.display = 'block';
    wrapper.style.display = 'none';
    return;
  }

  emptyBox.style.display = 'none';
  wrapper.style.display = 'block';

  records.forEach(r => {
    const tr = document.createElement('tr');
    tr.innerHTML = `
      <td class="url-table-cell" title="${r.url}">
        <span class="domain-text">${r.url.length > 45 ? r.url.substring(0, 45) + '...' : r.url}</span>
      </td>
      <td>
        <span class="badge ${r.status === 'safe' ? 'badge-safe' : 'badge-phish'}">${r.status}</span>
      </td>
      <td>${r.confidence}%</td>
      <td>
        <span class="risk-indicator risk-${r.risk_level.toLowerCase()}">${r.risk_level}</span>
      </td>
      <td class="timestamp-cell">${new Date(r.scanned_at).toLocaleString()}</td>
      <td>
        ${r.report ? `<button onclick="downloadHistoryRowPDF(${r.id})" class="btn-action-download"><i data-lucide="download" style="width:12px; height:12px;"></i>Report</button>` : `<span class="no-report-badge">N/A</span>`}
      </td>
    `;
    tbody.appendChild(tr);
  });
  
  lucide.createIcons();
}

function handleDbFilter() {
  const query = document.getElementById('db-search-input').value.toLowerCase();
  const filter = document.getElementById('db-status-filter').value;
  
  const filtered = dbHistory.filter(r => {
    const matchesSearch = r.url.toLowerCase().includes(query) || r.risk_level.toLowerCase().includes(query);
    const matchesFilter = filter === '' ? true : r.status === filter;
    return matchesSearch && matchesFilter;
  });
  
  renderHistoryTable(filtered);
}

function downloadHistoryRowPDF(scanId) {
  const record = dbHistory.find(r => r.id === scanId);
  if (record) {
    generatePDFReport(record);
  }
}

function exportHistoryCSV() {
  if (dbHistory.length === 0) return;
  const headers = ['Scan ID', 'URL', 'Verdict', 'Confidence', 'Risk Level', 'Timestamp'];
  const rows = dbHistory.map(r => [
    r.id,
    `"${r.url.replace(/"/g, '""')}"`,
    r.status,
    r.confidence,
    r.risk_level,
    r.scanned_at
  ]);
  
  const csvContent = "data:text/csv;charset=utf-8," 
    + [headers.join(','), ...rows.map(e => e.join(','))].join('\n');
    
  const encodedUri = encodeURI(csvContent);
  const link = document.createElement("a");
  link.setAttribute("href", encodedUri);
  link.setAttribute("download", `phishguard_scan_history_${Date.now()}.csv`);
  document.body.appendChild(link);
  link.click();
  document.body.removeChild(link);
}


// ================= ANALYTICS VIEWS =================

async function fetchAnalyticsData() {
  try {
    const stats = await apiRequest('/api/dashboard/stats');
    
    // SVG doughnut computations
    const total = stats.totalScans;
    document.getElementById('chart-total-count').textContent = total;
    
    const safePercent = total > 0 ? (stats.safeScans / total) * 100 : 0;
    const phishPercent = total > 0 ? (stats.phishingScans / total) : 0;
    
    document.getElementById('legend-safe-text').textContent = `Safe Domains (${stats.safeScans} - ${Math.round(safePercent)}%)`;
    document.getElementById('legend-phish-text').textContent = `Phishing Links (${stats.phishingScans} - ${Math.round(100 - safePercent)}%)`;

    const circ = 2 * Math.PI * 30; // ~188.5
    
    const chartSafeSlice = document.getElementById('chart-safe-slice');
    const chartPhishSlice = document.getElementById('chart-phish-slice');
    
    chartSafeSlice.style.strokeDasharray = circ;
    chartSafeSlice.style.strokeDashoffset = circ * (1 - safePercent / 100);
    
    chartPhishSlice.style.strokeDasharray = circ;
    chartPhishSlice.style.strokeDashoffset = circ * (1 - (100 - safePercent) / 100);
    chartPhishSlice.setAttribute('transform', `rotate(${(safePercent / 100) * 360} 50 50)`);

    // Fetch trend bars
    let trends = [];
    try {
      const adminStats = await apiRequest('/api/admin/stats');
      trends = adminStats.dailyTrends;
    } catch (e) {
      // Fallback local simulated trend metrics
      trends = [
        { date: 'Mon', scans: Math.max(1, stats.totalScans - 4), threats: Math.max(0, stats.phishingScans - 2) },
        { date: 'Tue', scans: Math.max(2, stats.totalScans - 2), threats: Math.max(0, stats.phishingScans - 1) },
        { date: 'Wed', scans: Math.max(1, stats.totalScans - 3), threats: Math.max(0, stats.phishingScans - 2) },
        { date: 'Thu', scans: Math.max(3, stats.totalScans - 1), threats: Math.max(0, stats.phishingScans) },
        { date: 'Fri', scans: stats.totalScans, threats: stats.phishingScans },
        { date: 'Sat', scans: 0, threats: 0 },
        { date: 'Sun', scans: 0, threats: 0 }
      ];
    }

    renderTrendBars(trends);

    // Score panels
    document.getElementById('metrics-rating-val').textContent = `${stats.securityScore}%`;
    document.getElementById('metrics-mitigation-val').textContent = stats.phishingScans > 0 ? 'Optimal' : 'Clear';
  } catch (err) {
    console.error("Analytics pull failed:", err);
  }
}

function renderTrendBars(trends) {
  const container = document.getElementById('analytics-bars-wrap');
  container.innerHTML = '';
  
  const maxScans = Math.max(...trends.map(t => t.scans), 5);
  
  document.getElementById('bar-max-val').textContent = maxScans;
  document.getElementById('bar-mid-val').textContent = Math.round(maxScans / 2);

  trends.forEach(day => {
    const col = document.createElement('div');
    col.className = 'bar-column';
    
    const totalH = (day.scans / maxScans) * 100;
    const phishH = (day.threats / maxScans) * 100;
    
    col.innerHTML = `
      <div class="bar-wrapper">
        <div class="bar-fill bar-total" style="height:${totalH}%" title="${day.scans} Scans"></div>
        ${day.threats > 0 ? `<div class="bar-fill bar-threat" style="height:${phishH}%" title="${day.threats} Threats"></div>` : ''}
      </div>
      <span class="bar-date">${day.date}</span>
    `;
    container.appendChild(col);
  });
}


// ================= ADMIN DASHBOARD LOGIC =================

async function fetchAdminData() {
  document.getElementById('admin-loading').style.display = 'block';
  document.getElementById('admin-scans-table-wrap').style.display = 'none';
  document.getElementById('admin-users-table-wrap').style.display = 'none';
  
  try {
    const stats = await apiRequest('/api/admin/stats');
    
    document.getElementById('admin-total-users').textContent = stats.totalUsers;
    document.getElementById('admin-users-count').textContent = stats.totalUsers;
    document.getElementById('admin-total-scans').textContent = stats.totalScans;
    document.getElementById('admin-safe-scans').textContent = stats.safeScans;
    document.getElementById('admin-phish-scans').textContent = stats.phishingScans;
    
    const scansData = await apiRequest('/api/admin/history');
    adminScans = scansData.history;
    
    const usersData = await apiRequest('/api/admin/users');
    adminUsers = usersData.users;
    
    renderAdminTables();
  } catch (err) {
    console.error("Admin pull error:", err);
  } finally {
    document.getElementById('admin-loading').style.display = 'none';
  }
}

function renderAdminTables() {
  const scansTbody = document.getElementById('admin-scans-rows');
  const usersTbody = document.getElementById('admin-users-rows');
  
  scansTbody.innerHTML = '';
  usersTbody.innerHTML = '';
  
  const query = document.getElementById('admin-search-input').value.toLowerCase();

  if (adminActiveTab === 'scans') {
    document.getElementById('admin-scans-table-wrap').style.display = 'block';
    document.getElementById('admin-users-table-wrap').style.display = 'none';
    
    const filteredScans = adminScans.filter(s => 
      s.url.toLowerCase().includes(query) || 
      s.status.toLowerCase().includes(query) ||
      s.username.toLowerCase().includes(query)
    );
    
    filteredScans.forEach(s => {
      const tr = document.createElement('tr');
      tr.innerHTML = `
        <td class="url-table-cell" title="${s.url}">${s.url.length > 40 ? s.url.substring(0, 40) + '...' : s.url}</td>
        <td><span style="font-weight:600;">${s.username}</span></td>
        <td><span class="badge ${s.status === 'safe' ? 'badge-safe' : 'badge-phish'}">${s.status}</span></td>
        <td>${s.confidence}%</td>
        <td><span class="risk-indicator risk-${s.risk_level.toLowerCase()}">${s.risk_level}</span></td>
        <td class="timestamp-cell">${new Date(s.scanned_at).toLocaleString()}</td>
        <td style="text-align:center;">
          <button onclick="handleAdminDeleteScan(${s.id})" class="btn-action-delete" title="Purge Record"><i data-lucide="trash-2"></i></button>
        </td>
      `;
      scansTbody.appendChild(tr);
    });
  } else {
    document.getElementById('admin-scans-table-wrap').style.display = 'none';
    document.getElementById('admin-users-table-wrap').style.display = 'block';
    
    const filteredUsers = adminUsers.filter(u => 
      u.username.toLowerCase().includes(query) || 
      u.email.toLowerCase().includes(query)
    );
    
    filteredUsers.forEach(u => {
      const tr = document.createElement('tr');
      const isSelf = u.id === currentUser.id;
      tr.innerHTML = `
        <td><span style="font-weight:600;">${u.username}</span></td>
        <td>${u.email}</td>
        <td><span class="badge ${u.role === 'admin' ? 'badge-admin' : 'badge-user'}">${u.role}</span></td>
        <td class="timestamp-cell">${new Date(u.created_at).toLocaleString()}</td>
        <td style="text-align:center;">
          <button onclick="handleAdminDeleteUser(${u.id})" class="btn-action-delete" title="Revoke Account" ${isSelf ? 'disabled style="opacity:0.3; cursor:not-allowed;"' : ''}><i data-lucide="trash-2"></i></button>
        </td>
      `;
      usersTbody.appendChild(tr);
    });
  }
  
  lucide.createIcons();
}

function switchAdminTab(tab) {
  adminActiveTab = tab;
  document.getElementById('admin-tab-scans').className = `tab-btn ${tab === 'scans' ? 'active' : ''}`;
  document.getElementById('admin-tab-users').className = `tab-btn ${tab === 'users' ? 'active' : ''}`;
  
  document.getElementById('admin-search-input').value = '';
  renderAdminTables();
}

function handleAdminFilter() {
  renderAdminTables();
}

async function handleAdminDeleteScan(scanId) {
  if (!window.confirm("Are you sure you want to permanently delete this audit log?")) return;
  try {
    await apiRequest(`/api/admin/history/${scanId}`, { method: 'DELETE' });
    fetchAdminData();
  } catch (err) {
    alert(err.message);
  }
}

async function handleAdminDeleteUser(userId) {
  if (!window.confirm("Are you sure you want to permanently revoke this operator? This will delete all their audit logs too.")) return;
  try {
    await apiRequest(`/api/admin/users/${userId}`, { method: 'DELETE' });
    fetchAdminData();
  } catch (err) {
    alert(err.message);
  }
}


// ================= PDF REPORT CREATION =================

function generatePDFReport(result) {
  const { scan, report, features } = result;
  
  // Create jsPDF instance (standard library imports inside HTML header)
  const { jsPDF } = window.jspdf;
  const doc = new jsPDF();
  const timestamp = new Date(scan.scanned_at || Date.now()).toLocaleString();
  
  // Render borders header background
  doc.setFillColor(6, 9, 19);
  doc.rect(0, 0, 210, 40, 'F');
  
  doc.setTextColor(0, 240, 255);
  doc.setFont('Helvetica', 'bold');
  doc.setFontSize(22);
  doc.text('PHISHGUARD AI', 15, 25);
  
  doc.setTextColor(255, 255, 255);
  doc.setFont('Helvetica', 'normal');
  doc.setFontSize(10);
  doc.text('SECURITY THREAT AUDIT REPORT', 15, 32);

  // Sections
  doc.setTextColor(6, 9, 19);
  doc.setFont('Helvetica', 'bold');
  doc.setFontSize(14);
  doc.text('Threat Scan Metadata', 15, 55);
  
  doc.setFont('Helvetica', 'normal');
  doc.setFontSize(10);
  doc.setTextColor(80, 80, 80);
  doc.text('Target URL:', 15, 63);
  doc.setFont('Helvetica', 'bold');
  doc.setTextColor(0, 0, 0);
  
  // Wrap URL text if too long
  const wrappedUrl = doc.splitTextToSize(scan.url, 150);
  doc.text(wrappedUrl, 45, 63);

  // Adjust Y coordinate based on wrapped URL height
  const urlHeight = wrappedUrl.length * 5;
  const dividerY = 65 + urlHeight;

  doc.setFont('Helvetica', 'normal');
  doc.setTextColor(80, 80, 80);
  doc.text('Scanned On:', 15, dividerY - 3);
  doc.setTextColor(0, 0, 0);
  doc.text(timestamp, 45, dividerY - 3);

  doc.setDrawColor(220, 220, 220);
  doc.line(15, dividerY, 195, dividerY);

  // Threat Verdict summary
  const boxY = dividerY + 5;
  doc.setFillColor(245, 247, 250);
  doc.rect(15, boxY, 180, 35, 'F');
  
  const isSafe = scan.status === 'safe';
  const verdictColor = isSafe ? [0, 200, 100] : [255, 0, 85];
  
  doc.setFont('Helvetica', 'bold');
  doc.setFontSize(12);
  doc.setTextColor(80, 80, 80);
  doc.text('VERDICT:', 20, boxY + 10);
  
  doc.setFontSize(18);
  doc.setTextColor(verdictColor[0], verdictColor[1], verdictColor[2]);
  doc.text(scan.status.toUpperCase(), 45, boxY + 11);
  
  doc.setFont('Helvetica', 'normal');
  doc.setFontSize(10);
  doc.setTextColor(80, 80, 80);
  doc.text('AI Confidence:', 20, boxY + 18);
  doc.setFont('Helvetica', 'bold');
  doc.setTextColor(0, 0, 0);
  doc.text(`${scan.confidence}%`, 48, boxY + 18);

  doc.setFont('Helvetica', 'normal');
  doc.setTextColor(80, 80, 80);
  doc.text('Risk Severity:', 20, boxY + 26);
  doc.setFont('Helvetica', 'bold');
  doc.setTextColor(scan.risk_level === 'High' ? 255 : 0, scan.risk_level === 'Low' ? 150 : 0, 0);
  doc.text(scan.risk_level, 48, boxY + 26);

  // Summary and Recommendations
  const textSectionY = boxY + 45;
  doc.setTextColor(6, 9, 19);
  doc.setFont('Helvetica', 'bold');
  doc.setFontSize(14);
  doc.text('Summary Assessment', 15, textSectionY);

  doc.setFont('Helvetica', 'normal');
  doc.setFontSize(10);
  doc.setTextColor(80, 80, 80);
  const summaryLines = doc.splitTextToSize(report.summary, 175);
  doc.text(summaryLines, 15, textSectionY + 8);

  const recSectionY = textSectionY + 15 + (summaryLines.length * 5);
  doc.setTextColor(6, 9, 19);
  doc.setFont('Helvetica', 'bold');
  doc.setFontSize(14);
  doc.text('Mitigation Steps & Guidelines', 15, recSectionY);
  
  doc.setFont('Helvetica', 'normal');
  doc.setFontSize(10);
  doc.setTextColor(80, 80, 80);
  
  let recY = recSectionY + 8;
  const recs = report.recommendations.split('\n');
  recs.forEach(rec => {
    if (rec.trim()) {
      const cleanRec = rec.replace(/^-\s*/, '');
      const lines = doc.splitTextToSize(`• ${cleanRec}`, 175);
      lines.forEach(line => {
        doc.text(line, 15, recY);
        recY += 6;
      });
    }
  });

  // Footer label
  doc.setFontSize(8);
  doc.setTextColor(150, 150, 150);
  doc.text('PhishGuard AI System Logs • Verified Automated Audit', 15, 285);

  doc.save(`PhishGuard_AuditReport_${scan.id}.pdf`);
}
