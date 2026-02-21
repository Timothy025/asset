# Sidebar Design Specification

## Overview
This document provides a complete specification for recreating the sidebar component. All colors, icons, and content are configurable to match different product requirements.

## Component Structure

### Layout Hierarchy
```
Sider (Ant Design Layout.Sider)
├── sidebar-toggle (Toggle Button)
└── sidebar-content
    ├── Menu (Ant Design Menu)
    └── sidebar-footer
        └── logout-button (Button)
```

## Dimensions

### Expanded State
- **Width**: `240px`
- **Min Height**: `100vh` (full viewport height)
- **Position**: Fixed to left edge of viewport
- **Z-index**: `999`

### Collapsed State
- **Width**: `60px`
- **Min Width**: `60px`
- **Max Width**: `60px`
- All other dimensions remain the same

## Positioning

### Sidebar Container
- **Position**: `fixed`
- **Left**: `0`
- **Top**: `0`
- **Bottom**: `0`
- **Height**: `100vh`

### Internal Layout
- **Display**: `flex`
- **Flex Direction**: `column`
- **Height**: `100%`
- **Padding Top**: `64px` (to accommodate toggle button)

## Background

### Gradient (Configurable)
The sidebar uses a vertical linear gradient background:
- **Direction**: `180deg` (top to bottom)
- **Color Stops** (configurable):
  - **0%**: `{SIDEBAR_GRADIENT_START}` (default: `#E23151`)
  - **50%**: `{SIDEBAR_GRADIENT_MID}` (default: `#E74803`)
  - **100%**: `{SIDEBAR_GRADIENT_END}` (default: `#CD8603`)

**CSS Implementation:**
```css
background: linear-gradient(180deg, {SIDEBAR_GRADIENT_START} 0%, {SIDEBAR_GRADIENT_MID} 50%, {SIDEBAR_GRADIENT_END} 100%);
```

## Toggle Button

### Position
- **Height**: `64px`
- **Position**: `absolute`
- **Top**: `0`
- **Right**: `0`
- **Width**: `100%`
- **Display**: `flex`
- **Align Items**: `center`
- **Justify Content**: `flex-end`
- **Padding**: `0 24px`

### Styling
- **Color**: `{SIDEBAR_TEXT_PRIMARY}` (default: `white`)
- **Font Size**: `18px`
- **Cursor**: `pointer`

### Icons (Configurable)
- **Collapsed State Icon**: `{TOGGLE_EXPAND_ICON}` (default: hamburger/bars icon)
- **Expanded State Icon**: `{TOGGLE_COLLAPSE_ICON}` (default: X/close icon)

### Behavior
- Clicking toggles between collapsed and expanded states
- No default Ant Design trigger (custom implementation)

## Menu Component

### Container
- **Background**: `transparent`
- **Border Right**: `none`
- **Padding**: `24px 10px 0`
- **Flex**: `1` (takes remaining vertical space)

### Menu Items

#### Dimensions
- **Height**: `40px`
- **Line Height**: `40px`
- **Margin**: `4px 0` (vertical spacing between items)
- **Padding**: `0 10px` (expanded) / `0` (collapsed)
- **Border Radius**: `4px`

#### Typography
- **Font Family**: Inherit from parent (configurable)
- **Font Size**: Inherit (typically `14px` or `16px`)
- **Font Weight**: Normal (400)

#### Colors (Configurable)
- **Default Text Color**: `{SIDEBAR_TEXT_SECONDARY}` (default: `rgba(255, 255, 255, 0.65)`)
- **Hover Text Color**: `{SIDEBAR_TEXT_PRIMARY}` (default: `white`)
- **Selected Text Color**: `{SIDEBAR_TEXT_PRIMARY}` (default: `white`)

#### States

**Default State:**
- **Text Color**: `{SIDEBAR_TEXT_SECONDARY}`
- **Background**: `transparent`

**Hover State:**
- **Text Color**: `{SIDEBAR_TEXT_PRIMARY}`
- **Background**: `{SIDEBAR_HOVER_BACKGROUND}` (default: `rgba(255, 255, 255, 0.1)`)
- **Transition**: `all 0.3s`

**Selected State:**
- **Text Color**: `{SIDEBAR_TEXT_PRIMARY}`
- **Background**: `{SIDEBAR_SELECTED_BACKGROUND}` (default: `rgba(255, 255, 255, 0.2)`)
- **Border**: None (remove default Ant Design selection indicator)

#### Icons (Configurable)
Each menu item has an associated icon:
- **Icon Size**: `18px` (expanded) / `16px` (collapsed)
- **Min Width**: `18px` (expanded) / `16px` (collapsed)
- **Height**: `18px` (expanded) / `16px` (collapsed)
- **Margin**: `0`
- **Color**: `currentColor` (inherits text color)
- **Gap between icon and text**: `12px`

