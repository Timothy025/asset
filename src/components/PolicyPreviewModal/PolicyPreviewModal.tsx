import React, { useState, useMemo, useEffect } from 'react';
import { Modal, Cascader, Segmented, Button, Tabs } from 'antd';
import { FontAwesomeIcon } from '@fortawesome/react-fontawesome';
import {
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

const PolicyPreviewModal: React.FC<PolicyPreviewModalProps> = ({
  open,
  onClose,
  activeSubTab = 'preventive-maintenance',
}) => {
  const [selectedView, setSelectedView] = useState<'preventive-maintenance' | 'approver-assignee'>(activeSubTab);
  const [pmLevel, setPmLevel] = useState<'charger' | 'station'>('charger');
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

  // Active Cascader Dataset based on view and level
  const activeCascaderData = useMemo(() => {
    if (selectedView === 'approver-assignee') {
      return APPROVER_CASCADER_DATA;
    }
    return pmLevel === 'charger' ? PM_CHARGER_CASCADER_DATA : PM_STATION_CASCADER_DATA;
  }, [selectedView, pmLevel]);

  // Columns for Cascader without the word "Level" in headers
  const cascaderColumns = useMemo(() => {
    const level1Items = activeCascaderData;
    const currentCountryNode = level1Items.find((c) => c.name === selectedCountry) || level1Items[0];
    const level2Items = currentCountryNode?.children || [];

    const currentRegionNode = level2Items.find((r) => r.name === selectedRegion) || level2Items[0];
    const level3Items = currentRegionNode?.children || [];

    const currentStateNode = level3Items.find((s) => s.name === selectedState) || level3Items[0];
    const level4Items = currentStateNode?.children || [];

    let level4Title = 'Chargers';
    if (selectedView === 'approver-assignee') {
      level4Title = 'Approver Routing';
    } else if (pmLevel === 'station') {
      level4Title = 'Stations';
    }

    return [
      {
        levelTitle: 'Countries',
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
        levelTitle: 'Regions',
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
        levelTitle: 'States',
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

  // Render the Compact Miller Columns Cascader View (Preserving 13px font size)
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
                          </div>

                          <div className="cascader-item-right">
                            {item.children && item.children.length > 0 && item.totalCount > 0 && (
                              <span className={`cascader-count-pill ${item.uncoveredCount > 0 ? 'gap' : 'covered'}`}>
                                {item.coveredCount}/{item.totalCount}
                              </span>
                            )}
                            {item.approver && (
                              <span className="cascader-approver-text" title={`Approver: ${item.approver}`}>
                                {item.approver}
                              </span>
                            )}

                            {item.policyName ? (
                              <span className="policy-applied-pill" title={item.policyName}>
                                {item.policyName}
                              </span>
                            ) : (!item.children || item.children.length === 0) && !item.isCovered ? (
                              <span className="policy-uncovered-pill">
                                No Policy Applied
                              </span>
                            ) : null}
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
          <FontAwesomeIcon icon={faTriangleExclamation} style={{ color: '#d46b08', fontSize: 18 }} />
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
                      <span className="summary-card-count" style={{ color: '#389e0d' }}>49</span>
                    </div>

                    <div className="policy-preview-stat-card gap-stat">
                      <span className="summary-card-title">⚠️ Not Covered Chargers</span>
                      <span className="summary-card-count">3 Gaps</span>
                    </div>

                    <div className="policy-preview-stat-card">
                      <span className="summary-card-title">Active PM Policies</span>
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
                      <span className="summary-card-count" style={{ color: '#389e0d' }}>13</span>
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
                    <span className="summary-card-count" style={{ color: '#389e0d' }}>15</span>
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
