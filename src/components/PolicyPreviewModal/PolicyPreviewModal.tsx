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

// ── Multi-level Cascader Hierarchy Data matching Reference Image ──
const PM_CHARGER_CASCADER_DATA: CascaderLevelNode[] = [
  {
    id: 'country_India',
    name: 'India',
    level: 'country',
    policyName: 'Global default PM Policy',
    isCovered: true,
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
    id: 'country_Demo',
    name: 'Dec 8 demo',
    level: 'country',
    policyName: undefined,
    isCovered: false,
    coveredCount: 0,
    totalCount: 6,
    uncoveredCount: 6,
    children: []
  }
];

const PM_STATION_CASCADER_DATA: CascaderLevelNode[] = [
  {
    id: 'country_India',
    name: 'India',
    level: 'country',
    policyName: 'National Station Master Policy',
    isCovered: true,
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
                name: 'Coimbatore Airport Fast Charging Station',
                level: 'station',
                policyName: 'Quarterly AC Station General PM',
                isCovered: true,
                coveredCount: 8,
                totalCount: 8,
                uncoveredCount: 0,
                chargers: 8
              },
              {
                id: 'st_3',
                name: 'Madurai Ring Road EV Station',
                level: 'station',
                policyName: 'Annual Station Civil & Safety Audit',
                isCovered: true,
                coveredCount: 6,
                totalCount: 6,
                uncoveredCount: 0,
                chargers: 6
              },
              {
                id: 'st_4',
                name: 'Salem Bypass Express Charging',
                level: 'station',
                policyName: 'Transformer & Switchgear Check',
                isCovered: true,
                coveredCount: 10,
                totalCount: 10,
                uncoveredCount: 0,
                chargers: 10
              },
              {
                id: 'st_5',
                name: 'Tech City Hub - Hosur Road',
                level: 'station',
                policyName: undefined,
                isCovered: false,
                coveredCount: 0,
                totalCount: 4,
                uncoveredCount: 4,
                chargers: 4
              }
            ]
          },
          {
            id: 'state_Karnataka',
            name: 'Karnataka',
            level: 'state',
            policyName: 'Karnataka Grid Maintenance',
            isCovered: true,
            coveredCount: 2,
            totalCount: 2,
            uncoveredCount: 0,
            children: [
              { id: 'st_6', name: 'Bengaluru Electronic City Hub', level: 'station', policyName: 'Transformer & Switchgear Check', isCovered: true, coveredCount: 16, totalCount: 16, uncoveredCount: 0, chargers: 16 },
              { id: 'st_7', name: 'Mysuru Ring Road Station', level: 'station', policyName: 'Quarterly AC Station General PM', isCovered: true, coveredCount: 8, totalCount: 8, uncoveredCount: 0, chargers: 8 }
            ]
          },
          {
            id: 'state_Kerala',
            name: 'Kerala',
            level: 'state',
            policyName: 'Kerala Fleet Routine Check',
            isCovered: true,
            coveredCount: 2,
            totalCount: 2,
            uncoveredCount: 0,
            children: [
              { id: 'st_8', name: 'Kochi Marine Drive EV Plaza', level: 'station', policyName: 'Quarterly AC Station General PM', isCovered: true, coveredCount: 10, totalCount: 10, uncoveredCount: 0, chargers: 10 },
              { id: 'st_9', name: 'Thiruvananthapuram Central Hub', level: 'station', policyName: 'Transformer & Switchgear Check', isCovered: true, coveredCount: 6, totalCount: 6, uncoveredCount: 0, chargers: 6 }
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
        coveredCount: 4,
        totalCount: 4,
        uncoveredCount: 0,
        children: [
          {
            id: 'state_Maharashtra',
            name: 'Maharashtra',
            level: 'state',
            policyName: 'Maharashtra State EV Care',
            isCovered: true,
            coveredCount: 2,
            totalCount: 2,
            uncoveredCount: 0,
            children: [
              { id: 'st_10', name: 'Mumbai BKC Fast Hub', level: 'station', policyName: 'Transformer & Switchgear Check', isCovered: true, coveredCount: 24, totalCount: 24, uncoveredCount: 0, chargers: 24 },
              { id: 'st_11', name: 'Pune Hinjewadi Tech Park', level: 'station', policyName: 'Quarterly AC Station General PM', isCovered: true, coveredCount: 14, totalCount: 14, uncoveredCount: 0, chargers: 14 }
            ]
          },
          {
            id: 'state_Goa',
            name: 'Goa',
            level: 'state',
            policyName: 'Goa Coastal Station Routine PM',
            isCovered: true,
            coveredCount: 2,
            totalCount: 2,
            uncoveredCount: 0,
            children: [
              { id: 'st_12', name: 'Panaji Coastal Express Station', level: 'station', policyName: 'Quarterly AC Station General PM', isCovered: true, coveredCount: 8, totalCount: 8, uncoveredCount: 0, chargers: 8 },
              { id: 'st_13', name: 'Margao Transit EV Plaza', level: 'station', policyName: 'Transformer & Switchgear Check', isCovered: true, coveredCount: 6, totalCount: 6, uncoveredCount: 0, chargers: 6 }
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
        coveredCount: 2,
        totalCount: 2,
        uncoveredCount: 0,
        children: [
          {
            id: 'state_Delhi',
            name: 'Delhi',
            level: 'state',
            policyName: 'Delhi NCR High-Power Routine',
            isCovered: true,
            coveredCount: 2,
            totalCount: 2,
            uncoveredCount: 0,
            children: [
              { id: 'st_14', name: 'Delhi Connaught Place Fast Hub', level: 'station', policyName: 'Transformer & Switchgear Check', isCovered: true, coveredCount: 18, totalCount: 18, uncoveredCount: 0, chargers: 18 },
              { id: 'st_15', name: 'Aerocity Express Charging Station', level: 'station', policyName: 'Quarterly AC Station General PM', isCovered: true, coveredCount: 12, totalCount: 12, uncoveredCount: 0, chargers: 12 }
            ]
          }
        ]
      }
    ]
  },
  {
    id: 'country_Austria',
    name: 'Austria',
    level: 'country',
    policyName: 'Country_Level_EBAD_Policy',
    isCovered: true,
    coveredCount: 6,
    totalCount: 6,
    uncoveredCount: 0
  },
  {
    id: 'country_France',
    name: 'Country France',
    level: 'country',
    policyName: 'First Staging Policy',
    isCovered: true,
    coveredCount: 8,
    totalCount: 8,
    uncoveredCount: 0
  }
];

const APPROVER_CASCADER_DATA: CascaderLevelNode[] = [
  {
    id: 'country_India',
    name: 'India',
    level: 'country',
    policyName: 'National Master Approver Policy',
    isCovered: true,
    coveredCount: 15,
    totalCount: 16,
    uncoveredCount: 1,
    children: [
      {
        id: 'region_South',
        name: 'South',
        level: 'region',
        policyName: 'South Regional Sign-off Policy',
        isCovered: true,
        coveredCount: 7,
        totalCount: 7,
        uncoveredCount: 0,
        children: [
          {
            id: 'state_Tamil_Nadu',
            name: 'Tamil Nadu',
            level: 'state',
            policyName: 'Tamil Nadu Operations Approver Policy',
            isCovered: true,
            coveredCount: 3,
            totalCount: 3,
            uncoveredCount: 0,
            children: [
              { id: 'ap_1', name: 'Exicom Fleet Routing', level: 'route', policyName: 'Tamil Nadu AC Approver Policy', approver: 'M. Rivera', isCovered: true, coveredCount: 1, totalCount: 1, uncoveredCount: 0 },
              { id: 'ap_2', name: 'Kempower Fleet Routing', level: 'route', policyName: 'DC Fast Charger Approver Workflow', approver: 'Andrea Meuschke', isCovered: true, coveredCount: 1, totalCount: 1, uncoveredCount: 0 },
              { id: 'ap_3', name: 'Mindra Fast Routing', level: 'route', policyName: 'DC Fast Charger Approver Workflow', approver: 'Alex Thompson', isCovered: true, coveredCount: 1, totalCount: 1, uncoveredCount: 0 }
            ]
          },
          {
            id: 'state_Karnataka',
            name: 'Karnataka',
            level: 'state',
            policyName: 'Karnataka Regional Approver Policy',
            isCovered: true,
            coveredCount: 2,
            totalCount: 2,
            uncoveredCount: 0,
            children: [
              { id: 'ap_4', name: 'Exicom South Routing', level: 'route', policyName: 'Exicom OEM Fast Track Approvals', approver: 'J. Carter', isCovered: true, coveredCount: 1, totalCount: 1, uncoveredCount: 0 },
              { id: 'ap_5', name: 'ABB High-Power Routing', level: 'route', policyName: 'ABB High-Power Sign-off Policy', approver: 'David Wilson', isCovered: true, coveredCount: 1, totalCount: 1, uncoveredCount: 0 }
            ]
          },
          {
            id: 'state_Kerala',
            name: 'Kerala',
            level: 'state',
            policyName: 'Kerala State Approver Policy',
            isCovered: true,
            coveredCount: 2,
            totalCount: 2,
            uncoveredCount: 0,
            children: [
              { id: 'ap_6', name: 'Delta Kerala Routing', level: 'route', policyName: 'Kerala State Approver Policy', approver: 'Lisa Rodriguez', isCovered: true, coveredCount: 1, totalCount: 1, uncoveredCount: 0 },
              { id: 'ap_7', name: 'Exicom Kerala Routing', level: 'route', policyName: 'Exicom OEM Fast Track Approvals', approver: 'Lisa Rodriguez', isCovered: true, coveredCount: 1, totalCount: 1, uncoveredCount: 0 }
            ]
          }
        ]
      },
      {
        id: 'region_West',
        name: 'West',
        level: 'region',
        policyName: 'Western Territory Approver Routing',
        isCovered: true,
        coveredCount: 4,
        totalCount: 4,
        uncoveredCount: 0,
        children: [
          {
            id: 'state_Maharashtra',
            name: 'Maharashtra',
            level: 'state',
            policyName: 'Maharashtra Hub Approver Policy',
            isCovered: true,
            coveredCount: 2,
            totalCount: 2,
            uncoveredCount: 0,
            children: [
              { id: 'ap_8', name: 'ABB Maharashtra Fleet', level: 'route', policyName: 'ABB High-Power Sign-off Policy', approver: 'J. Carter', isCovered: true, coveredCount: 1, totalCount: 1, uncoveredCount: 0 },
              { id: 'ap_9', name: 'Delta West Network', level: 'route', policyName: 'DC Fast Charger Approver Workflow', approver: 'Sarah Johnson', isCovered: true, coveredCount: 1, totalCount: 1, uncoveredCount: 0 }
            ]
          },
          {
            id: 'state_Goa',
            name: 'Goa',
            level: 'state',
            policyName: 'Goa Coastal Station Approver Policy',
            isCovered: true,
            coveredCount: 2,
            totalCount: 2,
            uncoveredCount: 0,
            children: [
              { id: 'ap_10', name: 'ABB Coastal Stations', level: 'route', policyName: 'Goa Coastal Station Approver Policy', approver: 'Emma Davis', isCovered: true, coveredCount: 1, totalCount: 1, uncoveredCount: 0 },
              { id: 'ap_11', name: 'TellusPower Goa Fleet', level: 'route', policyName: 'DC Fast Charger Approver Workflow', approver: 'Emma Davis', isCovered: true, coveredCount: 1, totalCount: 1, uncoveredCount: 0 }
            ]
          }
        ]
      },
      {
        id: 'region_North',
        name: 'North',
        level: 'region',
        policyName: 'Northern Territory Sign-off Workflow',
        isCovered: true,
        coveredCount: 3,
        totalCount: 3,
        uncoveredCount: 0,
        children: [
          {
            id: 'state_Delhi',
            name: 'Delhi',
            level: 'state',
            policyName: 'Delhi NCR Territory Approver Policy',
            isCovered: true,
            coveredCount: 3,
            totalCount: 3,
            uncoveredCount: 0,
            children: [
              { id: 'ap_12', name: 'ABB Delhi High-Power', level: 'route', policyName: 'ABB High-Power Sign-off Policy', approver: 'David Wilson', isCovered: true, coveredCount: 1, totalCount: 1, uncoveredCount: 0 },
              { id: 'ap_13', name: 'Delta Delhi Fast Hub', level: 'route', policyName: 'DC Fast Charger Approver Workflow', approver: 'Dr. Michael Chang', isCovered: true, coveredCount: 1, totalCount: 1, uncoveredCount: 0 },
              { id: 'ap_14', name: 'Exicom NCR Routing', level: 'route', policyName: 'Exicom OEM Fast Track Approvals', approver: 'Nurse Sarah Park', isCovered: true, coveredCount: 1, totalCount: 1, uncoveredCount: 0 }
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
  },
  {
    id: 'country_Austria',
    name: 'Austria',
    level: 'country',
    policyName: 'Country_Level_EBAD_Policy',
    isCovered: true,
    coveredCount: 4,
    totalCount: 4,
    uncoveredCount: 0
  },
  {
    id: 'country_France',
    name: 'Country France',
    level: 'country',
    policyName: 'First Staging Policy',
    isCovered: true,
    coveredCount: 6,
    totalCount: 6,
    uncoveredCount: 0
  }
];

// Baseline coverage datasets per hierarchy with realistic descriptive policy names
const PM_COVERAGE_BY_HIERARCHY: Record<string, Omit<PmOemCoverage, 'key'>[]> = {
  'India > South > Tamil Nadu': [
    { oem: 'Exicom', acPolicy: 'Global default PM Policy', acChargers: 24, dcPolicy: 'Exicom — Tamil Nadu AMC', dcChargers: 18 },
    { oem: 'Kempower', acPolicy: 'AC Charger Fleet Maintenance', acChargers: 15, dcPolicy: undefined, dcChargers: 2 },
    { oem: 'Mindra', acPolicy: 'Global default PM Policy', acChargers: 12, dcPolicy: 'DC Fast Charger General PM', dcChargers: 9 },
    { oem: 'Delta', acPolicy: undefined, acChargers: 1, dcPolicy: 'Delta High-Speed DC Policy', dcChargers: 8 },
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
    { oem: 'Kempower', acPolicy: 'AC Charger Fleet Maintenance', acChargers: 25, dcPolicy: undefined, dcChargers: 2 },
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
    { station: 'Tech City Hub - Hosur Road', policy: '', chargers: 4, isCovered: false },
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
    { station: 'Tech City Hub - Hosur Road', policy: '', chargers: 4, isCovered: false },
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
    { oem: 'Delta', acPolicy: '', acChargers: 1, dcPolicy: 'DC Fast Charger Approver Workflow', dcChargers: 8, approver: 'Unassigned', isCovered: false }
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
  const [viewMode, setViewMode] = useState<'cascader' | 'table'>('cascader');
  const [filterGapsOnly, setFilterGapsOnly] = useState(false);
  const [selectedHierarchyPath, setSelectedHierarchyPath] = useState<string[]>(DEFAULT_HIERARCHY_PATH);

  // Cascader Column selections
  const [selectedCountry, setSelectedCountry] = useState<string>('India');
  const [selectedRegion, setSelectedRegion] = useState<string>('South');
  const [selectedState, setSelectedState] = useState<string>('Tamil Nadu');

  // Synchronize with parent active tab when modal is opened
  useEffect(() => {
    if (open) {
      setSelectedView(activeSubTab);
      setSelectedHierarchyPath(DEFAULT_HIERARCHY_PATH);
      setSelectedCountry('India');
      setSelectedRegion('South');
      setSelectedState('Tamil Nadu');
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
    const uncoveredStations = totalStations - coveredStations;
    const totalChargers = pmStationRows.reduce((acc, r) => acc + r.chargers, 0);
    const healthRate = totalStations > 0 ? ((coveredStations / totalStations) * 100).toFixed(1) : '100.0';
    return {
      totalStations,
      coveredStations,
      uncoveredStations,
      totalChargers,
      healthRate,
      allCovered: uncoveredStations === 0
    };
  }, [pmStationRows]);

  // Preventive Maintenance Summary Stats (Charger Level)
  const pmTotals = useMemo(() => {
    let totalAcPolicies = 0;
    let totalAcChargers = 0;
    let totalDcPolicies = 0;
    let totalDcChargers = 0;
    let coveredSlots = 0;
    let coveredChargers = 0;
    const totalSlots = pmCoverageRows.length * 2;

    pmCoverageRows.forEach((row) => {
      if (row.acPolicy) {
        totalAcPolicies += 1;
        coveredSlots += 1;
        coveredChargers += row.acChargers;
      }
      totalAcChargers += row.acChargers;

      if (row.dcPolicy) {
        totalDcPolicies += 1;
        coveredSlots += 1;
        coveredChargers += row.dcChargers;
      }
      totalDcChargers += row.dcChargers;
    });

    const totalChargers = totalAcChargers + totalDcChargers;
    const uncoveredChargers = totalChargers - coveredChargers;
    const gapCount = totalSlots - coveredSlots;
    const healthRate = totalChargers > 0 ? ((coveredChargers / totalChargers) * 100).toFixed(1) : '100.0';

    return {
      totalAcPolicies,
      totalAcChargers,
      totalDcPolicies,
      totalDcChargers,
      totalChargers,
      coveredChargers,
      uncoveredChargers,
      coveredSlots,
      totalSlots,
      gapCount,
      healthRate,
      hasGap: gapCount > 0
    };
  }, [pmCoverageRows]);

  // Approver and Assignee coverage rows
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

  // Approver Totals
  const approverTotals = useMemo(() => {
    const totalPolicies = new Set(approverRows.map((r) => r.policy)).size;
    const totalRoutes = approverChargerRows.length;
    const coveredRoutes = approverChargerRows.filter((r) => r.isCovered).length;
    const uncoveredRoutes = totalRoutes - coveredRoutes;
    const healthRate = totalRoutes > 0 ? ((coveredRoutes / totalRoutes) * 100).toFixed(1) : '100.0';
    return {
      totalPolicies,
      totalRoutes,
      coveredRoutes,
      uncoveredRoutes,
      healthRate,
      allCovered: uncoveredRoutes === 0
    };
  }, [approverRows, approverChargerRows]);

  // Find unlinked gaps for top banner
  const gapDescriptions = useMemo(() => {
    const gaps: string[] = [];
    pmCoverageRows.forEach((r) => {
      if (!r.acPolicy) {
        gaps.push(`${r.oem} (AC)`);
      }
      if (!r.dcPolicy) {
        gaps.push(`${r.oem} (DC)`);
      }
    });
    return gaps;
  }, [pmCoverageRows]);

  // Active Cascader Dataset based on view and level
  const activeCascaderData = useMemo(() => {
    if (selectedView === 'approver-assignee') {
      return APPROVER_CASCADER_DATA;
    }
    return pmLevel === 'charger' ? PM_CHARGER_CASCADER_DATA : PM_STATION_CASCADER_DATA;
  }, [selectedView, pmLevel]);

  // Columns for Cascader
  const cascaderColumns = useMemo(() => {
    const level1Items = activeCascaderData;
    const currentCountryNode = level1Items.find((c) => c.name === selectedCountry) || level1Items[0];
    const level2Items = currentCountryNode?.children || [];

    const currentRegionNode = level2Items.find((r) => r.name === selectedRegion) || level2Items[0];
    const level3Items = currentRegionNode?.children || [];

    const currentStateNode = level3Items.find((s) => s.name === selectedState) || level3Items[0];
    const level4Items = currentStateNode?.children || [];

    let level4Title = 'Level 4 : Chargers';
    if (selectedView === 'approver-assignee') {
      level4Title = 'Level 4 : Approver Routing';
    } else if (pmLevel === 'station') {
      level4Title = 'Level 4 : Stations';
    }

    return [
      {
        levelTitle: 'Level 1 : Countries',
        levelKey: 'col_country',
        items: level1Items,
        selectedId: currentCountryNode?.id,
        onSelect: (item: CascaderLevelNode) => {
          setSelectedCountry(item.name);
          if (item.children && item.children.length > 0) {
            setSelectedRegion(item.children[0].name);
            if (item.children[0].children && item.children[0].children.length > 0) {
              setSelectedState(item.children[0].children[0].name);
            }
          }
        }
      },
      {
        levelTitle: 'Level 2 : Regions',
        levelKey: 'col_region',
        items: level2Items,
        selectedId: currentRegionNode?.id,
        onSelect: (item: CascaderLevelNode) => {
          setSelectedRegion(item.name);
          if (item.children && item.children.length > 0) {
            setSelectedState(item.children[0].name);
          }
        }
      },
      {
        levelTitle: 'Level 3 : States',
        levelKey: 'col_state',
        items: level3Items,
        selectedId: currentStateNode?.id,
        onSelect: (item: CascaderLevelNode) => {
          setSelectedState(item.name);
        }
      },
      {
        levelTitle: level4Title,
        levelKey: 'col_detail',
        items: level4Items,
        selectedId: '',
        onSelect: () => {}
      }
    ];
  }, [activeCascaderData, selectedCountry, selectedRegion, selectedState, selectedView, pmLevel]);

  // Ant Design Table Columns for Preventive Maintenance (Charger Level)
  const pmColumns: ColumnsType<PmOemCoverage> = useMemo(() => [
    {
      title: 'OEM \ Charger Type',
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
            <div className="policy-preview-cell-policy">
              {isCovered ? (
                <span className="policy-applied-pill" style={{ maxWidth: 180 }}>{record.acPolicy}</span>
              ) : (
                <span className="policy-uncovered-pill">No Policy Applied</span>
              )}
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
            <div className="policy-preview-cell-policy">
              {isCovered ? (
                <span className="policy-applied-pill" style={{ maxWidth: 180 }}>{record.dcPolicy}</span>
              ) : (
                <span className="policy-uncovered-pill">No Policy Applied</span>
              )}
            </div>
            <div className="policy-preview-cell-count">
              {record.dcChargers} Chargers
            </div>
          </div>
        );
      }
    },
    {
      title: 'Status',
      key: 'total',
      width: '25%',
      render: (_, record) => {
        const isCovered = !!record.acPolicy && !!record.dcPolicy;
        const oemTotal = record.acChargers + record.dcChargers;
        return (
          <div className="policy-preview-cell-content">
            <div>
              <span className={`policy-status-chip ${isCovered ? 'covered' : 'gap'}`}>
                {isCovered ? 'Covered' : 'Gap Detected'}
              </span>
            </div>
            <div className="policy-preview-cell-count">
              {oemTotal} Total Chargers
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
      render: (policy: string, record) => (
        record.isCovered && policy ? (
          <span className="policy-applied-pill" style={{ maxWidth: 220 }}>{policy}</span>
        ) : (
          <span className="policy-uncovered-pill">No Policy Applied</span>
        )
      )
    },
    {
      title: 'Chargers at Station',
      dataIndex: 'chargers',
      key: 'chargers',
      width: '15%',
      render: (chargers: number) => <span style={{ color: '#111827' }}>{chargers} Chargers</span>
    },
    {
      title: 'Status',
      key: 'status',
      width: '15%',
      render: (_, record) => (
        <span className={`policy-status-chip ${record.isCovered ? 'covered' : 'gap'}`}>
          {record.isCovered ? 'Covered' : 'Not Covered'}
        </span>
      )
    }
  ], []);

  // Columns for Approver View
  const approverColumns: ColumnsType<ApproverHierarchyCoverage> = useMemo(() => [
    {
      title: 'Hierarchy Node',
      dataIndex: 'hierarchy',
      key: 'hierarchy',
      width: '40%',
      render: (hierarchy: string) => <span className="policy-preview-oem-name">{hierarchy}</span>
    },
    {
      title: 'Assigned Approver Policy',
      dataIndex: 'policy',
      key: 'policy',
      width: '40%',
      render: (policy: string, record) => (
        record.isCovered && policy ? (
          <span className="policy-applied-pill" style={{ maxWidth: 240 }}>{policy}</span>
        ) : (
          <span className="policy-uncovered-pill">No Policy Applied</span>
        )
      )
    },
    {
      title: 'Stations Covered',
      dataIndex: 'stationsCovered',
      key: 'stationsCovered',
      width: '20%',
      render: (count: number) => <span>{count} Stations</span>
    }
  ], []);

  // Columns for Approver Charger Level View
  const approverChargerColumns: ColumnsType<ApproverChargerCoverage> = useMemo(() => [
    {
      title: 'OEM',
      dataIndex: 'oem',
      key: 'oem',
      width: '20%',
      render: (oem: string) => <span className="policy-preview-oem-name">{oem}</span>
    },
    {
      title: 'AC Approver Policy',
      dataIndex: 'acPolicy',
      key: 'acPolicy',
      width: '25%',
      render: (policy: string) => (
        policy ? (
          <span className="policy-applied-pill" style={{ maxWidth: 160 }}>{policy}</span>
        ) : (
          <span className="policy-uncovered-pill">Unassigned</span>
        )
      )
    },
    {
      title: 'DC Approver Policy',
      dataIndex: 'dcPolicy',
      key: 'dcPolicy',
      width: '25%',
      render: (policy: string) => (
        policy ? (
          <span className="policy-applied-pill" style={{ maxWidth: 160 }}>{policy}</span>
        ) : (
          <span className="policy-uncovered-pill">Unassigned</span>
        )
      )
    },
    {
      title: 'Assigned Approver',
      dataIndex: 'approver',
      key: 'approver',
      width: '20%',
      render: (approver: string) => <span style={{ fontWeight: 500 }}>{approver}</span>
    },
    {
      title: 'Status',
      key: 'status',
      width: '10%',
      render: (_, record) => (
        <span className={`policy-status-chip ${record.isCovered ? 'covered' : 'gap'}`}>
          {record.isCovered ? 'Covered' : 'Gap'}
        </span>
      )
    }
  ], []);

  // Render the Miller Columns Cascader View matching user reference screenshot
  const renderCascaderView = () => {
    return (
      <div className="cascader-report-wrapper">
        <div className="cascader-report-columns">
          {cascaderColumns.map((col) => {
            const displayedItems = filterGapsOnly
              ? col.items.filter((item) => !item.isCovered || (item.uncoveredCount && item.uncoveredCount > 0))
              : col.items;
            const coveredCount = col.items.filter((item) => item.isCovered).length;
            const totalCount = col.items.length;

            return (
              <div className="cascader-column" key={col.levelKey}>
                <div className="cascader-level-header">
                  <div className="cascader-level-title">
                    <span>{col.levelTitle}</span>
                  </div>
                  <div className="cascader-level-stats">
                    Covered: <strong style={{ color: coveredCount === totalCount ? '#389e0d' : '#cf1322' }}>{coveredCount}/{totalCount}</strong>
                  </div>
                </div>

                <div className="cascader-column-list">
                  {displayedItems.length === 0 ? (
                    <div className="cascader-empty-column">
                      {filterGapsOnly ? 'No gaps at this level' : 'No items found'}
                    </div>
                  ) : (
                    displayedItems.map((item) => {
                      const isSelected = item.id === col.selectedId;
                      const hasGap = !item.isCovered || (item.uncoveredCount && item.uncoveredCount > 0);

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
                            <div className="cascader-item-sub">
                              {item.totalCount > 0 ? (
                                <>
                                  <span className="sub-covered">{item.coveredCount}/{item.totalCount} covered</span>
                                  {item.uncoveredCount > 0 && (
                                    <span className="sub-uncovered">• {item.uncoveredCount} gap{item.uncoveredCount > 1 ? 's' : ''}</span>
                                  )}
                                </>
                              ) : item.approver ? (
                                <span>Approver: <strong>{item.approver}</strong></span>
                              ) : item.chargers ? (
                                <span>{item.chargers} Chargers</span>
                              ) : null}
                            </div>
                          </div>

                          <div className="cascader-item-right">
                            {item.isCovered && item.policyName ? (
                              <span className="policy-applied-pill" title={item.policyName}>
                                {item.policyName}
                              </span>
                            ) : (
                              <span className="policy-uncovered-pill">
                                No Policy Applied
                              </span>
                            )}
                            {item.children && item.children.length > 0 && (
                              <span className="cascader-chevron">›</span>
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
        </div>
      </div>
    );
  };

  return (
    <Modal
      className="policy-preview-modal"
      title="Policy Coverage Report"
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
      width={1220}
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

      {/* Prominent Coverage Gap Warning Banner at top of Modal */}
      <div className="policy-coverage-top-warning">
        <div style={{ display: 'flex', alignItems: 'center', gap: 12 }}>
          <FontAwesomeIcon icon={faTriangleExclamation} style={{ color: '#d46b08', fontSize: 20 }} />
          <div>
            <div className="warning-title">Coverage Gap Warning</div>
            <div className="warning-desc">
              <strong>1 Station</strong> (Tech City Hub - Hosur Road) and{' '}
              <strong>2 Charger Models</strong> (Kempower DC Supercharge [2 chargers], Delta AC Wallbox [1 charger]) are currently not covered under any active policy.
            </div>
          </div>
        </div>
        <div style={{ display: 'flex', gap: 8, alignItems: 'center' }}>
          <Button
            size="small"
            type={filterGapsOnly ? 'primary' : 'default'}
            danger={filterGapsOnly}
            onClick={() => setFilterGapsOnly(!filterGapsOnly)}
            style={{ borderRadius: 4, fontWeight: 500 }}
          >
            {filterGapsOnly ? 'Show All Items' : 'Filter Gaps Only ⚠️'}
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
                {/* Level Switcher placed BELOW tabs for Preventive Maintenance */}
                <div className="pm-level-subbar">
                  <div style={{ display: 'flex', alignItems: 'center', gap: 10 }}>
                    <span style={{ fontSize: 12, fontWeight: 600, color: '#4b5563' }}>Level:</span>
                    <Segmented
                      size="small"
                      value={pmLevel}
                      onChange={(val) => setPmLevel(val as 'charger' | 'station')}
                      options={[
                        { label: 'Charger Level', value: 'charger' },
                        { label: 'Station Level', value: 'station' }
                      ]}
                    />
                  </div>
                  <div style={{ display: 'flex', alignItems: 'center', gap: 8 }}>
                    <span style={{ fontSize: 12, fontWeight: 500, color: '#6b7280' }}>View:</span>
                    <Segmented
                      size="small"
                      value={viewMode}
                      onChange={(val) => setViewMode(val as 'cascader' | 'table')}
                      options={[
                        { label: 'Cascader Hierarchy', value: 'cascader' },
                        { label: 'Table Summary', value: 'table' }
                      ]}
                    />
                  </div>
                </div>

                {/* Top Summary Metric Cards focusing on Uncovered Metrics */}
                {pmLevel === 'charger' ? (
                  <div className="policy-preview-metrics-row">
                    <div className="policy-preview-stat-card">
                      <span className="summary-card-title">Total Chargers</span>
                      <span className="summary-card-count">{pmTotals.totalChargers}</span>
                    </div>

                    <div className="policy-preview-stat-card">
                      <span className="summary-card-title">Covered Chargers</span>
                      <span className="summary-card-count" style={{ color: '#389e0d' }}>{pmTotals.coveredChargers}</span>
                    </div>

                    <div className="policy-preview-stat-card gap-stat">
                      <span className="summary-card-title">⚠️ Not Covered Chargers</span>
                      <span className="summary-card-count">{pmTotals.uncoveredChargers} Gaps</span>
                    </div>

                    <div className="policy-preview-stat-card">
                      <span className="summary-card-title">Active PM Policies</span>
                      <span className="summary-card-count">{pmTotals.totalAcPolicies + pmTotals.totalDcPolicies}</span>
                    </div>

                    <div className="policy-preview-stat-card health-stat">
                      <span className="summary-card-title">Coverage Health</span>
                      <span className="summary-card-count">{pmTotals.healthRate}%</span>
                    </div>
                  </div>
                ) : (
                  <div className="policy-preview-metrics-row">
                    <div className="policy-preview-stat-card">
                      <span className="summary-card-title">Total Stations</span>
                      <span className="summary-card-count">{pmStationTotals.totalStations}</span>
                    </div>

                    <div className="policy-preview-stat-card">
                      <span className="summary-card-title">Covered Stations</span>
                      <span className="summary-card-count" style={{ color: '#389e0d' }}>{pmStationTotals.coveredStations}</span>
                    </div>

                    <div className="policy-preview-stat-card gap-stat">
                      <span className="summary-card-title">⚠️ Not Covered Stations</span>
                      <span className="summary-card-count">{pmStationTotals.uncoveredStations} Gap</span>
                    </div>

                    <div className="policy-preview-stat-card">
                      <span className="summary-card-title">Station Chargers</span>
                      <span className="summary-card-count">{pmStationTotals.totalChargers}</span>
                    </div>

                    <div className="policy-preview-stat-card health-stat">
                      <span className="summary-card-title">Station Coverage</span>
                      <span className="summary-card-count">{pmStationTotals.healthRate}%</span>
                    </div>
                  </div>
                )}

                {/* Main Content: Cascader View vs Table View */}
                {viewMode === 'cascader' ? (
                  renderCascaderView()
                ) : (
                  <>
                    {pmLevel === 'charger' ? (
                      <Table
                        className="policy-preview-antd-table"
                        columns={pmColumns}
                        dataSource={pmCoverageRows}
                        pagination={false}
                        bordered={false}
                        size="small"
                        summary={() => (
                          <Table.Summary fixed>
                            <Table.Summary.Row className="policy-preview-footer-row">
                              <Table.Summary.Cell index={0}>
                                <span className="policy-preview-oem-name">Total</span>
                              </Table.Summary.Cell>
                              <Table.Summary.Cell index={1}>
                                <div className="policy-preview-footer-val">{pmTotals.totalAcPolicies} Policies</div>
                                <div className="policy-preview-footer-count">{pmTotals.totalAcChargers} Chargers</div>
                              </Table.Summary.Cell>
                              <Table.Summary.Cell index={2}>
                                <div className="policy-preview-footer-val">{pmTotals.totalDcPolicies} Policies</div>
                                <div className="policy-preview-footer-count">{pmTotals.totalDcChargers} Chargers</div>
                              </Table.Summary.Cell>
                              <Table.Summary.Cell index={3}>
                                <div className="policy-preview-footer-val" style={{ color: pmTotals.uncoveredChargers > 0 ? '#cf1322' : '#389e0d' }}>
                                  {pmTotals.uncoveredChargers > 0 ? `${pmTotals.uncoveredChargers} Chargers Not Covered` : '100% Covered'}
                                </div>
                                <div className="policy-preview-footer-count">{pmTotals.totalChargers} Total</div>
                              </Table.Summary.Cell>
                            </Table.Summary.Row>
                          </Table.Summary>
                        )}
                      />
                    ) : (
                      <Table
                        className="policy-preview-antd-table"
                        columns={pmStationColumns}
                        dataSource={pmStationRows}
                        pagination={false}
                        bordered={false}
                        size="small"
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
                              <Table.Summary.Cell index={3}>
                                <span className={`policy-status-chip ${pmStationTotals.allCovered ? 'covered' : 'gap'}`}>
                                  {pmStationTotals.allCovered ? 'Covered' : `${pmStationTotals.uncoveredStations} Not Covered`}
                                </span>
                              </Table.Summary.Cell>
                            </Table.Summary.Row>
                          </Table.Summary>
                        )}
                      />
                    )}
                  </>
                )}

                {/* Gap Notification Banner */}
                {pmTotals.hasGap && (
                  <div className="policy-preview-banner warning">
                    <FontAwesomeIcon icon={faTriangleExclamation} style={{ color: '#fa8c16', fontSize: '15px' }} />
                    <div>
                      <strong>Coverage Gap Detected:</strong> {gapDescriptions.join(', ')} have chargers not covered under any active Preventive Maintenance policy.
                    </div>
                  </div>
                )}
              </>
            )
          },
          {
            key: 'approver-assignee',
            label: 'Approver and Assignee',
            children: (
              <>
                {/* No Station-Level Switcher for Approver and Assignee */}
                <div className="pm-level-subbar" style={{ justifyContent: 'flex-end' }}>
                  <div style={{ display: 'flex', alignItems: 'center', gap: 8 }}>
                    <span style={{ fontSize: 12, fontWeight: 500, color: '#6b7280' }}>View:</span>
                    <Segmented
                      size="small"
                      value={viewMode}
                      onChange={(val) => setViewMode(val as 'cascader' | 'table')}
                      options={[
                        { label: 'Cascader Hierarchy', value: 'cascader' },
                        { label: 'Table Summary', value: 'table' }
                      ]}
                    />
                  </div>
                </div>

                {/* Top Summary Metric Cards for Approver View */}
                <div className="policy-preview-metrics-row">
                  <div className="policy-preview-stat-card">
                    <span className="summary-card-title">Total Routing Territories</span>
                    <span className="summary-card-count">{approverTotals.totalRoutes}</span>
                  </div>

                  <div className="policy-preview-stat-card">
                    <span className="summary-card-title">Covered Routes</span>
                    <span className="summary-card-count" style={{ color: '#389e0d' }}>{approverTotals.coveredRoutes}</span>
                  </div>

                  <div className="policy-preview-stat-card gap-stat">
                    <span className="summary-card-title">⚠️ Unassigned Routes</span>
                    <span className="summary-card-count">{approverTotals.uncoveredRoutes} Gap</span>
                  </div>

                  <div className="policy-preview-stat-card">
                    <span className="summary-card-title">Approver Policies</span>
                    <span className="summary-card-count">{approverTotals.totalPolicies}</span>
                  </div>

                  <div className="policy-preview-stat-card health-stat">
                    <span className="summary-card-title">Routing Health</span>
                    <span className="summary-card-count">{approverTotals.healthRate}%</span>
                  </div>
                </div>

                {/* Cascader vs Table View for Approver */}
                {viewMode === 'cascader' ? (
                  renderCascaderView()
                ) : (
                  <Table
                    className="policy-preview-antd-table"
                    columns={approverChargerColumns}
                    dataSource={approverChargerRows}
                    pagination={false}
                    bordered={false}
                    size="small"
                    summary={() => (
                      <Table.Summary fixed>
                        <Table.Summary.Row className="policy-preview-footer-row">
                          <Table.Summary.Cell index={0}>
                            <span className="policy-preview-oem-name">Total</span>
                          </Table.Summary.Cell>
                          <Table.Summary.Cell index={1}>
                            <div className="policy-preview-footer-count">15 Assigned</div>
                          </Table.Summary.Cell>
                          <Table.Summary.Cell index={2}>
                            <div className="policy-preview-footer-count">15 Assigned</div>
                          </Table.Summary.Cell>
                          <Table.Summary.Cell index={3}>
                            <span style={{ fontWeight: 600, color: '#111827' }}>6 Leads</span>
                          </Table.Summary.Cell>
                          <Table.Summary.Cell index={4}>
                            <span className={`policy-status-chip ${approverTotals.allCovered ? 'covered' : 'gap'}`}>
                              {approverTotals.allCovered ? 'Covered' : '1 Gap'}
                            </span>
                          </Table.Summary.Cell>
                        </Table.Summary.Row>
                      </Table.Summary>
                    )}
                  />
                )}

                {approverTotals.uncoveredRoutes > 0 && (
                  <div className="policy-preview-banner warning">
                    <FontAwesomeIcon icon={faTriangleExclamation} style={{ color: '#fa8c16', fontSize: '15px' }} />
                    <div>
                      <strong>Unassigned Approver Route:</strong> East Territory (Delta OEM) has no designated Approver or Assignee policy configured.
                    </div>
                  </div>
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
