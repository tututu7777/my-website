/* Twelve wishes. Positions are sampled from the same clock as the bells.
   No frame state is carried across scrubbing, replays or background tabs. */
(() => {
  'use strict';
  const {PI,sin,cos,min,max,exp,hypot} = Math, tau=2*PI;
  const clamp=u=>max(0,min(1,u));
  const ease=u=>{u=clamp(u);return u*u*(3-2*u)};
  const sky=[[0,1175,179,226,0,20],[.45,1480,183,138,1,26],[1,887,201,127,1,12]];
  let seed=1807;
  const rnd=()=>((seed=seed*16807%2147483647)/2147483647);
  const dust=Array.from({length:640},()=>[rnd(),rnd(),rnd(),rnd(),rnd()]);
  const heart=new Path2D('M0 12 C-4 8 -14 2 -14 -5 C-14 -13 -5 -16 0 -8 C5 -16 14 -13 14 -5 C14 2 4 8 0 12Z');
  function sprite(pink,star=false) {
    const e=document.createElement('canvas');e.width=e.height=128;
    const g=e.getContext('2d');g.translate(64,64);
    const l=g.createRadialGradient(0,0,0,0,0,64);
    l.addColorStop(0,pink?'#ffd2b3':'#fff6c3');
    l.addColorStop(.17,pink?'#ff707a9b':'#ffb135a4');
    l.addColorStop(.5,pink?'#ff284125':'#ff89001d');
    l.addColorStop(1,'#ff520000');
    g.fillStyle=l;g.fillRect(-64,-64,128,128);
    if(star) {
      g.fillStyle='#fff5cf';
      for(let i=0;i<4;i++){
        g.rotate(PI/2);
        g.beginPath();g.moveTo(-10,0);g.quadraticCurveTo(-2,-3,0,i%2?-60:-48);
        g.quadraticCurveTo(2,-3,10,0);g.fill();
      }
    }
    return e;
  }
  const gold=sprite(false),rose=sprite(true),diamond=sprite(false,true);
  function light(c,s,x,y,d,a=1){
    if(a<=.006||d<=0)return;
    c.globalAlpha=clamp(a);c.drawImage(s,x-d/2,y-d/2,d,d);
  }
  // Even spacing along the Bézier contour keeps the corner stars separate.
  const outline=[];
  function segment(a,b,c,d) {
    for(let i=0;i<180;i++){
      const t=i/180,u=1-t;
      const [x,y]=a.map((p,j)=>u*u*u*p+3*t*u*u*b[j]+3*t*t*u*c[j]+t*t*t*d[j]);
      const prev=outline[outline.length-1];
      outline.push([x,y,prev?prev[2]+hypot(x-prev[0],y-prev[1]):0]);
    }
  }
  const cleft=[1195,135],end=[1195,347];
  segment(cleft,[1142,46],[1047,78],[1047,153]);
  segment([1047,153],[1047,218],[1125,296],end);
  segment(end,[1265,296],[1343,218],[1343,153]);
  segment([1343,153],[1343,78],[1248,46],cleft);
  function position(u) {
    const a=outline;
    const goal=clamp(u)*a[a.length-1][2];
    let lo=0,hi=a.length-1;
    while(hi-lo>1){const m=(hi+lo)>>1;if(a[m][2]<goal)lo=m;else hi=m}
    const p=a[lo],q=a[hi],f=(goal-p[2])/(q[2]-p[2]);
    return [p[0]+(q[0]-p[0])*f,p[1]+(q[1]-p[1])*f];
  }
  const stars=Array.from({length:12},(_,i)=>position((i+1)/12));
  const contour=Array.from({length:480},(_,i)=>position(i/479));
  // Each pair twists around a rising axis, fusing before it reaches the star.
  function twin(u,i,side){
    const [tx,ty]=stars[i],wind=Math.sin(i*2.85+.58);
    const h=1-(1-u)**1.28;
    const x=1186.5+(tx-1186.5)*ease(u)+45*sin(PI*u)*wind;
    const y=578+(ty-578)*h;
    const spread=1-ease(u/.8);
    return [x+side*104.5*spread*cos(2.21*PI*u),y+side*spread*(24*sin(2.21*PI*u)-2)];
  }
  function trail(c,u,path,side,pink,tail,boost=1){
    if(u<0||u>1+tail)return;
    const glow=pink?rose:gold;
    const [headX,headY]=path(clamp(u),side);
    const life=1-ease((u-1)/tail);
    c.lineWidth=1.8;c.lineCap='round';c.strokeStyle=pink?'#ffaba2':'#ffe7a4';
    let prev=[headX,headY];
    for(let i=1;i<=26;i++){
      const k=i/26,f=u-k*tail;
      if(f<0)break;
      if(f>1)continue;
      const p=path(f,side);
      c.globalAlpha=life*.79*(1-k)**1.6;
      c.beginPath();c.moveTo(...prev);c.lineTo(...p);c.stroke();
      light(c,glow,p[0],p[1],14*boost,life*.40*(1-k));
      prev=p;
    }
    for(let i=0;i<165;i++){
      const [a,b,d,h,m]=dust[i+(side+1)*99];
      const v=u-a*tail;
      if(v<0||v>1)continue;
      const [x,y]=path(v,side);
      const w=(.3+.7*h)*(1-a)**1.3;
      const fog=a*(22+15*m);
      light(c,i%14===1?diamond:glow,x+(b-.5)*fog,y+(d-.5)*fog,
        (i%14===1?13:3+6*m)*boost,life*w);
    }
    if(u<=1){
      light(c,glow,headX,headY,78*boost,.62);
      light(c,diamond,headX,headY,(29+4*sin(25*u))*boost,.95);
    }
  }
  function glowBurst(c,x,y,u,a){
    if(u<0||u>.95)return;
    const h=exp(-u*5);
    light(c,gold,x,y,130,a*h);
    light(c,diamond,x,y,92,.97*a*h);
    for(let k=0;k<47;k++){
      const [v,g,l,m,b]=dust[k];
      const r=(1-h)*(13+54*g);
      light(c,b>.86?diamond:gold,x+r*sin(v*tau),y+r*cos(v*tau)+16*u*u,
        b>.86?13:3+5*m,a*(1-u)**2*(.6+l));
    }
  }
  function trace(c,from,to,a,scale=1){
    if(to<=from||a<.001)return;
    c.globalAlpha=clamp(a);c.beginPath();
    c.moveTo(...position(from));
    for(let i=Math.ceil(from*479);i<to*479;i++)c.lineTo(...contour[i]);
    c.lineTo(...position(to));
    c.strokeStyle='#ffcf7e';c.lineWidth=scale;c.stroke();
  }
  window.drawVine=(c,t,tm=t)=>{
    if(t<0||t>=39)return;
    if(t<5.65)window.drawFireworks(c,t,[],true,sky);
    c.save();c.globalCompositeOperation='lighter';
    if(t<1.3){
      const flash=exp(-5.6*t);
      light(c,gold,1175,179,896,.76*flash);
      light(c,diamond,1175,179,266,flash);
    }
    const fade=1-ease((t-36.98)/1.24);
    const pulse=ease((t-35.68)/.29)*(1-ease((t-36.6)/.6));
    const draw=ease((t-35.68)/.88);
    const elapsed=max(0,t-37);
    const lit=clamp((Math.floor((t-2.65)/3)+1)/12);
    if(lit>0){
      const count=Math.round(lit*12),last=2.65+3*(count-1);
      const start=(1-ease((t-35.65)/.35))/12;
      const end=lit-(1-ease((t-last)/.32))/12;
      trace(c,start,end,.43*fade,1.05);
      trace(c,0,draw,.98*fade,2);
      if(draw>0&&draw<1)light(c,diamond,...position(draw),55,1);
      for(let i=0;i<contour.length;i++){
        const f=i/479;
        if((f<start||f>end)&&f>draw)continue;
        const [v,g,h,j,k]=dust[i];
        const [px,py]=contour[i],q=(.5+.5*sin(tm*(1.9+v*1.6)+tau*h))**2;
        const x=px+(v-.5)*(7+10*j)+elapsed*(55*(v-.5)+(px-1195)*.18);
        const y=py+(g-.5)*(7+10*j)+elapsed*(42*j-50)+elapsed*elapsed*42;
        const b=(.34+.66*q)*(.31+.44*(f<=draw)+.18*pulse)*clamp((39-t)*(.73+j));
        light(c,k>.96?diamond:gold,x,y,(k>.96?14:3+5*j)*(1+.34*pulse),b);
      }
      for(let i=0;i<count;i++){
        const [x,y]=stars[i],age=t-(i*3+2.65);
        const spark=(.5+.5*sin(tm*2.28+i*2.2))**4;
        const diameter=25+14*spark+19*pulse+32*exp(-age*8);
        light(c,gold,x,y,diameter*2.5,fade*(.43+.17*spark));
        if(i<11)light(c,diamond,x,y,diameter,fade);
        else {
          const s=1+.25*sin(PI*clamp(age/.32))+.12*sin(10*age);
          c.save();c.translate(x,y);c.scale(s,s);
          c.globalAlpha=fade;c.fillStyle='#ffbe4b';c.fill(heart);
          c.lineWidth=1.6;c.strokeStyle='#fff5d2';c.stroke(heart);
          light(c,diamond,-6,-7,20,fade*.88);c.restore();
        }
        glowBurst(c,x,y,age,fade);
      }
    }
    for(let i=0;i<12;i++){
      const u=(t-i*3-1.5)/1.15;
      if(u<0||u>1.43)continue;
      const path=(q,s)=>twin(q,i,s);
      trail(c,u,path,-1,true,.43);
      trail(c,u,path,1,false,.43);
    }
    const launch=(t-36.5)/.5;
    trail(c,launch,u=>[1195-194*u,135+51*u-63*sin(PI*u)],0,false,.54,1.5);
    c.restore();
  };
})();
