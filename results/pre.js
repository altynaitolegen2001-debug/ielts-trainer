// Результаты курса Pre-IELTS. Урок и раздел берём из <title>: «Writing 5. Opinion Essay. Practice».
import {track} from './track.js?v=3';
const EN=['Sending your result…','Your result is with your teacher.','Your result is not sent yet. It will go when you are online.'];
let total=0;const last=new Map();
export const plain=h=>{const d=document.createElement('div');d.innerHTML=h||'';return d.textContent.replace(/\s+/g,' ').trim()};
export const add=n=>{total+=n};   // сколько баллов на всей странице
// Название задания = ближайший заголовок h2 или h3 над ним
const above=el=>[...document.querySelectorAll('main h2,main h3')].filter(h=>!el.contains(h)&&(h.compareDocumentPosition(el)&4)).pop()?.textContent.trim();
// el: задание; at: после чего написать, что результат ушёл; answers: [{q,a,k,ok}]; max=0: работа без балла, answers[0].a = текст
export function log(el,at,score,max,answers,ex){
  const m=document.title.match(/^(.+?\. .+?)\. (.+)$/),h1=document.querySelector('h1').textContent.trim();
  let n=at.nextElementSibling;if(!n?.classList.contains('sent')){n=document.createElement('p');n.className='sent soft';n.setAttribute('role','status');at.after(n)}
  track({course:'Pre-IELTS',lesson:m?m[1]:document.title,part:m?m[2]:h1,ex:ex||above(el)||h1,score,max,total:Math.max(total,max),answers},n,EN);
}
// Работа без балла (устная или письменная): один и тот же текст второй раз не отправляем
export function done(el,at,text,ex){if(!text||last.get(ex)===text)return;last.set(ex,text);log(el,at,0,0,[{q:'',a:text,k:'',ok:true}],ex)}
