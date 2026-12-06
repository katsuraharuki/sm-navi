'use strict';
const base = document.getElementById('base');
const message = document.getElementById('message');
const printButton = document.getElementById('print');
const grid = document.getElementById('grid');
const destination = MAPDATA.stores.find(s => /くまざわ書店/.test(s.name));
const trial = document.getElementById('trial');
if (destination) {
  trial.href = 'navi.html?from=main&to=' + encodeURIComponent(destination.name);
  trial.textContent = '正面玄関からくまざわ書店へ →';
}

function publicPage(value) {
  const u = new URL(value);
  const host = u.hostname.toLowerCase().replace(/\.$/, '');
  const local = /(^|\.)(localhost|local|internal)$|^127\.|^10\.|^0\.|^192\.168\.|^169\.254\.|^172\.(1[6-9]|2\d|3[01])\.|^\[/.test(host);
  if (u.protocol !== 'https:' || local || !host.includes('.') || u.username || u.password)
    throw new Error('公開先のHTTPSアドレスを入力してください。');
  u.search = '';
  u.hash = '';
  if (u.pathname.endsWith('/staff.html')) return new URL('index.html',u);
  if (!u.pathname.endsWith('/index.html')) {
    if (/\.html?$/i.test(u.pathname)) throw new Error('館内ナビのトップページまたはフォルダを指定してください。');
    if (!u.pathname.endsWith('/')) u.pathname += '/';
    u.pathname += 'index.html';
  }
  return u;
}

function render(page) {
  grid.replaceChildren();
  printButton.hidden = !page;
  for (const entrance of MAPDATA.starts) {
    const card = document.createElement('article');
    const link = document.createElement('a');
    link.textContent = entrance.label;
    link.href = 'index.html?here=' + encodeURIComponent(entrance.id);
    card.append(link);
    if (page) {
      const url = new URL(page);
      url.searchParams.set('here', entrance.id);
      const box = document.createElement('div');
      const caption = document.createElement('code');
      caption.textContent = url.href;
      card.append(box, caption);
      new QRCode(box, {text:url.href,width:346,height:346,correctLevel:QRCode.CorrectLevel.M});
    }
    grid.append(card);
  }
}

function generate() {
  message.textContent = '';
  try {
    const url = publicPage(base.value.trim());
    try { render(url); }
    catch { throw new Error('QRを作れませんでした。公開先のURLを確認してください。'); }
  } catch (error) {
    render(null);
    message.textContent = error.message;
  }
}
document.getElementById('urlForm').onsubmit = event => { event.preventDefault(); generate(); };
base.oninput = () => { message.textContent = ''; render(null); };
printButton.onclick = () => window.print();
render(null);
try {
  base.value = publicPage(location.href).href;
  generate();
} catch {
  message.textContent = '公開先を設定すると、入口ごとにQRを表示できます。';
}
