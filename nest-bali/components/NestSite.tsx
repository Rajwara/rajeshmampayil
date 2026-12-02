"use client";

import { useCallback, useEffect, useRef, useState } from "react";
import type { FormEvent } from "react";
import { VILLAS } from "@/lib/villas";

type Kind = "stay" | "invest";

const FILTERS = [
  { f: "all", label: "All villas" },
  { f: "1", label: "1 bedroom" },
  { f: "2", label: "2 bedrooms" },
  { f: "3", label: "3 bedrooms" },
  { f: "4", label: "4 bedrooms" },
];

const VILLA_OPTIONS = [
  "Any villa", "Jungle Loft", "Townhouse", "Hobbit House", "Aura Villa", "The Garden",
  "The Garden Lux", "The Denaya", "Riverside Nest", "Riverside Lux", "Lakeside", "Riverside Signature",
];

const plural = (n: number) => (n > 1 ? "s" : "");

/* Send a lead to the /api/leads route (fire-and-forget, like the original site). */
function postLead(form: HTMLFormElement) {
  try {
    const fd = new FormData(form);
    const code = (fd.get("areacode") || "").toString().trim();
    if (code) {
      const ph = (fd.get("phone") || "").toString().trim();
      fd.set("phone", `${code} ${ph}`.trim());
      fd.delete("areacode");
    }
    const body = new URLSearchParams(fd as unknown as Record<string, string>);
    fetch("/api/leads", {
      method: "POST",
      headers: { "Content-Type": "application/x-www-form-urlencoded" },
      body: body.toString(),
    }).catch(() => {});
  } catch {
    /* ignore */
  }
}

const iso = (d: Date) =>
  `${d.getFullYear()}-${String(d.getMonth() + 1).padStart(2, "0")}-${String(d.getDate()).padStart(2, "0")}`;

