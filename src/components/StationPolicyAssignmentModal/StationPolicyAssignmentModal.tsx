import dayjs from 'dayjs';
import React, { useState, useEffect } from 'react';
import { Modal, Card, Row, Col, Select, Tag, Button, Space, Table, Tooltip, DatePicker } from 'antd';
import { FontAwesomeIcon } from '@fortawesome/react-fontawesome';
import { faUsers, faUserCheck, faArrowLeft, faCheck } from '@fortawesome/free-solid-svg-icons';
import './StationPolicyAssignmentModal.css';

const { Option } = Select;

export interface StationWorkSummary {
  id: string;
  title: string;
  cpId?: string;
  charger?: string;
  stationName: string;
  assignee?: string;
  priority?: string | number;
  dateRange?: string;
}

export interface StationAssignment {
  stationName: string;
  policyId: string;
  policyName: string;
  primaryApprover?: string;
  secondaryApprover?: string;
  teamLead?: string;
  teamMembers?: string[];
  priority?: string;
  dateRange?: [string, string];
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

export const ALL_TECHNICIAN_OPTIONS = [
  'Alice Cooper',
  'Bob Davis',
  'Carol Evans',
  'Daniel Brooks',
  'David Foster',
  'David Kim',
  'David Lee',
  'Elena Rostova',
  'Emily Davis',
  'Emma Green',
  'James Carter',
  'John Smith',
  'Lisa Brown',
  'Lisa Wong',
  'Manager Craig',
  'Marcus Hale',
  'Mike Wilson',
  'Sarah Johnson',
  'Tim',
  'Tom Clark'
];

const parseDateRange = (val: any): [string, string] => {
  if (Array.isArray(val) && val.length >= 2 && val[0] && val[1]) {
    const s = dayjs(val[0]).isValid() ? dayjs(val[0]).format('YYYY-MM-DD') : dayjs().format('YYYY-MM-DD');
    const e = dayjs(val[1]).isValid() ? dayjs(val[1]).format('YYYY-MM-DD') : dayjs().add(6, 'day').format('YYYY-MM-DD');
    return [s, e];
  }
  if (typeof val === 'string' && val.trim()) {
    const s = dayjs(val).isValid() ? dayjs(val).format('YYYY-MM-DD') : dayjs().format('YYYY-MM-DD');
    const e = dayjs(s).add(6, 'day').format('YYYY-MM-DD');
    return [s, e];
  }
  const s = dayjs().format('YYYY-MM-DD');
  const e = dayjs().add(6, 'day').format('YYYY-MM-DD');
  return [s, e];
};

const normalizePriority = (p?: string | number): string => {
  if (!p) return 'Medium';
  const str = String(p).toLowerCase();
  if (str === '1' || str === 'urgent' || str === 'highest') return 'Urgent';
  if (str === '2' || str === 'high') return 'High';
  if (str === '3' || str === 'medium') return 'Medium';
  if (str === '4' || str === 'low' || str === 'lowest') return 'Low';
  return 'Medium';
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
    priority?: string | number;
    dateRange?: any;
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
        const primaryMembers = primaryFormValues.teamMembers?.length
          ? (Array.isArray(primaryFormValues.teamMembers) ? primaryFormValues.teamMembers : [primaryFormValues.teamMembers])
          : config.defaultMembers;

        initialMap[stationName] = {
          stationName,
          policyId: config.policyId,
          policyName: config.policyName,
          teamLead: primaryFormValues.teamLead || config.defaultLead,
          teamMembers: primaryMembers,
          primaryApprover: primaryFormValues.primaryApprover || config.primaryApprover,
          secondaryApprover: primaryFormValues.secondaryApprover || config.secondaryApprover,
          priority: normalizePriority(primaryFormValues.priority),
          dateRange: parseDateRange(primaryFormValues.dateRange)
        };
      } else {
        const stWorks = linkedWorks.filter((w) => w.stationName === stationName);
        const stAssignees = Array.from(
          new Set(
            stWorks
              .map((w) => w.assignee)
              .filter((a): a is string => Boolean(a && a !== 'UnAssigned' && a !== 'Unassigned'))
          )
        );
        const stationMembers = stAssignees.length > 0 ? stAssignees : config.defaultMembers;
        const existingPriority = stWorks.find((w) => w.priority)?.priority;
        const existingDate = stWorks.find((w) => w.dateRange)?.dateRange;

        initialMap[stationName] = {
          stationName,
          policyId: config.policyId,
          policyName: config.policyName,
          teamLead: config.defaultLead,
          teamMembers: stationMembers,
          primaryApprover: config.primaryApprover,
          secondaryApprover: config.secondaryApprover,
          priority: normalizePriority(existingPriority),
          dateRange: parseDateRange(existingDate)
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
      width={1400}
      style={{ maxWidth: '96vw' }}
      className="station-policy-assignment-modal"
      centered
      destroyOnClose
    >
      <div className="station-policy-modal-header">
        <Button
          type="text"
          icon={<FontAwesomeIcon icon={faArrowLeft} />}
          onClick={onCancel}
          className="station-policy-back-btn"
          title="Back to Work Details"
        />
        <div style={{ flex: 1 }}>
          <h3 className="station-policy-modal-title">Review Works</h3>
        </div>
      </div>

      <div className="station-cards-container" style={{ padding: '0 24px', overflowX: 'auto' }}>
        <Table
          className="station-policy-assignment-table"
          dataSource={allStationNames.map(name => ({ key: name, stationName: name }))}
          pagination={false}
          size="small"
          scroll={{ x: 1350 }}
          columns={[
            {
              title: 'Station',
              dataIndex: 'stationName',
              key: 'stationName',
              width: 180,
              render: (name) => (
                <div style={{ display: 'flex', flexDirection: 'column', gap: 4 }}>
                  <span className="station-title-text">{name}</span>
                  {name === primaryStationName && (
                    <Tag color="red" style={{ borderRadius: 4, fontWeight: 600, fontSize: 11, width: 'fit-content' }}>
                      Primary Station
                    </Tag>
                  )}
                </div>
              )
            },
            {
              title: 'CPIDs',
              key: 'cpids',
              width: 170,
              render: (_, record) => {
                const isPrimary = record.stationName === primaryStationName;
                const stWorks = linkedWorks.filter((w) => w.stationName === record.stationName);
                
                // Collect all CPIDs for this station
                const allCpids = [];
                if (isPrimary && primaryChargePoint) {
                  allCpids.push(primaryChargePoint);
                }
                stWorks.forEach(w => {
                  if (w.cpId) allCpids.push(w.cpId);
                });
                
                // Deduplicate if needed
                const uniqueCpids = Array.from(new Set(allCpids)).filter(Boolean);
                
                if (uniqueCpids.length === 0) return <span>-</span>;
                
                const displayCpids = uniqueCpids.slice(0, 2);
                const remainingCount = uniqueCpids.length - displayCpids.length;

                return (
                  <span style={{ display: 'flex', flexWrap: 'wrap', gap: '4px' }}>
                    {displayCpids.map(cpid => (
                      <Tag key={cpid} style={{ margin: 0, borderRadius: '12px', background: '#f3f4f6', border: '1px solid #e5e7eb', color: '#374151', fontSize: '12px', padding: '0 8px' }}>
                        {cpid}
                      </Tag>
                    ))}
                    {remainingCount > 0 && (
                      <Tooltip title={uniqueCpids.slice(2).join(', ')}>
                        <Tag style={{ margin: 0, borderRadius: '12px', background: '#f3f4f6', border: '1px solid #e5e7eb', color: '#374151', fontSize: '12px', padding: '0 8px', cursor: 'pointer' }}>
                          +{remainingCount}
                        </Tag>
                      </Tooltip>
                    )}
                  </span>
                );
              }
            },
            {
              title: 'Date Range',
              key: 'dateRange',
              width: 250,
              render: (_, record) => {
                const currentAssignment = assignments[record.stationName];
                const currentRange = currentAssignment?.dateRange;
                const rangeValue: [dayjs.Dayjs, dayjs.Dayjs] | null = (currentRange && currentRange[0] && currentRange[1])
                  ? [dayjs(currentRange[0]), dayjs(currentRange[1])]
                  : null;

                return (
                  <DatePicker.RangePicker
                    value={rangeValue}
                    format="D MMM YYYY"
                    size="small"
                    allowClear={false}
                    style={{ width: '100%', borderRadius: 4 }}
                    onChange={(dates) => {
                      if (dates && dates[0] && dates[1]) {
                        updateStationField(record.stationName, 'dateRange', [
                          dates[0].format('YYYY-MM-DD'),
                          dates[1].format('YYYY-MM-DD')
                        ]);
                      }
                    }}
                  />
                );
              }
            },
            {
              title: 'Priority',
              key: 'priority',
              width: 140,
              render: (_, record) => {
                const currentAssignment = assignments[record.stationName];
                const currentPriority = currentAssignment?.priority || 'Medium';

                return (
                  <Select
                    value={currentPriority}
                    onChange={(val) => updateStationField(record.stationName, 'priority', val)}
                    style={{ width: '100%' }}
                    size="small"
                  >
                    <Option value="Urgent">
                      <div style={{ display: 'flex', alignItems: 'center', gap: 6 }}>
                        <svg width="18" height="18" viewBox="0 0 24 24" fill="none"><path d="M12 2L23 21H1L12 2Z" fill="#f5222d" /><text x="12" y="17" fill="white" fontSize="12" fontWeight="bold" textAnchor="middle">1</text></svg>
                        <span style={{ fontSize: 13, fontWeight: 500, color: '#f5222d' }}>Urgent</span>
                      </div>
                    </Option>
                    <Option value="High">
                      <div style={{ display: 'flex', alignItems: 'center', gap: 6 }}>
                        <svg width="18" height="18" viewBox="0 0 24 24" fill="none"><path d="M12 2L23 21H1L12 2Z" fill="#ff4d4f" /><text x="12" y="17" fill="white" fontSize="12" fontWeight="bold" textAnchor="middle">2</text></svg>
                        <span style={{ fontSize: 13, fontWeight: 500, color: '#ff4d4f' }}>High</span>
                      </div>
                    </Option>
                    <Option value="Medium">
                      <div style={{ display: 'flex', alignItems: 'center', gap: 6 }}>
                        <svg width="18" height="18" viewBox="0 0 24 24" fill="none"><path d="M23 12L12 23L1 12L12 1L23 12Z" fill="#faad14" /><text x="12" y="16" fill="white" fontSize="12" fontWeight="bold" textAnchor="middle">3</text></svg>
                        <span style={{ fontSize: 13, fontWeight: 500, color: '#d48806' }}>Medium</span>
                      </div>
                    </Option>
                    <Option value="Low">
                      <div style={{ display: 'flex', alignItems: 'center', gap: 6 }}>
                        <svg width="18" height="18" viewBox="0 0 24 24" fill="none"><path d="M12 22L1 3H23L12 22Z" fill="#52c41a" /><text x="12" y="11" fill="white" fontSize="12" fontWeight="bold" textAnchor="middle">4</text></svg>
                        <span style={{ fontSize: 13, fontWeight: 500, color: '#389e0d' }}>Low</span>
                      </div>
                    </Option>
                  </Select>
                );
              }
            },
            {
              title: 'Primary Approver',
              key: 'primaryApprover',
              width: 170,
              render: (_, record) => {
                const config = getStationPolicyConfig(record.stationName);
                const currentAssignment = assignments[record.stationName] || config;
                return (
                  <Select
                    value={currentAssignment.primaryApprover}
                    onChange={(val) => updateStationField(record.stationName, 'primaryApprover', val)}
                    placeholder="Select"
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
                );
              }
            },
            {
              title: 'Secondary Approver',
              key: 'secondaryApprover',
              width: 170,
              render: (_, record) => {
                const config = getStationPolicyConfig(record.stationName);
                const currentAssignment = assignments[record.stationName] || config;
                return (
                  <Select
                    value={currentAssignment.secondaryApprover}
                    onChange={(val) => updateStationField(record.stationName, 'secondaryApprover', val)}
                    placeholder="Select"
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
                );
              }
            },
            {
              title: 'Team Lead',
              key: 'teamLead',
              width: 170,
              render: (_, record) => {
                const config = getStationPolicyConfig(record.stationName);
                const currentAssignment = assignments[record.stationName] || config;
                return (
                  <Select
                    value={currentAssignment.teamLead}
                    onChange={(val) => updateStationField(record.stationName, 'teamLead', val)}
                    placeholder="Select"
                    style={{ width: '100%' }}
                    allowClear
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
                );
              }
            },
            {
              title: 'Assignee',
              key: 'teamMembers',
              width: 260,
              render: (_, record) => {
                const config = getStationPolicyConfig(record.stationName);
                const currentAssignment = assignments[record.stationName] || config;
                const memberValues = Array.isArray(currentAssignment.teamMembers)
                  ? currentAssignment.teamMembers
                  : currentAssignment.teamMembers
                    ? [currentAssignment.teamMembers]
                    : [];

                const allOptions = Array.from(
                  new Set([
                    ...ALL_TECHNICIAN_OPTIONS,
                    ...memberValues,
                    ...linkedWorks.map((w) => w.assignee).filter((a): a is string => Boolean(a && a !== 'UnAssigned'))
                  ])
                ).sort();

                return (
                  <Select
                    mode="multiple"
                    value={memberValues}
                    onChange={(val) => updateStationField(record.stationName, 'teamMembers', val)}
                    placeholder="Select assignee"
                    style={{ width: '100%' }}
                    maxTagCount="responsive"
                    allowClear
                  >
                    {allOptions.map((name) => (
                      <Option key={name} value={name}>
                        {name}
                      </Option>
                    ))}
                  </Select>
                );
              }
            }
          ]}
        />
      </div>

      <div className="station-policy-modal-footer">
        <Button onClick={onCancel}>
          Cancel
        </Button>
        <Button
          type="primary"
          onClick={handleConfirm}
          className="station-policy-confirm-btn"
          icon={<FontAwesomeIcon icon={faCheck} />}
        >
          {isCreate ? `Save & Create (${totalWorksCount} Works)` : `Save & Issue (${totalWorksCount} Works)`}
        </Button>
      </div>
    </Modal>
  );
};

export default StationPolicyAssignmentModal;
