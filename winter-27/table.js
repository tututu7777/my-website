// The fruit in each hand starts at the exact position it occupied in the glass.
(() => {
const {sin,cos,PI,max,min}=Math
const sat=x=>min(1,max(0,x))
function ease(a,b,x){const u=sat((x-a)/(b-a));return u*u*(3-2*u)}
const arc=(c,x,y,w,h)=>{c.beginPath();c.ellipse(x,y,w,h,0,0,2*PI)}
function oval(c,x,y,w,h,border,width=1) {
  arc(c,x,y,w,h)
  if(border){c.strokeStyle=border;c.lineWidth=width;c.stroke()}else c.fill()
}
function grad(c,x,y,u,v,...colors) {
 const g=c.createLinearGradient(x,y,u,v);colors.forEach((a,i)=>g.addColorStop(i/(colors.length-1),a));return g
}
const pile=[[1,-19],[-19,2],[21,1],[-43,20],[0,24],[44,21],[-61,1],[60,-1],[-37,43],[2,49],[36,44],[3,6]]
const center=i=>i?1355:1081
function point(i,n){const [dx,dy]=pile[n];return [center(i)+(i?-1:1)*dx,630+dy]}
function board(c){
  c.save();c.translate(1218,710)
  c.fillStyle='#4a100d42';oval(c,0,86,337,20)
  for(let d of [-1,1]){
    c.save();c.translate(d*241,3);c.rotate(-d*.085)
    c.fillStyle=grad(c,-20,0,20,0,'#6a2614','#c2713d','#723018','#411110')
    c.beginPath();c.roundRect(-20,0,40,91,11);c.fill()
    for(let y of [44,78]){c.fillStyle='#f1b457';c.fillRect(-20,y,40,3)}
    c.restore()
  }
  const rim=grad(c,-304,0,305,0,'#50210e','#d38140','#8b391b','#58200f','#9f4222','#ca7135','#68290c')
  c.fillStyle=rim;c.beginPath();c.ellipse(0,20,315,38,0,0,PI);c.lineTo(-315,0);c.lineTo(315,0);c.fill()
  c.lineWidth=2;c.strokeStyle='#f9c17f';c.beginPath();c.ellipse(0,14,315,38,0,.03,PI-.03);c.stroke()
  c.fillStyle=grad(c,0,-40,0,40,'#8d3c18','#eb9e53','#c57136','#eb9850')
  oval(c,0,0,315,38);oval(c,0,0,315,38,'#ffde97',3)
  for(let i=0;i<15;i++)oval(c,0,0,276-i*9,34-i*2,'#68200a21')
  c.fillStyle='#fbd47e'
  for(let i=-8;i<=8;i++)oval(c,i*34,28+38*Math.sqrt(1-(i*34/315)**2)-3,2.2,2.2)
  c.restore()
}
function bowl(c,i,t,frame){
 c.save();c.translate(center(i),630)
 c.fillStyle='#6124137a';oval(c,0,83,86,9)
 c.fillStyle=grad(c,-58,0,58,0,'#fff9cfb0','#fff2c925','#fffde5b0','#ffe88d66')
 oval(c,0,78,50,9);oval(c,0,78,50,9,'#ffedb3',2.7)
 c.fillStyle='#7030059e';oval(c,0,23,90,25)
 oval(c,0,23,90,25,'#fff9de',3.5)
 const glass=new Path2D('M-90 23 C-86 97 86 97 90 23 Q0 65 -90 23Z')
 c.fillStyle='#ffddb642';c.fill(glass)
 for(let n=11;n>=0;n--){
   if(t>=n*3+.34)continue
   const [x,y]=point(i,n)
   const sparkle=(1-ease(0,.37,Math.abs(t-3*n)))
   drawFruit(c,x-center(i),y-630,20.6,sparkle*.56)
 }
 c.fillStyle=grad(c,-90,0,90,0,'#fff8d099','#faffff52','#ffe59021','#ffe8c10d','#f1e39b30','#fffdf6a6')
 c.fill(glass)
 c.strokeStyle='#ffe0a7';c.lineWidth=2;c.stroke(glass)
 c.beginPath();c.ellipse(0,23,90,21,0,0,PI);c.strokeStyle='#fff9e1';c.lineWidth=3.7;c.stroke()
 c.beginPath();c.moveTo(-76,38);c.quadraticCurveTo(-66,59,-41,62);c.lineCap='round';c.strokeStyle='#fffce5ac';c.lineWidth=6;c.stroke()
 c.strokeStyle='#fffbd8a6';c.lineWidth=2;c.beginPath();c.moveTo(56,48);c.lineTo(41,60);c.stroke()
 c.restore()
}
window.grapeProps={point,draw(c,t,p){
 if(p<=0)return
 c.save();c.translate(0,340*(1-p)-sin(PI*p)*21);c.globalAlpha=p
 board(c);bowl(c,0,t);bowl(c,1,t);c.restore()
}}
})()
