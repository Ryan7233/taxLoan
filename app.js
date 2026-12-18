'use strict';
const $ = selector => document.querySelector(selector);
const paths = {
  industry:'M3 21V4h9v17M12 10h9v11H2m5-13h1m-1 4h1m-1 4h1m8-2h1m-1 3h1',
  people:'M3 21v-2a6 6 0 0 1 12 0v2M9 3a4 4 0 1 0 .01 8A4 4 0 0 0 9 3M16 4a3.6 3.6 0 0 1 0 7m1 3q4 1 4 6',
  boxes:'m12 2 5 2.5v6L12 13l-5-2.5v-6L12 2Zm-5 2.5 5 2.6 5-2.6M12 7v6m-5-2.5-5 2.6v6L7 22l5-2.9V13l5-2.5 5 2.6v6L17 22l-5-2.9M2 13l5 3 5-3 5 3 5-3M7 16v6m10-6v6',
  chart:'M3 3v18h18M8 16v-5m5 5V5m5 11V9',
  bank:'M2 9h20L12 3 2 9Zm3 3v6m5-6v6m4-6v6m5-6v6M2 21h20',
  growth:'M3 20c0-9 9-8 9-8s1 9-9 8Zm9-8c0-10 10-9 10-9s1 9-10 9Zm0 0C3 13 3 4 3 4s9-1 9 8Zm0 0v10',
  arrow:'M5 12h14m-6-6 6 6-6 6',up:'m6 15 6-6 6 6',down:'m6 9 6 6 6-6',
  reset:'M3 4v6h6M3 10a9 9 0 1 1 2 8',close:'M6 6l12 12M6 18 18 6',check:'m4 12 5 5L20 6',
  list:'M4 6h1m4 0h11M4 12h1m4 0h11M4 18h1m4 0h11',
  shield:'M12 2 3 6v5q0 7 9 11 9-4 9-11V6l-9-4Zm-4 9 3 3 5-5'
};
const icons=['industry','people','boxes','chart','bank','growth'];
const svg = name => `<svg aria-hidden="true" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.8" stroke-linecap="round" stroke-linejoin="round"><path d="${paths[name]}"/></svg>`;
const answers = new Map();
const count = sections.reduce((n,s)=>n+s.items.length,0);
const score = s=>s.items.reduce((n,q)=>n+(q.options[answers.get(q.id)]?.[1]??0),0);
const sum = ()=>sections.reduce((n,s)=>n+score(s),0);
const filled = s=>s.items.filter(q=>answers.has(q.id)).length;
let current=0;
const dialog=$('dialog');

function nav(){
  return `<div class="progress">填写进度 <span><b>${answers.size}</b> / ${count}</span></div>
  <progress max="${count}" value="${answers.size}" aria-label="已填写指标"></progress>
  <nav>${sections.map((s,i)=>`<button data-go="${i}" ${i===current?'aria-current="step"':''}>
  ${svg(icons[i])}${s.name}<small>${filled(s)===s.items.length?svg('check'):filled(s)+'/'+s.items.length}</small></button>`).join('')}</nav>`;
}
function update(){
  const s=sections[current];
  $('#side').innerHTML=nav()+'<button class="reset" data-reset>'+svg('reset')+'清空重填</button>';
  $('#menu').innerHTML=svg('list')+'评分目录 '+answers.size+' / '+count+svg('down');
  $('#subtotal').textContent=score(s);
  $('#points').textContent=sum();
}
function render(){
  const s=sections[current];
  $('#sheet').innerHTML=`<div class="group"><h2 tabindex="-1"><span>0${current+1}</span>${s.name}</h2>
    <div>小计 <b id="subtotal"></b> / ${s.max} 分</div></div>
    ${s.items.map(q=>`<section class="question" role="group" aria-labelledby="q${q.id}">
      <div class="label"><h3 id="q${q.id}"><em>${q.id}</em>${q.name}</h3>
      <button class="clear" data-clear="${q.id}" ${answers.has(q.id)?'':'hidden'}>取消选择</button></div>
      <p>${q.title}${q.hint?'<br>'+q.hint:''}</p>
      <div class="choices">${q.options.map(([text,points],i)=>`
      <label><input type="radio" name="${q.id}" value="${i}" ${answers.get(q.id)===i?'checked':''}>
      <span>${text}</span><strong>${points} 分</strong></label>`).join('')}</div>
    </section>`).join('')}
    <div class="footnote">${svg('shield')}<span>每项单选，未选项计 0 分。答案仅在本页计算，刷新或关闭页面后清空。评分仅供贷前参考。</span></div>`;
  $('#prev').hidden=!current;
  $('#next').innerHTML=current===sections.length-1?'查看总分'+svg('chart'):'下一组'+svg('arrow');
  update();
}
function go(i){
  if(dialog.open)dialog.close();
  current=i;
  render();
  $('#sheet h2').focus({preventScroll:true});
  window.scrollTo(0,Math.max(0,$('#sheet').getBoundingClientRect().top+window.scrollY-($('#menu').offsetWidth?60:20)));
}
function popup(title,content){
  $('#modal').innerHTML=`<div class="modalHead"><h2 id="dialogTitle">${title}</h2><button aria-label="关闭" data-close>${svg('close')}</button></div>${content}`;
  if(!dialog.open)dialog.showModal();
  dialog.scrollTop=0;
}
function result(){
  popup('评分汇总',`<div class="result">基础分合计<div><b>${sum()}</b> / 90 分</div>
  已填 ${answers.size} / 28 项${answers.size<count?'，未填 '+(count-answers.size)+' 项按 0 分计':''}</div>
  ${sections.map((s,i)=>`<button class="detail" data-go="${i}">${s.name}<small>已填 ${filled(s)}/${s.items.length}</small>
  <span><b>${score(s)}</b> / ${s.max} 分</span>${svg('arrow')}</button>`).join('')}
  <p>仅汇总 6 个维度的基础分，未含担保及业务加分。结果仅供参考，不代表授信审批结论。</p>
  <div class="actions"><button class="secondary" data-reset>清空重填</button><button class="primary" data-close>返回评分表</button></div>`);
}
function reset(){
  popup('清空本次评分？','<p>已选的所有档位和得分都将清空，清空后无法恢复。</p><div class="actions"><button class="secondary" data-close>取消</button><button class="primary" id="confirm">确认清空</button></div>');
}
$('#sheet').onchange=e=>{
  const el=e.target;
  if(el.type!=='radio')return;
  answers.set(el.name,Number(el.value));
  el.closest('.question').querySelector('.clear').hidden=false;
  update();
};
document.addEventListener('click',e=>{
  const button=e.target.closest('button');
  if(!button)return;
  const d=button.dataset;
  if('go' in d)go(Number(d.go));
  if('close' in d)dialog.close();
  if('reset' in d)reset();
  if(button.id==='confirm'){answers.clear();go(0);window.scrollTo(0,0)}
  if(d.clear){
    answers.delete(d.clear);
    const radio=button.closest('.question').querySelector('input:checked');
    radio.checked=false;
    radio.focus({preventScroll:true});
    button.hidden=true;
    update();
  }
});
$('#total').onclick=result;
$('#resetMobile').onclick=reset;
$('#menu').onclick=()=>{
  popup('评分目录',nav()+'<button class="primary wide" id="summary">查看总分</button>');
  $('#summary').onclick=result;
};
$('#prev').onclick=()=>go(current-1);
$('#next').onclick=()=>current===sections.length-1?result():go(current+1);
render();
