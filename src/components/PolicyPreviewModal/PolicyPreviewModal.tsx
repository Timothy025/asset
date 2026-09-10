import React, { useState, useMemo, useEffect } from 'react';
import { Modal, Segmented, Button, Tabs, Select, Input, Tooltip } from 'antd';
import { FontAwesomeIcon } from '@fortawesome/react-fontawesome';
import {
  faTriangleExclamation,
  faSearch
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
}

export interface CascaderLevelNode {
  id: string;
  name: string;
  level: string;
  policyName?: string;
  isCovered: boolean;
  coveredCount: number;
  totalCount: number;
  uncoveredCount: number;
  chargers?: number;
  approver?: string;
  children?: CascaderLevelNode[];
}

const DEFAULT_HIERARCHY_PATH =
  parseHierarchyDisplayPath('India > South > Tamil Nadu') || [
    'country_India',
    'region_South',
    'state_Tamil_Nadu'
  ];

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

// ── Multi-level Cascader Hierarchy Data matching Reference Image ──
const PM_CHARGER_CASCADER_DATA: CascaderLevelNode[] = [
  {
    id: 'country_26Feb',
    name: '26Feb25-T1 India',
    level: 'country',
    policyName: 'First Staging Policy',
    isCovered: true,
    coveredCount: 8,
    totalCount: 8,
    uncoveredCount: 0,
    children: [
      { id: 'r_26f_1', name: 'West Region Hub', level: 'region', policyName: 'First Staging Policy', isCovered: true, coveredCount: 8, totalCount: 8, uncoveredCount: 0 }
    ]
  },
  {
    id: 'country_Austria',
    name: 'Austria',
    level: 'country',
    policyName: 'Country_Level_EBAD_Policy',
    isCovered: true,
    coveredCount: 18,
    totalCount: 18,
    uncoveredCount: 0,
    children: [
      { id: 'r_aut_1', name: 'Vienna Metro', level: 'region', policyName: 'Country_Level_EBAD_Policy', isCovered: true, coveredCount: 18, totalCount: 18, uncoveredCount: 0 }
    ]
  },
  {
    id: 'country_Automation',
    name: 'Automation',
    level: 'country',
    policyName: 'First Staging Policy',
    isCovered: true,
    coveredCount: 12,
    totalCount: 12,
    uncoveredCount: 0,
    children: [
      { id: 'r_auto_1', name: 'Test Cluster Alpha', level: 'region', policyName: 'First Staging Policy', isCovered: true, coveredCount: 12, totalCount: 12, uncoveredCount: 0 }
    ]
  },
  {
    id: 'country_AutomationMobile',
    name: 'Automation Mobile',
    level: 'country',
    policyName: 'First Staging Policy',
    isCovered: true,
    coveredCount: 6,
    totalCount: 6,
    uncoveredCount: 0,
    children: [
      { id: 'r_autom_1', name: 'Mobile Station Lab', level: 'region', policyName: 'First Staging Policy', isCovered: true, coveredCount: 6, totalCount: 6, uncoveredCount: 0 }
    ]
  },
  {
    id: 'country_Canada',
    name: 'CANADA',
    level: 'country',
    policyName: 'Country_Level_EBAD_Policy',
    isCovered: true,
    coveredCount: 14,
    totalCount: 14,
    uncoveredCount: 0,
    children: [
      { id: 'r_can_1', name: 'Ontario Grid', level: 'region', policyName: 'Country_Level_EBAD_Policy', isCovered: true, coveredCount: 14, totalCount: 14, uncoveredCount: 0 }
    ]
  },
  {
    id: 'country_China',
    name: 'CHINA',
    level: 'country',
    policyName: 'Country_Level_DBTF_Policy',
    isCovered: true,
    coveredCount: 20,
    totalCount: 20,
    uncoveredCount: 0,
    children: [
      { id: 'r_chn_1', name: 'Shanghai Fast Network', level: 'region', policyName: 'Country_Level_DBTF_Policy', isCovered: true, coveredCount: 20, totalCount: 20, uncoveredCount: 0 }
    ]
  },
  {
    id: 'country_France',
    name: 'Country France',
    level: 'country',
    policyName: 'First Staging Policy',
    isCovered: true,
    coveredCount: 24,
    totalCount: 24,
    uncoveredCount: 0,
    children: [
      { id: 'r_fra_1', name: 'Paris Île-de-France', level: 'region', policyName: 'First Staging Policy', isCovered: true, coveredCount: 24, totalCount: 24, uncoveredCount: 0 }
    ]
  },
  {
    id: 'country_Demo',
    name: 'Dec 8 demo',
    level: 'country',
    policyName: undefined,
    isCovered: false,
    coveredCount: 0,
    totalCount: 6,
    uncoveredCount: 6,
    children: []
  },
  {
    id: 'country_DevIndia',
    name: 'DEV INDIA',
    level: 'country',
    policyName: 'Central India Fleet Policy',
    isCovered: true,
    coveredCount: 10,
    totalCount: 10,
    uncoveredCount: 0,
    children: [
      { id: 'r_devi_1', name: 'Indore Fleet', level: 'region', policyName: 'Central India Fleet Policy', isCovered: true, coveredCount: 10, totalCount: 10, uncoveredCount: 0 }
    ]
  },
  {
    id: 'country_Europe',
    name: 'EUROPE',
    level: 'country',
    policyName: 'Country_Level_EBAD_Policy',
    isCovered: true,
    coveredCount: 32,
    totalCount: 32,
    uncoveredCount: 0,
    children: [
      { id: 'r_eur_1', name: 'Central Transit Corridor', level: 'region', policyName: 'Country_Level_EBAD_Policy', isCovered: true, coveredCount: 32, totalCount: 32, uncoveredCount: 0 }
    ]
  },
  {
    id: 'country_Germany',
    name: 'Germany',
    level: 'country',
    policyName: 'Country_Level_EBAD_Policy',
    isCovered: true,
    coveredCount: 30,
    totalCount: 30,
    uncoveredCount: 0,
    children: [
      { id: 'r_ger_1', name: 'Bavaria Region', level: 'region', policyName: 'Country_Level_EBAD_Policy', isCovered: true, coveredCount: 30, totalCount: 30, uncoveredCount: 0 }
    ]
  },
  {
    id: 'country_HierarchyTest',
    name: 'Hierarchy create Test',
    level: 'country',
    policyName: undefined,
    isCovered: false,
    coveredCount: 0,
    totalCount: 4,
    uncoveredCount: 4,
    children: []
  },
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
        policyName: 'South Regional Umbrella Policy',
        isCovered: true,
        coveredCount: 34,
        totalCount: 37,
        uncoveredCount: 3,
        children: [
          {
            id: 'state_Tamil_Nadu',
            name: 'Tamil Nadu',
            level: 'state',
            policyName: 'Tamil Nadu State Comprehensive PM',
            isCovered: true,
            coveredCount: 24,
            totalCount: 27,
            uncoveredCount: 3,
            children: [
              {
                id: 'c1',
                name: 'Exicom AC Duo (24)',
                level: 'charger',
                policyName: 'Global default PM Policy',
                isCovered: true,
                coveredCount: 24,
                totalCount: 24,
                uncoveredCount: 0,
                chargers: 24
              },
              {
                id: 'c2',
                name: 'Exicom DC Fast 60kW (18)',
                level: 'charger',
                policyName: 'Exicom — Tamil Nadu AMC',
                isCovered: true,
                coveredCount: 18,
                totalCount: 18,
                uncoveredCount: 0,
                chargers: 18
              },
              {
                id: 'c3',
                name: 'Kempower AC Fleet (15)',
                level: 'charger',
                policyName: 'AC Charger Fleet Maintenance',
                isCovered: true,
                coveredCount: 15,
                totalCount: 15,
                uncoveredCount: 0,
                chargers: 15
              },
              {
                id: 'c4',
                name: 'Kempower DC Supercharge (2)',
                level: 'charger',
                policyName: undefined,
                isCovered: false,
                coveredCount: 0,
                totalCount: 2,
                uncoveredCount: 2,
                chargers: 2
              },
              {
                id: 'c5',
                name: 'Mindra DC Fast 120kW (9)',
                level: 'charger',
                policyName: 'DC Fast Charger General PM',
                isCovered: true,
                coveredCount: 9,
                totalCount: 9,
                uncoveredCount: 0,
                chargers: 9
              },
              {
                id: 'c6',
                name: 'Delta AC Wallbox (1)',
                level: 'charger',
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
            id: 'state_Karnataka',
            name: 'Karnataka',
            level: 'state',
            policyName: 'Karnataka Grid Maintenance',
            isCovered: true,
            coveredCount: 10,
            totalCount: 10,
            uncoveredCount: 0,
            children: [
              { id: 'c7', name: 'Exicom AC Fleet (18)', level: 'charger', policyName: 'Global default PM Policy', isCovered: true, coveredCount: 18, totalCount: 18, uncoveredCount: 0, chargers: 18 },
              { id: 'c8', name: 'ABB High-Power DC (20)', level: 'charger', policyName: 'ABB High-Power DC Routine', isCovered: true, coveredCount: 20, totalCount: 20, uncoveredCount: 0, chargers: 20 }
            ]
          },
          {
            id: 'state_Kerala',
            name: 'Kerala',
            level: 'state',
            policyName: 'Kerala Fleet Routine Check',
            isCovered: true,
            coveredCount: 8,
            totalCount: 8,
            uncoveredCount: 0,
            children: [
              { id: 'c9', name: 'Delta AC Wallbox (14)', level: 'charger', policyName: 'Global default PM Policy', isCovered: true, coveredCount: 14, totalCount: 14, uncoveredCount: 0, chargers: 14 },
              { id: 'c10', name: 'Delta DC Fast (12)', level: 'charger', policyName: 'DC Fast Charger General PM', isCovered: true, coveredCount: 12, totalCount: 12, uncoveredCount: 0, chargers: 12 }
            ]
          }
        ]
      },
      {
        id: 'region_West',
        name: 'West',
        level: 'region',
        policyName: 'Western Grid Routine PM',
        isCovered: true,
        coveredCount: 15,
        totalCount: 15,
        uncoveredCount: 0,
        children: [
          {
            id: 'state_Maharashtra',
            name: 'Maharashtra',
            level: 'state',
            policyName: 'Maharashtra State EV Care',
            isCovered: true,
            coveredCount: 30,
            totalCount: 30,
            uncoveredCount: 0,
            children: [
              { id: 'c11', name: 'ABB Heavy DC 150kW (30)', level: 'charger', policyName: 'Global default PM Policy', isCovered: true, coveredCount: 30, totalCount: 30, uncoveredCount: 0, chargers: 30 },
              { id: 'c12', name: 'Exicom West AMC (20)', level: 'charger', policyName: 'Exicom West AMC Policy', isCovered: true, coveredCount: 20, totalCount: 20, uncoveredCount: 0, chargers: 20 }
            ]
          },
          {
            id: 'state_Goa',
            name: 'Goa',
            level: 'state',
            policyName: 'Goa Coastal Station Routine PM',
            isCovered: true,
            coveredCount: 8,
            totalCount: 8,
            uncoveredCount: 0,
            children: [
              { id: 'c13', name: 'TellusPower DC Fast (10)', level: 'charger', policyName: 'TellusPower DC Maintenance', isCovered: true, coveredCount: 10, totalCount: 10, uncoveredCount: 0, chargers: 10 }
            ]
          }
        ]
      },
      {
        id: 'region_North',
        name: 'North',
        level: 'region',
        policyName: 'North Territory Fleet Maintenance',
        isCovered: true,
        coveredCount: 12,
        totalCount: 12,
        uncoveredCount: 0,
        children: [
          {
            id: 'state_Delhi',
            name: 'Delhi',
            level: 'state',
            policyName: 'Delhi NCR High-Power Routine',
            isCovered: true,
            coveredCount: 22,
            totalCount: 22,
            uncoveredCount: 0,
            children: [
              { id: 'c14', name: 'Delta High-Speed DC (16)', level: 'charger', policyName: 'Delta High-Speed DC Policy', isCovered: true, coveredCount: 16, totalCount: 16, uncoveredCount: 0, chargers: 16 },
              { id: 'c15', name: 'Exicom NCR Fleet (14)', level: 'charger', policyName: 'Exicom NCR Fleet PM', isCovered: true, coveredCount: 14, totalCount: 14, uncoveredCount: 0, chargers: 14 }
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
              { id: 'c16', name: 'Kolkata Central DC (4)', level: 'charger', policyName: undefined, isCovered: false, coveredCount: 0, totalCount: 4, uncoveredCount: 4, chargers: 4 }
            ]
          }
        ]
      }
    ]
  }
];

