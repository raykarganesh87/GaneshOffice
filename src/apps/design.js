import { download } from '../main.js';
export function mount(el) {
  el.innerHTML = `<div class="toolbar"><select id="t"><option>pen</option><option>line</option><option>rect</option><option>circle</option><option>eraser</option></select>
  <input type="color" id="c" value="#c43e1c"><input type="range" id="w" min="1" max="30" value="4"><button id="u">Undo</button><button id="x">Clear</button><button id="s">Export PNG</button></div><canvas class="draw" width="1000" height="650"></canvas>`;
  const cv = el.querySelector('canvas'), g = cv.getContext('2d'), $ = s => el.querySelector(s);
  const fill = () => { g.fillStyle = '#fff'; g.fillRect(0, 0, 1000, 650); }; fill();
  let hist = [g.getImageData(0, 0, 1000, 650)], drawing = false, sx, sy, snap;
  const pos = e => { const r = cv.getBoundingClientRect(); return [(e.clientX - r.left) * 1000 / r.width, (e.clientY - r.top) * 650 / r.height]; };
  cv.onpointerdown = e => { drawing = true; [sx, sy] = pos(e); snap = g.getImageData(0, 0, 1000, 650); g.beginPath(); g.moveTo(sx, sy); };
  cv.onpointermove = e => {
    if (!drawing) return; const [x, y] = pos(e), t = $('#t').value;
    g.lineWidth = $('#w').value; g.lineCap = 'round'; g.strokeStyle = t === 'eraser' ? '#fff' : $('#c').value;
    if (t === 'pen' || t === 'eraser') { g.lineTo(x, y); g.stroke(); return; }
    g.putImageData(snap, 0, 0); g.beginPath();
    if (t === 'line') { g.moveTo(sx, sy); g.lineTo(x, y); }
    if (t === 'rect') g.rect(sx, sy, x - sx, y - sy);
    if (t === 'circle') g.ellipse((sx + x) / 2, (sy + y) / 2, Math.abs(x - sx) / 2, Math.abs(y - sy) / 2, 0, 0, 7);
    g.stroke();
  };
  cv.onpointerup = () => { if (drawing) { drawing = false; hist.push(g.getImageData(0, 0, 1000, 650)); } };
  $('#u').onclick = () => { if (hist.length > 1) { hist.pop(); g.putImageData(hist[hist.length - 1], 0, 0); } };
  $('#x').onclick = () => { fill(); hist.push(g.getImageData(0, 0, 1000, 650)); };
  $('#s').onclick = () => cv.toBlob(b => download('design.png', b, 'image/png'));
}
