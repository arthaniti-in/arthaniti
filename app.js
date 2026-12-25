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

// 2. Quick Jump Filter (Updated Order: Pay & DA → Exams → Geopolitics → Markets → Deals)
function filterSec(id, btn) {
  document.querySelectorAll('#quickBar .pill').forEach(p => p.classList.remove('active'));
  if (btn) btn.classList.add('active');
  ['sec-cpc', 'sec-exam', 'sec-geo', 'sec-mkt', 'sec-store'].forEach(s => {
    const el = document.getElementById(s);
    if (!el) return;
    if (id === 'all' || s === id) el.classList.remove('hidden');
    else el.classList.add('hidden');
  });
}

// 3. Active Pay Commission & DoPT Policy Search (OM, LTC, MACP, CEA, TPTA, Pension, Leave)
let policyBank = [
  {
    id: 'pinned-da',
    pinned: true,
    navy: false,
    keys: 'da dr 63 7th cpc 8th cpc om dearness allowance relief rma pay commission',
    title: '📌 Pinned: OM 1/2(i)/2026-E.II(B) — 63% DA/DR',
    body: 'Revised DA/DR at <strong>63%</strong> w.e.f. 01 Jul 2026 on Basic Pay + MSP (eligible Defence ranks) + TPTA. <a href="./calculators.html#da">Open DA Calc →</a>'
  },
  {
    id: 'ltc-rules',
    pinned: true,
    navy: true,
    keys: 'ltc leave travel concession air ticket block 2026 2029 encashment irctc balmer lawrie ashok travels home town all india ne jammu ladakh andaman',
    title: '✈️ LTC Rules (Block 2026–2029) & 10-Day Encashment',
    body: '• <strong>Block:</strong> 2026–2029 (sub-blocks 2026–27 &amp; 2028–29). Carry-forward of unavailed prior block allowed in 1st year (2026).<br />• <strong>Air Tickets:</strong> Book only via Balmer Lawrie, Ashok Travels or IRCTC (advised 21 days prior). NE / J&amp;K / Ladakh / A&amp;N air relaxation extended <strong>26 Sep 2026 – 25 Sep 2028</strong>.<br />• <strong>Leave Encashment:</strong> Up to <strong>10 days EL</strong> per LTC (max 60 days in career; min 30-day EL balance; does not cut 300-day retirement cap).<br />• <strong>Claim Window:</strong> 1 month after return (if advance taken) or 3 months (without advance).'
  },
  {
    id: 'macp-fixation',
    pinned: false,
    navy: true,
    keys: 'macp promotion fixation fr 22 optfix dni increment option army civil',
    title: '📈 MACP & Promotion Pay Fixation (FR 22 / OPTFIX)',
    body: '• <strong>MACP:</strong> 10 / 20 / 30 yrs (Civilian) or 8 / 16 / 24 yrs (Defence PBOR).<br />• <strong>Option 1 (Promotion Date):</strong> 1 notional increment in lower level → equal/next cell in higher level.<br />• <strong>Option 2 (OPTFIX from DNI):</strong> 2 increments on DNI (1 Jan / 1 Jul) → re-fixed higher, next increment 6 months later. <a href="./calculators.html#fixation">Compare Best Option →</a>'
  },
  {
    id: 'cea-hostel',
    pinned: false,
    navy: false,
    keys: 'cea children education allowance hostel subsidy divyang 2812 8437',
    title: '🎒 Children Education Allowance (CEA) & Hostel Subsidy',
    body: 'Enhanced by 25% after DA crossed 50%: <strong>CEA ₹2,812.50/month</strong> (₹33,750/yr per child, up to 2 eldest surviving children) &amp; <strong>Hostel Subsidy ₹8,437.50/month</strong>. Divyang children get double rate.'
  },
  {
    id: 'tpta-rma',
    pinned: false,
    navy: true,
    keys: 'tpta tpal transport allowance city x y z rma ration money allowance disability',
    title: '🚌 TPTA (City Slabs) & Defence RMA Rules',
    body: '• <strong>Higher TPTA (19 Cities: 8 X + 11 Listed Y):</strong> L9+ ₹7,200+DA; L3–8 ₹3,600+DA; L1–2 ₹1,350+DA (₹3,600 if Basic ≥ ₹24,200).<br />• <strong>Other Y/Z Cities:</strong> Half of Higher TPTA. Qualifying Disability gets <strong>2× TPTA</strong> (min ₹2,250+DA). <a href="./calculators.html#da">Check TPTA →</a>'
  },
  {
    id: 'pension-gratuity',
    pinned: false,
    navy: false,
    keys: 'pension commutation gratuity 25 lakh family pension restoration 15 years msp',
    title: '🎖️ Pension, Commutation & ₹25L Gratuity Cap',
    body: '• <strong>Basic Pension:</strong> 50% of Last Basic (+ MSP for Defence).<br />• <strong>Commutation:</strong> Up to 40% (Civilian OPS) / 50% (Defence), restored after <strong>15 years</strong>; DR paid on full pension.<br />• <strong>Gratuity Cap:</strong> ₹25 Lakh (since DA ≥ 50%). <a href="./calculators.html#pension">Open Pension Calc →</a>'
  },
  {
    id: 'leave-rules',
    pinned: false,
    navy: true,
    keys: 'leave el hpl ccl child care leave 300 days 730 days encashment casual',
    title: '🗓️ Leave Rules (EL, HPL & Child Care Leave)',
    body: '• <strong>Earned Leave (EL):</strong> 30 days/yr, accumulation &amp; retirement encashment capped at <strong>300 days</strong> (+ up to 60 days via LTC).<br />• <strong>CCL:</strong> Up to <strong>730 days</strong> (100% pay first 365 days, 80% next 365 days) for children below 18 yrs (no age cap for 40%+ disabled child).'
  }
];

let compendiumItems = [];

