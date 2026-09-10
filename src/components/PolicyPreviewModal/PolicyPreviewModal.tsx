import React, { useState, useMemo, useEffect } from 'react';
import { Modal, Segmented, Button, Tabs, Select, Input, Tooltip, Popover } from 'antd';
import { SearchOutlined, FilterFilled, FormOutlined } from '@ant-design/icons';
import { FontAwesomeIcon } from '@fortawesome/react-fontawesome';
import {
  faTriangleExclamation
} from '@fortawesome/free-solid-svg-icons';
import {
  MaintenancePolicy,
  PMPolicy,
  parseHierarchyDisplayPath
} from '../../utils/policyManagement';
import './PolicyPreviewModal.css';

export interface PolicyPreviewModalProps {
  open: boolean;
  onClose: () => void;
  activeSubTab?: 'preventive-maintenance' | 'approver-assignee';
  maintenancePolicies?: MaintenancePolicy[];
  pmPolicies?: PMPolicy[];
  initialFilterGapsOnly?: boolean;
  onTakeAction?: (context: {
    view: 'preventive-maintenance' | 'approver-assignee';
    level: 'charger' | 'station';
    countryId?: string | null;
    regionId?: string | null;
    stateId?: string | null;
    chargerTypeId?: string | null;
    oemId?: string | null;
  }) => void;
}

export interface CascaderLevelNode {
  id: string;
  name: string;
  level: string;
  model?: string;
  policyName?: string;
  isCovered: boolean;
  coveredCount: number;
  totalCount: number;
  uncoveredCount: number;
  chargers?: number;
  approver?: string;
  children?: CascaderLevelNode[];
}

// Helper to collect all distinct policies in a node and its descendants
export const getAllPoliciesInNode = (node: CascaderLevelNode): string[] => {
  const policies = new Set<string>();
  const traverse = (n: CascaderLevelNode) => {
    if (n.policyName && n.policyName.trim() !== '') {
      policies.add(n.policyName);
    }
    if (n.children && n.children.length > 0) {
      n.children.forEach(traverse);
    }
  };
  traverse(node);
  return Array.from(policies);
};


// Installation Info Icon matching PolicyTab.tsx table
const renderInstallationInfoIcon = () => (
  <span
    style={{
      display: 'inline-block',
      width: '14px',
      height: '14px',
      borderRadius: '50%',
      border: '1px solid #d9d9d9',
      backgroundColor: '#f5f5f5',
      fontSize: '9px',
      color: '#666666',
      cursor: 'pointer',
      textAlign: 'center',
      lineHeight: '14px',
      fontWeight: 'bold',
      flexShrink: 0,
      marginLeft: '4px'
    }}
  >
    i
  </span>
);

// Hover Popover showing only the policy name(s) per user instruction
const renderPolicyHoverCard = (policyNames: string[]) => {
  if (!policyNames || policyNames.length === 0) return null;

  if (policyNames.length === 1) {
    return (
      <div
        style={{
          padding: '6px 10px',
          fontSize: '12px',
          fontWeight: 600,
          color: '#1f2937',
          maxWidth: '320px',
          textAlign: 'left',
          lineHeight: '1.4'
        }}
      >
        {policyNames[0]}
      </div>
    );
  }

  return (
    <div style={{ minWidth: '180px', maxWidth: '320px', padding: '8px 10px', textAlign: 'left' }}>
      <div
        style={{
          fontSize: '11px',
          fontWeight: 600,
          color: '#6b7280',
          textTransform: 'uppercase',
          marginBottom: '6px',
          letterSpacing: '0.4px'
        }}
      >
        Applied Policies ({policyNames.length})
      </div>
      <div style={{ display: 'flex', flexDirection: 'column', gap: '4px' }}>
        {policyNames.map((polName, idx) => (
          <div
            key={idx}
            style={{
              fontSize: '12px',
              fontWeight: 500,
              color: '#1f2937',
              backgroundColor: '#f8fafc',
              border: '1px solid #e2e8f0',
              borderRadius: '4px',
              padding: '4px 8px',
              lineHeight: '1.4'
            }}
          >
            {polName}
          </div>
        ))}
      </div>
    </div>
  );
};

