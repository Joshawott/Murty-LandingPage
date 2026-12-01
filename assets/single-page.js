// Behaviour for the single-page version: header, mobile menu, in-page nav, and click-to-load players.
(() => {
  const header = document.querySelector(".site-header");
  const menu = document.getElementById("mobile-menu");
  const toggle = document.querySelector(".site-header__menu-toggle");

  // Header: transparent over the hero, solid once you scroll.
  const setHeader = () => {
    const solid = scrollY > 40 || (menu && !menu.hidden);
    header.classList.toggle("site-header--solid", solid);
    header.classList.toggle("site-header--transparent", !solid);
  };
  addEventListener("scroll", setHeader, { passive: true });
  setHeader();

  // Mobile menu
  const setMenu = open => {
    if (!menu || !toggle) return;
    menu.hidden = !open;
    menu.classList.toggle("mobile-menu--open", open);
    toggle.setAttribute("aria-expanded", String(open));
    toggle.textContent = open ? "Close" : "Menu";
    document.body.style.overflow = open ? "hidden" : "";
    setHeader();
  };
  toggle?.addEventListener("click", () => setMenu(menu.hidden));
  menu?.addEventListener("click", e => { if (e.target.closest("a")) setMenu(false); });
  addEventListener("keydown", e => { if (e.key === "Escape" && menu && !menu.hidden) { setMenu(false); toggle.focus(); } });

  // Brand returns to the top; "Explore the world" scrolls to the intro.
  document.querySelector(".site-header__brand")?.addEventListener("click", () => scrollTo({ top: 0, behavior: "smooth" }));
  document.querySelectorAll(".hero .action--text").forEach(b => b.addEventListener("click", () =>
    document.querySelector(".home-intro")?.scrollIntoView({ behavior: "smooth" })));

  // Highlight the nav link for the chapter on screen.
  const chapters = ["music", "live", "comedy", "murtifieds", "story"].map(id => document.getElementById(id)).filter(Boolean);
  const links = [...document.querySelectorAll('.site-header__nav a[href^="#"], .mobile-menu__nav a[href^="#"]')];
  const markActive = () => {
    const line = innerHeight * 0.35;
    let current = null;
    for (const c of chapters) if (c.getBoundingClientRect().top <= line) current = c.id;
    links.forEach(a => {
      const on = a.getAttribute("href") === "#" + current;
      a.classList.toggle("site-header__link--active", on && a.closest(".site-header__nav"));
      a.classList.toggle("mobile-menu__link--active", on && a.closest(".mobile-menu__nav"));
      if (on) a.setAttribute("aria-current", "true"); else a.removeAttribute("aria-current");
    });
  };
  addEventListener("scroll", markActive, { passive: true });
  markActive();

  // Spotify: swap the poster button for the player.
  document.querySelectorAll("[data-spotify]").forEach(btn => btn.addEventListener("click", () => {
    const f = document.createElement("iframe");
    f.className = "spotify-player";
    f.title = (btn.getAttribute("aria-label") || "Spotify player").replace(/^Load /, "");
    f.src = btn.dataset.spotify;
    f.width = "100%"; f.height = "152"; f.loading = "lazy";
    f.referrerPolicy = "no-referrer";
    f.allow = "autoplay; clipboard-write; encrypted-media; fullscreen; picture-in-picture";
    btn.replaceWith(f);
  }));

  // YouTube: swap the poster button for the video.
  document.querySelectorAll("[data-youtube]").forEach(btn => {
    if (!btn.dataset.youtube) return;
    btn.addEventListener("click", () => {
      const wrap = document.createElement("div");
      wrap.className = "video-embed";
      const f = document.createElement("iframe");
      f.className = "video-embed__frame";
      f.title = (btn.getAttribute("aria-label") || "").replace(/^Load the YouTube player for /, "");
      f.src = `https://www.youtube-nocookie.com/embed/${btn.dataset.youtube}?autoplay=1`;
      f.referrerPolicy = "no-referrer";
      f.allow = "accelerometer; autoplay; clipboard-write; encrypted-media; gyroscope; picture-in-picture; web-share";
      f.allowFullscreen = true;
      wrap.appendChild(f);
      btn.replaceWith(wrap);
    });
  });
})();