function toDrivePreviewUrl(rawUrl) {
  const u = String(rawUrl || '').trim();
  if (!u || !/^https:\/\//i.test(u)) return '';
  const m1 = u.match(/drive\.google\.com\/file\/d\/([a-zA-Z0-9_-]+)/i);
  if (m1) return `https://drive.google.com/file/d/${m1[1]}/preview`;
  const m2 = u.match(/drive\.google\.com\/open\?id=([a-zA-Z0-9_-]+)/i);
  if (m2) return `https://drive.google.com/file/d/${m2[1]}/preview`;
  const m3 = u.match(/docs\.google\.com\/(document|spreadsheets|presentation)\/d\/([a-zA-Z0-9_-]+)/i);
  if (m3) return `https://docs.google.com/${m3[1]}/d/${m3[2]}/preview`;
  return u;
}

function toDriveDownloadUrl(doc) {
  const dl = String(doc?.downloadUrl || '').trim();
  if (dl && /^https:\/\//i.test(dl)) return dl;
  const u = String(doc?.viewUrl || '').trim();
  if (!u || !/^https:\/\//i.test(u)) return '';
  const m1 = u.match(/drive\.google\.com\/file\/d\/([a-zA-Z0-9_-]+)/i);
  if (m1) return `https://drive.google.com/uc?export=download&id=${m1[1]}`;
  const m2 = u.match(/drive\.google\.com\/open\?id=([a-zA-Z0-9_-]+)/i);
  if (m2) return `https://drive.google.com/uc?export=download&id=${m2[1]}`;
  const m3 = u.match(/docs\.google\.com\/(document|spreadsheets|presentation)\/d\/([a-zA-Z0-9_-]+)/i);
  if (m3) {
    const fmt = m3[1] === 'spreadsheets' ? 'xlsx' : 'pdf';
    return `https://docs.google.com/${m3[1]}/d/${m3[2]}/export?format=${fmt}`;
  }
  return u;
}

function renderPolicies(query) {
  const box = document.getElementById('omList');
  if (!box) return;
  const q = (query || '').trim().toLowerCase();

  const polMatches = q
    ? policyBank.filter(p => (p.keys + ' ' + p.title + ' ' + p.body).toLowerCase().includes(q))
    : policyBank;

  const docMatches = q
    ? compendiumItems.filter(c =>
        `${c.id || ''} ${c.title || ''} ${c.category || ''} ${c.cpc || ''} ${c.keywords || ''} ${c.summary || ''}`
          .toLowerCase().includes(q)
      )
    : compendiumItems;

  if (!polMatches.length && !docMatches.length) {
    box.innerHTML = `<div class="pol-empty">No policy or document found for "<strong>${esc(query)}</strong>". Try: <em>LTC, OPTFIX, Form, DA, MACP, CEA, Pension, Leave</em>.</div>`;
    return;
  }

  let html = polMatches.map((p, idx) => {
    const autoOpen = (q && idx < 2) ? ' open' : '';
    return `<details class="pol-item ${p.navy ? 'pol-navy' : ''}"${autoOpen}>
      <summary>${p.title}</summary>
      <div class="pol-body">${p.body}</div>
    </details>`;
  }).join('');

  if (docMatches.length) {
    html += `<div class="comp-divider">📁 Compendium Letters, Advisories &amp; Forms (${docMatches.length})</div>`;
    html += docMatches.map(c => {
      const idx = compendiumItems.indexOf(c);
      const isFreeDl = Boolean(c.freeDownload) || String(c.downloadTier || '').toLowerCase() === 'free';
      const isFree = isFreeDl || String(c.readTier || 'free').toLowerCase() === 'free';
      const readBtn = isFree
        ? `<button type="button" class="comp-btn comp-btn-free" onclick="openCompendiumDoc(${idx}, 'free')">${isFreeDl ? '👁 Free Preview' : '👁 Free Read-Only'}</button>`
        : `<button type="button" class="comp-btn comp-btn-r1" onclick="openCompendiumDoc(${idx}, 'read1')">🔒 ₹1 Read-Only</button>`;
      const dlBtn = isFreeDl
        ? `<button type="button" class="comp-btn comp-btn-free" onclick="openCompendiumDoc(${idx}, 'free_dl')">⬇ Free Download</button>`
        : (c.hasDownload5
          ? `<button type="button" class="comp-btn comp-btn-d5" onclick="openCompendiumDoc(${idx}, 'dl5')">⬇ ₹5 Download</button>`
          : '');
      return `<div class="comp-item">
        <div class="comp-top">
          <div class="comp-title">${esc(c.title)}</div>
          <span class="comp-cat">${esc(c.category || 'Doc')}</span>
        </div>
        ${c.summary ? `<div class="comp-sum">${esc(c.summary)}</div>` : ''}
        <div class="comp-acts">${readBtn}${dlBtn}</div>
      </div>`;
    }).join('');
  }

  box.innerHTML = html;
}

let activeDocIdx = -1;
let activeDocMode = 'read1';

function openCompendiumDoc(idx, mode) {
  const doc = compendiumItems[idx];
  if (!doc) return;
  activeDocIdx = idx;
  activeDocMode = mode;

  const isFreeDl = Boolean(doc.freeDownload) || String(doc.downloadTier || '').toLowerCase() === 'free';

  if (mode === 'free_dl') {
    const dlUrl = toDriveDownloadUrl(doc);
    if (dlUrl) {
      window.open(dlUrl, '_blank', 'noopener,noreferrer');
    } else {
      alert('Download link not connected yet. Run the Drive script to generate compendium.json with links.');
    }
    return;
  }

  if (mode === 'free') {
    const titleEl = document.getElementById('docViewerTitle');
    const frame = document.getElementById('docViewerFrame');
    const wrap = document.getElementById('docFrameWrap');
    const fb = document.getElementById('docViewerFallback');
    const upgBtn = document.getElementById('docViewerUpgradeBtn');
    const roSpan = document.querySelector('#docViewerModal .doc-ro-bar span');

    if (titleEl) titleEl.innerText = (isFreeDl ? '📄 ' : '👁 ') + (doc.title || 'Document Preview');
    if (roSpan) {
      roSpan.innerText = isFreeDl
        ? '✅ Free Form — Preview & Free Download Enabled'
        : '🔒 Read-Only Preview Mode (Download Disabled)';
    }
    if (upgBtn) {
      if (isFreeDl) {
        upgBtn.style.display = 'inline-flex';
        upgBtn.className = 'comp-btn comp-btn-free';
        upgBtn.innerText = '⬇ Free Download';
      } else if (doc.hasDownload5) {
        upgBtn.style.display = 'inline-flex';
        upgBtn.className = 'comp-btn comp-btn-d5';
        upgBtn.innerText = '⬇ ₹5 Download';
      } else {
        upgBtn.style.display = 'none';
      }
    }

    const previewUrl = toDrivePreviewUrl(doc.viewUrl);
    if (previewUrl) {
      frame.src = previewUrl;
      wrap.style.display = 'block';
      fb.style.display = 'none';
    } else {
      frame.src = 'about:blank';
      wrap.style.display = 'none';
      fb.style.display = 'block';
      fb.innerHTML = `<strong>📂 Google Drive Link Pending</strong><br />Run the Drive Apps Script and upload your generated <code>compendium.json</code> to activate <em>${esc(doc.title)}</em>.`;
    }
    openModal('docViewerModal');
    return;
  }

  // Paid ₹1 Read-Only OR ₹5 Downloadable Version
  const isDl5 = mode === 'dl5';
  const amt = isDl5 ? 5 : 1;
  const tierLabel = isDl5 ? '₹5 Downloadable PDF / Form Version' : '₹1 Read-Only Unlock (Google Drive)';
  const upiId = (document.getElementById('upiText')?.innerText || '').trim();
  const hasUpi = upiId && upiId !== 'Loading...';

  document.getElementById('docAccHead').innerText = isDl5 ? '⬇ ₹5 Downloadable Version' : '🔒 ₹1 Read-Only Unlock';
  document.getElementById('docAccTierBadge').innerText = tierLabel;
  document.getElementById('docAccTitle').innerText = doc.title || 'Compendium Document';
  document.getElementById('docAccMeta').innerText = `Ref ID: ${doc.id || 'DOC'} • ${doc.category || 'Policy'} (${doc.cpc || '7th CPC'})`;
  document.getElementById('docAccStep1Title').innerText = `Step 1: Pay ₹${amt} via UPI`;
  document.getElementById('docAccAmtPill').innerText = `₹${amt}`;
  document.getElementById('docAccUpi').innerText = upiId || 'Set upiId in data.json';
  document.getElementById('docAccStepDesc').innerText = isDl5
    ? 'After paying ₹5, submit Name, Gmail, Doc Ref & last 4 UTR digits to receive the downloadable PDF/Form link.'
    : 'After paying ₹1, submit Name, Gmail, Doc Ref & last 4 UTR digits to unlock Read-Only Drive access.';

  const payBtn = document.getElementById('docAccPayBtn');
  if (payBtn) {
    payBtn.innerText = `📲 Pay ₹${amt} (UPI)`;
    payBtn.href = hasUpi
      ? `upi://pay?pa=${encodeURIComponent(upiId)}&pn=${encodeURIComponent('ArthaNiti')}&am=${amt}&cu=INR&tn=${encodeURIComponent((doc.id || 'Doc') + ' ' + (isDl5 ? 'DL5' : 'RO1'))}`
      : '#';
  }

  const formBtn = document.getElementById('docAccFormBtn');
  if (formBtn) {
    formBtn.innerText = isDl5
      ? '⬇ Step 2: Submit ₹5 UTR & Get Download →'
      : '🔓 Step 2: Submit ₹1 UTR & Get Read-Only Link →';
  }

  const waBtn = document.getElementById('docAccWaBtn');
  if (waBtn) {
    const waMsg = `Hi ArthaNiti, I paid ₹${amt} for [${doc.id}] ${doc.title} (${isDl5 ? 'Download Version' : 'Read-Only Access'}). My Gmail & UTR last 4 digits: `;
    if (sipWaNumber && sipWaNumber.length >= 10) {
      waBtn.href = `https://wa.me/${sipWaNumber}?text=${encodeURIComponent(waMsg)}`;
      waBtn.style.display = 'block';
    } else {
      waBtn.style.display = 'none';
    }
  }

  openModal('docAccessModal');
}

function closeDocViewer() {
  const frame = document.getElementById('docViewerFrame');
  if (frame) frame.src = 'about:blank';
  closeModal('docViewerModal');
}

function upgradeCurrentDocToDownload() {
  const idx = activeDocIdx;
  const doc = compendiumItems[idx];
  const isFreeDl = Boolean(doc?.freeDownload) || String(doc?.downloadTier || '').toLowerCase() === 'free';
  if (isFreeDl) {
    openCompendiumDoc(idx, 'free_dl');
    return;
  }
  closeDocViewer();
  if (idx >= 0) openCompendiumDoc(idx, 'dl5');
}

function copyDocRef() {
  const doc = compendiumItems[activeDocIdx];
  if (!doc) return;
  const txt = `[${doc.id}] ${doc.title} (${activeDocMode === 'dl5' ? '₹5 Download' : '₹1 Read-Only'})`;
  navigator.clipboard?.writeText(txt);
  alert('Copied Document Reference:\n' + txt + '\nPaste this into the UTR Form so we unlock the exact document for you.');
}

function openDocUnlockForm() {
  const targetUrl = activeDocMode === 'dl5'
    ? (thanksLinks.download5 || thanksLinks.drive || '')
    : (thanksLinks.drive || '');
  if (targetUrl && (targetUrl.startsWith('https://') || targetUrl.startsWith('http://'))) {
    window.open(targetUrl, '_blank', 'noopener,noreferrer');
  } else {
    const keyName = activeDocMode === 'dl5' ? 'docDownloadFormUrl' : 'driveUnlockFormUrl';
    alert(`Verification Form not connected yet. Add "${keyName}" in data.json (or use the WhatsApp UTR button right below).`);
  }
}

async function loadCompendium() {
  try {
    let res = await fetch('./compendium.json?t=' + Date.now()).catch(() => fetch('./compendium.json'));
    if (!res || !res.ok) return;
    const c = await res.json();
    if (Array.isArray(c.items) && c.items.length) {
      compendiumItems = c.items;
      renderPolicies(document.getElementById('omSearch')?.value || '');
    }
  } catch (err) {
    console.warn('compendium.json load issue:', err);
  }
}

function filterOM() {
  const val = document.getElementById('omSearch').value;
  document.querySelectorAll('#polChips .pol-chip').forEach(c => {
    const chipKey = (c.getAttribute('onclick') || '').match(/'([^']*)'/);
    c.classList.toggle('active', chipKey && chipKey[1] === val.trim().toLowerCase());
  });
  renderPolicies(val);
}

function pickPolicyChip(term, btn) {
  document.querySelectorAll('#polChips .pol-chip').forEach(c => c.classList.remove('active'));
  if (btn) btn.classList.add('active');
  const inp = document.getElementById('omSearch');
  if (inp) inp.value = term ? term.toUpperCase() : '';
  renderPolicies(term);
}

// 4. 4s Auto-Flipper: Present DA Rate & RMA Rate Strip (Portrait Mobile)
let rateIdx = 0;
function renderCpcRate() {
  const s0 = document.getElementById('rateSlide0');
  const s1 = document.getElementById('rateSlide1');
  const d0 = document.getElementById('rdot0');
  const d1 = document.getElementById('rdot1');
  if (!s0 || !s1) return;
  s0.classList.toggle('active', rateIdx === 0);
  s1.classList.toggle('active', rateIdx === 1);
  if (d0) d0.classList.toggle('active', rateIdx === 0);
  if (d1) d1.classList.toggle('active', rateIdx === 1);
}
function flipCpcRate() {
  rateIdx = (rateIdx + 1) % 2;
  renderCpcRate();
}
setInterval(flipCpcRate, 4000);

// 5. Competitive Exam Dates Table (Apply Date, Last Date, Exam Date)
let defaultExamDates = [
  { name: 'OSSC CTS 2026-27', applyDate: '02 Jan 27', lastDate: '04 Feb 27', examDate: '294 Tech Posts', urgent: false },
  { name: 'OSSC CGL 2026', applyDate: 'Indicative Out', lastDate: 'TBA', examDate: '1,133 Gr B & C', urgent: false },
  { name: 'UPSC NDA / CDS-I 27', applyDate: '02 Dec 26', lastDate: '24 Dec 26', examDate: '11 Apr 27', urgent: true },
  { name: 'SSC CHSL 2026', applyDate: '07 Sep 26', lastDate: 'Closed', examDate: 'Tier-1: Dec 26', urgent: false },
  { name: 'SSC GD 2027', applyDate: 'Awaited', lastDate: 'TBA', examDate: 'Jan–Mar 27 (Tent.)', urgent: false }
];

function renderExamDates(list) {
  const tbody = document.getElementById('examDatesBody');
  if (!tbody) return;
  const rows = Array.isArray(list) && list.length ? list : defaultExamDates;
  tbody.innerHTML = rows.map(e => {
    const lastTxt = e.lastDate || '--';
    const isClosed = /closed/i.test(lastTxt);
    const lastCls = e.urgent ? 'ex-last' : (isClosed ? 'small-muted' : 'ex-open');
    const nameHtml = e.url
      ? `<a href="${esc(e.url)}" target="_blank" rel="noopener" style="color:#1D4ED8; text-decoration:none; font-weight:800;">${esc(e.name)} ↗</a>`
      : `<strong>${esc(e.name)}</strong>`;
    return `<tr>
      <td>${nameHtml}</td>
      <td style="white-space:nowrap;">${esc(e.applyDate || '--')}</td>
      <td class="${lastCls}">${esc(lastTxt)}</td>
      <td>${esc(e.examDate || e.status || '--')}</td>
    </tr>`;
  }).join('');
}

// 6. Geopolitics Multi-Story Vertical Auto-Scrolling Feed
let geoData = {
  india: {
    label: 'India',
    stories: [
      { h: '[Defence] DAC clears indigenous radar & tactical UAV upgrade', gk: '📘 GK: DAC is chaired by the Union Defence Minister', s: 'Border surveillance radars and tactical UAV systems fast-tracked for northern & eastern sectors.' },
      { h: '[Space] ISRO advances Gaganyaan uncrewed orbital test schedule', gk: '📘 GK: Gaganyaan targets 400 km LEO human spaceflight', s: 'Crew escape validation and recovery trials completed with Indian Navy support teams.' },
      { h: '[Infra] Cabinet approves new multi-modal rail & logistics corridors', gk: '📘 GK: PM Gati Shakti integrates 16 central ministries', s: 'Dedicated freight links aim to cut port-to-hinterland turnaround times across eastern states.' },
      { h: '[Economy] UPI international acceptance expands across partner corridors', gk: '📘 GK: UPI is operated by NPCI (est. 2008)', s: 'Real-time QR settlements continue growing across South Asia, Gulf, and ASEAN partners.' }
    ]
  },
  china: {
    label: 'China',
    stories: [
      { h: '[Indo-Pacific] High-altitude LAC patrol & logistics monitoring reviewed', gk: '📘 GK: LAC spans ~3,488 km across 3 sectors', s: 'Regular diplomatic and military talks continue to verify patrolling arrangements along friction points.' },
      { h: '[Trade] Global supply-chain diversification shifts electronics assembly', gk: '📘 GK: PLI scheme covers 14 key manufacturing sectors', s: 'Analysts track bilateral trade deficit alongside rising domestic smartphone & solar manufacturing.' },
      { h: '[Maritime] Indian Ocean research vessel & port activity tracked', gk: '📘 GK: Malacca Strait links Indian Ocean & South China Sea', s: 'Regional navies expand maritime domain awareness through joint exercises and satellite feeds.' },
      { h: '[Tech] Semiconductor export controls reshape Asian chip investments', gk: '📘 GK: India Semiconductor Mission supports fab units', s: 'Supply chains adjust to tighter equipment rules across East and South Asia.' }
    ]
  },
  pak: {
    label: 'Pakistan',
    stories: [
      { h: '[Water] Indus Waters Treaty technical review & hydro projects tracked', gk: '📘 GK: Indus Waters Treaty signed on 19 Sep 1960', s: 'Legal & engineering briefs continue around western river run-of-the-river hydroelectric designs.' },
      { h: '[Economy] IMF structural benchmarks & fiscal reforms remain in focus', gk: '📘 GK: IMF HQ is in Washington, D.C. (est. 1944)', s: 'Energy tariff adjustments and foreign reserve buffers dominate regional financial briefings.' },
      { h: '[Security] Western border anti-drone grid strengthened by BSF', gk: '📘 GK: India-Pakistan border is ~3,323 km (Radcliffe Line)', s: 'Counter-UAS jammers and radar sensors expanded along Punjab and Rajasthan stretches.' },
      { h: '[Transit] Regional connectivity corridors face security & funding hurdles', gk: '📘 GK: Chabahar Port offers India sea-land access to Central Asia', s: 'South Asian trade watchers monitor alternative maritime and overland freight routes.' }
    ]
  },
  bang: {
    label: 'Bangladesh',
    stories: [
      { h: '[Energy] India-Bangladesh cross-border power & rail links reviewed', gk: '📘 GK: India shares its longest land border (~4,096 km) with Bangladesh', s: 'Joint working groups assess electricity transmission lines and sub-regional grid stability.' },
      { h: '[Rivers] Ganga Water Treaty renewal discussions gain momentum', gk: '📘 GK: 1996 Ganga Water Sharing Treaty spans 30 years (till 2026)', s: 'Technical delegations review dry-season flow data at Farakka ahead of renewal talks.' },
      { h: '[Ports] Riverine transit via Mongla & Chattogram supports Northeast', gk: '📘 GK: Protocol on Inland Water Transit & Trade (PIWTT)', s: 'Inland waterways cut transit time for essential cargo moving to Tripura and Assam.' },
      { h: '[Trade] Border haats & integrated check posts streamline customs', gk: '📘 GK: Petrapole–Benapole is South Asia’s busiest land port', s: 'Digital customs clearance upgrades aim to reduce cross-border truck wait times.' }
    ]
  },
  srilanka: {
    label: 'Sri Lanka',
    stories: [
      { h: '[Maritime] Colombo & Trincomalee port modernization advances', gk: '📘 GK: Palk Strait & Gulf of Mannar separate India & Sri Lanka', s: 'Deep-water container transshipment capacity and energy hub projects move ahead.' },
      { h: '[Digital] UPI QR payments boost bilateral tourism & retail spend', gk: '📘 GK: Sri Lanka adopted India’s UPI rail in Feb 2024', s: 'Indian travellers remain a leading visitor segment supporting coastal tourism recovery.' },
      { h: '[Energy] Sub-sea India-Sri Lanka HVDC power grid link studied', gk: '📘 GK: Proposed Madurai–New Habarana transmission corridor', s: 'Bi-directional clean energy exchange aims to lower peak generation costs.' },
      { h: '[Defence] Joint maritime search, rescue & hydrography patrols continue', gk: '📘 GK: Exercise SLINEX (Navy) & MITRA SHAKTI (Army)', s: 'Colombo Security Conclave strengthens Indian Ocean coordination.' }
    ]
  },
  nepal: {
    label: 'Nepal',
    stories: [
      { h: '[Power] Cross-border hydropower export to India & Bangladesh grows', gk: '📘 GK: India-Nepal long-term target is 10,000 MW over 10 yrs', s: 'New 400 kV transmission lines expand monsoon surplus power exports into India’s grid.' },
      { h: '[Borders] Integrated Check Posts & rail links ease bilateral trade', gk: '📘 GK: Open border regulated by 1950 Treaty of Peace & Friendship', s: 'Cross-border freight rail services connect Bihar & UP hubs directly into Nepal.' },
      { h: '[Digital] Cross-border UPI & Fonepay QR interoperability expands', gk: '📘 GK: India-Nepal border spans ~1,751 km across 5 Indian states', s: 'Merchant QR acceptance simplifies payments for pilgrims, students, and traders.' },
      { h: '[Defence] Surya Kiran joint battalion exercises strengthen mountain ops', gk: '📘 GK: Ex Surya Kiran is held annually between India & Nepal', s: 'Focus remains on high-altitude disaster relief and interoperability.' }
    ]
  },
  us: {
    label: 'US',
    stories: [
      { h: '[Tech & Defence] India-US iCET & GE jet-engine co-production progress', gk: '📘 GK: iCET (Initiative on Critical & Emerging Technology) launched in 2023', s: 'Bilateral defence manufacturing, space sensors, and semiconductor partnerships deepen across sectors.' },
      { h: '[Economy] US Fed rate path & Treasury yields steer global equity flows', gk: '📘 GK: Federal Reserve (est. 1913) sets the benchmark Fed Funds Rate', s: 'FII inflows into Indian markets and USD/INR movements closely track US inflation & jobs data.' },
      { h: '[Trade] Tariff reviews & supply-chain shifts impact IT & pharma exports', gk: '📘 GK: US is India’s largest export destination for IT services & generics', s: 'Exporters monitor bilateral trade dialogues on electronics, textiles, and pharmaceutical access.' },
      { h: '[Indo-Pacific] QUAD maritime domain awareness & Malabar drills expand', gk: '📘 GK: QUAD comprises India, US, Japan & Australia', s: 'Joint satellite tracking and naval logistics agreements strengthen Indo-Pacific sea-lane security.' }
    ]
  },
  russia: {
    label: 'Russia',
    stories: [
      { h: '[Energy] Discounted Russian crude cargoes & rupee-rouble settlement tracked', gk: '📘 GK: India imports over 85% of its crude oil requirement', s: 'Refiners balance Russian Urals sourcing with shipping insurance and maritime freight costs.' },
      { h: '[Defence] S-400 deliveries, BrahMos upgrades & spares localization reviewed', gk: '📘 GK: BrahMos is an India-Russia joint venture (Brahmaputra + Moskva)', s: 'Joint working groups focus on domestic manufacturing of Sukhoi & T-90 spares under Make in India.' },
      { h: '[Connectivity] INSTC & Chennai–Vladivostok maritime corridor studied', gk: '📘 GK: INSTC is a 7,200 km multi-modal corridor linking India to Russia via Iran', s: 'Alternative Eurasian trade corridors seek faster freight movement avoiding Red Sea bottlenecks.' },
      { h: '[BRICS] BRICS+ expansion & alternative cross-border payment talks continue', gk: '📘 GK: Original BRIC summit took place in Yekaterinburg (2009)', s: 'Member economies explore local-currency trade settlement alongside multilateral development finance.' }
    ]
  },
  ukraine: {
    label: 'Ukraine',
    stories: [
      { h: '[Diplomacy] Global peace-plan consultations & ceasefire diplomacy continue', gk: '📘 GK: Kyiv is Ukraine’s capital on the Dnieper River', s: 'India reiterates dialogue and diplomacy while maintaining humanitarian assistance commitments.' },
      { h: '[Food & Agri] Black Sea grain & sunflower-oil export corridors watched', gk: '📘 GK: Ukraine is a major supplier of sunflower oil & wheat globally', s: 'Port security in Odesa directly affects global edible-oil prices and Indian import bills.' },
      { h: '[Energy Grid] European gas transit & winter grid resilience in focus', gk: '📘 GK: Zaporizhzhia is Europe’s largest nuclear power plant', s: 'Energy markets track LNG demand shifts in Europe as pipeline transit agreements evolve.' },
      { h: '[Defence Tech] Drone warfare & air-defence lessons reshape modern armies', gk: '📘 GK: FPV drones & electronic warfare define modern tactical doctrine', s: 'Global militaries study low-cost counter-UAS systems and layered radar defence.' }
    ]
  },
  iran: {
    label: 'Iran',
    stories: [
      { h: '[Ports] India’s 10-year Chabahar Shahid Beheshti terminal operations advance', gk: '📘 GK: Chabahar is Iran’s only oceanic port on the Gulf of Oman', s: 'IPGL upgrades cranes and cargo handling to boost India’s gateway to Afghanistan & Central Asia.' },
      { h: '[Energy] Strait of Hormuz maritime security keeps crude oil markets alert', gk: '📘 GK: ~20% of global petroleum passes through the Strait of Hormuz', s: 'Any shipping disruption in the Persian Gulf directly impacts Brent crude and Indian inflation.' },
      { h: '[Diplomacy] Nuclear talks & regional sanctions waivers monitored closely', gk: '📘 GK: JCPOA (Iran Nuclear Deal) was originally signed in 2015', s: 'Trade and banking channels track international compliance rules affecting regional commerce.' },
      { h: '[Corridors] Iran’s Rasht–Astara rail link key to INSTC completion', gk: '📘 GK: Iran joined BRICS as a full member in Jan 2024', s: 'Completing the missing rail stretch would connect Mumbai to Moscow via Caspian ports.' }
    ]
  },
  israel: {
    label: 'Israel',
    stories: [
      { h: '[Defence] India-Israel Barak-8 air-defence & Heron UAV cooperation grows', gk: '📘 GK: Barak-8 (MRSAM) was co-developed by DRDO & Israel Aerospace Industries', s: 'Joint production of precision sensors, radars, and tactical drones accelerates under Make in India.' },
      { h: '[Middle East] Red Sea & Levant tensions monitored for shipping & oil impact', gk: '📘 GK: Bab el-Mandeb Strait links the Red Sea to the Gulf of Aden', s: 'Container rerouting around Africa continues to influence export freight timelines and insurance.' },
      { h: '[Agri & Water] Indo-Israel Centres of Excellence expand micro-irrigation', gk: '📘 GK: Over 30 Indo-Israel Agriculture Centres operate across Indian states', s: 'Drip irrigation, protected cultivation, and desalination tech support state farm productivity.' },
      { h: '[Corridor] IMEC (India–Middle East–Europe Corridor) strategic port plans', gk: '📘 GK: IMEC MoU was signed at the G20 New Delhi Summit (Sep 2023)', s: 'Haifa port remains a proposed Mediterranean terminus linking Gulf rail lines to Europe.' }
    ]
  }
};

let geoAutoPaused = false;
let geoUserTouching = false;
let geoResetWait = 0;

function renderGeoStories(key) {
  const item = geoData[key] || geoData.india;
  const lbl = document.getElementById('geoCountryLabel');
  const feed = document.getElementById('geoFeed');
  if (lbl) lbl.innerText = item.label || key;
  if (!feed) return;

  feed.innerHTML = item.stories.map(st => `
    <div class="geo-story">
      <div class="geo-story-h">${esc(st.h)}</div>
      <div class="geo-story-gk">${esc(st.gk)}</div>
      <p class="geo-story-s">${esc(st.s)}</p>
    </div>
  `).join('');
  feed.scrollTop = 0;
  geoResetWait = 25;
}

function setCountry(key, btn) {
  document.querySelectorAll('.c-btn').forEach(b => b.classList.remove('active'));
  if (btn) btn.classList.add('active');
  renderGeoStories(key);
}

function toggleGeoScroll() {
  geoAutoPaused = !geoAutoPaused;
  const btn = document.getElementById('geoPauseBtn');
  if (btn) btn.innerText = geoAutoPaused ? '▶ Auto' : '⏸ Pause';
}

(function initGeoAutoScroll() {
  const feed = document.getElementById('geoFeed');
  if (!feed) return;
  let resumeTimer = null;
  const pauseTemp = () => {
    geoUserTouching = true;
    clearTimeout(resumeTimer);
  };
  const resumeSoon = () => {
    clearTimeout(resumeTimer);
    resumeTimer = setTimeout(() => { geoUserTouching = false; }, 3500);
  };
  feed.addEventListener('touchstart', pauseTemp, { passive: true });
  feed.addEventListener('touchend', resumeSoon, { passive: true });
  feed.addEventListener('mouseenter', pauseTemp);
  feed.addEventListener('mouseleave', resumeSoon);

  setInterval(() => {
    if (geoAutoPaused || geoUserTouching) return;
    const maxScroll = feed.scrollHeight - feed.clientHeight;
    if (maxScroll <= 4) return;
    if (geoResetWait > 0) { geoResetWait--; return; }
    if (feed.scrollTop >= maxScroll - 1) {
      feed.scrollTop = 0;
      geoResetWait = 35;
    } else {
      feed.scrollTop += 1;
    }
  }, 55);
})();

// 7. 5s Auto-Flipper: Multi-Asset Market Tracker + Nifty 50 Scrolling Stocks Tape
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

let defaultNiftyStocks = [
  { sym: 'RELIANCE', price: '₹1,312', chg: '+0.6%', up: true },
  { sym: 'HDFCBANK', price: '₹1,784', chg: '+0.4%', up: true },
  { sym: 'TCS', price: '₹4,125', chg: '-0.5%', up: false },
  { sym: 'ICICIBANK', price: '₹1,298', chg: '+0.8%', up: true },
  { sym: 'BHARTIARTL', price: '₹1,642', chg: '+0.3%', up: true },
  { sym: 'INFY', price: '₹1,910', chg: '-0.4%', up: false },
  { sym: 'SBIN', price: '₹846', chg: '+0.9%', up: true },
  { sym: 'LT', price: '₹3,695', chg: '+0.5%', up: true },
  { sym: 'ITC', price: '₹482', chg: '+0.2%', up: true },
  { sym: 'BEL', price: '₹318', chg: '+1.4%', up: true },
  { sym: 'NTPC', price: '₹386', chg: '+0.7%', up: true },
  { sym: 'BAJFINANCE', price: '₹7,180', chg: '-0.3%', up: false },
  { sym: 'M&M', price: '₹3,045', chg: '+1.1%', up: true },
  { sym: 'SUNPHARMA', price: '₹1,840', chg: '+0.4%', up: true },
  { sym: 'MARUTI', price: '₹12,150', chg: '-0.2%', up: false }
];

function renderNiftyTicker(list) {
  const track = document.getElementById('niftyTickerTrack');
  if (!track) return;
  const items = (Array.isArray(list) && list.length) ? list : defaultNiftyStocks;
  const htmlOne = items.map(s =>
    `<span class="nf-item"><span class="nf-sym">${esc(s.sym)}</span> ${esc(s.price)} <span class="${s.up ? 'nf-up' : 'nf-dn'}">${esc(s.chg)}</span></span>`
  ).join('');
  // Duplicate for seamless continuous scrolling
  track.innerHTML = htmlOne + htmlOne;
  // Scale speed cleanly by number of stocks
  track.style.animationDuration = Math.max(38, Math.round(items.length * 2.4)) + 's';
}

function toggleNiftyScroll() {
  const tape = document.getElementById('niftyTape');
  const hint = document.getElementById('niftyTapeHint');
  if (!tape) return;
  const isPaused = tape.classList.toggle('paused');
  if (hint) hint.innerText = isPaused ? 'Paused • Tap to Play ▶' : 'Tap to Pause ⏸';
}

// 8. 5s Auto-Flipper: New Items Deals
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

// 8B. Innovative SIP Growth Flipper (4s) + Direct WhatsApp SIP Inquiry
let sipSlideIdx = 0;
function flipSipSlide() {
  sipSlideIdx = (sipSlideIdx + 1) % 3;
  [0, 1, 2].forEach(i => {
    const sl = document.getElementById('sipSlide' + i);
    const dt = document.getElementById('sdot' + i);
    if (sl) sl.classList.toggle('active', i === sipSlideIdx);
    if (dt) dt.classList.toggle('active', i === sipSlideIdx);
  });
}
setInterval(flipSipSlide, 4000);

let sipWhatsAppUrl = '';
let sipWaNumber = '';
let sipSheetWebhook = '';

async function submitSipForm(e) {
  e.preventDefault();
  const name = (document.getElementById('sfName')?.value || '').trim();
  const mobile = (document.getElementById('sfMobile')?.value || '').trim();
  const email = (document.getElementById('sfEmail')?.value || '').trim();
  const amt = document.getElementById('sfAmt')?.value || '';
  const goal = document.getElementById('sfGoal')?.value || '';
  const statusEl = document.getElementById('sfStatus');
  const btn = document.getElementById('sfSubmitBtn');

  if (!name || !mobile || !email) return;

  if (btn) btn.disabled = true;
  if (statusEl) {
    statusEl.style.color = '#1D4ED8';
    statusEl.innerText = 'Saving inquiry...';
  }

  // Optional auto-save to Google Sheet via free Google Apps Script Webhook (if configured in data.json)
  if (sipSheetWebhook && sipSheetWebhook.startsWith('https://')) {
    try {
      await fetch(sipSheetWebhook, {
        method: 'POST',
        mode: 'no-cors',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ timestamp: new Date().toISOString(), name, mobile, email, sipAmount: amt, goal, source: 'ArthaNiti PWA' })
      });
    } catch (err) {
      console.warn('Sheet webhook warning:', err);
    }
  }

  const msg = `Hi, I submitted a Mutual Fund SIP Inquiry on ArthaNiti:\n• Name: ${name}\n• Mobile: ${mobile}\n• Email: ${email}\n• Monthly SIP: ${amt}\n• Future Goal: ${goal}`;
  if (sipWaNumber.length >= 10) {
    window.open(`https://wa.me/${sipWaNumber}?text=${encodeURIComponent(msg)}`, '_blank', 'noopener,noreferrer');
  }

  if (statusEl) {
    statusEl.style.color = '#065F46';
    statusEl.innerText = '✅ Inquiry ready! Tap Send in WhatsApp to complete.';
  }
  if (btn) btn.disabled = false;
}

