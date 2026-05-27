import React from 'react';
import ReactDOM from 'react-dom';
import { Icon } from '@grafana/ui';
import { NavConfig, NavSection } from '../types';
import { renderItems, RenderItemsStyles } from './renderItems';
import { useNavigation } from './useNavigation';
import { SearchState } from './useSearch';

interface HorizontalNavStyles extends RenderItemsStyles {
  horzBar: string;
  horzSeparator: string;
  horzSection: string;
  horzSectionBtn: string;
  horzDropdown: string;
  horzHomeLink: string;
  horzLink: string;
  horzSearch: string;
  horzSearchInner: string;
  horzTypeSelect: string;
  horzSearchInput: string;
  dropdown: string;
  dropdownEmpty: string;
  dropdownItem: string;
  resultValue: string;
  resultTag: string;
}

interface HorizontalNavProps {
  config: NavConfig;
  s: HorizontalNavStyles;
  nav: ReturnType<typeof useNavigation>;
  search: SearchState;
}

export const HorizontalNav: React.FC<HorizontalNavProps> = ({ config, s, nav, search }) => {
  const { horzOpenKey, horzRect, toggleHorz, navigate, isActive, openKeys, toggle } = nav;
  const ctx = { openKeys, toggle, navigate, isActive, s };

  return (
    <>
      <div className={s.horzBar}>
        {/* ── Search inline ── */}
        {search.searchEnabled && (
          <div className={s.horzSearch} ref={search.searchRef}>
            <div className={s.horzSearchInner}>
              <select
                className={s.horzTypeSelect}
                value={search.selectedType?.id ?? ''}
                onChange={(e) => {
                  const found = search.typeOptions.find((t) => t.id === e.target.value) ?? null;
                  search.setSelectedType(found);
                  search.setShowDropdown(false);
                }}
              >
                {search.typeOptions.map((t) => (
                  <option key={t.id} value={t.id}>{t.label || t.id}</option>
                ))}
              </select>
              <input
                className={s.horzSearchInput}
                type="text"
                placeholder={search.loadingResults ? 'Loading...' : (search.selectedType?.label ?? 'Search...')}
                value={search.searchInput}
                disabled={search.loadingResults}
                onChange={(e) => {
                  search.setSearchInput(e.target.value);
                  search.setShowDropdown(true);
                }}
                onFocus={() => search.setShowDropdown(true)}
              />
            </div>
            {search.showDropdown && search.searchInput.trim() !== '' && (
              <div className={s.dropdown}>
                {search.filteredResults.length === 0 ? (
                  <div className={s.dropdownEmpty}>No results</div>
                ) : (
                  search.filteredResults.slice(0, 50).map((r, i) => (
                    <button
                      key={i}
                      className={s.dropdownItem}
                      onMouseDown={(e) => {
                        e.preventDefault();
                        search.navigateToResult(r);
                      }}
                    >
                      <span className={s.resultValue}>{r.value}</span>
                      {r.tag && <span className={s.resultTag}>{r.tag}</span>}
                    </button>
                  ))
                )}
              </div>
            )}
          </div>
        )}

        {search.searchEnabled && <div className={s.horzSeparator} />}

        {/* ── Home link ── */}
        {config.homeLink && (
          <button className={s.horzHomeLink} onClick={() => navigate(config.homeLink!)}>
            {config.homeLink.icon
              ? <Icon name={config.homeLink.icon as any} className={s.itemIcon} />
              : <span>🏠</span>
            }
            {config.homeLink.title || 'Home'}
          </button>
        )}

        {/* ── Standalone links ── */}
        {(config.topLinks ?? []).map((link, i) => {
          const active = isActive(link);
          return (
            <button key={i} className={`${s.horzLink} ${active ? s.linkActive : ''}`} onClick={() => navigate(link)}>
              {link.icon && <Icon name={link.icon as any} className={s.itemIcon} />}
              {link.title || '(untitled link)'}
            </button>
          );
        })}

        {/* ── Sections ── */}
        {config.sections.map((section: NavSection, si: number) => {
          const key = String(si);
          const isOpen = horzOpenKey === key;
          return (
            <div key={key} className={s.horzSection}>
              <button
                className={s.horzSectionBtn}
                data-horz-nav="true"
                onClick={(e) => toggleHorz(key, e)}
              >
                {section.icon && <Icon name={section.icon as any} className={s.itemIcon} />}
                {section.title || 'Untitled section'}
                <span className={s.chevron}>{isOpen ? '▼' : '▶'}</span>
              </button>
            </div>
          );
        })}
      </div>

      {/* ── Portal dropdown ── */}
      {horzOpenKey !== null && horzRect !== null && (() => {
        const si = parseInt(horzOpenKey, 10);
        const section = config.sections[si];
        if (!section) { return null; }
        return ReactDOM.createPortal(
          <div
            id="saeme-horz-dropdown"
            className={s.horzDropdown}
            style={{ top: horzRect.bottom + window.scrollY, left: horzRect.left + window.scrollX }}
          >
            {renderItems(section.items, horzOpenKey, 0, ctx)}
            {section.items.length === 0 && <span className={s.emptySection}>No links</span>}
          </div>,
          document.body
        );
      })()}
    </>
  );
};
