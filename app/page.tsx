/* eslint-disable @next/next/no-img-element */
import {
  ArrowDownRight,
  ArrowUpRight,
  ChartNoAxesCombined,
  Globe,
  Handshake,
  Linkedin,
  Package,
} from "lucide-react";
import PortfolioEffects from "@/components/PortfolioEffects";

const LINKEDIN = "https://www.linkedin.com/in/rajesh-mampayil-a23ab328/";

const expertiseImages = [
  "/images/expertise-1.webp",
  "/images/expertise-2.webp",
  "/images/expertise-3.webp",
  "/images/expertise-4.webp",
];

const careers = [
  {
    role: "Chief Executive Officer",
    company: "∞ manifest",
    summary: "Business strategy and execution with a focus on FMCG and commercial growth.",
    tenure: "Jan 2026 – Present",
    url: "https://www.linkedin.com/company/manifestfmcg/",
    image: "/images/expertise-4.webp",
  },
  {
    role: "Business Head",
    company: "Vision Middleeast LLC",
    summary: "Commercial leadership and market development.",
    tenure: "Jan 2025 – Present",
    url: "https://www.linkedin.com/company/vision-middle-east-llc/",
    image: "/images/career-vision.webp",
  },
  {
    role: "Head of Business Development",
    company: "Gulf International LLC",
    summary: "Business development across distribution and consumer markets.",
    tenure: "Oct 2023 – Present",
    url: "https://www.linkedin.com/company/gulfinternational/",
    image: "/images/career-gulf.webp",
  },
  {
    role: "Business Unit Head",
    company: "NTDE Group",
    summary: "Commercial operations, sales leadership and distribution.",
    tenure: "2013 – 2023 (Multiple Tenures)",
    url: "https://www.linkedin.com/company/ntde/",
    image: "/images/expertise-2.webp",
  },
  {
    role: "CEO",
    company: "RIGAS Beverage India",
    summary: "Leadership within the beverage sector.",
    tenure: "Jul 2017 – Aug 2018",
    url: "https://www.linkedin.com/in/rigas-beverage-india-private-ltd-81405814a/",
    image: "/images/career-rigas.webp",
  },
];

const faqs = [
  {
    q: "What is your professional focus?",
    a: "My professional focus spans business development, FMCG, commercial strategy and operational leadership. I concentrate on connecting strategic priorities with practical execution, from identifying commercial opportunities to building distribution capabilities and aligning teams around clear business objectives. The aim is to create sustainable growth rather than isolated short-term wins.",
  },
  {
    q: "Which industries do you work across?",
    a: "My experience covers consumer goods, beverages, distribution and related commercial operations. These sectors require an understanding of consumer demand, channel economics, product positioning and operational execution. I bring these perspectives together when evaluating opportunities, developing commercial plans and supporting businesses as they grow across markets.",
  },
  {
    q: "How do you approach market expansion?",
    a: "Market expansion starts with understanding customer demand, competitive dynamics and the realities of local distribution. From there, the priorities are selecting suitable channels, establishing partnerships and defining a practical route to market. A clear execution plan and regular performance reviews help ensure that expansion decisions remain commercially grounded.",
  },
  {
    q: "What is your leadership philosophy?",
    a: "Effective leadership combines clear direction with accountability and trust. I believe teams perform best when they understand the purpose behind their work, have ownership of their responsibilities and can measure progress against meaningful objectives. Strategy should translate into practical decisions that support people, performance and sustainable business outcomes.",
  },
  {
    q: "How can we connect?",
    a: "LinkedIn is the primary channel for starting a professional conversation. Whether the topic is commercial growth, market development, strategic partnerships or leadership, a useful first message can outline your business context and what you would like to discuss. This helps establish a focused and productive conversation.",
  },
  {
    q: "What is your approach to business transformation?",
    a: "A practical approach begins with understanding the current business model, identifying operational gaps and prioritising changes that support commercial objectives. Clear ownership and regular reviews help turn plans into sustainable improvements.",
  },
  {
    q: "How do you build successful commercial partnerships?",
    a: "Strong partnerships start with shared objectives, complementary capabilities and transparent expectations. Defining responsibilities and reviewing performance regularly helps build trust and long-term commercial value.",
  },
  {
    q: "What is your experience in FMCG and distribution?",
    a: "My professional journey includes consumer goods, beverages, sales operations and distribution leadership. These roles connect brand development, channel strategy and operational execution across commercial markets.",
  },
  {
    q: "How do you turn business strategy into measurable results?",
    a: "Translate priorities into specific actions, assign ownership and establish relevant performance indicators. Regular reviews of sales, distribution and operational progress help identify what is working and where adjustments are needed.",
  },
  {
    q: "Are you open to strategic collaborations?",
    a: "For discussions about business growth, market development or commercial partnerships, LinkedIn is the best starting point. Share the context and objectives of your proposed collaboration to begin a focused conversation.",
  },
];

