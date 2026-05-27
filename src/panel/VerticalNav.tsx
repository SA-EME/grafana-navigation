import React from 'react';
import { Icon } from '@grafana/ui';
import { NavConfig, NavSection } from '../types';
import { renderItems, RenderItemsStyles } from './renderItems';
import { useNavigation } from './useNavigation';

interface VerticalNavStyles extends RenderItemsStyles {
  homeLink: string;
}

interface VerticalNavProps {
  config: NavConfig;
  s: VerticalNavStyles;
  nav: ReturnType<typeof useNavigation>;
}

export const VerticalNav: React.FC<VerticalNavProps> = ({ config, s, nav }) => {
  const { openKeys, toggle, navigate, isActive } = nav;
  const ctx = { openKeys, toggle, navigate, isActive, s };

  return (
    <>
      {config.homeLink && (
        <button className={s.homeLink} onClick={() => navigate(config.homeLink!)}>
          {config.homeLink.icon
            ? <Icon name={config.homeLink.icon as any} className={s.itemIcon} />
            : <span>🏠</span>
          }
          {config.homeLink.title || 'Home'}
        </button>
      )}

      {(config.topLinks ?? []).map((link, i) => {
        const active = isActive(link);
        return (
          <button key={i} className={`${s.link} ${active ? s.linkActive : ''}`} onClick={() => navigate(link)}>
            {link.icon && <Icon name={link.icon as any} className={s.itemIcon} />}
            <span className={s.itemTitle}>{link.title || '(untitled link)'}</span>
          </button>
        );
      })}

      {config.sections.map((section: NavSection, si: number) => {
        const key = String(si);
        const isOpen = openKeys.has(key);
        return (
          <div key={key} className={s.section}>
            <button className={s.sectionHeader} onClick={() => toggle(key)}>
              <span className={s.chevron}>{isOpen ? '▼' : '▶'}</span>
              {section.icon && <Icon name={section.icon as any} className={s.itemIcon} />}
              <span className={s.itemTitle}>{section.title || 'Untitled section'}</span>
            </button>
            {isOpen && (
              <div className={s.sectionItems}>
                {renderItems(section.items, key, 0, ctx)}
                {section.items.length === 0 && <span className={s.emptySection}>No links</span>}
              </div>
            )}
          </div>
        );
      })}
    </>
  );
};
