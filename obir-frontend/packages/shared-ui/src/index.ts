/**
 * Shared UI Library Entry Point
 * Purpose: Export all shared components, hooks, and utilities
 */

// Components
export { default as Button } from './components/Button';
export { default as Input } from './components/Input';
export { default as Modal } from './components/Modal';
export { default as Table } from './components/Table';
export { default as Toast } from './components/Toast';
export { default as Select } from './components/Select';
export { default as Textarea } from './components/Textarea';
export { default as Checkbox } from './components/Checkbox';
export { default as Radio } from './components/Radio';
export { default as Card } from './components/Card';
export { default as Badge } from './components/Badge';
export { default as Pagination } from './components/Pagination';
export { default as DatePicker } from './components/DatePicker';
export { default as DashboardLayout } from './components/DashboardLayout';

// New Design System Components
export { PageHeader, type PageHeaderProps } from './components/PageHeader';
export { MetricsCard, MetricsGrid, type MetricsCardProps, type MetricsGridProps, type MetricIconColor } from './components/MetricsCard';
export { SearchFiltersSection, type SearchFiltersSectionProps, type SearchFilterOption } from './components/SearchFiltersSection';
export { DataTable, type DataTableProps, type TableColumn, type TableAction } from './components/DataTable';

// Hooks
export { useDebounce } from './hooks/useDebounce';
export { useNotifications } from './hooks/useNotifications';
export { useAutosave } from './hooks/useAutosave';
export { useLocalStorage } from './hooks/useLocalStorage';

// Utils
export * from './utils/validators';
export * from './utils/formatters';
export * from './utils/helpers';

// Types
export * from './types/common';
export type { SelectOption, SelectProps } from './components/Select';
export type { TextareaProps } from './components/Textarea';
export type { CheckboxProps } from './components/Checkbox';
export type { RadioOption, RadioProps } from './components/Radio';
export type { CardProps } from './components/Card';
export type { BadgeProps } from './components/Badge';
export type { PaginationProps } from './components/Pagination';
export type { DatePickerProps } from './components/DatePicker';
export type { DashboardLayoutProps } from './components/DashboardLayout';
