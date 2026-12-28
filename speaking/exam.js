// Пробный тест целиком (Start и глава 14) и игра с дилеммами (глава 13). Голос не записывается.
import {$,$$,store} from '../writing/app.js';
import {done} from '../results/pre.js?v=1';
const mmss=s=>`${Math.floor(s/60)}:${String(s%60).padStart(2,'0')}`;
const every=f=>{const t0=Date.now(),g=()=>f(Math.floor((Date.now()-t0)/1000));g();return setInterval(g,200)};
// cfg: {key, compare, checks:[[фраза, совет, если не отмечено]], sample:[mp3], sets:[[часть]]}
// часть: {n, short, long, qs:[{q,a,m}]} или {n, a, prep, goal, max, card:{t,points,last,m}}
export function exam(cfg){
  const {key:K,sets:S}=cfg;let k=0,i=-1,d,iv=0,now=0,run=0,phase='',t0=0,got=[],F;const au=new Audio();
  const flat=s=>s.flatMap(p=>p.card?[{p,card:p.card,a:p.a}]:p.qs.map((x,j)=>({p,j,...x})));
  const save=()=>store.set(`${K}-${k}`,d),halt=()=>{clearInterval(iv);run++;au.pause()};
  const hear=(src,then)=>{const me=run;let on=false;const go=()=>{if(on||me!==run)return;on=true;then()};au.onended=go;au.onerror=()=>{if(me!==run)return;reveal();go()};au.src=src;au.play().catch(()=>{if(me===run){reveal();go()}})};
  const reveal=()=>{if(F[i]&&!F[i].card)$('#qt').textContent=F[i].q};
  const card=c=>`<div class="task"><p><b>${c.t}</b></p><p>You should say:</p><ul>${c.points.map(p=>`<li>${p}</li>`).join('')}</ul><p>${c.last}</p></div>`;
  const clock=(s,l)=>{$('#clock').textContent=mmss(s);$('#lab').textContent=l};
  function idle(){halt();i=-1;phase='';$('#n').textContent=S[k].map(p=>p.n+(p.card?': one card':`: ${p.qs.length} question${p.qs.length>1?'s':''}`)).join(' · ');$('#qt').textContent='Press Start when you are ready. Do not stop until the end.';clock(0,'');
    $('#go').textContent=d.times?'Start again':'Start';$('#card').innerHTML='';$('#nt').hidden=$('#show').hidden=$('#rep').hidden=$('#quit').hidden=true}
  function ask(){halt();const x=F[i];now=0;$('#quit').hidden=false;$('#card').innerHTML='';$('#nt').hidden=true;
    if(x.card)return turn(x);
    phase='q';$('#n').textContent=x.p.qs.length>1?`${x.p.n}. Question ${x.j+1} of ${x.p.qs.length}`:x.p.n;$('#qt').textContent='Listen …';clock(0,'');$('#show').hidden=$('#rep').hidden=false;$('#go').textContent=i<F.length-1?'Next question':'Finish the test';
    hear(x.a,()=>{if($('#qt').textContent==='Listen …')$('#qt').textContent='Speak now.';iv=every(s=>clock(now=s,'your answer'))})}
  function turn(x){phase='listen';$('#n').textContent=x.p.n;$('#qt').textContent='Listen …';$('#show').hidden=$('#rep').hidden=true;$('#go').textContent='Start my notes';clock(0,'');$('#card').innerHTML=card(x.card);hear(x.a,()=>prep(x))}
  function prep(x){halt();phase='prep';$('#qt').textContent='Make notes. Write words, not sentences.';$('#nt').hidden=false;$('#nt textarea').value='';$('#go').textContent='Start speaking now';iv=every(s=>{const l=x.p.prep-s;clock(Math.max(0,l),'to prepare');if(l<=0)talk(x)})}
  function talk(x){halt();phase='talk';$('#qt').textContent='Speak now.';$('#go').textContent='Stop speaking';iv=every(s=>{now=s;clock(s,'your talk');if(s===x.p.goal)$('#qt').textContent='Good length. You can finish or continue.';if(s>=x.p.max)next()})}
  function next(){got.push(now);if(++i<F.length)return ask();halt();d.times=got;d.total=Math.floor((Date.now()-t0)/1000);save();idle();$('#qt').textContent='The test is over. Well done. Look at your results below.';res();
    done($('#out'),$('#out'),`The whole test: ${mmss(d.total)}\n`+F.map((x,j)=>`${x.card?x.card.t:x.q} ${mmss(d.times[j])}`).join('\n'),S.length>1?`Test ${k+1}`:'Test')}
  function res(){const o=$('#out');$('#after').hidden=!d.times;if(!d.times){o.innerHTML='';return}
    let c=0;const rows=S[k].map(p=>{const m=p.card?1:p.qs.length,t=d.times.slice(c,c+=m);
      if(p.card)return [p.n,`You spoke for <b>${mmss(t[0])}</b>.`,t[0]>=p.goal?'Good length.':`${p.goal-t[0]} seconds to ${mmss(p.goal)}. Add one more detail or example.`];
      const a=Math.round(t.reduce((x,y)=>x+y,0)/m),s=t.filter(x=>x<p.short).length,l=t.filter(x=>x>p.long).length;
      return [p.n,`Average answer: <b>${a} sec.</b>`,[s&&`Too short: ${s} of ${m}. Add a reason or an example.`,l&&`Too long: ${l} of ${m}. Finish one idea, then stop.`].filter(Boolean).join(' ')||'Good length.']});
    const at=S[k].findIndex(p=>p.card),me=d.times[S[k].slice(0,at).reduce((x,p)=>x+p.qs.length,0)],st=cfg.compare&&store.get(cfg.compare);
    const old=st&&st.talk;
    if(!cfg.compare&&d.talk!==me){d.talk=me;save()}
    o.innerHTML=`<h2>Your results</h2><p>The whole test took <b>${mmss(d.total)}</b>.</p><div class="wrap"><table><tr><th>Part</th><th>Your time</th><th>Advice</th></tr>${rows.map(r=>`<tr>${r.map(x=>`<td>${x}</td>`).join('')}</tr>`).join('')}</table></div>${old?`<p>In your first test, at the start of the course, your long talk was <b>${mmss(old)}</b>. Now it is <b>${mmss(me)}</b>.</p>`:''}`;
    $('#plan').innerHTML=d.plan?(()=>{const no=cfg.checks.filter((x,j)=>!d.ch[j]);return no.length?`<ul>${no.map(x=>`<li>${x[1]}</li>`).join('')}</ul>`:'<p>You ticked everything. Great work. Do the test again with new answers.</p>'})():'';
    const m=$('#samples');if(m){m.hidden=!d.plan;const q=[];S[k].forEach(p=>p.card?q.push([p.card.t,p.card.m]):p.qs.forEach(x=>x.m&&q.push([x.q,x.m])));$('#m').innerHTML=q.map(([a,b])=>`<p class="e">${a}</p>${b.split('\n').map(x=>`<p class="c">${x}</p>`).join('')}`).join('');$('#a').src=cfg.sample[k]}}
  function load(){halt();F=flat(S[k]);d={times:null,ch:[],plan:false,...store.get(`${K}-${k}`)};idle();$('#err').textContent='';
    $('#ch').innerHTML=cfg.checks.map(([c])=>`<label class="o"><input type="checkbox"><span>${c}</span></label>`).join('');
    $$('#ch input').forEach((e,j)=>{e.checked=!!d.ch[j];e.onchange=()=>{d.ch[j]=e.checked;save();res()}});res()}
  $('#go').onclick=()=>{const x=F[i];if(i<0){got=[];i=0;t0=Date.now();return ask()}
    if(phase==='listen')return prep(x);if(phase==='prep')return talk(x);next()};
  $('#show').onclick=reveal;
  $('#rep').onclick=()=>{au.onended=null;au.currentTime=0;au.play().catch(()=>{});if(!now){const me=run;au.onended=()=>{if(me===run&&!now){$('#qt').textContent==='Listen …'&&($('#qt').textContent='Speak now.');clearInterval(iv);iv=every(s=>clock(now=s,'your answer'))}}}};
  $('#quit').onclick=()=>{idle();res()};
  $('#done').onclick=()=>{d.plan=true;save();res();$('#plan').scrollIntoView()};
  $$('#tabs button').forEach((b,j)=>b.onclick=()=>{k=j;$$('#tabs button').forEach((x,h)=>x.setAttribute('aria-pressed',h===j));$('#a')?.pause();load()});
  load();
}
// cfg: {key, rounds, min, twist (секунды), cards:[[a,b,вопрос вдогонку]], phrases:[]}
export function game(cfg){
  let r=0,pts=0,iv=0,now=0,on=false,deck=[],ph=[];
  const mix=a=>{a=[...a];for(let i=a.length-1;i>0;i--){const j=Math.floor(Math.random()*(i+1));[a[i],a[j]]=[a[j],a[i]]}return a};
  const best=()=>store.get(cfg.key)||0;
  const start=()=>{r=0;pts=0;deck=mix(cfg.cards);ph=mix(cfg.phrases);round()};
  function round(){clearInterval(iv);on=false;now=0;const [a,b]=deck[r];
    $('#g').innerHTML=`<p class="n">Round ${r+1} of ${cfg.rounds} · Points: ${pts}</p><p class="qt">Would you rather …</p><div class="two"><div class="task"><b>A.</b> ${a}</div><div class="task"><b>B.</b> ${b}</div></div><p>Use this phrase: <b class="y">${ph[r]}</b></p><p id="tw" class="qt" role="status"></p><div class="row"><span class="big" id="gc" role="timer">0:00</span><button id="gb">Start speaking</button></div><div id="gs"></div>`;
    $('#gb').onclick=()=>on?stop():go()}
  function go(){on=true;$('#gb').textContent='Stop';iv=every(s=>{now=s;$('#gc').textContent=mmss(s);if(s>=cfg.twist&&!$('#tw').textContent)$('#tw').textContent=deck[r][2];if(s>=60)stop()})}
  function stop(){clearInterval(iv);on=false;$('#gb').hidden=true;const long=now>=cfg.min;
    $('#gs').innerHTML=`<p>${long?`<b class="y">✓ 1 point:</b> you spoke for ${now} seconds.`:`<b class="x">No point for time:</b> ${now} seconds. You need ${cfg.min}.`}</p><label class="o"><input type="checkbox"><span>I used the phrase. (1 point)</span></label><label class="o"><input type="checkbox"><span>I answered the extra question too. (1 point)</span></label><div class="row"><button id="gn">${r+1<cfg.rounds?'Next round':'See my result'}</button></div>`;
    $('#gn').onclick=()=>{pts+=long+$$('#gs input:checked').length;if(++r<cfg.rounds)return round();end()}}
  function end(){const max=cfg.rounds*3,b=Math.max(best(),pts);store.set(cfg.key,b);
    done($('#g'),$('#g'),`Points in the game: ${pts} of ${max}`,'Game');
    $('#g').innerHTML=`<p class="n">The game is over</p><p class="qt">Your result: ${pts} of ${max}</p><p>${pts>=max*.8?'Excellent. Difficult questions do not stop you.':pts>=max*.5?'Good. Play again and try to use every phrase.':'A good start. Read the phrases in the Language lesson again, then play one more time.'}</p><p class="soft">Your best result: ${b} of ${max}</p><div class="row"><button id="gn">Play again</button></div>`;$('#gn').onclick=start}
  start();
}
