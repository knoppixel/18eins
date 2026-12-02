import { memo, useEffect, useLayoutEffect, useRef, useState } from 'react';
import gsap from 'gsap';
import { ScrollTrigger } from 'gsap/ScrollTrigger';
import { BannerBottomHem } from './BannerEdgeHardware';
import imgBannerNewYork from '../assets/banner-new-york.jpg';
import imgSammeln from '../assets/prozess-sammeln.jpg';
import imgAufbereiten from '../assets/prozess-aufbereiten.jpg';
import imgVerarbeiten from '../assets/prozess-verarbeiten.jpg';
import imgNeuesLeben from '../assets/prozess-neues-leben.jpg';
import imgTextilmuell from '../assets/textilmuell.jpg';
import imgProduktTotebag from '../assets/produkt-totebag.jpg';
import imgProduktShopper from '../assets/produkt-shopper.jpg';
import imgProduktLaptoptasche from '../assets/produkt-laptoptasche.jpg';

gsap.registerPlugin(ScrollTrigger);

interface SiteSectionsProps {
  isRevealed: boolean;
  isUnrolled: boolean;
  isProzessOpen: boolean;
  activeSlideIndex: number;
  onToggleProzess: () => void;
  onNavigateSection: (sectionId: string) => void;
  onOpenMitmachen: () => void;
}

const PROCESS_STEPS = [
  {
    num: '01',
    title: 'Sammeln',
    desc: 'Alte PVC Banner werden nach ihrer Nutzung eingesammelt. Unsere Partner sind derzeit die Goethe Universität in Frankfurt und das Stadtstheater Wiesbaden.',
    image: imgSammeln,
    alt: 'Abnahme eines großen PVC-Werbebanners im Freien (Schwarz-Weiß)',
    accent: 'gelb' as const,
    stagger: false,
    nodeId: '1:55',
  },
  {
    num: '02',
    title: 'Aufbereiten',
    desc: 'Das Material wird geschnitten und eingepackt, sodass es für die Weiterverarbeitung vorbereitet wird.',
    image: imgAufbereiten,
    alt: 'Zuschnitt und Aufbereitung einer großflächigen PVC-Bannerbahn (Schwarz-Weiß)',
    accent: 'koralle' as const,
    stagger: true,
    nodeId: '1:60',
  },
  {
    num: '03',
    title: 'Verarbeiten',
    desc: 'Aus den Bahnen wird zugeschnitten, genäht und kreativ weiterverarbeitet.',
    image: imgVerarbeiten,
    alt: 'Nähen von PVC-Bannermaterial an einer Industrienähmaschine (Schwarz-Weiß)',
    accent: 'gelb' as const,
    stagger: false,
    nodeId: '1:65',
  },
  {
    num: '04',
    title: 'Neues Leben',
    desc: 'Aus dem Plakat entsteht ein neues, langlebiges Produkt.',
    image: imgNeuesLeben,
    alt: 'Fertige Unikat-Tasche aus wiederverwendetem PVC-Werbebanner (Schwarz-Weiß)',
    accent: 'koralle' as const,
    stagger: true,
    nodeId: '1:70',
  },
];

const STATEMENTS = [
  {
    title: 'PLAKATE SIND LAUT. UND KURZLEBIG.',
    desc: 'Sie hängen dort, wo alle vorbeigehen und verschwinden, sobald die nächste Kampagne kommt.',
    tone: 'navy' as const,
    nodeId: '1:80',
  },
  {
    title: 'ODER: MATERIAL.',
    desc: 'Mit Idee, Handarbeit und Geduld wird aus dem Rest etwas, das bleibt. Dabei wird die Umwelt verschont.',
    tone: 'rot' as const,
    nodeId: '1:86',
  },
  {
    title: 'IM WORKSHOP SELBST NÄHEN.',
    desc: 'In unseren Näh-Workshops wirst du selbst aktiv: Wähle deinen vorgeschnittenen Zuschnitt mit deinem Wunschmotiv und nähe daraus Schritt für Schritt deine eigene Unikat-Tasche.',
    tone: 'tinte' as const,
    nodeId: '1:88',
  },
];

