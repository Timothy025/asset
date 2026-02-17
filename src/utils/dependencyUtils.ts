import dayjs from 'dayjs';

/**
 * Dependency types:
 * FS (Finish-to-Start): Task B cannot start until Task A finishes
 * SS (Start-to-Start): Task B cannot start until Task A starts
 * FF (Finish-to-Finish): Task B cannot finish until Task A finishes
 * SF (Start-to-Finish): Task B cannot finish until Task A starts
 */

export interface Dependency {
    targetId?: string;
    taskId?: string; // Backward compatibility with legacy dependency shape
    type: 'FS' | 'SS' | 'FF' | 'SF';
    lag?: number; // lag in days (can be negative for lead time)
    lagTime?: number; // legacy lag field
    leadTime?: number; // legacy lead field
    leadLagUnit?: 'days' | 'hours' | 'weeks' | 'months';
}

export interface ChecklistDates {
    id: string;
    startDate: string; // ISO format YYYY-MM-DD
    endDate: string;   // ISO format YYYY-MM-DD
    dependencies?: Dependency[];
}

export interface DependencyImpact {
    checklistId: string;
    checklistTitle: string;
    currentStartDate: string;
    currentEndDate: string;
    revisedStartDate: string;
    revisedEndDate: string;
    reason: string; // Why this checklist is affected
}

export interface ProjectDateImpact {
    currentEndDate: string;
    revisedEndDate: string;
    isAffected: boolean;
}

function getDependencyTargetId(dependency: Dependency): string | undefined {
    return dependency.targetId || dependency.taskId;
}

function getDependencyLagInDays(dependency: Dependency): number {
    if (typeof dependency.lag === 'number') {
        return dependency.lag;
    }

    const leadLagUnit = dependency.leadLagUnit || 'days';
    const unitMultiplier = leadLagUnit === 'weeks'
        ? 7
        : leadLagUnit === 'months'
            ? 30
            : leadLagUnit === 'hours'
                ? 1 / 24
                : 1;
    const lagTime = typeof dependency.lagTime === 'number' ? dependency.lagTime : 0;
    const leadTime = typeof dependency.leadTime === 'number' ? dependency.leadTime : 0;

    return Math.round((lagTime - leadTime) * unitMultiplier);
}

/**
 * Validates that start date is not greater than end date
 */
export function validateDateRange(startDate: string, endDate: string): boolean {
    const start = dayjs(startDate);
    const end = dayjs(endDate);
    return start.isBefore(end) || start.isSame(end);
}

/**
 * Calculate the revised dates for a dependent checklist based on dependency type
 */
export function calculateDependentDates(
    sourceChecklist: ChecklistDates,
    dependency: Dependency,
    currentStartDate: string,
    currentEndDate: string
): { startDate: string; endDate: string } {
    const lag = getDependencyLagInDays(dependency);
    const duration = dayjs(currentEndDate).diff(dayjs(currentStartDate), 'day');

    switch (dependency.type) {
        case 'FS': // Finish-to-Start: dependent starts after source finishes
            const newStart = dayjs(sourceChecklist.endDate).add(lag, 'day');
            return {
                startDate: newStart.format('YYYY-MM-DD'),
                endDate: newStart.add(duration, 'day').format('YYYY-MM-DD')
            };

        case 'SS': // Start-to-Start: dependent starts when source starts
            const ssStart = dayjs(sourceChecklist.startDate).add(lag, 'day');
            return {
                startDate: ssStart.format('YYYY-MM-DD'),
                endDate: ssStart.add(duration, 'day').format('YYYY-MM-DD')
            };

        case 'FF': // Finish-to-Finish: dependent finishes when source finishes
            const ffEnd = dayjs(sourceChecklist.endDate).add(lag, 'day');
            return {
                startDate: ffEnd.subtract(duration, 'day').format('YYYY-MM-DD'),
                endDate: ffEnd.format('YYYY-MM-DD')
            };

        case 'SF': // Start-to-Finish: dependent finishes when source starts
            const sfEnd = dayjs(sourceChecklist.startDate).add(lag, 'day');
            return {
                startDate: sfEnd.subtract(duration, 'day').format('YYYY-MM-DD'),
                endDate: sfEnd.format('YYYY-MM-DD')
            };

        default:
            return { startDate: currentStartDate, endDate: currentEndDate };
    }
}

/**
 * Find all checklists that depend on the given checklist
 */
export function findDependentChecklists(
    changedChecklistId: string,
    allChecklists: ChecklistDates[]
): string[] {
    const dependents: string[] = [];

    for (const checklist of allChecklists) {
        if (checklist.dependencies && checklist.dependencies.length > 0) {
            const hasDependency = checklist.dependencies.some(
                dep => getDependencyTargetId(dep) === changedChecklistId
            );
            if (hasDependency) {
                dependents.push(checklist.id);
            }
        }
    }

    return dependents;
}

/**
 * Recursively find all checklists in the dependency chain
 */
export function findDependencyChain(
    checklistId: string,
    allChecklists: ChecklistDates[],
    visited: Set<string> = new Set()
): string[] {
    if (visited.has(checklistId)) {
        return []; // Avoid circular dependencies
    }

    visited.add(checklistId);
    const directDependents = findDependentChecklists(checklistId, allChecklists);
    const chain: string[] = [...directDependents];

    // Recursively find dependents of dependents
    for (const dependentId of directDependents) {
        const subChain = findDependencyChain(dependentId, allChecklists, visited);
        chain.push(...subChain);
    }

    return Array.from(new Set(chain)); // Remove duplicates
}

