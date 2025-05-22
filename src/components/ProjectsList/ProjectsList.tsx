import React from 'react';
import { Select } from 'antd';
import { FontAwesomeIcon } from '@fortawesome/react-fontawesome';
import { faCaretDown, faCheck, faCheckDouble, faPlay, faHourglassStart } from '@fortawesome/free-solid-svg-icons';
import { colors } from '../../styles/theme';
import './ProjectsList.css';
import TimelineTable from './TimelineTable';

export type StatusType = 'on-track' | 'at-risk' | 'delayed' | 'na' | 'completed';
export type StageStatusType = 'completed' | 'in-progress' | 'not-started' | 'on-track' | 'delayed' | 'at-risk';

export interface ProjectData {
    key: string;
    stationName: string;
    status: StatusType;
    stages: {
        planning: StageStatusType;
        design: StageStatusType;
        procurement: StageStatusType;
        installation: StageStatusType;
        commissioning: StageStatusType;
    };
    plannedStart?: string; // ISO date string
    plannedEnd?: string;   // ISO date string
    actualStart?: string;  // ISO date string
    actualEnd?: string;    // ISO date string
    lifecycleStatus: 'draft' | 'in-progress' | 'completed' | 'archived';
    archivedType?: 'on-hold' | 'deactivated';
}

interface ProgramGroup {
    name: string;
    projects: ProjectData[];
}

interface ProjectsListProps {
    projects: ProjectData[];
    onStatusChange: (key: string, newStatus: StatusType, newArchivedType?: 'on-hold' | 'deactivated') => void;
    timelineMode: 'day' | 'month';
    setTimelineMode: (mode: 'day' | 'month') => void;
    overallTimelineRange: { minDate: Date | null; maxDate: Date | null; };
    programsData?: ProgramGroup[];
    groupByProgram?: boolean;
    hideStatusColumn?: boolean;
    statusOptions?: { value: string; label: string }[];
}