const PRODUCTS = [
  {
    id: 'tote-bag',
    name: 'TOTE BAG',
    tagline: 'Der Klassiker',
    detail:
      'Wetterfeste Alltagstasche aus originalen 18/1-Bannerbahnen – mit verstärkten Nähten und individuellem Plakatausschnitt.',
    image: imgProduktTotebag,
    alt: 'Handgefertigte Tote Bag aus wiederverwendetem weißem PVC-Werbebanner',
    width: 768,
    height: 1024,
    objectPosition: '50% 50%',
    nodeId: '1:96',
  },
  {
    id: 'shopper',
    name: 'SHOPPER',
    tagline: 'Groß, robust, laut',
    detail:
      'Extra viel Volumen für Wochenmarkt, Studio oder Laptop. Hält Regen, Gewicht und täglichen Stadtverkehr mühelos aus.',
    image: imgProduktShopper,
    alt: 'Geräumiger Shopper aus recyceltem PVC-Banner mit pinkfarbenen Zahlen-Patches',
    width: 768,
    height: 1024,
    objectPosition: '50% 50%',
    nodeId: '1:99',
  },
  {
    id: 'accessoires',
    name: 'ACCESSOIRES',
    tagline: 'Kleine Dinge, große Wirkung',
    detail:
      'Laptoptaschen, Etuis, Kartenhalter und Pouches aus den wertvollen Randstücken – damit wirklich kein Rest verloren geht.',
    image: imgProduktLaptoptasche,
    alt: 'Laptoptasche im Umschlagformat aus wiederverwendetem PVC-Werbebanner',
    width: 1024,
    height: 778,
    objectPosition: '51% 50%',
    nodeId: '1:105',
  },
];

const BASE_WASTE_KG = 235124;
const KG_PER_SECOND = 68;

function formatGermanKg(value: number): string {
  return `${Math.floor(value).toLocaleString('de-DE')} KG`;
}

const WasteCounter = memo(function WasteCounter({
  isRevealed,
  isFocusedSlide,
}: {
  isRevealed: boolean;
  isFocusedSlide: boolean;
}) {
  const elRef = useRef<HTMLParagraphElement | null>(null);
  const startTimeRef = useRef<number | null>(null);

  useEffect(() => {
    if (!isRevealed) return;
    if (startTimeRef.current === null) {
      startTimeRef.current = performance.now();
    }

    const node = elRef.current;
    if (!node) return;

    let isInViewport = isFocusedSlide;
    let rafId = 0;
    let lastRenderedKg = -1;

    const renderNow = (now: number) => {
      const elapsedSec = Math.max(0, (now - (startTimeRef.current ?? now)) / 1000);
      const nextKg = Math.floor(BASE_WASTE_KG + elapsedSec * KG_PER_SECOND);
      if (nextKg !== lastRenderedKg) {
        lastRenderedKg = nextKg;
        node.textContent = formatGermanKg(nextKg);
      }
    };

    const tick = (now: number) => {
      if (!isInViewport) {
        rafId = 0;
        return;
      }
      renderNow(now);
      rafId = requestAnimationFrame(tick);
    };

    const startLoop = () => {
      renderNow(performance.now());
      if (!rafId && isInViewport) {
        rafId = requestAnimationFrame(tick);
      }
    };

    const observer = new IntersectionObserver(
      (entries) => {
        const visible = entries[0]?.isIntersecting ?? false;
        isInViewport = visible || isFocusedSlide;
        if (isInViewport) {
          startLoop();
        } else if (rafId) {
          cancelAnimationFrame(rafId);
          rafId = 0;
        }
      },
      { threshold: 0.05 }
    );

    observer.observe(node);
    startLoop();

    return () => {
      observer.disconnect();
      if (rafId) cancelAnimationFrame(rafId);
    };
  }, [isRevealed, isFocusedSlide]);

  return (
    <p ref={elRef} className="section-counter__value" aria-live="off" data-node-id="1:47">
      {formatGermanKg(BASE_WASTE_KG)}
    </p>
  );
});

