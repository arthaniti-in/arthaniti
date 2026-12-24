/* ============================================================================
 * ArthaNiti — 7th CPC Promotion / MACP Pay Fixation & OPTFIX Calculator
 * Compares Option 1 (Date of Promotion) vs Option 2 (Date of Next Increment - DNI)
 * Supports both Defence (Army Pay Rules 2017) & Civilian (CCS RP Rules / FR 22).
 * ============================================================================ */

(function () {
  function fmtInr(n) {
    return '₹' + Math.round(n || 0).toLocaleString('en-IN');
  }

  function addMonthsYM(year, month, delta) {
    const total = year * 12 + (month - 1) + delta;
    return { y: Math.floor(total / 12), m: (total % 12) + 1 };
  }

  function fmtMonthYear(y, m) {
    const mn = ['Jan', 'Feb', 'Mar', 'Apr', 'May', 'Jun', 'Jul', 'Aug', 'Sep', 'Oct', 'Nov', 'Dec'];
    return `${mn[m - 1]} ${y}`;
  }

  function fmtDateStr(y, m, d) {
    const mn = ['Jan', 'Feb', 'Mar', 'Apr', 'May', 'Jun', 'Jul', 'Aug', 'Sep', 'Oct', 'Nov', 'Dec'];
    return `${String(d).padStart(2, '0')} ${mn[m - 1]} ${y}`;
  }

  // Next 1 Jan or 1 Jul after completing at least 6 months from (y, m, d)
  function nextIncrementAfter6Months(y, m, d) {
    if (m === 1 && d === 1) return { y: y, m: 7 };          // 01 Jan -> 01 Jul same year (6m)
    if (m >= 1 && m <= 6) return { y: y + 1, m: 1 };        // 02 Jan - 30 Jun -> 01 Jan next year
    if (m === 7 && d === 1) return { y: y + 1, m: 1 };      // 01 Jul -> 01 Jan next year (6m)
    return { y: y + 1, m: 7 };                              // 02 Jul - 31 Dec -> 01 Jul next year
  }

  // Next occurrence of employee's existing DNI (1 Jan or 1 Jul) strictly on/after promotion date
  function nextExistingDNI(promY, promM, promD, dniMonth) {
    if (dniMonth === 1) {
      if (promM === 1 && promD === 1) return { y: promY, m: 1, sameDay: true };
      return { y: promY + 1, m: 1, sameDay: false };
    } else {
      if (promM === 7 && promD === 1) return { y: promY, m: 7, sameDay: true };
      if (promM < 7) return { y: promY, m: 7, sameDay: false };
      return { y: promY + 1, m: 7, sameDay: false };
    }
  }

  function populateFixationLevels() {
    const mx = window.ARTHANITI_MATRIX;
    if (!mx) return;
    const mode = document.getElementById('fMode').value;
    const list = mx.data[mode] || mx.data.defence;

    const fromEl = document.getElementById('fFromLevel');
    const toEl = document.getElementById('fToLevel');
    const prevFrom = fromEl.value;
    const prevTo = toEl.value;

    fromEl.innerHTML = list.map(l => `<option value="${l.id}">${l.label} (₹${l.start.toLocaleString('en-IN')}+)</option>`).join('');
    toEl.innerHTML = list.map(l => `<option value="${l.id}">${l.label} (₹${l.start.toLocaleString('en-IN')}+)</option>`).join('');

    if (list.some(l => l.id === prevFrom)) fromEl.value = prevFrom;
    else fromEl.value = mode === 'defence' ? '5' : '6';

    if (list.some(l => l.id === prevTo)) toEl.value = prevTo;
    else toEl.value = mode === 'defence' ? '6' : '7';

    onFixFromLevelChange();
  }

  window.onFixModeChange = function () {
    populateFixationLevels();
  };

  window.onFixFromLevelChange = function () {
    const mx = window.ARTHANITI_MATRIX;
    if (!mx) return;
    const mode = document.getElementById('fMode').value;
    const fromId = document.getElementById('fFromLevel').value;
    const fromLvl = mx.getLevel(mode, fromId);
    const list = mx.data[mode];

    // Auto-advance promoted level if currently <= feeder level
    const fromIdx = list.findIndex(l => l.id === fromId);
    const toEl = document.getElementById('fToLevel');
    const toIdx = list.findIndex(l => l.id === toEl.value);
    if (toIdx <= fromIdx && fromIdx < list.length - 1) {
      toEl.value = list[fromIdx + 1].id;
    }

    // Populate Basic Pay cells for Feeder Level
    const cellEl = document.getElementById('fCell');
    cellEl.innerHTML = fromLvl.cells.map((v, i) =>
      `<option value="${i}">Cell ${i + 1} — ₹${v.toLocaleString('en-IN')}</option>`
    ).join('');
    if (fromLvl.cells.length > 5) cellEl.value = '5';
    calcFixation();
  };

  window.calcFixation = function () {
    const mx = window.ARTHANITI_MATRIX;
    const resEl = document.getElementById('fixRes');
    if (!mx || !resEl) return;

    const mode = document.getElementById('fMode').value;
    const fromLvl = mx.getLevel(mode, document.getElementById('fFromLevel').value);
    const toLvl = mx.getLevel(mode, document.getElementById('fToLevel').value);
    const cellIdx0 = Math.max(0, Math.min(fromLvl.cells.length - 1, Number(document.getElementById('fCell').value) || 0));
    const promDateVal = document.getElementById('fPromDate').value || '2026-03-15';
    const dniMonth = Number(document.getElementById('fDni').value) || 7;
    const daRate = Math.max(0, Number(document.getElementById('fDa').value) || 63);
    const monthsHorizon = Number(document.getElementById('fMonths').value) || 24;

    const [pY, pM, pD] = promDateVal.split('-').map(Number);
    const curPay = fromLvl.cells[cellIdx0];

    if (toLvl.start <= fromLvl.start) {
      resEl.innerHTML = '<div class="warn-strip">⚠️ Promoted Level must be higher than Current (Feeder) Pay Level.</div>';
      return;
    }

    // --- OPTION 1: Fixation on Date of Promotion ---
    // Step 1: 1 notional increment in feeder level (next cell down)
    const opt1FeederIdx = Math.min(cellIdx0 + 1, fromLvl.cells.length - 1);
    const opt1NotionalPay = fromLvl.cells[opt1FeederIdx];
    // Step 2: Equal or next higher cell in promoted level
    const opt1Start = mx.findEqualOrNextCell(toLvl, opt1NotionalPay);
    const opt1FirstIncr = nextIncrementAfter6Months(pY, pM, pD);

    // --- OPTION 2: OPTFIX (Fixation from Date of Next Increment - DNI) ---
    const dniInfo = nextExistingDNI(pY, pM, pD, dniMonth);
    const opt2NotRequired = dniInfo.sameDay;

    // On Promotion Date: placed directly at equal or next higher cell in promoted level (NO notional increment)
    const opt2Interim = mx.findEqualOrNextCell(toLvl, curPay);

    // On DNI: 2 increments in feeder level (1 annual + 1 promotional) -> placed in promoted level
    const opt2FeederIdx = Math.min(cellIdx0 + 2, fromLvl.cells.length - 1);
    const opt2TwoIncrPay = fromLvl.cells[opt2FeederIdx];
    const opt2FinalOnDni = mx.findEqualOrNextCell(toLvl, opt2TwoIncrPay);
    // Subsequent increment: 6 months after DNI (alternate 1 Jan / 1 Jul), then annually!
    const opt2NextIncr = dniMonth === 7
      ? { y: dniInfo.y + 1, m: 1 }
      : { y: dniInfo.y, m: 7 };

    // Simulate month-by-month Basic Pay over horizon starting from promotion month
    let opt1CellIdx = opt1Start.cellIndex - 1;
    let opt2CellIdx = opt2NotRequired ? opt1CellIdx : (opt2Interim.cellIndex - 1);

    let sumOpt1 = 0;
    let sumOpt2 = 0;
    const milestones = [];

    for (let k = 0; k < monthsHorizon; k++) {
      const { y, m } = addMonthsYM(pY, pM, k);
      let eventTxt = [];

      // Option 1 progression
      if (k > 0) {
        const afterFirst1 = (y > opt1FirstIncr.y) || (y === opt1FirstIncr.y && m >= opt1FirstIncr.m);
        if (afterFirst1 && m === opt1FirstIncr.m) {
          opt1CellIdx = Math.min(opt1CellIdx + 1, toLvl.cells.length - 1);
          eventTxt.push('Opt-1 Incr');
        }
      }
      const pay1 = toLvl.cells[opt1CellIdx];

      // Option 2 progression
      if (opt2NotRequired) {
        opt2CellIdx = opt1CellIdx;
      } else if (k > 0) {
        if (y === dniInfo.y && m === dniInfo.m) {
          opt2CellIdx = opt2FinalOnDni.cellIndex - 1;
          eventTxt.push('Opt-2 Re-fix on DNI');
        } else {
          const afterNext2 = (y > opt2NextIncr.y) || (y === opt2NextIncr.y && m >= opt2NextIncr.m);
          if (afterNext2 && m === opt2NextIncr.m) {
            opt2CellIdx = Math.min(opt2CellIdx + 1, toLvl.cells.length - 1);
            eventTxt.push('Opt-2 Incr');
          }
        }
      }
      const pay2 = toLvl.cells[opt2CellIdx];

      const gross1 = pay1 + Math.round(pay1 * daRate / 100);
      const gross2 = pay2 + Math.round(pay2 * daRate / 100);
      sumOpt1 += gross1;
      sumOpt2 += gross2;

      if (k === 0 || eventTxt.length > 0 || k === monthsHorizon - 1) {
        milestones.push({
          ym: fmtMonthYear(y, m),
          note: k === 0 ? 'Promotion' : (eventTxt.length ? eventTxt.join(' / ') : `Month ${monthsHorizon}`),
          p1: pay1,
          p2: pay2
        });
      }
    }

    const diff = sumOpt2 - sumOpt1;
    let verdictHtml = '';
    if (opt2NotRequired) {
      verdictHtml = `<div style="background:#EFF6FF; border:1px solid #93C5FD; color:#1E3A8A; padding:8px 10px; border-radius:8px; margin-bottom:8px; font-size:12px;">
        <strong>ℹ️ Option Not Required:</strong> Your promotion falls on your exact DNI (<strong>${fmtDateStr(pY, pM, pD)}</strong>). Under 7th CPC rules, you automatically receive your annual increment + promotional increment on the same day.
      </div>`;
    } else if (diff > 0) {
      verdictHtml = `<div style="background:#ECFDF5; border:1.5px solid #10B981; color:#065F46; padding:8px 10px; border-radius:8px; margin-bottom:8px; font-size:12px;">
        <strong>✅ Recommended: OPTION 2 (OPTFIX from DNI — ${fmtDateStr(dniInfo.y, dniInfo.m, 1)})</strong><br />
        More beneficial by approx. <strong>${fmtInr(diff)}</strong> over ${monthsHorizon} months (Basic + ${daRate}% DA), with higher running Basic Pay!
      </div>`;
    } else if (diff < 0) {
      verdictHtml = `<div style="background:#FFFBEB; border:1.5px solid #F59E0B; color:#92400E; padding:8px 10px; border-radius:8px; margin-bottom:8px; font-size:12px;">
        <strong>✅ Recommended: OPTION 1 (Fixation on Date of Promotion — ${fmtDateStr(pY, pM, pD)})</strong><br />
        More beneficial by approx. <strong>${fmtInr(Math.abs(diff))}</strong> over ${monthsHorizon} months (Basic + ${daRate}% DA).
      </div>`;
    } else {
      verdictHtml = `<div style="background:#F8FAFC; border:1px solid #CBD5E1; color:#162A45; padding:8px 10px; border-radius:8px; margin-bottom:8px; font-size:12px;">
        <strong>⚖️ Both Options Equal:</strong> Total Basic + DA over ${monthsHorizon} months is identical (${fmtInr(sumOpt1)}).
      </div>`;
    }

    const timelineRows = milestones.map(m =>
      `<tr>
        <td style="padding:5px;"><strong>${m.ym}</strong><span class="log-sub">${m.note}</span></td>
        <td style="padding:5px;">${fmtInr(m.p1)}</td>
        <td style="padding:5px;">${fmtInr(m.p2)}</td>
        <td style="padding:5px;" class="${m.p2 > m.p1 ? 'up' : (m.p2 < m.p1 ? 'dn' : '')}">${m.p2 >= m.p1 ? '+' : ''}${fmtInr(m.p2 - m.p1)}</td>
      </tr>`
    ).join('');

    resEl.innerHTML = verdictHtml +
      `<div class="res-row"><span>Current Feeder Basic (${fromLvl.label}, Cell ${cellIdx0 + 1})</span><span><strong>${fmtInr(curPay)}</strong></span></div>` +
      `<div class="res-row"><span><strong>Option 1</strong> (On Promo: 1 Incr → ${fmtInr(opt1NotionalPay)})</span><span><strong>${fmtInr(opt1Start.pay)}</strong> (Cell ${opt1Start.cellIndex})</span></div>` +
      `<div class="res-row"><span>↳ Opt-1 Next Increment Date</span><span>${fmtDateStr(opt1FirstIncr.y, opt1FirstIncr.m, 1)}</span></div>` +
      `<div class="res-row"><span><strong>Option 2</strong> (Interim on Promo — Direct Cell)</span><span>${fmtInr(opt2Interim.pay)} (Cell ${opt2Interim.cellIndex})</span></div>` +
      `<div class="res-row"><span>↳ Opt-2 Re-fixed on DNI ${fmtDateStr(dniInfo.y, dniInfo.m, 1)} (2 Incr → ${fmtInr(opt2TwoIncrPay)})</span><span><strong>${fmtInr(opt2FinalOnDni.pay)}</strong> (Cell ${opt2FinalOnDni.cellIndex})</span></div>` +
      `<div class="res-row"><span>↳ Opt-2 Subsequent Increment (6 Months Later)</span><span>${fmtDateStr(opt2NextIncr.y, opt2NextIncr.m, 1)}</span></div>` +
      `<div class="res-row" style="color:#1E40AF;"><span>${monthsHorizon}-Month Total (Basic + ${daRate}% DA): Opt-1 vs Opt-2</span><span>${fmtInr(sumOpt1)} vs <strong>${fmtInr(sumOpt2)}</strong></span></div>` +
      `<div style="margin-top:8px; overflow-x:auto; border:1px solid #CBD5E1; border-radius:6px; background:#FFFFFF;">
        <table class="log-tbl" style="font-size:11px;">
          <thead><tr><th style="padding:5px;">Stage</th><th style="padding:5px;">Opt-1 Basic</th><th style="padding:5px;">Opt-2 Basic</th><th style="padding:5px;">Opt-2 Diff</th></tr></thead>
          <tbody>${timelineRows}</tbody>
        </table>
      </div>`;
  };

  document.addEventListener('DOMContentLoaded', () => {
    const pd = document.getElementById('fPromDate');
    if (pd && !pd.value) {
      const now = new Date();
      pd.value = `${now.getFullYear()}-${String(now.getMonth() + 1).padStart(2, '0')}-${String(now.getDate()).padStart(2, '0')}`;
    }
    populateFixationLevels();
  });
})();
/* END OF CALC-FIXATION.JS */
