const API = '/api/v1';
let token = localStorage.getItem('sl_token') || '';
let customers = [];
let currentPage = 1;

// ── UTILS ──────────────────────────────────────────────
const $ = id => document.getElementById(id);
const fmt = n => new Intl.NumberFormat('en-IN', { style: 'currency', currency: 'INR', maximumFractionDigits: 0 }).format(n);

function toast(msg, type = 'info') {
  const t = document.createElement('div');
  t.className = `toast ${type}`;
  const icons = { success: '✓', error: '✕', info: 'ℹ' };
  t.innerHTML = `<span>${icons[type]}</span><span>${msg}</span>`;
  $('toast-container').appendChild(t);
  setTimeout(() => t.remove(), 3500);
}

function showModal(title, bodyHTML, footerHTML = '') {
  $('modal-title').textContent = title;
  $('modal-body').innerHTML = bodyHTML;
  $('modal-footer').innerHTML = footerHTML;
  $('modal-overlay').classList.remove('hidden');
}

function closeModal() {
  $('modal-overlay').classList.add('hidden');
}

// ── API HELPER ─────────────────────────────────────────
async function api(method, path, body) {
  const opts = {
    method,
    headers: { 'Content-Type': 'application/json', ...(token ? { Authorization: `Bearer ${token}` } : {}) }
  };
  if (body) opts.body = JSON.stringify(body);
  let res;
  try {
    res = await fetch(API + path, opts);
  } catch (networkErr) {
    throw new Error('Cannot connect to server. Is the backend running on port 3000?');
  }
  let data;
  try {
    data = await res.json();
  } catch {
    throw new Error(`Server returned non-JSON response (status ${res.status})`);
  }
  if (!res.ok) throw new Error(data.message || `Request failed (${res.status})`);
  return data;
}

// ── AUTH ───────────────────────────────────────────────
async function login() {
  const email = $('login-email').value.trim();
  const pass  = $('login-password').value.trim();
  const errEl = $('login-error');
  errEl.classList.add('hidden');

  if (!email || !pass) {
    errEl.textContent = 'Please enter your email and password.';
    errEl.classList.remove('hidden');
    return;
  }

  const btn = $('login-btn');
  btn.disabled = true;
  btn.textContent = 'Signing in…';

  try {
    const res = await api('POST', '/auth/login', { email, password: pass });

    // Handle both { data: { token } } and { token } response shapes
    const jwt = res.data?.token || res.token;
    if (!jwt || typeof jwt !== 'string') {
      throw new Error('Server did not return a valid token. Check backend logs.');
    }

    token = jwt;
    localStorage.setItem('sl_token', token);
    $('login-overlay').classList.add('hidden');
    $('pages-container').style.display = 'block';
    toast('Welcome back, Admin! 🎉', 'success');
    loadDashboard();
  } catch (e) {
    errEl.textContent = e.message;
    errEl.classList.remove('hidden');
  } finally {
    btn.disabled = false;
    btn.textContent = 'Sign In';
  }
}

function logout() {
  localStorage.removeItem('sl_token');
  token = '';
  $('login-overlay').classList.remove('hidden');
  $('pages-container').style.display = 'none';
}

// ── NAVIGATION ─────────────────────────────────────────
function navigate(page) {
  document.querySelectorAll('.page').forEach(p => p.classList.remove('active'));
  document.querySelectorAll('.nav-item').forEach(n => n.classList.remove('active'));
  const pg = $('page-' + page);
  const nv = $('nav-' + page);
  if (pg) pg.classList.add('active');
  if (nv) nv.classList.add('active');
  const titles = { dashboard: 'Dashboard', customers: 'Customers', credit: 'Credit Profiles', loans: 'Loan Offers', emi: 'EMI Calculator' };
  $('page-title').textContent = titles[page] || page;
  if (page === 'dashboard') loadDashboard();
  if (page === 'customers') loadCustomers();
  if (page === 'credit' || page === 'loans') populateCustomerSelects();
}

// ── DASHBOARD ──────────────────────────────────────────
async function loadDashboard() {
  try {
    const res = await api('GET', '/customers?limit=5&page=1');
    const list = res.data?.customers || res.data || [];
    const total = res.data?.pagination?.total || list.length;
    $('stat-customers-val').textContent = total;
    const tbody = $('dash-customers-body');
    tbody.innerHTML = list.slice(0, 5).map(c => `
      <tr>
        <td>${c.name}</td>
        <td>${c.mobile}</td>
        <td>${scoreBadge(c.cibil_score)}</td>
        <td><span class="badge badge-green">Active</span></td>
      </tr>`).join('') || '<tr><td colspan="4" class="loading-cell">No customers</td></tr>';
  } catch (e) { $('dash-customers-body').innerHTML = `<tr><td colspan="4" class="loading-cell">${e.message}</td></tr>`; }

  $('stat-offers-val').textContent = '—';
  $('stat-gaps-val').textContent = '—';
  $('stat-active-val').textContent = '—';
  $('dash-offers-body').innerHTML = '<tr><td colspan="3" class="loading-cell">Select a customer to see offers</td></tr>';
}

