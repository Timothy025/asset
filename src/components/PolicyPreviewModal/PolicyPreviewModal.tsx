import React, { useState, useMemo, useEffect } from 'react';
import { Modal, Segmented, Button, Tabs, Select } from 'antd';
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
    policyName: 'European Fleet Standard Policy',
    isCovered: true,
    coveredCount: 2,
    totalCount: 2,
    uncoveredCount: 0,
    children: []
  },
  {
    id: 'country_Japan',
    name: 'Japan',
    level: 'country',
    policyName: 'Asia-Pacific Regional Policy',
    isCovered: true,
    coveredCount: 2,
    totalCount: 2,
    uncoveredCount: 0,
    children: []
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

export const CHARGER_TYPE_OPTIONS = [
  { label: 'AC', value: 'AC' },
  { label: 'DC', value: 'DC' },
  { label: 'HPC', value: 'HPC' }
];

export const CHARGER_OEM_OPTIONS = [
  { label: 'ABB', value: 'ABB' },
  { label: 'Alpitronic', value: 'Alpitronic' },
  { label: 'Delta', value: 'Delta' },
  { label: 'Exicom', value: 'Exicom' },
  { label: 'Kempower', value: 'Kempower' },
  { label: 'Schneider Electric', value: 'Schneider Electric' },
  { label: 'TellusPower', value: 'TellusPower' }
];

export const matchesCombinationFilter = (
  chargerTypeName: string | undefined,
  oemName: string | undefined,
  selectedTypes: string[],
  selectedOems: string[]
): boolean => {
  if (selectedTypes.length > 0) {
    if (!chargerTypeName) return false;
    const typeLower = chargerTypeName.toLowerCase();
    const typeMatched = selectedTypes.some((t) => {
      const tLower = t.toLowerCase();
      if (tLower === 'ac' || tLower.includes('ac')) {
        return typeLower.includes('ac');
      }
      if (tLower === 'hpc' || tLower.includes('hpc')) {
        return typeLower.includes('hpc');
      }
      if (tLower === 'dc' || tLower.includes('dc')) {
        return typeLower.includes('dc') && !typeLower.includes('hpc');
      }
      return typeLower.includes(tLower);
    });
    if (!typeMatched) return false;
  }

  if (selectedOems.length > 0) {
    if (!oemName) return false;
    const oemMatched = selectedOems.some(
      (oem) => oem.trim().toLowerCase() === oemName.trim().toLowerCase()
    );
    if (!oemMatched) return false;
  }

  return true;
};

const PolicyPreviewModal: React.FC<PolicyPreviewModalProps> = ({
  open,
  onClose,
  activeSubTab = 'preventive-maintenance',
  initialFilterGapsOnly = false
}) => {
  const [selectedView, setSelectedView] = useState<'preventive-maintenance' | 'approver-assignee'>(activeSubTab);
  const [pmLevel, setPmLevel] = useState<'charger' | 'station'>('charger');
  const [targetedGapId, setTargetedGapId] = useState<string | null>(null);

  // Progressive Cascader Column selections:
  const [selectedCountryId, setSelectedCountryId] = useState<string | null>(null);
  const [selectedRegionId, setSelectedRegionId] = useState<string | null>(null);
  const [selectedStateId, setSelectedStateId] = useState<string | null>(null);
  const [selectedChargerTypeId, setSelectedChargerTypeId] = useState<string | null>(null);
  const [selectedOemId, setSelectedOemId] = useState<string | null>(null);

  // Combination Multi-select Filters for PM Charger Level
  const [selectedChargerTypes, setSelectedChargerTypes] = useState<string[]>([]);
  const [selectedOems, setSelectedOems] = useState<string[]>([]);

  // Active Cascader Dataset based on view and level
  const activeCascaderData = useMemo(() => {
    if (selectedView === 'approver-assignee') {
      return APPROVER_CASCADER_DATA;
    }
    return pmLevel === 'charger' ? PM_CHARGER_CASCADER_DATA : PM_STATION_CASCADER_DATA;
  }, [selectedView, pmLevel]);

  // Compute all leaf gaps across the active cascader dataset
  const allGaps = useMemo(() => {
    return findAllGaps(activeCascaderData);
  }, [activeCascaderData]);

  // Filter gaps based on active combination filters
  const filteredGaps = useMemo(() => {
    if (selectedView !== 'preventive-maintenance' || pmLevel !== 'charger') {
      return allGaps;
    }
    if (selectedChargerTypes.length === 0 && selectedOems.length === 0) {
      return allGaps;
    }
    return allGaps.filter((g) =>
      matchesCombinationFilter(g.chargerTypeName, g.oemName || g.name, selectedChargerTypes, selectedOems)
    );
  }, [allGaps, selectedView, pmLevel, selectedChargerTypes, selectedOems]);

  // Navigate directly to a specific gap
  const navigateToGap = (gap: GapItem) => {
    setTargetedGapId(gap.id);
    setSelectedCountryId(gap.countryId || null);
    setSelectedRegionId(gap.regionId || null);
    setSelectedStateId(gap.stateId || null);
    setSelectedChargerTypeId(gap.chargerTypeId || null);
    setSelectedOemId(gap.oemId || gap.id);
  };

  // Helper to find and navigate to the gap belonging to a node
  const navigateToNodeGap = (node: CascaderLevelNode) => {
    const match = filteredGaps.find(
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

  // Metric card click: cycle through filtered gaps
  const [activeGapIdx, setActiveGapIdx] = useState(0);

  const handleMetricCardClick = () => {
    if (filteredGaps.length > 0) {
      const nextIdx = (activeGapIdx + 1) % filteredGaps.length;
      setActiveGapIdx(nextIdx);
      navigateToGap(filteredGaps[nextIdx]);
    }
  };

  // Synchronize and auto-navigate to first gap when modal is opened
  useEffect(() => {
    if (open) {
      setSelectedView(activeSubTab);
      setTargetedGapId(null);
      setSelectedChargerTypes([]);
      setSelectedOems([]);
      const dataset =
        activeSubTab === 'approver-assignee'
          ? APPROVER_CASCADER_DATA
          : pmLevel === 'charger'
          ? PM_CHARGER_CASCADER_DATA
          : PM_STATION_CASCADER_DATA;
      const gaps = findAllGaps(dataset);
      if (gaps.length > 0) {
        navigateToGap(gaps[0]);
      }
    }
  }, [open, activeSubTab]);

  // Auto-navigate to first gap when switching subtabs or level
  useEffect(() => {
    setTargetedGapId(null);
    setSelectedChargerTypes([]);
    setSelectedOems([]);
    const gaps = findAllGaps(activeCascaderData);
    if (gaps.length > 0) {
      navigateToGap(gaps[0]);
    }
  }, [selectedView, pmLevel, activeCascaderData]);

  // Auto-navigate to first filtered gap when combination filters change
  useEffect(() => {
    if (selectedChargerTypes.length > 0 || selectedOems.length > 0) {
      if (filteredGaps.length > 0) {
        setActiveGapIdx(0);
        navigateToGap(filteredGaps[0]);
      } else {
        setSelectedChargerTypeId(null);
        setSelectedOemId(null);
        setTargetedGapId(null);
      }
    }
  }, [filteredGaps]);

  // Compute total and uncovered chargers matching active combination filters
  const chargerMetricCounts = useMemo(() => {
    if (selectedChargerTypes.length === 0 && selectedOems.length === 0) {
      return { uncovered: 3, total: 52 };
    }

    let uncovered = 0;
    let total = 0;

    const traverse = (node: CascaderLevelNode, currentChargerType?: string) => {
      let ct = currentChargerType;
      if (node.level === 'chargerType') {
        ct = node.name;
      }

      if (!node.children || node.children.length === 0) {
        const oem = node.level === 'oem' ? node.name : undefined;
        if (matchesCombinationFilter(ct, oem, selectedChargerTypes, selectedOems)) {
          const count = node.chargers ?? node.totalCount ?? 0;
          total += count;
          if (!node.isCovered) {
            uncovered += node.uncoveredCount ?? count;
          }
        }
        return;
      }

      node.children.forEach((c) => traverse(c, ct));
    };

    activeCascaderData.forEach((node) => traverse(node));
    return { uncovered, total };
  }, [activeCascaderData, selectedChargerTypes, selectedOems]);

  // Helper to filter nodes in any cascader column: ONLY show gap nodes leading to filtered gaps
  const filterNodes = (nodes: CascaderLevelNode[] | undefined): CascaderLevelNode[] => {
    if (!nodes || nodes.length === 0) return [];

    return nodes.filter((item) => {
      const leadsToFilteredGap = filteredGaps.some(
        (g) =>
          g.id === item.id ||
          g.oemId === item.id ||
          g.chargerTypeId === item.id ||
          g.stateId === item.id ||
          g.regionId === item.id ||
          g.countryId === item.id
      );
      return leadsToFilteredGap;
    });
  };

  // Progressive Cascader Columns
  const cascaderColumns = useMemo(() => {
    const cols: {
      levelTitle: string;
      levelKey: string;
      items: CascaderLevelNode[];
      selectedId: string | null;
      onSelect: (item: CascaderLevelNode) => void;
    }[] = [];

    // Column 1: Countries (Always visible)
    cols.push({
      levelTitle: 'Countries',
      levelKey: 'col_country',
      items: filterNodes(activeCascaderData),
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
                selectedId: selectedOemId,
                onSelect: (item: CascaderLevelNode) => {
                  setSelectedOemId(item.id);
                  setTargetedGapId(item.id);
                }
              });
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
              items: filterNodes(rawLeaves),
              selectedId: selectedOemId,
              onSelect: (item: CascaderLevelNode) => {
                setSelectedOemId(item.id);
                setTargetedGapId(item.id);
              }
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
    filteredGaps
  ]);

  // Dynamically calculate if last column width is larger and adjust modal width
  const isLastColumnLarger = useMemo(() => {
    if (cascaderColumns.length === 0) return false;
    const lastCol = cascaderColumns[cascaderColumns.length - 1];
    const hasLongLeaves = lastCol.items.some(
      (item) =>
        (item.name && item.name.length > 20) ||
        (item.approver && item.approver.length > 12)
    );
    return hasLongLeaves || cascaderColumns.length >= 5 || lastCol.levelKey === 'col_detail' || lastCol.levelKey === 'col_oem';
  }, [cascaderColumns]);

  const modalWidth = useMemo(() => {
    return isLastColumnLarger ? 1440 : 1320;
  }, [isLastColumnLarger]);

  // Render the Progressive Miller Columns Cascader View
  const renderCascaderView = () => {
    if (filteredGaps.length === 0) {
      return (
        <div className="cascader-report-wrapper">
          <div className="cascader-empty-state-full">
            <FontAwesomeIcon icon={faTriangleExclamation} style={{ fontSize: 28, color: '#faad14', marginBottom: 12 }} />
            <span style={{ fontSize: 14, fontWeight: 600, color: '#1f2937' }}>
              No gaps match the selected filters
            </span>
            <span style={{ fontSize: 12, color: '#6b7280', marginTop: 4, maxWidth: 420 }}>
              Try selecting different Charger Type or OEM filters, or reset filters to view all detected gaps.
            </span>
            <Button
              size="small"
              style={{ marginTop: 14 }}
              onClick={() => {
                setSelectedChargerTypes([]);
                setSelectedOems([]);
              }}
            >
              Reset Filters
            </Button>
          </div>
        </div>
      );
    }

    return (
      <div className="cascader-report-wrapper">
        <div className="cascader-report-columns">
          {cascaderColumns.map((col, colIdx) => {
            const isLastColumn = colIdx === cascaderColumns.length - 1;
            const isWiderColumn = isLastColumn && (
              isLastColumnLarger ||
              col.items.some(
                (item) => (item.name && item.name.length > 20) || (item.approver && item.approver.length > 12)
              )
            );

            return (
              <div
                className={`cascader-column ${isLastColumn ? 'is-last-column' : ''} ${isWiderColumn ? 'wider-column' : ''}`}
                key={col.levelKey}
              >
                <div className="cascader-level-header">
                  <div className="cascader-level-title-wrap">
                    <span className="cascader-level-title-text">{col.levelTitle}</span>
                    <span className="cascader-level-stats">
                      <span style={{ color: '#d46b08', fontWeight: 600 }}>
                        {col.items.length} {col.items.length === 1 ? 'Gap' : 'Gaps'}
                      </span>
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
                      const isTargeted = targetedGapId === item.id;

                      return (
                        <div
                          key={item.id}
                          className={`cascader-item-row ${isSelected ? 'selected' : ''} ${hasGap ? 'has-gap' : ''} ${isTargeted ? 'targeted-gap' : ''}`}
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
                                  className="cascader-count-pill gap leaf-gap clickable-gap"
                                  title="Uncovered Gap - Click to filter fully and target"
                                  onClick={(e) => {
                                    e.stopPropagation();
                                    setTargetedGapId(item.id);
                                    col.onSelect(item);
                                  }}
                                >
                                  Gap
                                </span>
                              ) : null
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
              <span>Select a country to view its hierarchy</span>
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

        </div>
      </div>
    );
  };

  return (
    <Modal
      open={open}
      onCancel={onClose}
      footer={null}
      width={modalWidth}
      className={`policy-preview-modal ${isLastColumnLarger ? 'is-wider-modal' : ''}`}
      title="Policy Coverage Report"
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
            label: 'Preventive Maintenance',
            children: (
              <>
                {/* Switcher placed BELOW tabs with Combination Filters when level is Charger */}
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

                {/* Top Summary Metric Card: Not Covered / Total & Filters in line */}
                {pmLevel === 'charger' ? (
                  <div className="policy-preview-metrics-row">
                    <div
                      className="policy-preview-stat-card gap-stat"
                      onClick={handleMetricCardClick}
                      role="button"
                      tabIndex={0}
                      title="Click to jump between detected gaps"
                    >
                      <div style={{ display: 'flex', flexDirection: 'column' }}>
                        <span className="summary-card-title">
                          <FontAwesomeIcon icon={faTriangleExclamation} style={{ color: '#d46b08', marginRight: 6 }} />
                          Not Covered Chargers
                        </span>
                      </div>
                      <span className="summary-card-count">
                        {chargerMetricCounts.uncovered}/{chargerMetricCounts.total}
                      </span>
                    </div>

                    <div className="pm-charger-filters-row">
                      <Select
                        mode="multiple"
                        allowClear
                        showSearch
                        optionFilterProp="label"
                        placeholder="Filter Charger Type"
                        value={selectedChargerTypes}
                        onChange={setSelectedChargerTypes}
                        options={CHARGER_TYPE_OPTIONS}
                        style={{ minWidth: 155 }}
                        size="small"
                        maxTagCount="responsive"
                      />
                      <Select
                        mode="multiple"
                        allowClear
                        showSearch
                        optionFilterProp="label"
                        placeholder="Filter Charger OEM"
                        value={selectedOems}
                        onChange={setSelectedOems}
                        options={CHARGER_OEM_OPTIONS}
                        style={{ minWidth: 185 }}
                        size="small"
                        maxTagCount="responsive"
                      />
                      {(selectedChargerTypes.length > 0 || selectedOems.length > 0) && (
                        <Button
                          type="link"
                          size="small"
                          onClick={() => {
                            setSelectedChargerTypes([]);
                            setSelectedOems([]);
                          }}
                          style={{ padding: '0 4px', fontSize: 12, color: '#e23151' }}
                        >
                          Reset
                        </Button>
                      )}
                    </div>
                  </div>
                ) : (
                  <div className="policy-preview-metrics-row">
                    <div
                      className="policy-preview-stat-card gap-stat"
                      onClick={handleMetricCardClick}
                      role="button"
                      tabIndex={0}
                      title="Click to jump to uncovered station"
                    >
                      <div style={{ display: 'flex', flexDirection: 'column' }}>
                        <span className="summary-card-title">
                          <FontAwesomeIcon icon={faTriangleExclamation} style={{ color: '#d46b08', marginRight: 6 }} />
                          Not Covered Stations
                        </span>
                      </div>
                      <span className="summary-card-count">1/14</span>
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
                {/* Top Summary Metric Card for Approver View */}
                <div className="policy-preview-metrics-row">
                  <div
                    className="policy-preview-stat-card gap-stat"
                    onClick={handleMetricCardClick}
                    role="button"
                    tabIndex={0}
                    title="Click to jump to unassigned route"
                  >
                    <div style={{ display: 'flex', flexDirection: 'column' }}>
                      <span className="summary-card-title">
                        <FontAwesomeIcon icon={faTriangleExclamation} style={{ color: '#d46b08', marginRight: 6 }} />
                        Unassigned Routes
                      </span>
                    </div>
                    <span className="summary-card-count">1/16</span>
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