// 8C. Dukaan School Ki — 2-Screen 5-Item Animated Showcase (3.8s)
let dskScreenIdx = 0;
function flipDskScreen() {
  dskScreenIdx = (dskScreenIdx + 1) % 2;
  const s0 = document.getElementById('dskScreen0');
  const s1 = document.getElementById('dskScreen1');
  const ttl = document.getElementById('dskScreenTitle');
  const dts = document.getElementById('dskScreenDots');
  if (s0) s0.classList.toggle('active', dskScreenIdx === 0);
  if (s1) s1.classList.toggle('active', dskScreenIdx === 1);
  if (ttl) ttl.innerText = dskScreenIdx === 0 ? 'Uniforms & Essentials (1/2)' : 'More School Wear (2/2)';
  if (dts) dts.innerText = dskScreenIdx === 0 ? '● ○' : '○ ●';
}
setInterval(flipDskScreen, 3800);

// 9. Linked Partner Portals (Exam Test Series PWA & Dukaan School Ki)
let linkedUrls = { exam: '', store: 'https://dukaan-school-ki.web.app/' };
function openLinkedPwa(type) {
  const url = (linkedUrls[type] || '').trim();
  if (url && (url.startsWith('https://') || url.startsWith('http://'))) {
    window.open(url, '_blank', 'noopener,noreferrer');
  } else {
    alert(type === 'exam'
      ? 'Paste your Competitive Test Series PWA URL into "examPwaUrl" inside data.json to link it directly!'
      : 'Paste your Partner Phygital Store URL into "storePwaUrl" inside data.json when ready!');
  }
}

