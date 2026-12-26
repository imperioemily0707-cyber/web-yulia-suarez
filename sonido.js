(() => {
  const marco = document.querySelector('.visor-imagen');
  const barra = document.querySelector('.visor-barra');
  const ruso = () => document.body.dataset.l === 'ru';
  function conectar(video, destino) {
    const boton = document.createElement('button');
    boton.type = 'button';
    boton.className = 'escuchar';
    function actualizar() {
      const activo = !video.paused && !video.muted && video.volume > 0;
      boton.dataset.activo = String(activo);
      boton.textContent = ruso() ? (activo ? 'Выключить звук' : 'Слушать') : (activo ? 'Silenciar' : 'Escuchar');
    }
    function exclusivo() {
      for (const otro of document.querySelectorAll('#saxo video,#visor video')) {
        if (otro !== video && !otro.paused) otro.pause();
      }
    }
    boton.onclick = async () => {
      if (boton.dataset.activo === 'true') {
        video.muted = true;
        return;
      }
      exclusivo();
      video.muted = false;
      if (!video.volume) video.volume = 1;
      try {
        await video.play();
        actualizar();
      } catch {
        boton.textContent = ruso() ? 'Повторить' : 'Reintentar';
      }
    };
    video.addEventListener('play', exclusivo);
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
