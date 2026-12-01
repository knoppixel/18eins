import { memo } from 'react';
import { BannerSideEdges, BannerTopMountBar } from './BannerEdgeHardware';

interface HeroProps {
  isBannerUnrolled: boolean;
  onDiscoverClick: () => void;
}

export const Hero = memo(function Hero({ isBannerUnrolled, onDiscoverClick }: HeroProps) {
  return (
    <section id="hero" className="hero" aria-label="Hero" data-node-id="1:30">
      <BannerTopMountBar />
      <BannerSideEdges grommetCount={3} variant="hero" />

      <div className="hero__inner">
        <div className="hero__stage">
          <h1 className="hero__headline" data-node-id="1:139">
            NICHT
            <br />
            WEGSEHEN.
            <span className="hero__headline-accent">NEU NÄHEN.</span>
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