// ── Multi-level Cascader Hierarchy Data using REAL Country Names and REAL Application Policies ──
const PM_CHARGER_CASCADER_DATA: CascaderLevelNode[] = [
  {
    id: 'country_India',
    name: 'India',
    level: 'country',
    policyName: undefined,
    isCovered: false,
    coveredCount: 49,
    totalCount: 52,
    uncoveredCount: 3,
    children: [
      {
        id: 'region_South',
        name: 'South',
        level: 'region',
        policyName: 'Bi-Annual DC Fast Charger OEM Maintenance',
        isCovered: true,
        coveredCount: 34,
        totalCount: 37,
        uncoveredCount: 3,
        children: [
          {
            id: 'state_Tamil_Nadu',
            name: 'Tamil Nadu',
            level: 'state',
            policyName: 'Monthly Spare Parts & Cable Inspection',
            isCovered: true,
            coveredCount: 24,
            totalCount: 27,
            uncoveredCount: 3,
            children: [
              {
                id: 'ct_ac_tn',
                name: 'AC Charger',
                level: 'chargerType',
                policyName: undefined,
                isCovered: false,
                coveredCount: 15,
                totalCount: 16,
                uncoveredCount: 1,
                children: [
                  {
                    id: 'oem_delta_ac',
                    name: 'Delta',
                    level: 'oem',
                    model: 'Delta AC Wallbox (1 unit)',
                    policyName: undefined,
                    isCovered: false,
                    coveredCount: 0,
                    totalCount: 1,
                    uncoveredCount: 1,
                    chargers: 1,
                    children: [
                      {
                        id: 'm_delta_1',
                        name: 'Delta AC Wallbox (1)',
                        level: 'model',
                        policyName: undefined,
                        isCovered: false,
                        coveredCount: 0,
                        totalCount: 1,
                        uncoveredCount: 1,
                        chargers: 1
                      }
                    ]
                  },
                  {
                    id: 'oem_abb_ac',
                    name: 'ABB',
                    level: 'oem',
                    model: 'TerraACWallbox22KW (15 units)',
                    policyName: 'Quarterly AC Station General PM',
                    isCovered: true,
                    coveredCount: 15,
                    totalCount: 15,
                    uncoveredCount: 0,
                    chargers: 15,
                    children: [
                      {
                        id: 'm_abb_ac_1',
                        name: 'TerraACWallbox22KW (15)',
                        level: 'model',
                        policyName: 'Quarterly AC Station General PM',
                        isCovered: true,
                        coveredCount: 15,
                        totalCount: 15,
                        uncoveredCount: 0,
                        chargers: 15
                      }
                    ]
                  },
                  {
                    id: 'oem_schneider_ac',
                    name: 'Schneider Electric',
                    level: 'oem',
                    model: 'EVlink Pro AC (8 units)',
                    policyName: 'AC Charger Fleet Maintenance',
                    isCovered: true,
                    coveredCount: 8,
                    totalCount: 8,
                    uncoveredCount: 0,
                    chargers: 8,
                    children: [
                      {
                        id: 'm_schneider_1',
                        name: 'EVlink Pro AC (8)',
                        level: 'model',
                        policyName: 'AC Charger Fleet Maintenance',
                        isCovered: true,
                        coveredCount: 8,
                        totalCount: 8,
                        uncoveredCount: 0,
                        chargers: 8
                      }
                    ]
                  }
                ]
              },
              {
                id: 'ct_dc_tn',
                name: 'DC Fast Charger',
                level: 'chargerType',
                policyName: undefined,
                isCovered: false,
                coveredCount: 26,
                totalCount: 28,
                uncoveredCount: 2,
                children: [
                  {
                    id: 'oem_kempower_dc',
                    name: 'Kempower',
                    level: 'oem',
                    model: 'Kempower DC Supercharge (2 units)',
                    policyName: undefined,
                    isCovered: false,
                    coveredCount: 0,
                    totalCount: 2,
                    uncoveredCount: 2,
                    chargers: 2,
                    children: [
                      {
                        id: 'm_kempower_1',
                        name: 'Kempower DC Supercharge (2)',
                        level: 'model',
                        policyName: undefined,
                        isCovered: false,
                        coveredCount: 0,
                        totalCount: 2,
                        uncoveredCount: 2,
                        chargers: 2
                      }
                    ]
                  },
                  {
                    id: 'oem_exicom_dc',
                    name: 'Exicom',
                    level: 'oem',
                    model: 'EVDC Harmony 60kW (18 units)',
                    policyName: 'Exicom — Tamil Nadu AMC',
                    isCovered: true,
                    coveredCount: 18,
                    totalCount: 18,
                    uncoveredCount: 0,
                    chargers: 18,
                    children: [
                      {
                        id: 'm_exicom_1',
                        name: 'EVDC Harmony 60kW (18)',
                        level: 'model',
                        policyName: 'Exicom — Tamil Nadu AMC',
                        isCovered: true,
                        coveredCount: 18,
                        totalCount: 18,
                        uncoveredCount: 0,
                        chargers: 18
                      }
                    ]
                  },
                  {
                    id: 'oem_abb_dc',
                    name: 'ABB',
                    level: 'oem',
                    model: 'Terra 54 / TerraDCWallBox (14 units)',
                    policyName: 'Bi-Annual DC Fast Charger OEM Maintenance',
                    isCovered: true,
                    coveredCount: 14,
                    totalCount: 14,
                    uncoveredCount: 0,
                    chargers: 14,
                    children: [
                      {
                        id: 'm_abb_dc_1',
                        name: 'Terra 54 (7)',
                        level: 'model',
                        policyName: 'Bi-Annual DC Fast Charger OEM Maintenance',
                        isCovered: true,
                        coveredCount: 7,
                        totalCount: 7,
                        uncoveredCount: 0,
                        chargers: 7
                      },
                      {
                        id: 'm_abb_dc_2',
                        name: 'TerraDCWallBox24KW (7)',
                        level: 'model',
                        policyName: 'Bi-Annual DC Fast Charger OEM Maintenance',
                        isCovered: true,
                        coveredCount: 7,
                        totalCount: 7,
                        uncoveredCount: 0,
                        chargers: 7
                      }
                    ]
                  },
                  {
                    id: 'oem_tellus_dc',
                    name: 'TellusPower',
                    level: 'oem',
                    model: 'Green Fast Charger TP (12 units)',
                    policyName: 'DC Fast Charger General PM',
                    isCovered: true,
                    coveredCount: 12,
                    totalCount: 12,
                    uncoveredCount: 0,
                    chargers: 12,
                    children: [
                      {
                        id: 'm_tellus_1',
                        name: 'Green Fast Charger TP (12)',
                        level: 'model',
                        policyName: 'DC Fast Charger General PM',
                        isCovered: true,
                        coveredCount: 12,
                        totalCount: 12,
                        uncoveredCount: 0,
                        chargers: 12
                      }
                    ]
                  }
                ]
              }
            ]
          },
          {
            id: 'state_Karnataka',
            name: 'Karnataka',
            level: 'state',
            policyName: 'Bi-Annual DC Fast Charger OEM Maintenance',
            isCovered: true,
            coveredCount: 10,
            totalCount: 10,
            uncoveredCount: 0,
            children: [
              {
                id: 'ct_dc_ka',
                name: 'DC Fast Charger',
                level: 'chargerType',
                policyName: 'Bi-Annual DC Fast Charger OEM Maintenance',
                isCovered: true,
                coveredCount: 10,
                totalCount: 10,
                uncoveredCount: 0,
                children: [
                  {
                    id: 'oem_abb_ka',
                    name: 'ABB',
                    level: 'oem',
                    model: 'Terra 54 (10 units)',
                    policyName: 'Bi-Annual DC Fast Charger OEM Maintenance',
                    isCovered: true,
                    coveredCount: 10,
                    totalCount: 10,
                    uncoveredCount: 0,
                    chargers: 10,
                    children: [
                      {
                        id: 'm_abb_ka_1',
                        name: 'Terra 54 (10)',
                        level: 'model',
                        policyName: 'Bi-Annual DC Fast Charger OEM Maintenance',
                        isCovered: true,
                        coveredCount: 10,
                        totalCount: 10,
                        uncoveredCount: 0,
                        chargers: 10
                      }
                    ]
                  }
                ]
              }
            ]
          },
          {
            id: 'state_Kerala',
            name: 'Kerala',
            level: 'state',
            policyName: 'Quarterly AC Station General PM',
            isCovered: true,
            coveredCount: 8,
            totalCount: 8,
            uncoveredCount: 0,
            children: [
              {
                id: 'ct_ac_kl',
                name: 'AC Charger',
                level: 'chargerType',
                policyName: 'Quarterly AC Station General PM',
                isCovered: true,
                coveredCount: 8,
                totalCount: 8,
                uncoveredCount: 0,
                children: [
                  {
                    id: 'oem_schneider_kl',
                    name: 'Schneider Electric',
                    level: 'oem',
                    model: 'EVlink AC (8 units)',
                    policyName: 'Quarterly AC Station General PM',
                    isCovered: true,
                    coveredCount: 8,
                    totalCount: 8,
                    uncoveredCount: 0,
                    chargers: 8,
                    children: [
                      {
                        id: 'm_schneider_kl_1',
                        name: 'EVlink AC (8)',
                        level: 'model',
                        policyName: 'Quarterly AC Station General PM',
                        isCovered: true,
                        coveredCount: 8,
                        totalCount: 8,
                        uncoveredCount: 0,
                        chargers: 8
                      }
                    ]
                  }
                ]
              }
            ]
          }
        ]
      },
      {
        id: 'region_West',
        name: 'West',
        level: 'region',
        policyName: 'Bi-Annual DC Fast Charger OEM Maintenance',
        isCovered: true,
        coveredCount: 15,
        totalCount: 15,
        uncoveredCount: 0,
        children: [
          {
            id: 'state_Maharashtra',
            name: 'Maharashtra',
            level: 'state',
            policyName: 'Monthly India Charger Fleet PM',
            isCovered: true,
            coveredCount: 15,
            totalCount: 15,
            uncoveredCount: 0,
            children: [
              {
                id: 'ct_dc_mh',
                name: 'DC Fast Charger',
                level: 'chargerType',
                policyName: 'Bi-Annual DC Fast Charger OEM Maintenance',
                isCovered: true,
                coveredCount: 15,
                totalCount: 15,
                uncoveredCount: 0,
                children: [
                  {
                    id: 'oem_abb_mh',
                    name: 'ABB',
                    level: 'oem',
                    model: 'Terra 54 (15 units)',
                    policyName: 'Bi-Annual DC Fast Charger OEM Maintenance',
                    isCovered: true,
                    coveredCount: 15,
                    totalCount: 15,
                    uncoveredCount: 0,
                    chargers: 15,
                    children: [
                      {
                        id: 'm_abb_mh_1',
                        name: 'Terra 54 (15)',
                        level: 'model',
                        policyName: 'Bi-Annual DC Fast Charger OEM Maintenance',
                        isCovered: true,
                        coveredCount: 15,
                        totalCount: 15,
                        uncoveredCount: 0,
                        chargers: 15
                      }
                    ]
                  }
                ]
              }
            ]
          }
        ]
      },
      {
        id: 'region_North',
        name: 'North',
        level: 'region',
        policyName: 'Monthly India Charger Fleet PM',
        isCovered: true,
        coveredCount: 12,
        totalCount: 12,
        uncoveredCount: 0,
        children: [
          {
            id: 'state_Delhi',
            name: 'Delhi',
            level: 'state',
            policyName: 'Monthly India Charger Fleet PM',
            isCovered: true,
            coveredCount: 12,
            totalCount: 12,
            uncoveredCount: 0,
            children: [
              {
                id: 'ct_dc_dl',
                name: 'DC Fast Charger',
                level: 'chargerType',
                policyName: 'Monthly India Charger Fleet PM',
                isCovered: true,
                coveredCount: 12,
                totalCount: 12,
                uncoveredCount: 0,
                children: [
                  {
                    id: 'oem_exicom_dl',
                    name: 'Exicom',
                    level: 'oem',
                    model: 'EVDC Harmony 60kW (12 units)',
                    policyName: 'Monthly India Charger Fleet PM',
                    isCovered: true,
                    coveredCount: 12,
                    totalCount: 12,
                    uncoveredCount: 0,
                    chargers: 12,
                    children: [
                      {
                        id: 'm_exicom_dl_1',
                        name: 'EVDC Harmony 60kW (12)',
                        level: 'model',
                        policyName: 'Monthly India Charger Fleet PM',
                        isCovered: true,
                        coveredCount: 12,
                        totalCount: 12,
                        uncoveredCount: 0,
                        chargers: 12
                      }
                    ]
                  }
                ]
              }
            ]
          }
        ]
      },
      {
        id: 'region_East',
        name: 'East',
        level: 'region',
        policyName: undefined,
        isCovered: false,
        coveredCount: 0,
        totalCount: 4,
        uncoveredCount: 4,
        children: [
          {
            id: 'state_West_Bengal',
            name: 'West Bengal',
            level: 'state',
            policyName: undefined,
            isCovered: false,
            coveredCount: 0,
            totalCount: 4,
            uncoveredCount: 4,
            children: [
              {
                id: 'ct_dc_wb',
                name: 'DC Fast Charger',
                level: 'chargerType',
                policyName: undefined,
                isCovered: false,
                coveredCount: 0,
                totalCount: 4,
                uncoveredCount: 4,
                children: [
                  {
                    id: 'oem_delta_wb',
                    name: 'Delta',
                    level: 'oem',
                    model: 'Delta DC Fast (4 units)',
                    policyName: undefined,
                    isCovered: false,
                    coveredCount: 0,
                    totalCount: 4,
                    uncoveredCount: 4,
                    chargers: 4,
                    children: [
                      {
                        id: 'm_delta_wb_1',
                        name: 'Delta DC Fast (4)',
                        level: 'model',
                        policyName: undefined,
                        isCovered: false,
                        coveredCount: 0,
                        totalCount: 4,
                        uncoveredCount: 4,
                        chargers: 4
                      }
                    ]
                  }
                ]
              }
            ]
          }
        ]
      }
    ]
  },
  {
    id: 'country_US',
    name: 'United States',
    level: 'country',
    policyName: 'Bi-Annual DC Fast Charger OEM Maintenance',
    isCovered: true,
    coveredCount: 42,
    totalCount: 42,
    uncoveredCount: 0,
    children: [
      {
        id: 'r_us_cal',
        name: 'California Region',
        level: 'region',
        policyName: 'Bi-Annual DC Fast Charger OEM Maintenance',
        isCovered: true,
        coveredCount: 26,
        totalCount: 26,
        uncoveredCount: 0,
        children: [
          {
            id: 'st_us_ca',
            name: 'California',
            level: 'state',
            policyName: 'Bi-Annual DC Fast Charger OEM Maintenance',
            isCovered: true,
            coveredCount: 26,
            totalCount: 26,
            uncoveredCount: 0,
            children: [
              {
                id: 'ct_us_ca_dc',
                name: 'DC Fast Charger',
                level: 'chargerType',
                policyName: 'Bi-Annual DC Fast Charger OEM Maintenance',
                isCovered: true,
                coveredCount: 26,
                totalCount: 26,
                uncoveredCount: 0,
                children: [
                  {
                    id: 'oem_us_abb',
                    name: 'ABB',
                    level: 'oem',
                    model: 'Terra 54 (26 units)',
                    policyName: 'Bi-Annual DC Fast Charger OEM Maintenance',
                    isCovered: true,
                    coveredCount: 26,
                    totalCount: 26,
                    uncoveredCount: 0,
                    chargers: 26,
                    children: [
                      { id: 'm_us_abb_1', name: 'Terra 54 (26)', level: 'model', policyName: 'Bi-Annual DC Fast Charger OEM Maintenance', isCovered: true, coveredCount: 26, totalCount: 26, uncoveredCount: 0, chargers: 26 }
                    ]
                  }
                ]
              }
            ]
          }
        ]
      },
      {
        id: 'r_us_tx',
        name: 'Texas Corridor',
        level: 'region',
        policyName: 'Bi-Annual DC Fast Charger OEM Maintenance',
        isCovered: true,
        coveredCount: 16,
        totalCount: 16,
        uncoveredCount: 0,
        children: [
          {
            id: 'st_us_tx',
            name: 'Texas',
            level: 'state',
            policyName: 'Bi-Annual DC Fast Charger OEM Maintenance',
            isCovered: true,
            coveredCount: 16,
            totalCount: 16,
            uncoveredCount: 0,
            children: [
              {
                id: 'ct_us_tx_dc',
                name: 'DC Fast Charger',
                level: 'chargerType',
                policyName: 'Bi-Annual DC Fast Charger OEM Maintenance',
                isCovered: true,
                coveredCount: 16,
                totalCount: 16,
                uncoveredCount: 0,
                children: [
                  {
                    id: 'oem_us_tellus',
                    name: 'TellusPower',
                    level: 'oem',
                    model: 'Green Fast Charger TP (16 units)',
                    policyName: 'Bi-Annual DC Fast Charger OEM Maintenance',
                    isCovered: true,
                    coveredCount: 16,
                    totalCount: 16,
                    uncoveredCount: 0,
                    chargers: 16,
                    children: [
                      { id: 'm_us_tellus_1', name: 'Green Fast Charger TP (16)', level: 'model', policyName: 'Bi-Annual DC Fast Charger OEM Maintenance', isCovered: true, coveredCount: 16, totalCount: 16, uncoveredCount: 0, chargers: 16 }
                    ]
                  }
                ]
              }
            ]
          }
        ]
      }
    ]
  },
  {
    id: 'country_UK',
    name: 'United Kingdom',
    level: 'country',
    policyName: 'Monthly India Charger Fleet PM',
    isCovered: true,
    coveredCount: 18,
    totalCount: 18,
    uncoveredCount: 0,
    children: [
      {
        id: 'r_uk_eng',
        name: 'England',
        level: 'region',
        policyName: 'Monthly India Charger Fleet PM',
        isCovered: true,
        coveredCount: 18,
        totalCount: 18,
        uncoveredCount: 0,
        children: [
          {
            id: 'st_uk_ldn',
            name: 'Greater London',
            level: 'state',
            policyName: 'Monthly India Charger Fleet PM',
            isCovered: true,
            coveredCount: 18,
            totalCount: 18,
            uncoveredCount: 0,
            children: [
              {
                id: 'ct_uk_dc',
                name: 'DC Fast Charger',
                level: 'chargerType',
                policyName: 'Monthly India Charger Fleet PM',
                isCovered: true,
                coveredCount: 18,
                totalCount: 18,
                uncoveredCount: 0,
                children: [
                  {
                    id: 'oem_uk_abb',
                    name: 'ABB',
                    level: 'oem',
                    model: 'Terra 54 (18 units)',
                    policyName: 'Monthly India Charger Fleet PM',
                    isCovered: true,
                    coveredCount: 18,
                    totalCount: 18,
                    uncoveredCount: 0,
                    chargers: 18,
                    children: [
                      { id: 'm_uk_1', name: 'Terra 54 (18)', level: 'model', policyName: 'Monthly India Charger Fleet PM', isCovered: true, coveredCount: 18, totalCount: 18, uncoveredCount: 0, chargers: 18 }
                    ]
                  }
                ]
              }
            ]
          }
        ]
      }
    ]
  },
  {
    id: 'country_Germany',
    name: 'Germany',
    level: 'country',
    policyName: 'Quarterly AC Station General PM',
    isCovered: true,
    coveredCount: 30,
    totalCount: 30,
    uncoveredCount: 0,
    children: [
      {
        id: 'r_ger_bav',
        name: 'Bavaria',
        level: 'region',
        policyName: 'Quarterly AC Station General PM',
        isCovered: true,
        coveredCount: 30,
        totalCount: 30,
        uncoveredCount: 0,
        children: [
          {
            id: 'st_ger_mun',
            name: 'Munich Metro',
            level: 'state',
            policyName: 'Quarterly AC Station General PM',
            isCovered: true,
            coveredCount: 30,
            totalCount: 30,
            uncoveredCount: 0,
            children: [
              {
                id: 'ct_ger_ac',
                name: 'AC Charger',
                level: 'chargerType',
                policyName: 'Quarterly AC Station General PM',
                isCovered: true,
                coveredCount: 30,
                totalCount: 30,
                uncoveredCount: 0,
                children: [
                  {
                    id: 'oem_ger_abb',
                    name: 'ABB',
                    level: 'oem',
                    model: 'TerraACWallbox22KW (30 units)',
                    policyName: 'Quarterly AC Station General PM',
                    isCovered: true,
                    coveredCount: 30,
                    totalCount: 30,
                    uncoveredCount: 0,
                    chargers: 30,
                    children: [
                      { id: 'm_ger_1', name: 'TerraACWallbox22KW (30)', level: 'model', policyName: 'Quarterly AC Station General PM', isCovered: true, coveredCount: 30, totalCount: 30, uncoveredCount: 0, chargers: 30 }
                    ]
                  }
                ]
              }
            ]
          }
        ]
      }
    ]
  },
  {
    id: 'country_France',
    name: 'France',
    level: 'country',
    policyName: 'Bi-Annual DC Fast Charger OEM Maintenance',
    isCovered: true,
    coveredCount: 24,
    totalCount: 24,
    uncoveredCount: 0,
    children: [
      {
        id: 'r_fra_idf',
        name: 'Île-de-France',
        level: 'region',
        policyName: 'Bi-Annual DC Fast Charger OEM Maintenance',
        isCovered: true,
        coveredCount: 24,
        totalCount: 24,
        uncoveredCount: 0,
        children: [
          {
            id: 'st_fra_par',
            name: 'Paris Metro',
            level: 'state',
            policyName: 'Bi-Annual DC Fast Charger OEM Maintenance',
            isCovered: true,
            coveredCount: 24,
            totalCount: 24,
            uncoveredCount: 0,
            children: [
              {
                id: 'ct_fra_dc',
                name: 'DC Fast Charger',
                level: 'chargerType',
                policyName: 'Bi-Annual DC Fast Charger OEM Maintenance',
                isCovered: true,
                coveredCount: 24,
                totalCount: 24,
                uncoveredCount: 0,
                children: [
                  {
                    id: 'oem_fra_alp',
                    name: 'Alpitronic',
                    level: 'oem',
                    model: 'Hypercharger HYC300 (24 units)',
                    policyName: 'Bi-Annual DC Fast Charger OEM Maintenance',
                    isCovered: true,
                    coveredCount: 24,
                    totalCount: 24,
                    uncoveredCount: 0,
                    chargers: 24,
                    children: [
                      { id: 'm_fra_1', name: 'Hypercharger HYC300 (24)', level: 'model', policyName: 'Bi-Annual DC Fast Charger OEM Maintenance', isCovered: true, coveredCount: 24, totalCount: 24, uncoveredCount: 0, chargers: 24 }
                    ]
                  }
                ]
              }
            ]
          }
        ]
      }
    ]
  },
  {
    id: 'country_Norway',
    name: 'Norway',
    level: 'country',
    policyName: 'DC Fast Charger General PM',
    isCovered: true,
    coveredCount: 20,
    totalCount: 20,
    uncoveredCount: 0,
    children: [
      {
        id: 'r_nor_oslo',
        name: 'Oslo Region',
        level: 'region',
        policyName: 'DC Fast Charger General PM',
        isCovered: true,
        coveredCount: 20,
        totalCount: 20,
        uncoveredCount: 0,
        children: [
          {
            id: 'st_nor_osl',
            name: 'Oslo',
            level: 'state',
            policyName: 'DC Fast Charger General PM',
            isCovered: true,
            coveredCount: 20,
            totalCount: 20,
            uncoveredCount: 0,
            children: [
              {
                id: 'ct_nor_dc',
                name: 'DC Fast Charger',
                level: 'chargerType',
                policyName: 'DC Fast Charger General PM',
                isCovered: true,
                coveredCount: 20,
                totalCount: 20,
                uncoveredCount: 0,
                children: [
                  {
                    id: 'oem_nor_kemp',
                    name: 'Kempower',
                    level: 'oem',
                    model: 'Kempower T-Series (20 units)',
                    policyName: 'DC Fast Charger General PM',
                    isCovered: true,
                    coveredCount: 20,
                    totalCount: 20,
                    uncoveredCount: 0,
                    chargers: 20,
                    children: [
                      { id: 'm_nor_1', name: 'Kempower T-Series (20)', level: 'model', policyName: 'DC Fast Charger General PM', isCovered: true, coveredCount: 20, totalCount: 20, uncoveredCount: 0, chargers: 20 }
                    ]
                  }
                ]
              }
            ]
          }
        ]
      }
    ]
  },
  {
    id: 'country_Spain',
    name: 'Spain',
    level: 'country',
    policyName: undefined,
    isCovered: false,
    coveredCount: 0,
    totalCount: 3,
    uncoveredCount: 3,
    children: [
      {
        id: 'r_esp_mad',
        name: 'Madrid',
        level: 'region',
        policyName: undefined,
        isCovered: false,
        coveredCount: 0,
        totalCount: 3,
        uncoveredCount: 3,
        children: [
          {
            id: 'st_esp_mad',
            name: 'Madrid',
            level: 'state',
            policyName: undefined,
            isCovered: false,
            coveredCount: 0,
            totalCount: 3,
            uncoveredCount: 3,
            children: [
              {
                id: 'ct_esp_dc',
                name: 'DC Fast Charger',
                level: 'chargerType',
                policyName: undefined,
                isCovered: false,
                coveredCount: 0,
                totalCount: 3,
                uncoveredCount: 3,
                children: [
                  {
                    id: 'oem_esp_delta',
                    name: 'Delta',
                    level: 'oem',
                    model: 'Delta DC Fast (3 units)',
                    policyName: undefined,
                    isCovered: false,
                    coveredCount: 0,
                    totalCount: 3,
                    uncoveredCount: 3,
                    chargers: 3,
                    children: [
                      { id: 'm_esp_1', name: 'Delta DC Fast (3)', level: 'model', policyName: undefined, isCovered: false, coveredCount: 0, totalCount: 3, uncoveredCount: 3, chargers: 3 }
                    ]
                  }
                ]
              }
            ]
          }
        ]
      }
    ]
  },
  {
    id: 'country_Japan',
    name: 'Japan',
    level: 'country',
    policyName: undefined,
    isCovered: false,
    coveredCount: 0,
    totalCount: 4,
    uncoveredCount: 4,
    children: [
      {
        id: 'r_jp_tok',
        name: 'Kanto',
        level: 'region',
        policyName: undefined,
        isCovered: false,
        coveredCount: 0,
        totalCount: 4,
        uncoveredCount: 4,
        children: [
          {
            id: 'st_jp_tok',
            name: 'Tokyo',
            level: 'state',
            policyName: undefined,
            isCovered: false,
            coveredCount: 0,
            totalCount: 4,
            uncoveredCount: 4,
            children: [
              {
                id: 'ct_jp_dc',
                name: 'DC Fast Charger',
                level: 'chargerType',
                policyName: undefined,
                isCovered: false,
                coveredCount: 0,
                totalCount: 4,
                uncoveredCount: 4,
                children: [
                  {
                    id: 'oem_jp_abb',
                    name: 'ABB',
                    level: 'oem',
                    model: 'Terra 54 (4 units)',
                    policyName: undefined,
                    isCovered: false,
                    coveredCount: 0,
                    totalCount: 4,
                    uncoveredCount: 4,
                    chargers: 4,
                    children: [
                      { id: 'm_jp_1', name: 'Terra 54 (4)', level: 'model', policyName: undefined, isCovered: false, coveredCount: 0, totalCount: 4, uncoveredCount: 4, chargers: 4 }
                    ]
                  }
                ]
              }
            ]
          }
        ]
      }
    ]
  }
];

