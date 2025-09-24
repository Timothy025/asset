import React, { useRef, useEffect, useState } from 'react';
import { format, addDays, addMonths, isAfter, parseISO, startOfMonth } from 'date-fns';
import { colors } from '../../styles/theme';

// Types copied from ProjectsList for prop typing
export type StatusType = 'on-track' | 'at-risk' | 'delayed' | 'na' | 'completed';
export type StageStatusType = 'completed' | 'in-progress' | 'not-started' | 'on-track' | 'delayed' | 'at-risk';

export interface ProjectData {
    key: string;
    stationName: string;
    status: StatusType;
    stages: {
        'executive-project': StageStatusType;
        'permitting': StageStatusType;
        'installation-planning': StageStatusType;
        'in-installation': StageStatusType;
        'operational': StageStatusType;
    };
    plannedStart?: string;
    plannedEnd?: string;
    actualStart?: string;
    actualEnd?: string;
    lifecycleStatus: 'draft' | 'in-progress' | 'completed' | 'archived';
    archivedType?: 'on-hold' | 'deactivated';
    fcDate?: string;
    fcVersion?: number;
}

interface TimelineTableProps {
    projects: ProjectData[];
    timelineMode: 'day' | 'month';
    setTimelineMode: (mode: 'day' | 'month') => void;
    overallTimelineRange: { minDate: Date | null; maxDate: Date | null; };
    programsData?: { name: string; projects: ProjectData[] }[];
    groupByProgram?: boolean;
}

