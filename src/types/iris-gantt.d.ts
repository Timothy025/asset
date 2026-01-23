declare module 'iris-gantt' {
  import type { FC } from 'react'

  export interface Baseline {
    id?: string
    start: Date
    end: Date
    color?: string
  }

  export interface Task {
    id: string
    text: string
    start: Date
    end: Date
    duration: number
    progress: number
    type?: 'task' | 'milestone' | 'project'
    parent?: string
    color?: string
    owner?: string
    priority?: 'low' | 'medium' | 'high'
    details?: string
    open?: boolean
    segments?: Array<{ start: Date; end: Date; duration: number }>
    dependencies?: string[]
    baseline?: Baseline
    baselines?: Baseline[]
  }

  export type LinkType = 'e2s' | 's2s' | 'e2e' | 's2e'

  export interface Link {
    id: string
    source: string
    target: string
    type: LinkType
    lag?: number
    lagUnit?: 'day' | 'hour' | 'week' | 'month'
  }

  export interface Marker {
    id: string
    date: Date
    text: string
    css?: string
  }

  export interface GanttConfig {
    columns?: any[]
    scales?: Array<{ unit: string; step: number; format?: string }>
    readonly?: boolean
    editable?: boolean
    taskHeight?: number
    rowHeight?: number
    columnWidth?: number
    weekends?: boolean
    holidays?: Date[]
    theme?: 'light' | 'dark'
    baselines?: boolean
    markers?: Marker[]
    scaleHeight?: number
    startDate?: Date
    endDate?: Date
  }

  export interface GanttUIConfig {
    showHeader?: boolean
    showAddTaskButton?: boolean
    showBaselineButton?: boolean
    showZoomButtons?: boolean
    showExportButtons?: boolean
    showFilterSearch?: boolean
  }

  export interface GanttProps {
    tasks: Task[]
    links?: Link[]
    config?: GanttConfig
    uiConfig?: Partial<GanttUIConfig>
    onTaskUpdate?: (task: Task) => void
    onTaskCreate?: (task: Task) => void
    onTaskDelete?: (id: string) => void
  }

  export const Gantt: FC<GanttProps>
  export { Gantt as default }
}

declare module 'iris-gantt/dist/iris-gantt.js' {
  import type { FC } from 'react'
  import type { GanttProps } from 'iris-gantt'

  export * from 'iris-gantt'

  export const Gantt: FC<GanttProps>
}
