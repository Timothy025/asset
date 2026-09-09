import React, { useState, useMemo, useEffect } from 'react';
import { Modal, Cascader, Segmented, Button, Table, Tabs } from 'antd';
import type { ColumnsType } from 'antd/es/table';
import { FontAwesomeIcon } from '@fortawesome/react-fontawesome';
import {
  faCircleCheck,
  faTriangleExclamation
} from '@fortawesome/free-solid-svg-icons';
import {
  MaintenancePolicy,
  PMPolicy,
  HIERARCHY_CASCADER_OPTIONS,
  parseHierarchyDisplayPath,
  findHierarchyNode
} from '../../utils/policyManagement';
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

interface PmStationCoverage {
  key: string;
  station: string;
  policy: string;
  chargers: number;
  isCovered: boolean;
}

interface ApproverHierarchyCoverage {
  key: string;
  hierarchy: string;
  policy: string;
  stationsCovered: number;
  isCovered: boolean;
}

interface ApproverChargerCoverage {
  key: string;
  oem: string;
  acPolicy: string;
  acChargers: number;
  dcPolicy: string;
  dcChargers: number;
  approver: string;
  isCovered: boolean;
}

const DEFAULT_HIERARCHY_PATH =
  parseHierarchyDisplayPath('India > South > Tamil Nadu') || [
    'country_India',
    'region_South',
    'state_Tamil_Nadu'
  ];

// Baseline coverage datasets per hierarchy with realistic descriptive policy names
const PM_COVERAGE_BY_HIERARCHY: Record<string, Omit<PmOemCoverage, 'key'>[]> = {
  'India > South > Tamil Nadu': [
    { oem: 'Exicom', acPolicy: 'Global default PM Policy', acChargers: 24, dcPolicy: 'Exicom — Tamil Nadu AMC', dcChargers: 18 },
    { oem: 'Kempower', acPolicy: 'AC Charger Fleet Maintenance', acChargers: 15, dcPolicy: undefined, dcChargers: 0 },
    { oem: 'Mindra', acPolicy: 'Global default PM Policy', acChargers: 12, dcPolicy: 'DC Fast Charger General PM', dcChargers: 9 },
  ],
  'India > South > Karnataka': [
    { oem: 'Exicom', acPolicy: 'Global default PM Policy', acChargers: 18, dcPolicy: 'Exicom — South AMC', dcChargers: 14 },
    { oem: 'Kempower', acPolicy: 'AC Charger Fleet Maintenance', acChargers: 10, dcPolicy: 'DC Fast Charger General PM', dcChargers: 8 },
    { oem: 'ABB', acPolicy: 'Global default PM Policy', acChargers: 12, dcPolicy: 'ABB High-Power DC Routine', dcChargers: 20 },
  ],
  'India > South > Kerala': [
    { oem: 'Delta', acPolicy: 'Global default PM Policy', acChargers: 14, dcPolicy: 'DC Fast Charger General PM', dcChargers: 12 },
    { oem: 'Exicom', acPolicy: 'Global default PM Policy', acChargers: 10, dcPolicy: undefined, dcChargers: 0 },
  ],
  'India > West > Maharashtra': [
    { oem: 'ABB', acPolicy: 'Global default PM Policy', acChargers: 30, dcPolicy: 'DC Fast Charger General PM', dcChargers: 25 },
    { oem: 'Delta', acPolicy: 'Global default PM Policy', acChargers: 15, dcPolicy: undefined, dcChargers: 4 },
    { oem: 'Exicom', acPolicy: 'Global default PM Policy', acChargers: 20, dcPolicy: 'Exicom West AMC Policy', dcChargers: 16 },
  ],
  'India > West > Goa': [
    { oem: 'ABB', acPolicy: 'Global default PM Policy', acChargers: 8, dcPolicy: 'DC Fast Charger General PM', dcChargers: 6 },
    { oem: 'TellusPower', acPolicy: undefined, acChargers: 0, dcPolicy: 'TellusPower DC Maintenance', dcChargers: 10 },
  ],
  'India > North > Delhi': [
    { oem: 'ABB', acPolicy: 'Global default PM Policy', acChargers: 22, dcPolicy: 'DC Fast Charger General PM', dcChargers: 18 },
    { oem: 'Delta', acPolicy: 'Global default PM Policy', acChargers: 16, dcPolicy: 'Delta High-Speed DC Policy', dcChargers: 12 },
    { oem: 'Exicom', acPolicy: 'Global default PM Policy', acChargers: 14, dcPolicy: 'Exicom NCR Fleet PM', dcChargers: 10 },
  ],
  'India': [
    { oem: 'Exicom', acPolicy: 'Global default PM Policy', acChargers: 86, dcPolicy: 'Exicom National AMC', dcChargers: 58 },
    { oem: 'Kempower', acPolicy: 'AC Charger Fleet Maintenance', acChargers: 25, dcPolicy: undefined, dcChargers: 0 },
    { oem: 'Mindra', acPolicy: 'Global default PM Policy', acChargers: 12, dcPolicy: 'DC Fast Charger General PM', dcChargers: 9 },
    { oem: 'ABB', acPolicy: 'Global default PM Policy', acChargers: 72, dcPolicy: 'DC Fast Charger General PM', dcChargers: 69 },
    { oem: 'Delta', acPolicy: 'Global default PM Policy', acChargers: 45, dcPolicy: 'Delta High-Speed DC Policy', dcChargers: 28 },
  ]
};

