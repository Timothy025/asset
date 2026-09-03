import React, { useState, useMemo, useEffect } from 'react';
import { Modal, Select, Segmented, Button, Table } from 'antd';
import type { ColumnsType } from 'antd/es/table';
import { FontAwesomeIcon } from '@fortawesome/react-fontawesome';
import { faCircleCheck, faTriangleExclamation } from '@fortawesome/free-solid-svg-icons';
import { MaintenancePolicy, PMPolicy } from '../../utils/policyManagement';
import './PolicyPreviewModal.css';

export interface PolicyPreviewModalProps {
  open: boolean;
  onClose: () => void;
  activeSubTab?: 'preventive-maintenance' | 'approver-assignee';
  maintenancePolicies?: MaintenancePolicy[];
  pmPolicies?: PMPolicy[];
}

interface PmOemCoverage {
  key: string;
  oem: string;
  acPolicy?: string;
  acChargers: number;
  dcPolicy?: string;
  dcChargers: number;
}

interface ApproverHierarchyCoverage {
  key: string;
  hierarchy: string;
  policy: string;
  stationsCovered: number;
  isCovered: boolean;
}

const HIERARCHY_OPTIONS = [
  { label: 'India > South > Tamil Nadu', value: 'India > South > Tamil Nadu' },
  { label: 'India > South > Karnataka', value: 'India > South > Karnataka' },
  { label: 'India > South > Kerala', value: 'India > South > Kerala' },
  { label: 'India > West > Maharashtra', value: 'India > West > Maharashtra' },
  { label: 'India > West > Goa', value: 'India > West > Goa' },
  { label: 'India > North > Delhi', value: 'India > North > Delhi' },
  { label: 'India (National Overview)', value: 'India' },
];

// Baseline coverage datasets per hierarchy
const PM_COVERAGE_BY_HIERARCHY: Record<string, Omit<PmOemCoverage, 'key'>[]> = {
  'India > South > Tamil Nadu': [
    { oem: 'Exicom', acPolicy: 'Policy 1', acChargers: 24, dcPolicy: 'Policy 3', dcChargers: 18 },
    { oem: 'Kempower', acPolicy: 'Policy 2', acChargers: 15, dcPolicy: undefined, dcChargers: 0 },
    { oem: 'Mindra', acPolicy: 'Policy 1', acChargers: 12, dcPolicy: 'Policy 4', dcChargers: 9 },
  ],
  'India > South > Karnataka': [
    { oem: 'Exicom', acPolicy: 'Policy 1', acChargers: 18, dcPolicy: 'Policy 3', dcChargers: 14 },
    { oem: 'Kempower', acPolicy: 'Policy 2', acChargers: 10, dcPolicy: 'Policy 2', dcChargers: 8 },
    { oem: 'ABB', acPolicy: 'Policy 1', acChargers: 12, dcPolicy: 'Policy 5', dcChargers: 20 },
  ],
  'India > South > Kerala': [
    { oem: 'Delta', acPolicy: 'Policy 1', acChargers: 14, dcPolicy: 'Policy 2', dcChargers: 12 },
    { oem: 'Exicom', acPolicy: 'Policy 1', acChargers: 10, dcPolicy: undefined, dcChargers: 0 },
  ],
  'India > West > Maharashtra': [
    { oem: 'ABB', acPolicy: 'Policy 1', acChargers: 30, dcPolicy: 'Policy 2', dcChargers: 25 },
    { oem: 'Delta', acPolicy: 'Policy 1', acChargers: 15, dcPolicy: undefined, dcChargers: 4 },
    { oem: 'Exicom', acPolicy: 'Policy 1', acChargers: 20, dcPolicy: 'Policy 3', dcChargers: 16 },
  ],
  'India > West > Goa': [
    { oem: 'ABB', acPolicy: 'Policy 1', acChargers: 8, dcPolicy: 'Policy 2', dcChargers: 6 },
    { oem: 'TellusPower', acPolicy: undefined, acChargers: 0, dcPolicy: 'Policy 3', dcChargers: 10 },
  ],
  'India > North > Delhi': [
    { oem: 'ABB', acPolicy: 'Policy 1', acChargers: 22, dcPolicy: 'Policy 2', dcChargers: 18 },
    { oem: 'Delta', acPolicy: 'Policy 1', acChargers: 16, dcPolicy: 'Policy 4', dcChargers: 12 },
    { oem: 'Exicom', acPolicy: 'Policy 1', acChargers: 14, dcPolicy: 'Policy 3', dcChargers: 10 },
  ],
  'India': [
    { oem: 'Exicom', acPolicy: 'Policy 1', acChargers: 86, dcPolicy: 'Policy 3', dcChargers: 58 },
    { oem: 'Kempower', acPolicy: 'Policy 2', acChargers: 25, dcPolicy: undefined, dcChargers: 0 },
    { oem: 'Mindra', acPolicy: 'Policy 1', acChargers: 12, dcPolicy: 'Policy 4', dcChargers: 9 },
    { oem: 'ABB', acPolicy: 'Policy 1', acChargers: 72, dcPolicy: 'Policy 2', dcChargers: 69 },
    { oem: 'Delta', acPolicy: 'Policy 1', acChargers: 45, dcPolicy: 'Policy 4', dcChargers: 28 },
  ]
};

