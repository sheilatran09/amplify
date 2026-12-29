import './gallery.css';
const nav=document.querySelector('nav');
if(nav){
 const measure=()=>document.documentElement.style.setProperty('--nav-h',nav.offsetHeight+'px');
 new ResizeObserver(measure).observe(nav);measure();
}
