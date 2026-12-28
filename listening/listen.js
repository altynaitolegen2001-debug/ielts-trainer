// Общий код страниц Listening: диктовки, бланк с пропусками, режим экзамена, разбор ошибок. Данные лежат в самих страницах.
import {$,$$,store} from '../writing/app.js';
import {log,add,plain} from '../results/pre.js?v=1';
export const mmss=s=>`${Math.floor(s/60)}:${String(Math.floor(s%60)).padStart(2,'0')}`;
export const esc=s=>s.replace(/[&<>"]/g,c=>({'&':'&amp;','<':'&lt;','>':'&gt;','"':'&quot;'}[c]));
const norm=s=>s.toLowerCase().replace(/[’‘]/g,"'").replace(/é/g,'e').replace(/[£$]/g,'').replace(/[.,;!\s]+$/,'').replace(/(\d)[:,](\d\d)\b/g,'$1.$2').replace(/\s+/g,' ').trim();
export const right=(q,v)=>{let x=norm(v||'');if(q.tight)x=x.replace(/[\s,-]/g,'');return !!x&&q.ok.includes(x)};
const audio=new Audio();   // один звук на страницу для коротких записей
const say=(src,msg)=>{audio.src=src;audio.play().catch(()=>{msg.textContent='The recording did not load. Check your internet and try again.'})};
document.addEventListener('play',e=>{$$('audio').forEach(a=>a!==e.target&&a.pause());if(e.target!==audio)audio.pause()},true);
audio.addEventListener('play',()=>$$('audio').forEach(a=>a.pause()));
// Диктовка. items: [{a: mp3 (без a кнопки нет), q:'Surname: ___', ok:[], show, why, tight}]
export function dictation(el,items){
  add(items.length);
  const draw=()=>{el.className='dict';el.innerHTML=`<ol class="qs">${items.map((d,i)=>`<li><div class="s"><b>${i+1}.</b><span>${d.q}</span></div><div class="in">${d.a?`<button class="alt" data-a="${i}" aria-label="Listen to number ${i+1}">Listen</button>`:''}<input type="text" lang="en" autocomplete="off" autocapitalize="off" autocorrect="off" spellcheck="false" aria-label="Answer ${i+1}"></div><div class="fb" hidden></div></li>`).join('')}</ol><div class="row"><button data-check>Check</button><button class="alt" data-again hidden>Try again</button><p class="sc" role="status"></p></div><p class="x" role="alert"></p>`;
    $$('[data-a]',el).forEach(b=>b.onclick=()=>say(items[b.dataset.a].a,$('[role=alert]',el)));
    $('[data-check]',el).onclick=()=>{let n=0;const rec=[];$$('.qs>li',el).forEach((li,i)=>{const d=items[i],e=$('input',li),g=right(d,e.value);n+=g;e.disabled=true;rec.push({q:plain(d.q)||`Recording ${i+1}`,a:e.value.trim(),k:plain(d.show),ok:g});
      const f=$('.fb',li);f.innerHTML=(g?'<b class="y">✓ Correct</b>':`<b class="x">${e.value.trim()?'✗ Not correct':'No answer'}</b> Answer: ${d.show}`)+`<p>${d.why}</p>`;f.hidden=false});
      $('.sc',el).textContent=`Your score: ${n} / ${items.length}`;$('[data-check]',el).hidden=true;$('[data-again]',el).hidden=false;log(el,$('.row',el),n,items.length,rec)};
    $('[data-again]',el).onclick=()=>{draw();el.scrollIntoView()}};
  draw();
}
const formHTML=S=>S.form.map(s=>`<div class="form"><h3>${s.h}</h3><dl>${s.rows.map(([l,v])=>`<dt>${l}</dt><dd>${v.replace(/\{(\d+)\}/g,(_,n)=>`<b class="no" aria-hidden="true">${n}</b><input type="text" data-n="${n}" lang="en" autocomplete="off" autocapitalize="off" autocorrect="off" spellcheck="false" aria-label="Question ${n}, ${esc(l)}">`)}</dd>`).join('')}</dl></div>`).join('');
export const textHTML=S=>S.lines.map(l=>{let t=esc(l.t);S.qs.forEach(q=>{const e=esc(q.ev);if(q.line===l.i)t=t.replace(e,`<span class="ev">${e}</span> <b>(${q.n})</b>`)});return `<p class="line"><b>${l.w}</b><span>${t}</span></p>`}).join('');
// Ответы: поле или список [data-n], выбор одного .mc[data-n], выбор двух .mc[data-two="9,10"]; cfg.html = готовое задание из сборки (вместо form).
// Бланк с пропусками. cfg: {key, audio, exam, form:[{h,rows:[[label,'text {1}']]}], qs:[{n,ok,show,why,ev,t,line}], lines:[{i,w,t}]}
// Ответы ученика для базы
export const record=(qs,ans)=>qs.map(q=>({q:`${q.n}. ${plain(q.label)}`,a:(ans[q.n]||'').trim(),k:plain(q.show),ok:right(q,ans[q.n])}));
export function paper(cfg){
  add(cfg.qs.length);
  const E=!!cfg.exam;let d={ans:{},done:false,...store.get(cfg.key)},iv=0,running=false;const save=()=>store.set(cfg.key,d),au=$('#au'),msg=$('#msg');
  au.src=cfg.audio;$('#form').innerHTML=cfg.html||formHTML(cfg);const ins=$$('#form input[data-n],#form select[data-n]'),mcs=$$('#form .mc'),nums=m=>(m.dataset.n||m.dataset.two).split(',');
  const fill=()=>{ins.forEach(e=>e.value=d.ans[e.dataset.n]||'');mcs.forEach(m=>$$('input',m).forEach(i=>i.checked=nums(m).some(n=>d.ans[n]===i.value)))};fill();
  ins.forEach(e=>{e.oninput=()=>{d.ans[e.dataset.n]=e.value;save()};
    e.onkeydown=k=>{if(k.key==='Enter'){k.preventDefault();ins[ins.indexOf(e)+1]?.focus()}}});
  mcs.forEach(m=>$$('input',m).forEach(i=>i.onchange=()=>{const N=nums(m);let v=$$('input:checked',m).map(x=>x.value);if(v.length>N.length){i.checked=false;return}
    const a={};N.forEach(n=>{const k=v.findIndex(x=>right(cfg.qs[n-1],x));if(k>=0)a[n]=v.splice(k,1)[0]});N.forEach(n=>d.ans[n]=a[n]||v.shift()||'');save()}));
  const show=()=>{const n=cfg.qs.filter(q=>right(q,d.ans[q.n])).length;ins.forEach(e=>{e.disabled=d.done;e.className=d.done?(right(cfg.qs[e.dataset.n-1],d.ans[e.dataset.n])?'good':'bad'):''});
    mcs.forEach(m=>$$('input',m).forEach(i=>{i.disabled=d.done;const ok=nums(m).some(n=>right(cfg.qs[n-1],i.value));i.closest('label').className='o'+(d.done?(ok?' good':i.checked?' bad':''):'')}));
    $('#res').hidden=!d.done;$('#check').hidden=d.done;$('#again').hidden=!d.done;$('#form').hidden=E&&!d.done&&!running;
    if(E){$('#start').hidden=d.done||running;$('#bar').hidden=!running&&!d.done;$('#check').hidden=!running;au.controls=d.done;if(d.done)$('#state').textContent=''}
    if(!d.done){$('#ans').innerHTML='';return}
    $('#score').textContent=`Your score: ${n} / ${cfg.qs.length}`;$('#tip').textContent=n>=8?cfg.tips[2]:n>=5?cfg.tips[1]:cfg.tips[0];
    $('#ans').innerHTML=cfg.qs.map(q=>{const v=(d.ans[q.n]||'').trim(),g=right(q,v);return `<li><div class="s"><b>${q.n}.</b><span>${g?`<b class="y">✓ ${q.show}</b>`:`<b class="x">✗ ${v?esc(v):'No answer'}</b> Answer: <b>${q.show}</b>`}<br>${q.why}</span></div></li>`}).join('');
    $('#text').innerHTML=textHTML(cfg)};
  const finish=()=>{clearInterval(iv);running=false;au.pause();d.done=true;save();msg.textContent='';show();$('#res').scrollIntoView();
    const a=record(cfg.qs,d.ans);log($('#form'),$('#score'),a.filter(x=>x.ok).length,a.length,a,$('h1').textContent.trim())};
  $('#check').onclick=finish;
  $('#again').onclick=()=>{clearInterval(iv);running=false;au.pause();au.currentTime=0;d={ans:{},done:false};save();fill();msg.textContent='';show();$('h1').scrollIntoView()};
  if(E){
    $('#check').textContent='Finish';
    const st=t=>$('#state').textContent=t,go=()=>au.play().catch(()=>{running=false;show();msg.textContent='The recording did not start. Check your internet and press Start again.'});
    $('#start').onclick=()=>{running=true;msg.textContent='';au.currentTime=0;show();$('#cont').hidden=true;go()};
    $('#cont').onclick=()=>{$('#cont').hidden=true;st('Recording');go()};
    au.ontimeupdate=()=>{if(running)st(`Recording: ${mmss(au.currentTime)} / ${mmss(au.duration||0)}`)};
    au.onpause=()=>{if(running&&!au.ended){st('The recording stopped.');$('#cont').hidden=false}};
    au.onended=()=>{if(!running)return;const end=Date.now()+120000;iv=setInterval(()=>{const l=Math.ceil((end-Date.now())/1000);st(`Check your answers: ${mmss(Math.max(0,l))}`);if(l<=0)finish()},250)};
  }
  show();
}
// Разбор ошибок. sets: [{key,name,audio,qs,lines}], reasons: [[название, совет]]
export function review(sets,reasons,K,todo='Do Practice and Exam Practice first, then come back. This page shows the questions you missed.'){
  const saved=store.get(K)||{},all=sets.map(s=>({s,d:store.get(s.key)}));
  const done=all.filter(x=>x.d?.done),au=$('#au');let stop=0;
  au.ontimeupdate=()=>{if(stop&&au.currentTime>stop){au.pause();stop=0}};
  $('#todo').hidden=done.length===sets.length;
  if(done.length<sets.length)  $('#todo').textContent=done.length?`You have not finished ${all.find(x=>!x.d?.done).s.name} yet. Do it first, then come back: this page will show those answers too.`:todo;
  const wrong=done.flatMap(({s,d})=>s.qs.filter(q=>!right(q,d.ans[q.n])).map(q=>({s,q,v:(d.ans[q.n]||'').trim(),id:s.key+q.n})));
  $('#allok').hidden=!done.length||wrong.length>0;$('#part').hidden=!wrong.length;
  $('#list').innerHTML=wrong.map((w,i)=>{const l=w.s.lines.find(x=>x.i===w.q.line);return `<li><div class="s"><b>${i+1}.</b><span><b>${w.s.name}, question ${w.q.n}</b><br>${esc(w.q.label)}</span></div><div class="in"><p>Your answer: ${w.v?esc(w.v):'<span class="soft">no answer</span>'}</p>
<div class="row"><button class="sm" data-p="${i}">Listen to this part</button><button class="alt sm" data-s="${i}">Show the text</button></div><div class="fb" style="margin-left:0" hidden><p>${esc(l.t).replace(esc(w.q.ev),x=>`<span class="ev">${x}</span>`)}</p><p>Answer: <b>${w.q.show}</b>. ${w.q.why}</p></div>
<div role="radiogroup" aria-label="Why did you miss it?"><p style="margin:12px 0 0"><b>Why did you miss it?</b></p>${reasons.map((r,j)=>`<label class="o"><input type="radio" name="r${i}" value="${j}"><span>${r[0]}</span></label>`).join('')}</div></div></li>`}).join('');
  const sum=()=>{const c=reasons.map((_,j)=>wrong.filter(w=>saved[w.id]===j).length),n=c.reduce((a,b)=>a+b,0);
    $('#sum').innerHTML=n<wrong.length?`<p class="soft">You chose a reason for ${n} of ${wrong.length} answers.</p>`:reasons.map((r,j)=>[c[j],r]).filter(x=>x[0]).sort((a,b)=>b[0]-a[0]).map(([k,r])=>`<h3>${r[0]}: ${k}</h3><p>${r[1]}</p>`).join('')};
  $$('#list input').forEach(e=>{const w=wrong[+e.name.slice(1)];e.checked=saved[w.id]===+e.value;e.onchange=()=>{saved[w.id]=+e.value;store.set(K,saved);sum()}});
  $$('[data-p]').forEach(b=>b.onclick=()=>{const w=wrong[b.dataset.p],f=()=>{au.currentTime=Math.max(0,w.q.t-.3);stop=w.q.to+.5;au.play().catch(()=>{$('#msg').textContent='The recording did not load. Check your internet and try again.'})};
    if(!au.src.endsWith(w.s.audio)){au.src=w.s.audio;au.onloadedmetadata=f;au.load()}else f()});
  $$('[data-s]').forEach(b=>b.onclick=()=>{const f=b.closest('.in').querySelector('.fb');f.hidden=!f.hidden;b.textContent=f.hidden?'Show the text':'Hide the text'});
  if(wrong.length)sum();
}
