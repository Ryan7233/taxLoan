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
paths.adjust='M4 7h8m4 0h4M4 17h4m4 0h8M12 4h4v6h-4zM8 14h4v6H8z';
paths.warning='M12 3 2 21h20L12 3Zm0 6v5m0 3v.2';
const dialog=$('dialog');
const GATE=-1, ADJUST=sections.length;
const answers=new Map(), hits=new Set(), bonuses=new Set(), deductions=new Set();
let confirmed=false, current=GATE, collateral=null;
const admitted=()=>confirmed && hits.size===0;
const count=sections.reduce((n,s)=>n+s.items.length,0);
// 附表 2 中没有基础分档位的情形，保留原选择以便撤销，计分时覆盖为零。
const excludes={'1.2':0,'5.1':1,'3.3':3,'2.3':5};
const excluded=id=>deductions.has(excludes[id]);
const score=s=>s.items.reduce((n,q)=>n+(excluded(q.id)?0:(q.options[answers.get(q.id)]?.[1]??0)),0);
const filled=s=>s.items.filter(q=>excluded(q.id)||answers.has(q.id)).length;
const signed=n=>n>0?'+'+n:String(n);
function totals(){
  const base=sections.reduce((n,s)=>n+score(s),0);
  const done=sections.reduce((n,s)=>n+filled(s),0);
  const security=pledges[collateral]?.[1]??0;
  const extra=Math.min(2,[...bonuses].reduce((n,i)=>n+business[i][1],0));
  const plus=Math.min(10,Math.max(0,security)+extra);
  const raw=[...deductions].reduce((n,i)=>n-penalties[i][1],Math.max(0,-security));
  const minus=Math.min(20,raw);
  const final=Math.max(0,Math.min(100,base+plus-minus));
  return {base,done,plus,minus,raw,final};
}
function gateText(){
  return hits.size?'不准入':admitted()?'未命中':'待核对';
}
function nav(){
  const t=totals();
  const row=(i,icon,name,info)=>`<button data-go="${i}" ${i===current?'aria-current="step"':''} ${i!==GATE&&!admitted()?'disabled':''}>
  ${svg(icon)}${name}<small>${info}</small></button>`;
  return `<nav>${row(GATE,'shield','一、基本准入',gateText())}
    <div class="progress">二、基础评分<span>${admitted()?t.done:0} / ${count}</span></div>
    <progress max="${count}" value="${admitted()?t.done:0}" aria-label="已填基础指标"></progress>
    ${sections.map((s,i)=>row(i,icons[i],s.name,!admitted()?'':filled(s)===s.items.length?svg('check'):filled(s)+'/'+s.items.length)).join('')}
    ${row(ADJUST,'adjust','三、加减分项',admitted()?signed(t.plus-t.minus):'')}</nav>`;
}
function update(){
  const t=totals(), gate=current===GATE;
  $('#side').innerHTML=nav()+'<button class="reset" data-reset>'+svg('reset')+'清空重填</button>';
  $('#menu').innerHTML=svg('list')+'评分目录 '+(gate?gateText():t.done+' / '+count)+svg('down');
  $('#gateStatus').hidden=!gate;
  $('#total').hidden=gate;
  $('#points').textContent=admitted()?t.final:'—';
  $('#prev').hidden=gate;
  $('#next').disabled=gate&&!confirmed&&!hits.size;
  if(gate){
    $('#none').checked=confirmed;
    $('#none').disabled=!!hits.size;
    $('#status').textContent=gateText();
    $('#gateStatus').innerHTML=hits.size?`<b>${svg('warning')} 不准入</b>命中 ${hits.size} 项负面情形`:
      confirmed?'<b>未命中负面清单</b>可进入基础评分':'<b>待核对</b>请逐项核对下方清单';
    $('#next').innerHTML=hits.size?'查看原因':'进入评分'+svg('arrow');
    $('#next').classList.toggle('blocked',!!hits.size);
  }else{
    $('#next').classList.remove('blocked');
    $('#next').innerHTML=current===ADJUST?'查看总分'+svg('chart'):'下一组'+svg('arrow');
    $('#subtotal').textContent=current===ADJUST?signed(t.plus-t.minus):score(sections[current]);
    if(current===ADJUST){
      $('#cap').textContent=adjustText(t);
      $('#clearPledge').hidden=collateral===null;
    }
  }
}
function gatePage(){
  return `<div class="group"><h2 tabindex="-1">一、基本准入</h2><div id="status"></div></div>
    <section class="question"><h3>准入负面清单</h3>
    <p>勾选企业符合的情形，可多选。命中任意一项即不准入，停止评分。</p>
    <div class="choices negative">${negative.map((text,i)=>`<label><input type="checkbox" name="hit" value="${i}" ${hits.has(i)?'checked':''}><span>${text}</span></label>`).join('')}</div>
    <label class="none"><input type="checkbox" id="none" name="none"><span>已逐项核对，以上情形均不涉及</span></label></section>`;
}
function basePage(s){
  return `<div class="group"><h2 tabindex="-1"><span>0${current+1}</span>${s.name}</h2>
    <div>小计 <b id="subtotal"></b> / ${s.max} 分</div></div>
    ${s.items.map(q=>{
      const zero=excluded(q.id);
      const stop=q.id==='4.3'?'超过 90%':q.id==='2.5'?'关联企业涉及房地产、小额贷款、典当或融资担保':'';
      return `<section class="question" role="group" aria-labelledby="q${q.id}">
      <div class="label"><h3 id="q${q.id}"><em>${q.id}</em>${q.name}</h3>
      <button class="clear" data-clear="${q.id}" ${!zero&&answers.has(q.id)?'':'hidden'}>取消选择</button></div>
      <p>${q.title}${q.hint?'<br>'+q.hint:''}</p>
      ${zero?`<p class="notice">已选“${penalties[excludes[q.id]][0]}”，本项按 0 分计。<button data-go="${ADJUST}">修改扣分项</button></p>`:
        `<div class="choices">${q.options.map(([text,points],i)=>`
        <label><input type="radio" name="${q.id}" value="${i}" ${answers.get(q.id)===i?'checked':''}>
        <span>${text}</span><strong>${points} 分</strong></label>`).join('')}
        ${stop?`<label><input type="radio" name="${q.id}" data-hit="${q.id==='4.3'?6:2}"><span>${stop}</span><strong>不准入</strong></label>`:''}</div>`}
    </section>`}).join('')}`;
}
function adjustText(t){
  const zeros=Object.keys(excludes).filter(excluded);
  return `基础 ${t.base} 分，加 ${t.plus} 分，扣 ${t.minus} 分。${t.raw>20?'原扣分 '+t.raw+' 分，按 20 分封顶。':''}${zeros.length?'指标 '+zeros.join('、')+' 按 0 分计。':''}`;
}
function adjustmentPage(){
  const choices=(name,list,set)=>`<div class="choices">${list.map(([text,points],i)=>`
    <label><input name="${name}" type="${set?'checkbox':'radio'}" value="${i}" ${(set?set.has(i):collateral===i)?'checked':''}>
    <span>${text}</span><strong>${signed(points)} 分</strong></label>`).join('')}</div>`;
  return `<div class="group"><h2 tabindex="-1">三、加减分项</h2><div>调整 <b id="subtotal"></b> 分</div></div>
    <div id="cap" class="notice" aria-live="polite"></div>
    <section class="question"><div class="label"><h3>担保方式</h3><button id="clearPledge" class="clear">取消选择</button></div>
    <p>单选，最高加 8 分。按抵押率折算后能覆盖本次授信额度即为足值。无担保请选择纯信用，扣 3 分。</p>
    ${choices('pledge',pledges)}</section>
    <section class="question"><h3>业务加分</h3><p>可多选，合计最多加 2 分。同一事实涉及多个指标时，只取最高一项计分。</p>
    ${choices('business',business,bonuses)}</section>
    <section class="question"><h3>扣分项</h3><p>可多选，含纯信用合计最多扣 20 分。移出名录与降级只取一项，纯信用在担保方式中选择。</p>
    ${choices('penalty',penalties,deductions)}</section>`;
}
function render(){
  const body=current===GATE?gatePage():current===ADJUST?adjustmentPage():basePage(sections[current]);
  $('#sheet').innerHTML=body+`<div class="footnote">${svg('shield')}<span>仅在本页计算，刷新或关闭页面后清空。基础指标单选，未选计 0 分。结果仅供贷前参考。</span></div>`;
  update();
}
function go(i){
  if(dialog.open)dialog.close();
  current=admitted()?i:GATE;
  render();
  $('#sheet h2').focus({preventScroll:true});
  window.scrollTo(0,Math.max(0,$('#sheet').getBoundingClientRect().top+window.scrollY-($('#menu').offsetWidth?60:20)));
}
function popup(title,content){
  $('#modal').innerHTML=`<div class="modalHead"><h2 id="dialogTitle">${title}</h2><button aria-label="关闭" data-close>${svg('close')}</button></div>${content}`;
  if(!dialog.open)dialog.showModal();
  dialog.scrollTop=0;
}
function blocked(){
  popup('不准入',`<p>命中以下负面情形，已停止评分。</p><ul>${[...hits].map(i=>'<li>'+negative[i]+'</li>').join('')}</ul>
  <div class="actions"><button class="secondary" data-reset>清空重填</button><button class="primary" data-close>返回核对</button></div>`);
}
function result(){
  if(!admitted())return hits.size?blocked():go(GATE);
  const t=totals();
  popup('评分汇总',`<div class="result">综合得分<div><b>${t.final}</b> / 100 分</div>
  ${adjustText(t)}</div>
  <button class="detail" data-go="-1">基本准入<span>未命中负面清单</span>${svg('arrow')}</button>
  ${sections.map((s,i)=>`<button class="detail" data-go="${i}">${s.name}<small>已填 ${filled(s)}/${s.items.length}</small>
  <span><b>${score(s)}</b> / ${s.max} 分</span>${svg('arrow')}</button>`).join('')}
  <button class="detail" data-go="${ADJUST}">加减分项<span>+${t.plus} 分　−${t.minus} 分</span>${svg('arrow')}</button>
  <p>基础指标已填 ${t.done} / 28 项，未填计 0 分。${collateral===null?'担保方式未选，按 0 分计。':''}综合得分限 0 至 100 分，仅供贷前参考。</p>
  <div class="actions"><button class="secondary" data-reset>清空重填</button><button class="primary" data-close>返回评分表</button></div>`);
}
function reset(){
  popup('清空本次评分？','<p>准入核对、基础评分和加减分项将全部清空，清空后无法恢复。</p><div class="actions"><button class="secondary" data-close>取消</button><button class="primary" id="confirm">确认清空</button></div>');
}
$('#sheet').onchange=e=>{
  const el=e.target, i=Number(el.value);
  const toggle=set=>el.checked?set.add(i):set.delete(i);
  switch(el.name){
    case 'hit':
      toggle(hits);
      confirmed=false;
      break;
    case 'none': confirmed=el.checked&&!hits.size; break;
    case 'pledge': collateral=i; break;
    case 'business': toggle(bonuses); break;
    case 'penalty':
      if(el.checked&&(i===3||i===4)){
        const other=i===3?4:3;
        deductions.delete(other);
        $('input[name="penalty"][value="'+other+'"]').checked=false;
      }
      toggle(deductions);
      break;
    default:{
      // 基础项明确命中负面清单时，拒绝记录冲突档位，返回准入核对。
      let hit=el.dataset.hit;
      if(el.name==='4.2'&&i===3)hit=5;
      if((el.name==='2.1'&&i===4&&answers.get('2.2')===4)||
         (el.name==='2.2'&&i===4&&answers.get('2.1')===4))hit=0;
      if(hit!==undefined){
        answers.delete(el.name);
        hits.add(Number(hit));
        confirmed=false;
        go(GATE);
        return blocked();
      }
      answers.set(el.name,i);
      el.closest('.question').querySelector('.clear').hidden=false;
    }
  }
  update();
};
document.addEventListener('click',e=>{
  const button=e.target.closest('button');
  if(!button)return;
  const d=button.dataset;
  if('go' in d)go(Number(d.go));
  if('close' in d)dialog.close();
  if('reset' in d)reset();
  if(button.id==='confirm'){
    for(const items of [answers,hits,bonuses,deductions])items.clear();
    confirmed=false;
    collateral=null;
    go(GATE);
    window.scrollTo(0,0);
  }
  if(button.id==='clearPledge'){
    collateral=null;
    $('input[name="pledge"]:checked').checked=false;
    update();
  }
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
  popup('评分目录',nav()+(admitted()?'<button class="primary wide" id="summary">查看总分</button>':''));
  if(admitted())$('#summary').onclick=result;
};
$('#prev').onclick=()=>go(current-1);
$('#next').onclick=()=>hits.size?blocked():current===ADJUST?result():go(current+1);
render();