const ProjectsList: React.FC<ProjectsListProps> = ({ projects, onStatusChange, timelineMode, setTimelineMode, overallTimelineRange, programsData, groupByProgram, hideStatusColumn, statusOptions }) => {
    const getStatusStyles = (status: StatusType) => {
        const statusColors = colors.status[status];
        return {
            width: '100%',
            backgroundColor: statusColors.background,
            border: 'none',
            borderRadius: '100px',
            color: statusColors.text
        };
    };

    const getStageColor = (stage: StageStatusType) => {
        if (stage === 'not-started') {
            return '#D9D9D9';
        }
        if (stage === 'in-progress') {
            return colors.primary.main;
        }
        return colors.status[stage].primary;
    };

    const getStageIcon = (stage: StageStatusType) => {
        switch (stage) {
            case 'on-track':
                return <FontAwesomeIcon icon={faCheck} style={{ color: 'white', fontSize: '10px' }} />;
            case 'completed':
                return <FontAwesomeIcon icon={faCheckDouble} style={{ color: 'white', fontSize: '10px' }} />;
            case 'not-started':
                return <FontAwesomeIcon icon={faPlay} style={{ color: 'white', fontSize: '10px' }} />;
            case 'delayed':
                return <FontAwesomeIcon icon={faHourglassStart} style={{ color: 'white', fontSize: '10px' }} />;
            default:
                return null;
        }
    };

    // Helper to render fixed columns rows (including group rows)
    const renderFixedRows = () => {
        if (groupByProgram && programsData) {
            return programsData.map(program => [
                <div className="program-group-row" key={program.name}>
                    <div style={{ gridColumn: '1 / span 1' }}>{program.name}</div>
                    <div style={{ gridColumn: '2 / span 1', fontSize: 13 }}>
                        On Track: {program.projects.filter(p => p.status === 'on-track').length} &nbsp;|&nbsp; At Risk: {program.projects.filter(p => p.status === 'at-risk').length} &nbsp;|&nbsp; Delayed: {program.projects.filter(p => p.status === 'delayed').length} &nbsp;|&nbsp; NA: {program.projects.filter(p => p.status === 'na').length}
                    </div>
                    <div style={{ gridColumn: '3 / span 1' }}></div>
                </div>,
                ...program.projects.map((project) => (
                    <div key={project.key} className="project-row">
                        <div className="project-name">{project.stationName}</div>
                        <div className="project-stages">
                            <div className="stages-container">
                                {Object.entries(project.stages)
                                    .filter(([stageName]) => !(hideStatusColumn && stageName === 'commissioning'))
                                    .map(([stageName, stage]) => (
                                        <div key={stageName} className="stage-item">
                                            <div
                                                className="stage-circle"
                                                style={{ backgroundColor: getStageColor(stage) }}
                                            >
                                                {getStageIcon(stage)}
                                            </div>
                                        </div>
                                    ))}
                            </div>
                        </div>
                        {!hideStatusColumn && (
                            <div className="project-status">
                                {project.lifecycleStatus === 'archived' ? (
                                    <Select
                                        value={project.archivedType || 'on-hold'}
                                        onChange={(value) => onStatusChange(project.key, project.status, value as 'on-hold' | 'deactivated')}
                                        options={[
                                            { value: 'on-hold', label: 'On Hold' },
                                            { value: 'deactivated', label: 'Deactivated' },
                                        ]}
                                        style={{
                                            width: '100%',
                                            border: 'none',
                                            borderRadius: '100px',
                                            fontWeight: 500,
                                            background: project.archivedType === 'on-hold' ? '#FFF7E6' : '#F0F5FF',
                                            color: project.archivedType === 'on-hold' ? '#D48806' : '#2F54EB',
                                        }}
                                        dropdownStyle={{ backgroundColor: 'white', borderRadius: 12, zIndex: 2000 }}
                                        className={`status-select archived-status-select ${project.archivedType}`}
                                        data-status={project.archivedType}
                                        suffixIcon={<FontAwesomeIcon icon={faCaretDown} style={{ color: project.archivedType === 'on-hold' ? '#956400' : '#878787' }} />}
                                        getPopupContainer={trigger => document.body}
                                        dropdownMatchSelectWidth={false}
                                    />
                                ) : (
                                    <Select
                                        value={project.status}
                                        onChange={(value) => onStatusChange(project.key, value as StatusType)}
                                        options={statusOptions?.length ? statusOptions : []}
                                        style={getStatusStyles(project.status)}
                                        suffixIcon={<FontAwesomeIcon icon={faCaretDown} style={{ color: colors.status[project.status].text }} />}
                                        dropdownStyle={{ backgroundColor: 'white', borderRadius: 12 }}
                                        className="status-select"
                                        data-status={project.status}
                                    />
                                )}
                            </div>
                        )}
                    </div>
                ))
            ]).flat();
        } else {
            return projects.map((project) => (
                <div key={project.key} className="project-row">
                    <div className="project-name">{project.stationName}</div>
                    <div className="project-stages">
                        <div className="stages-container">
                            {Object.entries(project.stages)
                                .filter(([stageName]) => !(hideStatusColumn && stageName === 'commissioning'))
                                .map(([stageName, stage]) => (
                                    <div key={stageName} className="stage-item">
                                        <div
                                            className="stage-circle"
                                            style={{ backgroundColor: getStageColor(stage) }}
                                        >
                                            {getStageIcon(stage)}
                                        </div>
                                    </div>
                                ))}
                        </div>
                    </div>
                    {!hideStatusColumn && (
                        <div className="project-status">
                            {project.lifecycleStatus === 'archived' ? (
                                <Select
                                    value={project.archivedType || 'on-hold'}
                                    onChange={(value) => onStatusChange(project.key, project.status, value as 'on-hold' | 'deactivated')}
                                    options={[
                                        { value: 'on-hold', label: 'On Hold' },
                                        { value: 'deactivated', label: 'Deactivated' },
                                    ]}
                                    style={{
                                        width: '100%',
                                        border: 'none',
                                        borderRadius: '100px',
                                        fontWeight: 500,
                                        background: project.archivedType === 'on-hold' ? '#FFF7E6' : '#F0F5FF',
                                        color: project.archivedType === 'on-hold' ? '#D48806' : '#2F54EB',
                                    }}
                                    dropdownStyle={{ backgroundColor: 'white', borderRadius: 12, zIndex: 2000 }}
                                    className={`status-select archived-status-select ${project.archivedType}`}
                                    data-status={project.archivedType}
                                    suffixIcon={<FontAwesomeIcon icon={faCaretDown} style={{ color: project.archivedType === 'on-hold' ? '#956400' : '#878787' }} />}
                                    getPopupContainer={trigger => document.body}
                                    dropdownMatchSelectWidth={false}
                                />
                            ) : (
                                <Select
                                    value={project.status}
                                    onChange={(value) => onStatusChange(project.key, value as StatusType)}
                                    options={statusOptions?.length ? statusOptions : []}
                                    style={getStatusStyles(project.status)}
                                    suffixIcon={<FontAwesomeIcon icon={faCaretDown} style={{ color: colors.status[project.status].text }} />}
                                    dropdownStyle={{ backgroundColor: 'white', borderRadius: 12 }}
                                    className="status-select"
                                    data-status={project.status}
                                />
                            )}
                        </div>
                    )}
                </div>
            ));
        }
    };

    return (
        <div className="projects-list" style={{ display: 'flex', width: '100%' }}>
            {/* Fixed columns section */}
            <div className="projects-list-fixed" style={{ flex: '0 0 820px', minWidth: 0 }}>
                {/* Header row */}
                <div className="projects-list-header">
                    <div className="project-name">Project Name</div>
                    <div className="project-stages">Stages</div>
                    {!hideStatusColumn && <div className="project-status">Status</div>}
                </div>
                {/* Subheader row */}
                <div className="projects-list-subheader">
                    <div className="project-name"></div>
                    <div className="project-stages">
                        <div className="stages-container">
                            {Object.keys(projects[0]?.stages || {})
                                .filter(stageName => !(hideStatusColumn && stageName === 'commissioning'))
                                .map((stageName) => (
                                    <div key={stageName} className="stage-item">
                                        <span className="stage-label">{stageName}</span>
                                    </div>
                                ))}
                        </div>
                    </div>
                    {!hideStatusColumn && <div className="project-status"></div>}
                </div>
                <div className="projects-list-body">
                    {renderFixedRows()}
                </div>
            </div>
            {/* Timeline section */}
            <TimelineTable
                projects={projects}
                timelineMode={timelineMode}
                setTimelineMode={setTimelineMode}
                overallTimelineRange={overallTimelineRange}
                programsData={programsData}
                groupByProgram={groupByProgram}
            />
        </div>
    );
};

export default ProjectsList; 