import { download, pickFile } from '../main.js';
import mammoth from 'mammoth/mammoth.browser';
import HTMLtoDOCX from '@turbodocx/html-to-docx';
const cmds = [['B','bold'],['I','italic'],['U','underline'],['S','strikeThrough'],['•','insertUnorderedList'],['1.','insertOrderedList'],['⇤','justifyLeft'],['↔','justifyCenter'],['⇥','justifyRight'],['→','indent'],['←','outdent'],['↶','undo'],['↷','redo']];
export function mount(el) {
  el.innerHTML = `<div class="toolbar">${cmds.map(([l,c]) => `<button data-c="${c}">${l}</button>`).join('')}
  <select id="h"><option value="p">Normal</option><option value="h1">Heading 1</option><option value="h2">Heading 2</option><option value="h3">Heading 3</option></select>
  <select id="f"><option>Arial</option><option>Times New Roman</option><option>Calibri</option><option>Courier New</option></select>
  <select id="z"><option value="2">Small</option><option value="3" selected>Normal</option><option value="5">Large</option><option value="7">Huge</option></select>
  <input type="color" id="c" title="Text colour"><input type="color" id="bg" value="#ffff00" title="Highlight">
  <button id="tb">Table</button><button id="im">Image</button><button id="ln">Link</button><button id="hr">―</button>
  <button id="o">Open</button><button id="s">Save .docx</button><button id="p">Print/PDF</button><span id="wc"></span></div>
  <div class="page" contenteditable="true"></div>`;
  const page = el.querySelector('.page'), $ = s => el.querySelector(s), ex = (c, v) => document.execCommand(c, false, v);
  page.innerHTML = localStorage.getItem('go.word') || '<p>Start writing...</p>';
  page.oninput = () => { localStorage.setItem('go.word', page.innerHTML); $('#wc').textContent = (page.innerText.trim().split(/\s+/).filter(Boolean).length) + ' words'; };
  page.oninput();
  el.querySelectorAll('[data-c]').forEach(b => b.onmousedown = e => { e.preventDefault(); ex(b.dataset.c); });
  $('#h').onchange = e => ex('formatBlock', e.target.value);
  $('#f').onchange = e => ex('fontName', e.target.value);
  $('#z').onchange = e => ex('fontSize', e.target.value);
  $('#c').oninput = e => ex('foreColor', e.target.value);
  $('#bg').oninput = e => ex('hiliteColor', e.target.value);
  $('#tb').onclick = () => { const r = +prompt('Rows', 3), c = +prompt('Columns', 3); if (r && c) ex('insertHTML', '<table border="1" style="border-collapse:collapse;width:100%">' + ('<tr>' + '<td>&nbsp;</td>'.repeat(c) + '</tr>').repeat(r) + '</table><p></p>'); };
  $('#im').onclick = () => pickFile('image/*', f => { const fr = new FileReader(); fr.onload = () => ex('insertImage', fr.result); fr.readAsDataURL(f); });
  $('#ln').onclick = () => { const u = prompt('URL'); if (u) ex('createLink', u); };
  $('#hr').onclick = () => ex('insertHorizontalRule');
  $('#o').onclick = () => pickFile('.docx,.html,.htm,.txt', async f => {
    if (f.name.endsWith('.docx')) page.innerHTML = (await mammoth.convertToHtml({ arrayBuffer: await f.arrayBuffer() })).value;
    else page.innerHTML = f.name.endsWith('.txt') ? '<p>' + (await f.text()).replace(/\n/g, '<br>') + '</p>' : await f.text();
    page.oninput();
  });
  $('#s').onclick = async () => download('document.docx', await HTMLtoDOCX(`<!DOCTYPE html><html><body>${page.innerHTML}</body></html>`, null, { table: { row: { cantSplit: true } }, footer: false, pageNumber: false }));
  $('#p').onclick = () => window.print();
}
