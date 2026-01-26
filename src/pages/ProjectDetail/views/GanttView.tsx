import React, { useMemo, useState } from 'react';
import { Typography, Radio, Space } from 'antd';
import { FontAwesomeIcon } from '@fortawesome/react-fontawesome';
import { faFilter, faCalendarAlt, faExclamationCircle } from '@fortawesome/free-solid-svg-icons';
import dayjs from 'dayjs';
import isoWeek from 'dayjs/plugin/isoWeek';
import { Task, ProjectStage, ProjectDetailData } from '../ProjectDetail';
import { Gantt } from 'iris-gantt';
import 'iris-gantt/gantt.css';
import './GanttView.css';

// Initialize dayjs plugins
dayjs.extend(isoWeek);

const { Text } = Typography;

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
  const [viewMode, setViewMode] = useState<'day' | 'week' | 'month'>('week');

  // 1. Transform Data for Iris Gantt
  const { ganttTasks, ganttLinks } = useMemo(() => {
    const irisTasks: any[] = [];
    const irisLinks: any[] = [];

    // Group tasks to create simplified structure
    const grouped = getTasksByStage(tasks);

    // Process Stages as "Project" Tasks
    Object.entries(stageLabels).forEach(([stageKey, stageLabel]) => {
      const stageTasks = grouped[stageKey] || [];
      const stageId = `stage-${stageKey}`;
      const color = getStageColor(stageKey as ProjectStage);

      // Calculate completion count for design (e.g., 5/9)
      const completedCount = stageTasks.filter(t => t.completed).length;
      const totalCount = stageTasks.length;
      const countLabel = totalCount > 0 ? `${completedCount}/${totalCount}` : '';

      // Calculate stage timeframe
      let minStart = new Date(8640000000000000);
      let maxEnd = new Date(-8640000000000000);
      let hasTasks = false;

      const processedStageTasks = stageTasks.map(t => {
        // Determine dates
        let start = t.startDate ? new Date(t.startDate) : new Date();
        // If start is invalid or missing, default to project start or now
        if (isNaN(start.getTime())) start = project.startDate ? new Date(project.startDate) : new Date();

        let end = t.dueDate ? new Date(t.dueDate) : new Date(start.getTime() + 7 * 24 * 60 * 60 * 1000);
        if (isNaN(end.getTime())) end = new Date(start.getTime() + 7 * 24 * 60 * 60 * 1000);

        // Ensure valid range
        if (end <= start) end = new Date(start.getTime() + 24 * 60 * 60 * 1000);

        if (start < minStart) minStart = start;
        if (end > maxEnd) maxEnd = end;
        hasTasks = true;

        const status = getTaskStatus(t);
        let taskColor = '#52c41a'; // Default success green
        if (status === 'completed') taskColor = '#1890ff';
        if (status === 'delayed') taskColor = '#ff4d4f';
        if (status === 'unassigned' || status === 'accepted') taskColor = '#8c8c8c';

        return {
          id: t.id,
          text: t.title,
          start: start,
          end: end,
          type: 'task',
          progress: t.completed ? 100 : 0,
          parent: stageId,
          color: taskColor,
          status: status // Track for symbol/dot
        };
      });

      // Add Stage Task
      if (!hasTasks) {
        minStart = project.startDate ? new Date(project.startDate) : new Date();
        maxEnd = new Date(minStart.getTime() + 30 * 24 * 60 * 60 * 1000);
      }

      irisTasks.push({
        id: stageId,
        text: stageLabel,
        start: minStart,
        end: maxEnd,
        type: 'project',
        progress: totalCount > 0 ? (completedCount / totalCount) * 100 : 0,
        color: color,
        countLabel: countLabel, // For Stage header display
        open: true
      });

      irisTasks.push(...processedStageTasks);
    });

    return { ganttTasks: irisTasks, ganttLinks: irisLinks };
  }, [tasks, project, stageLabels, getStageColor]);

  // 2. Markers (Milestones & Signature & Today)
  const markers = useMemo(() => {
    const m = [];

    // Today Marker
    m.push({
      id: 'marker-today',
      date: new Date(),
      text: 'Today',
      css: 'marker-today'
    });

    // Project Signature
    if (project.startDate) {
      m.push({
        id: 'marker-sig',
        date: new Date(project.startDate),
        text: 'Signature Date',
        css: 'marker-signature'
      });
    }

    // Milestones
    if (project.milestoneHistory) {
      project.milestoneHistory.forEach(mh => {
        const dateStr = mh.calculatedDate || mh.date;
        if (dateStr) {
          m.push({
            id: `marker-${mh.id}`,
            date: new Date(dateStr),
            text: mh.condition || mh.name || 'Milestone',
            css: 'marker-milestone'
          });
        }
      });
    }
    return m;
  }, [project]);

  // 3. Configuration
  const config = useMemo(() => ({
    scales: viewMode === 'day' ? [
      { unit: 'month', step: 1, format: 'MMM YYYY' },
      { unit: 'day', step: 1, format: 'D' }
    ] : viewMode === 'week' ? [
      { unit: 'month', step: 1, format: 'MMM YYYY' },
      {
        unit: 'week', step: 1, format: (date: Date) => {
          // Custom week labeling: "Week 1", "Week 2"...
          // Assuming fixed 6-week window logic logic later
          const start = project.startDate ? dayjs(project.startDate) : dayjs();
          const current = dayjs(date);
          const diff = current.diff(start, 'week') + 1;
          return `Week ${diff}`;
        }
      },
      {
        unit: 'week', step: 1, format: (date: Date) => {
          // Range formatting: "01 Jan - 07 Jan"
          const start = dayjs(date).startOf('week');
          const end = dayjs(date).endOf('week');
          return `${start.format('DD MMM')} - ${end.format('DD MMM')}`;
        }
      }
    ] : [
      { unit: 'year', step: 1, format: 'YYYY' },
      { unit: 'month', step: 1, format: 'MMM' }
    ],
    columns: [
      {
        name: 'text',
        label: 'Stages',
        width: 300,
        tree: true,
        template: (task: any) => {
          if (task.type === 'project') {
            return `
              <div class="gantt-stage-cell">
                <span class="gantt-status-dot" style="background-color: ${task.color}"></span>
                <span class="gantt-task-text">${task.text}</span>
                <span class="gantt-count-label">${task.countLabel || ''}</span>
              </div>
            `;
          }
          return `
            <div class="gantt-task-cell">
              <span class="gantt-status-dot-small" style="background-color: ${task.color}"></span>
              <span class="gantt-task-text">${task.text}</span>
            </div>
          `;
        }
      }
    ],
    markers: markers,
    baselines: true,
    readonly: (project as any).status !== 'draft' && (project as any).lifecycleStatus !== 'draft',
    start: project.startDate ? dayjs(project.startDate).toDate() : dayjs().toDate(),
    end: project.startDate ? dayjs(project.startDate).add(8, 'week').toDate() : dayjs().add(8, 'week').toDate(), // Showing slightly more to match image's Week 8
    rowHeight: 38,
    taskHeight: 24,
    scaleHeight: 60,
    cellHeight: 38,
    gridWidth: 300,
    listWidth: 300,
    // Add templates for bar text and progress
    task_text: (start: Date, end: Date, task: any) => {
      if (task.type === 'project') {
        return `<div class="gantt-bar-progress-text">${Math.round(task.progress)}%</div>`;
      }
      return `<div class="gantt-bar-internal-text">${task.text}</div>`;
    }
  }), [viewMode, markers, project]);

  const uiConfig = {
    showHeader: false,
    showAddTaskButton: false,
    showBaselineButton: false,
    showZoomButtons: false,
    showExportButtons: false,
    showFilterSearch: false
  };

  return (
    <div className="gantt-view-container" style={{ display: 'flex', flexDirection: 'column', height: '100%', padding: '0 0px 8px 0px' }}>

      {/* Custom Toolbar */}
      <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', padding: '12px 16px', borderBottom: '1px solid #f0f0f0' }}>
        <Space>
          <Text type="secondary">View:</Text>
          <Radio.Group
            value={viewMode}
            onChange={e => setViewMode(e.target.value)}
            optionType="button"
            buttonStyle="solid"
            size="small"
          >
            <Radio.Button value="day">Days</Radio.Button>
            <Radio.Button value="week">Weeks</Radio.Button>
            <Radio.Button value="month">Months</Radio.Button>
          </Radio.Group>
        </Space>

        {/* Legend */}
        <Space size="middle" wrap>
          <LegendItem color="#8c8c8c" label="Yet to start" />
          <LegendItem color="#52c41a" label="In progress" />
          <LegendItem color="#1890ff" label="Completed" />
          <LegendItem color="#ff4d4f" label="Delayed" />
          <LegendItem color="#9254de" label="Milestone" boxStyle={{ borderRadius: '50%' }} />
          <LegendItem color="#ff4d4f" label="Signature Date" icon={true} />
          <LegendItem color="#8c8c8c" label="On-Hold" striped={true} />
          <div style={{ marginLeft: 8 }}>
            <FontAwesomeIcon icon={faFilter} style={{ color: '#666', cursor: 'pointer' }} />
          </div>
        </Space>
      </div>

      <div style={{ flex: 1, overflow: 'auto' }}>
        <Gantt
          tasks={ganttTasks}
          links={ganttLinks}
          config={config as any}
          uiConfig={uiConfig}
        />
      </div>
    </div>
  );
};

// Simple Legend Component
const LegendItem = ({ color, label, boxStyle = {}, striped = false, icon = false }: {
  color: string,
  label: string,
  boxStyle?: React.CSSProperties,
  striped?: boolean,
  icon?: boolean
}) => (
  <div style={{ display: 'flex', alignItems: 'center', gap: 6 }}>
    {icon ? (
      <div style={{ width: 1.5, height: 14, backgroundColor: color }} />
    ) : (
      <div style={{
        width: 12,
        height: 12,
        borderRadius: 2,
        backgroundColor: striped ? 'transparent' : color,
        border: striped ? `1px solid ${color}` : 'none',
        backgroundImage: striped ? `repeating-linear-gradient(45deg, ${color}, ${color} 1px, transparent 1px, transparent 5px)` : 'none',
        ...boxStyle
      }} />
    )}
    <Text style={{ fontSize: 12 }}>{label}</Text>
  </div>
);

export default GanttView;