const PM_STATION_CASCADER_DATA: CascaderLevelNode[] = [
  {
    id: 'country_26Feb',
    name: '26Feb25-T1 India',
    level: 'country',
    policyName: 'First Staging Policy',
    isCovered: true,
    coveredCount: 2,
    totalCount: 2,
    uncoveredCount: 0,
    children: [
      { id: 'st_26f', name: 'West Staging Depot', level: 'station', policyName: 'First Staging Policy', isCovered: true, coveredCount: 2, totalCount: 2, uncoveredCount: 0, chargers: 8 }
    ]
  },
  {
    id: 'country_Austria',
    name: 'Austria',
    level: 'country',
    policyName: 'Country_Level_EBAD_Policy',
    isCovered: true,
    coveredCount: 4,
    totalCount: 4,
    uncoveredCount: 0,
    children: [
      { id: 'st_aut', name: 'Vienna Hauptbahnhof Hub', level: 'station', policyName: 'Country_Level_EBAD_Policy', isCovered: true, coveredCount: 4, totalCount: 4, uncoveredCount: 0, chargers: 18 }
    ]
  },
  {
    id: 'country_France',
    name: 'Country France',
    level: 'country',
    policyName: 'First Staging Policy',
    isCovered: true,
    coveredCount: 6,
    totalCount: 6,
    uncoveredCount: 0,
    children: [
      { id: 'st_fra', name: 'Paris Nord EV Terminal', level: 'station', policyName: 'First Staging Policy', isCovered: true, coveredCount: 6, totalCount: 6, uncoveredCount: 0, chargers: 24 }
    ]
  },
  {
    id: 'country_Germany',
    name: 'Germany',
    level: 'country',
    policyName: 'Country_Level_EBAD_Policy',
    isCovered: true,
    coveredCount: 5,
    totalCount: 5,
    uncoveredCount: 0,
    children: [
      { id: 'st_ger', name: 'Munich Central Superstation', level: 'station', policyName: 'Country_Level_EBAD_Policy', isCovered: true, coveredCount: 5, totalCount: 5, uncoveredCount: 0, chargers: 30 }
    ]
  },
  {
    id: 'country_Canada',
    name: 'CANADA',
    level: 'country',
    policyName: 'Country_Level_EBAD_Policy',
    isCovered: true,
    coveredCount: 3,
    totalCount: 3,
    uncoveredCount: 0,
    children: [
      { id: 'st_can', name: 'Toronto Downtown Fleet', level: 'station', policyName: 'Country_Level_EBAD_Policy', isCovered: true, coveredCount: 3, totalCount: 3, uncoveredCount: 0, chargers: 14 }
    ]
  },
  {
    id: 'country_Demo',
    name: 'Dec 8 demo',
    level: 'country',
    policyName: undefined,
    isCovered: false,
    coveredCount: 0,
    totalCount: 2,
    uncoveredCount: 2,
    children: []
  },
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
        policyName: 'South Regional Station PM',
        isCovered: true,
        coveredCount: 7,
        totalCount: 8,
        uncoveredCount: 1,
        children: [
          {
            id: 'state_Tamil_Nadu',
            name: 'Tamil Nadu',
            level: 'state',
            policyName: 'Tamil Nadu State Comprehensive PM',
            isCovered: true,
            coveredCount: 4,
            totalCount: 5,
            uncoveredCount: 1,
            children: [
              {
                id: 'st_1',
                name: 'Chennai Guindy Central Hub',
                level: 'station',
                policyName: 'Transformer & Switchgear Check',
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
                policyName: 'National Station Master Policy',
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
                policyName: 'AC Charger Fleet Maintenance',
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
                policyName: 'National Station Master Policy',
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
            policyName: 'Karnataka Station PM Routine',
            isCovered: true,
            coveredCount: 3,
            totalCount: 3,
            uncoveredCount: 0,
            children: [
              { id: 'st_6', name: 'Bengaluru MG Road Metro Station', level: 'station', policyName: 'National Station Master Policy', isCovered: true, coveredCount: 14, totalCount: 14, uncoveredCount: 0, chargers: 14 },
              { id: 'st_7', name: 'Whitefield IT Park Bay', level: 'station', policyName: 'National Station Master Policy', isCovered: true, coveredCount: 10, totalCount: 10, uncoveredCount: 0, chargers: 10 },
              { id: 'st_8', name: 'Electronic City Phase 1 Hub', level: 'station', policyName: 'Transformer & Switchgear Check', isCovered: true, coveredCount: 8, totalCount: 8, uncoveredCount: 0, chargers: 8 }
            ]
          }
        ]
      },
      {
        id: 'region_West',
        name: 'West',
        level: 'region',
        policyName: 'Western Station Network PM',
        isCovered: true,
        coveredCount: 4,
        totalCount: 4,
        uncoveredCount: 0,
        children: [
          {
            id: 'state_Maharashtra',
            name: 'Maharashtra',
            level: 'state',
            policyName: 'National Station Master Policy',
            isCovered: true,
            coveredCount: 4,
            totalCount: 4,
            uncoveredCount: 0,
            children: [
              { id: 'st_9', name: 'BKC Business Plaza Station', level: 'station', policyName: 'National Station Master Policy', isCovered: true, coveredCount: 16, totalCount: 16, uncoveredCount: 0, chargers: 16 },
              { id: 'st_10', name: 'Navi Mumbai Expressway Stop', level: 'station', policyName: 'Transformer & Switchgear Check', isCovered: true, coveredCount: 12, totalCount: 12, uncoveredCount: 0, chargers: 12 },
              { id: 'st_11', name: 'Pune Hinjewadi Tech Park', level: 'station', policyName: 'National Station Master Policy', isCovered: true, coveredCount: 10, totalCount: 10, uncoveredCount: 0, chargers: 10 },
              { id: 'st_12', name: 'Thane Highway Fast Hub', level: 'station', policyName: 'National Station Master Policy', isCovered: true, coveredCount: 6, totalCount: 6, uncoveredCount: 0, chargers: 6 }
            ]
          }
        ]
      },
      {
        id: 'region_North',
        name: 'North',
        level: 'region',
        policyName: 'Northern Corridor Station PM',
        isCovered: true,
        coveredCount: 2,
        totalCount: 2,
        uncoveredCount: 0,
        children: [
          {
            id: 'state_Delhi',
            name: 'Delhi',
            level: 'state',
            policyName: 'National Station Master Policy',
            isCovered: true,
            coveredCount: 2,
            totalCount: 2,
            uncoveredCount: 0,
            children: [
              { id: 'st_13', name: 'Connaught Place Underground Bay', level: 'station', policyName: 'National Station Master Policy', isCovered: true, coveredCount: 12, totalCount: 12, uncoveredCount: 0, chargers: 12 },
              { id: 'st_14', name: 'IGI Airport T3 Fast Bay', level: 'station', policyName: 'Transformer & Switchgear Check', isCovered: true, coveredCount: 8, totalCount: 8, uncoveredCount: 0, chargers: 8 }
            ]
          }
        ]
      }
    ]
  }
];

