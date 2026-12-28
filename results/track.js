// Отправка результатов заданий в базу. Кто ученик, говорит страница Thinkific (results/thinkific-footer.html).
// Без Thinkific или без адреса базы ничего не отправляется, задания работают как раньше.
import {API} from '../essays/api.js';
import {store} from '../writing/app.js';
const KEY='brilliant-results-queue',framed=parent!==self;
let user=null,busy=false;const wait=[];
const okOrigin=o=>{try{const u=new URL(o);return u.protocol==='https:'&&u.hostname.endsWith('.thinkific.com')}catch{return false}};
addEventListener('message',e=>{const d=e.data;if(user||e.source!==parent||!okOrigin(e.origin)||d?.type!=='brilliant-user'||!d.id)return;
  const email=String(d.email||'').trim().slice(0,160);
  user={uid:+d.id,name:(String(d.name||'').trim()||email).slice(0,160),email};wait.splice(0).forEach(f=>f());flush()});
const ask=()=>parent.postMessage({type:'brilliant-who'},'*');   // в самом вопросе данных нет
const known=ms=>user||!framed||!API?Promise.resolve(user):new Promise(r=>{ask();wait.push(()=>r(user));setTimeout(()=>r(user),ms)});
export const who=known;   // для writing/write.js: кто открыл страницу, или null
if(framed&&API){let n=0;const t=setInterval(()=>{if(user||++n>15)clearInterval(t);else ask()},1000);ask()}
const queue=()=>store.get(KEY)||[];
// Отправляет по одному. Что не ушло, остаётся в браузере до следующего раза.
async function flush(){
  if(busy||!API)return;busy=true;
  try{
    for(let q=queue();q.length;q=queue()){
      const r=await fetch(API,{method:'POST',body:JSON.stringify({action:'result',...q[0]}),signal:AbortSignal.timeout(45000)}),o=await r.json();
      if(!o.ok&&o.code!=='bad')break;   // сбой базы: ждём; негодную запись пропускаем
      store.set(KEY,queue().filter(x=>x.id!==q[0].id));
    }
  }catch{}
  busy=false;
}
addEventListener('online',flush);
// res: {course, lesson, part, ex, score, max, total, answers:[{q,a,k,ok}]}; el: куда написать, что результат ушёл
export async function track(res,el){
  if(!await known(4000))return;
  const item={id:crypto.randomUUID(),...user,...res};
  store.set(KEY,[...queue(),item].slice(-200));
  if(el)el.textContent='Нәтиже жіберіліп жатыр…';
  for(let i=0;i<90&&busy;i++)await new Promise(r=>setTimeout(r,500));
  await flush();
  if(el)el.textContent=queue().some(x=>x.id===item.id)?'Нәтиже әзірге жіберілмеді. Интернет қосылғанда өзі жіберіледі.':'Нәтиже мұғалімге жіберілді.';
}
