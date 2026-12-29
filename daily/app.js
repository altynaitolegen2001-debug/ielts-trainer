// Daily Challenges: весь тест на одной странице, ученик никуда не уходит. Listening: плеер YouTube и ответы рядом. Reading: свой текст и вопросы рядом.
// Тексты и вопросы чужих тестов сюда не копировать. passage = {title, sub, p:[абзацы]} (только свой текст) day = {n, part, title, intro, link|–, blocks:[{h, clip, tip, qs}], review:[clip]}
// clip = [id видео, начало, конец в секундах]; q = {n, t:'text'|[варианты], a:[принимаемые ответы], show, why, pair, text, ev}
// full = {id, parts:[[начало, конец] или [[начало, конец],...],...]}: один плеер на весь тест, вопросы свои на странице. Между частями full.pause (или 30) секунд на чтение, лишнее в видео пропускается, после проверки части можно переслушать
// lab = подписи к вариантам в списке; box = рамка со списком (заголовки, слова); sum = предложения с пропусками идут одним текстом; passage.letters = буквы абзацев
// text = вопрос, {} в нём = место для ответа; ev = точная цитата из passage, подсвечивается после проверки; строка вместо q = подзаголовок в заметках
import {track} from '../results/track.js?v=3';
const SAY=['Sending your result…','Your result is with your teacher.','Your result is not sent yet. It will go when you are online.'];
const $=s=>document.querySelector(s),esc=s=>String(s).replace(/[&<>"]/g,c=>({'&':'&amp;','<':'&lt;','>':'&gt;','"':'&quot;'}[c]));
export const norm=s=>String(s).toLowerCase().replace(/[’‘]/g,"'").replace(/(\d)[\s-]+(?=\d{2,})/g,'$1').replace(/[-–]/g,' ').replace(/[.,;:!]+(?=\s|$)/g,'').replace(/^(the|a|an)\s+/,'').replace(/\s+/g,' ').trim();
const vid=([id,s,e],t)=>`<iframe class="vid" title="${esc(t)}" src="https://www.youtube.com/embed/${id}?start=${s}&end=${e}&rel=0&playsinline=1" allow="autoplay; encrypted-media; picture-in-picture; fullscreen" allowfullscreen referrerpolicy="strict-origin-when-cross-origin" loading="lazy"></iframe>`;
// Пара «выберите два ответа»: порядок не важен, но один и тот же вариант дважды не засчитывается
export function mark(qs,val){
  const used={};
  return qs.map(q=>{const v=val[q.n]||'';let ok=!!v&&q.a.some(a=>norm(a)===norm(v));
    if(q.pair){const k=q.pair+'|'+v;if(used[k])ok=false;used[k]=1}
    return {n:q.n,v,ok,show:q.show||q.a[0],why:q.why}});
}
const pick=q=>`<select${q.lab?' class="lab"':''} name="q${q.n}" aria-label="Question ${q.n}"><option value="">Choose</option>${q.t.map((o,i)=>`<option value="${o}">${o}${q.lab?'. '+q.lab[i]:''}</option>`).join('')}</select>`;
const write=q=>`<input type="text" name="q${q.n}" aria-label="Question ${q.n}" autocomplete="off" autocapitalize="off" spellcheck="false">`;
const field=q=>Array.isArray(q.t)?pick(q):write(q),note=q=>`<p class="note" id="n${q.n}" hidden></p>`;
const item=q=>typeof q==='string'?`<li class="hd">${q}</li>`:!q.text?`<li><label><b>${q.n}</b>${field(q)}</label>${note(q)}</li>`
  :q.text.includes('{}')?`<li class="gap">${q.text.replace('{}',`<span class="g"><b>${q.n}</b> ${field(q)}</span>`)}${note(q)}</li>`
  :`<li><label class="st"><b>${q.n}</b><span>${q.text}</span>${field(q)}</label>${note(q)}</li>`;
// Отрывки записи по порядку: часть k = один отрывок [начало, конец] или несколько [[начало, конец],...]
export const clips=full=>full.parts.flatMap((x,k)=>(Array.isArray(x[0])?x:[x]).map(([a,b])=>({a,b,k})));
// Один плеер на весь тест. say(текст, кнопка?) пишет под плеером, onpart(k) показывает вопросы части k
function player(full,onpart,say){
  // again: null = обычный ход теста, номер части = её переслушивают, -1 = переслушали, плеер свободен
  let p,i=0,again=null,wait=0,next=null;const c=clips(full),last=c.length-1,first=k=>c.find(x=>x.k===k).a;
  const init=()=>{p=new YT.Player('yt')},old=window.onYouTubeIframeAPIReady,jump=t=>{wait=Date.now()+4000;p.seekTo(t,true)};
  const go=()=>{const k=next.k;next=null;say('');jump(first(k));p.playVideo()};
  if(window.YT?.Player)init();else{window.onYouTubeIframeAPIReady=()=>{old?.();init()};const s=document.createElement('script');s.src='https://www.youtube.com/iframe_api';document.head.append(s)}
  setInterval(()=>{
    if(next){const left=Math.ceil((next.until-Date.now())/1000);if(left<=0)go();else say(`Read the questions for Part ${next.k+1}. The recording starts in ${left} seconds.`,go);return}
    if(again===-1||Date.now()<wait||!p?.getPlayerState||p.getPlayerState()!==1)return;const t=p.getCurrentTime();
    // Субтитры показывают ответы: во время теста выключаем, при повторном прослушивании ученик может их включить
    if(again===null&&p.getOptions?.()?.includes('captions'))p.unloadModule('captions');
    // Время меньше начала первой части не трогаем: так бывает во время рекламы. После перехода ждём 4 секунды, чтобы не перематывать по кругу
    const n=c.findIndex((x,j)=>t>=x.b&&(j===last||t<c[j+1].a-1));
    if(n>=0){
      if(n<last&&c[n+1].k===c[n].k){jump(c[n+1].a);return}
      p.pauseVideo();
      if(again!==null){again=-1;return}
      if(n===last){wait=Date.now()+4000;say('This is the end of the test. Check your spelling, then press “Check my answers”.');return}
      i=c[n+1].k;next={k:i,until:Date.now()+(full.pause||30)*1000};onpart(i);return}
    const k=c.find(x=>t>=x.a-1&&t<x.b)?.k;
    if(again===null&&k!==undefined&&k!==i){i=k;onpart(k)}},300);
  return {again:n=>{again=n;next=null;say('');jump(first(n));p.playVideo()},reset:()=>{again=null;next=null;i=0;say('');p?.seekTo&&(jump(first(0)),p.pauseVideo())}};
}
export function start(d){
  const all=d.blocks.flatMap(b=>b.qs).filter(q=>q.n),key='daily-'+d.n+'-'+d.part+'-'+d.title;
  const P=d.passage,text=ev=>P.p.map((x,i)=>{let h=esc(x);(ev||[]).forEach(([n,t])=>{h=h.replace(esc(t),m=>`<mark><b>${n}</b> ${m}</mark>`)});return `<p>${P.letters?`<b class="let">${String.fromCharCode(65+i)}</b> `:''}${h}</p>`}).join('');
  $('main').innerHTML=`<p class="soft">Daily Challenge · Day ${d.n} · ${d.part}</p><h1>${d.title}</h1>${d.intro}
${d.link?`<p><a class="go" href="${esc(d.link[0])}" target="_blank" rel="noopener">${d.link[1]}</a></p>`:''}
${P?`<div class="read"><section class="txt" tabindex="0" aria-label="Reading passage"><h2>${P.title}</h2>${P.sub?`<p class="soft">${P.sub}</p>`:''}<div id="txt">${text()}</div></section>`:''}
<form novalidate>${d.full?`<div class="pair full"><div class="vw"><iframe id="yt" class="vid" title="${esc(d.title)}" src="https://www.youtube.com/embed/${d.full.id}?start=${Math.floor(clips(d.full)[0].a)}&rel=0&playsinline=1&enablejsapi=1&origin=${encodeURIComponent(location.origin)}" allow="autoplay; encrypted-media; picture-in-picture; fullscreen" allowfullscreen referrerpolicy="strict-origin-when-cross-origin"></iframe><p id="say" role="status" hidden></p><button type="button" class="sm" id="now" hidden>Start now</button><div id="why" hidden><p><b>Listen again</b></p>${d.full.parts.map((_,i)=>`<button type="button" class="alt sm" data-why="${i}">Part ${i+1}</button>`).join(' ')}</div></div><div class="side">`:''}${d.blocks.map(b=>`<h2>${b.h}</h2>${b.clip?`<div class="pair"><div class="vw">${vid(b.clip,b.h)}</div><div class="side">`:''}${b.tip?`<p>${b.tip}</p>`:''}${b.box?`<div class="bx">${b.box}</div>`:''}
<ol class="qs${b.sum?' sum':''}">${b.qs.map(item).join('')}</ol>${b.clip?'</div></div>':''}`).join('')}
${d.full?'</div></div>':''}<p id="warn" class="x" role="alert" hidden></p><button type="submit">Check my answers</button> <button type="button" class="alt" id="again" hidden>Try again</button><div id="res" role="status" hidden></div></form>
${P?'</div>':''}<div id="rev"></div>${d.credit?`<p class="soft" style="margin-top:28px">${d.credit}</p>`:''}`;
  const yt=d.full&&player(d.full,k=>document.querySelectorAll('.side h2')[k]?.scrollIntoView({behavior:'smooth'}),(t,go)=>{$('#say').hidden=!t;if($('#say').textContent!==t)$('#say').textContent=t;$('#now').hidden=!go;$('#now').onclick=go||null});
  if(yt)document.querySelectorAll('[data-why]').forEach(b=>b.onclick=()=>yt.again(+b.dataset.why));
  const f=$('form'),el=n=>f.elements['q'+n],save=()=>{try{localStorage.setItem(key,JSON.stringify(Object.fromEntries(all.map(q=>[q.n,el(q.n).value]))))}catch{}};
  try{const o=JSON.parse(localStorage.getItem(key))||{};all.forEach(q=>{el(q.n).value=o[q.n]||''})}catch{}
  f.addEventListener('input',save);let warned=false,checked=false;
  f.onsubmit=e=>{e.preventDefault();if(checked)return;
    const val=Object.fromEntries(all.map(q=>[q.n,el(q.n).value.trim()])),empty=all.filter(q=>!val[q.n]).length;
    if(empty&&!warned){warned=true;$('#warn').textContent=`${empty} ${empty>1?'questions have':'question has'} no answer. Write something, or press the button again to check now.`;$('#warn').hidden=false;return}
    $('#warn').hidden=true;checked=true;
    const r=mark(all,val),got=r.filter(x=>x.ok).length;
    r.forEach(x=>{const i=el(x.n);i.disabled=true;i.classList.add(x.ok?'good':'bad');const p=$('#n'+x.n);p.hidden=false;
      p.innerHTML=`<span class="${x.ok?'y':'x'}">${x.ok?'Correct':'Answer'}: <b style="font-size:inherit">${esc(x.show)}</b></span>${x.why?`<span>${esc(x.why)}</span>`:''}`});
    $('#res').hidden=false;$('#res').innerHTML=`<p class="sc">${got} out of ${all.length}</p><p class="soft" id="sent"></p>`;
    if(P)$('#txt').innerHTML=text(all.filter(q=>q.ev).map(q=>[q.n,q.ev]));
    if(yt){$('#why').hidden=false;$('#say').hidden=true}
    if(d.review)$('#rev').innerHTML=`<h2>Watch the explanation</h2>${d.review.map(c=>vid(c,'Explanation')).join('<br>')}`;
    $('#again').hidden=false;f.querySelector('[type=submit]').hidden=true;$('#res').scrollIntoView({block:'center'});
    track({course:'Daily Challenges',lesson:'Day '+d.n,part:d.part,ex:d.title,score:got,max:all.length,total:all.length,answers:r.map(x=>({q:'Question '+x.n,a:x.v,k:x.show,ok:x.ok}))},$('#sent'),SAY)};
  $('#again').onclick=()=>{checked=warned=false;all.forEach(q=>{const i=el(q.n);i.disabled=false;i.value='';i.classList.remove('good','bad');$('#n'+q.n).hidden=true});$('#res').hidden=true;$('#rev').innerHTML='';if(yt){$('#why').hidden=true;yt.reset()}if(P)$('#txt').innerHTML=text();$('#again').hidden=true;f.querySelector('[type=submit]').hidden=false;save();scrollTo(0,0)};
}
