/* Small page behaviour: current-tab highlight, app screen carousel, contents list on the legal pages.
   No cookies, no storage, no network calls beyond the site's own images. */
(function () {
  "use strict";

  /* Keeps aria-current on the link whose section is being read. */
  function spy(links, sections, currentValue) {
    var chosen = null; // a tapped link stays highlighted until the reader scrolls by hand
    function mark(i) {
      links.forEach(function (a, n) {
        if (n === i) a.setAttribute("aria-current", currentValue);
        else a.removeAttribute("aria-current");
      });
    }
    function update() {
      if (chosen !== null) return mark(chosen);
      var line = window.innerHeight * 0.35, active = 0;
      sections.forEach(function (s, n) {
        if (s.getBoundingClientRect().top <= line) active = n;
      });
      var max = document.documentElement.scrollHeight - window.innerHeight;
      if (max > 0 && window.scrollY >= max - 2) active = sections.length - 1;
      mark(active);
    }
    function fromHash() {
      var i = location.hash ? sections.findIndex(function (s) { return "#" + s.id === location.hash; }) : -1;
      chosen = i < 0 ? null : i;
      update();
    }
    links.forEach(function (a, n) {
      a.addEventListener("click", function () { chosen = n; update(); });
    });
    ["wheel", "touchmove", "keydown", "mousedown"].forEach(function (type) {
      window.addEventListener(type, function () { chosen = null; }, { passive: true });
    });
    window.addEventListener("scroll", update, { passive: true });
    window.addEventListener("resize", update);
    window.addEventListener("hashchange", fromHash);
    fromHash();
  }

  /* Landing page tabs */
  var tabs = Array.from(document.querySelectorAll(".nav a[data-section]"));
  var targets = tabs.map(function (a) { return document.getElementById(a.dataset.section); });
  if (tabs.length && targets.every(Boolean)) spy(tabs, targets, "true");

  /* Contents list beside the privacy policy and terms on wide screens */
  var legal = document.querySelector(".legal .wrap.narrow");
  var heads = legal ? Array.from(legal.querySelectorAll("h2")) : [];
  if (heads.length > 2) {
    var toc = document.createElement("nav");
    toc.className = "toc";
    toc.setAttribute("aria-label", "On this page");
    toc.innerHTML = "<p>On this page</p>";
    var tocLinks = heads.map(function (h, n) {
      if (!h.id) h.id = "section-" + (n + 1);
      var a = document.createElement("a");
      a.href = "#" + h.id;
      a.textContent = h.textContent;
      toc.appendChild(a);
      return a;
    });
    legal.parentNode.insertBefore(toc, legal);
    legal.parentNode.classList.add("has-toc");
    if (location.hash) {
      var linked = document.getElementById(location.hash.slice(1));
      if (linked) linked.scrollIntoView();
    }
    spy(tocLinks, heads, "true");
  }

  /* App screen carousel */
  var box = document.querySelector(".carousel");
  if (!box) return;
  var slides = Array.from(box.querySelectorAll(".slide"));
  var caption = box.querySelector(".caption");
  var dotRow = box.querySelector(".dots");
  var toggle = box.querySelector(".toggle");
  var count = slides.length, at = 0, timer = null;
  var playing = !window.matchMedia("(prefers-reduced-motion: reduce)").matches;
  var hovering = false;

  var dots = slides.map(function (s, n) {
    var b = document.createElement("button");
    b.type = "button";
    b.setAttribute("aria-label", "Show screen " + (n + 1) + " of " + count + ": " + s.dataset.caption);
    b.addEventListener("click", function () { choose(n); });
    dotRow.appendChild(b);
    return b;
  });

  function show(n) {
    at = (n + count) % count;
    slides.forEach(function (s, i) {
      var offset = (i - at + count) % count;
      s.dataset.pos = offset === 0 ? "center" : offset === 1 ? "right" : offset === count - 1 ? "left" : "away";
      s.setAttribute("aria-hidden", offset === 0 ? "false" : "true");
      if (offset === 0) dots[i].setAttribute("aria-current", "true");
      else dots[i].removeAttribute("aria-current");
    });
    caption.textContent = slides[at].dataset.caption;
  }
  function schedule() {
    clearInterval(timer);
    timer = null;
    if (playing && !hovering && !document.hidden) timer = setInterval(function () { show(at + 1); }, 4500);
  }
  function setPlaying(on) {
    playing = on;
    box.classList.toggle("paused", !on);
    toggle.setAttribute("aria-label", on ? "Pause slideshow" : "Play slideshow");
    caption.setAttribute("aria-live", on ? "off" : "polite");
    schedule();
  }
  /* Picking a screen by hand stops the slideshow, so it does not move away while being read. */
  function choose(n) { setPlaying(false); show(n); }

  box.querySelector(".prev").addEventListener("click", function () { choose(at - 1); });
  box.querySelector(".next").addEventListener("click", function () { choose(at + 1); });
  toggle.addEventListener("click", function () { setPlaying(!playing); });
  box.addEventListener("mouseenter", function () { hovering = true; schedule(); });
  box.addEventListener("mouseleave", function () { hovering = false; schedule(); });
  document.addEventListener("visibilitychange", schedule);

  var stage = box.querySelector(".stage"), startX = null, startY = null;
  stage.addEventListener("click", function (e) {
    var s = e.target.closest(".slide");
    if (s && s.dataset.pos !== "center") choose(slides.indexOf(s));
  });
  stage.addEventListener("touchstart", function (e) { startX = e.touches[0].clientX; startY = e.touches[0].clientY; }, { passive: true });
  stage.addEventListener("touchend", function (e) {
    if (startX === null) return;
    var dx = e.changedTouches[0].clientX - startX, dy = e.changedTouches[0].clientY - startY;
    startX = null;
    if (Math.abs(dx) > 40 && Math.abs(dx) > Math.abs(dy)) choose(at + (dx < 0 ? 1 : -1));
  });

  /* The other screens load after the page, so the first view stays quick on slow connections. */
  function start() {
    slides.forEach(function (s) {
      var img = s.querySelector("img[data-src]");
      if (img) { img.src = img.dataset.src; img.removeAttribute("data-src"); }
    });
    box.classList.add("ready");
    show(0);
    setPlaying(playing);
  }
  if (document.readyState === "complete") start();
  else window.addEventListener("load", start);
})();
