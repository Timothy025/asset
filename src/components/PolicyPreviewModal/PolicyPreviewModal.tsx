import React, { useState, useMemo, useEffect } from 'react';
import { Modal, Segmented, Button, Tabs } from 'antd';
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

const PolicyPreviewModal: React.FC<PolicyPreviewModalProps> = ({
  open,
  onClose,
  activeSubTab = 'preventive-maintenance',
  initialFilterGapsOnly = false
}) => {
  const [selectedView, setSelectedView] = useState<'preventive-maintenance' | 'approver-assignee'>(activeSubTab);
  const [pmLevel, setPmLevel] = useState<'charger' | 'station'>('charger');
  const [filterGapsOnly, setFilterGapsOnly] = useState(false);
  const [targetedGapId, setTargetedGapId] = useState<string | null>(null);

  // Progressive Cascader Column selections:
  const [selectedCountryId, setSelectedCountryId] = useState<string | null>(null);
  const [selectedRegionId, setSelectedRegionId] = useState<string | null>(null);
  const [selectedStateId, setSelectedStateId] = useState<string | null>(null);
  const [selectedChargerTypeId, setSelectedChargerTypeId] = useState<string | null>(null);
  const [selectedOemId, setSelectedOemId] = useState<string | null>(null);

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

  // Handler to toggle gap filtering
  const handleToggleGapFilter = () => {
    if (filterGapsOnly) {
      setFilterGapsOnly(false);
      setTargetedGapId(null);
      setSelectedCountryId(null);
      setSelectedRegionId(null);
      setSelectedStateId(null);
      setSelectedChargerTypeId(null);
      setSelectedOemId(null);
    } else {
      setFilterGapsOnly(true);
      if (allGaps.length > 0) {
        navigateToGap(allGaps[0]);
      }
    }
  };

  // Synchronize when modal is opened
  useEffect(() => {
    if (open) {
      setSelectedView(activeSubTab);
      const shouldFilterGaps = Boolean(initialFilterGapsOnly);
      setFilterGapsOnly(shouldFilterGaps);
      setTargetedGapId(null);
      if (shouldFilterGaps) {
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
      } else {
        setSelectedCountryId(null);
        setSelectedRegionId(null);
        setSelectedStateId(null);
        setSelectedChargerTypeId(null);
        setSelectedOemId(null);
      }
    }
  }, [open, activeSubTab, initialFilterGapsOnly]);

  // Reset drilldown selections when switching subtabs or level
  useEffect(() => {
    setTargetedGapId(null);
    if (filterGapsOnly) {
      const dataset =
        selectedView === 'approver-assignee'
          ? APPROVER_CASCADER_DATA
          : pmLevel === 'charger'
          ? PM_CHARGER_CASCADER_DATA
          : PM_STATION_CASCADER_DATA;
      const gaps = findAllGaps(dataset);
      if (gaps.length > 0) {
        navigateToGap(gaps[0]);
      }
    } else {
      setSelectedCountryId(null);
      setSelectedRegionId(null);
      setSelectedStateId(null);
      setSelectedChargerTypeId(null);
      setSelectedOemId(null);
    }
  }, [selectedView, pmLevel]);

  // Helper to filter nodes in any cascader column by gap
  const filterNodes = (nodes: CascaderLevelNode[] | undefined): CascaderLevelNode[] => {
    if (!nodes || nodes.length === 0) return [];
    if (!filterGapsOnly) return nodes;

    return nodes.filter((item) => {
      const hasGap = !item.isCovered || (item.uncoveredCount !== undefined && item.uncoveredCount > 0);
      return hasGap;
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
    filterGapsOnly
  ]);

  // Gap Navigator Bar rendered below summary cards
  const renderGapNavigatorBar = () => {
    if (allGaps.length === 0) return null;

    return (
      <div className="cascader-gap-navigator-bar">
        <div style={{ display: 'flex', alignItems: 'center', gap: 10, flexWrap: 'wrap' }}>
          <span className="gap-nav-title">
            <FontAwesomeIcon icon={faTriangleExclamation} style={{ marginRight: 6 }} />
            {filterGapsOnly ? 'Viewing Gaps Only' : 'Detected Gaps'} ({allGaps.length}):
          </span>

          <div style={{ display: 'flex', alignItems: 'center', gap: 6, flexWrap: 'wrap' }}>
            {allGaps.map((gap, index) => {
              const isTargeted = targetedGapId === gap.id;
              return (
                <button
                  key={gap.id}
                  type="button"
                  className={`gap-jump-pill ${isTargeted ? 'active' : ''}`}
                  onClick={() => navigateToGap(gap)}
                  title={`Jump to ${gap.breadcrumb}`}
                >
                  <span>Gap {index + 1}:</span>
                  <strong>{gap.shortPath}</strong>
                </button>
              );
            })}
          </div>
        </div>

        <Button
          size="small"
          type={filterGapsOnly ? 'primary' : 'default'}
          danger={filterGapsOnly}
          onClick={handleToggleGapFilter}
          style={{ fontSize: 12, height: 26, borderRadius: 4 }}
        >
          {filterGapsOnly ? 'Show All Items' : 'Filter Gaps Only'}
        </Button>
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
            const colGapsCount = col.items.filter((item) => !item.isCovered || (item.uncoveredCount && item.uncoveredCount > 0)).length;

            return (
              <div className="cascader-column" key={col.levelKey}>
                <div className="cascader-level-header">
                  <div className="cascader-level-title-wrap">
                    <span className="cascader-level-title-text">{col.levelTitle}</span>
                    <span className="cascader-level-stats">
                      Covered: <strong style={{ color: coveredCount === totalCount ? '#e23151' : '#cf1322' }}>{coveredCount}/{totalCount}</strong>
                      {colGapsCount > 0 && (
                        <span style={{ marginLeft: 6, color: '#cf1322', fontWeight: 600 }}>
                          · {colGapsCount} {colGapsCount === 1 ? 'Gap' : 'Gaps'}
                        </span>
                      )}
                    </span>
                  </div>
                </div>

                <div className="cascader-column-list">
                  {col.items.length === 0 ? (
                    <div className="cascader-empty-column">
                      {filterGapsOnly ? 'No gaps in this section' : 'No items found'}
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
                                  title="Uncovered Gap - Click to target"
                                  onClick={(e) => {
                                    e.stopPropagation();
                                    setTargetedGapId(item.id);
                                    col.onSelect(item);
                                  }}
                                >
                                  Gap
                                </span>
                              ) : (
                                <span className="cascader-covered-tag">Covered</span>
                              )
                            ) : (
                              <>
                                {item.uncoveredCount && item.uncoveredCount > 0 ? (
                                  <span
                                    className="cascader-count-pill gap clickable-gap"
                                    title={`Click to navigate to gaps in ${item.name}`}
                                    onClick={(e) => {
                                      e.stopPropagation();
                                      navigateToNodeGap(item);
                                    }}
                                  >
                                    {item.uncoveredCount} {item.uncoveredCount === 1 ? 'Gap' : 'Gaps'}
                                  </span>
                                ) : (
                                  <span className="cascader-covered-tag">Covered</span>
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
      width={1320}
      className="policy-preview-modal"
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
                      title={filterGapsOnly ? 'Active gap filter — click to show all chargers' : 'Click to filter table and jump to uncovered chargers'}
                    >
                      <div style={{ display: 'flex', flexDirection: 'column' }}>
                        <span className="summary-card-title">
                          <FontAwesomeIcon icon={faTriangleExclamation} style={{ color: '#d46b08', marginRight: 6 }} />
                          Not Covered Chargers
                        </span>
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
                      title={filterGapsOnly ? 'Active gap filter — click to show all stations' : 'Click to filter table and jump to uncovered stations'}
                    >
                      <div style={{ display: 'flex', flexDirection: 'column' }}>
                        <span className="summary-card-title">
                          <FontAwesomeIcon icon={faTriangleExclamation} style={{ color: '#d46b08', marginRight: 6 }} />
                          Not Covered Stations
                        </span>
                      </div>
                      <span className="summary-card-count">1 Gap</span>
                    </div>
                  </div>
                )}

                {/* Gap Navigator Bar */}
                {renderGapNavigatorBar()}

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
                <div className="policy-preview-metrics-row">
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
                    title={filterGapsOnly ? 'Active gap filter — click to show all routes' : 'Click to filter table and jump to unassigned routes'}
                  >
                    <div style={{ display: 'flex', flexDirection: 'column' }}>
                      <span className="summary-card-title">
                        <FontAwesomeIcon icon={faTriangleExclamation} style={{ color: '#d46b08', marginRight: 6 }} />
                        Unassigned Routes
                      </span>
                    </div>
                    <span className="summary-card-count">1 Gap</span>
                  </div>
                </div>

                {/* Gap Navigator Bar */}
                {renderGapNavigatorBar()}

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
