import React, { useMemo, useState } from 'react';
import { Typography, Select, Input, Space } from 'antd';
import { SearchOutlined } from '@ant-design/icons';
import dayjs from 'dayjs';
import isoWeek from 'dayjs/plugin/isoWeek';
import { Task, ProjectStage, ProjectDetailData } from '../ProjectDetail';
import { Gantt } from 'iris-gantt';
import 'iris-gantt/gantt.css';
import './GanttView.css';
import DependencyModal from '../../../components/DependencyModal';
import { Button } from 'antd';
import { EditOutlined } from '@ant-design/icons';

// Initialize dayjs plugins
dayjs.extend(isoWeek);

const { Text } = Typography;

// --- Types ---

interface GanttViewProps {
  tasks: Task[];
  project: ProjectDetailData;
  stageLabels: Record<ProjectStage, string>;
  getStageColor: (stage: ProjectStage) => string;
  isEditable?: boolean;
  onTaskUpdate?: (task: any) => void;
  onLinkCreate?: (link: any) => void;
  onLinkDelete?: (linkId: string) => void;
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
  getStageColor,
  isEditable = false,
  onTaskUpdate,
  onLinkCreate,
  onLinkDelete
}) => {
  const [searchText, setSearchText] = useState('');
  const [dependencyModalVisible, setDependencyModalVisible] = useState(false);
  const [selectedTaskForDependency, setSelectedTaskForDependency] = useState<any>(null);

  // 1. Transform Data for Iris Gantt
  const { ganttTasks, ganttLinks } = useMemo(() => {
    const irisTasks: any[] = [];
    const irisLinks: any[] = [];

    // --- Date Constraint Logic ---
    const MAX_WEEKS = 8;
    const projectStartDate = dayjs(project.startDate);
    const windowStart = projectStartDate.subtract(1, 'day'); // Small buffer
    const windowEnd = projectStartDate.add(MAX_WEEKS, 'week');

    const clampDate = (date: Date) => {
      const d = dayjs(date);
      if (d.isBefore(windowStart)) return windowStart.toDate();
      if (d.isAfter(windowEnd)) return windowEnd.toDate();
      return date;
    };

    // Filter tasks that are entirely outside the window
    const filteredTasks = tasks.filter(t => {
      const start = dayjs(t.startDate || projectStartDate);
      return start.isBefore(windowEnd);
    });

    const grouped = getTasksByStage(filteredTasks);
    const stagesToProcess = Object.entries(stageLabels);

    // Add Milestones as a separate group first
    if (project.milestoneHistory && project.milestoneHistory.length > 0) {
      const milestoneGroupId = 'milestones-group';

      // Add milestone group
      irisTasks.push({
        id: milestoneGroupId,
        text: 'Project Milestones',
        start: windowStart.toDate(),
        end: windowEnd.toDate(),
        type: 'project',
        color: '#9254de',
        open: true
      });

      // Add individual milestones
      project.milestoneHistory.forEach(mh => {
        const mDate = new Date(mh.calculatedDate || mh.date);
        const clampedDate = clampDate(mDate);

        // Only add milestone if it falls within the 8-week window
        if (dayjs(clampedDate).isBefore(windowEnd) && dayjs(clampedDate).isAfter(windowStart)) {
          irisTasks.push({
            id: `milestone-${mh.id}`,
            text: mh.condition || mh.name || 'Milestone',
            start: clampedDate,
            end: clampedDate,
            type: 'milestone',
            duration: 0,
            color: '#9254de', // Purple for milestones
            parent: milestoneGroupId,
            open: true
          });
        }
      });
    }

    // Add Project Timeline with On-Hold Periods (for Comune di Poggio Rusco)
    if (project.stationName === 'Comune di Poggio Rusco - Via Dante Alighieri' && project.holdHistory) {
      const projectTimelineId = 'project-timeline-group';

      // Add project timeline group
      irisTasks.push({
        id: projectTimelineId,
        text: 'Project Timeline',
        start: windowStart.toDate(),
        end: windowEnd.toDate(),
        type: 'project',
        color: '#1890ff',
        open: true
      });

      // Add main project timeline bar effectively split by holds
      const projectStart = project.startDate ? new Date(project.startDate) : projectStartDate.toDate();
      const projectEnd = project.endDate ? new Date(project.endDate) : windowEnd.toDate();

      const sortedHolds = [...(project.holdHistory || [])].sort((a, b) =>
        new Date(a.startDate).getTime() - new Date(b.startDate).getTime()
      );

      let lastActiveStart = projectStart;

      sortedHolds.forEach((hold, index) => {
        const holdStart = new Date(hold.startDate);
        const holdEnd = hold.endDate ? new Date(hold.endDate) : new Date();

        // 1. Add Active Segment before this hold
        if (holdStart.getTime() > lastActiveStart.getTime()) {
          const clampedStart = clampDate(lastActiveStart);
          const clampedEnd = clampDate(holdStart);
          if (dayjs(clampedStart).isBefore(windowEnd) && dayjs(clampedEnd).isAfter(windowStart)) {
            irisTasks.push({
              id: `active-period-${index}`,
              text: `Active Period ${index + 1}`,
              start: clampedStart,
              end: clampedEnd,
              type: 'task',
              duration: Math.ceil((holdStart.getTime() - lastActiveStart.getTime()) / (1000 * 60 * 60 * 24)),
              color: '#52c41a', // Active green
              parent: projectTimelineId,
              progress: index === 0 ? project.progress || 0 : 0
            });
          }
        }

        // 2. Add Hold Segment
        const clampedHoldStart = clampDate(holdStart);
        const clampedHoldEnd = clampDate(holdEnd);
        if (dayjs(clampedHoldStart).isBefore(windowEnd) && dayjs(clampedHoldEnd).isAfter(windowStart)) {
          const holdDuration = Math.ceil((holdEnd.getTime() - holdStart.getTime()) / (1000 * 60 * 60 * 24));

          irisTasks.push({
            id: `hold-period-${hold.id}`,
            text: `${hold.type === 'on-hold' ? 'On Hold' : 'Archived'}: ${hold.reason}`,
            start: clampedHoldStart,
            end: clampedHoldEnd,
            type: hold.type === 'on-hold' ? 'on-hold' : 'archived',
            duration: holdDuration,
            color: hold.type === 'on-hold' ? '#8c8c8c' : '#d9d9d9',
            parent: projectTimelineId,
            progress: 0
          });
        }

        lastActiveStart = holdEnd;
      });

      // 3. Add Final Active Segment (Resume) after the last hold
      if (projectEnd.getTime() > lastActiveStart.getTime()) {
        const clampedStart = clampDate(lastActiveStart);
        const clampedEnd = clampDate(projectEnd);
        if (dayjs(clampedStart).isBefore(windowEnd) && dayjs(clampedEnd).isAfter(windowStart)) {
          irisTasks.push({
            id: `active-period-resume`,
            text: 'Project Resume/Final Phase',
            start: clampedStart,
            end: clampedEnd,
            type: 'task',
            duration: Math.ceil((projectEnd.getTime() - lastActiveStart.getTime()) / (1000 * 60 * 60 * 24)),
            color: '#52c41a',
            parent: projectTimelineId,
            progress: 0
          });
        }
      }
    }

    stagesToProcess.forEach(([stageKey, stageLabel]) => {
      const stageTasks = grouped[stageKey] || [];
      const stageId = `stage-${stageKey}`;
      const color = getStageColor(stageKey as ProjectStage);

      // Process Stage Tasks
      const processedStageTasks = stageTasks.map(t => {
        const rawStart = t.startDate ? new Date(t.startDate) : projectStartDate.toDate();
        const rawEnd = t.dueDate ? new Date(t.dueDate) : new Date(rawStart.getTime() + 7 * 24 * 60 * 60 * 1000);
        const realDuration = Math.ceil((rawEnd.getTime() - rawStart.getTime()) / (1000 * 60 * 60 * 24)) || 1;

        // Clamp dates to window for the visual bar
        let visualStart = clampDate(rawStart);
        let visualEnd = clampDate(rawEnd);

        if (visualEnd <= visualStart) visualEnd = new Date(visualStart.getTime() + 24 * 60 * 60 * 1000);

        const status = getTaskStatus(t);
        let taskColor = '#2A9D8F'; // Default Teal
        if (status === 'completed') taskColor = '#1890FF';
        if (status === 'delayed') taskColor = '#F5222D';
        if (status === 'unassigned' || status === 'under-review') taskColor = '#8C8C8C';

        return {
          id: t.id,
          text: t.title,
          start: visualStart,
          end: visualEnd,
          duration: realDuration, // For the grid display
          type: 'task',
          progress: t.completed ? 100 : 0,
          parent: stageId,
          color: taskColor,
          dependencies: t.dependencies?.map((d, index) => {
            // Add link to irisLinks for visual connection
            irisLinks.push({
              id: `${t.id}-dep-${index}`,
              source: t.id,
              target: d.taskId,
              type: d.type === 'FS' ? '0' : d.type === 'SS' ? '1' : d.type === 'FF' ? '2' : '3'
            });

            return {
              id: `${t.id}-dep-${index}`,
              taskId: d.taskId,
              type: d.type
            };
          }) || []
        };
      });

      // Add Stage Project
      const stageStart = windowStart.toDate();
      const stageEnd = windowEnd.toDate();

      irisTasks.push({
        id: stageId,
        text: stageLabel,
        start: stageStart,
        end: stageEnd,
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
          if (!task.dependencies || task.dependencies.length === 0) {
            if (task.type === 'project' || !isEditable) return '';
            return (
              <Button
                size="small"
                type="link"
                icon={<EditOutlined />}
                onClick={() => {
                  setSelectedTaskForDependency(task);
                  setDependencyModalVisible(true);
                }}
              >
                Add
              </Button>
            );
          }
          return (
            <div className="gantt-dependency-tags" style={{ display: 'flex', alignItems: 'center', gap: 4 }}>
              {task.dependencies.map((d: any, idx: number) => (
                <span key={idx} className="gantt-dep-pill">{d.taskId.split('-')[1]}{d.type}</span>
              ))}
              {isEditable && (
                <Button
                  size="small"
                  type="link"
                  icon={<EditOutlined />}
                  onClick={() => {
                    setSelectedTaskForDependency(task);
                    setDependencyModalVisible(true);
                  }}
                  style={{ padding: 0, height: 'auto' }}
                />
              )}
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
    ].filter(m => {
      const projectStartDate = dayjs(project.startDate);
      const windowEnd = projectStartDate.add(8, 'week');
      return dayjs(m.date).isBefore(windowEnd) && dayjs(m.date).isAfter(projectStartDate.subtract(1, 'month'));
    }),
    readonly: !isEditable,
    start: project.startDate ? dayjs(project.startDate).subtract(3, 'day').toDate() : dayjs().subtract(3, 'day').toDate(),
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

      </div>

      <div className="gantt-chart-viewport">
        <Gantt
          tasks={ganttTasks}
          links={ganttLinks}
          config={config as any}
          onTaskUpdate={onTaskUpdate}
          onLinkCreate={onLinkCreate}
          onLinkDelete={onLinkDelete}
        />
      </div>

      {/* Dependency Modal */}
      {selectedTaskForDependency && (
        <DependencyModal
          visible={dependencyModalVisible}
          taskId={selectedTaskForDependency.id}
          taskName={selectedTaskForDependency.text}
          allTasks={ganttTasks.filter(t => t.type !== 'project').map(t => ({ id: t.id, text: t.text }))}
          currentDependencies={selectedTaskForDependency.dependencies || []}
          onSave={(dependencies: any[]) => {
            // Call onLinkCreate for new dependencies
            const currentDepIds = (selectedTaskForDependency.dependencies || []).map((d: any) => d.taskId);
            const newDeps = dependencies.filter((d: any) => !currentDepIds.includes(d.taskId));
            newDeps.forEach((dep: any) => {
              if (onLinkCreate) {
                const typeMap: Record<string, string> = { 'FS': '0', 'SS': '1', 'FF': '2', 'SF': '3' };
                onLinkCreate({
                  source: selectedTaskForDependency.id,
                  target: dep.taskId,
                  type: typeMap[dep.type] || '0'
                });
              }
            });

            // Call onLinkDelete for removed dependencies
            const newDepIds = dependencies.map((d: any) => d.taskId);
            (selectedTaskForDependency.dependencies || []).forEach((dep: any, idx: number) => {
              if (!newDepIds.includes(dep.taskId)) {
                if (onLinkDelete) {
                  onLinkDelete(`${selectedTaskForDependency.id}-dep-${idx}`);
                }
              }
            });
          }}
          onClose={() => {
            setDependencyModalVisible(false);
            setSelectedTaskForDependency(null);
          }}
        />
      )}
    </div>
  );
};

export default GanttView;