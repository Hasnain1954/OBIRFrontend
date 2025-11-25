# DashboardLayout Architecture

## Overview

The `DashboardLayout` component provides a unified layout structure for all OBIR dashboard modules. This architecture implements a single point of maintenance for the header, sidebar, footer, and main content area.

## Architecture Flow

```
┌─────────────────────────────────────────────────────────┐
│                  DashboardLayout                        │
│                  (shared-ui)                            │
│  ┌──────────────────────────────────────────────────┐  │
│  │              Header                              │  │
│  │  - Logo & Title                                  │  │
│  │  - Global Search                                 │  │
│  │  - Notifications                                 │  │
│  │  - User Menu                                     │  │
│  └──────────────────────────────────────────────────┘  │
│  ┌───────────┬──────────────────────────────────────┐  │
│  │           │                                      │  │
│  │  Sidebar  │        MainContent                   │  │
│  │           │                                      │  │
│  │  - Nav    │  ┌────────────────────────────────┐ │  │
│  │  - Items  │  │  Remote Module Content         │ │  │
│  │  - Active │  │  (Assessment, Plan, Range,     │ │  │
│  │    State  │  │   Workflow, Admin, etc.)       │ │  │
│  │           │  │                                │ │  │
│  │           │  └────────────────────────────────┘ │  │
│  │           │                                      │  │
│  └───────────┴──────────────────────────────────────┘  │
│  ┌──────────────────────────────────────────────────┐  │
│  │              Footer                              │  │
│  │  - Copyright                                     │  │
│  │  - Links                                         │  │
│  └──────────────────────────────────────────────────┘  │
└─────────────────────────────────────────────────────────┘
```

## Component Structure

### Location
```
obir-frontend/packages/shared-ui/src/components/DashboardLayout/
├── index.tsx          # Main layout wrapper
├── Header.tsx         # Top navigation bar
├── Sidebar.tsx        # Left navigation menu
├── MainContent.tsx    # Content area for modules
├── Footer.tsx         # Bottom footer
└── styles.css         # Complete styling
```

### Exports
```typescript
// From shared-ui/src/index.ts
export { default as DashboardLayout } from './components/DashboardLayout';
export type { DashboardLayoutProps } from './components/DashboardLayout';
```

## Usage

### Basic Usage (Shell App)

```typescript
import { DashboardLayout } from 'shared-ui';

export default function DashboardPage() {
  return (
    <DashboardLayout>
      <div className="dashboard-content">
        {/* Your dashboard content */}
      </div>
    </DashboardLayout>
  );
}
```

### With Custom Header Actions

```typescript
import { DashboardLayout } from 'shared-ui';

export default function AssessmentPage() {
  return (
    <DashboardLayout
      headerActions={
        <button className="btn-primary">
          New Assessment
        </button>
      }
    >
      <div className="assessment-content">
        {/* Assessment module content */}
      </div>
    </DashboardLayout>
  );
}
```

### Hide Sidebar/Footer

```typescript
import { DashboardLayout } from 'shared-ui';

export default function ReportViewPage() {
  return (
    <DashboardLayout 
      hideSidebar={true}
      hideFooter={true}
    >
      <div className="report-fullscreen">
        {/* Full-screen report */}
      </div>
    </DashboardLayout>
  );
}
```

## Props Interface

```typescript
interface DashboardLayoutProps {
  children: ReactNode;
  /** Optional custom header content */
  headerActions?: ReactNode;
  /** Hide sidebar for specific views */
  hideSidebar?: boolean;
  /** Hide footer for specific views */
  hideFooter?: boolean;
}
```

## Integration with Module Federation

### Remote Modules
Each remote module (assessment-app, plan-app, range-app, etc.) can import and use DashboardLayout:

```typescript
// In assessment-app/src/pages/AssessmentListPage.tsx
import { DashboardLayout } from 'shared-ui';

export default function AssessmentListPage() {
  return (
    <DashboardLayout>
      <AssessmentList />
    </DashboardLayout>
  );
}
```

### Shared Dependencies
DashboardLayout is part of shared-ui, which is already configured in webpack Module Federation as a shared dependency.

## Redux Integration

### Sidebar State
The sidebar uses Redux for state management (collapse/expand):

```typescript
// From shell-app/src/redux/slices/uiSlice.ts
interface UIState {
  isSidebarOpen: boolean;
}

// Actions
toggleSidebar();
```

