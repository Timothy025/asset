import React, { useState, useEffect } from 'react';
import { Modal, Card, Row, Col, Select, Tag, Button, Alert, Space } from 'antd';
import { FontAwesomeIcon } from '@fortawesome/react-fontawesome';
import { faChargingStation, faShieldHalved, faUsers, faUserCheck, faArrowLeft, faCheck } from '@fortawesome/free-solid-svg-icons';
import './StationPolicyAssignmentModal.css';

const { Option } = Select;

export interface StationWorkSummary {
  id: string;
  title: string;
  cpId?: string;
  charger?: string;
  stationName: string;
  assignee?: string;
}

export interface StationAssignment {
  stationName: string;
  policyId: string;
  policyName: string;
  teamLead: string;
  teamMembers: string[];
  primaryApprover: string;
  secondaryApprover?: string;
}

export interface StationPolicyConfig {
  stationName: string;
  policyId: string;
  policyName: string;
  defaultLead: string;
  defaultMembers: string[];
  primaryApprover: string;
  secondaryApprover?: string;
}

export const STATION_POLICY_DEFAULTS: Record<string, StationPolicyConfig> = {
  'Shell Recharge': {
    stationName: 'Shell Recharge',
    policyId: 'POL-SR-01',
    policyName: 'Downtown Hub PM Policy',
    defaultLead: 'James Carter',
    defaultMembers: ['Marcus Hale', 'Elena Rostova'],
    primaryApprover: 'Sarah Johnson',
    secondaryApprover: 'Alex Turner'
  },
  'Tesco Extra': {
    stationName: 'Tesco Extra',
    policyId: 'POL-TE-02',
    policyName: 'Commercial Retail PM Policy',
    defaultLead: 'Mike Wilson',
    defaultMembers: ['Lisa Brown', 'Tom Clark'],
    primaryApprover: 'Emily Davis',
    secondaryApprover: 'Alex Turner'
  },
  'Heathrow T5': {
    stationName: 'Heathrow T5',
    policyId: 'POL-HT-03',
    policyName: 'Airport Fleet & Critical Infrastructure Policy',
    defaultLead: 'David Foster',
    defaultMembers: ['Lisa Brown', 'David Kim'],
    primaryApprover: 'Manager Craig',
    secondaryApprover: 'Sarah Johnson'
  },
  'Westfield': {
    stationName: 'Westfield',
    policyId: 'POL-WF-04',
    policyName: 'Shopping Center High-Power PM Policy',
    defaultLead: 'Alice Cooper',
    defaultMembers: ['Emma Green', 'Tom Clark'],
    primaryApprover: 'David Lee',
    secondaryApprover: 'Sarah Johnson'
  },
  'Moto Services': {
    stationName: 'Moto Services',
    policyId: 'POL-MS-05',
    policyName: 'Motorway Service PM Policy',
    defaultLead: 'Emma Green',
    defaultMembers: ['Tom Clark'],
    primaryApprover: 'Emily Davis',
    secondaryApprover: 'Alex Turner'
  },
  'Pune Central Station': {
    stationName: 'Pune Central Station',
    policyId: 'POL-PC-06',
    policyName: 'Central Transit Hub PM Policy',
    defaultLead: 'John Smith',
    defaultMembers: ['Tim', 'Marcus Hale'],
    primaryApprover: 'Alex Turner',
    secondaryApprover: 'Sarah Johnson'
  },
  'Victory Tata Showroom': {
    stationName: 'Victory Tata Showroom',
    policyId: 'POL-VT-07',
    policyName: 'Dealer Showroom Standard Policy',
    defaultLead: 'Daniel Brooks',
    defaultMembers: ['Marcus Hale'],
    primaryApprover: 'Mike Wilson',
    secondaryApprover: 'Alex Turner'
  },
  'Nexus Mall Bangalore': {
    stationName: 'Nexus Mall Bangalore',
    policyId: 'POL-NM-08',
    policyName: 'Regional Mall Fast-Charger Policy',
    defaultLead: 'James Carter',
    defaultMembers: ['Elena Rostova'],
    primaryApprover: 'Alex Turner',
    secondaryApprover: 'Sarah Johnson'
  },
  'Highway Stop Plaza': {
    stationName: 'Highway Stop Plaza',
    policyId: 'POL-HS-09',
    policyName: 'Highway Plaza Quick-Service Policy',
    defaultLead: 'Mike Wilson',
    defaultMembers: ['Lisa Wong'],
    primaryApprover: 'Manager Craig',
    secondaryApprover: 'David Lee'
  },
  'Shell Station Central': {
    stationName: 'Shell Station Central',
    policyId: 'POL-SC-10',
    policyName: 'Urban Fuel & Charge Standard Policy',
    defaultLead: 'John Smith',
    defaultMembers: ['Marcus Hale'],
    primaryApprover: 'Sarah Johnson',
    secondaryApprover: 'Alex Turner'
  }
};

