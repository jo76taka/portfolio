// Fixed nav: solid background once the page has scrolled,
// hidden while scrolling, shown again shortly after scrolling stops.
// Also publishes the nav's height (--nav-h) and whether it is hidden (body.nav-hidden),
// so the case-study table of contents (js/toc.js) can sit just below it.
(function () {
  var nav = document.querySelector('.nav');
  if (!nav) return;
  var root = document.documentElement;
  var timer;
  var lastY = window.scrollY;

  function measure() { root.style.setProperty('--nav-h', nav.offsetHeight + 'px'); }

  function setHidden(hidden) {
    nav.classList.toggle('is-hidden', hidden);
    document.body.classList.toggle('nav-hidden', hidden);
  }

  function update() {
    var y = window.scrollY;
    nav.classList.toggle('is-solid', y > 8);
    // Only hide once past the top area, so the nav is always visible at the top.
    if (y > 80 && y !== lastY) setHidden(true);
    lastY = y;
    clearTimeout(timer);
    timer = setTimeout(function () { setHidden(false); }, 250);
  }

  window.addEventListener('scroll', update, { passive: true });
  window.addEventListener('resize', measure);
  measure();
  update();
})();
