import { Capacitor } from '@capacitor/core';
const newer = (a, b) => { const x = a.split('.').map(Number), y = b.split('.').map(Number); for (let i = 0; i < 3; i++) if ((x[i] || 0) !== (y[i] || 0)) return (x[i] || 0) > (y[i] || 0); return false; };
export async function checkUpdate(bar) {
  if (navigator.userAgent.includes('Electron')) return; // desktop updates itself
  try {
    const r = await (await fetch(`https://api.github.com/repos/${__REPO__}/releases/latest`)).json();
    const ver = (r.tag_name || '').replace(/^v/, '');
    if (!ver || !newer(ver, __APP_VERSION__)) return;
    const native = Capacitor.isNativePlatform();
    const asset = (r.assets || []).find(a => a.name.endsWith(native ? '.apk' : '.exe'));
    const url = asset ? asset.browser_download_url : r.html_url;
    const b = document.createElement('button');
    b.textContent = `⬆ Update to v${ver}`; b.style.cssText = 'margin-left:auto;background:#ffc000;border:0;border-radius:4px;padding:6px 10px;font-weight:600';
    b.onclick = async () => native ? (await import('@capacitor/browser')).Browser.open({ url }) : window.open(url, '_blank');
    bar.appendChild(b);
  } catch (e) { /* offline: ignore */ }
}
