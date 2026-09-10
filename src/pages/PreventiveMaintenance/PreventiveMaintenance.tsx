import React, { useState, useMemo, useCallback, useEffect } from 'react';
import {
  Button,
  Space,
  Table,
  Input,
  DatePicker,
  message,
  Tabs,
  Breadcrumb,
  Tag,
  Tooltip,
  Badge,
  Modal,
  Radio,
  Typography,
  Select,
  Tree,
  Segmented,
  ConfigProvider,
  Popover,
  List,
  Dropdown,
  Checkbox,
  Collapse,
  Slider
} from 'antd';
import dayjs from 'dayjs';
import type { SortOrder } from 'antd/es/table/interface';
import { FontAwesomeIcon } from '@fortawesome/react-fontawesome';
import { faCalendar, faSearch, faDownload, faEye, faHome, faStop, faForward, faBell, faCheck, faTimes, faColumns, faCaretRight, faSliders, faPlus } from '@fortawesome/free-solid-svg-icons';
import { useNavigate } from 'react-router-dom';
import ChecklistModal from '../../components/ChecklistModal';
import IssueWorkModal from '../../components/IssueWorkModal';
import { Task } from '../ProjectDetail/ProjectDetail';
import { Checklist } from '../ProjectDetail/data/mockData';
import { getTemplateTasks, WORK_MOCK_TEMPLATES, resolveWorkTemplateByRef } from '../../data/mockTemplateData';
import { scheduledPmWorksData } from '../../data/scheduledPmWorksData';
import { exampleAttachmentValues, exampleAttachmentRemarks, exampleDocumentName, isDocumentEvidenceItem } from '../../utils/mediaRemarks';
import CommonSearchInput from '../../components/CommonSearchInput/CommonSearchInput';
import useLocalStorage from '../../hooks/useLocalStorage';
import {
  INITIAL_MAINTENANCE_POLICIES,
  isMaintenanceTaskInPolicy,
  doesMaintenancePolicyCoverTask,
  formatPmFrequencyMonths,
  MAINTENANCE_POLICY_STORAGE_KEY,
  type MaintenancePolicy
} from '../../utils/policyManagement';
import './PreventiveMaintenance.css';

const { RangePicker } = DatePicker;

interface MaintenanceTask {
  key: string;
  id: string;
  serialNumber: string;
  workTitle: string;
  workType: 'Station' | 'Asset';
  stationName: string;
  cpId: string;
  commissionedOn: string;
  maintenanceDue: string;
  lastService: string;
  workAge: string;
  overdueBy: string;
  scheduledStart?: string;
  sla: string;
  status: 'Unassigned' | 'Assigned' | 'Accepted' | 'Working' | 'Under Review' | 'Completed';
  state: string;
  lead: string;
  priority: number;
  location: string;
  make: string;
  model: string;
  assignees?: string[];
  createdBy: string;
  assignedBy: string;
  typePower: string;
  chargerOwnership: 'Company' | 'Client';
  soldBy: 'Company' | 'Third Party';
  charger: string; // Charger name (make + model)
  skipped?: boolean;
  requestedBy?: string;
  requestedAt?: string;
  mobileRequest?: boolean;
  secondaryApprover?: string;
  primaryApprover?: string;
  approvers?: string[];
  acceptedWorkAge?: string;
  templateId?: string;
  templateTitle?: string;
}

const DEFAULT_PAGE_SIZE = 15;

const CustomTreeFilterDropdown = ({ setSelectedKeys, selectedKeys, confirm, clearFilters, treeData, placeholder }: any) => {
  const [searchText, setSearchText] = useState('');

  const filteredTreeData = useMemo(() => {
    const formatNodes = (nodes: any[], isSearch: boolean): any[] => {
      return nodes.map(node => {
        const title = node.title || node.text;
        const key = node.key || node.value;
        const match = !isSearch || String(title).toLowerCase().includes(searchText.toLowerCase());
        
        let processedNode = { ...node, title, key };

        if (node.children) {
          const processedChildren = formatNodes(node.children, isSearch);
          if (match || processedChildren.length > 0) {
            return { ...processedNode, children: processedChildren };
          }
        } else if (match) {
          return processedNode;
        }
        return null;
      }).filter(Boolean);
    };

    return formatNodes(treeData, !!searchText);
  }, [searchText, treeData]);

  return (
    <div style={{ padding: 8, width: 250 }}>
      <Input
        placeholder={placeholder}
        value={searchText}
        onChange={e => setSearchText(e.target.value)}
        style={{ marginBottom: 8, display: 'block' }}
        onPressEnter={() => confirm()}
      />
      <div style={{ maxHeight: 250, overflow: 'auto', marginBottom: 8 }}>
        <Tree
          checkable
          treeData={filteredTreeData}
          checkedKeys={selectedKeys}
          onCheck={(checkedKeysValue) => {
            const keys = Array.isArray(checkedKeysValue) ? checkedKeysValue : checkedKeysValue.checked;
            setSelectedKeys(keys);
          }}
          selectable={false}
        />
      </div>
      <div style={{ display: 'flex', justifyContent: 'space-between' }}>
        <Button
          type="primary"
          onClick={() => confirm()}
          size="small"
          style={{ width: 90 }}
        >
          OK
        </Button>
        <Button 
          onClick={() => { 
            clearFilters && clearFilters(); 
            setSelectedKeys([]);
            setSearchText('');
            confirm();
          }} 
          size="small" 
          style={{ width: 90 }}
        >
          Reset
        </Button>
      </div>
    </div>
  );
};

const WORK_AGE_SLIDER_MIN = 0;
const WORK_AGE_SLIDER_MAX = 90;

const NumberFilterDropdown = ({ setSelectedKeys, selectedKeys, confirm, clearFilters, title }: any) => {
  const selected = selectedKeys?.[0];
  const [range, setRange] = useState<[number, number]>([
    typeof selected?.min === 'number' ? selected.min : WORK_AGE_SLIDER_MIN,
    typeof selected?.max === 'number' ? selected.max : WORK_AGE_SLIDER_MAX,
  ]);

  const handleSearch = () => {
    setSelectedKeys([{ min: range[0], max: range[1] }]);
    confirm();
  };

  const handleReset = () => {
    setRange([WORK_AGE_SLIDER_MIN, WORK_AGE_SLIDER_MAX]);
    clearFilters && clearFilters();
    setSelectedKeys([]);
    confirm();
  };

  return (
    <div style={{ padding: 16, width: 300 }}>
      <div style={{ marginBottom: 16 }}>
        <label style={{ display: 'block', marginBottom: 8, fontWeight: 600 }}>
          {title || 'Work Age'} (Days):
        </label>
        <Slider
          range
          min={WORK_AGE_SLIDER_MIN}
          max={WORK_AGE_SLIDER_MAX}
          value={range}
          onChange={(value) => setRange(value as [number, number])}
          marks={{
            0: '0',
            30: '30',
            60: '60',
            90: '90'
          }}
        />
        <div style={{ display: 'flex', justifyContent: 'space-between', marginTop: 4, fontSize: 12, color: '#666' }}>
          <span>{range[0]}d</span>
          <span>{range[1]}d</span>
        </div>
      </div>

      <div style={{ display: 'flex', justifyContent: 'space-between' }}>
        <Button
          type="primary"
          onClick={handleSearch}
          size="small"
          style={{ width: 90, backgroundColor: '#E23151', borderColor: '#E23151' }}
        >
          Filter
        </Button>
        <Button onClick={handleReset} size="small" style={{ width: 90 }}>
          Reset
        </Button>
      </div>
    </div>
  );
};

const matchesWorkAgeRange = (days: number, value: any): boolean => {
  if (!value) return true;
  const min = value.min !== '' && value.min !== undefined ? Number(value.min) : WORK_AGE_SLIDER_MIN;
  const max = value.max !== '' && value.max !== undefined ? Number(value.max) : WORK_AGE_SLIDER_MAX;
  if (
    Number.isNaN(min) ||
    Number.isNaN(max) ||
    (min === WORK_AGE_SLIDER_MIN && max === WORK_AGE_SLIDER_MAX)
  ) {
    return true;
  }
  return days >= min && days <= max;
};

const parseAgeDaysLabel = (value: unknown): number | null => {
  if (value == null || value === '') return null;
  if (typeof value === 'number' && Number.isFinite(value)) {
    return Math.max(0, Math.floor(value));
  }
  const text = String(value).trim().toLowerCase();
  if (!text || text === 'n/a' || text === 'na' || text === '-') return null;
  if (text === 'today' || text === '0 day' || text === '0 days') return 0;
  const match = text.match(/(\d+)/);
  if (match) return parseInt(match[1], 10);
  return null;
};

const getStatusAgeDays = (task: MaintenanceTask, field: string): number => {
  const raw = (task as any)[field];

  if (field === 'workAge') {
    const parsed = parseAgeDaysLabel(raw);
    if (parsed !== null) return parsed;
    const anchor = task.lastService || task.commissionedOn;
    if (anchor) return Math.max(dayjs().diff(dayjs(anchor), 'day'), 0);
    return 0;
  }

  // Status breakdown ages are usually computed, but accept numeric/labels if present
  const stored = parseAgeDaysLabel(raw);
  if (stored !== null) return stored;

  const hash = (task.id || task.key || '').split('').reduce((acc, char) => acc + char.charCodeAt(0), 0);
  const status = task.status;

  // Demo ages: fill stages that have already happened (Unassigned shows prior-cycle ages).

  if (field === 'unassignedWorkAge') {
    return status === 'Unassigned' ? (hash % 7) + 1 : 0;
  }

  if (field === 'assignedWorkAge') {
    return (hash % 8) + 1;
  }
  if (field === 'workingWorkAge') {
    if (status === 'Assigned') return 0;
    return (hash % 6) + 2;
  }
  if (field === 'underReviewApprover1WorkAge') {
    if (status === 'Assigned' || status === 'Working') return 0;
    return (hash % 5) + 1;
  }
  if (field === 'underReviewApprover2WorkAge') {
    if (status === 'Assigned' || status === 'Working') return 0;
    return (hash % 4) + 1;
  }
  return 0;
};

type ColumnConfigOption = {
  key: string;
  label: string;
  children?: Array<{
    key: string;
    label: string;
  }>;
};

const DEFAULT_VISIBLE_COLUMN_KEYS = [
  'id',
  'station',
  'charger',
  'typePower',
  'workType',
  'policyName',
  'workName',
  'lead',
  'assigneesCol',
  'approvers',
  'chargerOwnership',
  'soldBy',
  'state',
  'commissionedOn',
  'maintenanceDue',
  'deviations',
  'overdueBy',
  'scheduledStartDeviation',
  'workAgeGroup',
  'workAge',
  'unassignedWorkAge',
  'assignedWorkAge',
  'acceptedWorkAge',
  'workingWorkAge',
  'underReviewApprover1WorkAge',
  'underReviewApprover2WorkAge',
  'lastService',
  'status'
];

const BASE_PM_COLUMN_CONFIG_OPTIONS: ColumnConfigOption[] = [
  { key: 'id', label: 'ID' },
  { key: 'station', label: 'Charging Station' },
  { key: 'charger', label: 'Charger Details' },
  { key: 'typePower', label: 'Type | Power' },
  { key: 'workType', label: 'Work Type' },
  { key: 'policyName', label: 'Policy Name' },
  { key: 'workName', label: 'Work Name' },
  { key: 'lead', label: 'Team Lead' },
  { key: 'assigneesCol', label: 'Assignees' },
  { key: 'approvers', label: 'Approvers' },
  { key: 'chargerOwnership', label: 'Charger Ownership' },
  { key: 'soldBy', label: 'Sold by' },
  { key: 'state', label: 'State' },
  { key: 'commissionedOn', label: 'Commissioned On' },
  { key: 'maintenanceDue', label: 'Maintenance due' },
  {
    key: 'deviations',
    label: 'Deviations',
    children: [
      { key: 'overdueBy', label: 'Maintenance due deviation' },
      { key: 'scheduledStartDeviation', label: 'Schedule start deviation' }
    ]
  },
  {
    key: 'workAgeGroup',
    label: 'Work Age Breakdown',
    children: [
      { key: 'workAge', label: 'Total work age' },
      { key: 'unassignedWorkAge', label: 'Unassigned work age' },
      { key: 'assignedWorkAge', label: 'Assigned work age' },
      { key: 'acceptedWorkAge', label: 'Accepted work age' },
      { key: 'workingWorkAge', label: 'Working work age' },
      { key: 'underReviewApprover1WorkAge', label: 'Under review (Pri approver) work age' },
      { key: 'underReviewApprover2WorkAge', label: 'Under review (Sec approver) work age' }
    ]
  },
  { key: 'lastService', label: 'Completed On' },
  { key: 'status', label: 'Status' }
];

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

const renderPmWorkHoverCard = (works: Array<{ name: string; templateTitle?: string; frequency?: number | string }>) => (
  <div style={{ minWidth: '260px', maxWidth: '340px' }}>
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
      {works.map((work, index) => (
        <div
          key={index}
          style={{
            marginBottom: '4px',
            padding: '6px 8px',
            backgroundColor: 'white',
            borderRadius: '3px',
            border: '1px solid #e9ecef'
          }}
        >
          <div style={{ fontSize: '12px', lineHeight: '1.4', color: '#475569' }}>
            <div>
              <strong style={{ color: '#1e293b' }}>Work {index + 1}:</strong>{' '}
              <span style={{ color: '#1e293b', fontWeight: 500 }}>{work.name}</span>
            </div>
            {work.templateTitle && (
              <div style={{ marginTop: '2px' }}>
                <strong style={{ color: '#1e293b' }}>Template:</strong> {work.templateTitle}
              </div>
            )}
            {work.frequency !== undefined && (
              <div style={{ marginTop: '2px' }}>
                <strong style={{ color: '#1e293b' }}>Frequency:</strong> {formatPmFrequencyMonths(work.frequency)}
              </div>
            )}
          </div>
        </div>
      ))}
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
        Total: {works.length} {works.length === 1 ? 'work' : 'works'}
      </div>
    </div>
  </div>
);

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
      flexShrink: 0
    }}
  >
    i
  </span>
);

const getTaskCoveringPolicy = (task: MaintenanceTask, policies: MaintenancePolicy[]): MaintenancePolicy | undefined => {
  const matchInput = {
    workType: task.workType,
    state: task.state,
    make: task.make,
    chargerType: task.typePower?.split('|')[0]?.trim()
  };
  return (policies || []).find((policy) => doesMaintenancePolicyCoverTask(policy, matchInput));
};

const getWorksForTaskPolicy = (policy: MaintenancePolicy | undefined, task: MaintenanceTask) => {
  if (!policy) {
    const defaultTemplateTitle = task.templateTitle || (task.workType === 'Station' ? 'Standard AC Charger PM Checklist' : 'Monthly PM for EV Infra');
    return [
      {
        name: task.workTitle || (task.workType === 'Station' ? 'AC Station Routine Inspection' : 'Monthly PM for EV Infra'),
        templateTitle: defaultTemplateTitle,
        frequency: 1
      }
    ];
  }
  if (Array.isArray(policy.assetCarePlan) && policy.assetCarePlan.length > 0) {
    return policy.assetCarePlan.map((plan) => {
      const templateTitle =
        plan.templateTitle ||
        (plan.templateId ? WORK_MOCK_TEMPLATES.find((t) => t.templateId === plan.templateId)?.templateTitle : undefined) ||
        policy.templateTitle;
      return {
        name: plan.work,
        templateTitle,
        frequency: plan.frequencyMonths ?? policy.frequency
      };
    });
  }
  if (Array.isArray(policy.workNames) && policy.workNames.length > 0) {
    return policy.workNames.map((name) => ({
      name,
      templateTitle: policy.templateTitle,
      frequency: policy.frequency
    }));
  }
  if (policy.name || policy.policyName) {
    return [
      {
        name: policy.name || policy.policyName || task.workTitle,
        templateTitle: policy.templateTitle,
        frequency: policy.frequency
      }
    ];
  }
  return [
    {
      name: task.workTitle || 'Preventive Maintenance',
      templateTitle: task.templateTitle || 'Standard AC Charger PM Checklist',
      frequency: 1
    }
  ];
};