const APPROVER_CASCADER_DATA: CascaderLevelNode[] = [
  {
    id: 'country_26Feb',
    name: '26Feb25-T1 India',
    level: 'country',
    policyName: 'First Staging Policy',
    isCovered: true,
    coveredCount: 1,
    totalCount: 1,
    uncoveredCount: 0,
    children: [
      { id: 'r_26f_ap', name: 'West Routing Route', level: 'region', policyName: 'First Staging Policy', approver: 'Rohit Sharma (Ops)', isCovered: true, coveredCount: 1, totalCount: 1, uncoveredCount: 0 }
    ]
  },
  {
    id: 'country_Austria',
    name: 'Austria',
    level: 'country',
    policyName: 'Country_Level_EBAD_Policy',
    isCovered: true,
    coveredCount: 4,
    totalCount: 4,
    uncoveredCount: 0,
    children: [
      { id: 'ap_aut_1', name: 'Vienna Route Alpha', level: 'region', policyName: 'Country_Level_EBAD_Policy', approver: 'Markus Weber (Lead)', isCovered: true, coveredCount: 4, totalCount: 4, uncoveredCount: 0 }
    ]
  },
  {
    id: 'country_France',
    name: 'Country France',
    level: 'country',
    policyName: 'First Staging Policy',
    isCovered: true,
    coveredCount: 6,
    totalCount: 6,
    uncoveredCount: 0,
    children: [
      { id: 'ap_fra_1', name: 'Paris Nord Territory', level: 'region', policyName: 'First Staging Policy', approver: 'Jean Dupont (Lead)', isCovered: true, coveredCount: 6, totalCount: 6, uncoveredCount: 0 }
    ]
  },
  {
    id: 'country_Germany',
    name: 'Germany',
    level: 'country',
    policyName: 'Country_Level_EBAD_Policy',
    isCovered: true,
    coveredCount: 5,
    totalCount: 5,
    uncoveredCount: 0,
    children: [
      { id: 'ap_ger_1', name: 'Bavaria Central Routing', level: 'region', policyName: 'Country_Level_EBAD_Policy', approver: 'Klaus Schmidt', isCovered: true, coveredCount: 5, totalCount: 5, uncoveredCount: 0 }
    ]
  },
  {
    id: 'country_Demo',
    name: 'Dec 8 demo',
    level: 'country',
    policyName: undefined,
    isCovered: false,
    coveredCount: 0,
    totalCount: 1,
    uncoveredCount: 1,
    children: []
  },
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
        policyName: 'South Zone Regional Approver Matrix',
        isCovered: true,
        coveredCount: 7,
        totalCount: 7,
        uncoveredCount: 0,
        children: [
          {
            id: 'state_Tamil_Nadu',
            name: 'Tamil Nadu',
            level: 'state',
            policyName: 'Tamil Nadu Escalation & Assignment',
            isCovered: true,
            coveredCount: 5,
            totalCount: 5,
            uncoveredCount: 0,
            children: [
              { id: 'ap_1', name: 'Exicom AC Routing', level: 'route', policyName: 'Exicom Field Assignment Policy', approver: 'Karthik Raja (Lead)', isCovered: true, coveredCount: 1, totalCount: 1, uncoveredCount: 0 },
              { id: 'ap_2', name: 'Exicom DC Fast Routing', level: 'route', policyName: 'Exicom Field Assignment Policy', approver: 'Karthik Raja (Lead)', isCovered: true, coveredCount: 1, totalCount: 1, uncoveredCount: 0 },
              { id: 'ap_3', name: 'ABB DC Heavy Routing', level: 'route', policyName: 'ABB Dedicated Technical Escalation', approver: 'Suresh Menon (Specialist)', isCovered: true, coveredCount: 1, totalCount: 1, uncoveredCount: 0 },
              { id: 'ap_4', name: 'Kempower Fleet Routing', level: 'route', policyName: 'Kempower Multi-Hub Team Matrix', approver: 'Ananya Sharma (Senior)', isCovered: true, coveredCount: 1, totalCount: 1, uncoveredCount: 0 },
              { id: 'ap_5', name: 'Delta Wallbox Routing', level: 'route', policyName: 'Delta OEM Direct Escalation', approver: 'Venkatesh Rao (OEM Rep)', isCovered: true, coveredCount: 1, totalCount: 1, uncoveredCount: 0 }
            ]
          },
          {
            id: 'state_Karnataka',
            name: 'Karnataka',
            level: 'state',
            policyName: 'Karnataka Operations Approval Matrix',
            isCovered: true,
            coveredCount: 2,
            totalCount: 2,
            uncoveredCount: 0,
            children: [
              { id: 'ap_6', name: 'ABB Heavy Routing', level: 'route', policyName: 'ABB Dedicated Technical Escalation', approver: 'Raghavendra Joshi', isCovered: true, coveredCount: 1, totalCount: 1, uncoveredCount: 0 },
              { id: 'ap_7', name: 'Exicom AC Routing', level: 'route', policyName: 'Exicom Field Assignment Policy', approver: 'Karthik Raja (Lead)', isCovered: true, coveredCount: 1, totalCount: 1, uncoveredCount: 0 }
            ]
          }
        ]
      },
      {
        id: 'region_West',
        name: 'West',
        level: 'region',
        policyName: 'West Territory Assignee Matrix',
        isCovered: true,
        coveredCount: 4,
        totalCount: 4,
        uncoveredCount: 0,
        children: [
          {
            id: 'state_Maharashtra',
            name: 'Maharashtra',
            level: 'state',
            policyName: 'Maharashtra Regional Dispatch',
            isCovered: true,
            coveredCount: 4,
            totalCount: 4,
            uncoveredCount: 0,
            children: [
              { id: 'ap_8', name: 'Exicom High-Speed Routing', level: 'route', policyName: 'Exicom Field Assignment Policy', approver: 'Amol Deshmukh (Lead)', isCovered: true, coveredCount: 1, totalCount: 1, uncoveredCount: 0 },
              { id: 'ap_9', name: 'ABB DC Heavy Routing', level: 'route', policyName: 'ABB Dedicated Technical Escalation', approver: 'Pooja Kulkarni', isCovered: true, coveredCount: 1, totalCount: 1, uncoveredCount: 0 },
              { id: 'ap_10', name: 'Delta Wallbox Routing', level: 'route', policyName: 'Delta OEM Direct Escalation', approver: 'Sachin Patil', isCovered: true, coveredCount: 1, totalCount: 1, uncoveredCount: 0 },
              { id: 'ap_11', name: 'TellusPower Routing', level: 'route', policyName: 'TellusPower Assignee Workflow', approver: 'Vijay Shinde', isCovered: true, coveredCount: 1, totalCount: 1, uncoveredCount: 0 }
            ]
          }
        ]
      },
      {
        id: 'region_North',
        name: 'North',
        level: 'region',
        policyName: 'North Hub Routing & Dispatch',
        isCovered: true,
        coveredCount: 4,
        totalCount: 4,
        uncoveredCount: 0,
        children: [
          {
            id: 'state_Delhi',
            name: 'Delhi',
            level: 'state',
            policyName: 'Delhi Capital Technical Escalation',
            isCovered: true,
            coveredCount: 3,
            totalCount: 3,
            uncoveredCount: 0,
            children: [
              { id: 'ap_12', name: 'Delta DC Fast Routing', level: 'route', policyName: 'Delta OEM Direct Escalation', approver: 'Rajesh Verma (Lead)', isCovered: true, coveredCount: 1, totalCount: 1, uncoveredCount: 0 },
              { id: 'ap_13', name: 'Exicom NCR Fleet Routing', level: 'route', policyName: 'Exicom Field Assignment Policy', approver: 'Amit Chawla', isCovered: true, coveredCount: 1, totalCount: 1, uncoveredCount: 0 },
              { id: 'ap_14', name: 'TellusPower Routing', level: 'route', policyName: 'TellusPower Assignee Workflow', approver: 'Deepak Malik', isCovered: true, coveredCount: 1, totalCount: 1, uncoveredCount: 0 }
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
              { id: 'ap_15', name: 'Delta East Routing', level: 'route', policyName: undefined, approver: 'Unassigned', isCovered: false, coveredCount: 0, totalCount: 1, uncoveredCount: 1 }
            ]
          }
        ]
      }
    ]
  }
];

