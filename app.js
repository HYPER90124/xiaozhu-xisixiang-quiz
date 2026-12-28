const $=s=>document.querySelector(s), panel=$('article'), chapter=$('#chapter'), type=$('#type')
const letters='ABCD', labels=['随机练习','错题本','收藏夹']
const icons=['M3 4Q8 3 12 6Q16 3 21 4V20Q16 19 12 22Q8 19 3 20ZM12 6V22','M5 3H20V21H5ZM3 8H7M3 16H7M11 9L16 14M16 9L11 14','M12 2L15 8.5L22 9.5L17 14.5L18 22L12 18.5L6 22L7 14.5L2 9.5L9 8.5Z']
function icon(i,fill=false){return `<svg viewBox="0 0 24 24" aria-hidden="true"><path d="${icons[i]}" fill="${fill?'currentColor':'none'}" stroke="currentColor" stroke-width="1.9" stroke-linejoin="round"/></svg>`}
for(const c of new Set(bank.map(q=>q.c)))chapter.add(new Option('第 '+c+' 章',c))
const key='pig-xisixiang-v1'
let db={wrong:{},stars:{}},offline=false
try{db=JSON.parse(localStorage.getItem(key))||db}catch{offline=true}
function save(){try{localStorage.setItem(key,JSON.stringify(db))}catch{offline=true}}
function shuffle(a){
 a=[...a]
 for(let i=a.length-1;i>0;i--){
  const j=Math.floor(Math.random()*(i+1))
  ;[a[i],a[j]]=[a[j],a[i]]
 }
 return a
}
const kind=q=>q.a.length>1?'多选题':'单选题'
let mode=0,round,pos
function start(m=mode,subset=bank){
 mode=m
 const pool=subset.filter(q=>(!chapter.value||q.c==chapter.value)&&(!type.value||kind(q)==type.value)&&
  (!mode||(mode===1?q.id in db.wrong:db.stars[q.id])))
 round=shuffle(pool).map(q=>({q,order:shuffle(letters),pick:[],done:false}))
 pos=0
 render()
}
function render(){
 $('nav').innerHTML=labels.map((l,i)=>`<button aria-pressed="${mode===i}" class="${mode===i?'on':''}" onclick="start(${i})">${icon(i)}${l}${i?' '+Object.keys(i===1?db.wrong:db.stars).length:''}</button>`).join('')
 $('#hint').textContent=offline?'当前浏览器无法保存记录，请勿关闭页面。':'错题连续答对 2 次后自动移出 · 记录保存在当前浏览器'
 const total=round.length,answered=round.filter(x=>x.done).length,right=round.filter(x=>x.ok).length
 const rate=answered?Math.round(right*100/answered)+'%':'—'
 if(!total){
 panel.innerHTML=`<div class="center"><h2>${chapter.value||type.value?'当前筛选下没有题目':mode===1?'错题本是空的，继续加油！':'还没有收藏，点击题目旁的星星即可收藏'}</h2><button class="primary" onclick="chapter.value=type.value='';start(0)">练习全部题目</button></div>`
 return
 }
 if(pos===total){
 panel.innerHTML=`<div class="center"><h2>本轮完成！正确率 ${rate}</h2><p>答对 ${right} 题　答错 ${total-right} 题</p>${right<total?'<button onclick="start(1,round.filter(x=>!x.ok).map(x=>x.q))">重练本轮错题</button>':''}<button class="primary" onclick="start()">再来一轮</button></div>`
 return
 }
 const x=round[pos],{q,order,pick,done,ok}=x, multi=q.a.length>1,star=db.stars[q.id],wrong=q.id in db.wrong
 const show=s=>order.map((v,i)=>s.includes(v)?letters[i]:'').join('')
 panel.innerHTML=`
 <div class="stats"><span>第 <strong>${pos+1}</strong> / ${total} 题</span><span>已答 ${answered}　正确率 <strong>${rate}</strong></span></div>
 <progress max="${total}" value="${answered}"></progress>
 <div class="row meta"><span><span class="tag">${kind(q)}</span>第 ${q.c} 章</span>
 <button class="icon ${star?'saved':''}" onclick="favorite()">${icon(2,star)}${star?'已收藏':'收藏'}</button></div>
 <h2></h2>
 ${order.map((v,i)=>{
 const selected=pick.includes(v),valid=q.a.includes(v)
 const state=done?(valid?'good':selected?'bad':''):selected?'pick':''
 return `<button class="choice ${multi?'multi':''} ${state}" aria-pressed="${selected}" ${done?'disabled':''} onclick="choose('${v}')"><b>${letters[i]}</b><span></span><em>${state==='good'?'✓':state==='bad'?'✕':selected?'✓':''}</em></button>`
 }).join('')}
 <div aria-live="polite">${done?`<div class="result ${ok?'win':''}">${ok?'答对啦！':'答错了，已加入错题本'}　正确答案 ${show(q.a)}${ok?'':'<br>你的答案 '+show(pick)}${x.removed?'<br>连续答对 2 次，已移出错题本':''}</div>`:multi?'<div class="note">请选择所有正确选项，再提交答案</div>':''}</div>
 <div class="row actions">${pos?'<button onclick="pos--;render();topPage()">上一题</button>':''}
 <button class="primary" ${!pick.length?'disabled':''} onclick="advance()">${done?(pos===total-1?'查看成绩':'下一题 →'):'提交答案'}</button></div>
 ${wrong?`<div class="row meta">连续答对 ${db.wrong[q.id]} / 2 次<button class="icon" onclick="removeWrong()">移出错题本</button></div>`:''}`
 $('h2').textContent=q.t
 document.querySelectorAll('.choice span').forEach((el,i)=>el.textContent=q.o[letters.indexOf(order[i])])
}
function favorite(){
 const id=round[pos].q.id
 if(db.stars[id])delete db.stars[id]
 else db.stars[id]=true
 save();render()
}
function removeWrong(){
 if(!confirm('将这道题移出错题本？'))return
 delete db.wrong[round[pos].q.id];save();render()
}
function choose(v){
 const x=round[pos]
 if(x.done)return
 x.pick=x.q.a.length===1?[v]:x.pick.includes(v)?x.pick.filter(k=>k!==v):[...x.pick,v]
 render()
}
function topPage(){window.scrollTo(0,0)}
function advance(){
 const x=round[pos],{id,a}=x.q
 if(x.done){pos++;render();topPage();return}
 if(!x.pick.length)return
 x.done=true
 x.ok=x.pick.length===a.length&&x.pick.every(v=>a.includes(v))
 if(!x.ok)db.wrong[id]=0
 else if(id in db.wrong&&++db.wrong[id]>=2){delete db.wrong[id];x.removed=true}
 save();render()
 $('.actions').scrollIntoView({block:'nearest'})
}
chapter.onchange=type.onchange=$('#reset').onclick=()=>start()
start()
