/* ============================================================================
 * ArthaNiti — 7th CPC Pay Matrix (Civilian CCS RP & Defence Army Pay Rules 2017)
 * Includes Army Rank labels against each Pay Level & Fixation Policy Brief.
 * ============================================================================ */

(function () {
  function genCells(start, count) {
    const arr = [start];
    for (let i = 1; i < count; i++) {
      arr.push(Math.floor((arr[i - 1] * 1.03 + 50) / 100) * 100);
    }
    return arr;
  }

  const DEFENCE_SPEC = [
    { id: '3',   label: '3 (Army : Sep)',             gp: '2000',  pb: '5200-20200',   start: 21700,  count: 40, msp: 5200  },
    { id: '4',   label: '4 (Army : Nk)',              gp: '2400',  pb: '5200-20200',   start: 25500,  count: 40, msp: 5200  },
    { id: '5',   label: '5 (Army : Hav)',             gp: '2800',  pb: '5200-20200',   start: 29200,  count: 40, msp: 5200  },
    { id: '5A',  label: '5A (Army : Hav / Tech)',     gp: '3400',  pb: '9300-34800',   start: 33300,  count: 40, msp: 5200  },
    { id: '6',   label: '6 (Army : Nb Sub)',          gp: '4200',  pb: '9300-34800',   start: 35400,  count: 40, msp: 5200  },
    { id: '7',   label: '7 (Army : Sub)',             gp: '4600',  pb: '9300-34800',   start: 44900,  count: 40, msp: 5200  },
    { id: '8',   label: '8 (Army : Sub Maj)',         gp: '4800',  pb: '9300-34800',   start: 47600,  count: 40, msp: 5200  },
    { id: '9',   label: '9 (Defence : PBOR/Eq.)',     gp: '5400',  pb: '9300-34800',   start: 53100,  count: 40, msp: 5200  },
    { id: '10',  label: '10 (Army : Lt)',             gp: '5400',  pb: '15600-39100',  start: 56100,  count: 40, msp: 15500 },
    { id: '10B', label: '10B (Army : Capt)',          gp: '6100',  pb: '15600-39100',  start: 61300,  count: 40, msp: 15500 },
    { id: '11',  label: '11 (Army : Maj)',            gp: '6600',  pb: '15600-39100',  start: 69400,  count: 38, msp: 15500 },
    { id: '12A', label: '12A (Army : Lt Col)',        gp: '8000',  pb: '37400-67000',  start: 121200, count: 20, msp: 15500 },
    { id: '13',  label: '13 (Army : Col)',            gp: '8700',  pb: '37400-67000',  start: 130600, count: 18, msp: 15500 },
    { id: '13A', label: '13A (Army : Brig)',          gp: '8900',  pb: '37400-67000',  start: 139600, count: 16, msp: 15500 },
    { id: '14',  label: '14 (Army : Maj Gen)',        gp: '10000', pb: '37400-67000',  start: 144200, count: 15, msp: 0     },
    { id: '15',  label: '15 (Army : Lt Gen)',         gp: 'HAG',   pb: '67000-79000',  start: 182200, count: 8,  msp: 0     },
    { id: '16',  label: '16 (Army : Lt Gen HAG+)',    gp: 'HAG+',  pb: '75500-80000',  start: 205400, count: 4,  msp: 0     },
    { id: '17',  label: '17 (Army : VCOAS/Army Cdr)', gp: 'Apex',  pb: '80000 Fixed',  start: 225000, count: 1,  msp: 0     },
    { id: '18',  label: '18 (Army : COAS)',           gp: 'COAS',  pb: '90000 Fixed',  start: 250000, count: 1,  msp: 0     }
  ];

  const CIVIL_SPEC = [
    { id: '1',   label: '1 (Civilian)',               gp: '1800',  pb: '5200-20200',   start: 18000,  count: 40, msp: 0 },
    { id: '2',   label: '2 (Civilian)',               gp: '1900',  pb: '5200-20200',   start: 19900,  count: 40, msp: 0 },
    { id: '3',   label: '3 (Army : Sep)',             gp: '2000',  pb: '5200-20200',   start: 21700,  count: 40, msp: 0 },
    { id: '4',   label: '4 (Army : Nk)',              gp: '2400',  pb: '5200-20200',   start: 25500,  count: 40, msp: 0 },
    { id: '5',   label: '5 (Army : Hav)',             gp: '2800',  pb: '5200-20200',   start: 29200,  count: 40, msp: 0 },
    { id: '6',   label: '6 (Army : Nb Sub)',          gp: '4200',  pb: '9300-34800',   start: 35400,  count: 40, msp: 0 },
    { id: '7',   label: '7 (Army : Sub)',             gp: '4600',  pb: '9300-34800',   start: 44900,  count: 40, msp: 0 },
    { id: '8',   label: '8 (Army : Sub Maj)',         gp: '4800',  pb: '9300-34800',   start: 47600,  count: 40, msp: 0 },
    { id: '9',   label: '9 (Civilian GP 5400)',       gp: '5400',  pb: '9300-34800',   start: 53100,  count: 40, msp: 0 },
    { id: '10',  label: '10 (Army : Lt)',             gp: '5400',  pb: '15600-39100',  start: 56100,  count: 40, msp: 0 },
    { id: '11',  label: '11 (Civilian GP 6600)',      gp: '6600',  pb: '15600-39100',  start: 67700,  count: 39, msp: 0 },
    { id: '12',  label: '12 (Civilian GP 7600)',      gp: '7600',  pb: '15600-39100',  start: 78800,  count: 34, msp: 0 },
    { id: '13',  label: '13 (Civilian GP 8700)',      gp: '8700',  pb: '37400-67000',  start: 123100, count: 20, msp: 0 },
    { id: '13A', label: '13A (Civilian GP 8900)',     gp: '8900',  pb: '37400-67000',  start: 131100, count: 18, msp: 0 },
    { id: '14',  label: '14 (Army : Maj Gen)',        gp: '10000', pb: '37400-67000',  start: 144200, count: 15, msp: 0 },
    { id: '15',  label: '15 (Army : Lt Gen)',         gp: 'HAG',   pb: '67000-79000',  start: 182200, count: 8,  msp: 0 },
    { id: '16',  label: '16 (Army : Lt Gen HAG+)',    gp: 'HAG+',  pb: '75500-80000',  start: 205400, count: 4,  msp: 0 },
    { id: '17',  label: '17 (Army : VCOAS/Army Cdr)', gp: 'Apex',  pb: '80000 Fixed',  start: 225000, count: 1,  msp: 0 },
    { id: '18',  label: '18 (Army : COAS)',           gp: 'Cab Sec', pb: '90000 Fixed', start: 250000, count: 1, msp: 0 }
  ];

  function buildMatrix(spec) {
    return spec.map(s => ({ ...s, cells: genCells(s.start, s.count) }));
  }

  const MATRICES = {
    defence: buildMatrix(DEFENCE_SPEC),
    civil: buildMatrix(CIVIL_SPEC)
  };

  function getLevel(mode, id) {
    const list = MATRICES[mode] || MATRICES.defence;
    return list.find(l => l.id === id) || list[0];
  }

  function findEqualOrNextCell(levelObj, targetAmount) {
    const cells = levelObj.cells;
    for (let i = 0; i < cells.length; i++) {
      if (cells[i] >= targetAmount) return { cellIndex: i + 1, pay: cells[i], capped: false };
    }
    return { cellIndex: cells.length, pay: cells[cells.length - 1], capped: true };
  }

  window.ARTHANITI_MATRIX = {
    data: MATRICES,
    getLevel,
    findEqualOrNextCell
  };

  // Interactive Matrix Viewer Rendering
  let currentMatrixMode = 'defence';

  window.setMatrixMode = function (mode) {
    currentMatrixMode = mode === 'civil' ? 'civil' : 'defence';
    const defBtn = document.getElementById('mxBtnDef');
    const civBtn = document.getElementById('mxBtnCiv');
    if (defBtn) defBtn.classList.toggle('active', currentMatrixMode === 'defence');
    if (civBtn) civBtn.classList.toggle('active', currentMatrixMode === 'civil');
    renderPayMatrix();
  };

  window.renderPayMatrix = function () {
    const wrap = document.getElementById('matrixTableWrap');
    if (!wrap) return;
    const list = MATRICES[currentMatrixMode];
    const maxRows = 40;

    let headHtml = '<tr><th style="min-width:52px;">Cell</th>';
    list.forEach(l => {
      headHtml += `<th style="min-width:98px;"><strong>${l.label}</strong><span class="log-sub">GP ${l.gp}</span></th>`;
    });
    headHtml += '</tr>';

    let bodyHtml = '';
    for (let r = 0; r < maxRows; r++) {
      bodyHtml += `<tr><td><strong>${r + 1}</strong></td>`;
      list.forEach(l => {
        const v = l.cells[r];
        if (v !== undefined) {
          bodyHtml += `<td>₹${v.toLocaleString('en-IN')}</td>`;
        } else {
          bodyHtml += '<td style="color:#CBD5E1;">—</td>';
        }
      });
      bodyHtml += '</tr>';
    }

    wrap.innerHTML = `<table class="log-tbl" style="min-width:${list.length * 102 + 60}px; font-size:11px;">
      <thead>${headHtml}</thead>
      <tbody>${bodyHtml}</tbody>
    </table>`;
  };

  document.addEventListener('DOMContentLoaded', renderPayMatrix);
})();
/* END OF PAY-MATRIX.JS */
