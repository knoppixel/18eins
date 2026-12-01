import { memo, useEffect, useRef, useState } from 'react';
import { BannerBottomHem } from './BannerEdgeHardware';
import imgPvcBannerDetail from '../assets/pvc-banner-detail.jpg';
import imgBannerNewYork from '../assets/banner-new-york.jpg';
import imgSammeln from '../assets/prozess-sammeln.jpg';
import imgAufbereiten from '../assets/prozess-aufbereiten.jpg';
import imgVerarbeiten from '../assets/prozess-verarbeiten.jpg';
import imgNeuesLeben from '../assets/prozess-neues-leben.jpg';
import imgTextilmuell from '../assets/textilmuell.jpg';
import imgProduktTotebag from '../assets/produkt-totebag.jpg';
import imgProduktShopper from '../assets/produkt-shopper.jpg';
import imgProduktLaptoptasche from '../assets/produkt-laptoptasche.jpg';

interface SiteSectionsProps {
  isRevealed: boolean;
  activeSlideIndex: number;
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
    title: 'PVC-MÜLL.',
    desc: 'Was abgehängt wird, endet meist als Rest. Dabei ist das Material stabil, großflächig und wetterfest.',
    tone: 'tinte' as const,
    nodeId: '1:83',
  },
  {
    title: 'ODER: MATERIAL.',
    desc: 'Mit Idee, Handarbeit und Geduld wird aus dem Rest etwas, das bleibt. Dabei wird die Umwelt verschont.',
    tone: 'rot' as const,
    nodeId: '1:86',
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
  activeSlideIndex,
  onNavigateSection,
  onOpenMitmachen,
}: SiteSectionsProps) {
  const [activeProductId, setActiveProductId] = useState<string>('tote-bag');

  // Pre-decode Slide 1 & Slide 2 images on idle so the opening unroll starts with zero hitch
  useEffect(() => {
    const preload = () => {
      for (const src of [imgPvcBannerDetail, imgBannerNewYork]) {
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

  const slideClass = (idx: number) =>
    `vp-slide__inner ${activeSlideIndex === idx ? 'vp-slide__inner--settled' : ''}`;

  return (
    <main>
      {/* SLIDE 1: DIE IDEE */}
      <section
        id="projekt"
        className="vp-slide section-idee"
        data-slide-index="1"
        data-node-id="1:32"
      >
        <div className={`container section-idee__grid ${slideClass(1)}`}>
          <div className="idee-composition" data-node-id="1:33">
            <div className="idee-composition__yellow" aria-hidden="true" data-node-id="1:34" />
            <div className="idee-composition__photo" data-node-id="1:35">
              <img
                src={imgPvcBannerDetail}
                alt="Detailaufnahme eines robusten PVC-Werbebanners mit Metallösen (Schwarz-Weiß)"
                width={800}
                height={1000}
                decoding="async"
              />
            </div>
            <div className="idee-composition__tag" data-node-id="1:36">
              18/1
            </div>
          </div>

          <div className="idee-text" data-node-id="1:38">
            <p className="section-eyebrow section-eyebrow--rot" data-node-id="1:39">
              Die Idee
            </p>
            <h2 className="idee-text__headline" data-node-id="1:40">
              <span className="text-navy">Nur 45 TAGE.</span> EIN PLAKAT.
              <br />
              <span className="text-rot">Für immer EIN NEUES LEBEN.</span>
            </h2>
            <p className="idee-text__body-lg" data-node-id="1:41">
              Werbebanner aus Polyvinylchlorid sind robust, wetterfest und langlebig. Obwohl sie
              mehrere Jahre im Außenbereich eingesetzt werden können, werden sie nach kurzer
              Nutzungsdauer entsorgt. Eine wissenschaftliche Untersuchung verweist auf eine
              durchschnittliche Nutzungsdauer von 45 Tagen. Das Potenzial des Materials bleibt
              dennoch ungenutzt.
            </p>
            <p className="idee-text__body" data-node-id="1:42">
              18/EINS sammelt ausgediente Banner ein und macht daraus Taschen und Textilien.
            </p>
          </div>
        </div>
      </section>

      {/* SLIDE 2: ZÄHLER – MÜLL? MUSS NICHT... */}
      <section
        id="zaehler"
        className="vp-slide section-counter"
        aria-label="Müllzähler"
        data-slide-index="2"
        data-node-id="1:43"
      >
        <img
          src={imgBannerNewYork}
          alt=""
          aria-hidden="true"
          width={1440}
          height={810}
          decoding="async"
          className="section-counter__bg"
          data-node-id="1:44"
        />
        <div className="section-counter__overlay" aria-hidden="true" data-node-id="1:45" />

        <div className={`container section-counter__content ${slideClass(2)}`}>
          <p className="section-eyebrow section-eyebrow--nebel" data-node-id="1:46">
            Seit du diese Seite siehst
          </p>
          <WasteCounter isRevealed={isRevealed} isFocusedSlide={activeSlideIndex === 2} />
          <p className="section-counter__sub" data-node-id="1:48">
            Müll sind entstanden.
          </p>
          <h2 className="section-counter__headline" data-node-id="1:49">
            MÜLL? MUSS NICHT...
            <br />
            <span className="text-koralle">AUS PVC WIRD BAG.</span>
          </h2>
        </div>
      </section>

      {/* SLIDE 3: DER PROZESS */}
      <section
        id="prozess"
        className="vp-slide section-prozess"
        data-slide-index="3"
        data-node-id="1:50"
      >
        <div className={`container section-prozess__inner ${slideClass(3)}`}>
          <div className="section-prozess__header" data-node-id="1:51">
            <p className="section-eyebrow section-eyebrow--gelb" data-node-id="1:52">
              Der Prozess
            </p>
            <h2 className="section-prozess__headline" data-node-id="1:53">
              Vom Plakat zum Produkt.
            </h2>
          </div>

          <div className="prozess-grid" data-node-id="1:54">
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
        </div>
      </section>

      {/* SLIDE 4: WAS STECKT DAHINTER */}
      <section
        id="ueber-uns"
        className="vp-slide section-dahinter"
        data-slide-index="4"
        data-node-id="1:75"
      >
        <div className={`container section-dahinter__inner ${slideClass(4)}`}>
          <p className="section-eyebrow section-eyebrow--navy" data-node-id="1:76">
            Was steckt dahinter?
          </p>

          <div className="section-dahinter__photo" data-node-id="1:78">
            <img
              src={imgTextilmuell}
              alt="Berge entsorgter Werbeplanen und Textilreste (Schwarz-Weiß)"
              width={1280}
              height={720}
              loading="lazy"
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

      {/* SLIDE 5: PRODUKTE & MÖGLICHKEITEN */}
      <section
        id="produkte"
        className="vp-slide section-produkte"
        data-slide-index="5"
        data-node-id="1:89"
      >
        <div className={`container section-produkte__grid ${slideClass(5)}`}>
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

      {/* SLIDE 6: CALL TO ACTION + FOOTER FINALE */}
      <div
        id="mitmachen"
        className="vp-slide section-finale"
        data-slide-index="6"
      >
        <section className="section-cta" data-node-id="1:111">
          <div className={`container section-cta__inner ${slideClass(6)}`}>
            <p className="section-eyebrow section-eyebrow--papier" data-node-id="1:112">
              Mach mit
            </p>
            <h2 className="section-cta__headline" data-node-id="1:113">
              WERDE TEIL DES WANDELS.
            </h2>
            <p className="section-cta__sub" data-node-id="1:114">
              Gemeinsam geben wir Werbeplakaten ein neues Leben.
            </p>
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
                    onClick={() => onNavigateSection('projekt')}
                    data-node-id="1:124"
                  >
                    Projekt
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
                    onClick={() => onNavigateSection('ueber-uns')}
                    data-node-id="1:126"
                  >
                    Über uns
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
