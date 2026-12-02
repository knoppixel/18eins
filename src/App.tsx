import {
  type CSSProperties,
  useCallback,
  useEffect,
  useLayoutEffect,
  useMemo,
  useRef,
  useState,
} from 'react';
import { Navigation } from './components/Navigation';
import { Hero } from './components/Hero';
import {
  BannerRollReveal,
  type BannerPhase,
  type BannerRollHandle,
} from './components/BannerRollReveal';
import { SiteSections } from './components/SiteSections';
import { MitmachenModal } from './components/MitmachenModal';
import { SectionRail } from './components/SectionRail';

const NAV_HEIGHT = 94;
const WEIGHTED_SCROLL_MS = 960;
const WHEEL_THRESHOLD = 46;
const GESTURE_COOLDOWN_MS = 220;

function easeInOutCubic(t: number): number {
  return t < 0.5 ? 4 * t * t * t : 1 - Math.pow(-2 * t + 2, 3) / 2;
}

function easeOutQuint(t: number): number {
  return 1 - Math.pow(1 - t, 5);
}

// Heavy physical momentum curve: deliberate inertial start, weighty glide, cushioned damped settle
function easeWeightedSlide(t: number): number {
  if (t <= 0) return 0;
  if (t >= 1) return 1;
  if (t < 0.24) {
    const u = t / 0.24;
    return 0.14 * u * u * u;
  }
  const u = (t - 0.24) / 0.76;
  return 0.14 + 0.86 * (1 - Math.pow(1 - u, 4.1));
}

// Heavy PVC tarpaulin gravity drop with subtle taut bounce settle at the bottom
function easeBannerDrop(t: number): number {
  if (t <= 0) return 0;
  if (t >= 1) return 1;
  if (t < 0.84) {
    const u = t / 0.84;
    const drop = u < 0.3 ? 2.4 * u * u : 1 - Math.pow(1 - u, 2.6) * 0.96;
    return Math.min(1.028, drop * 1.028);
  }
  const s = (t - 0.84) / 0.16;
  return 1 + Math.cos(s * Math.PI * 1.5) * 0.028 * (1 - s);
}

function lerp(a: number, b: number, t: number): number {
  return a + (b - a) * t;
}

