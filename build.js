// Turns the text in content/*.json into public/index.html. You should not need to edit this file to change wording.
const fs = require('fs'), path = require('path');
const at = (...p) => path.join(__dirname, ...p);
const load = name => {
  const file = `content/${name}.json`;
  try { return JSON.parse(fs.readFileSync(at(file), 'utf8')); }
  catch (e) { console.error(`\nCould not read ${file}: ${e.message}\nLook for a missing comma or quote mark.\n`); process.exit(1); }
};
const esc = s => String(s ?? '').replace(/[&<>"]/g, c => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;' }[c]));
// Text can use [label](link) and **bold**
const text = s => esc(s).replace(/\[([^\]]+)\]\(([^)\s]+)\)/g, '<a href="$2">$1</a>').replace(/\*\*(.+?)\*\*/g, '<strong>$1</strong>');
const each = (list, fn) => (list || []).map(fn).join('\n');
const link = (l, cls = '') => `<a${cls} href="${esc(l.link)}">${esc(l.label)}</a>`;

const site = load('site'), me = load('profile'), privacy = load('privacy');
const logo = fs.readFileSync(at('logo.svg'), 'utf8').replace('<svg', '<svg aria-hidden="true"');

const clock = s => (s >= 60 ? `${Math.floor(s / 60)}m ` : '') + `${s % 60}s`;
const pipeline = p => {
  if (!p || !p.show) return '';
  const sum = l => Math.round(l.reduce((n, s) => n + s.seconds, 0) / 60);
  const caption = p.caption.replace('{scan}', sum(p.stages.filter(s => s.scan))).replace('{total}', sum(p.stages));
  return `<div class="pipe"><p>${text(caption)}</p>
<div class="bar" aria-hidden="true">${each(p.stages, s => `<i${s.scan ? ' class="s"' : ''} style="flex:${s.seconds} 0 0"></i>`)}</div>
<ul>${each(p.stages, s => `<li>${esc(s.name)} <span class="soft">${clock(s.seconds)}</span></li>`)}</ul>
<ul class="key"><li><i class="dot s"></i>${esc(p.scanLabel)}</li><li><i class="dot"></i>${esc(p.otherLabel)}</li></ul></div>`;
};

const body = {
  work: d => `<ul class="rows">${each(d.items, i => `<li><h3>${esc(i.title)}</h3><p>${text(i.text)}</p></li>`)}</ul>${pipeline(d.pipeline)}`,
  stack: d => each(d.groups, g => `<div class="group"><h3>${esc(g.name)}</h3><ul class="pills${g.outline ? ' out' : ''}">${each(g.tools, t => `<li>${esc(t)}</li>`)}</ul></div>`),
  projects: d => `<ul class="cards">${each(d.items, i => `<li><a href="${esc(i.link)}"><div class="head"><h3>${esc(i.title)}</h3><span>${esc(i.tag)}</span></div><p>${esc(i.text)}</p></a></li>`)}</ul>`,
  experience: d => `<ul class="rows">${each(d.roles, r => `<li><div class="head"><h3>${esc(r.title)}</h3><span>${esc(r.dates)}</span></div><p>${text(r.text)}</p></li>`)}</ul>
<h3 class="sub">${esc(d.credentialsHeading)}</h3><ul class="list soft">${each(d.credentials, c => `<li>${text(c)}</li>`)}</ul>`,
  writing: d => `<ul class="rows">${each(d.articles, a => `<li class="head"><a href="${esc(a.link)}">${esc(a.title)}</a><span>${esc(a.date)}</span></li>`)}</ul>`,
  contact: d => `<div class="contact">${each(d.lines, l => `<p>${text(l)}</p>`)}</div><ul class="pills">${each(d.links, l => `<li style="padding:0">${link(l)}</li>`)}</ul>`
};
const section = name => {
  if (!body[name]) { console.error(`content/site.json lists an unknown section: "${name}"`); process.exit(1); }
  const d = load(name);
  return `<section id="${name}"><h2>${esc(d.heading)}</h2><div>${d.intro ? `<p class="lead">${text(d.intro)}</p>` : ''}${body[name](d)}</div></section>`;
};

const page = (title, root, content) => `<!DOCTYPE html>
<html lang="en">
<head>
<meta charset="utf-8">
<meta name="viewport" content="width=device-width,initial-scale=1">
<title>${esc(title)}</title>
<meta name="description" content="${esc(site.description)}">
<meta property="og:title" content="${esc(title)}">
<meta property="og:description" content="${esc(site.description)}">
<meta property="og:type" content="website">
<meta property="og:url" content="${esc(site.url)}">
<link rel="icon" href="${root}favicon.ico">
<script>{let t;try{t=localStorage.theme}catch{}document.documentElement.dataset.theme=t||(matchMedia('(prefers-color-scheme:dark)').matches?'dark':'light')}</script>
<link rel="stylesheet" href="${root}style.css">
</head>
<body>
<header><a class="logo" href="${root || '#'}" aria-label="${esc(site.logoLabel)}">${logo}</a>
<nav>${each(site.menu, m => link({ ...m, link: m.link[0] === '#' ? root + m.link : m.link }))}</nav>
<button id="theme" type="button"><span class="d">${esc(site.themeButton.toDark)}</span><span class="l">${esc(site.themeButton.toLight)}</span></button></header>
${content}
<footer><span>${esc(site.footer.text)}</span>${each(site.footer.links, l => link({ ...l, link: /^(\w+:|#)/.test(l.link) ? l.link : root + l.link }))}</footer>
<script>document.getElementById('theme').onclick=()=>{const r=document.documentElement,t=r.dataset.theme==='dark'?'light':'dark';r.dataset.theme=t;try{localStorage.theme=t}catch{}}</script>
</body>
</html>`;

const home = `<main><div class="hero">${me.photo ? `<img src="${esc(me.photo)}" alt="${esc(me.photoDescription)}">` : ''}
<h1>${esc(me.name)}</h1><p class="role">${esc(me.role)}</p>
<div class="intro">${each(me.intro, p => `<p>${text(p)}</p>`)}</div>
<div class="btns">${each(me.buttons, b => link(b, ' class="btn"'))}</div>
${me.status ? `<p class="status">${esc(me.status)}</p>` : ''}</div>
${each(site.sections, section)}</main>`;
const legal = `<main class="legal"><p><a href="../">${esc(privacy.back)}</a></p><h1 style="margin-top:28px">${esc(privacy.title)}</h1><p class="soft">${esc(privacy.updated)}</p>
${each(privacy.intro, t => `<p>${text(t)}</p>`)}
${each(privacy.sections, s => `<h2>${esc(s.heading)}</h2>${each(s.text, t => `<p>${text(t)}</p>`)}`)}</main>`;

fs.rmSync(at('public'), { recursive: true, force: true });
fs.cpSync(at('static'), at('public'), { recursive: true });
fs.copyFileSync(at('style.css'), at('public/style.css'));
fs.mkdirSync(at('public/privacy-policy'));
fs.writeFileSync(at('public/index.html'), page(site.title, '', home));
fs.writeFileSync(at('public/privacy-policy/index.html'), page(`${privacy.title}, ${me.name}`, '../', legal));
console.log('Built public/ from content/');
