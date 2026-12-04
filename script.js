document.addEventListener('DOMContentLoaded', function () {

  // Ano no rodapé
  var yearEl = document.getElementById('year');
  if (yearEl) yearEl.textContent = new Date().getFullYear();

  // Menu mobile
  var navToggle = document.getElementById('navToggle');
  var nav = document.getElementById('nav');
  if (navToggle && nav) {
    navToggle.addEventListener('click', function () {
      var isOpen = nav.classList.toggle('is-open');
      navToggle.setAttribute('aria-expanded', isOpen);
    });
    nav.querySelectorAll('.nav__link').forEach(function (link) {
      link.addEventListener('click', function () {
        nav.classList.remove('is-open');
        navToggle.setAttribute('aria-expanded', 'false');
      });
    });
  }

  // Entrada gradual ao rolar: grupos [data-stagger] viram itens individuais e
  // os que aparecem juntos entram um após o outro (fade-in + slide-up)
  document.querySelectorAll("[data-stagger]").forEach(function (group) {
    group.classList.remove("reveal");
    Array.prototype.forEach.call(group.children, function (child) { child.classList.add("reveal"); });
  });
  var revealEls = document.querySelectorAll(".reveal");
  if ("IntersectionObserver" in window) {
    var observer = new IntersectionObserver(function (entries) {
      var shown = entries.filter(function (e) { return e.isIntersecting; }).map(function (e) { return e.target; });
      shown.sort(function (x, y) { return x.compareDocumentPosition(y) & 4 ? -1 : 1; });
      shown.forEach(function (el, i) {
        el.style.setProperty("--reveal-delay", Math.min(i, 7) * 0.13 + "s");
        el.classList.add("is-visible");
        observer.unobserve(el);
      });
    }, { threshold: 0.15 });
    revealEls.forEach(function (el) { observer.observe(el); });
  } else {
    revealEls.forEach(function (el) { el.classList.add("is-visible"); });
  }

  // Animações SVG: com movimento reduzido, congela num quadro com tudo visível
  [['liveMapSvg', 5.2], ['coverageSvg', 4.2]].forEach(function (item) {
    var svg = document.getElementById(item[0]);
    if (svg && window.matchMedia('(prefers-reduced-motion: reduce)').matches && svg.pauseAnimations) {
      svg.setCurrentTime(item[1]);
      svg.pauseAnimations();
    }
  });

  // Animações SVG só rodam enquanto o mapa está na tela (fora dela é trabalho à toa, e o mapa
  // de cobertura só começa a animar quando a pessoa chega nele). Com movimento reduzido, ficam congeladas.
  var semMovimento = window.matchMedia('(prefers-reduced-motion: reduce)').matches;
  if (!semMovimento && 'IntersectionObserver' in window) {
    var svgObserver = new IntersectionObserver(function (entries) {
      entries.forEach(function (entry) {
        var el = entry.target;
        if (!el.pauseAnimations) return;
        if (entry.isIntersecting) el.unpauseAnimations(); else el.pauseAnimations();
      });
    }, { rootMargin: '80px' });
    ['liveMapSvg', 'coverageSvg'].forEach(function (id) {
      var svg = document.getElementById(id);
      if (svg) svgObserver.observe(svg);
    });
  }

  // Botão voltar ao topo
  var toTop = document.getElementById("toTop");
  if (toTop) {
    var onScroll = function () { toTop.classList.toggle("is-visible", window.scrollY > 700); };
    window.addEventListener("scroll", onScroll, { passive: true });
    onScroll();
    toTop.addEventListener("click", function () { window.scrollTo({ top: 0, behavior: "smooth" }); });
  }

  // Brilho leve que acompanha o mouse (só em dispositivos com mouse)
  var glow = document.getElementById("cursorGlow");
  if (glow && window.matchMedia("(hover: hover)").matches && !window.matchMedia("(prefers-reduced-motion: reduce)").matches) {
    var gx = 0, gy = 0, ticking = false;
    document.addEventListener("mousemove", function (e) {
      gx = e.clientX; gy = e.clientY;
      glow.classList.add("is-active");
      if (!ticking) {
        ticking = true;
        requestAnimationFrame(function () {
          glow.style.setProperty("--mx", gx + "px");
          glow.style.setProperty("--my", gy + "px");
          ticking = false;
        });
      }
    });
    document.documentElement.addEventListener("mouseleave", function () { glow.classList.remove("is-active"); });
  }

});
