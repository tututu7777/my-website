/* The firework clock is independent of frame rate. The video exporter, a newly
   opened tab and a tab returning from sleep see the same shells in the air. */
(() => {
  'use strict';
  const TAU = Math.PI * 2, {sin, cos, exp, sqrt, min, max} = Math;
  const GOLD = 0, ROSE = 1, HEART = 2, PEACH = 3;
  // Seconds after midnight, center of burst, nominal radius, shell, seed
  const show = [
    [0,   1001,186,216,GOLD, 20],
    [.52, 1399,195,154,ROSE, 26],
    [1.35, 799,147,110,PEACH, 4],
    [1.85,1204,172, 55,HEART,32],
    [2.60, 960,144,194,GOLD, 43],
    [3.18,1410,203,140,ROSE, 15],
    [3.75, 800,174, 92,ROSE, 1],
    [3.86,1541,311, 70,PEACH,10],
    [4.63,1371,113,134,GOLD, 13],
    [5.10, 912,210,157,ROSE, 22],
    [5.60,1208,188, 58,HEART,13],
    [6.12, 989,140,187,GOLD, 63],
    [6.58,1467,216,160,ROSE, 11],
    [7.24, 815,256, 92,PEACH, 8],
    [7.36,1329, 95, 79,PEACH,14],
    [8.00,1400,152,200,GOLD, 40],
    [8.77, 891,221,143,ROSE, 12],
    [9.35,1002,122,185,GOLD, 19],
    [9.48,1483,248,101,ROSE, 33],
    [9.80,1213,194, 74,HEART, 2],
    [10.7,1414,138,132,PEACH,21],
    [11.7, 941,199,158,GOLD, 37],
    [12.6,1306,196,118,ROSE, 25],
  ];
  const encore = [
    [0,1044,219,162,ROSE,51], [1.4,1392,172,182,GOLD,52],
    [3,866,184,128,PEACH,53], [4.55,1197,179,65,HEART,54],
    [5.9,986,160,161,GOLD,55], [6.8,1437,231,124,ROSE,56],
    [8.9,1142,161,164,PEACH,57], [10.4,1476,252,99,GOLD,58],
    [11.85,898,210,158,ROSE,59], [13.5,1257,165,135,PEACH,60],
  ];
  function random(seed) {
    let v = (seed ^ 0x768af95d) >>> 0;
    return () => (v = (Math.imul(v,1664525) + 1013904223) >>> 0) / 4294967296;
  }
  const sat = x => min(1,max(0,x));
  const smooth = x => (x=sat(x), x*x*(3-2*x));
  // Add the incandescent filaments at full resolution and soft light in a
  // separate lower resolution buffer. This keeps the number of draw calls
  // bounded even during a dense willow burst.
  function film(w,h,scale) {
    const canvas = document.createElement('canvas');
    canvas.width=w; canvas.height=h;
    const pen=canvas.getContext('2d',{alpha:false,willReadFrequently:true});
    const pixels=pen.createImageData(w,h);
    const rgb=pixels.data, word=new Uint32Array(rgb.buffer);
    return {rgb,w,h,scale,reset(){word.fill(0xff000000);},
      paint(ctx,x0,x1,y1) {
        const x = Math.floor(x0 / scale), width = Math.ceil(x1 / scale) - x;
        const height=Math.ceil(y1 / scale);
        pen.putImageData(pixels,0,0,x-3,0,width+6,height+3);
        ctx.drawImage(canvas,x,0,width,height,x*scale,0,width*scale,height*scale);
      }};
  }
  let core, haze;
  // Subpixel kernels prevent distant, glittering particles from jumping.
  function kernel(r, sigma, step, stride) {
    const lut=[];
    for(let fy=0;fy<step;fy++)for(let fx=0;fx<step;fx++){
      const table=[];
      for(let y=-r;y<=r;y++)for(let x=-r;x<=r;x++){
        let d=(x-fx/step)**2+(y-fy/step)**2;
        let w=exp(-d/(2*sigma*sigma));
        if(w>.025) table.push((y*stride+x)*4,w);
      }
      lut.push(table);
    }
    return lut;
  }
  const dot=kernel(2,.71,4,1680), diffuse=kernel(3,1.06,4,1680),
        bloom=kernel(2,.68,4,336), hazeSpot=kernel(3,1.06,4,336);
  function stamp(target,x,y,power,g,b,mask) {
    let ix=x|0, iy=y|0;
    if(ix<3 || iy<3 || ix>=target.w-3 || iy>=target.h-3) return;
    const f=mask[((x-ix)*4|0)+((y-iy)*4|0)*4],rgb=target.rgb;
    const base=(iy*target.w+ix)*4;
    for(let i=0;i<f.length;i+=2){
      const idx=(base+f[i])|0;
      const k=power*f[i+1];
      rgb[idx]+=k;rgb[idx+1]+=k*g;rgb[idx+2]+=k*b;
    }
  }
  // Procedural radial glare and lens diffraction around the brightest cores.
  function glowTexture(g,b,star) {
    const s=256,c=document.createElement('canvas');
    c.width=c.height=s;
    const pen=c.getContext('2d'), im=pen.createImageData(s,s);
    for(let y=0;y<s;y++)for(let x=0;x<s;x++){
      const ix=(s*y+x)*4;
      const a=(x+.5)/128-1,d=(y+.5)/128-1,r=sqrt(a*a+d*d);
      if(r>1)continue;
      let brightness=exp(-6*r)*(1-r*r);
      if(star) brightness+=
          (.94*exp(-130*min(Math.abs(a),Math.abs(d)))+
           .47*exp(-145*Math.abs(Math.abs(a)-Math.abs(d))))*(1-r)**3;
      im.data[ix]=255*brightness; im.data[ix+1]=g*brightness;
      im.data[ix+2]=b*brightness;im.data[ix+3]=255;
    }
    pen.putImageData(im,0,0);
    return c;
  }
  const flashTextures=[];
  function flash(ctx,x,y,r,a,type){
    if(a<=.025 || r<.5) return;
    if(!flashTextures.length)flashTextures.push(glowTexture(203,122,true),
        glowTexture(139,120,true),glowTexture(80,23,false),glowTexture(21,43,false));
    ctx.globalAlpha=min(1,a);
    ctx.drawImage(flashTextures[type],x-r,y-r,r*2,r*2);
  }
  const templates=new Map();
  // Sample projected ballistic trajectories once. Each trace is a burning
  // star with its own drag, life, speed, phase and trailing sparks.
  function pattern(seed,radius,kind) {
    const key=seed*100000+radius*10+kind;
    if(templates.has(key))return templates.get(key);
    const rand=random(seed), rays=[];
    const willow=kind===GOLD, ruby=kind===ROSE;
    const count=Math.round(20+radius*(willow ? .16:.24));
    const phase=rand()*TAU;
    for(let n=0;n<count;n++){
      const theta=phase+TAU*(n+rand()*.83)/count;
      const z=rand()*2-1;
      const ring=(n%3===0 ? 1 : sqrt(1-z*z));
      const length=radius*(.82+.29*rand())*(.2+.8*ring);
      const vx=cos(theta)*length,vy=sin(theta)*length;
      const drag=(willow?1.87:2.86)+rand()*.38;
      const gravity=(willow?132:77)*(.8+rand()*.35);
      const life=(willow?2.82:1.8)*(.66+.5*rand())*(.68+.32*min(1,radius/160));
      const trail=(willow?1.78:.95)*(.72+rand()*.56);
      const amp=(.47+rand()*.88)*(1+ring*.18);
      const particles=[];
      let age=.004+rand()*.005;
      while(age<life){
        const a=(1-exp(-drag*age)), dx=vx*a, dy=vy*a+gravity*(age-a/drag);
        const speed=Math.hypot(vx*drag*(1-a),vy*drag*(1-a)+gravity*a);
        const next=1.28/(speed+18);
        const flake=rand()<.22;
        particles.push(age,dx,dy,amp*(flake ? .64+rand()*1.5:.2+rand()*.35),
          rand()*TAU, (rand()-.5)*11, rand()*15, flake?1:0,
          1/(trail*(.7+.56*rand())));
        age+=next;
      }
      rays.push({vx,vy,amp,particles:new Float32Array(particles),life,trail,drag,gravity,
        phase:rand()*TAU,hot:rand()<(ruby ? .14:.29)});
    }
    if(templates.size>26)templates.delete(templates.keys().next().value);
    templates.set(key,rays);return rays;
  }
  function shell(ctx,x,y,t,radius,kind,seed) {
    const ruby=kind===ROSE, willow=kind===GOLD;
    const rays=pattern(seed,radius,kind);
    const light=willow?2:3;
    const sg=ruby ? .38:willow ? .73:.58, sb=ruby ? .31:willow ? .34:.33;
    const lifeScale=min(1,.46+radius/300);
    flash(ctx,x,y,216*lifeScale, .48*exp(-t*2.5),light);
    flash(ctx,x,y,155*lifeScale,1.3*exp(-t*3.1),ruby?1:0);
    flash(ctx,x,y,126*lifeScale,1.54*exp(-t*.93),0);
    for(const ray of rays){
      const {life,gravity,vx,vy,amp,drag,hot,particles}=ray;
      if(t>life+ray.trail*1.26) continue;
      const g=hot ? .76:sg,b=hot ? .4:sb;
      // Packed samples: age, x, y, intensity, phase, wind, gravity, glitter, inverse lifetime.
      const p=particles;
      for(let i=0;i<p.length;i+=9){
        const a=t-p[i];
        if(a<0)break;
        const progress=a*p[i+8];
        if(progress>=1)continue;
        const fade=1-progress*(.35+.65*progress);
        const burn=min(1,(1-p[i]/life)*3.2);
        let power=p[i+3]*burn*fade;
        let u=x+p[i+1],v=y+p[i+2];
        if(p[i+7]){
          power*=.75+.55*cos(a*24+p[i+4]);
          u+=p[i+5]*(a+.07);
          v+=p[i+6]*a*a+1.1*sin(p[i+4]);
        }
        else {
          power*=fade*(1.24+.86*cos(ray.phase));
          u+=p[i+5]*a*.26;v+=4*a*a;
        }
        if(v>612)power*=sat((711-v)/99);
        if(power<.035 || v<0)continue;
        stamp(core,u,v,291*power,g,b,dot);
        if(power>.38)stamp(haze,u/5,v/5,17*power,g*.61,b*.58,bloom);
      }
      if(t<=life){
        const a=1-exp(-drag*t),u=x+vx*a, v=y+vy*a+gravity*(t-a/drag);
        const lum=amp*min(1,(life-t)*5)*(.86+.3*cos(t*24+ray.phase))*sat((711-v)/99);
        stamp(core,u,v,305*lum,g+.16,b+.26,diffuse);
        stamp(haze,u/5,v/5,41*lum,g*.62,b*.73,hazeSpot);
        if(hot&&lum>1.25)flash(ctx,u,v,14,lum-.71,0);
      }
    }
  }
  function heart(ctx,x,y,t,r,seed) {
    const rand=random(seed), grow=1-exp(-5*t);
    const fade=smooth((3-t)*1.14), size=r*grow*(.92+.07*t);
    if(fade<=0)return;
    y+=13*t*t-19*t;
    flash(ctx,x,y,210,fade*.30,3);
    flash(ctx,x,y,90,1.3*exp(-7*t),1);
    for(let i=0;i<160;i++){
      const a=TAU*(i+rand()*.57)/160;
      const dx=sin(a)**3, dy=-(13*cos(a)-5*cos(2*a)-2*cos(3*a)-cos(4*a)+2)/17;
      const span=size*(.935+rand()*.13);
      const lum=fade*(.86+.49*cos(17*t+i*29));
      const tx=x+dx*span,ty=y+dy*span;
      stamp(core,tx,ty,312*lum,.59,.56,diffuse);
      stamp(haze,tx/5,ty/5,38*lum,.16,.22,hazeSpot);
      const f=rand();
      if(f<.14)flash(ctx,tx,ty,19,.83*lum,1);
      for(let j=0;j<8;j++){
        const k=rand();
        const l=(k-.35)*(.24+1.36*exp(-4*t));
        const fall=max(0,t-1.63)**2;
        const px=tx-size*dx*l+(rand()-.5)*5*k;
        const py=ty-size*dy*l+(rand()-.5)*6*k+32*fall*rand();
        stamp(core,px,py,185*lum*(1-k),.31,.38,dot);
      }
    }
  }
  function rocket(ctx,x,y,t,seed,first) {
    let travel=first?1:.78;
    const u=1+t/travel;
    if(u<0 || t>.48)return;
    const dx=110*sin(seed*7.47);
    const fade=first?1:.75;
    const rand=random(seed);
    const ay=634+30*sin(seed);
    const height=ay-y;
    function point(s) {
      const q=1-s;
      if(first)return [316*q*q*q+3*516*q*q*s+3*792*q*s*s+1001*s*s*s,
                      136*q*q*q+3*49*q*q*s+3*85*q*s*s+186*s*s*s];
      return [x+dx*q+4*sin(s*20)*q, y+height*(.58*q+.42*q*q)];
    }
    for(let i=0;i<220;i++){
      const d=i/550,z=u-d;
      if(z<0)break;
      if(z>1)continue;
      const [a,b]=point(z);
      const jitter=(.5-rand())*(1+13*d);
      const jx=first?0:jitter, jy=first?jitter:0;
      const amp=fade*(1-d*2.5)**2;
      stamp(core,a+jx,b+jy,amp*(first?239:30)+amp*rand()*155,.61,.16,dot);
      stamp(haze,a/5,b/5,amp*21,.37,.18,hazeSpot);
      if(rand()<.4)stamp(core,a+jx*5,b+jy*5+9*rand(),amp*222,.60,.23,dot);
    }
    if(u<1){
      const [a,b]=point(u);
      flash(ctx,a,b,first?97:45,fade,0);
      stamp(core,a,b,780*fade,.8,.5,diffuse);
    }
  }
  function render(ctx,t,entry,direct=false) {
    const [start,x,y,r,kind,seed]=entry,age=t-start;
    if(age < (direct?0:-1) || age>5) return;
    if(!direct&&age<.48)rocket(ctx,x,y,age,seed,seed===20&&start===0);
    if(age<0)return;
    if(kind===HEART) heart(ctx,x,y,age,r,seed);
    else shell(ctx,x,y,age,r,kind,seed);
  }
  window.drawFireworks=function(ctx,t,extras,skipFirstRocket=false,sequence=show) {
    if(!Number.isFinite(t) || t < -1)return;
    if(!core) {core=film(1680,945,1);haze=film(336,189,5);}
    core.reset();haze.reset();
    ctx.save();
    ctx.globalCompositeOperation='lighter';
    ctx.imageSmoothingEnabled=true;
    if(t<18)for(const s of sequence) render(ctx,t,s,skipFirstRocket&&s===sequence[0]);
    if(sequence===show&&t>=13.6){
      const time=t-14.6, phase=time-15*Math.floor(time/15);
      for(const s of encore){
        if(time>=0)render(ctx,phase,s);
        if(time>=15)render(ctx,phase+15,s);
        render(ctx,phase-15,s);
      }
    }
    let ext=false;
    if(extras)for(const e of extras.slice(-10)){
      if(t<e.t || t-e.t>4.6)continue;
      ext=true;
      const i=Math.abs(Math.floor(e.x*3+e.y*5+e.t*7))%8;
      render(ctx,t,[e.t,e.x,e.y,i===2?57:94,[ROSE,GOLD,HEART,PEACH][i%4],65+i],true);
    }
    ctx.globalAlpha=1;
    const left=ext?0:(t<.5?120:590);
    haze.paint(ctx,left,1675,ext?945:745);
    core.paint(ctx,left,1675,ext?945:745);
    ctx.restore();
  };
})();
