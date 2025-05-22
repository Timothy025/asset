import React, { useRef, useEffect } from 'react';
import { format, addDays, addMonths, isBefore, isAfter, parseISO, startOfMonth, endOfMonth } from 'date-fns';
import { colors } from '../../styles/theme';

// Types copied from ProjectsList for prop typing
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
    plannedStart?: string;
    plannedEnd?: string;
    actualStart?: string;
    actualEnd?: string;
    lifecycleStatus: 'draft' | 'in-progress' | 'completed' | 'archived';
    archivedType?: 'on-hold' | 'deactivated';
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
    // Use the overall timeline range passed from parent
    const { minDate, maxDate } = overallTimelineRange;
    // Timeline logic copied from ProjectsList
    const getTimelineRange = () => {
        let minDate: Date | null = null;
        let maxDate: Date | null = null;
        projects.forEach(p => {
            if (p.plannedStart) {
                const d = parseISO(p.plannedStart);
                if (!minDate || isBefore(d, minDate)) minDate = d;
                if (!maxDate || isAfter(d, maxDate)) maxDate = d;
            }
            if (p.plannedEnd) {
                const d = parseISO(p.plannedEnd);
                if (!minDate || isBefore(d, minDate)) minDate = d;
                if (!maxDate || isAfter(d, maxDate)) maxDate = d;
            }
        });
        const today = new Date();
        if (!minDate || isBefore(today, minDate)) minDate = today;
        if (!maxDate || isAfter(today, maxDate)) maxDate = today;
        return { minDate, maxDate };
    };

    const timelineStart: Date | null = minDate;
    const timelineEnd: Date | null = maxDate;
    const totalDays = timelineStart && timelineEnd ? Math.max(1, Math.ceil((+timelineEnd - +timelineStart) / (1000 * 60 * 60 * 24)) + 1) : 1;
    const totalMonths = (timelineStart && timelineEnd)
        ? Math.max(1, ((timelineEnd as Date).getFullYear() - (timelineStart as Date).getFullYear()) * 12 + ((timelineEnd as Date).getMonth() - (timelineStart as Date).getMonth()) + 1)
        : 1;

    const getBarStyle = (start: string, end: string, mode: 'day' | 'month') => {
        // Use overallTimelineRange for timelineStart and timelineEnd
        if (!overallTimelineRange.minDate || !overallTimelineRange.maxDate) return { left: '0%', width: '0%' };
        const s = parseISO(start);
        const e = parseISO(end);
        if (mode === 'day') {
            const left = Math.max(0, Math.round((+s - +(overallTimelineRange.minDate as Date)) / (1000 * 60 * 60 * 24)));
            const right = Math.max(0, Math.round((+e - +(overallTimelineRange.minDate as Date)) / (1000 * 60 * 60 * 24)));
            const leftPct = (left / totalDays) * 100;
            const widthPct = ((right - left + 1) / totalDays) * 100;
            return { left: `${leftPct}%`, width: `${widthPct}%` };
        } else if (overallTimelineRange.minDate && overallTimelineRange.maxDate) {
            // month mode
            const left = (s.getFullYear() - (overallTimelineRange.minDate as Date).getFullYear()) * 12 + (s.getMonth() - (overallTimelineRange.minDate as Date).getMonth());
            const right = (e.getFullYear() - (overallTimelineRange.minDate as Date).getFullYear()) * 12 + (e.getMonth() - (overallTimelineRange.minDate as Date).getMonth());
            const leftPct = (left / totalMonths) * 100;
            const widthPct = ((right - left + 1) / totalMonths) * 100;
            return { left: `${leftPct}%`, width: `${widthPct}%` };
        } else {
            return { left: '0%', width: '0%' };
        }
    };

    const getActualBarColor = (project: ProjectData) => {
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
        // Always use today as end if actualEnd is not present
        const end = project.actualEnd ? project.actualEnd : format(new Date(), 'yyyy-MM-dd');
        return { start, end };
    };

    // Timeline header/subheader logic
    const gap = 8; // px (should match the gap used in renderTimelineLabels)
    const unitWidth = timelineMode === 'day' ? 48 : 64;
    const getTodayIndex = () => {
        // Use overallTimelineRange.minDate for calculation
        if (!overallTimelineRange.minDate) return 0;
        const today = new Date();
        if (timelineMode === 'day') {
            return Math.round((+today - +(overallTimelineRange.minDate as Date)) / (1000 * 60 * 60 * 24));
        } else {
            return (today.getFullYear() - (overallTimelineRange.minDate as Date).getFullYear()) * 12 + (today.getMonth() - (overallTimelineRange.minDate as Date).getMonth());
        }
    };
    const todayIndex = getTodayIndex();
    const todayLeft = todayIndex * (unitWidth + gap);
    // Separate offsets for line and label
    const lineOffset = timelineMode === 'day' ? 12 : 32; // center of cell
    const labelOffset = timelineMode === 'day' ? -6 : 28; // visually center label above line
    const timelineUnitCount = (() => {
        // Use overallTimelineRange for calculation
        if (!overallTimelineRange.minDate || !overallTimelineRange.maxDate) return 0;
        if (timelineMode === 'day') {
            return Math.round((+overallTimelineRange.maxDate - +overallTimelineRange.minDate) / (1000 * 60 * 60 * 24)) + 1;
        } else {
            return ((overallTimelineRange.maxDate as Date).getFullYear() - (overallTimelineRange.minDate as Date).getFullYear()) * 12 + ((overallTimelineRange.maxDate as Date).getMonth() - (overallTimelineRange.minDate as Date).getMonth()) + 1;
        }
    })();
    const timelineMinWidth = timelineUnitCount * unitWidth;

    // Timeline labels
    const renderTimelineLabels = () => {
        // Use overallTimelineRange for minDate and maxDate
        if (!overallTimelineRange.minDate || !overallTimelineRange.maxDate) return null;
        const gap = 8; // px
        if (timelineMode === 'day') {
            const labels = [];
            let d = overallTimelineRange.minDate;
            while (!isAfter(d, overallTimelineRange.maxDate)) {
                labels.push(
                    <div key={format(d, 'yyyy-MM-dd')} style={{ display: 'inline-block', minWidth: 48, textAlign: 'center', marginRight: gap }}>
                        {format(d, 'dd MMM')}
                    </div>
                );
                d = addDays(d, 1);
            }
            return <div style={{ display: 'flex' }}>{labels}</div>;
        } else {
            const labels = [];
            let d = startOfMonth(overallTimelineRange.minDate);
            while (!isAfter(d, overallTimelineRange.maxDate)) {
                labels.push(
                    <div key={format(d, 'yyyy-MM')} style={{ display: 'inline-block', minWidth: 64, textAlign: 'center', fontWeight: 500, marginRight: gap }}>
                        {format(d, 'MMM yyyy')}
                    </div>
                );
                d = addMonths(d, 1);
            }
            return <div style={{ display: 'flex' }}>{labels}</div>;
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
                        minWidth: timelineMinWidth,
                        width: '100%',
                        background: '#f5f5f5',
                        fontWeight: 600,
                        alignItems: 'center',
                        padding: '12px 24px',
                        boxSizing: 'border-box',
                        borderBottom: '1px solid #f0f0f0',
                    }}
                >
                    {program.name}
                </div>,
                ...program.projects.map((project) => (
                    <div key={project.key} className="timeline-row" style={{ minWidth: timelineMinWidth }}>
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
                        </div>
                    </div>
                ))
            ]).flat();
        } else {
            if (projects.length === 0) {
                return <div className="empty-state-row" style={{ textAlign: 'center', padding: '32px 0', color: '#888' }}>No projects found for the selected filters.</div>;
            }
            return projects.map((project) => (
                <div key={project.key} className="timeline-row" style={{ minWidth: timelineMinWidth }}>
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
                    </div>
                </div>
            ));
        }
    };

    useEffect(() => {
        if (timelineScrollRef.current) {
            // Center today in the visible area
            const container = timelineScrollRef.current;
            const todayCenter = todayLeft + lineOffset;
            const scrollTo = Math.max(0, todayCenter - container.clientWidth / 2);
            container.scrollLeft = scrollTo;
        }
    }, [todayLeft, lineOffset, timelineMode, timelineMinWidth]);

    return (
        <div ref={timelineScrollRef} style={{ flex: 1, overflowX: 'auto' }}>
            {/* Timeline header */}
            <div className="timeline-header" style={{ minWidth: timelineMinWidth }}>
                Timeline
            </div>
            {/* Timeline subheader */}
            <div className="timeline-subheader" style={{ minWidth: timelineMinWidth }}>
                {renderTimelineLabels()}
                {/* Today vertical line and label */}
                <span className="timeline-today-label" style={{ left: `calc(${todayLeft}px + ${labelOffset}px)` }}>Today</span>
                <div className="timeline-today-line" style={{ left: `calc(${todayLeft}px + ${lineOffset}px)` }} />
            </div>
            {/* Timeline rows */}
            <div style={{ width: '100%' }}>
                {renderTimelineRows()}
            </div>
        </div>
    );
};

export default TimelineTable; 