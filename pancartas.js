(() => {
  'use strict';
  const reducir = matchMedia('(prefers-reduced-motion: reduce)');
  const ancho = matchMedia('(min-width:861px)');
  const puntero = matchMedia('(hover:hover) and (pointer:fine)');
  const fotos = document.querySelector('#fotos');
  const carril = fotos.querySelector('.carril');
  const palabras = [...document.querySelectorAll('.contorno')];
  let pendiente = false;
  function actualizar() {
    pendiente = false;
    const alto = innerHeight;
    const rect = fotos.getBoundingClientRect();
    const avance = Math.min(1, Math.max(0, (.55 * alto - rect.top) / (rect.height + .1 * alto)));
    const desplazamiento = avance * (carril.scrollWidth - carril.clientWidth);
    const distancias = palabras.map(p => {
      const area = p.parentElement.getBoundingClientRect();
      return (area.top + area.height / 2 - alto / 2) / alto;
    });
    if (ancho.matches && !reducir.matches && !carril.matches(':has(:focus-visible)')) {
      carril.scrollLeft = desplazamiento;
    }
    palabras.forEach((p,i) => {
      const y = reducir.matches ? 0 : -90 * (i%2 ? .05 : .06) * distancias[i];
      p.style.setProperty('--desfase', y.toFixed(2) + 'px');
    });
  }
  function programar() {
    if (!pendiente) requestAnimationFrame(actualizar);
    pendiente = true;
  }
  ['resize','scroll','pageshow'].forEach(tipo => window.addEventListener(tipo,programar,{passive:true}));
  reducir.addEventListener('change',programar);
  document.fonts.ready.then(programar);
  const observador = new IntersectionObserver(entradas => {
    for (const e of entradas) {
      if (e.intersectionRatio < .15) continue;
      observador.unobserve(e.target);
      if (reducir.matches || e.target.matches(':focus-within')) continue;
      e.target.animate([{opacity:0,translate:'0 45px'},{opacity:1,translate:'0 0'}],
        {duration:800,easing:'cubic-bezier(.2,.7,.1,1)'});
    }
  },{threshold:.15});
  document.querySelectorAll('.wrap .head-row,#empezar .head,.path,.fmt,.rep>div,#clases .head-row,.steps>div,.prow,#fotos .head,.rider').forEach(el=>observador.observe(el));
  for (const panel of document.querySelectorAll('.fmt,.path,.steps>div')) {
    panel.addEventListener('pointermove',ev=>{
      if (!puntero.matches || reducir.matches) return;
      const r = panel.getBoundingClientRect();
      const x = ((ev.clientX - r.left)/r.width - .5)*5;
      const y = ((ev.clientY - r.top)/r.height - .5)*-4;
      panel.style.setProperty('--eje', y+' '+x+' 0 '+Math.hypot(x,y)+'deg');
    });
    panel.addEventListener('pointerleave',()=>panel.style.removeProperty('--eje'));
  }
})();