const TimelineTable: React.FC<TimelineTableProps> = ({ projects, timelineMode, setTimelineMode, overallTimelineRange, programsData, groupByProgram }) => {
    const timelineScrollRef = useRef<HTMLDivElement>(null);
    const subheaderRef = useRef<HTMLDivElement>(null);
    const [subheaderWidth, setSubheaderWidth] = useState<number | undefined>(undefined);
    // Use the overall timeline range passed from parent
    // const { minDate, maxDate } = overallTimelineRange;



    const getBarStyle = (start: string, end: string, mode: 'day' | 'month') => {
        if (!overallTimelineRange.minDate || !overallTimelineRange.maxDate) return { left: '0%', width: '0%' };
        const s = parseISO(start);
        const e = parseISO(end);
        const gapPx = 8;
        let cellWidth = mode === 'day' ? 48 : 64;
        let left, right;
        if (mode === 'day') {
            left = Math.max(0, Math.round((+s - +(overallTimelineRange.minDate as Date)) / (1000 * 60 * 60 * 24)));
            right = Math.max(0, Math.round((+e - +(overallTimelineRange.minDate as Date)) / (1000 * 60 * 60 * 24)));
        } else {
            left = (s.getFullYear() - (overallTimelineRange.minDate as Date).getFullYear()) * 12 + (s.getMonth() - (overallTimelineRange.minDate as Date).getMonth());
            right = (e.getFullYear() - (overallTimelineRange.minDate as Date).getFullYear()) * 12 + (e.getMonth() - (overallTimelineRange.minDate as Date).getMonth());
        }
        // Align to center of cell
        const leftPx = left * (cellWidth + gapPx) + cellWidth / 2;
        const rightPx = right * (cellWidth + gapPx) + cellWidth / 2;
        const barLeft = leftPx;
        const barWidth = Math.max(0, rightPx - leftPx);
        return { left: `${barLeft}px`, width: `${barWidth}px` };
    };

    const getActualBarColor = (project: ProjectData) => {
        // Completed projects should be blue
        if (project.lifecycleStatus === 'completed') {
            return colors.status.completed.primary;
        }
        // In-progress: no actualEnd, has plannedStart and plannedEnd
        if (project.plannedStart && project.plannedEnd && project.actualStart) {
            const plannedStart = parseISO(project.plannedStart);
            const plannedEnd = parseISO(project.plannedEnd);
            const today = new Date();
            const totalDuration = +plannedEnd - +plannedStart;
            const elapsed = +today - +plannedStart;
            if (today > plannedEnd) {
                // Overdue
                return colors.status.delayed.primary;
            } else if (elapsed / totalDuration > 0.9) {
                // Last 10% of duration
                return colors.status['at-risk'].primary;
            } else {
                // More than 10% duration left
                return colors.status['on-track'].primary;
            }
        }
        // Not started or NA
        return colors.status.na.primary;
    };

    const getActualBarDates = (project: ProjectData) => {
        const start = project.actualStart || project.plannedStart;
        let end;
        if (project.lifecycleStatus === 'completed' && project.actualEnd) {
            end = project.actualEnd;
        } else {
            // In-progress or not completed: bar ends at today
            end = format(new Date(), 'yyyy-MM-dd');
        }
        return { start, end };
    };

    // Timeline header/subheader logic
    const gap = 8; // px (should match the gap used in renderTimelineLabels)
    const unitWidth = timelineMode === 'day' ? 48 : 64;
    const timelineUnitCount = (() => {
        // Use overallTimelineRange for calculation
        if (!overallTimelineRange.minDate || !overallTimelineRange.maxDate) return 0;
        if (timelineMode === 'day') {
            return Math.round((+overallTimelineRange.maxDate - +overallTimelineRange.minDate) / (1000 * 60 * 60 * 24)) + 1;
        } else {
            return ((overallTimelineRange.maxDate as Date).getFullYear() - (overallTimelineRange.minDate as Date).getFullYear()) * 12 + ((overallTimelineRange.maxDate as Date).getMonth() - (overallTimelineRange.minDate as Date).getMonth()) + 1;
        }
    })();
    const getTodayIndex = () => {
        if (!overallTimelineRange.minDate || !overallTimelineRange.maxDate) return null;
        const today = new Date();
        let idx;
        if (timelineMode === 'day') {
            idx = Math.round((+today - +(overallTimelineRange.minDate as Date)) / (1000 * 60 * 60 * 24));
        } else {
            idx = (today.getFullYear() - (overallTimelineRange.minDate as Date).getFullYear()) * 12 + 1 + (today.getMonth() - (overallTimelineRange.minDate as Date).getMonth());
        }
        // Clamp to [0, timelineUnitCount-1]
        if (idx < 0 || idx >= timelineUnitCount) return null;
        return idx;
    };
    const todayIndex = getTodayIndex();
    const todayLeft = todayIndex !== null ? todayIndex * (unitWidth + gap) : null;
    // Separate offsets for line and label
    const lineOffset = timelineMode === 'day' ? 12 : 0; // center of cell
    const labelOffset = timelineMode === 'day' ? -6 : -18; // visually center label above line
    const timelineMinWidth = timelineUnitCount * unitWidth;

    // Timeline labels
    const renderTimelineLabels = () => {
        // Use overallTimelineRange for minDate and maxDate
        if (!overallTimelineRange.minDate || !overallTimelineRange.maxDate) return null;
        const gap = 4; // px - reduced gap
        if (timelineMode === 'day') {
            const labels = [];
            let d = overallTimelineRange.minDate;
            let count = 0;
            while (!isAfter(d, overallTimelineRange.maxDate) && count < 5) { // Limit to 5 labels
                labels.push(
                    <div key={format(d, 'yyyy-MM-dd')} style={{
                        display: 'inline-block',
                        minWidth: 32,
                        textAlign: 'center',
                        marginRight: gap,
                        fontSize: '9px'
                    }}>
                        {format(d, 'dd MMM')}
                    </div>
                );
                d = addDays(d, 1);
                count++;
            }
            return <div style={{ display: 'flex', overflow: 'hidden' }}>{labels}</div>;
        } else {
            const labels = [];
            let d = startOfMonth(overallTimelineRange.minDate);
            let count = 0;
            while (!isAfter(d, overallTimelineRange.maxDate) && count < 3) { // Limit to 3 labels
                labels.push(
                    <div key={format(d, 'yyyy-MM')} style={{
                        display: 'inline-block',
                        minWidth: 48,
                        textAlign: 'center',
                        fontWeight: 500,
                        marginRight: gap,
                        fontSize: '9px'
                    }}>
                        {format(d, 'MMM yyyy')}
                    </div>
                );
                d = addMonths(d, 1);
                count++;
            }
            return <div style={{ display: 'flex', overflow: 'hidden' }}>{labels}</div>;
        }
    };

    // Helper to render timeline rows (including group rows)
    const renderTimelineRows = () => {
        if (groupByProgram && programsData) {
            if (programsData.length === 0) {
                return <div className="empty-state-row" style={{ textAlign: 'center', padding: '32px 0', color: '#888' }}>No projects found for the selected filters.</div>;
            }
            return programsData.map(program => [
                <div
                    className="program-group-row timeline-group-row"
                    key={program.name}
                    style={{
                        width: '200px',
                        background: '#f5f5f5',
                        fontWeight: 600,
                        alignItems: 'center',
                        padding: '8px',
                        boxSizing: 'border-box',
                        borderBottom: '1px solid #f0f0f0',
                        fontSize: '11px'
                    }}
                >
                    {program.name}
                </div>,
                ...program.projects.map((project) => (
                    <div key={project.key} className="timeline-row" style={{ width: '200px', height: '56px' }}>
                        <div style={{ position: 'relative', width: '100%', height: '100%' }}>
                            {/* Today vertical line */}
                            <div style={{
                                position: 'absolute',
                                top: 0,
                                left: `calc(${todayLeft}px + ${lineOffset}px)`,
                                height: '100%',
                                width: '40px',
                                borderLeft: '2px dashed #bfbfbf',
                                zIndex: 2,
                                pointerEvents: 'none',
                                transform: 'translateX(-50%)',
                            }} />
                            {/* For draft projects, only show baseline bar centered */}
                            {project.lifecycleStatus === 'draft' ? (
                                // Draft projects: only baseline bar, centered
                                project.plannedStart && project.plannedEnd && (
                                    <div
                                        className="timeline-bar planned-bar"
                                        style={{
                                            position: 'absolute',
                                            top: 12, // Centered since no actual bar
                                            height: 8,
                                            background: colors.status.na.primary,
                                            borderRadius: 6,
                                            opacity: 0.8, // More opaque for draft projects
                                            ...getBarStyle(project.plannedStart, project.plannedEnd, timelineMode),
                                        }}
                                    />
                                )
                            ) : (
                                // Non-draft projects: show both actual and planned bars
                                <>
                                    {/* Actuals bar (top) */}
                                    {project.actualStart && (() => {
                                        const { start, end } = getActualBarDates(project);
                                        if (start && end) {
                                            return (
                                                <div
                                                    className="timeline-bar actual-bar"
                                                    style={{
                                                        position: 'absolute',
                                                        top: 4,
                                                        height: 8,
                                                        background: getActualBarColor(project),
                                                        borderRadius: 6,
                                                        ...getBarStyle(start, end, timelineMode),
                                                    }}
                                                />
                                            );
                                        }
                                        return null;
                                    })()}
                                    {/* Planned bar (bottom) */}
                                    {project.plannedStart && project.plannedEnd && (
                                        <div
                                            className="timeline-bar planned-bar"
                                            style={{
                                                position: 'absolute',
                                                top: 20,
                                                height: 8,
                                                background: colors.status.na.primary,
                                                borderRadius: 6,
                                                opacity: 0.4,
                                                ...getBarStyle(project.plannedStart, project.plannedEnd, timelineMode),
                                            }}
                                        />
                                    )}
                                </>
                            )}
                        </div>
                    </div>
                ))
            ]).flat();
        } else {
            if (projects.length === 0) {
                return <div className="empty-state-row" style={{ textAlign: 'center', padding: '32px 0', color: '#888' }}>No projects found for the selected filters.</div>;
            }
            return projects.map((project) => (
                <div key={project.key} className="timeline-row" style={{ width: '200px', height: '56px' }}>
                    <div style={{ position: 'relative', width: '100%', height: '100%' }}>
                        {/* Today vertical line */}
                        <div style={{
                            position: 'absolute',
                            top: 0,
                            left: `calc(${todayLeft}px + ${lineOffset}px)`,
                            height: '100%',
                            width: '40px',
                            borderLeft: '2px dashed #bfbfbf',
                            zIndex: 2,
                            pointerEvents: 'none',
                            transform: 'translateX(-50%)',
                        }} />
                        {/* For draft projects, only show baseline bar centered */}
                        {project.lifecycleStatus === 'draft' ? (
                            // Draft projects: only baseline bar, centered
                            project.plannedStart && project.plannedEnd && (
                                <div
                                    className="timeline-bar planned-bar"
                                    style={{
                                        position: 'absolute',
                                        top: 12, // Centered since no actual bar
                                        height: 8,
                                        background: colors.status.na.primary,
                                        borderRadius: 6,
                                        opacity: 0.8, // More opaque for draft projects
                                        ...getBarStyle(project.plannedStart, project.plannedEnd, timelineMode),
                                    }}
                                />
                            )
                        ) : (
                            // Non-draft projects: show both actual and planned bars
                            <>
                                {/* Actuals bar (top) */}
                                {project.actualStart && (() => {
                                    const { start, end } = getActualBarDates(project);
                                    if (start && end) {
                                        return (
                                            <div
                                                className="timeline-bar actual-bar"
                                                style={{
                                                    position: 'absolute',
                                                    top: 4,
                                                    height: 8,
                                                    background: getActualBarColor(project),
                                                    borderRadius: 6,
                                                    ...getBarStyle(start, end, timelineMode),
                                                }}
                                            />
                                        );
                                    }
                                    return null;
                                })()}
                                {/* Planned bar (bottom) */}
                                {project.plannedStart && project.plannedEnd && (
                                    <div
                                        className="timeline-bar planned-bar"
                                        style={{
                                            position: 'absolute',
                                            top: 20,
                                            height: 8,
                                            background: colors.status.na.primary,
                                            borderRadius: 6,
                                            opacity: 0.4,
                                            ...getBarStyle(project.plannedStart, project.plannedEnd, timelineMode),
                                        }}
                                    />
                                )}
                            </>
                        )}
                    </div>
                </div>
            ));
        }
    };

    useEffect(() => {
        if (timelineScrollRef.current && todayLeft !== null) {
            // Center today in the visible area
            const container = timelineScrollRef.current;
            const todayCenter = todayLeft + lineOffset;
            const scrollTo = Math.max(0, todayCenter - container.clientWidth / 2);
            container.scrollLeft = scrollTo;
        }
    }, [todayLeft, lineOffset, timelineMode, timelineMinWidth]);

    // Measure subheader width after render
    useEffect(() => {
        if (subheaderRef.current) {
            setSubheaderWidth(subheaderRef.current.offsetWidth);
        }
    }, [timelineMode, overallTimelineRange, projects, programsData, groupByProgram]);

    return (
        <div ref={timelineScrollRef} style={{
            flex: '0 0 200px',
            overflowX: 'auto',
            width: '200px',
            borderLeft: '1px solid #f0f0f0',
            backgroundColor: '#fafafa'
        }}>
            {/* Timeline header */}
            <div className="timeline-header" style={{
                width: '200px',
                padding: '12px 8px',
                backgroundColor: '#fafafa',
                borderBottom: '1px solid #f0f0f0',
                fontWeight: 600,
                fontSize: '13px',
                color: '#262626'
            }}>
                Timeline
            </div>
            {/* Timeline subheader */}
            <div
                className="timeline-subheader"
                ref={subheaderRef}
                style={{
                    width: '200px',
                    padding: '8px',
                    backgroundColor: '#fafafa',
                    borderBottom: '1px solid #f0f0f0',
                    fontSize: '10px',
                    color: '#666'
                }}
            >
                {renderTimelineLabels()}
                {/* Today vertical line and label */}
                {todayIndex !== null && todayLeft !== null && (
                    <>
                        <span className="timeline-today-label" style={{ left: `calc(${todayLeft}px + ${labelOffset}px)` }}>Today</span>
                        <div className="timeline-today-line" style={{ left: `calc(${todayLeft}px + ${lineOffset}px)` }} />
                    </>
                )}
            </div>
            {/* Timeline rows */}
            <div style={{ width: '200px' }}>
                {renderTimelineRows()}
            </div>
        </div>
    );
};

export default TimelineTable; 