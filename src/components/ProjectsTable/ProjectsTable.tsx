import React, { useMemo, useState } from 'react';
import { Table, Typography, Tag, Progress, Avatar } from 'antd';
import { UserOutlined } from '@ant-design/icons';
import { ProjectData } from '../../components/ProjectsList/ProjectsList';
import { ProjectStage } from '../../pages/ProjectDetail/ProjectDetail';

const { Text, Title } = Typography;

interface ProjectsTableProps {
  projects: ProjectData[];
  onProjectClick: (project: ProjectData) => void;
  // Filter props
  searchTerm?: string;
  onSearchChange?: (value: string) => void;
  projectNameFilter?: string[];
  onProjectNameFilterChange?: (value: string[]) => void;
  assigneeFilter?: string;
  onAssigneeFilterChange?: (value: string) => void;
  chargerFilter?: string[];
  onChargerFilterChange?: (value: string[]) => void;
  statusFilter?: string;
  onStatusFilterChange?: (value: string) => void;
  programFilter?: string;
  onProgramFilterChange?: (value: string) => void;
  onResetFilters: () => void;
  // Enhanced table filters
  onTableFilterChange?: (filters: any) => void;
  tableFilters?: any;
}

interface ProjectTimelineProps {
  project: ProjectData;
}

interface TableProjectData extends ProjectData {
  key: string;
}

const ProjectGanttTimeline: React.FC<ProjectTimelineProps> = ({ project }) => {
  // Calculate overall project progress
  const calculateOverallProgress = () => {
    const stages = Object.values(project.stages);
    const completedStages = stages.filter(stage => stage === 'completed').length;
    return Math.round((completedStages / stages.length) * 100);
  };

  // Calculate baseline progress (mock data - in real app this would come from project data)
  const calculateBaselineProgress = () => {
    const projectStart = project.plannedStart ? new Date(project.plannedStart) : new Date();
    const projectEnd = project.plannedEnd ? new Date(project.plannedEnd) : new Date(Date.now() + 30 * 24 * 60 * 60 * 1000);
    const currentDate = new Date();
    
    const totalDuration = projectEnd.getTime() - projectStart.getTime();
    const elapsedDuration = currentDate.getTime() - projectStart.getTime();
    
    return Math.max(0, Math.min(100, Math.round((elapsedDuration / totalDuration) * 100)));
  };

  const actualProgress = calculateOverallProgress();
  const baselineProgress = calculateBaselineProgress();
  
  // Get project status color
  const getStatusColor = () => {
    if (actualProgress >= 80) return '#52c41a'; // Green
    if (actualProgress >= 60) return '#faad14'; // Orange
    if (actualProgress >= 40) return '#1890ff'; // Blue
    return '#ff4d4f'; // Red
  };

  return (
    <div className="project-timeline" style={{ 
      display: 'flex', 
      flexDirection: 'column', 
      gap: '8px',
      padding: '8px',
      backgroundColor: '#fafafa',
      borderRadius: '6px',
      height: 'fit-content'
    }}>
      {/* Project metrics header */}
      <div style={{ 
        display: 'flex', 
        justifyContent: 'space-between', 
        alignItems: 'center',
        marginBottom: '2px'
      }}>
        <Text style={{ 
          fontSize: '11px', 
          fontWeight: '600',
          color: '#262626'
        }}>
          Project Timeline
        </Text>
        <div style={{ 
          display: 'flex', 
          gap: '8px', 
          alignItems: 'center'
        }}>
          <div style={{ 
            display: 'flex', 
            alignItems: 'center', 
            gap: '4px'
          }}>
            <div style={{
              width: '8px',
              height: '8px',
              backgroundColor: getStatusColor(),
              borderRadius: '2px'
            }} />
            <Text style={{ 
              fontSize: '9px', 
              color: '#666',
              fontWeight: '500'
            }}>
              Actual: {actualProgress}%
            </Text>
          </div>
          <div style={{ 
            display: 'flex', 
            alignItems: 'center', 
            gap: '4px'
          }}>
            <div style={{
              width: '8px',
              height: '8px',
              backgroundColor: '#666666',
              borderRadius: '2px'
            }} />
            <Text style={{ 
              fontSize: '9px', 
              color: '#666',
              fontWeight: '500'
            }}>
              Baseline: {baselineProgress}%
            </Text>
          </div>
        </div>
      </div>

      {/* Gantt chart bars - two separate bars like GanttView */}
      <div style={{ 
        display: 'flex',
        flexDirection: 'column',
        gap: '2px',
        height: '20px'
      }}>
        {/* Actual progress bar (top) */}
        <div style={{ 
          position: 'relative',
          height: '8px',
          backgroundColor: '#f0f0f0',
          borderRadius: '4px',
          overflow: 'hidden'
        }}>
          <div style={{
            position: 'absolute',
            left: 0,
            top: 0,
            width: `${actualProgress}%`,
            height: '100%',
            backgroundColor: getStatusColor(),
            borderRadius: '4px',
            transition: 'width 0.3s ease'
          }} />
        </div>
        
        {/* Baseline progress bar (bottom) */}
        <div style={{ 
          position: 'relative',
          height: '8px',
          backgroundColor: '#f0f0f0',
          borderRadius: '4px',
          overflow: 'hidden'
        }}>
          <div style={{
            position: 'absolute',
            left: 0,
            top: 0,
            width: `${baselineProgress}%`,
            height: '100%',
            backgroundColor: '#666666',
            borderRadius: '4px',
            transition: 'width 0.3s ease'
          }} />
        </div>
      </div>

      {/* Project dates */}
      <div style={{ 
        display: 'flex', 
        justifyContent: 'space-between', 
        alignItems: 'center',
        fontSize: '9px',
        color: '#666',
        marginTop: '2px'
      }}>
        <span>
          {project.plannedStart ? new Date(project.plannedStart).toLocaleDateString('en-US', { month: 'short', day: 'numeric' }) : 'N/A'}
        </span>
        <span>
          {project.plannedEnd ? new Date(project.plannedEnd).toLocaleDateString('en-US', { month: 'short', day: 'numeric' }) : 'N/A'}
        </span>
      </div>
    </div>
  );
};

