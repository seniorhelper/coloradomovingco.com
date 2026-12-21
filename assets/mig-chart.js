/* Grows the migration chart bars once each chart scrolls into view. Charts stay fully drawn without JS
   and for visitors who prefer reduced motion. */
(function () {
  "use strict";
  var charts = document.querySelectorAll("svg.mg");
  if (!charts.length || !("IntersectionObserver" in window)) { return; }
  if (window.matchMedia && window.matchMedia("(prefers-reduced-motion: reduce)").matches) { return; }
  var io = new IntersectionObserver(function (entries) {
    entries.forEach(function (e) {
      if (e.isIntersecting) { e.target.classList.add("on"); io.unobserve(e.target); }
    });
  }, { threshold: 0.35 });
  Array.prototype.forEach.call(charts, function (c) {
    var r = c.getBoundingClientRect();
    if (r.top < window.innerHeight && r.bottom > 0) { return; }
    c.classList.add("anim"); io.observe(c);
  });
})();