**Icon Configuration:**
Icons should be provided as a configuration object:
```javascript
{
  key: 'menu-item-key',
  icon: {ICON_COMPONENT}, // Configurable icon component
  label: 'Menu Item Label', // Configurable text
  path: '/route-path' // Configurable route
}
```

#### Menu Item Content Layout
- **Display**: `flex`
- **Align Items**: `center`
- **Gap**: `12px` (between icon and text)

#### Collapsed State Behavior
- **Width**: `40px`
- **Height**: `40px`
- **Padding**: `0`
- **Display**: `flex`
- **Align Items**: `center`
- **Justify Content**: `center`
- **Text**: Hidden (opacity: 0, display: none)
- **Icon**: Centered, slightly smaller (16px)

## Sidebar Footer

### Container
- **Padding**: `16px`
- **Border Top**: `1px solid {SIDEBAR_DIVIDER_COLOR}` (default: `rgba(255, 255, 255, 0.1)`)

### Logout Button

#### Dimensions
- **Width**: `100%`
- **Height**: `40px`
- **Type**: Text button (no background by default)

#### Layout
- **Display**: `flex`
- **Align Items**: `center`
- **Justify Content**: `center`
- **Gap**: `12px` (between icon and text)

#### Typography
- **Font Size**: Inherit (typically `14px` or `16px`)
- **Font Weight**: Normal (400)

#### Colors (Configurable)
- **Default Text Color**: `{SIDEBAR_TEXT_SECONDARY}` (default: `rgba(255, 255, 255, 0.65)`)
- **Hover Text Color**: `{SIDEBAR_TEXT_PRIMARY}` (default: `white`)
- **Hover Background**: `{SIDEBAR_HOVER_BACKGROUND}` (default: `rgba(255, 255, 255, 0.1)`)

#### Icon (Configurable)
- **Icon Component**: `{LOGOUT_ICON}` (default: sign-out/logout icon)
- **Icon Size**: `18px`
- **Icon Color**: Inherits button text color

#### Text
- **Label**: `{LOGOUT_LABEL}` (default: "Logout")
- **Visibility**: Hidden when sidebar is collapsed
- **Margin Left**: `8px` (when visible)

#### States
- **Default**: Text color at secondary opacity
- **Hover**: Full opacity text with subtle background
- **Transition**: `all 0.3s`

## Menu Items Configuration

### Structure
Menu items are defined as an array of objects with the following structure:

```javascript
{
  key: 'unique-identifier', // Required: unique key for menu item
  icon: {ICON_COMPONENT}, // Configurable: icon component/element
  label: 'Display Text', // Configurable: menu item label
  path: '/route-path' // Configurable: navigation path
}
```

### Selection Logic
The selected menu item is determined by matching the current route path to the menu item's path property. The selection should be dynamic and update when navigation occurs.

### Navigation
- Clicking a menu item navigates to the associated path
- Navigation should be handled by the routing library (React Router, Next.js Router, etc.)

## Responsive Behavior

### Collapsed State
When collapsed:
1. Width reduces from `240px` to `60px`
2. Menu item text is hidden
3. Icons are centered
4. Icon size reduces slightly (18px → 16px)
5. Logout button text is hidden
6. Menu padding remains the same (`24px 10px 0`)

### Transitions
- **Duration**: `0.3s` (300ms)
- **Timing Function**: Default (ease)
- Applied to: width changes, color changes, background changes

## Text Overflow Handling

### Expanded State
- **White Space**: `nowrap`
- **Overflow**: `hidden`
- **Text Overflow**: `ellipsis`
- Text that exceeds available width is truncated with ellipsis

### Collapsed State
- Text is completely hidden using `display: none` and `opacity: 0`

## Configuration Variables

### Required Configuration
All values marked with `{VARIABLE_NAME}` should be configurable:

#### Colors
- `{SIDEBAR_GRADIENT_START}` - Top gradient color
- `{SIDEBAR_GRADIENT_MID}` - Middle gradient color
- `{SIDEBAR_GRADIENT_END}` - Bottom gradient color
- `{SIDEBAR_TEXT_PRIMARY}` - Primary text color (white by default)
- `{SIDEBAR_TEXT_SECONDARY}` - Secondary text color (semi-transparent white)
- `{SIDEBAR_HOVER_BACKGROUND}` - Hover state background
- `{SIDEBAR_SELECTED_BACKGROUND}` - Selected state background
- `{SIDEBAR_DIVIDER_COLOR}` - Footer divider color

#### Icons
- `{TOGGLE_EXPAND_ICON}` - Icon shown when sidebar is collapsed
- `{TOGGLE_COLLAPSE_ICON}` - Icon shown when sidebar is expanded
- `{LOGOUT_ICON}` - Logout button icon
- Menu item icons (one per menu item)

