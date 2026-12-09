import { download, pickFile } from '../main.js';
export function mount(el) {
  el.innerHTML = `<div class="toolbar"><button id="o">Open</button><button id="s">Save .txt</button></div><textarea class="note" placeholder="Start typing..."></textarea>`;
  const ta = el.querySelector('textarea');
  ta.value = localStorage.getItem('go.notepad') || '';
  ta.oninput = () => localStorage.setItem('go.notepad', ta.value);
  el.querySelector('#o').onclick = () => pickFile('.txt,.md,.log,text/plain', async f => { ta.value = await f.text(); ta.oninput(); });
  el.querySelector('#s').onclick = () => download('note.txt', ta.value, 'text/plain');
}
