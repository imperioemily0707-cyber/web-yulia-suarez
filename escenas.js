(() => {
  'use strict';
  const escena = document.querySelector('#danza');
  const fondo = document.querySelector('#velos');
  const control = escena.querySelector('.control-fondo');
  const cabecera = document.querySelector('.bar');
  function ajustarMargen() {
    const alto = Math.ceil(cabecera.getBoundingClientRect().height + (parseFloat(getComputedStyle(cabecera).top) || 0));
    escena.style.setProperty('--alto-barra', alto + 'px');
  }
  ajustarMargen();
  new ResizeObserver(ajustarMargen).observe(cabecera);
  const visor = document.querySelector('#visor');
  const marco = visor.querySelector('.visor-imagen');
  const catalogo = document.querySelector('#fotos .catalogo');
  const originales = Array.from(catalogo.querySelectorAll('.retrato'));
  const estrecho = matchMedia('(max-width:860px)');
  let retratos;
  function ordenarFotos(){
    const orden = estrecho.matches ? [0,3,1,2] : [1,0,3,2];
    retratos = orden.map((id,i)=>{
      const ficha = originales[id];
      ficha.dataset.indice = i;
      ficha.querySelector('.tag').textContent = String(i+1).padStart(2,'0');
      catalogo.appendChild(ficha);
      return ficha.querySelector('img');
    });
    if(estrecho.matches) catalogo.parentElement.scrollLeft=0;
    if(visor.open && grupo==='julia') mostrar(Number(origen.dataset.indice));
  }
  estrecho.addEventListener('change',ordenarFotos);
  const reducir = matchMedia('(prefers-reduced-motion: reduce)');
  const idioma = () => document.body.dataset.l === 'ru' ? 'ru' : 'es';
  const t = (es, ru) => idioma() === 'ru' ? ru : es;
  const numero = n => String(n).padStart(2, '0');
  const nombres = {
    julia: ['Yulia Suárez', 'Юлия Суарес'],
    danza: ['Danza oriental · Fotos', 'Восточные танцы · Фото'],
    clips: ['Danza oriental · Vídeos', 'Восточные танцы · Видео']
  };
  const textos = {
    danza: [
      ['Abanicos de plumas', 'Веера из перьев'], ['El elenco', 'Танцовщицы'],
      ['En el salón', 'В зале'], ['A la luz de las velas', 'При свечах'],
      ['En azul', 'В голубом'], ['Entrada en escena', 'Выход на сцену'],
      ['Eva Moon · Show Ballet', 'Шоу-балет Eva Moon']
    ],
    clips: [
      ['Faldas en movimiento', 'Вихрь юбок'], ['Candelabros', 'Канделябры'],
      ['Alas de luz', 'Крылья света'], ['Momentos del espectáculo', 'Фрагменты шоу'],
      ['Alas iridiscentes', 'Переливы крыльев'], ['Velos de fuego', 'Огненные веера'],
      ['Coreografía en grupo', 'Групповой танец']
    ]
  };
  let pausa = reducir.matches, visible = false, grupo, indice, origen;
  const total = () => grupo === 'julia' ? retratos.length : textos[grupo].length;

  ordenarFotos();
  function rotular() {
    control.firstElementChild.textContent = fondo.paused ? t('Ver vídeo','Включить видео') : t('Pausar vídeo','Пауза');
    control.setAttribute('aria-label', fondo.paused ? t('Reproducir fondo','Включить видео') : t('Pausar fondo','Остановить видео'));
    document.querySelectorAll('.seal').forEach(a => a.setAttribute('aria-label', t('Ir a la solicitud', 'Перейти к заявке')));
    retratos.forEach(img => { img.alt = img.getAttribute('data-alt-' + idioma()); });
    const etiquetas = {
      cerrar: t('Cerrar', 'Закрыть'), atras: t('Anterior', 'Назад'), adelante: t('Siguiente', 'Вперёд')
    };
    for (const boton of visor.querySelectorAll('[data-accion]')) {
      boton.setAttribute('aria-label', etiquetas[boton.dataset.accion]);
    }
  }
  function actualizarFondo() {
    if (pausa || !visible || document.hidden || document.querySelector('dialog[open]')) {
      fondo.pause();
    } else {
      fondo.muted = true;
      fondo.play().catch(() => rotular());
    }
  }
  fondo.addEventListener('play', rotular);
  fondo.addEventListener('pause', rotular);
  fondo.addEventListener('error', () => { control.hidden = true; control.style.display = 'none'; });
  control.addEventListener('click', () => { pausa = !fondo.paused; actualizarFondo(); });
  reducir.addEventListener('change', () => { pausa = reducir.matches; actualizarFondo(); });
  document.addEventListener('visibilitychange', actualizarFondo);
  document.querySelectorAll('.lang .chip').forEach(b => b.addEventListener('click', rotular));
  rotular();
  new IntersectionObserver(([entrada]) => {
    visible = entrada.isIntersecting && entrada.intersectionRatio >= 0.1;
    if (visible) escena.classList.add('en-pantalla');
    actualizarFondo();
  }, {threshold:[0,0.1]}).observe(escena);

  const vertical = matchMedia('(orientation: portrait)');
  const probarAbanicos = new URLSearchParams(location.search).get('toma') === '2';
  function adaptarDanza() {
    escena.classList.toggle('abanicos-anchos', probarAbanicos && !vertical.matches);
    const ruta = 'assets/danza/' + (vertical.matches || probarAbanicos ? 'azul' : 'vaqueras');
    if (fondo.getAttribute('src') === ruta + '.mp4') return;
    fondo.poster = ruta + '.jpg';
    fondo.src = ruta + '.mp4';
    actualizarFondo();
  }
  adaptarDanza();
  vertical.addEventListener('change', adaptarDanza);

  const piano = document.querySelector('#piano');
  const botonPiano = document.querySelector('[aria-controls="piano"]');
  let detenido = reducir.matches, enClases = false;
  function rotularPiano() {
    botonPiano.firstElementChild.textContent = piano.paused ? t('Ver vídeo','Включить видео') : t('Pausar vídeo','Пауза');
    botonPiano.setAttribute('aria-label', piano.paused ? t('Reproducir fondo','Включить видео') : t('Pausar fondo','Остановить видео'));
  }
  function actualizarPiano() {
    if (detenido || !enClases || document.hidden || document.querySelector('dialog[open]')) piano.pause();
    else piano.play().catch(rotularPiano);
  }
  piano.addEventListener('play',rotularPiano);
  piano.addEventListener('pause',rotularPiano);
  botonPiano.addEventListener('click',()=>{detenido = !piano.paused; actualizarPiano();});
  reducir.addEventListener('change',()=>{detenido = reducir.matches; actualizarPiano();});
  document.addEventListener('visibilitychange',actualizarPiano);
  new MutationObserver(actualizarPiano).observe(visor,{attributes:true,attributeFilter:['open']});
  new MutationObserver(rotularPiano).observe(document.body,{attributes:true,attributeFilter:['data-l']});
  rotularPiano();
  new IntersectionObserver(([e])=>{enClases=e.isIntersecting; actualizarPiano();}).observe(piano);

  for(const panel of document.querySelectorAll('dialog.panel')){
    new MutationObserver(()=>{actualizarPiano();actualizarFondo();}).observe(panel,{attributes:true,attributeFilter:['open']});
  }
  function limpiar() {
    const video = marco.querySelector('video');
    if (video) {
      video.pause();
      video.removeAttribute('src');
      video.load();
    }
    marco.replaceChildren();
  }
  function mostrar(n) {
    limpiar();
    indice = (n + total()) % total();
    const esVideo = grupo === 'clips';
    const item = document.createElement(esVideo ? 'video' : 'img');
    let leyenda;
    if (grupo === 'julia') {
      const retrato = retratos[indice];
      item.alt = retrato.alt;
      item.src = retrato.src;
      leyenda = retrato.closest('button').querySelector('.pie .' + idioma()).textContent;
      if (originales[0].contains(retrato) || originales[3].contains(retrato)) leyenda += t(' · Retrato creado con IA',' · Портрет создан с помощью ИИ');
    } else {
      leyenda = t(...textos[grupo][indice]);
      if (esVideo) {
        item.controls = true;
        item.playsInline = true;
        item.muted = true;
        item.setAttribute('aria-label', leyenda);
        item.src = 'assets/danza/clip-' + numero(indice+1) + '.mp4?v=20261231';
      } else {
        item.alt = leyenda;
        item.src = 'assets/danza/foto-' + numero(indice+1) + '.jpg';
      }
    }
    item.addEventListener('error', () => {
      if (marco.contains(item)) marco.textContent = t('No se pudo abrir el archivo.','Не удалось открыть файл.');
    });
    marco.append(item);
    visor.querySelector('#nombre-visor').textContent = t(...nombres[grupo]);
    visor.querySelector('#posicion').textContent = numero(indice+1) + ' / ' + numero(total());
    visor.querySelector('#descripcion').textContent = leyenda;
    if (esVideo && !reducir.matches) item.play().catch(() => { item.controls = true; });
  }
  document.querySelectorAll('[data-serie]').forEach(boton => boton.addEventListener('click', () => {
    origen = boton;
    grupo = boton.dataset.serie;
    fondo.pause();
    visor.showModal();
    mostrar(Number(boton.dataset.indice || 0));
  }));
  visor.addEventListener('close', () => {
    limpiar();
    origen?.focus({preventScroll:true});
    actualizarFondo();
  });
  visor.addEventListener('click', e => {
    const accion = e.target.closest('[data-accion]')?.dataset.accion;
    if (accion === 'cerrar' || e.target === visor) visor.close();
    if (accion === 'atras') mostrar(indice - 1);
    if (accion === 'adelante') mostrar(indice + 1);
  });
  visor.addEventListener('keydown', e => {
    if (e.target.tagName === 'VIDEO') return;
    if (e.key === 'ArrowLeft') mostrar(indice - 1);
    if (e.key === 'ArrowRight') mostrar(indice + 1);
  });
  let inicio;
  marco.addEventListener('touchstart', e => { inicio = e.touches.length === 1 ? e.touches[0] : null; }, {passive:true});
  marco.addEventListener('touchend', e => {
    if (!inicio) return;
    const fin = e.changedTouches[0], dx = fin.clientX - inicio.clientX;
    if (Math.abs(dx) > 54 && Math.abs(dx) > 2 * Math.abs(fin.clientY - inicio.clientY)) mostrar(indice + (dx > 0 ? -1 : 1));
    inicio = null;
  }, {passive:true});
})();

