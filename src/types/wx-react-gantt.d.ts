declare module 'wx-react-gantt' {
    export interface GanttTask {
        id: string;
        name: string;
        start: Date;
        end: Date;
        progress?: number;
        dependencies?: string[];
        assignee?: string;
        status?: string;
        priority?: string;
        description?: string;
        color?: string;
        [key: string]: any;
    }

    export interface GanttProps {
        tasks: GanttTask[];
        columns?: any[];
        onTaskClick?: (task: GanttTask) => void;
        onTaskUpdate?: (task: GanttTask) => void;
        onTaskAdd?: (task: GanttTask) => void;
        onTaskDelete?: (taskId: string) => void;
        height?: number | string;
        width?: number | string;
        viewMode?: 'day' | 'week' | 'month' | 'year';
        startDate?: Date;
        endDate?: Date;
        showToolbar?: boolean;
        showGrid?: boolean;
        showTimeline?: boolean;
        allowTaskDrag?: boolean;
        allowTaskResize?: boolean;
        allowTaskEdit?: boolean;
        allowTaskDelete?: boolean;
        allowTaskAdd?: boolean;
        taskHeight?: number;
        rowHeight?: number;
        columnWidth?: number;
        locale?: string;
        theme?: 'light' | 'dark';
        customTheme?: any;
        onDateChange?: (startDate: Date, endDate: Date) => void;
        onViewModeChange?: (viewMode: string) => void;
    }
    
    export const Gantt: React.FC<GanttProps>;
}
