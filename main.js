/* Piscinas Agua Clara — main.js
   Todos los datos de contacto se editan en CONFIG. Lo que quede vacío ("")
   se sigue mostrando como "por confirmar" en la página. */
(function () {
  'use strict';

  var CONFIG = {
    // Número con código de país, solo dígitos. Ej: "56912345678"
    whatsapp: '',
    // Como se muestra en pantalla. Ej: "+56 9 1234 5678"
    whatsappVisible: '',
    correo: '',
    // Link de pago de Mercado Pago (se crea en la app de MP)
    linkMercadoPago: '',
    // Ej: ["Las Condes", "Vitacura", "Lo Barnechea"]
    comunas: ['La Reina', 'Las Condes', 'Vitacura', 'Lo Barnechea', 'Huechuraba', 'Chicureo (Colina)'],
    // Texto corto para la franja de la portada. Ej: "Santiago oriente"
    zonaCorta: 'Sector oriente de Santiago y regiones',
    // Ej: "Lunes a sábado, 9:00 a 19:00"
    horario: ''
    // Los datos de transferencia NO se muestran en la web: se envían por WhatsApp.
  };

  function safe(fn, name) {
    try { fn(); } catch (e) { if (window.console) console.warn('[agua-clara] ' + name, e); }
  }

  function get(path) {
    return path.split('.').reduce(function (o, k) { return o == null ? o : o[k]; }, CONFIG);
  }

  function waUrl(text) {
    var base = CONFIG.whatsapp ? 'https://wa.me/' + CONFIG.whatsapp : 'https://wa.me/';
    return base + '?text=' + encodeURIComponent(text);
  }

  // Rellena los datos de CONFIG en la página (solo los que existen).
  function initConfig() {
    var derived = {
      comunasTexto: CONFIG.comunas.length
        ? 'Trabajamos en el sector oriente de Santiago: ' + CONFIG.comunas.slice(0, -1).join(', ') +
          (CONFIG.comunas.length > 1 ? ' y ' : '') + CONFIG.comunas[CONFIG.comunas.length - 1] +
          '. También vamos a otras regiones; escríbenos para evaluarlo.'
        : ''
    };
    document.querySelectorAll('[data-cfg]').forEach(function (el) {
      var key = el.getAttribute('data-cfg');
      var val = key in derived ? derived[key] : get(key);
      if (val) el.textContent = val;
    });

    if (CONFIG.correo) {
      document.querySelectorAll('[data-cfg-mail]').forEach(function (a) {
        a.href = 'mailto:' + CONFIG.correo;
      });
    }

    document.querySelectorAll('[data-cfg-href]').forEach(function (a) {
      var url = get(a.getAttribute('data-cfg-href'));
      if (url) {
        a.href = url;
        a.target = '_blank';
        a.rel = 'noopener';
        a.removeAttribute('aria-disabled');
      } else {
        a.addEventListener('click', function (e) { e.preventDefault(); });
      }
    });

    var list = document.getElementById('lista-comunas');
    if (list && list.children.length === 0) {
      CONFIG.comunas.forEach(function (c) {
        var o = document.createElement('option');
        o.value = c;
        list.appendChild(o);
      });
    }

    var y = document.getElementById('anio');
    if (y) y.textContent = new Date().getFullYear();
  }

  // Todos los botones de WhatsApp con su texto prellenado.
  function initWhatsApp() {
    document.querySelectorAll('[data-wa]').forEach(function (a) {
      a.href = waUrl(a.getAttribute('data-wa'));
    });
  }

  function initHeader() {
    var top = document.querySelector('.top');
    if (!top) return;
    function upd() { top.classList.toggle('solid', window.scrollY > 40); }
    window.addEventListener('scroll', upd, { passive: true });
    upd();
  }

  // Fotos: si existe el archivo indicado en data-photo, se muestra dentro del bloque.
  function initPhotos() {
    document.querySelectorAll('[data-photo]').forEach(function (w) {
      if (w.querySelector('img')) return;
      var img = new Image();
      img.alt = w.getAttribute('data-alt') || '';
      img.decoding = 'async';
      img.onload = function () { w.appendChild(img); w.classList.add('has-img'); };
      img.src = w.getAttribute('data-photo');
    });
  }

  function initMenu() {
    var btn = document.querySelector('.burger');
    var menu = document.getElementById('menu');
    if (!btn || !menu) return;
    function set(open) {
      menu.classList.toggle('on', open);
      btn.setAttribute('aria-expanded', open ? 'true' : 'false');
      btn.setAttribute('aria-label', open ? 'Cerrar menú' : 'Abrir menú');
    }
    btn.addEventListener('click', function () { set(!menu.classList.contains('on')); });
    menu.addEventListener('click', function (e) { if (e.target.closest('a')) set(false); });
    document.addEventListener('keydown', function (e) { if (e.key === 'Escape') set(false); });
  }

  // Preguntas: abrir una cierra las demás.
  function initFaq() {
    var items = document.querySelectorAll('.faq details');
    items.forEach(function (d) {
      d.addEventListener('toggle', function () {
        if (!d.open) return;
        items.forEach(function (o) { if (o !== d) o.open = false; });
      });
    });
  }

  // Formulario: arma el mensaje y abre WhatsApp. Sin servidor.
  function initForm() {
    var form = document.getElementById('form-wa');
    if (!form) return;
    var msg = form.querySelector('.form-msg');
    form.addEventListener('submit', function (e) {
      e.preventDefault();
      var f = form.elements;
      var nombre = f.nombre.value.trim();
      var comuna = f.comuna.value.trim();
      var servicio = f.servicio.value;
      var detalle = f.detalle.value.trim();
      var falta = [];
      if (!nombre) falta.push('nombre');
      if (!comuna) falta.push('comuna');
      if (!servicio) falta.push('servicio');
      if (falta.length) {
        msg.style.color = '';
        msg.textContent = 'Falta completar: ' + falta.join(', ') + '.';
        f[falta[0]].focus();
        return;
      }
      msg.textContent = '';
      var text = 'Hola, soy ' + nombre + ', de ' + comuna + '.\n' +
        'Quiero cotizar: ' + servicio + '.' +
        (detalle ? '\n\n' + detalle : '');
      var url = waUrl(text);
      var a = document.createElement('a');
      a.href = url; a.target = '_blank'; a.rel = 'noopener';
      a.click();
      // Respaldo visible por si el navegador bloqueó la apertura.
      msg.style.color = 'inherit';
      msg.textContent = '¿No se abrió WhatsApp? ';
      var link = document.createElement('a');
      link.href = url; link.target = '_blank'; link.rel = 'noopener';
      link.textContent = 'Abrir el mensaje aquí';
      msg.appendChild(link);
    });
  }

  // Aparición suave al hacer scroll, con red de seguridad.


  function initAntesDespues() {
    document.querySelectorAll('[data-ad]').forEach(function (box) {
      var r = box.querySelector('.ad-range');
      if (!r) return;
      function set() { box.style.setProperty('--x', r.value + '%'); }
      r.addEventListener('input', set); set();
    });
  }

  function initCotizador() {
    var form = document.getElementById('form-cot');
    if (!form) return;
    var msg = form.querySelector('.form-msg');
    form.addEventListener('submit', function (e) {
      e.preventDefault();
      var f = form.elements;
      var serv = (form.querySelector('input[name="servicio"]:checked') || {}).value;
      var tam = (form.querySelector('input[name="tamano"]:checked') || {}).value;
      var comuna = f.comuna.value.trim();
      var falta = [];
      if (!serv) falta.push('servicio');
      if (!tam) falta.push('tamaño');
      if (!comuna) falta.push('comuna');
      msg.style.color = '';
      if (falta.length) { msg.textContent = 'Falta elegir: ' + falta.join(', ') + '.'; return; }
      var text = 'Hola, quiero cotizar ' + serv.toLowerCase() + '.\n' +
        'Piscina ' + tam + '.\nComuna: ' + comuna + '.';
      var url = waUrl(text);
      var a = document.createElement('a');
      a.href = url; a.target = '_blank'; a.rel = 'noopener'; a.click();
      msg.style.color = 'inherit';
      msg.textContent = '¿No se abrió WhatsApp? ';
      var link = document.createElement('a');
      link.href = url; link.target = '_blank'; link.rel = 'noopener';
      link.textContent = 'Abrir el mensaje aquí';
      msg.appendChild(link);
    });
  }


  function initResumen() {
    var side = document.querySelector('.svc-side');
    if (!side) return;
    var links = side.querySelectorAll('a[href^="#"]');
    var top = document.querySelector('.svc-top');
    function onScroll() {
      side.classList.toggle('show', !top || window.scrollY > top.offsetHeight * 0.6);
      var cur = null;
      links.forEach(function (a) {
        var sec = document.querySelector(a.getAttribute('href'));
        if (sec && sec.getBoundingClientRect().top < window.innerHeight * 0.4) cur = a;
      });
      links.forEach(function (a) { a.classList.toggle('on', a === cur); });
      if (cur && side.scrollWidth > side.clientWidth) side.scrollLeft = cur.offsetLeft - 20;
    }
    window.addEventListener('scroll', onScroll, { passive: true }); onScroll();
  }


  function initRevColores() {
    document.querySelectorAll('.revc').forEach(function (sec) {
      var seco = sec.querySelector('.revc-seco'), agua = sec.querySelector('.revc-agua');
      sec.querySelectorAll('[data-rev]').forEach(function (b) {
        b.addEventListener('click', function () {
          sec.querySelectorAll('[data-rev]').forEach(function (x) {
            x.classList.toggle('on', x === b); x.setAttribute('aria-pressed', x === b ? 'true' : 'false');
          });
          var k = b.dataset.rev, n = b.textContent.trim();
          seco.src = 'assets/img/rev-' + k + '-vacia.webp'; seco.alt = 'Piscina vacía con revestimiento ' + n.toLowerCase();
          agua.src = 'assets/img/cfg/aerea-' + k + '-gris.webp'; agua.alt = 'Piscina llena con revestimiento ' + n.toLowerCase();
        });
      });
    });
  }

  function initConfigurador() {
    var views = document.querySelectorAll('[data-cfg-view]');
    views.forEach(function (view) {
      var img = view.querySelector('img');
      var state = {};
      view.querySelectorAll('.sw.on').forEach(function (b) { state[b.dataset.k] = b.dataset.v; });
      function key() {
        if (view.dataset.cfgView === 'aerea') return state.fondo + '-' + state.borde;
        return state.rev;
      }
      view.querySelectorAll('.sw').forEach(function (btn) {
        btn.addEventListener('click', function () {
          view.querySelectorAll('.sw[data-k="' + btn.dataset.k + '"]').forEach(function (b) {
            b.classList.toggle('on', b === btn); b.setAttribute('aria-pressed', b === btn ? 'true' : 'false');
          });
          state[btn.dataset.k] = btn.dataset.v;
          var k = key();
          var have = (view.dataset.have || '').split(' ');
          if (have.indexOf(k) === -1) return;
          var src = view.dataset.base + k + '.webp';
          var pre = new Image();
          img.classList.add('fade');
          pre.onload = function () { img.src = src; img.classList.remove('fade'); };
          pre.onerror = function () { img.classList.remove('fade'); };
          pre.src = src;
        });
      });
    });
  }

  function initReveal() {
    var els = document.querySelectorAll('.reveal');
    if (!('IntersectionObserver' in window)) {
      els.forEach(function (el) { el.classList.add('in'); });
      return;
    }
    var io = new IntersectionObserver(function (entries) {
      entries.forEach(function (en) {
        if (en.isIntersecting) { en.target.classList.add('in'); io.unobserve(en.target); }
      });
    }, { threshold: 0.01, rootMargin: '0px 0px -40px 0px' });
    els.forEach(function (el) { io.observe(el); });
    setTimeout(function () { els.forEach(function (el) { el.classList.add('in'); }); }, 6000);
  }

  function boot() {
    safe(initConfig, 'config');
    safe(initWhatsApp, 'whatsapp');
    safe(initMenu, 'menu');
    safe(initHeader, 'header');
    safe(initPhotos, 'photos');
    safe(initFaq, 'faq');
    safe(initForm, 'form');
    safe(initConfigurador, 'configurador');
    safe(initRevColores, 'rev-colores');
    safe(initResumen, 'resumen');
    safe(initAntesDespues, 'antes-despues');
    safe(initCotizador, 'cotizador');
    safe(initReveal, 'reveal');
  }

  if (document.readyState === 'loading') document.addEventListener('DOMContentLoaded', boot);
  else boot();
})();
