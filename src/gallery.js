import './gallery.css';
const nav=document.querySelector('nav');
if(nav){
 const measure=()=>document.documentElement.style.setProperty('--nav-h',nav.offsetHeight+'px');
 new ResizeObserver(measure).observe(nav);measure();
}

if(nav&&nav.querySelectorAll('a').length>2){
 const menu=document.createElement('button');
 menu.className='navToggle';menu.textContent='Menu';
 const links=[...nav.querySelectorAll('a')];
 nav.insertBefore(menu,links[0]);
 const change=open=>{
  menu.setAttribute('aria-expanded',String(open));menu.textContent=open?'Close ×':'Menu ☰';
  nav.classList.toggle('opened',open);
 };
 change(false);nav.classList.add('adaptive');
 menu.onclick=()=>change(!nav.classList.contains('opened'));
 document.addEventListener('keydown',e=>{if(e.key==='Escape'&&nav.classList.contains('opened')){change(false);menu.focus()}});
 links.forEach(l=>l.addEventListener('click',()=>change(false)));
 nav.addEventListener('focusout',e=>{if(e.relatedTarget&&!nav.contains(e.relatedTarget))change(false)});
}
