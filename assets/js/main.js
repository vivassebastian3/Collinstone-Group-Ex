(function () {
  "use strict";

  var prefersReduced = window.matchMedia("(prefers-reduced-motion: reduce)").matches;
  var canHover = window.matchMedia("(hover: hover) and (pointer: fine)").matches;

  // ---------------------------------------------------------------------
  // Full-screen navigation overlay
  // ---------------------------------------------------------------------
  var toggle = document.querySelector(".nav-toggle");
  var overlay = document.querySelector(".nav-overlay");

  if (toggle && overlay) {
    var openMenu = function () {
      overlay.setAttribute("data-open", "true");
      toggle.setAttribute("aria-expanded", "true");
      toggle.classList.add("is-open");
      document.body.style.overflow = "hidden";
    };
    var closeMenu = function () {
      overlay.setAttribute("data-open", "false");
      toggle.setAttribute("aria-expanded", "false");
      toggle.classList.remove("is-open");
      document.body.style.overflow = "";
    };

    toggle.addEventListener("click", function () {
      var isOpen = overlay.getAttribute("data-open") === "true";
      if (isOpen) closeMenu(); else openMenu();
    });

    overlay.querySelectorAll("a").forEach(function (link) {
      link.addEventListener("click", closeMenu);
    });

    document.addEventListener("keydown", function (e) {
      if (e.key === "Escape" && overlay.getAttribute("data-open") === "true") {
        closeMenu();
        toggle.focus();
      }
    });
  }

  // ---------------------------------------------------------------------
  // Scroll progress bar
  // ---------------------------------------------------------------------
  var progress = document.querySelector(".scroll-progress");
  if (progress) {
    var setProgress = function () {
      var max = document.documentElement.scrollHeight - window.innerHeight;
      var pct = max > 0 ? (window.scrollY / max) * 100 : 0;
      progress.style.width = pct + "%";
    };
    window.addEventListener("scroll", setProgress, { passive: true });
    window.addEventListener("resize", setProgress);
    setProgress();
  }

  // ---------------------------------------------------------------------
  // Scroll reveal
  // ---------------------------------------------------------------------
  var revealEls = document.querySelectorAll("[data-reveal]");

  if (prefersReduced || !("IntersectionObserver" in window)) {
    revealEls.forEach(function (el) { el.classList.add("is-visible"); });
  } else {
    var observer = new IntersectionObserver(
      function (entries) {
        entries.forEach(function (entry) {
          if (entry.isIntersecting) {
            entry.target.classList.add("is-visible");
            observer.unobserve(entry.target);
          }
        });
      },
      { threshold: 0.15, rootMargin: "0px 0px -40px 0px" }
    );
    revealEls.forEach(function (el) { observer.observe(el); });
  }

  // ---------------------------------------------------------------------
  // Accordion (service list)
  // ---------------------------------------------------------------------
  var accordionItems = Array.prototype.slice.call(document.querySelectorAll(".acc-item"));

  accordionItems.forEach(function (item) {
    var trigger = item.querySelector(".acc-trigger");
    var panel = item.querySelector(".acc-panel");
    if (!trigger || !panel) return;

    trigger.addEventListener("click", function () {
      var isOpen = item.classList.contains("is-open");

      accordionItems.forEach(function (other) {
        other.classList.remove("is-open");
        other.querySelector(".acc-trigger").setAttribute("aria-expanded", "false");
        other.querySelector(".acc-panel").style.maxHeight = null;
      });

      if (!isOpen) {
        item.classList.add("is-open");
        trigger.setAttribute("aria-expanded", "true");
        panel.style.maxHeight = panel.scrollHeight + "px";
      }
    });
  });

  // Open the first accordion item by default
  if (accordionItems.length) {
    accordionItems[0].querySelector(".acc-trigger").click();
  }

  // ---------------------------------------------------------------------
  // Custom cursor (desktop, fine pointer only)
  // ---------------------------------------------------------------------
  if (canHover && !prefersReduced) {
    var dot = document.createElement("div");
    var ring = document.createElement("div");
    dot.className = "cursor-dot";
    ring.className = "cursor-ring";
    document.body.appendChild(dot);
    document.body.appendChild(ring);

    var ringX = 0, ringY = 0, mouseX = 0, mouseY = 0;

    window.addEventListener("mousemove", function (e) {
      mouseX = e.clientX;
      mouseY = e.clientY;
      dot.style.transform = "translate3d(" + mouseX + "px," + mouseY + "px,0)";
    });

    var animateRing = function () {
      ringX += (mouseX - ringX) * 0.18;
      ringY += (mouseY - ringY) * 0.18;
      ring.style.transform = "translate3d(" + ringX + "px," + ringY + "px,0)";
      window.requestAnimationFrame(animateRing);
    };
    animateRing();

    document.querySelectorAll("a, button, .card, .contact-card, .acc-trigger, .node").forEach(function (el) {
      el.addEventListener("mouseenter", function () { ring.classList.add("is-active"); });
      el.addEventListener("mouseleave", function () { ring.classList.remove("is-active"); });
    });

    document.body.classList.add("has-custom-cursor");
  }

  // ---------------------------------------------------------------------
  // Card tilt-on-hover
  // ---------------------------------------------------------------------
  if (canHover && !prefersReduced) {
    document.querySelectorAll(".card, .contact-card, .tilt").forEach(function (card) {
      card.addEventListener("mousemove", function (e) {
        var r = card.getBoundingClientRect();
        var px = (e.clientX - r.left) / r.width - 0.5;
        var py = (e.clientY - r.top) / r.height - 0.5;
        card.style.transform = "perspective(800px) rotateX(" + (py * -6).toFixed(2) + "deg) rotateY(" + (px * 8).toFixed(2) + "deg) translateY(-4px)";
      });
      card.addEventListener("mouseleave", function () {
        card.style.transform = "";
      });
    });
  }
})();