function scoreBadge(score) {
  if (!score) return '<span class="badge badge-gray">N/A</span>';
  const cls = score >= 750 ? 'badge-green' : score >= 600 ? 'badge-orange' : 'badge-red';
  return `<span class="badge ${cls}">${score}</span>`;
}

// ── CUSTOMERS ──────────────────────────────────────────
async function loadCustomers(page = 1) {
  currentPage = page;
  const search = $('customer-search').value.trim();
  try {
    const res = await api('GET', `/customers?page=${page}&limit=10${search ? '&search=' + encodeURIComponent(search) : ''}`);
    const list = res.data?.customers || res.data || [];
    customers = list;
    const total = res.data?.pagination?.total || list.length;
    const pages = res.data?.pagination?.totalPages || 1;

    $('customers-body').innerHTML = list.map(c => `
      <tr>
        <td><span style="color:var(--text3);font-size:11px;">#${c.id}</span></td>
        <td style="font-weight:600;color:var(--text);">${c.name}</td>
        <td>${c.mobile}</td>
        <td><span style="font-family:monospace;font-size:12px;">${c.pan || '—'}</span></td>
        <td>${scoreBadge(c.cibil_score)}</td>
        <td>
          <button class="action-btn" onclick="openEditCustomer(${c.id})" title="Edit">✎</button>
          <button class="action-btn" onclick="openCreditScore(${c.id}, '${c.name.replace(/'/g, "\\'")}')" title="Update Score">📊</button>
          <button class="action-btn del" onclick="deleteCustomer(${c.id})" title="Delete">🗑</button>
        </td>
      </tr>`).join('') || '<tr><td colspan="6" class="loading-cell">No customers found</td></tr>';

    renderPagination(page, pages);
  } catch (e) {
    $('customers-body').innerHTML = `<tr><td colspan="6" class="loading-cell" style="color:var(--red);">${e.message}</td></tr>`;
  }
}

function renderPagination(current, total) {
  const el = $('customers-pagination');
  if (total <= 1) { el.innerHTML = ''; return; }
  let html = '';
  for (let i = 1; i <= total; i++) {
    html += `<button class="page-btn ${i === current ? 'active' : ''}" onclick="loadCustomers(${i})">${i}</button>`;
  }
  el.innerHTML = html;
}

function openAddCustomer() {
  showModal('Add New Customer', `
    <div class="form-group"><label class="form-label">Full Name</label><input id="m-name" class="form-input" placeholder="John Doe"/></div>
    <div class="form-group"><label class="form-label">Email</label><input id="m-email" class="form-input" type="email" placeholder="john@example.com"/></div>
    <div class="form-row">
      <div class="form-group"><label class="form-label">Mobile (10 digits)</label><input id="m-mobile" class="form-input" placeholder="9876543210" maxlength="10"/></div>
      <div class="form-group"><label class="form-label">PAN (e.g. ABCDE1234F)</label><input id="m-pan" class="form-input" placeholder="ABCDE1234F" style="text-transform:uppercase" maxlength="10"/></div>
    </div>`,
    `<button class="btn btn-secondary" onclick="closeModal()">Cancel</button>
     <button class="btn btn-primary" onclick="submitAddCustomer()">Add Customer</button>`
  );
}

async function submitAddCustomer() {
  const body = {
    name:   $('m-name').value.trim(),
    email:  $('m-email').value.trim(),
    mobile: $('m-mobile').value.trim(),
    pan:    $('m-pan').value.trim().toUpperCase()
  };
  try {
    await api('POST', '/customers', body);
    toast('Customer added!', 'success');
    closeModal();
    loadCustomers();
  } catch (e) { toast(e.message, 'error'); }
}

