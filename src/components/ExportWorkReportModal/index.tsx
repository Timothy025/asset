import React, { useState } from 'react';
import { Modal, DatePicker, Button, Typography, message, ConfigProvider } from 'antd';

const { RangePicker } = DatePicker;
const { Text } = Typography;

interface ExportWorkReportModalProps {
    visible: boolean;
    onClose: () => void;
}

const ExportWorkReportModal: React.FC<ExportWorkReportModalProps> = ({ visible, onClose }) => {
    const [dateRange, setDateRange] = useState<any>(null);

    const handleExport = () => {
        if (!dateRange) {
            message.warning('Please select a date range first');
            return;
        }
        
        message.success('Exporting Service Work Monitoring Report for selected date range...');
        onClose();
        resetFields();
    };

    const resetFields = () => {
        setDateRange(null);
    };

    return (
        <Modal
            title="Export Report"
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
                }}
            >
                <div style={{ display: 'flex', flexDirection: 'column', gap: '12px', paddingTop: '12px' }}>
                    <div style={{ display: 'flex', flexDirection: 'column', gap: '4px' }}>
                        <Text strong style={{ fontSize: '14px' }}>Service Work Monitoring Report</Text>
                    </div>
                    <div style={{ display: 'flex', flexDirection: 'column', gap: '4px', marginTop: '8px' }}>
                        <Text strong style={{ fontSize: '12px' }}>Date Range</Text>
                        <RangePicker 
                            style={{ width: '100%' }} 
                            value={dateRange}
                            onChange={(dates) => setDateRange(dates)}
                        />
                    </div>
                    <div style={{ display: 'flex', justifyContent: 'flex-end', gap: '8px', marginTop: '16px' }}>
                        <Button onClick={() => { onClose(); resetFields(); }}>
                            Cancel
                        </Button>
                        <Button 
                            type="primary" 
                            onClick={handleExport}
                            disabled={!dateRange}
                            style={{ backgroundColor: dateRange ? '#E23151' : undefined, borderColor: dateRange ? '#E23151' : undefined }}
                        >
                            Export
                        </Button>
                    </div>
                </div>
            </ConfigProvider>
        </Modal>
    );
};

export default ExportWorkReportModal;