const APPROVER_COVERAGE_DATA: Record<string, Omit<ApproverHierarchyCoverage, 'key'>[]> = {
  'India > South > Tamil Nadu': [
    { hierarchy: 'India > South > Tamil Nadu', policy: 'Policy 1', stationsCovered: 128, isCovered: true },
  ],
  'India > South > Karnataka': [
    { hierarchy: 'India > South > Karnataka', policy: 'Policy 2', stationsCovered: 94, isCovered: true },
  ],
  'India > South > Kerala': [
    { hierarchy: 'India > South > Kerala', policy: 'Policy 2', stationsCovered: 62, isCovered: true },
  ],
  'India > West > Maharashtra': [
    { hierarchy: 'India > West > Maharashtra', policy: 'Policy 1', stationsCovered: 115, isCovered: true },
  ],
  'India > West > Goa': [
    { hierarchy: 'India > West > Goa', policy: 'Policy 1', stationsCovered: 24, isCovered: true },
  ],
  'India > North > Delhi': [
    { hierarchy: 'India > North > Delhi', policy: 'Policy 1', stationsCovered: 86, isCovered: true },
  ],
  'India': [
    { hierarchy: 'India > South > Tamil Nadu', policy: 'Policy 1', stationsCovered: 128, isCovered: true },
    { hierarchy: 'India > South > Karnataka', policy: 'Policy 2', stationsCovered: 94, isCovered: true },
    { hierarchy: 'India > South > Kerala', policy: 'Policy 2', stationsCovered: 62, isCovered: true },
    { hierarchy: 'India > West > Maharashtra', policy: 'Policy 1', stationsCovered: 115, isCovered: true },
    { hierarchy: 'India > West > Goa', policy: 'Policy 1', stationsCovered: 24, isCovered: true },
    { hierarchy: 'India > North > Delhi', policy: 'Policy 1', stationsCovered: 86, isCovered: true },
  ]
};