#### Content
- `{LOGOUT_LABEL}` - Logout button text
- Menu item labels (one per menu item)
- Menu item paths (one per menu item)

#### Dimensions (Optional - can be fixed or configurable)
- `{SIDEBAR_EXPANDED_WIDTH}` - Default: `240px`
- `{SIDEBAR_COLLAPSED_WIDTH}` - Default: `60px`
- `{MENU_ITEM_HEIGHT}` - Default: `40px`
- `{TOGGLE_BUTTON_HEIGHT}` - Default: `64px`

## Implementation Notes

### State Management
- Sidebar collapse/expand state should be managed in component state
- Default state: `collapsed = true` (sidebar starts collapsed)

### Routing Integration
- The sidebar should integrate with the application's routing system
- Current route should be detected and corresponding menu item highlighted
- Navigation should occur on menu item click

### Accessibility
- All interactive elements should have proper ARIA labels
- Keyboard navigation should be supported
- Focus states should be visible
- Screen reader support should be implemented

### Browser Compatibility
- Should work in all modern browsers (Chrome, Firefox, Safari, Edge)
- CSS gradients are well-supported
- Flexbox is required

## Example Configuration Object

```javascript
const sidebarConfig = {
  // Colors
  colors: {
    gradientStart: '#E23151',
    gradientMid: '#E74803',
    gradientEnd: '#CD8603',
    textPrimary: 'white',
    textSecondary: 'rgba(255, 255, 255, 0.65)',
    hoverBackground: 'rgba(255, 255, 255, 0.1)',
    selectedBackground: 'rgba(255, 255, 255, 0.2)',
    dividerColor: 'rgba(255, 255, 255, 0.1)'
  },
  
  // Icons
  icons: {
    toggleExpand: BarsIcon,
    toggleCollapse: XIcon,
    logout: SignOutIcon
  },
  
  // Content
  content: {
    logoutLabel: 'Logout'
  },
  
  // Menu Items
  menuItems: [
    {
      key: '0',
      icon: DashboardIcon,
      label: 'Dashboard',
      path: '/dashboard'
    },
    {
      key: '1',
      icon: InstallationIcon,
      label: 'Installation',
      path: '/installation'
    }
    // ... more items
  ],
  
  // Dimensions (optional)
  dimensions: {
    expandedWidth: 240,
    collapsedWidth: 60,
    menuItemHeight: 40,
    toggleButtonHeight: 64
  }
};
```

## CSS Class Structure

### Required CSS Classes
- `.app-sidebar` - Main sidebar container
- `.sidebar-toggle` - Toggle button container
- `.sidebar-content` - Content wrapper
- `.sidebar-menu` - Menu container
- `.sidebar-footer` - Footer container
- `.logout-button` - Logout button

### Ant Design Overrides
The following Ant Design classes need to be overridden:
- `.ant-layout-sider-children` - Layout children container
- `.ant-layout-sider-collapsed` - Collapsed state
- `.ant-menu-item` - Menu item styling
- `.ant-menu-item-selected` - Selected menu item
- `.ant-menu-item-selected::after` - Remove default selection indicator
- `.ant-menu-inline-collapsed` - Collapsed menu state
- `.ant-layout-sider-trigger` - Hide default trigger
- `.ant-menu-title-content` - Menu item text content

## Testing Checklist

When implementing this sidebar, verify:
- [ ] Sidebar toggles between expanded and collapsed states
- [ ] Menu items navigate to correct routes
- [ ] Current route highlights correct menu item
- [ ] Icons display correctly in both states
- [ ] Text is hidden in collapsed state
- [ ] Hover states work on menu items
- [ ] Selected state is visually distinct
- [ ] Logout button functions correctly
- [ ] Gradient background displays correctly
- [ ] Responsive behavior works on different screen sizes
- [ ] Transitions are smooth
- [ ] Text overflow is handled correctly
- [ ] All colors are configurable
- [ ] All icons are configurable
- [ ] Accessibility features are implemented

## Notes for AI Implementation

1. **Framework Agnostic**: This specification can be implemented in React, Vue, Angular, or vanilla JavaScript
2. **UI Library**: Uses Ant Design as reference, but can be adapted to Material-UI, Chakra UI, or custom components
3. **Icon Library**: Icons can come from FontAwesome, Material Icons, Heroicons, or any icon library
4. **Styling**: Can use CSS, SCSS, styled-components, Tailwind CSS, or any styling solution
5. **State Management**: Use appropriate state management for the framework (useState for React, etc.)
6. **Routing**: Integrate with React Router, Next.js Router, Vue Router, or equivalent

## Version
- **Specification Version**: 1.0
- **Last Updated**: 2024
- **Based On**: R-One Prototype Sidebar Component
