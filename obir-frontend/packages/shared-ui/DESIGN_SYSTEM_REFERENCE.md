# OBIR Design System Reference Guide

## Overview
This guide documents the standardized UI design patterns extracted from the Assessment module. All modules should follow these patterns to ensure consistency across the application.

---

## Color Palette

| Name | Hex Code | Usage |
|------|----------|-------|
| Primary Dark | #020817 | Page titles, primary text |
| Primary Gray | #627084 | Secondary text, labels |
| Light Gray | #F9FAFB | Background, hover states |
| Border Gray | #E2E8F0 | Borders, dividers |
| White | #FFFFFF | Backgrounds, cards |
| Green Primary | #648A33 | Primary action, focus states |
| Green Light | #8ACC33 | Button gradient |
| Green Dark | #5D9121 | Button hover, low priority |
| Orange | #EA580C | Warning, medium priority |
| Red | #E24646 | Error, high priority |
| Blue | #1D4ED8 | Info |
| Purple | #7E22CE | Secondary action |

---

## Typography

### Font Sizes
- **Page Title**: 32px (700 weight) - Line height 1.2
- **Section Title**: 18px (700 weight)
- **Table Heading**: 20px (700 weight)
- **Body Text**: 14px (400-600 weight)
- **Small Text**: 13px (600 weight)

### Font Weights
- **Regular**: 400
- **Medium**: 500
- **Semi-bold**: 600
- **Bold**: 700

---

## Reusable Components

### 1. PageHeader
Displays page title, subtitle, and action buttons.

**Usage:**
```tsx
import { PageHeader } from 'shared-ui';

<PageHeader
  title="Assessment Management"
  subtitle="Monitor and manage Patients with Assessments"
  actions={
    <div className="header-actions">
      <button className="btn-export">Export</button>
      <Link to="/assessments/new" className="btn-submit">
        Submit Assessment
      </Link>
    </div>
  }
/>
```

**Props:**
- `title` (string): Page title
- `subtitle` (string, optional): Subtitle text
- `actions` (ReactNode, optional): Action buttons or elements

---

### 2. MetricsCard & MetricsGrid
Displays key metrics with icon, label, and value.

**Usage:**
```tsx
import { MetricsCard, MetricsGrid } from 'shared-ui';

<MetricsGrid>
  <MetricsCard
    icon={<YourIcon />}
    label="Total Assessments"
    value="156"
    change="+12 this week"
    iconColor="blue"
  />
  <MetricsCard
    icon={<YourIcon />}
    label="Active / Investigating"
    value="23"
    change="5 urgent"
    iconColor="orange"
  />
</MetricsGrid>
```

**MetricsCard Props:**
- `icon` (ReactNode): Icon component
- `label` (string): Metric label
- `value` (string | number): Metric value
- `change` (string, optional): Change info
- `iconColor` ('blue' | 'orange' | 'purple' | 'red'): Icon background color

**MetricsGrid Props:**
- `children` (ReactNode): MetricsCard components

---

### 3. SearchFiltersSection
Search input with filter dropdowns in a single row.

**Usage:**
```tsx
import { SearchFiltersSection } from 'shared-ui';
import { useState } from 'react';

export default function MyPage() {
  const [searchQuery, setSearchQuery] = useState('');
  const [statusFilter, setStatusFilter] = useState('All Status');

  return (
    <SearchFiltersSection
      sectionTitle="Search & Filters"
      searchPlaceholder="Search by ID or Name..."
      searchValue={searchQuery}
      onSearchChange={setSearchQuery}
      filters={[
        {
          name: 'status',
          value: statusFilter,
          options: [
            { label: 'All Status', value: 'All Status' },
            { label: 'Active', value: 'Active' },
            { label: 'Completed', value: 'Completed' },
          ],
          onChange: setStatusFilter,
        },
      ]}
    />
  );
}
```

**Props:**
- `sectionTitle` (string): Title of the search section
- `searchPlaceholder` (string, optional): Search input placeholder
- `searchValue` (string): Current search value
- `onSearchChange` (function): Callback when search changes
- `filters` (array, optional): Filter configurations

