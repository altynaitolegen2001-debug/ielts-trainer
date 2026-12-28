// Адрес базы (Google Apps Script, заканчивается на /exec).
export const API = 'https://script.google.com/macros/s/AKfycby8jTsk1LoX7J2pwDbz9D-JH6iHPZNBseFfEGwKp4fGdhGCp6wK79f9ghNCQVYBLHQC/exec';
export const DEMO = !API;

export async function call(action, data = {}) {
  const ctl = new AbortController(), t = setTimeout(() => ctl.abort(), 45000);
  let out;
  try {
    // Без заголовков: так запрос остаётся «простым», и Apps Script его принимает.
    const r = await fetch(API, { method: 'POST', body: JSON.stringify({ action, ...data }), signal: ctl.signal });
    out = await r.json();
  } catch { throw Object.assign(new Error('Нет связи с базой. Попробуйте ещё раз.'), { code: 'net' }); }
  finally { clearTimeout(t); }
  if (!out.ok) throw Object.assign(new Error(out.error || 'Не получилось. Попробуйте ещё раз.'), { code: out.code });
  return out;
}

export const words = s => (s.match(/[A-Za-z0-9][A-Za-z0-9'’-]*/g) || []).length;
export const link = id => new URL('./#w=' + id, import.meta.url).href;
// Ошибка для ученика: свои сообщения база пишет по-английски, остальные заменяем.
export const plain = x => x.code === 'net' || x.code === 'db' ? 'No connection to the server. Your text is saved in this browser. Please try again.' : x.message;
export const when = (d, lang = 'ru-RU') => new Date(d).toLocaleString(lang, { day: 'numeric', month: 'long', hour: '2-digit', minute: '2-digit' });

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
