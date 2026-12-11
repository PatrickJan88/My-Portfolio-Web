import { useRef, useState, useEffect } from "react";
import { motion, useScroll, useTransform, useSpring } from "motion/react";
import { SpectralParticles } from "../ui/SpectralParticles";
import { GlitterWrap } from "../ui/GlitterWrap";
import { TextGlitch } from "../ui/TextGlitch";
import { FluidImage } from "../ui/fluid-image";

interface HeroSectionProps {
  onIntroComplete?: () => void;
}

export function HeroSection({ onIntroComplete }: HeroSectionProps) {
  const containerRef = useRef<HTMLDivElement>(null);
  const [isInitialGlitching, setIsInitialGlitching] = useState(true);

  // Keep the glitch active upon entering while the initial image loads, preventing any awkward waiting
  useEffect(() => {
    const img = new Image();
    img.src = "/home/hero-bg-ascii-2.webp";

    let timer: ReturnType<typeof setTimeout>;
    const finishGlitch = () => {
      timer = setTimeout(() => {
        setIsInitialGlitching(false);
      }, 1800);
    };

    if (img.complete && img.naturalWidth > 0) {
      finishGlitch();
    } else {
      img.onload = finishGlitch;
      img.onerror = finishGlitch;
      timer = setTimeout(() => {
        setIsInitialGlitching(false);
      }, 3000);
    }

    return () => clearTimeout(timer);
  }, []);

  // Scroll Progress across the 350vh track for an ultra-smooth, unhurried progression
  const { scrollYProgress } = useScroll({
    target: containerRef,
    offset: ["start start", "end end"],
  });

  // Smooth physics-based spring with gentle damping for natural scroll pacing
  const smoothProgress = useSpring(scrollYProgress, {
    stiffness: 70,
    damping: 26,
    mass: 0.45,
  });

  // Stage 1 (hero-bg-ascii-2.webp): Starts visible, eases out smoothly into Stage 2
  const bg1Opacity = useTransform(smoothProgress, [0, 0.14, 0.45, 0.65], [1, 1, 0, 0]);
  const bg1Scale = useTransform(smoothProgress, [0, 0.65], [1, 1.025]);

  // Stage 2 (hero-bg-ascii-1.webp): Eases in and holds through the end of the hero scroll
  const bg2Opacity = useTransform(smoothProgress, [0.14, 0.45, 1], [0, 1, 1]);
  const bg2Scale = useTransform(smoothProgress, [0.14, 0.95], [0.985, 1.025]);

  // Defer initialization of off-screen/invisible WebGL stage 2 until scroll progress approaches it
  const [stage2Enabled, setStage2Enabled] = useState(false);

  useEffect(() => {
    const unsub = smoothProgress.on("change", (latest) => {
      if (latest > 0.02) setStage2Enabled(true);
    });

    const idleTimer = setTimeout(() => {
      setStage2Enabled(true);
    }, 2500);

    return () => {
      unsub();
      clearTimeout(idleTimer);
    };
  }, [smoothProgress]);

  // Title & Subtitle dim continuously and slowly across Stage 1 to Stage 2, fading away before exit
  const textOpacity = useTransform(
    smoothProgress,
    [0, 0.28, 0.6, 0.82, 0.96],
    [1, 0.82, 0.5, 0.2, 0]
  );
  const textScale = useTransform(smoothProgress, [0, 0.96], [1, 0.95]);
  const textY = useTransform(smoothProgress, [0, 0.96], [0, -32]);

  return (
    <div ref={containerRef} className="relative w-full h-[250vh] bg-black">
      {/* Sticky Fullscreen Viewport */}
      <section className="sticky top-0 w-full h-screen bg-black flex items-center justify-center overflow-hidden select-none z-10">
        
        {/* 1. SCROLL-DRIVEN BACKGROUND LAYER */}
        <div className="absolute inset-0 z-0 flex items-center justify-center overflow-hidden pointer-events-none select-none">
          
          {/* INSTANT HIGH-QUALITY SILHOUETTE LAYER (First paint fallback) */}
          <div className="absolute inset-0 flex items-center justify-center pointer-events-none z-0">
            <img
              src="/home/hero-bg-ascii-2.webp"
              alt=""
              fetchPriority="high"
              loading="eager"
              decoding="async"
              className="w-full h-full object-cover opacity-90 transition-opacity duration-1000"
            />
          </div>

          {/* STAGE 1 BACKGROUND (hero-bg-ascii-2.webp) */}
          <motion.div
            style={{ opacity: bg1Opacity, scale: bg1Scale }}
            className="absolute inset-0 flex items-center justify-center pointer-events-auto z-[1]"
          >
            <FluidImage
              image="/home/hero-bg-ascii-2.webp"
              lowResImage="/home/hero-bg-ascii-2-low.webp"
              className="w-full h-full"
            />
          </motion.div>

          {/* STAGE 2 FINAL BACKGROUND (hero-bg-ascii-1.webp) */}
          <motion.div
            style={{ opacity: bg2Opacity, scale: bg2Scale }}
            className="absolute inset-0 flex items-center justify-center pointer-events-auto z-[1]"
          >
            <FluidImage
              image="/home/hero-bg-ascii-1.webp"
              lowResImage="/home/hero-bg-ascii-1-low.webp"
              className="w-full h-full"
              enabled={stage2Enabled}
            />
          </motion.div>

          {/* Subtle radial vignette for soft blending */}
          <div className="absolute inset-0 bg-radial from-transparent via-black/20 to-black/80 pointer-events-none z-[2]" />

          {/* GLITTER WRAP (Starfield Warp Tunnel) */}
          <div className="absolute inset-0 z-[3] overflow-hidden pointer-events-none">
            <GlitterWrap
              particleCount={200}
              color1="#F3F7FF"
              color2="#FF7523"
              color3="#2F5BF9"
              speed={1.2}
              density={50}
              starSize={16}
              turbulence={2}
              brightness={80}
              glitterIntensity={2}
              trailAmount={20}
            />
          </div>
        </div>

        {/* 2. SPECTRAL PARTICLES (Atomic 3-color Interactive Cursor Particle Field) */}
        <div className="absolute inset-0 z-[3] overflow-hidden pointer-events-none">
          <SpectralParticles
            engine="atomic"
            colorScheme="electric"
            particleCount={70}
            speed={0.35}
            containmentRadius={480}
            glowIntensity={1.1}
            interactive={true}
          />
        </div>

        {/* 3. HERO TITLE & SUBTITLE WITH GRADUAL SCROLL DIM OUT & GLITCH EFFECT */}
        <motion.div
          style={{ opacity: textOpacity, scale: textScale, y: textY }}
          className="relative z-10 flex flex-col items-center justify-center text-center px-4 w-full max-w-6xl mx-auto -mt-6 md:-mt-10 pointer-events-none"
        >
          {/* POFEI TITLE: Design system font (Space Grotesk + Stack Sans + Inter), weight 900 extra bold, larger size */}
          <div className="relative w-full max-w-[950px] h-[130px] sm:h-[165px] md:h-[200px] lg:h-[240px] flex items-center justify-center pointer-events-auto">
            <TextGlitch
              as="h1"
              text="POFEI"
              fontFamily="'Space Grotesk', 'Stack Sans Text', 'Inter', system-ui, -apple-system, sans-serif"
              fontSize="clamp(5.5rem, 16vw, 11.5rem)"
              fontWeight={900}
              letterSpacing="-0.03em"
              lineHeight={1}
              textColor="#e4e6ea"
              glitchColor1="#ffffff"
              glitchColor2="#ffffff"
              glitchIntensity={0.72}
              glitchSpeed={0.75}
              smoothness={0.35}
              animationMode="hover"
              activeGlitch={isInitialGlitching}
              enableTurbulence={true}
              glitchStyle="classic"
              className="drop-shadow-[0_4px_36px_rgba(0,0,0,0.9)] transition-transform duration-300 hover:scale-[1.02]"
            />
          </div>

          {/* SUBTITLE: Increased weight (700 bold), standard & ampersand, without heavy turbulence */}
          <div className="w-full max-w-4xl mt-3 md:mt-5 pointer-events-auto">
            <motion.div
              initial={{ opacity: 0, y: 10 }}
              animate={{ opacity: 1, y: 0 }}
              transition={{ duration: 0.6, ease: "easeOut" }}
              className="w-full cursor-pointer"
            >
            {/* Mobile Version (< sm): 2 lines without the dot, moving AI to the second line */}
            <div className="sm:hidden flex flex-col items-center justify-center gap-1">
              <TextGlitch
                as="p"
                text="PRODUCT DESIGNER"
                fontFamily="'TraditionalAmpersand', 'Inter', 'Space Grotesk', system-ui, -apple-system, sans-serif"
                fontSize="clamp(0.95rem, 4.2vw, 1.15rem)"
                fontWeight={700}
                letterSpacing="0.22em"
                lineHeight={1.3}
                textColor="#e4e6ea"
                glitchColor1="#ffffff"
                glitchColor2="#ffffff"
                glitchIntensity={0.25}
                glitchSpeed={0.45}
                smoothness={0.4}
                enableTurbulence={false}
                animationMode="hover"
                activeGlitch={isInitialGlitching}
                glitchStyle="classic"
                className="drop-shadow-[0_2px_16px_rgba(0,0,0,0.9)]"
              />
              <TextGlitch
                as="p"
                text="AI BUILDER"
                fontFamily="'TraditionalAmpersand', 'Inter', 'Space Grotesk', system-ui, -apple-system, sans-serif"
                fontSize="clamp(0.95rem, 4.2vw, 1.15rem)"
                fontWeight={700}
                letterSpacing="0.22em"
                lineHeight={1.3}
                textColor="#e4e6ea"
                glitchColor1="#ffffff"
                glitchColor2="#ffffff"
                glitchIntensity={0.25}
                glitchSpeed={0.45}
                smoothness={0.4}
                enableTurbulence={false}
                animationMode="hover"
                activeGlitch={isInitialGlitching}
                glitchStyle="classic"
                className="drop-shadow-[0_2px_16px_rgba(0,0,0,0.9)]"
              />
            </div>

            {/* Desktop & Tablet Version (sm+): Completely unchanged */}
            <div className="hidden sm:block">
              <TextGlitch
                as="p"
                text="PRODUCT DESIGNER • AI BUILDER"
                fontFamily="'TraditionalAmpersand', 'Inter', 'Space Grotesk', system-ui, -apple-system, sans-serif"
                fontSize="clamp(1rem, 2.3vw, 1.4rem)"
                fontWeight={700}
                letterSpacing="0.24em"
                lineHeight={1.4}
                textColor="#e4e6ea"
                glitchColor1="#ffffff"
                glitchColor2="#ffffff"
                glitchIntensity={0.25}
                glitchSpeed={0.45}
                smoothness={0.4}
                enableTurbulence={false}
                animationMode="hover"
                activeGlitch={isInitialGlitching}
                glitchStyle="classic"
                className="drop-shadow-[0_2px_16px_rgba(0,0,0,0.9)]"
              />
            </div>
            </motion.div>
          </div>
        </motion.div>
      </section>
    </div>
  );
}

export default HeroSection;
