// Адрес базы (Google Apps Script, заканчивается на /exec). Пусто = пробный режим:
// работы хранятся только в этом браузере и никуда не отправляются.
export const API = 'https://script.google.com/macros/s/AKfycby8jTsk1LoX7J2pwDbz9D-JH6iHPZNBseFfEGwKp4fGdhGCp6wK79f9ghNCQVYBLHQC/exec';
export const DEMO = !API;

export async function call(action, data = {}) {
  if (DEMO) return demo(action, structuredClone(data));
  const ctl = new AbortController(), t = setTimeout(() => ctl.abort(), 45000);
  let out;
  try {
    // Без заголовков: так запрос остаётся «простым», и Apps Script его принимает.
    const r = await fetch(API, { method: 'POST', body: JSON.stringify({ action, ...data }), signal: ctl.signal });
    out = await r.json();
  } catch { throw new Error('Нет связи с базой. Текст сохранён в этом браузере, попробуйте ещё раз.'); }
  finally { clearTimeout(t); }
  if (!out.ok) throw Object.assign(new Error(out.error || 'Не получилось. Попробуйте ещё раз.'), { code: out.code });
  return out;
}

export const words = s => (s.match(/[A-Za-z0-9][A-Za-z0-9'’-]*/g) || []).length;
export const link = id => new URL('./#w=' + id, import.meta.url).href;
export const when = d => new Date(d).toLocaleString('ru-RU', { day: 'numeric', month: 'long', hour: '2-digit', minute: '2-digit' });

export function h(tag, props = {}, ...kids) {
  const e = document.createElement(tag);
  for (const [k, v] of Object.entries(props)) {
    if (v == null || v === false) continue;
    if (k.startsWith('on')) e.addEventListener(k.slice(2), v);
    else if (k in e && k !== 'list') e[k] = v;
    else e.setAttribute(k, v === true ? '' : v);
  }
  e.append(...kids.flat().filter(x => x != null && x !== false));
  return e;
}

// Текст эссе с пометками. Номера рисует CSS, чтобы не сбивать позиции символов.
export function marked(text, notes, onclick) {
  const box = h('div', { className: 'essay' });
  let at = 0;
  notes.map((n, i) => ({ ...n, i })).sort((a, b) => a.s - b.s).forEach(n => {
    if (n.s < at || n.e > text.length) return;
    box.append(text.slice(at, n.s));
    const m = h('mark', { className: n.kind, tabIndex: 0 }, text.slice(n.s, n.e));
    m.dataset.n = n.i + 1;
    if (onclick) { m.onclick = () => onclick(n.i); m.onkeydown = e => { if (e.key === 'Enter') onclick(n.i); }; }
    box.append(m); at = n.e;
  });
  box.append(text.slice(at));
  return box;
}

// ---- пробный режим ----
const KEY = 'essays-demo-1';
function demo(action, d) {
  const all = JSON.parse(localStorage.getItem(KEY) || 'null') || samples();
  const find = id => { const w = all.find(x => x.id === id); if (!w) throw new Error('Работа не найдена. В пробном режиме она видна только в том браузере, где её сдали.'); return w; };
  const done = r => { localStorage.setItem(KEY, JSON.stringify(all)); return { ok: true, ...r }; };
  if (action === 'submit') {
    if (all.some(x => x.id === d.id)) return done();
    let v = 1;
    if (d.prev) { const p = find(d.prev); if (p.status !== 'returned' || p.next) throw new Error('Новая версия этой работы уже сдана.'); p.next = d.id; v = p.version + 1; d.name = p.name; d.email = p.email; d.lesson = p.lesson; }
    all.push({ id: d.id, date: Date.now(), lesson: d.lesson, name: d.name, email: d.email, version: v, status: 'new', text: d.text, prev: d.prev || '', next: '', feedback: null });
    return done();
  }
  if (action === 'status') { const { email, ...w } = find(d.id); return done({ work: w }); }
  if (action === 'login') return done({ token: 'demo' });
  if (action === 'list') return done({ works: all });
  if (action === 'save') { const w = find(d.id); if (w.next) throw new Error('Ученик уже сдал новую версию.'); w.status = d.status; w.feedback = d.feedback; w.checked = Date.now(); return done({ mailed: false }); }
}
function samples() {
  const base = { email: '', version: 1, status: 'new', prev: '', next: '', feedback: null };
  return [
    { ...base, id: 'demo-1', date: Date.now() - 864e5, lesson: '1b', name: 'Пример: Дана', text: 'Nowadays, many people buy things online. They choose clothes, food and books on the internet and wait for a courier at home. This has both advantages and disadvantages. This essay looks at both sides.\n\nOne advantage of online shopping is that it save time. People does not travel to shops, so they have more free time. For example, my mother buy food online after work and she can cook dinner early. Another advantage is that things are often more cheap on the internet. Customers can compare prices in five minutes and find a good discount. As a result, people save money and spend it on other important things, for example on education.' },
    { ...base, id: 'demo-2', date: Date.now() - 36e5, lesson: '1b', name: 'Пример: Тимур', text: 'Many people like online shops because it is very good. I also like buy online. In internet there are many things and it is good. You can buy phone or shoes.\n\nOne advantage is save money. Shops in city is expensive. For example I buyed headphones online and it was cheap. Is very comfortable because you at home.' },
  ];
}
