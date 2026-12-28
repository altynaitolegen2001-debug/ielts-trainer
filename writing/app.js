// Общий код страниц Writing: упражнения с автопроверкой. Задания лежат в самих страницах.
import {log,add,plain} from '../results/pre.js?v=1';
export const $=(s,r=document)=>r.querySelector(s),$$=(s,r=document)=>[...r.querySelectorAll(s)];
export const words=s=>(s.match(/[A-Za-z0-9][A-Za-z0-9'’-]*/g)||[]).length;
export const store={get(k){try{return JSON.parse(localStorage.getItem(k))}catch{return null}},set(k,v){try{localStorage.setItem(k,JSON.stringify(v))}catch{}}};
const norm=s=>s.toLowerCase().replace(/[’‘]/g,"'").replace(/[.!\s]+$/,'').replace(/\s*,\s*/g,', ').replace(/\s+/g,' ').trim();
let uid=0;
// kind: choice {q,opts,a,why} | gap {q с ___,opts,a,why} | join {q,ok:[],why} | order {items (верный порядок),start,why:[]}
export function exercise(el,kind,data){
  if(kind==='order')return order(el,data);
  add(data.length);
  const id='e'+ ++uid;
  const draw=()=>{
    el.innerHTML=`<ol class="qs">${data.map((d,i)=>{const n=`${id}-${i}`;let body='',q=d.q;
      if(kind==='choice')body=`<div class="in" role="radiogroup" aria-labelledby="${n}">${d.opts.map((o,j)=>`<label class="o"><input type="radio" name="${n}" value="${j}"><span>${o}</span></label>`).join('')}</div>`;
      if(kind==='gap')q=q.replace('___',`<select aria-label="Gap ${i+1}"><option value="">Choose</option>${d.opts.map((o,j)=>`<option value="${j}">${o}</option>`).join('')}</select>`);
      if(kind==='join')body=`<div class="in"><input type="text" lang="en" autocomplete="off" autocapitalize="off" spellcheck="false" aria-labelledby="${n}"></div>`;
      return `<li><div class="s"><b>${i+1}.</b><span id="${n}">${q}</span></div>${body}<div class="fb" hidden></div></li>`}).join('')}</ol>
      <div class="row"><button data-check>Check</button><button class="alt" data-again hidden>Try again</button><p class="sc" role="status"></p></div>`;
    $('[data-check]',el).onclick=check;$('[data-again]',el).onclick=()=>{draw();el.scrollIntoView()};
  };
  const check=()=>{let ok=0;const rec=[];
    $$('.qs>li',el).forEach((li,i)=>{const d=data[i];let good,head;
      if(kind==='join'){const v=$('input',li).value;good=d.ok.some(o=>norm(o)===norm(v));
        head=good?'<b class="y">✓ Correct</b>':`<b class="x">${v.trim()?'Compare with this answer':'No answer'}</b><p>${d.ok[0]}</p>`}
      else{const v=kind==='gap'?$('select',li).value:$('input:checked',li)?.value;good=v!==''&&v!=null&&+v===d.a;
        head=good?'<b class="y">✓ Correct</b>':`<b class="x">${v?'✗ Not correct':'No answer'}</b> Answer: ${d.opts[d.a]}`}
      ok+=good;const v0=kind==='gap'?$('select',li).value:kind==='join'?$('input',li).value.trim():$('input:checked',li)?.value??'';
      rec.push({q:plain(d.q),a:kind==='join'||v0===''?v0:plain(d.opts[v0]),k:plain(kind==='join'?d.ok[0]:d.opts[d.a]),ok:good});const f=$('.fb',li);f.innerHTML=head+(d.why?`<p>${d.why}</p>`:'');f.hidden=false;
      $$('input,select',li).forEach(x=>x.disabled=true)});
    $('.sc',el).textContent=`Your score: ${ok} / ${data.length}`;$('[data-check]',el).hidden=true;$('[data-again]',el).hidden=false;
    log(el,$('.row',el),ok,data.length,rec)};
  draw();
}
function order(el,d){
  let picked=[];add(d.items.length);
  el.innerHTML=`<div class="pick">${d.start.map(i=>`<button type="button" data-i="${i}">${d.items[i]}</button>`).join('')}</div><div class="fb" style="margin-left:0" hidden></div>
    <div class="row"><button data-check disabled>Check</button><button class="alt" data-again>Start again</button><p class="sc" role="status"></p></div>`;
  const bs=$$('.pick button',el),fb=$('.fb',el);
  const show=()=>{bs.forEach(b=>{const n=picked.indexOf(+b.dataset.i);n<0?b.removeAttribute('data-n'):b.dataset.n=n+1});$('[data-check]',el).disabled=picked.length<bs.length};
  bs.forEach(b=>b.onclick=()=>{const i=+b.dataset.i,n=picked.indexOf(i);n<0?picked.push(i):picked.splice(n,1);show()});
  $('[data-check]',el).onclick=()=>{const ok=picked.filter((x,i)=>x===i).length;
    fb.innerHTML=`<ol>${d.items.map((t,i)=>`<li>${t} <span class="soft">${d.why[i]}</span></li>`).join('')}</ol>`;fb.hidden=false;
    $('.sc',el).textContent=`In the right place: ${ok} / ${bs.length}`;bs.forEach(b=>b.disabled=true);$('[data-check]',el).disabled=true;
    log(el,$('.row',el),ok,bs.length,d.items.map((t,i)=>({q:`Place ${i+1}`,a:plain(d.items[picked[i]]),k:plain(t),ok:picked[i]===i})))};
  $('[data-again]',el).onclick=()=>{picked=[];bs.forEach(b=>b.disabled=false);fb.hidden=true;$('.sc',el).textContent='';show()};
}
