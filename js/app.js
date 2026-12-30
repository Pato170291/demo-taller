/* Todo lo editable está en config/media.json. Este archivo no hace falta tocarlo. */
(() => {
  const $ = (s, r = document) => r.querySelector(s);
  const $$ = (s, r = document) => [...r.querySelectorAll(s)];

  // Crea un elemento. Los textos entran siempre como texto, nunca como HTML.
  const el = (tag, props = {}, ...hijos) => {
    const n = document.createElement(tag);
    for (const [k, v] of Object.entries(props)) {
      if (k in n && k !== 'role') n[k] = v; else n.setAttribute(k, v);
    }
    n.append(...hijos);
    return n;
  };
  const icono = (d, clase = '') => {
    const ns = 'http://www.w3.org/2000/svg';
    const s = document.createElementNS(ns, 'svg');
    const p = document.createElementNS(ns, 'path');
    s.setAttribute('viewBox', '0 0 24 24');
    s.setAttribute('aria-hidden', 'true');
    if (clase) s.setAttribute('class', clase);
    p.setAttribute('d', d);
    s.append(p);
    return s;
  };
  const foto = (src, alt, w, h) =>
    // loading va antes que src: si no, el navegador empieza a bajarla igual.
    el('img', { loading: 'lazy', decoding: 'async', width: w, height: h, alt: alt || '', src });

  /* Menú en celular */
  const botonMenu = $('.menu-boton');
  const menu = $('#menu');
  const abrirMenu = (si) => {
    menu.classList.toggle('abierto', si);
    botonMenu.setAttribute('aria-expanded', si);
    botonMenu.textContent = si ? 'Cerrar' : 'Menú';
  };
  botonMenu.addEventListener('click', () => abrirMenu(!menu.classList.contains('abierto')));
  menu.addEventListener('click', (e) => { if (e.target.closest('a')) abrirMenu(false); });
  addEventListener('keydown', (e) => {
    if (e.key === 'Escape' && menu.classList.contains('abierto')) { abrirMenu(false); botonMenu.focus(); }
  });

  /* El disco de freno gira al hacer scroll */
  const giro = $('#giro');
  if (!matchMedia('(prefers-reduced-motion: reduce)').matches) {
    let pedido = false;
    addEventListener('scroll', () => {
      if (pedido || scrollY > innerHeight * 1.5) return;
      pedido = true;
      requestAnimationFrame(() => {
        giro.setAttribute('transform', `rotate(${(scrollY * 0.16).toFixed(2)})`);
        pedido = false;
      });
    }, { passive: true });
  }

  /* WhatsApp */
  const activarWhatsApp = ({ taller, mensajes, servicios }) => {
    const numero = String(taller.whatsapp).replace(/\D/g, '');
    for (const a of $$('[data-wa]')) {
      let texto = mensajes[a.dataset.wa];
      if (a.dataset.wa === 'servicio') {
        const id = a.closest('[data-servicio]').dataset.servicio;
        const nombre = servicios[id]?.nombreEnMensaje;
        texto = nombre ? mensajes.turnoServicio.replace('{servicio}', nombre) : mensajes.turno;
      }
      a.href = `https://wa.me/${numero}?text=${encodeURIComponent(texto)}`;
      a.target = '_blank';
      a.rel = 'noopener';
    }
  };

  /* Datos del taller */
  const ponerDatos = ({ taller, avisos = {} }) => {
    for (const n of $$('[data-dato]')) n.textContent = taller[n.dataset.dato] || '';
    document.title = `${taller.nombre} | Taller mecánico`;
    for (const n of $$('[data-aviso]')) n.textContent = avisos[n.dataset.aviso] || '';

    const mapa = $('[data-mapa]');
    mapa.href = taller.mapa || `https://www.google.com/maps/search/?api=1&query=${encodeURIComponent(taller.direccion)}`;
    mapa.hidden = !(taller.mapa || taller.direccion);

    $('#horarios').append(...taller.horarios.map((h) =>
      el('div', {}, el('dt', { textContent: h.dias }), el('dd', { textContent: h.horas }))));

    const enlace = (href, texto, extra = {}) => el('li', {}, el('a', { href, textContent: texto, ...extra }));
    const lista = $('#contacto-lista');
    const afuera = { target: '_blank', rel: 'noopener' };
    lista.append(el('li', {}, el('a', { href: '#contacto', textContent: 'Escribinos por WhatsApp', 'data-wa': 'consulta' })));
    if (taller.telefono) lista.append(enlace(`tel:${taller.telefono.replace(/[^\d+]/g, '')}`, taller.telefono));
    if (taller.email) lista.append(enlace(`mailto:${taller.email}`, taller.email));
    if (taller.instagram) {
      const usuario = taller.instagram.replace(/^https?:\/\/(www\.)?instagram\.com\//, '').replace(/^@/, '').replace(/[/?].*$/, '');
      lista.append(enlace(`https://www.instagram.com/${usuario}/`, `Instagram @${usuario}`, afuera));
    }
  };

  const ponerServicios = ({ servicios }) => {
    for (const li of $$('[data-servicio]')) {
      const s = servicios[li.dataset.servicio];
      const img = $('[data-servicio-img]', li);
      if (s?.imagen) { img.alt = s.alt || ''; img.src = s.imagen; }
    }
  };

  /* Galería con foto ampliada */
  const ponerGaleria = ({ galeria }) => {
    const visor = $('#visor');
    $('button', visor).addEventListener('click', () => visor.close());
    visor.addEventListener('click', (e) => { if (e.target === visor) visor.close(); });
    $('#galeria').append(...galeria.map((f) => {
      const b = el('button', { type: 'button', className: 'foto', 'aria-label': `Ampliar foto: ${f.titulo || f.alt}` },
        foto(f.imagen, f.alt, 800, 800));
      if (f.titulo) b.append(el('span', { textContent: f.titulo }));
      b.addEventListener('click', () => {
        const img = $('img', visor);
        img.src = f.imagen; img.alt = f.alt || '';
        $('p', visor).textContent = f.titulo || '';
        visor.showModal();
      });
      return el('li', {}, b);
    }));
  };

  /* Videos: solo se muestra el poster; el reproductor se crea al tocarlo */
  const embebido = (url) => {
    let m = url.match(/(?:youtu\.be\/|youtube(?:-nocookie)?\.com\/(?:watch\?(?:.*&)?v=|shorts\/|embed\/|live\/))([\w-]{11})/);
    if (m) return `https://www.youtube-nocookie.com/embed/${m[1]}?autoplay=1&playsinline=1&rel=0`;
    m = url.match(/vimeo\.com\/(?:video\/)?(\d+)(?:\/(\w+))?/);
    if (m) return `https://player.vimeo.com/video/${m[1]}?autoplay=1&playsinline=1${m[2] ? `&h=${m[2]}` : ''}`;
    return null;
  };
  const pausarOtros = (actual) => {
    for (const v of $$('#videos video')) if (v !== actual) v.pause();
  };
  const reproductor = (v) => {
    const src = embebido(v.url);
    if (src) {
      pausarOtros();
      return el('iframe', { src, title: v.titulo, allow: 'autoplay; fullscreen; picture-in-picture; encrypted-media', allowFullscreen: true, referrerPolicy: 'strict-origin-when-cross-origin' });
    }
    const video = el('video', { controls: true, preload: 'none', poster: v.poster || '', playsinline: '' });
    video.playsInline = true;
    video.setAttribute('aria-label', v.titulo);
    video.addEventListener('play', () => pausarOtros(video));
    video.src = v.url;
    video.play().catch(() => {}); // si el navegador no deja, quedan los controles
    return video;
  };
  const ponerVideos = ({ videos }) => {
    $('#videos').append(...videos.map((v) => {
      const marco = el('div', { className: 'marco' });
      const poster = v.poster ? [foto(v.poster, v.alt, 720, 1280)] : [];
      if (v.url) {
        const b = el('button', { type: 'button', 'aria-label': `Reproducir video: ${v.titulo}` }, ...poster,
          el('span', { className: 'play' }, icono('M6 3.5v17l14-8.5z')));
        b.addEventListener('click', () => {
          const r = reproductor(v);
          b.replaceWith(r);
          r.focus();
        });
        marco.append(b);
      } else {
        marco.append(...poster, el('div', { className: 'pendiente' }, el('span', { textContent: 'Video próximamente' })));
      }
      return el('li', { className: `video ${v.formato === 'horizontal' ? 'horizontal' : 'vertical'}` },
        marco, el('h3', { textContent: v.titulo }));
    }));
  };

  /* Testimonios */
  const ESTRELLA = 'M12 1.8l3.1 6.5 7.1.9-5.2 4.9 1.3 7.1L12 17.7l-6.3 3.5L7 14.1 1.8 9.2l7.1-.9z';
  const ponerTestimonios = ({ testimonios }) => {
    $('#testimonios').append(...testimonios.map((t) => {
      const n = Math.max(0, Math.min(5, Math.round(t.calificacion)));
      const estrellas = el('div', { className: 'estrellas', role: 'img', 'aria-label': `${n} de 5 estrellas` },
        ...Array.from({ length: 5 }, (_, i) => icono(ESTRELLA, i < n ? 'si' : 'no')));
      return el('li', { className: 'opinion' }, estrellas,
        el('blockquote', { textContent: t.texto }),
        el('footer', {}, el('b', { textContent: t.nombre }), el('span', { textContent: t.trabajo })));
    }));
  };

  /* Arranque */
  const avisarError = (texto) => $('.pie').prepend(el('p', { className: 'error ancho', role: 'alert', textContent: texto }));
  fetch('config/media.json', { cache: 'no-cache' })
    .then((r) => { if (!r.ok) throw new Error(`HTTP ${r.status}`); return r.json(); })
    .then((cfg) => {
      ponerDatos(cfg);
      activarWhatsApp(cfg);
      // Cada bloque por separado: un dato mal cargado no tira abajo el resto.
      for (const f of [ponerServicios, ponerGaleria, ponerVideos, ponerTestimonios]) {
        try { f(cfg); } catch (e) { console.error(`config/media.json: error en ${f.name}`, e); }
      }
    })
    .catch((e) => {
      console.error('No se pudo leer config/media.json', e);
      avisarError(location.protocol === 'file:'
        ? 'Abriste el archivo directo desde la carpeta y el navegador bloquea la configuración. Mirá en LEEME.md cómo probarlo en tu compu.'
        : 'No pudimos cargar los datos de contacto. Recargá la página para intentar de nuevo.');
    });
})();
