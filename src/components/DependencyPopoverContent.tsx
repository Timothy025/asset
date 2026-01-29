import React, { useState, useEffect } from 'react';
import { Select, Button, Space, Typography } from 'antd';
import { DeleteOutlined } from '@ant-design/icons';
import { SubStage } from '../pages/TemplateBuilder/TemplateBuilderPage';

const { Text } = Typography;

interface DependencyPopoverContentProps {
    stageId: string;
    subStage: SubStage;
    allTasks: Array<{ id: string; text: string }>;
    onUpdateSubStage: (stageId: string, subStageId: string, updates: Partial<SubStage>) => void;
}

const DependencyPopoverContent: React.FC<DependencyPopoverContentProps> = ({
    stageId,
    subStage,
    allTasks,
    onUpdateSubStage
}) => {
    const currentDependency = subStage.dependencies?.[0]; // Assume single dependency

    // State to track form values. Initialize from current dependency if exists.
    const [selectedTaskId, setSelectedTaskId] = useState<string>(currentDependency?.targetId || '');
    const [selectedType, setSelectedType] = useState<string>(currentDependency?.type || 'FS');

    // Sync state if external subStage changes (e.g. if we want to support that, though popover usually unmounts on close)
    useEffect(() => {
        setSelectedTaskId(currentDependency?.targetId || '');
        setSelectedType(currentDependency?.type || 'FS');
    }, [currentDependency]);

    // Filter available tasks (exclude self)
    // Unlike before, we don't exclude existing dependencies since we are editing the single one (or switching it)
    // We just exclude self.
    const availableTasks = allTasks.filter(t => t.id !== subStage.id);

    const handleUpdate = (newTaskId: string, newType: string) => {
        if (!newTaskId) return;

        // Replace the entire dependencies array with just this one
        const newDeps = [{ targetId: newTaskId, type: newType }];
        onUpdateSubStage(stageId, subStage.id, { dependencies: newDeps });
    };

    const handleRemove = () => {
        onUpdateSubStage(stageId, subStage.id, { dependencies: [] });
        // Reset local state
        setSelectedTaskId('');
        setSelectedType('FS');
    };

    return (
        <div style={{ width: 350, padding: '4px 0' }}>
            <Space direction="vertical" style={{ width: '100%' }} size="small">
                <Text strong style={{ fontSize: 13 }}>
                    {currentDependency ? 'Edit Dependency:' : 'Add Dependency:'}
                </Text>

                <div style={{ display: 'flex', gap: 8 }}>
                    <Select
                        style={{ flex: 1 }}
                        placeholder="Select task"
                        value={selectedTaskId || undefined}
                        onChange={(val) => {
                            setSelectedTaskId(val);
                            handleUpdate(val, selectedType);
                        }}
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
                        onChange={(val) => {
                            setSelectedType(val);
                            if (selectedTaskId) {
                                handleUpdate(selectedTaskId, val);
                            }
                        }}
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

                {/* Legend */}
                <div style={{ background: '#f5f5f5', padding: 8, borderRadius: 4, marginTop: 4 }}>
                    <div style={{ fontSize: 11, display: 'grid', gridTemplateColumns: '1fr 1fr', gap: 4, color: '#666' }}>
                        <div>FS: Finish to Start</div>
                        <div>SS: Start to Start</div>
                        <div>FF: Finish to Finish</div>
                        <div>SF: Start to Finish</div>
                    </div>
                </div>
            </Space>
        </div>
    );
};

export default DependencyPopoverContent;
