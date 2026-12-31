// The figures have separate feet, pelvis, shoulders, mitten targets and head pivots.
// All poses are evaluated against absolute time, including while a frame is skipped.
(() => {
'use strict'
const {sin,cos,PI,hypot,min,max,pow}=Math, tau=PI*2
const unit=x=>max(0,min(1,x)), mix=(a,b,u)=>a+(b-a)*u
function ease(a,b,t){const u=unit((t-a)/(b-a));return u*u*(3-2*u)}
const windowed=(a,b,c,d,t)=>ease(a,b,t)*(1-ease(c,d,t))
function ellipse(c,x,y,w,h,color,angle=0){
 c.fillStyle=color;c.beginPath();c.ellipse(x,y,w,h,angle,0,tau);c.fill()
}
function shade(c,x,y,w,h,rgba){
 c.save();c.translate(x,y);c.scale(w,h)
 const g=c.createRadialGradient(0,0,0,0,0,1)
 g.addColorStop(0,rgba);g.addColorStop(1,'rgba(70,18,12,0)')
 ellipse(c,0,0,1,1,g);c.restore()
}
function bend(c,x,y,theta){c.translate(x,y);c.rotate(theta);c.translate(-x,-y)}
function gradient(c,x,y,r,stops){
 let g=c.createRadialGradient(x,y,1,x,y,r)
 stops.forEach((v,i)=>g.addColorStop(i/(stops.length-1),v))
 return g
}
function eyes(c,who,blink){
 if(blink<=.001)return
 c.save()
 const a=who?[[1308,485,-.48,19,29],[1377,466,-.52,25,29]]:[[1014,480,.32,24,29],[1089,491,.33,19,30]]
 for(const [x,y,r,w,h] of a){
    c.save();c.translate(x,y);c.rotate(r)
    let g=gradient(c,-4,13,42,who?['#ff904b','#f5823e','#e96b2e']:['#ea793e','#d7642e','#b84c20'])
    c.globalAlpha=blink
    ellipse(c,0,0,w+2,h+2,g)
    c.rotate(-r*.68)
    c.strokeStyle='#492013';c.lineWidth=4.7;c.lineCap='round'
    c.beginPath();c.moveTo(-w*.75,5);c.quadraticCurveTo(-1,-11,w*.75,5);c.stroke()
    c.restore()
 }
 if(!who){
   c.globalAlpha=blink
   c.lineWidth=2.3;c.strokeStyle='#c58c53'
   for(let x of [1023,1082]){c.beginPath();c.arc(x,x===1023?496:503,19,0,tau);c.stroke()}
   c.beginPath();c.moveTo(1042,495);c.quadraticCurveTo(1050,489,1064,498);c.stroke()
 }
 c.restore()
}
// A rounded sleeve, a ribbed cuff and a separate warm-lit mitten. The hand
// position is specified in stage coordinates so it stays on the cat or partner.
function arm(c,pink,x,y,hx,hy,dir,light=0){
 const length=hypot(hx-x,hy-y)
 c.save();c.translate(x,y);c.scale(dir,1);c.rotate(Math.atan2(hy-y,dir*(hx-x)))
 // As the elbow comes forward it hides a section of the sleeve behind the cuff.
 const L=max(13,length-13),r=pink?33:30
 let g=c.createLinearGradient(0,-r,0,r)
 const colors=pink?['#ffe2b6','#ffbf8c','#ea9166','#b95037']:['#ffefae','#ffcf61','#efa32d','#af5013']
 colors.forEach((s,i)=>g.addColorStop(i/3,s))
 c.beginPath();c.moveTo(0,-r);c.quadraticCurveTo(L*.5,-r-2,L,-r+3)
 c.bezierCurveTo(L+11,-21,L+8,25,L,28);c.lineTo(3,r);c.bezierCurveTo(-31,r,-35,-r,0,-r);c.fillStyle=g;c.fill()
 c.lineWidth=1.3;c.strokeStyle='#ffe4bd55'
 for(let i=1;i<L-8;i+=6){
   c.beginPath();c.moveTo(i,-r+3);c.bezierCurveTo(i-6,-13,i-4,11,i+2,r-3);c.stroke()
 }
 c.beginPath();c.moveTo(L-6,-r+4);c.quadraticCurveTo(L-15,0,L-6,27);c.lineWidth=9;c.strokeStyle=g;c.stroke()
 shade(c,L+1,2,21,30,'#6c210c88')
 g=gradient(c,length-5,-13,40,['#ffe080','#ffbc2b','#dc810e','#af4c0b'])
 ellipse(c,length,0,23,18,g)
 ellipse(c,length-9,-9,11,10,g)
 c.beginPath();c.arc(length,-1,17,3.85,5.4)
 c.strokeStyle='rgba(255,250,180,'+(.62+light*.28)+')';c.lineWidth=2;c.stroke()
 c.restore()
}
function bodyMotion(i,t,time,pet,pat){
 const dir=i?-1:1
 const rest=i?1404:1032
 // Two short steps with equal acceleration/deceleration and a lifted free foot.
 const a=ease(-3.95+i*.22,-3.15+i*.22,t), b=ease(-2.35+i*.18,-1.45+i*.18,t)
 const walk=a*31+b*34, hop=14*(sin(PI*a)+sin(PI*b))
 const move=dir*walk
 const breath=sin(time*2.17+i*1.62),focus=ease(-1.55,.88,t)
 const tilt=dir*(pet*.083+.015*breath+.03*focus)
 const crouch=pet*(38+pat*4)
 const dx=move+pet*dir*13,dy=crouch-hop+3*breath-6*sin(focus*PI)
 const lean=dir*(.18*pet+.12*focus)+sin(time*1.31+i)*.021
 const blinkPhase=(time+1.6*i+1.75)%4.7
 const blink=max(windowed(2.65,2.75,2.79,2.89,blinkPhase),ease(-.46+i*.18,-.31+i*.18,t))
 return {i,dir,rest,dx,dy,tilt,lean,blink,move,hop,focus,walk,breath}
}
function figure(c,tex,p,time,t,pet,pat,light,pose,base){
 const {i,dir,rest,dx,dy,tilt,lean,blink,move,hop,focus,walk,breath}=p
 c.save()
 c.translate(move,-hop*.65)
 c.fillStyle=i?'#65270a':'#843711';c.beginPath();c.roundRect(rest-74,690,148,60,15);c.fill()
 tex(i?'boots':'shoes')
 c.restore()
 c.save();c.translate(dx,dy);bend(c,rest,650,tilt)
 const wave=windowed(-12.8+i*.5,-11.9+i*.5,-9.45+i*.5,-8.40+i*.5,t)
 const outerAngle=.44+breath*.047-wave*(1.02+.22*sin(time*8+i))+.48*pet
 const side=rest-dir*76
 arm(c,!i,side,601,side-dir*63*cos(outerAngle),601+63*sin(outerAngle),-dir,light)
 // The lower half is planted. As the upper body leans forward, the hem
 // folds over the stationary belt/pleats and the boots stay grounded.
 c.restore()
 c.save()
 c.translate(move+dir*pet*5,-hop+pet*4+breath*1.2)
 bend(c,rest,688,tilt*.23)
 tex(i?'pants':'dress')
 c.restore()
 c.save();c.translate(dx,dy);bend(c,rest,650,tilt)
 if(pet>0){
   c.save()
   c.globalAlpha=pet
   const trim = i?650:671
   c.beginPath()
   c.moveTo(rest-124,531);c.lineTo(rest+124,531);c.lineTo(rest+124,trim-12)
   c.quadraticCurveTo(rest,trim+15,rest-124,trim-12);c.closePath();c.clip()
   tex(i?'pants':'dress');c.restore()
 }
 c.save()
 const glance=windowed(-13,-11.5,-7,-4.4,t)+pose.watch*.75
 c.translate(dir*(pet*9+focus*3),pet*6-glance*5+breath*2)
 bend(c,rest,550,lean-tilt-dir*.083*glance)
 tex(i?'cap':'curls')
 const mx=i?1357:1045,my=i?535:538
 const where=base.multiply(c.getTransform()).transformPoint(new DOMPoint(mx,my))
 p.mouth=where
 if(pose.bite>.005){
   ellipse(c,mx,my,14,2+pose.bite*8,'#57200f')
   ellipse(c,mx,my+3*pose.bite,8,pose.bite*3.8,'#e3755a')
 }
 eyes(c,i,max(blink,pose.close))
 if(pose.chew>0){
   c.save();c.globalCompositeOperation='lighter';c.globalAlpha=.52*pose.chew
   for(const x of i?[1307,1434]:[969,1105])shade(c,x,i?516:528,29,23,'#fd3a65df')
   c.restore()
 }
 if(focus>.02) {
    c.save();c.globalAlpha=.34*focus;c.globalCompositeOperation='lighter'
    for(const x of i?[1307,1434]:[969,1105]) shade(c,x,i?514:527,29,21,'#ea3755d0')
    c.restore()
 }
 c.restore()
 if(i){bend(c,1399,556,.019*sin(time*3.2));tex('scarf')}
 else tex('pearl')
 c.restore()
}
function cat(c,tex,t,time,pet,pat,kittyY){
 const joy=ease(-1.2,.42,t),cx=1218+sin(time*2.3)*1.6
 c.save();c.translate(cx-1182,-10+joy*14)
 const size=.86+.14*pet+.07*joy
 c.translate(1182,773);c.scale(size,size);c.translate(-1182,-773)
 const sw=sin(time*3.6+pet*4)
 c.strokeStyle='#873511';c.lineWidth=16;c.lineCap='round'
 const tail=new Path2D()
 tail.moveTo(1169,762)
 tail.bezierCurveTo(1103,775,1116,735,1105+sw*14,729-14*sw-pet*18)
 c.stroke(tail);c.translate(-2,-3);c.lineWidth=7;c.strokeStyle='#ca6920';c.stroke(tail);c.translate(2,3)
 tex('paws')
 ellipse(c,1181,707,31,26,'#a24612')
 const rock=.14*sin(time*1.9)*(1-pet)+.08*pet*sin(time*6)+.24*joy
 c.save();c.translate(0,kittyY);bend(c,1182,688,rock)
 for(const dir of [-1,1]){
   c.save();c.translate(1182+dir*31,660);c.scale(dir,1)
   c.rotate(.06*sin(4*time)+.1*pat)
   const g=gradient(c,15,-20,42,['#ffac54','#b64e15','#632608'])
   c.fillStyle=g;c.beginPath();c.moveTo(-16,-5);c.quadraticCurveTo(32,-71,20,15);c.closePath();c.fill()
   ellipse(c,12,-7,7,14,'#7c2415',.32);c.restore()
 }
 tex('kitty')
 const open=(1-pet)*(1-joy)*(1-windowed(2.55,2.62,2.71,2.78,(time+.46)%3.32))
 for(const x of [1165,1202]){
    c.save();c.globalAlpha=open
    ellipse(c,x,663,8.8,6.6,'#441a0c')
    ellipse(c,x-2,661,2,2,'#ffe9cd');c.restore()
 }
 c.restore();c.restore()
}
function beat(t,i) {
 // Tiny differences in reaction time make it look like two people sharing a clock.
 const n=Math.max(0,Math.min(11,Math.floor(t/3))),a=t-3*n
 const drift=i*.052*cos(n*1.46)
 const pick=windowed(.0,.34,1.36+drift,2.14,a), lift=ease(.34,1.155+drift,a)
 const bite=windowed(.985+drift,1.15+drift,1.32+drift,1.47+drift,a)
 const close=windowed(1.08+drift,1.21+drift,1.54+drift,1.72+drift,a)
 const chew=windowed(1.24,1.43,1.87,2.16,a)
 const watch=windowed(1.65,2.2,2.56,2.98,a)
 const reach=windowed(0,.36,.5,1.03,a)
 return {n,a,pick,lift,chew,close,watch,bite,reach,drift}
}
window.drawToys=(c,tex,t,time,petAge,light,prepared)=>{
 const pet=windowed(0,.79,2.38,3.32,petAge)*(1-ease(-16.5,-15,t))
 const pat=pet*(.5+.5*sin(9*petAge-1.2))
 const kittyY=2*sin(time*3.7)-pet*8+pat*6
 const table=prepared*(1-ease(34.83,36.4,t))
 const stage=Math.max(-5,t-39.56)
 const pair=[0,1].map(i=>{
   const p=bodyMotion(i,t<0?-7:stage,time,pet,pat),e=beat(t,i)
   p.pose=e;p.dy+=e.reach*10-e.watch*6+e.chew*3*sin(18*e.a)
   p.lean+=p.dir*(e.reach*.09+e.chew*.034+e.bite*.035)
   p.dx+=p.dir*e.reach*3
   if(t<35) p.blink*=1-windowed(.15,.35,2.45,2.85,e.a)
   return p
 })
 c.save()
 c.translate(1198,748);c.scale(.664,.664);c.translate(-1218,-760)
 const base=c.getTransform().inverse()
 for(let {rest,move} of pair){
    shade(c,rest+move,765,215,29,'rgba(61,8,5,.77)')
    shade(c,rest+move,761,128,14,'rgba(44,3,1,.99)')
 }
 for(let p of pair)figure(c,tex,p,time,t,pet,pat,light,p.pose,base)
 grapeProps.draw(c,t,table)
 c.save()
 const catHop=sin(PI*table)
 c.translate(0,63*table-54*catHop)
 shade(c,1216,763,109,15,'#481108be')
 cat(c,tex,stage,time,pet,pat,kittyY+2*pair[0].pose.watch)
 c.restore()
 for(let p of pair){
   const {i,dir,rest,dx,dy,breath,mouth,pose}=p
   const meet=ease(35.87,37.83,t)
   const cx=rest+dx+dir*80,cy=605+dy
   let x=mix(cx+dir*(34+breath*3),1218-dir*19,meet)
   let y=mix(cy+20+breath*3,612-11*ease(38.3,40.2,t)+3*sin(time*2.1),meet)
   x=mix(x,1218-dir*(37-8*pat),pet)
   y=mix(y,628+kittyY,pet)-29*sin(PI*pet)-14*sin(PI*meet)
   const {n,a,pick,lift,bite,chew,drift}=pose
   const [fx,fy]=grapeProps.point(i,n)
   const gx=mix(fx,mouth.x,lift)+dir*41*sin(PI*lift)
   const gy=mix(fy,mouth.y,lift)-17*sin(PI*lift)
   const hx=gx+dir*(14+lift*6),hy=gy-6+lift*23
   x=mix(x,hx,pick);y=mix(y,hy,pick)-8*sin(PI*pick)
   arm(c,!i,cx,cy,x,y,dir,light)
   if(a>=.34&&a<1.405+drift){
      const z=1-ease(1.15+drift,1.405+drift,a)
      if(z>.015)drawFruit(c,gx,gy,20.6*z,.25+.45*lift)
   }
 }
 c.restore()
}
})()
