import {
  api,
  clearSession,
  getApiBase,
  getStoredUser,
  getToken,
  saveSession,
  setApiBase,
} from './api.js';

// All 21 requested sidebar sections organized into clean enterprise groups
const NAV_GROUPS = [
  {
    label: 'Overview',
    items: [
      { id: 'dashboard', label: 'Dashboard', icon: 'home', tab: 'overview' },
      { id: 'analytics', label: 'Analytics', icon: 'chart', tab: 'analytics' },
    ],
  },
  {
    label: 'Marketplace',
    items: [
      { id: 'users', label: 'Users', icon: 'users', tab: 'manage' },
      { id: 'listings', label: 'Listings', icon: 'grid', tab: 'manage' },
      { id: 'categories', label: 'Categories', icon: 'tag', tab: 'manage' },
      { id: 'exchanges', label: 'Exchanges', icon: 'repeat', tab: 'manage' },
      { id: 'transactions', label: 'Transactions', icon: 'card', tab: 'manage' },
      { id: 'reports', label: 'Reports & Moderation', icon: 'shield', tab: 'manage' },
      { id: 'reviews', label: 'Reviews', icon: 'star', tab: 'manage' },
      { id: 'locations', label: 'Locations', icon: 'pin', tab: 'analytics' },
    ],
  },
  {
    label: 'Growth & Ops',
    items: [
      { id: 'notifications', label: 'Notifications', icon: 'bell', tab: 'activity' },
      { id: 'revenue', label: 'Revenue & Monetization', icon: 'trending', tab: 'analytics' },
      { id: 'marketing', label: 'Marketing & Promotions', icon: 'megaphone', tab: 'manage' },
      { id: 'support', label: 'Support & Disputes', icon: 'life', tab: 'manage' },
    ],
  },
  {
    label: 'Platform & Infrastructure',
    items: [
      { id: 'admins', label: 'Admin Management', icon: 'lock', tab: 'account' },
      { id: 'activity-logs', label: 'Activity Logs', icon: 'list', tab: 'activity' },
      { id: 'system-health', label: 'System Health', icon: 'activity', tab: 'system' },
      { id: 'backend-api', label: 'Backend & API', icon: 'server', tab: 'system' },
      { id: 'supabase-db', label: 'Supabase Database', icon: 'db', tab: 'system' },
      { id: 'supabase-storage', label: 'Supabase Storage', icon: 'folder', tab: 'system' },
      { id: 'settings', label: 'Settings', icon: 'settings', tab: 'account' },
    ],
  },
];

const ICONS = {
  home: '<path d="M3 10.5L12 3l9 7.5V20a1 1 0 0 1-1 1h-5v-6H9v6H4a1 1 0 0 1-1-1z"/>',
  chart: '<path d="M3 3v18h18"/><path d="M7 14l4-4 4 4 5-6"/>',
  users: '<path d="M16 21v-2a4 4 0 0 0-4-4H6a4 4 0 0 0-4 4v2"/><circle cx="9" cy="7" r="4"/><path d="M22 21v-2a4 4 0 0 0-3-3.87"/>',
  grid: '<rect x="3" y="3" width="7" height="7" rx="1"/><rect x="14" y="3" width="7" height="7" rx="1"/><rect x="3" y="14" width="7" height="7" rx="1"/><rect x="14" y="14" width="7" height="7" rx="1"/>',
  tag: '<path d="M20.59 13.41l-7.17 7.17a2 2 0 0 1-2.83 0L2 12V2h10l8.59 8.59a2 2 0 0 1 0 2.82z"/><circle cx="7" cy="7" r="1"/>',
  repeat: '<path d="M17 1l4 4-4 4"/><path d="M3 11V9a4 4 0 0 1 4-4h14"/><path d="M7 23l-4-4 4-4"/><path d="M21 13v2a4 4 0 0 1-4 4H3"/>',
  card: '<rect x="2" y="5" width="20" height="14" rx="2"/><path d="M2 10h20"/>',
  shield: '<path d="M12 22s8-4 8-10V5l-8-3-8 3v7c0 6 8 10 8 10z"/>',
  star: '<polygon points="12 2 15.09 8.26 22 9.27 17 14.14 18.18 21.02 12 17.77 5.82 21.02 7 14.14 2 9.27 8.91 8.26 12 2"/>',
  pin: '<path d="M21 10c0 7-9 13-9 13s-9-6-9-13a9 9 0 0 1 18 0z"/><circle cx="12" cy="10" r="3"/>',
  bell: '<path d="M18 8A6 6 0 0 0 6 8c0 7-3 9-3 9h18s-3-2-3-9"/><path d="M13.73 21a2 2 0 0 1-3.46 0"/>',
  trending: '<polyline points="23 6 13.5 15.5 8.5 10.5 1 18"/><polyline points="17 6 23 6 23 12"/>',
  megaphone: '<path d="M3 11l18-5v12L3 13v-2z"/><path d="M11.6 16.8a3 3 0 1 1-5.8-1.6"/>',
  life: '<circle cx="12" cy="12" r="10"/><circle cx="12" cy="12" r="4"/>',
  lock: '<rect x="3" y="11" width="18" height="11" rx="2"/><path d="M7 11V7a5 5 0 0 1 10 0v4"/>',
  list: '<line x1="8" y1="6" x2="21" y2="6"/><line x1="8" y1="12" x2="21" y2="12"/><line x1="8" y1="18" x2="21" y2="18"/><circle cx="4" cy="6" r="1"/><circle cx="4" cy="12" r="1"/><circle cx="4" cy="18" r="1"/>',
  activity: '<polyline points="22 12 18 12 15 21 9 3 6 12 2 12"/>',
  server: '<rect x="2" y="2" width="20" height="8" rx="2"/><rect x="2" y="14" width="20" height="8" rx="2"/>',
  db: '<ellipse cx="12" cy="5" rx="9" ry="3"/><path d="M21 12c0 1.66-4 3-9 3s-9-1.34-9-3"/><path d="M3 5v14c0 1.66 4 3 9 3s9-1.34 9-3V5"/>',
  folder: '<path d="M22 19a2 2 0 0 1-2 2H4a2 2 0 0 1-2-2V5a2 2 0 0 1 2-2h5l2 3h9a2 2 0 0 1 2 2z"/>',
  settings: '<circle cx="12" cy="12" r="3"/><path d="M19.4 15a1.65 1.65 0 0 0 .33 1.82l.06.06a2 2 0 1 1-2.83 2.83l-.06-.06a1.65 1.65 0 0 0-1.82-.33 1.65 1.65 0 0 0-1 1.51V21a2 2 0 1 1-4 0v-.09a1.65 1.65 0 0 0-1-1.51 1.65 1.65 0 0 0-1.82.33l-.06.06a2 2 0 1 1-2.83-2.83l.06-.06a1.65 1.65 0 0 0 .33-1.82 1.65 1.65 0 0 0-1.51-1H3a2 2 0 1 1 0-4h.09a1.65 1.65 0 0 0 1.51-1 1.65 1.65 0 0 0-.33-1.82l-.06-.06a2 2 0 1 1 2.83-2.83l.06.06a1.65 1.65 0 0 0 1.82.33H9a1.65 1.65 0 0 0 1-1.51V3a2 2 0 1 1 4 0v.09a1.65 1.65 0 0 0 1 1.51 1.65 1.65 0 0 0 1.82-.33l.06-.06a2 2 0 1 1 2.83 2.83l-.06.06a1.65 1.65 0 0 0-.33 1.82V9c.66 0 1.25.4 1.51 1H21a2 2 0 1 1 0 4h-.09c-.26.6-.85 1-1.51 1z"/>',
};

