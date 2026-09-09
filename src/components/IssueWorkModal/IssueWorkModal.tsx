import React, { useEffect, useMemo, useRef, useState } from 'react';
import {
  Modal,
  Form,
  Input,
  Select,
  DatePicker,
  Button,
  message,
  Row,
  Col,
  Upload,
  Empty,
  Table,
  Dropdown,
  Popover
} from 'antd';
import dayjs from 'dayjs';
import { FontAwesomeIcon } from '@fortawesome/react-fontawesome';
import {
  faCalendar,
  faCaretDown,
  faTrash,
  faEye,
  faPlus,
  faPaperPlane,
  faTimes
} from '@fortawesome/free-solid-svg-icons';
import { InboxOutlined, CheckOutlined } from '@ant-design/icons';
import {
  DndContext,
  closestCenter,
  PointerSensor,
  useSensor,
  useSensors,
  DragEndEvent
} from '@dnd-kit/core';
import {
  arrayMove,
  SortableContext,
  verticalListSortingStrategy
} from '@dnd-kit/sortable';
import {
  SortableCreateWorkTaskItem,
  CreateWorkTaskItem
} from '../CreateWorkTaskItem/SortableCreateWorkTaskItem';
import { getNearbyStationPmWorks } from '../../data/scheduledPmWorksData';
import {
  MockTemplate,
  WORK_MOCK_TEMPLATES,
  DEFAULT_WORK_TEMPLATE,
  buildMockTemplateData,
  resolveWorkTemplateByRef,
  getTemplateTasks
} from '../../data/mockTemplateData';
import '../../pages/TemplateBuilder/TemplateBuilderPage.css';
import {
  StationPolicyAssignmentModal,
  StationAssignment,
  StationWorkSummary
} from '../StationPolicyAssignmentModal/StationPolicyAssignmentModal';
import './IssueWorkModal.css';

const { TextArea } = Input;
const { Option } = Select;
const { RangePicker } = DatePicker;
const { Dragger } = Upload;

export type IssueWorkItemSummary = {
  id: string;
  serialNumber?: string;
  workTitle: string;
  stationName: string;
  location?: string;
  cpId: string;
  charger?: string;
  priority?: number;
  priorityStr?: string;
  maintenanceDue?: string;
  templateId?: string;
  templateTitle?: string;
  assignees?: string[];
  teamLead?: string;
  primaryApprover?: string;
  secondaryApprover?: string;
  dateRange?: [string, string];
  dateRangeStr?: string;
  policyName?: string;
  isOverridden?: boolean;
};

interface IssueWorkModalProps {
  visible: boolean;
  onClose: () => void;
  onOk: (data: any) => void;
  initialData?: IssueWorkItemSummary;
  /** When provided (2+ items), show bulk summary issue modal instead of single-work form. */
  bulkItems?: IssueWorkItemSummary[];
  /** Create mode: blank form (editable station/CP, no prefilled values). */
  mode?: 'issue' | 'create';
  sourceModule?: 'PreventiveMaintenance' | 'ReactiveMaintenance';
}

// ---------- Options for Inline Editable Dropdowns ----------
export const PRIORITY_OPTIONS = [
  { label: 'Highest', value: 'Highest' },
  { label: 'High', value: 'High' },
  { label: 'Medium', value: 'Medium' },
  { label: 'Low', value: 'Low' }
];

export const TEAM_LEAD_OPTIONS = [
  { label: 'James Carter', value: 'James Carter' },
  { label: 'Mike Wilson', value: 'Mike Wilson' },
  { label: 'Sarah Johnson', value: 'Sarah Johnson' },
  { label: 'John Smith', value: 'John Smith' },
  { label: 'Emily Davis', value: 'Emily Davis' },
  { label: 'Suresh Das', value: 'Suresh Das' },
  { label: 'Daniel Brooks', value: 'Daniel Brooks' },
  { label: 'Unassigned', value: 'unassigned' }
];

export const PRIMARY_APPROVER_OPTIONS = [
  { label: 'Alex Manager', value: 'Alex Manager' },
  { label: 'Sarah Johnson', value: 'Sarah Johnson' },
  { label: 'Mike Wilson', value: 'Mike Wilson' },
  { label: 'Priya Nair', value: 'Priya Nair' },
  { label: 'Anita Rao', value: 'Anita Rao' },
  { label: 'Manager Craig', value: 'Manager Craig' },
  { label: 'David Lee', value: 'David Lee' },
  { label: 'Alex Turner', value: 'Alex Turner' },
  { label: 'Unassigned', value: 'unassigned' }
];

export const SECONDARY_APPROVER_OPTIONS = [
  { label: 'Sam Reviewer', value: 'Sam Reviewer' },
  { label: 'David Lee', value: 'David Lee' },
  { label: 'Karan Mehta', value: 'Karan Mehta' },
  { label: 'Alex Turner', value: 'Alex Turner' },
  { label: 'Sarah Johnson', value: 'Sarah Johnson' },
  { label: 'Mike Wilson', value: 'Mike Wilson' },
  { label: 'Manager Craig', value: 'Manager Craig' },
  { label: 'Unassigned', value: 'unassigned' }
];

export const ASSIGNEE_OPTIONS = [
  { label: 'John Smith', value: 'John Smith' },
  { label: 'Sarah Johnson', value: 'Sarah Johnson' },
  { label: 'Mike Wilson', value: 'Mike Wilson' },
  { label: 'Emily Davis', value: 'Emily Davis' },
  { label: 'Marcus Hale', value: 'Marcus Hale' },
  { label: 'Laura Bennett', value: 'Laura Bennett' },
  { label: 'Ravi Kumar', value: 'Ravi Kumar' },
  { label: 'Lisa Brown', value: 'Lisa Brown' },
  { label: 'Neha Patil', value: 'Neha Patil' },
  { label: 'Unassigned', value: 'unassigned' }
];

// Helper to parse date strings like "12 Sep 2026 – 12 Sep 2026" into Dayjs
export const parseDateRange = (str?: string): [dayjs.Dayjs, dayjs.Dayjs] => {
  if (!str) {
    const today = dayjs('2026-09-12');
    return [today, today];
  }
  const parts = str.split(/[–—\-]/).map((s) => s.trim());
  const d1 = dayjs(parts[0], ['D MMM YYYY', 'YYYY-MM-DD', 'DD-MM-YYYY']);
  const d2 = parts[1] ? dayjs(parts[1], ['D MMM YYYY', 'YYYY-MM-DD', 'DD-MM-YYYY']) : d1;
  const start = d1.isValid() ? d1 : dayjs('2026-09-12');
  const end = d2.isValid() ? d2 : start;
  return [start, end];
};

// ---------- Editable Components for Red Text ----------
interface EditableDropdownProps {
  value: string;
  options: { label: string; value: string }[];
  onChange: (val: string) => void;
  fontWeight?: number;
  className?: string;
  style?: React.CSSProperties;
}

export const EditableDropdown: React.FC<EditableDropdownProps> = ({
  value,
  options,
  onChange,
  fontWeight = 500,
  className,
  style
}) => {
  const menuItems = options.map((opt) => ({
    key: opt.value,
    label: (
      <div style={{ display: 'flex', alignItems: 'center', justifyContent: 'space-between', gap: 12, minWidth: 120 }}>
        <span style={{ fontWeight: opt.value === value ? 600 : 400, color: opt.value === value ? '#E23151' : '#1f2937' }}>
          {opt.label}
        </span>
        {opt.value === value && <CheckOutlined style={{ color: '#E23151', fontSize: 11 }} />}
      </div>
    )
  }));

  const displayLabel = options.find((o) => o.value === value)?.label || value;

  return (
    <Dropdown
      menu={{
        items: menuItems,
        onClick: (info) => {
          info.domEvent.stopPropagation();
          onChange(info.key);
        }
      }}
      trigger={['click']}
    >
      <span
        className={`editable-red-text ${className || ''}`}
        style={{ fontWeight, ...style }}
        onClick={(e) => e.stopPropagation()}
        title="Click to edit"
      >
        {displayLabel}
        <FontAwesomeIcon icon={faCaretDown} style={{ fontSize: 9, opacity: 0.6, marginLeft: 2 }} />
      </span>
    </Dropdown>
  );
};

interface EditableMultiSelectProps {
  value: string[];
  options: { label: string; value: string }[];
  onChange: (vals: string[]) => void;
  fontWeight?: number;
  className?: string;
  style?: React.CSSProperties;
}

