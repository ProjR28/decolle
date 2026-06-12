/* ====================================================
   DECOLLE — main.js
   ==================================================== */

console.clear();
gsap.registerPlugin(ScrollTrigger, SplitText);

/* ══════════════════════════════════════════════════
   MOBILE NAV
══════════════════════════════════════════════════ */
function setupMobileNav() {
  const burger = document.querySelector(".navbar__burger");
  if (!burger) return;

  const overlay = document.createElement("div");
  overlay.className = "navbar__mobile-nav";

  document.querySelectorAll(".navbar__link").forEach((link) => {
    const a = link.cloneNode(true);
    a.className = "navbar__mobile-link";
    overlay.appendChild(a);
  });
  document.body.appendChild(overlay);

  const toggle = (force) => {
    const isOpen =
      typeof force === "boolean" ? force : overlay.classList.toggle("is-open");
    overlay.classList.toggle("is-open", isOpen);
    burger.classList.toggle("is-open", isOpen);
    burger.setAttribute("aria-expanded", isOpen);
    document.body.style.overflow = isOpen ? "hidden" : "";
  };

  burger.addEventListener("click", () => toggle());
  overlay
    .querySelectorAll("a")
    .forEach((a) => a.addEventListener("click", () => toggle(false)));
}

/* ══════════════════════════════════════════════════
   VIDEO ASYNC
   O vídeo é carregado sob demanda, não na abertura
   da página. Inicia o load durante o preloader para
   estar pronto quando a janela aparecer no scroll.
   Fica invisível (opacity:0) até a Phase 2 do scroll.
══════════════════════════════════════════════════ */
function initVideoAsync() {
  const video = document.querySelector(".hero-video");
  if (!video) return;

  // Prioridade baixa: não compete com recursos críticos
  const play = () => {
    gsap.set(video, { opacity: 0.7 });
    video.play().catch(() => {
      document.addEventListener("pointerdown", () => video.play(), {
        once: true,
      });
    });
  };

  if (video.readyState >= 3) {
    play();
  } else {
    video.addEventListener("canplay", play, { once: true });
    video.load();
  }
}

/* ══════════════════════════════════════════════════
   SPLIT TEXT
   .hero-reveal__title não existe no HTML —
   o reveal usa imagem + subtitle + CTA.
══════════════════════════════════════════════════ */
function splitAllText() {
  const heroEl = document.querySelector(".hero-overlay__left .hero__title");
  const narrativeEl = document.querySelector(".hero-narrative__title");

  const heroSplit = heroEl
    ? new SplitText(heroEl, { type: "chars,lines", linesClass: "split-line" })
    : null;

  const narrativeSplit = narrativeEl
    ? new SplitText(narrativeEl, { type: "chars" })
    : null;

  return {
    heroChars: heroSplit?.chars ?? [],
    narrativeChars: narrativeSplit?.chars ?? [],
  };
}

/* ══════════════════════════════════════════════════
   PRELOADER
   Sequência:
     1. Logo wipe de baixo para cima (clip-path 1.1s)
     2. Hold de respiro (0.35s)
     3. Máscara no shape da logo cresce até cobrir
        toda a tela, revelando a hero por dentro
══════════════════════════════════════════════════ */
function runPreloader(onComplete) {
  const el = document.getElementById("preloader");
  if (!el) {
    onComplete?.();
    return;
  }

  const logoPath = el.querySelector(".preloader__logo-path");
  document.body.style.overflow = "hidden";

  initVideoAsync();

  gsap
    .timeline({
      onComplete() {
        el.remove();
        document.body.style.overflow = "";
        onComplete?.();
      },
    })
    // 1. Wipe de baixo para cima
    .to(logoPath, {
      clipPath: "inset(0% 0 0 0)",
      duration: 1.1,
      ease: "power2.inOut",
    })
    // 2. Respiro
    .to({}, { duration: 0.35 })
    // 3. Logo cresce e o preloader some junto
    .to(".preloader__logo-wrap", {
      scale: 18,
      duration: 0.85,
      ease: "power2.in",
      transformOrigin: "center center",
      force3D: true,
    })
    .to(
      el,
      {
        autoAlpha: 0,
        duration: 0.2,
        ease: "none",
      },
      "-=0.22",
    );
}