// Station-level Preventive Maintenance coverage
const PM_STATION_COVERAGE_DATA: Record<string, Omit<PmStationCoverage, 'key'>[]> = {
  'India > South > Tamil Nadu': [
    { station: 'Chennai Guindy Central Hub', policy: 'Transformer & Switchgear Check', chargers: 12, isCovered: true },
    { station: 'Coimbatore Airport Fast Charging Station', policy: 'Quarterly AC Station General PM', chargers: 8, isCovered: true },
    { station: 'Madurai Ring Road EV Station', policy: 'Annual Station Civil & Safety Audit', chargers: 6, isCovered: true },
    { station: 'Salem Bypass Express Charging', policy: 'Transformer & Switchgear Check', chargers: 10, isCovered: true },
  ],
  'India > South > Karnataka': [
    { station: 'Bengaluru Electronic City Hub', policy: 'Transformer & Switchgear Check', chargers: 16, isCovered: true },
    { station: 'Mysuru Ring Road Station', policy: 'Quarterly AC Station General PM', chargers: 8, isCovered: true },
  ],
  'India > South > Kerala': [
    { station: 'Kochi Marine Drive EV Plaza', policy: 'Quarterly AC Station General PM', chargers: 10, isCovered: true },
    { station: 'Thiruvananthapuram Central Hub', policy: 'Transformer & Switchgear Check', chargers: 6, isCovered: true },
  ],
  'India > West > Maharashtra': [
    { station: 'Mumbai BKC Fast Hub', policy: 'Transformer & Switchgear Check', chargers: 24, isCovered: true },
    { station: 'Pune Hinjewadi Tech Park', policy: 'Quarterly AC Station General PM', chargers: 14, isCovered: true },
  ],
  'India > West > Goa': [
    { station: 'Panaji Coastal Express Station', policy: 'Quarterly AC Station General PM', chargers: 8, isCovered: true },
    { station: 'Margao Transit EV Plaza', policy: 'Transformer & Switchgear Check', chargers: 6, isCovered: true },
  ],
  'India > North > Delhi': [
    { station: 'Delhi Connaught Place Fast Hub', policy: 'Transformer & Switchgear Check', chargers: 18, isCovered: true },
    { station: 'Aerocity Express Charging Station', policy: 'Quarterly AC Station General PM', chargers: 12, isCovered: true },
  ],
  'India': [
    { station: 'Chennai Guindy Central Hub', policy: 'Transformer & Switchgear Check', chargers: 12, isCovered: true },
    { station: 'Coimbatore Airport Fast Charging Station', policy: 'Quarterly AC Station General PM', chargers: 8, isCovered: true },
    { station: 'Bengaluru Electronic City Hub', policy: 'Transformer & Switchgear Check', chargers: 16, isCovered: true },
    { station: 'Mumbai BKC Fast Hub', policy: 'Transformer & Switchgear Check', chargers: 24, isCovered: true },
    { station: 'Delhi Connaught Place Fast Hub', policy: 'Transformer & Switchgear Check', chargers: 18, isCovered: true },
  ]
};

