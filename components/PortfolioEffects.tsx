"use client";

import { useEffect } from "react";
import { gsap } from "gsap";
import { ScrollTrigger } from "gsap/ScrollTrigger";

const TITLES = [
  "Business development",
  "FMCG & brand development",
  "Commercial strategy",
  "Leadership & operations",
];
const DESCRIPTIONS = [
  "Identifying commercial opportunities, building strategic partnerships and developing routes to sustainable growth.",
  "Connecting consumer insights, product positioning and distribution to build stronger brands.",
  "Translating market intelligence into focused commercial decisions and practical growth plans.",
  "Aligning people, processes and performance to deliver effective business execution.",
];

/**
 * All of the page's client-side motion and interactivity, ported from the
 * original inline scripts: expertise orbit, FAQ accordion animation, GSAP
 * scroll reveals, pinned career card stack, heading fill reveal, back-to-top
 * button, FAQ portrait sizing and the footer name slide-in.
 */
export default function PortfolioEffects() {
  useEffect(() => {
    gsap.registerPlugin(ScrollTrigger);

    const cleanups: Array<() => void> = [];
    const on = <K extends keyof WindowEventMap>(
      target: Window | Element | Document,
      type: K | string,
      fn: EventListener,
      opts?: AddEventListenerOptions,
    ) => {
      target.addEventListener(type, fn, opts);
      cleanups.push(() => target.removeEventListener(type, fn, opts));
    };
    const reducedMotion = matchMedia("(prefers-reduced-motion: reduce)").matches;
    const $ = <T extends Element = HTMLElement>(sel: string) => document.querySelector<T>(sel as string) as T | null;
    const $$ = <T extends Element = HTMLElement>(sel: string) => [...document.querySelectorAll<T>(sel)];

    const ctx = gsap.context(() => {});
    const mm = gsap.matchMedia();

    /* ---------- Expertise orbit ---------- */
    let current = 0;
    let orbitStep = 0;
    let orbitTween: gsap.core.Tween | undefined;
    let pin: ScrollTrigger | null = null;
    const orbs = $$(".orb");
    const orbit = $(".orbit");

    function position(n: number, animate: boolean) {
      const state = { step: orbitStep };
      function paint(step: number) {
        orbitStep = step;
        if (!orbit) return;
        const radius = orbit.clientWidth * 0.32;
        orbs.forEach((el, i) => {
          const angle = ((i - step) * Math.PI) / 2 - Math.PI / 2 + 0.32;
          const active = Math.max(0, 1 - Math.abs(i - step));
          const scale = 0.72 + 0.4 * active;
          el.style.transform = `translate(-50%,-50%) translate(${Math.cos(angle) * radius}px,${Math.sin(angle) * radius}px) scale(${scale})`;
          el.style.opacity = String(0.32 + 0.68 * active);
          el.style.filter = `blur(${3 * (1 - active)}px)`;
          el.style.zIndex = active > 0.5 ? "3" : "1";
        });
      }
      orbitTween?.kill();
      if (animate && !reducedMotion) {
        orbitTween = gsap.to(state, {
          step: n,
          duration: 0.85,
          ease: "power2.inOut",
          onUpdate: () => paint(state.step),
          onComplete: () => paint(n),
        });
      } else paint(n);
    }

    function setStep(n: number) {
      current = n;
      const num = $("#orbit-num");
      const title = $("#expert-title");
      const desc = $("#expert-desc");
      if (num) num.textContent = String(n + 1).padStart(2, "0");
      if (title) title.textContent = TITLES[n];
      if (desc) desc.textContent = DESCRIPTIONS[n];
      $$("[data-step]").forEach((b, i) => b.classList.toggle("active", i === n));
      position(n, true);
    }

    on(window, "resize", () => position(current, false));
    position(0, false);

    $$<HTMLButtonElement>("[data-step]").forEach((b) =>
      on(b, "click", () => {
        const n = Number(b.dataset.step);
        if (pin) window.scrollTo({ top: pin.start + ((pin.end - pin.start) * (n + 0.2)) / 4, behavior: "smooth" });
        else setStep(n);
      }),
    );

    /* ---------- FAQ accordion animation ---------- */
    $$<HTMLDetailsElement>("details").forEach((d) => {
      const summary = d.querySelector("summary");
      if (!summary) return;
      on(summary, "click", (e) => {
        if (reducedMotion) return;
        e.preventDefault();
        if (d.dataset.busy) return;
        const p = d.querySelector("p");
        d.dataset.busy = "1";
        if (d.open) {
          gsap.to(p, {
            height: 0,
            opacity: 0,
            marginTop: 0,
            duration: 0.35,
            onComplete: () => {
              d.open = false;
              gsap.set(p, { clearProps: "all" });
              delete d.dataset.busy;
            },
          });
        } else {
          $$<HTMLDetailsElement>("details[open]").forEach((o) => {
            if (o !== d && !o.dataset.busy) o.querySelector("summary")?.click();
          });
          d.open = true;
          gsap.from(p, {
            height: 0,
            opacity: 0,
            marginTop: 0,
            duration: 0.5,
            ease: "power2.out",
            onComplete: () => {
              gsap.set(p, { clearProps: "all" });
              delete d.dataset.busy;
            },
          });
        }
      });
    });

    /* ---------- Scroll reveals ---------- */
    if (!reducedMotion) {
      ctx.add(() => {
        gsap.from(".hero-copy > *", { y: 55, opacity: 0, stagger: 0.15, duration: 1.15, ease: "power3.out" });
        gsap.fromTo(".hero-img", { scale: 1.08 }, { scale: 1, duration: 1.8 });
        // Parallax only where the hero image is a full-bleed background.
        mm.add("(min-width: 761px)", () => {
          gsap.to(".hero-img", {
            yPercent: 13,
            scrollTrigger: { trigger: ".hero", start: "top top", end: "bottom top", scrub: 1.4 },
          });
        });

        mm.add("(min-width: 901px) and (min-height: 601px)", () => {
          pin = ScrollTrigger.create({
            trigger: ".expert",
            start: "top top",
            end: "+=1800",
            pin: true,
            scrub: 1,
            onUpdate: (s) => {
              const n = Math.min(3, Math.floor(s.progress * 4));
              if (n !== current) setStep(n);
            },
          });
          return () => {
            pin = null;
          };
        });

        const reveal = (el: Element) =>
          gsap.from(el, {
            y: 55,
            opacity: 0,
            duration: 1.25,
            ease: "power3.out",
            scrollTrigger: { trigger: el, start: "top 88%", once: true },
          });
        $$(
          ".experience .eyebrow,.intro h2,.intro p,.faq .sticky,.faq details,.contact .eyebrow,.contact h2,.contact p,.contact .cta,.contact img,.footer-grid > div",
        ).forEach(reveal);

        gsap.from(".quote-content > *", {
          y: 65,
          opacity: 0,
          stagger: 0.18,
          duration: 1.4,
          ease: "power3.out",
          scrollTrigger: { trigger: ".quote", start: "top 65%", once: true },
        });
        gsap.fromTo(
          ".quote img",
          { scale: 1.12 },
          {
            scale: 1,
            ease: "none",
            scrollTrigger: { trigger: ".quote", start: "top bottom", end: "bottom top", scrub: 1.5 },
          },
        );
        gsap.to(".progress", { width: "100%", ease: "none", scrollTrigger: { start: 0, end: "max", scrub: 1.4 } });
      });
    }

    /* ---------- Pinned career card stack ---------- */
    const stack = $(".career-stack");
    const stage = stack?.querySelector<HTMLElement>(".career-stage");
    if (stack && stage) {
      const cards = [...stage.querySelectorAll<HTMLElement>(".career")];
      const hold = 0.85;
      const move = 1.05;
      const total = cards.length * hold + (cards.length - 1) * move;
      const distance = () => Math.max(240, innerHeight * 0.46) * total;
      const off = () => stage.clientHeight + 40;
      // Pinned stack on large screens only; re-evaluated on resize/rotation so
      // the layout switches cleanly between stacked and plain-list modes.
      mm.add("(min-width: 901px) and (min-height: 601px) and (prefers-reduced-motion: no-preference)", () => {
        stack.classList.add("stack-active");
        cards.forEach((c, i) => (c.style.zIndex = String(i + 1)));
        gsap.set(cards.slice(1), { y: off });
        const tl = gsap.timeline({
          scrollTrigger: {
            trigger: stack,
            start: "top top",
            end: () => "+=" + distance(),
            pin: stage,
            scrub: 1.35,
            anticipatePin: 1,
            invalidateOnRefresh: true,
          },
        });
        tl.to({}, { duration: hold });
        cards.slice(1).forEach((c) => {
          tl.fromTo(c, { y: off }, { y: 0, duration: move, ease: "power1.inOut", immediateRender: false }).to(
            {},
            { duration: hold },
          );
        });
        return () => {
          stack.classList.remove("stack-active");
          cards.forEach((c) => (c.style.zIndex = ""));
        };
      });
      on(window, "load", () => ScrollTrigger.refresh());
    }

    /* ---------- Heading fill reveal ---------- */
    if (!reducedMotion) {
      const heads = $$("h1,h2,.career h3,.footer-grid h3,.footer-name");
      heads.forEach((el) => {
        const ink = getComputedStyle(el).color;
        el.style.setProperty("--heading-ink", ink);
        el.style.setProperty("--heading-muted", "#c4c9c8");
        el.classList.add("heading-reveal");
      });
      cleanups.push(() =>
        heads.forEach((el) => {
          el.classList.remove("heading-reveal");
          el.style.removeProperty("--heading-ink");
          el.style.removeProperty("--heading-muted");
          el.style.removeProperty("--fill");
        }),
      );
      const paint = () => {
        heads.forEach((el) => {
          const r = el.getBoundingClientRect();
          let p = Math.max(0, Math.min(1, (innerHeight * 0.85 - r.top) / (innerHeight * 0.45)));
          if (el.closest(".career"))
            p = Math.max(0, Math.min(1, (innerHeight * 0.95 - r.top) / (innerHeight * 0.7)));
          if (el.classList.contains("footer-name")) {
            const remaining = Math.max(0, document.documentElement.scrollHeight - innerHeight - scrollY);
            const travel = Math.min(innerHeight * 0.45, Math.max(1, innerHeight * 0.85 - r.top + remaining));
            p = Math.max(0, Math.min(1, (innerHeight * 0.85 - r.top) / travel));
            if (remaining <= 2) p = 1;
          }
          el.style.setProperty("--fill", `${50 + 50 * p}%`);
        });
      };
      let pending = false;
      const update = () => {
        if (!pending) {
          pending = true;
          requestAnimationFrame(() => {
            paint();
            pending = false;
          });
        }
      };
      on(window, "scroll", update, { passive: true });
      on(window, "resize", update);
      gsap.ticker.add(paint);
      cleanups.push(() => gsap.ticker.remove(paint));
      paint();
    }

    /* ---------- Back to top ---------- */
    const backTop = $("#back-top");
    if (backTop) {
      const showBackTop = () => backTop.classList.toggle("visible", scrollY > 30);
      on(window, "scroll", showBackTop, { passive: true });
      showBackTop();
      on(backTop, "click", () =>
        window.scrollTo({ top: 0, behavior: reducedMotion ? "instant" : "smooth" }),
      );
    }

    /* ---------- FAQ portrait width matches heading ---------- */
    const heading = $(".faq .sticky h2");
    const portrait = $(".faq-portrait");
    const sizePortrait = () => {
      if (!heading || !portrait) return;
      const node = heading.firstChild;
      if (!node || node.nodeType !== 3) return;
      const range = document.createRange();
      range.setStart(node, 0);
      range.setEnd(node, Math.min((node as Text).length, 16));
      const rects = [...range.getClientRects()];
      if (rects.length) {
        const left = heading.getBoundingClientRect().left;
        portrait.style.setProperty(
          "--faq-title-width",
          Math.ceil(Math.max(...rects.map((r) => r.right)) - left) + "px",
        );
      }
    };
    sizePortrait();
    document.fonts?.ready.then(sizePortrait);
    on(window, "resize", sizePortrait);
    if (window.ResizeObserver && heading) {
      const ro = new ResizeObserver(sizePortrait);
      ro.observe(heading);
      cleanups.push(() => ro.disconnect());
    }

    /* ---------- Footer name slide-in ---------- */
    const name = $(".footer-name");
    const footer = name?.closest("footer");
    if (name && footer && !reducedMotion) {
      let target = 100;
      let pos = 100;
      let last = 0;
      let frame = 0;
      name.style.transform = "translateX(100vw)";
      const animateFooter = (now: number) => {
        const dt = last ? Math.min((now - last) / 1000, 0.05) : 1 / 60;
        last = now;
        const delta = target - pos;
        const step = Math.min(Math.abs(delta), 28 * dt, Math.abs(delta) * (1 - Math.exp(-dt / 0.65)));
        pos += Math.sign(delta) * step;
        if (Math.abs(target - pos) < 0.025) pos = target;
        name.style.transform = `translateX(${pos}vw)`;
        if (pos !== target) frame = requestAnimationFrame(animateFooter);
        else {
          frame = 0;
          last = 0;
        }
      };
      const slideFooter = () => {
        const r = footer.getBoundingClientRect();
        const remaining = Math.max(0, document.documentElement.scrollHeight - innerHeight - scrollY);
        const dist = Math.max(1, innerHeight - r.top + remaining);
        const progress = Math.max(0, Math.min(1, (innerHeight - r.top) / dist));
        target = 100 * (1 - progress);
        if (remaining <= 2) target = 0;
        if (!frame) {
          last = 0;
          frame = requestAnimationFrame(animateFooter);
        }
      };
      on(window, "scroll", slideFooter, { passive: true });
      on(window, "resize", slideFooter);
      on(window, "load", slideFooter);
      document.fonts?.ready.then(slideFooter);
      ScrollTrigger.addEventListener("refresh", slideFooter);
      cleanups.push(() => {
        ScrollTrigger.removeEventListener("refresh", slideFooter);
        cancelAnimationFrame(frame);
        name.style.transform = "";
      });
      slideFooter();
    }

    // Layout can shift once web fonts and images arrive; recalc pin positions.
    document.fonts?.ready.then(() => ScrollTrigger.refresh());

    return () => {
      orbitTween?.kill();
      mm.revert();
      ctx.revert();
      cleanups.forEach((fn) => fn());
    };
  }, []);

  return null;
}
