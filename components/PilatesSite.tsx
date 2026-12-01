"use client";

import Image from "next/image";
import { AnimatePresence, motion, useMotionTemplate, useMotionValue, useReducedMotion, useScroll, useSpring, useTransform } from "motion/react";
import { ArrowLeft, ArrowRight, ArrowUpRight, Check, Clock3, Instagram, MapPin, Menu, X } from "lucide-react";
import { useEffect, useRef, useState } from "react";
import { classes, instructors, navItems, schedule, WHATSAPP } from "@/lib/data";
import ScrollEffects from "@/components/ScrollEffects";

const bookingUrl = (message: string) => `${WHATSAPP}?text=${encodeURIComponent(message)}`;

function Reveal({ children, className = "" }: { children: React.ReactNode; className?: string }) {
  const reduceMotion = useReducedMotion();
  return (
    <motion.div
      className={className}
      initial={reduceMotion ? false : { opacity: 0, transform: "translateY(18px)" }}
      whileInView={reduceMotion ? undefined : { opacity: 1, transform: "translateY(0px)" }}
      viewport={{ once: true, amount: 0.12 }}
      transition={{ duration: 0.5, ease: [0.22, 1, 0.36, 1] }}
    >
      {children}
    </motion.div>
  );
}

function Header() {
  const [open, setOpen] = useState(false);
  const [active, setActive] = useState("home");

  useEffect(() => {
    const sections = navItems.map((item) => document.getElementById(item.href.slice(1))).filter(Boolean) as HTMLElement[];
    const observer = new IntersectionObserver(
      (entries) => entries.forEach((entry) => entry.isIntersecting && setActive(entry.target.id)),
      { rootMargin: "-25% 0px -65% 0px" },
    );
    sections.forEach((section) => observer.observe(section));
    return () => observer.disconnect();
  }, []);

  return (
    <header className="site-header">
      <div className="header-inner">
        <a href="#home" className="logo-link" aria-label="Pilates Hero home" onClick={() => setOpen(false)}>
          <Image src="/images/logo.png" alt="Pilates Hero" width={258} height={110} priority className="logo" />
        </a>
        <nav className="desktop-nav" aria-label="Main navigation">
          {navItems.map((item) => (
            <a key={item.href} href={item.href} className={active === item.href.slice(1) ? "active" : ""}>
              {item.label}
            </a>
          ))}
        </nav>
        <a className="button button-dark header-cta" href={bookingUrl("Hi Pilates Hero, I would like to book a class.")} target="_blank" rel="noreferrer">
          Book a class <ArrowUpRight size={17} />
        </a>
        <button className="menu-toggle" aria-label={open ? "Close menu" : "Open menu"} aria-expanded={open} onClick={() => setOpen(!open)}>
          {open ? <X /> : <Menu />}
        </button>
      </div>
      <AnimatePresence>
        {open && (
          <motion.nav
            className="mobile-nav"
            aria-label="Mobile navigation"
            initial={{ opacity: 0, transform: "translateY(-10px)" }}
            animate={{ opacity: 1, transform: "translateY(0px)" }}
            exit={{ opacity: 0, transform: "translateY(-10px)" }}
            transition={{ duration: 0.2 }}
          >
            {navItems.map((item) => (
              <a key={item.href} href={item.href} onClick={() => setOpen(false)}>{item.label}</a>
            ))}
            <a className="button button-dark" href={bookingUrl("Hi Pilates Hero, I would like to book a class.")} target="_blank" rel="noreferrer">Book a class</a>
          </motion.nav>
        )}
      </AnimatePresence>
    </header>
  );
}