const PreventiveMaintenance: React.FC = () => {
  const navigate = useNavigate();
  const [filterType, setFilterType] = useState<'all' | 'due3m' | 'skipped'>('all');
  const [globalSearch, setGlobalSearch] = useState('');
  const [isChecklistModalVisible, setIsChecklistModalVisible] = useState(false);
  const [selectedTask, setSelectedTask] = useState<Task | null>(null);
  const [selectedChecklist, setSelectedChecklist] = useState<Checklist | null>(null);
  const [selectedWorkMeta, setSelectedWorkMeta] = useState<any>(null);
  const [selectedIssueTask, setSelectedIssueTask] = useState<MaintenanceTask | null>(null);
  const [isIssueWorkModalVisible, setIsIssueWorkModalVisible] = useState(false);
  const [issueWorkMode, setIssueWorkMode] = useState<'issue' | 'create'>('issue');
  const [selectedRowKeys, setSelectedRowKeys] = useState<React.Key[]>([]);
  const [bulkIssueTaskIds, setBulkIssueTaskIds] = useState<string[] | null>(null);
  const [maintenancePolicies] = useLocalStorage<MaintenancePolicy[]>(
    MAINTENANCE_POLICY_STORAGE_KEY,
    INITIAL_MAINTENANCE_POLICIES
  );
  const [maintenanceDueFilter, setMaintenanceDueFilter] = useState<[dayjs.Dayjs | null, dayjs.Dayjs | null] | null>(null);
  const [commissionedOnFilter, setCommissionedOnFilter] = useState<[dayjs.Dayjs | null, dayjs.Dayjs | null] | null>(null);
  const [lastMaintenanceFilter, setLastMaintenanceFilter] = useState<[dayjs.Dayjs | null, dayjs.Dayjs | null] | null>(null);
  const [lastServiceDateFilter, setLastServiceDateFilter] = useState<[dayjs.Dayjs | null, dayjs.Dayjs | null] | null>(null);
  const [isExportModalVisible, setIsExportModalVisible] = useState(false);
  const [isGroupedByStationDate, setIsGroupedByStationDate] = useState<boolean>(false);
  const [exportDateRange, setExportDateRange] = useState<any>(null);
  const [exportActiveTab, setExportActiveTab] = useState<string>('export-preventive');
  const [downloadType, setDownloadType] = useState<'maintenance-due' | 'scheduled-dates' | 'actual-dates' | 'preventive-maintenance-monitoring'>('maintenance-due');
  const [tableFilters, setTableFilters] = useState<{
    station?: string | string[];
    status?: string | string[];
    state?: string | string[];
    lead?: string | string[];
    assignees?: string | string[];
    approvers?: string | string[];
    createdBy?: string | string[];
    assignedBy?: string | string[];
    charger?: string | string[];
    typePower?: string | string[];
    soldBy?: string | string[];
    chargerOwnership?: string | string[];
    overdueBy?: string | string[];
    scheduledStartDeviation?: string | string[];
    workType?: string | string[];
  }>({});

  const [visibleColumnKeys, setVisibleColumnKeys] = useLocalStorage<string[]>(
    'pm-visible-columns-v2',
    DEFAULT_VISIBLE_COLUMN_KEYS
  );
  const [expandedColumnGroup, setExpandedColumnGroup] = useState<string | null>(null);

  const groupedColumnConfigOptions = useMemo<ColumnConfigOption[]>(
    () => BASE_PM_COLUMN_CONFIG_OPTIONS,
    []
  );

  const effectiveVisibleColumnKeys = useMemo(() => {
    const next = [...visibleColumnKeys]
    const present = new Set(next)

    groupedColumnConfigOptions.forEach((option) => {
      const childKeys = option.children?.map((child) => child.key) || []
      if (present.has(option.key) && !childKeys.some((key) => present.has(key))) {
        childKeys.forEach((key) => {
          if (!present.has(key)) {
            next.push(key)
            present.add(key)
          }
        })
      }
    })

    return next
  }, [groupedColumnConfigOptions, visibleColumnKeys]);

  useEffect(() => {
    if (visibleColumnKeys.length > 0 && !visibleColumnKeys.includes('lead') && visibleColumnKeys.includes('assigneesCol')) {
      const idx = visibleColumnKeys.indexOf('assigneesCol');
      const next = [...visibleColumnKeys];
      next.splice(idx, 0, 'lead');
      setVisibleColumnKeys(next);
      return;
    }
  }, [visibleColumnKeys, setVisibleColumnKeys]);

  useEffect(() => {
    if (visibleColumnKeys.length > 0 && !visibleColumnKeys.includes('policyName')) {
      const idx = visibleColumnKeys.indexOf('workName');
      const next = [...visibleColumnKeys];
      next.splice(idx >= 0 ? idx : 5, 0, 'policyName');
      setVisibleColumnKeys(next);
      return;
    }
  }, [visibleColumnKeys, setVisibleColumnKeys]);

  useEffect(() => {
    const hasDifferentKeys =
      effectiveVisibleColumnKeys.length !== visibleColumnKeys.length ||
      effectiveVisibleColumnKeys.some((key, index) => visibleColumnKeys[index] !== key);

    if (hasDifferentKeys) {
      setVisibleColumnKeys(effectiveVisibleColumnKeys);
    }
  }, [effectiveVisibleColumnKeys, setVisibleColumnKeys, visibleColumnKeys]);

  const availableColumnOptions = useMemo<ColumnConfigOption[]>(
    () => BASE_PM_COLUMN_CONFIG_OPTIONS,
    []
  );

  const handleColumnOptionToggle = useCallback((option: ColumnConfigOption, checked: boolean) => {
    setVisibleColumnKeys((prevKeys) => {
      const childKeys = option.children?.map((child) => child.key) || []
      const keysToToggle = [option.key, ...childKeys]

      if (!checked) {
        return prevKeys.filter((key) => !keysToToggle.includes(key))
      }

      // Append newly checked keys in click order; leave already-selected keys in place
      const next = [...prevKeys]
      keysToToggle.forEach((key) => {
        if (!next.includes(key)) next.push(key)
      })
      return next
    });
  }, [setVisibleColumnKeys]);

  const handleNestedColumnOptionToggle = useCallback((option: ColumnConfigOption, childKey: string, checked: boolean) => {
    const siblingKeys = option.children?.map((child) => child.key) || [];

    setVisibleColumnKeys((prevKeys) => {
      if (!checked) {
        const next = prevKeys.filter((key) => key !== childKey)
        const hasRemainingSelectedChildren = siblingKeys.some(
          (key) => key !== childKey && next.includes(key)
        )
        if (!hasRemainingSelectedChildren) {
          return next.filter((key) => key !== option.key)
        }
        return next
      }

      const next = [...prevKeys]
      if (!next.includes(option.key)) next.push(option.key)
      if (!next.includes(childKey)) next.push(childKey)
      return next
    });
  }, [setVisibleColumnKeys]);

  // Handle table filter changes
  const handleTableFilterChange = (filters: any) => {
    const newTableFilters: any = {};

    Object.keys(filters).forEach(key => {
      if (filters[key] && filters[key].length > 0) {
        if (key === 'station') {
          newTableFilters.station = filters[key];
        } else if (key === 'state') {
          newTableFilters.state = filters[key];
        } else if (key === 'lead') {
          newTableFilters.lead = filters[key];
        } else if (key === 'assigneesCol') {
          newTableFilters.assignees = filters[key];
        } else if (key === 'createdBy') {
          newTableFilters.createdBy = filters[key];
        } else if (key === 'assignedBy') {
          newTableFilters.assignedBy = filters[key];
        } else if (key === 'status') {
          newTableFilters.status = filters[key];
        } else if (key === 'charger') {
          newTableFilters.charger = filters[key];
        } else if (key === 'typePower') {
          newTableFilters.typePower = filters[key];
        } else if (key === 'soldBy') {
          newTableFilters.soldBy = filters[key];
        } else if (key === 'approvers') {
          newTableFilters.approvers = filters[key];
        } else if (key === 'chargerOwnership') {
          newTableFilters.chargerOwnership = filters[key];
        } else if (key === 'overdueBy') {
          newTableFilters.overdueBy = filters[key];
        } else if (key === 'scheduledStartDeviation') {
          newTableFilters.scheduledStartDeviation = filters[key];
        } else if (key === 'workType') {
          newTableFilters.workType = filters[key];
        }
      }
    });

    setTableFilters(newTableFilters);
  };

  const getControlledFilterValue = (value?: string | string[]) => {
    if (!value) {
      return null;
    }

    return Array.isArray(value) ? value : [value];
  };

  const getStationFilterLabel = (value: string) => {
    const [, stationName, cpId] = value.match(/^(.+)_(.+)$/) || [];

    return stationName && cpId ? `${stationName} / ${cpId}` : value;
  };

  const getChargerFilterLabel = (value: string) => value.replace('_', ' ');

  // Mock data for maintenance tasks with date-shifting and persistence
  const [maintenanceTasks, setMaintenanceTasks] = useState<MaintenanceTask[]>(() => {
    const ALLOWED_PM_TITLES = new Set([
      'Monthly PM for EV Infra',
      'Monthly PM for EV Charger',
      'Half yearly PM for HT Yard',
    ]);
    const PM_SEED_COUNT = 12;

    // Reset the previous seed so the expanded mobile-request sample is shown.
    ;['pm_tasks_state_v11', 'pm_tasks_state_v12', 'pm_tasks_state_v13', 'pm_tasks_state_v14', 'pm_tasks_state_v15', 'pm_tasks_state_v16'].forEach((key) => {
      localStorage.removeItem(key);
    });

    const saved = localStorage.getItem('pm_tasks_state_v17');
    if (saved) {
      try {
        const parsed = JSON.parse(saved);
        // Ignore empty / oversized / unrelated titles so seed stays at 7 PM templates
        if (!Array.isArray(parsed) || parsed.length === 0) {
          throw new Error('Empty saved PM state');
        }
        if (parsed.length !== PM_SEED_COUNT) {
          throw new Error(`Unexpected PM row count: ${parsed.length}`);
        }
        if (parsed.some((task: any) => !ALLOWED_PM_TITLES.has(task.workTitle))) {
          throw new Error('Saved PM state has non-PM template titles');
        }
        if (!parsed[0].state || ['Open', 'Closed', 'On Hold', 'Cancelled'].includes(parsed[0].state)) {
          throw new Error("Old schema");
        }
        return parsed.map((task: any) => {
          const resolved = resolveWorkTemplateByRef(task.templateId || task.templateTitle || task.workTitle)
          const isPmTemplate = ['TMP010', 'TMP011', 'TMP012'].includes(resolved.templateId)
          return {
          ...task,
          workType: task.workType === 'Station' || task.workType === 'Asset' ? task.workType : 'Asset',
          status: task.status === 'Overdue' || task.status === 'Requested' ? 'Unassigned' : task.status,
          typePower: task.typePower || 'DC | 50kW',
          templateId: task.templateId || (isPmTemplate ? resolved.templateId : task.templateId),
          templateTitle: task.templateTitle || (isPmTemplate ? resolved.templateTitle : task.templateTitle),
          mobileRequest: task.mobileRequest || task.status === 'Requested',
          requestedBy: task.requestedBy
            || ((task.mobileRequest || task.status === 'Requested')
              ? (task.createdBy === 'System' ? 'Field Technician' : task.createdBy)
              : undefined),
          requestedAt: task.requestedAt
            || ((task.mobileRequest || task.status === 'Requested') ? dayjs().subtract(30, 'minute').toISOString() : undefined)
        }});
      } catch (e) {
        console.error(e);
      }
    }

    const today = dayjs();
    const taskOffsets: Record<string, number> = {
      '0': 3, '1': 10, '2': 25, '3': 45, '4': 60, '5': 80, '6': 95,
      '7': 12, '8': 16, '9': 20, '10': 28, '11': 32
    };

    const rawMockData: Omit<MaintenanceTask, 'workType'>[] = [
    {
      key: '0',
      id: 'WID:1646',
      serialNumber: 'TWBCE-HU1-4622-131',
      workTitle: 'Monthly PM for EV Infra',
      stationName: 'Pune Central Station',
      cpId: 'CPID-KN-01',
      commissionedOn: '2024-09-01',
      maintenanceDue: '2024-12-01',
      lastService: '2024-09-01',
      workAge: 'Today',
      overdueBy: 'N/A',
      sla: 'N/A',
      status: 'Assigned',
      priority: 1,
      location: 'Shivajinagar',
      make: 'ABB',
      model: 'Terra 54',
      charger: 'ABB Terra 54',
      typePower: 'DC | 50kW',
      chargerOwnership: 'Company',
      soldBy: 'Company',
      state: 'Maharashtra',
      lead: 'John Smith',
      createdBy: 'Admin User',
      assignedBy: 'Andrea Meuschke',
      assignees: ['Tim', 'Laura'],
      templateId: 'TMP010',
      templateTitle: 'Monthly PM for EV Infra',
    },
    {
      key: '1',
      id: 'WID:1647',
      serialNumber: 'TWBCE-HU1-4622-132',
      workTitle: 'Monthly PM for EV Charger',
      stationName: 'Victory Tata Showroom',
      cpId: '1093',
      commissionedOn: '2024-09-02',
      maintenanceDue: '2024-12-02',
      lastService: '2024-09-01',
      workAge: '7 days ago',
      overdueBy: 'N/A',
      sla: 'N/A',
      status: 'Unassigned',
      priority: 2,
      location: 'Erode',
      make: 'ABB',
      model: 'Terra 44',
      charger: 'ABB Terra 44',
      typePower: 'DC | 50kW',
      chargerOwnership: 'Company',
      soldBy: 'Company',
      state: 'Maharashtra',
      lead: 'John Smith',
      createdBy: 'Admin User',
      assignedBy: 'Manager Craig',
      assignees: ['James Carter'],
      templateId: 'TMP011',
      templateTitle: 'Monthly PM for EV Charger',
    },
    {
      key: '2',
      id: 'WID:1648',
      serialNumber: 'TWBCE-HU1-4622-133',
      workTitle: 'Half yearly PM for HT Yard',
      stationName: 'McDonald\'s Vienna',
      cpId: '1094',
      commissionedOn: '2024-08-15',
      maintenanceDue: '2024-11-15',
      lastService: '2024-08-15',
      workAge: '14 days ago',
      overdueBy: 'N/A',
      sla: 'N/A',
      status: 'Unassigned',
      mobileRequest: true,
      priority: 3,
      location: 'Vienna',
      make: 'Delta',
      model: 'ModelZ',
      charger: 'Delta ModelZ',
      typePower: 'AC | 22kW',
      chargerOwnership: 'Client',
      soldBy: 'Third Party',
      state: 'Karnataka',
      lead: 'Sarah Johnson',
      createdBy: 'System',
      assignedBy: 'Marcus Hale',
      assignees: ['Marcus Hale'],
      templateId: 'TMP012',
      templateTitle: 'Half yearly PM for HT Yard',
    },
    {
      key: '3',
      id: 'WID:1649',
      serialNumber: 'TWBCE-HU1-4622-134',
      workTitle: 'Monthly PM for EV Infra',
      stationName: 'Nexus Mall Bangalore',
      cpId: '1097',
      commissionedOn: '2024-05-10',
      maintenanceDue: '2024-08-10',
      lastService: '2024-05-10',
      workAge: '2 days ago',
      overdueBy: 'N/A',
      sla: 'N/A',
      status: 'Working',
      priority: 1,
      location: 'Koramangala',
      make: 'Delta',
      model: 'ModelX',
      charger: 'Delta ModelX',
      typePower: 'DC | 75kW',
      chargerOwnership: 'Client',
      soldBy: 'Company',
      state: 'Karnataka',
      lead: 'Sarah Johnson',
      createdBy: 'Admin User',
      assignedBy: 'Andrea Meuschke',
      assignees: ['Marcus Hale', 'Laura'],
      templateId: 'TMP010',
      templateTitle: 'Monthly PM for EV Infra',
    },
    {
      key: '4',
      id: 'WID:1650',
      serialNumber: 'TWBCE-HU1-4622-135',
      workTitle: 'Monthly PM for EV Charger',
      stationName: 'Highway Stop Plaza',
      cpId: '1098',
      commissionedOn: '2024-06-20',
      maintenanceDue: '2024-09-20',
      lastService: '2024-06-20',
      workAge: '1 day ago',
      overdueBy: 'N/A',
      sla: 'N/A',
      status: 'Under Review',
      priority: 2,
      location: 'Mumbai-Pune Highway',
      make: 'ABB',
      model: 'Terra 124',
      charger: 'ABB Terra 124',
      typePower: 'DC | 120kW',
      chargerOwnership: 'Company',
      soldBy: 'Company',
      state: 'Maharashtra',
      lead: 'John Smith',
      createdBy: 'Admin User',
      assignedBy: 'Manager Craig',
      assignees: ['James Carter'],
      templateId: 'TMP011',
      templateTitle: 'Monthly PM for EV Charger',
    },
    {
      key: '5',
      id: 'WID:1651',
      serialNumber: 'TWBCE-HU1-4622-136',
      workTitle: 'Half yearly PM for HT Yard',
      stationName: 'McDonald\'s Salzburg',
      cpId: '1095',
      commissionedOn: '2024-07-20',
      maintenanceDue: '2024-10-20',
      lastService: '2024-10-20',
      workAge: '2 days ago',
      overdueBy: 'N/A',
      sla: 'N/A',
      status: 'Completed',
      priority: 1,
      location: 'Salzburg',
      make: 'Exicom',
      model: 'ModelY',
      charger: 'Exicom ModelY',
      typePower: 'DC | 60kW',
      chargerOwnership: 'Company',
      soldBy: 'Company',
      state: 'Tamil Nadu',
      lead: 'Mike Wilson',
      createdBy: 'James Carter',
      assignedBy: 'Daniel Brooks',
      assignees: ['Daniel Brooks'],
      templateId: 'TMP012',
      templateTitle: 'Half yearly PM for HT Yard',
    },
    {
      key: '6',
      id: 'WID:1652',
      serialNumber: 'TWBCE-HU1-4622-137',
      workTitle: 'Monthly PM for EV Infra',
      stationName: 'Shell Station Central',
      cpId: '1099',
      commissionedOn: '2024-04-12',
      maintenanceDue: '2024-07-12',
      lastService: '2024-07-12',
      workAge: '5 days ago',
      overdueBy: 'N/A',
      sla: 'N/A',
      status: 'Unassigned',
      priority: 2,
      location: 'Vienna',
      make: 'Kempower',
      model: 'ModelB',
      charger: 'Kempower ModelB',
      typePower: 'DC | 150kW',
      chargerOwnership: 'Client',
      soldBy: 'Third Party',
      state: 'Telangana',
      lead: 'Tom Anderson',
      createdBy: 'Admin User',
      assignedBy: 'Marcus Hale',
      assignees: ['Sarah Johnson'],
      templateId: 'TMP010',
      templateTitle: 'Monthly PM for EV Infra',
    },
    {
      key: '7', id: 'WID:1653', serialNumber: 'TWBCE-HU1-4622-138',
      workTitle: 'Monthly PM for EV Charger', stationName: 'McDonald\'s Vienna', cpId: '1096',
      commissionedOn: '2024-09-01', maintenanceDue: '2024-12-01', lastService: '2024-09-01',
      workAge: '3 days ago', overdueBy: 'N/A', sla: 'N/A', status: 'Unassigned', mobileRequest: true, priority: 2,
      location: 'Vienna', make: 'Delta', model: 'ModelZ', charger: 'Delta ModelZ', typePower: 'AC | 22kW',
      chargerOwnership: 'Client', soldBy: 'Third Party', state: 'Karnataka', lead: 'Sarah Johnson',
      createdBy: 'Field Technician', assignedBy: 'Marcus Hale', assignees: ['Marcus Hale'],
      templateId: 'TMP011', templateTitle: 'Monthly PM for EV Charger',
    },
    {
      key: '8', id: 'WID:1654', serialNumber: 'TWBCE-HU1-4622-139',
      workTitle: 'Monthly PM for EV Infra', stationName: 'McDonald\'s Vienna', cpId: '1102',
      commissionedOn: '2024-09-01', maintenanceDue: '2024-12-01', lastService: '2024-09-01',
      workAge: '1 day ago', overdueBy: 'N/A', sla: 'N/A', status: 'Unassigned', mobileRequest: true, priority: 1,
      location: 'Vienna', make: 'Delta', model: 'ModelZ', charger: 'Delta ModelZ', typePower: 'DC | 50kW',
      chargerOwnership: 'Client', soldBy: 'Third Party', state: 'Karnataka', lead: 'Sarah Johnson',
      createdBy: 'Field Technician', assignedBy: 'Marcus Hale', assignees: ['Marcus Hale'],
      templateId: 'TMP010', templateTitle: 'Monthly PM for EV Infra',
    },
    {
      key: '9', id: 'WID:1655', serialNumber: 'TWBCE-HU1-4622-140',
      workTitle: 'Half yearly PM for HT Yard', stationName: 'Shell Station Central', cpId: '1103',
      commissionedOn: '2024-09-01', maintenanceDue: '2024-12-01', lastService: '2024-09-01',
      workAge: '4 days ago', overdueBy: 'N/A', sla: 'N/A', status: 'Unassigned', mobileRequest: true, priority: 3,
      location: 'Vienna', make: 'Kempower', model: 'ModelB', charger: 'Kempower ModelB', typePower: 'DC | 150kW',
      chargerOwnership: 'Client', soldBy: 'Third Party', state: 'Telangana', lead: 'Tom Anderson',
      createdBy: 'Field Technician', assignedBy: 'Marcus Hale', assignees: ['Sarah Johnson'],
      templateId: 'TMP012', templateTitle: 'Half yearly PM for HT Yard',
    },
    {
      key: '10', id: 'WID:1656', serialNumber: 'TWBCE-HU1-4622-141',
      workTitle: 'Monthly PM for EV Charger', stationName: 'Shell Station Central', cpId: '1104',
      commissionedOn: '2024-09-01', maintenanceDue: '2024-12-01', lastService: '2024-09-01',
      workAge: 'Today', overdueBy: 'N/A', sla: 'N/A', status: 'Unassigned', mobileRequest: true, priority: 2,
      location: 'Vienna', make: 'Kempower', model: 'ModelB', charger: 'Kempower ModelB', typePower: 'DC | 150kW',
      chargerOwnership: 'Client', soldBy: 'Third Party', state: 'Telangana', lead: 'Tom Anderson',
      createdBy: 'Field Technician', assignedBy: 'Marcus Hale', assignees: ['Sarah Johnson'],
      templateId: 'TMP011', templateTitle: 'Monthly PM for EV Charger',
    },
    {
      key: '11', id: 'WID:1657', serialNumber: 'TWBCE-HU1-4622-142',
      workTitle: 'Monthly PM for EV Infra', stationName: 'Nexus Mall Bangalore', cpId: '1105',
      commissionedOn: '2024-09-01', maintenanceDue: '2024-12-01', lastService: '2024-09-01',
      workAge: '2 days ago', overdueBy: 'N/A', sla: 'N/A', status: 'Unassigned', mobileRequest: true, priority: 2,
      location: 'Koramangala', make: 'Delta', model: 'ModelX', charger: 'Delta ModelX', typePower: 'DC | 75kW',
      chargerOwnership: 'Client', soldBy: 'Company', state: 'Karnataka', lead: 'Sarah Johnson',
      createdBy: 'Field Technician', assignedBy: 'Andrea Meuschke', assignees: ['Marcus Hale'],
      templateId: 'TMP010', templateTitle: 'Monthly PM for EV Infra',
    }
    ];

    const stationWorkKeys = new Set(['0', '2', '5']);
    const requestTimeOffsets: Record<string, number> = {
      '2': 45, '7': 38, '8': 22, '9': 55, '10': 15, '11': 72
    };

    const shifted = rawMockData.map(task => {
      const offsetDays = taskOffsets[task.key] || 0;
      const due = today.add(offsetDays, 'day');
      const commissioned = due.subtract(6, 'month');
      const last = due.subtract(3, 'month');

      let status = task.status;
      let overdueStr = 'N/A';
      if (offsetDays < 0) {
        overdueStr = `${Math.abs(offsetDays)} days`;
      }

      const isMobileRequest = task.mobileRequest === true;

      return {
        ...task,
        workType: stationWorkKeys.has(task.key) ? 'Station' as const : 'Asset' as const,
        maintenanceDue: due.format('YYYY-MM-DD'),
        commissionedOn: commissioned.format('YYYY-MM-DD'),
        lastService: last.format('YYYY-MM-DD'),
        overdueBy: overdueStr,
        workAge: (() => {
          const parsed = parseAgeDaysLabel(task.workAge);
          if (parsed !== null) {
            if (parsed === 0) return 'Today';
            return parsed === 1 ? '1 day ago' : `${parsed} days ago`;
          }
          const hash = (task.id || '').split('').reduce((acc, char) => acc + char.charCodeAt(0), 0);
          const days = (hash % 40) + 1;
          return `${days} days ago`;
        })(),
        status: status,
        requestedBy: isMobileRequest
          ? (task.createdBy === 'System' ? 'Field Technician' : task.createdBy)
          : task.requestedBy,
        requestedAt: isMobileRequest
          ? today.subtract(requestTimeOffsets[task.key] || 30, 'minute').toISOString()
          : task.requestedAt,
      };
    });

    localStorage.setItem('pm_tasks_state_v17', JSON.stringify(shifted));
    return shifted;
  });

  const chargingStationTreeData = useMemo(() => {
    const stationMap = new Map()

    maintenanceTasks.forEach(task => {
      const station = task.stationName
      const cpId = task.cpId

      if (!stationMap.has(station)) {
        stationMap.set(station, {
          text: station,
          value: station,
          children: new Map()
        })
      }

      const stationNode = stationMap.get(station)

      if (!stationNode.children.has(cpId)) {
        stationNode.children.set(cpId, {
          text: cpId,
          value: `${station}_${cpId}`
        })
      }
    })

    return Array.from(stationMap.values()).map(station => ({
      ...station,
      children: Array.from(station.children.values())
    }))
  }, [maintenanceTasks])

  // Build tree data for make/model filter
  const makeModelTreeData = useMemo(() => {
    const makeMap = new Map()

    maintenanceTasks.forEach(task => {
      const make = task.make
      const model = task.model
      const makeModelKey = `${make}_${model}`

      if (!makeMap.has(make)) {
        makeMap.set(make, {
          text: make,
          value: make,
          children: new Map()
        })
      }

      const makeNode = makeMap.get(make)

      if (!makeNode.children.has(model)) {
        makeNode.children.set(model, {
          text: model,
          value: makeModelKey
        })
      }
    })

    // Convert Map to array format
    const result = Array.from(makeMap.values()).map(make => ({
      ...make,
      children: Array.from(make.children.values())
    }))

    return result
  }, [maintenanceTasks])

  const handleConnectorClick = (cpId: string) => {
    message.info(`Opening connector details for ${cpId}_1`)
  }


  const getStatusColor = (status: string) => {
    switch (status) {
      case 'Unassigned': return '#ff4d4f';
      case 'Assigned': return '#faad14';
      case 'Accepted': return '#13c2c2';
      case 'Working': return '#1890ff';
      case 'Under Review': return '#722ed1';
      case 'Completed': return '#52c41a';
      case 'Overdue': return '#ff4d4f';
      default: return '#d9d9d9';
    }
  };


  const isTaskInPolicy = useCallback((task: MaintenanceTask) => {
    return isMaintenanceTaskInPolicy(
      {
        workType: task.workType,
        state: task.state,
        make: task.make,
        chargerType: task.typePower?.split('|')[0]?.trim()
      },
      maintenancePolicies
    );
  }, [maintenancePolicies]);

  const isTaskSelectable = useCallback((task: MaintenanceTask) => {
    if (task.skipped) return false;
    if (task.status !== 'Unassigned') return false;
    return isTaskInPolicy(task);
  }, [isTaskInPolicy]);

  const handleIssueWorkClick = (record: MaintenanceTask) => {
    setBulkIssueTaskIds(null);
    setSelectedIssueTask(record);
    setIssueWorkMode('issue');
    setIsIssueWorkModalVisible(true);
  };

  const handleCreatePreventiveWork = () => {
    setBulkIssueTaskIds(null);
    setSelectedIssueTask(null);
    setIssueWorkMode('create');
    setIsIssueWorkModalVisible(true);
  };

  const handleBulkIssueWork = () => {
    const selectedTasks = filteredMaintenanceTasks.filter(
      (task) => selectedRowKeys.includes(task.key) && isTaskSelectable(task)
    );
    if (!selectedTasks.length) {
      message.warning('Select at least one in-policy unassigned work to issue');
      return;
    }
    setBulkIssueTaskIds(selectedTasks.map((task) => task.id));
    setSelectedIssueTask(selectedTasks.length === 1 ? selectedTasks[0] : null);
    setIssueWorkMode('issue');
    setIsIssueWorkModalVisible(true);
  };

  const handleApproveRequests = (requests: MaintenanceTask[]) => {
    if (!requests.length) return;
    setBulkIssueTaskIds(requests.map((task) => task.id));
    setSelectedIssueTask(requests[0]);
    setIssueWorkMode('issue');
    setIsIssueWorkModalVisible(true);
  };

  const handleIssueWorkConfirm = (formData: any) => {
    const dateRange = formData?.dateRange;
    const startValue = Array.isArray(dateRange) ? dateRange[0] : formData?.startDate;
    if (!startValue) {
      message.error('Please select a start date');
      return;
    }
    const selectedDate = typeof startValue === 'string'
      ? startValue
      : startValue.format('YYYY-MM-DD');

    if (formData?.isCreate) {
      const priorityLabel = formData.priority as string;
      const priority =
        priorityLabel === 'Highest' ? 1
          : priorityLabel === 'High' ? 2
            : priorityLabel === 'Medium' ? 3
              : 4;
      const stationName = String(formData.chargingStation || '').split('|')[0].trim();
      const cpId = String(formData.chargePoint || '').trim();
      const primaryAssignment = formData.stationAssignments?.[stationName];

      const nextNum = maintenanceTasks.reduce((max, task) => {
        const match = String(task.id || '').match(/(\d+)/);
        const num = match ? parseInt(match[1], 10) : 0;
        return Math.max(max, num);
      }, 1800) + 1;
      const newTask: MaintenanceTask = {
        key: `created-${Date.now()}`,
        id: `WID:${nextNum}`,
        serialNumber: `SN-${cpId || nextNum}`,
        workTitle: formData.title || formData.templateTitle || 'Preventive Maintenance',
        workType: cpId ? 'Asset' : 'Station',
        stationName: stationName || 'Unknown Station',
        cpId: cpId || '—',
        commissionedOn: dayjs().format('YYYY-MM-DD'),
        maintenanceDue: selectedDate,
        lastService: 'N/A',
        workAge: 'Today',
        overdueBy: 'N/A',
        scheduledStart: selectedDate,
        sla: 'N/A',
        status: 'Assigned',
        state: '',
        lead: primaryAssignment?.teamLead || formData.teamLead || '',
        priority,
        location: '',
        make: '',
        model: '',
        assignees: primaryAssignment?.teamMembers || formData.teamMembers || [],
        createdBy: 'Admin User',
        assignedBy: 'Admin User',
        typePower: 'DC | 50kW',
        chargerOwnership: 'Company',
        soldBy: 'Company',
        charger: '',
        secondaryApprover: primaryAssignment?.secondaryApprover || formData.secondaryApprover,
        primaryApprover: primaryAssignment?.primaryApprover || formData.primaryApprover,
        templateId: formData.template,
        templateTitle: formData.templateTitle || formData.title
      };

      let newAdditionalTasks: MaintenanceTask[] = [];
      if (formData?.linkedWorkIds?.length) {
        const linkedWorks = scheduledPmWorksData.filter((w) => formData.linkedWorkIds.includes(w.id));
        newAdditionalTasks = linkedWorks.map((lw, idx) => {
          const stAssignment = formData.stationAssignments?.[lw.stationName];
          return {
            key: `linked-${Date.now()}-${idx}`,
            id: lw.id,
            serialNumber: lw.serialNumber,
            workTitle: lw.workTitle,
            workType: lw.workScope || (lw.cpId ? 'Asset' : 'Station'),
            stationName: lw.stationName,
            cpId: lw.cpId || '—',
            commissionedOn: dayjs().format('YYYY-MM-DD'),
            maintenanceDue: selectedDate,
            lastService: 'N/A',
            workAge: 'Today',
            overdueBy: 'N/A',
            scheduledStart: selectedDate,
            sla: 'N/A',
            status: 'Assigned',
            state: '',
            lead: stAssignment?.teamLead || lw.assignee || formData.teamLead || '',
            priority: lw.priority || priority,
            location: lw.location || '',
            make: '',
            model: '',
            assignees: stAssignment?.teamMembers || formData.teamMembers || [],
            createdBy: 'Admin User',
            assignedBy: 'Admin User',
            typePower: 'DC | 50kW',
            chargerOwnership: 'Company',
            soldBy: 'Company',
            charger: lw.charger || '',
            secondaryApprover: stAssignment?.secondaryApprover || formData.secondaryApprover,
            primaryApprover: stAssignment?.primaryApprover || formData.primaryApprover,
            templateId: formData.template,
            templateTitle: formData.templateTitle || formData.title
          };
        });
      }

      setMaintenanceTasks((prev) => {
        const existingIds = new Set(newAdditionalTasks.map((t) => t.id));
        const filteredPrev = prev.filter((t) => !existingIds.has(t.id));
        const updated = [newTask, ...newAdditionalTasks, ...filteredPrev];
        localStorage.setItem('pm_tasks_state_v17', JSON.stringify(updated));
        return updated;
      });
      if (newAdditionalTasks.length > 0) {
        message.success(`1 work created and ${newAdditionalTasks.length} linked works issued successfully!`);
      }
      setIsIssueWorkModalVisible(false);
      setSelectedIssueTask(null);
      setBulkIssueTaskIds(null);
      setIssueWorkMode('issue');
      return;
    }

    const idsToUpdate = formData?.bulkItemIds?.length
      ? formData.bulkItemIds
      : bulkIssueTaskIds?.length
        ? bulkIssueTaskIds
        : [formData?.originalData?.id || selectedIssueTask?.id].filter(Boolean) as string[];

    const allIds = Array.from(new Set([...idsToUpdate, ...(formData?.linkedWorkIds || [])]));

    if (!allIds.length) {
      message.error('No work selected to issue');
      return;
    }

    const priorityLabel = formData.priority as string | undefined;
    const priorityFromForm =
      priorityLabel === 'Highest' ? 1
        : priorityLabel === 'High' ? 2
          : priorityLabel === 'Medium' ? 3
            : priorityLabel === 'Low' ? 4
              : undefined;

    setMaintenanceTasks((prev) => {
      const bulkById = new Map<string, { templateId?: string; templateTitle?: string; workTitle?: string }>(
        (formData?.bulkItems || []).map((item: { id: string; templateId?: string; templateTitle?: string; workTitle?: string }) => [
          item.id,
          item
        ])
      );
      const existingIds = new Set(prev.map((t) => t.id));

      const updated = prev.map((task) => {
        if (!allIds.includes(task.id)) return task;
        const bulkItem = bulkById.get(task.id);
        const stAssignment = formData.stationAssignments?.[task.stationName];
        return {
          ...task,
          status: 'Assigned' as const,
          scheduledStart: selectedDate,
          maintenanceDue: selectedDate,
          overdueBy: 'N/A',
          priority: priorityFromForm ?? task.priority,
          lead: stAssignment?.teamLead || formData.teamLead || task.lead,
          assignees: stAssignment?.teamMembers || formData.teamMembers || task.assignees,
          secondaryApprover: stAssignment?.secondaryApprover || formData.secondaryApprover,
          primaryApprover: stAssignment?.primaryApprover || formData.primaryApprover,
          templateId: bulkItem?.templateId || formData.template || task.templateId,
          templateTitle: bulkItem?.templateTitle || formData.templateTitle || task.templateTitle || task.workTitle,
          workTitle: bulkItem?.workTitle || formData.title || task.workTitle
        };
      });

      const missingLinked = (formData?.linkedWorkIds || []).filter((id: string) => !existingIds.has(id));
      if (missingLinked.length > 0) {
        const extraWorks = scheduledPmWorksData.filter((w) => missingLinked.includes(w.id));
        const extraTasks: MaintenanceTask[] = extraWorks.map((lw, idx) => {
          const stAssignment = formData.stationAssignments?.[lw.stationName];
          return {
            key: `linked-${Date.now()}-${idx}`,
            id: lw.id,
            serialNumber: lw.serialNumber,
            workTitle: lw.workTitle,
            workType: lw.workScope || (lw.cpId ? 'Asset' : 'Station'),
            stationName: lw.stationName,
            cpId: lw.cpId || '—',
            commissionedOn: dayjs().format('YYYY-MM-DD'),
            maintenanceDue: selectedDate,
            lastService: 'N/A',
            workAge: 'Today',
            overdueBy: 'N/A',
            scheduledStart: selectedDate,
            sla: 'N/A',
            status: 'Assigned',
            state: '',
            lead: stAssignment?.teamLead || lw.assignee || formData.teamLead || '',
            priority: lw.priority || 2,
            location: lw.location || '',
            make: '',
            model: '',
            assignees: stAssignment?.teamMembers || formData.teamMembers || [],
            createdBy: 'Admin User',
            assignedBy: 'Admin User',
            typePower: 'DC | 50kW',
            chargerOwnership: 'Company',
            soldBy: 'Company',
            charger: lw.charger || '',
            secondaryApprover: stAssignment?.secondaryApprover || formData.secondaryApprover,
            primaryApprover: stAssignment?.primaryApprover || formData.primaryApprover,
            templateId: formData.template,
            templateTitle: formData.templateTitle || formData.title
          };
        });
        const combined = [...extraTasks, ...updated];
        localStorage.setItem('pm_tasks_state_v17', JSON.stringify(combined));
        return combined;
      }

      localStorage.setItem('pm_tasks_state_v17', JSON.stringify(updated));
      return updated;
    });

    if (allIds.length > 1) {
      message.success(`${allIds.length} works issued successfully`);
    }
    setSelectedRowKeys([]);
    setBulkIssueTaskIds(null);
    setIsIssueWorkModalVisible(false);
    setSelectedIssueTask(null);
    setIssueWorkMode('issue');
  };

  const handleSkipWorkpack = (record: MaintenanceTask) => {
    Modal.confirm({
      title: 'Manual Skip PM Workpack',
      content: `Are you sure you want to skip the preventive maintenance workpack for CPID ${record.cpId} (Serial Number: ${record.serialNumber})?`,
      okText: 'Skip Workpack',
      okType: 'danger',
      cancelText: 'Cancel',
      onOk: () => {
        const offsetSaved = localStorage.getItem('pm_skip_offset_days');
        const offsetDays = offsetSaved ? parseInt(offsetSaved, 10) : 30;

        const originalDueDate = dayjs(record.maintenanceDue);
        const newDueDate = originalDueDate.add(offsetDays, 'day');

        setMaintenanceTasks(prev => {
          const updated = prev.map(task => {
            if (task.id === record.id) {
              return {
                ...task,
                skipped: true,
                status: 'Unassigned' as const,
                maintenanceDue: newDueDate.format('YYYY-MM-DD'),
                overdueBy: 'N/A'
              };
            }
            return task;
          });
          localStorage.setItem('pm_tasks_state_v17', JSON.stringify(updated));
          return updated;
        });

        message.success(`Workpack skipped successfully! Next maintenance rescheduled to ${newDueDate.format('D MMM YYYY')} (${offsetDays} days offset).`);
      }
    });
  };

  const typePowerTreeData = useMemo(() => {
    const typeMap = new Map()

    maintenanceTasks.forEach(task => {
      const type = task.typePower || 'Unknown';
      if (!typeMap.has(type)) {
        typeMap.set(type, {
          text: type,
          value: type,
        })
      }
    })

    return Array.from(typeMap.values())
  }, [maintenanceTasks])

  const columns = useMemo(() => {
    const baseColumns: any[] = [
      {
        title: 'ID',
        dataIndex: 'id',
        key: 'id',

        sorter: (a: MaintenanceTask, b: MaintenanceTask) => (a.id || '').localeCompare(b.id || ''),
        width: 120,
        className: 'id-col',
        fixed: 'left' as const,
        ellipsis: true,
        render: (text: string, record: MaintenanceTask) => (
          <span style={{ cursor: 'pointer', fontWeight: 500 }} onClick={() => navigate('/work-details/' + record.id, { state: { workData: record } })}>
            {text}
          </span>
        ),
      },
      {
        title: 'Charging Station',
        dataIndex: 'stationName',
        key: 'station',

        sorter: (a: MaintenanceTask, b: MaintenanceTask) => (a.stationName || '').localeCompare(b.stationName || ''),
        width: 180,
        fixed: 'left' as const,
        ellipsis: true,
        filters: chargingStationTreeData,
        filteredValue: getControlledFilterValue(tableFilters.station),
        filterDropdown: (props: any) => (
          <CustomTreeFilterDropdown
            {...props}
            treeData={chargingStationTreeData}
            placeholder="Search stations"
          />
        ),
        onFilter: (value: boolean | React.Key, record: MaintenanceTask) => {
          const selectedValue = String(value);

          if (selectedValue === record.stationName) {
            return true;
          }

          return selectedValue === `${record.stationName}_${record.cpId}`;
        },
        render: (stationName: string, record: MaintenanceTask) => (
          <div>
            <div>{stationName}</div>
            <div>
              <Typography.Link
                style={{ fontSize: '12px', padding: 0, height: 'auto', color: '#E23151' }}
                onClick={() => handleConnectorClick(record.cpId)}
              >
                {record.cpId}_1
              </Typography.Link>
            </div>
          </div>
        ),
      },
      {
        title: 'Charger Details',
        dataIndex: 'serialNumber',
        key: 'charger',

        sorter: (a: MaintenanceTask, b: MaintenanceTask) => (a.charger || '').localeCompare(b.charger || ''),
        width: 210,
        fixed: 'left' as const,
        ellipsis: true,
        filters: makeModelTreeData,
        filteredValue: getControlledFilterValue(tableFilters.charger),
        filterDropdown: (props: any) => (
          <CustomTreeFilterDropdown
            {...props}
            treeData={makeModelTreeData}
            placeholder="Search charger details"
          />
        ),
        onFilter: (value: boolean | React.Key, record: MaintenanceTask) => {
          const selectedValue = String(value);

          if (selectedValue === record.make) {
            return true;
          }

          return selectedValue === `${record.make}_${record.model}`;
        },
        render: (serialNumber: string, record: MaintenanceTask) => (
          <div>
            <div
              style={{
                fontSize: '13px',
                color: '#E23151',
                fontWeight: 400,
                cursor: 'pointer',
                textDecoration: 'underline',
                marginBottom: '4px'
              }}
              onClick={() => navigate(`/serial-numbers/${serialNumber}`)}
            >
              {serialNumber}
            </div>
            <div style={{ fontSize: '12px', color: '#9ca3af', fontWeight: 500 }}>
              {record.make} {record.model}
            </div>
          </div>
        ),
      },
      {
        title: 'Type | Power',
        dataIndex: 'typePower',
        key: 'typePower',

        sorter: (a: MaintenanceTask, b: MaintenanceTask) => (a.typePower || '').localeCompare(b.typePower || ''),
        width: 120,
        filters: typePowerTreeData,
        onFilter: (value: any, record: MaintenanceTask) => record.typePower === value,
        render: (text: string) => <span style={{ fontSize: '13px' }}>{text || '-'}</span>
      },
      {
        title: 'Work Type',
        dataIndex: 'workType',
        key: 'workType',

        sorter: (a: MaintenanceTask, b: MaintenanceTask) => (a.workType || '').localeCompare(b.workType || ''),
        width: 110,
        filteredValue: getControlledFilterValue(tableFilters.workType),
        filters: [
          { text: 'Station', value: 'Station' },
          { text: 'Asset', value: 'Asset' }
        ],
        filterMultiple: true,
        onFilter: (value: boolean | React.Key, record: MaintenanceTask) =>
          record.workType === String(value),
        render: (workType: 'Station' | 'Asset') => (
          <Tag
            color={workType === 'Station' ? 'purple' : 'cyan'}
            style={{
              border: 'none',
              borderRadius: '4px',
              fontWeight: 500
            }}
          >
            {workType}
          </Tag>
        )
      },
      {
        title: 'Policy Name',
        dataIndex: 'policyName',
        key: 'policyName',
        width: 190,
        ellipsis: true,
        sorter: (a: MaintenanceTask, b: MaintenanceTask) => {
          const polA = getTaskCoveringPolicy(a, maintenancePolicies)?.policyName || (a.workType === 'Station' ? 'Quarterly AC Station General PM' : 'Monthly India Charger Fleet PM');
          const polB = getTaskCoveringPolicy(b, maintenancePolicies)?.policyName || (b.workType === 'Station' ? 'Quarterly AC Station General PM' : 'Monthly India Charger Fleet PM');
          return polA.localeCompare(polB);
        },
        render: (_: any, record: MaintenanceTask) => {
          const policy = getTaskCoveringPolicy(record, maintenancePolicies);
          const policyName = policy?.policyName || policy?.name || (record.workType === 'Station' ? 'Quarterly AC Station General PM' : 'Monthly India Charger Fleet PM');
          const hoverContent = policyName ? renderPolicyHoverCard([policyName]) : null;

          return (
            <span style={{ display: 'inline-flex', alignItems: 'center', gap: '6px', maxWidth: '100%' }}>
              <span style={{ fontSize: '13px', color: '#262626', fontWeight: 500, overflow: 'hidden', textOverflow: 'ellipsis', whiteSpace: 'nowrap' }} title={policyName}>
                {policyName}
              </span>
              {policyName && (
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
                  {renderInstallationInfoIcon()}
                </Tooltip>
              )}
            </span>
          );
        }
      },
      {
        title: 'Work Name',
        dataIndex: 'workTitle',
        key: 'workName',

        sorter: (a: MaintenanceTask, b: MaintenanceTask) => (a.workTitle || '').localeCompare(b.workTitle || ''),
        width: 150,
        fixed: 'left' as const,
        ellipsis: true,
        render: (title: string) => title || 'Preventive Maintenance'
      },
      {
        title: 'Team Lead',
        dataIndex: 'lead',
        key: 'lead',
        width: 150,
        ellipsis: true,
        sorter: (a: MaintenanceTask, b: MaintenanceTask) => (a.lead || '').localeCompare(b.lead || ''),
        filteredValue: getControlledFilterValue(tableFilters.lead),
        filters: Array.from(new Set(maintenanceTasks.map(t => t.lead).filter(Boolean))).sort().map(name => ({ text: name, value: name })),
        filterMultiple: true,
        onFilter: (value: boolean | React.Key, record: MaintenanceTask) => {
          return record.lead === String(value);
        },
        render: (lead: string) => {
          if (!lead) return <span>-</span>;
          return (
            <Tag
              style={{
                margin: 0,
                fontSize: '13px',
                padding: '2px 6px',
                height: '20px',
                lineHeight: '16px',
                backgroundColor: '#1890ff',
                color: '#ffffff',
                border: '1px solid #1890ff',
                borderRadius: '4px',
                whiteSpace: 'nowrap',
                maxWidth: '130px',
                overflow: 'hidden',
                textOverflow: 'ellipsis'
              }}
            >
              {lead}
            </Tag>
          );
        }
      },
      {
        title: 'Assignees',
        key: 'assigneesCol',

        sorter: (a: MaintenanceTask, b: MaintenanceTask) => {
          const aAssignees = (a.assignees || []).filter(m => m !== a.lead);
          const bAssignees = (b.assignees || []).filter(m => m !== b.lead);
          const aFirst = aAssignees[0] || '';
          const bFirst = bAssignees[0] || '';
          return aFirst.localeCompare(bFirst);
        },
        width: 250,
        ellipsis: true,
        filteredValue: getControlledFilterValue(tableFilters.assignees),
        filters: Array.from(new Set(maintenanceTasks.flatMap(t => (t.assignees || []).filter(a => a !== t.lead)))).filter(Boolean).sort().map(name => ({ text: name, value: name })),
        filterMultiple: true,
        onFilter: (value: boolean | React.Key, record: MaintenanceTask) => {
          const assignees = (record.assignees || []).filter(a => a !== record.lead);
          return assignees.includes(String(value));
        },
        render: (_: any, record: MaintenanceTask) => {
          const lead = record.lead;
          const assignees = (record.assignees || []).filter(a => a !== lead);
          
          if (assignees.length === 0) return <span>-</span>;
  
          const displayMembers = assignees.slice(0, 2);
          const remainingCount = assignees.length - displayMembers.length;
  
          return (
            <span style={{ display: 'flex', flexWrap: 'nowrap', gap: '4px', alignItems: 'center', overflow: 'hidden' }}>
              {displayMembers.map((member, index) => (
                <Tag
                  key={index}
                  style={{
                    margin: 0,
                    fontSize: '13px',
                    padding: '2px 6px',
                    height: '20px',
                    lineHeight: '16px',
                    backgroundColor: '#e6f7ff',
                    color: '#1890ff',
                    border: '1px solid #91d5ff',
                    borderRadius: '4px',
                    flexShrink: 0,
                    whiteSpace: 'nowrap',
                    overflow: 'hidden',
                    textOverflow: 'ellipsis',
                    maxWidth: '90px'
                  }}
                >
                  {member}
                </Tag>
              ))}
              {remainingCount > 0 && (
                <Tooltip
                  title={
                    <div>
                      {assignees.slice(2).map((member, index) => (
                        <div key={index} style={{ fontSize: '12px', marginBottom: '2px' }}>
                          {member}
                        </div>
                      ))}
                    </div>
                  }
                  placement="top"
                >
                  <Tag
                    style={{
                      margin: 0,
                      fontSize: '13px',
                      padding: '2px 6px',
                      height: '20px',
                      lineHeight: '16px',
                      cursor: 'pointer',
                      backgroundColor: '#f0f0f0',
                      color: '#666666',
                      border: '1px solid #d9d9d9',
                      borderRadius: '4px',
                      flexShrink: 0,
                      whiteSpace: 'nowrap'
                    }}
                  >
                    +{remainingCount}
                  </Tag>
                </Tooltip>
              )}
            </span>
          );
        },
      },
      {
        title: 'Approvers',
        key: 'approvers',

        sorter: (a: MaintenanceTask, b: MaintenanceTask) => { const aFirst = a.approvers?.[0] || ''; const bFirst = b.approvers?.[0] || ''; return aFirst.localeCompare(bFirst); },
        filteredValue: getControlledFilterValue(tableFilters.approvers),
        filters: Array.from(new Set(maintenanceTasks.flatMap(t => t.approvers || ['Alex Manager', 'Sam Reviewer']))).filter(Boolean).sort().map(name => ({ text: name, value: name })),
        filterMultiple: true,
        onFilter: (value: boolean | React.Key, record: MaintenanceTask) => {
          const approvers = record.approvers?.length ? record.approvers : ['Alex Manager', 'Sam Reviewer'];
          return approvers.includes(String(value));
        },
        width: 250,
        ellipsis: true,
        render: (_: any, record: MaintenanceTask) => {
          let uniqueApprovers = record.approvers || [];
          if (uniqueApprovers.length === 0) {
            // Mock approvers if empty to satisfy UI requirement
            uniqueApprovers = ['Alex Manager', 'Sam Reviewer'];
          }
  
          const displayMembers = uniqueApprovers.slice(0, 2);
          const remainingCount = uniqueApprovers.length - displayMembers.length;
  
          return (
            <span style={{ display: 'flex', flexWrap: 'nowrap', gap: '4px', alignItems: 'center', overflow: 'hidden' }}>
              {displayMembers.map((member, index) => {
                const isPrimary = index === 0;
                return (
                  <Tag
                    key={index}
                    style={{
                      margin: 0,
                      fontSize: '13px',
                      padding: '2px 6px',
                      height: '20px',
                      lineHeight: '16px',
                      backgroundColor: isPrimary ? '#1890ff' : '#e6f7ff',
                      color: isPrimary ? '#ffffff' : '#1890ff',
                      border: isPrimary ? '1px solid #1890ff' : '1px solid #91d5ff',
                      flexShrink: 0,
                      whiteSpace: 'nowrap',
                      overflow: 'hidden',
                      textOverflow: 'ellipsis',
                      maxWidth: isPrimary ? '120px' : '120px'
                    }}
                  >
                    {member}
                  </Tag>
                );
              })}
              {remainingCount > 0 && (
                <Tooltip
                  title={
                    <div>
                      {uniqueApprovers.slice(2).map((member, index) => (
                        <div key={index} style={{ fontSize: '12px', marginBottom: '2px' }}>
                          {member}
                        </div>
                      ))}
                    </div>
                  }
                  placement="top"
                >
                  <Tag
                    style={{
                      margin: 0,
                      fontSize: '13px',
                      padding: '2px 6px',
                      height: '20px',
                      lineHeight: '16px',
                      cursor: 'pointer',
                      backgroundColor: '#f0f0f0',
                      color: '#666666',
                      border: '1px solid #d9d9d9',
                      flexShrink: 0,
                      whiteSpace: 'nowrap'
                    }}
                  >
                    +{remainingCount}
                  </Tag>
                </Tooltip>
              )}
            </span>
          );
        },
      },
      {
        title: 'Charger Ownership',
        dataIndex: 'chargerOwnership',
        key: 'chargerOwnership',

        sorter: (a: MaintenanceTask, b: MaintenanceTask) => (a.chargerOwnership || '').localeCompare(b.chargerOwnership || ''),
        width: 110,
        filters: [
          { text: 'Company', value: 'Company' },
          { text: 'Client', value: 'Client' }
        ],
        filterMultiple: true,
        onFilter: (value: boolean | React.Key, record: MaintenanceTask) => {
          return record.chargerOwnership.toLowerCase() === String(value).toLowerCase();
        },
        render: (ownership: string) => ownership,
      },
      {
        title: 'Sold By',
        dataIndex: 'soldBy',
        key: 'soldBy',

        sorter: (a: MaintenanceTask, b: MaintenanceTask) => (a.soldBy || '').localeCompare(b.soldBy || ''),
        width: 100,
        filters: [
          { text: 'Company', value: 'Company' },
          { text: 'Third Party', value: 'Third Party' }
        ],
        filterMultiple: true,
        onFilter: (value: boolean | React.Key, record: MaintenanceTask) => {
          return record.soldBy.toLowerCase() === String(value).toLowerCase();
        },
        render: (soldBy: string) => soldBy,
      },
      {
        title: 'State',
        dataIndex: 'state',
        key: 'state',
        width: 130,
        ellipsis: true,
        filteredValue: getControlledFilterValue(tableFilters.state),
        filters: Array.from(new Set(maintenanceTasks.map(t => t.state).filter(Boolean))).sort().map(name => ({ text: name, value: name })),
        filterMultiple: true,
        onFilter: (value: boolean | React.Key, record: MaintenanceTask) => {
          return record.state === String(value);
        },
        sorter: (a: MaintenanceTask, b: MaintenanceTask) => (a.state || '').localeCompare(b.state || ''),
        sortDirections: ['ascend', 'descend'] as SortOrder[],
        render: (state: string) => state || '-',
      },
      {
        title: 'Commissioned on',
        dataIndex: 'commissionedOn',
        key: 'commissionedOn',
        width: 120,
        filterDropdown: ({ setSelectedKeys, selectedKeys, confirm, clearFilters }: any) => (
          <div style={{ padding: 8 }}>
            <DatePicker.RangePicker
              value={selectedKeys[0] || null}
              onChange={(dates) => setSelectedKeys(dates ? [dates] : [])}
              style={{ marginBottom: 8, display: 'flex' }}
            />
            <div style={{ display: 'flex', justifyContent: 'space-between' }}>
              <Button type="primary" onClick={() => confirm()} size="small" style={{ width: 90 }}>Search</Button>
              <Button onClick={() => { clearFilters(); confirm(); }} size="small" style={{ width: 90 }}>Reset</Button>
            </div>
          </div>
        ),
        onFilter: (value: any, record: MaintenanceTask) => {
          if (!value || value.length !== 2 || !value[0] || !value[1]) return true;
          const [start, end] = value;
          const date = dayjs(record.commissionedOn);
          return (date.isAfter(start, 'day') || date.isSame(start, 'day')) && (date.isBefore(end, 'day') || date.isSame(end, 'day'));
        },
        sorter: (a: MaintenanceTask, b: MaintenanceTask) => new Date(a.commissionedOn).getTime() - new Date(b.commissionedOn).getTime(),
        sortDirections: ['ascend', 'descend'] as SortOrder[],
        render: (date: string) => dayjs(date).format('D MMM YYYY')
      },
      {
        title: 'Unassigned Work Age',
        key: 'unassignedWorkAge',
        width: 165,
        filterDropdown: (props: any) => (
          <NumberFilterDropdown {...props} title="Unassigned Work Age" />
        ),
        onFilter: (value: any, record: MaintenanceTask) =>
          matchesWorkAgeRange(getStatusAgeDays(record, 'unassignedWorkAge'), value),
        sorter: (a: MaintenanceTask, b: MaintenanceTask) =>
          getStatusAgeDays(a, 'unassignedWorkAge') - getStatusAgeDays(b, 'unassignedWorkAge'),
        sortDirections: ['ascend', 'descend'] as SortOrder[],
        render: (_: any, record: MaintenanceTask) => {
          const days = Math.max(0, getStatusAgeDays(record, 'unassignedWorkAge'));
          return days === 0 ? <span style={{ color: '#8c8c8c' }}>-</span> : <span>{days} days</span>;
        }
      },
      {
        title: (
          <span style={{ display: 'inline-flex', alignItems: 'center', gap: 6 }}>
            Maintenance Due
            <Tooltip title="Scheduled date by which the preventive maintenance work should be completed">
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
                  flexShrink: 0
                }}
              >
                i
              </span>
            </Tooltip>
          </span>
        ),
        dataIndex: 'maintenanceDue',
        key: 'maintenanceDue',
        width: 160,
        filterDropdown: ({ setSelectedKeys, selectedKeys, confirm, clearFilters }: any) => (
          <div style={{ padding: 8 }}>
            <DatePicker.RangePicker
              value={selectedKeys[0] || null}
              onChange={(dates) => setSelectedKeys(dates ? [dates] : [])}
              style={{ marginBottom: 8, display: 'flex' }}
            />
            <div style={{ display: 'flex', justifyContent: 'space-between' }}>
              <Button type="primary" onClick={() => confirm()} size="small" style={{ width: 90 }}>Search</Button>
              <Button onClick={() => { clearFilters(); confirm(); }} size="small" style={{ width: 90 }}>Reset</Button>
            </div>
          </div>
        ),
        onFilter: (value: any, record: MaintenanceTask) => {
          if (!value || value.length !== 2 || !value[0] || !value[1]) return true;
          const [start, end] = value;
          const date = dayjs(record.maintenanceDue);
          return (date.isAfter(start, 'day') || date.isSame(start, 'day')) && (date.isBefore(end, 'day') || date.isSame(end, 'day'));
        },
        sorter: (a: MaintenanceTask, b: MaintenanceTask) => new Date(a.maintenanceDue).getTime() - new Date(b.maintenanceDue).getTime(),
        sortDirections: ['ascend', 'descend'] as SortOrder[],
        render: (date: string) => dayjs(date).format('D MMM YYYY')
      },
      {
        title: (
          <div style={{ display: 'flex', alignItems: 'center', gap: 6 }}>
            Maintenance due deviation
            <Tooltip title="Difference between the Maintenance Due date and the actual work execution date">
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
                  flexShrink: 0
                }}
              >
                i
              </span>
            </Tooltip>
          </div>
        ),
        dataIndex: 'overdueBy',
        key: 'overdueBy',
        width: 170,
        filteredValue: getControlledFilterValue(tableFilters.overdueBy),
        filters: [
          { text: 'Delayed', value: 'Delayed' },
          { text: 'Ahead', value: 'Ahead' },
          { text: 'On-Time', value: 'On-Time' }
        ],
        filterMultiple: true,
        onFilter: (value: boolean | React.Key, record: MaintenanceTask) => {
          const deviationDays = dayjs(record.maintenanceDue).startOf('day').diff(dayjs().startOf('day'), 'day');
          const deviationStatus = deviationDays < 0 ? 'Delayed' : deviationDays > 0 ? 'Ahead' : 'On-Time';
          return deviationStatus === String(value);
        },
        sorter: (a: MaintenanceTask, b: MaintenanceTask) => {
          const aDays = dayjs(a.maintenanceDue).startOf('day').diff(dayjs().startOf('day'), 'day');
          const bDays = dayjs(b.maintenanceDue).startOf('day').diff(dayjs().startOf('day'), 'day');
          return aDays - bDays;
        },
        sortDirections: ['ascend', 'descend'] as SortOrder[],
        render: (_val: string, record: MaintenanceTask) => {
          const deviationDays = dayjs(record.maintenanceDue).startOf('day').diff(dayjs().startOf('day'), 'day');

          if (deviationDays < 0) {
            return <span style={{ color: '#ff4d4f', fontWeight: 500 }}>{Math.abs(deviationDays)}d delay</span>;
          }

          if (deviationDays > 0) {
            return <span style={{ color: '#52c41a', fontWeight: 500 }}>{deviationDays}d ahead</span>;
          }

          return <span style={{ color: '#1677ff', fontWeight: 500 }}>On-Time</span>;
        }
      },
      {
        title: (
          <div style={{ display: 'flex', alignItems: 'center', gap: 6 }}>
            Scheduled start deviation
            <Tooltip title="Difference between the Scheduled Start date and actual date (shows '-' for unissued works)">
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
                  flexShrink: 0
                }}
              >
                i
              </span>
            </Tooltip>
          </div>
        ),
        dataIndex: 'scheduledStartDeviation',
        key: 'scheduledStartDeviation',
        width: 180,
        filteredValue: getControlledFilterValue(tableFilters.scheduledStartDeviation),
        filters: [
          { text: 'Delayed', value: 'Delayed' },
          { text: 'Ahead', value: 'Ahead' },
          { text: 'On-Time', value: 'On-Time' }
        ],
        filterMultiple: true,
        onFilter: (value: boolean | React.Key, record: MaintenanceTask) => {
          if (record.status === 'Unassigned') {
            return String(value) === '-' || String(value) === 'Not Issued';
          }
          const schedDate = record.scheduledStart || record.maintenanceDue;
          const deviationDays = dayjs(schedDate).startOf('day').diff(dayjs().startOf('day'), 'day');
          const deviationStatus = deviationDays < 0 ? 'Delayed' : deviationDays > 0 ? 'Ahead' : 'On-Time';
          return deviationStatus === String(value);
        },
        sorter: (a: MaintenanceTask, b: MaintenanceTask) => {
          // Unassigned works show "-" and sort to the end
          const getDeviationDays = (task: MaintenanceTask) => {
            if (task.status === 'Unassigned') return Number.POSITIVE_INFINITY;
            const schedDate = task.scheduledStart || task.maintenanceDue;
            return dayjs(schedDate).startOf('day').diff(dayjs().startOf('day'), 'day');
          };
          return getDeviationDays(a) - getDeviationDays(b);
        },
        sortDirections: ['ascend', 'descend'] as SortOrder[],
        render: (_val: string, record: MaintenanceTask) => {
          if (record.status === 'Unassigned') {
            return <span style={{ color: '#8c8c8c' }}>-</span>;
          }
          const schedDate = record.scheduledStart || record.maintenanceDue;
          const deviationDays = dayjs(schedDate).startOf('day').diff(dayjs().startOf('day'), 'day');

          if (deviationDays < 0) {
            return <span style={{ color: '#ff4d4f', fontWeight: 500 }}>{Math.abs(deviationDays)}d delay</span>;
          }

          if (deviationDays > 0) {
            return <span style={{ color: '#52c41a', fontWeight: 500 }}>{deviationDays}d ahead</span>;
          }

          return <span style={{ color: '#1677ff', fontWeight: 500 }}>On-Time</span>;
        }
      },
      {
        title: (
          <div style={{ display: 'flex', alignItems: 'center', gap: 6 }}>
            Total Work Age
            <Tooltip title="Total number of days since the preventive maintenance work was created/issued">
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
                  flexShrink: 0
                }}
              >
                i
              </span>
            </Tooltip>
          </div>
        ),
        dataIndex: 'workAge',
        key: 'workAge',
        width: 140,
        filterDropdown: (props: any) => (
          <NumberFilterDropdown {...props} title="Total Work Age" />
        ),
        onFilter: (value: any, record: MaintenanceTask) => {
          return matchesWorkAgeRange(getStatusAgeDays(record, 'workAge'), value);
        },
        sorter: (a: MaintenanceTask, b: MaintenanceTask) =>
          getStatusAgeDays(a, 'workAge') - getStatusAgeDays(b, 'workAge'),
        sortDirections: ['ascend', 'descend'] as SortOrder[],
        render: (_val: string, record: MaintenanceTask) => {
          const days = Math.max(0, getStatusAgeDays(record, 'workAge'));
          if (days === 0) return '0 days';
          return `${days} days`;
        }
      },
      {
        title: (
          <div style={{ display: 'flex', alignItems: 'center', gap: 6 }}>
            Assigned Work Age
            <Tooltip title="Number of days work remained in Assigned status">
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
                  flexShrink: 0
                }}
              >
                i
              </span>
            </Tooltip>
          </div>
        ),
        key: 'assignedWorkAge',
        width: 150,
        filterDropdown: (props: any) => (
          <NumberFilterDropdown {...props} title="Assigned Work Age" />
        ),
        onFilter: (value: any, record: MaintenanceTask) => {
          return matchesWorkAgeRange(getStatusAgeDays(record, 'assignedWorkAge'), value);
        },
        sorter: (a: MaintenanceTask, b: MaintenanceTask) =>
          getStatusAgeDays(a, 'assignedWorkAge') - getStatusAgeDays(b, 'assignedWorkAge'),
        sortDirections: ['ascend', 'descend'] as SortOrder[],
        render: (_: any, record: MaintenanceTask) => {
          const days = Math.max(0, getStatusAgeDays(record, 'assignedWorkAge'));
          if (days === 0) return <span style={{ color: '#8c8c8c' }}>-</span>;
          return <span>{days} days</span>;
        }
      },
      {
        title: (
          <div style={{ display: 'flex', alignItems: 'center', gap: 6 }}>
            Accepted Work Age
            <Tooltip title="Number of days work remained in Accepted status">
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
                  flexShrink: 0
                }}
              >
                i
              </span>
            </Tooltip>
          </div>
        ),
        key: 'acceptedWorkAge',
        width: 150,
        filterDropdown: (props: any) => (
          <NumberFilterDropdown {...props} title="Accepted Work Age" />
        ),
        onFilter: (value: any, record: MaintenanceTask) => {
          return matchesWorkAgeRange(getStatusAgeDays(record, 'acceptedWorkAge'), value);
        },
        sorter: (a: MaintenanceTask, b: MaintenanceTask) =>
          getStatusAgeDays(a, 'acceptedWorkAge') - getStatusAgeDays(b, 'acceptedWorkAge'),
        sortDirections: ['ascend', 'descend'] as SortOrder[],
        render: (_: any, record: MaintenanceTask) => {
          const days = Math.max(0, getStatusAgeDays(record, 'acceptedWorkAge'));
          if (days === 0) return <span style={{ color: '#8c8c8c' }}>-</span>;
          return <span>{days} days</span>;
        }
      },
      {
        title: (
          <div style={{ display: 'flex', alignItems: 'center', gap: 6 }}>
            Working Work Age
            <Tooltip title="Number of days work remained in Working status">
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
                  flexShrink: 0
                }}
              >
                i
              </span>
            </Tooltip>
          </div>
        ),
        key: 'workingWorkAge',
        width: 150,
        filterDropdown: (props: any) => (
          <NumberFilterDropdown {...props} title="Working Work Age" />
        ),
        onFilter: (value: any, record: MaintenanceTask) => {
          return matchesWorkAgeRange(getStatusAgeDays(record, 'workingWorkAge'), value);
        },
        sorter: (a: MaintenanceTask, b: MaintenanceTask) =>
          getStatusAgeDays(a, 'workingWorkAge') - getStatusAgeDays(b, 'workingWorkAge'),
        sortDirections: ['ascend', 'descend'] as SortOrder[],
        render: (_: any, record: MaintenanceTask) => {
          const days = Math.max(0, getStatusAgeDays(record, 'workingWorkAge'));
          if (days === 0) return <span style={{ color: '#8c8c8c' }}>-</span>;
          return <span>{days} days</span>;
        }
      },
      {
        title: (
          <div style={{ display: 'flex', alignItems: 'center', gap: 6 }}>
            Under review (Pri approver) work age
            <Tooltip title="Number of days work remained under review with Primary Approver">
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
                  flexShrink: 0
                }}
              >
                i
              </span>
            </Tooltip>
          </div>
        ),
        key: 'underReviewApprover1WorkAge',
        width: 210,
        filterDropdown: (props: any) => (
          <NumberFilterDropdown {...props} title="Under review (Pri approver) age" />
        ),
        onFilter: (value: any, record: MaintenanceTask) => {
          return matchesWorkAgeRange(getStatusAgeDays(record, 'underReviewApprover1WorkAge'), value);
        },
        sorter: (a: MaintenanceTask, b: MaintenanceTask) =>
          getStatusAgeDays(a, 'underReviewApprover1WorkAge') - getStatusAgeDays(b, 'underReviewApprover1WorkAge'),
        sortDirections: ['ascend', 'descend'] as SortOrder[],
        render: (_: any, record: MaintenanceTask) => {
          const days = Math.max(0, getStatusAgeDays(record, 'underReviewApprover1WorkAge'));
          if (days === 0) return <span style={{ color: '#8c8c8c' }}>-</span>;
          return <span>{days} days</span>;
        }
      },
      {
        title: (
          <div style={{ display: 'flex', alignItems: 'center', gap: 6 }}>
            Under review (Sec approver) work age
            <Tooltip title="Number of days work remained under review with Secondary Approver">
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
                  flexShrink: 0
                }}
              >
                i
              </span>
            </Tooltip>
          </div>
        ),
        key: 'underReviewApprover2WorkAge',
        width: 210,
        filterDropdown: (props: any) => (
          <NumberFilterDropdown {...props} title="Under review (Sec approver) age" />
        ),
        onFilter: (value: any, record: MaintenanceTask) => {
          return matchesWorkAgeRange(getStatusAgeDays(record, 'underReviewApprover2WorkAge'), value);
        },
        sorter: (a: MaintenanceTask, b: MaintenanceTask) =>
          getStatusAgeDays(a, 'underReviewApprover2WorkAge') - getStatusAgeDays(b, 'underReviewApprover2WorkAge'),
        sortDirections: ['ascend', 'descend'] as SortOrder[],
        render: (_: any, record: MaintenanceTask) => {
          const days = Math.max(0, getStatusAgeDays(record, 'underReviewApprover2WorkAge'));
          if (days === 0) return <span style={{ color: '#8c8c8c' }}>-</span>;
          return <span>{days} days</span>;
        }
      },
      {
        title: 'Completed on',
        dataIndex: 'lastService',
        key: 'lastService',
        width: 120,
        filterDropdown: ({ setSelectedKeys, selectedKeys, confirm, clearFilters }: any) => (
          <div style={{ padding: 8 }}>
            <DatePicker.RangePicker
              value={selectedKeys[0] || null}
              onChange={(dates) => setSelectedKeys(dates ? [dates] : [])}
              style={{ marginBottom: 8, display: 'flex' }}
            />
            <div style={{ display: 'flex', justifyContent: 'space-between' }}>
              <Button type="primary" onClick={() => confirm()} size="small" style={{ width: 90 }}>Search</Button>
              <Button onClick={() => { clearFilters(); confirm(); }} size="small" style={{ width: 90 }}>Reset</Button>
            </div>
          </div>
        ),
        onFilter: (value: any, record: MaintenanceTask) => {
          if (!value || value.length !== 2 || !value[0] || !value[1]) return true;
          const [start, end] = value;
          const date = dayjs(record.lastService);
          return (date.isAfter(start, 'day') || date.isSame(start, 'day')) && (date.isBefore(end, 'day') || date.isSame(end, 'day'));
        },
        sorter: (a: MaintenanceTask, b: MaintenanceTask) => new Date(a.lastService).getTime() - new Date(b.lastService).getTime(),
        sortDirections: ['ascend', 'descend'] as SortOrder[],
        render: (date: string) => dayjs(date).format('D MMM YYYY')
      },
      {
        title: 'Work Status',
        dataIndex: 'status',
        key: 'status',
        fixed: 'right' as const,

        sorter: (a: MaintenanceTask, b: MaintenanceTask) => (a.status || '').localeCompare(b.status || ''),
        width: 100,
        filteredValue: getControlledFilterValue(tableFilters.status),
        filters: [
          { text: 'Unassigned', value: 'Unassigned' },
          { text: 'Assigned', value: 'Assigned' },
          { text: 'Accepted', value: 'Accepted' },
          { text: 'Working', value: 'Working' },
          { text: 'Under Review', value: 'Under Review' },
          { text: 'Completed', value: 'Completed' }
        ],
        onFilter: (value: boolean | React.Key, record: MaintenanceTask) =>
          record.status === value,
        render: (status: string) => {
          let tagColor = 'default';
          let displayLabel = status;
          if (status === 'Completed') tagColor = 'green';
          else if (status === 'Working') tagColor = 'blue';
          else if (status === 'Assigned') tagColor = 'orange';
          else if (status === 'Under Review') tagColor = 'purple';
          else if (status === 'Unassigned') tagColor = 'red';
          
          return (
            <Tag
              color={tagColor}
              style={{
                color: getStatusColor(status),
                fontWeight: 600,
                borderRadius: '4px'
              }}
            >
              {displayLabel}
            </Tag>
          );
        },
      }
    ];

    const columnsByKey = new Map(
      baseColumns.map((col) => [col.key as string, col])
    );
    const filteredBaseColumns = effectiveVisibleColumnKeys
      .map((key) => columnsByKey.get(key))
      .filter((col): col is (typeof baseColumns)[number] => Boolean(col));

    filteredBaseColumns.push({
      title: 'Action',
      key: 'action',
      width: 148,
      fixed: 'right' as const,
      render: (_: any, record: MaintenanceTask) => {
        const hasEarlierUnissued = maintenanceTasks.some(t => 
          t.cpId === record.cpId && 
          t.id !== record.id && 
          dayjs(t.maintenanceDue).isBefore(dayjs(record.maintenanceDue)) &&
          t.status === 'Unassigned' && 
          !t.skipped
        );

        return (
          <Space size={8} className="pm-action-cell">
            {record.mobileRequest && record.status === 'Unassigned' && !record.skipped ? (
              <div className="pm-action-pair">
                <Tooltip title="Approve">
                  <Button
                    type="primary"
                    size="small"
                    className="pm-action-btn pm-action-btn--approve"
                    aria-label="Approve"
                    icon={<FontAwesomeIcon icon={faCheck} />}
                    onClick={() => handleIssueWorkClick(record)}
                  />
                </Tooltip>
                <Tooltip title="Reject">
                  <Button
                    danger
                    size="small"
                    className="pm-action-btn pm-action-btn--reject"
                    aria-label="Reject"
                    icon={<FontAwesomeIcon icon={faTimes} />}
                    onClick={() => handleRejectTask(record.id)}
                  />
                </Tooltip>
              </div>
            ) : record.status === 'Unassigned' && !record.skipped ? (
              <Tooltip title={hasEarlierUnissued ? 'Previous sequence work must be issued first' : undefined}>
                <span>
                  <Button
                    type="primary"
                    danger
                    size="small"
                    className="pm-action-btn pm-action-btn--issue"
                    disabled={hasEarlierUnissued}
                    onClick={() => handleIssueWorkClick(record)}
                  >
                    + Issue work
                  </Button>
                </span>
              </Tooltip>
            ) : record.skipped ? (
              <Tag color="orange" className="pm-action-tag">
                Skipped
              </Tag>
            ) : (
              <Button
                type="default"
                size="small"
                className="pm-action-btn pm-action-btn--view"
                icon={<FontAwesomeIcon icon={faEye} />}
                onClick={() => handleViewWork(record.id)}
              >
                View Work
              </Button>
            )}
          </Space>
        );
      }
    });

    return filteredBaseColumns;
  }, [effectiveVisibleColumnKeys, filterType, chargingStationTreeData, makeModelTreeData, navigate, tableFilters, maintenanceTasks, maintenancePolicies]);

  const tableScrollX = useMemo(
    () => columns.reduce((total, col: any) => total + (Number(col.width) || 0), 0),
    [columns]
  );

  const handleChecklistSave = (checklist: Checklist) => {
    setSelectedChecklist(checklist);
  };

  const handleChecklistModalClose = () => {
    setIsChecklistModalVisible(false);
    setSelectedTask(null);
    setSelectedChecklist(null);
    setSelectedWorkMeta(null);
  };

  const handleRejectTasks = (ids: string[]) => {
    setMaintenanceTasks(prev => {
      const updated = prev.filter(t => !ids.includes(t.id));
      localStorage.setItem('pm_tasks_state_v17', JSON.stringify(updated));
      return updated;
    });
    setSelectedRowKeys((prev) => prev.filter((key) => !ids.includes(String(key))));
    message.success(`${ids.length === 1 ? 'PM request' : `${ids.length} PM requests`} rejected`);
  };

  const handleRejectTask = (id: string) => {
    handleRejectTasks([id]);
  };

  const handleTaskUpdate = (_taskId: string, _updates: Partial<Task>) => {
  };

  const handleWorkStatusChange = (status: string) => {
    if (!selectedTask) return;

    setMaintenanceTasks((prev) => {
      const updated = prev.map((task) =>
        task.id === selectedTask.id
          ? {
              ...task,
              status: status as MaintenanceTask['status'],
              lastService: status === 'Completed' ? dayjs().format('YYYY-MM-DD') : task.lastService
            }
          : task
      );
      localStorage.setItem('pm_tasks_state_v17', JSON.stringify(updated));
      return updated;
    });
    setSelectedWorkMeta((prev: any) => prev ? { ...prev, status } : prev);
  };


  const handleViewWork = (taskId: string) => {
    const maintenanceTask = maintenanceTasks.find(t => t.id === taskId);
    if (maintenanceTask) {
      // Convert MaintenanceTask to Task format for ChecklistModal
      const task: Task = {
        id: maintenanceTask.id,
        title: maintenanceTask.workTitle,
        description: `Maintenance task for ${maintenanceTask.stationName} - ${maintenanceTask.serialNumber}`,
        stage: 'executive-project' as any,
        priority: maintenanceTask.priority === 1 ? 'urgent' : maintenanceTask.priority === 2 ? 'high' : maintenanceTask.priority === 3 ? 'medium' : 'low',
        assignee: (maintenanceTask.assignees && maintenanceTask.assignees.length > 0) ? maintenanceTask.assignees[0] : 'Unassigned',
        dueDate: maintenanceTask.maintenanceDue,
        startDate: maintenanceTask.maintenanceDue || '2024-01-20',
        dateRange: [
          maintenanceTask.maintenanceDue || '2024-01-20',
          maintenanceTask.maintenanceDue || '2024-01-20'
        ] as any,
        completed: maintenanceTask.status === 'Completed',
        createdAt: maintenanceTask.commissionedOn,
        updatedAt: maintenanceTask.lastService,
        actualHours: 0,
        estimatedHours: 8,
        tags: [maintenanceTask.status, maintenanceTask.location]
      };

      const matchedTemplate = resolveWorkTemplateByRef(
        maintenanceTask.templateId || maintenanceTask.templateTitle || maintenanceTask.workTitle
      );
      const usePmWorkChecklist = ['TMP010', 'TMP011', 'TMP012'].includes(matchedTemplate.templateId);
      const mapTemplateDataType = (dataType?: string): Checklist['items'][number]['type'] => {
        switch ((dataType || '').toLowerCase()) {
          case 'number':
            return 'number';
          case 'textarea':
            return 'textarea';
          case 'image':
          case 'media':
            return 'image';
          case 'date':
            return 'date';
          case 'select':
          case 'dropdown':
          case 'radio':
            return 'select';
          case 'document':
            return 'document';
          case 'video':
            return 'video';
          case 'email':
            return 'email';
          case 'none':
            return 'none';
          default:
            return 'string';
        }
      };

      const dummyChecklistItems: Checklist['items'] = [
        {
          id: '1',
          type: 'string',
          label: 'Inspect charging station hardware',
          required: true
        },
        {
          id: '2',
          type: 'string',
          label: 'Check electrical connections',
          required: true
        },
        {
          id: '3',
          type: 'string',
          label: 'Test charging functionality',
          required: true
        },
        {
          id: '4',
          type: 'string',
          label: 'Update firmware if needed',
          required: false
        },
        {
          id: '5',
          type: 'string',
          label: 'Clean station components',
          required: false
        },
        {
          id: '6',
          type: 'image',
          label: 'Upload photos of the station & charger after maintenance',
          required: true,
          options: [
            'Overview of charging station & parking bay',
            'Close-up of charger cabinet & screen condition',
            'Surrounding area / cable management accessories',
            'Commercial DC fast charger dual-gun inspection',
            'Cable alley & terminal connection verification',
            'Main LT / DB panel & breaker switch inspection',
            'Earthing pit & ground integrity measurement',
            'Charging gun, inlet & contact pins cleanliness'
          ],
          value: [
            '/images/pm/pm-1.png',
            '/images/pm/pm-2.jpeg',
            '/images/pm/pm-3.webp',
            '/images/pm/pm-4.jpg',
            '/images/pm/pm-5.jpg',
            '/images/pm/pm-6.jpg',
            '/images/pm/pm-7.webp',
            '/images/pm/pm-8.webp'
          ]
        },
        {
          id: '7',
          type: 'document',
          label: 'Attach the maintenance report and spare list',
          required: false,
          options: ['Maintenance report', 'Spare parts list'],
          value: ['Maintenance report', 'Spare parts list'].map((label) => exampleDocumentName(label))
        },
        {
          id: '8',
          type: 'image',
          label: 'Component & internal cleaning verification photos',
          required: false,
          options: [
            'Internal component blower cleaning & dust removal',
            'Surge protection device & MFM meter readings',
            'Canopy structural check & foundation bolt tightness',
            'Safety signage & fire extinguisher readiness'
          ],
          value: [
            '/images/pm/pm-9.jpg',
            '/images/pm/pm-10.jpg',
            '/images/pm/pm-11.webp',
            '/images/pm/pm-12.webp'
          ]
        }
      ];

      const checklist: Checklist = {
        taskId: maintenanceTask.id,
        items: usePmWorkChecklist
          ? getTemplateTasks(matchedTemplate).map((templateTask) => ({
              id: templateTask.id,
              type: isDocumentEvidenceItem(templateTask)
                ? 'document'
                : mapTemplateDataType(templateTask.dataType),
              label: templateTask.description,
              required: templateTask.required,
              options: exampleAttachmentRemarks(templateTask) ?? templateTask.options,
              placeholder: templateTask.description,
              dataType: templateTask.dataType,
              optionLinkedTaskIds: templateTask.optionLinkedTaskIds,
              defaultValue: templateTask.defaultValue,
              isReadOnly: templateTask.isReadOnly,
              value: exampleAttachmentValues(templateTask) ?? (templateTask.isReadOnly ? templateTask.defaultValue : undefined),
              choiceStyle: templateTask.dataType === 'radio' ? 'radio' : undefined,
              itemKind: templateTask.itemKind
            }))
          : dummyChecklistItems
      };

      const workMeta = {
        workId: maintenanceTask.id,
        createdBy: maintenanceTask.createdBy || 'Admin User',
        requestedBy: maintenanceTask.requestedBy || maintenanceTask.createdBy || 'Admin User',
        assignedBy: maintenanceTask.assignedBy || 'Manager Craig',
        lead: (maintenanceTask.assignees && maintenanceTask.assignees.length > 0) ? maintenanceTask.assignees[0] : maintenanceTask.lead || 'John Smith',
        secondaryApprover: maintenanceTask.secondaryApprover || 'Alex Turner',
        primaryApprover: maintenanceTask.primaryApprover || 'Sarah Johnson',
        status: maintenanceTask.status || 'Assigned',
        sla: 'NA',
        workAge: (() => {
          const days = Math.max(dayjs().diff(dayjs(maintenanceTask.commissionedOn || maintenanceTask.lastService || '2024-01-20'), 'day'), 0);
          if (days === 0) return '0 days';
          return `${days} days`;
        })(),
        stationName: maintenanceTask.stationName,
        chargePoint: maintenanceTask.cpId || '-',
        stationContact: 'Not Available',
        scheduledDateDisplay: (() => {
          const start = maintenanceTask.maintenanceDue ? dayjs(maintenanceTask.maintenanceDue) : dayjs('2024-01-20');
          return `${start.format('D MMM YYYY')} – ${start.format('D MMM YYYY')}`;
        })(),
        slaDetails: 'N/A',
        location: maintenanceTask.location || maintenanceTask.stationName,
        templateId: usePmWorkChecklist ? matchedTemplate.templateId : (maintenanceTask.templateId || 'work-tpl-1'),
        templateTitle: usePmWorkChecklist
          ? matchedTemplate.templateTitle
          : (maintenanceTask.templateTitle || maintenanceTask.workTitle)
      };

      setSelectedTask(task);
      setSelectedChecklist(checklist);
      setSelectedWorkMeta(workMeta);
      setIsChecklistModalVisible(true);
    }
  };

  // Handle export button click
  const handleExportClick = () => {
    setIsExportModalVisible(true);
  };

  // Handle export modal confirm
  const handleExportConfirm = (tab: string) => {
    if (!exportDateRange) {
        message.warning('Please select a date range first');
        return;
    }

    let reportName = 'Export Preventive';
    if (tab === 'export-preventive') {
        if (downloadType === 'maintenance-due') reportName = 'Maintenance Due';
        else if (downloadType === 'scheduled-dates') reportName = 'Scheduled Dates';
        else if (downloadType === 'actual-dates') reportName = 'Actual Dates';
    } else {
        reportName = 'Preventive Maintenance Monitoring';
    }

    message.success(`Exporting ${reportName} report data for selected date range...`);
    setIsExportModalVisible(false);
    setExportDateRange(null);
  };

  // Handle export modal cancel
  const handleExportCancel = () => {
    setIsExportModalVisible(false);
    setExportDateRange(null);
  };

  // Filter tasks based on global search, three-way filter selection, and maintenance due filter
  const filteredMaintenanceTasks = useMemo(() => {
    let filtered = maintenanceTasks;

    // Apply the three-way filter selection first!
    if (filterType === 'due3m') {
      const today = dayjs();
      const threeMonthsLater = today.add(3, 'month');
      filtered = filtered.filter(task =>
        task.skipped !== true &&
        task.status !== 'Completed' &&
        dayjs(task.maintenanceDue).isBefore(threeMonthsLater)
      );
    } else if (filterType === 'all') {
      filtered = filtered.filter(task => task.skipped !== true);
    } else if (filterType === 'skipped') {
      filtered = filtered.filter(task => task.skipped === true);
    }

    // Apply global search filter
    if (globalSearch.trim()) {
      const searchTerm = globalSearch.toLowerCase();
      filtered = filtered.filter(task =>
        task.id.toLowerCase().includes(searchTerm) ||
        task.serialNumber.toLowerCase().includes(searchTerm) ||
        task.workTitle.toLowerCase().includes(searchTerm) ||
        task.workType.toLowerCase().includes(searchTerm) ||
        task.stationName.toLowerCase().includes(searchTerm) ||
        task.location.toLowerCase().includes(searchTerm) ||
        task.cpId.toLowerCase().includes(searchTerm) ||
        task.state.toLowerCase().includes(searchTerm) ||
        task.lead.toLowerCase().includes(searchTerm) ||
        (task.assignees?.join(', ') || '').toLowerCase().includes(searchTerm) ||
        task.createdBy.toLowerCase().includes(searchTerm) ||
        task.assignedBy.toLowerCase().includes(searchTerm) ||
        task.status.toLowerCase().includes(searchTerm) ||
        task.commissionedOn.toLowerCase().includes(searchTerm) ||
        task.maintenanceDue.toLowerCase().includes(searchTerm) ||
        task.lastService.toLowerCase().includes(searchTerm) ||
        task.workAge.toLowerCase().includes(searchTerm) ||
        task.sla.toLowerCase().includes(searchTerm) ||
        task.typePower?.toLowerCase().includes(searchTerm) || false ||
        task.chargerOwnership.toLowerCase().includes(searchTerm) ||
        task.soldBy.toLowerCase().includes(searchTerm) ||
        task.charger.toLowerCase().includes(searchTerm)
      );
    }

    // Apply maintenance due filter
    if (maintenanceDueFilter && maintenanceDueFilter[0] && maintenanceDueFilter[1]) {
      const startDate = maintenanceDueFilter[0].format('YYYY-MM-DD');
      const endDate = maintenanceDueFilter[1].format('YYYY-MM-DD');
      filtered = filtered.filter(task => {
        const taskDate = task.maintenanceDue;
        return taskDate >= startDate && taskDate <= endDate;
      });
    }

    if (tableFilters.workType && tableFilters.workType.length > 0) {
      const filterValues = Array.isArray(tableFilters.workType)
        ? tableFilters.workType
        : [tableFilters.workType];
      filtered = filtered.filter(task =>
        filterValues.some(filterValue => task.workType === String(filterValue))
      );
    }

    // Apply charging station filter (station-level and CPID-level selections)
    if (tableFilters.station && tableFilters.station.length > 0) {
      const filterValues = Array.isArray(tableFilters.station)
        ? tableFilters.station
        : [tableFilters.station];
      filtered = filtered.filter(task =>
        filterValues.some(filterValue => {
          const selectedValue = String(filterValue);

          return selectedValue === task.stationName || selectedValue === `${task.stationName}_${task.cpId}`;
        })
      );
    }

    // Apply charger details filter (make-level and make/model-level selections)
    if (tableFilters.charger && tableFilters.charger.length > 0) {
      const filterValues = Array.isArray(tableFilters.charger)
        ? tableFilters.charger
        : [tableFilters.charger];
      filtered = filtered.filter(task =>
        filterValues.some(filterValue => {
          const selectedValue = String(filterValue);

          return selectedValue === task.make || selectedValue === `${task.make}_${task.model}`;
        })
      );
    }

    // Apply charger type filter (case-insensitive, multiple selection)
    if (tableFilters.typePower && tableFilters.typePower.length > 0) {
      const filterValues = Array.isArray(tableFilters.typePower)
        ? tableFilters.typePower
        : [tableFilters.typePower];
      filtered = filtered.filter(task =>
        filterValues.some(filterValue =>
          task.typePower === filterValue
        )
      );
    }

    // Apply sold by filter (case-insensitive, multiple selection)
    if (tableFilters.soldBy && tableFilters.soldBy.length > 0) {
      const filterValues = Array.isArray(tableFilters.soldBy)
        ? tableFilters.soldBy
        : [tableFilters.soldBy];
      filtered = filtered.filter(task =>
        filterValues.some(filterValue =>
          task.soldBy.toLowerCase() === String(filterValue).toLowerCase()
        )
      );
    }

    // Apply charger ownership filter (case-insensitive, multiple selection)
    if (tableFilters.chargerOwnership && tableFilters.chargerOwnership.length > 0) {
      const filterValues = Array.isArray(tableFilters.chargerOwnership)
        ? tableFilters.chargerOwnership
        : [tableFilters.chargerOwnership];
      filtered = filtered.filter(task =>
        filterValues.some(filterValue =>
          task.chargerOwnership.toLowerCase() === String(filterValue).toLowerCase()
        )
      );
    }

    // Apply deviation filter
    if (tableFilters.overdueBy && tableFilters.overdueBy.length > 0) {
      const filterValues = Array.isArray(tableFilters.overdueBy)
        ? tableFilters.overdueBy
        : [tableFilters.overdueBy];
      filtered = filtered.filter(task => {
        const deviationDays = dayjs(task.maintenanceDue).startOf('day').diff(dayjs().startOf('day'), 'day');
        const deviationStatus = deviationDays < 0 ? 'Delayed' : deviationDays > 0 ? 'Ahead' : 'On-Time';
        return filterValues.includes(deviationStatus);
      });
    }

    // Apply scheduled start deviation filter
    if (tableFilters.scheduledStartDeviation && tableFilters.scheduledStartDeviation.length > 0) {
      const filterValues = Array.isArray(tableFilters.scheduledStartDeviation)
        ? tableFilters.scheduledStartDeviation
        : [tableFilters.scheduledStartDeviation];
      filtered = filtered.filter(task => {
        if (task.status === 'Unassigned') {
          return filterValues.includes('-') || filterValues.includes('Not Issued');
        }
        const schedDate = task.scheduledStart || task.maintenanceDue;
        const deviationDays = dayjs(schedDate).startOf('day').diff(dayjs().startOf('day'), 'day');
        const deviationStatus = deviationDays < 0 ? 'Delayed' : deviationDays > 0 ? 'Ahead' : 'On-Time';
        return filterValues.includes(deviationStatus);
      });
    }


    // Apply state filter
    if (tableFilters.state && tableFilters.state.length > 0) {
      const filterValues = Array.isArray(tableFilters.state) ? tableFilters.state : [tableFilters.state];
      filtered = filtered.filter(task => filterValues.includes(task.state));
    }

    // Apply lead filter
    if (tableFilters.lead && tableFilters.lead.length > 0) {
      const filterValues = Array.isArray(tableFilters.lead) ? tableFilters.lead : [tableFilters.lead];
      filtered = filtered.filter(task => filterValues.includes(task.lead));
    }

    // Apply assignee filter
    if (tableFilters.assignees && tableFilters.assignees.length > 0) {
      const filterValues = Array.isArray(tableFilters.assignees) ? tableFilters.assignees : [tableFilters.assignees];
      filtered = filtered.filter(task => (task.assignees || []).some(a => filterValues.includes(a)));
    }

    // Apply created by filter
    if (tableFilters.createdBy && tableFilters.createdBy.length > 0) {
      const filterValues = Array.isArray(tableFilters.createdBy) ? tableFilters.createdBy : [tableFilters.createdBy];
      filtered = filtered.filter(task => filterValues.includes(task.createdBy));
    }

    // Apply assigned by filter
    if (tableFilters.assignedBy && tableFilters.assignedBy.length > 0) {
      const filterValues = Array.isArray(tableFilters.assignedBy) ? tableFilters.assignedBy : [tableFilters.assignedBy];
      filtered = filtered.filter(task => filterValues.includes(task.assignedBy));
    }

    // Apply status filter
    if (tableFilters.status && tableFilters.status.length > 0) {
      const filterValues = Array.isArray(tableFilters.status)
        ? tableFilters.status
        : [tableFilters.status];
      filtered = filtered.filter(task => filterValues.includes(task.status));
    }

    // Apply commissioned on filter
    if (commissionedOnFilter && commissionedOnFilter[0] && commissionedOnFilter[1]) {
      const startDate = commissionedOnFilter[0].format('YYYY-MM-DD');
      const endDate = commissionedOnFilter[1].format('YYYY-MM-DD');
      filtered = filtered.filter(task => {
        const taskDate = task.commissionedOn;
        return taskDate >= startDate && taskDate <= endDate;
      });
    }

    // Apply last maintenance filter
    if (lastMaintenanceFilter && lastMaintenanceFilter[0] && lastMaintenanceFilter[1]) {
      const startDate = lastMaintenanceFilter[0].format('YYYY-MM-DD');
      const endDate = lastMaintenanceFilter[1].format('YYYY-MM-DD');
      filtered = filtered.filter(task => {
        const taskDate = task.lastService;
        return taskDate >= startDate && taskDate <= endDate;
      });
    }

    // Apply last service date filter
    if (lastServiceDateFilter && lastServiceDateFilter[0] && lastServiceDateFilter[1]) {
      const startDate = lastServiceDateFilter[0].format('YYYY-MM-DD');
      const endDate = lastServiceDateFilter[1].format('YYYY-MM-DD');
      filtered = filtered.filter(task => {
        const taskDate = task.lastService;
        return taskDate >= startDate && taskDate <= endDate;
      });
    }

    // Sort by ascending order of Maintenance due
    filtered = [...filtered].sort((a, b) => {
      return new Date(a.maintenanceDue).getTime() - new Date(b.maintenanceDue).getTime();
    });

    return filtered;
  }, [maintenanceTasks, filterType, globalSearch, maintenanceDueFilter, commissionedOnFilter, lastMaintenanceFilter, lastServiceDateFilter, tableFilters]);

  const rowSelection = useMemo(() => ({
    selectedRowKeys,
    onChange: (keys: React.Key[]) => setSelectedRowKeys(keys),
    getCheckboxProps: (record: MaintenanceTask) => {
      const inPolicy = isTaskInPolicy(record);
      const canIssue = record.status === 'Unassigned' && !record.skipped;
      const isMobileRequest = record.mobileRequest && record.status === 'Unassigned' && !record.skipped;
      const disabled = !isMobileRequest && (!inPolicy || !canIssue);
      let title: string | undefined;
      if (isMobileRequest) title = 'Select to accept or reject this mobile request';
      else if (!inPolicy) title = 'Not covered by a PM policy';
      else if (!canIssue) title = 'Only unassigned works can be issued';
      return {
        disabled,
        name: record.id,
        title
      };
    },
    columnWidth: 48,
    fixed: true as const
  }), [selectedRowKeys, isTaskSelectable, isTaskInPolicy]);

  const pendingMobileRequestGroups = useMemo(() => {
    const groups = new Map<string, MaintenanceTask[]>();
    maintenanceTasks
      .filter((task) => task.mobileRequest && task.status === 'Unassigned')
      .forEach((task) => {
        const stationName = task.stationName || 'Unknown Station';
        groups.set(stationName, [...(groups.get(stationName) || []), task]);
      });

    return Array.from(groups, ([stationName, tasks]) => ({ stationName, tasks }));
  }, [maintenanceTasks]);


  // Compute PM Work Groups clustered by same station and dates within ±15 days
  const pmWorkGroups = useMemo(() => {
    if (!isGroupedByStationDate) return [];

    // Group tasks by stationName
    const stationMap: Record<string, MaintenanceTask[]> = {};
    filteredMaintenanceTasks.forEach((task) => {
      const st = task.stationName || 'Unknown Station';
      if (!stationMap[st]) stationMap[st] = [];
      stationMap[st].push(task);
    });

    const groups: Array<{
      key: string;
      stationName: string;
      state: string;
      location: string;
      minDueDate: dayjs.Dayjs;
      maxDueDate: dayjs.Dayjs;
      dateRangeLabel: string;
      tasks: MaintenanceTask[];
    }> = [];

    Object.entries(stationMap).forEach(([stationName, tasks]) => {
      // Sort tasks by due date
      const sorted = [...tasks].sort((a, b) => {
        const dA = dayjs(a.maintenanceDue);
        const dB = dayjs(b.maintenanceDue);
        return dA.valueOf() - dB.valueOf();
      });

      let currentCluster: MaintenanceTask[] = [];
      let clusterAnchorDate: dayjs.Dayjs | null = null;

      sorted.forEach((task) => {
        const taskDate = dayjs(task.maintenanceDue);
        if (!clusterAnchorDate) {
          clusterAnchorDate = taskDate;
          currentCluster.push(task);
        } else {
          const diffDays = Math.abs(taskDate.diff(clusterAnchorDate, 'day'));
          if (diffDays <= 15) {
            currentCluster.push(task);
          } else {
            // Finalize previous cluster
            const dates = currentCluster.map((t) => dayjs(t.maintenanceDue));
            const minD = dates.reduce((min, d) => (d.isBefore(min) ? d : min), dates[0]);
            const maxD = dates.reduce((max, d) => (d.isAfter(max) ? d : max), dates[0]);
            groups.push({
              key: `${stationName}-${minD.format('YYYYMMDD')}`,
              stationName,
              state: currentCluster[0].state || 'TN',
              location: currentCluster[0].location || stationName,
              minDueDate: minD,
              maxDueDate: maxD,
              dateRangeLabel: `${minD.format('D MMM YYYY')} – ${maxD.format('D MMM YYYY')}`,
              tasks: currentCluster
            });

            // Start new cluster
            currentCluster = [task];
            clusterAnchorDate = taskDate;
          }
        }
      });

      if (currentCluster.length > 0 && clusterAnchorDate) {
        const dates = currentCluster.map((t) => dayjs(t.maintenanceDue));
        const minD = dates.reduce((min, d) => (d.isBefore(min) ? d : min), dates[0]);
        const maxD = dates.reduce((max, d) => (d.isAfter(max) ? d : max), dates[0]);
        groups.push({
          key: `${stationName}-${minD.format('YYYYMMDD')}`,
          stationName,
          state: currentCluster[0].state || 'TN',
          location: currentCluster[0].location || stationName,
          minDueDate: minD,
          maxDueDate: maxD,
          dateRangeLabel: `${minD.format('D MMM YYYY')} – ${maxD.format('D MMM YYYY')}`,
          tasks: currentCluster
        });
      }
    });

    return groups;
  }, [filteredMaintenanceTasks, isGroupedByStationDate]);

  const groupedTableColumns = [
    {
      title: 'Charging Station',
      dataIndex: 'stationName',
      key: 'stationName',
      render: (text: string, record: any) => (
        <div>
          <div style={{ fontWeight: 600, color: '#111827', fontSize: 14 }}>{text}</div>
          <div style={{ fontSize: 12, color: '#6b7280' }}>{record.location}</div>
        </div>
      )
    },
    {
      title: 'State',
      dataIndex: 'state',
      key: 'state',
      width: 100,
      render: (st: string) => <Tag color="geekblue">{st}</Tag>
    },
    {
      title: 'Due Window (±15 Days)',
      dataIndex: 'dateRangeLabel',
      key: 'dateRangeLabel',
      width: 240,
      render: (label: string) => (
        <span style={{ fontWeight: 500, color: '#374151' }}>
          <FontAwesomeIcon icon={faCalendar} style={{ marginRight: 6, color: '#E23151' }} />
          {label}
        </span>
      )
    },
    {
      title: 'Bundled PM Works',
      key: 'bundledCount',
      width: 160,
      render: (_: any, record: any) => (
        <Tag color="volcano" style={{ fontWeight: 600, borderRadius: 4, padding: '2px 8px' }}>
          {record.tasks.length} PM {record.tasks.length === 1 ? 'Work' : 'Works'}
        </Tag>
      )
    },
    {
      title: 'Chargers Included',
      key: 'chargers',
      render: (_: any, record: any) => (
        <div style={{ fontSize: 13, color: '#4b5563' }}>
          {record.tasks.map((t: MaintenanceTask) => t.charger).filter(Boolean).join(', ') || 'Station General'}
        </div>
      )
    },
    {
      title: 'Actions',
      key: 'actions',
      width: 170,
      render: (_: any, record: any) => (
        <Button
          type="primary"
          size="small"
          icon={<FontAwesomeIcon icon={faCheck} />}
          onClick={() => {
            const bundleTasks = record.tasks as MaintenanceTask[];
            if (bundleTasks.length > 1) {
              setBulkIssueTaskIds(bundleTasks.map((task) => task.id));
              setSelectedIssueTask(null);
            } else {
              setBulkIssueTaskIds(null);
              setSelectedIssueTask(bundleTasks[0] || null);
            }
            setIssueWorkMode('issue');
            setIsIssueWorkModalVisible(true);
          }}
          style={{ backgroundColor: '#E23151', borderColor: '#E23151', borderRadius: 4, fontWeight: 500 }}
        >
          Issue Bundle ({record.tasks.length})
        </Button>
      )
    }
  ];

  return (
    <div className="preventive-maintenance">
      {/* Header Section */}
      <div className="page-header">
        <Breadcrumb
          items={[
            {
              title: <Button
                type="text"
                icon={<FontAwesomeIcon icon={faHome} style={{ color: '#666666' }} />}
                onClick={() => navigate('/')}
                style={{ padding: 0, height: 'auto', color: '#666666' }}
              />
            },
            { title: 'Preventive Maintenance' }
          ]}
          style={{ color: '#666666' }}
        />
        <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center' }}>
          <div style={{ display: 'flex', alignItems: 'center', gap: 16 }}>
            <h1>Preventive Maintenance</h1>
          </div>

          {/* Search Bar - Center aligned */}
          <div style={{
            display: 'flex',
            justifyContent: 'center',
            alignItems: 'center',
            flex: 1,
            margin: '0 24px'
          }}>
            <CommonSearchInput
              placeholder="Search across all fields..."
              value={globalSearch}
              onChange={setGlobalSearch}
              maxWidth={400}
            />
          </div>

          <div style={{ display: 'flex', alignItems: 'center', gap: 12 }}>
            <Dropdown
              trigger={['click']}
              dropdownRender={() => (
                <div
                  style={{
                    backgroundColor: '#fff',
                    borderRadius: 8,
                    boxShadow: '0 6px 24px rgba(0, 0, 0, 0.12)',
                    padding: '12px',
                    minWidth: 220
                  }}
                  onClick={(e) => e.stopPropagation()}
                >
                  <div style={{ fontSize: 13, fontWeight: 600, marginBottom: 10 }}>
                    Configure columns
                  </div>
                  <div style={{ display: 'flex', flexDirection: 'column', gap: 8, maxHeight: '350px', overflowY: 'auto', paddingRight: '8px' }}>
                    {availableColumnOptions.map((option) => {
                      if (!option.children) {
                        return (
                          <div
                            key={option.key}
                            style={{ display: 'flex', alignItems: 'center', minHeight: 32 }}
                          >
                            <Checkbox
                              checked={effectiveVisibleColumnKeys.includes(option.key)}
                              onChange={(e) => handleColumnOptionToggle(option, e.target.checked)}
                            >
                              {option.label}
                            </Checkbox>
                          </div>
                        );
                      }

                      const childKeys = option.children.map((child) => child.key);
                      const selectedChildCount = childKeys.filter((key) => effectiveVisibleColumnKeys.includes(key)).length;
                      const isChecked = selectedChildCount === childKeys.length && childKeys.length > 0;
                      const isIndeterminate = selectedChildCount > 0 && selectedChildCount < childKeys.length;
                      const isExpanded = expandedColumnGroup === option.key;
                      const hasChildren = childKeys.length > 0;

                      return (
                        <div
                          key={option.key}
                          style={{ display: 'flex', flexDirection: 'column', gap: 6 }}
                        >
                          <div
                            style={{
                              display: 'flex',
                              alignItems: 'center',
                              justifyContent: 'space-between',
                              minHeight: 32
                            }}
                          >
                            <div style={{ display: 'flex', alignItems: 'center', gap: 8 }}>
                              <Checkbox
                                checked={isChecked}
                                indeterminate={isIndeterminate}
                                disabled={!hasChildren}
                                onChange={(e) => handleColumnOptionToggle(option, e.target.checked)}
                              />
                              <span style={{ fontSize: 13, fontWeight: 500, color: hasChildren ? '#262626' : '#8c8c8c' }}>
                                {option.label}
                              </span>
                            </div>
                            {hasChildren && (
                              <Button
                                type="text"
                                size="small"
                                icon={<FontAwesomeIcon icon={faCaretRight} style={{ transform: isExpanded ? 'rotate(90deg)' : 'rotate(0deg)', transition: 'transform 0.2s', fontSize: 11 }} />}
                                onClick={(e) => {
                                  e.stopPropagation();
                                  setExpandedColumnGroup((prev) => prev === option.key ? null : option.key);
                                }}
                                style={{
                                  color: '#262626',
                                  width: 20,
                                  height: 20,
                                  padding: 0,
                                  display: 'flex',
                                  alignItems: 'center',
                                  justifyContent: 'center'
                                }}
                              />
                            )}
                          </div>
                          {hasChildren && isExpanded && (
                            <div style={{ display: 'flex', flexDirection: 'column', gap: 6, paddingLeft: 28 }}>
                              {option.children.map((child) => (
                                <Checkbox
                                  key={child.key}
                                  checked={effectiveVisibleColumnKeys.includes(child.key)}
                                  onChange={(e) => handleNestedColumnOptionToggle(option, child.key, e.target.checked)}
                                >
                                  {child.label}
                                </Checkbox>
                              ))}
                            </div>
                          )}
                        </div>
                      );
                    })}
                  </div>
                  <div style={{ marginTop: 10, display: 'flex', justifyContent: 'flex-end' }}>
                    <Button
                      type="link"
                      size="small"
                      onClick={() => setVisibleColumnKeys(DEFAULT_VISIBLE_COLUMN_KEYS)}
                      style={{ padding: 0 }}
                    >
                      Reset
                    </Button>
                  </div>
                </div>
              )}
            >
              <Button
                size="large"
                icon={<FontAwesomeIcon icon={faColumns} />}
                style={{
                  borderColor: '#E23151',
                  color: '#E23151',
                  height: 40,
                  borderRadius: 4,
                  fontWeight: 600,
                  borderWidth: '1.5px',
                  fontSize: 14
                }}
              />
            </Dropdown>
            <Button
              type="primary"
              size="large"
              icon={<FontAwesomeIcon icon={faPlus} />}
              onClick={handleCreatePreventiveWork}
              style={{
                backgroundColor: '#E23151',
                borderColor: '#E23151',
                height: 40,
                borderRadius: 4,
                fontWeight: 600,
                fontSize: 14
              }}
            >
              Create Preventive Work
            </Button>
            <Popover
              placement="bottomRight"
              overlayClassName="pm-request-popover"
              title={<span style={{ fontFamily: 'sans-serif' }}>PM Requests from Mobile</span>}
              content={
                <List
                  size="small"
                  dataSource={pendingMobileRequestGroups}
                  locale={{ emptyText: 'No pending requests' }}
                  renderItem={({ stationName, tasks }) => (
                    <List.Item className="pm-request-station-group">
                      <div className="pm-request-station-header">
                        <div>
                          <strong>{stationName}</strong>
                          <Tag>{tasks.length} request{tasks.length === 1 ? '' : 's'}</Tag>
                        </div>
                        <Space size={4}>
                          <Button size="small" danger className="pm-request-action-btn" onClick={() => handleRejectTasks(tasks.map((task) => task.id))}>Reject all</Button>
                        </Space>
                      </div>
                      <List
                        size="small"
                        dataSource={tasks}
                        renderItem={item => (
                          <List.Item
                            className="pm-request-item"
                            actions={[
                              <Button key="accept" size="small" type="primary" className="pm-request-action-btn" style={{ backgroundColor: '#E23151', borderColor: '#E23151' }} icon={<FontAwesomeIcon icon={faCheck} />} onClick={() => handleApproveRequests([item])} />,
                              <Button key="reject" size="small" danger className="pm-request-action-btn" icon={<FontAwesomeIcon icon={faTimes} />} onClick={() => handleRejectTask(item.id)} />
                            ]}
                          >
                            <div className="pm-request-item-body">
                              <div className="pm-request-item-heading">
                                <span className="pm-request-item-id">{(item.id || '').replace(/^WID:?\s*/i, '')}</span>
                                <span className="pm-request-item-heading-sep">·</span>
                                <span className="pm-request-item-title">{item.workTitle || 'Preventive Maintenance'}</span>
                              </div>
                              <div className="pm-request-item-chips">
                                {item.charger && <Tag className="pm-request-chip"><span className="pm-request-chip-label">Charger</span>{item.charger}</Tag>}
                                {item.cpId && <Tag className="pm-request-chip"><span className="pm-request-chip-label">CPID</span>{item.cpId}</Tag>}
                                <Tag className="pm-request-chip"><span className="pm-request-chip-label">Due</span>{dayjs(item.maintenanceDue).format('D MMM YYYY')}</Tag>
                                <Tag className="pm-request-chip"><span className="pm-request-chip-label">By</span>{item.requestedBy || item.createdBy || '-'}</Tag>
                                <Tag className="pm-request-chip"><span className="pm-request-chip-label">Requested</span>{item.requestedAt ? dayjs(item.requestedAt).format('D MMM YYYY, hh:mm A') : '-'}</Tag>
                              </div>
                            </div>
                          </List.Item>
                        )}
                      />
                    </List.Item>
                  )}
                  style={{ width: 500, maxHeight: 400, overflow: 'auto', fontFamily: 'sans-serif' }}
                />
              }
              trigger="click"
            >
              <Badge count={maintenanceTasks.filter(t => t.mobileRequest && t.status === 'Unassigned').length} size="small" offset={[-2, 2]}>
                <Button
                  type="default"
                  size="large"
                  icon={<FontAwesomeIcon icon={faBell} style={{ color: '#fa8c16' }} />}
                  style={{
                    height: 40,
                    borderRadius: 4,
                    fontWeight: 600,
                    fontSize: 14,
                    display: 'flex',
                    alignItems: 'center',
                    gap: 6
                  }}
                >
                  PM Requests
                </Button>
              </Badge>
            </Popover>
            <Button
              type="default"
              size="large"
              icon={<FontAwesomeIcon icon={faDownload} />}
              onClick={handleExportClick}
            >
              Export
            </Button>
          </div>
        </div>
      </div>

      {/* Main Content */}
      <div className="page-content">
        {/* Search Results Indicator */}
        <div style={{
          display: 'flex',
          justifyContent: 'space-between',
          alignItems: 'center',
          marginTop: 8,
          marginBottom: 8,
        }}>
          <div style={{ display: 'flex', alignItems: 'center', gap: 8, flexWrap: 'wrap', flex: 1, marginRight: 16 }}>
            <div style={{ fontSize: 14, color: '#666' }}>
              {(() => {
                const totalTasks = maintenanceTasks.length;
                const filteredCount = filteredMaintenanceTasks.length;
                const hasFilter = globalSearch || (maintenanceDueFilter && maintenanceDueFilter[0] && maintenanceDueFilter[1]) || (commissionedOnFilter && commissionedOnFilter[0] && commissionedOnFilter[1]) || (lastMaintenanceFilter && lastMaintenanceFilter[0] && lastMaintenanceFilter[1]) || (lastServiceDateFilter && lastServiceDateFilter[0] && lastServiceDateFilter[1]) || Object.keys(tableFilters).some(key => tableFilters[key as keyof typeof tableFilters]);

                if (hasFilter && filteredCount !== totalTasks) {
                  return `${filteredCount} out of ${totalTasks} result${totalTasks !== 1 ? 's' : ''}`;
                } else {
                  return `${filteredCount} result${filteredCount !== 1 ? 's' : ''}`;
                }
              })()}
            </div>

            {/* Filter Tags */}
            <div style={{ display: 'flex', alignItems: 'center', gap: 6, flexWrap: 'wrap' }}>
              {globalSearch && (
                <Tag
                  key="search-filter"
                  closable
                  onClose={() => setGlobalSearch('')}
                  className="filter-tag"
                >
                  <span style={{ fontWeight: 600 }}>Search:</span> {globalSearch}
                </Tag>
              )}
              {maintenanceDueFilter && maintenanceDueFilter[0] && maintenanceDueFilter[1] && (
                <Tag
                  key="maintenance-due-filter"
                  closable
                  onClose={() => setMaintenanceDueFilter(null)}
                  className="filter-tag"
                >
                  <span style={{ fontWeight: 600 }}>Maintenance Due:</span> {maintenanceDueFilter[0].format('D MMM YYYY')} - {maintenanceDueFilter[1].format('D MMM YYYY')}
                </Tag>
              )}
              {commissionedOnFilter && commissionedOnFilter[0] && commissionedOnFilter[1] && (
                <Tag
                  key="commissioned-on-filter"
                  closable
                  onClose={() => setCommissionedOnFilter(null)}
                  className="filter-tag"
                >
                  <span style={{ fontWeight: 600 }}>Commissioned On:</span> {commissionedOnFilter[0].format('D MMM YYYY')} - {commissionedOnFilter[1].format('D MMM YYYY')}
                </Tag>
              )}
              {lastMaintenanceFilter && lastMaintenanceFilter[0] && lastMaintenanceFilter[1] && (
                <Tag
                  key="last-maintenance-filter"
                  closable
                  onClose={() => setLastMaintenanceFilter(null)}
                  className="filter-tag"
                >
                  <span style={{ fontWeight: 600 }}>Completed on:</span> {lastMaintenanceFilter[0].format('D MMM YYYY')} - {lastMaintenanceFilter[1].format('D MMM YYYY')}
                </Tag>
              )}
              {lastServiceDateFilter && lastServiceDateFilter[0] && lastServiceDateFilter[1] && (
                <Tag
                  key="last-service-date-filter"
                  closable
                  onClose={() => setLastServiceDateFilter(null)}
                  className="filter-tag"
                >
                  <span style={{ fontWeight: 600 }}>Last Service Date:</span> {lastServiceDateFilter[0].format('D MMM YYYY')} - {lastServiceDateFilter[1].format('D MMM YYYY')}
                </Tag>
              )}
              {/* Table Column Filters */}
              {tableFilters.station && (
                <>
                  {Array.isArray(tableFilters.station) ? tableFilters.station.map((value: string, index: number) => (
                    <Tag
                      key={`station-filter-${value}-${index}`}
                      closable
                      onClose={() => {
                        if (Array.isArray(tableFilters.station)) {
                          const newValues = tableFilters.station.filter((v: string, i: number) => i !== index)
                          setTableFilters(prev => ({
                            ...prev,
                            station: newValues.length > 0 ? newValues : undefined
                          }))
                        }
                      }}
                      className="filter-tag"
                    >
                      <span style={{ fontWeight: 600 }}>Charging Station:</span> {getStationFilterLabel(value)}
                    </Tag>
                  )) : (
                    <Tag
                      key={`station-filter-${tableFilters.station}`}
                      closable
                      onClose={() => setTableFilters(prev => ({ ...prev, station: undefined }))}
                      className="filter-tag"
                    >
                      <span style={{ fontWeight: 600 }}>Charging Station:</span> {getStationFilterLabel(tableFilters.station)}
                    </Tag>
                  )}
                </>
              )}
              
              {tableFilters.state && (
                <>
                  {Array.isArray(tableFilters.state) ? tableFilters.state.map((value: string, index: number) => (
                    <Tag
                      key={`state-filter-${value}-${index}`}
                      closable
                      onClose={() => {
                        if (Array.isArray(tableFilters.state)) {
                          const newValues = tableFilters.state.filter((v: string, i: number) => i !== index)
                          setTableFilters(prev => ({
                            ...prev,
                            state: newValues.length > 0 ? newValues : undefined
                          }))
                        }
                      }}
                      className="filter-tag"
                    >
                      <span style={{ fontWeight: 600 }}>State:</span> {value}
                    </Tag>
                  )) : (
                    <Tag
                      key={`state-filter-${tableFilters.state}`}
                      closable
                      onClose={() => setTableFilters(prev => ({ ...prev, state: undefined }))}
                      className="filter-tag"
                    >
                      <span style={{ fontWeight: 600 }}>State:</span> {tableFilters.state}
                    </Tag>
                  )}
                </>
              )}
              {tableFilters.lead && (
                <>
                  {Array.isArray(tableFilters.lead) ? tableFilters.lead.map((value: string, index: number) => (
                    <Tag
                      key={`lead-filter-${value}-${index}`}
                      closable
                      onClose={() => {
                        if (Array.isArray(tableFilters.lead)) {
                          const newValues = tableFilters.lead.filter((v: string, i: number) => i !== index)
                          setTableFilters(prev => ({
                            ...prev,
                            lead: newValues.length > 0 ? newValues : undefined
                          }))
                        }
                      }}
                      className="filter-tag"
                    >
                      <span style={{ fontWeight: 600 }}>Lead:</span> {value}
                    </Tag>
                  )) : (
                    <Tag
                      key={`lead-filter-${tableFilters.lead}`}
                      closable
                      onClose={() => setTableFilters(prev => ({ ...prev, lead: undefined }))}
                      className="filter-tag"
                    >
                      <span style={{ fontWeight: 600 }}>Lead:</span> {tableFilters.lead}
                    </Tag>
                  )}
                </>
              )}
              {tableFilters.assignees && (
                <>
                  {Array.isArray(tableFilters.assignees) ? tableFilters.assignees.map((value: string, index: number) => (
                    <Tag
                      key={`assignees-filter-${value}-${index}`}
                      closable
                      onClose={() => {
                        if (Array.isArray(tableFilters.assignees)) {
                          const newValues = tableFilters.assignees.filter((v: string, i: number) => i !== index)
                          setTableFilters(prev => ({
                            ...prev,
                            assignees: newValues.length > 0 ? newValues : undefined
                          }))
                        }
                      }}
                      className="filter-tag"
                    >
                      <span style={{ fontWeight: 600 }}>Assignees:</span> {value}
                    </Tag>
                  )) : (
                    <Tag
                      key={`assignees-filter-${tableFilters.assignees}`}
                      closable
                      onClose={() => setTableFilters(prev => ({ ...prev, assignees: undefined }))}
                      className="filter-tag"
                    >
                      <span style={{ fontWeight: 600 }}>Assignees:</span> {tableFilters.assignees}
                    </Tag>
                  )}
                </>
              )}
              {tableFilters.createdBy && (
                <>
                  {Array.isArray(tableFilters.createdBy) ? tableFilters.createdBy.map((value: string, index: number) => (
                    <Tag
                      key={`createdBy-filter-${value}-${index}`}
                      closable
                      onClose={() => {
                        if (Array.isArray(tableFilters.createdBy)) {
                          const newValues = tableFilters.createdBy.filter((v: string, i: number) => i !== index)
                          setTableFilters(prev => ({
                            ...prev,
                            createdBy: newValues.length > 0 ? newValues : undefined
                          }))
                        }
                      }}
                      className="filter-tag"
                    >
                      <span style={{ fontWeight: 600 }}>Created By:</span> {value}
                    </Tag>
                  )) : (
                    <Tag
                      key={`createdBy-filter-${tableFilters.createdBy}`}
                      closable
                      onClose={() => setTableFilters(prev => ({ ...prev, createdBy: undefined }))}
                      className="filter-tag"
                    >
                      <span style={{ fontWeight: 600 }}>Created By:</span> {tableFilters.createdBy}
                    </Tag>
                  )}
                </>
              )}
              {tableFilters.assignedBy && (
                <>
                  {Array.isArray(tableFilters.assignedBy) ? tableFilters.assignedBy.map((value: string, index: number) => (
                    <Tag
                      key={`assignedBy-filter-${value}-${index}`}
                      closable
                      onClose={() => {
                        if (Array.isArray(tableFilters.assignedBy)) {
                          const newValues = tableFilters.assignedBy.filter((v: string, i: number) => i !== index)
                          setTableFilters(prev => ({
                            ...prev,
                            assignedBy: newValues.length > 0 ? newValues : undefined
                          }))
                        }
                      }}
                      className="filter-tag"
                    >
                      <span style={{ fontWeight: 600 }}>Assigned By:</span> {value}
                    </Tag>
                  )) : (
                    <Tag
                      key={`assignedBy-filter-${tableFilters.assignedBy}`}
                      closable
                      onClose={() => setTableFilters(prev => ({ ...prev, assignedBy: undefined }))}
                      className="filter-tag"
                    >
                      <span style={{ fontWeight: 600 }}>Assigned By:</span> {tableFilters.assignedBy}
                    </Tag>
                  )}
                </>
              )}

              {tableFilters.status && (
                <>
                  {Array.isArray(tableFilters.status) ? tableFilters.status.map((value: string, index: number) => (
                    <Tag
                      key={`status-filter-${value}-${index}`}
                      closable
                      onClose={() => {
                        if (Array.isArray(tableFilters.status)) {
                          const newValues = tableFilters.status.filter((v: string, i: number) => i !== index)
                          setTableFilters(prev => ({
                            ...prev,
                            status: newValues.length > 0 ? newValues : undefined
                          }))
                        }
                      }}
                      className="filter-tag"
                    >
                      <span style={{ fontWeight: 600 }}>Status:</span>{' '}
                      {value}
                    </Tag>
                  )) : (
                    <Tag
                      key={`status-filter-${tableFilters.status}`}
                      closable
                      onClose={() => setTableFilters(prev => ({ ...prev, status: undefined }))}
                      className="filter-tag"
                    >
                      <span style={{ fontWeight: 600 }}>Status:</span>{' '}
                      {tableFilters.status}
                    </Tag>
                  )}
                </>
              )}
              {tableFilters.charger && (
                <>
                  {Array.isArray(tableFilters.charger) ? tableFilters.charger.map((value: string, index: number) => (
                    <Tag
                      key={`charger-filter-${value}-${index}`}
                      closable
                      onClose={() => {
                        if (Array.isArray(tableFilters.charger)) {
                          const newValues = tableFilters.charger.filter((v: string, i: number) => i !== index)
                          setTableFilters(prev => ({
                            ...prev,
                            charger: newValues.length > 0 ? newValues : undefined
                          }))
                        }
                      }}
                      className="filter-tag"
                    >
                      <span style={{ fontWeight: 600 }}>Charger Details:</span> {getChargerFilterLabel(value)}
                    </Tag>
                  )) : (
                    <Tag
                      key={`charger-filter-${tableFilters.charger}`}
                      closable
                      onClose={() => setTableFilters(prev => ({ ...prev, charger: undefined }))}
                      className="filter-tag"
                    >
                      <span style={{ fontWeight: 600 }}>Charger Details:</span> {getChargerFilterLabel(tableFilters.charger)}
                    </Tag>
                  )}
                </>
              )}
              {(globalSearch || (maintenanceDueFilter && maintenanceDueFilter[0] && maintenanceDueFilter[1]) || (commissionedOnFilter && commissionedOnFilter[0] && commissionedOnFilter[1]) || Object.keys(tableFilters).some(key => tableFilters[key as keyof typeof tableFilters])) && (
                <Tag
                  key="clear-all-filters"
                  closable
                  onClose={() => {
                    setGlobalSearch('');
                    setMaintenanceDueFilter(null);
                    setCommissionedOnFilter(null);
                    setLastMaintenanceFilter(null);
                    setLastServiceDateFilter(null);
                    setTableFilters({});
                  }}
                  className="filter-tag"
                  style={{
                    color: '#E23151',
                    borderColor: '#E23151',
                    backgroundColor: 'rgba(226, 49, 81, 0.15)'
                  }}
                >
                  <span style={{ fontWeight: 600, color: '#E23151' }}>Clear All Filters</span>
                </Tag>
              )}
            </div>

            {/* <Button
              type={isGroupedByStationDate ? 'primary' : 'default'}
              icon={<FontAwesomeIcon icon={faLayerGroup} />}
              onClick={() => setIsGroupedByStationDate(!isGroupedByStationDate)}
              style={
                isGroupedByStationDate
                  ? { backgroundColor: '#E23151', borderColor: '#E23151', color: '#fff', fontWeight: 600 }
                  : { borderColor: '#E23151', color: '#E23151', fontWeight: 500 }
              }
            >
              {isGroupedByStationDate ? 'Grouped View (±15 Days)' : 'Group by Station & Date (±15 Days)'}
            </Button> */}
          </div>

          {selectedRowKeys.length > 0 && (() => {
            const selectedRequests = maintenanceTasks.filter((task) =>
              selectedRowKeys.includes(task.key) && task.mobileRequest && task.status === 'Unassigned'
            );
            const selectedUnassigned = maintenanceTasks.filter((task) =>
              selectedRowKeys.includes(task.key) && isTaskSelectable(task)
            );

            return (
              <Space size={8} wrap>
                {selectedRequests.length > 0 && (
                  <Button danger onClick={() => handleRejectTasks(selectedRequests.map((task) => task.id))} style={{ fontWeight: 600 }}>
                    Reject Work ({selectedRequests.length})
                  </Button>
                )}
                {selectedUnassigned.length > 0 && (
                  <Button type="primary" onClick={handleBulkIssueWork} style={{ backgroundColor: '#E23151', borderColor: '#E23151', fontWeight: 600, flexShrink: 0 }}>
                    Issue Work ({selectedUnassigned.length})
                  </Button>
                )}
              </Space>
            );
          })()}
        </div>

        {/* Table */}
        <div className="table-section">
          {isGroupedByStationDate ? (
            <Collapse
              defaultActiveKey={pmWorkGroups.map(g => g.key)}
              style={{ background: 'transparent', border: 'none' }}
            >
              {pmWorkGroups.map((group) => {
                const unassignedInGroup = group.tasks.filter(t => t.status === 'Unassigned' && !t.skipped);
                const firstTask = group.tasks[0];
                const lastTask = group.tasks[group.tasks.length - 1];
                const dateRangeStr = firstTask && lastTask
                  ? `${dayjs(firstTask.maintenanceDue).format('D MMM YYYY')} - ${dayjs(lastTask.maintenanceDue).format('D MMM YYYY')}`
                  : '';

                return (
                  <Collapse.Panel
                    key={group.key}
                    style={{
                      marginBottom: 12,
                      backgroundColor: '#ffffff',
                      borderRadius: 8,
                      border: '1px solid #e5e7eb',
                      boxShadow: '0 1px 3px rgba(0,0,0,0.04)',
                      overflow: 'hidden'
                    }}
                    header={
                      <div style={{ display: 'flex', alignItems: 'center', justifyContent: 'space-between', width: '100%', paddingRight: 8 }}>
                        <div style={{ display: 'flex', alignItems: 'center', gap: 10 }}>
                          <span style={{ fontSize: 14, fontWeight: 600, color: '#111827' }}>
                            {group.stationName}
                          </span>
                          <Badge
                            count={`${group.tasks.length} Works`}
                            style={{ backgroundColor: '#E23151', fontSize: 11, fontWeight: 600 }}
                          />
                          <Tag color="orange" style={{ margin: 0, fontSize: 11, fontWeight: 500, borderRadius: 4 }}>
                            ±15 Days Window: {dateRangeStr}
                          </Tag>
                        </div>
                      </div>
                    }
                  >
                    <Table
                      className="pm-maintenance-table"
                      columns={columns}
                      dataSource={group.tasks}
                      rowSelection={rowSelection}
                      pagination={false}
                      rowKey="key"
                      size="small"
                      scroll={{ x: tableScrollX }}
                    />
                  </Collapse.Panel>
                );
              })}
            </Collapse>
          ) : (
            <Table
              className="pm-maintenance-table"
              columns={columns}
              dataSource={filteredMaintenanceTasks}
              rowSelection={rowSelection}
              rowKey="key"
              pagination={{
                pageSize: 20,
                showSizeChanger: true,
                showQuickJumper: true,
                style: { padding: '16px 24px 16px 0' },
                showTotal: (total, range) => `${range[0]}-${range[1]} of ${total} items`
              }}
              scroll={{ x: tableScrollX }}
              style={{ borderRadius: 4 }}
              onChange={(pagination, filters, sorter) => {
                handleTableFilterChange(filters);
              }}
              locale={{
                emptyText: (
                  <div style={{ textAlign: 'center', padding: '40px 20px', color: '#666' }}>
                    {globalSearch ? `No maintenance tasks found matching "${globalSearch}"` : 'No maintenance tasks found'}
                  </div>
                )
              }}
            />
          )}
        </div>
      </div>


      {/* Export Modal */}
      <Modal
        title="Export Reports"
        open={isExportModalVisible}
        onCancel={handleExportCancel}
        footer={null}
        width={500}
        centered
      >
        <ConfigProvider
          theme={{
            token: {
              colorPrimary: '#E23151',
              borderRadius: 6,
            },
            components: {
              Segmented: {
                itemSelectedColor: '#E23151',
                itemHoverColor: '#E23151',
                itemColor: 'rgba(0, 0, 0, 0.45)',
                itemActiveBg: '#fff1f0',
                itemSelectedBg: '#fff1f0',
                trackBg: '#f5f5f5',
              },
            },
          }}
        >
          <div style={{ display: 'flex', flexDirection: 'column', gap: '12px' }}>
            <Segmented
              block
              value={exportActiveTab}
              onChange={(value) => setExportActiveTab(value as string)}
              options={[
                { label: 'Preventive Work', value: 'export-preventive' },
                { label: 'Preventive Monitoring', value: 'preventive-monitoring' }
              ]}
            />

            {exportActiveTab === 'export-preventive' && (
              <div style={{ display: 'flex', flexDirection: 'column', gap: '16px' }}>

                <div style={{ display: 'flex', flexDirection: 'column', gap: '4px' }}>
                  <Typography.Text strong style={{ fontSize: '12px' }}>Date Range</Typography.Text>
                  <DatePicker.RangePicker
                    style={{ width: '100%' }}
                    value={exportDateRange}
                    onChange={(dates) => setExportDateRange(dates)}
                  />
                </div>
                
                <div style={{ display: 'flex', flexDirection: 'column', gap: '4px' }}>
                  <Typography.Text strong style={{ fontSize: '12px' }}>Select Download Type</Typography.Text>
                  <Radio.Group
                    value={downloadType}
                    onChange={(e) => setDownloadType(e.target.value)}
                    style={{ width: '100%' }}
                  >
                    <Space direction="vertical" style={{ width: '100%' }}>
                      <Radio value="maintenance-due" style={{ fontSize: 14 }}>
                        <span style={{ fontWeight: 500, color: '#262626' }}>Maintenance Due</span>
                      </Radio>
                      <Radio value="scheduled-dates" style={{ fontSize: 14 }}>
                        <span style={{ fontWeight: 500, color: '#262626' }}>Scheduled Dates</span>
                      </Radio>
                      <Radio value="actual-dates" style={{ fontSize: 14 }}>
                        <span style={{ fontWeight: 500, color: '#262626' }}>Actual Dates</span>
                      </Radio>
                    </Space>
                  </Radio.Group>
                </div>

                <div style={{ display: 'flex', justifyContent: 'flex-end', gap: '8px' }}>
                  <Button onClick={handleExportCancel}>Cancel</Button>
                  <Button
                    type="primary"
                    onClick={() => handleExportConfirm('export-preventive')}
                    disabled={!exportDateRange}
                    style={{ backgroundColor: exportDateRange ? '#E23151' : undefined, borderColor: exportDateRange ? '#E23151' : undefined }}
                  >
                    Export
                  </Button>
                </div>
              </div>
            )}

            {exportActiveTab === 'preventive-monitoring' && (
              <div style={{ display: 'flex', flexDirection: 'column', gap: '16px' }}>

                <div style={{ display: 'flex', flexDirection: 'column', gap: '4px' }}>
                  <Typography.Text strong style={{ fontSize: '12px' }}>Date Range</Typography.Text>
                  <DatePicker.RangePicker
                    style={{ width: '100%' }}
                    value={exportDateRange}
                    onChange={(dates) => setExportDateRange(dates)}
                  />
                </div>
                
                <div style={{ display: 'flex', justifyContent: 'flex-end', gap: '8px' }}>
                  <Button onClick={handleExportCancel}>Cancel</Button>
                  <Button
                    type="primary"
                    onClick={() => handleExportConfirm('preventive-monitoring')}
                    disabled={!exportDateRange}
                    style={{ backgroundColor: exportDateRange ? '#E23151' : undefined, borderColor: exportDateRange ? '#E23151' : undefined }}
                  >
                    Export
                  </Button>
                </div>
              </div>
            )}
          </div>
        </ConfigProvider>
      </Modal>

      {/* Issue Work Modal */}
      <IssueWorkModal
        visible={isIssueWorkModalVisible}
        mode={issueWorkMode}
        sourceModule="PreventiveMaintenance"
        onClose={() => {
          setIsIssueWorkModalVisible(false);
          setSelectedIssueTask(null);
          setBulkIssueTaskIds(null);
          setIssueWorkMode('issue');
        }}
        onOk={handleIssueWorkConfirm}
        bulkItems={
          issueWorkMode === 'create'
            ? undefined
            : bulkIssueTaskIds?.length
            ? maintenanceTasks
                .filter((task) => bulkIssueTaskIds.includes(task.id))
                .map((task) => ({
                  id: task.id,
                  serialNumber: task.serialNumber,
                  workTitle: task.workTitle,
                  stationName: task.stationName,
                  location: task.location,
                  cpId: task.cpId,
                  charger: task.charger,
                  priority: task.priority,
                  maintenanceDue: task.maintenanceDue,
                  templateId: task.templateId,
                  templateTitle: task.templateTitle || task.workTitle,
                  assignees: task.assignees || [],
                  teamLead: task.lead || (task.assignees?.[0] ?? undefined),
                  primaryApprover: task.primaryApprover,
                  secondaryApprover: task.secondaryApprover,
                  policyName: task.workType || 'PM Default Policy',
                  dateRange: task.maintenanceDue
                    ? [task.maintenanceDue, task.maintenanceDue] as [string, string]
                    : undefined
                }))
            : undefined
        }
        initialData={
          issueWorkMode === 'create' || !selectedIssueTask
            ? undefined
            : {
          id: selectedIssueTask.id,
          serialNumber: selectedIssueTask.serialNumber,
          workTitle: selectedIssueTask.workTitle,
          stationName: selectedIssueTask.stationName,
          location: selectedIssueTask.location,
          cpId: selectedIssueTask.cpId,
          priority: selectedIssueTask.priority,
          maintenanceDue: selectedIssueTask.maintenanceDue,
          templateId: selectedIssueTask.templateId,
          templateTitle: selectedIssueTask.templateTitle || selectedIssueTask.workTitle
        }}
      />

      {/* Checklist Modal */}
      <ChecklistModal
        visible={isChecklistModalVisible}
        onClose={handleChecklistModalClose}
        task={selectedTask}
        checklist={selectedChecklist}
        onSave={handleChecklistSave}
        onTaskUpdate={handleTaskUpdate}
        workMeta={selectedWorkMeta}
        geoFence={{
          enabled: true,
          allowedRadius: '100 m'
        }}
        modalWidth="70vw"
        reducedMargins
        hideSaveButton={false}
        hideFC={true}
        hidePriority={true}
        hideNotApplicable={true}
        allowTemplateEdit={false}
        readOnly={false}
        isCompletedState={false}
        onWorkStatusChange={handleWorkStatusChange}
        onDeleteWork={(workId) => {
          setIsChecklistModalVisible(false);
          setSelectedTask(null);
          setSelectedChecklist(null);
        }}
        onEditWork={(updates) => {
          if (selectedTask && selectedTask.id === updates.id) {
            setSelectedTask(prev => prev ? { ...prev, ...updates } : null);
          }
        }}
      />

    </div>
  );
};

export default PreventiveMaintenance;