### Navigation State
Navigation active state is managed within the Sidebar component using local state for now. Can be extended to use Redux for cross-module navigation synchronization.

## Styling

### BEM Methodology
All classes follow BEM (Block Element Modifier) naming:

```css
.obir-dashboard-layout              /* Block */
.obir-dashboard-layout__body        /* Element */
.obir-dashboard-sidebar__item--active  /* Modifier */
```

### Customization
Override styles in your module's CSS:

```css
/* In your module's CSS */
.obir-dashboard-main__container {
  padding: 32px; /* Override default 24px */
}
```

### Responsive Breakpoints
- Desktop: > 1024px
- Tablet: 768px - 1024px  
- Mobile: < 768px

## Advantages

### ✅ Single Point of Maintenance
Update header, sidebar, or footer once → all modules benefit immediately

### ✅ Consistent UX
Same navigation, branding, and layout across all features

### ✅ Module Independence
Remote apps focus only on feature content, not layout concerns

### ✅ Scalability
Add new modules without touching layout infrastructure

### ✅ Already in shared-ui
Perfect location for shared components

### ✅ Uses existing Redux
Navigation state management built-in via uiSlice

### ✅ Module Federation Ready
Can expose DashboardLayout to remotes if needed

## Migration Path

### Step 1: Update Remote Modules
Each remote module should wrap its pages with DashboardLayout:

```typescript
// Before
export default function MyPage() {
  return <div>Content</div>;
}

// After
import { DashboardLayout } from 'shared-ui';

export default function MyPage() {
  return (
    <DashboardLayout>
      <div>Content</div>
    </DashboardLayout>
  );
}
```

### Step 2: Remove Duplicate Layout Code
Remove any existing header, sidebar, footer components from individual modules.

### Step 3: Customize as Needed
Use props to customize layout behavior per module.

## Navigation Items

Current navigation structure (defined in Sidebar.tsx):

- Dashboard
- Complaints Management
- Incident Management
- Death Management
- Audit Management
- Document Management
- Reporting & Analytics
- Administration

### Adding New Navigation Items

Edit `Sidebar.tsx`:

```typescript
const navigationItems: NavItem[] = [
  // ... existing items
  { 
    id: 'newmodule', 
    label: 'New Module', 
    icon: 'newicon', 
    path: '/newmodule',
    badge: 5  // optional
  },
];
```

## Future Enhancements

### Planned Features
1. **Collapsible Sidebar** - Toggle between expanded/collapsed states
2. **Breadcrumbs** - Show current navigation path
3. **Theme Switcher** - Dark/light mode toggle
4. **Quick Actions** - Global command palette
5. **Role-based Navigation** - Show/hide menu items based on user permissions
6. **Notifications Panel** - Slide-out panel with notification details

### Redux State Extensions
```typescript
interface UIState {
  isSidebarOpen: boolean;
  isSidebarCollapsed: boolean;  // New
  activeModule: string;          // New
  breadcrumbs: Breadcrumb[];     // New
  theme: 'light' | 'dark';       // New
}
```

## Testing

### Component Testing
```typescript
import { render, screen } from '@testing-library/react';
import { DashboardLayout } from 'shared-ui';

test('renders children inside layout', () => {
  render(
    <DashboardLayout>
      <div>Test Content</div>
    </DashboardLayout>
  );
  
  expect(screen.getByText('Test Content')).toBeInTheDocument();
});
```

### Integration Testing
Test that remote modules render correctly within DashboardLayout.

## Performance

### Code Splitting
DashboardLayout is part of shared-ui bundle, loaded once and cached.

### Lazy Loading
Remote modules are lazy-loaded via Module Federation.

### Optimization
- Minimal re-renders via React.memo on subcomponents
- CSS is scoped and optimized
- SVG icons are inline (no external requests)

## Accessibility

### ARIA Support
- Semantic HTML structure
- ARIA labels on interactive elements
- Keyboard navigation support
- Focus management

### Responsive Design
- Mobile-first approach
- Touch-friendly targets
- Readable font sizes
- Proper contrast ratios

## Documentation Files

- [Shell App Documentation](../../../obir-docs/OBIRFrontend.md)
- [Architecture Analysis](../../../obir-docs/OBIR_Architecture_Analysis.md)
- [Frontend Architecture](../../../obir-docs/OBIR_Frontend_Architecture.md)

## Support

For questions or issues with DashboardLayout:
1. Check this documentation
2. Review the component source code
3. Check shell-app implementation example
4. Contact the frontend architecture team
