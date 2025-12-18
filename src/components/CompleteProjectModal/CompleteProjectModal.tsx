import React, { useState } from 'react';
import {
  Modal,
  Button,
  DatePicker,
  message
} from 'antd';
import { FontAwesomeIcon } from '@fortawesome/react-fontawesome';
import { faCircleCheck } from '@fortawesome/free-solid-svg-icons';
import dayjs from 'dayjs';
import ChargerDetailsTable, { ChargerData } from '../ChargerDetailsTable';

interface CompleteProjectModalProps {
  visible: boolean;
  onClose: () => void;
  onComplete: (completionData: any) => void;
  projectName?: string;
  chargerData?: ChargerData[];
}

interface CompletionData {
  completionDate: string;
  selectedChargers: string[];
}

const CompleteProjectModal: React.FC<CompleteProjectModalProps> = ({
  visible,
  onClose,
  onComplete,
  projectName,
  chargerData = []
}) => {
  const [selectedRowKeys, setSelectedRowKeys] = useState<React.Key[]>([]);
  const [bulkCompletionDate, setBulkCompletionDate] = useState<string>('');

  const handleComplete = () => {
    if (selectedRowKeys.length === 0) {
      message.warning('Please select at least one charger to complete');
      return;
    }

    const completionData: CompletionData = {
      completionDate: bulkCompletionDate || dayjs().format('YYYY-MM-DD'),
      selectedChargers: selectedRowKeys.map(key => key.toString())
    };
    
    onComplete(completionData);
    message.success('Project completed successfully!');
    onClose();
  };

  const handleCancel = () => {
    setSelectedRowKeys([]);
    setBulkCompletionDate('');
    onClose();
  };

  return (
    <Modal
      title={
        <div style={{ display: 'flex', alignItems: 'center', gap: '8px' }}>
          <FontAwesomeIcon icon={faCircleCheck} style={{ color: '#52c41a' }} />
          <span>Complete Project</span>
        </div>
      }
      open={visible}
      onCancel={handleCancel}
      maskClosable={true}
      footer={null}
      width={1200}
      destroyOnClose
      style={{ top: 20 }}
    >
      <div style={{ 
        maxHeight: '70vh', 
        overflowY: 'auto',
        padding: '0'
      }}>
        {/* Instructions */}
        <div style={{ 
          marginBottom: '16px',
          padding: '0'
        }}>
          <div style={{ fontSize: '13px', color: '#262626', fontWeight: '500', marginBottom: '12px' }}>
            Select the chargers to be completed
          </div>
          
          {/* Bulk Date Picker - Shows when multiple chargers are selected */}
          {selectedRowKeys && selectedRowKeys.length > 1 && (
            <div style={{ 
              marginBottom: '12px',
              display: 'flex',
              justifyContent: 'flex-end'
            }}>
              <DatePicker
                value={bulkCompletionDate ? dayjs(bulkCompletionDate) : null}
                onChange={(date, dateString) => setBulkCompletionDate(dateString as string)}
                style={{ 
                  width: '200px',
                  fontSize: '12px'
                }}
                format="YYYY-MM-DD"
                placeholder="Set completion date for all selected"
                size="small"
              />
            </div>
          )}
        </div>

        {/* Charger Details Section */}
        <div style={{ marginBottom: '16px' }}>
          <div style={{ padding: '0' }}>
            <ChargerDetailsTable
              data={chargerData}
              onDataChange={() => {}} // Disable data changes to prevent infinite loop
              selectedRowKeys={selectedRowKeys}
              onSelectionChange={setSelectedRowKeys}
            />
          </div>
        </div>

        <div style={{ 
          display: 'flex', 
          gap: '8px', 
          justifyContent: 'flex-end',
          paddingTop: '16px',
          borderTop: '1px solid #f0f0f0'
        }}>
          <Button
            onClick={handleCancel}
            style={{
              backgroundColor: '#f5f5f5',
              border: '1px solid #f0f0f0',
              borderRadius: '6px',
              color: '#666',
              fontSize: '12px',
              padding: '4px 12px',
              height: '28px'
            }}
          >
            Cancel
          </Button>
          <Button
            onClick={handleComplete}
            style={{
              backgroundColor: '#52c41a',
              borderColor: '#52c41a',
              borderRadius: '6px',
              color: 'white',
              fontSize: '12px',
              padding: '4px 12px',
              height: '28px'
            }}
          >
            Complete Project
          </Button>
        </div>
      </div>
    </Modal>
  );
};

export default CompleteProjectModal;
