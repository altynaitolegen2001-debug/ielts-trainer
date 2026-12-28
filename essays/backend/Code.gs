/**
 * База Brilliant: сдача эссе и результаты заданий. Отдельный проект Apps Script в аккаунте Brilliant.
 * 1. Запустить setup: создаст листы «Работы», «Результаты» и «Пароль», спросит доступ.
 * 2. Начать развертывание > Веб-приложение: от моего имени, доступ у всех.
 *    Адрес /exec вписать в essays/api.js (API).
 * Новый пароль учителя: запустить newPassword, он появится на листе «Пароль».
 */
const BOOK = 'ID_ТАБЛИЦЫ';
const PAGE = 'https://altynaitolegen2001-debug.github.io/ielts-trainer/essays/';
const SHEET = 'Работы';
const HEAD = ['Дата', 'Урок', 'Имя', 'Почта', 'Версия', 'Статус', 'Балл', 'Текст', 'Комментарий', 'Проверено', 'id', 'prev', 'next', 'feedback'];
const C = { date: 1, lesson: 2, name: 3, email: 4, version: 5, status: 6, score: 7, text: 8, comment: 9, checked: 10, id: 11, prev: 12, next: 13, feedback: 14 };
const RU = { new: 'Новая', accepted: 'Принято', returned: 'На доработке' };
// Работа приходит с ключом «урок-номер задания», например writing-03-0.
const LESSONS = { 'writing-start': 'Writing Start', 'writing-03': 'Writing 3. Advantages and Disadvantages Essay', 'writing-05': 'Writing 5. Opinion Essay', 'writing-07': 'Writing 7. Bar Chart, Pie Chart and Table', 'writing-10': 'Writing 10. Discussion Essay', 'writing-12': 'Writing 12. Full Writing Test' };
const RSHEET = 'Результаты';
const RHEAD = ['Дата', 'Имя', 'Почта', 'Курс', 'Урок', 'Раздел', 'Задание', 'Балл', 'Из', 'Ответы', 'id ученика', 'Всего в разделе', 'id'];
const RDAY_LIMIT = 20000; // результатов в сутки, защита от спама
const KINDS = ['grammar', 'word', 'spelling', 'link', 'task', 'good'];
const BANDS = [3, 4, 5, 6, 7, 8, 9];
const DAY_LIMIT = 300; // работ в сутки, защита от спама

function setup() {
  const ss = SpreadsheetApp.openById(BOOK);
  const sh = ss.getSheetByName(SHEET) || ss.insertSheet(SHEET);
  sh.getRange(1, 1, 1, HEAD.length).setValues([HEAD]).setFontWeight('bold');
  sh.setFrozenRows(1);
  sh.hideColumns(C.id, 4);
  const rs = ss.getSheetByName(RSHEET) || ss.insertSheet(RSHEET);
  rs.getRange(1, 1, 1, RHEAD.length).setValues([RHEAD]).setFontWeight('bold');
  rs.setFrozenRows(1);
  MailApp.getRemainingDailyQuota(); // чтобы Google сразу спросил доступ к почте
  if (!PropertiesService.getScriptProperties().getProperty('hash')) newPassword();
}

function newPassword() {
  const abc = 'abcdefghjkmnpqrstuvwxyz23456789x'; // 32 знака
  const raw = Utilities.computeDigest(Utilities.DigestAlgorithm.SHA_256, Utilities.getUuid() + Utilities.getUuid());
  const pass = raw.slice(0, 16).map(b => abc[b & 31]).join('').replace(/(.{4})(?=.)/g, '$1-');
  const salt = Utilities.getUuid();
  PropertiesService.getScriptProperties().setProperties({ salt: salt, hash: hash_(salt, pass) });
  const ss = SpreadsheetApp.openById(BOOK);
  const sh = ss.getSheetByName('Пароль') || ss.insertSheet('Пароль');
  sh.getRange(1, 1, 2, 1).setValues([['Пароль для кабинета учителя. Новый: запустить newPassword в Apps Script.'], [pass]]);
}

function doGet() { return out_({ ok: true }); }

