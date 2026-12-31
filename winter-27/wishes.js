(() => {
  'use strict';
  const TAU = 2*Math.PI, {sin,cos} = Math;
  const months = '一 二 三 四 五 六 七 八 九 十 十一 十二'.split(' ');
  const wishes = '平安喜乐 爱意满满 万事顺意 烦恼清零 心想事成 好运连连 永远漂亮 财运满满 健健康康 天天开心 所愿皆得 年年有我'.split(' ');
  function smooth(a,b,t) {
    const x = Math.min(1, Math.max(0,(t-a)/(b-a)));
    return x*x*(3-2*x);
  }
  function surface(paint) {
    const s = document.createElement('canvas');
    s.width = s.height = 320;
    const c = s.getContext('2d');
    c.translate(160,160);
    c.scale(100,100);
    paint(c);
    return s;
  }
  function grad(c,x,y,r,stops) {
    const g = c.createRadialGradient(x,y,0,x,y,r);
    for (const [p,color] of stops) g.addColorStop(p,color);
    return g;
  }
  function oval(c,x,y,w,h,fill,a=0) {
    c.beginPath();
    c.ellipse(x,y,w,h,a,0,TAU);
    c.fillStyle = fill;
    c.fill();
  }
  function stamp(c,s,x,y,r) {
    c.drawImage(s,x-r,y-r,2*r,2*r);
  }
  const halo = surface(c => {
    c.fillStyle = grad(c,0,0,1.6,[[0,'#fffbd4'],[.16,'#ffdf6fb3'],[.41,'#ffab2870'],[.69,'#ff8b231f'],[1,'#f8760000']]);
    c.fillRect(-1.6,-1.6,3.2,3.2);
  });
  const lightStar = surface(c => {
    stamp(c,halo,0,0,1.6);
    c.fillStyle = '#fff8ca';
    for (let i=0;i<4;i++) {
      c.beginPath();
      c.moveTo(-.3,0);
      c.quadraticCurveTo(-.045,-.09,0,-1.18);
      c.quadraticCurveTo(.045,-.09,.3,0);
      c.fill();
      c.rotate(TAU/4);
    }
  });

  // Model the waxy skin and translucent pulp once at high resolution.
  let seed = 116;
  const rand = () => (seed = seed*16807%2147483647)/2147483647;
  const berry = surface(c => {
    c.save();
    c.rotate(.12);
    c.shadowColor = '#310609af';
    c.shadowBlur = 24;
    c.shadowOffsetY = 14;
    oval(c,0,0,.92,1.04,'#7e8628');
    c.shadowBlur = c.shadowOffsetY = 0;
    c.clip();
    c.fillStyle = grad(c,-.32,-.42,1.53,[[0,'#f0faaf'],[.26,'#cced70'],[.52,'#add342'],[.75,'#78a320'],[.9,'#73951f'],[1,'#e1bd46']]);
    c.fillRect(-1,-1.1,2,2.2);
    // Backlight refracts toward the lower edge of the grape.
    c.fillStyle = grad(c,.25,.67,.96,[[0,'#ffef59c7'],[.54,'#ffe7543a'],[1,'#edc34600']]);
    c.fillRect(-1,-1.1,2,2.2);
    for (let j=0;j<2600;j++) {
      const x=rand()*2-1,y=rand()*2.2-1.1,h=.002+rand()**5*.013;
      oval(c,x,y,h,h*1.04,j%3?'#ffffee2a':'#76522322');
    }
    c.save();
    c.scale(.92,1.04);
    c.fillStyle = grad(c,0,0,1,[[0,'#ffffff00'],[.74,'#faf8ba00'],[.93,'#fbffc056'],[.987,'#ffef96cf'],[1,'#fffacf']]);
    c.fillRect(-1,-1,2,2);
    c.restore();
    c.save();
    c.translate(-.42,-.53);
    c.rotate(-.83);
    c.scale(1,.55);
    c.fillStyle = grad(c,0,0,.43,[[0,'#fff'],[.35,'#ffffedca'],[.66,'#feffe570'],[1,'#fffff400']]);
    c.fillRect(-.5,-.5,1,1);
    oval(c,-.03,-.04,.16,.071,'#ffffffe3');
    c.restore();
    oval(c,-.16,-.67,.038,.035,'#fffef3e0');
    c.lineCap='round';
    c.strokeStyle='#fffbd89e';c.lineWidth=.024;
    c.beginPath();c.ellipse(-.01,0,.86,.98,0,.15,1.05);c.stroke();
    c.restore();
    // A tiny woody stalk and catchlight at the shoulder.
    c.lineCap='round';
    for (const [width,color] of [[.093,'#8a6823'],[.05,'#cfb84f'],[.022,'#fbeb9a']]) {
      c.beginPath();c.moveTo(.12,-.98);
      c.quadraticCurveTo(.14,-1.12,.04,-1.23);
      c.strokeStyle=color;c.lineWidth=width;c.stroke();
    }
  });
  const shine = surface(c=>{
    c.rotate(.12);
    oval(c,0,0,.92,1.04,grad(c,-.36,-.48,1.53,[[0,'#ffffedec'],[.4,'#feffb144'],[.8,'#ffea3388'],[1,'#ffe7a4']]));
    c.lineWidth=.038;c.strokeStyle='#fff8c6';c.stroke();
  });
  window.drawFruit = function(c,x,y,r,light=0) {
    if (r<=0) return;
    c.save();
    const alpha = c.globalAlpha;
    if (light>0) {
      c.globalAlpha = alpha*light;
      stamp(c,halo,x,y,r*3.8);
      c.globalAlpha = alpha;
    }
    stamp(c,berry,x,y,1.6*r);
    if (light>0) {
      c.globalAlpha = alpha*light;
      stamp(c,shine,x,y,r*1.6);
      stamp(c,lightStar,x-r*.42,y-r*.55,r*.65);
    }
    c.restore();
  };

  const motes = Array.from({length:40},()=>[rand()*TAU,rand(),rand()]);
  function bead(c,i,t,tm,prepared,open) {
    const enter = smooth(0,1,prepared*12.7-i);
    if (!enter) return;
    const a = (i+1)*TAU/12, age = t-i*3;
    const gone = smooth(1.55,2.2,age);
    const live = smooth(0,.28,age)*(1-gone);
    const pulse = .5+.5*sin(4*tm+i*6.1);
    const radius = 317+18*(1-enter);
    c.save();
    c.translate(radius*sin(a),-radius*cos(a));
    c.globalAlpha *= enter;
    const r = (21+11*open)*(enter+.34*sin(Math.PI*enter));
    if (live>0) {
      const g=c.globalAlpha;
      c.globalAlpha*=live;
      stamp(c,halo,0,0,118+14*pulse);
      c.lineWidth=1.5;
      c.strokeStyle='#ffe998';
      for (const s of [54,63]) {
        c.beginPath();c.arc(0,0,s+2*pulse,0,TAU);c.stroke();
        c.globalAlpha*=.36;
      }
      c.globalAlpha=g;
    }
    if (gone<1) {
      c.save();
      c.rotate(.19*sin(i*2.73)+.035*sin(tm*2+i));
      window.drawFruit(c,0,0,r*(1+.35*live)*(1-gone),live*(.73+.26*pulse));
      c.restore();
    }
    if (age>=1.5) {
      const bloom = smooth(1.5,2.1,age);
      const h = bloom*(31+6*pulse)+64*sin(bloom*Math.PI);
      stamp(c,lightStar,0,0,h);
    }
    if (age>=0&&age<2.85) {
      const g = c.globalAlpha;
      for (const [angle,dist,k] of motes) {
        const f = smooth(1.48,2.43+.42*k,age);
        const th = angle+age*(1.3-dist);
        const d = (43+dist*20)*(1-gone)+(14+dist*85)*f;
        c.globalAlpha=g*(1-f)*(.5+.5*sin(k*20+7*tm))*smooth(0,.42,age);
        stamp(c,lightStar,d*cos(th),d*sin(th)-f*25,(5+9*k)*(1+f));
      }
    }
    c.restore();
  }

  function text(c,str,y,size,space,fill,weight=0) {
    c.font = size+'px SnowSerif, "Songti SC", "SimSun", serif';
    c.textAlign='center';c.textBaseline='middle';
    c.fillStyle=c.strokeStyle=fill;
    c.lineWidth=weight;c.lineJoin='round';
    for (let j=0;j<str.length;j++) {
      const x=(j-(str.length-1)/2)*(size+space);
      if (weight) c.strokeText(str[j],x,y);
      c.fillText(str[j],x,y);
    }
  }
  function prompt(c,t) {
    if (t< -14||t>=0) return;
    const first=t< -7;
    const f = first ? smooth(-14,-13.5,t)*(1-smooth(-7.5,-7,t)) :
      smooth(-7,-6.5,t)*(1-smooth(-.6,0,t));
    c.save();
    c.globalAlpha*=f;
    c.translate(445,829+10*(1-f));
    const line=first?'雪儿，准备好了吗？':'一起吃掉新一年的好运吧';
    c.save();
    c.scale(line.length*21+190,74);
    c.fillStyle = grad(c,0,0,1,[[0,'#38020cc9'],[.57,'#460414ab'],[1,'#4a061400']]);
    c.fillRect(-1,-1,2,2);
    c.restore();
    c.shadowBlur=6;c.shadowColor='#46000b';
    text(c,line,0,37,5,'#fff0be',1);
    for (const x of [-1,1]) stamp(c,lightStar,x*(line.length*21+18),0,15);
    c.restore();
  }
  function message(c,t,tm) {
    const i = Math.min(11,Math.floor(t/3)), age=t-i*3;
    const fade = i===11?1:1-smooth(2.62,3,age);
    const rise = smooth(0,.46,age);
    c.save();
    c.globalAlpha *= smooth(0,.33,age)*fade;
    c.translate(0,17*(1-rise)-9*(1-fade));
    const title = months[i]+'月';
    text(c,title,-126,48,9,'#ffe2a5',.85);
    for (const direction of [-1,1]) {
      c.save();c.scale(direction,1);
      const x=title.length*29+23;
      c.fillStyle='#f9cc7f';
      c.fillRect(x,-127,66,1.5);
      stamp(c,lightStar,x+77,-126,15);
      c.restore();
    }
    const gold = c.createLinearGradient(0,-46,0,57);
    gold.addColorStop(0,'#fff3c3');gold.addColorStop(.44,'#fffdf1');gold.addColorStop(1,'#ffd48a');
    c.save();
    const z=.91+.09*rise+.008*sin(tm*2);
    c.scale(z,z);
    c.shadowColor='#ff8b398c';c.shadowBlur=13;
    text(c,wishes[i],0,99,14,gold,1.8);
    c.restore();
    c.font='italic 44px Georgia, "Times New Roman", serif';
    c.fillStyle='#fff0bc';c.fillText(String(i+1).padStart(2,'0'),-49,131);
    c.fillStyle='#f3ca85';c.font='italic 34px Georgia, "Times New Roman", serif';
    c.fillText('12',50,133);
    c.lineWidth=1.4;c.strokeStyle='#f8d692';
    c.beginPath();c.moveTo(8,113);c.lineTo(-8,148);c.stroke();
    c.restore();
  }
  const veil=surface(c=>{
    c.fillStyle=grad(c,0,0,1.6,[[0,'#35000fb3'],[.73,'#46020f66'],[1,'#51000e00']]);
    c.fillRect(-1.6,-1.6,3.2,3.2);
  });
  window.drawWishDial = function(c,t,tm,prepared=0) {
    if (t>=37.6) return;
    const close=smooth(36.2,37.6,t),open=smooth(0,.7,t);
    c.save();
    c.imageSmoothingQuality='high';
    if(t<0) {
      window.drawClock(c,-t,tm);
      prompt(c,t);
    }
    c.translate(445,425-37*close);
    c.globalAlpha*=1-close;
    c.scale(1-.08*close,1-.08*close);
    if (t>=0) {
      window.drawGoldRing(c);
      c.save();
      c.globalAlpha*=open;
      stamp(c,veil,0,0,317);
      c.restore();
      // The last strike carries a flash across the face as the numerals vanish.
      if(t<.58) {
        c.save();
        c.scale(1,.52);
        c.globalAlpha*=.68*(1-smooth(0,.58,t));
        stamp(c,halo,0,0,160+220*open);
        stamp(c,lightStar,0,0,111+140*open);
        c.restore();
      }
      message(c,t,tm);
    }
    for (let i=0;i<12;i++) bead(c,i,t,tm,t>=-13.5?1:prepared,open);
    c.restore();
  };
})();