export default function App() {
  const [bannerPhase, setBannerPhase] = useState<BannerPhase>('rolled');
  const [isProzessOpen, setIsProzessOpen] = useState(false);
  const [isMitmachenOpen, setIsMitmachenOpen] = useState(false);
  const [navHidden, setNavHidden] = useState(false);
  const [statusLabel, setStatusLabel] = useState<string | null>(null);
  const [animRevealSpan, setAnimRevealSpan] = useState(0);
  const [activeSlideIndex, setActiveSlideIndex] = useState(0);
  const [scrollTension, setScrollTension] = useState(0);
  const [isTensionSnapping, setIsTensionSnapping] = useState(false);

  const slides = useMemo(() => {
    const base = [
      { id: 'hero', label: 'Start', theme: 'light' as const },
      { id: 'ueber-uns', label: 'Hintergrund', theme: 'light' as const },
      { id: 'produkte', label: 'Produkte', theme: 'light' as const },
      { id: 'zaehler', label: 'Müllzähler', theme: 'dark' as const },
    ];
    if (isProzessOpen) {
      return [
        ...base,
        { id: 'prozess', label: 'Der Prozess', theme: 'dark' as const },
        { id: 'mitmachen', label: 'Mitmachen', theme: 'dark' as const },
      ];
    }
    return [...base, { id: 'prozess', label: 'Mitmachen', theme: 'dark' as const }];
  }, [isProzessOpen]);

  const slidesRef = useRef(slides);
  slidesRef.current = slides;

  const cinemaBackdropRef = useRef<HTMLDivElement | null>(null);
  const cinemaCanvasRef = useRef<HTMLDivElement | null>(null);
  const bannerRollRef = useRef<BannerRollHandle | null>(null);

  const cinemaRafRef = useRef<number | null>(null);
  const scrollRafRef = useRef<number | null>(null);
  const pendingSectionIdRef = useRef<string | null>(null);
  const pendingHandoffScrollRef = useRef<number | null>(null);
  const pendingStartTransformRef = useRef<string | null>(null);
  const tensionSnapTimerRef = useRef<number | null>(null);
  const activeSlideRef = useRef(0);
  const isWeightedScrollingRef = useRef(false);
  const lastGestureEndRef = useRef(0);
  const wheelAccumRef = useRef(0);
  const wheelDecayTimerRef = useRef<number | null>(null);
  const touchStartYRef = useRef<number | null>(null);

  const isAnimating = bannerPhase === 'unrolling' || bannerPhase === 'rolling-up';

  useEffect(() => {
    activeSlideRef.current = activeSlideIndex;
  }, [activeSlideIndex]);

  useLayoutEffect(() => {
    document.body.classList.toggle('is-cinema-locked', isAnimating);

    if (isAnimating && pendingStartTransformRef.current && cinemaCanvasRef.current) {
      cinemaCanvasRef.current.style.transform = pendingStartTransformRef.current;
      cinemaCanvasRef.current.style.transition = 'none';
      pendingStartTransformRef.current = null;
    }

    if (!isAnimating) {
      if (cinemaBackdropRef.current) {
        cinemaBackdropRef.current.style.opacity = '0';
      }
      if (cinemaCanvasRef.current) {
        cinemaCanvasRef.current.style.transform = '';
        cinemaCanvasRef.current.style.transition = '';
      }
      bannerRollRef.current?.resetStyles();

      if (pendingHandoffScrollRef.current !== null) {
        const targetScroll = pendingHandoffScrollRef.current;
        pendingHandoffScrollRef.current = null;
        window.scrollTo({ top: targetScroll, behavior: 'instant' as ScrollBehavior });
      }
    }

    return () => {
      document.body.classList.remove('is-cinema-locked');
    };
  }, [isAnimating, bannerPhase]);

  useEffect(() => {
    return () => {
      if (cinemaRafRef.current !== null) cancelAnimationFrame(cinemaRafRef.current);
      if (scrollRafRef.current !== null) cancelAnimationFrame(scrollRafRef.current);
      if (wheelDecayTimerRef.current !== null) window.clearTimeout(wheelDecayTimerRef.current);
      if (tensionSnapTimerRef.current !== null) window.clearTimeout(tensionSnapTimerRef.current);
    };
  }, []);

  const getSlideScrollTop = useCallback((index: number): number => {
    const currentSlides = slidesRef.current;
    const clamped = Math.max(0, Math.min(currentSlides.length - 1, index));
    if (clamped === 0) return 0;
    const navH = window.innerWidth < 900 ? 68 : NAV_HEIGHT;
    const slideEl = document.getElementById(currentSlides[clamped].id);
    if (!slideEl) {
      return clamped * Math.max(480, window.innerHeight - navH);
    }
    return Math.max(0, Math.round(slideEl.getBoundingClientRect().top + window.scrollY - navH));
  }, []);

  const scrollToSlideWeighted = useCallback(
    (targetIndex: number) => {
      const currentSlides = slidesRef.current;
      const clamped = Math.max(0, Math.min(currentSlides.length - 1, targetIndex));
      const startY = window.scrollY;
      const targetY = getSlideScrollTop(clamped);

      if (scrollRafRef.current !== null) {
        cancelAnimationFrame(scrollRafRef.current);
        scrollRafRef.current = null;
      }

      setIsTensionSnapping(false);
      setScrollTension(0);
      wheelAccumRef.current = 0;
      setActiveSlideIndex(clamped);
      activeSlideRef.current = clamped;

      if (Math.abs(targetY - startY) < 2) {
        window.scrollTo({ top: targetY, behavior: 'instant' as ScrollBehavior });
        isWeightedScrollingRef.current = false;
        return;
      }

      isWeightedScrollingRef.current = true;
      const distanceSlides = Math.max(
        1,
        Math.abs(targetY - startY) / Math.max(1, window.innerHeight - NAV_HEIGHT)
      );
      const duration = Math.min(1280, Math.round(WEIGHTED_SCROLL_MS + (distanceSlides - 1) * 140));
      const startTime = performance.now();

      const tick = (now: number) => {
        const raw = Math.min((now - startTime) / duration, 1);
        const eased = easeWeightedSlide(raw);
        window.scrollTo({
          top: lerp(startY, targetY, eased),
          behavior: 'instant' as ScrollBehavior,
        });

        if (raw < 1) {
          scrollRafRef.current = requestAnimationFrame(tick);
        } else {
          scrollRafRef.current = null;
          isWeightedScrollingRef.current = false;
          lastGestureEndRef.current = performance.now();
        }
      };

      scrollRafRef.current = requestAnimationFrame(tick);
    },
    [getSlideScrollTop]
  );

  // Weighted section-by-section scroll controller (wheel, keyboard, touch)
  useEffect(() => {
    if (bannerPhase !== 'unrolled' || isMitmachenOpen) return;

    const isDesktopViewport = () => window.innerWidth >= 900 && window.innerHeight >= 600;

    const handleWheel = (event: WheelEvent) => {
      if (!isDesktopViewport()) return;
      event.preventDefault();

      const now = performance.now();
      if (isWeightedScrollingRef.current || now - lastGestureEndRef.current < GESTURE_COOLDOWN_MS) {
        return;
      }

      const delta = event.deltaMode === 1 ? event.deltaY * 32 : event.deltaY;
      if (Math.abs(delta) < 1) return;

      if (wheelAccumRef.current !== 0 && Math.sign(delta) !== Math.sign(wheelAccumRef.current)) {
        wheelAccumRef.current = 0;
      }

      wheelAccumRef.current += delta;

      const direction = Math.sign(wheelAccumRef.current);
      const nextIdx = activeSlideRef.current + direction;
      const canMove = nextIdx >= 0 && nextIdx < slidesRef.current.length;

      if (!canMove) {
        wheelAccumRef.current = 0;
        setScrollTension(0);
        return;
      }

      const ratio = Math.min(Math.abs(wheelAccumRef.current) / WHEEL_THRESHOLD, 1);
      setIsTensionSnapping(false);
      setScrollTension(-direction * ratio * 16);

      if (wheelDecayTimerRef.current !== null) {
        window.clearTimeout(wheelDecayTimerRef.current);
      }

      if (Math.abs(wheelAccumRef.current) >= WHEEL_THRESHOLD) {
        wheelAccumRef.current = 0;
        scrollToSlideWeighted(nextIdx);
      } else {
        wheelDecayTimerRef.current = window.setTimeout(() => {
          wheelAccumRef.current = 0;
          setIsTensionSnapping(true);
          setScrollTension(0);
          if (tensionSnapTimerRef.current !== null) {
            window.clearTimeout(tensionSnapTimerRef.current);
          }
          tensionSnapTimerRef.current = window.setTimeout(() => {
            setIsTensionSnapping(false);
          }, 300);
        }, 160);
      }
    };

    const handleKeyDown = (event: KeyboardEvent) => {
      if (!isDesktopViewport()) return;
      const target = event.target as HTMLElement | null;
      if (target && ['INPUT', 'TEXTAREA', 'SELECT'].includes(target.tagName)) return;

      if (event.key === 'ArrowDown' || event.key === 'PageDown') {
        event.preventDefault();
        if (!isWeightedScrollingRef.current) {
          scrollToSlideWeighted(activeSlideRef.current + 1);
        }
      } else if (event.key === 'ArrowUp' || event.key === 'PageUp') {
        event.preventDefault();
        if (!isWeightedScrollingRef.current) {
          scrollToSlideWeighted(activeSlideRef.current - 1);
        }
      } else if (event.key === 'Home') {
        event.preventDefault();
        scrollToSlideWeighted(0);
      } else if (event.key === 'End') {
        event.preventDefault();
        scrollToSlideWeighted(slidesRef.current.length - 1);
      }
    };

    const handleTouchStart = (event: TouchEvent) => {
      if (!isDesktopViewport()) return;
      touchStartYRef.current = event.touches[0]?.clientY ?? null;
    };

    const handleTouchEnd = (event: TouchEvent) => {
      if (!isDesktopViewport() || touchStartYRef.current === null) return;
      const endY = event.changedTouches[0]?.clientY ?? touchStartYRef.current;
      const diff = touchStartYRef.current - endY;
      touchStartYRef.current = null;
      if (Math.abs(diff) > 48 && !isWeightedScrollingRef.current) {
        scrollToSlideWeighted(activeSlideRef.current + (diff > 0 ? 1 : -1));
      }
    };

    const handleResize = () => {
      if (!isDesktopViewport() || isWeightedScrollingRef.current) return;
      const alignedTop = getSlideScrollTop(activeSlideRef.current);
      window.scrollTo({ top: alignedTop, behavior: 'instant' as ScrollBehavior });
    };

    window.addEventListener('wheel', handleWheel, { passive: false });
    window.addEventListener('keydown', handleKeyDown);
    window.addEventListener('touchstart', handleTouchStart, { passive: true });
    window.addEventListener('touchend', handleTouchEnd, { passive: true });
    window.addEventListener('resize', handleResize);

    return () => {
      window.removeEventListener('wheel', handleWheel);
      window.removeEventListener('keydown', handleKeyDown);
      window.removeEventListener('touchstart', handleTouchStart);
      window.removeEventListener('touchend', handleTouchEnd);
      window.removeEventListener('resize', handleResize);
    };
  }, [bannerPhase, isMitmachenOpen, getSlideScrollTop, scrollToSlideWeighted]);

  const findSlideIndexById = useCallback((sectionId: string): number => {
    const idx = slidesRef.current.findIndex((s) => s.id === sectionId);
    return idx >= 0 ? idx : 1;
  }, []);

  const applyCinemaDom = useCallback(
    (
      scale: number,
      translateY: number,
      backdropOpacity: number,
      unrollHeight: number,
      revealSpan: number,
      rollProgress: number,
      rollerOpacity: number
    ) => {
      if (cinemaCanvasRef.current) {
        cinemaCanvasRef.current.style.transform = `translate3d(0, ${translateY.toFixed(1)}px, 0) scale(${scale.toFixed(4)})`;
        cinemaCanvasRef.current.style.transition = 'none';
      }
      if (cinemaBackdropRef.current) {
        cinemaBackdropRef.current.style.opacity = backdropOpacity.toFixed(3);
      }
      bannerRollRef.current?.applyFrame({
        unrollHeight,
        revealSpan,
        rollProgress,
        rollerOpacity,
      });
    },
    []
  );

  const runUnrollChoreography = useCallback(
    (targetSectionId?: string) => {
      const resolvedSectionId = targetSectionId || 'ueber-uns';

      if (resolvedSectionId === 'prozess') {
        setIsProzessOpen(true);
      }

      if (bannerPhase === 'unrolled') {
        // Wait one frame if expanding prozess so DOM height is updated before scrolling
        if (resolvedSectionId === 'prozess') {
          window.requestAnimationFrame(() => {
            scrollToSlideWeighted(findSlideIndexById('prozess'));
          });
        } else {
          scrollToSlideWeighted(findSlideIndexById(resolvedSectionId));
        }
        return;
      }
      if (bannerPhase === 'unrolling' || bannerPhase === 'rolling-up') {
        pendingSectionIdRef.current = resolvedSectionId;
        return;
      }

      if (cinemaRafRef.current !== null) cancelAnimationFrame(cinemaRafRef.current);
      pendingSectionIdRef.current = resolvedSectionId;

      const vh = window.innerHeight;
      const vw = window.innerWidth;
      const navH = vw < 900 ? 68 : NAV_HEIGHT;
      const heroEl = document.getElementById('hero');
      const measuredHeroH = heroEl ? Math.round(heroEl.getBoundingClientRect().height) : 0;
      const slideH = measuredHeroH > 0 ? measuredHeroH : Math.max(480, vh - navH);
      const finalScrollY = slideH;
      const revealSpan = Math.round(slideH * (vw < 640 ? 1.25 : 1.45));

      const zoomOutScale = vw < 640 ? 0.72 : vh < 780 ? 0.46 : 0.52;
      const act1End = 460;
      const act2End = 1520;
      const totalDuration = 2140;

      const panStart = vw < 640 ? 12 : 24;
      const panAfterDrop = -Math.round((navH + slideH) * zoomOutScale * (vw < 640 ? 0.62 : 0.76));

      window.scrollTo({ top: 0, behavior: 'instant' as ScrollBehavior });
      setIsTensionSnapping(false);
      setScrollTension(0);
      setAnimRevealSpan(revealSpan);
      setStatusLabel('18/1-Banner wird vorbereitet');
      setBannerPhase('unrolling');

      let lastNavHidden = false;
      let lastLabel: string | null = '18/1-Banner wird vorbereitet';
      let settledSlideOne = false;
      let startTime: number | null = null;

      const syncUiDiscrete = (nextNavHidden: boolean, nextLabel: string | null) => {
        if (nextNavHidden !== lastNavHidden) {
          lastNavHidden = nextNavHidden;
          setNavHidden(nextNavHidden);
        }
        if (nextLabel !== lastLabel) {
          lastLabel = nextLabel;
          setStatusLabel(nextLabel);
        }
      };

      const tick = (now: number) => {
        if (startTime === null) startTime = now;
        const elapsed = now - startTime;

        if (elapsed <= act1End) {
          const t = easeInOutCubic(Math.min(elapsed / act1End, 1));
          applyCinemaDom(
            lerp(1, zoomOutScale, t),
            lerp(0, panStart, t),
            t,
            0,
            revealSpan,
            0,
            1
          );
          syncUiDiscrete(t > 0.12, '18/1-Banner wird vorbereitet');
        } else if (elapsed <= act2End) {
          const raw = Math.min((elapsed - act1End) / (act2End - act1End), 1);
          const drop = easeBannerDrop(raw);
          const panT = easeInOutCubic(raw);
          const currentUnroll = Math.max(0, drop * revealSpan);
          const fadeRoller = raw > 0.9 ? Math.max(0, 1 - (raw - 0.9) / 0.1) : 1;

          applyCinemaDom(
            lerp(zoomOutScale, zoomOutScale + 0.03, panT),
            lerp(panStart, panAfterDrop, panT),
            1,
            currentUnroll,
            revealSpan,
            Math.min(raw, 1),
            fadeRoller
          );
          syncUiDiscrete(true, '18/1-Banner rollt ab');
        } else if (elapsed < totalDuration) {
          if (!settledSlideOne) {
            settledSlideOne = true;
            setActiveSlideIndex(1);
            activeSlideRef.current = 1;
          }

          const raw = Math.min((elapsed - act2End) / (totalDuration - act2End), 1);
          const t = easeOutQuint(raw);

          applyCinemaDom(
            lerp(zoomOutScale + 0.03, 1, t),
            lerp(panAfterDrop, -finalScrollY, t),
            1 - t,
            revealSpan,
            revealSpan,
            1,
            0
          );
          syncUiDiscrete(raw < 0.58, raw < 0.45 ? '18/EINS · Hintergrund' : null);
        } else {
          cinemaRafRef.current = null;
          pendingHandoffScrollRef.current = finalScrollY;
          syncUiDiscrete(false, null);
          setBannerPhase('unrolled');
          setActiveSlideIndex(1);
          activeSlideRef.current = 1;

          const requestedSectionId = pendingSectionIdRef.current;
          pendingSectionIdRef.current = null;
          if (requestedSectionId && requestedSectionId !== 'ueber-uns') {
            window.requestAnimationFrame(() => {
              window.setTimeout(() => {
                scrollToSlideWeighted(findSlideIndexById(requestedSectionId));
              }, 80);
            });
          }
          return;
        }

        cinemaRafRef.current = requestAnimationFrame(tick);
      };

      cinemaRafRef.current = requestAnimationFrame(tick);
    },
    [bannerPhase, findSlideIndexById, scrollToSlideWeighted, applyCinemaDom]
  );

  const runRollUpChoreography = useCallback(() => {
    if (bannerPhase !== 'unrolled') return;
    if (cinemaRafRef.current !== null) cancelAnimationFrame(cinemaRafRef.current);
    if (scrollRafRef.current !== null) cancelAnimationFrame(scrollRafRef.current);

    const vh = window.innerHeight;
    const vw = window.innerWidth;
    const navH = vw < 900 ? 68 : NAV_HEIGHT;
    const heroEl = document.getElementById('hero');
    const measuredHeroH = heroEl ? Math.round(heroEl.getBoundingClientRect().height) : 0;
    const slideH = measuredHeroH > 0 ? measuredHeroH : Math.max(480, vh - navH);
    const startScrollY = Math.min(window.scrollY, slideH + 160);
    const revealSpan = Math.round(slideH * (vw < 640 ? 1.25 : 1.45));
    const zoomOutScale = vw < 640 ? 0.72 : vh < 780 ? 0.46 : 0.52;
    const panStart = -Math.round((navH + slideH) * zoomOutScale * (vw < 640 ? 0.62 : 0.76));
    const panEnd = vw < 640 ? 12 : 24;

    const act1End = 380;
    const act2End = 1080;
    const totalDuration = 1520;

    setIsTensionSnapping(false);
    setScrollTension(0);
    setAnimRevealSpan(revealSpan);
    setStatusLabel('Banner wird eingerollt');
    pendingStartTransformRef.current = `translate3d(0, ${(-startScrollY).toFixed(1)}px, 0) scale(1)`;
    setBannerPhase('rolling-up');

    let lastNavHidden = false;
    let lastLabel: string | null = 'Banner wird eingerollt';
    let startTime: number | null = null;

    const syncUiDiscrete = (nextNavHidden: boolean, nextLabel: string | null) => {
      if (nextNavHidden !== lastNavHidden) {
        lastNavHidden = nextNavHidden;
        setNavHidden(nextNavHidden);
      }
      if (nextLabel !== lastLabel) {
        lastLabel = nextLabel;
        setStatusLabel(nextLabel);
      }
    };

    const tick = (now: number) => {
      if (startTime === null) startTime = now;
      const elapsed = now - startTime;

      if (elapsed <= act1End) {
        const t = easeInOutCubic(Math.min(elapsed / act1End, 1));
        applyCinemaDom(
          lerp(1, zoomOutScale, t),
          lerp(-startScrollY, panStart, t),
          t,
          revealSpan,
          revealSpan,
          1,
          t
        );
        syncUiDiscrete(t > 0.12, 'Banner wird eingerollt');
      } else if (elapsed <= act2End) {
        const raw = Math.min((elapsed - act1End) / (act2End - act1End), 1);
        const t = easeInOutCubic(raw);
        applyCinemaDom(
          zoomOutScale,
          lerp(panStart, panEnd, t),
          1,
          Math.round((1 - t) * revealSpan),
          revealSpan,
          1 - t,
          1
        );
        syncUiDiscrete(true, '18/1-Banner rollt ein');
      } else if (elapsed < totalDuration) {
        const raw = Math.min((elapsed - act2End) / (totalDuration - act2End), 1);
        const t = easeOutQuint(raw);
        applyCinemaDom(
          lerp(zoomOutScale, 1, t),
          lerp(panEnd, 0, t),
          1 - t,
          0,
          revealSpan,
          0,
          1
        );
        syncUiDiscrete(raw < 0.55, null);
      } else {
        cinemaRafRef.current = null;
        pendingHandoffScrollRef.current = 0;
        syncUiDiscrete(false, null);
        setBannerPhase('rolled');
        setActiveSlideIndex(0);
        activeSlideRef.current = 0;
        return;
      }

      cinemaRafRef.current = requestAnimationFrame(tick);
    };

    cinemaRafRef.current = requestAnimationFrame(tick);
  }, [bannerPhase, applyCinemaDom]);

  const handleToggleProzess = useCallback(() => {
    setIsProzessOpen((prev) => {
      const next = !prev;
      window.requestAnimationFrame(() => {
        if (window.innerWidth >= 900 && window.innerHeight >= 600) {
          const targetIdx = 4;
          setActiveSlideIndex(targetIdx);
          activeSlideRef.current = targetIdx;
          const navH = NAV_HEIGHT;
          const el = document.getElementById('prozess');
          if (el) {
            const targetY = Math.max(0, Math.round(el.getBoundingClientRect().top + window.scrollY - navH));
            window.scrollTo({ top: targetY, behavior: 'smooth' });
          }
        }
      });
      return next;
    });
  }, []);

  const handleScrollTop = useCallback(() => {
    if (bannerPhase === 'unrolled') {
      scrollToSlideWeighted(0);
    } else {
      window.scrollTo({ top: 0, behavior: 'smooth' });
    }
  }, [bannerPhase, scrollToSlideWeighted]);

  const handleDiscover = useCallback(() => {
    runUnrollChoreography('ueber-uns');
  }, [runUnrollChoreography]);

  const handleOpenMitmachen = useCallback(() => {
    setIsMitmachenOpen(true);
  }, []);

  const handleCloseMitmachen = useCallback(() => {
    setIsMitmachenOpen(false);
  }, []);

  const restingCanvasStyle: CSSProperties | undefined = isAnimating
    ? undefined
    : scrollTension !== 0
      ? {
          transform: `translate3d(0, ${scrollTension.toFixed(1)}px, 0)`,
          transition: 'transform 0.14s ease-out',
        }
      : isTensionSnapping
        ? {
            transform: 'translate3d(0, 0, 0)',
            transition: 'transform 0.28s cubic-bezier(0.22, 1, 0.36, 1)',
          }
        : {
            transform: 'none',
            transition: 'none',
          };

  return (
    <div
      className={`app-shell ${bannerPhase === 'rolled' ? 'app-shell--rolled' : ''}`}
      data-node-id="1:21"
    >
      <div
        ref={cinemaBackdropRef}
        className="cinema-backdrop"
        style={{ opacity: 0 }}
        aria-hidden="true"
      />

      {statusLabel && (
        <div className="cinema-stage-status" aria-live="polite">
          <span className="cinema-stage-status__pulse" />
          <span>{statusLabel}</span>
        </div>
      )}

      <Navigation
        isHidden={navHidden}
        onNavigateSection={runUnrollChoreography}
        onOpenMitmachen={handleOpenMitmachen}
        onScrollTop={handleScrollTop}
      />

      <SectionRail
        sections={slides}
        activeIndex={Math.min(activeSlideIndex, slides.length - 1)}
        visible={bannerPhase === 'unrolled'}
        onSelect={scrollToSlideWeighted}
      />

      <div
        ref={cinemaCanvasRef}
        className={`cinema-canvas ${isAnimating ? 'cinema-canvas--animating' : ''}`}
        style={restingCanvasStyle}
      >
        <div
          className={`banner-sheet banner-sheet--${bannerPhase}`}
          style={
            {
              '--sheen-shift': `${((activeSlideIndex * 7 + scrollTension * 0.6) % 24).toFixed(1)}%`,
            } as CSSProperties
          }
        >
          <div className="banner-sheet__texture" aria-hidden="true" />
          <div className="banner-sheet__sheen" aria-hidden="true" />

          <Hero
            isBannerUnrolled={bannerPhase === 'unrolled' || bannerPhase === 'unrolling'}
            onDiscoverClick={handleDiscover}
          />

          <BannerRollReveal
            ref={bannerRollRef}
            phase={bannerPhase}
            animRevealSpan={animRevealSpan}
            onRequestUnroll={handleDiscover}
            onRequestRollUp={runRollUpChoreography}
          >
            <SiteSections
              isRevealed={bannerPhase === 'unrolled' || bannerPhase === 'unrolling'}
              isUnrolled={bannerPhase === 'unrolled'}
              isProzessOpen={isProzessOpen}
              activeSlideIndex={activeSlideIndex}
              onToggleProzess={handleToggleProzess}
              onNavigateSection={runUnrollChoreography}
              onOpenMitmachen={handleOpenMitmachen}
            />
          </BannerRollReveal>
        </div>
      </div>

      <MitmachenModal
        isOpen={isMitmachenOpen}
        onClose={handleCloseMitmachen}
      />
    </div>
  );
}
