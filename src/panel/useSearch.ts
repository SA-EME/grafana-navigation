import { useEffect, useRef, useState } from 'react';
import { NavConfig, SearchType } from '../types';
import { queryDataSource, SearchResult } from '../search/helpers';

export function useSearch(config: NavConfig | null, resolveVars: (s: string) => string) {
  const [selectedType, setSelectedType] = useState<SearchType | null>(null);
  const [searchInput, setSearchInput] = useState('');
  const [allResults, setAllResults] = useState<SearchResult[]>([]);
  const [loadingResults, setLoadingResults] = useState(false);
  const [showDropdown, setShowDropdown] = useState(false);
  const searchRef = useRef<HTMLDivElement>(null);

  const searchEnabled = !!(config?.search?.enabled && (config.search.types?.length ?? 0) > 0);
  const typeOptions = config?.search?.types ?? [];

  useEffect(() => {
    if (!config?.search?.enabled || !config.search.types.length) { return; }
    setSelectedType(config.search.types[0]);
  }, [config]);

  useEffect(() => {
    const handleClick = (e: MouseEvent) => {
      if (searchRef.current && !searchRef.current.contains(e.target as Node)) {
        setShowDropdown(false);
      }
    };
    document.addEventListener('mousedown', handleClick);
    return () => document.removeEventListener('mousedown', handleClick);
  }, []);

  useEffect(() => {
    if (!selectedType || !config?.search?.dataSourceUid) { return; }
    setLoadingResults(true);
    setAllResults([]);
    setSearchInput('');
    queryDataSource(config.search.dataSourceUid, selectedType.query)
      .then(setAllResults)
      .catch(() => setAllResults([]))
      .finally(() => setLoadingResults(false));
  }, [selectedType, config?.search?.dataSourceUid]);

  const filteredResults = searchInput.trim()
    ? allResults.filter((r) =>
        r.value.toLowerCase().includes(searchInput.toLowerCase()) ||
        r.tag?.toLowerCase().includes(searchInput.toLowerCase())
      )
    : allResults;

  const navigateToResult = (result: SearchResult) => {
    if (!selectedType) { return; }
    const resolvedDashboard = resolveVars(result.dashboard);
    const params = new URLSearchParams();
    if (selectedType.variable) {
      params.set(`var-${selectedType.variable}`, result.value);
    }
    for (const ev of selectedType.extraVariables ?? []) {
      if (ev.column && ev.variable && result.extras[ev.column] !== undefined) {
        params.set(`var-${ev.variable}`, result.extras[ev.column]);
      }
    }
    const query = params.toString() ? `?${params.toString()}` : '';
    window.location.href = `/d/${resolvedDashboard}${query}`;
  };

  return {
    searchEnabled,
    typeOptions,
    selectedType,
    setSelectedType,
    searchInput,
    setSearchInput,
    filteredResults,
    loadingResults,
    showDropdown,
    setShowDropdown,
    navigateToResult,
    searchRef,
  };
}

export type SearchState = ReturnType<typeof useSearch>;