const PM_STATION_CASCADER_DATA: CascaderLevelNode[] = [
  {
    id: 'country_India',
    name: 'India',
    level: 'country',
    policyName: undefined,
    isCovered: false,
    coveredCount: 13,
    totalCount: 14,
    uncoveredCount: 1,
    children: [
      {
        id: 'region_South',
        name: 'South',
        level: 'region',
        policyName: 'Quarterly AC Station General PM',
        isCovered: true,
        coveredCount: 7,
        totalCount: 8,
        uncoveredCount: 1,
        children: [
          {
            id: 'state_Tamil_Nadu',
            name: 'Tamil Nadu',
            level: 'state',
            policyName: 'Monthly Spare Parts & Cable Inspection',
            isCovered: true,
            coveredCount: 4,
            totalCount: 5,
            uncoveredCount: 1,
            children: [
              {
                id: 'st_1',
                name: 'Chennai Guindy Central Hub',
                level: 'station',
                policyName: 'Quarterly AC Station General PM',
                isCovered: true,
                coveredCount: 12,
                totalCount: 12,
                uncoveredCount: 0,
                chargers: 12
              },
              {
                id: 'st_2',
                name: 'OMR Express Fastway Station',
                level: 'station',
                policyName: 'Monthly India Charger Fleet PM',
                isCovered: true,
                coveredCount: 8,
                totalCount: 8,
                uncoveredCount: 0,
                chargers: 8
              },
              {
                id: 'st_3',
                name: 'Coimbatore Airport Charging Bay',
                level: 'station',
                policyName: 'Updated Frequency Example PM',
                isCovered: true,
                coveredCount: 6,
                totalCount: 6,
                uncoveredCount: 0,
                chargers: 6
              },
              {
                id: 'st_4',
                name: 'Madurai Ring Road Hub',
                level: 'station',
                policyName: 'Monthly Spare Parts & Cable Inspection',
                isCovered: true,
                coveredCount: 4,
                totalCount: 4,
                uncoveredCount: 0,
                chargers: 4
              },
              {
                id: 'st_5',
                name: 'Tech City Hub - Hosur Road',
                level: 'station',
                policyName: undefined,
                isCovered: false,
                coveredCount: 0,
                totalCount: 2,
                uncoveredCount: 2,
                chargers: 2
              }
            ]
          },
          {
            id: 'state_Karnataka',
            name: 'Karnataka',
            level: 'state',
            policyName: 'Bi-Annual DC Fast Charger OEM Maintenance',
            isCovered: true,
            coveredCount: 3,
            totalCount: 3,
            uncoveredCount: 0,
            children: [
              { id: 'st_6', name: 'Bangalore Tech Park Station', level: 'station', policyName: 'Bi-Annual DC Fast Charger OEM Maintenance', isCovered: true, coveredCount: 14, totalCount: 14, uncoveredCount: 0, chargers: 14 },
              { id: 'st_7', name: 'Whitefield IT Park Bay', level: 'station', policyName: 'Quarterly AC Station General PM', isCovered: true, coveredCount: 10, totalCount: 10, uncoveredCount: 0, chargers: 10 },
              { id: 'st_8', name: 'Electronic City Phase 1 Hub', level: 'station', policyName: 'Monthly India Charger Fleet PM', isCovered: true, coveredCount: 8, totalCount: 8, uncoveredCount: 0, chargers: 8 }
            ]
          }
        ]
      },
      {
        id: 'region_West',
        name: 'West',
        level: 'region',
        policyName: 'Monthly India Charger Fleet PM',
        isCovered: true,
        coveredCount: 4,
        totalCount: 4,
        uncoveredCount: 0,
        children: [
          {
            id: 'state_Maharashtra',
            name: 'Maharashtra',
            level: 'state',
            policyName: 'Bi-Annual DC Fast Charger OEM Maintenance',
            isCovered: true,
            coveredCount: 4,
            totalCount: 4,
            uncoveredCount: 0,
            children: [
              { id: 'st_9', name: 'Mumbai Central Hub Station', level: 'station', policyName: 'Bi-Annual DC Fast Charger OEM Maintenance', isCovered: true, coveredCount: 16, totalCount: 16, uncoveredCount: 0, chargers: 16 },
              { id: 'st_10', name: 'Navi Mumbai Expressway Stop', level: 'station', policyName: 'Monthly India Charger Fleet PM', isCovered: true, coveredCount: 12, totalCount: 12, uncoveredCount: 0, chargers: 12 },
              { id: 'st_11', name: 'Pune Hinjewadi Station', level: 'station', policyName: 'Quarterly AC Station General PM', isCovered: true, coveredCount: 10, totalCount: 10, uncoveredCount: 0, chargers: 10 },
              { id: 'st_12', name: 'Thane Highway Fast Hub', level: 'station', policyName: 'Monthly Spare Parts & Cable Inspection', isCovered: true, coveredCount: 6, totalCount: 6, uncoveredCount: 0, chargers: 6 }
            ]
          },
          {
            id: 'state_Goa',
            name: 'Goa',
            level: 'state',
            policyName: 'Quarterly AC Station General PM',
            isCovered: true,
            coveredCount: 1,
            totalCount: 1,
            uncoveredCount: 0,
            children: [
              { id: 'st_goa', name: 'Goa | Azora by Ayatana Station', level: 'station', policyName: 'Quarterly AC Station General PM', isCovered: true, coveredCount: 4, totalCount: 4, uncoveredCount: 0, chargers: 4 }
            ]
          }
        ]
      },
      {
        id: 'region_North',
        name: 'North',
        level: 'region',
        policyName: 'Monthly India Charger Fleet PM',
        isCovered: true,
        coveredCount: 2,
        totalCount: 2,
        uncoveredCount: 0,
        children: [
          {
            id: 'state_Delhi',
            name: 'Delhi',
            level: 'state',
            policyName: 'Monthly India Charger Fleet PM',
            isCovered: true,
            coveredCount: 2,
            totalCount: 2,
            uncoveredCount: 0,
            children: [
              { id: 'st_13', name: 'Connaught Place Underground Bay', level: 'station', policyName: 'Monthly India Charger Fleet PM', isCovered: true, coveredCount: 12, totalCount: 12, uncoveredCount: 0, chargers: 12 },
              { id: 'st_14', name: 'IGI Airport T3 Fast Bay', level: 'station', policyName: 'Bi-Annual DC Fast Charger OEM Maintenance', isCovered: true, coveredCount: 8, totalCount: 8, uncoveredCount: 0, chargers: 8 }
            ]
          }
        ]
      }
    ]
  },
  {
    id: 'country_US',
    name: 'United States',
    level: 'country',
    policyName: 'Bi-Annual DC Fast Charger OEM Maintenance',
    isCovered: true,
    coveredCount: 8,
    totalCount: 8,
    uncoveredCount: 0,
    children: [
      { id: 'st_us_1', name: 'Silicon Valley Hub Station', level: 'station', policyName: 'Bi-Annual DC Fast Charger OEM Maintenance', isCovered: true, coveredCount: 8, totalCount: 8, uncoveredCount: 0, chargers: 24 }
    ]
  },
  {
    id: 'country_UK',
    name: 'United Kingdom',
    level: 'country',
    policyName: 'Monthly India Charger Fleet PM',
    isCovered: true,
    coveredCount: 6,
    totalCount: 6,
    uncoveredCount: 0,
    children: [
      { id: 'st_uk_1', name: 'London Heathrow Terminal Bay', level: 'station', policyName: 'Monthly India Charger Fleet PM', isCovered: true, coveredCount: 6, totalCount: 6, uncoveredCount: 0, chargers: 18 }
    ]
  },
  {
    id: 'country_Germany',
    name: 'Germany',
    level: 'country',
    policyName: 'Quarterly AC Station General PM',
    isCovered: true,
    coveredCount: 5,
    totalCount: 5,
    uncoveredCount: 0,
    children: [
      { id: 'st_ger_1', name: 'Munich Central Superstation', level: 'station', policyName: 'Quarterly AC Station General PM', isCovered: true, coveredCount: 5, totalCount: 5, uncoveredCount: 0, chargers: 30 }
    ]
  },
  {
    id: 'country_France',
    name: 'France',
    level: 'country',
    policyName: 'Bi-Annual DC Fast Charger OEM Maintenance',
    isCovered: true,
    coveredCount: 6,
    totalCount: 6,
    uncoveredCount: 0,
    children: [
      { id: 'st_fra_1', name: 'Paris Nord EV Terminal', level: 'station', policyName: 'Bi-Annual DC Fast Charger OEM Maintenance', isCovered: true, coveredCount: 6, totalCount: 6, uncoveredCount: 0, chargers: 24 }
    ]
  },
  {
    id: 'country_Norway',
    name: 'Norway',
    level: 'country',
    policyName: 'DC Fast Charger General PM',
    isCovered: true,
    coveredCount: 7,
    totalCount: 7,
    uncoveredCount: 0,
    children: [
      { id: 'st_nor_1', name: 'Oslo City Central Charging Hub', level: 'station', policyName: 'DC Fast Charger General PM', isCovered: true, coveredCount: 7, totalCount: 7, uncoveredCount: 0, chargers: 20 }
    ]
  },
  {
    id: 'country_Spain',
    name: 'Spain',
    level: 'country',
    policyName: undefined,
    isCovered: false,
    coveredCount: 0,
    totalCount: 3,
    uncoveredCount: 3,
    children: []
  },
  {
    id: 'country_Japan',
    name: 'Japan',
    level: 'country',
    policyName: undefined,
    isCovered: false,
    coveredCount: 0,
    totalCount: 4,
    uncoveredCount: 4,
    children: []
  }
];