const ProjectsTable: React.FC<ProjectsTableProps> = ({
  projects,
  onProjectClick,
  searchTerm: externalSearchTerm,
  onSearchChange,
  projectNameFilter,
  onProjectNameFilterChange,
  assigneeFilter,
  onAssigneeFilterChange,
  chargerFilter,
  onChargerFilterChange,
  statusFilter,
  onStatusFilterChange,
  programFilter,
  onProgramFilterChange,
  onResetFilters,
  onTableFilterChange,
  tableFilters
}) => {
  const [internalSearchTerm, setInternalSearchTerm] = useState('');
  const searchTerm = externalSearchTerm !== undefined ? externalSearchTerm : internalSearchTerm;
  const setSearchTerm = onSearchChange || setInternalSearchTerm;
  // Get unique values for filters
  const uniqueAssignees = useMemo(() => {
    const assignees = new Set<string>();
    projects.forEach(project => {
      project.assignees.forEach(assignee => assignees.add(assignee));
    });
    return Array.from(assignees).sort();
  }, [projects]);

  const uniqueStatuses = useMemo(() => {
    const statuses = new Set<string>();
    projects.forEach(project => statuses.add(project.status));
    return Array.from(statuses).sort();
  }, [projects]);





  const getProgressColor = (progress: number) => {
    if (progress >= 80) return '#52c41a';
    if (progress >= 60) return '#faad14';
    if (progress >= 40) return '#1890ff';
    return '#ff4d4f';
  };

  const formatDate = (dateString: string) => {
    return new Date(dateString).toLocaleDateString('en-US', {
      month: 'short',
      day: 'numeric',
      year: 'numeric'
    });
  };

  const calculateProjectProgress = (project: ProjectData) => {
    const stages = Object.values(project.stages);
    const completedStages = stages.filter(stage => stage === 'completed').length;
    return Math.round((completedStages / stages.length) * 100);
  };

  const getProjectStartDate = (project: ProjectData) => {
    return new Date(project.plannedStart || project.actualStart || Date.now());
  };

  const getProjectEndDate = (project: ProjectData) => {
    return new Date(project.plannedEnd || project.actualEnd || Date.now() + 30 * 24 * 60 * 60 * 1000);
  };

  const tableData: TableProjectData[] = useMemo(() => {
    return projects.map(project => ({
      ...project,
      key: project.key
    }));
  }, [projects]);

  const columns = [
    {
      title: 'Project Name',
      dataIndex: 'stationName',
      key: 'stationName',
      width: 200,
      ellipsis: true,
      filters: projects.map(project => ({
        text: project.stationName,
        value: project.stationName
      })),
      filterSearch: true,
      render: (text: string, record: TableProjectData) => (
        <div style={{ cursor: 'pointer' }} onClick={() => onProjectClick(record)}>
          <Text strong style={{ fontSize: '13px', color: '#262626' }}>
            {text}
          </Text>
          <div style={{ marginTop: '2px' }}>
            <Text type="secondary" style={{ fontSize: '11px' }}>
              {record.stationName}
            </Text>
          </div>
        </div>
      )
    },
    {
      title: 'Assignee',
      dataIndex: 'assignees',
      key: 'assignees',
      width: 120,
      ellipsis: true,
      filters: Array.from(new Set(projects.flatMap(project => project.assignees || []))).map(assignee => ({
        text: assignee,
        value: assignee
      })),
      filterSearch: true,
      onFilter: (value: boolean | React.Key, record: TableProjectData) => {
        return record.assignees && record.assignees.includes(String(value));
      },
      render: (assignees: string[]) => (
        <Text style={{ fontSize: '12px' }}>
          {assignees?.length > 0 ? assignees[0] : 'Unassigned'}
        </Text>
      )
    },
    {
      title: 'Chargers',
      dataIndex: 'charger',
      key: 'charger',
      width: 100,
      ellipsis: true,
      filters: Array.from(new Set(projects.map(project => project.charger).filter(Boolean))).map(charger => ({
        text: charger,
        value: charger
      })),
      filterSearch: true,
      render: (charger: string) => (
        <div>
          <Text style={{ fontSize: '12px', fontWeight: '500' }}>
            {charger || 'N/A'}
          </Text>
          <div style={{ marginTop: '2px' }}>
            <Text type="secondary" style={{ fontSize: '10px' }}>
              Charger Type
            </Text>
          </div>
        </div>
      )
    },

    {
      title: 'Timeline',
      dataIndex: 'timeline',
      key: 'timeline',
      width: 400,
      ellipsis: true,
      render: (_: any, record: TableProjectData) => (
        <div style={{ height: '120px', overflow: 'hidden' }}>
          <ProjectGanttTimeline project={record} />
        </div>
      )
    },
    {
      title: 'LBE',
      dataIndex: 'lbeDate',
      key: 'lbeDate',
      width: 100,
      ellipsis: true,
      render: (_: any, record: TableProjectData) => (
        <div>
          <Text style={{ fontSize: '12px', fontWeight: '500' }}>
            {formatDate(record.lbeDate || '')}
          </Text>
          <div style={{ marginTop: '2px' }}>
            <Tag color="blue" style={{ fontSize: '10px', padding: '1px 6px' }}>
              LBE {record.lbeVersion || 1}
            </Tag>
          </div>
        </div>
      )
    }
  ];

  return (
    <Table
      dataSource={tableData}
      columns={columns}
      pagination={{
        pageSize: 10,
        showSizeChanger: true,
        showQuickJumper: true,
        showTotal: (total, range) => `${range[0]}-${range[1]} of ${total} projects`,
        style: { paddingRight: '16px' }
      }}
      scroll={{ x: 1000 }}
      size="small"
      style={{ 
        backgroundColor: 'white',
        borderRadius: '8px'
      }}
      onChange={(pagination, filters, sorter) => {
        if (onTableFilterChange) {
          onTableFilterChange(filters);
        }
      }}
    />
  );
};

export default ProjectsTable; 