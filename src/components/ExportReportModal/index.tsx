import React, { useState } from 'react';
import { Modal, DatePicker, Button, Typography, message, Tabs, Select } from 'antd';

const { RangePicker } = DatePicker;
const { Text } = Typography;

interface ExportReportModalProps {
    visible: boolean;
    onClose: () => void;
}

const ExportReportModal: React.FC<ExportReportModalProps> = ({ visible, onClose }) => {
    const [dateRange, setDateRange] = useState<any>(null);
    const [assignee, setAssignee] = useState<string | null>(null);

    const handleExport = (type: string) => {
        if (!dateRange) {
            message.warning('Please select a date range first');
            return;
        }
        if (type === 'assignee' && !assignee) {
            message.warning('Please select an assignee first');
            return;
        }
        message.success(`Exporting ${type} report for selected date range...`);
        onClose();
        resetFields();
    };

    const handleExportAll = () => {
        message.success('Exporting all reports...');
        onClose();
        resetFields();
    };

    const resetFields = () => {
        setDateRange(null);
        setAssignee(null);
    };

    const items = [
        {
            key: 'assignee',
            label: 'Assignee Report',
            children: (
                <div style={{ display: 'flex', flexDirection: 'column', gap: '12px' }}>
                    <div style={{ display: 'flex', flexDirection: 'column', gap: '4px' }}>
                        <Text strong style={{ fontSize: '12px' }}>Assignee</Text>
                        <Select
                            placeholder="Select Assignee"
                            style={{ width: '100%' }}
                            value={assignee}
                            onChange={setAssignee}
                            options={[
                                { value: 'John Doe', label: 'John Doe' },
                                { value: 'Jane Smith', label: 'Jane Smith' },
                                { value: 'Bob Wilson', label: 'Bob Wilson' },
                                { value: 'Alice Brown', label: 'Alice Brown' },
                            ]}
                        />
                    </div>
                    <div style={{ display: 'flex', flexDirection: 'column', gap: '4px' }}>
                        <Text strong style={{ fontSize: '12px' }}>Date Range</Text>
                        <div style={{ display: 'flex', alignItems: 'center', gap: '12px' }}>
                            <div style={{ flex: 1 }}>
                                <RangePicker 
                                    style={{ width: '100%' }} 
                                    value={dateRange}
                                    onChange={(dates) => setDateRange(dates)}
                                />
                            </div>
                            <Button 
                                type="default" 
                                onClick={handleExportAll}
                            >
                                Export All
                            </Button>
                        </div>
                    </div>
                    <div style={{ display: 'flex', justifyContent: 'flex-end', gap: '8px', marginTop: '4px' }}>
                        <Button onClick={() => { onClose(); resetFields(); }}>
                            Cancel
                        </Button>
                        <Button 
                            type="primary" 
                            onClick={() => handleExport('assignee')}
                            disabled={!dateRange || !assignee}
                            style={{ backgroundColor: '#E23151', borderColor: '#E23151', color: 'white' }}
                        >
                            Export
                        </Button>
                    </div>
                </div>
            ),
        },
        {
            key: 'whole',
            label: 'Whole Report',
            children: (
                <div style={{ display: 'flex', flexDirection: 'column', gap: '12px' }}>
                    <div style={{ display: 'flex', flexDirection: 'column', gap: '4px' }}>
                        <Text strong style={{ fontSize: '12px' }}>Date Range</Text>
                        <div style={{ display: 'flex', alignItems: 'center', gap: '12px' }}>
                            <div style={{ flex: 1 }}>
                                <RangePicker 
                                    style={{ width: '100%' }} 
                                    value={dateRange}
                                    onChange={(dates) => setDateRange(dates)}
                                />
                            </div>
                            <Button 
                                type="default" 
                                onClick={handleExportAll}
                            >
                                Export All
                            </Button>
                        </div>
                    </div>
                    <div style={{ display: 'flex', justifyContent: 'flex-end', gap: '8px', marginTop: '4px' }}>
                        <Button onClick={() => { onClose(); resetFields(); }}>
                            Cancel
                        </Button>
                        <Button 
                            type="primary" 
                            onClick={() => handleExport('whole')}
                            disabled={!dateRange}
                            style={{ backgroundColor: '#E23151', borderColor: '#E23151', color: 'white' }}
                        >
                            Export
                        </Button>
                    </div>
                </div>
            ),
        }
    ];

    return (
        <Modal
            title="Export Reports"
            open={visible}
            onCancel={() => { onClose(); resetFields(); }}
            footer={null}
            width={450}
            centered
        >
            <Tabs defaultActiveKey="assignee" items={items} />
        </Modal>
    );
};

export default ExportReportModal;