const APPROVER_CASCADER_DATA: CascaderLevelNode[] = [
  {
    id: 'country_India',
    name: 'India',
    level: 'country',
    policyName: undefined,
    isCovered: false,
    coveredCount: 15,
    totalCount: 16,
    uncoveredCount: 1,
    children: [
      {
        id: 'region_South',
        name: 'South',
        level: 'region',
        policyName: 'South default',
        isCovered: true,
        coveredCount: 7,
        totalCount: 7,
        uncoveredCount: 0,
        children: [
          {
            id: 'state_Tamil_Nadu',
            name: 'Tamil Nadu',
            level: 'state',
            policyName: 'Tamil Nadu default',
            isCovered: true,
            coveredCount: 5,
            totalCount: 5,
            uncoveredCount: 0,
            children: [
              { id: 'ap_1', name: 'Exicom AC Routing (Chennai)', level: 'route', policyName: 'Exicom — Tamil Nadu AMC', approver: 'Emily Davis / David Kim', isCovered: true, coveredCount: 1, totalCount: 1, uncoveredCount: 0 },
              { id: 'ap_2', name: 'Tamil Nadu State Escalation', level: 'route', policyName: 'Tamil Nadu default', approver: 'M. Rivera / Andrea Meuschke', isCovered: true, coveredCount: 1, totalCount: 1, uncoveredCount: 0 },
              { id: 'ap_3', name: 'Coimbatore Airport Field Route', level: 'route', policyName: 'South default', approver: 'S. Hayes / A. Brooks', isCovered: true, coveredCount: 1, totalCount: 1, uncoveredCount: 0 },
              { id: 'ap_4', name: 'Madurai General Maintenance Team', level: 'route', policyName: 'Global default', approver: 'J. Carter / S. Hayes', isCovered: true, coveredCount: 1, totalCount: 1, uncoveredCount: 0 },
              { id: 'ap_5', name: 'OMR Express Dedicated Lead', level: 'route', policyName: 'Tamil Nadu default', approver: 'Alex Thompson (Lead)', isCovered: true, coveredCount: 1, totalCount: 1, uncoveredCount: 0 }
            ]
          },
          {
            id: 'state_Karnataka',
            name: 'Karnataka',
            level: 'state',
            policyName: 'Karnataka Fast Charger Policy',
            isCovered: true,
            coveredCount: 2,
            totalCount: 2,
            uncoveredCount: 0,
            children: [
              { id: 'ap_6', name: 'Bangalore Tech Park Route', level: 'route', policyName: 'Bangalore Tech Park Dedicated', approver: 'J. Carter / S. Hayes', isCovered: true, coveredCount: 1, totalCount: 1, uncoveredCount: 0 },
              { id: 'ap_7', name: 'Karnataka DC Fast Regional Route', level: 'route', policyName: 'Karnataka Fast Charger Policy', approver: 'Andrea Meuschke / Alex Rodriguez', isCovered: true, coveredCount: 1, totalCount: 1, uncoveredCount: 0 }
            ]
          }
        ]
      },
      {
        id: 'region_West',
        name: 'West',
        level: 'region',
        policyName: 'West Region Hub Policy',
        isCovered: true,
        coveredCount: 4,
        totalCount: 4,
        uncoveredCount: 0,
        children: [
          {
            id: 'state_Maharashtra',
            name: 'Maharashtra',
            level: 'state',
            policyName: 'Mumbai Central High-Power Policy',
            isCovered: true,
            coveredCount: 4,
            totalCount: 4,
            uncoveredCount: 0,
            children: [
              { id: 'ap_8', name: 'Mumbai Central High-Power Route', level: 'route', policyName: 'Mumbai Central High-Power Policy', approver: 'Alex Rodriguez / David Kim', isCovered: true, coveredCount: 1, totalCount: 1, uncoveredCount: 0 },
              { id: 'ap_9', name: 'West Territory Dispatch Hub', level: 'route', policyName: 'West Region Hub Policy', approver: 'A. Brooks / M. Rivera', isCovered: true, coveredCount: 1, totalCount: 1, uncoveredCount: 0 },
              { id: 'ap_10', name: 'Pune Tech Zone Approver', level: 'route', policyName: 'Global default', approver: 'J. Carter', isCovered: true, coveredCount: 1, totalCount: 1, uncoveredCount: 0 },
              { id: 'ap_11', name: 'Goa Azora Dedicated Route', level: 'route', policyName: 'Goa Azora Station Maintenance', approver: 'M. Rivera / Emily Davis', isCovered: true, coveredCount: 1, totalCount: 1, uncoveredCount: 0 }
            ]
          }
        ]
      },
      {
        id: 'region_North',
        name: 'North',
        level: 'region',
        policyName: 'Global default',
        isCovered: true,
        coveredCount: 4,
        totalCount: 4,
        uncoveredCount: 0,
        children: [
          {
            id: 'state_Delhi',
            name: 'Delhi',
            level: 'state',
            policyName: 'Global default',
            isCovered: true,
            coveredCount: 4,
            totalCount: 4,
            uncoveredCount: 0,
            children: [
              { id: 'ap_12', name: 'Delhi NCR High-Power Route', level: 'route', policyName: 'Global default', approver: 'J. Carter / S. Hayes', isCovered: true, coveredCount: 1, totalCount: 1, uncoveredCount: 0 }
            ]
          }
        ]
      },
      {
        id: 'region_East',
        name: 'East',
        level: 'region',
        policyName: undefined,
        isCovered: false,
        coveredCount: 0,
        totalCount: 1,
        uncoveredCount: 1,
        children: [
          {
            id: 'state_West_Bengal',
            name: 'West Bengal',
            level: 'state',
            policyName: undefined,
            isCovered: false,
            coveredCount: 0,
            totalCount: 1,
            uncoveredCount: 1,
            children: [
              { id: 'ap_15', name: 'Delta East Routing (Kolkata)', level: 'route', policyName: undefined, approver: 'Unassigned', isCovered: false, coveredCount: 0, totalCount: 1, uncoveredCount: 1 }
            ]
          }
        ]
      }
    ]
  },
  {
    id: 'country_US',
    name: 'United States',
    level: 'country',
    policyName: 'Global default',
    isCovered: true,
    coveredCount: 4,
    totalCount: 4,
    uncoveredCount: 0,
    children: [
      { id: 'ap_us_1', name: 'US National Escalation Route', level: 'region', policyName: 'Global default', approver: 'J. Carter / S. Hayes', isCovered: true, coveredCount: 4, totalCount: 4, uncoveredCount: 0 }
    ]
  },
  {
    id: 'country_UK',
    name: 'United Kingdom',
    level: 'country',
    policyName: 'Global default',
    isCovered: true,
    coveredCount: 3,
    totalCount: 3,
    uncoveredCount: 0,
    children: [
      { id: 'ap_uk_1', name: 'UK Field Operations Routing', level: 'region', policyName: 'Global default', approver: 'J. Carter', isCovered: true, coveredCount: 3, totalCount: 3, uncoveredCount: 0 }
    ]
  },
  {
    id: 'country_Germany',
    name: 'Germany',
    level: 'country',
    policyName: 'Global default',
    isCovered: true,
    coveredCount: 4,
    totalCount: 4,
    uncoveredCount: 0,
    children: [
      { id: 'ap_ger_1', name: 'Germany Operations Dispatch', level: 'region', policyName: 'Global default', approver: 'S. Hayes', isCovered: true, coveredCount: 4, totalCount: 4, uncoveredCount: 0 }
    ]
  },
  {
    id: 'country_France',
    name: 'France',
    level: 'country',
    policyName: 'Global default',
    isCovered: true,
    coveredCount: 3,
    totalCount: 3,
    uncoveredCount: 0,
    children: [
      { id: 'ap_fra_1', name: 'France Field Lead Routing', level: 'region', policyName: 'Global default', approver: 'A. Brooks', isCovered: true, coveredCount: 3, totalCount: 3, uncoveredCount: 0 }
    ]
  },
  {
    id: 'country_Norway',
    name: 'Norway',
    level: 'country',
    policyName: 'Global default',
    isCovered: true,
    coveredCount: 3,
    totalCount: 3,
    uncoveredCount: 0,
    children: [
      { id: 'ap_nor_1', name: 'Nordic Technical Approver', level: 'region', policyName: 'Global default', approver: 'M. Rivera', isCovered: true, coveredCount: 3, totalCount: 3, uncoveredCount: 0 }
    ]
  },
  {
    id: 'country_Spain',
    name: 'Spain',
    level: 'country',
    policyName: undefined,
    isCovered: false,
    coveredCount: 0,
    totalCount: 2,
    uncoveredCount: 2,
    children: []
  },
  {
    id: 'country_Japan',
    name: 'Japan',
    level: 'country',
    policyName: undefined,
    isCovered: false,
    coveredCount: 0,
    totalCount: 2,
    uncoveredCount: 2,
    children: []
  }
];