// 10. Load Live Control Data from data.json
async function loadLiveData() {
  try {
    let res = await fetch('./data.json?t=' + Date.now()).catch(() => fetch('./data.json'));
    if (!res || !res.ok) return;
    const d = await res.json();

    if (d.breakingNews) {
      const item = `🔴 LAST 3 HRS: ${esc(d.breakingNews)} &nbsp;&nbsp;|&nbsp;&nbsp; `;
      document.getElementById('tickerTrack').innerHTML = item + item;
    }
    if (d.pinnedOm && policyBank.length) {
      policyBank[0].title = '📌 Pinned: ' + d.pinnedOm;
      renderPolicies(document.getElementById('omSearch')?.value || '');
    }
    if (Array.isArray(d.policies) && d.policies.length) {
      d.policies.forEach(p => {
        if (p && p.title && p.body) policyBank.push({ pinned: false, navy: true, keys: p.keys || p.title, title: p.title, body: esc(p.body) });
      });
      renderPolicies(document.getElementById('omSearch')?.value || '');
    }
    if (d.businessFlash) document.getElementById('bizFlash').innerText = d.businessFlash;

    if (d.daRate !== undefined && d.daRate !== null && String(d.daRate).trim() !== '') {
      const daEl = document.getElementById('liveDaVal');
      const rawDa = String(d.daRate).trim();
      if (daEl) daEl.innerText = rawDa.endsWith('%') ? rawDa : rawDa + '%';
    }
    if (d.daNote) {
      const daSub = document.getElementById('liveDaSub');
      if (daSub) daSub.innerText = d.daNote;
    }
    if (d.rmaRate !== undefined && d.rmaRate !== null && String(d.rmaRate).trim() !== '') {
      const rmaEl = document.getElementById('liveRmaVal');
      if (rmaEl) rmaEl.innerText = String(d.rmaRate).trim();
    }
    if (d.rmaNote) {
      const rmaSub = document.getElementById('liveRmaSub');
      if (rmaSub) rmaSub.innerText = d.rmaNote;
    }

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

    if (Array.isArray(d.nifty50Ticker) && d.nifty50Ticker.length) {
      renderNiftyTicker(d.nifty50Ticker);
    }

    if (d.geoNews && typeof d.geoNews === 'object') {
      Object.keys(d.geoNews).forEach(k => {
        if (Array.isArray(d.geoNews[k]) && d.geoNews[k].length && geoData[k]) {
          geoData[k].stories = d.geoNews[k];
        }
      });
      renderGeoStories('india');
    }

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
    sipWaNumber = waNum;
    if (waNum.length >= 10) {
      const sipMsg = d.sipWaMessage || 'Hi, I want to know about starting a Mutual Fund SIP via ArthaNiti. Please contact me.';
      sipWhatsAppUrl = `https://wa.me/${waNum}?text=${encodeURIComponent(sipMsg)}`;
      document.getElementById('thanksWaBtn').href = `https://wa.me/${waNum}?text=${encodeURIComponent('Hi ArthaNiti, your portal was very helpful!')}`;
      document.getElementById('sipWaBtn').href = sipWhatsAppUrl;
      const callBtn = document.getElementById('sipCallBtn');
      if (callBtn) callBtn.href = `tel:+${waNum}`;
    }
    if (d.sipFormUrl && String(d.sipFormUrl).trim().startsWith('http')) {
      const wrap = document.getElementById('sipGoogleFormWrap');
      const gBtn = document.getElementById('sipGoogleFormBtn');
      if (gBtn) gBtn.href = String(d.sipFormUrl).trim();
      if (wrap) wrap.style.display = 'block';
    }
    if (d.sipSheetWebhook && String(d.sipSheetWebhook).trim().startsWith('https://')) {
      sipSheetWebhook = String(d.sipSheetWebhook).trim();
    }

    if (d.upiId) {
      const upiClean = String(d.upiId).trim();
      document.getElementById('upiText').innerText = upiClean;
      const payBtn = document.getElementById('upiPayBtn');
      if (payBtn) {
        payBtn.href = `upi://pay?pa=${encodeURIComponent(upiClean)}&pn=${encodeURIComponent('ArthaNiti')}&am=1&cu=INR&tn=${encodeURIComponent('ArthaNiti Utility Token')}`;
      }
    }
    thanksLinks.feedback = (d.feedbackFormUrl || '').trim();
    thanksLinks.drive = (d.driveUnlockFormUrl || '').trim();
    thanksLinks.download5 = (d.docDownloadFormUrl || '').trim();
    if (d.youtubeChannelUrl && String(d.youtubeChannelUrl).trim()) {
      const ytRaw = String(d.youtubeChannelUrl).trim();
      thanksLinks.youtube = ytRaw.includes('sub_confirmation=1')
        ? ytRaw
        : ytRaw + (ytRaw.includes('?') ? '&' : '?') + 'sub_confirmation=1';
    }

    // Only override default exam date rows if data.json exams include date fields
    if (Array.isArray(d.exams) && d.exams.length && d.exams.some(e => e && (e.applyDate || e.lastDate || e.examDate))) {
      renderExamDates(d.exams);
    }
    if (d.examTricks) {
      const cleanedTricks = String(d.examTricks).replace(/\s*•?\s*Important\s+DoPT\s+rules\.?/ig, '').replace(/•\s*$/, '').trim();
      document.getElementById('examTricksBox').innerText = cleanedTricks || 'Ratio & Proportion shortcuts • G20 GK Capsule.';
    }

    if (Array.isArray(d.deals) && d.deals.length) {
      deals = d.deals;
      dealIdx = 0;
      renderDeal();
    }

    linkedUrls.exam = d.examPwaUrl || '';
    linkedUrls.store = (d.storePwaUrl && d.storePwaUrl.trim()) ? d.storePwaUrl.trim() : 'https://dukaan-school-ki.web.app/';
    if (linkedUrls.exam) document.getElementById('examSlotSub').innerText = 'Live SSC, UPSC, IBPS & OSSC Practice Papers';
  } catch (err) {
    console.warn('data.json load issue:', err);
  }
}

