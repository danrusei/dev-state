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

