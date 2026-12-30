const fs=require('fs'), sharp=require('sharp'), {chromium}=require('playwright-core')
const data=(p,t='image/png')=>'data:'+t+';base64,'+fs.readFileSync(p).toString('base64')
;(async()=>{
const dir='../Screenshots_2026-09-16/', shots=['01','03','05','08'].map(n=>data(dir+fs.readdirSync(dir).find(f=>f.startsWith(n))))
const font=data(require.resolve('@fontsource-variable/rubik/files/rubik-hebrew-wght-normal.woff2'),'font/woff2')
const b=await chromium.launch({channel:'msedge',headless:true})
try{
for(const [folder,W,H] of [['Apple',1320,2868],['GooglePlay',1080,1920]]){
fs.mkdirSync(folder,{recursive:true})
const p=await b.newPage({viewport:{width:W*4,height:H}})
await p.setContent('<style>@font-face{font-family:R;src:url('+font+')}body{margin:0}</style><canvas></canvas>')
const raw=await p.evaluate(async({shots,W,H})=>{
await document.fonts.load('900 100px R','אותיות')
let imgs=await Promise.all(shots.map(async s=>{let i=new Image;i.src=s;await i.decode();return i}))
let canvas=document.querySelector('canvas');canvas.width=W*4;canvas.height=H
let c=canvas.getContext('2d'),h=H*1000/W;c.scale(W/1000,W/1000);c.imageSmoothingQuality='high'
let g=c.createLinearGradient(0,0,4000,0)
;['#12cbd1','#0887d6','#2644b7','#6826ae','#bd398f'].forEach((v,i)=>g.addColorStop(i/4,v))
c.fillStyle=g;c.fillRect(0,0,4000,h)
function glow(x,y,r,color){let a=c.createRadialGradient(x,y,0,x,y,r);a.addColorStop(0,color);a.addColorStop(1,'transparent');c.fillStyle=a;c.fillRect(x-r,y-r,2*r,2*r)}
for(let j=0;j<4;j++)glow(500+j*1000,h*.53,910,'#92ffffaa')
c.save();c.translate(500,h*.57);c.fillStyle='#fff3'
for(let i=0;i<28;i++){c.rotate(Math.PI/14);c.beginPath();c.moveTo(0,0);c.lineTo(-100,-1900);c.lineTo(100,-1900);c.fill()}c.restore()
let seed=88,rand=()=> (seed=seed*16807%2147483647)/2147483647
function star(x,y,r){c.save();c.translate(x,y);c.scale(r,r);c.fillStyle='#fff8c6';c.fill(new Path2D('M0 -1 Q.09 -.09 .78 0 Q.09 .09 0 1 Q-.09 .09 -.78 0 Q-.09 -.09 0 -1'));c.restore()}
for(let i=0;i<245;i++)star(rand()*4000,rand()*h,rand()**4*28+3)
function label(s,x,y,size,max=910,col='#fffcec'){
c.save();c.translate(x,y);c.direction='rtl';c.textAlign='center';c.textBaseline='middle';c.font='900 '+size+'px R,Arial';c.lineJoin='round';c.lineWidth=size*.124;c.strokeStyle='#12205e';c.fillStyle=col
c.shadowColor='#13104988';c.shadowBlur=16;c.shadowOffsetY=15;c.strokeText(s,0,0,max);c.shadowColor='transparent';c.strokeText(s,0,6,max);c.fillText(s,0,0,max);c.restore()}
function frame(i,x,y,w,a=0,crop=[0,0,1200,1920],r=85,border=17){
let t=w*crop[3]/crop[2];c.save();c.translate(x,y);c.rotate(a);c.beginPath();c.roundRect(-w/2,-t/2,w,t,r)
c.shadowColor='#130d54aa';c.shadowBlur=44;c.shadowOffsetY=32;c.fillStyle='#172265';c.fill();c.shadowColor='transparent'
for(let [d,v] of [[border+10,'#18215a'],[border,'#fffce8']]){c.lineWidth=d*2;c.strokeStyle=v;c.stroke()}
c.clip();c.drawImage(imgs[i],...crop,-w/2,-t/2,w,t);c.restore()}
let extra=h-1778
label('1,000+ שלבים',500,h*.084,89,790,'#ffe05a')
label('כמה מילים',500,h*.196,157)
label('תמצאו?',500,h*.293,180,900,'#ffe05a')
frame(0,500,h*.592,821,0,[253,383,644,644],411,19)
star(108,h*.48,62);star(883,h*.697,50)
label('אותיות',500,h*.876,166)
let w=821+extra*.12
frame(1,1510,h*.686,w,-.115)
label('מחברים',1500,h*.109,157)
label('אותיות',1500,h*.207,171,910,'#ffe05a')
frame(2,2500,h*.316,w,.085)
label('מה המילה',2500,h*.768,143)
label('החסרה?',2500,h*.867,171,910,'#ffe05a')
frame(3,3500,h*.663,w,0)
label('עוד שלב',3500,h*.105,156)
label('הושלם!',3500,h*.201,167,910,'#ffe05a')
frame(3,3500,h*.671,885,0,[197,963,806,340],57,10)
for(let row=0;row<2;row++)for(let x=-100;x<4200;x+=110){
let y=h+112+40*Math.sin(x/170)+row*70
let a=c.createLinearGradient(0,y-188,0,y);a.addColorStop(0,row?'#d1faff':'#98e3ff');a.addColorStop(1,row?'#508df4':'#5452bf');c.fillStyle=a;c.beginPath();c.arc(x,y,145+rand()*43,0,7);c.fill()}
return canvas.toDataURL().split(',')[1]
},{shots,W,H})
let buf=Buffer.from(raw,'base64')
await sharp(buf).resize(1440).jpeg({quality:92}).toFile(folder+'.jpg')
for(let i=0;i<4;i++)await sharp(buf).extract({left:i*W,top:0,width:W,height:H}).removeAlpha().png().toFile(folder+'/0'+(i+1)+'.png')
await p.close()
}
}finally{await b.close()}
})()

