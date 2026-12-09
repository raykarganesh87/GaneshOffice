import { Capacitor } from '@capacitor/core';
import { checkUpdate } from './update.js';
import * as notepad from './apps/notepad.js';
import * as word from './apps/word.js';
import * as excel from './apps/excel.js';
import * as ppt from './apps/powerpoint.js';
import * as design from './apps/design.js';

export const APPS = [
  { id: 'word', name: 'Ganesh Word', icon: 'icons/word.svg', mod: word },
  { id: 'excel', name: 'Ganesh Excel', icon: 'icons/excel.svg', mod: excel },
  { id: 'ppt', name: 'Ganesh PowerPoint', icon: 'icons/ppt.svg', mod: ppt },
  { id: 'notepad', name: 'Ganesh Notepad', icon: 'icons/notepad.svg', mod: notepad },
  { id: 'design', name: 'Ganesh Design', icon: 'icons/design.svg', mod: design },
];
const app = document.getElementById('app'), title = document.getElementById('title'), bar = document.getElementById('bar');

// Save a file: browser download, or native share sheet on Android.
export async function download(name, data, type = 'application/octet-stream') {
  const blob = data instanceof Blob ? data : new Blob([data], { type });
  if (Capacitor.isNativePlatform()) {
    const { Filesystem, Directory } = await import('@capacitor/filesystem');
    const { Share } = await import('@capacitor/share');
    const b64 = await new Promise(res => { const f = new FileReader(); f.onload = () => res(f.result.split(',')[1]); f.readAsDataURL(blob); });
    const w = await Filesystem.writeFile({ path: name, data: b64, directory: Directory.Cache });
    return Share.share({ title: name, url: w.uri });
  }
  const a = document.createElement('a'); a.href = URL.createObjectURL(blob); a.download = name; a.click();
}
export function pickFile(accept, cb) {
  const i = document.createElement('input'); i.type = 'file'; i.accept = accept;
  i.onchange = () => i.files[0] && cb(i.files[0]); i.click();
}

function home() {
  title.textContent = '';
  app.innerHTML = `<div class="tiles">${APPS.map(a => `<div class="tile" data-id="${a.id}"><img src="${a.icon}" width="64" height="64" style="display:block;margin:0 auto 10px">${a.name}</div>`).join('')}</div>
  <p style="text-align:center;color:#777">Ganesh Office v${__APP_VERSION__} · Created by Ganesh Raykar</p>`;
  app.querySelectorAll('.tile').forEach(t => t.onclick = () => open(t.dataset.id));
}
function open(id) { const a = APPS.find(x => x.id === id); title.innerHTML = `<img src="${a.icon}" height="22" style="vertical-align:middle;border-radius:5px"> ${a.name}`; app.innerHTML = ''; a.mod.mount(app); }
document.getElementById('home').onclick = home;
home(); checkUpdate(bar);