export const EditableMultiSelect: React.FC<EditableMultiSelectProps> = ({
  value,
  options,
  onChange,
  fontWeight = 500,
  className,
  style
}) => {
  const [open, setOpen] = useState(false);
  const [selectedVals, setSelectedVals] = useState<string[]>(value || []);

  useEffect(() => {
    setSelectedVals(value || []);
  }, [value]);

  const popoverContent = (
    <div
      style={{ width: 280, padding: '4px 0' }}
      onClick={(e) => e.stopPropagation()}
    >
      <div style={{ fontSize: 12, fontWeight: 600, color: '#374151', marginBottom: 6 }}>
        Assign Technicians
      </div>
      <Select
        mode="multiple"
        value={selectedVals}
        onChange={setSelectedVals}
        options={options}
        placeholder="Select technicians"
        style={{ width: '100%' }}
        maxTagCount="responsive"
      />
      <div style={{ display: 'flex', justifyContent: 'flex-end', gap: 8, marginTop: 10 }}>
        <Button size="small" onClick={(e) => { e.stopPropagation(); setOpen(false); }}>
          Cancel
        </Button>
        <Button
          size="small"
          type="primary"
          style={{ backgroundColor: '#E23151', borderColor: '#E23151' }}
          onClick={(e) => {
            e.stopPropagation();
            onChange(selectedVals.length > 0 ? selectedVals : ['unassigned']);
            setOpen(false);
          }}
        >
          Apply
        </Button>
      </div>
    </div>
  );

  const displayStr = value && value.length > 0 ? value.join(', ') : 'unassigned';

  return (
    <Popover
      content={popoverContent}
      trigger="click"
      open={open}
      onOpenChange={(v) => {
        setOpen(v);
        if (v) setSelectedVals(value || []);
      }}
      placement="bottomLeft"
    >
      <span
        className={`editable-red-text ${className || ''}`}
        style={{ fontWeight, ...style }}
        onClick={(e) => e.stopPropagation()}
        title="Click to edit assignees"
      >
        {displayStr}
        <FontAwesomeIcon icon={faCaretDown} style={{ fontSize: 9, opacity: 0.6, marginLeft: 2 }} />
      </span>
    </Popover>
  );
};

interface EditableDateRangeProps {
  value: string;
  onChange: (newDateRangeStr: string) => void;
  fontWeight?: number;
  className?: string;
  style?: React.CSSProperties;
}

export const EditableDateRange: React.FC<EditableDateRangeProps> = ({
  value,
  onChange,
  fontWeight = 600,
  className,
  style
}) => {
  const [open, setOpen] = useState(false);
  const [dates, setDates] = useState<[dayjs.Dayjs, dayjs.Dayjs]>(() => parseDateRange(value));

  useEffect(() => {
    setDates(parseDateRange(value));
  }, [value]);

  const popoverContent = (
    <div
      style={{ padding: '4px 0', width: 280 }}
      onClick={(e) => e.stopPropagation()}
    >
      <div style={{ fontSize: 12, fontWeight: 600, color: '#374151', marginBottom: 6 }}>
        Select Date Range
      </div>
      <DatePicker.RangePicker
        value={dates}
        onChange={(val) => {
          if (val && val[0] && val[1]) {
            setDates([val[0], val[1]]);
          }
        }}
        format="D MMM YYYY"
        allowClear={false}
        style={{ width: '100%' }}
      />
      <div style={{ display: 'flex', justifyContent: 'flex-end', gap: 8, marginTop: 10 }}>
        <Button size="small" onClick={(e) => { e.stopPropagation(); setOpen(false); }}>
          Cancel
        </Button>
        <Button
          size="small"
          type="primary"
          style={{ backgroundColor: '#E23151', borderColor: '#E23151' }}
          onClick={(e) => {
            e.stopPropagation();
            if (dates && dates[0] && dates[1]) {
              const formatted = `${dates[0].format('D MMM YYYY')} – ${dates[1].format('D MMM YYYY')}`;
              onChange(formatted);
            }
            setOpen(false);
          }}
        >
          Apply
        </Button>
      </div>
    </div>
  );

  return (
    <Popover
      content={popoverContent}
      trigger="click"
      open={open}
      onOpenChange={(v) => {
        setOpen(v);
        if (v) setDates(parseDateRange(value));
      }}
      placement="bottomLeft"
    >
      <span
        className={`editable-red-text ${className || ''}`}
        style={{ fontWeight, ...style }}
        onClick={(e) => e.stopPropagation()}
        title="Click to edit date range"
      >
        {value}
        <FontAwesomeIcon icon={faCaretDown} style={{ fontSize: 9, opacity: 0.6, marginLeft: 2 }} />
      </span>
    </Popover>
  );
};

// Default sample works for groups
export const DEFAULT_GROUP1_WORKS: IssueWorkItemSummary[] = [
  { id: 'tn-1', workTitle: 'Station PM', stationName: 'Pune Central Station', cpId: '568' },
  { id: 'tn-2', workTitle: 'Station PM', stationName: 'Shell Recharge', cpId: '569' },
  {
    id: 'tn-3',
    workTitle: 'Station PM',
    stationName: 'Nexus Mall Bangalore',
    cpId: '1288',
    isOverridden: true,
    assignees: ['John Smith', 'Sarah Johnson'],
    teamLead: 'James Carter',
    primaryApprover: 'Alex Manager',
    secondaryApprover: 'Sam Reviewer',
    priorityStr: 'High',
    dateRangeStr: '12 Sep 2026 – 12 Sep 2026'
  }
];

export const DEFAULT_GROUP2_WORKS: IssueWorkItemSummary[] = [
  { id: 'ka-1', workTitle: 'Station PM', stationName: 'Bangalore Whitefield Hub', cpId: '601' },
  { id: 'ka-2', workTitle: 'Station PM', stationName: 'Electronic City Phase 1', cpId: '602' },
  { id: 'ka-3', workTitle: 'Station PM', stationName: 'Indiranagar Fast Charger', cpId: '603' },
  { id: 'ka-4', workTitle: 'Station PM', stationName: 'Koramangala Station', cpId: '604' },
  { id: 'ka-5', workTitle: 'Station PM', stationName: 'MG Road Station', cpId: '605' },
  { id: 'ka-6', workTitle: 'Station PM', stationName: 'Hebbal Express', cpId: '606' }
];

export const DEFAULT_GROUP3_WORKS: IssueWorkItemSummary[] = [
  { id: 'mh-1', workTitle: 'Station PM', stationName: 'Mumbai BKC Station', cpId: '701' },
  { id: 'mh-2', workTitle: 'Station PM', stationName: 'Navi Mumbai Hub', cpId: '702' },
  { id: 'mh-3', workTitle: 'Station PM', stationName: 'Pune Hinjewadi', cpId: '703' },
  { id: 'mh-4', workTitle: 'Station PM', stationName: 'Thane Fast Station', cpId: '704' },
  { id: 'mh-5', workTitle: 'Station PM', stationName: 'Andheri Station', cpId: '705' },
  { id: 'mh-6', workTitle: 'Station PM', stationName: 'Bandra West Hub', cpId: '706' }
];

export const DEFAULT_GROUP4_WORKS: IssueWorkItemSummary[] = [
  { id: 'def-1', workTitle: 'Station PM', stationName: 'Delhi CP Hub', cpId: '801' },
  { id: 'def-2', workTitle: 'Station PM', stationName: 'Gurgaon Cyber City', cpId: '802' },
  { id: 'def-3', workTitle: 'Station PM', stationName: 'Noida Sector 62', cpId: '803' },
  { id: 'def-4', workTitle: 'Station PM', stationName: 'Jaipur Station', cpId: '804' },
  { id: 'def-5', workTitle: 'Station PM', stationName: 'Ahmedabad Hub', cpId: '805' }
];

// ---------- PolicyGroupSection ----------
interface PolicyGroupSectionProps {
  policyName: string;
  count: number;
  items: IssueWorkItemSummary[];
  defaultExpanded: boolean;
  groupDateRange: string;
  groupPriority: string;
  groupAssignees: string[];
  groupLead: string;
  groupPrimary: string;
  groupSecondary: string;
  onUpdateGroup: (updates: Partial<{
    groupDateRange: string;
    groupPriority: string;
    groupAssignees: string[];
    groupLead: string;
    groupPrimary: string;
    groupSecondary: string;
  }>) => void;
  onUpdateItem: (itemId: string, updates: Partial<IssueWorkItemSummary>) => void;
}

