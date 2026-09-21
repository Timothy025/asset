import React, { useState, useMemo, useEffect } from 'react';
import { Modal, Segmented, Tabs, Button, Tooltip } from 'antd';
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
  initialPmLevel?: 'charger' | 'station';
  initialApproverWorkType?: 'preventive' | 'reactive';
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
    className="cascader-info-icon"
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
      flexShrink: 0
    }}
  >
    i
  </span>
);

// Hover Popover showing only the policy name(s) per user instruction
const renderPolicyHoverCard = (policyNames: string[] | string) => {
  const list = Array.isArray(policyNames) ? policyNames.filter(Boolean) : (policyNames ? [policyNames] : []);
  if (list.length === 0) return null;

  if (list.length === 1) {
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
        {list[0]}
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
        Applied Policies ({list.length})
      </div>
      <div style={{ display: 'flex', flexDirection: 'column', gap: '4px' }}>
        {list.map((polName, idx) => (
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
    totalCount: 53,
    uncoveredCount: 4,
    children: [
      {
        id: 'region_South',
        name: 'South',
        level: 'region',
        policyName: 'Bi-Annual DC Fast Charger OEM Maintenance',
        isCovered: false,
        coveredCount: 34,
        totalCount: 38,
        uncoveredCount: 4,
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
                    policyName: undefined,
                    isCovered: false,
                    coveredCount: 0,
                    totalCount: 1,
                    uncoveredCount: 1,
                    chargers: 1
                  },
                  {
                    id: 'oem_abb_ac',
                    name: 'ABB',
                    level: 'oem',
                    policyName: 'Quarterly AC Station General PM',
                    isCovered: true,
                    coveredCount: 15,
                    totalCount: 15,
                    uncoveredCount: 0,
                    chargers: 15
                  },
                  {
                    id: 'oem_schneider_ac',
                    name: 'Schneider Electric',
                    level: 'oem',
                    policyName: 'AC Charger Fleet Maintenance',
                    isCovered: true,
                    coveredCount: 8,
                    totalCount: 8,
                    uncoveredCount: 0,
                    chargers: 8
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
                    policyName: undefined,
                    isCovered: false,
                    coveredCount: 0,
                    totalCount: 2,
                    uncoveredCount: 2,
                    chargers: 2
                  },
                  {
                    id: 'oem_exicom_dc',
                    name: 'Exicom',
                    level: 'oem',
                    policyName: 'Exicom — Tamil Nadu AMC',
                    isCovered: true,
                    coveredCount: 18,
                    totalCount: 18,
                    uncoveredCount: 0,
                    chargers: 18
                  },
                  {
                    id: 'oem_abb_dc',
                    name: 'ABB',
                    level: 'oem',
                    policyName: 'Bi-Annual DC Fast Charger OEM Maintenance',
                    isCovered: true,
                    coveredCount: 14,
                    totalCount: 14,
                    uncoveredCount: 0,
                    chargers: 14
                  },
                  {
                    id: 'oem_tellus_dc',
                    name: 'TellusPower',
                    level: 'oem',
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
          },
          {
            id: 'state_Karnataka',
            name: 'Karnataka',
            level: 'state',
            policyName: 'Bi-Annual DC Fast Charger OEM Maintenance',
            isCovered: false,
            coveredCount: 10,
            totalCount: 11,
            uncoveredCount: 1,
            children: [
              {
                id: 'ct_dc_ka',
                name: 'DC Fast Charger',
                level: 'chargerType',
                policyName: undefined,
                isCovered: false,
                coveredCount: 10,
                totalCount: 11,
                uncoveredCount: 1,
                children: [
                  {
                    id: 'oem_kempower_ka',
                    name: 'Kempower',
                    level: 'oem',
                    policyName: undefined,
                    isCovered: false,
                    coveredCount: 0,
                    totalCount: 1,
                    uncoveredCount: 1,
                    chargers: 1
                  },
                  {
                    id: 'oem_abb_ka',
                    name: 'ABB',
                    level: 'oem',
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
      },
      {
        id: 'region_East',
        name: 'East',
        level: 'region',
        policyName: 'Monthly India Charger Fleet PM',
        isCovered: true,
        coveredCount: 4,
        totalCount: 4,
        uncoveredCount: 0,
        children: [
          {
            id: 'state_West_Bengal',
            name: 'West Bengal',
            level: 'state',
            policyName: 'Monthly India Charger Fleet PM',
            isCovered: true,
            coveredCount: 4,
            totalCount: 4,
            uncoveredCount: 0,
            children: [
              {
                id: 'ct_dc_wb',
                name: 'DC Fast Charger',
                level: 'chargerType',
                policyName: 'Monthly India Charger Fleet PM',
                isCovered: true,
                coveredCount: 4,
                totalCount: 4,
                uncoveredCount: 0,
                children: [
                  {
                    id: 'oem_delta_wb',
                    name: 'Delta',
                    level: 'oem',
                    policyName: 'Monthly India Charger Fleet PM',
                    isCovered: true,
                    coveredCount: 4,
                    totalCount: 4,
                    uncoveredCount: 0,
                    chargers: 4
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
                    policyName: 'Bi-Annual DC Fast Charger OEM Maintenance',
                    isCovered: true,
                    coveredCount: 26,
                    totalCount: 26,
                    uncoveredCount: 0,
                    chargers: 26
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
                    policyName: 'Bi-Annual DC Fast Charger OEM Maintenance',
                    isCovered: true,
                    coveredCount: 16,
                    totalCount: 16,
                    uncoveredCount: 0,
                    chargers: 16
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
                    policyName: 'Monthly India Charger Fleet PM',
                    isCovered: true,
                    coveredCount: 18,
                    totalCount: 18,
                    uncoveredCount: 0,
                    chargers: 18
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
                    policyName: 'Quarterly AC Station General PM',
                    isCovered: true,
                    coveredCount: 30,
                    totalCount: 30,
                    uncoveredCount: 0,
                    chargers: 30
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
                    policyName: 'Bi-Annual DC Fast Charger OEM Maintenance',
                    isCovered: true,
                    coveredCount: 24,
                    totalCount: 24,
                    uncoveredCount: 0,
                    chargers: 24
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
                    policyName: 'DC Fast Charger General PM',
                    isCovered: true,
                    coveredCount: 20,
                    totalCount: 20,
                    uncoveredCount: 0,
                    chargers: 20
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
    policyName: 'European Fleet Standard Policy',
    isCovered: true,
    coveredCount: 3,
    totalCount: 3,
    uncoveredCount: 0,
    children: []
  },
  {
    id: 'country_Japan',
    name: 'Japan',
    level: 'country',
    policyName: 'Asia-Pacific Regional Policy',
    isCovered: true,
    coveredCount: 4,
    totalCount: 4,
    uncoveredCount: 0,
    children: []
  }
];

const PM_STATION_CASCADER_DATA: CascaderLevelNode[] = [
  {
    id: 'country_India',
    name: 'India',
    level: 'country',
    policyName: undefined,
    isCovered: false,
    coveredCount: 4,
    totalCount: 6,
    uncoveredCount: 2,
    children: [
      {
        id: 'region_South',
        name: 'South',
        level: 'region',
        policyName: 'Quarterly AC Station General PM',
        isCovered: true,
        coveredCount: 2,
        totalCount: 3,
        uncoveredCount: 1,
        children: [
          {
            id: 'state_Tamil_Nadu',
            name: 'Tamil Nadu',
            level: 'state',
            policyName: 'Monthly Spare Parts & Cable Inspection',
            isCovered: true,
            coveredCount: 1,
            totalCount: 1,
            uncoveredCount: 0,
            children: []
          },
          {
            id: 'state_Kerala',
            name: 'Kerala',
            level: 'state',
            policyName: undefined,
            isCovered: false,
            coveredCount: 0,
            totalCount: 1,
            uncoveredCount: 1,
            children: []
          },
          {
            id: 'state_Karnataka',
            name: 'Karnataka',
            level: 'state',
            policyName: 'Bi-Annual DC Fast Charger OEM Maintenance',
            isCovered: true,
            coveredCount: 1,
            totalCount: 1,
            uncoveredCount: 0,
            children: []
          }
        ]
      },
      {
        id: 'region_West',
        name: 'West',
        level: 'region',
        policyName: 'Monthly India Charger Fleet PM',
        isCovered: false,
        coveredCount: 1,
        totalCount: 2,
        uncoveredCount: 1,
        children: [
          {
            id: 'state_Maharashtra',
            name: 'Maharashtra',
            level: 'state',
            policyName: 'Bi-Annual DC Fast Charger OEM Maintenance',
            isCovered: true,
            coveredCount: 1,
            totalCount: 1,
            uncoveredCount: 0,
            children: []
          },
          {
            id: 'state_Goa',
            name: 'Goa',
            level: 'state',
            policyName: undefined,
            isCovered: false,
            coveredCount: 0,
            totalCount: 1,
            uncoveredCount: 1,
            children: []
          }
        ]
      },
      {
        id: 'region_North',
        name: 'North',
        level: 'region',
        policyName: 'Monthly India Charger Fleet PM',
        isCovered: true,
        coveredCount: 1,
        totalCount: 1,
        uncoveredCount: 0,
        children: [
          {
            id: 'state_Delhi',
            name: 'Delhi',
            level: 'state',
            policyName: 'Monthly India Charger Fleet PM',
            isCovered: true,
            coveredCount: 1,
            totalCount: 1,
            uncoveredCount: 0,
            children: []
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
    coveredCount: 1,
    totalCount: 1,
    uncoveredCount: 0,
    children: [
      {
        id: 'r_us_nat',
        name: 'National Route',
        level: 'region',
        policyName: 'Bi-Annual DC Fast Charger OEM Maintenance',
        isCovered: true,
        coveredCount: 1,
        totalCount: 1,
        uncoveredCount: 0,
        children: [
          {
            id: 'st_us_east',
            name: 'East Coast Corridor',
            level: 'state',
            policyName: 'Bi-Annual DC Fast Charger OEM Maintenance',
            isCovered: true,
            coveredCount: 1,
            totalCount: 1,
            uncoveredCount: 0,
            children: []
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
    coveredCount: 1,
    totalCount: 1,
    uncoveredCount: 0,
    children: [
      {
        id: 'r_uk_eng',
        name: 'England',
        level: 'region',
        policyName: 'Monthly India Charger Fleet PM',
        isCovered: true,
        coveredCount: 1,
        totalCount: 1,
        uncoveredCount: 0,
        children: [
          {
            id: 'st_uk_ldn',
            name: 'Greater London',
            level: 'state',
            policyName: 'Monthly India Charger Fleet PM',
            isCovered: true,
            coveredCount: 1,
            totalCount: 1,
            uncoveredCount: 0,
            children: []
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
    coveredCount: 1,
    totalCount: 1,
    uncoveredCount: 0,
    children: [
      {
        id: 'r_ger_bav',
        name: 'Bavaria',
        level: 'region',
        policyName: 'Quarterly AC Station General PM',
        isCovered: true,
        coveredCount: 1,
        totalCount: 1,
        uncoveredCount: 0,
        children: [
          {
            id: 'st_ger_mun',
            name: 'Munich Metro',
            level: 'state',
            policyName: 'Quarterly AC Station General PM',
            isCovered: true,
            coveredCount: 1,
            totalCount: 1,
            uncoveredCount: 0,
            children: []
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
    coveredCount: 1,
    totalCount: 1,
    uncoveredCount: 0,
    children: [
      {
        id: 'r_fra_idf',
        name: 'Île-de-France',
        level: 'region',
        policyName: 'Bi-Annual DC Fast Charger OEM Maintenance',
        isCovered: true,
        coveredCount: 1,
        totalCount: 1,
        uncoveredCount: 0,
        children: [
          {
            id: 'st_fra_par',
            name: 'Paris Metro',
            level: 'state',
            policyName: 'Bi-Annual DC Fast Charger OEM Maintenance',
            isCovered: true,
            coveredCount: 1,
            totalCount: 1,
            uncoveredCount: 0,
            children: []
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
    coveredCount: 1,
    totalCount: 1,
    uncoveredCount: 0,
    children: [
      {
        id: 'r_nor_oslo',
        name: 'Oslo Region',
        level: 'region',
        policyName: 'DC Fast Charger General PM',
        isCovered: true,
        coveredCount: 1,
        totalCount: 1,
        uncoveredCount: 0,
        children: [
          {
            id: 'st_nor_osl',
            name: 'Oslo',
            level: 'state',
            policyName: 'DC Fast Charger General PM',
            isCovered: true,
            coveredCount: 1,
            totalCount: 1,
            uncoveredCount: 0,
            children: []
          }
        ]
      }
    ]
  },
  {
    id: 'country_Spain',
    name: 'Spain',
    level: 'country',
    policyName: 'European Fleet Standard Policy',
    isCovered: true,
    coveredCount: 1,
    totalCount: 1,
    uncoveredCount: 0,
    children: []
  },
  {
    id: 'country_Japan',
    name: 'Japan',
    level: 'country',
    policyName: 'Asia-Pacific Regional Policy',
    isCovered: true,
    coveredCount: 1,
    totalCount: 1,
    uncoveredCount: 0,
    children: []
  }
];

const APPROVER_CHARGER_CASCADER_DATA: CascaderLevelNode[] = [
  {
    id: 'country_India',
    name: 'India',
    level: 'country',
    policyName: undefined,
    isCovered: false,
    coveredCount: 10,
    totalCount: 11,
    uncoveredCount: 1,
    children: [
      {
        id: 'region_South',
        name: 'South',
        level: 'region',
        policyName: 'South default',
        isCovered: true,
        coveredCount: 6,
        totalCount: 6,
        uncoveredCount: 0,
        children: [
          {
            id: 'state_Tamil_Nadu',
            name: 'Tamil Nadu',
            level: 'state',
            policyName: 'Tamil Nadu default',
            isCovered: true,
            coveredCount: 4,
            totalCount: 4,
            uncoveredCount: 0,
            children: [
              {
                id: 'ct_ac_tn',
                name: 'AC Charger',
                level: 'chargerType',
                policyName: 'Tamil Nadu default',
                isCovered: true,
                coveredCount: 2,
                totalCount: 2,
                uncoveredCount: 0,
                children: [
                  {
                    id: 'ap_tn_exicom',
                    name: 'Exicom',
                    level: 'oem',
                    policyName: 'Exicom — Tamil Nadu AMC',
                    approver: 'Emily Davis / David Kim',
                    isCovered: true,
                    coveredCount: 1,
                    totalCount: 1,
                    uncoveredCount: 0,
                    chargers: 18
                  },
                  {
                    id: 'ap_tn_schneider',
                    name: 'Schneider Electric',
                    level: 'oem',
                    policyName: 'Tamil Nadu default',
                    approver: 'M. Rivera / Andrea Meuschke',
                    isCovered: true,
                    coveredCount: 1,
                    totalCount: 1,
                    uncoveredCount: 0,
                    chargers: 8
                  }
                ]
              },
              {
                id: 'ct_dc_tn',
                name: 'DC Fast Charger',
                level: 'chargerType',
                policyName: 'Tamil Nadu default',
                isCovered: true,
                coveredCount: 2,
                totalCount: 2,
                uncoveredCount: 0,
                children: [
                  {
                    id: 'ap_tn_tellus',
                    name: 'TellusPower',
                    level: 'oem',
                    policyName: 'South default',
                    approver: 'S. Hayes / A. Brooks',
                    isCovered: true,
                    coveredCount: 1,
                    totalCount: 1,
                    uncoveredCount: 0,
                    chargers: 12
                  },
                  {
                    id: 'ap_tn_delta',
                    name: 'Delta',
                    level: 'oem',
                    policyName: 'Tamil Nadu default',
                    approver: 'M. Rivera / Andrea Meuschke',
                    isCovered: true,
                    coveredCount: 1,
                    totalCount: 1,
                    uncoveredCount: 0,
                    chargers: 6
                  }
                ]
              }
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
              {
                id: 'ct_dc_kar',
                name: 'DC Fast Charger',
                level: 'chargerType',
                policyName: 'Karnataka Fast Charger Policy',
                isCovered: true,
                coveredCount: 2,
                totalCount: 2,
                uncoveredCount: 0,
                children: [
                  {
                    id: 'ap_kar_kempower',
                    name: 'Kempower',
                    level: 'oem',
                    policyName: 'Karnataka Fast Charger Policy',
                    approver: 'Andrea Meuschke / Alex Rodriguez',
                    isCovered: true,
                    coveredCount: 1,
                    totalCount: 1,
                    uncoveredCount: 0,
                    chargers: 10
                  },
                  {
                    id: 'ap_kar_delta',
                    name: 'Delta',
                    level: 'oem',
                    policyName: 'Karnataka Fast Charger Policy',
                    approver: 'Andrea Meuschke / Alex Rodriguez',
                    isCovered: true,
                    coveredCount: 1,
                    totalCount: 1,
                    uncoveredCount: 0,
                    chargers: 8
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
        policyName: 'West Region Hub Policy',
        isCovered: true,
        coveredCount: 3,
        totalCount: 3,
        uncoveredCount: 0,
        children: [
          {
            id: 'state_Maharashtra',
            name: 'Maharashtra',
            level: 'state',
            policyName: 'West Region Hub Policy',
            isCovered: true,
            coveredCount: 2,
            totalCount: 2,
            uncoveredCount: 0,
            children: [
              {
                id: 'ct_dc_mh',
                name: 'DC Fast Charger',
                level: 'chargerType',
                policyName: 'West Region Hub Policy',
                isCovered: true,
                coveredCount: 2,
                totalCount: 2,
                uncoveredCount: 0,
                children: [
                  {
                    id: 'ap_mh_alpitronic',
                    name: 'Alpitronic',
                    level: 'oem',
                    policyName: 'Mumbai Central High-Power Policy',
                    approver: 'Alex Rodriguez / David Kim',
                    isCovered: true,
                    coveredCount: 1,
                    totalCount: 1,
                    uncoveredCount: 0,
                    chargers: 14
                  },
                  {
                    id: 'ap_mh_abb',
                    name: 'ABB',
                    level: 'oem',
                    policyName: 'West Region Hub Policy',
                    approver: 'A. Brooks / M. Rivera',
                    isCovered: true,
                    coveredCount: 1,
                    totalCount: 1,
                    uncoveredCount: 0,
                    chargers: 8
                  }
                ]
              }
            ]
          },
          {
            id: 'state_Goa',
            name: 'Goa',
            level: 'state',
            policyName: 'Goa Azora Station Maintenance',
            isCovered: true,
            coveredCount: 1,
            totalCount: 1,
            uncoveredCount: 0,
            children: [
              {
                id: 'ct_dc_goa',
                name: 'DC Fast Charger',
                level: 'chargerType',
                policyName: 'Goa Azora Station Maintenance',
                isCovered: true,
                coveredCount: 1,
                totalCount: 1,
                uncoveredCount: 0,
                children: [
                  {
                    id: 'ap_goa_delta',
                    name: 'Delta',
                    level: 'oem',
                    policyName: 'Goa Azora Station Maintenance',
                    approver: 'M. Rivera / Emily Davis',
                    isCovered: true,
                    coveredCount: 1,
                    totalCount: 1,
                    uncoveredCount: 0,
                    chargers: 4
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
        policyName: 'Global default',
        isCovered: true,
        coveredCount: 1,
        totalCount: 1,
        uncoveredCount: 0,
        children: [
          {
            id: 'state_Delhi',
            name: 'Delhi',
            level: 'state',
            policyName: 'Global default',
            isCovered: true,
            coveredCount: 1,
            totalCount: 1,
            uncoveredCount: 0,
            children: [
              {
                id: 'ct_dc_del',
                name: 'DC Fast Charger',
                level: 'chargerType',
                policyName: 'Global default',
                isCovered: true,
                coveredCount: 1,
                totalCount: 1,
                uncoveredCount: 0,
                children: [
                  {
                    id: 'ap_del_abb',
                    name: 'ABB',
                    level: 'oem',
                    policyName: 'Global default',
                    approver: 'J. Carter / S. Hayes',
                    isCovered: true,
                    coveredCount: 1,
                    totalCount: 1,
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
              {
                id: 'ct_dc_wb',
                name: 'DC Fast Charger',
                level: 'chargerType',
                policyName: undefined,
                isCovered: false,
                coveredCount: 0,
                totalCount: 1,
                uncoveredCount: 1,
                children: [
                  {
                    id: 'ap_east_delta',
                    name: 'Delta',
                    level: 'oem',
                    policyName: undefined,
                    approver: 'Unassigned',
                    isCovered: false,
                    coveredCount: 0,
                    totalCount: 1,
                    uncoveredCount: 1,
                    chargers: 1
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
    policyName: 'Global default',
    isCovered: true,
    coveredCount: 1,
    totalCount: 1,
    uncoveredCount: 0,
    children: [
      {
        id: 'r_us_nat',
        name: 'National Route',
        level: 'region',
        policyName: 'Global default',
        isCovered: true,
        coveredCount: 1,
        totalCount: 1,
        uncoveredCount: 0,
        children: [
          {
            id: 'st_us_east',
            name: 'East Coast Corridor',
            level: 'state',
            policyName: 'Global default',
            isCovered: true,
            coveredCount: 1,
            totalCount: 1,
            uncoveredCount: 0,
            children: [
              {
                id: 'ct_us_dc',
                name: 'DC Fast Charger',
                level: 'chargerType',
                policyName: 'Global default',
                isCovered: true,
                coveredCount: 1,
                totalCount: 1,
                uncoveredCount: 0,
                children: [
                  {
                    id: 'ap_us_tritium',
                    name: 'Tritium',
                    level: 'oem',
                    policyName: 'Global default',
                    approver: 'J. Carter / S. Hayes',
                    isCovered: true,
                    coveredCount: 1,
                    totalCount: 1,
                    uncoveredCount: 0,
                    chargers: 20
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
    policyName: 'Global default',
    isCovered: true,
    coveredCount: 1,
    totalCount: 1,
    uncoveredCount: 0,
    children: [
      {
        id: 'r_uk_eng',
        name: 'England',
        level: 'region',
        policyName: 'Global default',
        isCovered: true,
        coveredCount: 1,
        totalCount: 1,
        uncoveredCount: 0,
        children: [
          {
            id: 'st_uk_ldn',
            name: 'Greater London',
            level: 'state',
            policyName: 'Global default',
            isCovered: true,
            coveredCount: 1,
            totalCount: 1,
            uncoveredCount: 0,
            children: [
              {
                id: 'ct_uk_dc',
                name: 'DC Fast Charger',
                level: 'chargerType',
                policyName: 'Global default',
                isCovered: true,
                coveredCount: 1,
                totalCount: 1,
                uncoveredCount: 0,
                children: [
                  {
                    id: 'ap_uk_abb',
                    name: 'ABB',
                    level: 'oem',
                    policyName: 'Global default',
                    approver: 'J. Carter',
                    isCovered: true,
                    coveredCount: 1,
                    totalCount: 1,
                    uncoveredCount: 0,
                    chargers: 18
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
    policyName: 'Global default',
    isCovered: true,
    coveredCount: 1,
    totalCount: 1,
    uncoveredCount: 0,
    children: [
      {
        id: 'r_ger_bav',
        name: 'Bavaria',
        level: 'region',
        policyName: 'Global default',
        isCovered: true,
        coveredCount: 1,
        totalCount: 1,
        uncoveredCount: 0,
        children: [
          {
            id: 'st_ger_mun',
            name: 'Munich',
            level: 'state',
            policyName: 'Global default',
            isCovered: true,
            coveredCount: 1,
            totalCount: 1,
            uncoveredCount: 0,
            children: [
              {
                id: 'ct_ger_dc',
                name: 'DC Fast Charger',
                level: 'chargerType',
                policyName: 'Global default',
                isCovered: true,
                coveredCount: 1,
                totalCount: 1,
                uncoveredCount: 0,
                children: [
                  {
                    id: 'ap_ger_alpi',
                    name: 'Alpitronic',
                    level: 'oem',
                    policyName: 'Global default',
                    approver: 'S. Hayes',
                    isCovered: true,
                    coveredCount: 1,
                    totalCount: 1,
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
    id: 'country_France',
    name: 'France',
    level: 'country',
    policyName: 'Global default',
    isCovered: true,
    coveredCount: 1,
    totalCount: 1,
    uncoveredCount: 0,
    children: [
      {
        id: 'r_fra_idf',
        name: 'Île-de-France',
        level: 'region',
        policyName: 'Global default',
        isCovered: true,
        coveredCount: 1,
        totalCount: 1,
        uncoveredCount: 0,
        children: [
          {
            id: 'st_fra_par',
            name: 'Paris',
            level: 'state',
            policyName: 'Global default',
            isCovered: true,
            coveredCount: 1,
            totalCount: 1,
            uncoveredCount: 0,
            children: [
              {
                id: 'ct_fra_dc',
                name: 'DC Fast Charger',
                level: 'chargerType',
                policyName: 'Global default',
                isCovered: true,
                coveredCount: 1,
                totalCount: 1,
                uncoveredCount: 0,
                children: [
                  {
                    id: 'ap_fra_sch',
                    name: 'Schneider Electric',
                    level: 'oem',
                    policyName: 'Global default',
                    approver: 'A. Brooks',
                    isCovered: true,
                    coveredCount: 1,
                    totalCount: 1,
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
    id: 'country_Norway',
    name: 'Norway',
    level: 'country',
    policyName: 'Global default',
    isCovered: true,
    coveredCount: 1,
    totalCount: 1,
    uncoveredCount: 0,
    children: [
      {
        id: 'r_nor_oslo',
        name: 'Oslo Region',
        level: 'region',
        policyName: 'Global default',
        isCovered: true,
        coveredCount: 1,
        totalCount: 1,
        uncoveredCount: 0,
        children: [
          {
            id: 'st_nor_osl',
            name: 'Oslo',
            level: 'state',
            policyName: 'Global default',
            isCovered: true,
            coveredCount: 1,
            totalCount: 1,
            uncoveredCount: 0,
            children: [
              {
                id: 'ct_nor_dc',
                name: 'DC Fast Charger',
                level: 'chargerType',
                policyName: 'Global default',
                isCovered: true,
                coveredCount: 1,
                totalCount: 1,
                uncoveredCount: 0,
                children: [
                  {
                    id: 'ap_nor_kemp',
                    name: 'Kempower',
                    level: 'oem',
                    policyName: 'Global default',
                    approver: 'M. Rivera',
                    isCovered: true,
                    coveredCount: 1,
                    totalCount: 1,
                    uncoveredCount: 0,
                    chargers: 20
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

// ── Multi-level Cascader Hierarchy Data for Approver & Assignee Station Level (till States, NO Chargers) ──
const APPROVER_STATION_CASCADER_DATA: CascaderLevelNode[] = [
  {
    id: 'country_India',
    name: 'India',
    level: 'country',
    policyName: undefined,
    isCovered: false,
    coveredCount: 5,
    totalCount: 6,
    uncoveredCount: 1,
    children: [
      {
        id: 'region_South',
        name: 'South',
        level: 'region',
        policyName: 'South default',
        isCovered: true,
        coveredCount: 2,
        totalCount: 2,
        uncoveredCount: 0,
        children: [
          {
            id: 'state_Tamil_Nadu',
            name: 'Tamil Nadu',
            level: 'state',
            policyName: 'Tamil Nadu default',
            approver: 'M. Rivera / Andrea Meuschke',
            isCovered: true,
            coveredCount: 1,
            totalCount: 1,
            uncoveredCount: 0,
            children: []
          },
          {
            id: 'state_Karnataka',
            name: 'Karnataka',
            level: 'state',
            policyName: 'Karnataka Fast Charger Policy',
            approver: 'Andrea Meuschke / Alex Rodriguez',
            isCovered: true,
            coveredCount: 1,
            totalCount: 1,
            uncoveredCount: 0,
            children: []
          }
        ]
      },
      {
        id: 'region_West',
        name: 'West',
        level: 'region',
        policyName: 'West Region Hub Policy',
        isCovered: true,
        coveredCount: 2,
        totalCount: 2,
        uncoveredCount: 0,
        children: [
          {
            id: 'state_Maharashtra',
            name: 'Maharashtra',
            level: 'state',
            policyName: 'West Region Hub Policy',
            approver: 'A. Brooks / M. Rivera',
            isCovered: true,
            coveredCount: 1,
            totalCount: 1,
            uncoveredCount: 0,
            children: []
          },
          {
            id: 'state_Goa',
            name: 'Goa',
            level: 'state',
            policyName: 'Goa Azora Station Maintenance',
            approver: 'M. Rivera / Emily Davis',
            isCovered: true,
            coveredCount: 1,
            totalCount: 1,
            uncoveredCount: 0,
            children: []
          }
        ]
      },
      {
        id: 'region_North',
        name: 'North',
        level: 'region',
        policyName: 'Global default',
        isCovered: true,
        coveredCount: 1,
        totalCount: 1,
        uncoveredCount: 0,
        children: [
          {
            id: 'state_Delhi',
            name: 'Delhi',
            level: 'state',
            policyName: 'Global default',
            approver: 'J. Carter / S. Hayes',
            isCovered: true,
            coveredCount: 1,
            totalCount: 1,
            uncoveredCount: 0,
            children: []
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
            approver: 'Unassigned',
            isCovered: false,
            coveredCount: 0,
            totalCount: 1,
            uncoveredCount: 1,
            children: []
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
    coveredCount: 1,
    totalCount: 1,
    uncoveredCount: 0,
    children: [
      {
        id: 'r_us_nat',
        name: 'National Route',
        level: 'region',
        policyName: 'Global default',
        isCovered: true,
        coveredCount: 1,
        totalCount: 1,
        uncoveredCount: 0,
        children: [
          {
            id: 'st_us_east',
            name: 'East Coast Corridor',
            level: 'state',
            policyName: 'Global default',
            approver: 'J. Carter / S. Hayes',
            isCovered: true,
            coveredCount: 1,
            totalCount: 1,
            uncoveredCount: 0,
            children: []
          }
        ]
      }
    ]
  },
  {
    id: 'country_UK',
    name: 'United Kingdom',
    level: 'country',
    policyName: 'Global default',
    isCovered: true,
    coveredCount: 1,
    totalCount: 1,
    uncoveredCount: 0,
    children: [
      {
        id: 'r_uk_eng',
        name: 'England',
        level: 'region',
        policyName: 'Global default',
        isCovered: true,
        coveredCount: 1,
        totalCount: 1,
        uncoveredCount: 0,
        children: [
          {
            id: 'st_uk_ldn',
            name: 'Greater London',
            level: 'state',
            policyName: 'Global default',
            approver: 'J. Carter',
            isCovered: true,
            coveredCount: 1,
            totalCount: 1,
            uncoveredCount: 0,
            children: []
          }
        ]
      }
    ]
  },
  {
    id: 'country_Germany',
    name: 'Germany',
    level: 'country',
    policyName: 'Global default',
    isCovered: true,
    coveredCount: 1,
    totalCount: 1,
    uncoveredCount: 0,
    children: [
      {
        id: 'r_ger_bav',
        name: 'Bavaria',
        level: 'region',
        policyName: 'Global default',
        isCovered: true,
        coveredCount: 1,
        totalCount: 1,
        uncoveredCount: 0,
        children: [
          {
            id: 'st_ger_mun',
            name: 'Munich',
            level: 'state',
            policyName: 'Global default',
            approver: 'S. Hayes',
            isCovered: true,
            coveredCount: 1,
            totalCount: 1,
            uncoveredCount: 0,
            children: []
          }
        ]
      }
    ]
  },
  {
    id: 'country_France',
    name: 'France',
    level: 'country',
    policyName: 'Global default',
    isCovered: true,
    coveredCount: 1,
    totalCount: 1,
    uncoveredCount: 0,
    children: [
      {
        id: 'r_fra_idf',
        name: 'Île-de-France',
        level: 'region',
        policyName: 'Global default',
        isCovered: true,
        coveredCount: 1,
        totalCount: 1,
        uncoveredCount: 0,
        children: [
          {
            id: 'st_fra_par',
            name: 'Paris',
            level: 'state',
            policyName: 'Global default',
            approver: 'A. Brooks',
            isCovered: true,
            coveredCount: 1,
            totalCount: 1,
            uncoveredCount: 0,
            children: []
          }
        ]
      }
    ]
  },
  {
    id: 'country_Norway',
    name: 'Norway',
    level: 'country',
    policyName: 'Global default',
    isCovered: true,
    coveredCount: 1,
    totalCount: 1,
    uncoveredCount: 0,
    children: [
      {
        id: 'r_nor_oslo',
        name: 'Oslo Region',
        level: 'region',
        policyName: 'Global default',
        isCovered: true,
        coveredCount: 1,
        totalCount: 1,
        uncoveredCount: 0,
        children: [
          {
            id: 'st_nor_osl',
            name: 'Oslo',
            level: 'state',
            policyName: 'Global default',
            approver: 'M. Rivera',
            isCovered: true,
            coveredCount: 1,
            totalCount: 1,
            uncoveredCount: 0,
            children: []
          }
        ]
      }
    ]
  }
];

// ── Multi-level Cascader Hierarchy Data for Approver & Assignee Reactive Maintenance (till States, NO Chargers) ──
const APPROVER_REACTIVE_CASCADER_DATA: CascaderLevelNode[] = [
  {
    id: 'country_India',
    name: 'India',
    level: 'country',
    policyName: undefined,
    isCovered: false,
    coveredCount: 5,
    totalCount: 6,
    uncoveredCount: 1,
    children: [
      {
        id: 'region_South',
        name: 'South',
        level: 'region',
        policyName: 'South Reactive Default',
        isCovered: true,
        coveredCount: 2,
        totalCount: 2,
        uncoveredCount: 0,
        children: [
          {
            id: 'state_Tamil_Nadu',
            name: 'Tamil Nadu',
            level: 'state',
            policyName: 'Tamil Nadu Reactive Policy',
            approver: 'M. Rivera / Andrea Meuschke',
            isCovered: true,
            coveredCount: 1,
            totalCount: 1,
            uncoveredCount: 0,
            children: []
          },
          {
            id: 'state_Karnataka',
            name: 'Karnataka',
            level: 'state',
            policyName: 'Karnataka Fast Charger Reactive',
            approver: 'Andrea Meuschke / Alex Rodriguez',
            isCovered: true,
            coveredCount: 1,
            totalCount: 1,
            uncoveredCount: 0,
            children: []
          }
        ]
      },
      {
        id: 'region_West',
        name: 'West',
        level: 'region',
        policyName: 'West Reactive Hub Policy',
        isCovered: true,
        coveredCount: 2,
        totalCount: 2,
        uncoveredCount: 0,
        children: [
          {
            id: 'state_Maharashtra',
            name: 'Maharashtra',
            level: 'state',
            policyName: 'West Region Breakdown Policy',
            approver: 'A. Brooks / M. Rivera',
            isCovered: true,
            coveredCount: 1,
            totalCount: 1,
            uncoveredCount: 0,
            children: []
          },
          {
            id: 'state_Goa',
            name: 'Goa',
            level: 'state',
            policyName: 'Goa Emergency Response Policy',
            approver: 'M. Rivera / Emily Davis',
            isCovered: true,
            coveredCount: 1,
            totalCount: 1,
            uncoveredCount: 0,
            children: []
          }
        ]
      },
      {
        id: 'region_North',
        name: 'North',
        level: 'region',
        policyName: 'Global Reactive Default',
        isCovered: true,
        coveredCount: 1,
        totalCount: 1,
        uncoveredCount: 0,
        children: [
          {
            id: 'state_Delhi',
            name: 'Delhi',
            level: 'state',
            policyName: 'Global Reactive Default',
            approver: 'J. Carter / S. Hayes',
            isCovered: true,
            coveredCount: 1,
            totalCount: 1,
            uncoveredCount: 0,
            children: []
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
            id: 'state_Odisha',
            name: 'Odisha',
            level: 'state',
            policyName: undefined,
            approver: 'Unassigned',
            isCovered: false,
            coveredCount: 0,
            totalCount: 1,
            uncoveredCount: 1,
            children: []
          }
        ]
      }
    ]
  },
  {
    id: 'country_US',
    name: 'United States',
    level: 'country',
    policyName: 'Global Reactive Default',
    isCovered: true,
    coveredCount: 1,
    totalCount: 1,
    uncoveredCount: 0,
    children: [
      {
        id: 'r_us_nat',
        name: 'National Route',
        level: 'region',
        policyName: 'Global Reactive Default',
        isCovered: true,
        coveredCount: 1,
        totalCount: 1,
        uncoveredCount: 0,
        children: [
          {
            id: 'st_us_east',
            name: 'East Coast Corridor',
            level: 'state',
            policyName: 'Global Reactive Default',
            approver: 'J. Carter / S. Hayes',
            isCovered: true,
            coveredCount: 1,
            totalCount: 1,
            uncoveredCount: 0,
            children: []
          }
        ]
      }
    ]
  },
  {
    id: 'country_UK',
    name: 'United Kingdom',
    level: 'country',
    policyName: 'Global Reactive Default',
    isCovered: true,
    coveredCount: 1,
    totalCount: 1,
    uncoveredCount: 0,
    children: [
      {
        id: 'r_uk_eng',
        name: 'England',
        level: 'region',
        policyName: 'Global Reactive Default',
        isCovered: true,
        coveredCount: 1,
        totalCount: 1,
        uncoveredCount: 0,
        children: [
          {
            id: 'st_uk_ldn',
            name: 'Greater London',
            level: 'state',
            policyName: 'Global Reactive Default',
            approver: 'J. Carter',
            isCovered: true,
            coveredCount: 1,
            totalCount: 1,
            uncoveredCount: 0,
            children: []
          }
        ]
      }
    ]
  },
  {
    id: 'country_Germany',
    name: 'Germany',
    level: 'country',
    policyName: 'Global Reactive Default',
    isCovered: true,
    coveredCount: 1,
    totalCount: 1,
    uncoveredCount: 0,
    children: [
      {
        id: 'r_ger_bav',
        name: 'Bavaria',
        level: 'region',
        policyName: 'Global Reactive Default',
        isCovered: true,
        coveredCount: 1,
        totalCount: 1,
        uncoveredCount: 0,
        children: [
          {
            id: 'st_ger_mun',
            name: 'Munich',
            level: 'state',
            policyName: 'Global Reactive Default',
            approver: 'S. Hayes',
            isCovered: true,
            coveredCount: 1,
            totalCount: 1,
            uncoveredCount: 0,
            children: []
          }
        ]
      }
    ]
  },
  {
    id: 'country_France',
    name: 'France',
    level: 'country',
    policyName: 'Global Reactive Default',
    isCovered: true,
    coveredCount: 1,
    totalCount: 1,
    uncoveredCount: 0,
    children: [
      {
        id: 'r_fra_idf',
        name: 'Île-de-France',
        level: 'region',
        policyName: 'Global Reactive Default',
        isCovered: true,
        coveredCount: 1,
        totalCount: 1,
        uncoveredCount: 0,
        children: [
          {
            id: 'st_fra_par',
            name: 'Paris',
            level: 'state',
            policyName: 'Global Reactive Default',
            approver: 'A. Brooks',
            isCovered: true,
            coveredCount: 1,
            totalCount: 1,
            uncoveredCount: 0,
            children: []
          }
        ]
      }
    ]
  },
  {
    id: 'country_Norway',
    name: 'Norway',
    level: 'country',
    policyName: 'Global Reactive Default',
    isCovered: true,
    coveredCount: 1,
    totalCount: 1,
    uncoveredCount: 0,
    children: [
      {
        id: 'r_nor_oslo',
        name: 'Oslo Region',
        level: 'region',
        policyName: 'Global Reactive Default',
        isCovered: true,
        coveredCount: 1,
        totalCount: 1,
        uncoveredCount: 0,
        children: [
          {
            id: 'st_nor_osl',
            name: 'Oslo',
            level: 'state',
            policyName: 'Global Reactive Default',
            approver: 'M. Rivera',
            isCovered: true,
            coveredCount: 1,
            totalCount: 1,
            uncoveredCount: 0,
            children: []
          }
        ]
      }
    ]
  }
];

export interface GapItem {
  id: string;
  name: string;
  count?: number;
  countryId: string;
  countryName: string;
  regionId: string;
  regionName: string;
  stateId: string;
  stateName: string;
  chargerTypeId?: string;
  chargerTypeName?: string;
  oemId?: string;
  oemName?: string;
  breadcrumb: string;
  shortPath: string;
}

export const findAllGaps = (nodes: CascaderLevelNode[]): GapItem[] => {
  const gaps: GapItem[] = [];

  for (const country of nodes) {
    if (country.isCovered && (!country.uncoveredCount || country.uncoveredCount === 0)) {
      continue;
    }
    if (!country.children || country.children.length === 0) {
      if (!country.isCovered) {
        gaps.push({
          id: country.id,
          name: country.name,
          countryId: country.id,
          countryName: country.name,
          regionId: '',
          regionName: '',
          stateId: '',
          stateName: '',
          breadcrumb: country.name,
          shortPath: country.name
        });
      }
      continue;
    }

    for (const region of country.children) {
      if (region.isCovered && (!region.uncoveredCount || region.uncoveredCount === 0)) {
        continue;
      }
      if (!region.children || region.children.length === 0) {
        if (!region.isCovered) {
          gaps.push({
            id: region.id,
            name: region.name,
            countryId: country.id,
            countryName: country.name,
            regionId: region.id,
            regionName: region.name,
            stateId: '',
            stateName: '',
            breadcrumb: `${country.name} > ${region.name}`,
            shortPath: `${region.name} (${country.name})`
          });
        }
        continue;
      }

      for (const state of region.children) {
        if (state.isCovered && (!state.uncoveredCount || state.uncoveredCount === 0)) {
          continue;
        }
        if (!state.children || state.children.length === 0) {
          if (!state.isCovered) {
            gaps.push({
              id: state.id,
              name: state.name,
              countryId: country.id,
              countryName: country.name,
              regionId: region.id,
              regionName: region.name,
              stateId: state.id,
              stateName: state.name,
              breadcrumb: `${country.name} > ${region.name} > ${state.name}`,
              shortPath: `${state.name} (${region.name})`
            });
          }
          continue;
        }

        for (const l4 of state.children) {
          if (l4.isCovered && (!l4.uncoveredCount || l4.uncoveredCount === 0)) {
            continue;
          }
          if (!l4.children || l4.children.length === 0) {
            if (!l4.isCovered) {
              gaps.push({
                id: l4.id,
                name: l4.name,
                count: l4.chargers || l4.totalCount,
                countryId: country.id,
                countryName: country.name,
                regionId: region.id,
                regionName: region.name,
                stateId: state.id,
                stateName: state.name,
                chargerTypeId: l4.id,
                breadcrumb: `${country.name} > ${region.name} > ${state.name} > ${l4.name}`,
                shortPath: `${l4.name} (${state.name})`
              });
            }
            continue;
          }

          for (const l5 of l4.children) {
            if (!l5.isCovered) {
              gaps.push({
                id: l5.id,
                name: l5.name,
                count: l5.chargers || l5.totalCount,
                countryId: country.id,
                countryName: country.name,
                regionId: region.id,
                regionName: region.name,
                stateId: state.id,
                stateName: state.name,
                chargerTypeId: l4.id,
                chargerTypeName: l4.name,
                oemId: l5.id,
                oemName: l5.name,
                breadcrumb: `${country.name} > ${region.name} > ${state.name} > ${l4.name} > ${l5.name}`,
                shortPath: `${l5.name} (${l4.name} · ${state.name})`
              });
            }
          }
        }
      }
    }
  }

  return gaps;
};

const PolicyPreviewModal: React.FC<PolicyPreviewModalProps> = ({
  open,
  onClose,
  activeSubTab = 'preventive-maintenance',
  initialFilterGapsOnly = false,
  initialPmLevel = 'charger',
  initialApproverWorkType = 'preventive'
}) => {
  const [selectedView, setSelectedView] = useState<'preventive-maintenance' | 'approver-assignee'>(activeSubTab);
  const [pmLevel, setPmLevel] = useState<'charger' | 'station'>(initialPmLevel);
  const [approverWorkType, setApproverWorkType] = useState<'preventive' | 'reactive'>(initialApproverWorkType);
  const [filterGapsOnly, setFilterGapsOnly] = useState<boolean>(true);

  // Progressive Cascader Column selections:
  const [selectedCountryId, setSelectedCountryId] = useState<string | null>(null);
  const [selectedRegionId, setSelectedRegionId] = useState<string | null>(null);
  const [selectedStateId, setSelectedStateId] = useState<string | null>(null);
  const [selectedChargerTypeId, setSelectedChargerTypeId] = useState<string | null>(null);
  const [selectedOemId, setSelectedOemId] = useState<string | null>(null);

  // Active Cascader Dataset based on view, level, and approver work type
  const activeCascaderData = useMemo(() => {
    if (selectedView === 'approver-assignee') {
      return approverWorkType === 'preventive'
        ? APPROVER_STATION_CASCADER_DATA
        : APPROVER_REACTIVE_CASCADER_DATA;
    }
    return pmLevel === 'charger' ? PM_CHARGER_CASCADER_DATA : PM_STATION_CASCADER_DATA;
  }, [selectedView, pmLevel, approverWorkType]);

  // Compute all leaf gaps across the active cascader dataset
  const allGaps = useMemo(() => {
    return findAllGaps(activeCascaderData);
  }, [activeCascaderData]);

  // Navigate directly to a specific gap
  const navigateToGap = (gap: GapItem) => {
    setSelectedCountryId(gap.countryId || null);
    setSelectedRegionId(gap.regionId || null);
    setSelectedStateId(gap.stateId || null);
    setSelectedChargerTypeId(gap.chargerTypeId || null);
    setSelectedOemId(gap.oemId || gap.id);
  };

  // Helper to find and navigate to the gap belonging to a node
  const navigateToNodeGap = (node: CascaderLevelNode) => {
    const match = allGaps.find(
      (g) =>
        g.id === node.id ||
        g.oemId === node.id ||
        g.chargerTypeId === node.id ||
        g.stateId === node.id ||
        g.regionId === node.id ||
        g.countryId === node.id
    );
    if (match) {
      navigateToGap(match);
    } else {
      if (node.level === 'country') setSelectedCountryId(node.id);
      else if (node.level === 'region') setSelectedRegionId(node.id);
      else if (node.level === 'state') setSelectedStateId(node.id);
      else if (node.level === 'chargerType') setSelectedChargerTypeId(node.id);
      else if (node.level === 'oem') setSelectedOemId(node.id);
    }
  };

  // Synchronize and auto-navigate to first gap when modal is opened
  useEffect(() => {
    if (open) {
      setFilterGapsOnly(true);
      setSelectedView(activeSubTab);
      if (initialPmLevel) {
        setPmLevel(initialPmLevel);
      }
      if (initialApproverWorkType) {
        setApproverWorkType(initialApproverWorkType);
      }
      const targetPmLevel = initialPmLevel || pmLevel;
      const targetApproverType = initialApproverWorkType || approverWorkType;
      const dataset =
        activeSubTab === 'approver-assignee'
          ? (targetApproverType === 'preventive' ? APPROVER_STATION_CASCADER_DATA : APPROVER_REACTIVE_CASCADER_DATA)
          : targetPmLevel === 'charger'
          ? PM_CHARGER_CASCADER_DATA
          : PM_STATION_CASCADER_DATA;
      const gaps = findAllGaps(dataset);
      if (gaps.length > 0) {
        navigateToGap(gaps[0]);
      } else if (dataset.length > 0) {
        setSelectedCountryId(dataset[0].id);
      }
    }
  }, [open, activeSubTab, initialPmLevel, initialApproverWorkType]);

  // Auto-navigate to first gap when switching subtabs or level
  useEffect(() => {
    const gaps = findAllGaps(activeCascaderData);
    if (gaps.length > 0) {
      navigateToGap(gaps[0]);
    } else if (activeCascaderData.length > 0) {
      setSelectedCountryId(activeCascaderData[0].id);
    }
  }, [selectedView, pmLevel, activeCascaderData]);

  // Helper to determine if a node or any of its descendants has an uncovered gap
  const itemHasGap = (node: CascaderLevelNode): boolean => {
    if (!node.isCovered) return true;
    if (node.uncoveredCount !== undefined && node.uncoveredCount > 0) return true;
    return allGaps.some(
      (g) =>
        g.id === node.id ||
        g.oemId === node.id ||
        g.chargerTypeId === node.id ||
        g.stateId === node.id ||
        g.regionId === node.id ||
        g.countryId === node.id
    );
  };

  // Helper to filter nodes in any cascader column
  const filterNodes = (nodes: CascaderLevelNode[] | undefined): CascaderLevelNode[] => {
    if (!nodes || nodes.length === 0) return [];
    if (!filterGapsOnly) return nodes;
    return nodes.filter(itemHasGap);
  };

  // Progressive Cascader Columns
  const cascaderColumns = useMemo(() => {
    const cols: {
      levelTitle: string;
      levelKey: string;
      items: CascaderLevelNode[];
      gapCount: number;
      totalCount: number;
      selectedId: string | null;
      onSelect: (item: CascaderLevelNode) => void;
    }[] = [];

    // Column 1: Countries (Always visible)
    const rawCountries = activeCascaderData;
    cols.push({
      levelTitle: 'Countries',
      levelKey: 'col_country',
      items: filterNodes(rawCountries),
      gapCount: rawCountries.filter(itemHasGap).length,
      totalCount: rawCountries.length,
      selectedId: selectedCountryId,
      onSelect: (item: CascaderLevelNode) => {
        setSelectedCountryId(item.id);
        setSelectedRegionId(null);
        setSelectedStateId(null);
        setSelectedChargerTypeId(null);
        setSelectedOemId(null);
      }
    });

    // Find the selected Country node
    const selectedCountryNode = activeCascaderData.find((c) => c.id === selectedCountryId);

    // Column 2: Regions / Next Level (Only when country chosen and has children)
    if (selectedCountryNode && selectedCountryNode.children && selectedCountryNode.children.length > 0) {
      const level2Title = selectedCountryNode.children[0]?.level === 'station' ? 'Stations' : 'Regions';
      const rawChildren = selectedCountryNode.children;

      cols.push({
        levelTitle: level2Title,
        levelKey: 'col_region',
        items: filterNodes(rawChildren),
        gapCount: rawChildren.filter(itemHasGap).length,
        totalCount: rawChildren.length,
        selectedId: selectedRegionId,
        onSelect: (item: CascaderLevelNode) => {
          setSelectedRegionId(item.id);
          setSelectedStateId(null);
          setSelectedChargerTypeId(null);
          setSelectedOemId(null);
        }
      });

      // Find selected Region node
      const selectedRegionNode = selectedCountryNode.children.find((r) => r.id === selectedRegionId);

      // Column 3: States (Only when region chosen and has children)
      if (selectedRegionNode && selectedRegionNode.children && selectedRegionNode.children.length > 0) {
        const rawStates = selectedRegionNode.children;
        cols.push({
          levelTitle: 'States',
          levelKey: 'col_state',
          items: filterNodes(rawStates),
          gapCount: rawStates.filter(itemHasGap).length,
          totalCount: rawStates.length,
          selectedId: selectedStateId,
          onSelect: (item: CascaderLevelNode) => {
            setSelectedStateId(item.id);
            setSelectedChargerTypeId(null);
            setSelectedOemId(null);
          }
        });

        // Find selected State node
        const selectedStateNode = selectedRegionNode.children.find((s) => s.id === selectedStateId);

        if (selectedStateNode && selectedStateNode.children && selectedStateNode.children.length > 0) {
          if (selectedView === 'preventive-maintenance' && pmLevel === 'charger') {
            // Column 4: Charger Type (AC / DC)
            const rawChargerTypes = selectedStateNode.children;
            cols.push({
              levelTitle: 'Charger Type',
              levelKey: 'col_charger_type',
              items: filterNodes(rawChargerTypes),
              gapCount: rawChargerTypes.filter(itemHasGap).length,
              totalCount: rawChargerTypes.length,
              selectedId: selectedChargerTypeId,
              onSelect: (item: CascaderLevelNode) => {
                setSelectedChargerTypeId(item.id);
                setSelectedOemId(null);
              }
            });

            // Find selected Charger Type node
            const selectedChargerTypeNode = selectedStateNode.children.find((ct) => ct.id === selectedChargerTypeId);
            if (selectedChargerTypeNode && selectedChargerTypeNode.children && selectedChargerTypeNode.children.length > 0) {
              // Column 5: OEM / Make (Leaf Level)
              const rawOems = selectedChargerTypeNode.children;

              cols.push({
                levelTitle: 'OEM / Make',
                levelKey: 'col_oem',
                items: filterNodes(rawOems),
                gapCount: rawOems.filter(itemHasGap).length,
                totalCount: rawOems.length,
                selectedId: selectedOemId,
                onSelect: (item: CascaderLevelNode) => {
                  setSelectedOemId(item.id);
                }
              });
            }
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
    allGaps,
    filterGapsOnly
  ]);

  // Helper to determine active covering policies for a node (leaf or parent)
  const getEffectivePolicies = (node: CascaderLevelNode): string[] => {
    const collected = getAllPoliciesInNode(node);
    if (collected.length > 0) {
      return collected;
    }
    if (node.policyName && node.policyName.trim() !== '') {
      return [node.policyName];
    }
    if (selectedView === 'approver-assignee') {
      return approverWorkType === 'reactive'
        ? ['National Reactive Dispatch Policy']
        : ['National Preventive Sign-off Policy'];
    }
    return pmLevel === 'station'
      ? ['Quarterly AC Station General PM']
      : ['Monthly India Charger Fleet PM'];
  };

  // Render the Covered status badge alongside the circular info icon with hover popover
  const renderCoveredBadgeWithInfo = (node: CascaderLevelNode) => {
    const policies = getEffectivePolicies(node);
    const hoverContent = renderPolicyHoverCard(policies);

    return (
      <Tooltip
        title={hoverContent}
        placement="topLeft"
        color="#ffffff"
        overlayInnerStyle={{
          padding: 0,
          backgroundColor: '#ffffff',
          borderRadius: '6px',
          boxShadow: '0 4px 16px rgba(0, 0, 0, 0.15)'
        }}
      >
        <span
          className="cascader-covered-wrap"
          title={policies.length === 1 ? `Covered by: ${policies[0]}` : `Covered by ${policies.length} policies`}
        >
          <span className="cascader-covered-tag">Covered</span>
          {renderInstallationInfoIcon()}
        </span>
      </Tooltip>
    );
  };

  // Render the Progressive Miller Columns Cascader View
  const renderCascaderView = () => {
    if (filterGapsOnly && allGaps.length === 0) {
      return (
        <div className="cascader-report-wrapper">
          <div className="cascader-empty-state-full">
            <FontAwesomeIcon icon={faTriangleExclamation} style={{ fontSize: 28, color: '#faad14', marginBottom: 12 }} />
            <span style={{ fontSize: 14, fontWeight: 600, color: '#1f2937' }}>
              No coverage gaps detected
            </span>
            <span style={{ fontSize: 12, color: '#6b7280', marginTop: 4, maxWidth: 420 }}>
              All assets and routes are fully covered by active policies.
            </span>
          </div>
        </div>
      );
    }

    return (
      <div className="cascader-report-wrapper">
        <div className="cascader-report-columns">
          {cascaderColumns.map((col, colIdx) => {
            const isLastColumn = colIdx === cascaderColumns.length - 1;

            return (
              <div
                className={`cascader-column ${isLastColumn ? 'is-last-column' : ''}`}
                key={col.levelKey}
              >
                <div className="cascader-level-header">
                  <div className="cascader-level-title-wrap">
                    <span className="cascader-level-title-text">{col.levelTitle}</span>
                    <span
                      className="cascader-column-chip"
                      title={`${col.gapCount} out of ${col.totalCount}`}
                    >
                      {col.gapCount}/{col.totalCount}
                    </span>
                  </div>
                </div>

                <div className="cascader-column-list">
                  {col.items.length === 0 ? (
                    <div className="cascader-empty-column">
                      No gaps in this section
                    </div>
                  ) : (
                    col.items.map((item) => {
                      const isSelected = item.id === col.selectedId;
                      const hasGap = !item.isCovered || (item.uncoveredCount !== undefined && item.uncoveredCount > 0);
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
                            {item.chargers !== undefined && item.level === 'oem' && (
                              <span className="cascader-item-subtext">
                                {item.chargers} {item.chargers === 1 ? 'charger' : 'chargers'}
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
                              !item.isCovered ? (
                                <span
                                  className="cascader-count-pill gap leaf-gap"
                                  title="Uncovered Gap"
                                >
                                  Gap
                                </span>
                              ) : (
                                renderCoveredBadgeWithInfo(item)
                              )
                            ) : (
                              <>
                                {item.uncoveredCount && item.uncoveredCount > 0 ? (
                                  <span
                                    className="cascader-count-pill gap clickable-gap"
                                    title={`Click to filter fully and navigate to gaps in ${item.name}`}
                                    onClick={(e) => {
                                      e.stopPropagation();
                                      navigateToNodeGap(item);
                                    }}
                                  >
                                    {item.uncoveredCount} {item.uncoveredCount === 1 ? 'Gap' : 'Gaps'}
                                  </span>
                                ) : (
                                  renderCoveredBadgeWithInfo(item)
                                )}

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
              <span>Select a country to view its hierarchy</span>
            </div>
          )}
          {cascaderColumns.length === 2 && (
            <div className="cascader-next-level-placeholder">
              <span>Select a region to view states</span>
            </div>
          )}
          {cascaderColumns.length === 3 && selectedView === 'preventive-maintenance' && pmLevel === 'charger' && (
            <div className="cascader-next-level-placeholder">
              <span>Select a state to view charger types</span>
            </div>
          )}
          {cascaderColumns.length === 4 && selectedView === 'preventive-maintenance' && pmLevel === 'charger' && (
            <div className="cascader-next-level-placeholder">
              <span>Select a charger type to view OEMs</span>
            </div>
          )}

        </div>
      </div>
    );
  };

  const pmGapCount = useMemo(() => {
    const data = pmLevel === 'charger' ? PM_CHARGER_CASCADER_DATA : PM_STATION_CASCADER_DATA;
    const gaps = findAllGaps(data);
    const total = data[0]?.totalCount || (pmLevel === 'charger' ? 38 : 6);
    return `${gaps.length}/${total}`;
  }, [pmLevel]);

  const approverGapCount = useMemo(() => {
    const data = approverWorkType === 'preventive' ? APPROVER_STATION_CASCADER_DATA : APPROVER_REACTIVE_CASCADER_DATA;
    const gaps = findAllGaps(data);
    const total = data[0]?.totalCount || 6;
    return `${gaps.length}/${total}`;
  }, [approverWorkType]);

  return (
    <Modal
      open={open}
      onCancel={onClose}
      footer={null}
      width={1320}
      className="policy-preview-modal"
      title={
        <div className="policy-preview-modal-header">
          <span className="policy-preview-modal-title">Policy Coverage Report</span>
          <Button
            size="small"
            className={`policy-view-mode-btn ${!filterGapsOnly ? 'active' : ''}`}
            onClick={() => setFilterGapsOnly(!filterGapsOnly)}
          >
            {filterGapsOnly ? 'View all' : 'View gaps only'}
          </Button>
        </div>
      }
      centered
      destroyOnClose
    >
      {/* Tabs */}
      <Tabs
        className="policy-preview-tabs"
        activeKey={selectedView}
        onChange={(val) => setSelectedView(val as any)}
        items={[
          {
            key: 'preventive-maintenance',
            label: (
              <span className="policy-tab-label-wrap">
                Preventive Maintenance
                <span className="policy-tab-chip">
                  {pmGapCount}
                </span>
              </span>
            ),
            children: (
              <>
                {/* Switcher placed BELOW tabs */}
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

                {/* Compact Cascader View */}
                {renderCascaderView()}
              </>
            )
          },
          {
            key: 'approver-assignee',
            label: (
              <span className="policy-tab-label-wrap">
                Approver and Assignee
                <span className="policy-tab-chip">{approverGapCount}</span>
              </span>
            ),
            children: (
              <>
                {/* Switcher placed BELOW tabs for Preventive and Reactive */}
                <div className="pm-level-subbar">
                  <Segmented
                    size="small"
                    value={approverWorkType}
                    onChange={(val) => {
                      setApproverWorkType(val as 'preventive' | 'reactive');
                      setSelectedCountryId(null);
                      setSelectedRegionId(null);
                      setSelectedStateId(null);
                      setSelectedChargerTypeId(null);
                      setSelectedOemId(null);
                    }}
                    options={[
                      { label: 'Preventive', value: 'preventive' },
                      { label: 'Reactive', value: 'reactive' }
                    ]}
                  />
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
