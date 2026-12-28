// Layered ridges and fireflies, generated locally at the viewport resolution.
const sky=document.querySelector('#sky'), ctx=sky.getContext('2d')
function landscape(){
 const w=sky.clientWidth,h=sky.clientHeight,d=Math.min(devicePixelRatio,2)
 sky.width=w*d;sky.height=h*d;ctx.scale(d,d)
 let seed=142
 const rand=()=> (seed=seed*16807%2147483647)/2147483647
 const gradient=ctx.createLinearGradient(0,0,0,h)
 ;['#071827','#0e3048','#236076','#38898b','#081b29'].forEach((color,i)=>gradient.addColorStop(i/4,color))
 ctx.fillStyle=gradient;ctx.fillRect(0,0,w,h)
 const light=(x,y,r,color)=>{
  const g=ctx.createRadialGradient(x,y,0,x,y,r);g.addColorStop(0,color);g.addColorStop(1,'transparent')
  ctx.fillStyle=g;ctx.fillRect(x-r,y-r,2*r,2*r)
 }
 light(w*.5,h*.6,h*.63,'#102c46ed')
 for(let i=0;i<w*.26;i++){
  const x=w*rand(),y=h*.76*rand(),r=.35+rand()**4*1.3
  if(r>1.4)light(x,y,7,'#83fcff77')
  ctx.fillStyle='rgba(202,252,255,'+(.2+rand()*.65)+')';ctx.beginPath();ctx.arc(x,y,r,0,7);ctx.fill()
 }
 for(let j=0;j<6;j++){
  ctx.fillStyle=['#256176','#1b5063','#153e51','#102f42','#0b2435','#081b29'][j]
  const ridge=x=>h*(.71+j*.061-(.32-.02*j)*Math.pow(Math.abs(2*x/w-1),1.3)+.047*Math.sin(x/97+j*2)+.014*Math.sin(x/31+j)+.005*Math.sin(x/8+j))
  ctx.beginPath();ctx.moveTo(0,h)
  for(let x=0;x<=w+2;x+=2)ctx.lineTo(x,ridge(x)-rand()*3)
  ctx.lineTo(w,h);ctx.fill()
  if(j>=2)for(let x=0;x<w;x+=1+rand()*4){
   const y=ridge(x)+5,s=6+(rand()**3+.18)*j**2*(.6+3*Math.abs(2*x/w-1))
   ctx.beginPath();ctx.moveTo(x,y-s)
   for(let k=1;k<=12;k++)ctx.lineTo(x-s*k*(.01+rand()*.008),y-s+k*s/12)
   for(let k=12;k>0;k--)ctx.lineTo(x+s*k*(.01+rand()*.008),y-s+k*s/12)
   ctx.fill()
  }
 }
 for(let n=0;n<w/16;n++){
  const x=rand()*w,y=h*(.4+rand()*.57)
  if(Math.abs(x-w/2)<Math.min(310,w*.34))continue
  light(x,y,7+rand()*12,'#ffdb7a77');light(x,y,2+rand()*3,'#fff4ad')
 }
 const fade=ctx.createLinearGradient(0,h*.84,0,h);fade.addColorStop(0,'#081b2900');fade.addColorStop(1,'#081b29')
 ctx.fillStyle=fade;ctx.fillRect(0,0,w,h)
}
new ResizeObserver(landscape).observe(sky)
