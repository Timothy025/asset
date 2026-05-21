# Template Builder Gantt Header Props

This note documents the props and configuration currently driving the Gantt header on the Template Builder page.

## Primary source

- `src/pages/TemplateBuilder/TemplateBuilderPage.tsx`

## Where the Gantt is rendered

The Template Builder Gantt is shown inside the `Timeline` tab and rendered through:

- `renderMilestoneTemplateContent()` at `src/pages/TemplateBuilder/TemplateBuilderPage.tsx:2759`
- `Tabs` / `TabPane` mount point at `src/pages/TemplateBuilder/TemplateBuilderPage.tsx:3225`

## State that controls the header view

The page uses a local state value, not a dedicated `headerProps` object:

```ts
const [viewScale, setViewScale] = useState<'day' | 'week' | 'month'>('day')
```

Source:

- `src/pages/TemplateBuilder/TemplateBuilderPage.tsx:433`

The segmented control switches this value:

```tsx
<Segmented
  options={['Day', 'Week', 'Month']}
  value={viewScale === 'day' ? 'Day' : viewScale === 'week' ? 'Week' : 'Month'}
  onChange={value => setViewScale(value.toString().toLowerCase() as any)}
/>
```

Source:

- `src/pages/TemplateBuilder/TemplateBuilderPage.tsx:3046`

## Gantt header-related config currently in use

The page builds the visible timeline header through `config.scales` plus a few direct Gantt props.

```ts
const config = {
  scales: viewScale === 'month'
    ? [
        { unit: 'year' as const, step: 1, format: 'YYYY' },
        { unit: 'month' as const, step: 1, format: 'MM' }
      ]
    : viewScale === 'week'
      ? [
          { unit: 'month' as const, step: 1, format: 'MMM YYYY' },
          { unit: 'week' as const, step: 1, format: 'Week D MMM' }
        ]
      : [
          { unit: 'month' as const, step: 1, format: 'MMM YYYY' },
          { unit: 'day' as const, step: 1, format: 'D' }
        ],
  relativeDayNumbering: viewScale === 'day',
  showMonthHeading: false,
  showRangeHeading: false,
}
```

Source:

- `src/pages/TemplateBuilder/TemplateBuilderPage.tsx:2828`

The component also passes these top-level props directly:

```tsx
<Gantt
  tasks={irisTasks}
  links={irisLinks}
  config={config as any}
  showMonthHeading={false}
  showRangeHeading={false}
  relativeDayNumbering={viewScale === 'day'}
  onLinkCreate={handleLinkCreate}
  onLinkDelete={handleLinkDelete}
/>
```

Source:

- `src/pages/TemplateBuilder/TemplateBuilderPage.tsx:3101`

## Header behavior by view

### Day view

Raw scale definition:

```ts
[
  { unit: 'month', step: 1, format: 'MMM YYYY' },
  { unit: 'day', step: 1, format: 'D' }
]
```

Visible label behavior:

- `relativeDayNumbering` is `true`
- Header cells are relabeled to `Day 1`, `Day 2`, `Day 3`, and so on

Source:

- `src/pages/TemplateBuilder/TemplateBuilderPage.tsx:448`

### Week view

Raw scale definition:

```ts
[
  { unit: 'month', step: 1, format: 'MMM YYYY' },
  { unit: 'week', step: 1, format: 'Week D MMM' }
]
```

Visible label behavior:

- Header cells are relabeled to `Week 1`, `Week 2`, `Week 3`, and so on

Source:

- `src/pages/TemplateBuilder/TemplateBuilderPage.tsx:453`

### Month view

Raw scale definition:

```ts
[
  { unit: 'year', step: 1, format: 'YYYY' },
  { unit: 'month', step: 1, format: 'MM' }
]
```

Visible label behavior:

- Header cells are relabeled to `01`, `02`, `03`, and so on

Source:

- `src/pages/TemplateBuilder/TemplateBuilderPage.tsx:458`

## DOM relabeling effect

After render, the page manually rewrites the text inside the timeline header cells:

```ts
const timelineCells = templateGanttRef.current?.querySelectorAll<HTMLElement>(
  '.gantt-timeline-scale-day .gantt-timeline-cell'
)

timelineCells.forEach((cell, index) => {
  if (viewScale === 'day') {
    cell.textContent = `Day ${index + 1}`
    return
  }

  if (viewScale === 'week') {
    cell.textContent = `Week ${index + 1}`
    return
  }

  cell.textContent = String(index + 1).padStart(2, '0')
})
```

Source:

- `src/pages/TemplateBuilder/TemplateBuilderPage.tsx:437`

## Header rows hidden by CSS

The page hides the extra built-in header rows so only a simplified single visible row remains:

```css
.template-gantt-container .gantt-timeline-scale-month,
.template-gantt-container .gantt-timeline-scale-range {
  display: none !important;
}
```

Source:

- `src/pages/TemplateBuilder/TemplateBuilderPage.tsx:3067`

This means the page is technically defining multi-level scales, but visually collapsing the header to one row.

## Short summary

The current Template Builder Gantt header is driven by:

- `viewScale` local state
- `config.scales`
- `showMonthHeading={false}`
- `showRangeHeading={false}`
- `relativeDayNumbering={viewScale === 'day'}`
- post-render DOM relabeling for `Day N`, `Week N`, and `MM` style labels
- CSS that hides the extra timeline header rows

## Library props available but not currently used here

The `iris-gantt` package also supports a more prop-driven timeline header API, but this page is not using it yet:

- `config.timelineView`
- `config.timelineViews`
- `config.timelineViewScales`
- `uiConfig.timelineViewLabels`
- `onTimelineViewChange`

Package type references:

- `node_modules/iris-gantt/dist/Gantt/types.d.ts:172`
- `node_modules/iris-gantt/dist/Gantt/types.d.ts:353`
- `node_modules/iris-gantt/dist/Gantt/Gantt.d.ts:1`

## Example of the current logic as one object

If you want to think of the current implementation as a single header config shape, this is the closest practical summary:

```ts
const templateBuilderGanttHeaderConfig = {
  viewScale,
  segmentedOptions: ['Day', 'Week', 'Month'],
  scales: {
    day: [
      { unit: 'month', step: 1, format: 'MMM YYYY' },
      { unit: 'day', step: 1, format: 'D' }
    ],
    week: [
      { unit: 'month', step: 1, format: 'MMM YYYY' },
      { unit: 'week', step: 1, format: 'Week D MMM' }
    ],
    month: [
      { unit: 'year', step: 1, format: 'YYYY' },
      { unit: 'month', step: 1, format: 'MM' }
    ]
  },
  showMonthHeading: false,
  showRangeHeading: false,
  relativeDayNumbering: viewScale === 'day',
  visibleLabels: {
    day: 'Day 1, Day 2, Day 3...',
    week: 'Week 1, Week 2, Week 3...',
    month: '01, 02, 03...'
  }
}
```
