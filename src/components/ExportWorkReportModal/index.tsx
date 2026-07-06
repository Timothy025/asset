import React, { useState } from 'react';
import { Modal, DatePicker, Button, Typography, message, Segmented, ConfigProvider } from 'antd';

const { RangePicker } = DatePicker;
const { Text } = Typography;

interface ExportWorkReportModalProps {
    visible: boolean;
    onClose: () => void;
}

const ExportWorkReportModal: React.FC<ExportWorkReportModalProps> = ({ visible, onClose }) => {
    const [dateRange, setDateRange] = useState<any>(null);
    const [activeTab, setActiveTab] = useState<string>('export-work');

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
        setActiveTab('export-work');
    };

    const items = [
        {
            key: 'export-work',
            children: (
                <div style={{ display: 'flex', flexDirection: 'column', gap: '16px' }}>
                    <div style={{ display: 'flex', flexDirection: 'column', gap: '4px' }}>
                        <Text strong style={{ fontSize: '14px' }}>Export Work Report</Text>
                    </div>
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
                            onClick={() => handleExport('Export Work')}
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
            key: 'monitoring',
            children: (
                <div style={{ display: 'flex', flexDirection: 'column', gap: '16px' }}>
                    <div style={{ display: 'flex', flexDirection: 'column', gap: '4px' }}>
                        <Text strong style={{ fontSize: '14px' }}>Service Work Monitoring Report</Text>
                    </div>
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
                            onClick={() => handleExport('Monitoring')}
                            disabled={!dateRange}
                            style={{ backgroundColor: dateRange ? '#E23151' : undefined, borderColor: dateRange ? '#E23151' : undefined }}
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
                            { label: 'Export Work', value: 'export-work' },
                            { label: 'Service Work Monitoring', value: 'monitoring' }
                        ]}
                    />
                    
                    {items.find(item => item.key === activeTab)?.children}
                </div>
            </ConfigProvider>
        </Modal>
    );
};

export default ExportWorkReportModal;
