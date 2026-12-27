(()=>{
 const zona=document.querySelector('#dj'),v=zona.querySelector('video'),audio=zona.querySelector('.dj-sonido');
 const grande=zona.querySelector('.dj-grande'),fotos=[...zona.querySelectorAll('.dj-mini button')];
 function idioma(){
   for(const b of fotos){
     b.firstChild.alt=b.dataset[document.body.dataset.l]||b.dataset.ru;
     if(b.getAttribute('aria-pressed')==='true')grande.alt=b.firstChild.alt;
   }
 }
 for(const b of fotos)b.onclick=()=>{
   for(const otro of fotos)otro.setAttribute('aria-pressed',String(otro===b));
   grande.src=b.firstChild.src;
   idioma();
 };
 idioma();
 new MutationObserver(idioma).observe(document.body,{attributes:true,attributeFilter:['data-l']});
 function actualizar(){
   const activo=!v.paused&&!v.muted&&v.volume>0;
   audio.querySelector('.es').textContent=activo?'Silenciar':'Escuchar';
   audio.querySelector('.ru').textContent=activo?'Выключить звук':'Слушать';
 }
 for(const ev of ['playing','pause','volumechange'])v.addEventListener(ev,actualizar);
 audio.onclick=async()=>{
   if(!v.paused&&!v.muted&&v.volume){v.muted=true;return}
   v.muted=false;if(!v.volume)v.volume=1;
   try{await v.play()}catch{actualizar()}
 };
 document.addEventListener('play',e=>{
   if(e.target===v)document.querySelectorAll('#saxo video,#visor video').forEach(x=>x.pause());
   else if(e.target.matches?.('#saxo video,#visor video'))v.pause();
 },true);
 new IntersectionObserver(([e])=>{
   if(!e.isIntersecting){v.pause();v.muted=true}
   else if(v.muted&&!matchMedia('(prefers-reduced-motion:reduce)').matches)v.play().catch(()=>{});
 },{threshold:.25}).observe(v);
})();