---

### 4. DataTable
Reusable table component with badges and action buttons.

**Usage:**
```tsx
import { DataTable } from 'shared-ui';

const columns = [
  { key: 'id', label: 'Case ID' },
  { key: 'title', label: 'Title' },
  {
    key: 'priority',
    label: 'Priority',
    render: (value) => (
      <span className={`priority-badge priority-${value.toLowerCase()}`}>
        {value}
      </span>
    ),
  },
];

const actions = [
  {
    icon: <EyeIcon />,
    title: 'View',
    onClick: (row) => console.log('View', row),
  },
];

<DataTable
  columns={columns}
  data={dataArray}
  actions={actions}
  heading="Assessments"
/>
```

**Props:**
- `columns` (TableColumn[]): Column definitions
- `data` (any[]): Row data
- `actions` (TableAction[], optional): Action buttons
- `heading` (string, optional): Table heading
- `rowCount` (boolean, optional): Show row count in heading

---

## Layout Patterns

### Page Layout Structure
```
1. Page Container (background: #F9FAFB)
   ├── PageHeader (title + actions)
   ├── MetricsGrid (optional statistics)
   ├── SearchFiltersSection (search + filters)
   └── DataTable (main content)
```

### Spacing Guidelines
- **Section margins**: 32px bottom
- **Component gaps**: 12-20px
- **Padding**: 20-24px for cards/containers
- **Border radius**: 8px (inputs), 12px (cards)

### Border & Shadow
- **Borders**: 1px solid #E2E8F0
- **Shadows**: 0 4px 12px rgba(0, 0, 0, 0.08) on hover
- **Focus**: 0 0 0 3px rgba(100, 138, 51, 0.1) with #648A33 border

---

## Button Styles

### Primary Button (Submit)
- Background: Linear gradient #648A33 to #8ACC33
- Color: #FFFFFF
- Hover: Darker gradient with shadow

### Secondary Button (Export)
- Background: #FFFFFF
- Border: 1px solid #E2E8F0
- Color: #1D2530
- Hover: Background #F9FAFB, border #627084

---

## Badge Styles

### Priority Badges
- **Low**: Background #5D9121, Color white
- **Medium**: Background #FFCC00, Color white
- **High**: Background #EA580C, Color white

### Status Badges
- **New**: Background #EFF6FF, Color #1D4ED8
- **Assigned**: Background #F3F4F6, Color #1F2937
- **In Progress**: Background #FFF7ED, Color #EA580C
- **Under Review**: Background #FAF5FF, Color #7E22CE
- **Completed**: Background #DCFCE7, Color #166534

---

## Responsive Breakpoints

### Media Queries
- **Desktop**: No restriction (default)
- **Tablet**: max-width: 1200px (2-column metrics grid)
- **Mobile**: max-width: 768px (full-width layouts, stacked components)

### Mobile Adjustments
- Page header: Flex direction changes to column
- Buttons: Full width with centered text
- Metrics grid: Single column
- Search filters: Stacked vertically
- Table: Horizontal scroll enabled

---

## Implementation Checklist for New Modules

- [ ] Use PageHeader for page titles
- [ ] Display metrics using MetricsCard and MetricsGrid
- [ ] Implement search/filters with SearchFiltersSection
- [ ] Use DataTable for displaying lists
- [ ] Apply color palette consistently
- [ ] Follow spacing guidelines
- [ ] Ensure responsive design
- [ ] Use CSS Modules for component styling
- [ ] Export components from shared-ui

---

## Files Reference

**Shared UI Components Location:**
- `/shared-ui/src/components/PageHeader/`
- `/shared-ui/src/components/MetricsCard/`
- `/shared-ui/src/components/SearchFiltersSection/`
- `/shared-ui/src/components/DataTable/`

**Assessment Module Reference:**
- `/assessment-app/src/pages/AssessmentListPage.tsx` (Example implementation)
