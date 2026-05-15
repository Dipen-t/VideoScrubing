"use client";

import { useEffect, useRef } from "react";
import gsap from "gsap";
import { ScrollTrigger } from "gsap/ScrollTrigger";
import Lenis from "@studio-freight/lenis";

gsap.registerPlugin(ScrollTrigger);

export default function HomeWalkthrough() {
  const videoRef = useRef<HTMLVideoElement>(null);
  const sectionRef = useRef<HTMLElement>(null);
  const text1Ref = useRef<HTMLDivElement>(null);
  const text2Ref = useRef<HTMLDivElement>(null);
  const text3Ref = useRef<HTMLDivElement>(null);
  const text4Ref = useRef<HTMLDivElement>(null);
  const scrollIndRef = useRef<HTMLDivElement>(null);

  useEffect(() => {
    const video = videoRef.current;
    const section = sectionRef.current;
    if (!video || !section) return;

    // ═══════════════════════════════════════════════════
    // 1. LENIS — Smooth scroll normalization
    // ═══════════════════════════════════════════════════
    const lenis = new Lenis({
      duration: 1.2,
      easing: (t: number) => Math.min(1, 1.001 - Math.pow(2, -10 * t)),
      smoothWheel: true,
      wheelMultiplier: 5,
      touchMultiplier: 5,
    });

    // Connect Lenis → ScrollTrigger
    lenis.on("scroll", ScrollTrigger.update);

    gsap.ticker.add((time) => {
      lenis.raf(time * 1000);
    });
    gsap.ticker.lagSmoothing(0);

    // ═══════════════════════════════════════════════════
    // 2. LERP VIDEO SCRUB — Smooth currentTime interpolation
    //    Instead of jumping currentTime directly, we lerp
    //    toward the target every frame for silky playback.
    // ═══════════════════════════════════════════════════
    const scrubState = { target: 0, current: 0 };
    let rafId: number;

    function lerpVideoFrame() {
      if (!video) return;
      // Lerp factor: 0.08 = very smooth, 0.15 = more responsive
      scrubState.current += (scrubState.target - scrubState.current) * 0.1;

      // Only seek if the delta is meaningful (avoid micro-seeks)
      if (Math.abs(scrubState.current - video.currentTime) > 0.01) {
        video.currentTime = scrubState.current;
      }

      rafId = requestAnimationFrame(lerpVideoFrame);
    }

    const timelines: gsap.core.Timeline[] = [];
    const tweens: gsap.core.Tween[] = [];

    const onLoaded = () => {
      // ─── Proxy object for scroll → target time mapping ───
      const proxy = { time: 0 };

      const videoTween = gsap.to(proxy, {
        time: video.duration,
        ease: "none",
        scrollTrigger: {
          trigger: section,
          start: "top top",
          end: "bottom bottom",
          scrub: 0.5,
        },
        onUpdate: () => {
          scrubState.target = proxy.time;
        },
      });
      tweens.push(videoTween);

      // Start the lerp loop
      rafId = requestAnimationFrame(lerpVideoFrame);

      // ─── Scroll Indicator (fade out as user scrolls) ───
      const scrollInd = gsap.fromTo(
        scrollIndRef.current,
        { opacity: 1 },
        {
          opacity: 0,
          scrollTrigger: {
            trigger: section,
            start: "top top",
            end: "8% top",
            scrub: true,
          },
        }
      );
      tweens.push(scrollInd);

      // ─── Text 1: Grand Entrance (0% → 20%) ───
      const tl1 = gsap.timeline({
        scrollTrigger: {
          trigger: section,
          start: "top top",
          end: "20% top",
          scrub: 1,
        },
      });
      tl1
        .fromTo(
          text1Ref.current,
          { opacity: 0, y: 50, scale: 0.97 },
          { opacity: 1, y: 0, scale: 1, duration: 0.25 }
        )
        .to(text1Ref.current, { opacity: 1, duration: 0.45 })
        .to(text1Ref.current, { opacity: 0, y: -40, duration: 0.3 });
      timelines.push(tl1);

      // ─── Text 2: Curated Interiors (22% → 45%) ───
      const tl2 = gsap.timeline({
        scrollTrigger: {
          trigger: section,
          start: "22% top",
          end: "45% top",
          scrub: 1,
        },
      });
      tl2
        .fromTo(
          text2Ref.current,
          { opacity: 0, x: -40 },
          { opacity: 1, x: 0, duration: 0.25 }
        )
        .to(text2Ref.current, { opacity: 1, duration: 0.45 })
        .to(text2Ref.current, { opacity: 0, x: -20, duration: 0.3 });
      timelines.push(tl2);

      // ─── Text 3: Panoramic Views (48% → 72%) ───
      const tl3 = gsap.timeline({
        scrollTrigger: {
          trigger: section,
          start: "48% top",
          end: "72% top",
          scrub: 1,
        },
      });
      tl3
        .fromTo(
          text3Ref.current,
          { opacity: 0, x: 40 },
          { opacity: 1, x: 0, duration: 0.25 }
        )
        .to(text3Ref.current, { opacity: 1, duration: 0.45 })
        .to(text3Ref.current, { opacity: 0, x: 20, duration: 0.3 });
      timelines.push(tl3);

      // ─── Text 4: Final CTA (75% → 100%) ───
      const tl4 = gsap.timeline({
        scrollTrigger: {
          trigger: section,
          start: "75% top",
          end: "95% top",
          scrub: 1,
        },
      });
      tl4
        .fromTo(
          text4Ref.current,
          { opacity: 0, y: 60, scale: 0.97 },
          { opacity: 1, y: 0, scale: 1, duration: 0.35 }
        )
        .to(text4Ref.current, { opacity: 1, duration: 0.65 });
      timelines.push(tl4);
    };

    video.addEventListener("loadedmetadata", onLoaded);

    // If metadata already loaded (cached)
    if (video.readyState >= 1) {
      onLoaded();
    }

    // ─── Cleanup ───
    return () => {
      video.removeEventListener("loadedmetadata", onLoaded);
      cancelAnimationFrame(rafId);
      lenis.destroy();
      ScrollTrigger.getAll().forEach((st) => st.kill());
      tweens.forEach((t) => t.kill());
      timelines.forEach((tl) => tl.kill());
    };
  }, []);

  return (
    <section className="walkthrough-section" ref={sectionRef}>
      <div className="sticky-container">
        {/* Video driven by scroll */}
        <video
          ref={videoRef}
          src="/videos/walkthrough-scroll.mp4"
          muted
          playsInline
          preload="auto"
        />

        {/* Cinematic overlays */}
        <div className="canvas-overlay" />
        <div className="canvas-vignette" />

        {/* ── Text 1: Hero Title ── */}
        <div className="text-overlay text-center-overlay" ref={text1Ref}>
          <span className="text-label">Penthouse Collection</span>
          <h1 className="text-hero">ÉLEVÉ</h1>
          <div className="text-divider" />
          <p className="text-subtitle">Redefining Luxury Living</p>
        </div>

        {/* ── Text 2: Interior Feature ── */}
        <div className="text-overlay text-left-overlay" ref={text2Ref}>
          <span className="text-label">Interior Design</span>
          <h2 className="text-display">
            Curated
            <br />
            Interiors
          </h2>
          <div className="text-divider" />
          <p className="text-subtitle">
            Every detail, intentionally crafted.
            <br />
            Where warmth meets sophistication.
          </p>
        </div>

        {/* ── Text 3: City Views ── */}
        <div className="text-overlay text-right-overlay" ref={text3Ref}>
          <span className="text-label">The View</span>
          <h2 className="text-display">
            Panoramic
            <br />
            City Views
          </h2>
          <div className="text-divider" />
          <p className="text-subtitle">
            Floor-to-ceiling windows
            <br />
            frame the golden hour skyline.
          </p>
        </div>

        {/* ── Text 4: Closing CTA ── */}
        <div className="text-overlay text-center-overlay" ref={text4Ref}>
          <span className="text-label">Discover</span>
          <h2 className="text-display">
            Your Sanctuary
            <br />
            Awaits
          </h2>
          <div className="text-divider" />
          <a className="text-cta" href="#">
            Schedule a Private Viewing &rarr;
          </a>
        </div>

        {/* ── Scroll Indicator ── */}
        <div className="scroll-indicator" ref={scrollIndRef}>
          <span>Scroll to explore</span>
          <div className="scroll-line" />
        </div>
      </div>
    </section>
  );
}
