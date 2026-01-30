import React, { useState, useEffect } from 'react';
import { Select, Button, Space, Typography, InputNumber } from 'antd';
import { DeleteOutlined } from '@ant-design/icons';
import { SubStage } from '../pages/TemplateBuilder/TemplateBuilderPage';

const { Text } = Typography;

interface DependencyPopoverContentProps {
    stageId: string;
    subStage: SubStage;
    allTasks: Array<{ id: string; text: string }>;
    onUpdateSubStage: (stageId: string, subStageId: string, updates: Partial<SubStage>) => void;
    showDuration?: boolean;
}

const DependencyPopoverContent: React.FC<DependencyPopoverContentProps> = ({
    stageId,
    subStage,
    allTasks,
    onUpdateSubStage,
    showDuration = true
}) => {
    const currentDependency = subStage.dependencies?.[0]; // Assume single dependency

    // State to track form values. Initialize from current dependency if exists.
    const [selectedTaskId, setSelectedTaskId] = useState<string>(currentDependency?.targetId || '');
    const [selectedType, setSelectedType] = useState<string>(currentDependency?.type || 'FS');

    // Delay state
    const [delayType, setDelayType] = useState<string>(() => {
        const lag = currentDependency?.lag || 0;
        return lag < 0 ? 'Lead by' : 'Lag by';
    });
    const [delayDays, setDelayDays] = useState<number>(() => {
        return Math.abs(currentDependency?.lag || 0);
    });
    const [duration, setDuration] = useState<number>(subStage.endDateDays || 0);

    // Sync state if external subStage changes
    useEffect(() => {
        setSelectedTaskId(currentDependency?.targetId || '');
        setSelectedType(currentDependency?.type || 'FS');

        const lag = currentDependency?.lag || 0;
        setDelayType(lag < 0 ? 'Lead by' : 'Lag by');
        setDelayDays(Math.abs(lag));
        setDuration(subStage.endDateDays || 0);
    }, [currentDependency, subStage.endDateDays]);

    // Filter available tasks (exclude self)
    const availableTasks = allTasks.filter(t => t.id !== subStage.id);

    const handleSave = () => {
        if (!selectedTaskId) return;

        let lagValue = delayDays;
        if (delayType === 'Lead by') {
            lagValue = -Math.abs(delayDays);
        } else {
            lagValue = Math.abs(delayDays);
        }

        // Replace the entire dependencies array with just this one
        const newDeps = [{ targetId: selectedTaskId, type: selectedType, lag: lagValue }];

        const updates: any = { dependencies: newDeps };
        if (showDuration) {
            updates.endDateDays = duration;
        }

        onUpdateSubStage(stageId, subStage.id, updates);
    };

    const handleRemove = () => {
        onUpdateSubStage(stageId, subStage.id, { dependencies: [] });
        // Reset local state
        setSelectedTaskId('');
        setSelectedType('FS');
        setDelayType('Lag by');
        setDelayDays(0);
    };

    return (
        <div style={{ padding: '4px 0', width: '100%' }}>
            <Space direction="vertical" style={{ width: '100%' }} size="small">
                {/* Header removed as it is handled by Popover title */}

                <div style={{ display: 'flex', gap: 8 }}>
                    <Select
                        style={{ flex: 1 }}
                        placeholder="Select checklist"
                        value={selectedTaskId || undefined}
                        onChange={(val) => setSelectedTaskId(val)}
                        showSearch
                        filterOption={(input, option) =>
                            (option?.label ?? '').toLowerCase().includes(input.toLowerCase())
                        }
                        options={availableTasks.map(t => ({
                            label: t.text,
                            value: t.id
                        }))}
                        size="small"
                    />
                    <Select
                        style={{ width: 70 }}
                        value={selectedType}
                        onChange={(val) => setSelectedType(val)}
                        options={[
                            { label: 'FS', value: 'FS', title: 'Finish to Start' },
                            { label: 'SS', value: 'SS', title: 'Start to Start' },
                            { label: 'FF', value: 'FF', title: 'Finish to Finish' },
                            { label: 'SF', value: 'SF', title: 'Start to Finish' }
                        ]}
                        size="small"
                    />
                    {currentDependency && (
                        <Button
                            danger
                            icon={<DeleteOutlined />}
                            size="small"
                            onClick={handleRemove}
                            title="Remove dependency"
                        />
                    )}
                </div>

                {/* Delay configuration */}
                <div style={{ display: 'flex', gap: 12 }}>
                    <div style={{ flex: 1 }}>
                        <div style={{ fontSize: 11, color: '#666', marginBottom: 2 }}>Delay type</div>
                        <Select
                            style={{ width: '100%' }}
                            value={delayType}
                            onChange={(val) => setDelayType(val)}
                            options={[
                                { label: 'Lag by', value: 'Lag by' },
                                { label: 'Lead by', value: 'Lead by' }
                            ]}
                            size="small"
                        />
                    </div>
                    <div style={{ width: 100 }}>
                        <div style={{ fontSize: 11, color: '#666', marginBottom: 2 }}>Days</div>
                        <InputNumber
                            style={{ width: '100%' }}
                            value={delayDays}
                            min={0}
                            onChange={(val: number | null) => setDelayDays(val || 0)}
                            size="small"
                        />
                    </div>
                </div>

                {/* Duration */}
                {showDuration && (
                    <div>
                        <div style={{ fontSize: 11, color: '#666', marginBottom: 2 }}>Duration</div>
                        <InputNumber
                            style={{ width: '100%' }}
                            value={duration}
                            min={0}
                            onChange={(val: number | null) => setDuration(val || 0)}
                            size="small"
                            placeholder="Duration (days)"
                        />
                    </div>
                )}

                {/* Legend */}
                <div style={{ background: '#f5f5f5', padding: 8, borderRadius: 4, marginTop: 4 }}>
                    <div style={{ fontSize: 11, display: 'grid', gridTemplateColumns: '1fr 1fr', gap: 4, color: '#666' }}>
                        <div>FS: Finish to Start</div>
                        <div>SS: Start to Start</div>
                        <div>FF: Finish to Finish</div>
                        <div>SF: Start to Finish</div>
                    </div>
                </div>

                {/* Action Buttons */}
                <div style={{ display: 'flex', justifyContent: 'flex-end', marginTop: 8 }}>
                    <Button
                        type="primary"
                        onClick={handleSave}
                        size="small"
                        disabled={!selectedTaskId}
                        style={{ background: '#E23151', borderColor: '#E23151' }}
                    >
                        {currentDependency ? 'Update' : 'Add'}
                    </Button>
                </div>
            </Space>
        </div>
    );
};

export default DependencyPopoverContent;