export const SiteSections = memo(function SiteSections({
  isRevealed,
  isUnrolled,
  isProzessOpen,
  activeSlideIndex,
  onToggleProzess,
  onNavigateSection,
  onOpenMitmachen,
}: SiteSectionsProps) {
  const mainRef = useRef<HTMLElement | null>(null);
  const prozessPanelRef = useRef<HTMLDivElement | null>(null);
  const [activeProductId, setActiveProductId] = useState<string>('tote-bag');

  // Pre-decode Slide 1 & Slide 2 images on idle so the opening unroll starts with zero hitch
  useEffect(() => {
    const preload = () => {
      for (const src of [imgTextilmuell, imgProduktTotebag]) {
        const img = new Image();
        img.decoding = 'async';
        img.src = src;
        if (typeof img.decode === 'function') {
          img.decode().catch(() => {});
        }
      }
    };

    if (typeof window.requestIdleCallback === 'function') {
      const id = window.requestIdleCallback(preload, { timeout: 1200 });
      return () => window.cancelIdleCallback(id);
    }
    const timer = globalThis.setTimeout(preload, 250);
    return () => globalThis.clearTimeout(timer);
  }, []);

  // Pre-stage Slide 1 (#ueber-uns) text elements the instant the banner starts unrolling
  // (deps: [isRevealed] only, so it stays staged across the unrolling -> unrolled handoff with zero flash)
  useLayoutEffect(() => {
    if (!mainRef.current || !isRevealed) return;

    const scope = mainRef.current;
    const mm = gsap.matchMedia();

    mm.add('(prefers-reduced-motion: no-preference)', () => {
      gsap.set(scope.querySelector('#ueber-uns .section-eyebrow'), {
        opacity: 0,
        y: 16,
      });
      gsap.set(scope.querySelector('.section-dahinter__photo img'), {
        scale: 1.06,
      });
      gsap.set(scope.querySelectorAll('.aussage-row'), {
        opacity: 0,
        y: 28,
      });
    });

    return () => mm.revert();
  }, [isRevealed]);

  // Bespoke GSAP ScrollTrigger animations once the PVC banner is unrolled
  useEffect(() => {
    if (!isUnrolled || !mainRef.current) return;
    const scope = mainRef.current;

    const mm = gsap.matchMedia();

    mm.add('(prefers-reduced-motion: no-preference)', () => {
      const ctx = gsap.context(() => {
        // SLIDE 1: WAS STECKT DAHINTER? — smooth gsap.to from pre-staged state (zero flash/jump)
        const tlDahinter = gsap.timeline({ defaults: { ease: 'power3.out' } });

        tlDahinter
          .to('.section-dahinter__photo img', {
            scale: 1,
            duration: 0.95,
            ease: 'power2.out',
            clearProps: 'transform',
          })
          .to(
            '#ueber-uns .section-eyebrow',
            {
              opacity: 1,
              y: 0,
              duration: 0.48,
              clearProps: 'transform,opacity',
            },
            0.04
          )
          .to(
            '.aussage-row',
            {
              opacity: 1,
              y: 0,
              duration: 0.68,
              stagger: 0.12,
              clearProps: 'transform,opacity',
            },
            0.14
          );

        // SLIDE 2: PRODUKTE & MÖGLICHKEITEN
        const tlProdukte = gsap.timeline({
          scrollTrigger: {
            trigger: '#produkte',
            start: 'top 76%',
            once: true,
          },
          defaults: { ease: 'power3.out' },
        });

        tlProdukte
          .from('.section-produkte__photo', {
            clipPath: 'inset(14% 0% 0% 0%)',
            opacity: 0,
            duration: 0.86,
            clearProps: 'clipPath,opacity',
          })
          .from(
            '#produkte .section-eyebrow',
            {
              y: 16,
              opacity: 0,
              duration: 0.5,
              clearProps: 'transform,opacity',
            },
            0.12
          )
          .from(
            '.section-produkte__headline',
            {
              y: 28,
              opacity: 0,
              duration: 0.74,
              ease: 'power4.out',
              clearProps: 'transform,opacity',
            },
            0.2
          )
          .from(
            '.produkt-row',
            {
              x: -22,
              opacity: 0,
              duration: 0.62,
              stagger: 0.1,
              clearProps: 'transform,opacity',
            },
            0.34
          )
          .from(
            '.unikat-box',
            {
              y: 24,
              opacity: 0,
              duration: 0.68,
              clearProps: 'transform,opacity',
            },
            '-=0.28'
          );

        // SLIDE 3: SEIT DU DIESE SEITE SIEHST (MÜLLZÄHLER)
        const tlCounter = gsap.timeline({
          scrollTrigger: {
            trigger: '#zaehler',
            start: 'top 76%',
            once: true,
          },
          defaults: { ease: 'power3.out' },
        });

        tlCounter
          .from('.section-counter__bg', {
            scale: 1.09,
            duration: 1.35,
            ease: 'power2.out',
            clearProps: 'transform',
          })
          .from(
            '#zaehler .section-eyebrow',
            {
              y: 18,
              opacity: 0,
              duration: 0.55,
              clearProps: 'transform,opacity',
            },
            0.06
          )
          .from(
            '.section-counter__value',
            {
              y: 36,
              opacity: 0,
              duration: 0.82,
              ease: 'power4.out',
              clearProps: 'transform,opacity',
            },
            0.14
          )
          .from(
            '.section-counter__sub',
            {
              y: 18,
              opacity: 0,
              duration: 0.55,
              clearProps: 'transform,opacity',
            },
            0.3
          )
          .from(
            '.section-counter__headline .split-line__inner',
            {
              y: 32,
              opacity: 0,
              duration: 0.76,
              stagger: 0.11,
              ease: 'power3.out',
              clearProps: 'transform,opacity',
            },
            0.36
          );

        // SLIDE 4/5: MACH MIT CTA + FOOTER
        const tlFinale = gsap.timeline({
          scrollTrigger: {
            trigger: '#mitmachen',
            start: 'top 82%',
            once: true,
          },
          defaults: { ease: 'power3.out' },
        });

        tlFinale
          .from('.section-cta .section-eyebrow', {
            y: 16,
            opacity: 0,
            duration: 0.5,
            clearProps: 'transform,opacity',
          })
          .from(
            '.section-cta__headline .split-line__inner',
            {
              y: 30,
              opacity: 0,
              duration: 0.76,
              ease: 'power3.out',
              clearProps: 'transform,opacity',
            },
            '-=0.3'
          )
          .from(
            '.section-cta__sub',
            {
              y: 18,
              opacity: 0,
              duration: 0.58,
              clearProps: 'transform,opacity',
            },
            '-=0.45'
          )
          .from(
            '.section-cta__btn-wrap',
            {
              y: 18,
              opacity: 0,
              duration: 0.58,
              clearProps: 'transform,opacity',
            },
            '-=0.42'
          )
          .from(
            '.site-footer__brand, .site-footer__col',
            {
              y: 16,
              opacity: 0,
              duration: 0.54,
              stagger: 0.07,
              clearProps: 'transform,opacity',
            },
            '-=0.32'
          );
      }, scope);

      const refreshRaf = window.requestAnimationFrame(() => {
        ScrollTrigger.refresh();
      });

      return () => {
        window.cancelAnimationFrame(refreshRaf);
        ctx.revert();
      };
    });

    return () => mm.revert();
  }, [isUnrolled]);

  // Animate the 4 Prozess cards whenever the dropdown opens + keep ScrollTrigger positions in sync
  useEffect(() => {
    if (!isUnrolled) return;

    const refreshRaf = window.requestAnimationFrame(() => {
      ScrollTrigger.refresh();
    });

    if (!isProzessOpen || !prozessPanelRef.current) {
      return () => window.cancelAnimationFrame(refreshRaf);
    }

    const panel = prozessPanelRef.current;
    const mm = gsap.matchMedia();

    mm.add('(prefers-reduced-motion: no-preference)', () => {
      const ctx = gsap.context(() => {
        gsap.from('.prozess-card', {
          y: 34,
          opacity: 0,
          duration: 0.68,
          stagger: 0.09,
          ease: 'power3.out',
          clearProps: 'transform,opacity',
        });
      }, panel);

      return () => ctx.revert();
    });

    return () => {
      window.cancelAnimationFrame(refreshRaf);
      mm.revert();
    };
  }, [isProzessOpen, isUnrolled]);

  const slideClass = (idx: number) =>
    `vp-slide__inner ${activeSlideIndex === idx ? 'vp-slide__inner--settled' : ''}`;

  return (
    <main ref={mainRef}>
      {/* SLIDE 1: WAS STECKT DAHINTER */}
      <section
        id="ueber-uns"
        className="vp-slide section-dahinter"
        data-slide-index="1"
        data-node-id="1:75"
      >
        <div className={`container section-dahinter__inner ${slideClass(1)}`}>
          <p className="section-eyebrow section-eyebrow--navy" data-node-id="1:76">
            Was steckt dahinter?
          </p>

          <div className="section-dahinter__photo" data-node-id="1:78">
            <img
              src={imgTextilmuell}
              alt="Berge entsorgter Werbeplanen und Textilreste (Schwarz-Weiß)"
              width={1280}
              height={720}
              decoding="async"
            />
          </div>

          <div className="aussagen-list" data-node-id="1:79">
            {STATEMENTS.map((item) => (
              <div key={item.title} className="aussage-row" data-node-id={item.nodeId}>
                <h3 className={`aussage-row__title aussage-row__title--${item.tone}`}>
                  {item.title}
                </h3>
                <p className="aussage-row__desc">{item.desc}</p>
              </div>
            ))}
          </div>
        </div>
      </section>

      {/* SLIDE 2: PRODUKTE & MÖGLICHKEITEN */}
      <section
        id="produkte"
        className="vp-slide section-produkte"
        data-slide-index="2"
        data-node-id="1:89"
      >
        <div className={`container section-produkte__grid ${slideClass(2)}`}>
          <div className="section-produkte__photo" data-node-id="1:90">
            {PRODUCTS.map((product) => {
              const isSelected = activeProductId === product.id;
              return (
                <img
                  key={product.id}
                  src={product.image}
                  alt={product.alt}
                  width={product.width}
                  height={product.height}
                  loading="lazy"
                  decoding="async"
                  style={{ objectPosition: product.objectPosition }}
                  className={`section-produkte__photo-img ${
                    isSelected ? 'section-produkte__photo-img--active' : ''
                  }`}
                  aria-hidden={!isSelected}
                />
              );
            })}
          </div>

          <div className="section-produkte__content" data-node-id="1:91">
            <div className="section-produkte__head" data-node-id="1:92">
              <p className="section-eyebrow section-eyebrow--rot" data-node-id="1:93">
                Produkte &amp; Möglichkeiten
              </p>
              <h2 className="section-produkte__headline" data-node-id="1:94">
                Was aus einem Plakat werden kann.
              </h2>
            </div>

            <div className="produkte-list" data-node-id="1:95">
              {PRODUCTS.map((product) => {
                const isActive = activeProductId === product.id;
                return (
                  <button
                    key={product.id}
                    type="button"
                    className={`produkt-row ${isActive ? 'produkt-row--active' : ''}`}
                    onClick={() => setActiveProductId(product.id)}
                    aria-expanded={isActive}
                    data-node-id={product.nodeId}
                  >
                    <div className="produkt-row__main">
                      <span className="produkt-row__name">{product.name}</span>
                      <span className="produkt-row__sub">
                        {product.tagline} &nbsp;{isActive ? '↓' : '→'}
                      </span>
                    </div>
                    {isActive && <p className="produkt-row__detail">{product.detail}</p>}
                  </button>
                );
              })}
            </div>

            <div className="unikat-box" data-node-id="1:108">
              <p className="unikat-box__title" data-node-id="1:109">
                Jedes Stück ein Unikat.
              </p>
              <p className="unikat-box__desc" data-node-id="1:110">
                Kein Plakat gleicht dem anderen – jedes Produkt trägt seine eigene Geschichte.
              </p>
            </div>
          </div>
        </div>
      </section>

      {/* SLIDE 3: ZÄHLER – SEIT DU DIESE SEITE SIEHST */}
      <section
        id="zaehler"
        className="vp-slide section-counter"
        aria-label="Müllzähler"
        data-slide-index="3"
        data-node-id="1:43"
      >
        <img
          src={imgBannerNewYork}
          alt=""
          aria-hidden="true"
          width={1440}
          height={810}
          loading="lazy"
          decoding="async"
          className="section-counter__bg"
          data-node-id="1:44"
        />
        <div className="section-counter__overlay" aria-hidden="true" data-node-id="1:45" />

        <div className={`container section-counter__content ${slideClass(3)}`}>
          <p className="section-eyebrow section-eyebrow--nebel" data-node-id="1:46">
            Seit du diese Seite siehst
          </p>
          <WasteCounter isRevealed={isRevealed} isFocusedSlide={activeSlideIndex === 3} />
          <p className="section-counter__sub" data-node-id="1:48">
            Müll sind entstanden.
          </p>
          <h2 className="section-counter__headline" data-node-id="1:49">
            <span className="split-line">
              <span className="split-line__inner">MÜLL? MUSS NICHT...</span>
            </span>
            <span className="split-line text-koralle">
              <span className="split-line__inner">AUS PVC WIRD BAG.</span>
            </span>
          </h2>
        </div>
      </section>

      {/* SLIDE 4: DER PROZESS (COLLAPSIBLE DROPDOWN) */}
      <section
        id="prozess"
        className={`vp-slide section-prozess ${
          isProzessOpen ? 'section-prozess--open' : 'section-prozess--collapsed'
        }`}
        data-slide-index="4"
        data-node-id="1:50"
      >
        <div className={`container section-prozess__inner ${slideClass(4)}`}>
          <div className="section-prozess__toggle-bar" data-node-id="1:51">
            <div className="section-prozess__header-text">
              <p className="section-eyebrow section-eyebrow--gelb" data-node-id="1:52">
                Der Prozess
              </p>
              <h2
                className={`section-prozess__headline ${
                  !isProzessOpen ? 'section-prozess__headline--compact' : ''
                }`}
                data-node-id="1:53"
              >
                Vom Plakat zum Produkt.
              </h2>
            </div>

            <button
              type="button"
              className={`prozess-toggle-btn ${
                isProzessOpen ? 'prozess-toggle-btn--open' : ''
              }`}
              onClick={onToggleProzess}
              aria-expanded={isProzessOpen}
              aria-controls="prozess-panel"
            >
              <span>{isProzessOpen ? 'Prozess schließen' : 'Prozess anzeigen'}</span>
              <span className="prozess-toggle-btn__chevron" aria-hidden="true">
                ↓
              </span>
            </button>
          </div>

          {isProzessOpen && (
            <div ref={prozessPanelRef} id="prozess-panel" className="prozess-grid" data-node-id="1:54">
              {PROCESS_STEPS.map((step) => (
                <article
                  key={step.num}
                  className={`prozess-card ${step.stagger ? 'prozess-card--stagger' : ''}`}
                  data-node-id={step.nodeId}
                >
                  <div className="prozess-card__media">
                    <img
                      src={step.image}
                      alt={step.alt}
                      width={720}
                      height={900}
                      loading="lazy"
                      decoding="async"
                    />
                  </div>
                  <p className={`prozess-card__num prozess-card__num--${step.accent}`}>
                    {step.num}
                  </p>
                  <h3 className="prozess-card__title">{step.title}</h3>
                  <p className="prozess-card__desc">{step.desc}</p>
                </article>
              ))}
            </div>
          )}
        </div>
      </section>

      {/* SLIDE 5: CALL TO ACTION + FOOTER FINALE */}
      <div
        id="mitmachen"
        className={`vp-slide section-finale ${!isProzessOpen ? 'section-finale--compact' : ''}`}
        data-slide-index={isProzessOpen ? '5' : '4'}
      >
        <section className="section-cta" data-node-id="1:111">
          <div className={`container section-cta__inner ${slideClass(isProzessOpen ? 5 : 4)}`}>
            <p className="section-eyebrow section-eyebrow--papier" data-node-id="1:112">
              Mach mit
            </p>
            <h2 className="section-cta__headline" data-node-id="1:113">
              <span className="split-line">
                <span className="split-line__inner">WERDE TEIL DES WANDELS.</span>
              </span>
            </h2>
            <p className="section-cta__sub" data-node-id="1:114">
              Gemeinsam geben wir Werbeplakaten ein neues Leben.
            </p>
            <div className="section-cta__btn-wrap">
              <button
                type="button"
                className="btn btn--tinte"
                onClick={onOpenMitmachen}
                data-node-id="1:115"
              >
                <span>MITMACHEN</span>
                <span className="btn__arrow" aria-hidden="true">
                  →
                </span>
              </button>
            </div>
          </div>
        </section>

        <footer className="site-footer" data-node-id="1:116">
          <div className="container site-footer__inner">
            <div className="site-footer__top" data-node-id="1:117">
              <div className="site-footer__brand" data-node-id="1:118">
                <p className="site-footer__logo" data-node-id="1:119">
                  18/EINS
                </p>
                <p className="site-footer__tagline" data-node-id="1:120">
                  Aus PVC wird Bag.
                </p>
              </div>

              <div className="site-footer__columns" data-node-id="1:121">
                <div className="site-footer__col" data-node-id="1:122">
                  <p className="site-footer__col-title" data-node-id="1:123">
                    Navigation
                  </p>
                  <button
                    type="button"
                    className="site-footer__link"
                    onClick={() => onNavigateSection('ueber-uns')}
                    data-node-id="1:126"
                  >
                    Über uns
                  </button>
                  <button
                    type="button"
                    className="site-footer__link"
                    onClick={() => onNavigateSection('produkte')}
                    data-node-id="1:124"
                  >
                    Produkte
                  </button>
                  <button
                    type="button"
                    className="site-footer__link"
                    onClick={() => onNavigateSection('prozess')}
                    data-node-id="1:125"
                  >
                    Prozess
                  </button>
                  <button
                    type="button"
                    className="site-footer__link"
                    onClick={onOpenMitmachen}
                    data-node-id="1:127"
                  >
                    Mitmachen
                  </button>
                </div>

                <div className="site-footer__col" data-node-id="1:128">
                  <p className="site-footer__col-title" data-node-id="1:129">
                    Kontakt
                  </p>
                  <a className="site-footer__link" href="mailto:hallo@18-1.de" data-node-id="1:130">
                    hallo@18-1.de
                  </a>
                  <a className="site-footer__link" href="tel:+49000000000" data-node-id="1:131">
                    +49 000 000000
                  </a>
                </div>

                <div className="site-footer__col" data-node-id="1:132">
                  <p className="site-footer__col-title" data-node-id="1:133">
                    Social Media
                  </p>
                  <a
                    className="site-footer__link"
                    href="#instagram"
                    onClick={(e) => e.preventDefault()}
                    data-node-id="1:134"
                  >
                    Instagram
                  </a>
                  <a
                    className="site-footer__link"
                    href="#linkedin"
                    onClick={(e) => e.preventDefault()}
                    data-node-id="1:135"
                  >
                    LinkedIn
                  </a>
                  <a
                    className="site-footer__link"
                    href="#pinterest"
                    onClick={(e) => e.preventDefault()}
                    data-node-id="1:136"
                  >
                    Pinterest
                  </a>
                </div>
              </div>
            </div>

            <div className="site-footer__divider" data-node-id="1:137" />

            <p className="site-footer__copy" data-node-id="1:138">
              © 2026 18/EINS &nbsp;·&nbsp; Impressum &nbsp;·&nbsp; Datenschutz
            </p>
          </div>
          <BannerBottomHem />
        </footer>
      </div>
    </main>
  );
});
