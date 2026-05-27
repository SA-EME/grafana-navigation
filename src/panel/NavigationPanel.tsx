import React from 'react';
import { css } from '@emotion/css';
import { GrafanaTheme2, PanelProps } from '@grafana/data';
import { useStyles2 } from '@grafana/ui';
import { usePluginConfig } from '../hooks/usePluginConfig';
import { findBreadcrumb, BreadcrumbItem } from '../navigation/breadcrumb';
import { useNavigation } from './useNavigation';
import { useSearch } from './useSearch';
import { VerticalNav } from './VerticalNav';
import { HorizontalNav } from './HorizontalNav';

export interface NavigationPanelOptions {}

const getFontSize = (width: number): number => Math.max(11, Math.min(14, Math.round(width / 30)));

export const NavigationPanel: React.FC<PanelProps<NavigationPanelOptions>> = ({ width, replaceVariables }) => {
  const fontSize = getFontSize(width);
  const s = useStyles2(getStyles, fontSize);

  const { config } = usePluginConfig();
  const nav = useNavigation(config, replaceVariables);
  const { currentUid, navigate } = nav;
  const search = useSearch(config, nav.resolveVars);

  if (!config) {
    return <div className={s.container}>Loading...</div>;
  }

  const isHorizontal = config.layout === 'horizontal';

  return (
    <div className={s.container}>
      {/* ── Search (vertical only) ── */}
      {!isHorizontal && search.searchEnabled && (
        <div className={s.searchBlock} ref={search.searchRef}>
          <select
            className={s.typeSelect}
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
            className={s.searchInput}
            type="text"
            placeholder={search.loadingResults ? 'Loading...' : 'Search...'}
            value={search.searchInput}
            disabled={search.loadingResults}
            onChange={(e) => {
              search.setSearchInput(e.target.value);
              search.setShowDropdown(true);
            }}
            onFocus={() => search.setShowDropdown(true)}
          />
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

      {/* ── Breadcrumbs (vertical only) ── */}
      {!isHorizontal && (() => {
        const crumbs = currentUid ? findBreadcrumb(config.sections, currentUid) : null;
        if (!crumbs) { return null; }
        return (
          <div className={s.breadcrumbs}>
            {config.homeLink && (
              <>
                <button className={s.crumbItem} onClick={() => navigate(config.homeLink!)}>
                  {config.homeLink.title || 'Home'}
                </button>
                <span className={s.crumbSep}>›</span>
              </>
            )}
            {crumbs.map((crumb: BreadcrumbItem, i: number) => (
              <React.Fragment key={i}>
                {i > 0 && <span className={s.crumbSep}>›</span>}
                {crumb.link ? (
                  <button className={`${s.crumbItem} ${s.crumbActive}`} onClick={() => navigate(crumb.link!)}>
                    {crumb.title}
                  </button>
                ) : (
                  <span className={s.crumbItem}>{crumb.title}</span>
                )}
              </React.Fragment>
            ))}
          </div>
        );
      })()}

      {/* ── Navigation ── */}
      {isHorizontal ? (
        <HorizontalNav config={config} s={s} nav={nav} search={search} />
      ) : (
        <VerticalNav config={config} s={s} nav={nav} />
      )}
    </div>
  );
};

const getStyles = (theme: GrafanaTheme2, fontSize: number) => ({
  container: css`
    padding: ${theme.spacing(1)};
    overflow-y: auto;
    height: 100%;
    font-size: ${fontSize}px;
  `,
  // ── Search ──
  searchBlock: css`
    position: relative;
    margin-bottom: ${theme.spacing(1.5)};
    display: flex;
    flex-direction: column;
    gap: ${theme.spacing(0.75)};
  `,
  typeSelect: css`
    width: 100%;
    background: ${theme.colors.background.secondary};
    border: 1px solid ${theme.colors.border.medium};
    border-radius: ${theme.shape.radius.default};
    color: ${theme.colors.text.primary};
    font-size: ${fontSize}px;
    padding: ${theme.spacing(0.75, 1)};
    height: 32px;
    cursor: pointer;
    outline: none;
    &:focus {
      border-color: ${theme.colors.primary.border};
    }
  `,
  searchInput: css`
    width: 100%;
    box-sizing: border-box;
    background: ${theme.colors.background.secondary};
    border: 1px solid ${theme.colors.border.medium};
    border-radius: ${theme.shape.radius.default};
    color: ${theme.colors.text.primary};
    font-size: ${fontSize}px;
    padding: ${theme.spacing(0.75, 1)};
    height: 32px;
    outline: none;
    &:focus {
      border-color: ${theme.colors.primary.border};
    }
    &::placeholder {
      color: ${theme.colors.text.disabled};
    }
  `,
  horzTypeSelect: css`
    background: ${theme.colors.background.secondary};
    border: 1px solid ${theme.colors.border.medium};
    border-radius: ${theme.shape.radius.default};
    color: ${theme.colors.text.primary};
    font-size: ${fontSize}px;
    padding: ${theme.spacing(0.5, 0.75)};
    height: 28px;
    cursor: pointer;
    outline: none;
    &:focus {
      border-color: ${theme.colors.primary.border};
    }
  `,
  horzSearchInput: css`
    box-sizing: border-box;
    width: 160px;
    background: ${theme.colors.background.secondary};
    border: 1px solid ${theme.colors.border.medium};
    border-radius: ${theme.shape.radius.default};
    color: ${theme.colors.text.primary};
    font-size: ${fontSize}px;
    padding: ${theme.spacing(0.5, 0.75)};
    height: 28px;
    outline: none;
    &:focus {
      border-color: ${theme.colors.primary.border};
    }
    &::placeholder {
      color: ${theme.colors.text.disabled};
    }
  `,
  dropdown: css`
    position: absolute;
    top: 100%;
    left: 0;
    right: 0;
    z-index: 100;
    background: ${theme.colors.background.primary};
    border: 1px solid ${theme.colors.border.medium};
    border-radius: ${theme.shape.radius.default};
    box-shadow: ${theme.shadows.z2};
    max-height: 300px;
    overflow-y: auto;
    margin-top: 2px;
  `,
  dropdownEmpty: css`
    padding: ${theme.spacing(1.5)};
    color: ${theme.colors.text.secondary};
    font-size: ${fontSize}px;
    font-style: italic;
    text-align: center;
  `,
  dropdownItem: css`
    display: flex;
    align-items: center;
    gap: ${theme.spacing(1)};
    width: 100%;
    text-align: left;
    background: none;
    border: none;
    padding: ${theme.spacing(1, 1.5)};
    cursor: pointer;
    font-size: ${fontSize}px;
    color: ${theme.colors.text.primary};
    &:hover {
      background: ${theme.colors.action.hover};
    }
  `,
  resultValue: css`
    flex: 1;
    white-space: nowrap;
    overflow: hidden;
    text-overflow: ellipsis;
  `,
  resultTag: css`
    flex-shrink: 0;
    font-size: ${Math.max(9, fontSize - 2)}px;
    color: ${theme.colors.text.secondary};
    background: ${theme.colors.background.secondary};
    border-radius: ${theme.shape.radius.pill};
    padding: ${theme.spacing(0.25, 0.75)};
  `,
  // ── Breadcrumbs ──
  breadcrumbs: css`
    display: flex;
    align-items: center;
    flex-wrap: wrap;
    gap: ${theme.spacing(0.25)};
    padding: ${theme.spacing(0.5, 1)};
    margin-bottom: ${theme.spacing(1)};
    font-size: ${Math.max(10, fontSize - 1)}px;
    color: ${theme.colors.text.secondary};
    border-bottom: 1px solid ${theme.colors.border.weak};
  `,
  crumbItem: css`
    background: none;
    border: none;
    padding: ${theme.spacing(0.25, 0.5)};
    color: ${theme.colors.text.secondary};
    font-size: ${Math.max(10, fontSize - 1)}px;
    cursor: pointer;
    border-radius: ${theme.shape.radius.default};
    &:hover {
      color: ${theme.colors.text.primary};
      background: ${theme.colors.action.hover};
    }
  `,
  crumbActive: css`
    color: ${theme.colors.text.primary};
    font-weight: ${theme.typography.fontWeightMedium};
  `,
  crumbSep: css`
    color: ${theme.colors.text.disabled};
    font-size: ${Math.max(9, fontSize - 2)}px;
    user-select: none;
  `,
  // ── Icons ──
  itemIcon: css`
    flex-shrink: 0;
    opacity: 0.8;
  `,
  // ── Navigation — vertical ──
  homeLink: css`
    display: flex;
    align-items: center;
    gap: ${theme.spacing(0.75)};
    width: 100%;
    text-align: left;
    background: none;
    border: none;
    padding: ${theme.spacing(0.75, 1)};
    margin-bottom: ${theme.spacing(0.5)};
    color: ${theme.colors.text.link};
    font-size: ${fontSize}px;
    font-weight: ${theme.typography.fontWeightMedium};
    cursor: pointer;
    border-radius: ${theme.shape.radius.default};
    overflow: hidden;
    &:hover {
      background: ${theme.colors.action.hover};
    }
  `,
  section: css`
    margin-bottom: ${theme.spacing(0.5)};
  `,
  sectionHeader: css`
    display: flex;
    align-items: center;
    gap: ${theme.spacing(0.75)};
    width: 100%;
    text-align: left;
    background: none;
    border: none;
    padding: ${theme.spacing(0.75, 1)};
    color: ${theme.colors.text.primary};
    font-size: ${fontSize}px;
    font-weight: ${theme.typography.fontWeightMedium};
    cursor: pointer;
    border-radius: ${theme.shape.radius.default};
    &:hover {
      background: ${theme.colors.action.hover};
    }
  `,
  sectionItems: css`
    padding-left: ${theme.spacing(2)};
  `,
  subSection: css`
    margin-bottom: ${theme.spacing(0.25)};
  `,
  subSectionHeader: css`
    display: flex;
    align-items: center;
    gap: ${theme.spacing(0.75)};
    width: 100%;
    text-align: left;
    background: none;
    border: none;
    padding: ${theme.spacing(0.5, 1)};
    color: ${theme.colors.text.secondary};
    font-size: ${Math.max(10, fontSize - 1)}px;
    font-weight: ${theme.typography.fontWeightMedium};
    cursor: pointer;
    border-radius: ${theme.shape.radius.default};
    &:hover {
      background: ${theme.colors.action.hover};
      color: ${theme.colors.text.primary};
    }
  `,
  subSectionItems: css`
    padding-left: ${theme.spacing(2)};
  `,
  itemTitle: css`
    white-space: nowrap;
    overflow: hidden;
    text-overflow: ellipsis;
    flex: 1;
  `,
  chevron: css`
    font-size: ${Math.max(8, fontSize - 2)}px;
    color: ${theme.colors.text.secondary};
    flex-shrink: 0;
  `,
  link: css`
    display: flex;
    align-items: center;
    gap: ${theme.spacing(0.75)};
    width: 100%;
    text-align: left;
    background: none;
    border: none;
    padding: ${theme.spacing(0.5, 1)};
    color: ${theme.colors.text.secondary};
    font-size: ${fontSize}px;
    cursor: pointer;
    border-radius: ${theme.shape.radius.default};
    overflow: hidden;
    &:hover {
      background: ${theme.colors.action.hover};
      color: ${theme.colors.text.primary};
    }
  `,
  linkActive: css`
    color: ${theme.colors.primary.text};
    background: ${theme.colors.primary.transparent};
    font-weight: ${theme.typography.fontWeightMedium};
    &:hover {
      background: ${theme.colors.primary.transparent};
    }
  `,
  emptySection: css`
    padding: ${theme.spacing(0.5, 1)};
    color: ${theme.colors.text.disabled};
    font-size: ${Math.max(10, fontSize - 1)}px;
    font-style: italic;
  `,
  // ── Navigation — horizontal ──
  horzSeparator: css`
    width: 1px;
    align-self: stretch;
    background: ${theme.colors.border.medium};
    margin: ${theme.spacing(0.5, 0.5)};
    flex-shrink: 0;
  `,
  horzSearch: css`
    position: relative;
    flex-shrink: 0;
  `,
  horzSearchInner: css`
    display: flex;
    flex-direction: row;
    gap: ${theme.spacing(0.5)};
    align-items: center;
  `,
  horzBar: css`
    display: flex;
    flex-direction: row;
    flex-wrap: wrap;
    align-items: center;
    gap: ${theme.spacing(0.5)};
  `,
  horzSection: css`
    position: relative;
  `,
  horzSectionBtn: css`
    display: flex;
    align-items: center;
    gap: ${theme.spacing(0.75)};
    background: none;
    border: none;
    padding: ${theme.spacing(0.75, 1)};
    color: ${theme.colors.text.primary};
    font-size: ${fontSize}px;
    font-weight: ${theme.typography.fontWeightMedium};
    cursor: pointer;
    border-radius: ${theme.shape.radius.default};
    white-space: nowrap;
    &:hover {
      background: ${theme.colors.action.hover};
    }
  `,
  horzDropdown: css`
    position: absolute;
    z-index: 9999;
    min-width: 180px;
    background: ${theme.colors.background.primary};
    border: 1px solid ${theme.colors.border.medium};
    border-radius: ${theme.shape.radius.default};
    box-shadow: ${theme.shadows.z2};
    padding: ${theme.spacing(0.5, 0)};
  `,
  horzHomeLink: css`
    display: flex;
    align-items: center;
    gap: ${theme.spacing(0.75)};
    background: none;
    border: none;
    padding: ${theme.spacing(0.75, 1)};
    color: ${theme.colors.text.link};
    font-size: ${fontSize}px;
    font-weight: ${theme.typography.fontWeightMedium};
    cursor: pointer;
    border-radius: ${theme.shape.radius.default};
    white-space: nowrap;
    &:hover {
      background: ${theme.colors.action.hover};
    }
  `,
  horzLink: css`
    display: flex;
    align-items: center;
    gap: ${theme.spacing(0.75)};
    background: none;
    border: none;
    padding: ${theme.spacing(0.75, 1)};
    color: ${theme.colors.text.secondary};
    font-size: ${fontSize}px;
    cursor: pointer;
    border-radius: ${theme.shape.radius.default};
    white-space: nowrap;
    &:hover {
      background: ${theme.colors.action.hover};
      color: ${theme.colors.text.primary};
    }
  `,
});
