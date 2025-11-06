# GitHub PR Analytics Dashboard - Design Guidelines

## Design Approach

**Selected Approach:** Design System-inspired with reference to modern developer tools (Linear, GitHub, Vercel Analytics)

**Rationale:** This is a data-heavy productivity tool for development managers requiring clear information hierarchy, efficient data visualization, and consistent UI patterns. The design prioritizes usability and data clarity over decorative elements.

## Core Design Elements

### A. Typography

**Font Stack:**
- Primary: Inter (via Google Fonts CDN) - for UI elements, labels, data
- Monospace: JetBrains Mono - for commit hashes, code references, timestamps

**Hierarchy:**
- Dashboard title: text-2xl, font-semibold
- Section headers: text-lg, font-medium
- Metric labels: text-sm, font-medium, uppercase tracking-wide
- Data values: text-3xl, font-bold (for large metrics)
- Table headers: text-xs, font-medium, uppercase
- Body/descriptions: text-sm, font-normal

### B. Layout System

**Spacing Primitives:** Use Tailwind units of 2, 4, 6, 8, and 12
- Component padding: p-6 for cards, p-4 for smaller components
- Section spacing: space-y-8 for major sections, space-y-4 for related content
- Grid gaps: gap-6 for card grids, gap-4 for compact layouts

**Container Strategy:**
- Dashboard shell: max-w-[1400px] mx-auto px-6
- Sidebar navigation: w-64 fixed
- Main content area: Full width minus sidebar with responsive padding

### C. Component Library

**Navigation:**
- Fixed left sidebar (w-64) with repository selector at top
- Navigation items with icon + label, hover states
- Active state indicator (left border accent)

**Dashboard Header:**
- Repository name + branch selector (dropdown)
- Date range picker (last 7/30/90 days, custom range)
- Team member filter (multi-select dropdown)
- Export button (secondary button style)

**Metric Cards:**
- Grid layout: grid-cols-1 md:grid-cols-2 lg:grid-cols-4
- Each card: rounded-lg border with p-6
- Structure: Label (top), Large value (center), Trend indicator (bottom right)
- Trend indicators: Small percentage with up/down arrow icon

**Data Tables:**
- Striped rows for readability (even rows with subtle background)
- Sticky header row
- Sortable columns (icon in header)
- Columns: Team Member, PRs Opened, Avg Time to First Review, Avg Completion Time, Total Lines Changed
- Row hover state with subtle background change
- Avatar + name for team members

**Charts:**
- Use Chart.js or Recharts library
- Line chart: PR completion time trends over selected period
- Bar chart: PR volume by team member
- Chart container: rounded-lg border with p-6, min-h-[400px]

**PR Detail List:**
- Card-based layout showing individual PRs
- Each card displays: PR title, author avatar + name, opened/merged dates, time to complete, review count, file changes count
- Status badges: Merged (green), Open (blue), Draft (gray)
- Click to expand for commit timeline

**Empty States:**
- Centered layout with icon, message, and suggested action
- "No data for selected period" with option to adjust filters

### D. Icons

**Icon Library:** Heroicons (outline for navigation, solid for small indicators)

**Key Icons:**
- Pull request: git-pull-request icon
- Time/duration: clock icon
- Team member: user-group icon
- Repository: folder icon
- Trends: chart-bar, arrow-trending-up/down
- Filters: funnel icon
- Export: download icon

### E. Animations

**Minimal Motion:**
- Chart data: Smooth entry animation on load (0.3s ease)
- Card hover: Subtle lift (translate-y-1) with shadow transition
- Loading states: Skeleton screens for data tables and charts (no spinners)
- NO scroll-based animations
- NO page transitions beyond instant navigation

## Images

This dashboard does not require hero images or decorative photography. All visual content is data-driven (charts, graphs, metrics).

## Layout Structure

1. **Sidebar (Fixed Left):** Repository selector, navigation menu, user profile at bottom
2. **Main Content Area:** 
   - Header section with filters and controls
   - Metrics overview (4-column grid of KPI cards)
   - Time-based trend chart (full width)
   - Team performance table
   - Recent PRs list with expandable details

**Responsive Behavior:**
- Desktop (lg+): Full sidebar + multi-column layouts
- Tablet (md): Collapsible sidebar + 2-column metrics
- Mobile: Hidden sidebar (hamburger menu) + single column stack