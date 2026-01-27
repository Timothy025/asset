import React, { useMemo, useState } from 'react';
import { Typography, Select, Input, Space } from 'antd';
import { SearchOutlined } from '@ant-design/icons';
import dayjs from 'dayjs';
import isoWeek from 'dayjs/plugin/isoWeek';
import { Task, ProjectStage, ProjectDetailData } from '../ProjectDetail';
import { Gantt } from 'iris-gantt';
import 'iris-gantt/gantt.css';
import './GanttView.css';

// Initialize dayjs plugins
dayjs.extend(isoWeek);

const { Text } = Typography;
const { Option } = Select;

// --- Types ---

interface GanttViewProps {
  tasks: Task[];
  project: ProjectDetailData;
  stageLabels: Record<ProjectStage, string>;
  getStageColor: (stage: ProjectStage) => string;
}

// --- Helper Functions ---

const getTaskStatus = (task: Task): 'completed' | 'delayed' | 'unassigned' | 'accepted' | 'working' | 'under-review' => {
  if (task.completed) return 'completed';

  const delayedTaskIds = [
    'task-001', 'task-003', 'task-005', 'task-007', 'task-008',
    'task-012', 'task-013', 'task-015', 'task-016', 'task-019',
    'task-020', 'task-021', 'task-022', 'task-025', 'task-027',
    'task-030', 'task-032', 'task-035', 'task-038', 'task-040'
  ];

  if (delayedTaskIds.includes(task.id)) return 'delayed';

  // Extract numeric ID for demo logic
  let numericId = 0;
  try {
    const part = task.id.split('-')[1];
    numericId = part ? parseInt(part, 10) : 0;
  } catch {
    numericId = 0;
  }

  if (isNaN(numericId)) numericId = 0;

  const remainder = numericId % 5;
  if (remainder === 0) return 'unassigned';
  if (remainder === 1) return 'accepted';
  if (remainder === 2) return 'working';
  if (remainder === 3) return 'under-review';

  return 'completed';
};

const getTasksByStage = (tasks: Task[]) => {
  const grouped: Record<string, Task[]> = {};
  tasks.forEach(task => {
    if (!grouped[task.stage]) {
      grouped[task.stage] = [];
    }
    grouped[task.stage].push(task);
  });
  return grouped;
};

// --- Main Component ---

