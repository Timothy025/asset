import React, { useState, useEffect, useMemo, useCallback } from 'react';
import {
    Button,
    Input,
    Tooltip,
    Tag,
    Collapse,
    Popconfirm,
    Card,
    Typography,
    Popover,
    Dropdown,
    message,
    Alert,
    Select
} from 'antd';
import { FontAwesomeIcon } from '@fortawesome/react-fontawesome';
import {
    faCaretDown,
    faGripVertical,
    faFlag,
    faTrash,
    faClone,
    faEllipsisVertical
} from '@fortawesome/free-solid-svg-icons';
import {
    useSortable,
    SortableContext,
    verticalListSortingStrategy
} from '@dnd-kit/sortable';
import { CSS } from '@dnd-kit/utilities';
import { SubStage, ChecklistItem, MilestoneItem, AVAILABLE_USERS } from './TemplateBuilderPage';
import NumberInput from '../../components/NumberInput';
import DependencyPopoverContent from '../../components/DependencyPopoverContent';

const { Text } = Typography;
const PARTNER_OPTIONS = ['DSO', 'Contractor', 'Sub Contractor', 'Spare'];

const SortableTaskItem = React.memo(function SortableTaskItem({
    stageId,
    subStageId,
    item,
    editMode,
    renderChecklistItem
}: {
    stageId: string
    subStageId: string
    item: ChecklistItem
    editMode: boolean
    renderChecklistItem: (stageId: string, subStageId: string, item: ChecklistItem, editMode: boolean) => React.ReactNode
}) {
    const {
        attributes,
        listeners,
        setNodeRef,
        transform,
        transition,
        isDragging
    } = useSortable({
        id: `${stageId}-checklist-${subStageId}-item-${item.id}`,
    });

    const style = {
        transform: CSS.Transform.toString(transform),
        transition,
        opacity: isDragging ? 0.5 : 1,
    };

    return (
        <div ref={setNodeRef} style={style} {...attributes}>
            <div className="checklist-task-item" style={{ position: 'relative' }}>
                {editMode && (
                    <div
                        {...listeners}
                        style={{
                            cursor: 'grab',
                            position: 'absolute',
                            left: '4px',
                            top: '50%',
                            transform: 'translateY(-50%)',
                            padding: '4px',
                            color: '#999',
                            zIndex: 1
                        }}
                    >
                        <FontAwesomeIcon icon={faGripVertical} style={{ fontSize: '12px' }} />
                    </div>
                )}
                <div style={{ marginLeft: editMode ? '24px' : '0' }}>
                    {renderChecklistItem(stageId, subStageId, item, editMode)}
                </div>
            </div>
        </div>
    );
});

