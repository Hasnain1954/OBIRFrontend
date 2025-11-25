/**
 * Search Filters Section Component
 * Reusable component for search and filter controls
 */
import React from 'react';
import styles from './SearchFiltersSection.module.css';

export interface SearchFilterOption {
  label: string;
  value: string;
}

export interface SearchFiltersSectionProps {
  sectionTitle: string;
  searchPlaceholder?: string;
  searchValue: string;
  onSearchChange: (value: string) => void;
  filters?: Array<{
    name: string;
    value: string;
    options: SearchFilterOption[];
    onChange: (value: string) => void;
  }>;
}

export const SearchFiltersSection: React.FC<SearchFiltersSectionProps> = ({
  sectionTitle,
  searchPlaceholder = 'Search...',
  searchValue,
  onSearchChange,
  filters = [],
}) => {
  return (
    <div className={styles['search-filters-section']}>
      <div>
        <h2 className={styles['search-section-title']}>{sectionTitle}</h2>
        <div className={styles['search-filters-wrapper']}>
          <div className={styles['search-input-wrapper']}>
            <svg width="20" height="20" viewBox="0 0 24 24" fill="none">
              <path
                d="M21 21l-6-6m2-5a7 7 0 11-14 0 7 7 0 0114 0z"
                stroke="#627084"
                strokeWidth="2"
                strokeLinecap="round"
                strokeLinejoin="round"
              />
            </svg>
            <input
              type="text"
              className={styles['search-input']}
              placeholder={searchPlaceholder}
              value={searchValue}
              onChange={(e) => onSearchChange(e.target.value)}
            />
          </div>
          {filters.length > 0 && (
            <div className={styles['search-filters']}>
              {filters.map((filter) => (
                <select
                  key={filter.name}
                  className={styles['filter-select']}
                  value={filter.value}
                  onChange={(e) => filter.onChange(e.target.value)}
                >
                  {filter.options.map((option) => (
                    <option key={option.value} value={option.value}>
                      {option.label}
                    </option>
                  ))}
                </select>
              ))}
            </div>
          )}
        </div>
      </div>
    </div>
  );
};

export default SearchFiltersSection;
