import React, { useEffect, useMemo, useState } from 'react';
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
  defaultLiveFromDate?: string;
}

interface CompletionData {
  completionDate: string;
  selectedChargers: string[];
  chargerLiveDates?: Record<string, string>;
}

interface ProjectPartner {
  name: string;
  role?: string;
}

interface PartnerRating {
  time: number;
  cost: number;
  quality: number;
  comments: string;
}

const defaultPartnerRating: PartnerRating = {
  time: 0,
  cost: 0,
  quality: 0,
  comments: ''
};

const CompleteProjectModal: React.FC<CompleteProjectModalProps> = ({
  visible,
  onClose,
  onComplete,
  projectName,
  chargerData = [],
  projectPartners = [],
  defaultLiveFromDate
}) => {
  const [bulkCompletionDate, setBulkCompletionDate] = useState<string>('');
  const [isPartnerRatingModalVisible, setIsPartnerRatingModalVisible] = useState(false);
  const [pendingCompletionData, setPendingCompletionData] = useState<CompletionData | null>(null);
  const [partnerRatings, setPartnerRatings] = useState<Record<string, PartnerRating>>({});
  const [chargerLiveDates, setChargerLiveDates] = useState<Record<string, string>>({});

  const completionChargerData = useMemo(
    () =>
      chargerData.map((charger, index) => ({
        ...charger,
        cpid: charger.cpid?.trim() ? charger.cpid : `CPID-${String(index + 1).padStart(4, '0')}`,
        serialNumber: charger.serialNumber?.trim()
          ? charger.serialNumber
          : `SN-${String(index + 1).padStart(5, '0')}`
      })),
    [chargerData]
  );
  const allChargerKeys = completionChargerData.map((charger) => charger.key);

  const getPartnerKey = (partner: ProjectPartner) => `${partner.name}__${partner.role || ''}`;
  const partnersForRating = projectPartners.filter(partner => partner.name.trim());

  useEffect(() => {
    if (!visible) return;

    const fallbackDate = bulkCompletionDate || defaultLiveFromDate || dayjs().format('YYYY-MM-DD');
    setChargerLiveDates((prev) => {
      const nextDates: Record<string, string> = {};
      completionChargerData.forEach((charger) => {
        nextDates[charger.key] = prev[charger.key] || fallbackDate;
      });
      return nextDates;
    });
  }, [visible, completionChargerData, bulkCompletionDate, defaultLiveFromDate]);

  const handleComplete = () => {
    if (allChargerKeys.length === 0) {
      message.warning('No chargers found to complete');
      return;
    }

    const completionData: CompletionData = {
      completionDate: bulkCompletionDate || dayjs().format('YYYY-MM-DD'),
      selectedChargers: allChargerKeys.map((key) => key.toString()),
      chargerLiveDates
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
    setBulkCompletionDate('');
    setChargerLiveDates({});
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
      return !rating || rating.time === 0 || rating.cost === 0 || rating.quality === 0;
    });

    if (incompleteRatings.length > 0) {
      message.warning('Please provide Time, Cost, and Quality ratings for all partners.');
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
      destroyOnHidden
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
            All listed chargers will be completed
          </div>
          
          {/* Bulk Date Picker - Applies to all chargers in this completion */}
          {completionChargerData.length > 1 && (
            <div style={{ 
              marginBottom: '12px',
              display: 'flex',
              justifyContent: 'flex-end'
            }}>
              <DatePicker
                value={bulkCompletionDate ? dayjs(bulkCompletionDate) : null}
                onChange={(_, dateString) => {
                  const normalizedDate = dateString as string;
                  setBulkCompletionDate(normalizedDate);
                  if (normalizedDate) {
                    const nextDates: Record<string, string> = {};
                    completionChargerData.forEach((charger) => {
                      nextDates[charger.key] = normalizedDate;
                    });
                    setChargerLiveDates(nextDates);
                  }
                }}
                style={{ 
                  width: '200px',
                  fontSize: '12px'
                }}
                format="YYYY-MM-DD"
                placeholder="Set Live From for all"
                size="small"
              />
            </div>
          )}
        </div>

        {/* Charger Details Section */}
        <div style={{ marginBottom: '16px' }}>
          <div style={{ padding: '0' }}>
            <ChargerDetailsTable
              data={completionChargerData}
              onDataChange={() => {}} // Disable data changes to prevent infinite loop
              hideRowSelection={true}
              liveDates={chargerLiveDates}
              onLiveDatesChange={setChargerLiveDates}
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
      width={1320}
      destroyOnHidden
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
          <div style={{ border: '1px solid #f0f0f0', borderRadius: 8, overflow: 'hidden' }}>
            <div
              style={{
                display: 'grid',
                gridTemplateColumns: '170px 120px 155px 155px 155px minmax(320px, 1.3fr)',
                columnGap: 16,
                rowGap: 10,
                alignItems: 'center',
                padding: '10px 12px',
                background: '#fafafa',
                borderBottom: '1px solid #f0f0f0',
                fontSize: 12,
                fontWeight: 600,
                color: '#595959'
              }}
            >
              <span>Partner</span>
              <span>Role</span>
              <span>Time</span>
              <span>Cost</span>
              <span>Quality</span>
              <span>Comments</span>
            </div>

            {partnersForRating.map((partner, index) => {
              const partnerKey = getPartnerKey(partner);
              const currentRating = partnerRatings[partnerKey] || defaultPartnerRating;

              return (
                <div
                  key={partnerKey}
                  style={{
                    display: 'grid',
                    gridTemplateColumns: '170px 120px 155px 155px 155px minmax(320px, 1.3fr)',
                    columnGap: 16,
                    rowGap: 10,
                    alignItems: 'center',
                    padding: '10px 12px',
                    borderBottom: index === partnersForRating.length - 1 ? 'none' : '1px solid #f5f5f5',
                    backgroundColor: '#fff'
                  }}
                >
                  <div style={{ fontSize: 13, fontWeight: 500, color: '#1f1f1f' }}>{partner.name}</div>
                  <div>
                    <span
                      style={{
                        display: 'inline-flex',
                        alignItems: 'center',
                        padding: '2px 8px',
                        borderRadius: 999,
                        border: '1px solid #d9d9d9',
                        background: '#fafafa',
                        fontSize: 11,
                        color: '#595959',
                        fontWeight: 500
                      }}
                    >
                      {partner.role || 'Partner'}
                    </span>
                  </div>
                  <div style={{ whiteSpace: 'nowrap' }}>
                    <Rate
                      value={currentRating.time}
                      onChange={(value) => handlePartnerRatingChange(partner, 'time', value)}
                    />
                  </div>
                  <div style={{ whiteSpace: 'nowrap' }}>
                    <Rate
                      value={currentRating.cost}
                      onChange={(value) => handlePartnerRatingChange(partner, 'cost', value)}
                    />
                  </div>
                  <div style={{ whiteSpace: 'nowrap' }}>
                    <Rate
                      value={currentRating.quality}
                      onChange={(value) => handlePartnerRatingChange(partner, 'quality', value)}
                    />
                  </div>
                  <Input
                    value={currentRating.comments}
                    onChange={(event) => handlePartnerRatingChange(partner, 'comments', event.target.value)}
                    placeholder="Add comments"
                    size="small"
                    style={{ width: '100%' }}
                  />
                </div>
              );
            })}
          </div>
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
