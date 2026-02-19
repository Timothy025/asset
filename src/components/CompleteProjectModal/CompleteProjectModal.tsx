import React, { useState } from 'react';
import {
  Modal,
  Button,
  DatePicker,
  message,
  Input,
  Rate
} from 'antd';
import { FontAwesomeIcon } from '@fortawesome/react-fontawesome';
import { faCircleCheck } from '@fortawesome/free-solid-svg-icons';
import dayjs from 'dayjs';
import ChargerDetailsTable, { ChargerData } from '../ChargerDetailsTable';
import { colors } from '../../styles/theme';

interface CompleteProjectModalProps {
  visible: boolean;
  onClose: () => void;
  onComplete: (completionData: any) => void;
  projectName?: string;
  chargerData?: ChargerData[];
  projectPartners?: ProjectPartner[];
}

interface CompletionData {
  completionDate: string;
  selectedChargers: string[];
}

interface ProjectPartner {
  name: string;
  role?: string;
}

interface PartnerRating {
  time: number;
  cost: number;
  quality: number;
  overall: number;
  comments: string;
}

const defaultPartnerRating: PartnerRating = {
  time: 0,
  cost: 0,
  quality: 0,
  overall: 0,
  comments: ''
};

const CompleteProjectModal: React.FC<CompleteProjectModalProps> = ({
  visible,
  onClose,
  onComplete,
  projectName,
  chargerData = [],
  projectPartners = []
}) => {
  const { TextArea } = Input;
  const [selectedRowKeys, setSelectedRowKeys] = useState<React.Key[]>([]);
  const [bulkCompletionDate, setBulkCompletionDate] = useState<string>('');
  const [isPartnerRatingModalVisible, setIsPartnerRatingModalVisible] = useState(false);
  const [pendingCompletionData, setPendingCompletionData] = useState<CompletionData | null>(null);
  const [partnerRatings, setPartnerRatings] = useState<Record<string, PartnerRating>>({});

  const getPartnerKey = (partner: ProjectPartner) => `${partner.name}__${partner.role || ''}`;
  const partnersForRating = projectPartners.filter(partner => partner.name.trim());

  const handleComplete = () => {
    if (selectedRowKeys.length === 0) {
      message.warning('Please select at least one charger to complete');
      return;
    }

    const completionData: CompletionData = {
      completionDate: bulkCompletionDate || dayjs().format('YYYY-MM-DD'),
      selectedChargers: selectedRowKeys.map(key => key.toString())
    };

    const initialRatings = partnersForRating.reduce<Record<string, PartnerRating>>((acc, partner) => {
      acc[getPartnerKey(partner)] = { ...defaultPartnerRating };
      return acc;
    }, {});

    setPendingCompletionData(completionData);
    setPartnerRatings(initialRatings);
    setIsPartnerRatingModalVisible(true);
  };

  const handleCancel = () => {
    setSelectedRowKeys([]);
    setBulkCompletionDate('');
    setPartnerRatings({});
    setPendingCompletionData(null);
    setIsPartnerRatingModalVisible(false);
    onClose();
  };

  const handlePartnerRatingChange = <K extends keyof PartnerRating>(
    partner: ProjectPartner,
    field: K,
    value: PartnerRating[K]
  ) => {
    const partnerKey = getPartnerKey(partner);
    setPartnerRatings(prev => ({
      ...prev,
      [partnerKey]: {
        ...(prev[partnerKey] || defaultPartnerRating),
        [field]: value
      }
    }));
  };

  const handleSavePartnerRatings = () => {
    if (!pendingCompletionData) {
      message.error('Completion data is missing. Please try again.');
      return;
    }

    const incompleteRatings = partnersForRating.filter(partner => {
      const rating = partnerRatings[getPartnerKey(partner)];
      return !rating || rating.time === 0 || rating.cost === 0 || rating.quality === 0 || rating.overall === 0;
    });

    if (incompleteRatings.length > 0) {
      message.warning('Please provide Time, Cost, Quality, and Overall ratings for all partners.');
      return;
    }

    const ratingsPayload = partnersForRating.map(partner => {
      const rating = partnerRatings[getPartnerKey(partner)] || defaultPartnerRating;
      return {
        partnerName: partner.name,
        partnerRole: partner.role,
        time: rating.time,
        cost: rating.cost,
        quality: rating.quality,
        overall: rating.overall,
        comments: rating.comments
      };
    });

    onComplete({
      ...pendingCompletionData,
      partnerRatings: ratingsPayload
    });

    message.success('Project completed successfully!');
    handleCancel();
  };

  return (
    <>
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
    <Modal
      title="Partner Performance Rating"
      open={isPartnerRatingModalVisible}
      onCancel={() => setIsPartnerRatingModalVisible(false)}
      footer={null}
      width={900}
      destroyOnClose
    >
      <div style={{ maxHeight: '60vh', overflowY: 'auto', paddingRight: 4 }}>
        {projectName && (
          <div style={{ fontSize: 12, color: '#8c8c8c', marginBottom: 12 }}>
            Project: {projectName}
          </div>
        )}

        {partnersForRating.length === 0 ? (
          <div style={{ fontSize: 13, color: '#8c8c8c', padding: '12px 0' }}>
            No project partners found for rating.
          </div>
        ) : (
          partnersForRating.map((partner, index) => {
            const partnerKey = getPartnerKey(partner);
            const currentRating = partnerRatings[partnerKey] || defaultPartnerRating;

            return (
              <div
                key={partnerKey}
                style={{
                  border: '1px solid #f0f0f0',
                  borderRadius: 8,
                  padding: 16,
                  marginBottom: index === partnersForRating.length - 1 ? 0 : 12,
                  backgroundColor: '#fff'
                }}
              >
                <div style={{ display: 'flex', justifyContent: 'space-between', gap: 12, marginBottom: 12 }}>
                  <div style={{ fontSize: 14, fontWeight: 600, color: '#1f1f1f' }}>{partner.name}</div>
                  <div style={{ fontSize: 12, color: '#8c8c8c' }}>{partner.role || 'Partner'}</div>
                </div>

                <div style={{ display: 'grid', gridTemplateColumns: '1fr 1fr 1fr 1fr', gap: 16, marginBottom: 12 }}>
                  <div>
                    <div style={{ fontSize: 12, color: '#595959', marginBottom: 6 }}>Time</div>
                    <Rate
                      value={currentRating.time}
                      onChange={(value) => handlePartnerRatingChange(partner, 'time', value)}
                    />
                  </div>
                  <div>
                    <div style={{ fontSize: 12, color: '#595959', marginBottom: 6 }}>Cost</div>
                    <Rate
                      value={currentRating.cost}
                      onChange={(value) => handlePartnerRatingChange(partner, 'cost', value)}
                    />
                  </div>
                  <div>
                    <div style={{ fontSize: 12, color: '#595959', marginBottom: 6 }}>Quality</div>
                    <Rate
                      value={currentRating.quality}
                      onChange={(value) => handlePartnerRatingChange(partner, 'quality', value)}
                    />
                  </div>
                  <div>
                    <div style={{ fontSize: 12, color: '#595959', marginBottom: 6 }}>Overall Rating</div>
                    <Rate
                      value={currentRating.overall}
                      onChange={(value) => handlePartnerRatingChange(partner, 'overall', value)}
                    />
                  </div>
                </div>

                <div>
                  <div style={{ fontSize: 12, color: '#595959', marginBottom: 6 }}>Comments</div>
                  <TextArea
                    rows={3}
                    value={currentRating.comments}
                    onChange={(event) => handlePartnerRatingChange(partner, 'comments', event.target.value)}
                    placeholder="Add comments for this partner"
                  />
                </div>
              </div>
            );
          })
        )}
      </div>

      <div
        style={{
          display: 'flex',
          justifyContent: 'flex-end',
          gap: 8,
          paddingTop: 16,
          marginTop: 16,
          borderTop: '1px solid #f0f0f0'
        }}
      >
        <Button onClick={() => setIsPartnerRatingModalVisible(false)}>
          Back
        </Button>
        <Button
          type="primary"
          onClick={handleSavePartnerRatings}
          style={{
            backgroundColor: colors.primary.main,
            borderColor: colors.primary.main
          }}
        >
          Save
        </Button>
      </div>
    </Modal>
    </>
  );
};

export default CompleteProjectModal;
