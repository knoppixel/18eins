import { memo, useEffect, useState } from 'react';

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
  const [mobileMenuOpen, setMobileMenuOpen] = useState(false);

  useEffect(() => {
    if (isHidden && mobileMenuOpen) {
      setMobileMenuOpen(false);
    }
  }, [isHidden, mobileMenuOpen]);

  useEffect(() => {
    if (!mobileMenuOpen) return;
    const handleResize = () => {
      if (window.innerWidth >= 900) setMobileMenuOpen(false);
    };
    const handleKey = (e: KeyboardEvent) => {
      if (e.key === 'Escape') setMobileMenuOpen(false);
    };
    window.addEventListener('resize', handleResize);
    window.addEventListener('keydown', handleKey);
    return () => {
      window.removeEventListener('resize', handleResize);
      window.removeEventListener('keydown', handleKey);
    };
  }, [mobileMenuOpen]);

  const handleMobileNav = (sectionId: string) => {
    setMobileMenuOpen(false);
    onNavigateSection(sectionId);
  };

  const handleMobileMitmachen = () => {
    setMobileMenuOpen(false);
    onOpenMitmachen();
  };

  return (
    <header
      className={`site-nav ${isHidden ? 'site-nav--hidden' : ''} ${
        mobileMenuOpen ? 'site-nav--menu-open' : ''
      }`}
      data-node-id="1:23"
    >
      <div className="container site-nav__inner">
        <button
          type="button"
          className="site-nav__logo"
          onClick={() => {
            setMobileMenuOpen(false);
            onScrollTop();
          }}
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

        <div className="site-nav__actions">
          <button
            type="button"
            className="btn btn--koralle site-nav__cta"
            onClick={onOpenMitmachen}
            data-node-id="1:29"
          >
            Mitmachen
          </button>

          <button
            type="button"
            className="site-nav__burger"
            onClick={() => setMobileMenuOpen((prev) => !prev)}
            aria-label={mobileMenuOpen ? 'Menü schließen' : 'Menü öffnen'}
            aria-expanded={mobileMenuOpen}
            aria-controls="mobile-nav-drawer"
          >
            <span className="site-nav__burger-line" />
            <span className="site-nav__burger-line" />
            <span className="site-nav__burger-line" />
          </button>
        </div>
      </div>

      {mobileMenuOpen && (
        <nav
          id="mobile-nav-drawer"
          className="site-nav__mobile-drawer"
          aria-label="Mobile Navigation"
        >
          <button
            type="button"
            className="site-nav__mobile-link"
            onClick={() => handleMobileNav('projekt')}
          >
            Projekt
          </button>
          <button
            type="button"
            className="site-nav__mobile-link"
            onClick={() => handleMobileNav('prozess')}
          >
            Prozess
          </button>
          <button
            type="button"
            className="site-nav__mobile-link"
            onClick={() => handleMobileNav('ueber-uns')}
          >
            Über uns
          </button>
          <button
            type="button"
            className="site-nav__mobile-link"
            onClick={() => handleMobileNav('produkte')}
          >
            Produkte
          </button>
          <button
            type="button"
            className="btn btn--koralle site-nav__mobile-cta"
            onClick={handleMobileMitmachen}
          >
            Mitmachen
          </button>
        </nav>
      )}
    </header>
  );
});
