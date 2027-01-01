(() => {
  'use strict';
  const barra=document.querySelector('.bar');
  const cargarGaleria=new IntersectionObserver(([entrada])=>{
    if(!entrada.isIntersecting)return;
    entrada.target.querySelectorAll('img').forEach(imagen=>{imagen.loading='eager'});
    cargarGaleria.disconnect();
  },{rootMargin:'600px 0px'});
  cargarGaleria.observe(document.querySelector('#fotos'));
  for (const pieza of document.querySelectorAll('.steps>div,.retrato,#danza .muestra,#danza .acciones .accion')){
    pieza.addEventListener('pointermove',ev=>{
      if(ev.pointerType!=='mouse'||matchMedia('(prefers-reduced-motion:reduce)').matches)return;
      const r=pieza.getBoundingClientRect();
      pieza.style.setProperty('--x',((ev.clientX-r.left)*100/r.width)+'%');
      pieza.style.setProperty('--y',((ev.clientY-r.top)*100/r.height)+'%');
    });
  }
  const ajustar=()=>document.documentElement.style.setProperty('--barra',Math.ceil(barra.getBoundingClientRect().bottom)+'px');
  new ResizeObserver(ajustar).observe(barra);
  ajustar();
  const paneles=[...document.querySelectorAll('dialog.panel')];
  const etiquetas=()=>{
    const ru=document.body.dataset.l==='ru';
    for (const panel of paneles) {
      panel.querySelector('.cerrar-panel').setAttribute('aria-label',ru?'Закрыть':'Cerrar');
      panel.setAttribute('aria-label',panel.querySelector('h2,h3').querySelector(ru?'.ru':'.es').textContent.trim());
    }
  };
  etiquetas();
  new MutationObserver(etiquetas).observe(document.body,{attributes:true,attributeFilter:['data-l']});
  for (const panel of paneles) {
    panel.querySelector('.cerrar-panel').addEventListener('click',()=>panel.close());
    panel.addEventListener('click',e=>{
      const r=panel.getBoundingClientRect();
      if(e.target===panel && (e.clientX<r.left||e.clientX>r.right||e.clientY<r.top||e.clientY>r.bottom)) panel.close();
    });
  }
  const destinos={'#artista':'repertorio','#tecnica':'tecnica'};
  function mostrar(hash){
    const panel=document.getElementById(destinos[hash]);
    if(!panel)return;
    for(const otro of paneles)if(otro.open)otro.close();
    panel.showModal();
    panel.scrollTop=0;
  }
  function reservar(enlace){
    for(const panel of paneles)if(panel.open)panel.close();
    const formulario=document.getElementById('book');
    const servicio=document.getElementById('f-what');
    servicio.value=enlace.dataset.pick||'event';
    if(enlace.dataset.occasion)document.getElementById('f-occasion').value=enlace.dataset.occasion;
    if(enlace.dataset.format)document.getElementById('f-format').value=enlace.dataset.format;
    servicio.dispatchEvent(new Event('change'));
    document.getElementById('sent').hidden=true;
    const destino=matchMedia('(max-width:860px)').matches ? formulario : document.getElementById('contacto');
    destino.scrollIntoView({block:'start',behavior:matchMedia('(prefers-reduced-motion: reduce)').matches?'instant':'smooth'});
    document.getElementById('f-name').focus({preventScroll:true});
  }
  document.addEventListener('click',e=>{
    const a=e.target.closest('a[href^="#"]');
    if(!a||e.ctrlKey||e.metaKey||e.shiftKey||e.altKey)return;
    if(a.hash==='#contacto'){
      e.preventDefault();
      reservar(a);
    }else if(destinos[a.hash]){
      e.preventDefault();
      mostrar(a.hash);
    }
  },true);
  if(location.hash==='#artista'||location.hash==='#tecnica')mostrar(location.hash);
})();
