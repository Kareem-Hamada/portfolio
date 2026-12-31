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
