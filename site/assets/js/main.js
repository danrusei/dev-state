(() => {
  const THEME_KEY = "devstate-theme";
  const root = document.documentElement;

  const getActiveTheme = () =>
    root.getAttribute("data-theme") === "light" ? "light" : "dark";

  const applyTheme = (theme, persist) => {
    if (theme === "light") {
      root.setAttribute("data-theme", "light");
    } else {
      root.removeAttribute("data-theme");
    }
    if (persist) {
      try {
        localStorage.setItem(THEME_KEY, theme);
      } catch (_) {}
    }
    const nextLabel =
      theme === "light" ? "Switch to dark theme" : "Switch to light theme";
    document.querySelectorAll("[data-theme-toggle]").forEach((btn) => {
      btn.setAttribute("aria-label", nextLabel);
      btn.setAttribute("title", nextLabel);
    });
  };

  applyTheme(getActiveTheme(), false);

  document.querySelectorAll("[data-theme-toggle]").forEach((btn) => {
    btn.addEventListener("click", () => {
      const next = getActiveTheme() === "light" ? "dark" : "light";
      applyTheme(next, true);
    });
  });

  // Mobile menu
  const menuBtn = document.querySelector("[data-menu-toggle]");
  const mobileNav = document.getElementById("mobile-nav");
  if (menuBtn && mobileNav) {
    const closeMenu = () => {
      menuBtn.setAttribute("aria-expanded", "false");
      mobileNav.hidden = true;
    };

    menuBtn.addEventListener("click", () => {
      const expanded = menuBtn.getAttribute("aria-expanded") === "true";
      menuBtn.setAttribute("aria-expanded", String(!expanded));
      mobileNav.hidden = expanded;
    });

    mobileNav.querySelectorAll("a").forEach((link) => {
      link.addEventListener("click", closeMenu);
    });

    document.addEventListener("keydown", (event) => {
      if (event.key === "Escape" && !mobileNav.hidden) {
        closeMenu();
        menuBtn.focus();
      }
    });
  }

  // The track also supports native touch and trackpad scrolling.
  const track = document.getElementById("screenshots");
  const controls = document.querySelector(".gallery-controls");
  if (track && controls) {
    const back = controls.querySelector("[data-back]");
    const forward = controls.querySelector("[data-forward]");
    const updateControls = () => {
      const limit = track.scrollWidth - track.clientWidth;
      controls.hidden = limit <= 1;
      back.disabled = track.scrollLeft <= 1;
      forward.disabled = track.scrollLeft >= limit - 1;
    };

    const reducedMotion = matchMedia("(prefers-reduced-motion: reduce)");
    let drag;
    let animation;
    let suppressClick = false;

    const stopMotion = () => {
      cancelAnimationFrame(animation);
      track.classList.remove("is-moving");
    };

    // Project the release velocity, then ease to the nearest slide or end stop.
    const settle = (velocity) => {
      const start = track.scrollLeft;
      const limit = track.scrollWidth - track.clientWidth;
      const projected = start + (reducedMotion.matches ? 0 : velocity * 160);
      const first = track.firstElementChild.offsetLeft;
      const stops = Array.from(track.children, item =>
        Math.min(limit, item.offsetLeft - first)
      );
      const target = stops.reduce((a, b) =>
        Math.abs(b - projected) < Math.abs(a - projected) ? b : a
      );
      const began = performance.now();
      const frame = (now) => {
        const t = reducedMotion.matches ? 1 : Math.min(1, (now - began) / 300);
        track.scrollLeft = start + (target - start) * (1 - (1 - t) ** 3);
        if (t < 1) animation = requestAnimationFrame(frame);
        else stopMotion();
      };
      frame(began);
    };

    track.addEventListener("dragstart", event => event.preventDefault());
    track.addEventListener("wheel", stopMotion, { passive: true });
    track.addEventListener("pointerdown", event => {
      if (event.button !== 0 || drag) return;
      suppressClick = false;
      stopMotion();
      if (event.pointerType !== "mouse") return;
      const button = event.target.closest(".gallery-trigger");
      if (!button) return;
      button.setPointerCapture(event.pointerId);
      drag = {
        id: event.pointerId, x: event.clientX, left: track.scrollLeft,
        lastX: event.clientX, time: event.timeStamp, velocity: 0,
      };
    });

    track.addEventListener("pointermove", event => {
      if (event.pointerId !== drag?.id) return;
      const delta = drag.x - event.clientX;
      if (!suppressClick && Math.abs(delta) < 6) return;
      suppressClick = true;
      track.classList.add("is-moving");
      track.scrollLeft = drag.left + delta;
      const elapsed = Math.max(1, event.timeStamp - drag.time);
      drag.velocity = (drag.lastX - event.clientX) / elapsed;
      drag.time = event.timeStamp;
      drag.lastX = event.clientX;
    });

    const release = event => {
      if (event.pointerId !== drag?.id) return;
      const { time, velocity } = drag;
      drag = null;
      if (!suppressClick) return;
      const flick = event.type === "pointerup" && event.timeStamp - time < 80;
      settle(flick ? Math.max(-3, Math.min(3, velocity)) : 0);
    };
    track.addEventListener("pointerup", release);
    track.addEventListener("pointercancel", release);
    track.addEventListener("lostpointercapture", release);
    track.addEventListener("click", event => {
      if (suppressClick && event.detail > 0) {
        event.preventDefault();
        event.stopPropagation();
      }
    }, true);

    const step = (direction) => {
      stopMotion();
      const [first, second] = track.children;
      if (!second) return;
      track.scrollBy({
        left: direction * (second.offsetLeft - first.offsetLeft),
        behavior: reducedMotion.matches
          ? "instant" : "smooth",
      });
      updateControls();
    };

    back.addEventListener("click", () => step(-1));
    forward.addEventListener("click", () => step(1));
    track.addEventListener("scroll", updateControls);
    window.addEventListener("resize", updateControls);
    updateControls();
  }

  // Screenshot lightbox
  const triggers = Array.from(
    document.querySelectorAll("[data-lightbox-group]")
  );
  if (triggers.length === 0) return;

  const lightbox = document.getElementById("lightbox");
  if (!lightbox) return;

  const imgEl = lightbox.querySelector("[data-lightbox-img]");
  const captionEl = lightbox.querySelector("[data-lightbox-caption]");
  const counterEl = lightbox.querySelector("[data-lightbox-counter]");
  const closeBtn = lightbox.querySelector("[data-lightbox-close]");
  const prevBtn = lightbox.querySelector("[data-lightbox-prev]");
  const nextBtn = lightbox.querySelector("[data-lightbox-next]");

  let currentIndex = 0;
  let lastTrigger = null;

  const renderSlide = (index) => {
    currentIndex = (index + triggers.length) % triggers.length;
    const item = triggers[currentIndex];
    const thumb = item.querySelector("img");
    imgEl.src = item.dataset.full || (thumb ? thumb.src : "");
    imgEl.alt = (thumb && thumb.alt) || item.dataset.caption || "";
    captionEl.textContent = item.dataset.caption || "";
    counterEl.textContent = `${currentIndex + 1} / ${triggers.length}`;
  };

  const openLightbox = (index, trigger) => {
    lastTrigger = trigger;
    renderSlide(index);
    lightbox.hidden = false;
    document.body.style.overflow = "hidden";
    if (closeBtn) closeBtn.focus();
  };

  const closeLightbox = () => {
    lightbox.hidden = true;
    document.body.style.overflow = "";
    imgEl.removeAttribute("src");
    if (lastTrigger) lastTrigger.focus();
  };

  triggers.forEach((btn, index) => {
    btn.addEventListener("click", () => openLightbox(index, btn));
  });

  if (closeBtn) closeBtn.addEventListener("click", closeLightbox);
  if (prevBtn) prevBtn.addEventListener("click", () => renderSlide(currentIndex - 1));
  if (nextBtn) nextBtn.addEventListener("click", () => renderSlide(currentIndex + 1));

  lightbox.addEventListener("click", (event) => {
    if (event.target === lightbox) closeLightbox();
  });

  document.addEventListener("keydown", (event) => {
    if (lightbox.hidden) return;
    if (event.key === "Escape") closeLightbox();
    if (event.key === "ArrowLeft") renderSlide(currentIndex - 1);
    if (event.key === "ArrowRight") renderSlide(currentIndex + 1);
  });
})();

