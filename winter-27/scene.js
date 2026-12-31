(function(){
'use strict'
const W=1672,H=941,TAU=Math.PI*2,{min,max,sin,cos,exp,sqrt,pow,PI}=Math
const wish='祝我们平安、开心、越来越好'
const sat=x=>max(0,min(1,x)),ease=(a,b,x)=>{const u=sat((x-a)/(b-a));return u*u*(3-2*u)}
const gate=(a,b,c,d,t)=>ease(a,b,t)*(1-ease(c,d,t))
let seed=20270101
const rand=()=>((seed=seed*16807%2147483647)/2147483647)
const dust=Array.from({length:410},()=>[rand(),rand(),rand(),rand(),rand()])
const bursts=[0,.52,1.35,1.85,2.6,3.18,3.75,3.86,4.63,5.1,5.6,6.12,6.58,7.24,7.36,8,8.77,9.35,9.48,9.8,10.7,11.7,12.6]
function sprite(center,middle,end,hot=false){
 const el=document.createElement('canvas');el.width=el.height=176;const g=el.getContext('2d')
 g.translate(88,88)
 const grad=g.createRadialGradient(0,0,0,0,0,88)
 grad.addColorStop(0,center);grad.addColorStop(hot?.21:.45,middle);grad.addColorStop(1,end)
 g.fillStyle=grad;g.fillRect(-88,-88,176,176)
 if(hot){
    g.fillStyle='#fffae6'
    for(let i=0;i<4;i++){
       g.beginPath();g.moveTo(-13,0);g.quadraticCurveTo(-3,-3,0,i%2?-56:-80)
       g.quadraticCurveTo(3,-3,13,0);g.fill();g.rotate(PI/2)
    }
 }
 return el
}
const star=sprite('#fffcea','#ffab42a8','#ff5a0000',true)
const snow=sprite('#fffdf9','#fff3ddbf','#fff2d000')
const glow=sprite('#fff3ab','#ff993687','#ff780000')
const heartShape=new Path2D('M0 26 C-9 19 -32 4 -29 -11 C-25 -29 -6 -25 0 -15 C7 -26 26 -29 29 -11 C33 5 10 19 0 26Z')
function rounded(c,x,y,w,h,r){c.beginPath();c.roundRect(x,y,w,h,r)}
const paw=new Path2D('M-16 13 C-18 6 -11 2 -8 -3 Q0 -13 8 -3 C11 2 18 6 16 13 C13 22 6 15 0 16 C-5 16 -13 22 -16 13Z')
function button(c,caption,z=0){
 const w=caption.length>4?327:291
 c.save();c.translate(1450,840);c.scale(1-.056*z,1-.056*z)
 rounded(c,-w/2,-32,w,64,32)
 let r=c.createLinearGradient(0,-35,0,33)
 r.addColorStop(0,'#8d3235e8');r.addColorStop(.5,'#60101adf');r.addColorStop(1,'#640719e6')
 c.fillStyle=r;c.shadowColor='#30000883';c.shadowBlur=13;c.shadowOffsetY=7;c.fill()
 c.shadowBlur=0;c.shadowOffsetY=0;c.strokeStyle='#ffdb92';c.lineWidth=1.7;c.stroke()
 c.fillStyle='#ffedba'
 c.save();c.translate(-w/2+63,0)
 if(caption==='准备葡萄'){
   for(const [x,y] of [[-7,-9],[7,-9],[-9,4],[8,4],[0,15]])drawFruit(c,x,y,7.6,.23)
 }else if(caption.length===4){
   c.fill(paw)
   for(let i of [-1,1])for(let j=0;j<2;j++){
     c.beginPath();c.ellipse(i*(7+j*10),j*9-12,5,6.9,i*(.17+j*.36),0,TAU);c.fill()
   }
 } else {
   c.beginPath();c.arc(0,0,14,-PI*.57,PI*1.1);c.lineWidth=2.6;c.stroke()
   c.beginPath();c.moveTo(-16,-12);c.lineTo(-17,0);c.lineTo(-6,-4);c.fill()
 }
 c.restore()
 c.fillStyle='#fff4db';c.textAlign='center';c.textBaseline='middle'
 c.font=(caption.length>4?'26':'31')+'px SnowSerif,serif'
 c.letterSpacing='5px';c.fillText(caption,38,1);c.restore()
}
function speaker(c,mode,time){
 c.save();c.translate(1596,65);c.strokeStyle='#ffdc84';c.lineWidth=1.6
 c.beginPath();c.arc(0,0,34,0,TAU);c.fillStyle='#440a1657';c.fill();c.stroke()
 c.fillStyle='#fff2ce';c.fill(new Path2D('M-18 -6 H-12 L-3 -13 Q0 -15 0 -12 L0 12 Q0 15 -3 13 L-12 6 H-18Z'))
 c.lineCap='round';c.strokeStyle='#ffefbd';c.lineWidth=3
 if(mode==='on'){
   for(let i=0;i<2;i++){
      c.beginPath();c.arc(0,0,9+7*i,-.72,.72);c.stroke()
   }
 }else{
   c.beginPath();c.moveTo(7,-5);c.lineTo(17,5);c.moveTo(17,-5);c.lineTo(7,5);c.stroke()
   if(mode==='init'||mode==='demo'){
     c.fillStyle='#fff2ce';c.font='24px SnowSerif,serif';c.letterSpacing='2px'
     c.textAlign='right';c.globalAlpha=.84+.16*sin(time*3);c.fillText(mode==='demo'?'点击播放':'轻触开启钟声',-53,9)
   }
 }
 c.restore()
}
window.SnowScene=(canvas,sky,parts)=>{
 const c=canvas.getContext('2d',{alpha:false,willReadFrequently:location.search.includes('export=1')})
 // Some in-app browsers have Canvas 2D but lack the newer roundRect method.
 if(!c.roundRect)c.roundRect=function(x,y,w,h,r){
    this.moveTo(x+r,y);this.arcTo(x+w,y,x+w,y+h,r)
    this.arcTo(x+w,y+h,x,y+h,r);this.arcTo(x,y+h,x,y,r)
    this.arcTo(x,y,x+w,y,r);this.closePath()
 }
 const wipe=document.createElement('canvas');wipe.width=660;wipe.height=220
 const brush=wipe.getContext('2d')
 const tex=(key)=>{const [x,y,w,h,l,t]=PARTS[key];c.drawImage(parts,x,y,w,h,l,t,w,h)}
 function stamp(s,x,y,d,a=1){
   if(a<=.001||d<=.001)return
   const old=c.globalAlpha;c.globalAlpha=old*sat(a);c.drawImage(s,x-d*.5,y-d*.5,d,d);c.globalAlpha=old
 }
 function atmosphere(t,tm,front){
   c.save();c.globalCompositeOperation='lighter'
   if(!front)for(let j=0;j<135;j++){
     const [x,y,a,q,k]=dust[j],sx=x*W,sy=y*652
     const sparkle=pow(.51+.49*sin(tm*(1+a*1.6)+q*TAU),3)
     const dim=sx<755?.44:1
     stamp(snow,sx,sy,2.5+4*q,dim*(.17+.7*sparkle))
     if(a>.8)stamp(star,sx,sy,(8+k*13)*sparkle,.72*dim*sparkle)
   }
   for(let j=front?295:135;j<(front?339:295);j++){
      const [x,y,a,q,k]=dust[j],size=front?6+a**5*16:2.6+a*5
      const sx=((x*1802+tm*(3+q*5))%1802)+sin(tm*.83+TAU*y)*19-55
      const sy=(y*1021+tm*(front?68+q*41:15+q*28))%1021-35
      const opacity=(front?.16:.41)*(.48+.47*sin(k*11+tm*1.48))*(sx<790?.66:1)
      stamp(j%8===0?glow:snow,sx,sy,size,opacity)
   }
   c.restore()
 }
 function meteor(t,x,y,dx,dy){
   if(t<0||t>1.66)return
   const u=t/1.66
   c.save();c.globalCompositeOperation='lighter';c.globalAlpha=gate(0,.21,.66,1,u)
   const sx=x+dx*u,sy=y+dy*u+46*u*u,ex=sx-dx*.48,ey=sy-(dy+92*u)*.48
   const g=c.createLinearGradient(sx,sy,ex,ey);g.addColorStop(0,'#fff3a6');g.addColorStop(1,'#ff630000')
   c.strokeStyle=g;c.lineWidth=1.75;c.beginPath();c.moveTo(sx,sy);c.quadraticCurveTo((ex+sx)*.5,(ey+sy)*.5-8,ex,ey);c.stroke()
   for(let i=0;i<154;i++){
     let [a,b,d,f]=dust[i],w=(a+t*.4)%1
     stamp(glow,sx+(ex-sx)*w,sy+(ey-sy)*w-4*sin(w*PI)+w*(b-.5)*19,d*5+2,(1-w)*f)
   }
   stamp(star,sx,sy,50);c.restore()
 }
 function love(x,y,life,scale){
    const a=gate(0,.23,.62,1,life);if(!a)return
    c.save();c.globalAlpha=a;c.translate(x+sin(life*5.1)*4,y-life*83)
    const z=(.5+.42*ease(0,.22,life)+.16*sin(life*PI*4))*scale
    c.scale(z,z);c.rotate(.13*sin(life*5))
    let g=c.createRadialGradient(-9,-12,0,4,0,29)
    g.addColorStop(0,'#fff6ce');g.addColorStop(.23,'#ff9e8e');g.addColorStop(1,'#ef394a')
    c.shadowBlur=18;c.shadowColor='#ff7586';c.fillStyle=g;c.fill(heartShape);c.lineWidth=2.1;c.strokeStyle='#fff5bd';c.stroke(heartShape)
    c.restore()
 }
 function afterglow(t,tm){
    if(t>=0&&t<2.25){
      c.save();c.globalCompositeOperation='lighter'
      for(let [a,b,d,h,k] of dust){
        let u=t-h*.25;if(u<0)continue
        let r=317+u*77+d*89*u
        const x=445+sin(a*TAU+u*.32)*r,y=425-cos(a*TAU+u*.32)*r-130*u+u*u*12
        stamp(k>.92?star:glow,x,y,k>.92?15:3+b*6,gate(0,.105,.34,1.2+b*.72,u)*(.56+k*.44))
      }
      c.restore()
    }
    // Each brush line is revealed under a moving, feathered light.
    const atMidnight=1-ease(5.72,6.36,t)
    for(let [name,start,duration] of [['zero',.53,.83],['greeting',.85,1.67],['pen',9.08,1.22]]){
       let p=ease(start,start+duration,t);if(!p)continue
       if(name==='zero'&&!atMidnight)continue
       const [x,y,w,h,l,top]=PARTS[name];c.save()
       let cw=(w+110)*p-55
       c.globalAlpha=ease(0,.18,p)
       if(name==='zero')c.globalAlpha*=atMidnight
       if(name==='pen')c.translate(1,30)
       const dy=7*(1-p)*(1-p)
       if(name==='greeting'){c.shadowBlur=14;c.shadowColor='#ffa6488a'}
       if(p<1){
         brush.clearRect(0,0,660,220)
         brush.drawImage(parts,x,y,w,h,0,0,w,h)
         brush.globalCompositeOperation='destination-in'
         const mask=brush.createLinearGradient(cw-55,0,cw+55,0)
         mask.addColorStop(0,'#fff');mask.addColorStop(1,'#fff0')
         brush.fillStyle=mask;brush.fillRect(0,0,w,h)
         brush.globalCompositeOperation='source-over'
         c.drawImage(wipe,0,0,w,h,l,top+dy,w,h)
       }else tex(name)
       if(name==='greeting'||name==='pen'){
         const yy=name==='pen'?629+10*sin(3*p*PI):359-57*sin(p*PI*1.17)
         stamp(star,l+cw,yy,53,sin(PI*p))
       }
       c.restore()
    }
    c.save();c.textAlign='center';c.textBaseline='middle'
    if(atMidnight>0){
      c.letterSpacing='2px';c.font='33px SnowSerif,serif'
      c.fillStyle='#fff2d6';c.shadowColor='#6b0c0b';c.shadowBlur=8
      for(let [line,y,beg] of [['听说吃下十二颗葡萄，',497,2.36],['就能拥有十二个月的好运。',558,3.55]]){
        const u=ease(beg,beg+1.24,t)
        if(u>0){c.globalAlpha=u*atMidnight;c.fillText(line,445,y+14*(1-u),657)}
      }
    }
    // The midnight clock dissolves into the year on the final keepsake.
    const year=ease(6.03,6.99,t),message=ease(6.24,7.72,t)
    if(year>0){
      c.globalAlpha=year;c.font='italic 53px SnowSerif,serif'
      c.letterSpacing='6px';c.fillStyle='#ffe8b3'
      c.fillText('2027',448,212+8*(1-year))
      for(const d of [-1,1]){
        const x=445+d*92
        const rule=c.createLinearGradient(x,0,x+d*83,0)
        rule.addColorStop(0,'#ffe3a9');rule.addColorStop(1,'#ffce7900')
        c.fillStyle=rule;c.fillRect(x,216,d*83*year,1.6)
        stamp(star,x,216,18,.84)
      }
    }
    if(message>0){
      c.globalAlpha=message;c.letterSpacing='3px'
      c.font='41px SnowSerif,serif';c.fillStyle='#fff0c9'
      c.shadowColor='#5b0017';c.shadowBlur=9
      c.fillText(wish,446,509+15*(1-message),650)
    }
    c.restore()
    // Sign with the same hand lettering as the opening, then draw the heart.
    const signed=ease(7.65,9.14,t)
    if(signed>0){
      const [x,y,w]=PARTS.names
      c.save();c.translate(445,587+10*(1-signed));c.scale(.88,.88)
      c.globalAlpha=signed
      c.drawImage(parts,x,y,w,68,-126,-34,w,68)
      stamp(star,125,-12,41,.4+.37*sin(tm*3))
      c.restore()
    }
    c.save();c.globalCompositeOperation='lighter'
    for(let [x,y,j]of [[151,394,1],[650,291,3],[697,373,2],[440,633,10.9]]) {
       const p=max(0,sin(tm*2.45+j*3))**12*(j>10?ease(10,11,t):ease(2,5.9,t))
       stamp(star,x,y,62*p,p*.95)
    }
    c.restore()
 }
 return function paint({t,tm,petAge=20,mode='on',extras=[],demo=false,prepAge=-100,clean=false}){
    const pad=canvas.padX||0, top=canvas.padY||0, dx=.56*pad
    c.setTransform(canvas.width/(W+2*pad),0,0,canvas.height/(H+2*top),0,0)
    c.translate(pad,top)
    c.imageSmoothingEnabled=true;c.imageSmoothingQuality='low'
    const ft=t-37
    const finale=ease(-1.85,3.3,ft),near=ease(-16,-3,t)
    const elapsed=demo?max(prepAge,tm-5):prepAge
    const prepared=max(ease(-15.3,-13.51,t),ease(0,1.37,elapsed))
    const table=prepared*(1-gate(-.02,.32,2.98,3.64,petAge))
    const dolly=1.025+.063*near-.088*finale+.003*(1+sin(tm*.47))
    let light=0
    if(ft>=0)for(let event of bursts)if(ft>=event)light+=exp(-(ft-event)*4.1)*(event===0?1:.55)
    for(let e of extras)if(ft>=e.t)light+=.35*exp(-(ft-e.t)*4)
    for(let e of [0,.45,1])if(t>=e)light+=(e===0?.95:.55)*exp(-(t-e)*4.1)
    // A single continuous shot. Far landscape and foreground have different
    // parallax factors. The watch and all controls stay pinned to the glass.
    c.save();c.translate(1160,680);c.scale(dolly,dolly);c.translate(-1160,-680)
    if(top>.01){
      const split=730,sy=sky.naturalHeight*split/H
      c.drawImage(sky,0,0,sky.naturalWidth,sy,0,-top,W,split+top+.6)
      c.drawImage(sky,0,sy,sky.naturalWidth,sky.naturalHeight-sy,0,split,W,H-split+top)
    }else c.drawImage(sky,-pad,0,W+2*pad,H)
    c.save();c.globalCompositeOperation='lighter'
    for(let [x,y] of [[138,810],[312,830],[572,818],[853,748],[1297,721],[1486,715],[237,905],[616,885],[1185,883],[1629,795]]){
       const f=.5+.5*sin(tm*2+.03*x)
       stamp(glow,x+(x/W*2-1)*pad,y+top*(y-730)/211,63+28*f,.14+.24*f)
    }
    c.restore();c.restore()
    const dusk=.23*gate(-5,-.45,.04,2.6,t)+.13*ease(-2.3,2.1,t)
    if(dusk){c.fillStyle='rgba(15,0,35,'+dusk+')';c.fillRect(-pad,-top,W+pad*2,H+top*2)}
    atmosphere(t,tm,false)
    const phase=tm%23
    meteor(phase-.34,1470,36,-473,72);meteor(phase-5.13,1585,158,-411,43)
    meteor(phase-14.32,987,48,-321,68)
    drawWishDial(c,t,tm,prepared)
    drawVine(c,t,tm)
    if(ft>=0)drawFireworks(c,ft,extras,true)
    if(light){
       c.save();c.globalCompositeOperation='lighter';stamp(glow,1190,178,1470,.26*light)
       stamp(glow,1170,775,695,.23*light);c.restore()
    }
    c.save();c.translate(1190,740+4*finale)
    const scale=1+(dolly-1.025)*1.48-.11*finale
    c.scale(scale,scale);c.translate(-1190,-740)
    drawToys(c,tex,t,tm,petAge,light,table)
    if(light){c.save();c.globalCompositeOperation='lighter';stamp(glow,1142,470,594,.22*light);c.restore()}
    love(1198,645,(petAge-.68)/1.65,.68)
    love(1221,631,(petAge-1.34)/1.52,.39)
    c.restore()
    atmosphere(t,tm,true)
    if(ft>=0)afterglow(ft,tm)
    c.save();c.translate(-dx,0)
    c.save();c.globalAlpha=1-ease(6.74,7.86,ft);tex('names')
    c.save();c.globalCompositeOperation='lighter';stamp(star,294,38,43,.43+.4*sin(tm*3))
    c.restore();c.restore()
    c.translate(2*dx,0);if(!clean)speaker(c,mode,tm)
    if(t< -15){c.save();c.globalAlpha=1-ease(-15.6,-15,t);button(c,'摸摸小猫',gate(-.04,.06,.11,.33,petAge));c.restore()}
    if(t< -15&&elapsed<.54){
       c.save();c.translate(-310,0);c.globalAlpha=(1-ease(-15.6,-15,t))*(1-ease(.04,.54,elapsed))
       button(c,'准备葡萄',gate(-.04,.06,.11,.33,elapsed));c.restore()
    }
    if(t>52){c.save();c.globalAlpha=ease(52,53.3,t);button(c,'再陪我数一次');c.restore()}
    // Visible contact feedback for the touch in the demonstration.
    if(demo&&petAge>-.16&&petAge<.66){
      let u=(petAge+.16)/.82
      c.save();c.globalAlpha=sin(u*PI);c.strokeStyle='#fff6d8';c.lineWidth=2.3*(1-u)
      c.beginPath();c.arc(1367,839,6+46*u,0,TAU);c.stroke()
      stamp(glow,1367,839,68,.68);c.restore()
    }
    c.restore()
 }
}
window.SnowScene.wish=wish
})()
