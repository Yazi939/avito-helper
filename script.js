(() => {
  const prefersReduced = window.matchMedia("(prefers-reduced-motion: reduce)").matches;
  const headerOffset = 90;

  let lenis = null;

  if (!prefersReduced && typeof Lenis !== "undefined") {
    lenis = new Lenis({
      duration: 1.15,
      easing: (t) => Math.min(1, 1.001 - Math.pow(2, -10 * t)),
      smoothWheel: true,
      touchMultiplier: 1.2,
    });

    const raf = (time) => {
      lenis.raf(time);
      requestAnimationFrame(raf);
    };
    requestAnimationFrame(raf);
  }

  const scrollToTarget = (target, instant = false) => {
    if (!target) return;

    if (target === "top") {
      if (lenis) {
        lenis.scrollTo(0, { immediate: instant, offset: 0 });
      } else {
        window.scrollTo({ top: 0, behavior: instant ? "auto" : "smooth" });
      }
      return;
    }

    const el = typeof target === "string" ? document.querySelector(target) : target;
    if (!el) return;

    if (lenis) {
      lenis.scrollTo(el, {
        offset: -headerOffset,
        immediate: instant,
        duration: 1.2,
      });
    } else {
      const top = el.getBoundingClientRect().top + window.scrollY - headerOffset;
      window.scrollTo({ top, behavior: instant ? "auto" : "smooth" });
    }
  };

  document.querySelectorAll('a[href^="#"]').forEach((link) => {
    link.addEventListener("click", (e) => {
      const href = link.getAttribute("href");
      if (!href || href === "#") {
        e.preventDefault();
        scrollToTarget("top");
        return;
      }

      const el = document.querySelector(href);
      if (!el) return;

      e.preventDefault();
      scrollToTarget(el);
      history.pushState(null, "", href);
    });
  });

  const logo = document.querySelector("[data-scroll-to='top']");
  if (logo) {
    logo.addEventListener("click", (e) => {
      e.preventDefault();
      scrollToTarget("top");
      history.pushState(null, "", window.location.pathname);
    });
  }

  const burger = document.getElementById("burger");
  const nav = document.getElementById("nav");

  if (burger && nav) {
    burger.addEventListener("click", () => {
      nav.classList.toggle("nav--open");
      burger.classList.toggle("burger--open");
    });

    nav.querySelectorAll("a").forEach((link) => {
      link.addEventListener("click", () => {
        nav.classList.remove("nav--open");
        burger.classList.remove("burger--open");
      });
    });
  }

  const reveals = document.querySelectorAll(".reveal");
  if (reveals.length) {
    if (prefersReduced) {
      reveals.forEach((el) => el.classList.add("is-visible"));
    } else {
      const io = new IntersectionObserver(
        (entries) => {
          entries.forEach((entry) => {
            if (entry.isIntersecting) {
              entry.target.classList.add("is-visible");
              io.unobserve(entry.target);
            }
          });
        },
        { threshold: 0.12, rootMargin: "0px 0px -40px 0px" }
      );

      reveals.forEach((el, i) => {
        el.style.transitionDelay = `${Math.min(i % 5, 4) * 60}ms`;
        io.observe(el);
      });
    }
  }

})();
