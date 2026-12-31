'use strict';
const $ = s => document.querySelector(s);
const all = s => Array.from(document.querySelectorAll(s));
const menu = $('#menu');
function showMenu(open) {
  menu.setAttribute('aria-expanded',String(open));
  menu.textContent=open?'Close':'Menu';
  $('#nav').classList.toggle('open',open);
}
menu.addEventListener('click',()=>showMenu(menu.getAttribute('aria-expanded')!=='true'));
all('#nav a, .brand').forEach(a=>a.addEventListener('click',()=>showMenu(false)));
document.addEventListener('keydown',e=>{
  if(e.key==='Escape' && $('#nav').classList.contains('open')) {showMenu(false);menu.focus()}
});
all('[data-filter]').forEach(button=>button.addEventListener('click',()=>{
  const kind=button.dataset.filter;
  all('[data-filter]').forEach(b=>b.setAttribute('aria-pressed',String(b===button)));
  all('[data-kind]').forEach(a=>a.hidden=kind!=='All' && a.dataset.kind!==kind);
  $('.featured').hidden=!$('.featured article:not([hidden])');
  $('.list').hidden=!$('.list article:not([hidden])');
  $('.extra').hidden=kind!=='All';
  $('#count').textContent=all('[data-kind]:not([hidden])').length+' projects shown';
}));
const dialog=$('#viewer');
const openOriginal=document.createElement('a');
openOriginal.target='_blank';
openOriginal.rel='noopener noreferrer';
openOriginal.textContent='Full size ↗';
$('#close').before(openOriginal);
let slides=[],current=0;
function selectSlide(n) {
  current=(n+slides.length)%slides.length;
  const item=slides[current];
  $('#full').src=item.href;
  openOriginal.href=item.href;
  $('#full').alt=item.dataset.caption;
  $('#caption').textContent=item.dataset.caption;
  $('#position').textContent=(current+1)+' / '+slides.length;
  $('#next').hidden=$('#prev').hidden=slides.length===1;
}
all('[data-gallery]').forEach(a=>a.addEventListener('click',e=>{
  if(e.metaKey||e.ctrlKey||e.shiftKey||!dialog.showModal)return;
  e.preventDefault();
  slides=all('[data-gallery]').filter(x=>x.dataset.gallery===a.dataset.gallery&&!x.closest('[hidden]'));
  selectSlide(slides.indexOf(a));
  dialog.showModal();
}));
$('#next').onclick=()=>selectSlide(current+1);
$('#prev').onclick=()=>selectSlide(current-1);
$('#close').onclick=()=>dialog.close();
dialog.addEventListener('keydown',e=>{
  if(e.key==='ArrowLeft')selectSlide(current-1);
  if(e.key==='ArrowRight')selectSlide(current+1);
});
dialog.addEventListener('click',e=>{
  const r=dialog.getBoundingClientRect();
  if(e.clientX<r.left||e.clientX>r.right||e.clientY<r.top||e.clientY>r.bottom)dialog.close();
});

// Draw a projected surface from back to front. The front rows occlude the rear mesh.
const canvas=$('canvas'),ctx=canvas.getContext('2d');
const {sin,cos,exp,hypot,PI}=Math;
const fields=[
  ['Wave field',(x,y)=>1.03*exp(-1.6*(x*x+y*y))*cos(6.4*hypot(x,y))+.14*sin(4*y-2*x)],
  ['Twin peaks',(x,y)=>.85*exp(-6*((x+.5)**2+(y-.2)**2))+1.2*exp(-5*((x-.4)**2+(y+.2)**2))-.23],
  ['Interference',(x,y)=>.35*cos(5*x+2*y)+.28*sin(6*y-2*x)+.19*sin(3*x-3*y)]
];
let surface=0;
function draw(){
  ctx.setTransform(2,0,0,2,0,0);ctx.clearRect(0,0,600,470);
  const line=(x,y,X,Y)=>{ctx.beginPath();ctx.moveTo(x,y);ctx.lineTo(X,Y);ctx.stroke()};
  const dot=(x,y,r,c)=>{ctx.beginPath();ctx.arc(x,y,r,0,2*PI);ctx.fillStyle=c;ctx.fill()};
  ctx.strokeStyle='#7b86b0';ctx.lineWidth=.9;
  for(const x of [40,560])for(const y of [46,420]){line(x-5,y,x+5,y);line(x,y-5,x,y+5)}
  const z=fields[surface][1],N=60;
  const project=(x,y)=>[300+172*x-109*y,249+60*x+101*y-148*z(x,y)];
  let prior;
  for(let j=0;j<=N;j++){
    const row=Array.from({length:N+1},(_,i)=>project(2*i/N-1,2*j/N-1));
    if(prior){
      ctx.beginPath();ctx.moveTo(...prior[0]);prior.forEach(p=>ctx.lineTo(...p));
      for(let i=N;i>=0;i--)ctx.lineTo(...row[i]);
      ctx.closePath();ctx.fillStyle='#f5f6fd';ctx.fill();
      ctx.strokeStyle='#253cd6';ctx.lineWidth=.94;ctx.stroke();
      ctx.strokeStyle='#324ad8';ctx.lineWidth=.69;
      row.forEach((p,i)=>line(...prior[i],...p));
    }
    prior=row;
  }
  const [px,py]=project(...[[0,0],[.4,-.2],[0,.25]][surface]);
  ctx.strokeStyle='#e75026';ctx.lineWidth=1.3;ctx.setLineDash([4,5]);
  line(px,py,px,py-46);line(px,py-46,px+52,py-46);ctx.setLineDash([]);
  dot(px,py,7,'#fff');dot(px,py,5.5,'#ed552e');dot(px+52,py-46,2.8,'#ed552e');
  $('#plotTitle').textContent=fields[surface][0];
}
$('#shape').onclick=()=>{surface=(surface+1)%fields.length;draw()};
draw();