const SHOW_LIMIT = 5;

const PolicyGroupSection: React.FC<PolicyGroupSectionProps> = ({
  policyName,
  count,
  items,
  defaultExpanded,
  groupDateRange,
  groupPriority,
  groupAssignees,
  groupLead,
  groupPrimary,
  groupSecondary,
  onUpdateGroup,
  onUpdateItem
}) => {
  const [expanded, setExpanded] = React.useState(defaultExpanded);
  const [showAll, setShowAll] = React.useState(false);
  const visibleItems = showAll ? items : items.slice(0, SHOW_LIMIT);

  const customWorks = items.filter((item) => item.isOverridden);
  const policyWorksCount = Math.max(0, count - customWorks.length);

  const columns: any[] = [
    {
      title: '#',
      dataIndex: 'index',
      key: 'index',
      width: 36,
      align: 'center' as const,
      render: (_: any, __: any, index: number) => (
        <span style={{ fontWeight: 600, color: '#64748b', fontSize: 12 }}>
          {index + 1}
        </span>
      )
    },
    {
      title: 'Charging Station',
      key: 'station',
      width: 220,
      render: (_: any, record: IssueWorkItemSummary) => (
        <div>
          <div style={{ fontWeight: 600, color: '#111827', fontSize: 13 }}>
            {record.stationName}
          </div>
          <div style={{ fontSize: 11.5, color: '#64748b', display: 'flex', alignItems: 'center', gap: 6, marginTop: 2 }}>
            <span>{record.workTitle || 'Station PM'}</span>
            {record.cpId && (
              <>
                <span style={{ color: '#cbd5e1' }}>•</span>
                <span style={{ color: '#0369a1', fontWeight: 600 }}>Work {record.cpId}</span>
              </>
            )}
          </div>
        </div>
      )
    },
    {
      title: 'Assignees',
      key: 'assignees',
      width: 190,
      render: (_: any, record: IssueWorkItemSummary) => {
        const itemAssignees = record.assignees && record.assignees.length > 0 ? record.assignees : groupAssignees;
        return (
          <EditableMultiSelect
            value={itemAssignees}
            options={ASSIGNEE_OPTIONS}
            onChange={(vals) => onUpdateItem(record.id, { assignees: vals, isOverridden: true })}
          />
        );
      }
    },
    {
      title: 'Team Lead',
      key: 'teamLead',
      width: 140,
      render: (_: any, record: IssueWorkItemSummary) => {
        const itemLead = record.teamLead || groupLead;
        return (
          <EditableDropdown
            value={itemLead}
            options={TEAM_LEAD_OPTIONS}
            onChange={(val) => onUpdateItem(record.id, { teamLead: val, isOverridden: true })}
          />
        );
      }
    },
    {
      title: 'Primary Approver',
      key: 'primaryApprover',
      width: 140,
      render: (_: any, record: IssueWorkItemSummary) => {
        const itemPrimary = record.primaryApprover || groupPrimary;
        return (
          <EditableDropdown
            value={itemPrimary}
            options={PRIMARY_APPROVER_OPTIONS}
            onChange={(val) => onUpdateItem(record.id, { primaryApprover: val, isOverridden: true })}
          />
        );
      }
    },
    {
      title: 'Secondary Approver',
      key: 'secondaryApprover',
      width: 140,
      render: (_: any, record: IssueWorkItemSummary) => {
        const itemSecondary = record.secondaryApprover || groupSecondary;
        return (
          <EditableDropdown
            value={itemSecondary}
            options={SECONDARY_APPROVER_OPTIONS}
            onChange={(val) => onUpdateItem(record.id, { secondaryApprover: val, isOverridden: true })}
          />
        );
      }
    },
    {
      title: 'Priority',
      key: 'priority',
      width: 100,
      render: (_: any, record: IssueWorkItemSummary) => {
        const itemPriority = record.priorityStr || (record.priority === 3 ? 'Medium' : groupPriority);
        return (
          <EditableDropdown
            value={itemPriority}
            options={PRIORITY_OPTIONS}
            onChange={(val) => onUpdateItem(record.id, { priorityStr: val, isOverridden: true })}
          />
        );
      }
    },
    {
      title: 'Date Range',
      key: 'dateRange',
      width: 195,
      render: (_: any, record: IssueWorkItemSummary) => {
        const itemDateRange = record.dateRangeStr || groupDateRange;
        return (
          <EditableDateRange
            value={itemDateRange}
            onChange={(val) => onUpdateItem(record.id, { dateRangeStr: val, isOverridden: true })}
          />
        );
      }
    },
    {
      title: 'Status',
      key: 'status',
      width: 110,
      align: 'center' as const,
      render: (_: any, record: IssueWorkItemSummary) => (
        record.isOverridden ? (
          <span
            className="policy-status-chip gap"
            title="Click to reset to policy"
            style={{ cursor: 'pointer' }}
            onClick={(e) => {
              e.stopPropagation();
              onUpdateItem(record.id, {
                isOverridden: false,
                assignees: undefined,
                teamLead: undefined,
                primaryApprover: undefined,
                secondaryApprover: undefined,
                priorityStr: undefined,
                dateRangeStr: undefined
              });
            }}
          >
            Overridden ↺
          </span>
        ) : (
          <span className="policy-status-chip covered">Using policy</span>
        )
      )
    }
  ];

  return (
    <div className={`issue-bulk-policy-card${expanded ? '' : ' is-collapsed'}`}>
      {/* Group Header Area */}
      <div
        className="issue-bulk-policy-header-area"
        onClick={() => setExpanded(v => !v)}
      >
        <div className="issue-bulk-policy-header">
          <span className="issue-bulk-policy-title">{policyName}</span>
          <span className="issue-bulk-policy-badge">{count} works</span>
          <div style={{ flex: 1 }} />
          <span style={{ fontSize: 12, color: '#64748b', marginRight: 4 }}>Date Range</span>
          <EditableDateRange
            value={groupDateRange}
            onChange={(val) => onUpdateGroup({ groupDateRange: val })}
          />
          <span style={{ color: '#cbd5e1', margin: '0 10px' }}>|</span>
          <span style={{ fontSize: 12, color: '#64748b', marginRight: 4 }}>Priority</span>
          <EditableDropdown
            value={groupPriority}
            options={PRIORITY_OPTIONS}
            onChange={(val) => onUpdateGroup({ groupPriority: val })}
            fontWeight={600}
            style={{ marginRight: 8 }}
          />
          <FontAwesomeIcon
            icon={faCaretDown}
            className={`issue-bulk-caret${expanded ? ' is-expanded' : ''}`}
          />
        </div>

        {/* Subtitle description */}
        <div className="issue-bulk-policy-subtitle">
          {policyWorksCount > 0 && (
            <div>
              {policyWorksCount === 1
                ? 'This 1 work is'
                : `These ${policyWorksCount} work${policyWorksCount > 1 ? 's are' : ' is'}`}{' '}
              assigned to{' '}
              <EditableMultiSelect
                value={groupAssignees}
                options={ASSIGNEE_OPTIONS}
                onChange={(vals) => onUpdateGroup({ groupAssignees: vals })}
              />
              , with{' '}
              <EditableDropdown
                value={groupLead}
                options={TEAM_LEAD_OPTIONS}
                onChange={(val) => onUpdateGroup({ groupLead: val })}
              />{' '}
              as team lead, and will be approved by{' '}
              <EditableDropdown
                value={groupPrimary}
                options={PRIMARY_APPROVER_OPTIONS}
                onChange={(val) => onUpdateGroup({ groupPrimary: val })}
              />{' '}
              (primary) and{' '}
              <EditableDropdown
                value={groupSecondary}
                options={SECONDARY_APPROVER_OPTIONS}
                onChange={(val) => onUpdateGroup({ groupSecondary: val })}
              />{' '}
              (secondary).
              <br />
              It will be issued with{' '}
              <EditableDropdown
                value={groupPriority}
                options={PRIORITY_OPTIONS}
                onChange={(val) => onUpdateGroup({ groupPriority: val })}
              />{' '}
              priority for{' '}
              <EditableDateRange
                value={groupDateRange}
                onChange={(val) => onUpdateGroup({ groupDateRange: val })}
              />
              .
            </div>
          )}

          {customWorks.map((work) => {
            const workLabel = work.cpId ? `Work ${work.cpId}` : (work.serialNumber || `Work ${work.id}`);
            const itemAssignees = work.assignees && work.assignees.length > 0 ? work.assignees : groupAssignees;
            const itemLead = work.teamLead || groupLead;
            const itemPrimary = work.primaryApprover || groupPrimary;
            const itemSecondary = work.secondaryApprover || groupSecondary;
            const itemPriority = work.priorityStr || (work.priority === 3 ? 'Medium' : groupPriority);
            const itemDateRange = work.dateRangeStr || groupDateRange;

            return (
              <div
                key={work.id}
                className="issue-bulk-policy-custom-entry"
              >
                <span style={{ fontWeight: 600, color: '#b45309' }}>Custom - {workLabel}</span> is assigned to{' '}
                <EditableMultiSelect
                  value={itemAssignees}
                  options={ASSIGNEE_OPTIONS}
                  onChange={(vals) => onUpdateItem(work.id, { assignees: vals, isOverridden: true })}
                />
                , with{' '}
                <EditableDropdown
                  value={itemLead}
                  options={TEAM_LEAD_OPTIONS}
                  onChange={(val) => onUpdateItem(work.id, { teamLead: val, isOverridden: true })}
                />{' '}
                as team lead, and will be approved by{' '}
                <EditableDropdown
                  value={itemPrimary}
                  options={PRIMARY_APPROVER_OPTIONS}
                  onChange={(val) => onUpdateItem(work.id, { primaryApprover: val, isOverridden: true })}
                />{' '}
                (primary) and{' '}
                <EditableDropdown
                  value={itemSecondary}
                  options={SECONDARY_APPROVER_OPTIONS}
                  onChange={(val) => onUpdateItem(work.id, { secondaryApprover: val, isOverridden: true })}
                />{' '}
                (secondary).
                <br />
                It will be issued with{' '}
                <EditableDropdown
                  value={itemPriority}
                  options={PRIORITY_OPTIONS}
                  onChange={(val) => onUpdateItem(work.id, { priorityStr: val, isOverridden: true })}
                />{' '}
                priority for{' '}
                <EditableDateRange
                  value={itemDateRange}
                  onChange={(val) => onUpdateItem(work.id, { dateRangeStr: val, isOverridden: true })}
                />
                .
              </div>
            );
          })}
        </div>
      </div>

      {/* Expanded Work Items Table */}
      {expanded && items.length > 0 && (
        <div className="issue-bulk-policy-body">
          <Table
            columns={columns}
            dataSource={visibleItems}
            rowKey={(item, idx) => item.id || String(idx)}
            pagination={false}
            showHeader={true}
            size="small"
            className="issue-bulk-policy-table"
          />
          {items.length > SHOW_LIMIT && (
            <div style={{ padding: '8px 16px 12px 16px' }}>
              <Button
                type="link"
                onClick={(e) => { e.stopPropagation(); setShowAll(v => !v); }}
                style={{
                  padding: 0,
                  fontSize: 13,
                  fontWeight: 500,
                  color: '#E23151',
                  height: 'auto',
                  display: 'inline-flex',
                  alignItems: 'center',
                  gap: 4
                }}
              >
                {showAll ? '− Show less' : `+ Show ${items.length - SHOW_LIMIT} more works ∨`}
              </Button>
            </div>
          )}
        </div>
      )}
    </div>
  );
};
// ---------- END PolicyGroupSection ----------