const PolicyPreviewModal: React.FC<PolicyPreviewModalProps> = ({
  open,
  onClose,
  activeSubTab = 'preventive-maintenance',
  maintenancePolicies = [],
}) => {
  const [selectedView, setSelectedView] = useState<'preventive-maintenance' | 'approver-assignee'>(activeSubTab);
  const [selectedHierarchy, setSelectedHierarchy] = useState<string>('India > South > Tamil Nadu');

  // Synchronize with parent active tab when modal is opened
  useEffect(() => {
    if (open) {
      setSelectedView(activeSubTab);
      setSelectedHierarchy('India > South > Tamil Nadu');
    }
  }, [open, activeSubTab]);

  // Dynamically check if custom maintenance policies exist for the hierarchy/OEM
  const pmCoverageRows: PmOemCoverage[] = useMemo(() => {
    const baseRows = PM_COVERAGE_BY_HIERARCHY[selectedHierarchy] || PM_COVERAGE_BY_HIERARCHY['India > South > Tamil Nadu'];
    
    return baseRows.map((row) => {
      let acPol = row.acPolicy;
      let dcPol = row.dcPolicy;

      // Only check custom policies that explicitly match this specific OEM
      const oemPolicies = maintenancePolicies.filter(p => {
        const oemCond = p.conditions?.find(c => c.field === 'oem');
        return oemCond && Array.isArray(oemCond.values) && oemCond.values.includes(row.oem);
      });

      if (!acPol) {
        const acMatch = oemPolicies.find(p => {
          const typeCond = p.conditions?.find(c => c.field === 'chargerType');
          return typeCond && typeCond.values.includes('AC');
        });
        if (acMatch) acPol = acMatch.name;
      }

      if (!dcPol) {
        const dcMatch = oemPolicies.find(p => {
          const typeCond = p.conditions?.find(c => c.field === 'chargerType');
          return typeCond && typeCond.values.includes('DC');
        });
        if (dcMatch) dcPol = dcMatch.name;
      }

      return {
        key: row.oem,
        ...row,
        acPolicy: acPol,
        dcPolicy: dcPol
      };
    });
  }, [selectedHierarchy, maintenancePolicies]);

  // Preventive Maintenance Summary Stats
  const pmTotals = useMemo(() => {
    let totalAcPolicies = 0;
    let totalAcChargers = 0;
    let totalDcPolicies = 0;
    let totalDcChargers = 0;
    let coveredSlots = 0;
    const totalSlots = pmCoverageRows.length * 2; // AC and DC per OEM

    pmCoverageRows.forEach((row) => {
      if (row.acPolicy) {
        totalAcPolicies += 1;
        coveredSlots += 1;
      }
      totalAcChargers += row.acChargers;

      if (row.dcPolicy) {
        totalDcPolicies += 1;
        coveredSlots += 1;
      }
      totalDcChargers += row.dcChargers;
    });

    const totalChargers = totalAcChargers + totalDcChargers;
    return {
      totalAcPolicies,
      totalAcChargers,
      totalDcPolicies,
      totalDcChargers,
      coveredSlots,
      totalSlots,
      totalChargers,
      hasGap: coveredSlots < totalSlots
    };
  }, [pmCoverageRows]);

  // Approver and Assignee coverage rows
  const approverRows: ApproverHierarchyCoverage[] = useMemo(() => {
    const raw = APPROVER_COVERAGE_DATA[selectedHierarchy] || APPROVER_COVERAGE_DATA['India > South > Tamil Nadu'];
    return raw.map((r, index) => ({
      key: `${r.hierarchy}-${index}`,
      ...r
    }));
  }, [selectedHierarchy]);

  // Approver Totals
  const approverTotals = useMemo(() => {
    const totalPolicies = new Set(approverRows.map(r => r.policy)).size;
    const totalStations = approverRows.reduce((acc, r) => acc + r.stationsCovered, 0);
    const allCovered = approverRows.every(r => r.isCovered);
    return {
      totalPolicies,
      totalStations,
      allCovered
    };
  }, [approverRows]);

  // Find unlinked gaps to explain clearly to the user
  const gapDescriptions = useMemo(() => {
    const gaps: string[] = [];
    pmCoverageRows.forEach((r) => {
      if (!r.acPolicy) {
        gaps.push(`${r.oem} (AC) has no Preventive Maintenance policy linked.`);
      }
      if (!r.dcPolicy) {
        gaps.push(`${r.oem} (DC) has chargers without a linked Preventive Maintenance policy.`);
      }
    });
    return gaps;
  }, [pmCoverageRows]);

  // Ant Design Table Columns for Preventive Maintenance view matching Master Data style
  const pmColumns: ColumnsType<PmOemCoverage> = useMemo(() => [
    {
      title: 'OEM \\ Charger Type',
      dataIndex: 'oem',
      key: 'oem',
      width: '25%',
      render: (oem: string) => <span className="policy-preview-oem-name">{oem}</span>
    },
    {
      title: 'AC',
      key: 'ac',
      width: '25%',
      render: (_, record) => {
        const isCovered = !!record.acPolicy;
        return (
          <div className="policy-preview-cell-content">
            <div className={`policy-preview-cell-policy ${isCovered ? 'covered' : 'gap'}`}>
              <FontAwesomeIcon
                icon={isCovered ? faCircleCheck : faTriangleExclamation}
                style={{ color: isCovered ? '#52c41a' : '#fa8c16' }}
              />
              <span>{isCovered ? record.acPolicy : '—'}</span>
            </div>
            <div className="policy-preview-cell-count">
              {record.acChargers} Chargers
            </div>
          </div>
        );
      }
    },
    {
      title: 'DC',
      key: 'dc',
      width: '25%',
      render: (_, record) => {
        const isCovered = !!record.dcPolicy;
        return (
          <div className="policy-preview-cell-content">
            <div className={`policy-preview-cell-policy ${isCovered ? 'covered' : 'gap'}`}>
              <FontAwesomeIcon
                icon={isCovered ? faCircleCheck : faTriangleExclamation}
                style={{ color: isCovered ? '#52c41a' : '#fa8c16' }}
              />
              <span>{isCovered ? record.dcPolicy : '—'}</span>
            </div>
            <div className="policy-preview-cell-count">
              {record.dcChargers} Chargers
            </div>
          </div>
        );
      }
    },
    {
      title: 'Total',
      key: 'total',
      width: '25%',
      onCell: (record) => {
        const isCovered = !!record.acPolicy && !!record.dcPolicy;
        return {
          className: `policy-preview-total-cell ${isCovered ? 'covered' : 'gap'}`
        };
      },
      render: (_, record) => {
        const isCovered = !!record.acPolicy && !!record.dcPolicy;
        const oemTotal = record.acChargers + record.dcChargers;
        return (
          <div className="policy-preview-cell-content">
            <div className={`policy-preview-cell-policy ${isCovered ? 'covered' : 'gap'}`}>
              <FontAwesomeIcon
                icon={isCovered ? faCircleCheck : faTriangleExclamation}
                style={{ color: isCovered ? '#52c41a' : '#fa8c16' }}
              />
              <span>{isCovered ? 'Covered' : 'Gap'}</span>
            </div>
            <div className="policy-preview-cell-count">
              {isCovered ? `${oemTotal} Chargers` : `${record.acChargers} Chargers`}
            </div>
          </div>
        );
      }
    }
  ], []);

  // Ant Design Table Columns for Approver and Assignee view matching Master Data style
  const approverColumns: ColumnsType<ApproverHierarchyCoverage> = useMemo(() => [
    {
      title: 'Hierarchy',
      dataIndex: 'hierarchy',
      key: 'hierarchy',
      width: '35%',
      render: (text: string) => <span style={{ fontWeight: 600, color: '#111827' }}>{text}</span>
    },
    {
      title: 'Policy',
      dataIndex: 'policy',
      key: 'policy',
      width: '25%',
      render: (text: string) => <span style={{ color: '#237804', fontWeight: 600 }}>{text}</span>
    },
    {
      title: 'Stations Covered',
      dataIndex: 'stationsCovered',
      key: 'stationsCovered',
      width: '20%',
      render: (count: number) => <span style={{ fontWeight: 500 }}>{count}</span>
    },
    {
      title: 'Status',
      key: 'status',
      width: '20%',
      onCell: (record) => ({
        className: `policy-preview-total-cell ${record.isCovered ? 'covered' : 'gap'}`
      }),
      render: (_, record) => (
        <div className={`policy-preview-cell-policy ${record.isCovered ? 'covered' : 'gap'}`}>
          <FontAwesomeIcon
            icon={record.isCovered ? faCircleCheck : faTriangleExclamation}
            style={{ color: record.isCovered ? '#52c41a' : '#fa8c16' }}
          />
          <span>{record.isCovered ? 'Covered' : 'Gap'}</span>
        </div>
      )
    }
  ], []);

  return (
    <Modal
      className="policy-preview-modal"
      title="Policy Coverage Preview"
      open={open}
      onCancel={onClose}
      footer={[
        <Button
          key="close"
          type="primary"
          onClick={onClose}
          style={{ backgroundColor: '#E23151', borderColor: '#E23151' }}
        >
          Close
        </Button>
      ]}
      width={860}
      centered
      destroyOnClose
    >
      <div className="policy-preview-top-bar">
        <div className="policy-preview-hierarchy-selector">
          <span className="policy-preview-hierarchy-label">Hierarchy</span>
          <Select
            value={selectedHierarchy}
            onChange={setSelectedHierarchy}
            options={HIERARCHY_OPTIONS}
            style={{ width: 280 }}
          />
        </div>

        <Segmented
          value={selectedView}
          onChange={(val) => setSelectedView(val as any)}
          options={[
            { label: 'Preventive Maintenance', value: 'preventive-maintenance' },
            { label: 'Approver and Assignee', value: 'approver-assignee' },
          ]}
        />
      </div>

      {selectedView === 'preventive-maintenance' ? (
        <>
          <div className="policy-preview-table-container">
            <Table
              className="policy-preview-antd-table"
              columns={pmColumns}
              dataSource={pmCoverageRows}
              pagination={false}
              bordered={false}
              size="middle"
              summary={() => (
                <Table.Summary fixed>
                  <Table.Summary.Row className="policy-preview-footer-row">
                    <Table.Summary.Cell index={0}>
                      <span className="policy-preview-oem-name">Total</span>
                    </Table.Summary.Cell>
                    <Table.Summary.Cell index={1}>
                      <div className="policy-preview-footer-val">{pmTotals.totalAcPolicies}</div>
                      <div className="policy-preview-footer-count">{pmTotals.totalAcChargers} Chargers</div>
                    </Table.Summary.Cell>
                    <Table.Summary.Cell index={2}>
                      <div className="policy-preview-footer-val">{pmTotals.totalDcPolicies}</div>
                      <div className="policy-preview-footer-count">{pmTotals.totalDcChargers} Chargers</div>
                    </Table.Summary.Cell>
                    <Table.Summary.Cell index={3}>
                      <div className="policy-preview-footer-val">{pmTotals.coveredSlots} / {pmTotals.totalSlots}</div>
                      <div className="policy-preview-footer-count">{pmTotals.totalChargers} Chargers</div>
                    </Table.Summary.Cell>
                  </Table.Summary.Row>
                </Table.Summary>
              )}
            />
          </div>

          {pmTotals.hasGap ? (
            <div className="policy-preview-banner warning">
              <FontAwesomeIcon icon={faTriangleExclamation} style={{ color: '#fa8c16', fontSize: '15px' }} />
              <div>
                <strong>Gap Detected:</strong> {gapDescriptions.join(' ')} Create a policy covering these chargers to ensure complete maintenance coverage.
              </div>
            </div>
          ) : (
            <div className="policy-preview-banner success">
              <FontAwesomeIcon icon={faCircleCheck} style={{ color: '#52c41a', fontSize: '15px' }} />
              <div>
                <strong>Complete Coverage:</strong> All chargers in this hierarchy are currently covered under active Preventive Maintenance policies.
              </div>
            </div>
          )}
        </>
      ) : (
        <>
          <div className="policy-preview-table-container">
            <Table
              className="policy-preview-antd-table"
              columns={approverColumns}
              dataSource={approverRows}
              pagination={false}
              bordered={false}
              size="middle"
              summary={() => (
                <Table.Summary fixed>
                  <Table.Summary.Row className="policy-preview-footer-row">
                    <Table.Summary.Cell index={0}>
                      <span style={{ fontWeight: 700, color: '#111827' }}>Total</span>
                    </Table.Summary.Cell>
                    <Table.Summary.Cell index={1}>
                      <span style={{ fontWeight: 700, color: '#111827' }}>{approverTotals.totalPolicies}</span>
                    </Table.Summary.Cell>
                    <Table.Summary.Cell index={2}>
                      <span style={{ fontWeight: 700, color: '#111827' }}>{approverTotals.totalStations}</span>
                    </Table.Summary.Cell>
                    <Table.Summary.Cell index={3} className="policy-preview-total-cell covered">
                      <div className="policy-preview-cell-policy covered">
                        <FontAwesomeIcon icon={faCircleCheck} style={{ color: '#52c41a' }} />
                        <span>{approverTotals.allCovered ? 'Covered' : 'Partially Covered'}</span>
                      </div>
                    </Table.Summary.Cell>
                  </Table.Summary.Row>
                </Table.Summary>
              )}
            />
          </div>

          <div className="policy-preview-banner success">
            <FontAwesomeIcon icon={faCircleCheck} style={{ color: '#52c41a', fontSize: '15px' }} />
            <div>
              <strong>Stations Covered:</strong> All {approverTotals.totalStations} charging stations in this hierarchy have verified Approver and Assignee workflow routing.
            </div>
          </div>
        </>
      )}
    </Modal>
  );
};

export default PolicyPreviewModal;
