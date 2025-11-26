# Design Guidelines: Data Analysis Platform with AI Chatbot

## Design Approach: Enterprise Admin Panel with Data Analysis Focus

**Selected Approach:** Hybrid - Modern SaaS Dashboard (inspired by Linear, Notion, Vercel) combined with enterprise-grade admin panel standards

**Key Design Principles:**
- Clean, minimal, professional interface optimized for data analysts
- Information density balanced with breathing room
- Consistent patterns across all modules
- Accessibility and internationalization as core features

## Core Design Elements

### Typography
**Font Family:** Cairo (globally) - supports both English and Arabic seamlessly
- **Headings:** Cairo Bold (text-2xl to text-4xl)
- **Body:** Cairo Regular (text-sm to text-base)
- **Data/Numbers:** Cairo Medium (for tables, stats, metrics)
- **UI Elements:** Cairo SemiBold (buttons, labels, navigation)

**Hierarchy:**
- Page titles: text-3xl font-bold
- Section headers: text-xl font-semibold
- Card titles: text-lg font-medium
- Body text: text-sm
- Captions/metadata: text-xs

### Layout System
**Tailwind Spacing Units:** 2, 4, 6, 8, 12, 16 (standardized across the app)
- Component padding: p-4, p-6, p-8
- Section spacing: gap-4, gap-6, gap-8
- Page margins: px-6, py-8
- Card spacing: p-6
- Form field gaps: gap-4

**Grid System:**
- Dashboard stats: grid-cols-1 md:grid-cols-2 lg:grid-cols-4
- Data cards: grid-cols-1 lg:grid-cols-2
- Settings panels: grid-cols-1 lg:grid-cols-3

**Container Widths:**
- Full layout: max-w-7xl
- Content areas: max-w-6xl
- Forms: max-w-2xl
- Modals: max-w-3xl

### Dashboard Layout Structure

**Sidebar (Collapsible):**
- Width: 256px expanded, 64px collapsed
- Fixed position with smooth transitions
- Navigation groups with icons
- Active state indicators
- User profile section at bottom

**Navbar:**
- Height: 64px fixed
- Left: Breadcrumbs navigation
- Center: Global search bar (w-96 max-w-md)
- Right cluster: Theme switcher, Language toggle, Notifications bell, User menu dropdown

**Main Content Area:**
- Dynamic page titles with action buttons
- Tab navigation for subpages
- Responsive padding (px-6 lg:px-8, py-6)

### Component Library

**DataTable (Core Component):**
- Compact rows with hover states
- Sticky header
- Column headers with sort indicators
- Inline filtering dropdowns
- Checkbox column for selection
- Action column (right-aligned)
- Pagination controls (bottom, centered)
- Bulk action toolbar (appears on selection)
- Empty state with illustration and CTA

**Cards:**
- Stats cards: Icon left, metric (text-3xl font-bold), label below, trend indicator
- KPI cards: Title, large number, sparkline chart, percentage change
- Data preview cards: Header with actions, table snippet, "View all" link
- Chart cards: Title bar, recharts visualization, legend

**AI Chatbot Interface:**
- Fixed chat panel (right side or modal)
- Message bubbles: User (right-aligned), AI (left-aligned)
- Input bar at bottom with send button
- Suggested queries as chips
- Data context indicator (which dataset is active)
- Loading states with typing indicators
- Code snippets for SQL/data queries in monospace

**Forms:**
- Consistent field spacing (gap-4)
- Label above input
- Helper text below
- Validation messages inline (red for errors, green for success)
- Required field indicators
- Form sections with dividers
- Action buttons (right-aligned: Cancel + Primary)

**Dialogs & Modals:**
- Overlay backdrop (bg-black/50)
- Centered modal with shadow
- Close button (top-right)
- Title, content, footer with actions
- Confirmation dialogs: Icon, message, two buttons
- Form dialogs: Full form structure
- Delete dialogs: Warning state with red primary button

**Visualization Components:**
- Chart container: White card with subtle border
- Title bar with date range selector
- Legend (bottom or right)
- Tooltip on hover
- Responsive sizing
- Export button (top-right)

### Theme System

**Multi-Theme Support:**
- Light mode (default)
- Dark mode
- Custom palette (optional brand colors)
- System preference detection

**Theme Toggle:**
- Accessible from navbar
- Dropdown with preview swatches
- Smooth transitions between themes

**CSS Variables Pattern:**
- Primary, Secondary, Success, Info, Warning, Danger
- Background (multiple levels: bg-1, bg-2, bg-3)
- Text (primary, secondary, muted)
- Border (default, light, strong)

### Internationalization (RTL/LTR)

**Language Support:**
- English (LTR, default)
- Arabic (RTL, full support)

**Implementation:**
- Auto-detect browser language
- Language switcher in navbar (flags or text)
- All layouts adapt direction automatically
- Icons flip appropriately in RTL
- Maintain visual hierarchy in both directions

### Data Visualization Standards

**Chart Types:**
- Line charts: Time-series data, trends
- Bar charts: Comparisons, categories
- Scatter plots: Correlations, distributions
- Pie charts: Proportions (use sparingly)

**Chart Styling:**
- Consistent color palette from theme
- Clear axis labels
- Grid lines (subtle)
- Interactive tooltips
- Responsive breakpoints

### Specific Module Layouts

**Dashboard Home:**
- KPI cards row (4 cards)
- Charts grid (2 columns)
- Recent activity table
- Quick actions sidebar

**Data Management:**
- Upload zone (drag-and-drop, centered)
- Data table (full width)
- Filter sidebar (left, collapsible)
- Preview modal for files

**Team Workspace:**
- Project cards grid
- Activity feed (timeline style)
- Comments section (threaded)
- Member list with avatars

**Settings Module:**
- Vertical tabs (left sidebar)
- Content area (right, scrollable)
- Form sections with dividers
- Save button (sticky bottom)

### Animations (Minimal)

**Use Framer Motion for:**
- Card hover lift (y: -2)
- Modal entrance (scale: 0.95 to 1)
- Sidebar collapse/expand
- Toast notifications (slide in)
- Loading skeletons (shimmer effect)

**Avoid:**
- Page transitions
- Excessive hover effects
- Distracting micro-interactions

### Responsive Design

**Breakpoints:**
- Mobile: base (single column)
- Tablet: md (2 columns, sidebar overlay)
- Desktop: lg (full layout, sidebar persistent)
- Wide: xl (optimized spacing)

**Mobile Adaptations:**
- Hamburger menu replaces sidebar
- Stacked navigation
- Full-width cards and tables
- Bottom navigation for key actions

### Images

**No hero images** - This is a data-focused admin tool where functionality takes precedence.

**Use images for:**
- Empty states (illustrations, centered)
- User avatars (profile pictures)
- Logo uploads (settings)
- Data visualization placeholders

**Avoid:**
- Decorative backgrounds
- Stock photos
- Large hero sections

This admin panel prioritizes clean information architecture, data clarity, and workflow efficiency over visual marketing elements.