(() => {
  const { gsap, ScrollTrigger, ScrollSmoother, SplitText } = window;
  if (!gsap || !ScrollTrigger) return;

  gsap.registerPlugin(ScrollTrigger);
  if (ScrollSmoother) gsap.registerPlugin(ScrollSmoother);
  if (SplitText) gsap.registerPlugin(SplitText);

  const intro = document.getElementById("page-intro");
  const header = document.querySelector(".site-header");
  const headerInner = header.querySelector(".header-inner");
  const hero = document.getElementById("inicio");
  const heroTitle = hero.querySelector("h1");
  const heroLead = hero.querySelector(".hero-copy > p");
  const heroPhoto = hero.querySelector(".hero-media img");
  const heroButtons = Array.from(hero.querySelectorAll(".button-group .button"));
  const process = document.getElementById("como-funciona");
  const stage = process.querySelector(".process-stage");
  const steps = Array.from(process.querySelectorAll(".step"));
  const photos = Array.from(process.querySelectorAll(".process-photo img"));

  // Textos e painéis já revelados não se repetem ao rolar de volta.
  const revealed = new WeakSet();

  function pinSteps(compact) {
    process.classList.add("has-pinned-steps");

    if (stage.offsetHeight > window.innerHeight - header.offsetHeight + 2) {
      process.classList.remove("has-pinned-steps");
      return false;
    }

    gsap.set(steps.slice(1), { opacity: 0, y: 14 });
    gsap.set(photos.slice(1), { scale: 1.04 });

    const sequence = gsap.timeline({
      scrollTrigger: {
        id: "process-steps",
        trigger: stage,
        start: () => `top ${header.offsetHeight}`,
        end: () => `+=${Math.round(gsap.utils.clamp(800, 1500, window.innerHeight * (compact ? 1.1 : 1.35)))}`,
        pin: true,
        scrub: 0.7,
        invalidateOnRefresh: true,
      },
    });

    steps.slice(1).forEach((step, index) => {
      const start = 0.9 + index;
      const photo = photos[index + 1];

      if (compact) {
        sequence.to(steps[index], { opacity: 0, y: -8, duration: 0.28, ease: "sine.inOut" }, start);
      }

      sequence
        .to(photo, { opacity: 1, duration: 0.49, ease: "sine.inOut" }, start)
        .to(photo, { scale: 1, duration: 0.7, ease: "power2.out" }, start)
        .to(step, { opacity: 1, y: 0, duration: 0.4, ease: "power2.out" }, start + (compact ? 0.17 : 0.04));
    });

    return true;
  }

  document.fonts.ready.then(() => {
    const media = gsap.matchMedia();

    media.add({
      motion: "(prefers-reduced-motion: no-preference)",
      compact: "(max-width: 48rem)",
      roomy: "(min-height: 40rem)",
      smoothDesktop: "(width > 64rem) and (pointer: fine) and (hover: hover)",
    }, (context) => {
      const { motion, compact, roomy, smoothDesktop } = context.conditions;
      if (!motion) return;

      const root = document.documentElement;
      let smoother;
      let anchorFocus;
      let anchorScroll;

      if (smoothDesktop && ScrollSmoother) {
        root.classList.add("has-scroll-smoother");
        smoother = ScrollSmoother.create({
          wrapper: "#smooth-wrapper",
          content: "#smooth-content",
          smooth: 1,
          ease: "expo",
          effects: true,
          onUpdate: scheduleNavigationUpdate,
          onFocusIn: (_smoother, event) => event.target !== anchorFocus,
        });
      }

      const scrollToTarget = (target, animate) => {
        if (smoother) {
          smoother.wrapper().scrollTop = 0;
          const position = `top ${header.offsetHeight + 16}px`;

          if (animate) {
            const top = gsap.utils.clamp(0, ScrollTrigger.maxScroll(window), smoother.offset(target, position));
            const distance = Math.abs(top - smoother.scrollTop());

            anchorScroll?.kill();
            anchorScroll = gsap.to(smoother, {
              scrollTop: top,
              duration: gsap.utils.clamp(0.7, 1.5, 0.6 + distance / 4000),
              ease: "power3.inOut",
            });
          } else {
            const top = gsap.utils.clamp(0, ScrollTrigger.maxScroll(window), smoother.offset(target, position));
            if (Math.abs(window.scrollY - top) > 1) smoother.scrollTo(top, false);
          }
        } else {
          target.scrollIntoView({ behavior: "instant" });
        }
      };

      // Qualquer gesto do visitante interrompe a rolagem automática.
      const stopAnchorScroll = () => anchorScroll?.kill();

      const alignHash = () => {
        const target = document.getElementById(location.hash.slice(1));
        if (target) scrollToTarget(target, false);
      };

      const navigateAnchor = (event) => {
        if (event.defaultPrevented || event.button !== 0 || event.metaKey || event.ctrlKey || event.shiftKey || event.altKey) return;

        const link = event.target.closest('a[href^="#"]');
        if (!link || link.hasAttribute("download") || (link.target && link.target !== "_self")) return;

        const target = document.getElementById(link.hash.slice(1));
        if (!target) return;

        event.preventDefault();
        if (location.hash !== link.hash) history.pushState(null, "", link.hash);

        anchorFocus = target;
        target.focus({ preventScroll: true });
        anchorFocus = null;
        scrollToTarget(target, true);
      };

      if (smoother) {
        document.addEventListener("click", navigateAnchor);
        window.addEventListener("wheel", stopAnchorScroll, { passive: true });
        window.addEventListener("keydown", stopAnchorScroll);
        window.addEventListener("pointerdown", stopAnchorScroll);
        window.addEventListener("hashchange", alignHash);
      }

      const pinned = roomy && pinSteps(compact);
      const text = Array.from(document.querySelectorAll("[data-reveal]"));
      text.push(...process.querySelectorAll(pinned ? ".step:first-child .step-copy > *" : ".step-copy > *"));
      const activeSplits = new Map();
      const panels = [
        { element: document.querySelector(".about-photo"), yPercent: 5 },
        { element: document.querySelector(".partner-panel"), yPercent: 5 },
        { element: document.querySelector(".contact-panel"), yPercent: 6 },
      ];

      context.add("revealText", (element, delay = 0) => {
        if (revealed.has(element)) return;
        revealed.add(element);

        if (!SplitText || !element.matches("h1, h2")) {
          gsap.fromTo(element, { opacity: 0, y: 22 }, {
            opacity: 1,
            y: 0,
            delay,
            duration: 1,
            ease: "power3.out",
            overwrite: "auto",
            clearProps: "opacity,transform",
          });
          return;
        }

        const split = SplitText.create(element, {
          type: "lines,words",
          tag: "span",
          linesClass: "reveal-line",
          wordsClass: "reveal-word",
          reduceWhiteSpace: false,
        });
        activeSplits.set(element, split);
        gsap.set(element, { clearProps: "opacity" });
        gsap.fromTo(split.words, { opacity: 0, y: element === heroTitle ? "0.55em" : "0.4em" }, {
          opacity: 1,
          y: 0,
          delay,
          duration: element === heroTitle ? 1.2 : 1.05,
          stagger: element === heroTitle ? 0.075 : 0.05,
          ease: "power3.out",
          onComplete: () => {
            activeSplits.delete(element);
            split.revert();
          },
        });
      });

      context.add("revealPanel", ({ element, yPercent }) => {
        if (revealed.has(element)) return;
        revealed.add(element);
        gsap.fromTo(element, { opacity: 0, yPercent, scale: 0.985 }, {
          opacity: 1,
          yPercent: 0,
          scale: 1,
          duration: 1.2,
          ease: "power3.out",
          overwrite: "auto",
        });
      });

      const benefits = document.querySelector(".benefits-grid");
      gsap.timeline({
        scrollTrigger: {
          trigger: benefits,
          start: "top 98%",
          end: "top 63%",
          scrub: 0.7,
          invalidateOnRefresh: true,
        },
      })
        .fromTo(benefits, { y: 34, scale: 0.985 }, { y: 0, scale: 1, duration: 1, ease: "none" }, 0)
        .fromTo(benefits.children, { opacity: 0 }, { opacity: 1, duration: 0.62, stagger: 0.12, ease: "none" }, 0);

      ScrollTrigger.create({
        trigger: benefits,
        start: "top 90%",
        end: () => `bottom ${header.offsetHeight}`,
        toggleClass: "is-cycling",
      });

      ScrollTrigger.refresh();
      alignHash();
      ScrollTrigger.update();

      const isBelow = (element) => element.getBoundingClientRect().top >= window.innerHeight;
      const isVisible = (element) => !isBelow(element) && element.getBoundingClientRect().bottom > header.offsetHeight;
      const reveals = new Map(text.map((element) => [element, (delay) => context.revealText(element, delay)]));
      panels.forEach((panel) => reveals.set(panel.element, () => context.revealPanel(panel)));

      // Observa fora da linha principal e escalona os itens que chegam juntos.
      const entrances = new IntersectionObserver((entries) => {
        entries
          .filter((entry) => entry.isIntersecting)
          .forEach(({ target }, index) => {
            entrances.unobserve(target);
            reveals.get(target)(Math.min(index * 0.08, 0.32));
          });
      }, { rootMargin: "0px 0px -8% 0px" });

      const openAtHero = isVisible(heroTitle);
      const openingElements = openAtHero ? [headerInner, heroPhoto, ...heroButtons] : [headerInner];
      let openingPlayed = !intro.open;

      // Sem a abertura, o que já está na tela permanece visível.
      const pending = Array.from(reveals.keys())
        .filter((element) => !revealed.has(element) && (intro.open || isBelow(element)));
      gsap.set(pending, { opacity: 0 });
      if (!intro.open) {
        reveals.forEach((_reveal, element) => {
          if (!pending.includes(element)) revealed.add(element);
        });
      }

      const observePending = () => pending
        .filter((element) => !revealed.has(element))
        .forEach((element) => entrances.observe(element));

      context.add("revealOpening", () => {
        if (openingPlayed) return;
        openingPlayed = true;

        const opening = gsap.timeline({ defaults: { ease: "power3.out", clearProps: "opacity,transform" } });
        opening.fromTo(headerInner, { opacity: 0, y: -14 }, { opacity: 1, y: 0, duration: 1 }, 0.35);

        if (openAtHero) {
          opening
            .fromTo(heroPhoto, { opacity: 0, scale: 1.05, transformOrigin: "50% 0%" }, { opacity: 1, scale: 1, duration: 1.9 }, 0)
            .fromTo(heroButtons, { opacity: 0, y: 18 }, { opacity: 1, y: 0, duration: 1, stagger: 0.09 }, 0.85);
          context.revealText(heroTitle, 0.35);
          context.revealText(heroLead, 0.7);
        }

        observePending();
      });

      const startOpening = (event) => {
        if (event.target === intro && event.animationName === "preloader-exit" && !event.pseudoElement) {
          context.revealOpening();
        }
      };

      const finishIntro = () => {
        if (location.hash) {
          ScrollTrigger.refresh();
          alignHash();
        }
        context.revealOpening();
      };

      if (intro.open) {
        gsap.set(openingElements, { opacity: 0 });
        intro.addEventListener("animationstart", startOpening);
        intro.addEventListener("close", finishIntro, { once: true });
        if (intro.classList.contains("is-leaving")) context.revealOpening();
      } else {
        observePending();
      }

      return () => {
        activeSplits.forEach((split) => split.revert());
        root.classList.remove("has-scroll-smoother");
        process.classList.remove("has-pinned-steps");
        benefits.classList.remove("is-cycling");
        stopAnchorScroll();
        window.removeEventListener("wheel", stopAnchorScroll);
        window.removeEventListener("keydown", stopAnchorScroll);
        window.removeEventListener("pointerdown", stopAnchorScroll);
        document.removeEventListener("click", navigateAnchor);
        window.removeEventListener("hashchange", alignHash);
        intro.removeEventListener("animationstart", startOpening);
        intro.removeEventListener("close", finishIntro);
        entrances.disconnect();
      };
    });
  });
})();
