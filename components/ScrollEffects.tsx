"use client";

import { useEffect } from "react";
import { useReducedMotion } from "motion/react";
import gsap from "gsap";
import { ScrollTrigger } from "gsap/ScrollTrigger";

export default function ScrollEffects() {
  const reduceMotion = useReducedMotion();

  useEffect(() => {
    if (reduceMotion) return;
    gsap.registerPlugin(ScrollTrigger);
    const media = gsap.matchMedia();

    const context = gsap.context(() => {
      const heroTimeline = gsap.timeline({ defaults: { ease: "power3.out" } });
      heroTimeline
        .from(".hero-visual", { clipPath: "inset(0 0 100% 0)", duration: 1.1 }, 0)
        .from(".hero-line", { yPercent: 120, duration: 1, stagger: 0.12 }, 0.2)
        .from("[data-hero-copy]", { y: 24, opacity: 0, duration: 0.7 }, 0.75)
        .from("[data-hero-meta]", { opacity: 0, duration: 0.6 }, 1);

      gsap.to(".hero-content", {
        y: -50,
        opacity: 0.25,
        ease: "none",
        scrollTrigger: { trigger: "#home", start: "top top", end: "bottom top", scrub: true },
      });

      gsap.to(".hero-visual img", {
        scale: 1.08,
        ease: "none",
        scrollTrigger: { trigger: "#home", start: "top top", end: "bottom top", scrub: true },
      });

      gsap.utils.toArray<HTMLElement>(".section-heading-row h2").forEach((heading) => {
        gsap.from(heading, {
          y: 36,
          opacity: 0,
          duration: 0.7,
          ease: "power3.out",
          scrollTrigger: { trigger: heading, start: "top 88%", once: true },
        });
      });

      gsap.from(".class-tabs button", {
        x: -28,
        opacity: 0,
        duration: 0.55,
        stagger: 0.06,
        ease: "power2.out",
        scrollTrigger: { trigger: "#classes", start: "top 65%", once: true },
      });

      gsap.fromTo(".class-photo img",
        { scale: 1.12 },
        { scale: 1, ease: "none", scrollTrigger: { trigger: "#classes", start: "top bottom", end: "center center", scrub: true } },
      );

      gsap.from(".schedule-list", {
        y: 45,
        opacity: 0,
        duration: 0.75,
        ease: "power3.out",
        scrollTrigger: { trigger: "#schedule", start: "top 65%", once: true },
      });

      gsap.fromTo(".instructor-image-wrap",
        { xPercent: -16, scale: 0.9, rotate: -6 },
        { xPercent: 0, scale: 1, rotate: 0, ease: "none", scrollTrigger: { trigger: "#instructors", start: "top bottom", end: "top 25%", scrub: true } },
      );

      gsap.from(".instructor-profile", {
        x: 64,
        opacity: 0,
        duration: 0.75,
        ease: "power3.out",
        scrollTrigger: { trigger: "#instructors", start: "top 60%", once: true },
      });

      gsap.from(".instructor-thumbs button", {
        y: 36,
        opacity: 0,
        duration: 0.55,
        stagger: 0.08,
        ease: "power2.out",
        scrollTrigger: { trigger: "#instructors", start: "top 60%", once: true },
      });

      gsap.from(".visit-map", {
        clipPath: "inset(12% 12% 12% 12% round 40px)",
        duration: 0.9,
        ease: "power3.out",
        scrollTrigger: { trigger: "#visit", start: "top 80%", once: true },
      });

      gsap.from(".visit-content > *", {
        x: 28,
        opacity: 0,
        duration: 0.6,
        stagger: 0.07,
        ease: "power2.out",
        scrollTrigger: { trigger: "#visit", start: "top 70%", once: true },
      });
    });

    media.add("(min-width: 901px) and (min-height: 640px)", () => {
      const section = document.querySelector<HTMLElement>("#classes");
      const track = document.querySelector<HTMLElement>(".class-track");
      if (!section || !track) return;
      const count = track.children.length;
      let activeIndex = 0;

      const slide = gsap.to(track, {
        xPercent: -100 * (count - 1) / count,
        ease: "none",
        scrollTrigger: {
          trigger: section,
          start: () => `top top+=${document.querySelector("header")?.offsetHeight ?? 76}`,
          end: () => `+=${window.innerHeight * 4.2}`,
          pin: true,
          pinSpacing: true,
          scrub: true,
          snap: 1 / (count - 1),
          anticipatePin: 1,
          invalidateOnRefresh: true,
          onUpdate: (self) => {
            const index = Math.round(self.progress * (count - 1));
            if (index !== activeIndex) {
              activeIndex = index;
              window.dispatchEvent(new CustomEvent("pilates:class-change", { detail: index }));
            }
          },
        },
      });

      const selectClass = (event: Event) => {
        const trigger = slide.scrollTrigger;
        if (!trigger) return;
        const index = (event as CustomEvent<number>).detail;
        const target = trigger.start + (trigger.end - trigger.start) * index / (count - 1);
        window.scrollTo({ top: target, behavior: "smooth" });
      };
      window.addEventListener("pilates:class-select", selectClass);
      return () => window.removeEventListener("pilates:class-select", selectClass);
    });

    media.add("(min-width: 901px) and (min-height: 640px)", () => {
      const section = document.querySelector<HTMLElement>("#instructors");
      const track = document.querySelector<HTMLElement>(".instructor-track");
      if (!section || !track) return;
      const count = track.children.length;
      let activeIndex = 0;

      const slide = gsap.to(track, {
        xPercent: -100 * (count - 1) / count,
        ease: "none",
        scrollTrigger: {
          trigger: section,
          start: () => `top top+=${document.querySelector("header")?.offsetHeight ?? 76}`,
          end: () => `+=${window.innerHeight * 3.4}`,
          pin: true,
          pinSpacing: true,
          scrub: true,
          snap: 1 / (count - 1),
          anticipatePin: 1,
          invalidateOnRefresh: true,
          onUpdate: (self) => {
            const index = Math.round(self.progress * (count - 1));
            if (index !== activeIndex) {
              activeIndex = index;
              window.dispatchEvent(new CustomEvent("pilates:instructor-change", { detail: index }));
            }
          },
        },
      });

      const selectInstructor = (event: Event) => {
        const trigger = slide.scrollTrigger;
        if (!trigger) return;
        const index = (event as CustomEvent<number>).detail;
        const target = trigger.start + (trigger.end - trigger.start) * index / (count - 1);
        window.scrollTo({ top: target, behavior: "smooth" });
      };
      window.addEventListener("pilates:instructor-select", selectInstructor);
      return () => window.removeEventListener("pilates:instructor-select", selectInstructor);
    });

    const refresh = () => ScrollTrigger.refresh();
    document.fonts.ready.then(refresh);
    window.addEventListener("load", refresh);

    return () => {
      window.removeEventListener("load", refresh);
      media.revert();
      context.revert();
    };
  }, [reduceMotion]);

  return null;
}