interface SortableChecklistItemProps {
    stageId: string;
    subStage: SubStage;
    onUpdateSubStage: (stageId: string, subStageId: string, updates: Partial<SubStage>) => void;
    onAddChecklistItem: (stageId: string, subStageId: string) => void;
    onDeleteSubStage: (stageId: string, subStageId: string) => void;
    onDuplicateSubStage: (stageId: string, subStage: SubStage) => void;
    renderChecklistItem: (stageId: string, subStageId: string, item: ChecklistItem, editMode: boolean) => React.ReactNode;
    isExpanded: boolean;
    onToggleExpand: (checklistId: string, expanded: boolean) => void;
    isEditMode: boolean;
    milestones: MilestoneItem[];
    allTasks: Array<{ id: string; text: string; index: number }>;
    setEditingChecklistForMilestone: (val: { stageId: string; subStageId: string } | null) => void;
    setSelectedChecklistMilestoneId: (val: string | null) => void;
    setIsChecklistMilestoneModalOpen: (val: boolean) => void;
    hasDurationError?: boolean;
    checklistMode?: 'standard' | 'completion';
}
const SortableChecklistItem = React.memo(function SortableChecklistItem({
    stageId,
    subStage,
    onUpdateSubStage,
    onAddChecklistItem,
    onDeleteSubStage,
    onDuplicateSubStage,
    renderChecklistItem,
    isExpanded,
    onToggleExpand,
    isEditMode,
    milestones,
    allTasks,
    setEditingChecklistForMilestone,
    setSelectedChecklistMilestoneId,
    setIsChecklistMilestoneModalOpen,
    hasDurationError,
    checklistMode = 'standard'
}: SortableChecklistItemProps) {
    const {
        attributes,
        listeners,
        setNodeRef,
        transform,
        transition,
        isDragging
    } = useSortable({
        id: `${stageId}-checklist-${subStage.id}`,
    });

    // Local state for input to prevent focus loss
    const [localTitle, setLocalTitle] = useState(subStage.title);

    // Local state to control the popover close/open
    const [isPopoverOpen, setIsPopoverOpen] = useState(false);

    // Sync local state when subStage.title changes externally
    useEffect(() => {
        setLocalTitle(subStage.title);
    }, [subStage.title]);

    // Save handler - called on blur or Enter key
    const handleSave = () => {
        if (localTitle !== subStage.title && localTitle.trim() !== '') {
            onUpdateSubStage(stageId, subStage.id, { title: localTitle });
        } else if (localTitle.trim() === '') {
            // Reset to original if empty
            setLocalTitle(subStage.title);
        }
    };

    // Memoize the activeKey to prevent unnecessary re-renders
    const activeKey = useMemo(() => {
        return isExpanded ? [subStage.id] : [];
    }, [isExpanded, subStage.id]);

    // Memoize the onChange handler
    const handleCollapseChange = useCallback((keys: string | string[]) => {
        if (Array.isArray(keys)) {
            onToggleExpand(subStage.id, keys.includes(subStage.id));
        }
    }, [subStage.id, onToggleExpand]);

    // Format milestone text for display
    const formatStartDate = (subStage: SubStage): string => {
        if (subStage.startDateType === 'signature-date' && subStage.startDateDays != null) {
            return `${subStage.startDateDays} day${subStage.startDateDays !== 1 ? 's' : ''} from signature date`;
        }
        return '';
    };

    const formatEndDate = (subStage: SubStage): string => {
        if (subStage.endDateType) {
            if (subStage.endDateType === 'signature-date') {
                return 'Signature Date';
            } else if (subStage.endDateType === 'project-specific-day') {
                const direction = subStage.endDateDirection === 'before' ? 'Before' : subStage.endDateDirection === 'after' ? 'After' : 'Exactly';
                const source = subStage.endDateSource === 'planned' ? 'Planned' : 'Actual';
                if (subStage.endDateDirection === 'exactly') {
                    return `Project ${source} Exactly`;
                } else {
                    const days = subStage.endDateDays || 0;
                    return `Project ${source} ${direction} ${days} day${days !== 1 ? 's' : ''}`;
                }
            } else if (subStage.endDateType === 'checklist-specific-day') {
                const direction = subStage.endDateDirection === 'before' ? 'Before' : subStage.endDateDirection === 'after' ? 'After' : 'Exactly';
                if (subStage.endDateDirection === 'exactly') {
                    return 'Checklist Exactly';
                } else {
                    const days = subStage.endDateDays || 0;
                    return `Checklist ${direction} ${days} day${days !== 1 ? 's' : ''}`;
                }
            }
        } else if (subStage.endDateDays) {
            // If only duration is set (no endDateType), show duration
            return `${subStage.endDateDays} day${subStage.endDateDays !== 1 ? 's' : ''}`;
        }
        return '';
    };

    const formatMilestoneText = (subStage: SubStage): string => {
        const parts: string[] = [];

        const endText = formatEndDate(subStage);
        if (endText) {
            parts.push(`End: ${endText}`);
        }

        return parts.join(' | ') || 'Milestone';
    };

    const style = {
        transform: CSS.Transform.toString(transform),
        transition,
        opacity: isDragging ? 0.5 : 1,
    };

    const isCompletionChecklistMode = checklistMode === 'completion';

    return (
        <div
            ref={setNodeRef}
            style={style}
            {...attributes}
            className={subStage.linkedMilestoneId ? 'milestone-checklist-wrapper' : ''}
        >
            <Collapse
                ghost
                className="checklist-collapse"
                activeKey={activeKey}
                onChange={handleCollapseChange}
                expandIconPosition="end"
                expandIcon={({ isActive }) => (
                    <FontAwesomeIcon
                        icon={faCaretDown}
                        style={{
                            transform: isActive ? 'rotate(180deg)' : 'rotate(0deg)',
                            transition: 'transform 0.3s',
                            fontSize: '12px'
                        }}
                    />
                )}
            >
                <Collapse.Panel
                    key={subStage.id}
                    className={`checklist-panel ${subStage.linkedMilestoneId ? 'milestone-checklist' : ''} ${hasDurationError ? 'duration-error' : ''}`}
                    style={hasDurationError ? { border: '2px solid #ff4d4f', borderRadius: '4px' } : undefined}
                    header={
                        <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', width: '100%', gap: 8 }}>
                            <div className="checklist-header-wrapper" style={{ flex: 1, minWidth: 0, display: 'flex', alignItems: 'center', gap: '8px' }}>
                                {isEditMode && (
                                    <div
                                        {...listeners}
                                        style={{
                                            cursor: 'grab',
                                            display: 'inline-flex',
                                            alignItems: 'center',
                                            marginRight: '0',
                                            padding: '4px',
                                            color: '#999',
                                            flexShrink: 0
                                        }}
                                    >
                                        <FontAwesomeIcon icon={faGripVertical} style={{ fontSize: '12px' }} />
                                    </div>
                                )}
                                {isEditMode ? (
                                    <>
                                        {!isCompletionChecklistMode && (
                                            <Tooltip title={(subStage.isMilestoneChecklist || subStage.linkedMilestoneId) ? formatMilestoneText(subStage) || "Milestone Checklist" : "Click to select milestone"}>
                                                {subStage.linkedMilestoneId ? (
                                                    <Popconfirm
                                                        title="Are you sure you want to remove the milestone from this checklist?"
                                                        okText="Yes"
                                                        cancelText="No"
                                                        onConfirm={(e?: React.MouseEvent) => {
                                                            e?.stopPropagation();
                                                            onUpdateSubStage(stageId, subStage.id, { linkedMilestoneId: undefined });
                                                            message.success('Milestone removed from checklist');
                                                        }}
                                                        onCancel={(e?: React.MouseEvent) => {
                                                            e?.stopPropagation();
                                                        }}
                                                    >
                                                        <Button
                                                            type="text"
                                                            size="small"
                                                            icon={<FontAwesomeIcon icon={faFlag} />}
                                                            onClick={(e) => {
                                                                e.stopPropagation();
                                                            }}
                                                            style={{
                                                                padding: '0 7px',
                                                                height: '24px',
                                                                color: '#722ed1',
                                                                background: 'rgba(114, 46, 209, 0.06)',
                                                                border: 'none',
                                                                borderRadius: '4px',
                                                                transition: 'all 0.2s',
                                                                flexShrink: 0,
                                                                fontWeight: 500
                                                            }}
                                                            className="milestone-flag-button"
                                                        />
                                                    </Popconfirm>
                                                ) : (
                                                    <Button
                                                        type="text"
                                                        size="small"
                                                        icon={<FontAwesomeIcon icon={faFlag} />}
                                                        onClick={(e) => {
                                                            e.stopPropagation();
                                                            setEditingChecklistForMilestone({ stageId, subStageId: subStage.id });
                                                            setSelectedChecklistMilestoneId(subStage.linkedMilestoneId || null);
                                                            setIsChecklistMilestoneModalOpen(true);
                                                        }}
                                                        style={{
                                                            padding: '0 7px',
                                                            height: '24px',
                                                            color: '#595959',
                                                            background: 'rgba(0, 0, 0, 0.06)',
                                                            border: 'none',
                                                            borderRadius: '4px',
                                                            transition: 'all 0.2s',
                                                            flexShrink: 0,
                                                            fontWeight: 500
                                                        }}
                                                        className="milestone-flag-button"
                                                    />
                                                )}
                                            </Tooltip>
                                        )}
                                        <Input
                                            value={localTitle}
                                            onChange={(e) => {
                                                e.stopPropagation();
                                                setLocalTitle(e.target.value);
                                            }}
                                            onBlur={handleSave}
                                            onPressEnter={handleSave}
                                            placeholder="Checklist title"
                                            className="checklist-title-input"
                                            onClick={(e) => e.stopPropagation()}
                                            onFocus={(e) => e.stopPropagation()}
                                            autoComplete="off"
                                            style={{ flex: 1, minWidth: 0 }}
                                        />
                                    </>
                                ) : (
                                    <>
                                        {!isCompletionChecklistMode && subStage.linkedMilestoneId && (
                                            <Tooltip title={formatMilestoneText(subStage) || "Milestone Checklist"}>
                                                <FontAwesomeIcon
                                                    icon={faFlag}
                                                    style={{
                                                        fontSize: '12px',
                                                        color: '#722ed1',
                                                        flexShrink: 0
                                                    }}
                                                />
                                            </Tooltip>
                                        )}
                                        <div style={{ fontSize: '14px', fontWeight: 500, padding: '4px 0' }}>
                                            {subStage.title || 'Untitled checklist'}
                                        </div>
                                    </>
                                )}
                            </div>
                            <div style={{ display: 'flex', gap: 12, alignItems: 'center', flexShrink: 0 }}>
                                {isEditMode ? (
                                    isCompletionChecklistMode ? (
                                        <div
                                            style={{ display: 'flex', gap: 8, alignItems: 'center', flexShrink: 0 }}
                                            onClick={(e) => e.stopPropagation()}
                                            onMouseDown={(e) => e.stopPropagation()}
                                        >
                                            <Text style={{ fontSize: '12px', color: '#262626' }}>Partner</Text>
                                            <Select
                                                placeholder="Select Partner"
                                                style={{ minWidth: 200, maxWidth: 260 }}
                                                value={subStage.partner || undefined}
                                                onChange={(value) => {
                                                    onUpdateSubStage(stageId, subStage.id, { partner: value });
                                                }}
                                                size="small"
                                                allowClear
                                                onClick={(e) => e.stopPropagation()}
                                                options={PARTNER_OPTIONS.map((option) => ({
                                                    label: option,
                                                    value: option
                                                }))}
                                            />
                                        </div>
                                    ) : (
                                        <>
                                            <Popover
                                                content={
                                                    <div
                                                        onClick={(e) => e.stopPropagation()}
                                                        onMouseDown={(e) => e.stopPropagation()}
                                                        onMouseUp={(e) => e.stopPropagation()}
                                                    >
                                                        <DependencyPopoverContent
                                                            stageId={stageId}
                                                            subStage={subStage}
                                                            allTasks={allTasks}
                                                            onUpdateSubStage={onUpdateSubStage}
                                                            showDuration={false}
                                                        />
                                                    </div>
                                                }
                                                title={subStage.dependencies && subStage.dependencies.length > 0 ? "Edit Dependency" : "Add Dependency"}
                                                trigger="click"
                                                open={isPopoverOpen}
                                                onOpenChange={setIsPopoverOpen}
                                                placement="bottomLeft"
                                                overlayStyle={{ width: 450 }}
                                            >
                                                <div
                                                    onClick={(e) => e.stopPropagation()}
                                                    style={{ display: 'inline-flex', alignItems: 'center', marginRight: 12, cursor: 'pointer' }}
                                                >
                                                    {subStage.dependencies && subStage.dependencies.length > 0 ? (
                                                        (() => {
                                                            const dep = subStage.dependencies[0];
                                                            const targetTask = allTasks.find(t => t.id === dep.targetId);
                                                            const taskIdx = targetTask ? targetTask.index : -1;
                                                            const label = taskIdx !== -1 ? `${taskIdx}${dep.type}` : `${dep.type}`;
                                                            return (
                                                                <Tag
                                                                    color="blue"
                                                                    closable
                                                                    onClose={(e) => {
                                                                        e.preventDefault();
                                                                        e.stopPropagation();
                                                                        onUpdateSubStage(stageId, subStage.id, { dependencies: [] });
                                                                    }}
                                                                    style={{ margin: 0, fontSize: '11px' }}
                                                                >
                                                                    {label}
                                                                </Tag>
                                                            );
                                                        })()
                                                    ) : (
                                                        <Button
                                                            type="link"
                                                            style={{ fontSize: '12px', padding: 0, height: 'auto', color: '#E23151' }}
                                                        >
                                                            Add Dependency
                                                        </Button>
                                                    )}
                                                </div>
                                            </Popover>

                                            {/* Duration */}
                                            <div
                                                style={{ display: 'flex', gap: 8, alignItems: 'center', flexShrink: 0 }}
                                                onClick={(e) => e.stopPropagation()}
                                                onMouseDown={(e) => e.stopPropagation()}
                                            >
                                                <Text style={{ fontSize: '12px', color: '#262626' }}>Duration</Text>
                                                <NumberInput
                                                    value={subStage.endDateDays}
                                                    onSave={(value) => {
                                                        onUpdateSubStage(stageId, subStage.id, { endDateDays: value ?? undefined });
                                                    }}
                                                    placeholder="enter no of days"
                                                    style={{ width: 140 }}
                                                />
                                            </div>

                                            {/* Default Assignee */}
                                            <div
                                                style={{ display: 'flex', gap: 8, alignItems: 'center', flexShrink: 0, marginLeft: 12 }}
                                                onClick={(e) => e.stopPropagation()}
                                                onMouseDown={(e) => e.stopPropagation()}
                                            >
                                                <Text style={{ fontSize: '12px', color: '#262626' }}>Assignees</Text>
                                                <Select
                                                    mode="multiple"
                                                    placeholder="Select Assignees"
                                                    style={{ minWidth: 160, maxWidth: 300 }}
                                                    value={subStage.assignees}
                                                    onChange={(values) => {
                                                        onUpdateSubStage(stageId, subStage.id, { assignees: values });
                                                    }}
                                                    size="small"
                                                    allowClear
                                                    showSearch
                                                    onClick={(e) => e.stopPropagation()}
                                                    maxTagCount="responsive"
                                                >
                                                    {AVAILABLE_USERS.map(user => (
                                                        <Select.Option key={user} value={user}>{user}</Select.Option>
                                                    ))}
                                                </Select>
                                            </div>

                                            {/* Approver */}
                                            <div
                                                style={{ display: 'flex', gap: 8, alignItems: 'center', flexShrink: 0, marginLeft: 12 }}
                                                onClick={(e) => e.stopPropagation()}
                                                onMouseDown={(e) => e.stopPropagation()}
                                            >
                                                <Text style={{ fontSize: '12px', color: '#262626' }}>Approver</Text>
                                                <Select
                                                    mode="multiple"
                                                    placeholder="Select Approvers"
                                                    style={{ minWidth: 160, maxWidth: 300 }}
                                                    value={subStage.approvers}
                                                    onChange={(values) => {
                                                        onUpdateSubStage(stageId, subStage.id, { approvers: values });
                                                    }}
                                                    size="small"
                                                    allowClear
                                                    showSearch
                                                    onClick={(e) => e.stopPropagation()}
                                                    maxTagCount="responsive"
                                                >
                                                    {AVAILABLE_USERS.map(user => (
                                                        <Select.Option key={user} value={user}>{user}</Select.Option>
                                                    ))}
                                                </Select>
                                            </div>
                                        </>
                                    )
                                ) : (
                                    (subStage.startDateType || subStage.endDateDays || subStage.endDateType || subStage.linkedMilestoneId || subStage.assignees?.length > 0 || subStage.approvers?.length > 0 || subStage.partner) && (
                                        <div style={{ display: 'flex', alignItems: 'center', gap: 12 }}>
                                            {subStage.startDateType && (
                                                <div style={{ display: 'flex', alignItems: 'center', gap: 4 }}>
                                                    <Text type="secondary" style={{ fontSize: 12, fontWeight: 500 }}>
                                                        Start:
                                                    </Text>
                                                    <Text type="secondary" style={{ fontSize: 12 }}>
                                                        {formatStartDate(subStage)}
                                                    </Text>
                                                </div>
                                            )}
                                            {subStage.dependencies && subStage.dependencies.length > 0 && (
                                                <div style={{ display: 'flex', gap: 4 }}>
                                                    {subStage.dependencies.map((dep, i) => {
                                                        const targetTask = allTasks.find(t => t.id === dep.targetId);
                                                        const taskIdx = targetTask ? targetTask.index : -1;
                                                        return (
                                                            <Tag key={i} color="blue" style={{ margin: 0, fontSize: '11px' }}>
                                                                {taskIdx !== -1 ? `${taskIdx}${dep.type}` : `${dep.type}`}
                                                            </Tag>
                                                        );
                                                    })}
                                                </div>
                                            )}
                                            {!isCompletionChecklistMode && subStage.linkedMilestoneId && (
                                                <FontAwesomeIcon
                                                    icon={faFlag}
                                                    style={{ fontSize: '12px', color: '#722ed1' }}
                                                />
                                            )}
                                            {subStage.partner && (
                                                <Tag
                                                    style={{
                                                        fontSize: '11px',
                                                        fontWeight: 500,
                                                        padding: '2px 8px',
                                                        borderRadius: '4px',
                                                        background: '#f6ffed',
                                                        color: '#237804',
                                                        border: 'none',
                                                        margin: 0
                                                    }}
                                                >
                                                    {subStage.partner}
                                                </Tag>
                                            )}
                                            {subStage.assignees && subStage.assignees.length > 0 && (
                                                <div style={{ display: 'flex', gap: 4 }}>
                                                    {subStage.assignees.map(assignee => (
                                                        <Tag
                                                            key={assignee}
                                                            style={{
                                                                fontSize: '11px',
                                                                fontWeight: 500,
                                                                padding: '2px 8px',
                                                                borderRadius: '4px',
                                                                background: '#f0f0f0',
                                                                border: 'none',
                                                                margin: 0
                                                            }}
                                                        >
                                                            {assignee}
                                                        </Tag>
                                                    ))}
                                                </div>
                                            )}
                                            {subStage.approvers && subStage.approvers.length > 0 && (
                                                <div style={{ display: 'flex', gap: 4 }}>
                                                    {subStage.approvers.map(approver => (
                                                        <Tag
                                                            key={approver}
                                                            style={{
                                                                fontSize: '11px',
                                                                fontWeight: 500,
                                                                padding: '2px 8px',
                                                                borderRadius: '4px',
                                                                background: '#e6f7ff',
                                                                color: '#0050b3',
                                                                border: 'none',
                                                                margin: 0
                                                            }}
                                                        >
                                                            {approver}
                                                        </Tag>
                                                    ))}
                                                </div>
                                            )}
                                        </div>
                                    )
                                )}
                            </div>
                        </div>
                    }
                    extra={
                        isEditMode && (
                            <span onClick={(e) => e.stopPropagation()}>
                                <Dropdown
                                    menu={{
                                        items: [
                                            {
                                                key: 'duplicate',
                                                label: 'Duplicate',
                                                icon: <FontAwesomeIcon icon={faClone} />,
                                                onClick: ({ domEvent }) => {
                                                    domEvent.stopPropagation()
                                                    onDuplicateSubStage(stageId, subStage)
                                                }
                                            },
                                            {
                                                key: 'delete',
                                                label: 'Delete',
                                                icon: <FontAwesomeIcon icon={faTrash} />,
                                                danger: true,
                                                onClick: ({ domEvent }) => {
                                                    domEvent.stopPropagation()
                                                    onDeleteSubStage(stageId, subStage.id)
                                                }
                                            }
                                        ]
                                    }}
                                    trigger={['click']}
                                    placement="bottomRight"
                                >
                                    <Button
                                        type="text"
                                        size="small"
                                        icon={<FontAwesomeIcon icon={faEllipsisVertical} />}
                                        aria-label="More actions"
                                        style={{ color: '#6b778c' }}
                                    />
                                </Dropdown>
                            </span>
                        )
                    }
                >
                    {/* Duration Error Alert */}
                    {
                        hasDurationError && (
                            <Alert
                                message="Duration is not set."
                                type="error"
                                showIcon
                                style={{ marginBottom: 12 }}
                            />
                        )
                    }

                    <Card
                        className="checklist-card"
                        styles={{ body: { padding: '10px' } }}
                    >
                        {/* Checklist Tasks */}
                        <div className="checklist-tasks-container">
                            <SortableContext
                                items={subStage.items.map(item => `${stageId}-checklist-${subStage.id}-item-${item.id}`)}
                                strategy={verticalListSortingStrategy}
                            >
                                {subStage.items.map((item) => (
                                    <SortableTaskItem
                                        key={item.id}
                                        stageId={stageId}
                                        subStageId={subStage.id}
                                        item={item}
                                        editMode={isEditMode}
                                        renderChecklistItem={renderChecklistItem}
                                    />
                                ))}
                            </SortableContext>

                            {subStage.items.length === 0 && (
                                <div className="empty-checklist-message">
                                    No tasks yet. Click "Add Task" below to add a task to this checklist.
                                </div>
                            )}

                            {isEditMode && (
                                <div style={{ marginTop: 8 }}>
                                    <Button
                                        type="dashed"
                                        block
                                        onClick={() => onAddChecklistItem(stageId, subStage.id)}
                                        className="add-task-button"
                                    >
                                        + Add Task
                                    </Button>
                                </div>
                            )}
                        </div>
                    </Card>
                </Collapse.Panel >
            </Collapse >
        </div >
    );
}, (prevProps, nextProps) => {
    // Return true if props are equal (skip re-render), false if different (should re-render)
    // Only re-render if these specific props change
    // We should be careful here. If onUpdateSubStage changes, we must update.
    // Actually, passing 'allTasks' which is a new array every time might break memoization if we don't memoize 'allTasks' in parent.
    // We will memoize 'allTasks' in parent.

    // Shallow comparison for simple props
    if (prevProps.stageId !== nextProps.stageId) return false;
    if (prevProps.subStage !== nextProps.subStage) return false; // subStage object changes on update
    if (prevProps.isExpanded !== nextProps.isExpanded) return false;
    if (prevProps.isEditMode !== nextProps.isEditMode) return false;

    // If subStage title or dependencies change, subStage logic handles it (new object ref).

    // We might want to just let React.memo do shallow comparison of all props
    // But onUpdateSubStage is a function reference, it changes on every render of parent unless memoized.
    // We are fixing the parent rerender issue by moving SortableChecklistItem out.
    // So standard React.memo might be fine if parent is optimized.

    // Since we are moving this out, let's trust default memo or shallow compare
    // For now let's reuse correct comparison logic or remove custom comparator if props are stable.
    // The original code had a custom comparator.

    const propsEqual = (
        prevProps.stageId === nextProps.stageId &&
        prevProps.subStage === nextProps.subStage &&
        prevProps.isExpanded === nextProps.isExpanded &&
        prevProps.isEditMode === nextProps.isEditMode &&
        prevProps.allTasks === nextProps.allTasks &&
        prevProps.milestones === nextProps.milestones &&
        prevProps.hasDurationError === nextProps.hasDurationError &&
        prevProps.checklistMode === nextProps.checklistMode &&
        prevProps.onDuplicateSubStage === nextProps.onDuplicateSubStage
    );
    return propsEqual;
});

export default SortableChecklistItem;