async function openEditCustomer(id) {
  const c = customers.find(x => x.id === id);
  if (!c) return;
  showModal('Edit Customer', `
    <div class="form-group"><label class="form-label">Full Name</label><input id="m-name" class="form-input" value="${c.name}"/></div>
    <div class="form-group"><label class="form-label">Email</label><input id="m-email" class="form-input" value="${c.email || ''}"/></div>
    <div class="form-row">
      <div class="form-group"><label class="form-label">Mobile</label><input id="m-mobile" class="form-input" value="${c.mobile}"/></div>
      <div class="form-group"><label class="form-label">PAN</label><input id="m-pan" class="form-input" value="${c.pan || ''}"/></div>
    </div>`,
    `<button class="btn btn-secondary" onclick="closeModal()">Cancel</button>
     <button class="btn btn-primary" onclick="submitEditCustomer(${id})">Save Changes</button>`
  );
}

async function submitEditCustomer(id) {
  const body = {
    name:   $('m-name').value.trim(),
    email:  $('m-email').value.trim(),
    mobile: $('m-mobile').value.trim(),
    pan:    $('m-pan').value.trim().toUpperCase()
  };
  try {
    await api('PUT', `/customers/${id}`, body);
    toast('Customer updated!', 'success');
    closeModal();
    loadCustomers();
  } catch (e) { toast(e.message, 'error'); }
}

async function deleteCustomer(id) {
  if (!confirm('Delete this customer? This cannot be undone.')) return;
  try {
    await api('DELETE', `/customers/${id}`);
    toast('Customer deleted', 'success');
    loadCustomers();
  } catch (e) { toast(e.message, 'error'); }
}

function openCreditScore(id, name) {
  showModal(`Update Credit Score — ${name}`, `
    <div class="form-group">
      <label class="form-label">CIBIL Score (300–900)</label>
      <input id="m-score" class="form-input" type="number" min="300" max="900" placeholder="e.g. 720"/>
    </div>`,
    `<button class="btn btn-secondary" onclick="closeModal()">Cancel</button>
     <button class="btn btn-primary" onclick="submitCreditScore(${id})">Update Score</button>`
  );
}

async function submitCreditScore(id) {
  const score = parseInt($('m-score').value);
  try {
    await api('POST', `/customers/${id}/credit-score`, { cibil_score: score });
    toast('Score updated!', 'success');
    closeModal();
    loadCustomers();
  } catch (e) { toast(e.message, 'error'); }
}

// ── CUSTOMER SELECTS ───────────────────────────────────
async function populateCustomerSelects() {
  try {
    const res = await api('GET', '/customers?limit=100');
    const list = res.data?.customers || res.data || [];
    const opts = list.map(c => `<option value="${c.id}">${c.name} (#${c.id})</option>`).join('');
    ['credit-customer-select', 'offer-customer-select'].forEach(id => {
      const el = $(id);
      if (el) el.innerHTML = '<option value="">— Select a customer —</option>' + opts;
    });
  } catch (e) { console.warn(e); }
}

// ── CREDIT PROFILE ─────────────────────────────────────
async function loadCreditProfile() {
  const id = $('credit-customer-select').value;
  if (!id) return toast('Please select a customer', 'error');
  const el = $('credit-profile-content');
  el.innerHTML = '<div class="empty-state"><div class="empty-icon">⏳</div><p>Loading...</p></div>';
  try {
    const [profile, summary] = await Promise.all([
      api('GET', `/customers/${id}/credit-profile`),
      api('GET', `/customers/${id}/improvement-summary`)
    ]);
    const p = profile.data || profile;
    const gaps = p.credit_gaps || [];
    const current = p.cibil_score || 0;
    const potential = Math.min(p.potential_score || current, 900);
    const pct = (current / 900) * 100;
    const color = current >= 750 ? '#10b981' : current >= 600 ? '#f59e0b' : '#ef4444';
    const circ = 2 * Math.PI * 54;
    const dash = circ - (pct / 100) * circ;

    const recs = summary.data?.recommendations || [];

    el.innerHTML = `
      <div class="profile-grid">
        <div class="card score-ring">
          <div class="ring-wrap">
            <svg class="ring-svg" width="140" height="140" viewBox="0 0 140 140">
              <circle class="ring-bg" cx="70" cy="70" r="54"/>
              <circle class="ring-fill" cx="70" cy="70" r="54"
                stroke="${color}"
                stroke-dasharray="${circ}"
                stroke-dashoffset="${dash}"/>
            </svg>
            <div class="ring-text">
              <div class="ring-score" style="color:${color};">${current || '—'}</div>
              <div class="ring-label">CIBIL Score</div>
            </div>
          </div>
          <div style="text-align:center;">
            <div style="font-size:12px;color:var(--text3);">Potential Score</div>
            <div style="font-size:20px;font-weight:700;color:var(--green);">${potential || '—'}</div>
          </div>
        </div>
        <div class="card">
          <div class="card-title" style="margin-bottom:12px;">Credit Gaps (${gaps.length})</div>
          ${gaps.length ? gaps.map(g => `
            <div class="gap-item">
              <div class="gap-dot ${g.resolved_at ? 'resolved' : ''}"></div>
              <div class="gap-info">
                <div class="gap-type">${g.gap_type}</div>
                <div class="gap-gain">+${g.estimated_score_gain} pts gain</div>
                <div class="gap-status">${g.resolved_at ? '✓ Resolved' : 'Open'}</div>
              </div>
            </div>`).join('') : '<p style="color:var(--text3);font-size:13px;">No credit gaps found.</p>'}
        </div>
      </div>
      ${recs.length ? `<div class="card" style="margin-top:16px;">
        <div class="card-title" style="margin-bottom:12px;">Improvement Recommendations</div>
        ${recs.map((r, i) => `<div style="display:flex;gap:12px;padding:10px 0;border-bottom:1px solid var(--border);">
          <span style="width:22px;height:22px;border-radius:50%;background:rgba(79,142,247,0.15);color:var(--primary);display:flex;align-items:center;justify-content:center;font-size:11px;font-weight:700;flex-shrink:0;">${i+1}</span>
          <div>
            <div style="font-size:13px;font-weight:600;color:var(--text);">${r.action || r}</div>
            ${r.impact ? `<div style="font-size:12px;color:var(--green);">+${r.impact} pts</div>` : ''}
          </div>
        </div>`).join('')}
      </div>` : ''}`;
  } catch (e) {
    el.innerHTML = `<div class="empty-state"><div class="empty-icon">⚠️</div><p style="color:var(--red);">${e.message}</p></div>`;
  }
}