// Station-level Approver coverage
const APPROVER_COVERAGE_DATA: Record<string, Omit<ApproverHierarchyCoverage, 'key'>[]> = {
  'India > South > Tamil Nadu': [
    { hierarchy: 'India > South > Tamil Nadu', policy: 'Tamil Nadu Operations Approver Policy', stationsCovered: 128, isCovered: true },
  ],
  'India > South > Karnataka': [
    { hierarchy: 'India > South > Karnataka', policy: 'Karnataka Regional Approver Policy', stationsCovered: 94, isCovered: true },
  ],
  'India > South > Kerala': [
    { hierarchy: 'India > South > Kerala', policy: 'Kerala State Approver Policy', stationsCovered: 62, isCovered: true },
  ],
  'India > West > Maharashtra': [
    { hierarchy: 'India > West > Maharashtra', policy: 'Maharashtra Hub Approver Policy', stationsCovered: 115, isCovered: true },
  ],
  'India > West > Goa': [
    { hierarchy: 'India > West > Goa', policy: 'Goa Coastal Station Approver Policy', stationsCovered: 24, isCovered: true },
  ],
  'India > North > Delhi': [
    { hierarchy: 'India > North > Delhi', policy: 'Delhi NCR Territory Approver Policy', stationsCovered: 86, isCovered: true },
  ],
  'India': [
    { hierarchy: 'India > South > Tamil Nadu', policy: 'Tamil Nadu Operations Approver Policy', stationsCovered: 128, isCovered: true },
    { hierarchy: 'India > South > Karnataka', policy: 'Karnataka Regional Approver Policy', stationsCovered: 94, isCovered: true },
    { hierarchy: 'India > South > Kerala', policy: 'Kerala State Approver Policy', stationsCovered: 62, isCovered: true },
    { hierarchy: 'India > West > Maharashtra', policy: 'Maharashtra Hub Approver Policy', stationsCovered: 115, isCovered: true },
    { hierarchy: 'India > West > Goa', policy: 'Goa Coastal Station Approver Policy', stationsCovered: 24, isCovered: true },
    { hierarchy: 'India > North > Delhi', policy: 'Delhi NCR Territory Approver Policy', stationsCovered: 86, isCovered: true },
  ]
};

