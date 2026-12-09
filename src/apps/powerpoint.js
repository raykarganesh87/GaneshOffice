import { download, pickFile } from '../main.js';
import PptxGenJS from 'pptxgenjs/dist/pptxgen.bundle.js';
import JSZip from 'jszip';
export function mount(el) {
  let slides = JSON.parse(localStorage.getItem('go.ppt') || '[{"t":"Title","b":"Click to edit"}]'), cur = 0;
  const save = () => localStorage.setItem('go.ppt', JSON.stringify(slides));
  el.innerHTML = `<div class="toolbar"><button id="a">+ Slide</button><button id="d">Delete</button><button id="p">▶ Present</button><button id="o">Open .pptx</button><button id="h">Save .pptx</button></div><div class="deck"><div class="thumbs"></div><div class="stage"></div></div>`;
  const th = el.querySelector('.thumbs'), st = el.querySelector('.stage');
  function render() {
    th.innerHTML = slides.map((s, i) => `<div class="thumb ${i === cur ? 'on' : ''}" data-i="${i}">${i + 1}. ${s.t}</div>`).join('');
    th.querySelectorAll('.thumb').forEach(t => t.onclick = () => { cur = +t.dataset.i; render(); });
    st.innerHTML = `<div class="slide"><div class="t" contenteditable>${slides[cur].t}</div><div class="b" contenteditable>${slides[cur].b}</div></div>`;
    st.querySelector('.t').oninput = e => { slides[cur].t = e.target.innerText; save(); th.children[cur].textContent = (cur + 1) + '. ' + slides[cur].t; };
    st.querySelector('.b').oninput = e => { slides[cur].b = e.target.innerText; save(); };
  }
  el.querySelector('#a').onclick = () => { slides.splice(cur + 1, 0, { t: 'New slide', b: '' }); cur++; save(); render(); };
  el.querySelector('#d').onclick = () => { if (slides.length > 1) { slides.splice(cur, 1); cur = Math.max(0, cur - 1); save(); render(); } };
  el.querySelector('#p').onclick = () => { const s = st.querySelector('.slide'); (s.requestFullscreen || (() => {})).call(s); };
  el.querySelector('#h').onclick = async () => {
    const p = new PptxGenJS();
    slides.forEach(s => { const sl = p.addSlide(); sl.addText(s.t, { x: .5, y: .4, w: 9, h: 1, fontSize: 32, bold: true }); sl.addText(s.b || '', { x: .5, y: 1.6, w: 9, h: 3.5, fontSize: 20, valign: 'top' }); });
    download('presentation.pptx', await p.write({ outputType: 'blob' }));
  };
  el.querySelector('#o').onclick = () => pickFile('.pptx', async f => {
    const z = await JSZip.loadAsync(await f.arrayBuffer()), names = Object.keys(z.files).filter(n => /^ppt\/slides\/slide\d+\.xml$/.test(n)).sort((a, b) => a.match(/\d+/)[0] - b.match(/\d+/)[0]), out = [];
    for (const n of names) { const x = await z.file(n).async('string'), t = [...x.matchAll(/<a:t>([^<]*)<\/a:t>/g)].map(m => m[1].replace(/&amp;/g, '&').replace(/&lt;/g, '<').replace(/&gt;/g, '>')); out.push({ t: t[0] || 'Slide', b: t.slice(1).join('\n') }); }
    if (out.length) { slides = out; cur = 0; save(); render(); }
  });
  render();
}