// ── LOAN OFFERS ────────────────────────────────────────
async function loadOffers() {
  const id = $('offer-customer-select').value;
  if (!id) return toast('Please select a customer', 'error');
  const el = $('loans-content');
  el.innerHTML = '<div class="empty-state"><div class="empty-icon">⏳</div><p>Loading...</p></div>';
  try {
    const res = await api('GET', `/customers/${id}/offers`);
    const offers = res.data || [];
    if (!offers.length) {
      el.innerHTML = '<div class="empty-state"><div class="empty-icon">💰</div><p>No offers found for this customer.</p></div>';
      return;
    }
    const statusClass = { pending: 'badge-orange', active: 'badge-blue', disbursed: 'badge-green' };
    el.innerHTML = `<div class="offer-cards">${offers.map(o => `
      <div class="offer-card">
        <div class="offer-card-header">
          <div>
            <div class="offer-amount">${fmt(o.loan_amount)}</div>
            <div class="offer-rate">${o.interest_rate}% p.a.</div>
          </div>
          <span class="badge ${statusClass[o.status] || 'badge-gray'}">${o.status}</span>
        </div>
        <div class="offer-details">
          <div class="offer-row"><span>Tenure</span><span>${o.tenure_months} months</span></div>
          <div class="offer-row"><span>Min Score</span><span>${o.min_score_required}</span></div>
        </div>
        <div class="offer-actions">
          <button class="btn btn-sm btn-ghost" onclick="calcOfferEmi(${o.id})">EMI</button>
          ${o.status === 'pending' ? `<button class="btn btn-sm btn-secondary" onclick="updateOfferStatus(${o.id},'active')">Activate</button>` : ''}
          ${o.status === 'active' ? `<button class="btn btn-sm btn-primary" onclick="updateOfferStatus(${o.id},'disbursed')">Disburse</button>` : ''}
        </div>
      </div>`).join('')}</div>`;
  } catch (e) {
    el.innerHTML = `<div class="empty-state"><div class="empty-icon">⚠️</div><p style="color:var(--red);">${e.message}</p></div>`;
  }
}

async function updateOfferStatus(id, status) {
  try {
    await api('PATCH', `/offers/${id}/status`, { status });
    toast(`Offer ${status}!`, 'success');
    loadOffers();
  } catch (e) { toast(e.message, 'error'); }
}

async function calcOfferEmi(offerId) {
  try {
    const res = await api('GET', `/offers/${offerId}/emi`);
    const d = res.data || res;
    toast(`EMI: ${fmt(d.emi_amount || d.emi)} / month`, 'info');
  } catch (e) { toast(e.message, 'error'); }
}

