/* ============================================================================
 * ArthaNiti — Pension, Commutation, Gratuity & Leave Encashment Calculator
 * Reads commutation purchase values dynamically from `commutation-factors.js`.
 * Supports both Defence / Army (MSP + up to 50% Commutation) & Civilian (40%).
 * ============================================================================ */

(function () {
  function fmtInr(n) {
    return '₹' + Math.round(n || 0).toLocaleString('en-IN');
  }

  function populateAgeDropdown() {
    const cfg = window.ARTHANITI_COMMUTATION;
    const sel = document.getElementById('penAgeNext');
    const verEl = document.getElementById('penFactorVer');
    if (!cfg || !sel) return;
    if (verEl) verEl.innerText = cfg.versionLabel;

    const ages = Object.keys(cfg.factors).map(Number).sort((a, b) => a - b);
    sel.innerHTML = ages.map(a =>
      `<option value="${a}">Age ${a} (Factor: ${cfg.factors[a].toFixed(3)})</option>`
    ).join('');
    sel.value = '61';
  }

  window.syncAgeFromDates = function () {
    const dobVal = document.getElementById('penDob').value;
    const dorVal = document.getElementById('penDor').value;
    if (!dobVal || !dorVal) return;

    const dob = new Date(dobVal + 'T00:00:00');
    const dor = new Date(dorVal + 'T00:00:00');
    if (isNaN(dob.getTime()) || isNaN(dor.getTime()) || dor <= dob) return;

    // Commutation becomes absolute the day after retirement
    const absDate = new Date(dor.getTime() + 86400000);
    let completedAge = absDate.getFullYear() - dob.getFullYear();
    const hadBirthday = (absDate.getMonth() > dob.getMonth()) ||
      (absDate.getMonth() === dob.getMonth() && absDate.getDate() >= dob.getDate());
    if (!hadBirthday) completedAge -= 1;

    const nextBdayAge = Math.max(20, Math.min(81, completedAge + 1));
    const sel = document.getElementById('penAgeNext');
    if (sel) sel.value = String(nextBdayAge);
    calcPension();
  };

  window.onPenServiceChange = function () {
    const cfg = window.ARTHANITI_COMMUTATION || { civilMaxCommutePct: 40, defenceMaxCommutePct: 50 };
    const cat = document.getElementById('penCat').value;
    const commEl = document.getElementById('penCommPct');
    const maxHint = document.getElementById('penCommMaxHint');
    const isDef = cat !== 'civ';
    const maxPct = isDef ? cfg.defenceMaxCommutePct : cfg.civilMaxCommutePct;
    commEl.max = String(maxPct);
    commEl.value = String(maxPct);
    if (maxHint) maxHint.innerText = `Max ${maxPct}% (${isDef ? 'Defence / Armed Forces' : 'Civilian CCS'})`;
    calcPension();
  };

  window.calcPension = function () {
    const cfg = window.ARTHANITI_COMMUTATION;
    const resEl = document.getElementById('penRes');
    if (!cfg || !resEl) return;

    const cat = document.getElementById('penCat').value;
    const isDef = cat !== 'civ';
    const mspMap = { civ: 0, army_off: 15500, army_mns: 10800, army_jco: 5200, army_majgen: 0 };
    const msp = mspMap[cat] || 0;

    const basic = Math.max(0, Number(document.getElementById('penBasic').value) || 0);
    const extraPay = Math.max(0, Number(document.getElementById('penExtra').value) || 0); // NPA / Group X Pay
    const daRate = Math.max(0, Number(document.getElementById('penDa').value) || 63);
    const yrs = Math.max(0, Number(document.getElementById('penYears').value) || 0);
    const mos = Math.max(0, Math.min(11, Number(document.getElementById('penMonths').value) || 0));
    const elDays = Math.max(0, Math.min(cfg.maxLeaveDays, Number(document.getElementById('penLeave').value) || 0));

    const maxPct = isDef ? cfg.defenceMaxCommutePct : cfg.civilMaxCommutePct;
    let commPct = Math.max(0, Math.min(maxPct, Number(document.getElementById('penCommPct').value) || 0));

    const ageNext = Number(document.getElementById('penAgeNext').value) || 61;
    const factor = cfg.factors[ageNext] || 8.194;

    // 1. Reckonable Emoluments for Pension (Basic + MSP + NPA/Group X)
    const penEmol = basic + msp + extraPay;
    const rawPension = Math.round(penEmol * 0.5);
    const basicPension = penEmol > 0 ? Math.max(cfg.minBasicPension, rawPension) : 0;

    // 2. Commutation Calculation (Rule 5(3): fraction of rupee ignored in commuted monthly pension)
    const commMonthly = Math.floor(basicPension * commPct / 100);
    const commLumpSum = Math.round(commMonthly * 12 * factor);
    const reducedBasicPen = basicPension - commMonthly;
    const drOnFullPen = Math.round(basicPension * daRate / 100);
    const netMonthlyInHand = reducedBasicPen + drOnFullPen;
    const fullMonthlyAfterRestore = basicPension + drOnFullPen;

    // 3. Family Pension
    const famNormal = penEmol > 0 ? Math.max(cfg.minBasicPension, Math.round(penEmol * 0.3)) : 0;
    const famEnhanced = basicPension;

    // 4. Retirement Gratuity (Completed 6-monthly periods; >= 3 months rounds up to next half-year)
    let halfYears = yrs * 2;
    if (mos >= 9) halfYears += 2;
    else if (mos >= 3) halfYears += 1;
    const effHalfYears = Math.min(cfg.maxGratuityHalfYears, halfYears);

    const gratEmol = penEmol + Math.round(penEmol * daRate / 100);
    const gratCeiling = daRate >= 50 ? cfg.gratuityCeilingHighDA : cfg.gratuityCeilingBase;
    const rawGratuity = yrs >= 5 || halfYears >= 10 ? Math.ceil((gratEmol * effHalfYears) / 4) : 0;
    const gratuity = Math.min(gratCeiling, rawGratuity);

    // 5. Accumulated Leave Encashment (Max 300 days)
    const leaveEncash = Math.round((gratEmol / 30) * elDays);

    // 6. Total Lump Sum Retirement Package
    const totalLumpSum = commLumpSum + gratuity + leaveEncash;

    // Restoration Year estimate
    const dorVal = document.getElementById('penDor').value;
    let restoreNote = `After ${cfg.restorationYears} years from commutation`;
    if (dorVal) {
      const dorY = Number(dorVal.split('-')[0]);
      if (dorY) restoreNote = `Approx. ${dorY + cfg.restorationYears} (${cfg.restorationYears} yrs)`;
    }

    resEl.innerHTML =
      `<div class="res-row" style="color:#1E40AF; font-weight:700;"><span>Reckonable Pay (Basic${msp ? ' + MSP' : ''}${extraPay ? ' + NPA/X' : ''})</span><span>${fmtInr(penEmol)}</span></div>` +
      `<div class="res-row"><span>Full Basic Monthly Pension (50%)</span><span><strong>${fmtInr(basicPension)}</strong></span></div>` +
      `<div class="res-row"><span>Commuted Portion (${commPct}% • Factor ${factor.toFixed(3)} @ Age ${ageNext})</span><span>-${fmtInr(commMonthly)}/mo</span></div>` +
      `<div class="res-row"><span>Reduced Basic Pension (for ${cfg.restorationYears} yrs)</span><span>${fmtInr(reducedBasicPen)}/mo</span></div>` +
      `<div class="res-row"><span>Dearness Relief (${daRate}% on FULL ${fmtInr(basicPension)})</span><span>+${fmtInr(drOnFullPen)}/mo</span></div>` +
      `<div class="res-row" style="color:#065F46; font-weight:800;"><span>Net Monthly Pension In-Hand</span><span>${fmtInr(netMonthlyInHand)}/mo</span></div>` +
      `<div class="res-row"><span>Full Monthly Pension After Restoration (${restoreNote})</span><span>${fmtInr(fullMonthlyAfterRestore)}/mo</span></div>` +
      `<div style="margin:8px 0 4px; font-size:11px; font-weight:800; color:#162A45; border-top:1px solid #A7F3D0; padding-top:6px;">Lump-Sum Retirement Benefits</div>` +
      `<div class="res-row"><span>1. Commuted Value of Pension (Tax-Free)</span><span><strong>${fmtInr(commLumpSum)}</strong></span></div>` +
      `<div class="res-row"><span>2. Retirement Gratuity (${effHalfYears} half-yrs, Cap ${fmtInr(gratCeiling)})</span><span><strong>${fmtInr(gratuity)}</strong></span></div>` +
      `<div class="res-row"><span>3. Leave Encashment (${elDays} days EL)</span><span><strong>${fmtInr(leaveEncash)}</strong></span></div>` +
      `<div class="res-row" style="color:#0F1E33; font-weight:800; font-size:13.5px;"><span>Total Lump-Sum Package</span><span>${fmtInr(totalLumpSum)}</span></div>` +
      `<div class="res-row" style="font-size:11px; color:#475569;"><span>Family Pension (Normal 30% / Enhanced 50%)</span><span>${fmtInr(famNormal)} / ${fmtInr(famEnhanced)}</span></div>`;
  };

  document.addEventListener('DOMContentLoaded', () => {
    populateAgeDropdown();
    onPenServiceChange();
  });
})();
/* END OF CALC-PENSION.JS */
