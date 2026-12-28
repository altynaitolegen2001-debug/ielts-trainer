// Страница «Speak»: карточка, минута на заметки, три попытки вслух с таймером, чек-лист, образец. Голос не записывается, микрофон не нужен.
import {$,$$,store} from '../writing/app.js';
import {done} from '../results/pre.js?v=1';
const mmss=s=>`${Math.floor(s/60)}:${String(s%60).padStart(2,'0')}`;
// cfg: {key, prep, goal, max, gate (секунды), tries:[[название, совет]], checks, tasks:[{t, points:[], last, fields, m, audio}]}
export function speaker(cfg){
  const {key:K,tasks:T}=cfg,G=cfg.goal<75?'one minute':cfg.goal<120?'a minute and a half':'two minutes';let k=0,d,iv=0,busy=null;const save=()=>store.set(`${K}-${k}`,d);
  const stop=()=>{clearInterval(iv);busy=null};
  // tick(прошло секунд) вернёт true, когда пора остановиться
  const run=(name,tick)=>{stop();busy=name;const t0=Date.now(),f=()=>{if(tick(Math.floor((Date.now()-t0)/1000)))stop()};iv=setInterval(f,200);f()};
  function load(){stop();const t=T[k];d={notes:[],ch:[],times:[],done:false,...store.get(`${K}-${k}`)};
    $('#q').innerHTML=`<p><b>${t.t}</b></p><p>You should say:</p><ul>${t.points.map(p=>`<li>${p}</li>`).join('')}</ul><p>${t.last}</p>`;
    $('#notes').innerHTML=t.fields.map(f=>`<label class="f">${f}<input type="text" lang="en" maxlength="120" autocomplete="off" spellcheck="false"></label>`).join('');
    $$('#notes input').forEach((e,i)=>{e.value=d.notes[i]||'';e.oninput=()=>{d.notes[i]=e.value;save()}});
    $('#pl').textContent=mmss(cfg.prep);$('#pg').textContent='Start one minute';
    $('#tries').innerHTML=cfg.tries.map(([n,tip])=>`<div class="try"><h3>${n}</h3><p>${tip}</p><div class="row"><span class="big" role="timer">0:00</span><button>Start speaking</button></div><p class="soft" role="status"></p></div>`).join('');
    $$('.try').forEach((el,i)=>{const b=$('button',el),c=$('.big',el),r=$('[role=status]',el);
      const res=s=>{c.textContent=mmss(s);b.textContent='Try again';b.className='alt';
        r.textContent=s>=cfg.max?'Two minutes. Well done. In the exam, the examiner stops you here.':s>=cfg.goal?`You reached ${G}. Well done.`:`${cfg.goal-s} seconds to ${G}. Next time, add one more detail or example.`};
      if(d.times[i])res(d.times[i]);
      const end=s=>{stop();d.times[i]=Math.max(1,s);save();res(d.times[i]);$('#err').textContent=''};
      let now=0;b.onclick=()=>{if(busy===i)return end(now);
        if(busy!==null){$('#err2').textContent='Another timer is running. Stop it first.';return}
        $('#err2').textContent='';b.textContent='Stop';b.className='';r.textContent='Speak now.';
        run(i,s=>{now=s;c.textContent=mmss(s);if(s===cfg.goal)r.textContent=`You reached ${G}. You can finish or continue.`;if(s>=cfg.max){end(cfg.max);return true}})}});
    $('#ch').innerHTML=cfg.checks.map(c=>`<label class="o"><input type="checkbox"><span>${c}</span></label>`).join('');
    $$('#ch input').forEach((e,i)=>{e.checked=!!d.ch[i];e.onchange=()=>{d.ch[i]=e.checked;save()}});
    $('#err').textContent=$('#err2').textContent='';res()}
  function res(){const t=T[k];$('#res').hidden=!d.done;$('#m').innerHTML=t.m.split('\n').map(p=>`<p>${p}</p>`).join('');$('#a').src=t.audio}
  $('#pg').onclick=()=>{if(busy==='prep'){stop();$('#pl').textContent=mmss(cfg.prep);$('#pg').textContent='Start one minute';return}
    if(busy!==null){$('#err2').textContent='Another timer is running. Stop it first.';return}
    $('#pg').textContent='Stop';run('prep',s=>{const l=cfg.prep-s;$('#pl').textContent=mmss(Math.max(0,l));if(l<=0){$('#pl').textContent='Time is up';$('#pg').textContent='Start again';return true}})};
  $('#done').onclick=()=>{if(!d.times.some(s=>s>=cfg.gate)){$('#err').textContent=`Speak first. The sample opens after one try of ${cfg.gate} seconds or more.`;return}
    $('#err').textContent='';done($('#tries'),$('#err'),`${T[k].t}\n`+cfg.tries.map(([n],i)=>d.times[i]?`${n}: ${mmss(d.times[i])}`:'').filter(Boolean).join('\n'),T.length>1?`Card ${k+1}`:'Long talk');
    d.done=true;save();res();$('#res').scrollIntoView()};
  $$('#tabs button').forEach((b,i)=>b.onclick=()=>{k=i;$$('#tabs button').forEach((x,j)=>x.setAttribute('aria-pressed',i===j));$('#a').pause();load()});
  load();
}
// Part 1: вопросы экзаменатора подряд. Вопрос звучит, его текст открывается по кнопке, ответ идёт под таймер. Голос не записывается.
// cfg: {key, short, long (секунды), sets:[[{q, a (mp3), m (образец)}]], sample:[mp3], checks}
export function interview(cfg){
  const {key:K,sets:S}=cfg;let k=0,i=-1,d,iv=0,now=0,run=0;const au=new Audio();
  const save=()=>store.set(`${K}-${k}`,d),halt=()=>{clearInterval(iv);run++;au.pause()};
  const list=()=>{const Q=S[k];$('#out').innerHTML=d.times.length===Q.length?`<h3>Your answers</h3><ul>${Q.map((x,j)=>{const s=d.times[j];return `<li>${x.q} <b>${s} sec.</b> <span class="soft">${s<cfg.short?'Too short. Add a reason or an example.':s>cfg.long?cfg.over||'A bit long for Part 1.':'Good length.'}</span></li>`}).join('')}</ul>`:'';
    $('#res').hidden=!d.done;$('#m').innerHTML=Q.map(x=>`<p class="e">${x.q}</p><p class="c">${x.m}</p>`).join('');$('#a').src=cfg.sample[k]};
  const idle=()=>{i=-1;$('#n').textContent=`${S[k].length} questions`;$('#qt').textContent='Press Start and listen to the first question.';$('#clock').textContent='0:00';$('#go').textContent=d.times.length?'Start again':'Start';$('#show').hidden=$('#rep').hidden=true};
  const ask=()=>{halt();const me=run,x=S[k][i];now=0;$('#clock').textContent='0:00';$('#n').textContent=`Question ${i+1} of ${S[k].length}`;$('#qt').textContent='Listen …';$('#show').hidden=$('#rep').hidden=false;
    $('#go').textContent=i<S[k].length-1?'Next question':'Finish';let on=false;
    const talk=()=>{if(on||me!==run)return;on=true;if($('#qt').textContent==='Listen …')$('#qt').textContent='Speak now.';const t0=Date.now();iv=setInterval(()=>{now=Math.floor((Date.now()-t0)/1000);$('#clock').textContent=mmss(now)},200)};
    au.src=x.a;au.onended=talk;const bad=()=>{if(me!==run)return;$('#qt').textContent=x.q;talk()};au.onerror=bad;au.play().catch(bad)};
  function load(){halt();d={times:[],ch:[],done:false,...store.get(`${K}-${k}`)};idle();list();$('#err').textContent='';
    $('#ch').innerHTML=cfg.checks.map(c=>`<label class="o"><input type="checkbox"><span>${c}</span></label>`).join('');
    $$('#ch input').forEach((e,j)=>{e.checked=!!d.ch[j];e.onchange=()=>{d.ch[j]=e.checked;save()}})}
  let got=[];
  $('#go').onclick=()=>{$('#err').textContent='';if(i<0){got=[];i=0;return ask()}
    got.push(now);if(++i<S[k].length)return ask();halt();d.times=got;save();idle();$('#qt').textContent='Well done. Look at your times below, then try the same questions again.';list();
    done($('#out'),$('#out'),S[k].map((x,j)=>`${x.q} ${d.times[j]} sec.`).join('\n'),S.length>1?`Questions, set ${k+1}`:'Questions')};
  $('#show').onclick=()=>{$('#qt').textContent=S[k][i].q};
  $('#rep').onclick=()=>{$('#show').hidden=false;au.onended=null;au.currentTime=0;au.play().catch(()=>{});if(!now)ask()};
  $('#done').onclick=()=>{if(!d.times.length){$('#err').textContent='Answer all the questions first. Then the sample answers open.';return}d.done=true;save();list();$('#res').scrollIntoView()};
  $$('#tabs button').forEach((b,j)=>b.onclick=()=>{k=j;$$('#tabs button').forEach((x,h)=>x.setAttribute('aria-pressed',h===j));$('#a').pause();load()});
  load();
}
