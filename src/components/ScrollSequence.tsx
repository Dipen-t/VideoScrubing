"use client";

import { useEffect, useRef } from "react";
import gsap from "gsap";
import { ScrollTrigger } from "gsap/ScrollTrigger";

gsap.registerPlugin(ScrollTrigger);

export default function ScrollSequence() {
  const canvasRef = useRef<HTMLCanvasElement>(null);
  const sectionRef = useRef<HTMLElement>(null);
  const text1Ref = useRef<HTMLDivElement>(null);
  const text2Ref = useRef<HTMLDivElement>(null);
  const text3Ref = useRef<HTMLDivElement>(null);
  const text4Ref = useRef<HTMLDivElement>(null);
  const scrollIndRef = useRef<HTMLDivElement>(null);

  useEffect(() => {
    const frameCount = 192;
    const currentFrame = (index: number) =>
      `/frames/bedroom_transition/frame_${String(index).padStart(4, "0")}.webp`;

    const images: HTMLImageElement[] = [];
    const canvas = canvasRef.current;
    if (!canvas) return;
    const context = canvas.getContext("2d");
    if (!context) return;

    canvas.width = 1280;
    canvas.height = 720;

    const sequence = { frame: 1 };

    // Preload all frames
    for (let i = 1; i <= frameCount; i++) {
      const img = new Image();
      img.src = currentFrame(i);
      if (i === 1) {
        img.onload = () => render();
      }
      images.push(img);
    }

    function render() {
      const img = images[sequence.frame - 1];
      if (img && img.complete && context && canvas) {
        context.clearRect(0, 0, canvas.width, canvas.height);
        context.drawImage(img, 0, 0, canvas.width, canvas.height);
      }
    }

    const section = sectionRef.current;

    // ─── Frame Sequence Scrub ───
    const frameTween = gsap.to(sequence, {
      frame: frameCount,
      snap: "frame",
      ease: "none",
      scrollTrigger: {
        trigger: section,
        start: "top top",
        end: "bottom bottom",
        scrub: 0.5,
      },
      onUpdate: render,
    });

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

    // ─── Cleanup ───
    return () => {
      ScrollTrigger.getAll().forEach((st) => st.kill());
      frameTween.kill();
      scrollInd.kill();
      tl1.kill();
      tl2.kill();
      tl3.kill();
      tl4.kill();
    };
  }, []);

  return (
    <section className="scroll-section" ref={sectionRef}>
      <div className="sticky-container">
        {/* Frame sequence canvas */}
        <canvas ref={canvasRef} />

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