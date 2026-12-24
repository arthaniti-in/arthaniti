function esc(str) {
  return String(str ?? '').replace(/[&<>"']/g, m => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;', "'": '&#39;' }[m]));
}

// 1. Service Worker & Install App
if ('serviceWorker' in navigator) {
  navigator.serviceWorker.register('./sw.js').catch(() => {});
}
let deferredPrompt = null;
window.addEventListener('beforeinstallprompt', (e) => {
  e.preventDefault();
  deferredPrompt = e;
});
document.getElementById('installBtn').addEventListener('click', async () => {
  if (deferredPrompt) {
    deferredPrompt.prompt();
    await deferredPrompt.userChoice;
    deferredPrompt = null;
  } else {
    alert('To install ArthaNiti:\n• Android Chrome: Tap 3 dots (⋮) → Add to Home screen / Install app.\n• iPhone Safari: Tap Share → Add to Home Screen.');
  }
});

// 2. Quick Jump Filter
function filterSec(id, btn) {
  document.querySelectorAll('#quickBar .pill').forEach(p => p.classList.remove('active'));
  if (btn) btn.classList.add('active');
  ['sec-cpc', 'sec-geo', 'sec-mkt', 'sec-exam', 'sec-store'].forEach(s => {
    const el = document.getElementById(s);
    if (id === 'all' || s === id) el.classList.remove('hidden');
    else el.classList.add('hidden');
  });
}

// 3. OM Search
function filterOM() {
  const q = document.getElementById('omSearch').value.toLowerCase();
  document.querySelectorAll('#omList .pinned-om').forEach(el => {
    const txt = ((el.dataset.key || '') + ' ' + el.innerText).toLowerCase();
    el.style.display = txt.includes(q) ? '' : 'none';
  });
}

// 4. 5s Auto-Flipper: Pay on Promotion vs DA Calculator
let calcIdx = 0;
const calcCards = [
  { tag: 'CALCULATOR 1/2', title: '📈 Pay on Promotion Calc', sub: 'Fixation on promotion (Excl. TPTL)', modal: 'promoModal' },
  { tag: 'CALCULATOR 2/2', title: '🧮 DA Calc (Basic & TA)', sub: 'Input Basic, TA & DA % elements', modal: 'daModal' }
];
function renderCalcFlip() {
  const c = calcCards[calcIdx];
  document.getElementById('calcFlipTag').innerText = c.tag;
  document.getElementById('calcFlipTitle').innerText = c.title;
  document.getElementById('calcFlipSub').innerText = c.sub;
  document.getElementById('cdot0').classList.toggle('active', calcIdx === 0);
  document.getElementById('cdot1').classList.toggle('active', calcIdx === 1);
}
setInterval(() => { calcIdx = (calcIdx + 1) % 2; renderCalcFlip(); }, 5000);
function openActiveCalc() { openModal(calcCards[calcIdx].modal); }

// 5. Geopolitics Country Switcher
const geoData = {
  india: ['[Defence] DAC clears indigenous radar & UAV upgrade for border surveillance', '📘 GK: Chaired by Union Defence Minister', 'Indigenous border surveillance radar and tactical UAV upgrades approved for rapid deployment.'],
  china: ['[Indo-Pacific] High-altitude infra & trade corridor monitoring updated', '📘 GK: LAC spans ~3,488 km across 3 sectors', 'Strategic analysts track logistics upgrades and bilateral trade balancing measures.'],
  pak: ['[South Asia] Regional transit & Indus treaty legal updates reviewed', '📘 GK: Indus Waters Treaty signed in 1960', 'Diplomatic desk notes ongoing technical briefings on regional security and water sharing.'],
  bang: ['[Neighbours] India-Bangladesh rail & cross-border power grid talks progress', '📘 GK: Longest land border of India (~4,096 km)', 'Joint working groups review river-port connectivity and energy trade corridors.'],
  srilanka: ['[Indian Ocean] Port modernization & UPI digital link volumes rise', '📘 GK: Palk Strait separates India & Sri Lanka', 'Maritime cooperation and digital payment adoption strengthen bilateral tourism.'],
  nepal: ['[Himalayan Grid] Cross-border hydropower export agreement expands', '📘 GK: Open border under 1950 Peace Treaty', 'Additional megawatt transmission lines cleared ahead of peak seasonal demand.']
};
function setCountry(key, btn) {
  document.querySelectorAll('.c-btn').forEach(b => b.classList.remove('active'));
  btn.classList.add('active');
  const d = geoData[key];
  document.getElementById('geoHeadline').innerText = d[0];
  document.getElementById('geoGK').innerText = d[1];
  document.getElementById('geoSummary').innerText = d[2];
}

// 6. 5s Auto-Flipper: Multi-Asset Market Tracker
let mktIdx = 0;
let mktSlides = [
  { title: 'Live Market Tracker (Equities)', html: 'NIFTY 50 <span class="dn">25,391 (-0.3%)</span> • SENSEX <span class="dn">82,831 (-0.5%)</span>' },
  { title: 'Live Market Tracker (Commodities & FX)', html: 'Crude <span class="up">$90.7</span> • USD/INR <span class="up">₹92.94</span> • Gold/Silver <span class="up">+0.6%</span>' }
];
function renderMarket() {
  const s = mktSlides[mktIdx % mktSlides.length];
  document.getElementById('mktTitle').innerText = s.title;
  document.getElementById('mktLine').innerHTML = s.html;
}
function flipMarket() { mktIdx = (mktIdx + 1) % mktSlides.length; renderMarket(); }
setInterval(flipMarket, 5000);

// 7. 5s Auto-Flipper: New Items Deals
let dealIdx = 0;
let deals = [
  { icon: '💡', name: 'Smart LED Desk Lamp', price: '₹499', mrp: '₹999' },
  { icon: '🎒', name: 'Office Laptop Backpack', price: '₹799', mrp: '₹1,599' },
  { icon: '📓', name: 'Exam Prep Notes Pack', price: '₹249', mrp: '₹499' }
];
function renderDeal() {
  if (!deals.length) return;
  const d = deals[dealIdx % deals.length];
  document.getElementById('dealIcon').innerText = d.icon || '🛍️';
  document.getElementById('dealName').innerText = d.name || '';
  document.getElementById('dealPrice').innerText = d.price || '';
  document.getElementById('dealMrp').innerText = d.mrp || '';
  document.getElementById('dealDots').innerHTML = deals
    .map((_, i) => `<span class="dot ${i === (dealIdx % deals.length) ? 'active' : ''}"></span>`).join('');
}
function flipDeal() { dealIdx = (dealIdx + 1) % deals.length; renderDeal(); }
setInterval(flipDeal, 5000);

// 8. Linked Partner Portals (Exam & Store)
let linkedUrls = { exam: '', store: '' };
function openLinkedPwa(type) {
  const url = (linkedUrls[type] || '').trim();
  if (url && (url.startsWith('https://') || url.startsWith('http://'))) {
    window.open(url, '_blank', 'noopener,noreferrer');
  } else {
    alert(type === 'exam'
      ? 'Your React Mock Test portal link will be connected via data.json when ready!'
      : 'Your Partner Phygital Store link will be connected via data.json when ready!');
  }
}

// 9. Load Live Control Data from data.json
async function loadLiveData() {
  try {
    let res = await fetch('./data.json?t=' + Date.now()).catch(() => fetch('./data.json'));
    if (!res || !res.ok) return;
    const d = await res.json();

    if (d.breakingNews) {
      const item = `🔴 LAST 3 HRS: ${esc(d.breakingNews)} &nbsp;&nbsp;|&nbsp;&nbsp; `;
      document.getElementById('tickerTrack').innerHTML = item + item;
    }
    if (d.pinnedOm) document.getElementById('omPinnedText').innerText = d.pinnedOm;
    if (d.doptBrief) document.getElementById('omBriefText').innerText = d.doptBrief;
    if (d.businessFlash) document.getElementById('bizFlash').innerText = d.businessFlash;

    if (Array.isArray(d.marketEquities) && d.marketEquities.length) {
      const eqHtml = d.marketEquities.map(m =>
        `${esc(m.name)} <span class="${m.up ? 'up' : 'dn'}">${esc(m.value)}${m.change ? ' (' + esc(m.change) + ')' : ''}</span>`
      ).join(' • ');
      mktSlides[0] = { title: 'Live Market Tracker (Equities)', html: eqHtml };
    }
    if (Array.isArray(d.marketCommodities) && d.marketCommodities.length) {
      const cmHtml = d.marketCommodities.map(m =>
        `${esc(m.name)} <span class="${m.up ? 'up' : 'dn'}">${esc(m.value)}</span>`
      ).join(' • ');
      mktSlides[1] = { title: 'Live Market Tracker (Commodities & FX)', html: cmHtml };
    }
    renderMarket();

    if (d.personalLogUpdated) {
      const updEl = document.getElementById('logUpdated');
      if (updEl) updEl.innerText = `• Updated: ${d.personalLogUpdated}`;
    }

    if (Array.isArray(d.personalLog) && d.personalLog.length) {
      const sorted = [...d.personalLog].sort((a, b) => {
        const aSold = String(a.status || '').toLowerCase() === 'sold' ? 1 : 0;
        const bSold = String(b.status || '').toLowerCase() === 'sold' ? 1 : 0;
        return aSold - bSold;
      });
      document.getElementById('logBody').innerHTML = sorted.map(r => {
        const isSold = String(r.status || '').toLowerCase() === 'sold';
        const statusLabel = isSold ? 'Sold' : 'Holding';
        const pStr = String(r.profit || '--');
        const pCls = pStr.startsWith('+') ? 'up' : (pStr.startsWith('-') ? 'dn' : '');
        const bDate = r.boughtDate || (!isSold ? (r.date || '') : '');
        const sDate = r.soldDate || (isSold ? (r.date || '') : '');
        return `<tr>
          <td><strong>${esc(r.stock)}</strong><span class="log-sub">${esc(r.sector || '--')}</span></td>
          <td class="${isSold ? 'st-sold' : 'st-holding'}">${statusLabel}</td>
          <td>${esc(r.boughtPrice || '--')}${bDate ? `<span class="log-sub">${esc(bDate)}</span>` : ''}</td>
          <td>${esc(r.soldPrice || '--')}${sDate ? `<span class="log-sub">${esc(sDate)}</span>` : ''}</td>
          <td>${esc(r.cmp || '--')}</td>
          <td class="${pCls}">${esc(pStr)}</td>
          <td>${esc(r.pe || '--')}</td>
          <td>${esc(r.roce || '--')}</td>
          <td>${esc(r.qlyResult || '--')}</td>
        </tr>`;
      }).join('');
    }

    const amfiName = d.amfiName || '';
    const amfiArn = d.amfiArn || '';
    document.getElementById('sipAmfiText').innerHTML = `AMFI-Registered Mutual Fund Distributor<br />${amfiName ? esc(amfiName) + '<br />' : ''}${esc(amfiArn)}`;
    document.getElementById('sipModalAmfi').innerHTML = `<strong>AMFI-Registered Mutual Fund Distributor</strong><br />${esc(amfiName)}${amfiName && amfiArn ? ' • ' : ''}${esc(amfiArn)}`;

    const waNum = String(d.whatsappNumber || '').replace(/\D/g, '');
    if (waNum.length >= 10) {
      document.getElementById('thanksWaBtn').href = `https://wa.me/${waNum}?text=${encodeURIComponent('Hi ArthaNiti, your portal was very helpful!')}`;
      document.getElementById('sipWaBtn').href = `https://wa.me/${waNum}?text=${encodeURIComponent('Hi, I would like details about starting a Mutual Fund SIP.')}`;
    }

    if (d.upiId) document.getElementById('upiText').innerText = d.upiId;

    if (Array.isArray(d.exams) && d.exams.length) {
      document.getElementById('examCardsBox').innerHTML = d.exams.map(e =>
        `<div class="ex-mini"><strong>${esc(e.name)}</strong><br /><span class="small-muted">${esc(e.status)}</span></div>`
      ).join('');
    }
    if (d.examTricks) document.getElementById('examTricksBox').innerText = d.examTricks;

    if (Array.isArray(d.deals) && d.deals.length) {
      deals = d.deals;
      dealIdx = 0;
      renderDeal();
    }

    linkedUrls.exam = d.examPwaUrl || '';
    linkedUrls.store = d.storePwaUrl || '';
    if (linkedUrls.exam) document.getElementById('examSlotSub').innerText = 'Live SSC, IBPS & OSSC Practice Papers';
    if (linkedUrls.store) document.getElementById('storeSlotSub').innerText = 'Direct Budget Deals & Daily Essentials';
  } catch (err) {
    console.warn('data.json load issue:', err);
  }
}
loadLiveData();

// 10. Calculators Logic
function syncTA() {
  document.getElementById('dTa').value = document.getElementById('dTaPreset').value;
}
function calcPromo() {
  const basic = Number(document.getElementById('pBasic').value) || 0;
  const cell = Number(document.getElementById('pCell').value) || 0;
  const daRate = Number(document.getElementById('pDa').value) || 0;
  const notional = Math.round((basic * 1.03) / 100) * 100;
  const newBasic = cell >= notional ? cell : notional;
  const daOnBasic = Math.round(newBasic * daRate / 100);
  const total = newBasic + daOnBasic;
  document.getElementById('promoRes').innerHTML =
    `<div class="res-row"><span>After 1 Notional Increment (3%)</span><span>₹${notional.toLocaleString('en-IN')}</span></div>` +
    `<div class="res-row"><span>Revised Basic Pay (Excl. TPTL)</span><span>₹${newBasic.toLocaleString('en-IN')}</span></div>` +
    `<div class="res-row"><span>DA @ ${daRate}% on Revised Basic</span><span>₹${daOnBasic.toLocaleString('en-IN')}</span></div>` +
    `<div class="res-row"><span>Revised Basic + DA (No TPTL)</span><span>₹${total.toLocaleString('en-IN')}</span></div>`;
}
function calcDA() {
  const basic = Number(document.getElementById('dBasic').value) || 0;
  const ta = Number(document.getElementById('dTa').value) || 0;
  const rate = Number(document.getElementById('dRate').value) || 0;
  const daBasic = Math.round(basic * rate / 100);
  const daTa = Math.round(ta * rate / 100);
  const totalDa = daBasic + daTa;
  const gross = basic + ta + totalDa;
  document.getElementById('daRes').innerHTML =
    `<div class="res-row"><span>DA on Basic (${rate}%)</span><span>₹${daBasic.toLocaleString('en-IN')}</span></div>` +
    `<div class="res-row"><span>DA on Transport Allowance (${rate}%)</span><span>₹${daTa.toLocaleString('en-IN')}</span></div>` +
    `<div class="res-row"><span>Total DA Component</span><span>₹${totalDa.toLocaleString('en-IN')}</span></div>` +
    `<div class="res-row"><span>Total (Basic + TA + DA)</span><span>₹${gross.toLocaleString('en-IN')}</span></div>`;
}
calcPromo();
calcDA();

// 11. Modals & Copy UPI
function openModal(id) { document.getElementById(id).classList.add('open'); }
function closeModal(id) { document.getElementById(id).classList.remove('open'); }
function copyUpi() {
  const upi = document.getElementById('upiText').innerText;
  navigator.clipboard?.writeText(upi);
  alert('UPI ID copied: ' + upi + '\nOpen GPay, PhonePe, Paytm or BHIM to send your ₹1 token.');
}
/* END OF APP.JS */
