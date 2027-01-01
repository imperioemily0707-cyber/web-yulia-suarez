(() => {
  const marco = document.querySelector('.visor-imagen');
  const barra = document.querySelector('.visor-barra');
  const ruso = () => document.body.dataset.l === 'ru';
  const fuentes = '#boda video,#saxo video,#dj video,#visor video,#reproductor';
  function exclusivo(video) {
    for (const otro of document.querySelectorAll(fuentes)) {
      if (otro !== video && !otro.paused && !otro.muted && otro.volume > 0) otro.pause();
    }
  }
  // Los fondos mudos nunca deben interrumpir una actuación.
  function coordinar({target: video}) {
    if (video.matches?.(fuentes) && !video.paused && !video.muted && video.volume > 0) exclusivo(video);
  }
  for (const evento of ['play','volumechange']) document.addEventListener(evento, coordinar, true);
  document.getElementById('escuchar-julia').addEventListener('click', e => {
    if (e.ctrlKey || e.metaKey || e.altKey || e.shiftKey) return;
    const video = document.querySelector('#boda video');
    exclusivo(video);
    video.muted = false;
    if (!video.volume) video.volume = 1;
    video.play().catch(() => video.focus({preventScroll:true}));
  });
  // En el repertorio se reutiliza el sonido de las actuaciones publicadas.
  const panel = document.getElementById('repertorio');
  const muestra = document.getElementById('reproductor');
  const aviso = document.getElementById('aviso-muestra');
  const opciones = panel.querySelectorAll('[data-muestra]');
  function marcarMuestra() {
    for (const boton of opciones) {
      const activa = boton.dataset.muestra === muestra.dataset.actual && !muestra.paused;
      boton.setAttribute('aria-pressed', String(activa));
      boton.firstElementChild.textContent = activa ? 'Ⅱ' : '▶';
    }
  }
  for (const boton of opciones) {
    boton.addEventListener('click', async () => {
      const id = boton.dataset.muestra;
      const video = document.querySelector('#' + id + ' video');
      if (id === muestra.dataset.actual && !muestra.paused) {
        muestra.pause();
        return;
      }
      aviso.hidden = true;
      if (id !== muestra.dataset.actual || muestra.error) {
        muestra.dataset.actual = id;
        muestra.src = video.src;
      }
      muestra.hidden = false;
      muestra.setAttribute('aria-label', boton.querySelector(ruso() ? '.ru' : '.es').textContent);
      exclusivo(muestra);
      try {
        await muestra.play();
      } catch (error) {
        if (error.name !== 'AbortError' && panel.open && muestra.dataset.actual === id) aviso.hidden = false;
      }
    });
  }
  for (const evento of ['play','pause','ended','error']) muestra.addEventListener(evento, marcarMuestra);
  muestra.addEventListener('playing', () => { aviso.hidden = true; });
  panel.addEventListener('close', () => {
    muestra.pause();
    muestra.removeAttribute('src');
    muestra.load();
    muestra.hidden = aviso.hidden = true;
    delete muestra.dataset.actual;
    marcarMuestra();
  });
  function conectar(video, destino) {
    const boton = document.createElement('button');
    boton.type = 'button';
    boton.className = 'escuchar';
    function actualizar() {
      const activo = !video.paused && !video.muted && video.volume > 0;
      boton.dataset.activo = String(activo);
      boton.textContent = ruso() ? (activo ? 'Выключить звук' : 'Слушать') : (activo ? 'Silenciar' : 'Escuchar');
    }
    boton.onclick = async () => {
      if (boton.dataset.activo === 'true') {
        video.muted = true;
        return;
      }
      exclusivo(video);
      video.muted = false;
      if (!video.volume) video.volume = 1;
      try {
        await video.play();
        actualizar();
      } catch {
        boton.textContent = ruso() ? 'Повторить' : 'Reintentar';
      }
    };
    for (const evento of ['volumechange','playing','pause','ended']) video.addEventListener(evento, actualizar);
    actualizar();
    destino.prepend(boton);
  }
  for (const v of document.querySelectorAll('#saxo video')) conectar(v, v.parentElement.querySelector('figcaption'));
  new MutationObserver(() => {
    barra.querySelector('.escuchar')?.remove();
    const v = marco.querySelector('video');
    if (v) conectar(v, barra);
  }).observe(marco, {childList:true});
  new MutationObserver(() => {
    for (const v of document.querySelectorAll('#saxo video,#visor video')) v.dispatchEvent(new Event('volumechange'));
  }).observe(document.body,{attributes:true,attributeFilter:['data-l']});
})();