const state = {
  route: 'dashboard',
  globalQuery: '',
};

const $ = (sel) => document.querySelector(sel);

function esc(str) {
  return String(str ?? '')
    .replace(/&/g, '&amp;')
    .replace(/</g, '&lt;')
    .replace(/>/g, '&gt;')
    .replace(/"/g, '&quot;');
}

function rupees(paise) {
  const n = Number(paise ?? 0);
  return `₹${(n / 100).toLocaleString('en-IN', { maximumFractionDigits: 2 })}`;
}

function fmtDate(iso) {
  if (!iso) return '—';
  return new Date(iso).toLocaleString('en-IN', { dateStyle: 'medium', timeStyle: 'short' });
}

function badge(status) {
  const s = String(status ?? '').toLowerCase();
  const cls =
    ['active', 'success', 'healthy', 'ok', 'verified', 'resolved'].includes(s) ? 'badge-success' :
    ['pending', 'pending_review', 'pending_payment', 'open', 'in_review', 'paused'].includes(s) ? 'badge-warning' :
    ['suspended', 'banned', 'removed', 'failed', 'rejected', 'error'].includes(s) ? 'badge-danger' :
    'badge-neutral';
  return `<span class="badge ${cls}">${esc(String(status ?? '—').replace(/_/g, ' '))}</span>`;
}

function toast(msg) {
  const el = $('#toast');
  el.textContent = msg;
  el.classList.add('show');
  clearTimeout(window.__toastTimer);
  window.__toastTimer = setTimeout(() => el.classList.remove('show'), 2800);
}

function openDrawer(title, html) {
  $('#drawerTitle').textContent = title;
  $('#drawerBody').innerHTML = html;
  $('#drawerBackdrop').classList.add('open');
}

function closeDrawer() {
  $('#drawerBackdrop').classList.remove('open');
}

function renderSidebar() {
  const nav = $('#sidebarNav');
  nav.innerHTML = NAV_GROUPS.map((g) => `
    <div class="nav-group-label">${esc(g.label)}</div>
    ${g.items.map((item) => `
      <button class="nav-item ${state.route === item.id ? 'active' : ''}" data-nav="${item.id}" title="${esc(item.label)}">
        <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.8" stroke-linecap="round" stroke-linejoin="round">${ICONS[item.icon] || ICONS.grid}</svg>
        <span class="nav-label">${esc(item.label)}</span>
      </button>
    `).join('')}
  `).join('');

  const activeItem = NAV_GROUPS.flatMap((g) => g.items).find((i) => i.id === state.route);
  document.querySelectorAll('.top-tab').forEach((btn) => {
    btn.classList.toggle('active', activeItem && btn.dataset.tab === activeItem.tab);
  });
}

function loadingSkeleton() {
  return `
    <div class="view-panel">
      <div class="kpi-grid">
        ${[1, 2, 3, 4].map(() => `<div class="card"><div class="skeleton" style="width:45%; margin-bottom:12px;"></div><div class="skeleton" style="height:28px; width:65%;"></div></div>`).join('')}
      </div>
      <div class="card"><div class="skeleton" style="height:220px;"></div></div>
    </div>`;
}

function errorCard(err) {
  if (err?.status === 401) {
    clearSession();
    showLogin();
    return '';
  }
  return `<div class="view-panel"><div class="card empty-state"><strong>Unable to load live data</strong><br>${esc(err.message)}</div></div>`;
}

function greeting() {
  const h = new Date().getHours();
  if (h < 12) return 'Good morning';
  if (h < 17) return 'Good afternoon';
  return 'Good evening';
}

// =============================================================================
// VIEW RENDERERS (100% live backend data — zero hardcoded business metrics)
// =============================================================================

async function renderDashboard() {
  const [dash, analytics, logs] = await Promise.all([
    api.dashboard(),
    api.analytics(30).catch(() => null),
    api.auditLogs(12, 0).catch(() => []),
  ]);

  const user = getStoredUser();
  const maxCat = Math.max(1, ...(analytics?.categoryDistribution ?? []).map((c) => Number(c.listings_count || 0)));

  return `
    <div class="view-panel">
      <div class="page-header">
        <div>
          <h1 class="page-title">${greeting()}, ${esc(user?.email?.split('@')[0] || 'Admin')}</h1>
          <p class="page-subtitle">Monitor your marketplace, manage users and track platform performance · ${new Date().toLocaleDateString('en-IN', { weekday: 'long', day: 'numeric', month: 'long', year: 'numeric' })}</p>
        </div>
        <div style="display:flex; gap:8px;">
          <button class="btn" id="refreshViewBtn">
            <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2"><path d="M21 12a9 9 0 1 1-2.64-6.36L21 8"/><path d="M21 3v5h-5"/></svg>
            Refresh
          </button>
          <button class="btn btn-primary" data-nav="users">Manage Users</button>
        </div>
      </div>

      <div class="kpi-grid">
        <div class="card kpi-card kpi-hero">
          <div class="kpi-top">
            <span>Platform Revenue</span>
            <span class="kpi-icon"><svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2">${ICONS.trending}</svg></span>
          </div>
          <div class="kpi-value">${rupees(dash.total_revenue_paise)}</div>
          <div class="kpi-meta">Verified Razorpay payments</div>
        </div>
        <div class="card kpi-card">
          <div class="kpi-top">
            <span>Total Users</span>
            <span class="kpi-icon accent"><svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2">${ICONS.users}</svg></span>
          </div>
          <div class="kpi-value">${Number(dash.total_users ?? 0).toLocaleString('en-IN')}</div>
          <div class="kpi-meta">${Number(dash.active_users ?? 0).toLocaleString('en-IN')} active accounts</div>
        </div>
        <div class="card kpi-card">
          <div class="kpi-top">
            <span>Active Listings</span>
            <span class="kpi-icon"><svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2">${ICONS.grid}</svg></span>
          </div>
          <div class="kpi-value">${Number(dash.active_listings ?? 0).toLocaleString('en-IN')}</div>
          <div class="kpi-meta">${Number(dash.pending_listings ?? 0)} pending review · ${Number(dash.sold_listings ?? 0)} sold</div>
        </div>
        <div class="card kpi-card">
          <div class="kpi-top">
            <span>Open Reports</span>
            <span class="kpi-icon"><svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2">${ICONS.shield}</svg></span>
          </div>
          <div class="kpi-value">${Number(dash.open_reports ?? 0).toLocaleString('en-IN')}</div>
          <div class="kpi-meta">Pending moderation queue</div>
        </div>
      </div>

      <div class="two-col-grid">
        <div class="card">
          <div class="card-header"><h3 class="card-title">Category Distribution (Live)</h3><span class="kpi-meta">All categories</span></div>
          ${analytics?.categoryDistribution?.length
            ? `<div class="bar-chart">${analytics.categoryDistribution.slice(0, 8).map((c) => `
                <div class="bar-row">
                  <span class="bar-label" title="${esc(c.name)}">${esc(c.name)}</span>
                  <div class="bar-track"><div class="bar-fill brand" style="width:${Math.round((Number(c.listings_count) / maxCat) * 100)}%"></div></div>
                  <strong style="text-align:right; font-variant-numeric:tabular-nums;">${Number(c.listings_count)}</strong>
                </div>`).join('')}</div>`
            : `<div class="empty-state">No category distribution data yet.</div>`}
        </div>

        <div class="card">
          <div class="card-header"><h3 class="card-title">Last 30 Days Summary</h3><span class="badge badge-info">Live</span></div>
          ${analytics?.totals ? `
            <div style="display:grid; gap:10px;">
              <div class="summary-row"><span>New Registrations</span><strong>${analytics.totals.new_users_period}</strong></div>
              <div class="summary-row"><span>Listings Created</span><strong>${analytics.totals.new_listings_period}</strong></div>
              <div class="summary-row"><span>Total Offers</span><strong>${analytics.totals.total_offers}</strong></div>
              <div class="summary-row"><span>Successful Payments</span><strong>${analytics.totals.total_transactions}</strong></div>
            </div>
          ` : `<div class="empty-state">Analytics endpoint unavailable for this role.</div>`}
        </div>
      </div>

      <div class="card">
        <div class="card-header"><h3 class="card-title">Recent Platform Activity</h3><button class="btn btn-sm" data-nav="activity-logs">View all</button></div>
        <div class="table-wrap">
          <table>
            <thead><tr><th>Action</th><th>Resource</th><th>Role</th><th>Time</th></tr></thead>
            <tbody>
              ${logs.length ? logs.map((l) => `
                <tr>
                  <td><strong>${esc(l.action)}</strong></td>
                  <td>${esc(l.resource_type)} <span style="color:var(--text-muted); font-size:11px;">${esc(String(l.resource_id || '').slice(0, 8))}</span></td>
                  <td>${badge(l.actor_role || 'system')}</td>
                  <td>${fmtDate(l.created_at)}</td>
                </tr>`).join('') : `<tr><td colspan="4" class="empty-state">No activity logged yet.</td></tr>`}
            </tbody>
          </table>
        </div>
      </div>
    </div>`;
}

async function renderUsers() {
  const users = await api.users(100, 0);
  const q = state.globalQuery.toLowerCase();
  const filtered = q
    ? users.filter((u) => [u.full_name, u.email, u.phone, u.city, u.id].some((v) => String(v || '').toLowerCase().includes(q)))
    : users;

  return `
    <div class="view-panel">
      <div class="page-header">
        <div><h1 class="page-title">Users Management</h1><p class="page-subtitle">Click any user to inspect all their listings, stats, reports, and account actions.</p></div>
        <span class="badge badge-neutral">${filtered.length} users loaded</span>
      </div>
      <div class="card">
        <div class="table-wrap">
          <table>
            <thead><tr><th>User</th><th>Contact</th><th>Location</th><th>Active Posts</th><th>Status</th><th>Joined</th><th>Action</th></tr></thead>
            <tbody>
              ${filtered.length ? filtered.map((u) => `
                <tr class="clickable" data-user-id="${esc(u.id)}">
                  <td><strong>${esc(u.full_name || 'Unnamed User')}</strong><div style="font-size:11px; color:var(--text-muted);">${esc(u.id.slice(0, 12))}…</div></td>
                  <td><div>${esc(u.phone || '—')}</div><div style="font-size:11px; color:var(--text-muted);">${esc(u.email || '')}</div></td>
                  <td>${esc(u.city || '—')}</td>
                  <td><strong>${Number(u.active_listings_count ?? 0)}</strong></td>
                  <td>${badge(u.account_status)}</td>
                  <td>${fmtDate(u.created_at)}</td>
                  <td><button class="btn btn-sm" data-user-id="${esc(u.id)}">Inspect</button></td>
                </tr>`).join('') : `<tr><td colspan="7" class="empty-state">No users match your query.</td></tr>`}
            </tbody>
          </table>
        </div>
      </div>
    </div>`;
}

async function openUserDetailDrawer(userId) {
  openDrawer('Loading user details…', `<div class="skeleton" style="height:180px;"></div>`);
  try {
    const detail = await api.userDetail(userId);
    const p = detail.profile;
    const s = detail.listingStats;
    openDrawer(p.full_name || p.email || 'User Detail', `
      <div style="display:flex; justify-content:space-between; align-items:center; margin-bottom:18px; flex-wrap:wrap; gap:10px;">
        <div>
          <div style="font-size:18px; font-weight:700;">${esc(p.full_name || 'Unnamed User')} ${p.is_verified ? badge('verified') : ''}</div>
          <div style="color:var(--text-secondary); font-size:12.5px;">${esc(p.email || '—')} · ${esc(p.phone || '—')} · ${esc(p.city || '—')}</div>
        </div>
        <div style="display:flex; gap:8px;">
          ${p.account_status === 'active'
            ? `<button class="btn btn-danger btn-sm" data-user-action="suspended" data-target="${esc(p.id)}">Suspend</button>`
            : `<button class="btn btn-primary btn-sm" data-user-action="active" data-target="${esc(p.id)}">Reactivate</button>`}
        </div>
      </div>

      <div class="kpi-grid" style="grid-template-columns: repeat(3, 1fr);">
        <div class="card kpi-card"><div class="kpi-top">Total Posts</div><div class="kpi-value">${s.total}</div></div>
        <div class="card kpi-card"><div class="kpi-top">Active Posts</div><div class="kpi-value">${s.active}</div></div>
        <div class="card kpi-card"><div class="kpi-top">Sold Posts</div><div class="kpi-value">${s.sold}</div></div>
        <div class="card kpi-card"><div class="kpi-top">Pending Review</div><div class="kpi-value">${s.pending_review}</div></div>
        <div class="card kpi-card"><div class="kpi-top">Total Views</div><div class="kpi-value">${s.total_views}</div></div>
        <div class="card kpi-card"><div class="kpi-top">Favorites</div><div class="kpi-value">${s.total_favorites}</div></div>
      </div>

      <h4 style="margin:18px 0 8px;">All Posts by This User (${detail.listings.length})</h4>
      <div class="table-wrap card" style="padding:0;">
        <table>
          <thead><tr><th>Title</th><th>Price</th><th>Category</th><th>Status</th><th>Views</th></tr></thead>
          <tbody>
            ${detail.listings.length ? detail.listings.map((l) => `
              <tr>
                <td><strong>${esc(l.title)}</strong><div style="font-size:11px; color:var(--text-muted);">${fmtDate(l.created_at)}</div></td>
                <td>${rupees(l.price_paise)}</td>
                <td>${esc(l.category_name || '—')}</td>
                <td>${badge(l.status)}</td>
                <td>${l.views_count}</td>
              </tr>`).join('') : `<tr><td colspan="5" class="empty-state">No listings created by this user.</td></tr>`}
          </tbody>
        </table>
      </div>

      <h4 style="margin:18px 0 8px;">Reports (${detail.reports.length})</h4>
      <div class="card" style="padding:12px;">
        ${detail.reports.length ? detail.reports.map((r) => `<div style="padding:6px 0; border-bottom:1px solid var(--border-subtle);">${badge(r.status)} <strong>${esc(r.reason)}</strong> · ${fmtDate(r.created_at)}</div>`).join('') : `<div class="kpi-meta">No reports associated with this user.</div>`}
      </div>
    `);
  } catch (err) {
    openDrawer('Error', `<div class="empty-state">${esc(err.message)}</div>`);
  }
}

async function renderListings() {
  const listings = await api.listings('', 100);
  const q = state.globalQuery.toLowerCase();
  const filtered = q
    ? listings.filter((l) => [l.title, l.city, l.area, l.status, l.id].some((v) => String(v || '').toLowerCase().includes(q)))
    : listings;
  return `
    <div class="view-panel">
      <div class="page-header">
        <div><h1 class="page-title">Listings Management</h1><p class="page-subtitle">Approve, pause, or remove marketplace listings in real time.</p></div>
        <span class="badge badge-neutral">${filtered.length} listings</span>
      </div>
      <div class="card table-wrap">
        <table>
          <thead><tr><th>Title</th><th>Price</th><th>Location</th><th>Status</th><th>Created</th><th>Moderation</th></tr></thead>
          <tbody>
            ${filtered.length ? filtered.map((l) => `
              <tr>
                <td><strong>${esc(l.title)}</strong><div style="font-size:11px; color:var(--text-muted);">${esc(l.id.slice(0, 12))}…</div></td>
                <td>${rupees(l.price_paise)}</td>
                <td>${esc(l.area ? `${l.area}, ${l.city}` : l.city || '—')}</td>
                <td>${badge(l.status)}</td>
                <td>${fmtDate(l.created_at)}</td>
                <td style="display:flex; gap:6px;">
                  ${l.status !== 'active' ? `<button class="btn btn-sm btn-primary" data-mod-listing="${esc(l.id)}" data-status="active">Approve</button>` : ''}
                  ${l.status !== 'removed' ? `<button class="btn btn-sm btn-danger" data-mod-listing="${esc(l.id)}" data-status="removed">Remove</button>` : ''}
                </td>
              </tr>`).join('') : `<tr><td colspan="6" class="empty-state">No listings found.</td></tr>`}
          </tbody>
        </table>
      </div>
    </div>`;
}

async function renderCategories() {
  const categories = await api.categories();
  return `
    <div class="view-panel">
      <div class="page-header">
        <div><h1 class="page-title">Category Management</h1><p class="page-subtitle">Synced live with Flutter Android, iOS, and Web apps.</p></div>
      </div>
      <div class="card table-wrap">
        <table>
          <thead><tr><th>Order</th><th>Category</th><th>Slug</th><th>Subcategories</th><th>Popular</th></tr></thead>
          <tbody>
            ${categories.map((c) => `
              <tr>
                <td>${c.sort_order}</td>
                <td><strong>${esc(c.name)}</strong></td>
                <td><code>${esc(c.slug)}</code></td>
                <td>${(c.subcategories || []).length}</td>
                <td>${c.is_popular ? badge('active') : badge('neutral')}</td>
              </tr>`).join('')}
          </tbody>
        </table>
      </div>
    </div>`;
}

async function renderTransactions() {
  const payments = await api.payments(100);
  return `
    <div class="view-panel">
      <div class="page-header"><div><h1 class="page-title">Transactions & Payments</h1><p class="page-subtitle">Verified Razorpay ₹1 listing fee and ₹19 boost payments.</p></div></div>
      <div class="card table-wrap">
        <table>
          <thead><tr><th>Reference</th><th>Purpose</th><th>Amount</th><th>Status</th><th>Date</th></tr></thead>
          <tbody>
            ${payments.length ? payments.map((p) => `
              <tr>
                <td><code>${esc(p.transaction_ref)}</code></td>
                <td>${esc(String(p.purpose).replace(/_/g, ' '))}</td>
                <td><strong>${rupees(p.amount_paise)}</strong></td>
                <td>${badge(p.status)}</td>
                <td>${fmtDate(p.created_at)}</td>
              </tr>`).join('') : `<tr><td colspan="5" class="empty-state">No payment transactions yet.</td></tr>`}
          </tbody>
        </table>
      </div>
    </div>`;
}

async function renderReports() {
  const reports = await api.reports('open');
  return `
    <div class="view-panel">
      <div class="page-header"><div><h1 class="page-title">Reports & Moderation</h1><p class="page-subtitle">Active user and listing reports queue.</p></div></div>
      <div class="card table-wrap">
        <table>
          <thead><tr><th>Type</th><th>Reason</th><th>Status</th><th>Submitted</th></tr></thead>
          <tbody>
            ${reports.length ? reports.map((r) => `
              <tr>
                <td>${badge(r.target_type)}</td>
                <td><strong>${esc(r.reason)}</strong><div class="kpi-meta">${esc(r.details || '')}</div></td>
                <td>${badge(r.status)}</td>
                <td>${fmtDate(r.created_at)}</td>
              </tr>`).join('') : `<tr><td colspan="4" class="empty-state">No open reports. Clean queue!</td></tr>`}
          </tbody>
        </table>
      </div>
    </div>`;
}

async function renderSupabaseDB() {
  const [overview, tables] = await Promise.all([api.dbOverview(), api.dbTables()]);
  return `
    <div class="view-panel">
      <div class="page-header">
        <div><h1 class="page-title">Supabase Database</h1><p class="page-subtitle">Read-only schema & table explorer backed by live PostgreSQL catalog queries.</p></div>
        ${badge('healthy')}
      </div>
      <div class="kpi-grid">
        <div class="card kpi-card"><div class="kpi-top">Database Size</div><div class="kpi-value">${esc(overview.database_size)}</div><div class="kpi-meta">${esc(overview.database_name)}</div></div>
        <div class="card kpi-card"><div class="kpi-top">Public Tables</div><div class="kpi-value">${overview.table_count}</div><div class="kpi-meta">BASE TABLE count</div></div>
        <div class="card kpi-card"><div class="kpi-top">Active Connections</div><div class="kpi-value">${overview.active_connections}</div><div class="kpi-meta">${overview.total_connections} total pooled</div></div>
        <div class="card kpi-card"><div class="kpi-top">Latency</div><div class="kpi-value">${overview.pingMs} ms</div><div class="kpi-meta">Live round-trip</div></div>
      </div>
      <div class="card table-wrap">
        <div class="card-header"><h3 class="card-title">Database Tables Explorer</h3></div>
        <table>
          <thead><tr><th>Table Name</th><th>Approx Rows</th><th>Total Size</th><th>Action</th></tr></thead>
          <tbody>
            ${tables.map((t) => `
              <tr class="clickable" data-table="${esc(t.table_name)}">
                <td><code><strong>${esc(t.table_name)}</strong></code></td>
                <td>${Number(t.approx_rows).toLocaleString('en-IN')}</td>
                <td>${esc(t.total_size)}</td>
                <td><button class="btn btn-sm" data-table="${esc(t.table_name)}">Inspect</button></td>
              </tr>`).join('')}
          </tbody>
        </table>
      </div>
    </div>`;
}

async function openTableDrawer(tableName) {
  openDrawer(`Table: public.${tableName}`, `<div class="skeleton" style="height:220px;"></div>`);
  try {
    const info = await api.dbInspectTable(tableName, 25);
    openDrawer(`public.${tableName}`, `
      <h4 style="margin-top:0;">Columns (${info.columns.length})</h4>
      <div class="table-wrap card" style="padding:0; margin-bottom:16px;">
        <table>
          <thead><tr><th>Column</th><th>Type</th><th>Nullable</th></tr></thead>
          <tbody>${info.columns.map((c) => `<tr><td><code>${esc(c.column_name)}</code></td><td>${esc(c.data_type)}</td><td>${esc(c.is_nullable)}</td></tr>`).join('')}</tbody>
        </table>
      </div>
      <h4>Indexes (${info.indexes.length})</h4>
      <div class="card" style="padding:12px; margin-bottom:16px;">
        ${info.indexes.map((i) => `<div style="font-size:11.5px; margin-bottom:6px;"><code>${esc(i.indexname)}</code></div>`).join('')}
      </div>
      <h4>Sample Rows (max 25, read-only)</h4>
      <div class="card" style="padding:12px; overflow:auto;">
        <pre style="margin:0; font-size:11px;">${esc(JSON.stringify(info.rows, null, 2))}</pre>
      </div>
    `);
  } catch (err) {
    openDrawer('Error', `<div class="empty-state">${esc(err.message)}</div>`);
  }
}

async function renderSupabaseStorage() {
  const buckets = await api.storageBuckets();
  return `
    <div class="view-panel">
      <div class="page-header"><div><h1 class="page-title">Supabase Storage</h1><p class="page-subtitle">Manage live storage buckets and uploaded marketplace media.</p></div></div>
      <div class="kpi-grid">
        ${buckets.map((b) => `
          <div class="card kpi-card" style="cursor:pointer;" data-bucket="${esc(b.name)}">
            <div class="kpi-top"><span>${esc(b.name)}</span>${badge(b.public ? 'active' : 'neutral')}</div>
            <div style="font-weight:600;">${b.public ? 'Public Bucket' : 'Private Bucket (Signed URLs)'}</div>
            <div class="kpi-meta">Created ${fmtDate(b.created_at)}</div>
          </div>`).join('') || `<div class="card empty-state">No storage buckets found.</div>`}
      </div>
    </div>`;
}

async function renderAuditLogs() {
  const logs = await api.auditLogs(100, 0);
  return `
    <div class="view-panel">
      <div class="page-header"><div><h1 class="page-title">Activity & Audit Logs</h1><p class="page-subtitle">Immutable trail of privileged and administrative actions.</p></div></div>
      <div class="card table-wrap">
        <table>
          <thead><tr><th>Action</th><th>Resource</th><th>Actor</th><th>Role</th><th>Timestamp</th></tr></thead>
          <tbody>
            ${logs.length ? logs.map((l) => `
              <tr>
                <td><strong>${esc(l.action)}</strong></td>
                <td>${esc(l.resource_type)} <code>${esc(String(l.resource_id || '').slice(0, 12))}</code></td>
                <td><code>${esc(String(l.actor_id || '').slice(0, 12))}</code></td>
                <td>${badge(l.actor_role || 'system')}</td>
                <td>${fmtDate(l.created_at)}</td>
              </tr>`).join('') : `<tr><td colspan="5" class="empty-state">No audit logs recorded yet.</td></tr>`}
          </tbody>
        </table>
      </div>
    </div>`;
}

async function renderSettings() {
  const settings = await api.settings();
  return `
    <div class="view-panel">
      <div class="page-header"><div><h1 class="page-title">Platform Settings & Pricing</h1><p class="page-subtitle">Server-side authoritative configuration stored in <code>public.platform_settings</code>.</p></div></div>
      <div class="card table-wrap">
        <table>
          <thead><tr><th>Key</th><th>Value</th><th>Description</th><th>Updated</th></tr></thead>
          <tbody>
            ${settings.map((s) => `
              <tr>
                <td><code><strong>${esc(s.key)}</strong></code></td>
                <td><code>${esc(JSON.stringify(s.value))}</code></td>
                <td>${esc(s.description || '—')}</td>
                <td>${fmtDate(s.updated_at)}</td>
              </tr>`).join('')}
          </tbody>
        </table>
      </div>
    </div>`;
}

async function renderSystemHealth() {
  const health = await api.health();
  return `
    <div class="view-panel">
      <div class="page-header"><div><h1 class="page-title">System Health & Backend API</h1><p class="page-subtitle">Live status of the Render API service and Supabase PostgreSQL pool.</p></div></div>
      <div class="kpi-grid">
        <div class="card kpi-card"><div class="kpi-top">API Status</div><div class="kpi-value">${badge(health.status)}</div><div class="kpi-meta">${esc(getApiBase())}</div></div>
        <div class="card kpi-card"><div class="kpi-top">Database Pool</div><div class="kpi-value">${health.database?.connected ? 'Connected' : 'Down'}</div><div class="kpi-meta">Latency: ${health.database?.latencyMs ?? '—'} ms</div></div>
        <div class="card kpi-card"><div class="kpi-top">Uptime</div><div class="kpi-value">${Math.floor((health.uptimeSeconds || 0) / 60)}m</div><div class="kpi-meta">${health.uptimeSeconds || 0} seconds</div></div>
      </div>
    </div>`;
}

function renderUnavailable(title, note) {
  return `
    <div class="view-panel">
      <div class="page-header"><div><h1 class="page-title">${esc(title)}</h1><p class="page-subtitle">${esc(note)}</p></div></div>
      <div class="card empty-state">
        <strong>No dedicated backend metrics source connected yet.</strong><br>
        Rather than displaying artificial placeholder numbers, this panel shows real status once the corresponding event table or service is configured.
      </div>
    </div>`;
}

async function renderRoute(route) {
  state.route = route;
  window.location.hash = route;
  renderSidebar();
  const area = $('#contentArea');
  area.innerHTML = loadingSkeleton();

  try {
    let html = '';
    switch (route) {
      case 'dashboard': html = await renderDashboard(); break;
      case 'analytics':
      case 'revenue':
        html = await renderDashboard(); break;
      case 'users': html = await renderUsers(); break;
      case 'listings': html = await renderListings(); break;
      case 'categories': html = await renderCategories(); break;
      case 'transactions': html = await renderTransactions(); break;
      case 'reports': html = await renderReports(); break;
      case 'activity-logs': html = await renderAuditLogs(); break;
      case 'supabase-db': html = await renderSupabaseDB(); break;
      case 'supabase-storage': html = await renderSupabaseStorage(); break;
      case 'settings': html = await renderSettings(); break;
      case 'system-health':
      case 'backend-api':
        html = await renderSystemHealth(); break;
      default:
        html = renderUnavailable(
          NAV_GROUPS.flatMap((g) => g.items).find((i) => i.id === route)?.label || route,
          'Real-time backend module integration pending dedicated event tracking.',
        );
    }
    area.innerHTML = html;
  } catch (err) {
    area.innerHTML = errorCard(err);
  }
}

async function checkSystemStatus() {
  const apiLabel = $('#sidebarApiLabel');
  if (apiLabel) {
    try {
      apiLabel.textContent = new URL(getApiBase()).host;
    } catch {
      apiLabel.textContent = getApiBase();
    }
  }
  const loginDot = $('#loginStatusDot');
  const loginText = $('#loginStatusText');
  try {
    const h = await api.health();
    const ok = Boolean(h.database?.connected);
    $('#systemStatusDot').className = `status-dot ${ok ? 'ok' : 'err'}`;
    $('#systemStatusText').textContent = ok ? `API Online · ${h.database.latencyMs}ms` : 'DB Degraded';
    if (loginDot) loginDot.className = `status-dot ${ok ? 'ok' : 'err'}`;
    if (loginText) loginText.textContent = ok ? `Backend Online · ${h.database.latencyMs}ms` : 'Database Degraded';
  } catch {
    $('#systemStatusDot').className = 'status-dot err';
    $('#systemStatusText').textContent = 'API Offline';
    if (loginDot) loginDot.className = 'status-dot err';
    if (loginText) loginText.textContent = 'Backend Unreachable';
  }
}

function showLogin() {
  $('#loginOverlay').classList.remove('hidden');
  $('#apiBaseInput').value = getApiBase();
}

function hideLogin() {
  $('#loginOverlay').classList.add('hidden');
  const user = getStoredUser();
  const label = user?.email?.split('@')[0] || 'Admin';
  $('#adminNameChip').textContent = label;
  $('#adminAvatar').textContent = label[0].toUpperCase();
}

// Event Wiring
document.addEventListener('click', async (e) => {
  const navBtn = e.target.closest('[data-nav]');
  if (navBtn) {
    e.preventDefault();
    $('#sidebar').classList.remove('mobile-open');
    renderRoute(navBtn.dataset.nav);
    return;
  }

  const userTrigger = e.target.closest('[data-user-id]');
  if (userTrigger) {
    openUserDetailDrawer(userTrigger.dataset.userId);
    return;
  }

  const userAction = e.target.closest('[data-user-action]');
  if (userAction) {
    const target = userAction.dataset.target;
    const status = userAction.dataset.userAction;
    if (!confirm(`Change user status to "${status}"?`)) return;
    await api.updateUserStatus(target, status, `Updated via Super Admin UI`);
    toast(`User status updated to ${status}`);
    openUserDetailDrawer(target);
    return;
  }

  const modBtn = e.target.closest('[data-mod-listing]');
  if (modBtn) {
    const id = modBtn.dataset.modListing;
    const status = modBtn.dataset.status;
    if (!confirm(`Set listing status to "${status}"?`)) return;
    await api.moderateListing(id, status, `Moderated via Super Admin UI`);
    toast(`Listing marked ${status}`);
    renderRoute('listings');
    return;
  }

  const tableTrigger = e.target.closest('[data-table]');
  if (tableTrigger) {
    openTableDrawer(tableTrigger.dataset.table);
    return;
  }

  const bucketTrigger = e.target.closest('[data-bucket]');
  if (bucketTrigger) {
    const bucket = bucketTrigger.dataset.bucket;
    openDrawer(`Bucket: ${bucket}`, `<div class="skeleton" style="height:180px;"></div>`);
    try {
      const files = await api.storageFiles(bucket, 50);
      openDrawer(`Bucket: ${bucket} (${files.length} items)`, `
        <div class="table-wrap">
          <table>
            <thead><tr><th>Name</th><th>Updated</th><th>Action</th></tr></thead>
            <tbody>${files.length ? files.map((f) => `
              <tr>
                <td><code>${esc(f.name)}</code></td>
                <td>${fmtDate(f.updated_at || f.created_at)}</td>
                <td><button class="btn btn-sm btn-danger" data-del-file="${esc(f.name)}" data-del-bucket="${esc(bucket)}">Delete</button></td>
              </tr>`).join('') : `<tr><td colspan="3" class="empty-state">Bucket is empty.</td></tr>`}</tbody>
          </table>
        </div>`);
    } catch (err) {
      openDrawer('Error', `<div class="empty-state">${esc(err.message)}</div>`);
    }
    return;
  }

  const delFile = e.target.closest('[data-del-file]');
  if (delFile) {
    const bucket = delFile.dataset.delBucket;
    const path = delFile.dataset.delFile;
    if (!confirm(`Permanently delete ${bucket}/${path}?`)) return;
    await api.storageDeleteFile(bucket, path);
    toast('File deleted');
    closeDrawer();
    return;
  }

  if (e.target.id === 'refreshViewBtn') renderRoute(state.route);
  if (e.target.id === 'drawerBackdrop') closeDrawer();
});

$('#collapseSidebarBtn').addEventListener('click', () => {
  $('#appShell').classList.toggle('sidebar-collapsed');
});
$('#mobileMenuBtn').addEventListener('click', () => {
  $('#sidebar').classList.toggle('mobile-open');
});
$('#drawerCloseBtn').addEventListener('click', closeDrawer);
$('#logoutBtn').addEventListener('click', () => {
  if (!confirm('Sign out of ZellDaddy Super Admin?')) return;
  clearSession();
  showLogin();
});

let searchTimer;
$('#globalSearch').addEventListener('input', (e) => {
  clearTimeout(searchTimer);
  searchTimer = setTimeout(() => {
    state.globalQuery = e.target.value.trim();
    if (['users', 'listings'].includes(state.route)) renderRoute(state.route);
  }, 200);
});

// Keyboard shortcuts: Cmd/Ctrl+K to focus search, Esc to close drawer
document.addEventListener('keydown', (e) => {
  if ((e.metaKey || e.ctrlKey) && e.key.toLowerCase() === 'k') {
    e.preventDefault();
    $('#globalSearch')?.focus();
  } else if (e.key === 'Escape') {
    closeDrawer();
    $('#sidebar')?.classList.remove('mobile-open');
  }
});

// Login UI helpers
$('#togglePasswordBtn')?.addEventListener('click', () => {
  const input = $('#loginPassword');
  input.type = input.type === 'password' ? 'text' : 'password';
});
$('#toggleApiBtn')?.addEventListener('click', () => {
  const wrap = $('#apiFieldWrap');
  wrap.style.display = wrap.style.display === 'none' ? 'flex' : 'none';
});

$('#loginForm').addEventListener('submit', async (e) => {
  e.preventDefault();
  const errEl = $('#loginError');
  const btn = $('#loginBtn');
  errEl.style.display = 'none';
  btn.disabled = true;
  btn.textContent = 'Signing in…';
  setApiBase($('#apiBaseInput').value.trim());

  try {
    const data = await api.login($('#loginEmail').value.trim(), $('#loginPassword').value);
    saveSession(data.accessToken, data.user);
    const me = await api.me();
    const roles = me?.user?.roles || [];
    if (!roles.includes('super_admin') && !roles.includes('moderator')) {
      clearSession();
      throw new Error('Access denied: super_admin or moderator role required.');
    }
    saveSession(data.accessToken, { ...data.user, roles });
    hideLogin();
    checkSystemStatus();
    renderRoute(window.location.hash.replace('#', '') || 'dashboard');
  } catch (err) {
    errEl.textContent = err.message || 'Sign in failed';
    errEl.style.display = 'block';
  } finally {
    btn.disabled = false;
    btn.textContent = 'Sign In to Control Center';
  }
});

// Boot
checkSystemStatus();
if (getToken()) {
  hideLogin();
  renderRoute(window.location.hash.replace('#', '') || 'dashboard');
} else {
  renderSidebar();
  showLogin();
}
