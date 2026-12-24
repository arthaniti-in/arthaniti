/* ============================================================================
 * ArthaNiti — Personnel / Army Number Suffix Alphabet Calculator
 * Exact Formula from `Sfx_Letter_to_No.xlsx`:
 *   1. Pad numeric part with leading '0' to 8 digits.
 *   2. Multiply digits (left to right) by weights [9, 8, 7, 6, 5, 4, 3, 2].
 *   3. Sum all 8 products, then take Remainder = MOD(Sum, 11).
 *   4. Map Remainder: 0:A, 1:F, 2:H, 3:K, 4:L, 5:M, 6:N, 7:P, 8:W, 9:X, 10:Y.
 * ============================================================================ */

(function () {
  const WEIGHTS = [9, 8, 7, 6, 5, 4, 3, 2];
  const MAP = { 0: 'A', 1: 'F', 2: 'H', 3: 'K', 4: 'L', 5: 'M', 6: 'N', 7: 'P', 8: 'W', 9: 'X', 10: 'Y' };

  window.calcSuffixLetter = function () {
    const inpEl = document.getElementById('sfxInput');
    const resEl = document.getElementById('sfxRes');
    if (!inpEl || !resEl) return;

    const raw = (inpEl.value || '').trim().toUpperCase();
    if (!raw) {
      resEl.innerHTML = '<div class="small-muted">Enter a numeric Personnel / Service Number (up to 8 digits), e.g., <strong>6383030</strong> or <strong>06383030X</strong>.</div>';
      return;
    }

    // Extract optional trailing check letter if user pasted full number with suffix
    const trailingMatch = raw.match(/([A-Z])$/);
    const userSuffix = trailingMatch ? trailingMatch[1] : '';
    const digitsOnly = raw.replace(/\D/g, '');

    if (!digitsOnly) {
      resEl.innerHTML = '<div class="warn-strip">⚠️ Please enter digits (0–9) of the personnel number.</div>';
      return;
    }
    if (digitsOnly.length > 8) {
      resEl.innerHTML = `<div class="warn-strip">⚠️ Formula supports up to <strong>8 digits</strong> (entered ${digitsOnly.length} digits). Enter only the 8-digit numeric part.</div>`;
      return;
    }

    const padded = digitsOnly.padStart(8, '0');
    let sum = 0;
    const rows = [];
    for (let i = 0; i < 8; i++) {
      const d = Number(padded[i]);
      const w = WEIGHTS[i];
      const prod = d * w;
      sum += prod;
      rows.push({ pos: i + 1, d, w, prod });
    }

    const rem = sum % 11;
    const letter = MAP[rem];

    let verifyHtml = '';
    if (userSuffix) {
      if (userSuffix === letter) {
        verifyHtml = `<div style="background:#ECFDF5; border:1px solid #10B981; color:#065F46; padding:6px 8px; border-radius:6px; margin-bottom:8px; font-weight:700; font-size:12px;">✅ Suffix Verified: "${userSuffix}" matches the calculated check alphabet!</div>`;
      } else {
        verifyHtml = `<div style="background:#FEF2F2; border:1px solid #EF4444; color:#991B1B; padding:6px 8px; border-radius:6px; margin-bottom:8px; font-weight:700; font-size:12px;">❌ Suffix Mismatch: Entered "${userSuffix}", but valid suffix for ${padded} is "${letter}".</div>`;
      }
    }

    const breakdownCells = rows.map(r =>
      `<td style="text-align:center; padding:4px; border:1px solid #CBD5E1;"><strong>${r.d}</strong><span class="log-sub">×${r.w} = ${r.prod}</span></td>`
    ).join('');

    resEl.innerHTML = verifyHtml +
      `<div style="text-align:center; background:#162A45; color:#FFFFFF; padding:12px; border-radius:8px; margin-bottom:8px;">
        <div style="font-size:11px; opacity:0.85;">8-Digit Padded Number &amp; Check Suffix</div>
        <div style="font-size:24px; font-weight:900; letter-spacing:2px; margin-top:2px;">${padded}-<span style="color:#FBBF24;">${letter}</span></div>
        <div style="font-size:11px; margin-top:4px; color:#CBD5E1;">Weighted Sum = ${sum} &nbsp;•&nbsp; MOD(${sum}, 11) = ${rem} &nbsp;→&nbsp; <strong>${letter}</strong></div>
      </div>` +
      `<div style="overflow-x:auto;">
        <table style="width:100%; border-collapse:collapse; font-size:11px; background:#FFFFFF;">
          <tr>${breakdownCells}</tr>
        </table>
      </div>` +
      `<div class="small-muted" style="margin-top:6px;">Remainder Map (MOD 11): 0=A • 1=F • 2=H • 3=K • 4=L • 5=M • 6=N • 7=P • 8=W • 9=X • 10=Y</div>`;
  };

  document.addEventListener('DOMContentLoaded', calcSuffixLetter);
})();
/* END OF CALC-SUFFIX.JS */