const PolicyPreviewModal: React.FC<PolicyPreviewModalProps> = ({
  open,
  onClose,
  activeSubTab = 'preventive-maintenance',
  maintenancePolicies,
  pmPolicies,
  initialFilterGapsOnly = false,
  onTakeAction
}) => {
  const [selectedView, setSelectedView] = useState<'preventive-maintenance' | 'approver-assignee'>(activeSubTab);
  const [pmLevel, setPmLevel] = useState<'charger' | 'station'>('charger');
  const [filterGapsOnly, setFilterGapsOnly] = useState(false);

  // Progressive Cascader Column selections:
  // Starts with null so initially only the Country column is visible!
  const [selectedCountryId, setSelectedCountryId] = useState<string | null>(null);
  const [selectedRegionId, setSelectedRegionId] = useState<string | null>(null);
  const [selectedStateId, setSelectedStateId] = useState<string | null>(null);
  const [selectedChargerTypeId, setSelectedChargerTypeId] = useState<string | null>(null);
  const [selectedOemId, setSelectedOemId] = useState<string | null>(null);

  // Per-column search and policy filter states
  const [colSearch, setColSearch] = useState<Record<string, string>>({});
  const [colPolicy, setColPolicy] = useState<Record<string, string>>({});
  const [tempColSearch, setTempColSearch] = useState<Record<string, string>>({});
  const [tempColPolicy, setTempColPolicy] = useState<Record<string, string>>({});
  const [searchPopoverOpen, setSearchPopoverOpen] = useState<Record<string, boolean>>({});
  const [filterPopoverOpen, setFilterPopoverOpen] = useState<Record<string, boolean>>({});

  // Helper to find progressive drilldown path to first gap/uncovered node
  const findFirstGapPath = (
    nodes: CascaderLevelNode[]
  ): {
    countryId: string | null;
    regionId: string | null;
    stateId: string | null;
    chargerTypeId: string | null;
    oemId: string | null;
  } => {
    for (const country of nodes) {
      const countryHasGap = !country.isCovered || (country.uncoveredCount !== undefined && country.uncoveredCount > 0);
      if (countryHasGap) {
        if (country.children && country.children.length > 0) {
          for (const region of country.children) {
            const regionHasGap = !region.isCovered || (region.uncoveredCount !== undefined && region.uncoveredCount > 0);
            if (regionHasGap) {
              if (region.children && region.children.length > 0) {
                for (const state of region.children) {
                  const stateHasGap = !state.isCovered || (state.uncoveredCount !== undefined && state.uncoveredCount > 0);
                  if (stateHasGap) {
                    if (state.children && state.children.length > 0) {
                      for (const l4 of state.children) {
                        const l4HasGap = !l4.isCovered || (l4.uncoveredCount !== undefined && l4.uncoveredCount > 0);
                        if (l4HasGap) {
                          if (l4.children && l4.children.length > 0) {
                            for (const l5 of l4.children) {
                              const l5HasGap = !l5.isCovered || (l5.uncoveredCount !== undefined && l5.uncoveredCount > 0);
                              if (l5HasGap) {
                                return {
                                  countryId: country.id,
                                  regionId: region.id,
                                  stateId: state.id,
                                  chargerTypeId: l4.id,
                                  oemId: l5.id
                                };
                              }
                            }
                            return {
                              countryId: country.id,
                              regionId: region.id,
                              stateId: state.id,
                              chargerTypeId: l4.id,
                              oemId: l4.children[0].id
                            };
                          }
                          return {
                            countryId: country.id,
                            regionId: region.id,
                            stateId: state.id,
                            chargerTypeId: l4.id,
                            oemId: null
                          };
                        }
                      }
                      return {
                        countryId: country.id,
                        regionId: region.id,
                        stateId: state.id,
                        chargerTypeId: state.children[0].id,
                        oemId: null
                      };
                    }
                    return { countryId: country.id, regionId: region.id, stateId: state.id, chargerTypeId: null, oemId: null };
                  }
                }
                return { countryId: country.id, regionId: region.id, stateId: region.children[0].id, chargerTypeId: null, oemId: null };
              }
              return { countryId: country.id, regionId: region.id, stateId: null, chargerTypeId: null, oemId: null };
            }
          }
          return { countryId: country.id, regionId: country.children[0].id, stateId: null, chargerTypeId: null, oemId: null };
        }
        return { countryId: country.id, regionId: null, stateId: null, chargerTypeId: null, oemId: null };
      }
    }
    return { countryId: null, regionId: null, stateId: null, chargerTypeId: null, oemId: null };
  };

  // Active Cascader Dataset based on view and level
  const activeCascaderData = useMemo(() => {
    if (selectedView === 'approver-assignee') {
      return APPROVER_CASCADER_DATA;
    }
    return pmLevel === 'charger' ? PM_CHARGER_CASCADER_DATA : PM_STATION_CASCADER_DATA;
  }, [selectedView, pmLevel]);

  // Handler to toggle gap filtering and auto-drilldown to uncover gaps
  const handleToggleGapFilter = () => {
    if (filterGapsOnly) {
      setFilterGapsOnly(false);
      setSelectedCountryId(null);
      setSelectedRegionId(null);
      setSelectedStateId(null);
      setSelectedChargerTypeId(null);
      setSelectedOemId(null);
    } else {
      setFilterGapsOnly(true);
      const path = findFirstGapPath(activeCascaderData);
      if (path.countryId) {
        setSelectedCountryId(path.countryId);
        setSelectedRegionId(path.regionId);
        setSelectedStateId(path.stateId);
        setSelectedChargerTypeId(path.chargerTypeId);
        setSelectedOemId(path.oemId);
      }
    }
  };

  // Handler to take action: closes coverage report and opens the policy editor with pre-filled fields
  const handleTakeActionClick = () => {
    onClose();
    if (onTakeAction) {
      onTakeAction({
        view: selectedView,
        level: pmLevel,
        countryId: selectedCountryId,
        regionId: selectedRegionId,
        stateId: selectedStateId,
        chargerTypeId: selectedChargerTypeId,
        oemId: selectedOemId
      });
    }
  };

  // Synchronize when modal is opened
  useEffect(() => {
    if (open) {
      setSelectedView(activeSubTab);
      const shouldFilterGaps = Boolean(initialFilterGapsOnly);
      setFilterGapsOnly(shouldFilterGaps);
      if (shouldFilterGaps) {
        const dataset = activeSubTab === 'approver-assignee' ? APPROVER_CASCADER_DATA : (pmLevel === 'charger' ? PM_CHARGER_CASCADER_DATA : PM_STATION_CASCADER_DATA);
        const path = findFirstGapPath(dataset);
        setSelectedCountryId(path.countryId);
        setSelectedRegionId(path.regionId);
        setSelectedStateId(path.stateId);
        setSelectedChargerTypeId(path.chargerTypeId);
        setSelectedOemId(path.oemId);
      } else {
        setSelectedCountryId(null);
        setSelectedRegionId(null);
        setSelectedStateId(null);
        setSelectedChargerTypeId(null);
        setSelectedOemId(null);
      }
      setColSearch({});
      setColPolicy({});
      setTempColSearch({});
      setTempColPolicy({});
      setSearchPopoverOpen({});
      setFilterPopoverOpen({});
    }
  }, [open, activeSubTab, initialFilterGapsOnly]);

  // Reset drilldown selections when switching subtabs or level
  useEffect(() => {
    if (filterGapsOnly) {
      const dataset = selectedView === 'approver-assignee' ? APPROVER_CASCADER_DATA : (pmLevel === 'charger' ? PM_CHARGER_CASCADER_DATA : PM_STATION_CASCADER_DATA);
      const path = findFirstGapPath(dataset);
      setSelectedCountryId(path.countryId);
      setSelectedRegionId(path.regionId);
      setSelectedStateId(path.stateId);
      setSelectedChargerTypeId(path.chargerTypeId);
      setSelectedOemId(path.oemId);
    } else {
      setSelectedCountryId(null);
      setSelectedRegionId(null);
      setSelectedStateId(null);
      setSelectedChargerTypeId(null);
      setSelectedOemId(null);
    }
    setColSearch({});
    setColPolicy({});
    setTempColSearch({});
    setTempColPolicy({});
    setSearchPopoverOpen({});
    setFilterPopoverOpen({});
  }, [selectedView, pmLevel]);

  // Collect all distinct policies present across all countries in the dataset
  // and merge with real configured policies from props
  const availableCountryPolicies = useMemo(() => {
    const policySet = new Set<string>();
    activeCascaderData.forEach((countryNode) => {
      getAllPoliciesInNode(countryNode).forEach((p) => policySet.add(p));
    });

    if (selectedView === 'preventive-maintenance' && maintenancePolicies && maintenancePolicies.length > 0) {
      maintenancePolicies.forEach((p) => {
        const name = p.policyName || p.name;
        if (name && name.trim()) policySet.add(name);
      });
    } else if (selectedView === 'approver-assignee' && pmPolicies && pmPolicies.length > 0) {
      pmPolicies.forEach((p) => {
        const name = p.name || p.policyName;
        if (name && name.trim()) policySet.add(name);
      });
    }

    return Array.from(policySet).sort();
  }, [activeCascaderData, selectedView, maintenancePolicies, pmPolicies]);

  // Helper to extract distinct policies across an array of nodes
  const extractPolicies = (nodes: CascaderLevelNode[] | undefined): string[] => {
    if (!nodes || nodes.length === 0) return [];
    const set = new Set<string>();
    nodes.forEach((n) => {
      getAllPoliciesInNode(n).forEach((p) => set.add(p));
    });
    return Array.from(set).sort();
  };

  // Helper to filter nodes in any cascader column
  const filterNodes = (
    nodes: CascaderLevelNode[] | undefined,
    levelKey: string,
    isLeaf: boolean = false
  ): CascaderLevelNode[] => {
    if (!nodes || nodes.length === 0) return [];
    const search = (colSearch[levelKey] || '').trim().toLowerCase();
    const policy = colPolicy[levelKey] || 'ALL';

    return nodes.filter((item) => {
      // 1. Global Gap Toggle
      const hasGap = !item.isCovered || (item.uncoveredCount !== undefined && item.uncoveredCount > 0);
      if (filterGapsOnly && !hasGap) return false;

      // 2. Column Policy Filter
      if (policy === 'UNCOVERED') {
        if (!hasGap) return false;
      } else if (policy !== 'ALL') {
        if (isLeaf) {
          if (item.policyName !== policy) return false;
        } else {
          const itemPolicies = getAllPoliciesInNode(item);
          if (!itemPolicies.includes(policy)) return false;
        }
      }

      // 3. Column Search Query
      if (search) {
        const nameMatches = item.name.toLowerCase().includes(search);
        const policyMatches = isLeaf
          ? (item.policyName ? item.policyName.toLowerCase().includes(search) : false)
          : getAllPoliciesInNode(item).some((p) => p.toLowerCase().includes(search));
        const approverMatches = item.approver ? item.approver.toLowerCase().includes(search) : false;
        if (!nameMatches && !policyMatches && !approverMatches) return false;
      }

      return true;
    });
  };

  // Progressive Cascader Columns:
  // Starts with Country column; choosing a country shows the next level!
  const cascaderColumns = useMemo(() => {
    const cols: {
      levelTitle: string;
      levelKey: string;
      items: CascaderLevelNode[];
      selectedId: string | null;
      policies: string[];
      onSelect: (item: CascaderLevelNode) => void;
    }[] = [];

    // ── Column 1: Countries (Always visible) ──
    cols.push({
      levelTitle: 'Countries',
      levelKey: 'col_country',
      items: filterNodes(activeCascaderData, 'col_country', false),
      selectedId: selectedCountryId,
      policies: availableCountryPolicies,
      onSelect: (item: CascaderLevelNode) => {
        setSelectedCountryId(item.id);
        setSelectedRegionId(null);
        setSelectedStateId(null);
        setSelectedChargerTypeId(null);
        setSelectedOemId(null);
        setColSearch((prev) => ({ ...prev, col_region: '', col_state: '', col_charger_type: '', col_oem: '', col_model: '', col_detail: '' }));
        setColPolicy((prev) => ({ ...prev, col_region: 'ALL', col_state: 'ALL', col_charger_type: 'ALL', col_oem: 'ALL', col_model: 'ALL', col_detail: 'ALL' }));
      }
    });

    // Find the selected Country node
    const selectedCountryNode = activeCascaderData.find((c) => c.id === selectedCountryId);

    // ── Column 2: Regions / Next Level (Only when country chosen and has children) ──
    if (selectedCountryNode && selectedCountryNode.children && selectedCountryNode.children.length > 0) {
      const level2Title = selectedCountryNode.children[0]?.level === 'station' ? 'Stations' : 'Regions';
      const rawChildren = selectedCountryNode.children;
      const isLeaf2 = selectedCountryNode.children[0]?.level === 'station' && (!selectedCountryNode.children[0]?.children || selectedCountryNode.children[0]?.children.length === 0);

      cols.push({
        levelTitle: level2Title,
        levelKey: 'col_region',
        items: filterNodes(rawChildren, 'col_region', isLeaf2),
        selectedId: selectedRegionId,
        policies: extractPolicies(rawChildren),
        onSelect: (item: CascaderLevelNode) => {
          setSelectedRegionId(item.id);
          setSelectedStateId(null);
          setSelectedChargerTypeId(null);
          setSelectedOemId(null);
          setColSearch((prev) => ({ ...prev, col_state: '', col_charger_type: '', col_oem: '', col_model: '', col_detail: '' }));
          setColPolicy((prev) => ({ ...prev, col_state: 'ALL', col_charger_type: 'ALL', col_oem: 'ALL', col_model: 'ALL', col_detail: 'ALL' }));
        }
      });

      // Find selected Region node
      const selectedRegionNode = selectedCountryNode.children.find((r) => r.id === selectedRegionId);

      // ── Column 3: States (Only when region chosen and has children) ──
      if (selectedRegionNode && selectedRegionNode.children && selectedRegionNode.children.length > 0) {
        const rawStates = selectedRegionNode.children;
        cols.push({
          levelTitle: 'States',
          levelKey: 'col_state',
          items: filterNodes(rawStates, 'col_state', false),
          selectedId: selectedStateId,
          policies: extractPolicies(rawStates),
          onSelect: (item: CascaderLevelNode) => {
            setSelectedStateId(item.id);
            setSelectedChargerTypeId(null);
            setSelectedOemId(null);
            setColSearch((prev) => ({ ...prev, col_charger_type: '', col_oem: '', col_model: '', col_detail: '' }));
            setColPolicy((prev) => ({ ...prev, col_charger_type: 'ALL', col_oem: 'ALL', col_model: 'ALL', col_detail: 'ALL' }));
          }
        });

        // Find selected State node
        const selectedStateNode = selectedRegionNode.children.find((s) => s.id === selectedStateId);

        if (selectedStateNode && selectedStateNode.children && selectedStateNode.children.length > 0) {
          if (selectedView === 'preventive-maintenance' && pmLevel === 'charger') {
            // ── Column 4: Charger Type (AC / DC) ──
            const rawChargerTypes = selectedStateNode.children;
            cols.push({
              levelTitle: 'Charger Type',
              levelKey: 'col_charger_type',
              items: filterNodes(rawChargerTypes, 'col_charger_type', false),
              selectedId: selectedChargerTypeId,
              policies: extractPolicies(rawChargerTypes),
              onSelect: (item: CascaderLevelNode) => {
                setSelectedChargerTypeId(item.id);
                setSelectedOemId(null);
                setColSearch((prev) => ({ ...prev, col_oem: '', col_model: '' }));
                setColPolicy((prev) => ({ ...prev, col_oem: 'ALL', col_model: 'ALL' }));
              }
            });

            // Find selected Charger Type node
            const selectedChargerTypeNode = selectedStateNode.children.find((ct) => ct.id === selectedChargerTypeId);
            if (selectedChargerTypeNode && selectedChargerTypeNode.children && selectedChargerTypeNode.children.length > 0) {
              // ── Column 5: OEM / Make ──
              const rawOems = selectedChargerTypeNode.children;
              const isLeafOem = !rawOems[0]?.children || rawOems[0]?.children.length === 0;

              cols.push({
                levelTitle: 'OEM / Make',
                levelKey: 'col_oem',
                items: filterNodes(rawOems, 'col_oem', isLeafOem),
                selectedId: selectedOemId,
                policies: extractPolicies(rawOems),
                onSelect: (item: CascaderLevelNode) => {
                  setSelectedOemId(item.id);
                  setColSearch((prev) => ({ ...prev, col_model: '' }));
                  setColPolicy((prev) => ({ ...prev, col_model: 'ALL' }));
                }
              });

              // Find selected OEM node
              const selectedOemNode = selectedChargerTypeNode.children.find((o) => o.id === selectedOemId);
              if (selectedOemNode && selectedOemNode.children && selectedOemNode.children.length > 0) {
                // ── Column 6: Charger Models ──
                const rawModels = selectedOemNode.children;
                cols.push({
                  levelTitle: 'Charger Models',
                  levelKey: 'col_model',
                  items: filterNodes(rawModels, 'col_model', true),
                  selectedId: null,
                  policies: extractPolicies(rawModels),
                  onSelect: () => {}
                });
              }
            }
          } else {
            // Column 4 for Stations or Approver Routing
            let level4Title = 'Stations';
            if (selectedView === 'approver-assignee') {
              level4Title = 'Approver Routing';
            }

            const rawLeaves = selectedStateNode.children;
            cols.push({
              levelTitle: level4Title,
              levelKey: 'col_detail',
              items: filterNodes(rawLeaves, 'col_detail', true),
              selectedId: null,
              policies: extractPolicies(rawLeaves),
              onSelect: () => {}
            });
          }
        }
      }
    }

    return cols;
  }, [
    activeCascaderData,
    selectedCountryId,
    selectedRegionId,
    selectedStateId,
    selectedChargerTypeId,
    selectedOemId,
    selectedView,
    pmLevel,
    filterGapsOnly,
    colSearch,
    colPolicy,
    availableCountryPolicies
  ]);

  // Render search popover dropdown for a specific cascader header
  const renderSearchPopover = (levelKey: string, levelTitle: string) => {
    const currentSearch = colSearch[levelKey] || '';
    const tempVal = tempColSearch[levelKey] ?? currentSearch;

    return (
      <div style={{ padding: '8px 4px', width: 220 }}>
        <div style={{ fontSize: 12, fontWeight: 600, color: '#374151', marginBottom: 6 }}>
          Search {levelTitle}
        </div>
        <Input
          size="small"
          placeholder={`Search ${levelTitle.toLowerCase()}...`}
          prefix={<SearchOutlined style={{ color: '#9ca3af' }} />}
          value={tempVal}
          onChange={(e) => {
            const val = e.target.value;
            setTempColSearch((prev) => ({ ...prev, [levelKey]: val }));
            setColSearch((prev) => ({ ...prev, [levelKey]: val }));
          }}
          onPressEnter={() => {
            setColSearch((prev) => ({ ...prev, [levelKey]: tempVal }));
            setSearchPopoverOpen((prev) => ({ ...prev, [levelKey]: false }));
          }}
          allowClear
          style={{ marginBottom: 10, display: 'block' }}
          autoFocus
        />
        <div style={{ display: 'flex', justifyContent: 'space-between', gap: 8 }}>
          <Button
            size="small"
            onClick={() => {
              setTempColSearch((prev) => ({ ...prev, [levelKey]: '' }));
              setColSearch((prev) => ({ ...prev, [levelKey]: '' }));
              setSearchPopoverOpen((prev) => ({ ...prev, [levelKey]: false }));
            }}
            style={{ width: 90 }}
          >
            Reset
          </Button>
          <Button
            type="primary"
            size="small"
            icon={<SearchOutlined />}
            onClick={() => {
              setColSearch((prev) => ({ ...prev, [levelKey]: tempVal }));
              setSearchPopoverOpen((prev) => ({ ...prev, [levelKey]: false }));
            }}
            style={{ width: 90, backgroundColor: '#e23151', borderColor: '#e23151' }}
          >
            Search
          </Button>
        </div>
      </div>
    );
  };

  // Render policy filter popover dropdown for a specific cascader header
  const renderFilterPopover = (levelKey: string, levelTitle: string, policies: string[]) => {
    const currentPolicy = colPolicy[levelKey] || 'ALL';
    const tempVal = tempColPolicy[levelKey] ?? currentPolicy;

    return (
      <div style={{ padding: '8px 4px', width: 260 }}>
        <div style={{ fontSize: 12, fontWeight: 600, color: '#374151', marginBottom: 6 }}>
          Filter {levelTitle} by Policy
        </div>
        <Select
          showSearch
          allowClear
          optionFilterProp="label"
          filterOption={(input, option) =>
            String(option?.label ?? '')
              .toLowerCase()
              .includes(input.toLowerCase())
          }
          size="small"
          value={tempVal}
          onChange={(val) => {
            const nextVal = val || 'ALL';
            setTempColPolicy((prev) => ({ ...prev, [levelKey]: nextVal }));
            setColPolicy((prev) => ({ ...prev, [levelKey]: nextVal }));
          }}
          style={{ width: '100%', marginBottom: 10 }}
          placeholder="Search or filter by policy..."
          options={[
            { label: `All Policies (${policies.length})`, value: 'ALL' },
            { label: '⚠️ Uncovered / No Policy', value: 'UNCOVERED' },
            ...policies.map((p) => ({ label: p, value: p }))
          ]}
        />
        <div style={{ display: 'flex', justifyContent: 'space-between', gap: 8 }}>
          <Button
            size="small"
            onClick={() => {
              setTempColPolicy((prev) => ({ ...prev, [levelKey]: 'ALL' }));
              setColPolicy((prev) => ({ ...prev, [levelKey]: 'ALL' }));
              setFilterPopoverOpen((prev) => ({ ...prev, [levelKey]: false }));
            }}
            style={{ width: 100 }}
          >
            Reset
          </Button>
          <Button
            type="primary"
            size="small"
            onClick={() => {
              setColPolicy((prev) => ({ ...prev, [levelKey]: tempVal }));
              setFilterPopoverOpen((prev) => ({ ...prev, [levelKey]: false }));
            }}
            style={{ width: 100, backgroundColor: '#e23151', borderColor: '#e23151' }}
          >
            OK
          </Button>
        </div>
      </div>
    );
  };

  // Render the Progressive Miller Columns Cascader View
  const renderCascaderView = () => {
    return (
      <div className="cascader-report-wrapper">
        <div className="cascader-report-columns">
          {cascaderColumns.map((col) => {
            const coveredCount = col.items.filter((item) => item.isCovered).length;
            const totalCount = col.items.length;
            const isSearchActive = Boolean(colSearch[col.levelKey]);
            const isFilterActive = Boolean(colPolicy[col.levelKey] && colPolicy[col.levelKey] !== 'ALL');
            const isColumnFiltered = filterGapsOnly || isSearchActive || isFilterActive;

            return (
              <div className="cascader-column" key={col.levelKey}>
                <div className="cascader-level-header">
                  <div className="cascader-level-title-wrap">
                    <span className="cascader-level-title-text">{col.levelTitle}</span>
                    <span className="cascader-level-stats">
                      Covered: <strong style={{ color: coveredCount === totalCount ? '#e23151' : '#cf1322' }}>{coveredCount}/{totalCount}</strong>
                    </span>
                  </div>

                  <div className="cascader-header-actions">
                    {/* Search Popover in Table Header (omitted for Countries column) */}
                    {col.levelKey !== 'col_country' && (
                      <Popover
                        content={renderSearchPopover(col.levelKey, col.levelTitle)}
                        title={null}
                        trigger="click"
                        placement="bottomRight"
                        open={searchPopoverOpen[col.levelKey] || false}
                        onOpenChange={(open) => {
                          setSearchPopoverOpen((prev) => ({ ...prev, [col.levelKey]: open }));
                          if (open) {
                            setTempColSearch((prev) => ({ ...prev, [col.levelKey]: colSearch[col.levelKey] || '' }));
                          }
                        }}
                      >
                        <span
                          className={`cascader-header-btn ${isSearchActive ? 'active' : ''}`}
                          title={`Search ${col.levelTitle}`}
                        >
                          <SearchOutlined />
                        </span>
                      </Popover>
                    )}

                    {/* Filter Popover in Table Header */}
                    <Popover
                      content={renderFilterPopover(col.levelKey, col.levelTitle, col.policies)}
                      title={null}
                      trigger="click"
                      placement="bottomRight"
                      open={filterPopoverOpen[col.levelKey] || false}
                      onOpenChange={(open) => {
                        setFilterPopoverOpen((prev) => ({ ...prev, [col.levelKey]: open }));
                        if (open) {
                          setTempColPolicy((prev) => ({ ...prev, [col.levelKey]: colPolicy[col.levelKey] || 'ALL' }));
                        }
                      }}
                    >
                      <span
                        className={`cascader-header-btn ${isFilterActive ? 'active' : ''}`}
                        title={`Filter ${col.levelTitle} by policy`}
                      >
                        <FilterFilled />
                      </span>
                    </Popover>
                  </div>
                </div>

                <div className="cascader-column-list">
                  {col.items.length === 0 ? (
                    <div className="cascader-empty-column">
                      {isColumnFiltered ? 'No matching items' : 'No items found'}
                    </div>
                  ) : (
                    col.items.map((item) => {
                      const isSelected = item.id === col.selectedId;
                      const hasGap = !item.isCovered || (item.uncoveredCount && item.uncoveredCount > 0);
                      const policies = getAllPoliciesInNode(item);
                      const isLeaf = !item.children || item.children.length === 0;

                      return (
                        <div
                          key={item.id}
                          className={`cascader-item-row ${isSelected ? 'selected' : ''} ${hasGap ? 'has-gap' : ''}`}
                          onClick={() => col.onSelect(item)}
                        >
                          <div className="cascader-item-left">
                            <span className="cascader-item-name" title={item.name}>
                              {item.name}
                            </span>
                            {item.model && (
                              <span className="cascader-item-subtext" title={item.model}>
                                {item.model}
                              </span>
                            )}
                          </div>

                          <div className="cascader-item-right">
                            {item.approver && (
                              <span className="cascader-approver-text" title={`Approver: ${item.approver}`}>
                                {item.approver}
                              </span>
                            )}

                            {isLeaf ? (
                              item.policyName ? (
                                <Tooltip
                                  title={renderPolicyHoverCard([item.policyName])}
                                  placement="topLeft"
                                  color="#ffffff"
                                  overlayInnerStyle={{
                                    padding: 0,
                                    backgroundColor: '#ffffff',
                                    borderRadius: '6px',
                                    boxShadow: '0 4px 16px rgba(0, 0, 0, 0.15)'
                                  }}
                                >
                                  <span style={{ display: 'inline-flex', alignItems: 'center', cursor: 'pointer' }}>
                                    <span className="policy-applied-pill" title={item.policyName}>
                                      {item.policyName}
                                    </span>
                                    {renderInstallationInfoIcon()}
                                  </span>
                                </Tooltip>
                              ) : (
                                <span className="policy-uncovered-pill">
                                  No Policy Applied
                                </span>
                              )
                            ) : (
                              <>
                                {policies.length === 1 ? (
                                  <Tooltip
                                    title={renderPolicyHoverCard([policies[0]])}
                                    placement="topLeft"
                                    color="#ffffff"
                                    overlayInnerStyle={{
                                      padding: 0,
                                      backgroundColor: '#ffffff',
                                      borderRadius: '6px',
                                      boxShadow: '0 4px 16px rgba(0, 0, 0, 0.15)'
                                    }}
                                  >
                                    <span style={{ display: 'inline-flex', alignItems: 'center', cursor: 'pointer' }}>
                                      <span className="policy-applied-pill" title={policies[0]}>
                                        {policies[0]}
                                      </span>
                                      {renderInstallationInfoIcon()}
                                    </span>
                                  </Tooltip>
                                ) : policies.length > 1 ? (
                                  <Tooltip
                                    title={renderPolicyHoverCard(policies)}
                                    placement="topLeft"
                                    color="#ffffff"
                                    overlayInnerStyle={{
                                      padding: 0,
                                      backgroundColor: '#ffffff',
                                      borderRadius: '6px',
                                      boxShadow: '0 4px 16px rgba(0, 0, 0, 0.15)'
                                    }}
                                  >
                                    <span style={{ display: 'inline-flex', alignItems: 'center', cursor: 'pointer' }}>
                                      <span className="policy-applied-pill">
                                        {policies.length} Policies
                                      </span>
                                      {renderInstallationInfoIcon()}
                                    </span>
                                  </Tooltip>
                                ) : (
                                  <span className="policy-uncovered-pill">
                                    No Policy Applied
                                  </span>
                                )}

                                {item.uncoveredCount && item.uncoveredCount > 0 ? (
                                  <span className="cascader-count-pill gap" title={`${item.uncoveredCount} uncovered items`}>
                                    {item.uncoveredCount} Gap
                                  </span>
                                ) : null}

                                <span className="cascader-chevron">›</span>
                              </>
                            )}
                          </div>
                        </div>
                      );
                    })
                  )}
                </div>
              </div>
            );
          })}

          {/* Prompt guide when drilldown is still in progress */}
          {cascaderColumns.length === 1 && (
            <div className="cascader-next-level-placeholder">
              <span>Select a country to view its hierarchy and policies</span>
            </div>
          )}
          {cascaderColumns.length === 2 && (
            <div className="cascader-next-level-placeholder">
              <span>Select a region to view states</span>
            </div>
          )}
          {cascaderColumns.length === 3 && (
            <div className="cascader-next-level-placeholder">
              <span>Select a state to view {pmLevel === 'station' ? 'stations' : selectedView === 'approver-assignee' ? 'routes' : 'charger types'}</span>
            </div>
          )}
          {cascaderColumns.length === 4 && pmLevel === 'charger' && selectedView === 'preventive-maintenance' && (
            <div className="cascader-next-level-placeholder">
              <span>Select a charger type to view OEMs</span>
            </div>
          )}
          {cascaderColumns.length === 5 && pmLevel === 'charger' && selectedView === 'preventive-maintenance' && (
            <div className="cascader-next-level-placeholder">
              <span>Select an OEM to view charger models</span>
            </div>
          )}
        </div>
      </div>
    );
  };

  return (
    <Modal
      open={open}
      onCancel={onClose}
      footer={null}
      width={1320}
      className="policy-preview-modal"
      title="Policy Coverage Report"
      centered
      destroyOnClose
    >
      {/* Coverage Gap Warning Banner at top of Modal */}
      <div className="policy-coverage-top-warning">
        <div style={{ display: 'flex', alignItems: 'center', gap: 10 }}>
          <FontAwesomeIcon icon={faTriangleExclamation} style={{ color: '#d46b08', fontSize: 16 }} />
          <div>
            <span className="warning-title">Action Required: Uncovered Assets Detected</span>
            <span className="warning-desc">
              {' — '}1 Station (Tech City Hub - Hosur Road) and 3 Chargers (Kempower DC Supercharge, Delta AC Wallbox, Kolkata Central DC) have no active policy applied.
            </span>
          </div>
        </div>
        <div style={{ display: 'flex', alignItems: 'center', gap: 8 }}>
          <Button
            type="primary"
            icon={<FormOutlined />}
            onClick={handleTakeActionClick}
            style={{
              fontSize: 12,
              height: 28,
              backgroundColor: '#e23151',
              borderColor: '#e23151',
              fontWeight: 600,
              boxShadow: '0 2px 6px rgba(226, 49, 81, 0.25)',
              display: 'inline-flex',
              alignItems: 'center',
              gap: 6
            }}
          >
            Take Action
          </Button>
        </div>
      </div>

      {/* Tabs */}
      <Tabs
        className="policy-preview-tabs"
        activeKey={selectedView}
        onChange={(val) => setSelectedView(val as any)}
        items={[
          {
            key: 'preventive-maintenance',
            label: 'Preventive Maintenance',
            children: (
              <>
                {/* Switcher placed BELOW tabs without text "Level" and without View toggle */}
                <div className="pm-level-subbar">
                  <Segmented
                    size="small"
                    value={pmLevel}
                    onChange={(val) => setPmLevel(val as 'charger' | 'station')}
                    options={[
                      { label: 'Charger', value: 'charger' },
                      { label: 'Station', value: 'station' }
                    ]}
                  />
                </div>

                {/* Top Summary Metric Cards focusing on Uncovered Metrics */}
                {pmLevel === 'charger' ? (
                  <div className="policy-preview-metrics-row">
                    <div
                      className="policy-preview-stat-card"
                      onClick={() => {
                        if (filterGapsOnly) handleToggleGapFilter();
                      }}
                      style={{ cursor: filterGapsOnly ? 'pointer' : 'default' }}
                      title={filterGapsOnly ? 'Click to show all chargers' : undefined}
                    >
                      <span className="summary-card-title">Total Chargers</span>
                      <span className="summary-card-count">52</span>
                    </div>

                    <div
                      className="policy-preview-stat-card"
                      onClick={() => {
                        if (filterGapsOnly) handleToggleGapFilter();
                      }}
                      style={{ cursor: filterGapsOnly ? 'pointer' : 'default' }}
                      title={filterGapsOnly ? 'Click to show all chargers' : undefined}
                    >
                      <span className="summary-card-title">Covered Chargers</span>
                      <span className="summary-card-count" style={{ color: '#e23151' }}>49</span>
                    </div>

                    <div
                      className={`policy-preview-stat-card gap-stat ${filterGapsOnly ? 'active' : ''}`}
                      onClick={handleToggleGapFilter}
                      role="button"
                      tabIndex={0}
                      title={filterGapsOnly ? 'Active gap filter — click to show all chargers' : 'Click to filter table and show uncovered chargers'}
                    >
                      <div style={{ display: 'flex', flexDirection: 'column' }}>
                        <span className="summary-card-title">⚠️ Not Covered Chargers</span>
                        {filterGapsOnly && <span className="gap-filter-badge">Active Filter</span>}
                      </div>
                      <span className="summary-card-count">3 Gaps</span>
                    </div>
                  </div>
                ) : (
                  <div className="policy-preview-metrics-row">
                    <div
                      className="policy-preview-stat-card"
                      onClick={() => {
                        if (filterGapsOnly) handleToggleGapFilter();
                      }}
                      style={{ cursor: filterGapsOnly ? 'pointer' : 'default' }}
                      title={filterGapsOnly ? 'Click to show all stations' : undefined}
                    >
                      <span className="summary-card-title">Total Stations</span>
                      <span className="summary-card-count">14</span>
                    </div>

                    <div
                      className="policy-preview-stat-card"
                      onClick={() => {
                        if (filterGapsOnly) handleToggleGapFilter();
                      }}
                      style={{ cursor: filterGapsOnly ? 'pointer' : 'default' }}
                      title={filterGapsOnly ? 'Click to show all stations' : undefined}
                    >
                      <span className="summary-card-title">Covered Stations</span>
                      <span className="summary-card-count" style={{ color: '#e23151' }}>13</span>
                    </div>

                    <div
                      className={`policy-preview-stat-card gap-stat ${filterGapsOnly ? 'active' : ''}`}
                      onClick={handleToggleGapFilter}
                      role="button"
                      tabIndex={0}
                      title={filterGapsOnly ? 'Active gap filter — click to show all stations' : 'Click to filter table and show uncovered stations'}
                    >
                      <div style={{ display: 'flex', flexDirection: 'column' }}>
                        <span className="summary-card-title">⚠️ Not Covered Stations</span>
                        {filterGapsOnly && <span className="gap-filter-badge">Active Filter</span>}
                      </div>
                      <span className="summary-card-count">1 Gap</span>
                    </div>
                  </div>
                )}

                {/* Compact Cascader View */}
                {renderCascaderView()}
              </>
            )
          },
          {
            key: 'approver-assignee',
            label: 'Approver and Assignee',
            children: (
              <>
                {/* Top Summary Metric Cards for Approver View */}
                <div className="policy-preview-metrics-row" style={{ marginTop: 6 }}>
                  <div
                    className="policy-preview-stat-card"
                    onClick={() => {
                      if (filterGapsOnly) handleToggleGapFilter();
                    }}
                    style={{ cursor: filterGapsOnly ? 'pointer' : 'default' }}
                    title={filterGapsOnly ? 'Click to show all routing territories' : undefined}
                  >
                    <span className="summary-card-title">Total Routing Territories</span>
                    <span className="summary-card-count">16</span>
                  </div>

                  <div
                    className="policy-preview-stat-card"
                    onClick={() => {
                      if (filterGapsOnly) handleToggleGapFilter();
                    }}
                    style={{ cursor: filterGapsOnly ? 'pointer' : 'default' }}
                    title={filterGapsOnly ? 'Click to show all routing territories' : undefined}
                  >
                    <span className="summary-card-title">Covered Routes</span>
                    <span className="summary-card-count" style={{ color: '#e23151' }}>15</span>
                  </div>

                  <div
                    className={`policy-preview-stat-card gap-stat ${filterGapsOnly ? 'active' : ''}`}
                    onClick={handleToggleGapFilter}
                    role="button"
                    tabIndex={0}
                    title={filterGapsOnly ? 'Active gap filter — click to show all routes' : 'Click to filter table and show unassigned routes'}
                  >
                    <div style={{ display: 'flex', flexDirection: 'column' }}>
                      <span className="summary-card-title">⚠️ Unassigned Routes</span>
                      {filterGapsOnly && <span className="gap-filter-badge">Active Filter</span>}
                    </div>
                    <span className="summary-card-count">1 Gap</span>
                  </div>
                </div>

                {/* Compact Cascader View for Approver */}
                {renderCascaderView()}
              </>
            )
          }
        ]}
      />
    </Modal>
  );
};

export default PolicyPreviewModal;
