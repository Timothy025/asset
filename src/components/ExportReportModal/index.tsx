import React, { useState } from 'react';
import { Modal, DatePicker, Button, Typography, message, Segmented, ConfigProvider, Checkbox } from 'antd';

const { RangePicker } = DatePicker;
const { Text } = Typography;

interface ExportReportModalProps {
    visible: boolean;
    onClose: () => void;
}

const ExportReportModal: React.FC<ExportReportModalProps> = ({ visible, onClose }) => {
    const [dateRange, setDateRange] = useState<any>(null);
    const [activeTab, setActiveTab] = useState<string>('resource-wise-progress');
    const [includeProjectCustomFields, setIncludeProjectCustomFields] = useState<boolean>(true);
    const [includeStationCustomFields, setIncludeStationCustomFields] = useState<boolean>(true);

    const handleExport = (type: string) => {
        if (type !== 'Project Summary' && !dateRange) {
            message.warning('Please select a date range first');
            return;
        }
        
        const messageText = type === 'Project Summary' 
            ? `Exporting ${type} report...`
            : `Exporting ${type} report for selected date range...`;
            
        message.success(messageText);
        onClose();
        resetFields();
    };

    const resetFields = () => {
        setDateRange(null);
        setActiveTab('resource-wise-progress');
        setIncludeProjectCustomFields(true);
        setIncludeStationCustomFields(true);
    };

    const items = [
        {
            key: 'resource-wise-progress',
            label: 'Resource-wise Progress',
            children: (
                <div style={{ display: 'flex', flexDirection: 'column', gap: '16px' }}>
                    <div style={{ display: 'flex', flexDirection: 'column', gap: '4px' }}>
                        <Text strong style={{ fontSize: '12px' }}>Date Range</Text>
                        <RangePicker 
                            style={{ width: '100%' }} 
                            value={dateRange}
                            onChange={(dates) => setDateRange(dates)}
                        />
                    </div>
                    <div style={{ display: 'flex', justifyContent: 'flex-end', gap: '8px' }}>
                        <Button onClick={() => { onClose(); resetFields(); }}>
                            Cancel
                        </Button>
                        <Button 
                            type="primary" 
                            onClick={() => handleExport('Resource-wise Progress')}
                            disabled={!dateRange}
                            style={{ backgroundColor: dateRange ? '#E23151' : undefined, borderColor: dateRange ? '#E23151' : undefined }}
                        >
                            Export
                        </Button>
                    </div>
                </div>
            ),
        },
        {
            key: 'project-monitoring',
            label: 'Project Monitoring',
            children: (
                <div style={{ display: 'flex', flexDirection: 'column', gap: '16px' }}>
                    <div style={{ display: 'flex', flexDirection: 'column', gap: '4px' }}>
                        <Text strong style={{ fontSize: '12px' }}>Date Range</Text>
                        <RangePicker 
                            style={{ width: '100%' }} 
                            value={dateRange}
                            onChange={(dates) => setDateRange(dates)}
                        />
                    </div>
                    <div style={{ display: 'flex', flexDirection: 'column', gap: '8px' }}>
                        <Text strong style={{ fontSize: '12px' }}>Fields to include in the report:</Text>
                        <Checkbox 
                            checked={includeProjectCustomFields}
                            onChange={(e) => setIncludeProjectCustomFields(e.target.checked)}
                        >
                            Project Custom Fields
                        </Checkbox>
                        <Checkbox 
                            checked={includeStationCustomFields}
                            onChange={(e) => setIncludeStationCustomFields(e.target.checked)}
                        >
                            Station Custom Fields
                        </Checkbox>
                    </div>
                    <div style={{ display: 'flex', justifyContent: 'flex-end', gap: '8px' }}>
                        <Button onClick={() => { onClose(); resetFields(); }}>
                            Cancel
                        </Button>
                        <Button 
                            type="primary" 
                            onClick={() => handleExport('Project Monitoring')}
                            disabled={!dateRange}
                            style={{ backgroundColor: dateRange ? '#E23151' : undefined, borderColor: dateRange ? '#E23151' : undefined }}
                        >
                            Export
                        </Button>
                    </div>
                </div>
            ),
        },
        {
            key: 'project-summary',
            label: 'Project Summary',
            children: (
                <div style={{ display: 'flex', flexDirection: 'column', gap: '16px' }}>
                    <div style={{ display: 'flex', justifyContent: 'flex-end', gap: '8px' }}>
                        <Button onClick={() => { onClose(); resetFields(); }}>
                            Cancel
                        </Button>
                        <Button 
                            type="primary" 
                            onClick={() => handleExport('Project Summary')}
                            style={{ backgroundColor: '#E23151', borderColor: '#E23151' }}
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
            width={500}
            centered
        >
            <ConfigProvider
                    theme={{
                        token: {
                            colorPrimary: '#E23151',
                            borderRadius: 6,
                        },
                        components: {
                            Segmented: {
                                itemSelectedColor: '#E23151',
                                itemHoverColor: '#E23151',
                                itemColor: 'rgba(0, 0, 0, 0.45)',
                                itemActiveBg: '#fff1f0',
                                itemSelectedBg: '#fff1f0',
                                trackBg: '#f5f5f5',
                            },
                        },
                    }}
                >
            <div style={{ display: 'flex', flexDirection: 'column', gap: '12px' }}>
                    <Segmented
                        block
                        value={activeTab}
                        onChange={(value) => setActiveTab(value as string)}
                        options={[
                            { label: 'Resource-wise Progress', value: 'resource-wise-progress' },
                            { label: 'Project Monitoring', value: 'project-monitoring' },
                            { label: 'Project Summary', value: 'project-summary' }
                        ]}
                    />
                
                {items.find(item => item.key === activeTab)?.children}
            </div>
            </ConfigProvider>
        </Modal>
    );
};

export default ExportReportModal;