function HeroArtwork() {
  const ref = useRef<HTMLDivElement>(null);
  const reduceMotion = useReducedMotion();
  const x = useMotionValue(0);
  const y = useMotionValue(0);
  const springX = useSpring(x, { stiffness: 130, damping: 24 });
  const springY = useSpring(y, { stiffness: 130, damping: 24 });
  const rotateX = useTransform(springY, [-0.5, 0.5], [2, -2]);
  const rotateY = useTransform(springX, [-0.5, 0.5], [-2.5, 2.5]);
  const { scrollYProgress } = useScroll({ target: ref, offset: ["start start", "end start"] });
  const scale = useTransform(scrollYProgress, [0, 1], [1, 1.06]);
  const transform = useMotionTemplate`perspective(1400px) rotateX(${rotateX}deg) rotateY(${rotateY}deg) scale(${scale})`;

  return (
    <motion.div
      className="hero-visual"
      ref={ref}
      style={reduceMotion ? undefined : { transform }}
      onPointerMove={(event) => {
        if (reduceMotion || event.pointerType === "touch") return;
        const bounds = event.currentTarget.getBoundingClientRect();
        x.set((event.clientX - bounds.left) / bounds.width - 0.5);
        y.set((event.clientY - bounds.top) / bounds.height - 0.5);
      }}
      onPointerLeave={() => { x.set(0); y.set(0); }}
    >
      <Image src="/images/hero-mobile.webp" alt="Reformer Pilates at Pilates Hero" fill priority sizes="(max-width: 900px) 100vw, 54vw" />
    </motion.div>
  );
}

function Hero() {
  return (
    <section id="home" className="frame hero-section" aria-labelledby="hero-title">
      <div className="hero-layout">
        <div className="hero-content">
          <h1 id="hero-title">
            <span className="hero-line-mask"><span className="hero-line">From zero</span></span>
            <span className="hero-line-mask"><span className="hero-line">to hero.</span></span>
          </h1>
          <div className="hero-intro" data-hero-copy>
            <p>Reformer, Chair, Mat and Barre classes in Yogyakarta.</p>
            <div className="hero-actions">
              <a className="button button-dark" href={bookingUrl("Hi Pilates Hero, I would like to start Pilates.")} target="_blank" rel="noreferrer">Start your trial <ArrowUpRight size={18} /></a>
              <a className="text-link" href="#schedule">View schedule <ArrowRight size={18} /></a>
            </div>
          </div>
          <div className="hero-meta" data-hero-meta>
            <span>Small-group and private sessions</span>
            <span>By appointment only</span>
          </div>
        </div>
        <HeroArtwork />
      </div>
    </section>
  );
}

function ClassExplorer() {
  const [selected, setSelected] = useState(0);
  const viewportRef = useRef<HTMLDivElement>(null);

  useEffect(() => {
    const update = (event: Event) => setSelected((event as CustomEvent<number>).detail);
    window.addEventListener("pilates:class-change", update);
    return () => window.removeEventListener("pilates:class-change", update);
  }, []);

  const chooseClass = (index: number) => {
    setSelected(index);
    if (document.querySelector(".pin-spacer #classes")) {
      window.dispatchEvent(new CustomEvent("pilates:class-select", { detail: index }));
    } else {
      viewportRef.current?.scrollTo({ left: (viewportRef.current.clientWidth * index), behavior: "smooth" });
    }
  };

  return (
    <section id="classes" className="frame classes-section" aria-labelledby="classes-title">
      <div className="section-shell classes-shell">
        <Reveal className="section-heading-row">
          <h2 id="classes-title">Move your way.</h2>
          <p>Scroll to explore every session.</p>
        </Reveal>
        <div className="class-explorer">
          <div className="class-tabs" role="tablist" aria-label="Class types">
            {classes.map((item, index) => (
              <button key={item.key} role="tab" aria-selected={selected === index} aria-controls={`class-panel-${item.key}`} className={selected === index ? "selected" : ""} onClick={() => chooseClass(index)}>
                <span>{item.name}</span><ArrowRight size={17} />
              </button>
            ))}
          </div>
          <div
            className="class-viewport"
            ref={viewportRef}
            onScroll={(event) => {
              const viewport = event.currentTarget;
              if (viewport.scrollLeft > 0) setSelected(Math.min(classes.length - 1, Math.round(viewport.scrollLeft / viewport.clientWidth)));
            }}
          >
            <div className="class-track">
              {classes.map((item) => (
                <article className="class-detail" id={`class-panel-${item.key}`} role="tabpanel" key={item.key}>
                  <div className="class-photo">
                    <Image src="/images/hero-desktop.webp" alt="Pilates Hero class" fill sizes="(max-width: 800px) 100vw, 32vw" style={{ objectPosition: item.position }} />
                  </div>
                  <div className="class-info">
                    <h3>{item.fullName}</h3>
                    <p>{item.description}</p>
                    <ul>{item.details.map((detail) => <li key={detail}><Check size={16} />{detail}</li>)}</ul>
                    <div className="class-price"><span>From</span><strong>{item.price}</strong><span>{item.unit}</span></div>
                    <a className="button button-light" href={bookingUrl(`Hi Pilates Hero, I am interested in the ${item.fullName}.`)} target="_blank" rel="noreferrer">Ask about this class <ArrowUpRight size={18} /></a>
                  </div>
                </article>
              ))}
            </div>
          </div>
        </div>
      </div>
    </section>
  );
}

