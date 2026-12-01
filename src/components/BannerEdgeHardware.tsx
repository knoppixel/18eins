import { memo } from 'react';

interface BannerSideEdgesProps {
  grommetCount: number;
  variant?: 'hero' | 'body';
}

export const BannerTopMountBar = memo(function BannerTopMountBar() {
  const topGrommets = 9;

  return (
    <div className="banner-top-rail" aria-hidden="true">
      <div className="banner-top-rail__rod" />
      <div className="banner-top-rail__hem">
        <div className="banner-top-rail__grommets">
          {Array.from({ length: topGrommets }).map((_, i) => (
            <span key={i} className="banner-top-rail__hanger">
              <span className="banner-top-rail__strap" />
              <span className="banner-grommet banner-grommet--sm" />
            </span>
          ))}
        </div>
        <div className="banner-top-rail__specs">
          <span>FORMAT 18/1</span>
          <span className="banner-top-rail__sep">·</span>
          <span>PVC FRONTLIT 510G/M²</span>
        </div>
      </div>
    </div>
  );
});

export const BannerSideEdges = memo(function BannerSideEdges({
  grommetCount,
  variant = 'body',
}: BannerSideEdgesProps) {
  const items = Array.from({ length: grommetCount });

  return (
    <div
      className={`banner-edges banner-edges--${variant}`}
      aria-hidden="true"
    >
      <div className="banner-edge banner-edge--left">
        <div className="banner-edge__hem" />
        <div className="banner-edge__grommets">
          {items.map((_, index) => (
            <span key={`l-${index}`} className="banner-edge__anchor">
              <span className="banner-edge__stud" />
              <span className="banner-edge__cord" />
              <span className="banner-grommet banner-grommet--side" />
            </span>
          ))}
        </div>
      </div>

      <div className="banner-edge banner-edge--right">
        <div className="banner-edge__hem" />
        <div className="banner-edge__grommets">
          {items.map((_, index) => (
            <span key={`r-${index}`} className="banner-edge__anchor">
              <span className="banner-grommet banner-grommet--side" />
              <span className="banner-edge__cord" />
              <span className="banner-edge__stud" />
            </span>
          ))}
        </div>
      </div>
    </div>
  );
});

export const BannerBottomHem = memo(function BannerBottomHem() {
  const bottomGrommets = 9;

  return (
    <div className="banner-bottom-hem" aria-hidden="true">
      <div className="banner-bottom-hem__grommets">
        {Array.from({ length: bottomGrommets }).map((_, i) => (
          <span key={i} className="banner-grommet banner-grommet--sm banner-grommet--dark" />
        ))}
      </div>
      <span className="banner-bottom-hem__spec">
        + 18/1 FRONTLIT PVC · SAUM VERSCHWEISST +
      </span>
    </div>
  );
});
