import React, { useState, useMemo, useEffect } from 'react';
import { Modal, Segmented, Button, Tabs, Select, Input, Tooltip, Popover } from 'antd';
import { SearchOutlined, FilterFilled } from '@ant-design/icons';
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


const POLICY_WORKS_LOOKUP: Record<
  string,
  {
    works: Array<{ name: string; templateTitle?: string; frequency?: string }>;
  }
> = {
  'Quarterly AC Station General PM': {
    works: [
      { name: 'AC Station Routine Inspection', templateTitle: 'Standard AC Charger PM Checklist', frequency: 'Every 3 Months' },
      { name: 'Earth Pit & Surge Protection Check', templateTitle: 'Earth Pit & Surge Protection Check', frequency: 'Every 3 Months' }
    ]
  },
  'Monthly India Charger Fleet PM': {
    works: [
      { name: 'Monthly PM for EV Infra', templateTitle: 'Monthly PM for EV Infra', frequency: 'Monthly' },
      { name: 'Transformer & Switchgear Check', templateTitle: 'Transformer & Switchgear Check', frequency: 'Monthly' }
    ]
  },
  'Bi-Annual DC Fast Charger OEM Maintenance': {
    works: [
      { name: 'DC Fast Charger PM Routine', templateTitle: 'DC Fast Charger PM Routine', frequency: 'Every 6 Months' },
      { name: 'Standard AC Charger PM Checklist', templateTitle: 'Standard AC Charger PM Checklist', frequency: 'Every 6 Months' },
      { name: 'Cooling System & Filter Cleaning', templateTitle: 'Cooling System & Filter Cleaning', frequency: 'Every 6 Months' }
    ]
  },
  'Monthly Spare Parts & Cable Inspection': {
    works: [
      { name: 'Monthly Spare Parts & Cable Inspection', templateTitle: 'Transformer & Switchgear Check', frequency: 'Monthly' }
    ]
  },
  'Updated Frequency Example PM': {
    works: [
      { name: 'Updated Frequency Example PM', templateTitle: 'Standard AC Charger PM Checklist', frequency: 'Every 6 Months' }
    ]
  },
  'Global default PM Policy': {
    works: [
      { name: 'Global Routine Preventive Inspection', templateTitle: 'Standard AC Charger PM Checklist', frequency: 'Quarterly' }
    ]
  },
  'DC Fast Charger General PM': {
    works: [
      { name: 'DC Fast Charger PM Routine', templateTitle: 'DC Fast Charger PM Routine', frequency: 'Every 6 Months' }
    ]
  },
  'Exicom — Tamil Nadu AMC': {
    works: [
      { name: 'Exicom Annual Maintenance Inspection', templateTitle: 'Standard AC Charger PM Checklist', frequency: 'Quarterly' }
    ]
  },
  'AC Charger Fleet Maintenance': {
    works: [
      { name: 'Standard AC Charger PM Checklist', templateTitle: 'Standard AC Charger PM Checklist', frequency: 'Quarterly' }
    ]
  }
};

const APPROVER_DETAILS_LOOKUP: Record<
  string,
  { approvers: string; lead?: string; assignees?: string }
