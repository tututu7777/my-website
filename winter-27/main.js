(() => {
'use strict'
// Keep a fixed New Year so opening the gift in January still shows the message.
const midnight = Date.parse('2027-01-01T00:00:00+08:00')
const params=new URLSearchParams(location.search)
const demo=params.get('demo')==='1'
const capture=params.get('export')==='1'
const main=document.querySelector('main'),stage=document.querySelector('#stage'),screen=document.querySelector('#night')
let readyAt=Infinity
const prepare=document.getElementById('prepare')
const action=document.querySelector('#action'),audioBtn=document.querySelector('#sound'),kitten=document.querySelector('#kitten')
const now=()=>performance.now()/1000
let mode=demo?'demo':'init',paint,origin=0,start=null,pet=-200,extras=[],last=-1,autoCat=false
let rotated=false,started=false,lastPop=-1,manual=false,frame=0
function fit(){
 let w=innerWidth,h=innerHeight
 rotated=h>w
 if(rotated){let p=h;h=w;w=p}
 main.style.width=w+'px';main.style.height=h+'px'
 main.style.transform='translate(-50%,-50%)'+(rotated?' rotate(90deg)':'')
 let width=Math.min(w,h*1672/941),height=width*941/1672
 stage.style.width=width+'px';stage.style.height=height+'px'
 const d=Math.min(2,window.devicePixelRatio||1,2500/w)
 const side=capture?0:(w-width)/2,top=capture?0:(h-height)/2
 // Extend the distant landscape out to the physical screen, keeping the
 // projection and button targets independent of notch and aspect ratio.
 screen.style.width=(width+2*side)+'px';screen.style.height=(height+2*top)+'px'
 screen.style.left=(-side)+'px';screen.style.top=(-top)+'px'
 prepare.style.marginRight=action.style.marginRight=audioBtn.style.marginRight=(-.56*side)+'px'
 screen.width=capture?1920:Math.round(w*d)
 screen.height=capture?1080:Math.round(h*d)
 screen.padX=side*1672/width;screen.padY=top*941/height
}
fit();addEventListener('resize',fit)
const names=['winter','uvas','cat','burst']
const sounds=Object.fromEntries(names.map(k=>{
 const a=new Audio('sound/'+k+'.mp3')
 a.loop=k==='winter';a.preload='auto';a.load()
 return [k,a]
}))
// Web Audio ties each event to the same monotonic clock as the visuals.
// Direct file opening also works without a web server via HTMLMediaElement.
let ac,master,amb,track,when=NaN,clips={},lastCat,active=new Set()
if(location.protocol!=='file:'&&!capture&&(window.AudioContext||window.webkitAudioContext)){
 try{
   ac=new (window.AudioContext||window.webkitAudioContext)()
   master=ac.createGain();master.connect(ac.destination)
   for(const k of names){
     fetch(sounds[k].src).then(r=>r.arrayBuffer()).then(a=>ac.decodeAudioData(a)).then(b=>clips[k]=b)
       .catch(()=>{})
   }
 }catch{ac=null}
}
function play(key,offset=0,delay=0){
 if(mode!=='on')return
 if(ac&&clips[key]){
   let s=ac.createBufferSource()
   s.buffer=clips[key];s.loop=key==='winter';s.connect(master)
   if(!s.loop&&offset>=s.buffer.duration)return
   s.start(ac.currentTime+Math.max(0,delay),Math.max(0,offset)%s.buffer.duration)
   active.add(s);s.onended=()=>active.delete(s)
   return s
 }
 const a=sounds[key]
 if(delay>0)return null
 try{a.currentTime=Math.max(0,offset);a.play().catch(()=>{})}catch{}
 return a
}
function stop(s){if(!s)return;try{s.pause?s.pause():s.stop()}catch{}}
function quiet(){
 for(let s of active)stop(s)
 for(let a of Object.values(sounds))a.pause()
 amb=track=null;when=NaN
}
function setSound(on){
 mode=on?'on':'off'
 if(!on){quiet();return}
 if(ac)ac.resume().catch(()=>{})
 if(!amb)amb=play('winter',0)
}
function sync(t,tm){
 if(mode!=='on'||document.hidden)return
 const age=t+15
 if(!amb)amb=play('winter',tm%35)
 const lookahead=ac&&clips.uvas?1.5:0
 if(age< -lookahead||age>=67){if(track){stop(track);track=null}return}
 if(!track||Math.abs((ac?ac.currentTime:tm)-when-age)>.18){
   stop(track);track=play('uvas',Math.max(age,0),Math.max(0,-age))
   when=(ac?ac.currentTime:tm)-age
 }
}
function state(){
 const n=now(),tm=n-origin
 const t=start!==null?n-start-22:demo?-22:(Date.now()-midnight)/1000
 if(start!==null&&!manual&&tm>=1.5&&!autoCat){
   autoCat=true;pet=1.5
   if(tm<4.1)lastCat=play('cat',tm-1.5)
 }
 const petAge=tm-pet
 return {t,tm,petAge,mode,extras,demo:demo&&!manual&&start!==null,prepAge:tm-readyAt}
}
function tick(){
 if(document.hidden)return
 let s=state()
 sync(s.t,s.tm)
 paint(s)

 const label=s.t<=-15?'摸摸小猫':s.t>=52?'再陪我数一次':''
 action.hidden=!label;action.setAttribute('aria-label',label||'等待零点')
 prepare.hidden=s.t>=-15||s.prepAge>=0
 kitten.hidden=s.t>=-15
 audioBtn.classList.toggle('wide',mode==='init'||mode==='demo')
 audioBtn.setAttribute('aria-label',mode==='on'?'静音':'开启钟声')
 audioBtn.setAttribute('aria-pressed',mode==='on')
 screen.style.cursor=s.t>=37||mode==='demo'?'pointer':'default'
 const sec=Math.ceil(-s.t)
 if(last!==sec){
    screen.setAttribute('aria-label',sec>0?'乐乐和雪儿，距离新年还有'+Math.floor(sec/3600)+'小时'+Math.floor(sec/60)%60+'分'+sec%60+'秒':'乐乐和雪儿，十二颗葡萄，十二个月的好运。')
    last=sec
 }
 frame=requestAnimationFrame(tick)
}
function click(e){
 if(!started||capture)return
 if(mode==='demo'){
   origin=start=now();setSound(true);return
 }
 if(e.target===audioBtn){
   setSound(mode!=='on');return
 }
 if(mode==='init')setSound(true)
 if(ac&&mode==='on')ac.resume().catch(()=>{})
 const {t,tm,petAge}=state()
 if(e.target===action&&t>=52){
   stop(track);track=null;extras=[];manual=true;pet=-200;start=now()-6.4;readyAt=Infinity
   return
 }
 if(e.target===prepare&&t< -15){readyAt=tm;return}
 if((e.target===action||e.target===kitten)&&t< -15&&petAge>3.25){
   pet=tm;stop(lastCat);lastCat=play('cat');return
 }
 if(t>=37&&e.target===screen){
   const box=stage.getBoundingClientRect()
   const u=(e.clientX-box.left)/box.width,v=(e.clientY-box.top)/box.height
   const x=(rotated?v:u)*1672,y=(rotated?1-u:v)*941
   if(x<0||y<0||x>=1672||y>=941)return
   extras=extras.filter(e=>t-37-e.t<5).slice(-9)
   extras.push({x,y,t:t-37})
   if(tm-lastPop>.42){play('burst');lastPop=tm}
 }
}
main.addEventListener('click',click)
document.addEventListener('visibilitychange',()=>{
 if(!started||capture)return
 cancelAnimationFrame(frame)
 if(document.hidden)quiet()
 else {if(ac&&mode==='on')ac.resume().catch(()=>{});tick()}
})
function read(name){const im=new Image();im.src='art/'+name+'.webp';return im.decode().then(()=>im)}
window.snowReady=Promise.all([read('winter'),read('parts'),document.fonts.load('26px SnowSerif').catch(()=>[])]).then(([sky,parts])=>{
 paint=SnowScene(screen,sky,parts)
 origin=now();started=true;main.classList.add('ready')
 if(capture){
   document.querySelector('#load').style.display='none'
   window.snap=(tm,opts={})=>paint({tm,t:tm-22,petAge:tm-1.5,mode:'on',demo:true,...opts})
   window.snap(0)
 }else tick()
}).catch(err=>{
 document.querySelector('#load').textContent='请刷新页面重新加载'
 throw err
})
})()