function ScheduleBoard() {
  const [filter, setFilter] = useState("All");
  const filtered = filter === "All" ? schedule : schedule.filter((item) => item.type === filter);
  return (
    <section id="schedule" className="frame schedule-section" aria-labelledby="schedule-title">
      <div className="section-shell schedule-shell">
        <Reveal className="schedule-top">
          <div className="section-heading-row">
            <h2 id="schedule-title">Make time to move.</h2>
            <p>Reformer, Chair, Hot Mat and Barre sessions throughout the day.</p>
          </div>
          <div className="schedule-filters" aria-label="Filter schedule">
            {["All", "Reformer", "Hot"].map((item) => <button key={item} aria-pressed={filter === item} onClick={() => setFilter(item)}>{item}</button>)}
          </div>
        </Reveal>
        <div className="schedule-list" aria-live="polite">
          <AnimatePresence mode="popLayout" initial={false}>
            {filtered.map((item) => (
              <motion.article
                key={`${item.time}-${item.title}`}
                className="schedule-row"
                initial={{ opacity: 0, transform: "translateX(10px)" }}
                animate={{ opacity: 1, transform: "translateX(0px)" }}
                exit={{ opacity: 0, transform: "translateX(-8px)" }}
                transition={{ duration: 0.2 }}
              >
                <div className="schedule-time"><strong>{item.time}</strong><span>{item.duration}</span></div>
                <div className="schedule-class"><h3>{item.title}</h3><span>{item.type}</span></div>
                <div className="schedule-meta"><span>{item.level}</span><span>with {item.instructor}</span></div>
                <a href={bookingUrl(`Hi Pilates Hero, I would like to check availability for ${item.title} at ${item.time} with ${item.instructor}.`)} target="_blank" rel="noreferrer" aria-label={`Check ${item.title} availability`}>Book <ArrowUpRight size={17} /></a>
              </motion.article>
            ))}
          </AnimatePresence>
        </div>
        <p className="schedule-note"><Clock3 size={16} /> Live class availability is confirmed on WhatsApp.</p>
      </div>
    </section>
  );
}

function InstructorGallery() {
  const [active, setActive] = useState(0);
  const viewportRef = useRef<HTMLDivElement>(null);

  useEffect(() => {
    const update = (event: Event) => setActive((event as CustomEvent<number>).detail);
    window.addEventListener("pilates:instructor-change", update);
    return () => window.removeEventListener("pilates:instructor-change", update);
  }, []);

  const chooseInstructor = (index: number) => {
    setActive(index);
    if (document.querySelector(".pin-spacer #instructors")) {
      window.dispatchEvent(new CustomEvent("pilates:instructor-select", { detail: index }));
    } else {
      viewportRef.current?.scrollTo({ left: viewportRef.current.clientWidth * index, behavior: "smooth" });
    }
  };
  const change = (direction: number) => chooseInstructor((active + direction + instructors.length) % instructors.length);

  return (
    <section id="instructors" className="frame instructors-section" aria-labelledby="instructors-title">
      <div className="section-shell instructors-shell">
        <Reveal className="section-heading-row">
          <h2 id="instructors-title">Meet your instructors.</h2>
          <p>Scroll to meet the team.</p>
        </Reveal>
        <div
          className="instructor-viewport"
          ref={viewportRef}
          onScroll={(event) => {
            const viewport = event.currentTarget;
            if (viewport.scrollLeft > 0) setActive(Math.min(instructors.length - 1, Math.round(viewport.scrollLeft / viewport.clientWidth)));
          }}
        >
          <div className="instructor-track">
            {instructors.map((person, personIndex) => (
              <div className="instructor-slide" key={person.id}>
                <div className="instructor-visual">
                  <div className="instructor-image-wrap">
                    <Image src={`/images/${person.id}-trainer.jpg`} alt={`${person.fullName}, Pilates Hero instructor`} fill loading="eager" sizes="(max-width: 800px) 100vw, 38vw" />
                  </div>
                  <div className="instructor-controls">
                    <button onClick={() => change(-1)} aria-label="Previous instructor"><ArrowLeft /></button>
                    <button onClick={() => change(1)} aria-label="Next instructor"><ArrowRight /></button>
                  </div>
                </div>
                <div className="instructor-content">
                  <div className="instructor-profile">
                    <h3>{person.fullName}</h3>
                    <p>{person.focus}</p>
                    <ul>{person.qualifications.map((item) => <li key={item}><Check size={17} />{item}</li>)}</ul>
                  </div>
                  <div className="instructor-thumbs" role="tablist" aria-label="Choose instructor">
                    {instructors.map((item, index) => (
                      <button key={item.id} role="tab" aria-selected={index === personIndex} className={index === personIndex ? "selected" : ""} onClick={() => chooseInstructor(index)}>
                        <span className="thumb-image"><Image src={`/images/${item.id}-listing.jpg`} alt="" fill sizes="90px" /></span>
                        <span>{item.name}</span>
                      </button>
                    ))}
                  </div>
                </div>
              </div>
            ))}
          </div>
        </div>
      </div>
    </section>
  );
}

