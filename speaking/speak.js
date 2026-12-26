// Страница «Speak»: карточка, минута на заметки, три попытки вслух с таймером, чек-лист, образец. Голос не записывается, микрофон не нужен.
import {$,$$,store} from '../writing/app.js';
const mmss=s=>`${Math.floor(s/60)}:${String(s%60).padStart(2,'0')}`;
// cfg: {key, prep, goal, max, gate (секунды), tries:[[название, совет]], checks, tasks:[{t, points:[], last, fields, m, audio}]}
export function speaker(cfg){
  const {key:K,tasks:T}=cfg;let k=0,d,iv=0,busy=null;const save=()=>store.set(`${K}-${k}`,d);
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
        r.textContent=s>=cfg.max?'Two minutes. In the exam, the examiner stops you here.':s>=cfg.goal?'You reached one minute. Well done.':`${cfg.goal-s} seconds to one minute. Next time, add one more detail or example.`};
      if(d.times[i])res(d.times[i]);
      const end=s=>{stop();d.times[i]=Math.max(1,s);save();res(d.times[i]);$('#err').textContent=''};
      let now=0;b.onclick=()=>{if(busy===i)return end(now);
        if(busy!==null){$('#err2').textContent='Another timer is running. Stop it first.';return}
        $('#err2').textContent='';b.textContent='Stop';b.className='';r.textContent='Speak now.';
        run(i,s=>{now=s;c.textContent=mmss(s);if(s===cfg.goal)r.textContent='One minute. You can finish or continue.';if(s>=cfg.max){end(cfg.max);return true}})}});
    $('#ch').innerHTML=cfg.checks.map(c=>`<label class="o"><input type="checkbox"><span>${c}</span></label>`).join('');
    $$('#ch input').forEach((e,i)=>{e.checked=!!d.ch[i];e.onchange=()=>{d.ch[i]=e.checked;save()}});
    $('#err').textContent=$('#err2').textContent='';res()}
  function res(){const t=T[k];$('#res').hidden=!d.done;$('#m').innerHTML=t.m.split('\n').map(p=>`<p>${p}</p>`).join('');$('#a').src=t.audio}
  $('#pg').onclick=()=>{if(busy==='prep'){stop();$('#pl').textContent=mmss(cfg.prep);$('#pg').textContent='Start one minute';return}
    if(busy!==null){$('#err2').textContent='Another timer is running. Stop it first.';return}
    $('#pg').textContent='Stop';run('prep',s=>{const l=cfg.prep-s;$('#pl').textContent=mmss(Math.max(0,l));if(l<=0){$('#pl').textContent='Time is up';$('#pg').textContent='Start again';return true}})};
  $('#done').onclick=()=>{if(!d.times.some(s=>s>=cfg.gate)){$('#err').textContent=`Speak first. The sample opens after one try of ${cfg.gate} seconds or more.`;return}
    $('#err').textContent='';d.done=true;save();res();$('#res').scrollIntoView()};
  $$('#tabs button').forEach((b,i)=>b.onclick=()=>{k=i;$$('#tabs button').forEach((x,j)=>x.setAttribute('aria-pressed',i===j));$('#a').pause();load()});
  load();
}