// Charger-level Approver coverage
const APPROVER_CHARGER_COVERAGE_DATA: Record<string, Omit<ApproverChargerCoverage, 'key'>[]> = {
  'India > South > Tamil Nadu': [
    { oem: 'Exicom', acPolicy: 'Tamil Nadu AC Approver Policy', acChargers: 24, dcPolicy: 'Exicom OEM Fast Track Approvals', dcChargers: 18, approver: 'M. Rivera', isCovered: true },
    { oem: 'Kempower', acPolicy: 'Tamil Nadu AC Approver Policy', acChargers: 15, dcPolicy: 'DC Fast Charger Approver Workflow', dcChargers: 8, approver: 'Andrea Meuschke', isCovered: true },
    { oem: 'Mindra', acPolicy: 'Tamil Nadu AC Approver Policy', acChargers: 12, dcPolicy: 'DC Fast Charger Approver Workflow', dcChargers: 9, approver: 'Alex Thompson', isCovered: true },
  ],
  'India > South > Karnataka': [
    { oem: 'Exicom', acPolicy: 'Karnataka Regional Approver Policy', acChargers: 18, dcPolicy: 'DC Fast Charger Approver Workflow', dcChargers: 14, approver: 'S. Hayes', isCovered: true },
    { oem: 'Kempower', acPolicy: 'Karnataka Regional Approver Policy', acChargers: 10, dcPolicy: 'DC Fast Charger Approver Workflow', dcChargers: 8, approver: 'A. Brooks', isCovered: true },
    { oem: 'ABB', acPolicy: 'Karnataka Regional Approver Policy', acChargers: 12, dcPolicy: 'ABB High-Power Sign-off Policy', dcChargers: 20, approver: 'David Wilson', isCovered: true },
  ],
  'India > South > Kerala': [
    { oem: 'Delta', acPolicy: 'Kerala State Approver Policy', acChargers: 14, dcPolicy: 'DC Fast Charger Approver Workflow', dcChargers: 12, approver: 'Lisa Rodriguez', isCovered: true },
    { oem: 'Exicom', acPolicy: 'Kerala State Approver Policy', acChargers: 10, dcPolicy: 'Exicom OEM Fast Track Approvals', dcChargers: 8, approver: 'Lisa Rodriguez', isCovered: true },
  ],
  'India > West > Maharashtra': [
    { oem: 'ABB', acPolicy: 'Maharashtra Hub Approver Policy', acChargers: 30, dcPolicy: 'ABB High-Power Sign-off Policy', dcChargers: 25, approver: 'J. Carter', isCovered: true },
    { oem: 'Delta', acPolicy: 'Maharashtra Hub Approver Policy', acChargers: 15, dcPolicy: 'DC Fast Charger Approver Workflow', dcChargers: 12, approver: 'Sarah Johnson', isCovered: true },
    { oem: 'Exicom', acPolicy: 'Maharashtra Hub Approver Policy', acChargers: 20, dcPolicy: 'Exicom OEM Fast Track Approvals', dcChargers: 16, approver: 'Mike Chen', isCovered: true },
  ],
  'India > West > Goa': [
    { oem: 'ABB', acPolicy: 'Goa Coastal Station Approver Policy', acChargers: 8, dcPolicy: 'DC Fast Charger Approver Workflow', dcChargers: 6, approver: 'Emma Davis', isCovered: true },
    { oem: 'TellusPower', acPolicy: 'Goa Coastal Station Approver Policy', acChargers: 6, dcPolicy: 'DC Fast Charger Approver Workflow', dcChargers: 10, approver: 'Emma Davis', isCovered: true },
  ],
  'India > North > Delhi': [
    { oem: 'ABB', acPolicy: 'Delhi NCR Territory Approver Policy', acChargers: 22, dcPolicy: 'ABB High-Power Sign-off Policy', dcChargers: 18, approver: 'David Wilson', isCovered: true },
    { oem: 'Delta', acPolicy: 'Delhi NCR Territory Approver Policy', acChargers: 16, dcPolicy: 'DC Fast Charger Approver Workflow', dcChargers: 12, approver: 'Dr. Michael Chang', isCovered: true },
    { oem: 'Exicom', acPolicy: 'Delhi NCR Territory Approver Policy', acChargers: 14, dcPolicy: 'Exicom OEM Fast Track Approvals', dcChargers: 10, approver: 'Nurse Sarah Park', isCovered: true },
  ],
  'India': [
    { oem: 'Exicom', acPolicy: 'National Master Approver Policy', acChargers: 86, dcPolicy: 'Exicom OEM Fast Track Approvals', dcChargers: 58, approver: 'J. Carter', isCovered: true },
    { oem: 'Kempower', acPolicy: 'National Master Approver Policy', acChargers: 25, dcPolicy: 'DC Fast Charger Approver Workflow', dcChargers: 18, approver: 'S. Hayes', isCovered: true },
    { oem: 'Mindra', acPolicy: 'National Master Approver Policy', acChargers: 12, dcPolicy: 'DC Fast Charger Approver Workflow', dcChargers: 9, approver: 'A. Brooks', isCovered: true },
    { oem: 'ABB', acPolicy: 'National Master Approver Policy', acChargers: 72, dcPolicy: 'ABB High-Power Sign-off Policy', dcChargers: 69, approver: 'Sarah Johnson', isCovered: true },
    { oem: 'Delta', acPolicy: 'National Master Approver Policy', acChargers: 45, dcPolicy: 'DC Fast Charger Approver Workflow', dcChargers: 28, approver: 'M. Rivera', isCovered: true },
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
  const [pmLevel, setPmLevel] = useState<'charger' | 'station'>('charger');
  const [approverLevel, setApproverLevel] = useState<'charger' | 'station'>('station');
  const [selectedHierarchyPath, setSelectedHierarchyPath] = useState<string[]>(DEFAULT_HIERARCHY_PATH);

  // Synchronize with parent active tab when modal is opened
  useEffect(() => {
    if (open) {
      setSelectedView(activeSubTab);
      setSelectedHierarchyPath(DEFAULT_HIERARCHY_PATH);
    }
  }, [open, activeSubTab]);

  // Derive human-readable hierarchy breadcrumb from path keys
  const hierarchyDisplayString = useMemo(() => {
    if (!selectedHierarchyPath || selectedHierarchyPath.length === 0) return 'India';
    const labels: string[] = [];
    selectedHierarchyPath.forEach((key) => {
      const node = findHierarchyNode(key);
      if (node) {
        labels.push(node.title);
      }
    });
    return labels.length ? labels.join(' > ') : 'India';
  }, [selectedHierarchyPath]);

  // Baseline data resolved from hierarchy display string
  const basePmRows = useMemo(() => {
    if (PM_COVERAGE_BY_HIERARCHY[hierarchyDisplayString]) {
      return PM_COVERAGE_BY_HIERARCHY[hierarchyDisplayString];
    }
    for (const key of Object.keys(PM_COVERAGE_BY_HIERARCHY)) {
      if (key !== 'India') {
        const stateOrRegion = key.split('>').pop()!.trim();
        if (hierarchyDisplayString.includes(stateOrRegion)) {
          return PM_COVERAGE_BY_HIERARCHY[key];
        }
      }
    }
    return PM_COVERAGE_BY_HIERARCHY['India > South > Tamil Nadu'];
  }, [hierarchyDisplayString]);

  // Dynamically check if custom maintenance policies exist for the hierarchy/OEM
  const pmCoverageRows: PmOemCoverage[] = useMemo(() => {
    return basePmRows.map((row) => {
      let acPol = row.acPolicy;
      let dcPol = row.dcPolicy;

      // Check custom policies that explicitly match this specific OEM
      const oemPolicies = maintenancePolicies.filter((p) => {
        const oemCond = p.conditions?.find((c) => c.field === 'oem');
        return oemCond && Array.isArray(oemCond.values) && oemCond.values.includes(row.oem);
      });

      if (!acPol) {
        const acMatch = oemPolicies.find((p) => {
          const typeCond = p.conditions?.find((c) => c.field === 'chargerType');
          return typeCond && typeCond.values.includes('AC');
        });
        if (acMatch) acPol = acMatch.policyName || acMatch.name;
      }

      if (!dcPol) {
        const dcMatch = oemPolicies.find((p) => {
          const typeCond = p.conditions?.find((c) => c.field === 'chargerType');
          return typeCond && typeCond.values.includes('DC');
        });
        if (dcMatch) dcPol = dcMatch.policyName || dcMatch.name;
      }

      return {
        key: row.oem,
        ...row,
        acPolicy: acPol,
        dcPolicy: dcPol
      };
    });
  }, [basePmRows, maintenancePolicies]);

  // Station-level PM coverage rows
  const pmStationRows: PmStationCoverage[] = useMemo(() => {
    const raw =
      PM_STATION_COVERAGE_DATA[hierarchyDisplayString] ||
      Object.entries(PM_STATION_COVERAGE_DATA).find(
        ([k]) => k !== 'India' && hierarchyDisplayString.includes(k.split('>').pop()!.trim())
      )?.[1] ||
      PM_STATION_COVERAGE_DATA['India > South > Tamil Nadu'];

    return raw.map((r, index) => ({
      key: `${r.station}-${index}`,
      ...r
    }));
  }, [hierarchyDisplayString]);

  // PM Station Totals
  const pmStationTotals = useMemo(() => {
    const totalStations = pmStationRows.length;
    const coveredStations = pmStationRows.filter((r) => r.isCovered).length;
    const totalChargers = pmStationRows.reduce((acc, r) => acc + r.chargers, 0);
    return {
      totalStations,
      coveredStations,
      totalChargers,
      allCovered: coveredStations === totalStations
    };
  }, [pmStationRows]);

  // Preventive Maintenance Summary Stats (Charger Level)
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
    const gapCount = totalSlots - coveredSlots;

    return {
      totalAcPolicies,
      totalAcChargers,
      totalDcPolicies,
      totalDcChargers,
      totalChargers,
      coveredSlots,
      totalSlots,
      gapCount,
      hasGap: gapCount > 0
    };
  }, [pmCoverageRows]);

  // Approver and Assignee coverage rows (Station Level)
  const approverRows: ApproverHierarchyCoverage[] = useMemo(() => {
    const matchingPmPolicy = pmPolicies.find((p) => {
      const keys = p.hierarchyKeys || (p.hierarchyKey ? [p.hierarchyKey] : []);
      return keys.some(
        (k) => selectedHierarchyPath.includes(k) || k === 'country_India'
      );
    });

    const defaultPolicyName = matchingPmPolicy
      ? matchingPmPolicy.policyName || matchingPmPolicy.name
      : 'National Master Approver Policy';

    const raw =
      APPROVER_COVERAGE_DATA[hierarchyDisplayString] ||
      Object.entries(APPROVER_COVERAGE_DATA).find(
        ([k]) => k !== 'India' && hierarchyDisplayString.includes(k.split('>').pop()!.trim())
      )?.[1] || [
        {
          hierarchy: hierarchyDisplayString,
          policy: defaultPolicyName,
          stationsCovered: 48,
          isCovered: true
        }
      ];

    return raw.map((r, index) => ({
      key: `${r.hierarchy}-${index}`,
      ...r,
      policy: r.policy === 'Policy 1' || r.policy === 'Policy 2' ? defaultPolicyName : r.policy
    }));
  }, [hierarchyDisplayString, pmPolicies, selectedHierarchyPath]);

  // Approver Totals (Station Level)
  const approverTotals = useMemo(() => {
    const totalPolicies = new Set(approverRows.map((r) => r.policy)).size;
    const totalStations = approverRows.reduce((acc, r) => acc + r.stationsCovered, 0);
    const allCovered = approverRows.every((r) => r.isCovered);
    return {
      totalPolicies,
      totalStations,
      allCovered
    };
  }, [approverRows]);

  // Approver Charger Level rows
  const approverChargerRows: ApproverChargerCoverage[] = useMemo(() => {
    const raw =
      APPROVER_CHARGER_COVERAGE_DATA[hierarchyDisplayString] ||
      Object.entries(APPROVER_CHARGER_COVERAGE_DATA).find(
        ([k]) => k !== 'India' && hierarchyDisplayString.includes(k.split('>').pop()!.trim())
      )?.[1] ||
      APPROVER_CHARGER_COVERAGE_DATA['India > South > Tamil Nadu'];

    return raw.map((r, index) => ({
      key: `${r.oem}-${index}`,
      ...r
    }));
  }, [hierarchyDisplayString]);

  // Approver Charger Totals
  const approverChargerTotals = useMemo(() => {
    const totalAcChargers = approverChargerRows.reduce((acc, r) => acc + r.acChargers, 0);
    const totalDcChargers = approverChargerRows.reduce((acc, r) => acc + r.dcChargers, 0);
    const totalChargers = totalAcChargers + totalDcChargers;
    const allCovered = approverChargerRows.every((r) => r.isCovered);
    return {
      totalChargers,
      totalAcChargers,
      totalDcChargers,
      allCovered
    };
  }, [approverChargerRows]);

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

  // Ant Design Table Columns for Preventive Maintenance (Charger Level)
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
              <span style={{ color: isCovered ? '#E23151' : '#6b7280', fontWeight: isCovered ? 600 : 400 }}>{isCovered ? record.acPolicy : '—'}</span>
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
              <span style={{ color: isCovered ? '#E23151' : '#6b7280', fontWeight: isCovered ? 600 : 400 }}>{isCovered ? record.dcPolicy : '—'}</span>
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

  // Columns for Preventive Maintenance (Station Level)
  const pmStationColumns: ColumnsType<PmStationCoverage> = useMemo(() => [
    {
      title: 'Charging Station',
      dataIndex: 'station',
      key: 'station',
      width: '35%',
      render: (station: string) => <span className="policy-preview-oem-name">{station}</span>
    },
    {
      title: 'Station PM Policy',
      dataIndex: 'policy',
      key: 'policy',
      width: '35%',
      render: (policy: string) => (
        <span style={{ color: '#E23151', fontWeight: 600 }}>{policy}</span>
      )
    },
    {
      title: 'Chargers at Station',
      dataIndex: 'chargers',
      key: 'chargers',
      width: '15%',
      render: (chargers: number) => <span>{chargers} Chargers</span>
    },
    {
      title: 'Status',
      key: 'status',
      width: '15%',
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

  // Columns for Approver and Assignee (Station Level)
  const approverColumns: ColumnsType<ApproverHierarchyCoverage> = useMemo(() => [
    {
      title: 'Hierarchy',
      dataIndex: 'hierarchy',
      key: 'hierarchy',
      width: '35%',
      render: (text: string) => <span style={{ fontWeight: 600, color: '#111827' }}>{text}</span>
    },
    {
      title: 'Approver Policy',
      dataIndex: 'policy',
      key: 'policy',
      width: '30%',
      render: (text: string) => <span style={{ color: '#E23151', fontWeight: 600 }}>{text}</span>
    },
    {
      title: 'Stations Covered',
      dataIndex: 'stationsCovered',
      key: 'stationsCovered',
      width: '20%',
      render: (count: number) => <span style={{ fontWeight: 500 }}>{count} Stations</span>
    },
    {
      title: 'Status',
      key: 'status',
      width: '15%',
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

  // Columns for Approver and Assignee (Charger Level)
  const approverChargerColumns: ColumnsType<ApproverChargerCoverage> = useMemo(() => [
    {
      title: 'OEM / Make',
      dataIndex: 'oem',
      key: 'oem',
      width: '20%',
      render: (oem: string) => <span className="policy-preview-oem-name">{oem}</span>
    },
    {
      title: 'AC Approver Policy',
      key: 'acPolicy',
      width: '25%',
      render: (_, record) => (
        <div className="policy-preview-cell-content">
          <div className="policy-preview-cell-policy covered">
            <FontAwesomeIcon icon={faCircleCheck} style={{ color: '#52c41a' }} />
            <span style={{ color: '#E23151', fontWeight: 600 }}>{record.acPolicy}</span>
          </div>
          <div className="policy-preview-cell-count">
            {record.acChargers} Chargers
          </div>
        </div>
      )
    },
    {
      title: 'DC Approver Policy',
      key: 'dcPolicy',
      width: '25%',
      render: (_, record) => (
        <div className="policy-preview-cell-content">
          <div className="policy-preview-cell-policy covered">
            <FontAwesomeIcon icon={faCircleCheck} style={{ color: '#52c41a' }} />
            <span style={{ color: '#E23151', fontWeight: 600 }}>{record.dcPolicy}</span>
          </div>
          <div className="policy-preview-cell-count">
            {record.dcChargers} Chargers
          </div>
        </div>
      )
    },
    {
      title: 'Primary Approver',
      dataIndex: 'approver',
      key: 'approver',
      width: '18%',
      render: (name: string) => (
        <span style={{ fontWeight: 500, color: '#1890ff' }}>{name}</span>
      )
    },
    {
      title: 'Status',
      key: 'status',
      width: '12%',
      onCell: () => ({
        className: 'policy-preview-total-cell covered'
      }),
      render: () => (
        <div className="policy-preview-cell-policy covered">
          <FontAwesomeIcon icon={faCircleCheck} style={{ color: '#52c41a' }} />
          <span>Covered</span>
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
      width={960}
      centered
      destroyOnClose
    >
      {/* Top Filter and Hierarchy Selector */}
      <div className="policy-preview-top-bar">
        <div className="policy-preview-hierarchy-selector">
          <span className="policy-preview-hierarchy-label">Hierarchy</span>
          <Cascader
            options={HIERARCHY_CASCADER_OPTIONS}
            value={selectedHierarchyPath}
            onChange={(val) => {
              if (val && val.length > 0) {
                setSelectedHierarchyPath(val as string[]);
              }
            }}
            changeOnSelect
            showSearch={{
              filter: (inputValue, path) =>
                path.some(
                  (option) =>
                    option.label &&
                    (option.label as string).toLowerCase().indexOf(inputValue.toLowerCase()) > -1
                )
            }}
            placeholder="Search or select hierarchy..."
            style={{ width: 340 }}
          />
        </div>
      </div>

      {/* Tabs with Charger Level / Station Level switch in the right corner */}
      <Tabs
        className="policy-preview-tabs"
        activeKey={selectedView}
        onChange={(val) => setSelectedView(val as any)}
        tabBarExtraContent={{
          right: (
            <div style={{ display: 'flex', alignItems: 'center', gap: '8px', paddingBottom: '4px' }}>
              <span style={{ fontSize: '12px', color: '#64748b', fontWeight: 500 }}>Level:</span>
              <Segmented
                size="small"
                value={selectedView === 'preventive-maintenance' ? pmLevel : approverLevel}
                onChange={(val) => {
                  if (selectedView === 'preventive-maintenance') {
                    setPmLevel(val as 'charger' | 'station');
                  } else {
                    setApproverLevel(val as 'charger' | 'station');
                  }
                }}
                options={[
                  { label: 'Charger Level', value: 'charger' },
                  { label: 'Station Level', value: 'station' }
                ]}
              />
            </div>
          )
        }}
        items={[
          {
            key: 'preventive-maintenance',
            label: 'Preventive Maintenance',
            children: (
              <>
                {pmLevel === 'charger' ? (
                  <>
                    {/* Top Summary Metric Cards (Charger Level) */}
                    <div className="policy-preview-metrics-row">
                      <div className="policy-preview-stat-card">
                        <span className="summary-card-title">Total Chargers</span>
                        <span className="summary-card-count">{pmTotals.totalChargers}</span>
                      </div>

                      <div className="policy-preview-stat-card">
                        <span className="summary-card-title">AC Coverage</span>
                        <span className="summary-card-count">{pmTotals.totalAcChargers}</span>
                      </div>

                      <div className="policy-preview-stat-card">
                        <span className="summary-card-title">DC Fast Coverage</span>
                        <span className="summary-card-count">{pmTotals.totalDcChargers}</span>
                      </div>
                    </div>

                    {/* OEM Table View */}
                    <Table
                      className="policy-preview-antd-table"
                      columns={pmColumns}
                      dataSource={pmCoverageRows}
                      pagination={false}
                      bordered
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

                    {/* Gap / Complete Coverage Banner */}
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
                    {/* Top Summary Metric Cards (Station Level) */}
                    <div className="policy-preview-metrics-row">
                      <div className="policy-preview-stat-card">
                        <span className="summary-card-title">Total Stations</span>
                        <span className="summary-card-count">{pmStationTotals.totalStations}</span>
                      </div>

                      <div className="policy-preview-stat-card">
                        <span className="summary-card-title">Covered Stations</span>
                        <span className="summary-card-count">{pmStationTotals.coveredStations}</span>
                      </div>

                      <div className="policy-preview-stat-card">
                        <span className="summary-card-title">Station Chargers</span>
                        <span className="summary-card-count">{pmStationTotals.totalChargers}</span>
                      </div>
                    </div>

                    {/* Station PM Table View */}
                    <Table
                      className="policy-preview-antd-table"
                      columns={pmStationColumns}
                      dataSource={pmStationRows}
                      pagination={false}
                      bordered
                      size="middle"
                      summary={() => (
                        <Table.Summary fixed>
                          <Table.Summary.Row className="policy-preview-footer-row">
                            <Table.Summary.Cell index={0}>
                              <span style={{ fontWeight: 700, color: '#111827' }}>Total</span>
                            </Table.Summary.Cell>
                            <Table.Summary.Cell index={1}>
                              <span style={{ fontWeight: 700, color: '#111827' }}>{pmStationTotals.coveredStations} Policies</span>
                            </Table.Summary.Cell>
                            <Table.Summary.Cell index={2}>
                              <span style={{ fontWeight: 700, color: '#111827' }}>{pmStationTotals.totalChargers} Chargers</span>
                            </Table.Summary.Cell>
                            <Table.Summary.Cell index={3} className="policy-preview-total-cell covered">
                              <div className="policy-preview-cell-policy covered">
                                <FontAwesomeIcon icon={faCircleCheck} style={{ color: '#52c41a' }} />
                                <span>Covered</span>
                              </div>
                            </Table.Summary.Cell>
                          </Table.Summary.Row>
                        </Table.Summary>
                      )}
                    />

                    <div className="policy-preview-banner success">
                      <FontAwesomeIcon icon={faCircleCheck} style={{ color: '#52c41a', fontSize: '15px' }} />
                      <div>
                        <strong>Station Level Coverage:</strong> All {pmStationTotals.totalStations} charging stations in this hierarchy have active Station PM policies assigned.
                      </div>
                    </div>
                  </>
                )}
              </>
            )
          },
          {
            key: 'approver-assignee',
            label: 'Approver and Assignee',
            children: (
              <>
                {approverLevel === 'station' ? (
                  <>
                    {/* Top Summary Metric Cards for Approver View (Station Level) */}
                    <div className="policy-preview-metrics-row">
                      <div className="policy-preview-stat-card">
                        <span className="summary-card-title">Total Stations</span>
                        <span className="summary-card-count">{approverTotals.totalStations}</span>
                      </div>

                      <div className="policy-preview-stat-card">
                        <span className="summary-card-title">Active Policies</span>
                        <span className="summary-card-count">{approverTotals.totalPolicies}</span>
                      </div>

                      <div className="policy-preview-stat-card">
                        <span className="summary-card-title">Covered Stations</span>
                        <span className="summary-card-count">{approverTotals.totalStations}</span>
                      </div>
                    </div>

                    {/* Approver Table View (Station Level) */}
                    <Table
                      className="policy-preview-antd-table"
                      columns={approverColumns}
                      dataSource={approverRows}
                      pagination={false}
                      bordered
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
                              <span style={{ fontWeight: 700, color: '#111827' }}>{approverTotals.totalStations} Stations</span>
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

                    <div className="policy-preview-banner success">
                      <FontAwesomeIcon icon={faCircleCheck} style={{ color: '#52c41a', fontSize: '15px' }} />
                      <div>
                        <strong>Stations Covered:</strong> All {approverTotals.totalStations} charging stations in this hierarchy have verified Approver and Assignee workflow routing.
                      </div>
                    </div>
                  </>
                ) : (
                  <>
                    {/* Top Summary Metric Cards for Approver View (Charger Level) */}
                    <div className="policy-preview-metrics-row">
                      <div className="policy-preview-stat-card">
                        <span className="summary-card-title">Total Chargers</span>
                        <span className="summary-card-count">{approverChargerTotals.totalChargers}</span>
                      </div>

                      <div className="policy-preview-stat-card">
                        <span className="summary-card-title">AC Approver Coverage</span>
                        <span className="summary-card-count">{approverChargerTotals.totalAcChargers}</span>
                      </div>

                      <div className="policy-preview-stat-card">
                        <span className="summary-card-title">DC Approver Coverage</span>
                        <span className="summary-card-count">{approverChargerTotals.totalDcChargers}</span>
                      </div>
                    </div>

                    {/* Approver Table View (Charger Level) */}
                    <Table
                      className="policy-preview-antd-table"
                      columns={approverChargerColumns}
                      dataSource={approverChargerRows}
                      pagination={false}
                      bordered
                      size="middle"
                      summary={() => (
                        <Table.Summary fixed>
                          <Table.Summary.Row className="policy-preview-footer-row">
                            <Table.Summary.Cell index={0}>
                              <span className="policy-preview-oem-name">Total</span>
                            </Table.Summary.Cell>
                            <Table.Summary.Cell index={1}>
                              <div className="policy-preview-footer-count">{approverChargerTotals.totalAcChargers} Chargers</div>
                            </Table.Summary.Cell>
                            <Table.Summary.Cell index={2}>
                              <div className="policy-preview-footer-count">{approverChargerTotals.totalDcChargers} Chargers</div>
                            </Table.Summary.Cell>
                            <Table.Summary.Cell index={3}>
                              <span style={{ fontWeight: 600, color: '#111827' }}>Verified</span>
                            </Table.Summary.Cell>
                            <Table.Summary.Cell index={4} className="policy-preview-total-cell covered">
                              <div className="policy-preview-cell-policy covered">
                                <FontAwesomeIcon icon={faCircleCheck} style={{ color: '#52c41a' }} />
                                <span>Covered</span>
                              </div>
                            </Table.Summary.Cell>
                          </Table.Summary.Row>
                        </Table.Summary>
                      )}
                    />

                    <div className="policy-preview-banner success">
                      <FontAwesomeIcon icon={faCircleCheck} style={{ color: '#52c41a', fontSize: '15px' }} />
                      <div>
                        <strong>Chargers Covered:</strong> All {approverChargerTotals.totalChargers} chargers across all OEMs have verified Approver and Assignee workflow routing.
                      </div>
                    </div>
                  </>
                )}
              </>
            )
          }
        ]}
      />
    </Modal>
  );
};

export default PolicyPreviewModal;
