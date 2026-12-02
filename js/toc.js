// Case-study table of contents.
// - Clicking an item scrolls so that section's label sits just below the nav + bar.
// - The item for the section being read is marked with aria-current.
// Positions are measured from each section's content (.wrap), not the section box,
// because sections have a large top padding.
(function () {
  var toc = document.querySelector('.toc');
  if (!toc) return;
  var nav = document.querySelector('.nav');
  var links = Array.prototype.slice.call(toc.querySelectorAll('a[href^="#"]'));
  var targets = links.map(function (a) {
    var s = document.getElementById(a.getAttribute('href').slice(1));
    return s ? (s.querySelector('.wrap') || s) : null;
  });
  var GAP = 32;          // space between the bar and a section's label after a jump
  var locked = -1;       // item chosen by a click; kept until that scroll finishes
  var endTimer;

  // Height of what covers the top of the screen once scrolling stops (the nav reappears then).
  // On wide screens the TOC is a side column (see css), so only the nav covers the top.
  var side = window.matchMedia('(min-width: 1200px)');
  function offset() { return (nav ? nav.offsetHeight : 0) + (side.matches ? 0 : toc.offsetHeight); }

  function setCurrent(i) {
    links.forEach(function (a, j) {
      if (j === i) a.setAttribute('aria-current', 'true');
      else a.removeAttribute('aria-current');
    });
    var active = links[i];
    if (active && toc.scrollWidth > toc.clientWidth) {
      var l = active.offsetLeft, r = l + active.offsetWidth;
      if (l < toc.scrollLeft || r > toc.scrollLeft + toc.clientWidth) toc.scrollLeft = l - 20;
    }
  }

  function currentIndex() {
    var line = offset() + GAP + 48;
    var current = -1;
    targets.forEach(function (t, i) { if (t && t.getBoundingClientRect().top <= line) current = i; });
    // At the very bottom of the page the last section is current, even if it is short.
    if (window.innerHeight + window.scrollY >= document.documentElement.scrollHeight - 2) current = targets.length - 1;
    return current;
  }

  function onScroll() {
    if (locked >= 0) {
      // Keep the clicked item highlighted until the smooth scroll has settled.
      clearTimeout(endTimer);
      endTimer = setTimeout(function () { locked = -1; setCurrent(currentIndex()); }, 200);
      return;
    }
    setCurrent(currentIndex());
  }

  links.forEach(function (a, i) {
    a.addEventListener('click', function (e) {
      var t = targets[i];
      if (!t) return;
      e.preventDefault();
      locked = i;
      setCurrent(i);
      var y = t.getBoundingClientRect().top + window.scrollY - offset() - GAP;
      var reduce = window.matchMedia('(prefers-reduced-motion: reduce)').matches;
      window.scrollTo({ top: Math.max(0, y), behavior: reduce ? 'auto' : 'smooth' });
      if (history.replaceState) history.replaceState(null, '', a.getAttribute('href'));
      // If the page can't scroll (already there), release the lock anyway.
      clearTimeout(endTimer);
      endTimer = setTimeout(function () { locked = -1; }, 1200);
    });
  });

  window.addEventListener('scroll', onScroll, { passive: true });
  window.addEventListener('resize', onScroll);
  onScroll();
})();