> = {
  'Global default': {
    approvers: 'J. Carter, S. Hayes',
    lead: 'Sarah Johnson',
    assignees: 'Mike Chen, Emma Davis'
  },
  'South default': {
    approvers: 'S. Hayes, A. Brooks',
    lead: 'David Wilson',
    assignees: 'Lisa Rodriguez'
  },
  'Tamil Nadu default': {
    approvers: 'M. Rivera, Andrea Meuschke',
    lead: 'Alex Thompson',
    assignees: 'Maria Garcia, John Smith, Anna Lee'
  },
  'Exicom — Tamil Nadu AMC': {
    approvers: 'Emily Davis, David Kim',
    lead: 'Dr. Michael Chang',
    assignees: 'Nurse Sarah Park'
  },
  'Karnataka Fast Charger Policy': {
    approvers: 'Andrea Meuschke, Alex Rodriguez',
    lead: 'Carlos Mendez',
    assignees: 'Sophie Turner, Ryan Adams'
  },
  'Bangalore Tech Park Dedicated': {
    approvers: 'J. Carter, S. Hayes',
    lead: 'Tom Anderson',
    assignees: 'Jessica Kim'
  },
  'West Region Hub Policy': {
    approvers: 'A. Brooks, M. Rivera',
    lead: 'Amanda Foster',
    assignees: 'Daniel Lee, Rachel Green'
  },
  'Goa Azora Station Maintenance': {
    approvers: 'M. Rivera, Emily Davis',
    lead: 'Kevin Martinez',
    assignees: 'Lisa Wang'
  },
  'Mumbai Central High-Power Policy': {
    approvers: 'Alex Rodriguez, David Kim',
    lead: 'Mark Johnson',
    assignees: 'Patricia Davis, Steve Wilson, Karen Brown'
  }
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

// Hover Card matching renderWorkHoverCard in PolicyTab.tsx exactly
const renderPolicyHoverCard = (
  policyNames: string[],
  isApproverTab: boolean,
  maintenancePoliciesList?: MaintenancePolicy[],
  pmPoliciesList?: PMPolicy[]
) => {
  if (!policyNames || policyNames.length === 0) return null;

  if (isApproverTab) {
    return (
      <div style={{ minWidth: '280px', maxWidth: '360px', textAlign: 'left' }}>
        <div
          style={{
            color: '#666',
            fontSize: '13px',
            padding: '8px',
            backgroundColor: '#f8f9fa',
            borderRadius: '4px',
            border: '1px solid #e9ecef'
          }}
        >
          <div style={{ fontWeight: 'bold', marginBottom: '6px', color: '#333', fontSize: '13px' }}>
            Approver & Assignee Configuration
          </div>

          {policyNames.map((polName, pIdx) => {
            const propPolicy = pmPoliciesList?.find(
              (p) => (p.policyName && p.policyName === polName) || (p.name && p.name === polName)
            );
            const lookup = APPROVER_DETAILS_LOOKUP[polName];
            const approvers = propPolicy
              ? [propPolicy.approver1, propPolicy.approver2].filter(Boolean).join(', ')
              : lookup?.approvers || 'Designated Approvers';
            const lead = propPolicy ? propPolicy.leadAssignee : lookup?.lead;
            const assignees = propPolicy
              ? (Array.isArray(propPolicy.assignee) ? propPolicy.assignee.join(', ') : propPolicy.assignee)
              : lookup?.assignees;

            return (
              <div
                key={pIdx}
                style={{
                  marginBottom: '4px',
                  padding: '6px 8px',
                  backgroundColor: 'white',
                  borderRadius: '3px',
                  border: '1px solid #e9ecef'
                }}
              >
                <div style={{ fontSize: '12px', lineHeight: '1.4', color: '#475569' }}>
                  <div style={{ marginBottom: '2px' }}>
                    <strong style={{ color: '#1e293b' }}>
                      {policyNames.length > 1 ? `Policy ${pIdx + 1}: ` : 'Policy: '}
                    </strong>
                    <span style={{ color: '#e23151', fontWeight: 600 }}>{polName}</span>
                  </div>
                  {approvers && (
                    <div style={{ marginTop: '2px' }}>
                      <strong style={{ color: '#1e293b' }}>Approvers:</strong> {approvers}
                    </div>
                  )}
                  {lead && (
                    <div style={{ marginTop: '2px' }}>
                      <strong style={{ color: '#1e293b' }}>Lead Assignee:</strong> {lead}
                    </div>
                  )}
                  {assignees && (
                    <div style={{ marginTop: '2px' }}>
                      <strong style={{ color: '#1e293b' }}>Assignees:</strong> {assignees}
                    </div>
                  )}
                </div>
              </div>
            );
          })}

          <div
            style={{
              marginTop: '6px',
              paddingTop: '4px',
              borderTop: '1px solid #e9ecef',
              fontWeight: 'bold',
              color: '#333',
              fontSize: '12px'
            }}
          >
            Total: {policyNames.length} {policyNames.length === 1 ? 'policy' : 'policies'}
          </div>
        </div>
      </div>
    );
  }

  // Preventive Maintenance Hover Card (exact match with renderWorkHoverCard in PolicyTab.tsx)
  return (
    <div style={{ minWidth: '280px', maxWidth: '360px', textAlign: 'left' }}>
      <div
        style={{
          color: '#666',
          fontSize: '13px',
          padding: '8px',
          backgroundColor: '#f8f9fa',
          borderRadius: '4px',
          border: '1px solid #e9ecef'
        }}
      >
        <div style={{ fontWeight: 'bold', marginBottom: '6px', color: '#333', fontSize: '13px' }}>
          Works Configuration
        </div>

        {policyNames.map((polName, pIdx) => {
          const propPolicy = maintenancePoliciesList?.find(
            (p) => (p.policyName && p.policyName === polName) || (p.name && p.name === polName)
          );

          let worksList: Array<{ name: string; templateTitle?: string; frequency?: string }> = [];
          if (propPolicy && propPolicy.assetCarePlan && propPolicy.assetCarePlan.length > 0) {
            worksList = propPolicy.assetCarePlan.map((item) => ({
              name: item.work,
              templateTitle: item.templateTitle,
              frequency: item.frequencyMonths ? (item.frequencyMonths === 1 ? 'Monthly' : `Every ${item.frequencyMonths} Months`) : undefined
            }));
          } else if (POLICY_WORKS_LOOKUP[polName]) {
            worksList = POLICY_WORKS_LOOKUP[polName].works;
          } else {
            worksList = [{ name: polName, templateTitle: 'Standard Routine Checklist', frequency: 'Quarterly' }];
          }

          return (
            <div
              key={pIdx}
              style={{
                marginBottom: '4px',
                padding: '6px 8px',
                backgroundColor: 'white',
                borderRadius: '3px',
                border: '1px solid #e9ecef'
              }}
            >
              {policyNames.length > 1 && (
                <div style={{ marginBottom: '4px', fontSize: '12px', fontWeight: 600, color: '#e23151' }}>
                  {polName}
                </div>
              )}

              {worksList.map((work, wIdx) => (
                <div
                  key={wIdx}
                  style={{
                    fontSize: '12px',
                    lineHeight: '1.4',
                    color: '#475569',
                    marginTop: wIdx > 0 ? '4px' : '0',
                    paddingTop: wIdx > 0 ? '4px' : '0',
                    borderTop: wIdx > 0 ? '1px dashed #e9ecef' : 'none'
                  }}
                >
                  <div>
                    <strong style={{ color: '#1e293b' }}>
                      {worksList.length > 1 ? `Work ${wIdx + 1}: ` : 'Work: '}
                    </strong>
                    <span style={{ color: '#1e293b', fontWeight: 500 }}>{work.name}</span>
                  </div>
                  {work.templateTitle && (
                    <div style={{ marginTop: '2px' }}>
                      <strong style={{ color: '#1e293b' }}>Template:</strong> {work.templateTitle}
                    </div>
                  )}
                  {work.frequency && (
                    <div style={{ marginTop: '2px' }}>
                      <strong style={{ color: '#1e293b' }}>Frequency:</strong> {work.frequency}
                    </div>
                  )}
                </div>
              ))}
            </div>
          );
        })}

        <div
          style={{
            marginTop: '6px',
            paddingTop: '4px',
            borderTop: '1px solid #e9ecef',
            fontWeight: 'bold',
            color: '#333',
            fontSize: '12px'
          }}
        >
          Total: {policyNames.length} {policyNames.length === 1 ? 'policy' : 'policies'}
        </div>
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
                id: 'c1',
                name: 'Chennai KMCH Charger (CS001)',
                level: 'charger',
                policyName: 'Quarterly AC Station General PM',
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
                name: 'Coimbatore Airport Charger (CP003)',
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
                name: 'PSG College Charger (CP001)',
                level: 'charger',
                policyName: 'Updated Frequency Example PM',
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
            policyName: 'Bi-Annual DC Fast Charger OEM Maintenance',
            isCovered: true,
            coveredCount: 10,
            totalCount: 10,
            uncoveredCount: 0,
            children: [
              { id: 'c7', name: 'Bangalore Tech Park (CP008)', level: 'charger', policyName: 'Monthly India Charger Fleet PM', isCovered: true, coveredCount: 18, totalCount: 18, uncoveredCount: 0, chargers: 18 },
              { id: 'c8', name: 'Whitefield Fleet Hub (20)', level: 'charger', policyName: 'DC Fast Charger General PM', isCovered: true, coveredCount: 20, totalCount: 20, uncoveredCount: 0, chargers: 20 }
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
              { id: 'c9', name: 'Kollam Service Co-Op (CP007)', level: 'charger', policyName: 'Global default PM Policy', isCovered: true, coveredCount: 14, totalCount: 14, uncoveredCount: 0, chargers: 14 },
              { id: 'c10', name: 'Kochi Marine Bay (12)', level: 'charger', policyName: 'DC Fast Charger General PM', isCovered: true, coveredCount: 12, totalCount: 12, uncoveredCount: 0, chargers: 12 }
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
            coveredCount: 30,
            totalCount: 30,
            uncoveredCount: 0,
            children: [
              { id: 'c11', name: 'Mumbai Central Hub (CS001)', level: 'charger', policyName: 'Bi-Annual DC Fast Charger OEM Maintenance', isCovered: true, coveredCount: 30, totalCount: 30, uncoveredCount: 0, chargers: 30 },
              { id: 'c12', name: 'Pune Tech Park DC (20)', level: 'charger', policyName: 'Global default PM Policy', isCovered: true, coveredCount: 20, totalCount: 20, uncoveredCount: 0, chargers: 20 }
            ]
          },
          {
            id: 'state_Goa',
            name: 'Goa',
            level: 'state',
            policyName: 'Monthly Spare Parts & Cable Inspection',
            isCovered: true,
            coveredCount: 8,
            totalCount: 8,
            uncoveredCount: 0,
            children: [
              { id: 'c13', name: 'Goa | Azora by Ayatana (CS002)', level: 'charger', policyName: 'Quarterly AC Station General PM', isCovered: true, coveredCount: 10, totalCount: 10, uncoveredCount: 0, chargers: 10 }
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
            coveredCount: 22,
            totalCount: 22,
            uncoveredCount: 0,
            children: [
              { id: 'c14', name: 'Connaught Place Underground Bay', level: 'charger', policyName: 'Monthly India Charger Fleet PM', isCovered: true, coveredCount: 16, totalCount: 16, uncoveredCount: 0, chargers: 16 },
              { id: 'c15', name: 'IGI Airport T3 Fast Bay', level: 'charger', policyName: 'Bi-Annual DC Fast Charger OEM Maintenance', isCovered: true, coveredCount: 14, totalCount: 14, uncoveredCount: 0, chargers: 14 }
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
    id: 'country_US',
    name: 'United States',
    level: 'country',
    policyName: 'Bi-Annual DC Fast Charger OEM Maintenance',
    isCovered: true,
    coveredCount: 42,
    totalCount: 42,
    uncoveredCount: 0,
    children: [
      { id: 'r_us_cal', name: 'California Region', level: 'region', policyName: 'Bi-Annual DC Fast Charger OEM Maintenance', isCovered: true, coveredCount: 26, totalCount: 26, uncoveredCount: 0 },
      { id: 'r_us_tx', name: 'Texas Corridor', level: 'region', policyName: 'Bi-Annual DC Fast Charger OEM Maintenance', isCovered: true, coveredCount: 16, totalCount: 16, uncoveredCount: 0 }
    ]
  },
  {
    id: 'country_UK',
    name: 'United Kingdom',
    level: 'country',
    policyName: 'Monthly India Charger Fleet PM',
    isCovered: true,
    coveredCount: 28,
    totalCount: 28,
    uncoveredCount: 0,
    children: [
      { id: 'r_uk_lon', name: 'Greater London Network', level: 'region', policyName: 'Monthly India Charger Fleet PM', isCovered: true, coveredCount: 18, totalCount: 18, uncoveredCount: 0 },
      { id: 'r_uk_mid', name: 'Midlands Superchargers', level: 'region', policyName: 'Monthly India Charger Fleet PM', isCovered: true, coveredCount: 10, totalCount: 10, uncoveredCount: 0 }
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
      { id: 'r_ger_bav', name: 'Bavaria Region', level: 'region', policyName: 'Quarterly AC Station General PM', isCovered: true, coveredCount: 18, totalCount: 18, uncoveredCount: 0 },
      { id: 'r_ger_ber', name: 'Berlin-Brandenburg Hub', level: 'region', policyName: 'Quarterly AC Station General PM', isCovered: true, coveredCount: 12, totalCount: 12, uncoveredCount: 0 }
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
      { id: 'r_fra_par', name: 'Paris Île-de-France', level: 'region', policyName: 'Bi-Annual DC Fast Charger OEM Maintenance', isCovered: true, coveredCount: 16, totalCount: 16, uncoveredCount: 0 },
      { id: 'r_fra_lyo', name: 'Lyon Rhône Network', level: 'region', policyName: 'Bi-Annual DC Fast Charger OEM Maintenance', isCovered: true, coveredCount: 8, totalCount: 8, uncoveredCount: 0 }
    ]
  },
  {
    id: 'country_Norway',
    name: 'Norway',
    level: 'country',
    policyName: 'DC Fast Charger General PM',
    isCovered: true,
    coveredCount: 36,
    totalCount: 36,
    uncoveredCount: 0,
    children: [
      { id: 'r_nor_oslo', name: 'Oslo Metropolitan Area', level: 'region', policyName: 'DC Fast Charger General PM', isCovered: true, coveredCount: 22, totalCount: 22, uncoveredCount: 0 },
      { id: 'r_nor_vest', name: 'Vestland Coastal Route', level: 'region', policyName: 'DC Fast Charger General PM', isCovered: true, coveredCount: 14, totalCount: 14, uncoveredCount: 0 }
    ]
  },
  {
    id: 'country_Netherlands',
    name: 'Netherlands',
    level: 'country',
    policyName: 'AC Charger Fleet Maintenance',
    isCovered: true,
    coveredCount: 20,
    totalCount: 20,
    uncoveredCount: 0,
    children: [
      { id: 'r_nld_ams', name: 'Amsterdam Randstad', level: 'region', policyName: 'AC Charger Fleet Maintenance', isCovered: true, coveredCount: 20, totalCount: 20, uncoveredCount: 0 }
    ]
  },
  {
    id: 'country_Canada',
    name: 'Canada',
    level: 'country',
    policyName: 'Monthly Spare Parts & Cable Inspection',
    isCovered: true,
    coveredCount: 14,
    totalCount: 14,
    uncoveredCount: 0,
    children: [
      { id: 'r_can_ont', name: 'Ontario Grid Network', level: 'region', policyName: 'Monthly Spare Parts & Cable Inspection', isCovered: true, coveredCount: 14, totalCount: 14, uncoveredCount: 0 }
    ]
  },
  {
    id: 'country_Australia',
    name: 'Australia',
    level: 'country',
    policyName: 'Global default PM Policy',
    isCovered: true,
    coveredCount: 16,
    totalCount: 16,
    uncoveredCount: 0,
    children: [
      { id: 'r_aus_nsw', name: 'New South Wales Fleet', level: 'region', policyName: 'Global default PM Policy', isCovered: true, coveredCount: 16, totalCount: 16, uncoveredCount: 0 }
    ]
  },
  {
    id: 'country_Singapore',
    name: 'Singapore',
    level: 'country',
    policyName: 'Quarterly AC Station General PM',
    isCovered: true,
    coveredCount: 12,
    totalCount: 12,
    uncoveredCount: 0,
    children: [
      { id: 'r_sg_cen', name: 'Central Commercial District', level: 'region', policyName: 'Quarterly AC Station General PM', isCovered: true, coveredCount: 12, totalCount: 12, uncoveredCount: 0 }
    ]
  },
  {
    id: 'country_UAE',
    name: 'United Arab Emirates',
    level: 'country',
    policyName: 'Bi-Annual DC Fast Charger OEM Maintenance',
    isCovered: true,
    coveredCount: 15,
    totalCount: 15,
    uncoveredCount: 0,
    children: [
      { id: 'r_uae_dxb', name: 'Dubai EV Fastway', level: 'region', policyName: 'Bi-Annual DC Fast Charger OEM Maintenance', isCovered: true, coveredCount: 15, totalCount: 15, uncoveredCount: 0 }
    ]
  },
  {
    id: 'country_Austria',
    name: 'Austria',
    level: 'country',
    policyName: 'Quarterly AC Station General PM',
    isCovered: true,
    coveredCount: 18,
    totalCount: 18,
    uncoveredCount: 0,
    children: [
      { id: 'r_aut_vie', name: 'Vienna Metro Hub', level: 'region', policyName: 'Quarterly AC Station General PM', isCovered: true, coveredCount: 18, totalCount: 18, uncoveredCount: 0 }
    ]
  },
  {
    id: 'country_Spain',
    name: 'Spain',
    level: 'country',
    policyName: undefined,
    isCovered: false,
    coveredCount: 0,
    totalCount: 8,
    uncoveredCount: 8,
    children: []
  },
  {
    id: 'country_Japan',
    name: 'Japan',
    level: 'country',
    policyName: undefined,
    isCovered: false,
    coveredCount: 0,
    totalCount: 10,
    uncoveredCount: 10,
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
  pmPolicies
}) => {
  const [selectedView, setSelectedView] = useState<'preventive-maintenance' | 'approver-assignee'>(activeSubTab);
  const [pmLevel, setPmLevel] = useState<'charger' | 'station'>('charger');
  const [filterGapsOnly, setFilterGapsOnly] = useState(false);

  // Progressive Cascader Column selections:
  // Starts with null so initially only the Country column is visible!
  const [selectedCountryId, setSelectedCountryId] = useState<string | null>(null);
  const [selectedRegionId, setSelectedRegionId] = useState<string | null>(null);
  const [selectedStateId, setSelectedStateId] = useState<string | null>(null);

  // Per-column search and policy filter states
  const [colSearch, setColSearch] = useState<Record<string, string>>({});
  const [colPolicy, setColPolicy] = useState<Record<string, string>>({});
  const [tempColSearch, setTempColSearch] = useState<Record<string, string>>({});
  const [tempColPolicy, setTempColPolicy] = useState<Record<string, string>>({});
  const [searchPopoverOpen, setSearchPopoverOpen] = useState<Record<string, boolean>>({});
  const [filterPopoverOpen, setFilterPopoverOpen] = useState<Record<string, boolean>>({});

  // Synchronize when modal is opened
  useEffect(() => {
    if (open) {
      setSelectedView(activeSubTab);
      setSelectedCountryId(null);
      setSelectedRegionId(null);
      setSelectedStateId(null);
      setColSearch({});
      setColPolicy({});
      setTempColSearch({});
      setTempColPolicy({});
      setSearchPopoverOpen({});
      setFilterPopoverOpen({});
    }
  }, [open, activeSubTab]);

  // Reset drilldown selections when switching subtabs or level
  useEffect(() => {
    setSelectedCountryId(null);
    setSelectedRegionId(null);
    setSelectedStateId(null);
    setColSearch({});
    setColPolicy({});
    setTempColSearch({});
    setTempColPolicy({});
    setSearchPopoverOpen({});
    setFilterPopoverOpen({});
  }, [selectedView, pmLevel]);

  // Active Cascader Dataset based on view and level
  const activeCascaderData = useMemo(() => {
    if (selectedView === 'approver-assignee') {
      return APPROVER_CASCADER_DATA;
    }
    return pmLevel === 'charger' ? PM_CHARGER_CASCADER_DATA : PM_STATION_CASCADER_DATA;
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
        setColSearch((prev) => ({ ...prev, col_region: '', col_state: '', col_detail: '' }));
        setColPolicy((prev) => ({ ...prev, col_region: 'ALL', col_state: 'ALL', col_detail: 'ALL' }));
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
          setColSearch((prev) => ({ ...prev, col_state: '', col_detail: '' }));
          setColPolicy((prev) => ({ ...prev, col_state: 'ALL', col_detail: 'ALL' }));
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
            setColSearch((prev) => ({ ...prev, col_detail: '' }));
            setColPolicy((prev) => ({ ...prev, col_detail: 'ALL' }));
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

    return cols;
  }, [
    activeCascaderData,
    selectedCountryId,
    selectedRegionId,
    selectedStateId,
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
      <div style={{ padding: '8px 4px', width: 240 }}>
        <div style={{ fontSize: 12, fontWeight: 600, color: '#374151', marginBottom: 6 }}>
          Filter {levelTitle} by Policy
        </div>
        <Select
          size="small"
          value={tempVal}
          onChange={(val) => {
            setTempColPolicy((prev) => ({ ...prev, [levelKey]: val }));
            setColPolicy((prev) => ({ ...prev, [levelKey]: val }));
          }}
          style={{ width: '100%', marginBottom: 10 }}
          placeholder="Filter by policy"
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
                    {/* Search Popover in Table Header */}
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
                                  title={renderPolicyHoverCard([item.policyName], selectedView === 'approver-assignee', maintenancePolicies, pmPolicies)}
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
                                    title={renderPolicyHoverCard([policies[0]], selectedView === 'approver-assignee', maintenancePolicies, pmPolicies)}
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
                                    title={renderPolicyHoverCard(policies, selectedView === 'approver-assignee', maintenancePolicies, pmPolicies)}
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
              {' — '}1 Station (Tech City Hub - Hosur Road) and 3 Chargers (Kempower DC Supercharge, Delta AC Wallbox, Kolkata Central DC) have no active policy applied.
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
