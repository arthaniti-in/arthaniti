/* ArthaNiti Modular Group Insurance Calculator (AGIF / AFGIS / NGIF / CGEGIS)
 * Independently editable/replaceable module.
 * Computes maturity benefit from Enrolment / Commission / Joining Date to Retirement Date
 * using historical subscription slabs, saving element %, and annual/quarterly compounding,
 * plus optional Post-Retirement Extended Insurance (EI / PRDIES) deduction & Pension integration.
 */
(function () {
  const AGIF_SCHEMES = {
    agif_jco: {
      name: 'Army — AGIF (JCOs / OR / Jawans)',
      shortName: 'AGIF (JCO/OR)',
      service: 'army',
      cover: 7500000,
      coverNote: '₹75 Lakh Life Cover • ₹12.5 Lakh Disability Cover (100%)',
      defaultRate: 8.70,
      savingPct: 81.0,
      eiCover: 1500000,
      eiPremium: 120000,
      eiNote: 'EI Cover ₹15 Lakh (30 yrs / age 75) • Refundable 1-time premium ₹1,20,000',
      cgegisRule: false,
      // Historical monthly subscription slabs (approx official milestones)
      slabs: [
        { from: '1976-01-01', sub: 500, savPct: 75 },
        { from: '1998-01-01', sub: 1000, savPct: 78 },
        { from: '2008-01-01', sub: 2000, savPct: 80 },
        { from: '2013-09-01', sub: 2500, savPct: 81.3 },
        { from: '2022-04-01', sub: 5000, savPct: 81.0 },
        { from: '2025-04-01', sub: 7500, savPct: 81.0 }
      ]
    },
    agif_off: {
      name: 'Army — AGIF (Officers: Lt to Gen)',
      shortName: 'AGIF (Officers)',
      service: 'army',
      cover: 12500000,
      coverNote: '₹1.25 Crore Life Cover • ₹25 Lakh Disability Cover (100%)',
      defaultRate: 8.70,
      savingPct: 81.0,
      eiCover: 3000000,
      eiPremium: 275000,
      eiNote: 'EI Cover ₹30 Lakh (26 yrs / age 80) • Refundable 1-time premium ₹2,75,000',
      cgegisRule: false,
      slabs: [
        { from: '1976-01-01', sub: 1000, savPct: 75 },
        { from: '1998-01-01', sub: 2000, savPct: 78 },
        { from: '2008-01-01', sub: 4000, savPct: 80 },
        { from: '2013-09-01', sub: 5000, savPct: 80.5 },
        { from: '2022-04-01', sub: 10000, savPct: 81.0 },
        { from: '2025-04-01', sub: 12500, savPct: 81.0 }
      ]
    },
    afgis_off: {
      name: 'Air Force — AFGIS (Officers)',
      shortName: 'AFGIS (Officers)',
      service: 'airforce',
      cover: 11000000,
      coverNote: '₹1.10 Crore Base Cover (+ ₹15 Lakh Flying Branch Extra)',
      defaultRate: 8.50,
      savingPct: 80.0,
      eiCover: 3000000,
      eiPremium: 0,
      eiNote: 'Post-Retirement Insurance Scheme (PRIS) available as per AFGIS rules',
      cgegisRule: false,
      slabs: [
        { from: '1980-01-01', sub: 1500, savPct: 78 },
        { from: '2008-01-01', sub: 4000, savPct: 80 },
        { from: '2013-01-01', sub: 5000, savPct: 80 },
        { from: '2020-04-01', sub: 6400, savPct: 80 }
      ]
    },
    afgis_air: {
      name: 'Air Force — AFGIS (Airmen)',
      shortName: 'AFGIS (Airmen)',
      service: 'airforce',
      cover: 5000000,
      coverNote: '₹50 Lakh Life Cover (Airmen) • NCs(E): ₹25 Lakh (override sub to ₹1,600)',
      defaultRate: 8.50,
      savingPct: 80.0,
      eiCover: 1500000,
      eiPremium: 0,
      eiNote: 'Post-Retirement Insurance Scheme (PRIS) available as per AFGIS rules',
      cgegisRule: false,
      slabs: [
        { from: '1980-01-01', sub: 800, savPct: 78 },
        { from: '2008-01-01', sub: 2000, savPct: 80 },
        { from: '2013-01-01', sub: 2500, savPct: 80 },
        { from: '2020-04-01', sub: 3200, savPct: 80 }
      ]
    },
    ngif_off: {
      name: 'Navy — NGIF / NGIS (Officers)',
      shortName: 'NGIF (Officers)',
      service: 'navy',
      cover: 12500000,
      coverNote: '₹1.25 Crore GGIS Cover (+ ₹15 Lakh ADGIS for Aviation/Submarine/MARCOS)',
      defaultRate: 8.50,
      savingPct: 87.3,
      eiCover: 6000000,
      eiPremium: 315250,
      eiNote: 'PRDIES Cover ₹60 Lakh (30 yrs / age 75) • 1-time premium ₹3,15,250',
      cgegisRule: false,
      slabs: [
        { from: '1980-01-01', sub: 2000, savPct: 80 },
        { from: '2008-01-01', sub: 4000, savPct: 82 },
        { from: '2013-01-01', sub: 5000, savPct: 84 },
        { from: '2020-04-01', sub: 10000, savPct: 87.3 }
      ]
    },
    ngif_sail: {
      name: 'Navy — NGIF / NGIS (Sailors)',
      shortName: 'NGIF (Sailors)',
      service: 'navy',
      cover: 7500000,
      coverNote: '₹75 Lakh GGIS Cover (+ ₹7 Lakh ADGIS for High-Risk Branches)',
      defaultRate: 8.50,
      savingPct: 89.0,
      eiCover: 3000000,
      eiPremium: 185500,
      eiNote: 'PRDIES Cover ₹30 Lakh (30 yrs / age 75) • 1-time premium ₹1,85,500',
      cgegisRule: false,
      slabs: [
        { from: '1980-01-01', sub: 1000, savPct: 80 },
        { from: '2008-01-01', sub: 2000, savPct: 82 },
        { from: '2013-01-01', sub: 2500, savPct: 85 },
        { from: '2020-04-01', sub: 5000, savPct: 89.0 }
      ]
    },
    cgegis_a: {
      name: 'Civilian — CGEGIS Group A (Level 10+ • ₹120/mo)',
      shortName: 'CGEGIS Grp A',
      service: 'civil',
      cover: 120000,
      coverNote: '₹1,20,000 Life Cover • 8 Units (70% Savings ₹84 + 30% Insurance ₹36)',
      defaultRate: 7.10,
      savingPct: 70.0,
      eiCover: 0,
      eiPremium: 0,
      eiNote: 'CGEGIS Savings Fund matures on retirement (calendar year Jan–Dec rule)',
      cgegisRule: true,
      slabs: [
        { from: '1982-01-01', sub: 80, savPct: 70 },
        { from: '1990-01-01', sub: 120, savPct: 70 }
      ]
    },
    cgegis_b: {
      name: 'Civilian — CGEGIS Group B (Level 6–9 • ₹60/mo)',
      shortName: 'CGEGIS Grp B',
      service: 'civil',
      cover: 60000,
      coverNote: '₹60,000 Life Cover • 4 Units (70% Savings ₹42 + 30% Insurance ₹18)',
      defaultRate: 7.10,
      savingPct: 70.0,
      eiCover: 0,
      eiPremium: 0,
      eiNote: 'CGEGIS Savings Fund matures on retirement (calendar year Jan–Dec rule)',
      cgegisRule: true,
      slabs: [
        { from: '1982-01-01', sub: 40, savPct: 70 },
        { from: '1990-01-01', sub: 60, savPct: 70 }
      ]
    },
    cgegis_c: {
      name: 'Civilian — CGEGIS Group C (Level 1–5 • ₹30/mo)',
      shortName: 'CGEGIS Grp C',
      service: 'civil',
      cover: 30000,
      coverNote: '₹30,000 Life Cover • 2 Units (70% Savings ₹21 + 30% Insurance ₹9)',
      defaultRate: 7.10,
      savingPct: 70.0,
      eiCover: 0,
      eiPremium: 0,
      eiNote: 'CGEGIS Savings Fund matures on retirement (calendar year Jan–Dec rule)',
      cgegisRule: true,
      slabs: [
        { from: '1982-01-01', sub: 20, savPct: 70 },
        { from: '1990-01-01', sub: 30, savPct: 70 }
      ]
    }
  };

  function fmtINR(n) {
    return '₹' + Math.round(Number(n) || 0).toLocaleString('en-IN');
  }

  function parseYMD(str) {
    if (!str) return null;
    const p = str.split('-').map(Number);
    if (p.length !== 3 || !p[0] || !p[1] || !p[2]) return null;
    return { y: p[0], m: p[1], d: p[2] };
  }

  function fmtDateStr(y, m, d) {
    const mm = String(m).padStart(2, '0');
    const dd = String(d).padStart(2, '0');
    return `${y}-${mm}-${dd}`;
  }

  function getSlabForMonth(slabs, y, m) {
    const key = fmtDateStr(y, m, 1);
    let active = slabs[0];
    for (let i = 0; i < slabs.length; i++) {
      if (slabs[i].from <= key) active = slabs[i];
    }
    return active;
  }

  function onAgifSchemeChange() {
    const sel = document.getElementById('agScheme');
    if (!sel) return;
    const sc = AGIF_SCHEMES[sel.value] || AGIF_SCHEMES.agif_jco;
    const rateEl = document.getElementById('agRate');
    const savEl = document.getElementById('agSavingPct');
    const infoEl = document.getElementById('agSchemeInfo');
    const eiWrap = document.getElementById('agEiRow');
    const eiLbl = document.getElementById('agEiLabel');

    if (rateEl) rateEl.value = sc.defaultRate.toFixed(2);
    if (savEl) savEl.value = sc.savingPct.toFixed(1);
    if (infoEl) {
      const latestSlab = sc.slabs[sc.slabs.length - 1];
      infoEl.innerHTML = `<strong>${sc.shortName}:</strong> Current Sub <strong>${fmtINR(latestSlab.sub)}/mo</strong> • ${sc.coverNote}`;
    }
    if (eiWrap && eiLbl) {
      if (sc.eiPremium > 0) {
        eiWrap.style.display = 'flex';
        eiLbl.textContent = `Deduct Post-Retirement EI / PRDIES Premium (${fmtINR(sc.eiPremium)} for ${fmtINR(sc.eiCover)} Cover)`;
      } else {
        eiWrap.style.display = 'none';
      }
    }
    calcAGIF();
  }

  function calcAGIF() {
    const sel = document.getElementById('agScheme');
    const joinEl = document.getElementById('agJoinDate');
    const retEl = document.getElementById('agRetDate');
    const rateEl = document.getElementById('agRate');
    const savEl = document.getElementById('agSavingPct');
    const customSubEl = document.getElementById('agCustomSub');
    const deductEiEl = document.getElementById('agDeductEi');
    const resEl = document.getElementById('agRes');
    if (!sel || !joinEl || !retEl || !resEl) return;

    const sc = AGIF_SCHEMES[sel.value] || AGIF_SCHEMES.agif_jco;
    const jDate = parseYMD(joinEl.value);
    const rDate = parseYMD(retEl.value);

    if (!jDate || !rDate) {
      resEl.innerHTML = '<div class="warn-strip">Please select both Enrolment / Joining Date and Retirement / Discharge Date.</div>';
      return;
    }

    const totalMonths = (rDate.y - jDate.y) * 12 + (rDate.m - jDate.m) + 1;
    if (totalMonths <= 0) {
      resEl.innerHTML = '<div class="warn-strip">Retirement / Discharge Date must be after the Enrolment / Joining Date.</div>';
      return;
    }
    if (totalMonths > 660) {
      resEl.innerHTML = '<div class="warn-strip">Service span exceeds 55 years. Please verify the entered dates.</div>';
      return;
    }

    const annualRate = Math.max(0, Number(rateEl?.value) || sc.defaultRate);
    const customSub = Math.max(0, Number(customSubEl?.value) || 0);
    const customSavPct = Math.min(100, Math.max(10, Number(savEl?.value) || sc.savingPct));
    const useCustomSav = Math.abs(customSavPct - sc.savingPct) > 0.05;

    // CGEGIS special rule: if joined on or after 2nd Jan, savings fund starts from 1st Jan of next calendar year
    const cgegisSavingsStartY = (sc.cgegisRule && (jDate.m > 1 || jDate.d > 1)) ? (jDate.y + 1) : jDate.y;
    const cgegisSavingsStartM = (sc.cgegisRule && (jDate.m > 1 || jDate.d > 1)) ? 1 : jDate.m;

    let balance = 0;
    let totalGrossPaid = 0;
    let totalSavingsContrib = 0;
    let totalRiskContrib = 0;
    let fyInterestAcc = 0;
    let cgegisInsOnlyMonths = 0;

    let cy = jDate.y;
    let cm = jDate.m;
    const monthlyRate = annualRate / 1200;

    for (let i = 0; i < totalMonths; i++) {
      const slab = getSlabForMonth(sc.slabs, cy, cm);
      const sub = customSub > 0 ? customSub : slab.sub;
      const effSavPct = (customSub > 0 || useCustomSav) ? customSavPct : slab.savPct;

      let savPart = 0;
      let riskPart = 0;

      if (sc.cgegisRule && (cy < cgegisSavingsStartY || (cy === cgegisSavingsStartY && cm < cgegisSavingsStartM))) {
        // Joining year after Jan 1: only 30% Insurance portion deducted, 0% Savings Fund
        riskPart = sub * ((100 - effSavPct) / 100);
        savPart = 0;
        cgegisInsOnlyMonths++;
      } else {
        savPart = sub * (effSavPct / 100);
        riskPart = sub - savPart;
      }

      totalGrossPaid += (savPart + riskPart);
      totalSavingsContrib += savPart;
      totalRiskContrib += riskPart;

      balance += savPart;
      fyInterestAcc += balance * monthlyRate;

      // Credit accrued interest: quarterly for CGEGIS (Mar/Jun/Sep/Dec), annually (Mar) for AGIF/AFGIS/NGIF
      if (sc.cgegisRule) {
        if (cm % 3 === 0 || i === totalMonths - 1) {
          balance += fyInterestAcc;
          fyInterestAcc = 0;
        }
      } else {
        if (cm === 3 || i === totalMonths - 1) {
          balance += fyInterestAcc;
          fyInterestAcc = 0;
        }
      }

      cm++;
      if (cm > 12) { cm = 1; cy++; }
    }

    const grossMaturity = Math.round(balance);
    const interestEarned = Math.max(0, Math.round(grossMaturity - totalSavingsContrib));
    const eiDeduction = (sc.eiPremium > 0 && deductEiEl && deductEiEl.checked) ? sc.eiPremium : 0;
    const netMaturity = Math.max(0, grossMaturity - eiDeduction);

    const yrs = Math.floor(totalMonths / 12);
    const remMos = totalMonths % 12;
    const durLabel = `${yrs} yrs${remMos ? ' ' + remMos + ' mos' : ''} (${totalMonths} mos)`;

    const latestSub = customSub > 0 ? customSub : sc.slabs[sc.slabs.length - 1].sub;

    // Build historical slab summary rows for collapsible formula section
    const slabRowsHtml = sc.slabs.map(s => {
      const sv = Math.round(s.sub * (s.savPct / 100));
      const rk = s.sub - sv;
      return `<tr><td>${s.from}</td><td>${fmtINR(s.sub)}</td><td>${fmtINR(sv)} (${s.savPct}%)</td><td>${fmtINR(rk)}</td></tr>`;
    }).join('');

    const cgegisNoteHtml = (sc.cgegisRule && cgegisInsOnlyMonths > 0)
      ? `<div style="font-size:10px; color:#92400E; background:#FFFBEB; border:1px solid #FDE68A; border-radius:6px; padding:5px 7px; margin-top:7px;">📌 <strong>CGEGIS Rule Applied:</strong> Joined after 1 Jan — first ${cgegisInsOnlyMonths} month(s) deducted insurance cover only (30%); Savings Fund (70%) started w.e.f. 01 Jan ${cgegisSavingsStartY}.</div>`
      : '';

    resEl.innerHTML = `
      <div style="background:linear-gradient(135deg,#0F1E33,#1E3A5F); color:#FFFFFF; border-radius:9px; padding:11px 12px; text-align:center; margin-bottom:8px;">
        <div style="font-size:10.5px; color:#CBD5E1; font-weight:700;">${sc.shortName} • Estimated Net Maturity In-Hand</div>
        <div style="font-size:24px; font-weight:900; color:#FBBF24; letter-spacing:0.3px; margin:3px 0;">${fmtINR(netMaturity)}</div>
        <div style="font-size:10.5px; color:#93C5FD; font-weight:700;">Service Span: ${durLabel} • Rate: ${annualRate.toFixed(2)}% p.a.</div>
      </div>

      <table class="log-tbl" style="font-size:11.5px; width:100%;">
        <tbody>
          <tr><td>In-Service Life Cover</td><td style="text-align:right; font-weight:800; color:#047857;">${fmtINR(sc.cover)}</td></tr>
          <tr><td>Active Monthly Subscription</td><td style="text-align:right; font-weight:700;">${fmtINR(latestSub)}/mo</td></tr>
          <tr><td>Total Subscription Paid</td><td style="text-align:right;">${fmtINR(totalGrossPaid)}</td></tr>
          <tr><td>Savings Element Contributed</td><td style="text-align:right;">${fmtINR(totalSavingsContrib)}</td></tr>
          <tr><td>Insurance / Risk Cost Deducted</td><td style="text-align:right; color:#64748B;">${fmtINR(totalRiskContrib)}</td></tr>
          <tr><td>Estimated Interest / Bonus Accrued</td><td style="text-align:right; font-weight:800; color:#1D4ED8;">+${fmtINR(interestEarned)}</td></tr>
          <tr style="background:#F8FAFC;"><td><strong>Gross Maturity Benefit</strong></td><td style="text-align:right;"><strong>${fmtINR(grossMaturity)}</strong></td></tr>
          ${eiDeduction > 0 ? `<tr><td>Less: Post-Retirement EI / PRDIES</td><td style="text-align:right; color:#B91C1C; font-weight:700;">−${fmtINR(eiDeduction)}</td></tr>` : ''}
          <tr style="background:#ECFDF5;"><td><strong style="color:#065F46;">Net Maturity Payable (Synced to Pension)</strong></td><td style="text-align:right;"><strong style="color:#065F46;">${fmtINR(netMaturity)}</strong></td></tr>
        </tbody>
      </table>
      ${cgegisNoteHtml}
      <div style="font-size:10px; color:#475569; margin-top:6px; line-height:1.35;">🛡️ ${sc.eiNote}. <em>Indicative estimate — verify final claim with official AGIF / AFGIS / NGIF / MoF CGEGIS maturity table.</em></div>

      <div class="ag-formula-part" style="margin-top:9px; padding:8px; background:#F8FAFC; border:1px solid #CBD5E1; border-radius:7px;">
        <div style="font-size:11px; font-weight:800; color:#162A45; margin-bottom:4px;">📐 Maturity Formula &amp; Historical Slab Schedule</div>
        <div style="font-size:10px; color:#334155; line-height:1.4; margin-bottom:6px;">
          • Every month from Enrolment to Retirement, <strong>Saving Element = Monthly Subscription × Saving %</strong> is added to the Maturity Fund.<br />
          • Monthly interest = <code>Running Balance × (Rate / 1200)</code>, compounded ${sc.cgegisRule ? '<strong>quarterly</strong> (CGEGIS)' : '<strong>annually in March</strong> (MMF)'}.<br />
          • Leaving <em>Custom Subscription</em> blank auto-applies the historical slabs below:
        </div>
        <div style="overflow-x:auto;">
          <table class="log-tbl" style="font-size:10px; width:100%;">
            <thead><tr><th>Effective From</th><th>Monthly Sub</th><th>Saving Part</th><th>Risk Part</th></tr></thead>
            <tbody>${slabRowsHtml}</tbody>
          </table>
        </div>
      </div>

      <div style="display:flex; gap:6px; margin-top:8px;">
        <button type="button" class="btn-primary" style="background:#0F766E; padding:7px 10px; font-size:11px;" onclick="sendAgifToPension()">🎖️ View Combined Total in Pension Calculator →</button>
      </div>
    `;

    // Publish to shared ArthaNiti retirement store for live Pension Calculator integration
    window.arthaCalcStore = window.arthaCalcStore || {};
    window.arthaCalcStore.agif = {
      schemeKey: sel.value,
      schemeName: sc.shortName,
      grossMaturity,
      netMaturity,
      eiDeduction,
      joinDate: joinEl.value,
      retDate: retEl.value
    };
    try {
      window.dispatchEvent(new CustomEvent('arthaniti:corpusupdate', { detail: { source: 'agif' } }));
    } catch (e) {}
  }

  window.onAgifSchemeChange = onAgifSchemeChange;
  window.calcAGIF = calcAGIF;

  window.toggleAgifFormula = function () {
    const pane = document.getElementById('pane-agif');
    const btn = document.getElementById('agFormulaToggle');
    const lbl = document.getElementById('agFormulaToggleLbl');
    if (!pane || !btn || !lbl) return;
    const open = pane.classList.toggle('show-formula');
    btn.setAttribute('aria-expanded', open ? 'true' : 'false');
    lbl.setAttribute('data-i18n', open ? 'ag.hideFormula' : 'ag.showFormula');
    lbl.textContent = open ? '🙈 Hide Formula ▴' : 'ℹ️ Formula & Slabs ▾';
    try { window.dispatchEvent(new CustomEvent('arthaniti:refreshi18n')); } catch (e) {}
  };

  window.sendAgifToPension = function () {
    if (typeof window.syncCorpusToPension === 'function') window.syncCorpusToPension('agif', true);
    if (typeof window.switchTab === 'function') window.switchTab('pension');
  };

  function initAGIF() {
    const joinEl = document.getElementById('agJoinDate');
    const retEl = document.getElementById('agRetDate');
    if (joinEl && !joinEl.value) joinEl.value = '2000-01-01';
    if (retEl && !retEl.value) retEl.value = '2028-01-31';
    onAgifSchemeChange();
  }

  if (document.readyState === 'loading') {
    document.addEventListener('DOMContentLoaded', initAGIF);
  } else {
    initAGIF();
  }
})();
/* END OF CALC-AGIF.JS */
