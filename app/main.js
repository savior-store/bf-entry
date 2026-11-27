import { deals, getDiscount, getSignalLabel, getSignalClass } from './data.js';

const grid = document.getElementById('deals-grid');
const searchInput = document.getElementById('search');
const categorySelect = document.getElementById('category');
const storeSelect = document.getElementById('store');
const signalSelect = document.getElementById('signal');
const sortSelect = document.getElementById('sort');
const countEl = document.getElementById('deal-count');
const lastUpdatedEl = document.getElementById('last-updated');

let filteredDeals = [...deals];

function renderDeals() {
  grid.innerHTML = '';
  if (filteredDeals.length === 0) {
    grid.innerHTML = `
      <div class="empty-state">
        <svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.5">
          <circle cx="11" cy="11" r="8"/>
          <path d="M21 21l-4.35-4.35"/>
        </svg>
        <p>No deals match your filters.</p>
      </div>
    `;
    return;
  }
  
  filteredDeals.forEach(deal => {
    const discount = getDiscount(deal);
    const signalLabel = getSignalLabel(deal.signal);
    const signalClass = getSignalClass(deal.signal);
    const checkedDate = new Date(deal.checked).toLocaleDateString('en-US', { month: 'short', day: 'numeric', hour: '2-digit', minute: '2-digit' });
    
    const card = document.createElement('article');
    card.className = 'deal-card';
    card.innerHTML = `
      <div class="deal-header">
        <h2 class="deal-title">${escapeHtml(deal.title)}</h2>
        <span class="deal-signal ${signalClass}">${signalLabel}</span>
      </div>
      <div class="deal-meta">
        <span>🏷️ ${escapeHtml(deal.category)}</span>
        <span>🏪 ${escapeHtml(deal.store)}</span>
        <span>⏰ ${checkedDate}</span>
      </div>
      <div class="deal-prices">
        <span class="deal-price">$${deal.price.toFixed(2)}</span>
        <span class="deal-was">$${deal.was.toFixed(2)}</span>
        <span class="deal-discount">${discount}% OFF</span>
      </div>
      <div class="deal-footer">
        <span class="deal-store">From <strong>${escapeHtml(deal.store)}</strong></span>
        <a href="${escapeHtml(deal.url)}" target="_blank" rel="noopener noreferrer" class="deal-link">
          <svg width="16" height="16" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2">
            <path d="M18 13v6a2 2 0 0 1-2 2H5a2 2 0 0 1-2-2V8a2 2 0 0 1 2-2h6"/>
            <polyline points="15 3 21 3 21 9"/>
            <line x1="10" y1="14" x2="21" y2="3"/>
          </svg>
          View Deal
        </a>
      </div>
      <p class="deal-checked">Checked ${checkedDate} • Source: ${escapeHtml(deal.source)}</p>
    `;
    grid.appendChild(card);
  });
}

function escapeHtml(text) {
  const div = document.createElement('div');
  div.textContent = text;
  return div.innerHTML;
}

function applyFilters() {
  const search = searchInput.value.toLowerCase().trim();
  const category = categorySelect.value;
  const store = storeSelect.value;
  const signal = signalSelect.value;
  
  filteredDeals = deals.filter(deal => {
    if (search) {
      const haystack = `${deal.title} ${deal.store} ${deal.category} ${deal.source}`.toLowerCase();
      if (!haystack.includes(search)) return false;
    }
    if (category && deal.category !== category) return false;
    if (store && deal.store !== store) return false;
    if (signal && deal.signal !== signal) return false;
    return true;
  });
  
  applySort();
  renderDeals();
  countEl.textContent = filteredDeals.length;
}

function applySort() {
  const sortBy = sortSelect.value;
  switch (sortBy) {
    case 'discount-desc':
      filteredDeals.sort((a, b) => getDiscount(b) - getDiscount(a));
      break;
    case 'price-asc':
      filteredDeals.sort((a, b) => a.price - b.price);
      break;
    case 'price-desc':
      filteredDeals.sort((a, b) => b.price - a.price);
      break;
    case 'signal-priority':
      const signalOrder = { 'true-low': 0, 'strong-price': 1, 'routine-sale': 2, 'inflated': 3 };
      filteredDeals.sort((a, b) => {
        const sa = signalOrder[a.signal] ?? 99;
        const sb = signalOrder[b.signal] ?? 99;
        if (sa !== sb) return sa - sb;
        return getDiscount(b) - getDiscount(a);
      });
      break;
  }
}

function populateFilters() {
  const categories = [...new Set(deals.map(d => d.category))].sort();
  const stores = [...new Set(deals.map(d => d.store))].sort();
  const signals = [...new Set(deals.map(d => d.signal))].sort();
  
  categories.forEach(c => {
    const opt = document.createElement('option');
    opt.value = c;
    opt.textContent = c;
    categorySelect.appendChild(opt);
  });
  
  stores.forEach(s => {
    const opt = document.createElement('option');
    opt.value = s;
    opt.textContent = s;
    storeSelect.appendChild(opt);
  });
  
  signals.forEach(s => {
    const opt = document.createElement('option');
    opt.value = s;
    opt.textContent = getSignalLabel(s);
    signalSelect.appendChild(opt);
  });
}

function updateLastUpdated() {
  const dates = deals.map(d => new Date(d.checked));
  const latest = new Date(Math.max(...dates));
  lastUpdatedEl.textContent = latest.toLocaleDateString('en-US', { 
    weekday: 'long', year: 'numeric', month: 'long', day: 'numeric' 
  });
}

searchInput.addEventListener('input', applyFilters);
categorySelect.addEventListener('change', applyFilters);
storeSelect.addEventListener('change', applyFilters);
signalSelect.addEventListener('change', applyFilters);
sortSelect.addEventListener('change', applyFilters);

populateFilters();
updateLastUpdated();
applyFilters();