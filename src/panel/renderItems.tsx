import React from 'react';
import { Icon } from '@grafana/ui';
import { isNavSection, NavItem, NavLink } from '../types';

export interface RenderItemsStyles {
  section: string;
  sectionHeader: string;
  sectionItems: string;
  subSection: string;
  subSectionHeader: string;
  subSectionItems: string;
  chevron: string;
  itemIcon: string;
  itemTitle: string;
  link: string;
  linkActive: string;
  emptySection: string;
}

export interface RenderItemsContext {
  openKeys: Set<string>;
  toggle: (key: string) => void;
  navigate: (link: NavLink) => void;
  isActive: (link: NavLink) => boolean;
  s: RenderItemsStyles;
}

export function renderItems(
  items: NavItem[],
  parentKey: string,
  depth: number,
  ctx: RenderItemsContext
): React.ReactNode {
  const { openKeys, toggle, navigate, isActive, s } = ctx;
  return items.map((item, ii) => {
    const key = `${parentKey}-${ii}`;
    if (isNavSection(item)) {
      const isOpen = openKeys.has(key);
      return (
        <div key={key} className={depth === 0 ? s.section : s.subSection}>
          <button
            className={depth === 0 ? s.sectionHeader : s.subSectionHeader}
            onClick={() => toggle(key)}
          >
            <span className={s.chevron}>{isOpen ? '▼' : '▶'}</span>
            {item.icon && <Icon name={item.icon as any} className={s.itemIcon} />}
            <span className={s.itemTitle}>{item.title || 'Untitled section'}</span>
          </button>
          {isOpen && (
            <div className={depth === 0 ? s.sectionItems : s.subSectionItems}>
              {renderItems(item.items, key, depth + 1, ctx)}
              {item.items.length === 0 && <span className={s.emptySection}>No links</span>}
            </div>
          )}
        </div>
      );
    }
    const active = isActive(item);
    return (
      <button key={key} className={`${s.link} ${active ? s.linkActive : ''}`} onClick={() => navigate(item)}>
        {item.icon && <Icon name={item.icon as any} className={s.itemIcon} />}
        <span className={s.itemTitle}>{item.title || '(untitled link)'}</span>
      </button>
    );
  });
}