function doPost(e) {
  try {
    const d = JSON.parse(e.postData.contents);
    const acts = { submit: submit_, status: status_, login: login_, logout: logout_, list: list_, save: save_, result: result_, results: results_, attempts: attempts_ };
    if (!Object.prototype.hasOwnProperty.call(acts, d.action)) fail_('Неизвестное действие.');
    return out_(Object.assign({ ok: true }, acts[d.action](d)));
  } catch (x) {
    if (!x.shown) console.error(x);
    return out_({ ok: false, error: x.shown ? x.message : 'Ошибка базы. Попробуйте ещё раз.', code: x.shown ? x.code : 'db' });
  }
}

// ---- ученик ----
function submit_(d) {
  uuid_(d.id);
  const text = str_(d.text, 6000).replace(/\r\n?/g, '\n').trim();
  if ((text.match(/[A-Za-z0-9][A-Za-z0-9'’-]*/g) || []).length < 30) fail_('Your text is too short.');
  return lock_(() => {
    const rows = rows_();
    if (rows.some(r => r.id === d.id)) return {}; // повторная отправка той же работы
    if (rows.filter(r => Date.now() - r.date < 864e5).length >= DAY_LIMIT) fail_('Too many essays today. Please try again tomorrow.');
    let w = { lesson: String(d.lesson), name: str_(d.name, 80).trim(), email: str_(d.email || '', 120).trim(), version: 1, prev: '' };
    let old = null;
    if (d.prev) {
      old = rows.find(r => r.id === d.prev) || fail_('We cannot find the first version of this essay.');
      if (old.status !== 'returned' || old.next) fail_('You have already sent a new version of this essay.');
      w = { lesson: old.lesson, name: old.name, email: old.email, version: old.version + 1, prev: old.id };
    }
    if (!title_(w.lesson)) fail_('Unknown lesson.');
    if (w.name.length < 2) fail_('We do not know your name. Open this page from your course.');
    if (w.email && !/^[^\s@,;<>]+@[^\s@,;<>]+\.[^\s@,;<>]+$/.test(w.email)) fail_('Check the email address in your profile.');
    const sh = sheet_();
    sh.getRange(sh.getLastRow() + 1, 1, 1, HEAD.length).setValues([[new Date(), t_(w.lesson), t_(w.name), t_(w.email), w.version, RU.new, '', t_(text), '', '', t_(d.id), t_(w.prev), '', '']]);
    if (old) sh.getRange(old.row, C.next).setValue(t_(d.id));
    return {};
  });
}

function status_(d) {
  uuid_(d.id);
  const w = rows_().find(r => r.id === d.id) || fail_('We cannot find this essay. Check the link.');
  return { work: { id: w.id, date: w.date, lesson: w.lesson, name: w.name, version: w.version, status: w.status, text: w.text, next: w.next, feedback: w.feedback } };
}

// ---- учитель ----
function login_(d) {
  const p = PropertiesService.getScriptProperties().getProperties();
  if (!p.hash) fail_('Пароль ещё не создан: запустите newPassword в Apps Script.');
  if (hash_(p.salt, str_(d.password, 100).trim().toLowerCase()) !== p.hash) { Utilities.sleep(1000); fail_('Неверный пароль.'); }
  const token = Utilities.getUuid() + Utilities.getUuid();
  CacheService.getScriptCache().put('t:' + token, p.hash, 21600);
  return { token: token };
}
function logout_(d) { CacheService.getScriptCache().remove('t:' + str_(d.token, 100)); return {}; }
function auth_(d) {
  const v = typeof d.token === 'string' && d.token && d.token.length < 100 ? CacheService.getScriptCache().get('t:' + d.token) : null;
  if (!v || v !== PropertiesService.getScriptProperties().getProperty('hash')) fail_('Войдите снова.', 'auth');
}

function list_(d) {
  auth_(d);
  const ai = drafts_();
  return { works: rows_().map(r => { delete r.row; if (r.status === 'new' && ai[r.id]) r.draft = ai[r.id]; return r; }) };
}

// Черновики вечерней проверки: лист «Черновики» (id работы, дата, JSON). Видит только учитель, ученику они не отдаются.
// JSON: { scores: [4 числа], comment, notes: [{ q: точная цитата, kind, note }] в порядке текста }
function drafts_() {
  const sh = SpreadsheetApp.openById(BOOK).getSheetByName('Черновики'), out = {};
  if (!sh || sh.getLastRow() < 2) return out;
  sh.getRange(2, 1, sh.getLastRow() - 1, 3).getValues().forEach(v => { try { out[String(v[0])] = JSON.parse(v[2]); } catch (x) { console.error(x); } });
  return out;
}

function save_(d) {
  auth_(d);
  uuid_(d.id);
  if (d.status !== 'accepted' && d.status !== 'returned') fail_('Неизвестный статус.');
  const f = d.feedback || {};
  if (!Array.isArray(f.scores) || f.scores.length !== 4 || f.scores.some(s => BANDS.indexOf(s) < 0)) fail_('Поставьте баллы по всем критериям.');
  const w = lock_(() => {
    const w = rows_().find(r => r.id === d.id) || fail_('Работа не найдена.');
    if (w.next) fail_('Ученик уже сдал новую версию.');
    const fb = {
      scores: f.scores, comment: str_(f.comment || '', 3000).trim(),
      notes: (f.notes || []).slice(0, 100).map(n => {
        if (!Number.isInteger(n.s) || !Number.isInteger(n.e) || n.s < 0 || n.e <= n.s || n.e > w.text.length || KINDS.indexOf(n.kind) < 0) fail_('Пометка вне текста.');
        return { s: n.s, e: n.e, kind: n.kind, note: str_(n.note || '', 500) };
      }),
    };
    const json = JSON.stringify(fb);
    if (json.length > 45000) fail_('Отзыв слишком длинный.');
    const sh = sheet_();
    sh.getRange(w.row, C.status, 1, 2).setValues([[RU[d.status], Math.floor(f.scores.reduce((a, b) => a + b, 0) / 2 + 0.5) / 2]]);
    sh.getRange(w.row, C.comment, 1, 2).setValues([[t_(fb.comment), new Date()]]);
    sh.getRange(w.row, C.feedback).setValue(t_(json));
    return w;
  });
  let mailed = false;
  if (w.email) {
    try {
      MailApp.sendEmail({ to: w.email, name: 'Brilliant IELTS', subject: 'Your essay is checked: ' + title_(w.lesson), body: 'Hello!\n\nYour teacher has checked your essay. Read the feedback here:\n' + PAGE + '#w=' + w.id + (d.status === 'returned' ? '\n\nCorrect your essay on the same page and send it again.' : '') });
      mailed = true;
    } catch (x) { console.error(x); }
  }
  return { mailed: mailed };
}

// ---- результаты заданий ----
function result_(d) {
  uuid_(d.id);
  const bad = () => fail_('Неверный результат.', 'bad');
  const s = (v, max) => { if (typeof v !== 'string' || v.length > max) bad(); return v; };
  const must = (k, max) => { const v = s(d[k], max).trim(); if (!v) bad(); return v; };
  const n = (v, max) => { if (!Number.isInteger(v) || v < 0 || v > max) bad(); return v; };
  const max = n(d.max, 200), score = n(d.score, max), total = n(d.total, 1000), uid = n(d.uid, 1e15);
  if (!Array.isArray(d.answers) || d.answers.length > 200) bad();
  const answers = JSON.stringify(d.answers.map(a => ({ q: s(a.q, 300), a: s(a.a, 3000), k: s(a.k, 300), ok: a.ok === true })));
  if (answers.length > 45000) bad();
  const row = [new Date(), t_(must('name', 160)), t_(s(d.email || '', 160)), t_(must('course', 80)), t_(must('lesson', 120)), t_(must('part', 120)), t_(must('ex', 200)), score, max, t_(answers), uid, total, t_(d.id)];
  return lock_(() => {
    const sh = rsheet_(), last = sh.getLastRow();
    if (last > 1) { // повторная отправка того же результата
      const from = Math.max(2, last - 1999);
      if (sh.getRange(from, RHEAD.length, last - from + 1, 1).getValues().some(v => String(v[0]) === d.id)) return {};
    }
    if (last > RDAY_LIMIT && Date.now() - new Date(sh.getRange(last - RDAY_LIMIT + 1, 1, 1, 1).getValues()[0][0]).getTime() < 864e5) fail_('Сегодня слишком много результатов.');
    sh.getRange(last + 1, 1, 1, RHEAD.length).setValues([row]);
    return {};
  });
}
function rrows_() {
  const sh = rsheet_(), n = sh.getLastRow() - 1;
  return n < 1 ? [] : sh.getRange(2, 1, n, RHEAD.length).getValues().filter(v => v[12]);
}
function results_(d) { // без ответов, чтобы таблица открывалась быстро
  auth_(d);
  return { results: rrows_().map(v => ({ date: new Date(v[0]).getTime(), name: String(v[1]), email: String(v[2]), course: String(v[3]), lesson: String(v[4]), part: String(v[5]), ex: String(v[6]), score: Number(v[7]), max: Number(v[8]), uid: Number(v[10]), total: Number(v[11]), id: String(v[12]) })) };
}
function attempts_(d) {
  auth_(d);
  if (!Array.isArray(d.ids) || d.ids.length > 500) fail_('Слишком много попыток.');
  const want = {}, out = {};
  d.ids.forEach(i => { want[String(i)] = 1; });
  rrows_().forEach(v => { if (want[String(v[12])] === 1) out[String(v[12])] = JSON.parse(v[9]); });
  return { answers: out };
}
function rsheet_() { return SpreadsheetApp.openById(BOOK).getSheetByName(RSHEET) || fail_('База не настроена.'); }

// ---- служебное ----
function rows_() {
  const sh = sheet_(), n = sh.getLastRow() - 1;
  if (n < 1) return [];
  const st = {}; Object.keys(RU).forEach(k => { st[RU[k]] = k; });
  return sh.getRange(2, 1, n, HEAD.length).getValues().map((v, i) => {
    const g = k => v[C[k] - 1];
    return { row: i + 2, id: String(g('id')), date: new Date(g('date')).getTime(), lesson: String(g('lesson')), name: String(g('name')), email: String(g('email')), version: Number(g('version')), status: st[g('status')] || 'new', text: String(g('text')), prev: String(g('prev')), next: String(g('next')), feedback: g('feedback') ? JSON.parse(g('feedback')) : null };
  }).filter(r => r.id && title_(r.lesson));
}
function title_(key) { const m = /^(writing-[a-z0-9]+)-[0-9]$/.exec(key); return m && Object.prototype.hasOwnProperty.call(LESSONS, m[1]) ? LESSONS[m[1]] : ''; }
function sheet_() { return SpreadsheetApp.openById(BOOK).getSheetByName(SHEET) || fail_('База не настроена.'); }
function lock_(fn) { const l = LockService.getScriptLock(); l.waitLock(20000); try { const r = fn(); SpreadsheetApp.flush(); return r; } finally { l.releaseLock(); } }
// Апостроф в начале = «это текст»: иначе «=...» от ученика стало бы формулой.
function t_(s) { return s === '' ? '' : "'" + s; }
function str_(s, max) { if (typeof s !== 'string' || s.length > max) fail_('The text is too long.'); return s; }
function uuid_(s) { if (typeof s !== 'string' || !/^[0-9a-f]{8}(-[0-9a-f]{4}){3}-[0-9a-f]{12}$/.test(s)) fail_('This link is not correct.'); }
function hash_(salt, pass) { return Utilities.base64Encode(Utilities.computeDigest(Utilities.DigestAlgorithm.SHA_256, salt + pass)); }
function fail_(m, code) { throw Object.assign(new Error(m), { shown: true, code: code }); }
function out_(o) { return ContentService.createTextOutput(JSON.stringify(o)).setMimeType(ContentService.MimeType.JSON); }