// Initial Render on Load
renderPolicies('');
renderExamDates(defaultExamDates);
renderGeoStories('india');
renderNiftyTicker(defaultNiftyStocks);
loadCompendium();
loadLiveData();

// 11. Feedback, YouTube Auto-Subscribe, ₹1 Drive Links, Modals & Copy UPI
const thanksLinks = { feedback: '', youtube: '', drive: '', download5: '' };
function openThanksLink(type) {
  const url = (thanksLinks[type] || '').trim();
  if (url && (url.startsWith('https://') || url.startsWith('http://'))) {
    window.open(url, '_blank', 'noopener,noreferrer');
    return;
  }
  const msgMap = {
    feedback: 'Feedback Form link not connected yet. Add "feedbackFormUrl" in data.json to activate.',
    youtube: 'YouTube channel link not connected yet. Add "youtubeChannelUrl" in data.json to activate auto-subscribe.',
    drive: '₹1 Drive Verification Form not connected yet. Add "driveUnlockFormUrl" in data.json to activate.'
  };
  alert(msgMap[type] || 'Link will be connected via data.json soon.');
}
function openModal(id) { document.getElementById(id).classList.add('open'); }
function closeModal(id) { document.getElementById(id).classList.remove('open'); }
function copyUpi() {
  const upi = document.getElementById('upiText').innerText;
  navigator.clipboard?.writeText(upi);
  alert('UPI ID copied: ' + upi + '\nOpen GPay, PhonePe, Paytm or BHIM to send your ₹1 token.');
}

['sipCardBox', 'storeMainCard'].forEach(id => {
  const el = document.getElementById(id);
  if (el) el.addEventListener('keydown', e => {
    if (e.key === 'Enter' || e.key === ' ') { e.preventDefault(); el.click(); }
  });
});
/* END OF APP.JS */
