function esc(str) {
  return String(str ?? '').replace(/[&<>"']/g, m => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;', "'": '&#39;' }[m]));
}

// 1. Hub Tab Navigation (Supports #da, #datable, #fixation, #pension, #matrix, #suffix)
const validTabs = ['da', 'datable', 'fixation', 'pension', 'matrix', 'suffix'];
function switchTab(tab) {
  const target = validTabs.includes(tab) ? tab : 'da';
  document.querySelectorAll('#hubTabs .hub-tab').forEach(btn => {
    btn.classList.toggle('active', btn.dataset.tab === target);
  });
  validTabs.forEach(t => {
    const pane = document.getElementById('pane-' + t);
    if (pane) pane.classList.toggle('active', t === target);
  });
  if (window.location.hash !== '#' + target) {
    history.replaceState(null, '', '#' + target);
  }
}
window.addEventListener('hashchange', () => {
  switchTab((window.location.hash || '#da').replace('#', ''));
});

// 2. Official 6th CPC (2006–2015, Informative) & 7th CPC (2016–2026) DA History + Future data.json Merge
let daHistory = [
  // 6th Central Pay Commission (01 Jan 2006 – 01 Jul 2015 • Informative Reference)
  { from: '2006-01-01', cpc: '6th', rate: 0,   change: 'Base', note: '6th CPC starts' },
  { from: '2006-07-01', cpc: '6th', rate: 2,   change: '+2%' },
  { from: '2007-01-01', cpc: '6th', rate: 6,   change: '+4%' },
  { from: '2007-07-01', cpc: '6th', rate: 9,   change: '+3%' },
  { from: '2008-01-01', cpc: '6th', rate: 12,  change: '+3%' },
  { from: '2008-07-01', cpc: '6th', rate: 16,  change: '+4%' },
  { from: '2009-01-01', cpc: '6th', rate: 22,  change: '+6%' },
  { from: '2009-07-01', cpc: '6th', rate: 27,  change: '+5%' },
  { from: '2010-01-01', cpc: '6th', rate: 35,  change: '+8%' },
  { from: '2010-07-01', cpc: '6th', rate: 45,  change: '+10%' },
  { from: '2011-01-01', cpc: '6th', rate: 51,  change: '+6%' },
  { from: '2011-07-01', cpc: '6th', rate: 58,  change: '+7%' },
  { from: '2012-01-01', cpc: '6th', rate: 65,  change: '+7%' },
  { from: '2012-07-01', cpc: '6th', rate: 72,  change: '+7%' },
  { from: '2013-01-01', cpc: '6th', rate: 80,  change: '+8%' },
  { from: '2013-07-01', cpc: '6th', rate: 90,  change: '+10%' },
  { from: '2014-01-01', cpc: '6th', rate: 100, change: '+10%' },
  { from: '2014-07-01', cpc: '6th', rate: 107, change: '+7%' },
  { from: '2015-01-01', cpc: '6th', rate: 113, change: '+6%' },
  { from: '2015-07-01', cpc: '6th', rate: 119, change: '+6%', note: '6th CPC reached 125% on 01 Jan 2016' },
  // 7th Central Pay Commission (01 Jan 2016 – 01 Jul 2026)
  { from: '2016-01-01', cpc: '7th', rate: 0,   change: 'Base', note: '7th CPC starts (6th CPC 125% merged)' },
  { from: '2016-07-01', cpc: '7th', rate: 2,   change: '+2%' },
  { from: '2017-01-01', cpc: '7th', rate: 4,   change: '+2%' },
  { from: '2017-07-01', cpc: '7th', rate: 5,   change: '+1%' },
  { from: '2018-01-01', cpc: '7th', rate: 7,   change: '+2%' },
  { from: '2018-07-01', cpc: '7th', rate: 9,   change: '+2%' },
  { from: '2019-01-01', cpc: '7th', rate: 12,  change: '+3%' },
  { from: '2019-07-01', cpc: '7th', rate: 17,  change: '+5%' },
  { from: '2020-01-01', cpc: '7th', rate: 17,  change: 'Frozen', note: 'COVID freeze (paid 17%)' },
  { from: '2020-07-01', cpc: '7th', rate: 17,  change: 'Frozen', note: 'COVID freeze (paid 17%)' },
  { from: '2021-01-01', cpc: '7th', rate: 17,  change: 'Frozen', note: 'COVID freeze (paid 17%)' },
  { from: '2021-07-01', cpc: '7th', rate: 31,  change: '+14%', note: 'Restored 28% + 3%' },
  { from: '2022-01-01', cpc: '7th', rate: 34,  change: '+3%' },
  { from: '2022-07-01', cpc: '7th', rate: 38,  change: '+4%' },
  { from: '2023-01-01', cpc: '7th', rate: 42,  change: '+4%' },
  { from: '2023-07-01', cpc: '7th', rate: 46,  change: '+4%' },
  { from: '2024-01-01', cpc: '7th', rate: 50,  change: '+4%' },
  { from: '2024-07-01', cpc: '7th', rate: 53,  change: '+3%' },
  { from: '2025-01-01', cpc: '7th', rate: 55,  change: '+2%' },
  { from: '2025-07-01', cpc: '7th', rate: 58,  change: '+3%' },
  { from: '2026-01-01', cpc: '7th', rate: 60,  change: '+2%' },
  { from: '2026-07-01', cpc: '7th', rate: 63,  change: '+3%', note: 'Latest notified' }
];

function getTodayISO() {
  const now = new Date();
  const y = now.getFullYear();
  const m = String(now.getMonth() + 1).padStart(2, '0');
  const d = String(now.getDate()).padStart(2, '0');
  return `${y}-${m}-${d}`;
}

function fmtIsoDate(iso) {
  if (!iso || !/^\d{4}-\d{2}-\d{2}$/.test(iso)) return iso || '';
  const [y, m, d] = iso.split('-');
  const months = ['Jan', 'Feb', 'Mar', 'Apr', 'May', 'Jun', 'Jul', 'Aug', 'Sep', 'Oct', 'Nov', 'Dec'];
  return `${d} ${months[Number(m) - 1] || m} ${y}`;
}

function lookupDaSlab(isoDate) {
  const target = isoDate || getTodayISO();
  const sorted = [...daHistory].sort((a, b) => a.from.localeCompare(b.from));
  if (!sorted.length || target < sorted[0].from) return null;
  for (let i = sorted.length - 1; i >= 0; i--) {
    if (sorted[i].from <= target) return sorted[i];
  }
  return null;
}

// 3. Render Official 6th & 7th CPC DA History Table (2006–2026)
function renderDaTable() {
  const tbody = document.getElementById('daTableBody');
  if (!tbody) return;
  const desc = [...daHistory].sort((a, b) => b.from.localeCompare(a.from));
  let shown6thDivider = false;
  let rowsHtml = '';
  desc.forEach((s, idx) => {
    const cpcLabel = s.cpc || (s.from < '2016-01-01' ? '6th' : '7th');
    if (cpcLabel === '6th' && !shown6thDivider) {
      shown6thDivider = true;
      rowsHtml += `<tr style="background:#FEF3C7;">
        <td colspan="5" style="font-weight:800; color:#92400E; font-size:11px; padding:6px;">📘 6th Pay Commission DA Rates (01 Jan 2006 – 01 Jul 2015 • Informative Reference)</td>
      </tr>`;
    }
    const badgeCls = s.change === 'Frozen' ? 'dn' : (String(s.change || '').startsWith('+') ? 'up' : '');
    const noteTxt = s.note ? ` <span class="small-muted">(${esc(s.note)})</span>` : '';
    const cpcBg = cpcLabel === '6th' ? '#FEF3C7' : '#DBEAFE';
    const cpcCol = cpcLabel === '6th' ? '#92400E' : '#1E40AF';
    rowsHtml += `<tr>
      <td style="white-space:nowrap;">${idx === 0 ? '<strong>' + esc(fmtIsoDate(s.from)) + '</strong>' : esc(fmtIsoDate(s.from))}</td>
      <td><span style="background:${cpcBg}; color:${cpcCol}; padding:1px 5px; border-radius:4px; font-size:9.5px; font-weight:800; white-space:nowrap;">${esc(cpcLabel)} CPC</span></td>
      <td><strong>${esc(s.rate)}%</strong></td>
      <td><span class="${badgeCls}">${esc(s.change || '')}</span>${noteTxt}</td>
      <td><button type="button" class="use-btn" onclick="useDaDate('${esc(s.from)}')">Use</button></td>
    </tr>`;
  });
  tbody.innerHTML = rowsHtml;
}

function useDaDate(isoDate) {
  document.getElementById('dDate').value = isoDate;
  onDaDateChange();
  switchTab('da');
  window.scrollTo({ top: 0, behavior: 'smooth' });
}

// 4. Date & Category Handlers
function onDaDateChange() {
  const dateEl = document.getElementById('dDate');
  const rateEl = document.getElementById('dRate');
  const hintEl = document.getElementById('dDateHint');
  const val = dateEl.value || getTodayISO();
  if (!dateEl.value) dateEl.value = val;

  const slab = lookupDaSlab(val);
  if (slab) {
    const cpcLabel = slab.cpc || (slab.from < '2016-01-01' ? '6th' : '7th');
    rateEl.value = slab.rate;
    if (cpcLabel === '6th') {
      hintEl.style.color = '#B45309';
      hintEl.innerText = `📘 6th CPC Informative Slab (${fmtIsoDate(slab.from)}): ${slab.rate}% DA • Note: 6th CPC Basic+GP & TPTA rules differed from 7th CPC.`;
    } else {
      hintEl.style.color = slab.change === 'Frozen' ? '#B45309' : '#047857';
      hintEl.innerText = `✅ 7th CPC Slab: ${fmtIsoDate(slab.from)} • ${slab.rate}% DA${slab.note ? ' (' + slab.note + ')' : ''}`;
    }
  } else {
    hintEl.style.color = '#B45309';
    hintEl.innerText = '⚠️ Date is before 6th CPC (01 Jan 2006). Enter applicable 5th CPC DA % manually.';
  }
  calcDA();
}

function onDaRateManual() {
  const rate = Math.max(0, Number(document.getElementById('dRate').value) || 0);
  const hintEl = document.getElementById('dDateHint');
  hintEl.style.color = '#1D4ED8';
  hintEl.innerText = `✏️ Custom DA override (${rate}%) — change date or tap Today to restore notified rate.`;
  calcDA();
}

function resetDaDate() {
  document.getElementById('dDate').value = getTodayISO();
  onDaDateChange();
}

function onDaCatChange() {
  const cat = document.getElementById('dCat').value;
  const levelEl = document.getElementById('dLevel');
  if (cat === 'army_jco') levelEl.value = '3_8';
  else if (cat === 'army_off' || cat === 'army_mns') levelEl.value = '9_13a';
  else if (cat === 'army_majgen') levelEl.value = '14_norm';
  calcDA();
}

// 5. Core Smart DA + MSP + TPTA Calculation
function calcDA() {
  const calcDate = document.getElementById('dDate').value || getTodayISO();
  const cat = document.getElementById('dCat').value;
  const level = document.getElementById('dLevel').value;
  const basic = Math.max(0, Number(document.getElementById('dBasic').value) || 0);
  const npa = Math.max(0, Number(document.getElementById('dNpa').value) || 0);
  const city = document.getElementById('dCity').value;
  const isDis = document.getElementById('dDis').checked;
  const rate = Math.max(0, Number(document.getElementById('dRate').value) || 0);

  const mspMap = { civ: 0, army_off: 15500, army_mns: 10800, army_jco: 5200, army_majgen: 0 };
  const msp = mspMap[cat] || 0;

  let baseTpta = 0;
  let tptaNote = '';
  if (city === 'none') {
    baseTpta = 0;
    tptaNote = 'Not Applicable';
  } else if (level === '14_car') {
    baseTpta = 15750;
    tptaNote = 'In lieu of Staff Car';
  } else {
    const isHigher = city === 'tpta';
    if (level === '14_norm' || level === '9_13a') {
      baseTpta = isHigher ? 7200 : 3600;
    } else if (level === '3_8') {
      baseTpta = isHigher ? 3600 : 1800;
    } else if (level === '1_2') {
      baseTpta = basic >= 24200 ? (isHigher ? 3600 : 1800) : (isHigher ? 1350 : 900);
    }
    tptaNote = isHigher ? 'Higher TPTA City' : 'Other Y/Z City';
    if (isDis && baseTpta > 0) {
      baseTpta = Math.max(baseTpta * 2, 2250);
      tptaNote += ' • 2× Disability';
    }
  }

  const payBase = basic + msp + npa;
  const daOnPay = Math.round(payBase * rate / 100);
  const daOnTpta = Math.round(baseTpta * rate / 100);
  const totalTpta = baseTpta + daOnTpta;
  const totalDa = daOnPay + daOnTpta;
  const grandTotal = payBase + totalTpta + daOnPay;

  let warnHtml = '';
  if (cat === 'army_off' && (level === '14_car' || level === '14_norm')) {
    warnHtml = '<div class="warn-strip">⚠️ Note: Level 14+ (Maj Gen &amp; above) does not carry MSP—switch Rank dropdown if applicable.</div>';
  } else if (cat === 'army_jco' && (level === '9_13a' || level === '14_norm' || level === '14_car')) {
    warnHtml = '<div class="warn-strip">⚠️ Note: JCO / OR ranks normally fall in Levels 3–8 (or Honorary Lt/Capt in Level 10/10B). Please verify Pay Level.</div>';
  }

  const baseParts = ['Basic'];
  if (msp > 0) baseParts.push('MSP');
  if (npa > 0) baseParts.push('NPA');

  document.getElementById('daRes').innerHTML = warnHtml +
    `<div class="res-row" style="color:#1E40AF; font-weight:700;"><span>As on Date</span><span>${esc(fmtIsoDate(calcDate))} (DA @ ${rate}%)</span></div>` +
    `<div class="res-row"><span>DA Pay Base (${baseParts.join(' + ')})</span><span>₹${payBase.toLocaleString('en-IN')}</span></div>` +
    (msp > 0 ? `<div class="res-row"><span>↳ Included MSP</span><span>₹${msp.toLocaleString('en-IN')}</span></div>` : '') +
    `<div class="res-row"><span>DA @ ${rate}% on ${baseParts.join(' + ')}</span><span><strong>₹${daOnPay.toLocaleString('en-IN')}</strong></span></div>` +
    `<div class="res-row"><span>Base TPTA (${tptaNote})</span><span>₹${baseTpta.toLocaleString('en-IN')}</span></div>` +
    `<div class="res-row"><span>DA @ ${rate}% on TPTA</span><span><strong>₹${daOnTpta.toLocaleString('en-IN')}</strong></span></div>` +
    `<div class="res-row"><span>Total TPTA (Base + DA)</span><span>₹${totalTpta.toLocaleString('en-IN')}</span></div>` +
    `<div class="res-row" style="color:#065F46; font-weight:800;"><span>Total Dearness Allowance (DA)</span><span>₹${totalDa.toLocaleString('en-IN')}</span></div>` +
    `<div class="res-row"><span>Combined (${baseParts.join(' + ')} + TPTA + DA)</span><span>₹${grandTotal.toLocaleString('en-IN')}</span></div>`;
}

// 6. Sync Live Config (Future DA Hikes, WhatsApp & UPI) from data.json
async function loadCalcConfig() {
  try {
    let res = await fetch('./data.json?t=' + Date.now()).catch(() => fetch('./data.json'));
    if (!res || !res.ok) return;
    const d = await res.json();

    if (Array.isArray(d.daHistory) && d.daHistory.length) {
      const byDate = new Map(daHistory.map(item => [item.from, item]));
      d.daHistory.forEach(item => {
        if (item && item.from && item.rate !== undefined) {
          byDate.set(item.from, { from: item.from, cpc: item.cpc || (item.from < '2016-01-01' ? '6th' : '7th'), rate: Number(item.rate), change: item.change || '', note: item.note || '' });
        }
      });
      daHistory = Array.from(byDate.values()).sort((a, b) => a.from.localeCompare(b.from));
      renderDaTable();
      onDaDateChange();
    }

    const latestSlab = lookupDaSlab(getTodayISO());
    const liveDa = (d.daRate && !isNaN(Number(d.daRate))) ? Number(d.daRate) : (latestSlab ? latestSlab.rate : 63);
    const fDa = document.getElementById('fDa');
    const penDa = document.getElementById('penDa');
    if (fDa) { fDa.value = liveDa; if (window.calcFixation) window.calcFixation(); }
    if (penDa) { penDa.value = liveDa; if (window.calcPension) window.calcPension(); }

    const waNum = String(d.whatsappNumber || '').replace(/\D/g, '');
    if (waNum.length >= 10) {
      const waBtn = document.getElementById('calcWaBtn');
      if (waBtn) waBtn.href = `https://wa.me/${waNum}?text=${encodeURIComponent('Hi ArthaNiti, your Calculators were very helpful!')}`;
    }
    if (d.upiId) {
      const upiEl = document.getElementById('calcUpiText');
      if (upiEl) upiEl.innerText = d.upiId;
    }
  } catch (err) {
    console.warn('data.json sync warning:', err);
  }
}

function copyCalcUpi() {
  const upi = document.getElementById('calcUpiText').innerText;
  navigator.clipboard?.writeText(upi);
  alert('UPI ID copied: ' + upi + '\nOpen GPay, PhonePe, Paytm or BHIM to send your ₹1 token.');
}

// Initialize Hub
renderDaTable();
resetDaDate();
switchTab((window.location.hash || '#da').replace('#', ''));
loadCalcConfig();
/* END OF CALC-DA.JS */