const PolicyPreviewModal: React.FC<PolicyPreviewModalProps> = ({
  open,
  onClose,
  activeSubTab = 'preventive-maintenance',
}) => {
  const [selectedView, setSelectedView] = useState<'preventive-maintenance' | 'approver-assignee'>(activeSubTab);
  const [pmLevel, setPmLevel] = useState<'charger' | 'station'>('charger');
  const [filterGapsOnly, setFilterGapsOnly] = useState(false);

  // Progressive Cascader Column selections:
  // Starts with null so initially only the Country column is visible!
  const [selectedCountryId, setSelectedCountryId] = useState<string | null>(null);
  const [selectedRegionId, setSelectedRegionId] = useState<string | null>(null);
  const [selectedStateId, setSelectedStateId] = useState<string | null>(null);

  // Policy filter and search at the Country level rows
  const [countrySearchText, setCountrySearchText] = useState<string>('');
  const [countryPolicyFilter, setCountryPolicyFilter] = useState<string>('ALL');

  // Synchronize when modal is opened
  useEffect(() => {
    if (open) {
      setSelectedView(activeSubTab);
      setSelectedCountryId(null);
      setSelectedRegionId(null);
      setSelectedStateId(null);
      setCountrySearchText('');
      setCountryPolicyFilter('ALL');
    }
  }, [open, activeSubTab]);

  // Reset drilldown selections when switching subtabs or level
  useEffect(() => {
    setSelectedCountryId(null);
    setSelectedRegionId(null);
    setSelectedStateId(null);
  }, [selectedView, pmLevel]);

  // Active Cascader Dataset based on view and level
  const activeCascaderData = useMemo(() => {
    if (selectedView === 'approver-assignee') {
      return APPROVER_CASCADER_DATA;
    }
    return pmLevel === 'charger' ? PM_CHARGER_CASCADER_DATA : PM_STATION_CASCADER_DATA;
  }, [selectedView, pmLevel]);

  // Collect all distinct policies present across all countries in the dataset
  const availableCountryPolicies = useMemo(() => {
    const policySet = new Set<string>();
    activeCascaderData.forEach((countryNode) => {
      getAllPoliciesInNode(countryNode).forEach((p) => policySet.add(p));
    });
    return Array.from(policySet).sort();
  }, [activeCascaderData]);

  // Filter countries according to search query, policy dropdown, and gap toggle
  const filteredCountries = useMemo(() => {
    return activeCascaderData.filter((country) => {
      // 1. Global Gap Toggle
      if (filterGapsOnly) {
        const hasGap = !country.isCovered || (country.uncoveredCount && country.uncoveredCount > 0);
        if (!hasGap) return false;
      }
      // 2. Policy filter at Country row level
      if (countryPolicyFilter === 'UNCOVERED') {
        const hasGap = !country.isCovered || (country.uncoveredCount && country.uncoveredCount > 0);
        if (!hasGap) return false;
      } else if (countryPolicyFilter !== 'ALL') {
        const policies = getAllPoliciesInNode(country);
        if (!policies.includes(countryPolicyFilter)) return false;
      }
      // 3. Search query
      if (countrySearchText.trim()) {
        const q = countrySearchText.toLowerCase();
        const nameMatches = country.name.toLowerCase().includes(q);
        const policyMatches = getAllPoliciesInNode(country).some((p) => p.toLowerCase().includes(q));
        if (!nameMatches && !policyMatches) return false;
      }
      return true;
    });
  }, [activeCascaderData, filterGapsOnly, countryPolicyFilter, countrySearchText]);

  // Progressive Cascader Columns:
  // Starts with Country column; choosing a country shows the next level!
  const cascaderColumns = useMemo(() => {
    const cols: {
      levelTitle: string;
      levelKey: string;
      items: CascaderLevelNode[];
      selectedId: string | null;
      isCountryLevel?: boolean;
      onSelect: (item: CascaderLevelNode) => void;
    }[] = [];

    // ── Column 1: Countries (Always visible) ──
    cols.push({
      levelTitle: 'Countries',
      levelKey: 'col_country',
      items: filteredCountries,
      selectedId: selectedCountryId,
      isCountryLevel: true,
      onSelect: (item: CascaderLevelNode) => {
        setSelectedCountryId(item.id);
        setSelectedRegionId(null);
        setSelectedStateId(null);
      }
    });

    // Find the selected Country node
    const selectedCountryNode = activeCascaderData.find((c) => c.id === selectedCountryId);

    // ── Column 2: Regions / Next Level (Only when country chosen and has children) ──
    if (selectedCountryNode && selectedCountryNode.children && selectedCountryNode.children.length > 0) {
      const regionItems = filterGapsOnly
        ? selectedCountryNode.children.filter((item) => !item.isCovered || (item.uncoveredCount && item.uncoveredCount > 0))
        : selectedCountryNode.children;

      const level2Title = selectedCountryNode.children[0]?.level === 'station' ? 'Stations' : 'Regions';

      cols.push({
        levelTitle: level2Title,
        levelKey: 'col_region',
        items: regionItems,
        selectedId: selectedRegionId,
        onSelect: (item: CascaderLevelNode) => {
          setSelectedRegionId(item.id);
          setSelectedStateId(null);
        }
      });

      // Find selected Region node
      const selectedRegionNode = selectedCountryNode.children.find((r) => r.id === selectedRegionId);

      // ── Column 3: States (Only when region chosen and has children) ──
      if (selectedRegionNode && selectedRegionNode.children && selectedRegionNode.children.length > 0) {
        const stateItems = filterGapsOnly
          ? selectedRegionNode.children.filter((item) => !item.isCovered || (item.uncoveredCount && item.uncoveredCount > 0))
          : selectedRegionNode.children;

        cols.push({
          levelTitle: 'States',
          levelKey: 'col_state',
          items: stateItems,
          selectedId: selectedStateId,
          onSelect: (item: CascaderLevelNode) => {
            setSelectedStateId(item.id);
          }
        });

        // Find selected State node
        const selectedStateNode = selectedRegionNode.children.find((s) => s.id === selectedStateId);

        // ── Column 4: Chargers / Stations / Approver Routing (Only when state chosen) ──
        if (selectedStateNode && selectedStateNode.children && selectedStateNode.children.length > 0) {
          let level4Title = 'Chargers';
          if (selectedView === 'approver-assignee') {
            level4Title = 'Approver Routing';
          } else if (pmLevel === 'station') {
            level4Title = 'Stations';
          }

          const leafItems = filterGapsOnly
            ? selectedStateNode.children.filter((item) => !item.isCovered || (item.uncoveredCount && item.uncoveredCount > 0))
            : selectedStateNode.children;

          cols.push({
            levelTitle: level4Title,
            levelKey: 'col_detail',
            items: leafItems,
            selectedId: null,
            onSelect: () => {}
          });
        }
      }
    }

    return cols;
  }, [
    activeCascaderData,
    filteredCountries,
    selectedCountryId,
    selectedRegionId,
    selectedStateId,
    selectedView,
    pmLevel,
    filterGapsOnly
  ]);

  // Render the Progressive Miller Columns Cascader View
  const renderCascaderView = () => {
    return (
      <div className="cascader-report-wrapper">
        <div className="cascader-report-columns">
          {cascaderColumns.map((col) => {
            const coveredCount = col.items.filter((item) => item.isCovered).length;
            const totalCount = col.items.length;

            return (
              <div className="cascader-column" key={col.levelKey}>
                <div className="cascader-level-header">
                  <div className="cascader-level-title">
                    <span>{col.levelTitle}</span>
                  </div>
                  <div className="cascader-level-stats">
                    Covered: <strong style={{ color: coveredCount === totalCount ? '#e23151' : '#cf1322' }}>{coveredCount}/{totalCount}</strong>
                  </div>
                </div>

                {/* Country level row filter & search bar */}
                {col.isCountryLevel && (
                  <div className="cascader-column-filter">
                    <Input
                      size="small"
                      placeholder="Search country or policy..."
                      prefix={<FontAwesomeIcon icon={faSearch} style={{ color: '#9ca3af', fontSize: 11 }} />}
                      value={countrySearchText}
                      onChange={(e) => setCountrySearchText(e.target.value)}
                      allowClear
                      className="cascader-search-input"
                    />
                    <Select
                      size="small"
                      placeholder="Filter by policy"
                      value={countryPolicyFilter}
                      onChange={(val) => setCountryPolicyFilter(val)}
                      className="cascader-policy-select"
                      options={[
                        { label: `All Policies (${availableCountryPolicies.length})`, value: 'ALL' },
                        { label: '⚠️ Uncovered / No Policy', value: 'UNCOVERED' },
                        ...availableCountryPolicies.map((p) => ({
                          label: p,
                          value: p
                        }))
                      ]}
                    />
                  </div>
                )}

                <div className="cascader-column-list">
                  {col.items.length === 0 ? (
                    <div className="cascader-empty-column">
                      {filterGapsOnly || countryPolicyFilter !== 'ALL' || countrySearchText ? 'No matching items' : 'No items found'}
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
                          </div>

                          <div className="cascader-item-right">
                            {item.approver && (
                              <span className="cascader-approver-text" title={`Approver: ${item.approver}`}>
                                {item.approver}
                              </span>
                            )}

                            {isLeaf ? (
                              item.policyName ? (
                                <span className="policy-applied-pill" title={item.policyName}>
                                  {item.policyName}
                                </span>
                              ) : (
                                <span className="policy-uncovered-pill">
                                  No Policy Applied
                                </span>
                              )
                            ) : (
                              <>
                                {policies.length === 1 ? (
                                  <span className="policy-applied-pill" title={policies[0]}>
                                    {policies[0]}
                                  </span>
                                ) : policies.length > 1 ? (
                                  <Tooltip
                                    title={
                                      <div>
                                        <div style={{ fontWeight: 600, marginBottom: 4 }}>Policies in {item.name}:</div>
                                        <ul style={{ margin: 0, paddingLeft: 16 }}>
                                          {policies.map((p) => (
                                            <li key={p}>{p}</li>
                                          ))}
                                        </ul>
                                      </div>
                                    }
                                  >
                                    <span className="policy-applied-pill" style={{ cursor: 'pointer' }}>
                                      {policies.length} Policies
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
              <span>Select a state to view {pmLevel === 'station' ? 'stations' : selectedView === 'approver-assignee' ? 'routes' : 'chargers'}</span>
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
      width={1180}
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
              {' — '}1 Station (Tech City Hub) and 3 Chargers (Kempower DC Supercharge, Delta AC Wallbox, Kolkata Central DC) have no active policy applied.
            </span>
          </div>
        </div>
        <div style={{ display: 'flex', alignItems: 'center', gap: 8 }}>
          <Button
            size="small"
            type={filterGapsOnly ? 'primary' : 'default'}
            danger={filterGapsOnly}
            onClick={() => setFilterGapsOnly(!filterGapsOnly)}
            style={{ fontSize: 12, height: 26 }}
          >
            {filterGapsOnly ? 'Showing Gaps Only (3)' : 'Filter Gaps Only ⚠️'}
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
                    <div className="policy-preview-stat-card">
                      <span className="summary-card-title">Total Chargers</span>
                      <span className="summary-card-count">52</span>
                    </div>

                    <div className="policy-preview-stat-card">
                      <span className="summary-card-title">Covered Chargers</span>
                      <span className="summary-card-count" style={{ color: '#e23151' }}>49</span>
                    </div>

                    <div className="policy-preview-stat-card gap-stat">
                      <span className="summary-card-title">⚠️ Not Covered Chargers</span>
                      <span className="summary-card-count">3 Gaps</span>
                    </div>

                    <div className="policy-preview-stat-card">
                      <span className="summary-card-title">Active Policies</span>
                      <span className="summary-card-count">12</span>
                    </div>

                    <div className="policy-preview-stat-card health-stat">
                      <span className="summary-card-title">Coverage Health</span>
                      <span className="summary-card-count">94.2%</span>
                    </div>
                  </div>
                ) : (
                  <div className="policy-preview-metrics-row">
                    <div className="policy-preview-stat-card">
                      <span className="summary-card-title">Total Stations</span>
                      <span className="summary-card-count">14</span>
                    </div>

                    <div className="policy-preview-stat-card">
                      <span className="summary-card-title">Covered Stations</span>
                      <span className="summary-card-count" style={{ color: '#e23151' }}>13</span>
                    </div>

                    <div className="policy-preview-stat-card gap-stat">
                      <span className="summary-card-title">⚠️ Not Covered Stations</span>
                      <span className="summary-card-count">1 Gap</span>
                    </div>

                    <div className="policy-preview-stat-card">
                      <span className="summary-card-title">Station Chargers</span>
                      <span className="summary-card-count">128</span>
                    </div>

                    <div className="policy-preview-stat-card health-stat">
                      <span className="summary-card-title">Station Coverage</span>
                      <span className="summary-card-count">92.9%</span>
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
                  <div className="policy-preview-stat-card">
                    <span className="summary-card-title">Total Routing Territories</span>
                    <span className="summary-card-count">16</span>
                  </div>

                  <div className="policy-preview-stat-card">
                    <span className="summary-card-title">Covered Routes</span>
                    <span className="summary-card-count" style={{ color: '#e23151' }}>15</span>
                  </div>

                  <div className="policy-preview-stat-card gap-stat">
                    <span className="summary-card-title">⚠️ Unassigned Routes</span>
                    <span className="summary-card-count">1 Gap</span>
                  </div>

                  <div className="policy-preview-stat-card">
                    <span className="summary-card-title">Approver Policies</span>
                    <span className="summary-card-count">8</span>
                  </div>

                  <div className="policy-preview-stat-card health-stat">
                    <span className="summary-card-title">Routing Health</span>
                    <span className="summary-card-count">93.8%</span>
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
