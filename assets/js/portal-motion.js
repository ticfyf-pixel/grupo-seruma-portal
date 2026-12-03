(function () {
  const reduce = matchMedia("(prefers-reduced-motion: reduce)").matches;
  const coarse = matchMedia("(pointer: coarse)").matches;
  const mobile = matchMedia("(max-width: 720px)").matches;
  const gsapOk = typeof gsap !== "undefined";
  if (gsapOk && typeof ScrollTrigger !== "undefined") gsap.registerPlugin(ScrollTrigger);
  if (reduce) document.documentElement.classList.add("reduce");

  const PHRASES = ["Un grupo.", "Dos empresas.", "Un mismo compromiso."];

  function onceIn(el, fn, opt) {
    if (!el) return;
    const obs = new IntersectionObserver((entries) => {
      entries.forEach((en) => {
        if (!en.isIntersecting) return;
        fn(en.target);
        obs.unobserve(en.target);
      });
    }, opt || { threshold: 0.35 });
    obs.observe(el);
  }

  function heroIn() {
    const title = document.querySelector(".hero-title");
    const words = Array.from(document.querySelectorAll(".mask-word > span"));
    const late = Array.from(document.querySelectorAll(".hero-late"));
    if (!title) return;
    if (reduce) {
      title.classList.add("is-in");
      late.forEach((el) => el.classList.add("is-in"));
      return;
    }
    words.forEach((el, i) => {
      el.style.transitionDelay = i * 70 + "ms";
    });
    requestAnimationFrame(() => title.classList.add("is-in"));
    window.setTimeout(() => {
      late.forEach((el) => el.classList.add("is-in"));
    }, words.length * 70 + 420);
  }

  function heroFlip() {
    const root = document.getElementById("heroFlip");
    if (!root || reduce) return;
    const live = root.querySelector("[data-flip]");
    if (!live) return;
    live.classList.add("sr-only");
    const longest = PHRASES.reduce((a, b) => (a.length >= b.length ? a : b));
    const sizer = document.createElement("span");
    sizer.className = "flip-sizer";
    sizer.setAttribute("aria-hidden", "true");
    sizer.textContent = longest;
    const board = document.createElement("span");
    board.className = "flip-board";
    board.setAttribute("aria-hidden", "true");
    root.appendChild(sizer);
    root.appendChild(board);

    function makeRow(phrase) {
      const row = document.createElement("span");
      row.className = "flip-row";
      Array.from(phrase).forEach((ch) => {
        const s = document.createElement("span");
        s.className = "flip-ch";
        s.textContent = ch === " " ? "\u00a0" : ch;
        row.appendChild(s);
      });
      return row;
    }

    let i = 0;
    let current = makeRow(PHRASES[0]);
    board.appendChild(current);
    live.textContent = PHRASES[0];
    let busy = false;
    let timer = 0;

    function cycle() {
      if (busy || document.hidden || root.closest(".offscreen")) return;
      busy = true;
      const nextI = (i + 1) % PHRASES.length;
      const incoming = makeRow(PHRASES[nextI]);
      Array.from(incoming.children).forEach((ch) => {
        ch.style.transform = "rotateX(-90deg)";
      });
      board.appendChild(incoming);
      const outChars = Array.from(current.children);
      const inChars = Array.from(incoming.children);
      const n = Math.max(outChars.length, inChars.length);
      for (let k = 0; k < n; k += 1) {
        window.setTimeout(() => {
          const ease = "transform .45s cubic-bezier(.22,1,.36,1)";
          if (outChars[k]) {
            outChars[k].style.transition = ease;
            outChars[k].style.transform = "rotateX(90deg)";
          }
          if (inChars[k]) {
            inChars[k].style.transition = ease;
            inChars[k].style.transform = "rotateX(0deg)";
          }
        }, k * 28);
      }
      window.setTimeout(() => {
        current.remove();
        current = incoming;
        i = nextI;
        live.textContent = PHRASES[i];
        busy = false;
      }, n * 28 + 460);
    }

    function arm() {
      if (timer) return;
      timer = window.setInterval(cycle, 2500);
    }
    function halt() {
      if (!timer) return;
      window.clearInterval(timer);
      timer = 0;
    }
    const hero = document.getElementById("hero");
    if (hero) {
      new IntersectionObserver((entries) => {
        const on = entries[0] && entries[0].isIntersecting && !document.hidden;
        if (on) arm();
        else halt();
      }, { threshold: 0.08 }).observe(hero);
    }
    document.addEventListener("visibilitychange", () => {
      if (document.hidden) halt();
      else if (hero && !hero.classList.contains("offscreen")) arm();
    });
    arm();
  }

  function tape() {
    const track = document.getElementById("tapeTrack");
    const section = document.getElementById("empresas");
    if (!track || reduce) return;
    let tween = null;
    if (gsapOk) {
      track.style.animation = "none";
      tween = gsap.to(track, { xPercent: -50, duration: 28, ease: "none", repeat: -1 });
      if (typeof ScrollTrigger !== "undefined" && section) {
        ScrollTrigger.create({
          trigger: section,
          start: "top bottom",
          end: "bottom top",
          onUpdate: (self) => {
            tween.timeScale(1 + Math.min(2.4, Math.abs(self.getVelocity()) / 1600));
          }
        });
      }
    }
    if (!section) return;
    new IntersectionObserver((entries) => {
      const on = entries[0] && entries[0].isIntersecting && !document.hidden;
      if (tween) tween.paused(!on);
      else track.style.animationPlayState = on ? "running" : "paused";
    }, { threshold: 0.01 }).observe(section);
  }

  function lightCopy() {
    const p = document.getElementById("lightCopy");
    if (!p || p.querySelector(".marker")) return;
    const raw = p.textContent.trim().split(/(\s+)/);
    p.textContent = "";
    raw.forEach((part) => {
      if (!part.trim()) {
        p.appendChild(document.createTextNode(part));
        return;
      }
      const s = document.createElement("span");
      s.className = "w";
      s.textContent = part;
      p.appendChild(s);
    });
    const words = Array.from(p.querySelectorAll(".w"));
    if (reduce) {
      words.forEach((w) => w.classList.add("on"));
      return;
    }
    if (gsapOk && typeof ScrollTrigger !== "undefined") {
      gsap.to(words, {
        color: "#181818",
        stagger: 0.08,
        ease: "none",
        scrollTrigger: {
          trigger: p,
          start: "top 78%",
          end: "bottom 42%",
          scrub: 0.6
        }
      });
      return;
    }
    onceIn(p, () => {
      words.forEach((w, i) => window.setTimeout(() => w.classList.add("on"), i * 60));
    }, { threshold: 0.2 });
  }

  function titles() {
    document.querySelectorAll(".title-fx").forEach((el) => {
      if (reduce) {
        el.classList.add("is-in");
        return;
      }
      onceIn(el, (node) => node.classList.add("is-in"), { threshold: 0.45 });
    });
  }

  function pillars() {
    const items = Array.from(document.querySelectorAll(".pillar-fx"));
    if (!items.length) return;
    if (reduce) {
      items.forEach((el) => el.classList.add("is-in"));
      return;
    }
    const list = items[0].parentElement;
    onceIn(list, () => {
      items.forEach((el, i) => {
        window.setTimeout(() => el.classList.add("is-in"), i * 140);
      });
    }, { threshold: 0.35 });
  }

  function magnetic() {
    if (reduce || coarse) return;
    document.querySelectorAll(".btn").forEach((btn) => {
      btn.addEventListener("pointermove", (e) => {
        const r = btn.getBoundingClientRect();
        const x = (e.clientX - r.left - r.width / 2) * 0.22;
        const y = (e.clientY - r.top - r.height / 2) * 0.28;
        btn.style.transform = "translate(" + x.toFixed(1) + "px," + y.toFixed(1) + "px)";
      });
      btn.addEventListener("pointerleave", () => {
        btn.style.transform = "";
      });
    });
  }

  function tilt() {
    if (reduce || coarse || mobile) return;
    document.querySelectorAll(".card").forEach((card) => {
      const logo = card.querySelector(".logo-pill");
      card.addEventListener("pointermove", (e) => {
        if (!card.classList.contains("in")) return;
        const r = card.getBoundingClientRect();
        const px = (e.clientX - r.left) / r.width;
        const py = (e.clientY - r.top) / r.height;
        const rx = Math.max(-6, Math.min(6, (0.5 - py) * 12));
        const ry = Math.max(-6, Math.min(6, (px - 0.5) * 12));
        card.style.transform = "rotateX(" + rx.toFixed(2) + "deg) rotateY(" + ry.toFixed(2) + "deg)";
        card.style.setProperty("--mx", (px * 100).toFixed(1) + "%");
        card.style.setProperty("--my", (py * 100).toFixed(1) + "%");
        if (logo) logo.style.transform = "translateY(-8px)";
      });
      card.addEventListener("pointerleave", () => {
        card.style.transform = "";
        if (logo) logo.style.transform = "";
      });
    });
  }

  function pauseOffscreen() {
    const hero = document.getElementById("hero");
    if (!hero) return;
    new IntersectionObserver((entries) => {
      const on = entries[0] && entries[0].isIntersecting;
      hero.classList.toggle("offscreen", !on);
    }, { threshold: 0.02 }).observe(hero);
  }

  const fontsReady = document.fonts && document.fonts.ready ? document.fonts.ready : Promise.resolve();
  Promise.race([
    fontsReady,
    new Promise((res) => window.setTimeout(res, 450))
  ]).then(() => {
    heroIn();
    heroFlip();
  });
  window.setTimeout(() => {
    const title = document.querySelector(".hero-title");
    if (title && !title.classList.contains("is-in")) title.classList.add("is-in");
    document.querySelectorAll(".hero-late").forEach((el) => {
      if (!el.classList.contains("is-in")) el.classList.add("is-in");
    });
  }, 1600);
  tape();
  lightCopy();
  titles();
  pillars();
  magnetic();
  tilt();
  pauseOffscreen();
})();
