/* ArthaNiti Modular PF Calculator (DSOP for Officers / AFPP for JCOs & OR / GPF for Civilians)
 * Independently editable/replaceable module.
 * Features:
 * - Visible current notified PF rate (7.10% p.a. — MoF Oct-Dec 2026) when opting
 * - Handles mid-FY quarterly rate changes accurately month-by-month
 * - Supports live manual rate override with effective date (+ multiple custom rate changes)
 * - Formula & month-by-month addition schedule hidden by default, shown on click
 * - Auto-syncs Closing Balance to Pension Calculator Retirement Corpus Summary
 */
(function () {
  const CURRENT_PF_RATE = 7.10;
  const CURRENT_PF_NOTE = '7.10% p.a. (Notified for Q3 FY 2026–27: Oct–Dec 2026)';

  const FUND_META = {
    afpp: {
      name: 'AFPP Fund (Army JCOs / OR)',
      shortName: 'AFPP Fund',
      ruleNote: 'Min 6% of Basic Pay • Annual compounding credited on 31 March • Tax-free up to ₹5L/yr subscription'
    },
    dsop: {
      name: 'DSOP Fund (Defence Officers)',
      shortName: 'DSOP Fund',
      ruleNote: 'Min 6% of Basic Pay • Annual compounding credited on 31 March • Tax-free up to ₹5L/yr subscription'
    },
    gpf: {
      name: 'GPF (Central Govt Civilians)',
      shortName: 'GPF',
      ruleNote: 'Min 6% of Basic Pay (OPS eligible) • Annual compounding on 31 March • Tax-free up to ₹5L/yr subscription'
    }
  };

  // Official MoF historical GPF / DSOP / AFPP rates (including mid-FY quarterly changes!)
  const OFFICIAL_PF_RATES = [
    { from: '2003-04-01', rate: 8.00 },
    { from: '2011-12-01', rate: 8.60 },
    { from: '2012-04-01', rate: 8.80 },
    { from: '2013-04-01', rate: 8.70 },
    { from: '2016-04-01', rate: 8.10 },
    { from: '2016-10-01', rate: 8.00 },
    { from: '2017-04-01', rate: 7.90 },
    { from: '2017-07-01', rate: 7.80 },
    { from: '2018-01-01', rate: 7.60 },
    { from: '2018-10-01', rate: 8.00 },
    { from: '2019-07-01', rate: 7.90 },
    { from: '2020-04-01', rate: 7.10 }
  ];

  // User-added manual mid-FY / future rate overrides: [{ from: 'YYYY-MM-DD', rate: 7.4 }]
  let customOverrides = [];

  const MONTHS_SHORT = ['Jan', 'Feb', 'Mar', 'Apr', 'May', 'Jun', 'Jul', 'Aug', 'Sep', 'Oct', 'Nov', 'Dec'];

  function fmtINR(n) {
    return '₹' + Math.round(Number(n) || 0).toLocaleString('en-IN');
  }

  function parseYMD(str) {
    if (!str) return null;
    const p = str.split('-').map(Number);
    if (p.length !== 3 || !p[0] || !p[1] || !p[2]) return null;
    return { y: p[0], m: p[1], d: p[2] };
  }

  function ymKey(y, m) {
    return `${y}-${String(m).padStart(2, '0')}`;
  }

  function getBaseRateForMonth(y, m, mode, flatRate) {
    if (mode === 'flat') return flatRate;
    const k = `${ymKey(y, m)}-01`;
    let r = CURRENT_PF_RATE;
    for (let i = 0; i < OFFICIAL_PF_RATES.length; i++) {
      if (OFFICIAL_PF_RATES[i].from <= k) r = OFFICIAL_PF_RATES[i].rate;
    }
    return r;
  }

  function collectActiveOverrides() {
    // Combine saved override chips + any live typed value in the manual override inputs
    const list = customOverrides.map(o => ({ from: o.from, rate: o.rate, saved: true }));
    const liveDate = (document.getElementById('pfOvDate')?.value || '').trim();
    const liveRateRaw = (document.getElementById('pfOvRate')?.value || '').trim();
    if (liveDate && liveRateRaw !== '') {
      const lr = Number(liveRateRaw);
      if (!Number.isNaN(lr) && lr >= 0 && lr <= 25) {
        const exists = list.some(o => o.from === liveDate && Math.abs(o.rate - lr) < 0.001);
        if (!exists) list.push({ from: liveDate, rate: lr, saved: false });
      }
    }
    list.sort((a, b) => a.from.localeCompare(b.from));
    return list;
  }

  function getEffectiveRateForMonth(y, m, mode, flatRate, overrides) {
    let rate = getBaseRateForMonth(y, m, mode, flatRate);
    let overridden = false;
    const mKey = ymKey(y, m);
    for (let i = 0; i < overrides.length; i++) {
      const ovKey = overrides[i].from.slice(0, 7);
      if (ovKey <= mKey) {
        rate = overrides[i].rate;
        overridden = true;
      }
    }
    return { rate, overridden };
  }

  function renderOverrideChips() {
    const wrap = document.getElementById('pfOverrideList');
    if (!wrap) return;
    if (!customOverrides.length) {
      wrap.innerHTML = '';
      return;
    }
    wrap.innerHTML = customOverrides.map((ov, idx) =>
      `<span class="pf-ov-chip">📅 w.e.f. ${ov.from}: <strong>${ov.rate.toFixed(2)}%</strong> <button type="button" onclick="removePfRateOverride(${idx})" aria-label="Remove override">✕</button></span>`
    ).join('');
  }

  function updateRateBanner() {
    const typeEl = document.getElementById('pfType');
    const modeEl = document.getElementById('pfRateMode');
    const flatWrap = document.getElementById('pfFlatWrap');
    const flatEl = document.getElementById('pfFlatRate');
    const bannerEl = document.getElementById('pfRateBanner');
    if (!bannerEl) return;

    const fund = FUND_META[typeEl?.value] || FUND_META.afpp;
    const mode = modeEl?.value || 'auto';
    if (flatWrap) flatWrap.style.display = (mode === 'flat') ? 'block' : 'none';

    const flatVal = Math.max(0, Number(flatEl?.value) || CURRENT_PF_RATE);
    const activeOvs = collectActiveOverrides();

    let ovSummary = '';
    if (activeOvs.length) {
      const parts = activeOvs.map(o => `${o.rate.toFixed(2)}% (from ${o.from})`);
      ovSummary = `<div style="margin-top:3px; color:#92400E; font-weight:800;">⚡ Manual Override Active: ${parts.join(' → ')}</div>`;
    }

    const rateLine = mode === 'flat'
      ? `Custom Base Rate: <strong>${flatVal.toFixed(2)}% p.a.</strong> (Official Current: ${CURRENT_PF_RATE.toFixed(2)}%)`
      : `Active Rate: <strong>${CURRENT_PF_NOTE}</strong>`;

    bannerEl.innerHTML = `
      <div style="font-size:11px; font-weight:800; color:#0F1E33;">🏦 ${fund.name} — ${rateLine}</div>
      <div style="font-size:9.5px; color:#334155; margin-top:2px;">${fund.ruleNote}</div>
      ${ovSummary}
    `;
  }

  function calcPF() {
    updateRateBanner();

    const typeEl = document.getElementById('pfType');
    const openEl = document.getElementById('pfOpening');
    const subEl = document.getElementById('pfMonthlySub');
    const startEl = document.getElementById('pfStartDate');
    const endEl = document.getElementById('pfEndDate');
    const stepEl = document.getElementById('pfStepUp');
    const modeEl = document.getElementById('pfRateMode');
    const flatEl = document.getElementById('pfFlatRate');
    const wAmtEl = document.getElementById('pfWithdrawAmt');
    const wDateEl = document.getElementById('pfWithdrawDate');
    const resEl = document.getElementById('pfRes');
    if (!resEl || !startEl || !endEl) return;

    const fund = FUND_META[typeEl?.value] || FUND_META.afpp;
    const sDate = parseYMD(startEl.value);
    const eDate = parseYMD(endEl.value);
    if (!sDate || !eDate) {
      resEl.innerHTML = '<div class="warn-strip">Please select valid From Date and To / Retirement Date.</div>';
      return;
    }

    const totalMonths = (eDate.y - sDate.y) * 12 + (eDate.m - sDate.m) + 1;
    if (totalMonths <= 0) {
      resEl.innerHTML = '<div class="warn-strip">To / Retirement Date must be on or after From Date.</div>';
      return;
    }
    if (totalMonths > 600) {
      resEl.innerHTML = '<div class="warn-strip">Projection period exceeds 50 years. Please check dates.</div>';
      return;
    }

    const opening = Math.max(0, Number(openEl?.value) || 0);
    const baseSub = Math.max(0, Number(subEl?.value) || 0);
    const stepUpPct = Math.max(0, Math.min(30, Number(stepEl?.value) || 0));
    const rateMode = modeEl?.value || 'auto';
    const flatRate = Math.max(0, Number(flatEl?.value) || CURRENT_PF_RATE);
    const wAmt = Math.max(0, Number(wAmtEl?.value) || 0);
    const wDate = parseYMD(wDateEl?.value || '');
    const wKey = (wAmt > 0 && wDate) ? ymKey(wDate.y, wDate.m) : '';

    const overrides = collectActiveOverrides();

    let principal = opening;
    let totalSub = 0;
    let totalWithdraw = 0;
    let totalInterest = 0;
    let fyInterest = 0;
    let fySub = 0;
    let maxAnnualSub = 0;
    let rateChangeCount = 0;
    let prevRate = null;

    let cy = sDate.y;
    let cm = sDate.m;
    let curSub = baseSub;

    const scheduleRows = [];

    for (let i = 0; i < totalMonths; i++) {
      // Apply optional annual step-up each April after the first FY
      if (i > 0 && cm === 4 && stepUpPct > 0) {
        curSub = Math.round(curSub * (1 + stepUpPct / 100));
      }

      const thisKey = ymKey(cy, cm);
      const thisWithdraw = (wKey && thisKey === wKey) ? Math.min(wAmt, principal + curSub) : 0;

      const rateObj = getEffectiveRateForMonth(cy, cm, rateMode, flatRate, overrides);
      const r = rateObj.rate;
      const rateChangedHere = (prevRate !== null && Math.abs(r - prevRate) > 0.001);
      if (rateChangedHere) rateChangeCount++;
      prevRate = r;

      principal += curSub - thisWithdraw;
      totalSub += curSub;
      totalWithdraw += thisWithdraw;
      fySub += curSub;

      const mInt = principal * (r / 1200);
      fyInterest += mInt;

      const isFyEnd = (cm === 3) || (i === totalMonths - 1);
      let creditedNow = 0;
      if (isFyEnd) {
        creditedNow = Math.round(fyInterest);
        principal += creditedNow;
        totalInterest += creditedNow;
        if (fySub > maxAnnualSub) maxAnnualSub = fySub;
        fyInterest = 0;
        fySub = 0;
      }

      scheduleRows.push({
        label: `${MONTHS_SHORT[cm - 1]} ${cy}`,
        rate: r,
        overridden: rateObj.overridden,
        rateChangedHere,
        sub: curSub,
        withdraw: thisWithdraw,
        qualBal: principal - creditedNow,
        mInt,
        creditedNow,
        closing: principal
      });

      cm++;
      if (cm > 12) { cm = 1; cy++; }
    }

    const closingBalance = Math.round(principal);
    const yrs = Math.floor(totalMonths / 12);
    const remMos = totalMonths % 12;
    const spanLabel = `${yrs > 0 ? yrs + ' yr' + (yrs > 1 ? 's' : '') + ' ' : ''}${remMos > 0 ? remMos + ' mo' + (remMos > 1 ? 's' : '') : ''}`.trim() || `${totalMonths} mos`;

    const distinctRates = Array.from(new Set(scheduleRows.map(x => x.rate.toFixed(2) + '%')));
    const rateSummaryBadge = distinctRates.length > 1
      ? `Mid-FY / Multi-Rate Applied: ${distinctRates.join(' → ')}`
      : `Interest Rate: ${distinctRates[0]} p.a.`;

    const taxCapWarn = maxAnnualSub > 500000
      ? `<div style="font-size:10px; color:#92400E; background:#FFFBEB; border:1px solid #FDE68A; border-radius:6px; padding:5px 7px; margin-top:7px;">⚠️ <strong>Tax Note (Sec 10(11)):</strong> Annual subscription reached ${fmtINR(maxAnnualSub)} (&gt; ₹5,00,000/FY). Interest earned on contribution exceeding ₹5 Lakh in a FY is taxable as per CBDT rules.</div>`
      : '';

    // Limit rendered monthly table rows cleanly if multi-decade (show first 24 + last 24 or all if <= 60)
    let displayRows = scheduleRows;
    let truncatedNote = '';
    if (scheduleRows.length > 60) {
      displayRows = scheduleRows.slice(0, 24).concat([{ sep: true, skipped: scheduleRows.length - 48 }], scheduleRows.slice(-24));
      truncatedNote = `<div style="font-size:9.5px; color:#475569; margin-bottom:4px;">Showing first 24 &amp; last 24 months of ${scheduleRows.length} total months (all ${scheduleRows.length} months are included in the exact calculation).</div>`;
    }

    const tblRowsHtml = displayRows.map(row => {
      if (row.sep) {
        return `<tr style="background:#EFF6FF;"><td colspan="6" style="text-align:center; font-weight:700; color:#1D4ED8;">⋯ ${row.skipped} intermediate months calculated ⋯</td></tr>`;
      }
      const hiBg = row.rateChangedHere ? 'background:#FEF3C7;' : (row.creditedNow > 0 ? 'background:#ECFDF5;' : '');
      const rBadge = row.overridden ? `<strong style="color:#B45309;">${row.rate.toFixed(2)}%*</strong>` : `${row.rate.toFixed(2)}%`;
      return `<tr style="${hiBg}">
        <td style="white-space:nowrap;">${row.label}${row.creditedNow > 0 ? ' ★' : ''}</td>
        <td style="text-align:right;">${rBadge}</td>
        <td style="text-align:right;">${fmtINR(row.sub)}</td>
        <td style="text-align:right;">${row.withdraw > 0 ? '−' + fmtINR(row.withdraw) : '—'}</td>
        <td style="text-align:right;">${fmtINR(row.qualBal)}</td>
        <td style="text-align:right; font-weight:700; color:#1D4ED8;">${fmtINR(row.mInt)}</td>
      </tr>`;
    }).join('');

    resEl.innerHTML = `
      <div style="background:linear-gradient(135deg,#0F1E33,#1E3A5F); color:#FFFFFF; border-radius:9px; padding:11px 12px; text-align:center; margin-bottom:8px;">
        <div style="font-size:10.5px; color:#CBD5E1; font-weight:700;">${fund.shortName} • Estimated Closing Balance</div>
        <div style="font-size:24px; font-weight:900; color:#34D399; letter-spacing:0.3px; margin:3px 0;">${fmtINR(closingBalance)}</div>
        <div style="font-size:10px; color:#FDE68A; font-weight:700;">${spanLabel} • ${rateSummaryBadge}</div>
      </div>

      <table class="log-tbl" style="font-size:11.5px; width:100%;">
        <tbody>
          <tr><td>Opening Balance</td><td style="text-align:right;">${fmtINR(opening)}</td></tr>
          <tr><td>Total Subscriptions Added (${totalMonths} mos)</td><td style="text-align:right;">+${fmtINR(totalSub)}</td></tr>
          ${totalWithdraw > 0 ? `<tr><td>Less: Withdrawal / Advance</td><td style="text-align:right; color:#B91C1C;">−${fmtINR(totalWithdraw)}</td></tr>` : ''}
          <tr><td>Total Interest Accrued (Compounded Annually)</td><td style="text-align:right; font-weight:800; color:#1D4ED8;">+${fmtINR(totalInterest)}</td></tr>
          <tr style="background:#ECFDF5;"><td><strong style="color:#065F46;">Closing Balance (Synced to Pension)</strong></td><td style="text-align:right;"><strong style="color:#065F46;">${fmtINR(closingBalance)}</strong></td></tr>
        </tbody>
      </table>
      ${taxCapWarn}

      <div class="pf-formula-part" style="margin-top:9px; padding:8px; background:#F8FAFC; border:1px solid #CBD5E1; border-radius:7px;">
        <div style="font-size:11px; font-weight:800; color:#162A45; margin-bottom:4px;">📐 Monthly Addition Formula &amp; Mid-FY Schedule</div>
        <div style="font-size:10px; color:#334155; line-height:1.42; margin-bottom:6px;">
          • <strong>Monthly Qualifying Balance:</strong> <code>Bal(m) = Bal(m-1) + Monthly Subscription − Withdrawal</code><br />
          • <strong>Monthly Interest (Mid-FY Aware):</strong> <code>Int(m) = Bal(m) × (Rate(m) ÷ 1200)</code> — where <code>Rate(m)</code> switches immediately from any official or overridden effective date.<br />
          • <strong>Annual Compounding (★):</strong> All monthly interest in an FY (Apr–Mar) is credited to Principal on <strong>31 March</strong> (or final month).
        </div>
        ${truncatedNote}
        <div style="max-height:230px; overflow:auto; border:1px solid #E2E8F0; border-radius:6px; background:#FFFFFF;">
          <table class="log-tbl" style="font-size:10px; width:100%;">
            <thead>
              <tr><th>Month</th><th>Rate</th><th>Sub</th><th>W/D</th><th>Qual. Bal</th><th>Mly Int</th></tr>
            </thead>
            <tbody>${tblRowsHtml}</tbody>
          </table>
        </div>
        <div style="font-size:9px; color:#64748B; margin-top:4px;">★ = Interest credited to principal • Highlighted yellow row = Mid-FY rate change • * = Manual override</div>
      </div>

      <div style="display:flex; gap:6px; margin-top:8px;">
        <button type="button" class="btn-primary" style="background:#0F766E; padding:7px 10px; font-size:11px;" onclick="sendPfToPension()">🎖️ View Combined Total in Pension Calculator →</button>
      </div>
    `;

    // Publish to shared ArthaNiti retirement store for live Pension Calculator integration
    window.arthaCalcStore = window.arthaCalcStore || {};
    window.arthaCalcStore.pf = {
      fundKey: typeEl?.value || 'afpp',
      fundName: fund.shortName,
      closingBalance,
      totalInterest: Math.round(totalInterest),
      totalSub: Math.round(totalSub),
      endDate: endEl.value
    };
    try {
      window.dispatchEvent(new CustomEvent('arthaniti:corpusupdate', { detail: { source: 'pf' } }));
    } catch (e) {}
  }

  window.addPfRateOverride = function () {
    const dEl = document.getElementById('pfOvDate');
    const rEl = document.getElementById('pfOvRate');
    if (!dEl || !rEl) return;
    const dt = (dEl.value || '').trim();
    const rt = Number(rEl.value);
    if (!dt || rEl.value === '' || Number.isNaN(rt) || rt < 0 || rt > 25) {
      alert('Enter a valid Effective Date and PF Rate % (e.g. 7.4).');
      return;
    }
    const existingIdx = customOverrides.findIndex(o => o.from === dt);
    if (existingIdx >= 0) {
      customOverrides[existingIdx].rate = rt;
    } else {
      customOverrides.push({ from: dt, rate: rt });
    }
    customOverrides.sort((a, b) => a.from.localeCompare(b.from));
    dEl.value = '';
    rEl.value = '';
    renderOverrideChips();
    calcPF();
  };

  window.removePfRateOverride = function (idx) {
    customOverrides.splice(idx, 1);
    renderOverrideChips();
    calcPF();
  };

  window.togglePfFormula = function () {
    const pane = document.getElementById('pane-pf');
    const btn = document.getElementById('pfFormulaToggle');
    const lbl = document.getElementById('pfFormulaToggleLbl');
    if (!pane || !btn || !lbl) return;
    const open = pane.classList.toggle('show-formula');
    btn.setAttribute('aria-expanded', open ? 'true' : 'false');
    lbl.setAttribute('data-i18n', open ? 'pf.hideFormula' : 'pf.showFormula');
    lbl.textContent = open ? '🙈 Hide Formula ▴' : 'ℹ️ Formula & Schedule ▾';
    try { window.dispatchEvent(new CustomEvent('arthaniti:refreshi18n')); } catch (e) {}
  };

  window.sendPfToPension = function () {
    if (typeof window.syncCorpusToPension === 'function') window.syncCorpusToPension('pf', true);
    if (typeof window.switchTab === 'function') window.switchTab('pension');
  };

  window.calcPF = calcPF;

  function initPF() {
    const sEl = document.getElementById('pfStartDate');
    const eEl = document.getElementById('pfEndDate');
    if (sEl && !sEl.value) sEl.value = '2026-04-01';
    if (eEl && !eEl.value) eEl.value = '2027-03-31';
    renderOverrideChips();
    calcPF();
  }

  if (document.readyState === 'loading') {
    document.addEventListener('DOMContentLoaded', initPF);
  } else {
    initPF();
  }
})();
/* END OF CALC-PF.JS */