export default function NestSite() {
  const [scrolled, setScrolled] = useState(false);
  const [menuOpen, setMenuOpen] = useState(false);
  const [filter, setFilter] = useState("all");

  /* waitlist / brochure modal */
  const [modalOpen, setModalOpen] = useState(false);
  const [modalKind, setModalKind] = useState<Kind>("stay");
  const [interest, setInterest] = useState("stay");
  const [modalDone, setModalDone] = useState(false);
  const [wlDone, setWlDone] = useState(false);

  /* villa modal */
  const [vmOpen, setVmOpen] = useState(false);
  const [vmVilla, setVmVilla] = useState(0);
  const [vmIdx, setVmIdx] = useState(0);
  const [vmSrc, setVmSrc] = useState("");
  const [vmOpacity, setVmOpacity] = useState(1);
  const vmCache = useRef<Record<string, HTMLImageElement>>({});
  const vmToken = useRef(0);

  /* booking bar */
  const [checkIn, setCheckIn] = useState("");
  const [checkOut, setCheckOut] = useState("");
  const [inMin, setInMin] = useState<string>();
  const [outMin, setOutMin] = useState<string>();

  const heroCanvas = useRef<HTMLCanvasElement>(null);
  const reel = useRef<HTMLVideoElement>(null);

  const villa = VILLAS[vmVilla];
  const gallery = villa.gallery || [];

  /* ---------- villa modal helpers ---------- */
  const preload = useCallback((src: string) => {
    if (!vmCache.current[src]) {
      const p = new Image();
      p.decoding = "async";
      p.src = src;
      vmCache.current[src] = p;
    }
    return vmCache.current[src];
  }, []);

  const vmShow = useCallback(
    (i: number) => {
      const g = VILLAS[vmVilla].gallery || [];
      if (!g.length) return;
      const idx = (i + g.length) % g.length;
      setVmIdx(idx);
      const next = preload(g[idx]);
      setVmOpacity(0);
      const token = ++vmToken.current;
      let swapped = false;
      const swap = () => {
        if (swapped || token !== vmToken.current) return;
        swapped = true;
        setVmSrc(next.src);
        setVmOpacity(1);
      };
      const fallback = setTimeout(swap, 600);
      const ready = next.decode ? next.decode().catch(() => {}) : Promise.resolve();
      ready.then(() => {
        clearTimeout(fallback);
        setTimeout(swap, 180);
      });
    },
    [vmVilla, preload]
  );

  const openVilla = (i: number) => {
    const v = VILLAS[i];
    (v.gallery || []).forEach(preload);
    vmToken.current++;
    setVmVilla(i);
    setVmIdx(0);
    setVmSrc((v.gallery && v.gallery[0]) || v.img);
    setVmOpacity(1);
    setVmOpen(true);
  };
  const closeVModal = () => setVmOpen(false);

  /* ---------- waitlist modal helpers ---------- */
  const openWaitlist = (kind: Kind) => {
    setModalKind(kind);
    setInterest(kind);
    setModalDone(false);
    setModalOpen(true);
  };
  const closeModal = () => setModalOpen(false);

  const mSubmit = (e: FormEvent<HTMLFormElement>) => {
    e.preventDefault();
    postLead(e.currentTarget);
    setModalDone(true);
  };
  const wlSubmit = (e: FormEvent<HTMLFormElement>) => {
    e.preventDefault();
    postLead(e.currentTarget);
    setWlDone(true);
  };

  /* ---------- body state ---------- */
  useEffect(() => {
    document.body.classList.toggle("menu-open", menuOpen);
  }, [menuOpen]);

  useEffect(() => {
    document.body.style.overflow = modalOpen || vmOpen ? "hidden" : "";
  }, [modalOpen, vmOpen]);

  /* ---------- keyboard ---------- */
  const keyState = useRef({ vmOpen, galleryLen: gallery.length, vmIdx, vmShow });
  keyState.current = { vmOpen, galleryLen: gallery.length, vmIdx, vmShow };
  useEffect(() => {
    const onKey = (e: KeyboardEvent) => {
      const s = keyState.current;
      if (e.key === "Escape") {
        setModalOpen(false);
        setVmOpen(false);
        setMenuOpen(false);
      }
      if (s.vmOpen && s.galleryLen > 1) {
        if (e.key === "ArrowRight") s.vmShow(s.vmIdx + 1);
        if (e.key === "ArrowLeft") s.vmShow(s.vmIdx - 1);
      }
    };
    document.addEventListener("keydown", onKey);
    return () => document.removeEventListener("keydown", onKey);
  }, []);

  /* ---------- nav scroll state ---------- */
  useEffect(() => {
    const navState = () => setScrolled(window.scrollY > 60);
    window.addEventListener("scroll", navState, { passive: true });
    navState();
    return () => window.removeEventListener("scroll", navState);
  }, []);

  /* ---------- booking bar dates ---------- */
  useEffect(() => {
    const today = new Date();
    const t2 = new Date(today);
    t2.setDate(t2.getDate() + 1);
    setInMin(iso(today));
    setOutMin(iso(t2));
  }, []);
  const onCheckIn = (val: string) => {
    setCheckIn(val);
    if (!val) return;
    const d = new Date(val);
    d.setDate(d.getDate() + 1);
    setOutMin(iso(d));
    if (checkOut && checkOut <= val) setCheckOut(iso(d));
  };

  /* ---------- fireflies canvas ---------- */
  useEffect(() => {
    const cv = heroCanvas.current;
    if (!cv) return;
    const ctx = cv.getContext("2d");
    if (!ctx) return;
    const sizeCv = () => {
      cv.width = cv.offsetWidth;
      cv.height = cv.offsetHeight;
    };
    sizeCv();
    window.addEventListener("resize", sizeCv);
    const P = Array.from({ length: 24 }, () => ({
      x: Math.random(),
      y: Math.random(),
      r: 0.6 + Math.random() * 1.7,
      s: 0.008 + Math.random() * 0.02,
      ph: Math.random() * Math.PI * 2,
      tw: 1.2 + Math.random() * 2.4,
      dx: (Math.random() - 0.5) * 0.012,
    }));
    let raf = 0;
    const tick = (t: number) => {
      ctx.clearRect(0, 0, cv.width, cv.height);
      for (const p of P) {
        p.y -= p.s / 60;
        p.x += p.dx / 60;
        if (p.y < -0.02) {
          p.y = 1.02;
          p.x = Math.random();
        }
        if (p.x < -0.02) p.x = 1.02;
        if (p.x > 1.02) p.x = -0.02;
        const a = 0.25 + 0.55 * (0.5 + 0.5 * Math.sin((t / 1000) * p.tw + p.ph));
        const g = ctx.createRadialGradient(p.x * cv.width, p.y * cv.height, 0, p.x * cv.width, p.y * cv.height, p.r * 6);
        g.addColorStop(0, `rgba(255,240,200,${a})`);
        g.addColorStop(1, "rgba(255,240,200,0)");
        ctx.fillStyle = g;
        ctx.beginPath();
        ctx.arc(p.x * cv.width, p.y * cv.height, p.r * 6, 0, 7);
        ctx.fill();
      }
      raf = requestAnimationFrame(tick);
    };
    raf = requestAnimationFrame(tick);
    return () => {
      cancelAnimationFrame(raf);
      window.removeEventListener("resize", sizeCv);
    };
  }, []);

  /* ---------- scroll reveal, count-up, parallax ---------- */
  useEffect(() => {
    const reduceMotion = window.matchMedia("(prefers-reduced-motion: reduce)").matches;

    const countUp = (el: Element) => {
      const node = el.childNodes[0];
      if (!node || node.nodeType !== 3) return;
      const m = (node.textContent || "").trim().match(/^\d+$/);
      if (!m) return;
      const target = +m[0];
      const t0 = performance.now();
      const dur = 1500;
      if (reduceMotion) {
        node.textContent = String(target);
        return;
      }
      const step = (t: number) => {
        const p = Math.min(1, (t - t0) / dur);
        const e = 1 - Math.pow(1 - p, 3);
        node.textContent = String(Math.round(target * e));
        if (p < 1) requestAnimationFrame(step);
      };
      step(t0);
    };

    const pending = Array.from(document.querySelectorAll<HTMLElement>(".rv,.rv-title,.imgrv"));
    const reveal = () => {
      for (let i = pending.length - 1; i >= 0; i--) {
        const el = pending[i];
        const r = el.getBoundingClientRect();
        if (r.top < window.innerHeight * 0.88 && r.bottom > -40) {
          if (el.classList.contains("vcard") && el.parentElement) {
            const k = Array.from(el.parentElement.children).indexOf(el);
            el.style.transitionDelay = `${(k % 3) * 0.13}s`;
          }
          el.classList.add("in");
          if (el.classList.contains("stats-strip")) el.querySelectorAll(".num").forEach(countUp);
          if (el.classList.contains("dist-strip")) el.querySelectorAll(".t").forEach(countUp);
          pending.splice(i, 1);
        }
      }
    };
    const onScrollReveal = () => requestAnimationFrame(reveal);
    window.addEventListener("scroll", onScrollReveal, { passive: true });
    window.addEventListener("resize", reveal);
    reveal();
    const late = setTimeout(reveal, 400);

    if (reduceMotion && reel.current) {
      reel.current.removeAttribute("autoplay");
      reel.current.pause();
    }

    let onScrollParallax: (() => void) | undefined;
    if (!reduceMotion) {
      const par = Array.from(document.querySelectorAll<HTMLElement>("[data-parallax]"));
      let ticking = false;
      const parallax = () => {
        ticking = false;
        for (const el of par) {
          const r = el.getBoundingClientRect();
          if (r.bottom < -100 || r.top > window.innerHeight + 100) continue;
          const off = (r.top + r.height / 2 - window.innerHeight / 2) * parseFloat(el.dataset.parallax || "0");
          el.style.transform = `translateY(${off.toFixed(1)}px)`;
        }
      };
      onScrollParallax = () => {
        if (!ticking) {
          ticking = true;
          requestAnimationFrame(parallax);
        }
      };
      window.addEventListener("scroll", onScrollParallax, { passive: true });
      parallax();
    }

    return () => {
      clearTimeout(late);
      window.removeEventListener("scroll", onScrollReveal);
      window.removeEventListener("resize", reveal);
      if (onScrollParallax) window.removeEventListener("scroll", onScrollParallax);
    };
  }, []);

  const isClub = !!villa.clubhouse;

  return (
    <>
      {/* ===== Announcement bar ===== */}
      <div className="annbar">
        <span className="ann-full">
          Opening soon in Buwit, Tabanan - <b>reservations are not yet open</b> -{" "}
        </span>
        <span className="ann-short">Opening 2027 - </span>
        <a href="#waitlist">join the waitlist</a>
      </div>

      {/* ===== Navigation ===== */}
      <nav id="nav" className={scrolled ? "scrolled" : undefined}>
        <a className="brand" href="#top">
          <img className="logo-cream" src="/img/logo-cream.png" alt="The Nest" />
          <img className="logo-forest" src="/img/logo-forest.png" alt="" />
        </a>
        <div className="nav-links">
          <a href="#welcome">The Nest</a>
          <a href="#villas">Villas</a>
          <a href="#amenities">Amenities</a>
          <a href="#surrounds">Surrounds</a>
          <a href="#invest">Invest</a>
        </div>
        <div>
          <button className="btn" onClick={() => openWaitlist("stay")}>
            Book your stay
          </button>
          <button className="burger" aria-label="Menu" onClick={() => setMenuOpen((o) => !o)}>
            <span></span>
            <span></span>
            <span></span>
          </button>
        </div>
      </nav>

      <div className="mobile-menu" onClick={() => setMenuOpen(false)}>
        <a href="#welcome">The Nest</a>
        <a href="#villas">Villas</a>
        <a href="#amenities">Amenities</a>
        <a href="#surrounds">Surrounds</a>
        <a href="#invest">Invest</a>
        <a href="#waitlist">Waitlist</a>
      </div>

      {/* ===== Hero ===== */}
      <header id="top" className="hero">
        <div className="hero-slides">
          <div className="slide kb1 active" style={{ backgroundImage: "url('/img/hero-jungle.jpg')" }}></div>
        </div>
        <div className="hero-mist mist-a"></div>
        <div className="hero-mist mist-b"></div>
        <div className="hero-rays"></div>
        <canvas id="fireflies" ref={heroCanvas}></canvas>
        <div className="hero-grade"></div>
        <div className="hero-grain"></div>
        <div className="hero-frame"></div>

        <div className="hero-content">
          <div className="hero-eyebrow">Opening soon</div>
          <h1 className="hero-logo">
            <img src="/img/logo-cream.png" alt="The Nest" />
          </h1>
          <p className="hero-sub">A private villa sanctuary for slow, intentional living</p>
          <div className="hero-loc">Buwit · Tabanan · Bali</div>
        </div>
        <div className="scroll-cue">Scroll</div>

        <div className="bookbar-wrap">
          <form
            className="bookbar"
            onSubmit={(e) => {
              e.preventDefault();
              openWaitlist("stay");
            }}
          >
            <span className="ribbon">Reservations opening 2027</span>
            <div className="bb-field">
              <label htmlFor="bb-in">Check in</label>
              <input id="bb-in" type="date" min={inMin} value={checkIn} onChange={(e) => onCheckIn(e.target.value)} />
            </div>
            <div className="bb-field">
              <label htmlFor="bb-out">Check out</label>
              <input id="bb-out" type="date" min={outMin} value={checkOut} onChange={(e) => setCheckOut(e.target.value)} />
            </div>
            <div className="bb-field">
              <label htmlFor="bb-guests">Guests</label>
              <select id="bb-guests" defaultValue="2 guests">
                <option>2 guests</option>
                <option>1 guest</option>
                <option>3 guests</option>
                <option>4 guests</option>
                <option>5 guests</option>
                <option>6 guests</option>
                <option>7+ guests</option>
              </select>
            </div>
            <div className="bb-field">
              <label htmlFor="bb-villa">Villa</label>
              <select id="bb-villa" defaultValue="Any villa">
                {VILLA_OPTIONS.map((o) => (
                  <option key={o}>{o}</option>
                ))}
              </select>
            </div>
            <button className="bb-btn" type="submit">
              Check availability
            </button>
          </form>
        </div>
      </header>

      {/* ===== Welcome ===== */}
      <section id="welcome" className="section welcome">
        <div className="wrap">
          <div className="rv">
            <div className="eyebrow">Welcome to The Nest</div>
            <h2 className="h-serif rv-title">
              A return to
              <br />
              <em>what matters</em>
            </h2>
            <p>
              The Nest is more than a collection of homes. It is a philosophy of living - one that prioritises calm
              over chaos, space over density, and connection to nature over disconnection from it.
            </p>
            <p>
              Set within Buwit&apos;s serene pocket of rice fields and river jungle, each villa offers seamless
              indoor-outdoor flow, thoughtful architecture, and the kind of privacy and tranquillity increasingly rare
              in Bali.
            </p>
            <ul className="feature-list">
              <li>Seamless indoor-outdoor living</li>
              <li>Low-density layouts prioritising privacy</li>
              <li>Nature-integrated architecture</li>
              <li>Thoughtful, timeless design</li>
            </ul>
          </div>
          <div className="welcome-imgs">
            <div className="main arch imgrv" data-parallax="-0.04">
              <video
                id="welcomeReel"
                ref={reel}
                width={720}
                height={810}
                autoPlay
                muted
                loop
                playsInline
                preload="metadata"
                poster="/img/welcome-feature.jpg"
              >
                <source src="/img/welcome-reel.mp4" type="video/mp4" />
              </video>
            </div>
          </div>
        </div>

        <div className="wrap">
          <div className="stats-strip rv">
            <div className="stat">
              <div className="num">11</div>
              <div className="lbl">Villa designs</div>
            </div>
            <div className="stat">
              <div className="num">60</div>
              <div className="lbl">Private residences</div>
            </div>
            <div className="stat">
              <div className="num">
                15<span>min</span>
              </div>
              <div className="lbl">To Canggu</div>
            </div>
            <div className="stat">
              <div className="num">
                20<span>min</span>
              </div>
              <div className="lbl">To Tanah Lot</div>
            </div>
          </div>
        </div>
      </section>

      {/* ===== Villas ===== */}
      <section id="villas" className="section villas">
        <div className="villas-head rv">
          <div className="eyebrow">Stay with us</div>
          <h2 className="h-serif rv-title">The Villas</h2>
          <p>
            Eleven distinct designs, from hillside lofts to riverside sanctuaries - each with its own character, each
            made for slower days.
          </p>
        </div>
        <div id="filters" className="filter-row rv">
          {FILTERS.map((c) => (
            <button key={c.f} className={`chip${filter === c.f ? " active" : ""}`} onClick={() => setFilter(c.f)}>
              {c.label}
            </button>
          ))}
        </div>
        <div id="villaGrid" className="villa-grid">
          {VILLAS.map((v, i) => {
            const visible = filter === "all" || String(v.beds) === filter;
            return (
              <article
                key={v.id}
                className="vcard show rv"
                style={visible ? undefined : { display: "none" }}
                onClick={() => openVilla(i)}
              >
                <div className="im">
                  <img src={v.img} alt={v.name} loading="lazy" />
                  <span className="tag">{v.tag || `${v.beds} bedroom${plural(v.beds)}`}</span>
                </div>
                <div className="body">
                  <h3>{v.name}</h3>
                  <div className="feat">{v.feat}</div>
                  <div className="foot">
                    <span className="size">{v.sizeLabel || `${v.sqm} sqm`}</span>
                    <span className="disc">Discover &rarr;</span>
                  </div>
                </div>
              </article>
            );
          })}
        </div>
      </section>

      {/* ===== Manifesto ===== */}
      <section className="manifesto">
        <div className="wrap">
          <p className="mani rv-title">
            Not built for speed or spectacle - The Nest is designed to feel like a{" "}
            <em>private retreat within nature</em>.
          </p>
        </div>
      </section>

      {/* ===== Amenities ===== */}
      <section id="amenities" className="section amen">
        <div className="wrap">
          <div className="amen-img arch imgrv" data-parallax="-0.045">
            <img src="/img/amen-pavilion.jpg" alt="The Nest clubhouse pavilion" loading="lazy" />
          </div>
          <div className="rv d1">
            <div className="eyebrow">Shared spaces</div>
            <h2 className="h-serif rv-title">
              Resort-grade
              <br />
              <em>amenities</em>
            </h2>
            <p className="lede">
              Thoughtfully designed communal spaces that elevate daily life - shared by residents and guests alike.
            </p>
            <div className="amen-grid">
              {[
                ["Clubhouse", "A refined social hub for relaxing, meeting and unwinding"],
                ["Infinity Pool", "A communal edge pool overlooking the landscape"],
                ["Fitness Centre", "Fully equipped gym with natural ventilation"],
                ["Yoga Shala", "An open-air pavilion for morning practice"],
                ["Restaurant", "Farm-to-table dining within the development"],
                ["Tropical Gardens", "Landscaped gardens and shaded walking paths"],
              ].map(([h, p]) => (
                <div className="amen-item" key={h}>
                  <h4>{h}</h4>
                  <p>{p}</p>
                </div>
              ))}
            </div>
          </div>
        </div>
      </section>

      {/* ===== Surrounds ===== */}
      <section id="surrounds" className="section surrounds">
        <div className="wrap">
          <div className="rv">
            <div className="eyebrow">The surrounds</div>
            <h2 className="h-serif rv-title">Buwit, Tabanan</h2>
            <p className="lede">
              A quiet, emerging pocket near Canggu and Pererenan, Buwit offers what much of Bali can no longer
              provide - space, greenery and calm - while staying connected to beaches, golf, surf and the
              island&apos;s living culture.
            </p>
          </div>
          <div className="surround-imgs">
            <figure>
              <div className="arch imgrv">
                <img src="/img/loc-sunset.jpg" alt="Sunset surf at Kedungu beach" loading="lazy" />
              </div>
              <figcaption className="rv d1">Kedungu &amp; the west-coast breaks</figcaption>
            </figure>
            <figure>
              <div className="arch imgrv d1">
                <img src="/img/loc-temple.jpg" alt="Balinese temple at dusk" loading="lazy" />
              </div>
              <figcaption className="rv d2">Tanah Lot &amp; sacred Bali</figcaption>
            </figure>
          </div>
          <div className="dist-strip rv">
            <div className="dist">
              <div className="t">
                15<span>min</span>
              </div>
              <div className="l">Canggu</div>
            </div>
            <div className="dist">
              <div className="t">
                20<span>min</span>
              </div>
              <div className="l">Tanah Lot</div>
            </div>
            <div className="dist">
              <div className="t">
                25<span>min</span>
              </div>
              <div className="l">Seminyak</div>
            </div>
            <div className="dist">
              <div className="t">
                1<span>hr</span>
              </div>
              <div className="l">Airport</div>
            </div>
          </div>
        </div>
      </section>

      {/* ===== Invest ===== */}
      <section id="invest" className="invest">
        <div className="invest-bg" data-parallax="0.055"></div>
        <div className="invest-grade"></div>
        <div className="inner">
          <div className="eyebrow rv">Invest in The Nest</div>
          <h2 className="rv-title">
            Own your place
            <br />
            <em>in the jungle</em>
          </h2>
          <p className="rv d2">
            A rare chance to acquire premium Bali real estate inside a design-led growth corridor - before full market
            maturity. Villas are released for ownership ahead of opening, with flexible payment schedules through
            construction.
          </p>
          <div className="invest-stats rv d2">
            <div className="istat">
              <div className="n">12-17%</div>
              <div className="l">Projected annual ROI</div>
            </div>
            <div className="istat">
              <div className="n">$93.5k</div>
              <div className="l">Villas from</div>
            </div>
            <div className="istat">
              <div className="n">
                25<span>yrs</span>
              </div>
              <div className="l">Lease term</div>
            </div>
            <div className="istat">
              <div className="n">30%</div>
              <div className="l">Down payment</div>
            </div>
          </div>
          <div className="btns rv d3">
            <button className="btn solid" onClick={() => openWaitlist("invest")}>
              Request the investment brochure
            </button>
            <a className="btn" href="mailto:info@roaminternational.com">
              Speak to the team
            </a>
          </div>
          <small className="rv d3">
            Projected returns are based on sensitivity modelling at approximately 40% expenses. All pricing and terms
            are indicative.
          </small>
        </div>
      </section>

      {/* ===== Waitlist ===== */}
      <section id="waitlist" className="section waitlist">
        <div className="wrap">
          <div className="rv">
            <div className="eyebrow">Coming soon</div>
            <h2 className="h-serif rv-title">Be first to nest</h2>
            <p className="lede">
              We are putting the finishing touches on our villas. Leave your details and you will be the first to know
              when reservations open - and the first to choose your dates.
            </p>
          </div>
          <form
            id="wlForm"
            className="wl-form rv d1"
            name="nest-leads"
            method="POST"
            onSubmit={wlSubmit}
            style={wlDone ? { display: "none" } : undefined}
          >
            <input type="hidden" name="source" value="waitlist-section" />
            <div className="hp">
              <input type="text" name="bot-field" tabIndex={-1} autoComplete="off" />
            </div>
            <input type="text" name="name" placeholder="Full name" required />
            <input type="email" name="email" placeholder="Email address" required />
            <input className="wl-code" type="tel" name="areacode" placeholder="+44" required />
            <input type="tel" name="phone" placeholder="Phone number" required />
            <select name="interest" defaultValue="">
              <option value="">Interest</option>
              <option value="stay">Staying at The Nest</option>
              <option value="invest">Investing in a villa</option>
              <option value="both">Both</option>
            </select>
            <button type="submit">Join the waitlist</button>
          </form>
          <div id="wlSuccess" className="wl-success" style={wlDone ? { display: "block" } : undefined}>
            <div className="h-serif">Thank you - you&apos;re on the list.</div>
            <p>We&apos;ll be in touch the moment The Nest opens its doors.</p>
          </div>
          <p className="wl-note rv d2">
            Prefer to talk? Write to us at <a href="mailto:info@roaminternational.com">info@roaminternational.com</a>
          </p>
        </div>
      </section>

      {/* ===== Footer ===== */}
      <footer>
        <div className="foot-grid">
          <div className="foot-brand">
            <img src="/img/logo-cream.png" alt="The Nest" />
            <p>Private residences designed for slower, more intentional living. Buwit, Tabanan Regency, Bali 82121.</p>
          </div>
          <div>
            <h5>Explore</h5>
            <ul>
              <li><a href="#villas">The Villas</a></li>
              <li><a href="#amenities">Amenities</a></li>
              <li><a href="#surrounds">The Surrounds</a></li>
              <li><a href="#invest">Invest</a></li>
            </ul>
          </div>
          <div>
            <h5>Connect</h5>
            <ul>
              <li>
                <a href="https://www.instagram.com/thenestbali_/" target="_blank" rel="noopener">
                  Instagram @thenestbali_
                </a>
              </li>
              <li><a href="mailto:info@roaminternational.com">info@roaminternational.com</a></li>
              <li><a href="#waitlist">Join the waitlist</a></li>
            </ul>
          </div>
          <div>
            <h5>Visit</h5>
            <ul>
              <li><a href="#surrounds">Buwit, Tabanan</a></li>
              <li><a href="#surrounds">15 min from Canggu</a></li>
              <li><a href="#surrounds">1 hour from the airport</a></li>
            </ul>
          </div>
        </div>
        <div className="foot-bottom">
          <span>© 2026 The Nest Bali by Roam Resorts</span>
          <span>Sales &amp; enquiries by ROAM International</span>
        </div>
      </footer>

      {/* ===== Waitlist / brochure modal ===== */}
      <div id="modal" className={`modal${modalOpen ? " open" : ""}`}>
        <div className="scrim" onClick={closeModal}></div>
        <div className="modal-card">
          <button className="modal-close" aria-label="Close" onClick={closeModal}>
            ×
          </button>
          <div id="mMain" style={modalDone ? { display: "none" } : undefined}>
            <h3 id="mTitle">{modalKind === "invest" ? "Invest in The Nest" : "The Nest is coming"}</h3>
            <p id="mCopy">
              {modalKind === "invest"
                ? "Request the investment brochure - full specifications, unit schedule, projected returns and payment structure."
                : "Reservations are not yet open - we are putting the finishing touches on our villas. Join the waitlist and be the first to book when we open."}
            </p>
            <form className="m-form" name="nest-leads" method="POST" onSubmit={mSubmit}>
              <input type="hidden" name="source" value="modal" />
              <input type="text" name="name" placeholder="Full name" required />
              <input type="email" name="email" placeholder="Email address" required />
              <div className="m-phone-row">
                <input type="tel" name="areacode" placeholder="+44" required />
                <input type="tel" name="phone" placeholder="Phone number" required />
              </div>
              <select id="mInterest" name="interest" value={interest} onChange={(e) => setInterest(e.target.value)}>
                <option value="stay">I&apos;d like to stay at The Nest</option>
                <option value="invest">I&apos;d like to invest in a villa</option>
                <option value="both">Both - staying and investing</option>
              </select>
              <button type="submit">Join the waitlist</button>
            </form>
          </div>
          <div id="mSuccess" className="m-success" style={modalDone ? { display: "block" } : undefined}>
            <div className="h-serif">Thank you - you&apos;re on the list.</div>
            <p>We&apos;ll be in touch the moment The Nest opens.</p>
          </div>
        </div>
      </div>

      {/* ===== Villa detail modal ===== */}
      <div id="vmodal" className={`modal${vmOpen ? " open" : ""}`}>
        <div className="scrim" onClick={closeVModal}></div>
        <div className="vmodal-card">
          <div className={`vm-img${gallery.length > 1 ? " has-gallery" : ""}`}>
            {vmSrc && <img id="vmImg" src={vmSrc} alt={villa.name} style={{ opacity: vmOpacity }} />}
            <span id="vmTag" className="tag">
              {isClub
                ? "For owners & guests"
                : `${villa.beds} bedroom${plural(villa.beds)} - ${
                    villa.units === 1 ? "one-of-one" : `${villa.units} residences`
                  }`}
            </span>
            <button className="vm-nav vm-prev" aria-label="Previous image" onClick={() => vmShow(vmIdx - 1)}>
              ‹
            </button>
            <button className="vm-nav vm-next" aria-label="Next image" onClick={() => vmShow(vmIdx + 1)}>
              ›
            </button>
            <div id="vmDots" className="vm-dots">
              {gallery.map((g, k) => (
                <span key={g} className={k === vmIdx ? "on" : ""} onClick={() => vmShow(k)}></span>
              ))}
            </div>
            <button className="modal-close" aria-label="Close" onClick={closeVModal}>
              ×
            </button>
          </div>
          <div className="vm-body">
            <div id="vmEyebrow" className="eyebrow">
              {isClub ? "Shared spaces" : "The Villas"}
            </div>
            <h3 id="vmName">{villa.name}</h3>
            <p id="vmDesc" className="desc">
              {villa.desc}
            </p>
            {!isClub && (
              <div id="vmSpecs" className="vm-specs">
                <div className="vm-spec">
                  <div className="n">{villa.beds}</div>
                  <div className="l">Bedroom{plural(villa.beds)}</div>
                </div>
                <div className="vm-spec">
                  <div className="n">{villa.baths}</div>
                  <div className="l">Bathrooms</div>
                </div>
                <div className="vm-spec">
                  <div className="n">{villa.sqm}</div>
                  <div className="l">Sqm</div>
                </div>
                <div className="vm-spec">
                  <div className="n">{villa.sqft?.toLocaleString("en-US")}</div>
                  <div className="l">Sq ft</div>
                </div>
              </div>
            )}
            <div id="vmFeats" className="vm-feats">
              {villa.feats.map((f) => (
                <span key={f}>{f}</span>
              ))}
            </div>
            {!isClub && (
              <div id="vmOwn" className="vm-own" style={{ display: "flex" }}>
                <div>
                  <div className="t">Private ownership</div>
                  <div id="vmPrice" className="p">
                    From {villa.price}
                  </div>
                  <div id="vmUnits" className="s">
                    {villa.units === 1 ? "A one-of-one residence" : `Limited to ${villa.units} residences`}
                  </div>
                </div>
                <a className="btn forest" href="#invest" onClick={closeVModal}>
                  Enquire to own
                </a>
              </div>
            )}
            <div className="vm-ctas">
              <button
                id="vmBookBtn"
                className="btn solid"
                onClick={() => {
                  closeVModal();
                  openWaitlist("stay");
                }}
              >
                {isClub ? "Join the waitlist" : "Book your stay - coming soon"}
              </button>
            </div>
          </div>
        </div>
      </div>
    </>
  );
}