/* ══════════════════════════════════════════════════
   ENTRANCE ANIMATION
══════════════════════════════════════════════════ */
function runEntrance(splits) {
  gsap
    .timeline({ defaults: { ease: "power3.out" } })
    .to(".navbar", { autoAlpha: 1, y: 0, duration: 0.9 })
    .fromTo(
      splits.heroChars,
      { opacity: 0, yPercent: 115 },
      { opacity: 1, yPercent: 0, duration: 0.9, stagger: 0.015 },
      "-=0.45",
    )
    .fromTo(
      ".hero__sub-block",
      { autoAlpha: 0, y: 24 },
      { autoAlpha: 1, y: 0, duration: 0.9 },
      "-=0.35",
    )
    .fromTo(
      ".hero__scroll-hint",
      { autoAlpha: 0, y: 10 },
      { autoAlpha: 1, y: 0, duration: 0.8 },
      "-=0.45",
    );
}

/* ══════════════════════════════════════════════════
   SCROLL ANIMATION — 5 fases cinematográficas
   Fix: Phase 5 agora anima logo (img), subtitle e CTA
   em vez de splits.revealChars (que era array vazio).
   Fix: removido o canplay fade-in que conflitava com
   o tween de opacity da Phase 2.
══════════════════════════════════════════════════ */
function setupScrollAnimation(splits) {
  const tl = gsap.timeline({
    scrollTrigger: {
      trigger: ".wrapper",
      start: "top top",
      end: "+=240%",
      pin: true,
      scrub: 0.4,
      anticipatePin: 1,
      fastScrollEnd: true,
    },
  });

  /* ── Phase 1 — Dissolve da hero ──────────────────── */
  tl.fromTo(
    ".hero__sub-block",
    { autoAlpha: 1, y: 0 },
    { autoAlpha: 0, y: -26, duration: 0.22, immediateRender: false },
  )
    .fromTo(
      ".hero__scroll-hint",
      { autoAlpha: 1, y: 0 },
      { autoAlpha: 0, y: -10, duration: 0.18, immediateRender: false },
      "<",
    )
    .fromTo(
      ".hero__title",
      { autoAlpha: 1, y: 0, scale: 1 },
      { autoAlpha: 0, y: -60, scale: 0.96, duration: 0.25 },
      "-=0.05",
    )
    .fromTo(".navbar", { autoAlpha: 1 }, { autoAlpha: 0, duration: 0.18 }, "<")

    /* ── Phase 2 — Imersão na janela ─────────────────
       O vídeo já está rodando (opacity:0); o scroll
       revela-o gradualmente junto com o zoom.        */
    .to(
      ".hero-window",
      { scale: 4.6, z: 700, force3D: true, duration: 1.1, ease: "none" },
      "<",
    )

    /* ── Phase 3 — Narrativa entra ───────────────────── */
    .fromTo(
      ".hero-narrative",
      { autoAlpha: 0 },
      { autoAlpha: 1, duration: 0.18, ease: "none" },
      "-=0.55",
    )
    .fromTo(
      splits.narrativeChars,
      { opacity: 0, y: 34, rotateX: -12 },
      {
        opacity: 1,
        y: 0,
        rotateX: 0,
        stagger: { each: 0.018, from: "start" },
        duration: 0.7,
        ease: "power3.out",
      },
      "<+=0.1",
    )

    /* ── Phase 4 — Narrativa sai ─────────────────────── */
    .fromTo(
      ".hero-narrative",
      { autoAlpha: 1, y: 0 },
      { autoAlpha: 0, y: -20, duration: 0.24, ease: "none" },
      "+=0.55",
    )

    /* ── Phase 5 — Reveal final ──────────────────────
       Fix: anima logo (img) + subtitle + CTA.
       Removido splits.revealChars (era sempre vazio). */
    .fromTo(
      ".hero-reveal",
      { autoAlpha: 0 },
      { autoAlpha: 1, duration: 0.3, ease: "none" },
      "-=0.08",
    )
    .fromTo(
      ".hero-reveal__logo",
      { opacity: 0, scale: 0.88, y: 24 },
      { opacity: 1, scale: 1, y: 0, duration: 0.9, ease: "power3.out" },
      "<+=0.1",
    )
    .fromTo(
      ".hero-reveal__subtitle",
      { autoAlpha: 0, y: 12 },
      { autoAlpha: 1, y: 0, duration: 0.6, ease: "none" },
      "-=0.28",
    )
    .fromTo(
      ".hero-reveal__cta",
      { autoAlpha: 0, y: 10 },
      { autoAlpha: 1, y: 0, duration: 0.5, ease: "none" },
      "-=0.18",
    );
}

//Init
setupMobileNav();

window.addEventListener("load", async () => {
  await document.fonts.ready;

  const splits = splitAllText();
  gsap.set(splits.heroChars, { opacity: 0, yPercent: 115 });

  setupScrollAnimation(splits);
  runPreloader(() => runEntrance(splits));
});