function openCreateOffer() {
  const id = $('offer-customer-select').value;
  if (!id) return toast('Please select a customer first', 'error');
  showModal('Create Loan Offer', `
    <div class="form-group"><label class="form-label">Loan Amount (₹)</label><input id="m-amount" class="form-input" type="number" placeholder="500000"/></div>
    <div class="form-row">
      <div class="form-group"><label class="form-label">Annual Rate (%)</label><input id="m-rate" class="form-input" type="number" step="0.1" placeholder="10.5"/></div>
      <div class="form-group"><label class="form-label">Tenure (months)</label><input id="m-tenure" class="form-input" type="number" placeholder="24"/></div>
    </div>
    <div class="form-group"><label class="form-label">Min CIBIL Score Required</label><input id="m-minscore" class="form-input" type="number" placeholder="650"/></div>`,
    `<button class="btn btn-secondary" onclick="closeModal()">Cancel</button>
     <button class="btn btn-primary" onclick="submitCreateOffer(${id})">Create Offer</button>`
  );
}

async function submitCreateOffer(customerId) {
  const body = {
    loan_amount:       parseFloat($('m-amount').value),
    interest_rate:     parseFloat($('m-rate').value),
    tenure_months:     parseInt($('m-tenure').value),
    min_score_required: parseInt($('m-minscore').value)
  };
  try {
    await api('POST', `/customers/${customerId}/offers`, body);
    toast('Offer created!', 'success');
    closeModal();
    loadOffers();
  } catch (e) { toast(e.message, 'error'); }
}

// ── EMI CALCULATOR ─────────────────────────────────────
function calcEmi() {
  const P = parseFloat($('emi-principal').value);
  const annualRate = parseFloat($('emi-rate').value);
  const n = parseInt($('emi-tenure').value);
  if (!P || !annualRate || !n) return toast('Please fill all fields', 'error');
  const r = annualRate / 12 / 100;
  const emi = (P * r * Math.pow(1 + r, n)) / (Math.pow(1 + r, n) - 1);
  const total = emi * n;
  const interest = total - P;

  $('emi-result-content').innerHTML = `
    <div class="emi-result-item emi-highlight">
      <div class="emi-result-label">Monthly EMI</div>
      <div class="emi-result-value">${fmt(emi)}</div>
    </div>
    <div class="emi-result-item">
      <div class="emi-result-label">Principal Amount</div>
      <div class="emi-result-value">${fmt(P)}</div>
    </div>
    <div class="emi-result-item">
      <div class="emi-result-label">Total Interest</div>
      <div class="emi-result-value" style="color:var(--orange);">${fmt(interest)}</div>
    </div>
    <div class="emi-result-item">
      <div class="emi-result-label">Total Payment</div>
      <div class="emi-result-value" style="color:var(--green);">${fmt(total)}</div>
    </div>
    <div class="emi-result-item">
      <div class="emi-result-label">Tenure</div>
      <div class="emi-result-value">${n} months (${(n/12).toFixed(1)} yrs)</div>
    </div>`;
}

// ── EVENTS ─────────────────────────────────────────────
document.addEventListener('DOMContentLoaded', () => {
  // Login
  $('login-btn').addEventListener('click', login);
  ['login-email', 'login-password'].forEach(id => {
    $(id).addEventListener('keydown', e => { if (e.key === 'Enter') login(); });
  });

  // Auto-login if valid token exists in localStorage
  if (token) {
    $('login-overlay').classList.add('hidden');
    $('pages-container').style.display = 'block';
    loadDashboard();
  }

  // Nav
  document.querySelectorAll('.nav-item').forEach(el => {
    el.addEventListener('click', e => {
      e.preventDefault();
      navigate(el.dataset.page);
      if (window.innerWidth <= 768) $('sidebar').classList.remove('open');
    });
  });

  document.querySelectorAll('[data-page]').forEach(el => {
    el.addEventListener('click', () => navigate(el.dataset.page));
  });

  // Topbar
  $('logout-btn').addEventListener('click', logout);
  $('refresh-btn').addEventListener('click', () => navigate(document.querySelector('.nav-item.active')?.dataset.page || 'dashboard'));
  $('menu-toggle').addEventListener('click', () => $('sidebar').classList.toggle('open'));

  // Customers
  $('add-customer-btn').addEventListener('click', openAddCustomer);
  $('customer-search').addEventListener('input', () => loadCustomers(1));

  // Credit
  $('load-profile-btn').addEventListener('click', loadCreditProfile);

  // Loans
  $('load-offers-btn').addEventListener('click', loadOffers);
  $('create-offer-btn').addEventListener('click', openCreateOffer);

  // EMI
  $('calc-emi-btn').addEventListener('click', calcEmi);

  // Modal
  $('modal-close').addEventListener('click', closeModal);
  $('modal-overlay').addEventListener('click', e => { if (e.target === $('modal-overlay')) closeModal(); });
});
