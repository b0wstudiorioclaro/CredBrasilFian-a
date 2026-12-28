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

  function wordPositions(element) {
    const { left, top } = element.getBoundingClientRect();
    const walker = document.createTreeWalker(element, NodeFilter.SHOW_TEXT);
    const range = document.createRange();
    const positions = [];

    for (let node = walker.nextNode(); node; node = walker.nextNode()) {
      for (const word of node.data.matchAll(/[^ \t\r\n\f]+/g)) {
        range.setStart(node, word.index);
        range.setEnd(node, word.index + word[0].length);
        const bounds = range.getBoundingClientRect();
        if (bounds.width) positions.push([bounds.left - left, bounds.top - top]);
      }
    }

    return positions;
  }

  function blurReveal(targets, direction, delay, stagger, onComplete) {
    return gsap.fromTo(targets, {
      opacity: 0,
      y: direction * -28,
      filter: "blur(9px)",
    }, {
      keyframes: [
        { y: direction * 4, opacity: 0.6, filter: "blur(4px)", duration: 0.27, ease: "power2.out" },
        { y: 0, opacity: 1, filter: "blur(0px)", duration: 0.25, ease: "power1.out" },
      ],
      delay,
      stagger,
      overwrite: "auto",
      onComplete,
    });
  }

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
        scrub: 0.25,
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

      if (smoothDesktop && ScrollSmoother) {
        root.classList.add("has-scroll-smoother");
        smoother = ScrollSmoother.create({
          wrapper: "#smooth-wrapper",
          content: "#smooth-content",
          smooth: 0.72,
          ease: "power2.out",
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
            smoother.scrollTo(target, true, position);
          } else {
            const top = gsap.utils.clamp(0, ScrollTrigger.maxScroll(window), smoother.offset(target, position));
            if (Math.abs(window.scrollY - top) > 1) smoother.scrollTo(top, false);
          }
        } else {
          target.scrollIntoView({ behavior: "instant" });
        }
      };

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
        window.addEventListener("hashchange", alignHash);
      }

      const pinned = roomy && pinSteps(compact);
      const text = Array.from(document.querySelectorAll("[data-reveal]"));
      text.push(...process.querySelectorAll(pinned ? ".step:first-child .step-copy > *" : ".step-copy > *"));
      const activeSplits = new Map();
      const panels = [
        { element: document.querySelector(".about-photo"), x: 0, yPercent: 6 },
        { element: document.querySelector(".partner-panel"), x: 0, yPercent: 5 },
        { element: document.querySelector(".contact-panel"), x: compact ? 0 : 34, yPercent: compact ? 8 : 0 },
      ];

      context.add("revealText", (element, direction, delay = 0) => {
        if (SplitText && element !== heroLead && element.matches("h1, h2, h3, p")) {
          activeSplits.get(element)?.revert();
          const isHeroTitle = element === heroTitle;
          const originalPositions = isHeroTitle ? [] : wordPositions(element);
          let preservesLayout = true;

          const restoreText = (split) => {
            if (activeSplits.get(element) === split) {
              activeSplits.delete(element);
              split.revert();
            }
          };

          const split = SplitText.create(element, {
            type: isHeroTitle ? "lines,words,chars" : "words",
            tag: "span",
            linesClass: "reveal-line",
            wordsClass: "reveal-word",
            charsClass: "reveal-char",
            mask: isHeroTitle ? "lines" : undefined,
            autoSplit: isHeroTitle,
            reduceWhiteSpace: false,
            onSplit: (self) => {
              if (isHeroTitle) {
                return gsap.fromTo(self.chars, {
                  opacity: 0,
                  yPercent: direction * 100,
                  rotationX: direction * -65,
                  transformOrigin: direction > 0 ? "50% 100%" : "50% 0%",
                  transformPerspective: 520,
                  filter: "blur(12px)",
                }, {
                  opacity: 1,
                  yPercent: 0,
                  rotationX: 0,
                  filter: "blur(0px)",
                  duration: 0.76,
                  delay,
                  stagger: { amount: 0.62 },
                  ease: "power4.out",
                  onComplete: () => restoreText(self),
                });
              }

              const positions = wordPositions(element);
              preservesLayout = positions.length === originalPositions.length && positions.every(([left, top], index) =>
                Math.abs(left - originalPositions[index][0]) <= 1 && Math.abs(top - originalPositions[index][1]) <= 1
              );

              if (!preservesLayout) return;

              const stagger = { amount: element.matches("h2, h3") ? 0.4 : 0.28 };
              return blurReveal(self.words, direction, delay, stagger, () => restoreText(self));
            },
          });

          if (preservesLayout) {
            activeSplits.set(element, split);
          } else {
            split.revert();
            activeSplits.delete(element);
            blurReveal(element, direction, delay, 0, () => gsap.set(element, { clearProps: "opacity,transform,filter" }));
          }
          return;
        }

        gsap.fromTo(element, { opacity: 0, y: 12 * direction }, {
          opacity: 1,
          y: 0,
          delay,
          duration: element === heroLead ? 0.56 : 0.36,
          ease: "power2.out",
          overwrite: "auto",
          clearProps: "opacity,transform",
        });
      });

      context.add("revealPanel", ({ element, x, yPercent }) => {
        gsap.fromTo(element, { opacity: 0, x, yPercent, scale: 0.98 }, {
          opacity: 1,
          x: 0,
          yPercent: 0,
          scale: 1,
          duration: 0.85,
          ease: "power3.out",
          overwrite: "auto",
        });
      });

      const watchEntrance = (element, enter) => {
        const reveal = (trigger) => {
          if (!intro.open && !ScrollTrigger.isRefreshing && trigger.isActive) enter(trigger.direction);
        };

        ScrollTrigger.create({
          trigger: element,
          pinnedContainer: pinned && stage.contains(element) ? stage : undefined,
          start: "top bottom",
          end: () => `bottom ${header.offsetHeight}`,
          onEnter: reveal,
          onEnterBack: reveal,
        });
      };

      text.forEach((element) => watchEntrance(element, (direction) => context.revealText(element, direction)));
      panels.forEach((panel) => watchEntrance(panel.element, () => context.revealPanel(panel)));

      const benefits = document.querySelector(".benefits-grid");
      gsap.timeline({
        scrollTrigger: {
          trigger: benefits,
          start: "top 98%",
          end: "top 63%",
          scrub: 0.4,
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
      if (intro.open) alignHash();
      ScrollTrigger.update();

      const isVisible = (element) => {
        const bounds = element.getBoundingClientRect();
        return bounds.top < window.innerHeight && bounds.bottom > header.offsetHeight;
      };
      const visible = text.filter(isVisible);
      const visiblePanels = panels.filter((panel) => isVisible(panel.element));
      const openAtHero = visible.includes(heroTitle);
      let openingPlayed = false;

      context.add("revealOpening", () => {
        if (openingPlayed) return;
        openingPlayed = true;

        const opening = gsap.timeline({ defaults: { ease: "power3.out", clearProps: "opacity,transform" } });
        opening.fromTo(headerInner, { opacity: 0, y: -18 }, { opacity: 1, y: 0, duration: 0.52 });

        if (openAtHero) {
          opening
            .fromTo(heroPhoto, { opacity: 0, scale: 1.045, transformOrigin: "50% 0%" }, { opacity: 1, scale: 1, duration: 1.14 }, 0.05)
            .fromTo(heroButtons, { opacity: 0, y: 18 }, { opacity: 1, y: 0, duration: 0.52, stagger: 0.07 }, 0.58);
        }

        gsap.set(visible, { clearProps: "opacity" });
        visible.forEach((element, index) => {
          const delay = element === heroTitle ? 0.18 : element === heroLead ? 0.49 : index * 0.04;
          context.revealText(element, 1, delay);
        });
        visiblePanels.forEach((panel) => context.revealPanel(panel));
      });

      const startOpening = (event) => {
        if (event.target === intro && event.animationName === "preloader-exit" && !event.pseudoElement) {
          context.revealOpening();
        }
      };

      const finishIntro = () => {
        ScrollTrigger.refresh();
        alignHash();
        context.revealOpening();
      };

      if (intro.open) {
        const openingElements = openAtHero ? [headerInner, heroPhoto, ...heroButtons] : [headerInner];
        gsap.set([...visible, ...openingElements, ...visiblePanels.map((panel) => panel.element)], { opacity: 0 });
        intro.addEventListener("animationstart", startOpening);
        intro.addEventListener("close", finishIntro, { once: true });
      }

      const faq = document.querySelector(".faq-list");
      let faqHeight = faq.offsetHeight;
      const faqResize = new ResizeObserver(() => {
        const height = faq.offsetHeight;
        if (height === faqHeight) return;
        faqHeight = height;

        ScrollTrigger.getAll()
          .filter(({ trigger }) => trigger?.closest?.("#contato"))
          .forEach((trigger) => trigger.refresh());
      });
      faqResize.observe(faq);

      return () => {
        activeSplits.forEach((split) => split.revert());
        root.classList.remove("has-scroll-smoother");
        process.classList.remove("has-pinned-steps");
        benefits.classList.remove("is-cycling");
        document.removeEventListener("click", navigateAnchor);
        window.removeEventListener("hashchange", alignHash);
        intro.removeEventListener("animationstart", startOpening);
        intro.removeEventListener("close", finishIntro);
        faqResize.disconnect();
      };
    });
  });
})();
