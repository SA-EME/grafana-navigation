import React, { useEffect, useState } from 'react';
import { PanelProps } from '@grafana/data';
import { isNavSection, NavConfig, NavLink } from '../types';

export function useNavigation(config: NavConfig | null, replaceVariables: PanelProps['replaceVariables']) {
  const [openKeys, setOpenKeys] = useState<Set<string>>(new Set());
  const [horzOpenKey, setHorzOpenKey] = useState<string | null>(null);
  const [horzRect, setHorzRect] = useState<DOMRect | null>(null);

  const currentUid = window.location.pathname.match(/\/d\/([^/]+)/)?.[1] ?? '';

  useEffect(() => {
    if (!config) { return; }
    const expand = config.expandOnLoad !== false;
    const keys = new Set<string>();
    if (expand) {
      config.sections.forEach((sec, si) => {
        keys.add(String(si));
        sec.items.forEach((item, ii) => {
          if (isNavSection(item)) { keys.add(`${si}-${ii}`); }
        });
      });
    }
    setOpenKeys(keys);
  }, [config]);

  useEffect(() => {
    if (!horzOpenKey) { return; }
    const close = () => { setHorzOpenKey(null); setHorzRect(null); };
    const handleClick = (e: MouseEvent) => {
      const target = e.target as HTMLElement;
      if (target.closest('[data-horz-nav]')) { return; }
      if (document.getElementById('saeme-horz-dropdown')?.contains(target)) { return; }
      close();
    };
    document.addEventListener('mousedown', handleClick);
    window.addEventListener('scroll', close, true);
    window.addEventListener('resize', close);
    return () => {
      document.removeEventListener('mousedown', handleClick);
      window.removeEventListener('scroll', close, true);
      window.removeEventListener('resize', close);
    };
  }, [horzOpenKey]);

  const toggle = (key: string) => {
    setOpenKeys((prev) => {
      const next = new Set(prev);
      if (next.has(key)) { next.delete(key); } else { next.add(key); }
      return next;
    });
  };

  const toggleHorz = (key: string, e: React.MouseEvent<HTMLButtonElement>) => {
    if (horzOpenKey === key) {
      setHorzOpenKey(null);
      setHorzRect(null);
    } else {
      setHorzOpenKey(key);
      setHorzRect(e.currentTarget.getBoundingClientRect());
    }
  };

  const resolveVars = (str: string): string => {
    if (!config) { return str; }
    let result = str;
    const statics = config.staticVars ?? {};
    Object.entries(statics).forEach(([key, val]) => {
      result = result.replace(
        new RegExp(`\\$\\{${key}\\}|\\$${key}(?![a-zA-Z0-9_])`, 'g'),
        val
      );
    });
    return replaceVariables(result);
  };

  const navigate = (link: NavLink) => {
    if (link.type === 'dashboard' && link.uid) {
      window.location.href = `/d/${resolveVars(link.uid)}`;
    } else if (link.type === 'external' && link.url) {
      const resolved = resolveVars(link.url);
      if (resolved.startsWith('/')) {
        window.location.href = resolved;
      } else {
        window.open(resolved, '_blank');
      }
    }
  };

  const isActive = (link: NavLink): boolean => {
    if (!currentUid || link.type !== 'dashboard') { return false; }
    return link.uid === currentUid || resolveVars(link.uid ?? '') === currentUid;
  };

  return { openKeys, horzOpenKey, horzRect, toggle, toggleHorz, navigate, isActive, resolveVars, currentUid };
}
