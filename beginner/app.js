// Общий код страниц курса Beginner. Интерфейс на казахском. Данные лежат в самих страницах.
import {$,$$,store} from '../writing/app.js';
import {track} from '../results/track.js?v=3';
const au=new Audio();
document.addEventListener('play',e=>{$$('audio').forEach(a=>a!==e.target&&a.pause());if(e.target!==au)au.pause()},true);
export const play=(src,msg)=>{$$('audio').forEach(a=>a.pause());au.src=src;au.play().catch(e=>{if(e.name!=='AbortError'&&msg)msg.textContent='Дыбыс ашылмады. Интернетті тексеріп, қайта басыңыз.'})};
const norm=s=>s.toLowerCase().replace(/[’‘]/g,"'").replace(/[.,!?]/g,'').replace(/\s+/g,' ').trim();
// Результаты: название задания = ближайший заголовок h2 над ним, totals = сколько баллов на всей странице
const totals=[],plain=h=>{const d=document.createElement('div');d.innerHTML=h||'';return d.textContent.trim()};
function send(el,score,max,answers){
  const part=$('h1').textContent.trim(),h=$$('main h2').filter(h=>!el.contains(h)&&(h.compareDocumentPosition(el)&4)).pop();
  const lesson=(document.title.match(/^(Lesson \d+\. .+)\. .+$/)||[])[1]||document.title;
  let n=el.id&&$(`.sent[data-for="${el.id}"]`);
  if(!n){n=document.createElement('p');n.className='sent soft';n.dataset.for=el.id;n.setAttribute('role','status');(el.matches('textarea')?$('#done').parentNode:$('.row',el)).after(n)}
  track({course:$('meta[name=course]')?.content||'Beginner',lesson,part,ex:h?h.textContent.trim():part,score,max,total:totals.reduce((a,b)=>a+b,0),answers},n);
}
let uid=0;
// item: {q, pic, a (mp3), opts, k (номер верного)} или {q, pic, a, ok:[…], show}; why: объяснение
export function exercise(el,data){
  const id='e'+ ++uid;totals.push(data.length);
  const draw=()=>{
    el.innerHTML=`<ol class="qs">${data.map((d,i)=>{const n=`${id}-${i}`;
      const pl=d.a?`<button type="button" class="alt play" data-a="${d.a}" aria-label="${i+1}-дыбысты тыңдау">Тыңдау</button>`:'';
      const f=d.opts?`<div class="seg" role="radiogroup" aria-labelledby="${n}">${d.opts.map((o,j)=>`<label><input type="radio" name="${n}" value="${j}"><span lang="en">${o}</span></label>`).join('')}</div>`
        :`<input type="text" lang="en" autocomplete="off" autocapitalize="off" autocorrect="off" spellcheck="false" aria-label="${i+1}-жауап">`;
      return `<li><div class="s"><b>${i+1}.</b><span id="${n}">${d.pic?`<span class="pic" aria-hidden="true">${d.pic}</span>`:''}<span lang="en">${d.q||''}</span></span></div><div class="in">${pl}${f}</div><div class="fb" hidden></div></li>`}).join('')}</ol>
      <div class="row"><button type="button" data-check>Тексеру</button><button type="button" class="alt" data-again hidden>Қайтадан орындау</button><p class="sc" role="status"></p></div><p class="x" role="alert"></p>`;
    $$('.play',el).forEach(b=>b.onclick=()=>play(b.dataset.a,$('[role=alert]',el)));
    $('[data-check]',el).onclick=check;$('[data-again]',el).onclick=()=>{draw();el.scrollIntoView()}};
  const check=()=>{let ok=0;const log=[];
    $$('.qs>li',el).forEach((li,i)=>{const d=data[i],v=d.opts?$('input:checked',li)?.value:$('input',li).value.trim();
      const none=v==null||v==='',good=!none&&(d.opts?+v===d.k:d.ok.some(o=>norm(o)===norm(v)));ok+=good;
      log.push({q:[d.pic,plain(d.q)||(d.a?'🔊 '+d.a.replace(/^.*\/|\.mp3$/g,'').replace(/^[wlj]-/,''):'')].filter(Boolean).join(' '),a:none?'':d.opts?plain(d.opts[v]):v,k:d.opts?plain(d.opts[d.k]):d.show||d.ok[0],ok:!!good});
      const f=$('.fb',li);f.innerHTML=(good?'<b class="y">✓ Дұрыс</b>':`<b class="x">${none?'Жауап жоқ.':'✗ Қате.'}</b> Дұрыс жауабы: <b lang="en">${d.opts?d.opts[d.k]:d.show||d.ok[0]}</b>`)+(d.why?`<p>${d.why}</p>`:'');f.hidden=false;
      $$('input',li).forEach(x=>x.disabled=true)});
    $('.sc',el).textContent=`Нәтиже: ${ok} / ${data.length}`;$('[data-check]',el).hidden=true;$('[data-again]',el).hidden=false;
    send(el,ok,data.length,log)};   // пустая проверка тоже попытка: ответы уже видны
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
  let sent;const t=$('#t'),saved=store.get(cfg.key);if(saved)t.value=saved;
  const n=()=>(t.value.match(/[^.!?\n]*[a-z][^.!?\n]*/gi)||[]).length,show=()=>{$('#n').textContent=`Сөйлем саны: ${n()}`};
  t.oninput=()=>{store.set(cfg.key,t.value);show()};show();
  $('#done').onclick=()=>{const ok=n()>=cfg.min;$('#err').textContent=ok?'':`Алдымен кемінде ${cfg.min} сөйлем жазыңыз.`;if(!ok)return;$('#res').hidden=false;if(t.value!==sent){sent=t.value;send(t,0,0,[{q:'',a:t.value.slice(0,3000),k:'',ok:true}])}};
}
// Кроссворд: words = [{w, y, x, dn (вниз), p (картинка), kk}]
export function crossword(el,words){
  const H=Math.max(...words.map(d=>d.y+(d.dn?d.w.length:1))),W=Math.max(...words.map(d=>d.x+(d.dn?1:d.w.length))),cells={},nums={};
  const path=d=>[...d.w].map((c,i)=>`${d.y+(d.dn?i:0)}-${d.x+(d.dn?0:i)}`);
  totals.push(words.length);let peek=false;   // peek: ученик открыл ответы, такой результат не засчитываем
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
  const tally=()=>{let ok=0;words.forEach(d=>ok+=path(d).every(k=>inp(k).value===cells[k]));
    if(!peek)send(el,ok,words.length,words.map(d=>{const a=path(d).map(k=>inp(k).value||'_').join('');return {q:`${d.p} ${d.kk}`,a:/[a-z]/.test(a)?a:'',k:d.w,ok:a===d.w}}));return ok};
  $('[data-check]',el).onclick=()=>{all.forEach(i=>{const c=i.parentNode.classList,g=i.value===cells[i.dataset.k];c.toggle('good',g);c.toggle('bad',!!i.value&&!g)});const ok=tally();
    say(ok===words.length?`Керемет! Барлық ${ok} сөз дұрыс.`:`Дұрыс сөздер: ${ok} / ${words.length}`)};
  $('[data-show]',el).onclick=()=>{tally();peek=true;wipe();all.forEach(i=>i.value=cells[i.dataset.k]);say('')};
  $('[data-again]',el).onclick=()=>{peek=false;wipe();all.forEach(i=>i.value='');say('')};
  mark(cur);
}