function Visit() {
  return (
    <section id="visit" className="visit-section" aria-labelledby="visit-title">
      <div className="visit-grid">
        <Reveal className="visit-map">
          <Image src="/images/map.jpeg" alt="Map showing Pilates Hero on Jalan Colombo" fill sizes="(max-width: 800px) 100vw, 44vw" />
        </Reveal>
        <Reveal className="visit-content">
          <h2 id="visit-title">Your next class starts here.</h2>
          <div className="address"><MapPin size={21} /><p>Jl. Colombo No.6E, Samirono<br />Yogyakarta 55281</p></div>
          <div className="hours">
            <div><span>Mon–Fri</span><strong>07.00–21.00</strong></div>
            <div><span>Saturday</span><strong>07.00–16.00</strong></div>
            <div><span>Sunday</span><strong>07.00–13.00</strong></div>
          </div>
          <p className="appointment">Classes by appointment only.</p>
          <div className="visit-actions">
            <a className="button button-dark" href={bookingUrl("Hi Pilates Hero, I would like to book a class.")} target="_blank" rel="noreferrer">Book on WhatsApp <ArrowUpRight size={18} /></a>
            <a className="icon-link" href="https://www.instagram.com/pilateshero_/" target="_blank" rel="noreferrer" aria-label="Pilates Hero on Instagram"><Instagram /></a>
            <a className="icon-link" href="https://www.google.com/maps/search/?api=1&query=Pilates+Hero+Jl.+Colombo+No.6E+Yogyakarta" target="_blank" rel="noreferrer" aria-label="Open Pilates Hero in Google Maps"><MapPin /></a>
          </div>
        </Reveal>
      </div>
    </section>
  );
}

function Footer() {
  const ref = useRef<HTMLElement>(null);
  useEffect(() => {
    const footer = ref.current;
    if (!footer) return;
    const update = () => document.documentElement.style.setProperty("--footer-h", `${footer.offsetHeight}px`);
    const observer = new ResizeObserver(update);
    observer.observe(footer);
    update();
    return () => observer.disconnect();
  }, []);
  return (
    <footer className="site-footer" ref={ref}>
      <div className="footer-inner">
        <div className="footer-brand"><Image src="/images/logo.png" alt="Pilates Hero" width={258} height={110} /><p>From zero to hero.</p></div>
        <nav className="footer-nav" aria-label="Footer navigation">
          {navItems.map((item) => <a key={item.href} href={item.href}>{item.label}</a>)}
        </nav>
        <div className="footer-contact"><a href={WHATSAPP} target="_blank" rel="noreferrer">+62 821 2497 7886</a><a href="https://www.instagram.com/pilateshero_/" target="_blank" rel="noreferrer">@pilateshero_</a></div>
      </div>
      <div className="footer-bottom"><span>© Pilates Hero 2026</span><span>Yogyakarta, Indonesia</span></div>
    </footer>
  );
}

export default function PilatesSite() {
  return (
    <>
      <ScrollEffects />
      <Header />
      <main>
        <Hero />
        <ClassExplorer />
        <ScheduleBoard />
        <InstructorGallery />
        <Visit />
      </main>
      <Footer />
    </>
  );
}
