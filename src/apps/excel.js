import { download, pickFile } from '../main.js';
import * as XLSX from 'xlsx';
const R = 100, C = 26, col = n => String.fromCharCode(65 + n);
export function mount(el) {
  let data = JSON.parse(localStorage.getItem('go.excel') || '{}');
  el.innerHTML = `<div class="toolbar"><button id="o">Open</button><button id="s">Save .xlsx</button><button id="v">Save .csv</button><span>Formulas: =A1+B1, =SUM(A1:A5), =AVERAGE(), =MIN(), =MAX()</span></div><div style="overflow:auto;flex:1"><table class="grid"></table></div>`;
  const tb = el.querySelector('table');
  const get = k => data[k] ?? '';
  function range(a, b) {
    const [, c1, r1] = a.match(/([A-Z])(\d+)/), [, c2, r2] = b.match(/([A-Z])(\d+)/), out = [];
    for (let c = c1.charCodeAt(0); c <= c2.charCodeAt(0); c++) for (let r = +r1; r <= +r2; r++) out.push(val(String.fromCharCode(c) + r));
    return out;
  }
  function val(k, d = 0) {
    let v = get(k); if (typeof v !== 'string' || v[0] !== '=' || d > 20) return isNaN(+v) || v === '' ? v : +v;
    try {
      let f = v.slice(1).toUpperCase().replace(/(SUM|AVERAGE|MIN|MAX)\(([A-Z]\d+):([A-Z]\d+)\)/g, (_, fn, a, b) => {
        const n = range(a, b).map(Number).filter(x => !isNaN(x));
        return fn === 'SUM' ? n.reduce((x, y) => x + y, 0) : fn === 'AVERAGE' ? n.reduce((x, y) => x + y, 0) / n.length : Math[fn.toLowerCase()](...n);
      }).replace(/[A-Z]\d+/g, m => +val(m, d + 1) || 0);
      if (!/^[\d+\-*/().\s]+$/.test(f)) return '#ERR';
      return Function('"use strict";return(' + f + ')')();
    } catch { return '#ERR'; }
  }
  function build() {
    tb.innerHTML = '<tr><th></th>' + [...Array(C)].map((_, c) => `<th>${col(c)}</th>`).join('') + '</tr>' +
      [...Array(R)].map((_, r) => `<tr><td>${r + 1}</td>` + [...Array(C)].map((_, c) => `<td contenteditable data-k="${col(c)}${r + 1}"></td>`).join('') + '</tr>').join('');
    tb.querySelectorAll('td[data-k]').forEach(td => {
      td.onfocus = () => { td.textContent = get(td.dataset.k); };
      td.onblur = () => { data[td.dataset.k] = td.textContent; localStorage.setItem('go.excel', JSON.stringify(data)); render(); };
    });
  }
  // Refresh shown values without rebuilding the table, so the cell you tap next keeps focus.
  function render() { tb.querySelectorAll('td[data-k]').forEach(td => { if (td !== document.activeElement) td.textContent = val(td.dataset.k); }); }
  build();
  render();
  const persist = () => { localStorage.setItem('go.excel', JSON.stringify(data)); render(); };
  el.querySelector('#s').onclick = () => {
    const ws = {};
    for (const k in data) { const v = data[k]; if (v === '') continue;
      ws[k] = v[0] === '=' ? { t: 'n', f: v.slice(1), v: +val(k) || 0 } : (isNaN(+v) ? { t: 's', v } : { t: 'n', v: +v }); }
    ws['!ref'] = `A1:${col(C - 1)}${R}`;
    const wb = XLSX.utils.book_new(); XLSX.utils.book_append_sheet(wb, ws, 'Sheet1');
    download('workbook.xlsx', new Blob([XLSX.write(wb, { type: 'array', bookType: 'xlsx' })]));
  };
  el.querySelector('#v').onclick = () => download('sheet.csv', [...Array(R)].map((_, r) => [...Array(C)].map((_, c) => '"' + String(val(col(c) + (r + 1))).replace(/"/g, '""') + '"').join(',')).join('\n'), 'text/csv');
  el.querySelector('#o').onclick = () => pickFile('.xlsx,.xls,.csv', async f => {
    const wb = XLSX.read(await f.arrayBuffer()), ws = wb.Sheets[wb.SheetNames[0]]; data = {};
    for (const k in ws) if (/^[A-Z]\d+$/.test(k) && +k.slice(1) <= R) data[k] = ws[k].f ? '=' + ws[k].f : String(ws[k].v ?? '');
    persist();
  });
}