const IssueWorkModal: React.FC<IssueWorkModalProps> = ({
  visible,
  onClose,
  onOk,
  initialData,
  bulkItems,
  mode = 'issue',
  sourceModule
}) => {
  const [form] = Form.useForm();
  const [selectedTemplate, setSelectedTemplate] = useState<MockTemplate | null>(
    mode === 'create' ? null : DEFAULT_WORK_TEMPLATE
  );
  const [localTasks, setLocalTasks] = useState<CreateWorkTaskItem[]>([]);
  const [bulkFilter, setBulkFilter] = useState('');
  const [editableBulkItems, setEditableBulkItems] = useState<IssueWorkItemSummary[]>([]);

  // Bulk Review State
  const [commonDateRange, setCommonDateRange] = useState('12 Sep 2026 – 12 Sep 2026');
  const [commonPriority, setCommonPriority] = useState('High');

  const [bulkGroups, setBulkGroups] = useState<Array<{
    id: string;
    policyName: string;
    count: number;
    defaultExpanded: boolean;
    dateRange: string;
    priority: string;
    assignees: string[];
    lead: string;
    primary: string;
    secondary: string;
    items: IssueWorkItemSummary[];
  }>>(() => [
    {
      id: 'group-tn',
      policyName: 'PM Tamil Nadu Policy',
      count: 3,
      defaultExpanded: true,
      dateRange: '12 Sep 2026 – 12 Sep 2026',
      priority: 'High',
      assignees: ['John Smith', 'Sarah Johnson'],
      lead: 'James Carter',
      primary: 'Alex Manager',
      secondary: 'Sam Reviewer',
      items: DEFAULT_GROUP1_WORKS
    },
    {
      id: 'group-ka',
      policyName: 'PM Karnataka Policy',
      count: 25,
      defaultExpanded: false,
      dateRange: '15 Sep 2026 – 15 Sep 2026',
      priority: 'Medium',
      assignees: ['Ravi Kumar', 'Lisa Brown'],
      lead: 'John Smith',
      primary: 'Priya Nair',
      secondary: 'David Lee',
      items: DEFAULT_GROUP2_WORKS
    },
    {
      id: 'group-mh',
      policyName: 'PM Maharashtra Policy',
      count: 40,
      defaultExpanded: false,
      dateRange: '18 Sep 2026 – 18 Sep 2026',
      priority: 'High',
      assignees: ['Neha Patil'],
      lead: 'Suresh Das',
      primary: 'Anita Rao',
      secondary: 'Karan Mehta',
      items: DEFAULT_GROUP3_WORKS
    },
    {
      id: 'group-def',
      policyName: 'PM Default Policy',
      count: 32,
      defaultExpanded: false,
      dateRange: '20 Sep 2026 – 20 Sep 2026',
      priority: 'Medium',
      assignees: ['unassigned'],
      lead: 'unassigned',
      primary: 'unassigned',
      secondary: 'unassigned',
      items: DEFAULT_GROUP4_WORKS
    }
  ]);

  const handleUpdateCommonDateRange = (newRange: string) => {
    setCommonDateRange(newRange);
    setBulkGroups(prev => prev.map(group => ({
      ...group,
      dateRange: newRange,
      items: group.items.map(it => it.isOverridden ? it : { ...it, dateRangeStr: newRange })
    })));
  };

  const handleUpdateCommonPriority = (newPriority: string) => {
    setCommonPriority(newPriority);
    setBulkGroups(prev => prev.map(group => ({
      ...group,
      priority: newPriority,
      items: group.items.map(it => it.isOverridden ? it : { ...it, priorityStr: newPriority })
    })));
  };

  const handleUpdateGroup = (groupId: string, updates: any) => {
    setBulkGroups(prev => prev.map(group => {
      if (group.id !== groupId) return group;
      const updated = {
        ...group,
        ...(updates.groupDateRange ? { dateRange: updates.groupDateRange } : {}),
        ...(updates.groupPriority ? { priority: updates.groupPriority } : {}),
        ...(updates.groupAssignees ? { assignees: updates.groupAssignees } : {}),
        ...(updates.groupLead ? { lead: updates.groupLead } : {}),
        ...(updates.groupPrimary ? { primary: updates.groupPrimary } : {}),
        ...(updates.groupSecondary ? { secondary: updates.groupSecondary } : {})
      };
      const updatedItems = group.items.map(item => {
        if (item.isOverridden) return item;
        return {
          ...item,
          ...(updates.groupDateRange ? { dateRangeStr: updates.groupDateRange } : {}),
          ...(updates.groupPriority ? { priorityStr: updates.groupPriority } : {}),
          ...(updates.groupAssignees ? { assignees: updates.groupAssignees } : {}),
          ...(updates.groupLead ? { teamLead: updates.groupLead } : {}),
          ...(updates.groupPrimary ? { primaryApprover: updates.groupPrimary } : {}),
          ...(updates.groupSecondary ? { secondaryApprover: updates.groupSecondary } : {})
        };
      });
      return { ...updated, items: updatedItems };
    }));
  };

  const handleUpdateGroupItem = (groupId: string, itemId: string, updates: Partial<IssueWorkItemSummary>) => {
    setBulkGroups(prev => prev.map(group => {
      if (group.id !== groupId) return group;
      return {
        ...group,
        items: group.items.map(item => {
          if (item.id !== itemId) return item;
          return {
            ...item,
            ...updates,
            isOverridden: true
          };
        })
      };
    }));
  };

  const [bulkWorksExpanded, setBulkWorksExpanded] = useState(false);
  const [showCombinedWorks, setShowCombinedWorks] = useState(false);
  const [linkedWorkIds, setLinkedWorkIds] = useState<string[]>([]);
  const [isStationPolicyModalOpen, setIsStationPolicyModalOpen] = useState(false);
  const [pendingFormData, setPendingFormData] = useState<any>(null);
  const taskListEndRef = useRef<HTMLDivElement>(null);
  const rightColRef = useRef<HTMLDivElement>(null);
  const taskSensors = useSensors(useSensor(PointerSensor, { activationConstraint: { distance: 6 } }));

  const watchedStation = Form.useWatch('chargingStation', form);
  const currentStation = useMemo(() => {
    const raw = watchedStation || initialData?.stationName || '';
    return raw ? String(raw).split('|')[0].trim() : '';
  }, [watchedStation, initialData]);

  const stationPmWorks = useMemo(() => {
    if (!currentStation) return [];
    return getNearbyStationPmWorks(currentStation);
  }, [currentStation]);

  const linkedWorkSummaries: StationWorkSummary[] = useMemo(() => {
    return stationPmWorks
      .filter((w) => linkedWorkIds.includes(w.id))
      .map((w) => ({
        id: w.id,
        title: w.workTitle,
        cpId: w.cpId,
        charger: w.charger,
        stationName: w.stationName,
        assignee: w.assignee,
        priority: w.priority,
        dateRange: w.maintenanceDue
      }));
  }, [stationPmWorks, linkedWorkIds]);

  const primaryStationName = useMemo(() => {
    const fromForm = form.getFieldValue('chargingStation');
    return String(fromForm || currentStation || initialData?.stationName || 'Shell Recharge').split('|')[0].trim();
  }, [form, currentStation, initialData]);

  const isBulk = Boolean(bulkItems && bulkItems.length > 1);
  const isCreate = mode === 'create' && !isBulk;

  const bulkSummary = useMemo(() => {
    const items = editableBulkItems;
    const stations = new Set(items.map((item) => item.stationName).filter(Boolean));
    const chargers = new Set(items.map((item) => item.charger || item.serialNumber || '').filter(Boolean));
    const cpIds = new Set(items.map((item) => item.cpId).filter(Boolean));

    return {
      workCount: items.length,
      stationCount: stations.size,
      chargerCount: chargers.size,
      cpCount: cpIds.size
    };
  }, [editableBulkItems]);

  const filteredBulkItems = useMemo(() => {
    const items = editableBulkItems;
    const term = bulkFilter.trim().toLowerCase();
    if (!term) return items;
    return items.filter((item) => {
      const haystack = [
        item.workTitle,
        item.stationName,
        item.charger,
        item.serialNumber,
        item.cpId,
        item.location,
        item.templateTitle,
        item.templateId
      ]
        .filter(Boolean)
        .join(' ')
        .toLowerCase();
      return haystack.includes(term);
    });
  }, [editableBulkItems, bulkFilter]);

  const handleRemoveBulkItem = (id: string) => {
    setEditableBulkItems((prev) => prev.filter((item) => item.id !== id));
  };

  const handleBulkTemplateChange = (id: string, templateId: string) => {
    const template = WORK_MOCK_TEMPLATES.find((item) => item.templateId === templateId);
    if (!template) return;
    setEditableBulkItems((prev) =>
      prev.map((item) =>
        item.id === id
          ? {
              ...item,
              templateId: template.templateId,
              templateTitle: template.templateTitle,
              workTitle: template.templateTitle
            }
          : item
      )
    );
  };

  const resolveBulkItemTemplateId = (item: IssueWorkItemSummary) => {
    if (item.templateId && WORK_MOCK_TEMPLATES.some((template) => template.templateId === item.templateId)) {
      return item.templateId;
    }
    return resolveWorkTemplateByRef(item.templateId || item.templateTitle || item.workTitle).templateId;
  };

  const submitWithFormData = (
    values: any,
    stationAssignments?: Record<string, StationAssignment>
  ) => {
    const formData = {
      ...values,
      template: isBulk ? undefined : selectedTemplate?.templateId,
      templateTitle: isBulk ? undefined : selectedTemplate?.templateTitle,
      tasks: isBulk ? undefined : localTasks,
      originalData: initialData,
      isBulk,
      isCreate,
      linkedWorkIds: linkedWorkIds.length > 0 ? linkedWorkIds : undefined,
      bulkItemIds: isBulk ? editableBulkItems.map((item) => item.id) : undefined,
      bulkItems: isBulk ? editableBulkItems : undefined,
      stationAssignments
    };
    onOk(formData);
    if (!isBulk) {
      message.success(isCreate ? 'Preventive work created successfully!' : 'Work issued successfully!');
    }
    form.resetFields();
    setShowCombinedWorks(false);
    setLinkedWorkIds([]);
    setIsStationPolicyModalOpen(false);
    setPendingFormData(null);
    onClose();
  };

  const handleOk = () => {
    if (isBulk) {
      submitWithFormData({});
      message.success('PM Works issued successfully!');
      return;
    }
    form.validateFields().then((values) => {
      const selectedLinked = stationPmWorks.filter((w) => linkedWorkIds.includes(w.id));
      const stationFromValues = String(values.chargingStation || currentStation || initialData?.stationName || '').split('|')[0].trim();

      const uniqueStations = Array.from(
        new Set([stationFromValues, ...selectedLinked.map((w) => w.stationName)].filter(Boolean))
      );

      // When PM works are included in recommended works
      if (linkedWorkIds.length > 0) {
        setPendingFormData(values);
        setIsStationPolicyModalOpen(true);
        return;
      }

      submitWithFormData(values);
    }).catch((error) => {
      console.error('Validation failed:', error);
    });
  };

  const handleStationPolicyConfirm = (stationAssignments: Record<string, StationAssignment>) => {
    if (pendingFormData) {
      submitWithFormData(pendingFormData, stationAssignments);
    }
  };

  const handleCancel = () => {
    form.resetFields();
    setShowCombinedWorks(false);
    setLinkedWorkIds([]);
    setIsStationPolicyModalOpen(false);
    setPendingFormData(null);
    onClose();
  };

  useEffect(() => {
    if (visible) {
      setShowCombinedWorks(false);
      setLinkedWorkIds([]);
    }
    if (!visible) return;

    if (isBulk && bulkItems && bulkItems.length > 0) {
      setEditableBulkItems([...bulkItems]);
      form.resetFields();
      form.setFieldsValue({
        serviceType: 'internal',
        teamLead: 'James Carter',
        teamMembers: ['Marcus Hale'],
        secondaryApprover: 'Alex Turner',
        primaryApprover: 'Sarah Johnson'
      });
      return;
    }

    if (isCreate) {
      setSelectedTemplate(null);
      setLocalTasks([]);
      form.resetFields();
      form.setFieldsValue({
        serviceType: 'internal',
        chargingStation: undefined,
        chargePoint: undefined,
        teamLead: 'James Carter',
        teamMembers: ['Marcus Hale'],
        secondaryApprover: 'Alex Turner',
        primaryApprover: 'Sarah Johnson'
      });
      return;
    }

    const matchedTemplate = resolveWorkTemplateByRef(
      initialData?.templateId || initialData?.templateTitle || initialData?.workTitle
    );
    setSelectedTemplate(matchedTemplate);
    setLocalTasks(getTemplateTasks(matchedTemplate));
    form.setFieldsValue({
      template: matchedTemplate.templateId,
      title: initialData?.workTitle || matchedTemplate.templateTitle || 'Preventive Maintenance',
      description: initialData
        ? `${matchedTemplate.templateTitle} for charger ${initialData.cpId}`
        : undefined,
      chargingStation: initialData
        ? `${initialData.stationName} | ${initialData.location || ''}`
        : undefined,
      chargePoint: initialData?.cpId,
      priority: initialData
        ? initialData.priority === 1
          ? 'Highest'
          : initialData.priority === 2
            ? 'High'
            : initialData.priority === 3
              ? 'Medium'
              : 'Low'
        : undefined,
      serviceType: 'internal',
      teamLead: 'James Carter',
      teamMembers: ['Marcus Hale'],
      secondaryApprover: 'Alex Turner',
      primaryApprover: 'Sarah Johnson'
    });
  }, [visible, initialData, form, isBulk, isCreate, mode, bulkItems, sourceModule]);

  const scrollToNewTask = () => {
    setTimeout(() => {
      taskListEndRef.current?.scrollIntoView({ behavior: 'smooth', block: 'nearest' });
    }, 50);
  };

  const handleAddTaskClick = () => {
    const newId = `newTask-${Date.now()}`;
    setLocalTasks((prev) => [
      ...prev,
      {
        id: newId,
        description: 'New Task',
        dataType: 'text',
        required: true
      }
    ]);
    scrollToNewTask();
  };

  const handleUpdateTask = (id: string, updates: Partial<CreateWorkTaskItem>) => {
    setLocalTasks((prev) => prev.map((task) => (task.id === id ? { ...task, ...updates } : task)));
  };

  const handleDeleteTask = (id: string) => {
    setLocalTasks((prev) => prev.filter((task) => task.id !== id));
  };

  const handleDuplicateTask = (task: CreateWorkTaskItem) => {
    const newId = `newTask-${Date.now()}`;
    setLocalTasks((prev) => {
      const index = prev.findIndex((item) => item.id === task.id);
      const duplicate: CreateWorkTaskItem = {
        ...task,
        id: newId,
        description: `${task.description || 'New Task'} (copy)`,
        options: task.options ? [...task.options] : undefined
      };
      if (index < 0) return [...prev, duplicate];
      const next = [...prev];
      next.splice(index + 1, 0, duplicate);
      return next;
    });
  };

  const handleTaskDragEnd = (event: DragEndEvent) => {
    const { active, over } = event;
    if (!over || active.id === over.id) return;
    setLocalTasks((prev) => {
      const oldIndex = prev.findIndex((task) => task.id === active.id);
      const newIndex = prev.findIndex((task) => task.id === over.id);
      if (oldIndex < 0 || newIndex < 0) return prev;
      return arrayMove(prev, oldIndex, newIndex);
    });
  };

  const handleTemplateSelect = (templateId: string) => {
    const template = WORK_MOCK_TEMPLATES.find((item) => item.templateId === templateId);
    if (!template) return;

    setSelectedTemplate(template);
    form.setFieldValue('template', templateId);
    if (isCreate) {
      const currentTitle = form.getFieldValue('title');
      if (!currentTitle) {
        form.setFieldValue('title', template.templateTitle);
      }
    }
    setLocalTasks(getTemplateTasks(template));
  };

  const assignmentFields = (
    <>
      <Row gutter={12}>
        <Col span={12}>
          <Form.Item
            label={<span>Priority <span style={{ color: '#ff4d4f' }}>*</span></span>}
            name="priority"
            rules={[{ required: true, message: 'Please select priority' }]}
          >
            <Select placeholder="Select priority">
              <Option value="Highest">Highest</Option>
              <Option value="High">High</Option>
              <Option value="Medium">Medium</Option>
              <Option value="Low">Low</Option>
            </Select>
          </Form.Item>
        </Col>
        <Col span={12}>
          <Form.Item
            label={<span>Date Range <span style={{ color: '#ff4d4f' }}>*</span></span>}
            name="dateRange"
            rules={[{ required: true, message: 'Please select date range' }]}
          >
            <RangePicker
              style={{ width: '100%' }}
              suffixIcon={<FontAwesomeIcon icon={faCalendar} />}
              placeholder={['Start date', 'End date']}
            />
          </Form.Item>
        </Col>
      </Row>

      <Form.Item name="serviceType" hidden>
        <Input />
      </Form.Item>

      <Row gutter={12}>
        <Col span={12}>
          <Form.Item label="Primary Approver" name="primaryApprover">
            <Select placeholder="Choose primary approver" allowClear>
              <Option value="Alex Turner">Alex Turner</Option>
              <Option value="Sarah Johnson">Sarah Johnson</Option>
              <Option value="Mike Wilson">Mike Wilson</Option>
              <Option value="Manager Craig">Manager Craig</Option>
              <Option value="David Lee">David Lee</Option>
            </Select>
          </Form.Item>
        </Col>
        <Col span={12}>
          <Form.Item label="Secondary Approver" name="secondaryApprover">
            <Select placeholder="Choose secondary approver" allowClear>
              <Option value="Alex Turner">Alex Turner</Option>
              <Option value="Sarah Johnson">Sarah Johnson</Option>
              <Option value="Mike Wilson">Mike Wilson</Option>
              <Option value="Manager Craig">Manager Craig</Option>
              <Option value="David Lee">David Lee</Option>
            </Select>
          </Form.Item>
        </Col>
      </Row>

      <Row gutter={12}>
        <Col span={12}>
          <Form.Item
            label="Team Lead"
            name="teamLead"
          >
            <Select placeholder="Choose lead" allowClear>
              <Option value="Mike Wilson">Mike Wilson</Option>
              <Option value="Sarah Johnson">Sarah Johnson</Option>
              <Option value="John Smith">John Smith</Option>
              <Option value="Emily Davis">Emily Davis</Option>
              <Option value="James Carter">James Carter</Option>
              <Option value="Daniel Brooks">Daniel Brooks</Option>
            </Select>
          </Form.Item>
        </Col>
        <Col span={12}>
          <Form.Item
            label="Assignee"
            name="teamMembers"
          >
            <Select
              mode="multiple"
              placeholder="Choose assignees"
              maxTagCount="responsive"
              allowClear
            >
              <Option value="Mike Wilson">Mike Wilson</Option>
              <Option value="Sarah Johnson">Sarah Johnson</Option>
              <Option value="John Smith">John Smith</Option>
              <Option value="Emily Davis">Emily Davis</Option>
              <Option value="Marcus Hale">Marcus Hale</Option>
              <Option value="Laura Bennett">Laura Bennett</Option>
            </Select>
          </Form.Item>
        </Col>
      </Row>
    </>
  );

  if (isBulk) {
    const totalCount = editableBulkItems.length >= 10 ? editableBulkItems.length : 100;

    return (
      <Modal
        title={null}
        open={visible}
        onCancel={handleCancel}
        width={1350}
        centered
        closable={false}
        destroyOnHidden
        className="issue-work-modal issue-bulk-review-modal"
        styles={{
          content: { padding: 0, borderRadius: 10, overflow: 'hidden' },
          body: { padding: 0 },
          footer: { display: 'none' }
        }}
        footer={null}
      >
        {/* Modal Top Header */}
        <div style={{
          padding: '20px 24px 16px 24px',
          background: '#ffffff',
          borderBottom: '1px solid #f1f5f9',
          display: 'flex',
          alignItems: 'flex-start',
          justifyContent: 'space-between'
        }}>
          <div>
            <div style={{ fontSize: 18, fontWeight: 700, color: '#111827', marginBottom: 2 }}>
              Review & Issue PM Works
            </div>
            <div style={{ fontSize: 13, color: '#6b7280' }}>
              {totalCount} PM Works selected for issuance
            </div>
          </div>
          <button
            type="button"
            onClick={handleCancel}
            aria-label="Close modal"
            style={{
              width: 32,
              height: 32,
              borderRadius: 6,
              background: 'transparent',
              border: 'none',
              cursor: 'pointer',
              color: '#9ca3af',
              fontSize: 16,
              display: 'flex',
              alignItems: 'center',
              justifyContent: 'center',
              marginTop: -4,
              transition: 'all 0.2s ease'
            }}
          >
            <FontAwesomeIcon icon={faTimes} />
          </button>
        </div>

        {/* Modal Content Scroll Area */}
        <div style={{ maxHeight: '68vh', overflowY: 'auto', background: '#ffffff', paddingBottom: 8 }}>
          {/* Common Settings Card */}
          <div className="issue-bulk-common-settings">
            <div>
              <span className="issue-bulk-common-settings-title">Common Settings</span>{' '}
              <span className="issue-bulk-common-settings-sub">(applied to all {totalCount} works)</span>
            </div>
            <div style={{ display: 'flex', alignItems: 'center', gap: 24 }}>
              <div>
                <div style={{ fontSize: 11, color: '#6b7280', marginBottom: 2 }}>Date Range</div>
                <EditableDateRange
                  value={commonDateRange}
                  onChange={handleUpdateCommonDateRange}
                  style={{ fontSize: 13, fontWeight: 600 }}
                />
              </div>
              <div style={{ width: 1, height: 30, background: '#cbd5e1' }} />
              <div>
                <div style={{ fontSize: 11, color: '#6b7280', marginBottom: 2 }}>Priority</div>
                <EditableDropdown
                  value={commonPriority}
                  options={PRIORITY_OPTIONS}
                  onChange={handleUpdateCommonPriority}
                  fontWeight={600}
                  style={{ fontSize: 13 }}
                />
              </div>
            </div>
          </div>

          {/* Policy Groups */}
          {bulkGroups.map((group) => (
            <PolicyGroupSection
              key={group.id}
              policyName={group.policyName}
              count={group.count}
              items={group.items}
              defaultExpanded={group.defaultExpanded}
              groupDateRange={group.dateRange}
              groupPriority={group.priority}
              groupAssignees={group.assignees}
              groupLead={group.lead}
              groupPrimary={group.primary}
              groupSecondary={group.secondary}
              onUpdateGroup={(updates) => handleUpdateGroup(group.id, updates)}
              onUpdateItem={(itemId, updates) => handleUpdateGroupItem(group.id, itemId, updates)}
            />
          ))}
        </div>

        {/* Modal Bottom Footer */}
        <div className="issue-bulk-modal-footer">
          <div style={{ display: 'flex', gap: 12 }}>
            <Button
              onClick={handleCancel}
              style={{
                height: 38,
                padding: '0 20px',
                fontWeight: 600,
                borderRadius: 6,
                color: '#374151',
                borderColor: '#d1d5db'
              }}
            >
              Cancel
            </Button>
            <Button
              type="primary"
              onClick={handleOk}
              style={{
                height: 38,
                padding: '0 20px',
                fontWeight: 600,
                borderRadius: 6,
                backgroundColor: '#E23151',
                borderColor: '#E23151'
              }}
            >
              Confirm & Issue ({totalCount} Works)
            </Button>
          </div>
        </div>
      </Modal>
    );
  }

  return (
    <>
      <Modal
        title={isCreate ? 'Create Preventive Work' : 'Issue Preventive Maintenance Work'}
      open={visible}
      onCancel={handleCancel}
      width={1350}
      className="issue-work-modal"
      centered
      styles={{
        content: { padding: 24 },
        header: { padding: 0, marginBottom: 16, borderBottom: 'none' },
        body: { padding: 0 },
        footer: { padding: 0, marginTop: 24, borderTop: 'none' }
      }}
      destroyOnHidden
      footer={[
        <Button key="cancel" onClick={handleCancel}>
          Cancel
        </Button>,
        <Button
          key="ok"
          type="primary"
          onClick={handleOk}
          style={{
            backgroundColor: '#E23151',
            borderColor: '#E23151'
          }}
        >
          {isCreate ? 'Create' : 'OK'}
        </Button>
      ]}
    >
      <Form
        form={form}
        layout="vertical"
        className="issue-work-form"
        requiredMark={false}
      >
        <div className="issue-work-columns">
          <div className="issue-work-col-left">
            <Form.Item name="template" hidden>
              <Input />
            </Form.Item>

            <Form.Item
              label={<span>Title <span style={{ color: '#ff4d4f' }}>*</span></span>}
              name="title"
              rules={[{ required: true, message: 'Please enter a title' }]}
            >
              <Input
                placeholder="Enter work title"
                maxLength={100}
                showCount
              />
            </Form.Item>

            <Form.Item
              label="Description"
              name="description"
            >
              <TextArea
                placeholder="Enter work description"
                rows={2}
                maxLength={250}
                showCount
              />
            </Form.Item>

            <Row gutter={12}>
              <Col span={12}>
                <Form.Item
                  label={<span>Charging Station <span style={{ color: '#ff4d4f' }}>*</span></span>}
                  name="chargingStation"
                  rules={[{ required: true, message: 'Please select a charging station' }]}
                >
                  {isCreate ? (
                    <Select
                      showSearch
                      placeholder="Select charging station"
                      optionFilterProp="children"
                    >
                      <Option value="Shell Recharge">Shell Recharge</Option>
                      <Option value="Pune Central Station">Pune Central Station</Option>
                      <Option value="Victory Tata Showroom">Victory Tata Showroom</Option>
                      <Option value="Nexus Mall Bangalore">Nexus Mall Bangalore</Option>
                      <Option value="Highway Stop Plaza">Highway Stop Plaza</Option>
                      <Option value="Shell Station Central">Shell Station Central</Option>
                      <Option value="Tesco Extra">Tesco Extra</Option>
                      <Option value="Heathrow T5">Heathrow T5</Option>
                      <Option value="Moto Services">Moto Services</Option>
                      <Option value="Westfield">Westfield</Option>
                      <Option value="BP Express Mall">BP Express Mall</Option>
                      <Option value="McDonald's Vienna">McDonald's Vienna</Option>
                      <Option value="McDonald's Salzburg">McDonald's Salzburg</Option>
                    </Select>
                  ) : (
                    <Input
                      placeholder="Select charging station"
                      readOnly
                      disabled
                    />
                  )}
                </Form.Item>
              </Col>
              <Col span={12}>
                <Form.Item
                  label="Charge Point"
                  name="chargePoint"
                >
                  {isCreate ? (
                    <Select
                      showSearch
                      placeholder="Select charge point"
                      optionFilterProp="children"
                      allowClear
                    >
                      <Option value="CP001">CP001</Option>
                      <Option value="CP002">CP002</Option>
                      <Option value="CP003">CP003</Option>
                      <Option value="CP004">CP004</Option>
                      <Option value="CP005">CP005</Option>
                      <Option value="CP006">CP006</Option>
                      <Option value="CPID-KN-01">CPID-KN-01</Option>
                      <Option value="1093">1093</Option>
                    </Select>
                  ) : (
                    <Input
                      placeholder="Enter charge point ID"
                      readOnly
                      disabled
                    />
                  )}
                </Form.Item>
              </Col>
            </Row>

            {currentStation && stationPmWorks.length > 0 && (
              <div className="preventive-work-feature">
                {!showCombinedWorks && (
                  <div className="preventive-work-feature-card">
                    <div className="preventive-work-feature-copy">
                      <div className="preventive-work-feature-title">Recommended preventive works available</div>
                      <div className="preventive-work-feature-meta">
                        {stationPmWorks.length} scheduled for {currentStation} and nearby stations (10km radius)
                      </div>
                    </div>
                    <Button 
                      type="primary" 
                      icon={<FontAwesomeIcon icon={faEye} />}
                      className="view-preventive-work-btn"
                      style={{ minWidth: 'auto', width: 'auto', height: 32, padding: '0 16px', flexShrink: 0 }}
                      onClick={() => setShowCombinedWorks(true)}
                    >
                      View
                    </Button>
                  </div>
                )}
                
                {showCombinedWorks && (
                  <div className="preventive-work-ai-panel">
                    <div className="preventive-work-ai-header">
                      <div>
                        <h4>Preventive Works for Selected and Nearby Station(s)</h4>
                      </div>
                      <Button type="text" size="small" onClick={() => setShowCombinedWorks(false)}>
                        Hide
                      </Button>
                    </div>
                    <Table
                      className="preventive-work-ai-table"
                      dataSource={stationPmWorks.map((work) => ({
                        key: work.id,
                        id: work.id,
                        title: work.workTitle,
                        date: work.maintenanceDue,
                        status: work.status,
                        assignee: work.assignee,
                        stationName: work.stationName,
                        cpId: work.cpId || '-',
                        workScope: work.workScope || (work.cpId ? 'Asset' : 'Station')
                      }))}
                      rowSelection={{
                        selectedRowKeys: linkedWorkIds,
                        onChange: (selectedRowKeys) => {
                          setLinkedWorkIds(selectedRowKeys.map((key) => String(key)));
                        }
                      }}
                      pagination={{ pageSize: 5 }}
                      size="small"
                      columns={[
                        {
                          title: 'CPID',
                          dataIndex: 'cpId',
                          key: 'cpId',
                          render: (cpId: string) => (
                            <span style={{ color: cpId === '-' ? '#8c8c8c' : undefined }}>{cpId}</span>
                          )
                        },
                        { title: 'Station', dataIndex: 'stationName', key: 'stationName' },
                        { title: 'Work ID', dataIndex: 'id', key: 'id' },
                        { title: 'Title', dataIndex: 'title', key: 'title' },
                        { 
                          title: 'Date', 
                          dataIndex: 'date', 
                          key: 'date',
                          render: (date: string) => dayjs(date).format('D MMM YYYY')
                        },
                        {
                          title: 'Action',
                          key: 'action',
                          render: (_, record) => {
                            const isLinked = linkedWorkIds.includes(record.id);
                            return (
                              <Button
                                type={isLinked ? 'default' : 'primary'}
                                size="small"
                                onClick={() => {
                                  setLinkedWorkIds((prev) => 
                                    prev.includes(record.id) 
                                      ? prev.filter((id) => id !== record.id)
                                      : [...prev, record.id]
                                  );
                                }}
                                style={{
                                  backgroundColor: isLinked ? undefined : '#E23151',
                                  borderColor: isLinked ? undefined : '#E23151',
                                  color: isLinked ? '#E23151' : undefined
                                }}
                              >
                                {isLinked ? 'Remove' : 'Include'}
                              </Button>
                            );
                          }
                        }
                      ]}
                    />
                    {linkedWorkIds.length > 0 && (
                      <div className="linked-work-summary">
                        <span style={{ color: '#E23151' }}>{linkedWorkIds.join(', ')}</span> will be issued along with this work based on the details entered in this modal.
                      </div>
                    )}
                  </div>
                )}
              </div>
            )}

            {assignmentFields}

            <Form.Item label="Attachments" className="issue-work-attachments" style={{ marginBottom: 0 }}>
              <Dragger
                name="file"
                multiple={true}
                action="https://run.mocky.io/v3/435e224c-44fb-4773-9faf-380c5e6a2188"
                onChange={(info) => {
                  const { status } = info.file;
                  if (status !== 'uploading') {
                    console.log(info.file, info.fileList);
                  }
                  if (status === 'done') {
                    message.success(`${info.file.name} file uploaded successfully.`);
                  } else if (status === 'error') {
                    message.error(`${info.file.name} file upload failed.`);
                  }
                }}
              >
                <p className="ant-upload-drag-icon">
                  <InboxOutlined />
                </p>
                <p className="ant-upload-text">Click or drag file to this area to upload</p>
                <p className="ant-upload-hint">
                  Images, doc, pdf, xls, xlsx, txt, csv — max 10 files
                </p>
              </Dragger>
            </Form.Item>
          </div>

          {/* Right Column - Template Selection and Tasks */}
          <div className="issue-work-col-right" ref={rightColRef}>
            <Form.Item name="template" hidden>
              <Input />
            </Form.Item>

            <div className="issue-work-tasks-panel">
              {(!selectedTemplate?.templateId && localTasks.length === 0) ? (
                <div style={{
                  display: 'flex',
                  alignItems: 'center',
                  marginBottom: '8px',
                  gap: '8px'
                }}>
                  <Button
                    icon={<FontAwesomeIcon icon={faPlus} />}
                    onClick={handleAddTaskClick}
                    style={{ borderRadius: '6px', flex: 1 }}
                  >
                    Add Task
                  </Button>
                  <Select
                    showSearch
                    placeholder="Select Template"
                    style={{ flex: 1 }}
                    value={selectedTemplate?.templateId || undefined}
                    onChange={handleTemplateSelect}
                    optionFilterProp="children"
                    filterOption={(input, option) => {
                      const label = ((option as any)?.label ?? (option as any)?.children ?? '') as string;
                      return label.toLowerCase().includes(input.toLowerCase());
                    }}
                  >
                    {WORK_MOCK_TEMPLATES.map((template) => (
                      <Option key={template.templateId} value={template.templateId}>
                        {template.templateTitle}
                      </Option>
                    ))}
                  </Select>
                </div>
              ) : (
                <div style={{
                  display: 'flex',
                  alignItems: 'center',
                  justifyContent: 'space-between',
                  gap: '12px',
                  marginBottom: '8px'
                }}>
                  <div style={{
                    fontSize: '14px',
                    fontWeight: 600,
                    color: '#262626',
                    flexShrink: 0
                  }}>
                    Tasks
                  </div>
                  <Select
                    showSearch
                    placeholder="Select Template"
                    style={{ width: 260, maxWidth: '60%' }}
                    value={selectedTemplate?.templateId || undefined}
                    onChange={handleTemplateSelect}
                    optionFilterProp="children"
                    filterOption={(input, option) => {
                      const label = ((option as any)?.label ?? (option as any)?.children ?? '') as string;
                      return label.toLowerCase().includes(input.toLowerCase());
                    }}
                    allowClear
                    onClear={() => {
                      setSelectedTemplate(null);
                      form.setFieldValue('template', undefined);
                      setLocalTasks([]);
                    }}
                  >
                    {WORK_MOCK_TEMPLATES.map((template) => (
                      <Option key={template.templateId} value={template.templateId}>
                        {template.templateTitle}
                      </Option>
                    ))}
                  </Select>
                </div>
              )}

              <div className="issue-work-tasks-panel-body">
                {!selectedTemplate?.templateId && localTasks.length === 0 ? (
                  <Empty
                    image={Empty.PRESENTED_IMAGE_SIMPLE}
                    description="Select a template or add a task"
                    style={{ marginTop: '60px' }}
                  />
                ) : localTasks.length === 0 ? (
                  <Empty
                    image={Empty.PRESENTED_IMAGE_SIMPLE}
                    description="No tasks configured for this template"
                    style={{ marginTop: '40px', marginBottom: '24px' }}
                  />
                ) : (
                  <DndContext
                    sensors={taskSensors}
                    collisionDetection={closestCenter}
                    onDragEnd={handleTaskDragEnd}
                  >
                    <SortableContext
                      items={localTasks.map(task => task.id)}
                      strategy={verticalListSortingStrategy}
                    >
                      <div className="template-builder-page issue-work-template-task-list">
                        {localTasks.map((task) => (
                          <SortableCreateWorkTaskItem
                            key={task.id}
                            task={task}
                            onUpdate={handleUpdateTask}
                            onDelete={handleDeleteTask}
                            onDuplicate={handleDuplicateTask}
                          />
                        ))}
                      </div>
                    </SortableContext>
                  </DndContext>
                )}
                {(!!selectedTemplate?.templateId || localTasks.length > 0) && (
                  <>
                    <div ref={taskListEndRef} />
                    <Button
                      type="dashed"
                      block
                      icon={<FontAwesomeIcon icon={faPlus} />}
                      onClick={handleAddTaskClick}
                      style={{ marginTop: '8px', borderRadius: '6px' }}
                    >
                      Add Task
                    </Button>
                  </>
                )}
              </div>
            </div>
          </div>
        </div>
      </Form>
    </Modal>

    <StationPolicyAssignmentModal
      visible={isStationPolicyModalOpen}
      onCancel={() => setIsStationPolicyModalOpen(false)}
      onConfirm={handleStationPolicyConfirm}
      primaryStationName={primaryStationName}
      primaryWorkTitle={pendingFormData?.title || form.getFieldValue('title') || 'Preventive Maintenance'}
      primaryChargePoint={pendingFormData?.chargePoint || form.getFieldValue('chargePoint')}
      primaryFormValues={{
        teamLead: pendingFormData?.teamLead || form.getFieldValue('teamLead'),
        teamMembers: pendingFormData?.teamMembers || form.getFieldValue('teamMembers'),
        primaryApprover: pendingFormData?.primaryApprover || form.getFieldValue('primaryApprover'),
        secondaryApprover: pendingFormData?.secondaryApprover || form.getFieldValue('secondaryApprover'),
        priority: pendingFormData?.priority || form.getFieldValue('priority'),
        dateRange: pendingFormData?.dateRange || form.getFieldValue('dateRange')
      }}
      linkedWorks={linkedWorkSummaries}
      isCreate={isCreate}
    />
  </>
  );
};

export default IssueWorkModal;
