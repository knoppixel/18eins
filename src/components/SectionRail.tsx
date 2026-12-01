import { memo } from 'react';

interface SectionItem {
  id: string;
  label: string;
  theme: 'light' | 'dark';
}

interface SectionRailProps {
  sections: SectionItem[];
  activeIndex: number;
  visible: boolean;
  onSelect: (index: number) => void;
}

export const SectionRail = memo(function SectionRail({
  sections,
  activeIndex,
  visible,
  onSelect,
}: SectionRailProps) {
  if (!visible) return null;

  const activeTheme = sections[activeIndex]?.theme ?? 'light';

  return (
    <aside
      className={`section-rail section-rail--${activeTheme}`}
      aria-label="Seitenabschnitte"
    >
      <span className="section-rail__counter">
        {String(activeIndex + 1).padStart(2, '0')} / {String(sections.length).padStart(2, '0')}
      </span>

      <div className="section-rail__track" role="tablist" aria-orientation="vertical">
        {sections.map((section, idx) => {
          const isActive = idx === activeIndex;
          return (
            <button
              key={section.id}
              type="button"
              role="tab"
              aria-selected={isActive}
              aria-label={`Zu Abschnitt ${section.label} wechseln`}
              className={`section-rail__dot ${isActive ? 'section-rail__dot--active' : ''}`}
              onClick={() => onSelect(idx)}
              title={section.label}
            >
              <span className="section-rail__tooltip">{section.label}</span>
              <span className="section-rail__bar" />
            </button>
          );
        })}
      </div>
    </aside>
  );
});
