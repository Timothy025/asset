import React, { useState } from 'react';
import { Modal, DatePicker, Button, Typography, message } from 'antd';

const { RangePicker } = DatePicker;
const { Text } = Typography;

interface ExportReportModalProps {
    visible: boolean;
    onClose: () => void;
}

const ExportReportModal: React.FC<ExportReportModalProps> = ({ visible, onClose }) => {
    const [dateRange, setDateRange] = useState<any>(null);

    const handleExport = () => {
        if (!dateRange) {
            message.warning('Please select a date range first');
            return;
        }
        message.success('Exporting report for selected date range...');
        onClose();
        setDateRange(null);
    };

    const handleExportAll = () => {
        message.success('Exporting all reports...');
        onClose();
        setDateRange(null);
    };

    return (
        <Modal
            title="Export Reports"
            open={visible}
            onCancel={onClose}
            footer={null}
            width={450}
        >
            <div style={{ display: 'flex', flexDirection: 'column', gap: '12px', padding: '8px 0' }}>
                <Text>Select a date range to export specific reports, or export everything.</Text>
                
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
                        Export All Reports
                    </Button>
                </div>

                <div style={{ display: 'flex', justifyContent: 'flex-end', gap: '8px', marginTop: '8px' }}>
                    <Button onClick={onClose}>
                        Cancel
                    </Button>
                    <Button 
                        type="primary" 
                        onClick={handleExport}
                        disabled={!dateRange}
                        style={{ backgroundColor: '#E23151', borderColor: '#E23151', color: 'white' }}
                    >
                        Export
                    </Button>
                </div>
            </div>
        </Modal>
    );
};

export default ExportReportModal;
