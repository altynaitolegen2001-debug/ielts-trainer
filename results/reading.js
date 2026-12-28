// Reading 1-12: страницы сами показывают ответы по кнопке Answers, а этот модуль читает результат с экрана и отправляет его.
import {log,add} from './pre.js?v=1';
const nums=s=>[...new Set([...s.querySelectorAll('.st [name^=q],.st [id^=q],section [id^=q],[id^=q]')].map(e=>(e.name||e.id).match(/^q(\d+)$/)?.[1]).filter(Boolean))].map(Number);
const secs=[...document.querySelectorAll('main section')];secs.forEach(s=>add(nums(s).length));
const field=(s,n)=>s.querySelector('#q'+n)||s.querySelector(`[name=q${n}]:checked`);
const answer=(s,n)=>{const e=field(s,n);if(!e||!e.value)return '';return e.tagName==='SELECT'?e.selectedOptions[0].textContent.trim():e.type==='radio'?(l=>l===e.value?l:`${e.value} ${l.startsWith(e.value)?l.slice(e.value.length).trim():l}`)(e.closest('label').textContent.trim()):e.value.trim()};
const question=(s,n)=>{const e=s.querySelector('#s'+n+' span')||s.querySelector(`label[for=q${n}] span`);if(!e)return `Question ${n}`;
  const c=e.cloneNode(true);c.querySelectorAll('input,select').forEach(x=>x.replaceWith('___'));return `${n}. ${c.textContent.replace(/\s+/g,' ').trim()}`};
// Верный ответ: без «Paragraph A =», а у списков буква вместе с текстом варианта
const full=(s,n,k)=>{const e=field(s,n);k=k.replace(/^Paragraph \w+ = /,'');return e?.tagName==='SELECT'&&[...e.options].find(o=>o.value===k)?.textContent.trim()||k};
const sent=new Map();
document.addEventListener('click',e=>{const b=e.target.closest('button'),s=b?.closest('main section'),box=s?.querySelector('.ans');if(!box)return;
  if(b.dataset.again){sent.delete(s);return}
  if(box.hidden)return;
  const key={};box.querySelectorAll(':scope>div').forEach(d=>{const t=d.querySelector('b')?.textContent.trim().match(/^(\d+)\.\s*(.*)$/s);if(t)key[t[1]]={k:t[2].replace(/\s+/g,' ').trim(),ok:!!d.querySelector('span.y')}});
  const a=nums(s).filter(n=>key[n]).map(n=>({q:question(s,n),a:answer(s,n),k:full(s,n,key[n].k),ok:key[n].ok})),id=JSON.stringify(a);
  if(!a.length||sent.get(s)===id)return;   // ответы просто спрятали и открыли снова
  sent.set(s,id);log(s,box,a.filter(x=>x.ok).length,a.length,a,s.querySelector('h1').textContent.trim())});
