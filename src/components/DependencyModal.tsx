import React, { useState } from 'react';
import { Modal, Select, Button, Tag, Space, Typography } from 'antd';
import { PlusOutlined, CloseOutlined } from '@ant-design/icons';

const { Text } = Typography;

interface Dependency {
    taskId: string;
    type: 'FS' | 'SS' | 'FF' | 'SF';
}

interface DependencyModalProps {
    visible: boolean;
    taskId: string;
    taskName: string;
    allTasks: Array<{ id: string; text: string }>;
    currentDependencies: Dependency[];
    onSave: (dependencies: Dependency[]) => void;
    onClose: () => void;
}

const DependencyModal: React.FC<DependencyModalProps> = ({
    visible,
    taskId,
    taskName,
    allTasks,
    currentDependencies,
    onSave,
    onClose
}) => {
    const [dependencies, setDependencies] = useState<Dependency[]>(currentDependencies || []);
    const [selectedTaskId, setSelectedTaskId] = useState<string>('');
    const [selectedType, setSelectedType] = useState<'FS' | 'SS' | 'FF' | 'SF'>('FS');

    // Filter out current task and already dependent tasks
    const availableTasks = allTasks.filter(
        t => t.id !== taskId && !dependencies.some(d => d.taskId === t.id)
    );

    const handleAddDependency = () => {
        if (selectedTaskId) {
            setDependencies([...dependencies, { taskId: selectedTaskId, type: selectedType }]);
            setSelectedTaskId('');
            setSelectedType('FS');
        }
    };

    const handleRemoveDependency = (index: number) => {
        const newDeps = [...dependencies];
        newDeps.splice(index, 1);
        setDependencies(newDeps);
    };

    const handleSave = () => {
        onSave(dependencies);
        onClose();
    };

    const handleCancel = () => {
        setDependencies(currentDependencies || []);
        setSelectedTaskId('');
        setSelectedType('FS');
        onClose();
    };

    const getTaskName = (taskId: string) => {
        const task = allTasks.find(t => t.id === taskId);
        return task ? task.text : taskId;
    };

    return (
        <Modal
            title={`Edit Dependencies for "${taskName}"`}
            open={visible}
            onOk={handleSave}
            onCancel={handleCancel}
            width={600}
            okText="Save"
            cancelText="Cancel"
        >
            <Space direction="vertical" style={{ width: '100%' }} size="large">
                {/* Current Dependencies */}
                <div>
                    <Text strong>Current Dependencies:</Text>
                    <div style={{ marginTop: 8 }}>
                        {dependencies.length === 0 ? (
                            <Text type="secondary">No dependencies</Text>
                        ) : (
                            <Space wrap>
                                {dependencies.map((dep, index) => (
                                    <Tag
                                        key={index}
                                        closable
                                        onClose={() => handleRemoveDependency(index)}
                                        color="blue"
                                    >
                                        {getTaskName(dep.taskId)} ({dep.type})
                                    </Tag>
                                ))}
                            </Space>
                        )}
                    </div>
                </div>

                {/* Add New Dependency */}
                <div>
                    <Text strong>Add New Dependency:</Text>
                    <Space style={{ marginTop: 8, width: '100%' }}>
                        <Select
                            style={{ width: 300 }}
                            placeholder="Select task"
                            value={selectedTaskId || undefined}
                            onChange={setSelectedTaskId}
                            showSearch
                            filterOption={(input, option) =>
                                (option?.label ?? '').toLowerCase().includes(input.toLowerCase())
                            }
                            options={availableTasks.map(t => ({
                                label: t.text,
                                value: t.id
                            }))}
                        />
                        <Select
                            style={{ width: 100 }}
                            value={selectedType}
                            onChange={setSelectedType}
                            options={[
                                { label: 'FS', value: 'FS', title: 'Finish to Start' },
                                { label: 'SS', value: 'SS', title: 'Start to Start' },
                                { label: 'FF', value: 'FF', title: 'Finish to Finish' },
                                { label: 'SF', value: 'SF', title: 'Start to Finish' }
                            ]}
                        />
                        <Button
                            type="primary"
                            icon={<PlusOutlined />}
                            onClick={handleAddDependency}
                            disabled={!selectedTaskId}
                        >
                            Add
                        </Button>
                    </Space>
                </div>

                {/* Dependency Type Legend */}
                <div style={{ background: '#f5f5f5', padding: 12, borderRadius: 4 }}>
                    <Text strong style={{ fontSize: 12 }}>Dependency Types:</Text>
                    <div style={{ marginTop: 4, fontSize: 12 }}>
                        <div><Text strong>FS</Text> - Finish to Start (default)</div>
                        <div><Text strong>SS</Text> - Start to Start</div>
                        <div><Text strong>FF</Text> - Finish to Finish</div>
                        <div><Text strong>SF</Text> - Start to Finish</div>
                    </div>
                </div>
            </Space>
        </Modal>
    );
};

export default DependencyModal;
