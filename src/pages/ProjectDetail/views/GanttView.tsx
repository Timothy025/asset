import React, { useMemo, useState } from 'react';
import { Typography, Radio, Space, Input, Segmented, ConfigProvider, Button } from 'antd';
import { FontAwesomeIcon } from '@fortawesome/react-fontawesome';
import { faFilter, faCalendarAlt, faExclamationCircle } from '@fortawesome/free-solid-svg-icons';
import { SearchOutlined, EditOutlined } from '@ant-design/icons';
import dayjs from 'dayjs';
import isoWeek from 'dayjs/plugin/isoWeek';
import { Task, ProjectStage, ProjectDetailData } from '../ProjectDetail';
import { Gantt } from 'iris-gantt';
import 'iris-gantt/gantt.css';
import './GanttView.css';
import DependencyModal from '../../../components/DependencyModal';

// Initialize dayjs plugins
dayjs.extend(isoWeek);

// --- Types ---

interface GanttViewProps {
  tasks: Task[];
  project: ProjectDetailData;
  stageLabels: Record<ProjectStage, string>;
  getStageColor: (stage: ProjectStage) => string;
  isEditable?: boolean;
  onTaskUpdate?: (taskId: string, updates: Partial<Task>) => void;
  onProjectUpdate?: (updates: Partial<ProjectDetailData>) => void;
  onLinkCreate?: (link: any) => void;
  onLinkDelete?: (linkId: string) => void;
  isAllExpanded?: boolean;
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
    const part = task.id?.split('-')?.[1];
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
  onProjectUpdate,
  onLinkCreate,
  onLinkDelete,
  isAllExpanded = true
}) => {
  const [searchText, setSearchText] = useState('');
  const [viewScale, setViewScale] = useState<'day' | 'week' | 'month'>('week');
  const [dependencyModalVisible, setDependencyModalVisible] = useState(false);
  const [selectedTaskForDependency, setSelectedTaskForDependency] = useState<any>(null);

  // 1. Transform Data for Iris Gantt
  const projectData = useMemo(() => {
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

    // Filter tasks based on search keyword
    const filteredTasks = tasks.filter(t => {
      const matchesSearch = searchText
        ? t.title?.toLowerCase().includes(searchText.toLowerCase())
        : true;
      const start = dayjs(t.startDate || projectStartDate);
      return matchesSearch && start.isBefore(windowEnd);
    });

    const grouped = getTasksByStage(filteredTasks);
    const stagesToProcess = Object.entries(stageLabels);

    // Prepare shared on-hold periods for Poggio Rusco project
    const isPoggioRusco = project.stationName === 'Comune di Poggio Rusco - Via Dante Alighieri';
    const projectOnHoldPeriods = (isPoggioRusco && project.holdHistory)
      ? project.holdHistory.map(hold => ({
        start: new Date(hold.startDate),
        end: hold.endDate ? new Date(hold.endDate) : new Date()
      }))
      : [];

    // Add Project Milestones Group
    const milestoneGroupId = 'milestones-group';
    irisTasks.push({
      id: milestoneGroupId,
      text: 'Project Milestones',
      start: windowStart.toDate(),
      end: windowEnd.toDate(),
      type: 'project',
      color: '#722ed1', // Purple for milestones group
      open: isAllExpanded,
      onHoldPeriods: projectOnHoldPeriods
    });

    // Add Project Milestones
    if (project.milestoneHistory) {
      project.milestoneHistory.forEach((m) => {
        if (m.date) {
          const milDate = new Date(m.date);
          const clampedMilDate = clampDate(milDate);
          irisTasks.push({
            id: m.id,
            text: m.name,
            start: clampedMilDate,
            end: new Date(clampedMilDate.getTime() + 24 * 60 * 60 * 1000), // 1 day for milestone bar
            type: 'milestone',
            duration: 0,
            progress: m.status === 'completed' ? 100 : 0,
            parent: milestoneGroupId,
            open: isAllExpanded,
            color: '#722ed1', // Set explicit purple color
            onHoldPeriods: projectOnHoldPeriods
          });
        }
      });
    }

    // Add Project Timeline Group (for Poggio Rusco)
    if (isPoggioRusco) {
      const projectTimelineId = 'project-timeline-group';

      irisTasks.push({
        id: projectTimelineId,
        text: 'Project Timeline',
        start: windowStart.toDate(),
        end: windowEnd.toDate(),
        type: 'project',
        color: '#1890ff',
        open: isAllExpanded,
        onHoldPeriods: projectOnHoldPeriods
      });

      const projectStart = project.startDate ? new Date(project.startDate) : projectStartDate.toDate();
      const projectEnd = project.endDate ? new Date(project.endDate) : windowEnd.toDate();

      const segments: any[] = [];
      let lastActiveStart = projectStart;

      const sortedHolds = [...projectOnHoldPeriods].sort((a, b) => a.start.getTime() - b.start.getTime());

      sortedHolds.forEach((hold) => {
        if (hold.start.getTime() > lastActiveStart.getTime()) {
          segments.push({
            start: lastActiveStart,
            end: hold.start,
            duration: Math.ceil((hold.start.getTime() - lastActiveStart.getTime()) / (1000 * 60 * 60 * 24))
          });
        }
        lastActiveStart = hold.end;
      });

      if (projectEnd.getTime() > lastActiveStart.getTime()) {
        segments.push({
          start: lastActiveStart,
          end: projectEnd,
          duration: Math.ceil((projectEnd.getTime() - lastActiveStart.getTime()) / (1000 * 60 * 60 * 24))
        });
      }

      irisTasks.push({
        id: 'project-timeline-split',
        text: project.stationName || 'Project',
        start: projectStart,
        end: projectEnd,
        type: 'task',
        duration: Math.ceil((projectEnd.getTime() - projectStart.getTime()) / (1000 * 60 * 60 * 24)),
        color: '#52c41a',
        parent: projectTimelineId,
        progress: project.progress || 0,
        segments: segments,
        onHoldPeriods: projectOnHoldPeriods
      });
    }

    stagesToProcess.forEach(([stageKey, stageLabel]) => {
      const stageTasks = grouped[stageKey] || [];
      const stageId = `stage-${stageKey}`;
      const color = getStageColor(stageKey as ProjectStage);

      // Calculate completion count for design (e.g., 5/9)
      const completedCount = stageTasks.filter(t => t.completed).length;
      const totalCount = stageTasks.length;
      const countLabel = totalCount > 0 ? `${completedCount}/${totalCount}` : '';

      // Calculate stage timeframe dynamically from tasks
      let minStart = new Date(8640000000000000);
      let maxEnd = new Date(-8640000000000000);
      let hasTasks = false;

      // Process Stage Tasks
      const processedStageTasks = stageTasks.map(t => {
        const rawStart = t.startDate ? new Date(t.startDate) : projectStartDate.toDate();
        const rawEnd = t.dueDate ? new Date(t.dueDate) : new Date(rawStart.getTime() + 7 * 24 * 60 * 60 * 1000);
        const realDuration = Math.ceil((rawEnd.getTime() - rawStart.getTime()) / (1000 * 60 * 60 * 24)) || 1;

        // Clamp dates to window for the visual bar
        let visualStart = clampDate(rawStart);
        let visualEnd = clampDate(rawEnd);

        if (visualEnd <= visualStart) visualEnd = new Date(visualStart.getTime() + 24 * 60 * 60 * 1000);

        if (visualStart < minStart) minStart = visualStart;
        if (visualEnd > maxEnd) maxEnd = visualEnd;
        hasTasks = true;

        const status = getTaskStatus(t);
        let taskColor = '#2A9D8F'; // Default Teal
        if (status === 'completed') taskColor = '#1890FF';
        if (status === 'delayed') taskColor = '#F5222D';
        if (status === 'unassigned' || status === 'under-review') taskColor = '#8C8C8C';

        // Split task segments if it crosses any hold periods
        const taskSegments: any[] = [];
        let taskActiveStart = rawStart;

        const sortedHolds = [...projectOnHoldPeriods].sort((a, b) => a.start.getTime() - b.start.getTime());

        sortedHolds.forEach((hold) => {
          // If hold starts within the task's active period
          if (hold.start > taskActiveStart && hold.start < rawEnd) {
            // Add segment before the hold
            taskSegments.push({
              start: taskActiveStart,
              end: hold.start,
              duration: Math.ceil((hold.start.getTime() - taskActiveStart.getTime()) / (1000 * 60 * 60 * 24))
            });
            // Update active start to after the hold
            taskActiveStart = hold.end;
          } else if (hold.start <= taskActiveStart && hold.end > taskActiveStart) {
            // If task starts during a hold, adjust its start to after the hold
            taskActiveStart = hold.end;
          }
        });

        // Add the final active segment if it exists
        if (rawEnd > taskActiveStart) {
          taskSegments.push({
            start: taskActiveStart,
            end: rawEnd,
            duration: Math.ceil((rawEnd.getTime() - taskActiveStart.getTime()) / (1000 * 60 * 60 * 24))
          });
        }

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
          status: status, // Track for symbol/dot in styles
          segments: taskSegments.length > 1 ? taskSegments : undefined, // Only add segments if there's more than one
          onHoldPeriods: projectOnHoldPeriods,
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
        color: color,
        countLabel: countLabel, // For Stage header display
        open: isAllExpanded,
        onHoldPeriods: projectOnHoldPeriods
      });

      irisTasks.push(...processedStageTasks);
    });

    const baselines = new Map<string, any>();
    irisTasks.forEach(task => {
      // For demo purposes, set baseline to be slightly shifted or matching the current start/end
      baselines.set(task.id, {
        taskId: task.id,
        start: task.start,
        end: task.end
      });
    });

    return { ganttTasks: irisTasks, ganttLinks: irisLinks, ganttBaselines: baselines };
  }, [tasks, project, stageLabels, getStageColor, isAllExpanded, searchText]);

  const { ganttTasks, ganttLinks, ganttBaselines } = projectData;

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
    scales: viewScale === 'month' ? [
      { unit: 'year' as const, step: 1, format: 'YYYY' },
      { unit: 'month' as const, step: 1, format: 'MMM' }
    ] : viewScale === 'week' ? [
      { unit: 'month' as const, step: 1, format: 'MMM YYYY' },
      { unit: 'week' as const, step: 1, format: 'range' }
    ] : [
      { unit: 'month' as const, step: 1, format: 'MMM YYYY' },
      { unit: 'day' as const, step: 1, format: 'D' }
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
        label: 'Stages',
        width: 250,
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
                <span key={idx} className="gantt-dep-pill">
                  {d?.taskId?.split('-')?.[1] || d?.taskId || '?'}{d?.type || ''}
                </span>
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
        template: (task: any): string => task.start ? dayjs(task.start).format('D MMM YYYY') : '-'
      }
    ],
    markers: markers,
    readonly: !isEditable,
    start: project.startDate ? dayjs(project.startDate).subtract(3, 'day').toDate() : dayjs().subtract(3, 'day').toDate(),
    end: project.startDate ? dayjs(project.startDate).add(8, 'week').toDate() : dayjs().add(8, 'week').toDate(),
    rowHeight: 38,
    taskHeight: 24,
    scaleHeight: 60,
    cellHeight: 38,
    gridWidth: '580px',
    listWidth: 580,
    showVerticalBorders: true,
    showHorizontalBorders: true,
    borderColor: '#e9ecef',
    baselines: true
  }), [ganttTasks, project, isEditable, viewScale, markers]);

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

      {/* Target Toolbar */}
      <div className="gantt-toolbar-target" style={{ marginBottom: 16 }}>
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
        <div className="gantt-toolbar-right" style={{ marginRight: 16 }}>
          <ConfigProvider
            theme={{
              token: {
                colorPrimary: '#E23151',
              },
              components: {
                Segmented: {
                  itemSelectedColor: '#E23151',
                  itemSelectedBg: '#fff1f0',
                  trackBg: '#f5f5f5',
                },
              },
            }}
          >
            <Segmented
              options={['Day', 'Week', 'Month']}
              value={viewScale === 'day' ? 'Day' : viewScale === 'week' ? 'Week' : 'Month'}
              onChange={value => setViewScale(value.toString().toLowerCase() as any)}
            />
          </ConfigProvider>
        </div>
      </div>

      <div style={{ flex: 1, overflow: 'auto' }}>
        <Gantt
          tasks={ganttTasks}
          links={ganttLinks}
          {...{ baselines: ganttBaselines } as any}
          config={config}
          uiConfig={uiConfig}
          onTaskUpdate={(updatedTask: any) => {
            if (onTaskUpdate) {
              // Convert iris task update back to our Task format
              onTaskUpdate(updatedTask.id, {
                title: updatedTask.text,
                startDate: dayjs(updatedTask.start).format('YYYY-MM-DD'),
                dueDate: dayjs(updatedTask.end).format('YYYY-MM-DD')
              });
            }
          }}
          onLinkCreate={(link: any) => {
            // Successor task (target) should have the dependency added
            const targetTask = tasks.find(t => t.id === link.target);
            if (targetTask && onTaskUpdate) {
              const typeMap: Record<string, string> = { '0': 'FS', '1': 'SS', '2': 'FF', '3': 'SF' };
              const newDep: { taskId: string; type: 'FS' | 'SS' | 'FF' | 'SF' } = {
                taskId: link.source,
                type: (typeMap[link.type] || 'FS') as 'FS' | 'SS' | 'FF' | 'SF'
              };
              const currentDeps = targetTask.dependencies || [];
              const updatedDeps = [...currentDeps, newDep];
              onTaskUpdate(targetTask.id, { dependencies: updatedDeps });
            }
          }}
          onLinkDelete={(linkId: string) => {
            // linkId format: successorId-dep-index
            const parts = linkId.split('-dep-');
            if (parts.length === 2) {
              const taskId = parts[0];
              const index = parseInt(parts[1]);
              const task = tasks.find(t => t.id === taskId);
              if (task && task.dependencies && onTaskUpdate) {
                const updatedDeps = task.dependencies.filter((_, i) => i !== index);
                onTaskUpdate(task.id, { dependencies: updatedDeps });
              }
            }
          }}
        />
      </div>

      {/* Dependency Modal */}
      {
        selectedTaskForDependency && (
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
              if (onTaskUpdate) {
                onTaskUpdate(selectedTaskForDependency.id, { dependencies });
              }
              setDependencyModalVisible(false);
            }}
            onClose={() => {
              setDependencyModalVisible(false);
              setSelectedTaskForDependency(null);
            }}
          />
        )
      }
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
    <Typography.Text style={{ fontSize: 12 }}>{label}</Typography.Text>
  </div>
);

export default GanttView;