export const getStationPolicyConfig = (stationName: string): StationPolicyConfig => {
  const matchKey = Object.keys(STATION_POLICY_DEFAULTS).find(
    (k) => k.toLowerCase() === stationName.toLowerCase() || stationName.toLowerCase().includes(k.toLowerCase())
  );
  if (matchKey) {
    return STATION_POLICY_DEFAULTS[matchKey];
  }
  return {
    stationName,
    policyId: `POL-${stationName.slice(0, 3).toUpperCase()}-99`,
    policyName: `${stationName} Maintenance Policy`,
    defaultLead: 'James Carter',
    defaultMembers: ['Marcus Hale'],
    primaryApprover: 'Sarah Johnson',
    secondaryApprover: 'Alex Turner'
  };
};

export interface StationPolicyAssignmentModalProps {
  visible: boolean;
  onCancel: () => void;
  onConfirm: (assignments: Record<string, StationAssignment>) => void;
  primaryStationName: string;
  primaryWorkTitle: string;
  primaryChargePoint?: string;
  primaryFormValues: {
    teamLead?: string;
    teamMembers?: string[];
    primaryApprover?: string;
    secondaryApprover?: string;
  };
  linkedWorks: StationWorkSummary[];
  isCreate?: boolean;
}

export const StationPolicyAssignmentModal: React.FC<StationPolicyAssignmentModalProps> = ({
  visible,
  onCancel,
  onConfirm,
  primaryStationName,
  primaryWorkTitle,
  primaryChargePoint,
  primaryFormValues,
  linkedWorks,
  isCreate = false
}) => {
  const [assignments, setAssignments] = useState<Record<string, StationAssignment>>({});

  // Group stations when modal becomes visible
  useEffect(() => {
    if (!visible) return;

    const allStationNames = Array.from(
      new Set([primaryStationName, ...linkedWorks.map((w) => w.stationName)].filter(Boolean))
    );

    const initialMap: Record<string, StationAssignment> = {};

    allStationNames.forEach((stationName) => {
      const config = getStationPolicyConfig(stationName);

      if (stationName === primaryStationName) {
        initialMap[stationName] = {
          stationName,
          policyId: config.policyId,
          policyName: config.policyName,
          teamLead: primaryFormValues.teamLead || config.defaultLead,
          teamMembers: primaryFormValues.teamMembers?.length ? primaryFormValues.teamMembers : config.defaultMembers,
          primaryApprover: primaryFormValues.primaryApprover || config.primaryApprover,
          secondaryApprover: primaryFormValues.secondaryApprover || config.secondaryApprover
        };
      } else {
        const stWorks = linkedWorks.filter((w) => w.stationName === stationName);
        const existingAssignee = stWorks.find((w) => w.assignee && w.assignee !== 'UnAssigned')?.assignee;

        initialMap[stationName] = {
          stationName,
          policyId: config.policyId,
          policyName: config.policyName,
          teamLead: existingAssignee || config.defaultLead,
          teamMembers: config.defaultMembers,
          primaryApprover: config.primaryApprover,
          secondaryApprover: config.secondaryApprover
        };
      }
    });

    setAssignments(initialMap);
  }, [visible, primaryStationName, primaryFormValues, linkedWorks]);

  const updateStationField = (stationName: string, field: keyof StationAssignment, value: any) => {
    setAssignments((prev) => ({
      ...prev,
      [stationName]: {
        ...prev[stationName],
        [field]: value
      }
    }));
  };

  const allStationNames = Array.from(
    new Set([primaryStationName, ...linkedWorks.map((w) => w.stationName)].filter(Boolean))
  );

  const totalWorksCount = (primaryStationName ? 1 : 0) + linkedWorks.length;

  const handleConfirm = () => {
    onConfirm(assignments);
  };

  return (
    <Modal
      open={visible}
      onCancel={onCancel}
      footer={null}
      width={780}
      className="station-policy-assignment-modal"
      centered
      destroyOnClose
    >
      <div className="station-policy-modal-header">
        <div className="station-policy-modal-icon">
          <FontAwesomeIcon icon={faShieldHalved} />
        </div>
        <div>
          <h3 className="station-policy-modal-title">Review Station Policy & Assignees</h3>
          <p className="station-policy-modal-subtitle">
            Selected works span <strong>{allStationNames.length} different stations</strong> governed by separate maintenance policies.
            Verify or customize the team lead, members, and approvers for each station below.
          </p>
        </div>
      </div>

      <Alert
        message="Different Policies Detected"
        description="Chargers from nearby stations operate under independent policies. Assignees and approvers for each station are pre-populated based on their policy settings and existing assignments."
        type="info"
        showIcon
        style={{ marginBottom: 16, borderRadius: 6, fontSize: 13 }}
      />

      <div className="station-cards-container">
        {allStationNames.map((stationName) => {
          const config = getStationPolicyConfig(stationName);
          const currentAssignment = assignments[stationName] || {
            stationName,
            policyId: config.policyId,
            policyName: config.policyName,
            teamLead: config.defaultLead,
            teamMembers: config.defaultMembers,
            primaryApprover: config.primaryApprover,
            secondaryApprover: config.secondaryApprover
          };

          const isPrimary = stationName === primaryStationName;
          const stWorks = linkedWorks.filter((w) => w.stationName === stationName);

          return (
            <Card
              key={stationName}
              size="small"
              className="station-policy-card"
              title={
                <div className="station-policy-card-header">
                  <div style={{ display: 'flex', alignItems: 'center', gap: 8 }}>
                    <span className="station-badge-icon">
                      <FontAwesomeIcon icon={faChargingStation} />
                    </span>
                    <span className="station-title-text">{stationName}</span>
                    {isPrimary && (
                      <Tag color="red" style={{ borderRadius: 4, fontWeight: 600, fontSize: 11 }}>
                        Primary Station
                      </Tag>
                    )}
                  </div>
                  <Tag className="policy-badge-tag">
                    <FontAwesomeIcon icon={faShieldHalved} style={{ marginRight: 5, color: '#E23151' }} />
                    Policy: <strong>{currentAssignment.policyName}</strong>
                  </Tag>
                </div>
              }
            >
              {/* Included Works Summary */}
              <div className="station-works-summary">
                <div className="station-works-summary-label">
                  Works to issue for this station ({isPrimary ? stWorks.length + 1 : stWorks.length}):
                </div>
                <div className="station-works-tags">
                  {isPrimary && (
                    <Tag className="station-work-tag primary">
                      <strong>{isCreate ? 'New Work' : 'Primary Work'}</strong>
                      {primaryChargePoint ? ` (${primaryChargePoint})` : ''} - {primaryWorkTitle || 'Preventive Maintenance'}
                    </Tag>
                  )}
                  {stWorks.map((work) => (
                    <Tag key={work.id} className="station-work-tag">
                      <strong>{work.id}</strong>
                      {work.cpId ? ` (${work.cpId})` : ''} - {work.title}
                    </Tag>
                  ))}
                </div>
              </div>

              {/* Assignment Controls */}
              <Row gutter={16} style={{ marginTop: 12 }}>
                <Col span={12}>
                  <div className="assignment-field-label">
                    <span>Team Lead (Assignee) <span style={{ color: '#ff4d4f' }}>*</span></span>
                  </div>
                  <Select
                    value={currentAssignment.teamLead}
                    onChange={(val) => updateStationField(stationName, 'teamLead', val)}
                    placeholder="Select team lead"
                    style={{ width: '100%' }}
                  >
                    <Option value="John Smith">John Smith</Option>
                    <Option value="Mike Wilson">Mike Wilson</Option>
                    <Option value="Sarah Johnson">Sarah Johnson</Option>
                    <Option value="James Carter">James Carter</Option>
                    <Option value="David Foster">David Foster</Option>
                    <Option value="Emma Green">Emma Green</Option>
                    <Option value="Lisa Brown">Lisa Brown</Option>
                    <Option value="Alice Cooper">Alice Cooper</Option>
                    <Option value="Daniel Brooks">Daniel Brooks</Option>
                  </Select>
                </Col>
                <Col span={12}>
                  <div className="assignment-field-label">
                    <span>Team Members</span>
                  </div>
                  <Select
                    mode="multiple"
                    value={currentAssignment.teamMembers}
                    onChange={(val) => updateStationField(stationName, 'teamMembers', val)}
                    placeholder="Select team members"
                    style={{ width: '100%' }}
                    maxTagCount="responsive"
                  >
                    <Option value="Marcus Hale">Marcus Hale</Option>
                    <Option value="Elena Rostova">Elena Rostova</Option>
                    <Option value="Tom Clark">Tom Clark</Option>
                    <Option value="Lisa Wong">Lisa Wong</Option>
                    <Option value="David Foster">David Foster</Option>
                    <Option value="Emma Green">Emma Green</Option>
                    <Option value="Lisa Brown">Lisa Brown</Option>
                    <Option value="David Kim">David Kim</Option>
                  </Select>
                </Col>
              </Row>

              <Row gutter={16} style={{ marginTop: 12 }}>
                <Col span={12}>
                  <div className="assignment-field-label">
                    <span>Primary Approver</span>
                  </div>
                  <Select
                    value={currentAssignment.primaryApprover}
                    onChange={(val) => updateStationField(stationName, 'primaryApprover', val)}
                    placeholder="Select primary approver"
                    style={{ width: '100%' }}
                    allowClear
                  >
                    <Option value="Sarah Johnson">Sarah Johnson</Option>
                    <Option value="Alex Turner">Alex Turner</Option>
                    <Option value="Emily Davis">Emily Davis</Option>
                    <Option value="Manager Craig">Manager Craig</Option>
                    <Option value="David Lee">David Lee</Option>
                    <Option value="Mike Wilson">Mike Wilson</Option>
                  </Select>
                </Col>
                <Col span={12}>
                  <div className="assignment-field-label">
                    <span>Secondary Approver</span>
                  </div>
                  <Select
                    value={currentAssignment.secondaryApprover}
                    onChange={(val) => updateStationField(stationName, 'secondaryApprover', val)}
                    placeholder="Select secondary approver"
                    style={{ width: '100%' }}
                    allowClear
                  >
                    <Option value="Alex Turner">Alex Turner</Option>
                    <Option value="Sarah Johnson">Sarah Johnson</Option>
                    <Option value="Emily Davis">Emily Davis</Option>
                    <Option value="Manager Craig">Manager Craig</Option>
                    <Option value="David Lee">David Lee</Option>
                    <Option value="Mike Wilson">Mike Wilson</Option>
                  </Select>
                </Col>
              </Row>
            </Card>
          );
        })}
      </div>

      <div className="station-policy-modal-footer">
        <Button onClick={onCancel} icon={<FontAwesomeIcon icon={faArrowLeft} />}>
          Back to Work Details
        </Button>
        <Button
          type="primary"
          onClick={handleConfirm}
          className="station-policy-confirm-btn"
          icon={<FontAwesomeIcon icon={faCheck} />}
        >
          {isCreate ? `Confirm & Create (${totalWorksCount} Works)` : `Confirm & Issue (${totalWorksCount} Works)`}
        </Button>
      </div>
    </Modal>
  );
};

export default StationPolicyAssignmentModal;
