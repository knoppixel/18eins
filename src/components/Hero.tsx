import { memo, useLayoutEffect, useRef } from 'react';
import gsap from 'gsap';
import { BannerSideEdges, BannerTopMountBar } from './BannerEdgeHardware';

interface HeroProps {
  isBannerUnrolled: boolean;
  onDiscoverClick: () => void;
}

export const Hero = memo(function Hero({ isBannerUnrolled, onDiscoverClick }: HeroProps) {
  const heroRef = useRef<HTMLElement | null>(null);

  useLayoutEffect(() => {
    const scope = heroRef.current;
    if (!scope) return;

    const mm = gsap.matchMedia();

    mm.add('(prefers-reduced-motion: no-preference)', () => {
      const ctx = gsap.context(() => {
        const tl = gsap.timeline({ defaults: { ease: 'power4.out' } });

        tl.from('.hero__headline .split-line__inner', {
          y: 36,
          opacity: 0,
          duration: 0.78,
          stagger: 0.09,
          ease: 'power3.out',
          clearProps: 'transform,opacity',
        })
          .from(
            '.hero__intro',
            {
              y: 26,
              opacity: 0,
              duration: 0.72,
              ease: 'power3.out',
              clearProps: 'transform,opacity',
            },
            '-=0.45'
          )
          .from(
            '.hero__cta-wrap',
            {
              y: 22,
              opacity: 0,
              duration: 0.68,
              ease: 'power3.out',
              clearProps: 'transform,opacity',
            },
            '-=0.52'
          );
      }, scope);

      return () => ctx.revert();
    });

    return () => mm.revert();
  }, []);

  return (
    <section
      ref={heroRef}
      id="hero"
      className="hero"
      aria-label="Hero"
      data-node-id="1:30"
    >
      <BannerTopMountBar />
      <BannerSideEdges grommetCount={3} variant="hero" />

      <div className="hero__inner">
        <div className="hero__stage">
          <h1 className="hero__headline" data-node-id="1:139">
            <span className="split-line">
              <span className="split-line__inner">NICHT</span>
            </span>
            <span className="split-line">
              <span className="split-line__inner">WEGSEHEN.</span>
            </span>
            <span className="split-line hero__headline-accent">
              <span className="split-line__inner">NEU NÄHEN.</span>
            </span>
          </h1>

          <div className="hero__bottom-row">
            <p className="hero__intro" data-node-id="1:143">
              Werbeplakate haben ein kurzes Leben. Wir geben ihnen ein neues.
            </p>

            <div className="hero__cta-wrap">
              <button
                type="button"
                className="btn btn--tinte btn--hero"
                onClick={onDiscoverClick}
                aria-expanded={isBannerUnrolled}
                aria-controls="rolled-banner-site"
                data-node-id="1:140"
              >
                <span>ENTDECKE DAS PROJEKT</span>
                <span className="btn__arrow" aria-hidden="true">
                  →
                </span>
              </button>
            </div>
          </div>
        </div>
      </div>
    </section>
  );
});
