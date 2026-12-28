// Общий код страниц курса Beginner. Интерфейс на казахском. Данные лежат в самих страницах.
import {$,$$,store} from '../writing/app.js';
const au=new Audio();
document.addEventListener('play',e=>{$$('audio').forEach(a=>a!==e.target&&a.pause());if(e.target!==au)au.pause()},true);
export const play=(src,msg)=>{$$('audio').forEach(a=>a.pause());au.src=src;au.play().catch(e=>{if(e.name!=='AbortError'&&msg)msg.textContent='Дыбыс ашылмады. Интернетті тексеріп, қайта басыңыз.'})};
const norm=s=>s.toLowerCase().replace(/[’‘]/g,"'").replace(/[.,!?]/g,'').replace(/\s+/g,' ').trim();
let uid=0;
// item: {q, pic, a (mp3), opts, k (номер верного)} или {q, pic, a, ok:[…], show}; why: объяснение
export function exercise(el,data){
  const id='e'+ ++uid;
  const draw=()=>{
    el.innerHTML=`<ol class="qs">${data.map((d,i)=>{const n=`${id}-${i}`;
      const pl=d.a?`<button type="button" class="alt play" data-a="${d.a}" aria-label="${i+1}-дыбысты тыңдау">Тыңдау</button>`:'';
      const f=d.opts?`<div class="seg" role="radiogroup" aria-labelledby="${n}">${d.opts.map((o,j)=>`<label><input type="radio" name="${n}" value="${j}"><span lang="en">${o}</span></label>`).join('')}</div>`
        :`<input type="text" lang="en" autocomplete="off" autocapitalize="off" autocorrect="off" spellcheck="false" aria-label="${i+1}-жауап">`;
      return `<li><div class="s"><b>${i+1}.</b><span id="${n}">${d.pic?`<span class="pic" aria-hidden="true">${d.pic}</span>`:''}<span lang="en">${d.q||''}</span></span></div><div class="in">${pl}${f}</div><div class="fb" hidden></div></li>`}).join('')}</ol>
      <div class="row"><button type="button" data-check>Тексеру</button><button type="button" class="alt" data-again hidden>Қайтадан орындау</button><p class="sc" role="status"></p></div><p class="x" role="alert"></p>`;
    $$('.play',el).forEach(b=>b.onclick=()=>play(b.dataset.a,$('[role=alert]',el)));
    $('[data-check]',el).onclick=check;$('[data-again]',el).onclick=()=>{draw();el.scrollIntoView()}};
  const check=()=>{let ok=0;
    $$('.qs>li',el).forEach((li,i)=>{const d=data[i],v=d.opts?$('input:checked',li)?.value:$('input',li).value.trim();
      const none=v==null||v==='',good=!none&&(d.opts?+v===d.k:d.ok.some(o=>norm(o)===norm(v)));ok+=good;
      const f=$('.fb',li);f.innerHTML=(good?'<b class="y">✓ Дұрыс</b>':`<b class="x">${none?'Жауап жоқ.':'✗ Қате.'}</b> Дұрыс жауабы: <b lang="en">${d.opts?d.opts[d.k]:d.show||d.ok[0]}</b>`)+(d.why?`<p>${d.why}</p>`:'');f.hidden=false;
      $$('input',li).forEach(x=>x.disabled=true)});
    $('.sc',el).textContent=`Нәтиже: ${ok} / ${data.length}`;$('[data-check]',el).hidden=true;$('[data-again]',el).hidden=false};
  draw();
}
// Карточки слов: нажатие = звук. hide: английское слово спрятано, пока ученик не нажмёт
export function cards(el,rows,hide){
  el.className='cards';el.innerHTML=rows.map((r,i)=>`<li><button type="button" data-i="${i}"><span class="p" aria-hidden="true">${r.p}</span>${hide?`<span class="hid">${r.kk}</span><b lang="en" hidden>${r.en}</b>`:`<b lang="en">${r.en}</b><span>${r.kk}</span>`}</button></li>`).join('');
  const msg=document.createElement('p');msg.className='x';msg.setAttribute('role','alert');el.after(msg);
  $$('button',el).forEach(b=>b.onclick=()=>{$('b',b).hidden=false;msg.textContent='';play(rows[b.dataset.i].a,msg)});
}
// Письмо: текст сохраняется в браузере, образец открывается после min предложений
export function writing(cfg){
  const t=$('#t'),saved=store.get(cfg.key);if(saved)t.value=saved;
  const n=()=>(t.value.match(/[^.!?\n]*[a-z][^.!?\n]*/gi)||[]).length,show=()=>{$('#n').textContent=`Сөйлем саны: ${n()}`};
  t.oninput=()=>{store.set(cfg.key,t.value);show()};show();
  $('#done').onclick=()=>{const ok=n()>=cfg.min;$('#err').textContent=ok?'':`Алдымен кемінде ${cfg.min} сөйлем жазыңыз.`;if(ok)$('#res').hidden=false};
}
// Кроссворд: words = [{w, y, x, dn (вниз), p (картинка), kk}]
export function crossword(el,words){
  const H=Math.max(...words.map(d=>d.y+(d.dn?d.w.length:1))),W=Math.max(...words.map(d=>d.x+(d.dn?1:d.w.length))),cells={},nums={};
  const path=d=>[...d.w].map((c,i)=>`${d.y+(d.dn?i:0)}-${d.x+(d.dn?0:i)}`);
  words.sort((a,b)=>a.y-b.y||a.x-b.x);let n=0;
  words.forEach(d=>{const p=path(d);d.n=nums[p[0]]??=++n;p.forEach((k,i)=>cells[k]=d.w[i])});
  const clue=dn=>`<div><h2>${dn?'Жоғарыдан төмен ↓':'Солдан оңға →'}</h2><ul class="cl">${words.map((d,i)=>d.dn===dn?`<li><button type="button" class="alt" data-i="${i}"><b>${d.n}.</b> <span class="pic" aria-hidden="true">${d.p}</span> ${d.kk}, ${d.w.length} әріп</button></li>`:'').join('')}</ul></div>`;
  el.innerHTML=`<div class="cw" style="--w:${W}">${Array.from({length:H*W},(_,i)=>{const k=`${i/W|0}-${i%W}`;return cells[k]?`<div class="cell">${nums[k]?`<i>${nums[k]}</i>`:''}<input type="text" lang="en" data-k="${k}" autocomplete="off" autocapitalize="off" autocorrect="off" spellcheck="false" aria-label="${(i/W|0)+1}-жол, ${i%W+1}-баған"></div>`:'<div></div>'}).join('')}</div>
    <div class="row"><button type="button" data-check>Тексеру</button><button type="button" class="alt" data-show>Жауаптарын көрсету</button><button type="button" class="alt" data-again>Тазалау</button><p class="sc" role="status"></p></div><div class="cls">${clue(false)}${clue(true)}</div>`;
  const inp=k=>$(`[data-k="${k}"]`,el),all=$$('input',el);let cur=words[0];
  const mark=d=>{cur=d;const p=path(d);all.forEach(i=>i.parentNode.classList.toggle('on',p.includes(i.dataset.k)));$$('.cl button',el).forEach(b=>b.setAttribute('aria-pressed',words[b.dataset.i]===d))};
  const wipe=()=>all.forEach(i=>i.parentNode.classList.remove('good','bad'));
  const go=(k,s)=>{const p=path(cur),t=p[p.indexOf(k)+s];if(t)inp(t).focus()};
  all.forEach(i=>{const k=i.dataset.k;
    i.onfocus=()=>{if(!path(cur).includes(k))mark(words.find(d=>path(d).includes(k)));i.select()};
    i.onclick=()=>{const o=words.filter(d=>path(d).includes(k));if(o.length>1&&i.dataset.was)mark(o.find(d=>d!==cur));i.dataset.was=1;i.select()};
    i.onblur=()=>delete i.dataset.was;
    i.oninput=()=>{wipe();i.value=(i.value.match(/[a-z]/gi)||[]).pop()?.toLowerCase()||'';if(i.value)go(k,1)};
    i.onkeydown=e=>{const [y,x]=k.split('-').map(Number),m={ArrowUp:[-1,0],ArrowDown:[1,0],ArrowLeft:[0,-1],ArrowRight:[0,1]}[e.key];
      if(m){const t=inp(`${y+m[0]}-${x+m[1]}`);if(t){e.preventDefault();t.focus()}}else if(e.key==='Backspace'&&!i.value){e.preventDefault();go(k,-1)}}});
  $$('.cl button',el).forEach(b=>b.onclick=()=>{mark(words[b.dataset.i]);inp(path(cur)[0]).focus()});
  const say=t=>$('.sc',el).textContent=t;
  $('[data-check]',el).onclick=()=>{let ok=0;all.forEach(i=>{const c=i.parentNode.classList,g=i.value===cells[i.dataset.k];c.toggle('good',g);c.toggle('bad',!!i.value&&!g)});words.forEach(d=>ok+=path(d).every(k=>inp(k).value===cells[k]));say(ok===words.length?`Керемет! Барлық ${ok} сөз дұрыс.`:`Дұрыс сөздер: ${ok} / ${words.length}`)};
  $('[data-show]',el).onclick=()=>{wipe();all.forEach(i=>i.value=cells[i.dataset.k]);say('')};
  $('[data-again]',el).onclick=()=>{wipe();all.forEach(i=>i.value='');say('')};
  mark(cur);
}