const GanttView: React.FC<GanttViewProps> = ({
  tasks,
  project,
  stageLabels,
  getStageColor
}) => {
  const [searchText, setSearchText] = useState('');
  const [statusFilter, setStatusFilter] = useState('all');
  const [priorityFilter, setPriorityFilter] = useState('all');
  const [ownerFilter, setOwnerFilter] = useState('all');

  // 1. Transform Data for Iris Gantt
  const { ganttTasks, ganttLinks } = useMemo(() => {
    const irisTasks: any[] = [];
    const irisLinks: any[] = [];

    // Group tasks to create simplified structure
    const grouped = getTasksByStage(tasks);

    // Filter logic if needed (optional since iris-gantt can handle it, but for UI sync:)
    const stagesToProcess = Object.entries(stageLabels);

    stagesToProcess.forEach(([stageKey, stageLabel]) => {
      const stageTasks = grouped[stageKey] || [];
      const stageId = `stage-${stageKey}`;
      const color = getStageColor(stageKey as ProjectStage);

      // Process Stage Tasks
      const processedStageTasks = stageTasks.map(t => {
        let start = t.startDate ? new Date(t.startDate) : new Date();
        if (isNaN(start.getTime())) start = project.startDate ? new Date(project.startDate) : new Date();

        let end = t.dueDate ? new Date(t.dueDate) : new Date(start.getTime() + 7 * 24 * 60 * 60 * 1000);
        if (isNaN(end.getTime())) end = new Date(start.getTime() + 7 * 24 * 60 * 60 * 1000);

        if (end <= start) end = new Date(start.getTime() + 24 * 60 * 60 * 1000);

        const durationDays = Math.ceil((end.getTime() - start.getTime()) / (1000 * 60 * 60 * 24));

        return {
          id: t.id,
          text: t.title,
          start: start,
          end: end,
          duration: durationDays,
          type: 'task',
          progress: t.completed ? 100 : 0,
          parent: stageId,
          color: '#2A9D8F', // Teal color for bars as per image
          dependencies: t.dependencies?.map((d, index) => ({
            id: `${t.id}-dep-${index}`,
            taskId: d.taskId,
            type: d.type
          })) || []
        };
      });

      // Add Stage Project
      let minStart = project.startDate ? new Date(project.startDate) : new Date();
      let maxEnd = project.endDate ? new Date(project.endDate) : new Date();

      irisTasks.push({
        id: stageId,
        text: stageLabel,
        start: minStart,
        end: maxEnd,
        type: 'project',
        color: color,
        open: true
      });

      irisTasks.push(...processedStageTasks);
    });

    return { ganttTasks: irisTasks, ganttLinks: irisLinks };
  }, [tasks, project, stageLabels, getStageColor]);

  // 2. Configuration
  const config = useMemo(() => ({
    scales: [
      { unit: 'month', step: 1, format: 'MMM YYYY' },
      {
        unit: 'month', step: 1, format: (date: Date) => {
          const d = dayjs(date);
          return `${d.format('MMM')} 16 - ${d.endOf('month').format('D')}`;
        }
      },
      { unit: 'day', step: 1, format: 'D' }
    ],
    columns: [
      {
        name: 'w_id',
        label: '#',
        width: 40,
        align: 'center' as const,
        template: (task: any): string => (ganttTasks.indexOf(task) + 1).toString()
      },
      {
        name: 'text',
        label: 'Name',
        width: 180,
        tree: true
      },
      {
        name: 'dependencies',
        label: 'Depends on',
        width: 100,
        template: (task: any): any => {
          if (!task.dependencies || task.dependencies.length === 0) return '';
          return (
            <div className="gantt-dependency-tags">
              {task.dependencies.map((d: any) => (
                <span key={d.id} className="gantt-dep-pill">{d.taskId.split('-')[1]}{d.type}</span>
              ))}
            </div>
          );
        }
      },
      {
        name: 'duration',
        label: 'Duration',
        width: 90,
        align: 'center' as const,
        template: (task: any): any => (
          <div className="gantt-duration-pill">{task.duration} days</div>
        )
      },
      {
        name: 'start',
        label: 'Start',
        width: 100,
        template: (task: any): string => task.start ? dayjs(task.start).format('DD-MM-YYYY') : '-'
      }
    ],
    markers: [
      {
        id: 'start-project',
        date: project.startDate ? dayjs(project.startDate).toDate() : new Date(),
        text: 'Start Project',
        css: 'marker-start-project'
      }
    ],
    readonly: true,
    start: project.startDate ? dayjs(project.startDate).subtract(5, 'day').toDate() : dayjs().subtract(5, 'day').toDate(),
    end: project.startDate ? dayjs(project.startDate).add(8, 'week').toDate() : dayjs().add(8, 'week').toDate(),
    rowHeight: 45,
    taskHeight: 28,
    scaleHeight: 80,
    gridWidth: 510,
    listWidth: 510,
    showVerticalBorders: true,
    showHorizontalBorders: true,
    borderColor: '#e9ecef'
  }), [ganttTasks, project]);

  const uiConfig = {
    showHeader: false,
    showAddTaskButton: false,
    showBaselineButton: false,
    showZoomButtons: false,
    showExportButtons: false,
    showFilterSearch: false
  };

  const styleConfig = {
    primary: '#2A9D8F',
    background: '#ffffff',
    borderColor: '#f0f0f0',
    fontFamily: 'Inter, sans-serif'
  };

  return (
    <div className="gantt-page-wrapper">
      {/* Target Toolbar */}
      <div className="gantt-toolbar-target">
        <div className="gantt-toolbar-left">
          <Input
            prefix={<SearchOutlined style={{ color: '#bfbfbf' }} />}
            placeholder="Search tasks..."
            variant="borderless"
            value={searchText}
            onChange={e => setSearchText(e.target.value)}
            className="gantt-search-input"
          />
        </div>
        <div className="gantt-toolbar-right">
          <Select value={statusFilter} onChange={setStatusFilter} variant="borderless" className="gantt-filter-select">
            <Option value="all">All Status</Option>
          </Select>
          <Select value={priorityFilter} onChange={setPriorityFilter} variant="borderless" className="gantt-filter-select">
            <Option value="all">All Priority</Option>
          </Select>
          <Select value={ownerFilter} onChange={setOwnerFilter} variant="borderless" className="gantt-filter-select">
            <Option value="all">All Owners</Option>
          </Select>
        </div>
      </div>

      <div className="gantt-chart-viewport">
        <Gantt
          tasks={ganttTasks}
          links={ganttLinks}
          config={config as any}
          uiConfig={uiConfig}
          styleConfig={styleConfig}
        />
      </div>
    </div>
  );
};

export default GanttView;