/**
 * Analyze the impact of changing a checklist's dates
 */
export function analyzeDependencyImpact(
    changedChecklistId: string,
    newStartDate: string,
    newEndDate: string,
    allChecklists: ChecklistDates[],
    checklistTitles: Map<string, string>
): DependencyImpact[] {
    const impacts: DependencyImpact[] = [];
    const changedChecklist = allChecklists.find(c => c.id === changedChecklistId);

    if (!changedChecklist) {
        return impacts;
    }

    // Update the changed checklist with new dates
    const updatedChecklist = {
        ...changedChecklist,
        startDate: newStartDate,
        endDate: newEndDate
    };

    // Find all checklists in the dependency chain
    const affectedIds = findDependencyChain(changedChecklistId, allChecklists);

    // Calculate revised dates for each affected checklist
    const revisedChecklists = new Map<string, ChecklistDates>();
    revisedChecklists.set(changedChecklistId, updatedChecklist);

    for (const affectedId of affectedIds) {
        const affectedChecklist = allChecklists.find(c => c.id === affectedId);
        if (!affectedChecklist || !affectedChecklist.dependencies) {
            continue;
        }

        // Find the dependency that links to the changed checklist (or its dependents)
        for (const dep of affectedChecklist.dependencies) {
            const dependencyTargetId = getDependencyTargetId(dep);
            const sourceChecklist = dependencyTargetId
                ? (revisedChecklists.get(dependencyTargetId) ||
                    allChecklists.find(c => c.id === dependencyTargetId))
                : undefined;

            if (
                sourceChecklist &&
                dependencyTargetId &&
                (dependencyTargetId === changedChecklistId || affectedIds.includes(dependencyTargetId))
            ) {
                const revisedDates = calculateDependentDates(
                    sourceChecklist,
                    dep,
                    affectedChecklist.startDate,
                    affectedChecklist.endDate
                );

                const isDateChanged = !dayjs(revisedDates.startDate).isSame(dayjs(affectedChecklist.startDate), 'day') ||
                    !dayjs(revisedDates.endDate).isSame(dayjs(affectedChecklist.endDate), 'day');

                if (!isDateChanged) {
                    break;
                }

                const impact: DependencyImpact = {
                    checklistId: affectedId,
                    checklistTitle: checklistTitles.get(affectedId) || affectedId,
                    currentStartDate: affectedChecklist.startDate,
                    currentEndDate: affectedChecklist.endDate,
                    revisedStartDate: revisedDates.startDate,
                    revisedEndDate: revisedDates.endDate,
                    reason: `Depends on "${checklistTitles.get(dependencyTargetId) || dependencyTargetId}" (${dep.type})`
                };

                impacts.push(impact);

                // Store the revised checklist for cascading dependencies
                revisedChecklists.set(affectedId, {
                    ...affectedChecklist,
                    startDate: revisedDates.startDate,
                    endDate: revisedDates.endDate
                });

                break; // Only process the first matching dependency
            }
        }
    }

    return impacts;
}

/**
 * Calculate the project end date based on all checklist dates
 */
export function calculateProjectEndDate(
    checklists: ChecklistDates[],
    impacts: DependencyImpact[]
): string {
    let latestEndDate = '';

    // Consider all checklists with their revised dates if impacted
    const impactMap = new Map(impacts.map(i => [i.checklistId, i.revisedEndDate]));

    for (const checklist of checklists) {
        const endDate = impactMap.get(checklist.id) || checklist.endDate;

        if (!latestEndDate || dayjs(endDate).isAfter(dayjs(latestEndDate))) {
            latestEndDate = endDate;
        }
    }

    return latestEndDate;
}

/**
 * Analyze if project end date will be affected by checklist date changes
 */
export function analyzeProjectDateImpact(
    currentProjectEndDate: string,
    changedChecklistId: string,
    newStartDate: string,
    newEndDate: string,
    allChecklists: ChecklistDates[],
    checklistTitles: Map<string, string>
): ProjectDateImpact {
    const impacts = analyzeDependencyImpact(
        changedChecklistId,
        newStartDate,
        newEndDate,
        allChecklists,
        checklistTitles
    );

    const revisedProjectEndDate = calculateProjectEndDate(
        allChecklists.map(c =>
            c.id === changedChecklistId
                ? { ...c, startDate: newStartDate, endDate: newEndDate }
                : c
        ),
        impacts
    );

    const normalizedRevisedEndDate = revisedProjectEndDate || currentProjectEndDate;
    const isAffected = !dayjs(normalizedRevisedEndDate).isSame(dayjs(currentProjectEndDate), 'day');

    return {
        currentEndDate: currentProjectEndDate,
        revisedEndDate: normalizedRevisedEndDate,
        isAffected
    };
}

/**
 * Calculate stage start and end dates based on checklists in that stage
 */
export function calculateStageDates(
    stageChecklists: ChecklistDates[]
): { startDate: string; endDate: string } | null {
    if (stageChecklists.length === 0) {
        return null;
    }

    let earliestStart = stageChecklists[0].startDate;
    let latestEnd = stageChecklists[0].endDate;

    for (const checklist of stageChecklists) {
        if (dayjs(checklist.startDate).isBefore(dayjs(earliestStart))) {
            earliestStart = checklist.startDate;
        }
        if (dayjs(checklist.endDate).isAfter(dayjs(latestEnd))) {
            latestEnd = checklist.endDate;
        }
    }

    return {
        startDate: earliestStart,
        endDate: latestEnd
    };
}
