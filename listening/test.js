// Тест из нескольких частей (Listening Start, Checkpoint, 13): записи идут подряд, один раз. Данные лежат в самих страницах.
import {$,$$,store} from '../writing/app.js';
import {log,add,plain} from '../results/pre.js?v=1';
import {right,mmss,esc,textHTML} from './listen.js';
// cfg: {key, names:[], parts:[{audio, html, qs, lines}], plan:[[умение, [номера вопросов], совет]], bands: 1 для 40 вопросов, byPart, tips:[]}
export function test(cfg){
  const P=cfg.parts,qs=P.flatMap(p=>p.qs),N=qs.length,au=$('#au'),msg=$('#msg'),fresh=()=>({ans:{},done:false,part:0,pos:0,check:0});
  let d={...fresh(),...store.get(cfg.key)},running=false,view=d.part,last=0,sure=0;
  add(N);const save=()=>store.set(cfg.key,d),Q=n=>qs[n-1],empty=()=>qs.filter(q=>!(d.ans[q.n]||'').trim()).length;
  $('#form').innerHTML=P.map((p,i)=>`<section data-p="${i}">${p.html}</section>`).join('');
  $('#tabs').innerHTML=P.map((p,i)=>`<button class="alt sm" data-tab="${i}">${cfg.names[i]}</button>`).join('');
  const ins=$$('#form input[data-n],#form select[data-n]'),mcs=$$('#form .mc');
  const fill=()=>{ins.forEach(e=>e.value=d.ans[e.dataset.n]||'');mcs.forEach(m=>$$('input',m).forEach(i=>i.checked=d.ans[m.dataset.n]===i.value))};fill();
  const count=()=>{$('#left').textContent=`Answers: ${N-empty()} of ${N}`};
  ins.forEach(e=>{e.oninput=()=>{d.ans[e.dataset.n]=e.value;save();count()};
    e.onkeydown=k=>{if(k.key==='Enter'){k.preventDefault();const x=ins[ins.indexOf(e)+1];if(x&&x.closest('section')===e.closest('section'))x.focus()}}});
  mcs.forEach(m=>$$('input',m).forEach(i=>i.onchange=()=>{d.ans[m.dataset.n]=i.value;save();count()}));
  const tab=i=>{view=i;$$('#form section').forEach((s,j)=>s.hidden=j!==i);$$('#tabs button').forEach((b,j)=>b.setAttribute('aria-pressed',j===i))};
  $$('#tabs button').forEach(b=>b.onclick=()=>{tab(+b.dataset.tab);$('#form').scrollIntoView()});
  const st=t=>{if($('#state').textContent!==t)$('#state').textContent=t};
  const show=()=>{
    ins.forEach(e=>{e.disabled=d.done;e.className=d.done?(right(Q(e.dataset.n),d.ans[e.dataset.n])?'good':'bad'):''});
    mcs.forEach(m=>$$('input',m).forEach(i=>{i.disabled=d.done;const ok=right(Q(m.dataset.n),i.value);i.closest('label').className='o'+(d.done?(ok?' good':i.checked?' bad':''):'')}));
    const begun=!d.done&&!running&&!!(d.part||d.pos||d.check);
    $('#start').hidden=d.done||running;$('#start').textContent=d.check?'Go back to the test':begun?`Continue: ${cfg.names[d.part]}`:'Start the test';
    $('#bar').hidden=!running&&!d.done;$('#cont').hidden=true;$('#form').hidden=!d.done&&!running;$('#check').hidden=!running;$('#left').hidden=d.done;
    $('#again').hidden=!d.done&&!begun;$('#tabs').hidden=P.length<2;$('#res').hidden=!d.done;count();if(d.done)st('');
    if(!d.done){$('#ans').innerHTML='';return}
    const ok=q=>right(q,d.ans[q.n]),n=qs.filter(ok).length,sc=l=>l.filter(x=>ok(Q(x))).length;
    $('#score').textContent=`Your score: ${n} / ${N}`;
    $('#tip').innerHTML=cfg.bands?(n<16?'In the real test, this number is below Band 5.0.':n<23?'In the real test, this number is about Band 5.0 to 5.5.':n<30?'In the real test, this number is about Band 6.0 to 6.5.':n<35?'In the real test, this number is about Band 7.0 to 7.5.':'In the real test, this number is about Band 8.0 or higher.')+' <span class="soft">This is our own test. The speakers are a little slower and the recordings are shorter than in the exam, so your real score can be lower.</span>':n>=.8*N?cfg.tips[2]:n>=.5*N?cfg.tips[1]:cfg.tips[0];
    $('#skills').innerHTML=(cfg.byPart?`<ul>${P.map((p,i)=>`<li><b>${cfg.names[i]}:</b> ${sc(p.qs.map(q=>q.n))} / ${p.qs.length}</li>`).join('')}</ul>`:'')+
      `<div class="wrap"><table><tr><th>Skill</th><th>Score</th><th>What to do</th></tr>${cfg.plan.map(([k,l,a])=>{const g=sc(l);return `<tr><td>${k}</td><td>${g} / ${l.length}</td><td>${g>=.7*l.length?'<b class="y">✓ Good</b>':a}</td></tr>`}).join('')}</table></div>`;
    $('#ans').innerHTML=qs.map(q=>{const v=(d.ans[q.n]||'').trim(),g=ok(q);return `<li><div class="s"><b>${q.n}.</b><span>${g?`<b class="y">✓ ${q.show}</b>`:`<b class="x">✗ ${v?esc(v):'No answer'}</b> Answer: <b>${q.show}</b>`}<br>${q.why}</span></div></li>`}).join('');
    $('#text').innerHTML=P.map((p,i)=>`<h3>${cfg.names[i]}</h3><audio controls preload="none" src="${p.audio}" aria-label="${cfg.names[i]}"></audio>${textHTML(p)}`).join('')};
  const calm=()=>{clearTimeout(sure);sure=0;$('#check').textContent='Finish the test'};
  const finish=()=>{calm();running=false;au.pause();d.done=true;d.check=0;save();msg.textContent='';tab(0);show();$('#res').scrollIntoView();
    const a=qs.map(q=>({q:`${q.n}. ${plain(q.label)}`,a:(d.ans[q.n]||'').trim(),k:plain(q.show),ok:right(q,d.ans[q.n])}));log($('#form'),$('#score'),a.filter(x=>x.ok).length,N,a,$('h1').textContent.trim())};
  $('#check').onclick=()=>{const m=empty();if(sure||(!m&&d.check))return finish();   // второй клик подтверждает
    $('#check').textContent='Yes, finish now';msg.textContent=(d.check?'':'The recording has not finished. ')+(m?`${m} ${m>1?'questions have':'question has'} no answer. `:'')+'Do you want to finish?';
    sure=setTimeout(()=>{calm();if(running)msg.textContent=''},6000)};
  $('#again').onclick=()=>{running=false;au.pause();d=fresh();save();fill();msg.textContent='';tab(0);show();$('h1').scrollIntoView()};
  const stop=t=>{msg.textContent=t;$('#cont').hidden=false};
  const go=()=>au.play().catch(e=>{if(running&&e.name!=='AbortError')stop('The recording did not start. Check your internet and press Continue.')});
  const load=(i,at)=>{d.part=i;d.pos=at;au.src=P[i].audio;if(at)au.addEventListener('loadedmetadata',()=>{au.currentTime=at},{once:true});au.load();save()};
  $('#start').onclick=()=>{running=true;msg.textContent='';if(d.check){d.check=Math.max(d.check,Date.now()+15000);save();tab(0);show();return}
    load(d.part,Math.max(0,d.pos-3));tab(d.part);show();go()};
  $('#cont').onclick=()=>{$('#cont').hidden=true;msg.textContent='';if(au.error)load(d.part,d.pos);go()};
  au.onplaying=()=>{$('#cont').hidden=true;if(!sure)msg.textContent=''};
  au.ontimeupdate=()=>{if(!running||d.check||!au.currentTime)return;d.pos=au.currentTime;st(`${cfg.names[d.part]}: ${mmss(au.currentTime)} / ${mmss(au.duration||0)}`);if(Math.abs(d.pos-last)>2){last=d.pos;save()}};
  au.onpause=()=>{if(running&&!au.ended&&!d.check){st('The recording stopped.');$('#cont').hidden=false}};
  au.onerror=()=>{if(running)stop('The recording did not load. Check your internet and press Continue.')};
  au.onended=()=>{if(!running)return;if(d.part<P.length-1){load(d.part+1,0);tab(d.part);$('#form').scrollIntoView();go()}else{d.check=Date.now()+120000;save()}};
  setInterval(()=>{if(!running||!d.check)return;const l=Math.ceil((d.check-Date.now())/1000);st(`Check your answers: ${mmss(Math.max(0,l))}`);if(l<=0)finish()},250);
  tab(d.done?0:d.part);show();
}
// Мои ошибки из всех глав. chapters: [[ключ разбора, номер главы, [вид ошибки для каждой причины]]], tips: {вид: [название, совет]}
export function mistakes(el,chapters,tips){
  const c={},ch={};
  chapters.forEach(([K,name,kinds])=>Object.values(store.get(K)||{}).forEach(j=>{const k=kinds[j];if(!k)return;c[k]=(c[k]||0)+1;(ch[k]=ch[k]||new Set()).add(name)}));
  const l=Object.entries(c).sort((a,b)=>b[1]-a[1]);
  el.innerHTML=l.length?`<ol>${l.map(([k,n])=>`<li><b>${tips[k][0]}: ${n}</b> <span class="soft">(${[...ch[k]].join(', ')})</span><br>${tips[k][1]}</li>`).join('')}</ol>`:'<p class="task">There is nothing here yet. In every chapter, go to <b>Why Did I Miss It?</b> and choose a reason for each missed answer. Use the same browser, and your list will be here.</p>';
}
