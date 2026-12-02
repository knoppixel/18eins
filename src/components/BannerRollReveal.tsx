import {
  forwardRef,
  memo,
  type ReactNode,
  useImperativeHandle,
  useLayoutEffect,
  useRef,
} from 'react';
import { BannerSideEdges } from './BannerEdgeHardware';

export type BannerPhase = 'rolled' | 'unrolling' | 'unrolled' | 'rolling-up';

export interface BannerRollFrame {
  unrollHeight: number;
  revealSpan: number;
  rollProgress: number;
  rollerOpacity: number;
}

export interface BannerRollHandle {
  applyFrame: (frame: BannerRollFrame) => void;
  resetStyles: () => void;
}

interface BannerRollRevealProps {
  phase: BannerPhase;
  animRevealSpan: number;
  onRequestUnroll: () => void;
  onRequestRollUp: () => void;
  children: ReactNode;
}

const GROMMET_COUNT = 9;

export const BannerRollReveal = memo(
  forwardRef<BannerRollHandle, BannerRollRevealProps>(function BannerRollReveal(
    { phase, animRevealSpan, onRequestUnroll, onRequestRollUp, children },
    ref
  ) {
    const viewportRef = useRef<HTMLDivElement | null>(null);
    const rollerRef = useRef<HTMLDivElement | null>(null);
    const weaveRef = useRef<HTMLDivElement | null>(null);
    const stripeRef = useRef<HTMLDivElement | null>(null);
    const sheenRef = useRef<HTMLDivElement | null>(null);
    const creaseRef = useRef<HTMLDivElement | null>(null);

    const isAnimating = phase === 'unrolling' || phase === 'rolling-up';
    const showRoller = phase !== 'unrolled';
    const isDocked = phase === 'rolled';

    useImperativeHandle(
      ref,
      () => ({
        applyFrame({ unrollHeight, revealSpan, rollProgress, rollerOpacity }) {
          const clampedUnroll = Math.max(0, Math.min(revealSpan, unrollHeight));
          const bottomClip = Math.max(0, revealSpan - clampedUnroll);
          const cylinderScaleY = 1.06 - 0.42 * Math.min(rollProgress, 1);

          if (viewportRef.current) {
            viewportRef.current.style.clipPath = `inset(0px 0px ${bottomClip.toFixed(1)}px 0px)`;
          }

          if (rollerRef.current) {
            rollerRef.current.style.transform = `translate3d(0, ${clampedUnroll.toFixed(1)}px, 0) scaleY(${cylinderScaleY.toFixed(4)})`;
            rollerRef.current.style.opacity = rollerOpacity.toFixed(3);
          }

          if (weaveRef.current) {
            const weaveShift = ((clampedUnroll * 0.85) % 10 + 10) % 10;
            weaveRef.current.style.transform = `translate3d(0, ${weaveShift.toFixed(1)}px, 0)`;
          }

          if (stripeRef.current) {
            const stripeShift = ((clampedUnroll * 0.55) % 70 + 70) % 70 - 10;
            stripeRef.current.style.transform = `translate3d(0, ${stripeShift.toFixed(1)}px, 0)`;
          }

          if (sheenRef.current) {
            const sheenOp = Math.sin(Math.min(rollProgress, 1) * Math.PI) * 0.85;
            sheenRef.current.style.opacity = sheenOp.toFixed(3);
          }

          if (creaseRef.current) {
            creaseRef.current.style.transform = `translate3d(0, ${Math.max(0, clampedUnroll - 110).toFixed(1)}px, 0)`;
            creaseRef.current.style.opacity = rollerOpacity.toFixed(3);
          }
        },
        resetStyles() {
          if (viewportRef.current) {
            viewportRef.current.style.clipPath = '';
          }
          if (rollerRef.current) {
            rollerRef.current.style.transform = '';
            rollerRef.current.style.opacity = '';
          }
        },
      }),
      []
    );

    useLayoutEffect(() => {
      if (!isAnimating) {
        if (viewportRef.current) {
          viewportRef.current.style.clipPath = '';
        }
        if (rollerRef.current) {
          rollerRef.current.style.transform = '';
          rollerRef.current.style.opacity = '';
        }
      } else if (viewportRef.current) {
        // Initialize clip synchronously before first animation paint to prevent any flash
        const initialBottomClip = phase === 'unrolling' ? animRevealSpan : 0;
        viewportRef.current.style.clipPath = `inset(0px 0px ${initialBottomClip}px 0px)`;
      }
    }, [isAnimating, phase, animRevealSpan]);

    return (
      <div
        id="rolled-banner-site"
        className="banner-stage"
        data-banner-phase={phase}
      >
        {/* Top PVC banner mounting edge with grommets — overlaid cleanly along top of Die Idee */}
        <div className={`banner-mount ${isDocked ? 'banner-mount--compact' : ''}`}>
          <div className="banner-mount__inner">
            <div className="banner-mount__grommets" aria-hidden="true">
              {Array.from({ length: GROMMET_COUNT }).map((_, index) => (
                <span key={index} className="banner-grommet" />
              ))}
            </div>

            <div className="banner-mount__meta">
              <span className="banner-mount__tag">18/1-PVC-Banner</span>
              {phase === 'unrolled' && (
                <button
                  type="button"
                  className="banner-mount__toggle"
                  onClick={onRequestRollUp}
                >
                  Banner einrollen ↑
                </button>
              )}
            </div>
          </div>
        </div>

        {/* The heavy 3D-shaded rolling PVC banner cylinder locked to the exact unroll edge */}
        {showRoller && (
          <div className="banner-roller-anchor" aria-hidden={!isDocked}>
            <div
              ref={rollerRef}
              className={`banner-roller ${isDocked ? 'banner-roller--docked' : ''}`}
            >
              <div className="banner-roller__tube">
                <div ref={weaveRef} className="banner-roller__weave" />
                {isAnimating && (
                  <div ref={stripeRef} className="banner-roller__stripe" />
                )}
                <span className="banner-roller__label">
                  <span className="banner-roller__dot" />
                  {phase === 'unrolling'
                    ? '18/1-Banner rollt ab …'
                    : phase === 'rolling-up'
                      ? '18/1-Banner rollt ein …'
                      : '18/1-Banner · Aufgerollt'}
                </span>

                {isDocked && (
                  <button
                    type="button"
                    className="banner-roller__hint"
                    onClick={onRequestUnroll}
                  >
                    Ausrollen ↓
                  </button>
                )}
              </div>
            </div>
          </div>
        )}

        {/* Revealing banner viewport — fixed height + GPU clip-path during animation (zero reflow) */}
        <div
          ref={viewportRef}
          className={`banner-viewport ${
            phase === 'rolled'
              ? 'banner-viewport--rolled'
              : phase === 'unrolled'
                ? 'banner-viewport--unrolled'
                : 'banner-viewport--animating'
          }`}
          style={
            isAnimating && animRevealSpan > 0
              ? { height: `${animRevealSpan}px` }
              : undefined
          }
          aria-hidden={phase === 'rolled'}
        >
          <BannerSideEdges grommetCount={15} variant="body" />
          {children}

          {isAnimating && (
            <>
              <div
                ref={sheenRef}
                className="banner-pvc-sheen"
                style={{ opacity: 0 }}
                aria-hidden="true"
              />
              <div
                ref={creaseRef}
                className="banner-crease-shadow"
                style={{ opacity: phase === 'unrolling' ? 1 : 0 }}
                aria-hidden="true"
              />
            </>
          )}
        </div>
      </div>
    );
  })
);