function TickerGroup({ hidden }: { hidden?: boolean }) {
  return (
    <div className="ticker-group" aria-hidden={hidden || undefined}>
      <span>Business development</span>
      <Handshake />
      <span>Brand building</span>
      <Package />
      <span>Market expansion</span>
      <Globe />
      <span>Commercial strategy</span>
      <ChartNoAxesCombined />
    </div>
  );
}

export default function Home() {
  return (
    <>
      <div className="progress" />

      <header className="hero" id="home">
        <img alt="Rajesh Mampayil portrait" className="hero-img" src="/images/hero.webp" fetchPriority="high" />
        <nav>
          <a className="brand" href="#home">
            <img alt="Rajesh Mampayil" src="/images/logo.webp" />
          </a>
          <div className="links">
            <a href="#expertise">Expertise</a>
            <a href="#experience">Experience</a>
            <a href="#faq">
              FAQ<span className="faq-suffix">&apos;s</span>
            </a>
          </div>
          <a className="cta nav-cta" href="#contact">
            Let&apos;s connect <ArrowUpRight />
          </a>
        </nav>
        <div className="hero-copy">
          <div className="eyebrow">Business leadership · Commercial strategy</div>
          <h1>
            Rajesh<span>Mampayil.</span>
          </h1>
          <p>Building brands. Expanding markets. Turning strategy into meaningful business growth.</p>
          <a className="cta" href="#experience">
            Explore my journey <ArrowDownRight />
          </a>
        </div>
        <div className="hero-bottom">DISCOVER MORE ↓</div>
      </header>

      <div className="ticker">
        <div className="ticker-track">
          <TickerGroup />
          <TickerGroup hidden />
        </div>
      </div>

      <section className="expert" id="expertise">
        <div className="expert-stage">
          <div className="expert-info">
            <div className="eyebrow">Areas of expertise</div>
            <h2>
              Strategy
              <br />
              in motion.
            </h2>
            <h3 id="expert-title">Business development</h3>
            <p id="expert-desc">
              Identifying commercial opportunities, building strategic partnerships and developing routes to
              sustainable growth.
            </p>
            <div className="steps">
              {[0, 1, 2, 3].map((i) => (
                <button
                  key={i}
                  type="button"
                  aria-label={`Expertise ${i + 1}`}
                  title={`Expertise ${i + 1}`}
                  className={i === 0 ? "active" : ""}
                  data-step={i}
                >
                  {String(i + 1).padStart(2, "0")}
                </button>
              ))}
            </div>
          </div>
          <div className="orbit">
            <div className="ring" />
            <div className="orbit-center" id="orbit-num">
              01
            </div>
            <div className="wheel">
              {expertiseImages.map((src, i) => (
                <div className="orb" data-orb={i} key={src}>
                  <img alt="Expertise illustration" src={src} />
                </div>
              ))}
            </div>
          </div>
        </div>
      </section>

      <section className="experience wrap" id="experience">
        <div className="eyebrow">Professional journey</div>
        <div className="intro">
          <h2>
            Experience
            <br />
            In action.
          </h2>
          <div className="intro-copy">
            <p>
              Across consumer goods, distribution and commercial leadership, a career focused on connecting
              strategy with execution.
            </p>
            <a className="cta" href="#career-start">
              Explore my journey <ArrowDownRight />
            </a>
          </div>
        </div>
        <div className="career-stack" id="career-start">
          <div className="career-stage">
            {careers.map((c) => (
              <article className="career" key={c.company}>
                <div className="career-copy">
                  <div className="tag">{c.role}</div>
                  <h3>{c.company}</h3>
                  <p>{c.summary}</p>
                  <p className="tenure">{c.tenure}</p>
                  <a className="cta company-cta" href={c.url} rel="noopener noreferrer" target="_blank">
                    View on LinkedIn <ArrowUpRight />
                  </a>
                </div>
                <div className="career-img">
                  <img alt="Illustrative industry photograph" loading="lazy" src={c.image} />
                </div>
              </article>
            ))}
          </div>
        </div>
      </section>

      <section className="quote">
        <img alt="Illustrative leadership meeting" loading="lazy" src="/images/quote.webp" />
        <div className="quote-content">
          <div className="eyebrow">A leadership perspective</div>
          <h2>Vision matters. Execution makes the difference.</h2>
          <p>Strategy • People • Purpose</p>
        </div>
      </section>

      <section className="faq wrap" id="faq">
        <div className="sticky">
          <div className="eyebrow">Frequently asked questions</div>
          <h2>Frequently asked questions.</h2>
          <img alt="Executive portrait" className="faq-portrait" src="/images/faq-portrait.webp" />
        </div>
        <div>
          {faqs.map((f) => (
            <details key={f.q}>
              <summary>{f.q}</summary>
              <p>{f.a}</p>
            </details>
          ))}
        </div>
      </section>

      <section className="contact wrap" id="contact">
        <div>
          <div className="eyebrow">Get in touch</div>
          <h2>
            Let&apos;s build
            <br />
            what&apos;s next.
          </h2>
          <p>Let’s discuss commercial growth, strategic partnerships and the next chapter of your business.</p>
          <div className="contact-meta">
            <Linkedin />
            <span>Professional enquiries &amp; partnerships</span>
          </div>
          <a className="cta" href={LINKEDIN} rel="noopener" target="_blank">
            Connect on LinkedIn <ArrowUpRight />
          </a>
          <a className="text-link" href={LINKEDIN} rel="noopener" target="_blank">
            Get in touch <ArrowUpRight />
          </a>
        </div>
        <img alt="Executive portrait" loading="lazy" src="/images/contact.webp" />
      </section>

      <footer>
        <div className="footer-grid">
          <div>
            <a className="footer-logo" href="#home">
              <img alt="Rajesh Mampayil" src="/images/logo.webp" loading="lazy" />
            </a>
            <div className="eyebrow">Let&apos;s move forward</div>
            <h3>
              Good strategy.
              <br />
              Greater possibilities.
            </h3>
            <p>Business growth, meaningful partnerships and commercial leadership.</p>
          </div>
          <div className="footer-links">
            <small>Explore</small>
            <a href="#home">Home</a>
            <a href="#expertise">Expertise</a>
            <a href="#experience">Experience</a>
            <a href="#faq">
              FAQ<span className="faq-suffix">&apos;s</span>
            </a>
          </div>
          <div className="footer-links">
            <small>Connect</small>
            <a href={LINKEDIN} rel="noopener" target="_blank">
              LinkedIn
            </a>
            <a href="#contact">Contact</a>
          </div>
        </div>
        <div className="footer-name">RAJESH MAMPAYIL.</div>
        <div className="fine">
          <span>
            All rights reserved by <a href="https://www.penaxis.com/">PENAXIS</a>
          </span>
        </div>
      </footer>

      <button aria-label="Back to top" id="back-top" type="button">
        ↑
      </button>

      <PortfolioEffects />
    </>
  );
}
