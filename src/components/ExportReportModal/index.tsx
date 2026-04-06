import React, { useState } from 'react';
import { Modal, DatePicker, Button, Typography, message, Tabs } from 'antd';

const { RangePicker } = DatePicker;
const { Text } = Typography;

interface ExportReportModalProps {
    visible: boolean;
    onClose: () => void;
}

const ExportReportModal: React.FC<ExportReportModalProps> = ({ visible, onClose }) => {
    const [dateRange, setDateRange] = useState<any>(null);

    const handleExport = (type: string) => {
        if (!dateRange) {
            message.warning('Please select a date range first');
            return;
        }
        message.success(`Exporting ${type} report for selected date range...`);
        onClose();
        resetFields();
    };

    const resetFields = () => {
        setDateRange(null);
    };

    const items = [
        {
            key: 'assignee',
            label: 'Assignee Report',
            children: (
                <div style={{ display: 'flex', flexDirection: 'column', gap: '12px', paddingTop: '12px' }}>
                    <div style={{ display: 'flex', flexDirection: 'column', gap: '4px' }}>
                        <Text strong style={{ fontSize: '12px' }}>Date Range</Text>
                        <RangePicker 
                            style={{ width: '100%' }} 
                            value={dateRange}
                            onChange={(dates) => setDateRange(dates)}
                        />
                    </div>
                    <div style={{ display: 'flex', justifyContent: 'flex-end', gap: '8px', marginTop: '4px' }}>
                        <Button onClick={() => { onClose(); resetFields(); }}>
                            Cancel
                        </Button>
                        <Button 
                            type="primary" 
                            onClick={() => handleExport('assignee')}
                            disabled={!dateRange}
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
                <div style={{ display: 'flex', flexDirection: 'column', gap: '12px', paddingTop: '12px' }}>
                    <div style={{ display: 'flex', flexDirection: 'column', gap: '4px' }}>
                        <Text strong style={{ fontSize: '12px' }}>Date Range</Text>
                        <RangePicker 
                            style={{ width: '100%' }} 
                            value={dateRange}
                            onChange={(dates) => setDateRange(dates)}
                        />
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
            width={400}
            centered
        >
            <Tabs defaultActiveKey="assignee" items={items} />
        </Modal>
    );
};

export default ExportReportModal;
