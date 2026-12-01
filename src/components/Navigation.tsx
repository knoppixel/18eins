import { memo } from 'react';

interface NavigationProps {
  isHidden?: boolean;
  onNavigateSection: (sectionId: string) => void;
  onOpenMitmachen: () => void;
  onScrollTop: () => void;
}

export const Navigation = memo(function Navigation({
  isHidden = false,
  onNavigateSection,
  onOpenMitmachen,
  onScrollTop,
}: NavigationProps) {
  return (
    <header
      className={`site-nav ${isHidden ? 'site-nav--hidden' : ''}`}
      data-node-id="1:23"
    >
      <div className="container site-nav__inner">
        <button
          type="button"
          className="site-nav__logo"
          onClick={onScrollTop}
          aria-label="18/EINS Startseite"
          data-node-id="1:24"
        >
          18/EINS
        </button>

        <nav className="site-nav__links" aria-label="Hauptnavigation" data-node-id="1:25">
          <button
            type="button"
            className="site-nav__link"
            onClick={() => onNavigateSection('projekt')}
            data-node-id="1:26"
          >
            Projekt
          </button>
          <button
            type="button"
            className="site-nav__link"
            onClick={() => onNavigateSection('prozess')}
            data-node-id="1:27"
          >
            Prozess
          </button>
          <button
            type="button"
            className="site-nav__link"
            onClick={() => onNavigateSection('ueber-uns')}
            data-node-id="1:28"
          >
            Über uns
          </button>
        </nav>

        <button
          type="button"
          className="btn btn--koralle"
          onClick={onOpenMitmachen}
          data-node-id="1:29"
        >
          Mitmachen
        </button>
      </div>
    </header>
  );
});
