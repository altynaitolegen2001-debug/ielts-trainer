// Daily Challenges: лист ответов к чужому тесту. Сам тест остаётся у автора: видео в плеере YouTube или ссылка на официальный сайт.
// Тексты и вопросы чужих тестов сюда не копировать. day = {n, part, title, intro, link|–, blocks:[{h, clip, tip, qs}], review:[clip]}
// clip = [id видео, начало, конец в секундах]; q = {n, t:'text'|[варианты], a:[принимаемые ответы], show, why, pair}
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
export function start(d){
  const all=d.blocks.flatMap(b=>b.qs),key='daily-'+d.n+'-'+d.part;
  $('main').innerHTML=`<p class="soft">Daily Challenge · Day ${d.n} · ${d.part}</p><h1>${d.title}</h1>${d.intro}
${d.link?`<p><a class="go" href="${esc(d.link[0])}" target="_blank" rel="noopener">${d.link[1]}</a></p>`:''}
<form novalidate>${d.blocks.map(b=>`<h2>${b.h}</h2>${b.clip?`<div class="pair"><div class="vw">${vid(b.clip,b.h)}</div><div class="side">`:''}${b.tip?`<p>${b.tip}</p>`:''}
<ol class="qs">${b.qs.map(q=>`<li><label><b>${q.n}</b>${Array.isArray(q.t)?`<select name="q${q.n}" aria-label="Question ${q.n}"><option value="">Choose</option>${q.t.map(o=>`<option>${o}</option>`).join('')}</select>`:`<input type="text" name="q${q.n}" aria-label="Question ${q.n}" autocomplete="off" autocapitalize="off" spellcheck="false">`}</label><p class="note" id="n${q.n}" hidden></p></li>`).join('')}</ol>${b.clip?'</div></div>':''}`).join('')}
<p id="warn" class="x" role="alert" hidden></p><button type="submit">Check my answers</button> <button type="button" class="alt" id="again" hidden>Try again</button></form>
<div id="res" role="status" hidden></div><div id="rev"></div>${d.credit?`<p class="soft" style="margin-top:28px">${d.credit}</p>`:''}`;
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
    if(d.review)$('#rev').innerHTML=`<h2>Watch the explanation</h2>${d.review.map(c=>vid(c,'Explanation')).join('<br>')}`;
    $('#again').hidden=false;f.querySelector('[type=submit]').hidden=true;$('#res').scrollIntoView({block:'center'});
    track({course:'Daily Challenges',lesson:'Day '+d.n,part:d.part,ex:d.title,score:got,max:all.length,total:all.length,answers:r.map(x=>({q:'Question '+x.n,a:x.v,k:x.show,ok:x.ok}))},$('#sent'),SAY)};
  $('#again').onclick=()=>{checked=warned=false;all.forEach(q=>{const i=el(q.n);i.disabled=false;i.value='';i.className='';$('#n'+q.n).hidden=true});$('#res').hidden=true;$('#rev').innerHTML='';$('#again').hidden=true;f.querySelector('[type=submit]').hidden=false;save();scrollTo(0,0)};
}
