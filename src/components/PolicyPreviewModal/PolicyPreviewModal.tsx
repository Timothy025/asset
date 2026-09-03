import React, { useState, useMemo, useEffect } from 'react';
import { Modal, Select, Segmented, Button, Tooltip } from 'antd';
import { FontAwesomeIcon } from '@fortawesome/react-fontawesome';
import { faCircleCheck, faTriangleExclamation, faXmark, faInfoCircle } from '@fortawesome/free-solid-svg-icons';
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
  oem: string;
  acPolicy?: string;
  acChargers: number;
  dcPolicy?: string;
  dcChargers: number;
}

interface ApproverHierarchyCoverage {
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
const PM_COVERAGE_BY_HIERARCHY: Record<string, PmOemCoverage[]> = {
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

const APPROVER_COVERAGE_DATA: Record<string, ApproverHierarchyCoverage[]> = {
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
  pmPolicies = [],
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
  const pmCoverageRows = useMemo(() => {
    const baseRows = PM_COVERAGE_BY_HIERARCHY[selectedHierarchy] || PM_COVERAGE_BY_HIERARCHY['India > South > Tamil Nadu'];
    
    return baseRows.map((row) => {
      // Check if user has defined a policy for this OEM and AC/DC
      let acPol = row.acPolicy;
      let dcPol = row.dcPolicy;

      const oemPolicies = maintenancePolicies.filter(p => {
        const oemCond = p.conditions?.find(c => c.field === 'oem');
        return !oemCond || oemCond.values.includes(row.oem);
      });

      if (!dcPol && oemPolicies.some(p => {
        const typeCond = p.conditions?.find(c => c.field === 'chargerType');
        return !typeCond || typeCond.values.includes('DC');
      })) {
        const match = oemPolicies.find(p => {
          const typeCond = p.conditions?.find(c => c.field === 'chargerType');
          return !typeCond || typeCond.values.includes('DC');
        });
        dcPol = match?.name || 'Policy Custom';
      }

      return {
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
  const approverRows = useMemo(() => {
    return APPROVER_COVERAGE_DATA[selectedHierarchy] || APPROVER_COVERAGE_DATA['India > South > Tamil Nadu'];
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
      <div className="policy-preview-modal-subtitle">
        Preview charger and station coverage by policies according to the created hierarchy levels.
      </div>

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
          <div className="policy-preview-table-wrapper">
            <table className="policy-preview-matrix-table">
              <thead>
                <tr>
                  <th style={{ width: '25%' }}>OEM \ Charger Type</th>
                  <th style={{ width: '25%' }}>AC</th>
                  <th style={{ width: '25%' }}>DC</th>
                  <th style={{ width: '25%' }}>Total</th>
                </tr>
              </thead>
              <tbody>
                {pmCoverageRows.map((row) => {
                  const isAcCovered = !!row.acPolicy;
                  const isDcCovered = !!row.dcPolicy;
                  const isOemFullyCovered = isAcCovered && isDcCovered;
                  const oemTotalChargers = row.acChargers + row.dcChargers;

                  return (
                    <tr key={row.oem}>
                      <td className="policy-preview-oem-name">{row.oem}</td>
                      
                      {/* AC Cell */}
                      <td>
                        <div className="policy-preview-cell-content">
                          <div className={`policy-preview-cell-policy ${isAcCovered ? 'covered' : 'gap'}`}>
                            {isAcCovered ? (
                              <>
                                <FontAwesomeIcon icon={faCircleCheck} style={{ color: '#52c41a' }} />
                                <span>{row.acPolicy}</span>
                              </>
                            ) : (
                              <>
                                <FontAwesomeIcon icon={faTriangleExclamation} style={{ color: '#fa8c16' }} />
                                <span>—</span>
                              </>
                            )}
                          </div>
                          <div className="policy-preview-cell-count">
                            {row.acChargers} Chargers
                          </div>
                        </div>
                      </td>

                      {/* DC Cell */}
                      <td>
                        <div className="policy-preview-cell-content">
                          <div className={`policy-preview-cell-policy ${isDcCovered ? 'covered' : 'gap'}`}>
                            {isDcCovered ? (
                              <>
                                <FontAwesomeIcon icon={faCircleCheck} style={{ color: '#52c41a' }} />
                                <span>{row.dcPolicy}</span>
                              </>
                            ) : (
                              <>
                                <FontAwesomeIcon icon={faTriangleExclamation} style={{ color: '#fa8c16' }} />
                                <span>—</span>
                              </>
                            )}
                          </div>
                          <div className="policy-preview-cell-count">
                            {row.dcChargers} Chargers
                          </div>
                        </div>
                      </td>

                      {/* Total Cell */}
                      <td className={`policy-preview-total-cell ${isOemFullyCovered ? 'covered' : 'gap'}`}>
                        <div className="policy-preview-cell-content">
                          <div className={`policy-preview-cell-policy ${isOemFullyCovered ? 'covered' : 'gap'}`}>
                            {isOemFullyCovered ? (
                              <>
                                <FontAwesomeIcon icon={faCircleCheck} style={{ color: '#52c41a' }} />
                                <span>Covered</span>
                              </>
                            ) : (
                              <>
                                <FontAwesomeIcon icon={faTriangleExclamation} style={{ color: '#fa8c16' }} />
                                <span>Gap</span>
                              </>
                            )}
                          </div>
                          <div className="policy-preview-cell-count">
                            {isOemFullyCovered ? `${oemTotalChargers} Chargers` : `${row.acChargers} Chargers`}
                          </div>
                        </div>
                      </td>
                    </tr>
                  );
                })}

                {/* Footer Total Row */}
                <tr className="policy-preview-footer-row">
                  <td className="policy-preview-oem-name">Total</td>
                  <td>
                    <div className="policy-preview-footer-val">{pmTotals.totalAcPolicies}</div>
                    <div className="policy-preview-footer-count">{pmTotals.totalAcChargers} Chargers</div>
                  </td>
                  <td>
                    <div className="policy-preview-footer-val">{pmTotals.totalDcPolicies}</div>
                    <div className="policy-preview-footer-count">{pmTotals.totalDcChargers} Chargers</div>
                  </td>
                  <td>
                    <div className="policy-preview-footer-val">{pmTotals.coveredSlots} / {pmTotals.totalSlots}</div>
                    <div className="policy-preview-footer-count">{pmTotals.totalChargers} Chargers</div>
                  </td>
                </tr>
              </tbody>
            </table>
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
          <div className="policy-preview-table-wrapper">
            <table className="policy-preview-approver-table">
              <thead>
                <tr>
                  <th style={{ width: '35%' }}>Hierarchy</th>
                  <th style={{ width: '25%' }}>Policy</th>
                  <th style={{ width: '20%' }}>Stations Covered</th>
                  <th style={{ width: '20%' }}>Status</th>
                </tr>
              </thead>
              <tbody>
                {approverRows.map((row) => (
                  <tr key={row.hierarchy}>
                    <td style={{ fontWeight: 600, color: '#111827' }}>{row.hierarchy}</td>
                    <td>
                      <span style={{ color: '#237804', fontWeight: 600 }}>{row.policy}</span>
                    </td>
                    <td style={{ fontWeight: 500 }}>{row.stationsCovered}</td>
                    <td className={`policy-preview-total-cell ${row.isCovered ? 'covered' : 'gap'}`}>
                      <div className={`policy-preview-cell-policy ${row.isCovered ? 'covered' : 'gap'}`}>
                        {row.isCovered ? (
                          <>
                            <FontAwesomeIcon icon={faCircleCheck} style={{ color: '#52c41a' }} />
                            <span>Covered</span>
                          </>
                        ) : (
                          <>
                            <FontAwesomeIcon icon={faTriangleExclamation} style={{ color: '#fa8c16' }} />
                            <span>Gap</span>
                          </>
                        )}
                      </div>
                    </td>
                  </tr>
                ))}

                {/* Footer Total Row */}
                <tr className="policy-preview-footer-row">
                  <td style={{ fontWeight: 700, color: '#111827' }}>Total</td>
                  <td style={{ fontWeight: 700, color: '#111827' }}>{approverTotals.totalPolicies}</td>
                  <td style={{ fontWeight: 700, color: '#111827' }}>{approverTotals.totalStations}</td>
                  <td className="policy-preview-total-cell covered">
                    <div className="policy-preview-cell-policy covered">
                      <FontAwesomeIcon icon={faCircleCheck} style={{ color: '#52c41a' }} />
                      <span>{approverTotals.allCovered ? 'Covered' : 'Partially Covered'}</span>
                    </div>
                  </td>
                </tr>
              </tbody>
            </table>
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
