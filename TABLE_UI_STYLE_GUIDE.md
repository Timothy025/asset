# Table Structure UI Style Guide

This document defines the high-fidelity styling and structure for tables within the Iris Suite design system.

## 1. Core Visual Attributes

| Attribute | Specification |
| :--- | :--- |
| **Font Family** | `IBM Plex Sans` |
| **Header Font Size** | `12px` |
| **Header Font Weight** | `600` (Semibold) |
| **Header Background** | `#fafafa` (Neutral 50) |
| **Header Text Color** | `#262626` (Neutral 800) |
| **Header Border** | `1px solid #f0f0f0` |
| **Row Transition** | `background-color 0.2s ease` |
| **Shadow (Hover)** | `0 2px 8px rgba(0, 0, 0, 0.08)` |

## 2. Layout & Spacing

### Header Properties
- **Sticky Positioning**: Always enabled (`position: sticky; top: 0; z-index: 1`).
- **Standard Padding**: `8px 12px`.
- **Vertical Alignment**: Center.

### Row Properties
- **Cell Padding**: `16px` (Standard) or `24px` (Relaxed).
- **Row Height**: `56px` (Standard).
- **Hover State**: Background changes to `#f0f0f0`.

## 3. Specialized Rows

### Grand Total Row
Used at the bottom of financial or metric-heavy tables.
- **Background**: `#e6f7ff` (Info Light)
- **Hover Background**: `#bae7ff`
- **Font Weight**: `600`

## 4. Column Content Guidelines

### Numeric & Currency Data
- **Alignment**: Right-aligned.
- **Font**: Use `IBM Plex Mono` for fixed-width readability if needed for tabular numbers.
- **Padding**: Ensure adequate right-side margin for readability.

### Status Chips
- **Sizing**: `24px` height.
- **Radius**: `4px`.
- **Typography**: `12px` weight `500`.

### Action Columns
- **Alignment**: Center or Right.
- **Button Height**: `32px` (Small) for row actions.
- **Icon Sizing**: `14px` (Font Awesome Solid).

## 5. CSS Reference Implementation

```css
/* Table Header Overrides */
.ant-table-thead > tr > th {
    background-color: #fafafa !important;
    color: #262626 !important;
    font-weight: 600 !important;
    font-size: 12px !important;
    border-bottom: 1px solid #f0f0f0 !important;
    padding: 8px 12px !important;
    position: sticky !important;
    top: 0 !important;
    z-index: 1 !important;
}

.ant-table-thead > tr > th:hover {
    background-color: #f0f0f0 !important;
}

/* Grand Total Row */
.grand-total-row {
    background-color: #e6f7ff !important;
    font-weight: 600;
}

.grand-total-row:hover {
    background-color: #bae7ff !important;
}

/* Container Visibility Fixes */
.ant-table-container {
    overflow: visible !important;
}

.ant-table-header {
    overflow: visible !important;
}
```

## 6. Functional Rules
1. **Sticky Headers**: Ensure parent containers have `overflow: visible` to prevent sticky clipping.
2. **Dense Mode**: For high-density operational data, vertical padding can be reduced to `4px 8px`.
3. **Empty States**: Use custom Ant Design empty state illustrations with brand-aligned micro-copy.
