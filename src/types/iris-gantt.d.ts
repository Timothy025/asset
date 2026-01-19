declare module 'iris-gantt' {
  import type { FC } from 'react'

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
  }

  export type LinkType = 'e2s' | 's2s' | 'e2e' | 's2e'

  export interface Link {
    id: string
    source: string
    target: string
    type: LinkType
  }

  export interface GanttConfig {
    columns?: any[]
    scales?: any[]
    readonly?: boolean
    editable?: boolean
    taskHeight?: number
    rowHeight?: number
    columnWidth?: number
    weekends?: boolean
    holidays?: Date[]
    theme?: 'light' | 'dark'
  }

  export interface GanttProps {
    tasks: Task[]
    links?: Link[]
    config?: GanttConfig
    onTaskUpdate?: (task: Task) => void
    onTaskCreate?: (task: Task) => void
    onTaskDelete?: (id: string) => void
  }

  const Gantt: FC<GanttProps>

  export default Gantt
}

declare module 'iris-gantt/dist/iris-gantt.js' {
  import type { FC } from 'react'
  import type { GanttProps } from 'iris-gantt'

  export * from 'iris-gantt'

  export const Gantt: FC<GanttProps>
}

