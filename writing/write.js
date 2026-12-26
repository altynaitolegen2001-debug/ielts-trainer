// Страница «Write»: план, текст, чек-лист, образец после сдачи. Всё хранится только в браузере ученика.
import {$,$$,words,store} from './app.js';
// cfg: {key, tasks:[{q,m,plan?,fig? (график)}], fields, checks, min (сколько нужно), gate (с какого числа слов открыт образец), exam? (своя подсказка о словах)}
export function writer({key:K,tasks:T,fields:F,checks:C,min,gate,exam}){
  let k=0,d;const key=()=>`${K}-${k}`,save=()=>store.set(key(),d);
  const need=exam||`This task needs at least ${min}.`;
  function load(){d={text:'',plan:[],ch:[],done:false,...store.get(key())};$('#q').textContent=T[k].q;if($('#fig'))$('#fig').innerHTML=T[k].fig;$('#err').textContent='';
    $('#plan').innerHTML=F.map(f=>`<label class="f">${f}<input type="text" lang="en" maxlength="200" autocomplete="off"></label>`).join('');
    $$('#plan input').forEach((e,i)=>{e.value=d.plan[i]||'';e.oninput=()=>{d.plan[i]=e.value;save()}});
    $('#ch').innerHTML=C.map(c=>`<label class="o"><input type="checkbox"><span>${c}</span></label>`).join('');
    $$('#ch input').forEach((e,i)=>{e.checked=!!d.ch[i];e.onchange=()=>{d.ch[i]=e.checked;save()}});
    $('#t').value=d.text;count();res()}
  function count(){const n=words($('#t').value);$('#n').textContent=`Words: ${n} / ${min}`;$('#n').classList.toggle('y',n>=min)}
  function res(){$('#res').hidden=!d.done;const p=T[k].plan;
    $('#m').innerHTML=(p?`<p><small>Plan</small>${p.join('<br>')}</p><p><small>Text</small>`:'<p>')+T[k].m.split('\n').join('</p><p>')+'</p>'}
  $('#t').oninput=()=>{d.text=$('#t').value;save();count()};
  $('#done').onclick=()=>{const n=words(d.text);if(n<gate){$('#err').textContent=`You have ${n} words. Write at least ${gate} to see the sample. ${need}`;return $('#t').focus()}
    $('#err').textContent=n<min?`You have ${n} words. ${need}`:'';d.done=true;save();res();$('#res').scrollIntoView()};
  $('#copy').onclick=async()=>{const b=$('#copy'),t=b.dataset.t||=b.textContent;try{await navigator.clipboard.writeText(T[k].q+'\n\n'+d.text);b.textContent='Copied'}catch{$('#t').focus();$('#t').select();b.textContent='Text selected. Press Ctrl+C or ⌘C'}setTimeout(()=>b.textContent=t,2500)};
  $$('#tabs button').forEach((b,i)=>b.onclick=()=>{k=i;$$('#tabs button').forEach((x,j)=>x.setAttribute('aria-pressed',i===j));load()});
  load();
}
// Абзац, который растёт по кнопке: S = [[подпись, текст], ...]
export function grow(S){let n=0;$('#next').onclick=()=>{if(n===S.length){n=0;$('#grow').innerHTML=''}
  const p=document.createElement('p');p.innerHTML=`<small>${S[n][0]}</small>${S[n][1]}`;$('#grow').append(p);n++;
  $('#next').textContent=n<S.length?'Next: '+S[n][0].toLowerCase():'Start again'}}
export function keys(){$$('.key button').forEach(b=>b.onclick=()=>{const v=b.getAttribute('aria-pressed')!=='true';b.setAttribute('aria-pressed',v);$('#model').classList.toggle('on-'+b.className,v)})}
