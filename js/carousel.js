// Sketch carousels (modelled on an Adobe Stock "images carousel" template):
// the current sheet sits large in the centre, the previous / next sheets sit
// smaller behind it on either side, and everything slides when the sheet changes.
// It loops. Move with the arrow buttons, by clicking a side sheet, by swiping,
// or with the left / right keys when the carousel has focus.
(function () {
  document.querySelectorAll('.carousel').forEach(function (c) {
    var stage = c.querySelector('.carousel-stage');
    var slides = Array.prototype.slice.call(c.querySelectorAll('.carousel-slide'));
    var prev = c.querySelector('.carousel-prev');
    var next = c.querySelector('.carousel-next');
    var count = c.querySelector('.carousel-count');
    var n = slides.length;
    var cur = 0;

    if (n < 2) c.classList.add('is-single');

    // Position of slide i relative to the current one: 0 centre, -1 left, 1 right, ±2 hidden.
    function offset(i) {
      var o = ((i - cur) % n + n) % n;
      if (o > n / 2) o -= n;
      return Math.max(-2, Math.min(2, o));
    }
    function render() {
      slides.forEach(function (s, i) {
        var o = offset(i);
        s.dataset.pos = o;
        s.setAttribute('aria-hidden', o === 0 ? 'false' : 'true');
        // Sheets other than the first only load once they come close.
        if (Math.abs(o) <= 1) { var img = s.querySelector('img'); if (img) img.loading = 'eager'; }
      });
      count.textContent = (cur + 1) + ' / ' + n;
    }
    function go(d) { cur = ((cur + d) % n + n) % n; render(); }

    prev.addEventListener('click', function () { go(-1); });
    next.addEventListener('click', function () { go(1); });
    slides.forEach(function (s, i) {
      s.addEventListener('click', function () { var o = offset(i); if (o) go(o); });
    });
    stage.addEventListener('keydown', function (e) {
      if (e.key === 'ArrowLeft') { e.preventDefault(); go(-1); }
      if (e.key === 'ArrowRight') { e.preventDefault(); go(1); }
    });

    // Swipe
    var x0 = null;
    stage.addEventListener('pointerdown', function (e) { x0 = e.clientX; });
    stage.addEventListener('pointerup', function (e) {
      if (x0 === null) return;
      var dx = e.clientX - x0; x0 = null;
      if (Math.abs(dx) > 40) go(dx < 0 ? 1 : -1);
    });
    stage.addEventListener('pointercancel', function () { x0 = null; });

    render();
  });
})();
