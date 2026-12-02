// Home hero: optical alignments that depend on glyph shapes, measured in the
// font that actually loaded. All results are in em, so they hold at every size.
(function () {
  var SIZE = 200;
  var ctx = document.createElement('canvas').getContext('2d');
  function setFont(el) {
    var cs = getComputedStyle(el);
    ctx.font = cs.fontStyle + ' ' + cs.fontWeight + ' ' + SIZE + 'px ' + cs.fontFamily;
  }

  // 1. Name: the left edge of the "J" in Josuke and the "T" in Takashima sit
  //    at the same x. The line whose ink starts further in is nudged left.
  function alignName() {
    var h = document.querySelector('.hero-name');
    if (!h) return;
    var lines = h.querySelectorAll('span');
    if (lines.length < 2) return;
    setFont(h);
    var ink = [lines[0], lines[1]].map(function (el) {
      return -ctx.measureText(el.textContent.charAt(0)).actualBoundingBoxLeft;
    });
    var diff = (ink[0] - ink[1]) / SIZE;
    lines[0].style.marginLeft = diff > 0 ? -diff + 'em' : '';
    lines[1].style.marginLeft = diff < 0 ? diff + 'em' : '';
  }

  // 2. Tagline: the first highlight bar sticks out past the "," by the same
  //    length the second bar sticks out past the ".". The tagline is then
  //    offset so the first bar's right edge stays on the page margin.
  function alignTagline() {
    var t = document.querySelector('.hero-tagline');
    var hl1 = t && t.querySelector('.hl-1');
    var hl2 = t && t.querySelector('.hl-2');
    if (!hl1 || !hl2) return;
    var lines = t.querySelector('.tagline-inner').innerText.trim().split(/\n+/);
    if (lines.length < 2) return;
    setFont(t);
    var em = parseFloat(getComputedStyle(t).fontSize);
    var left = parseFloat(getComputedStyle(hl2).left) / em;      // bars start here (negative)
    var hl2Right = left + hl2.getBoundingClientRect().width / em; // unaffected by clip-path
    var m1 = ctx.measureText(lines[0]);
    var m2 = ctx.measureText(lines[1]);
    var ink1 = m1.actualBoundingBoxRight / SIZE;  // right edge of ","
    var ink2 = m2.actualBoundingBoxRight / SIZE;  // right edge of "."
    var over = hl2Right - ink2;                   // how far bar 2 runs past "."
    var hl1Right = ink1 + over;
    var textWidth = Math.max(m1.width, m2.width) / SIZE;
    t.style.setProperty('--hl1-w', (hl1Right - left) + 'em');
    t.style.setProperty('--hl-overhang', Math.max(0, hl1Right - textWidth) + 'em');
  }

  function run() { alignName(); alignTagline(); }
  if (document.fonts && document.fonts.ready) document.fonts.ready.then(run);
  else run();
})();