// Поиск слов: grid = строки букв, words = [{w, y, x, dn (вниз), p, kk}]. Ученик нажимает первую и последнюю букву слова
export function wordsearch(el,grid,words){
  const W=grid[0].length;totals.push(words.length);let from=null,over=false,found=new Set();
  const path=d=>[...d.w].map((_,i)=>`${d.y+(d.dn?i:0)}-${d.x+(d.dn?0:i)}`);
  el.innerHTML=`<div class="ws" style="--w:${W}" lang="en">${grid.map((r,y)=>[...r].map((c,x)=>`<button type="button" data-k="${y}-${x}" aria-label="${c}, ${y+1}-жол, ${x+1}-баған">${c}</button>`).join('')).join('')}</div>
    <p class="sc" role="status"></p><ul class="wl">${words.map((d,i)=>`<li data-i="${i}">${d.p?`<span class="pic" aria-hidden="true">${d.p}</span> `:''}${d.kk} <b lang="en"></b></li>`).join('')}</ul>
    <div class="row"><button type="button" data-check>Аяқтау</button><button type="button" class="alt" data-again>Қайтадан</button></div>`;
  const b=k=>$(`[data-k="${k}"]`,el),li=d=>$(`[data-i="${words.indexOf(d)}"]`,el),say=t=>$('.sc',el).textContent=t;
  const count=()=>say(`Табылған сөздер: ${found.size} / ${words.length}`);
  const open=(d,c)=>{path(d).forEach(k=>b(k).classList.add(c));$('b',li(d)).textContent=d.w;li(d).classList.add(c)};
  const done=()=>{over=true;$('[data-check]',el).hidden=true;send(el,found.size,words.length,words.map(d=>({q:`${d.p||''} ${d.kk}`.trim(),a:found.has(d)?d.w:'',k:d.w,ok:found.has(d)})))};
  $$('.ws button',el).forEach(t=>t.onclick=()=>{if(over)return;const k=t.dataset.k;
    if(!from){from=k;t.classList.add('on');return}
    b(from).classList.remove('on');const d=words.find(d=>{const p=path(d);return p[0]===from&&p.at(-1)===k||p[0]===k&&p.at(-1)===from});from=null;
    if(d&&!found.has(d)){found.add(d);open(d,'hit');count();if(found.size===words.length){done();say(`Керемет! Барлық ${words.length} сөз табылды.`)}}});
  $('[data-check]',el).onclick=()=>{if(from){b(from).classList.remove('on');from=null}done();words.forEach(d=>found.has(d)||open(d,'miss'));say(`Табылған сөздер: ${found.size} / ${words.length}. Қалғандары қызыл түспен көрсетілді.`)};
  $('[data-again]',el).onclick=()=>{over=false;if(from)b(from).classList.remove('on');from=null;found=new Set();$$('.hit,.miss',el).forEach(x=>x.classList.remove('hit','miss'));$$('.wl b',el).forEach(x=>x.textContent='');$('[data-check]',el).hidden=false;count()};
  count();
}
