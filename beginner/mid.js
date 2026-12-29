// Тест из частей: что верно по каждой части и какие уроки повторить (хранится в браузере ученика)
import {$,$$,store} from '../writing/app.js';
export function part(el,key,lessons){   // lessons[i] = номер урока, который проверяет вопрос i
  el.addEventListener('click',e=>{if(e.target.matches('[data-check]'))store.set(key,$$('.qs>li',el).map((li,i)=>[lessons[i],!!$('.fb .y',li)]))});
}
export function result(el,parts,titles,top='Керемет! Курстың екінші жартысына өтуге дайынсыз.'){   // parts: [[название, ключ, сколько вопросов]]
  const got=parts.map(p=>store.get(p[1])),all=got.flatMap(g=>g||[]),max=parts.reduce((a,p)=>a+p[2],0),ok=all.filter(x=>x[1]).length;
  const row=c=>`<tr>${c.map(x=>`<td>${x}</td>`).join('')}</tr>`;
  let h='<div class="wrap"><table>'+parts.map((p,i)=>row([`<b lang="en">${p[0]}</b>`,got[i]?`${got[i].filter(x=>x[1]).length} / ${p[2]}`:'Әлі орындалмаған'])).join('')+(got.every(Boolean)?row(['<b>Барлығы</b>',`<b>${ok} / ${max}</b>`]):'')+'</table></div>';
  if(!got.every(Boolean))h+='<p>Алдымен тесттің барлық бөлімін осы браузерде орындап, «Тексеру» батырмасын басыңыз. Содан кейін осы бетке қайта кіріңіз.</p>';
  else h+=`<p><b>${ok>=.8*max?top:ok>=.6*max?'Жақсы! Төмендегі сабақтарды қайталап, әрі қарай өтіңіз.':'Асықпаңыз. Төмендегі сабақтарды қайталап, тестті тағы бір рет орындаңыз.'}</b></p>`;
  const bad={};all.forEach(([l,g])=>{if(!g)bad[l]=(bad[l]||0)+1});const L=Object.entries(bad).sort((a,b)=>b[1]-a[1]||a[0]-b[0]);
  if(L.length)h+='<h2>Қай сабақты қайталау керек</h2><div class="wrap"><table><tr><th>Сабақ</th><th>Қате саны</th></tr>'+L.map(([l,n])=>row([`<b lang="en">Lesson ${l}. ${titles[l]}</b>`,n])).join('')+'</table></div><p>Қатесі көп сабақтың Vocabulary және Grammar бөлімдерінен бастаңыз.</p>';
  el.innerHTML=h;
}
