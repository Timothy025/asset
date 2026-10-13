import React, { useState, useEffect, useMemo } from 'react';
import { useParams, useNavigate } from 'react-router-dom';
import {
  Typography,
  Button,
  Form,
  Input,
  message,
  Breadcrumb,
  Row,
  Col,
  Checkbox,
  Table,
  Radio,
} from 'antd';
import { FontAwesomeIcon } from '@fortawesome/react-fontawesome';
import { faCaretDown, faCaretRight } from '@fortawesome/free-solid-svg-icons';
import { ArrowLeftOutlined } from '@ant-design/icons';
import { colors } from '../../styles/theme';
import HierarchicalCheckbox, { HierarchyNode } from '../../components/HierarchicalCheckbox/HierarchicalCheckbox';
import './RoleManagement.css';

const { Title } = Typography;

interface Role {
  id: string;
  name: string;
  platformAccess?: {
    [key: string]: 'web' | 'mobile' | 'both';
  };
  hierarchy: string[]; // Array of selected hierarchy node IDs
  accessControl: {
    [key: string]: {
      view: boolean;
      create: boolean;
      modify: boolean;
      delete: boolean;
    };
  };
  actions?: {
    [key: string]: boolean;
  };
  userCount: number;
  status: 'active' | 'inactive';
  createdAt: string;
  updatedAt: string;
  createdBy: string;
}

const RoleDetail: React.FC = () => {
  const { id } = useParams<{ id: string }>();
  const navigate = useNavigate();
  const [form] = Form.useForm();
  const [role, setRole] = useState<Role | null>(null);
  const [loading, setLoading] = useState(true);
  const [selectedCategory, setSelectedCategory] = useState('installation');
  const isCreateMode = id === 'new';

  // Mock hierarchy data matching actual product structure
  const hierarchyData: HierarchyNode[] = [
    {
      id: 'india',
      label: 'India',
      children: [
        {
          id: 'south-india',
          label: 'South India',
          children: [
            {
              id: 'tamil-nadu',
              label: 'Tamil Nadu',
              children: [
                {
                  id: 'coimbatore-stations',
                  label: 'Coimbatore Stations',
                  children: [
                    {
                      id: 'psg-college',
                      label: 'PSG College of Technology',
                      children: [
                        { id: 'cp001', label: 'CP001' },
                        { id: 'cp002', label: 'CP002' }
                      ]
                    },
                    {
                      id: 'coimbatore-airport',
                      label: 'Coimbatore Airport',
                      children: [
                        { id: 'cp003', label: 'CP003' },
                        { id: 'cp007', label: 'CP007' }
                      ]
                    }
                  ]
                },
                {
                  id: 'kmch-station',
                  label: 'KMCH',
                  children: [
                    { id: 'cp008', label: 'CP008' }
                  ]
                }
              ]
            },
            {
              id: 'kerala',
              label: 'Kerala',
              children: [
                {
                  id: 'kollam-station',
                  label: 'Kollam | Pooyappally Service Co-Operative Bank Ltd',
                  children: [
                    { id: 'cs001', label: 'CS001' },
                    { id: 'cs002', label: 'CS002' }
                  ]
                }
              ]
            },
            {
              id: 'karnataka',
              label: 'Karnataka',
              children: [
                {
                  id: 'bangalore-stations',
                  label: 'Bangalore Stations',
                  children: [
                    { id: 'station-b1', label: 'Bangalore Station 1' },
                    { id: 'station-b2', label: 'Bangalore Station 2' }
                  ]
                }
              ]
            }
          ]
        },
        {
          id: 'north-india',
          label: 'North India',
          children: [
            {
              id: 'delhi',
              label: 'Delhi',
              children: [
                {
                  id: 'delhi-stations',
                  label: 'Delhi Stations',
                  children: [
                    { id: 'station-d1', label: 'Delhi Station 1' },
                    { id: 'station-d2', label: 'Delhi Station 2' }
                  ]
                }
              ]
            }
          ]
        },
        {
          id: 'west-india',
          label: 'West India',
          children: [
            {
              id: 'maharashtra',
              label: 'Maharashtra',
              children: [
                {
                  id: 'mumbai-stations',
                  label: 'Mumbai Stations',
                  children: [
                    { id: 'station-m1', label: 'Mumbai Station 1' }
                  ]
                }
              ]
            },
            {
              id: 'gujarat',
              label: 'Gujarat',
              children: [
                {
                  id: 'ahmedabad-stations',
                  label: 'Ahmedabad Stations',
                  children: [
                    { id: 'station-g1', label: 'Ahmedabad Station 1' }
                  ]
                }
              ]
            }
          ]
        },
        {
          id: 'east-india',
          label: 'East India',
          children: [
            {
              id: 'west-bengal',
              label: 'West Bengal',
              children: [
                {
                  id: 'kolkata-stations',
                  label: 'Kolkata Stations',
                  children: [
                    { id: 'station-k1', label: 'Kolkata Station 1' }
                  ]
                }
              ]
            }
          ]
        }
      ]
    }
  ];

  // Helper function to handle hierarchy selection changes
  const handleHierarchyChange = (selectedItems: string[]) => {
    form.setFieldValue('hierarchy', selectedItems);

    // Update role state
    setRole(prev => prev ? {
      ...prev,
      hierarchy: selectedItems
    } : null);
  };

  // Define types for permission items
  interface PermissionItem {
    key: string;
    label: string;
    permissions?: string[];
    appliesTo?: string[];
    createDisabled?: boolean;
    editDisabled?: boolean;
    deleteDisabled?: boolean;
    children?: PermissionItem[];
  }

  interface PermissionCategory {
    key: string;
    label: string;
    description?: string;
    items: PermissionItem[];
  }

  interface ActionItem {
    key: string;
    action: string;
    children?: ActionItem[];
  }

  const getAllDescendantKeys = (item: ActionItem): string[] => {
    const keys = [item.key];
    if (item.children && item.children.length > 0) {
      item.children.forEach((child) => {
        keys.push(...getAllDescendantKeys(child));
      });
    }
    return keys;
  };

  const getLeafKeys = (item: ActionItem): string[] => {
    if (!item.children || item.children.length === 0) {
      return [item.key];
    }
    return item.children.flatMap((child) => getLeafKeys(child));
  };

  const isItemChecked = (item: ActionItem, actions: Record<string, boolean> | undefined): boolean => {
    if (!item.children || item.children.length === 0) {
      return !!actions?.[item.key];
    }
    return item.children.every((child) => isItemChecked(child, actions));
  };

  const isItemIndeterminate = (item: ActionItem, actions: Record<string, boolean> | undefined): boolean => {
    if (!item.children || item.children.length === 0) {
      return false;
    }
    const isAllChecked = isItemChecked(item, actions);
    if (isAllChecked) return false;

    return item.children.some((child) => {
      if (child.children && child.children.length > 0) {
        return isItemChecked(child, actions) || isItemIndeterminate(child, actions);
      }
      return !!actions?.[child.key];
    });
  };

  const syncParentActionKeys = (items: ActionItem[], actions: Record<string, boolean>) => {
    items.forEach((item) => {
      if (item.children && item.children.length > 0) {
        syncParentActionKeys(item.children, actions);
        actions[item.key] = item.children.every((child) => {
          if (child.children && child.children.length > 0) {
            return actions[child.key];
          }
          return !!actions[child.key];
        });
      }
    });
  };

  const normalizeRoleActions = (actions?: Record<string, boolean>): Record<string, boolean> => {
    const defaultTrueActions: Record<string, boolean> = {
      // Installation
      kanban_module: true,
      kanban_assignee: true,
      kanban_approver: true,
      kanban_checklist_date: true,
      kanban_dependency: true,
      kanban_drag_drop: true,
      timeline_module: true,
      timeline_dependency: true,
      timeline_drag_drop: true,
      project_details_module: true,
      modal_station_details: true,
      modal_team_details: true,
      modal_charger_details: true,
      modal_dso_details: true,
      modal_custom_sections: true,
      modal_attachments: true,
      modal_allowed_attachment_sources: true,
      modal_attachments_camera: true,
      modal_attachments_gallery: true,
      modal_edit_details: true,
      approvals_module: true,
      manage_approvals: true,
      fc_module: true,
      activity_module: true,
      activity_comments: true,
      activity_log: true,
      actions_module: true,
      action_completed: true,
      action_archive: true,
      action_baseline: true,
      action_take_live: true,
      // Reactive Maintenance
      svc_work_details: true,
      svc_wd_geofenced_access: true,
      svc_wd_scheduled_date: true,
      svc_wd_assignee: true,
      svc_wd_description: true,
      svc_wd_comments: true,
      svc_wd_activity: true,
      svc_wd_attachments: true,
      svc_wd_allowed_attachment_sources: true,
      svc_wd_attachments_camera: true,
      svc_wd_attachments_gallery: true,
      svc_wd_approvals: true,
      svc_reports: true,
      svc_rep_workpack: true,
      svc_rep_monitoring: true,
      // Preventive Maintenance
      pm_work_details: true,
      pm_wd_geofenced_access: true,
      pm_wd_request_work: true,
      pm_wd_scheduled_date: true,
      pm_wd_assignee: true,
      pm_wd_description: true,
      pm_wd_comments: true,
      pm_wd_activity: true,
      pm_wd_attachments: true,
      pm_wd_allowed_attachment_sources: true,
      pm_wd_attachments_camera: true,
      pm_wd_attachments_gallery: true,
      pm_wd_approvals: true,
      pm_reports: true,
      pm_rep_workpack: true,
      pm_rep_monitoring: true,
    };

    if (!actions) {
      return defaultTrueActions;
    }

    const normalized = { ...defaultTrueActions, ...actions };

    // If parent attachment permission is set, inherit to sources if not explicitly set
    if (normalized.modal_attachments) {
      if (normalized.modal_allowed_attachment_sources === undefined) normalized.modal_allowed_attachment_sources = true;
      if (normalized.modal_attachments_camera === undefined) normalized.modal_attachments_camera = true;
      if (normalized.modal_attachments_gallery === undefined) normalized.modal_attachments_gallery = true;
    }
    if (normalized.svc_wd_attachments) {
      if (normalized.svc_wd_allowed_attachment_sources === undefined) normalized.svc_wd_allowed_attachment_sources = true;
      if (normalized.svc_wd_attachments_camera === undefined) normalized.svc_wd_attachments_camera = true;
      if (normalized.svc_wd_attachments_gallery === undefined) normalized.svc_wd_attachments_gallery = true;
    }
    if (normalized.pm_wd_attachments) {
      if (normalized.pm_wd_allowed_attachment_sources === undefined) normalized.pm_wd_allowed_attachment_sources = true;
      if (normalized.pm_wd_attachments_camera === undefined) normalized.pm_wd_attachments_camera = true;
      if (normalized.pm_wd_attachments_gallery === undefined) normalized.pm_wd_attachments_gallery = true;
    }

    return normalized;
  };

  const sanitizeFcActionChildren = (children?: Array<{ key: string; action: string }>) => {
    if (!children) return undefined;

    const excludedKeys = new Set(['fc_view_financials', 'fc_manage_budget']);
    const excludedLabels = new Set(['view financials', 'manage budget']);

    const filteredChildren = children.filter((child) => {
      const normalizedLabel = String(child.action || '').trim().toLowerCase();
      return !excludedKeys.has(child.key) && !excludedLabels.has(normalizedLabel);
    });

    return filteredChildren.length > 0 ? filteredChildren : undefined;
  };

  // Permission categories matching the actual project modules
  const permissionCategories: PermissionCategory[] = [
    {
      key: 'installation',
      label: 'Installation',
      items: [
        {
          key: 'projects',
          label: 'Projects',
          permissions: ['View', 'Create', 'Delete'],
          children: [
            {
              key: 'assigned_projects',
              label: 'Assigned Projects',
              permissions: ['View', 'Create', 'Delete'],
              children: [
                {
                  key: 'project_checklist_assigned',
                  label: 'Assigned Checklist',
                  permissions: ['View', 'Create', 'Delete']
                },
                {
                  key: 'project_checklist_unassigned_assigned_projects',
                  label: 'Unassigned Checklist',
                  permissions: ['View', 'Create', 'Delete']
                }
              ]
            },
            {
              key: 'unassigned_projects',
              label: 'Unassigned Projects',
              permissions: ['View', 'Create', 'Delete'],
              children: [
                {
                  key: 'project_checklist_unassigned',
                  label: 'Unassigned Checklist',
                  permissions: ['View', 'Create', 'Delete']
                }
              ]
            }
          ]
        },
        { key: 'finance', label: 'Finance', permissions: ['View', 'Create', 'Delete'] }
      ]
    },
    {
      key: 'alerts',
      label: 'Alerts',
      items: [
        { key: 'alert_dashboard', label: 'Alert Dashboard', permissions: ['View'] },
        { key: 'ocpp_alerts', label: 'OCPP Alerts', permissions: ['View', 'Manage'] },
        { key: 'alert_settings', label: 'Alert Settings', permissions: ['View'] }
      ]
    },
    {
      key: 'charging_sessions',
      label: 'Charging Sessions',
      items: [
        { key: 'session_monitoring', label: 'Session Monitoring', permissions: ['View'] },
        { key: 'session_analytics', label: 'Session Analytics', permissions: ['View'] },
        { key: 'session_reports', label: 'Session Reports', permissions: ['View', 'Create', 'Export'] }
      ]
    },
    {
      key: 'service',
      label: 'Reactive Maintenance',
      items: [
        {
          key: 'service_works',
          label: 'Works',
          permissions: ['View', 'Create', 'Edit', 'Delete'],
          children: [
            {
              key: 'service_assigned_works',
              label: 'Assigned works',
              permissions: ['View', 'Create', 'Edit', 'Delete']
            },
            {
              key: 'service_unassigned_works',
              label: 'Unassigned works',
              permissions: ['View', 'Create', 'Edit', 'Delete']
            }
          ]
        }
      ]
    },
    {
      key: 'preventive_maintenance',
      label: 'Preventive Maintenance',
      items: [
        {
          key: 'preventive_works',
          label: 'Works',
          permissions: ['View', 'Create', 'Edit', 'Delete'],
          children: [
            {
              key: 'preventive_assigned_works',
              label: 'Assigned works',
              permissions: ['View', 'Create', 'Edit', 'Delete']
            },
            {
              key: 'preventive_unassigned_works',
              label: 'Unassigned works',
              permissions: ['View', 'Create', 'Edit', 'Delete']
            }
          ]
        }
      ]
    },

    {
      key: 'charging_stations',
      label: 'Charging Stations',
      items: [
        { key: 'station_management', label: 'Station Management', permissions: ['View', 'Create', 'Delete'] },
        { key: 'station_monitoring', label: 'Station Monitoring', permissions: ['View'] },
        { key: 'station_configuration', label: 'Station Configuration', permissions: ['View'] }
      ]
    },
    {
      key: 'charge_points',
      label: 'Charge Points',
      items: [
        { key: 'chargepoint_management', label: 'Charge Point Management', permissions: ['View', 'Create', 'Delete'] },
        { key: 'chargepoint_monitoring', label: 'Charge Point Monitoring', permissions: ['View'] },
        { key: 'chargepoint_configuration', label: 'Charge Point Configuration', permissions: ['View'] }
      ]
    },
    {
      key: 'clients',
      label: 'Clients',
      items: [
        { key: 'client_management', label: 'Client Management', permissions: ['View', 'Create', 'Delete'] },
        { key: 'client_details', label: 'Client Details', permissions: ['View'] },
        { key: 'client_contracts', label: 'Client Contracts', permissions: ['View', 'Create', 'Delete'] }
      ]
    },
    {
      key: 'inventory',
      label: 'Inventory',
      items: [
        {
          key: 'inventory_data',
          label: 'Inventory Data',
          permissions: ['View', 'Create', 'Edit'],
          children: [
            {
              key: 'network_inventory',
              label: 'Network Inventory',
              permissions: ['View', 'Edit'],
              createDisabled: true
            },
            {
              key: 'warehouse_inventory',
              label: 'Warehouse Inventory',
              permissions: ['View', 'Create', 'Edit']
            },
            {
              key: 'client_inventory',
              label: 'Client Inventory',
              permissions: ['View', 'Create', 'Edit']
            },
            {
              key: 'charger_requests',
              label: 'Charger Requests',
              permissions: ['View', 'Edit'],
              createDisabled: true
            }
          ]
        }
      ]
    },
    {
      key: 'spare_parts',
      label: 'Spare Parts',
      description: 'Manage spare parts inventory, stock levels, assignments, and movement history.',
      items: [
        { key: 'spare_parts_management', label: 'Spare Parts Management', permissions: ['View', 'Create', 'Delete'] },
        { key: 'stock_management', label: 'Stock Management', permissions: ['View', 'Create'] },
        { key: 'spare_assignment', label: 'Spare Assignment', permissions: ['View', 'Create', 'Delete'] },
        { key: 'spare_movement', label: 'Spare Movement', permissions: ['View', 'Create'] },
        { key: 'spare_history', label: 'Movement History', permissions: ['View'] },
        { key: 'stock_export', label: 'Stock Export', permissions: ['View', 'Export'] }
      ]
    },
    {
      key: 'role_management',
      label: 'Role Management',
      items: [
        { key: 'role_administration', label: 'Role Administration', permissions: ['View', 'Create', 'Delete'] },
        { key: 'user_management', label: 'User Management', permissions: ['View', 'Create', 'Delete'] },
        { key: 'permission_management', label: 'Permission Management', permissions: ['View'] }
      ]
    },
    {
      // Action-only category: renders just the Actions table, no permission rows.
      key: 'field_team_management',
      label: 'Field Team Management',
      items: []
    },
    {
      key: 'master_data',
      label: 'Master Data',
      items: [
        { key: 'data_management', label: 'Data Management', permissions: ['View', 'Create', 'Delete'] },
        { key: 'data_import_export', label: 'Data Import/Export', permissions: ['View', 'Create', 'Export'] },
        { key: 'data_validation', label: 'Data Validation', permissions: ['View'] }
      ]
    }
  ];

  // Mock data - in real app, this would come from API
  const mockRoles: Role[] = useMemo(() => [
    {
      id: '1',
      name: 'Business Admin',
      hierarchy: ['india', 'south-india', 'tamil-nadu', 'kerala', 'karnataka', 'coimbatore-stations', 'psg-college', 'coimbatore-airport', 'kmch-station', 'cs001', 'cs002'],
      accessControl: {
        installation: { view: true, create: false, modify: false, delete: false },
        alerts: { view: true, create: false, modify: false, delete: false },
        charging_sessions: { view: true, create: false, modify: false, delete: false },
        reactive_maintenance: { view: true, create: false, modify: false, delete: false },
        service: { view: true, create: false, modify: false, delete: false },
        preventive_maintenance: { view: true, create: false, modify: false, delete: false },
        charging_stations: { view: true, create: false, modify: false, delete: false },
        charge_points: { view: true, create: false, modify: false, delete: false },
        clients: { view: true, create: false, modify: false, delete: false },
        inventory: { view: true, create: false, modify: false, delete: false },
        spare_parts: { view: true, create: false, modify: false, delete: false },
        spare_parts_management: { view: true, create: false, modify: false, delete: false },
        stock_management: { view: true, create: false, modify: false, delete: false },
        spare_assignment: { view: true, create: false, modify: false, delete: false },
        spare_movement: { view: true, create: false, modify: false, delete: false },
        spare_history: { view: true, create: false, modify: false, delete: false },
        stock_export: { view: true, create: false, modify: false, delete: false },
        role_management: { view: true, create: false, modify: false, delete: false },
        master_data: { view: true, create: false, modify: false, delete: false },
        system_actions: { view: true, create: false, modify: false, delete: false },
        reports_analytics: { view: true, create: false, modify: false, delete: false },
        user_settings: { view: true, create: false, modify: true, delete: false },
        admin_settings: { view: false, create: false, modify: false, delete: false }
      },
      actions: normalizeRoleActions(),
      userCount: 2,
      status: 'active',
      createdAt: '2024-01-15',
      updatedAt: '2024-01-20',
      createdBy: 'System'
    },
    {
      id: '2',
      name: 'Station Manager',
      hierarchy: ['india', 'south-india', 'tamil-nadu', 'coimbatore-stations', 'psg-college', 'cp001', 'cp002'],
      accessControl: {
        installation: { view: true, create: true, modify: true, delete: false },
        alerts: { view: true, create: false, modify: true, delete: false },
        charging_sessions: { view: true, create: false, modify: true, delete: false },
        reactive_maintenance: { view: true, create: true, modify: true, delete: false },
        service: { view: true, create: true, modify: true, delete: false },
        preventive_maintenance: { view: true, create: true, modify: true, delete: false },
        charging_stations: { view: true, create: true, modify: true, delete: false },
        charge_points: { view: true, create: true, modify: true, delete: false },
        clients: { view: true, create: true, modify: true, delete: false },
        inventory: { view: true, create: true, modify: true, delete: false },
        spare_parts: { view: true, create: true, modify: true, delete: false },
        spare_parts_management: { view: true, create: true, modify: true, delete: false },
        stock_management: { view: true, create: true, modify: true, delete: false },
        spare_assignment: { view: true, create: true, modify: true, delete: false },
        spare_movement: { view: true, create: true, modify: true, delete: false },
        spare_history: { view: true, create: false, modify: false, delete: false },
        stock_export: { view: true, create: false, modify: false, delete: false },
        role_management: { view: true, create: true, modify: true, delete: false },
        master_data: { view: true, create: true, modify: true, delete: false },
        system_actions: { view: true, create: true, modify: true, delete: false },
        reports_analytics: { view: true, create: true, modify: true, delete: false },
        user_settings: { view: true, create: false, modify: true, delete: false },
        admin_settings: { view: false, create: false, modify: false, delete: false }
      },
      actions: normalizeRoleActions(),
      userCount: 5,
      status: 'active',
      createdAt: '2024-01-15',
      updatedAt: '2024-01-18',
      createdBy: 'Business Admin'
    }
  ], []);

  useEffect(() => {
    // Simulate API call
    const fetchRole = async () => {
      setLoading(true);
      try {
        const foundRole = mockRoles.find(r => r.id === id);
        if (foundRole) {
          const roleWithActions = {
            ...foundRole,
            actions: normalizeRoleActions(foundRole.actions)
          };
          setRole(roleWithActions);
          form.setFieldsValue(roleWithActions);
        } else {
          message.error('Role not found');
          navigate('/role-management');
        }
      } catch (error) {
        message.error('Failed to load role');
        navigate('/role-management');
      } finally {
        setLoading(false);
      }
    };

    if (id && id !== 'new') {
      fetchRole();
    } else if (id === 'new') {
      // Create mode - initialize empty role
      setRole({
        id: 'new',
        name: '',
        hierarchy: [],
        accessControl: {},
        actions: {},
        userCount: 0,
        status: 'active',
        createdAt: new Date().toISOString(),
        updatedAt: new Date().toISOString(),
        createdBy: 'Current User'
      });
      form.resetFields();
      setLoading(false);
    }
  }, [id, form, navigate, mockRoles]);

  const updatePermissionRecursive = (record: PermissionItem, permissionField: string, value: boolean, currentAccessControl: any) => {
    const fields = ['view', 'create', 'delete'];

    if (!currentAccessControl[record.key]) {
      currentAccessControl[record.key] = { view: false, create: false, modify: false, delete: false };
    }

    if (permissionField === 'all') {
      fields.forEach(f => {
        currentAccessControl[record.key][f] = value;
        form.setFieldValue(['accessControl', record.key, f], value);
      });
    } else {
      const field = permissionField === 'edit' ? 'modify' : permissionField;
      currentAccessControl[record.key][field] = value;
      form.setFieldValue(['accessControl', record.key, field], value);

      // Logic dependencies
      if (value && (field === 'create' || field === 'modify' || field === 'delete')) {
        currentAccessControl[record.key].view = true;
        form.setFieldValue(['accessControl', record.key, 'view'], true);
      }
      if (!value && field === 'view') {
        currentAccessControl[record.key].create = false;
        currentAccessControl[record.key].modify = false;
        currentAccessControl[record.key].delete = false;
        form.setFieldValue(['accessControl', record.key, 'create'], false);
        form.setFieldValue(['accessControl', record.key, 'modify'], false);
        form.setFieldValue(['accessControl', record.key, 'delete'], false);
      }
    }

    if (record.children) {
      record.children.forEach(child => {
        updatePermissionRecursive(child, permissionField, value, currentAccessControl);
      });
    }
  };

  const handleSave = async (values: any) => {
    try {
      // Simulate API call
      await new Promise(resolve => setTimeout(resolve, 1000));
      if (isCreateMode) {
        message.success('Role created successfully');
      } else {
        message.success('Role updated successfully');
      }
      navigate('/role-management');
    } catch (error) {
      if (isCreateMode) {
        message.error('Failed to create role');
      } else {
        message.error('Failed to update role');
      }
    }
  };

  if (loading) {
    return <div>Loading...</div>;
  }

  if (!role && !isCreateMode) {
    return <div>Role not found</div>;
  }

  return (
    <div className="role-management-page">
      <div className="page-header">
        <Breadcrumb
          items={[
            {
              title: <Button
                type="text"
                icon={<ArrowLeftOutlined />}
                onClick={() => navigate('/role-management')}
                style={{ padding: 0, height: 'auto' }}
              >
                Back to Role Management
              </Button>
            },
            { title: isCreateMode ? 'Create New Role' : `Edit Role: ${role?.name || ''}` }
          ]}
        />
        <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', marginTop: 8 }}>
          <Title level={2} style={{ margin: 0 }}>{isCreateMode ? 'Create New Role' : `Edit Role: ${role?.name || ''}`}</Title>
        </div>
      </div>

      <div className="page-content">
        <Form
          form={form}
          layout="vertical"
          onFinish={handleSave}
          initialValues={role || {
            name: '',
            hierarchy: [],
            accessControl: {},
            status: 'active'
          }}
        >
          {/* Role Name Section */}
          <div className="role-name-section" style={{ marginBottom: 24 }}>
            <Title level={4} style={{ marginBottom: 8 }}>Role Name</Title>
            <Form.Item
              name="name"
              rules={[{ required: true, message: 'Please enter role name' }]}
            >
              <Input placeholder="Enter role name" size="large" />
            </Form.Item>
          </div>

          {/* Access Level Section */}
          <div className="access-level-content">
            <div className="access-level-section">
              <Title level={4} style={{ marginBottom: 4, marginTop: 0 }}>Access Level Hierarchy</Title>
              <div
                onClick={(e) => e.stopPropagation()}
                onKeyDown={(e) => e.stopPropagation()}
              >
                <HierarchicalCheckbox
                  data={hierarchyData}
                  selectedItems={role?.hierarchy || []}
                  onSelectionChange={handleHierarchyChange}
                  searchable={true}
                  placeholder="Search locations..."
                  className="hierarchy-selector"
                />
              </div>
            </div>
          </div>

          {/* Module Selection Section */}
          <div className="module-selection-content">
            <Title level={4} style={{ marginBottom: 12 }}>Module Selection</Title>
            <Row gutter={16}>
              {/* Left Sidebar - Available Modules */}
              <Col span={6}>
                <div className="module-categories">
                  {permissionCategories.map((category) => (
                    <div
                      key={category.key}
                      className={`module-category ${selectedCategory === category.key ? 'active' : ''}`}
                      onClick={() => setSelectedCategory(category.key)}
                    >
                      <Checkbox
                        checked={role?.accessControl?.[category.key]?.view || false}
                        onChange={(e) => {
                          const checked = e.target.checked;
                          form.setFieldValue(['accessControl', category.key, 'view'], checked);
                          if (!checked) {
                            form.setFieldValue(['accessControl', category.key, 'create'], false);
                            form.setFieldValue(['accessControl', category.key, 'modify'], false);
                            form.setFieldValue(['accessControl', category.key, 'delete'], false);
                          }

                          // Update role state
                          setRole(prev => prev ? {
                            ...prev,
                            accessControl: {
                              ...prev.accessControl,
                              [category.key]: {
                                ...prev.accessControl[category.key],
                                view: checked,
                                create: checked ? prev.accessControl[category.key]?.create : false,
                                modify: checked ? prev.accessControl[category.key]?.modify : false,
                                delete: checked ? prev.accessControl[category.key]?.delete : false
                              }
                            }
                          } : null);
                        }}
                        style={{ marginRight: 8 }}
                      />
                      {category.label}
                    </div>
                  ))}
                </div>
              </Col>

              {/* Right Panel - Permission Table */}
              <Col span={18}>
                <div className="right-panel-container">
                  {['installation', 'service', 'preventive_maintenance', 'charging_stations', 'charge_points'].includes(selectedCategory) && (
                    <div className="platform-access-category-section" style={{ padding: '20px', borderBottom: '1px solid #f0f0f0' }}>
                      <div style={{ display: 'flex', alignItems: 'center', justifyContent: 'space-between' }}>
                        <Typography.Text strong>Platform Access:</Typography.Text>
                        <Radio.Group 
                          value={role?.platformAccess?.[selectedCategory]} 
                          onChange={(e) => {
                            const val = e.target.value;
                            setRole(prev => prev ? {
                              ...prev,
                              platformAccess: {
                                ...(prev.platformAccess || {}),
                                [selectedCategory]: val
                              }
                            } : null);
                          }}
                        >
                          <Radio value="web">Web Only</Radio>
                          <Radio value="mobile">Mobile Only</Radio>
                          <Radio value="both">Web & Mobile</Radio>
                        </Radio.Group>
                      </div>
                    </div>
                  )}
                  <div className="permission-table-container">
                    {(() => {
                      const category = permissionCategories.find(cat => cat.key === selectedCategory);
                      if (!category) return null;

                      const showDeleteColumn = selectedCategory !== 'inventory' && category.items.some(item => {
                        const checkPerms = (i: any): boolean => {
                          if (i.permissions?.includes('Delete')) return true;
                          if (i.children) return i.children.some(checkPerms);
                          return false;
                        };
                        return checkPerms(item);
                      });

                      const columns = [
                        {
                          title: 'Data',
                          dataIndex: 'label',
                          key: 'data',
                          width: 200,
                          render: (text: string, record: any) => (
                            <span style={{ fontWeight: record.children ? 600 : 400 }}>{text}</span>
                          ),
                        },
                        {
                          title: 'All',
                          key: 'all',
                          width: 80,
                          render: (_: any, record: any) => {
                            const allChecked = record.permissions && role?.accessControl?.[record.key] ?
                              record.permissions.every((perm: string) => {
                                const fieldName = perm.toLowerCase() === 'edit' ? 'modify' : perm.toLowerCase().replace(' ', '_');
                                return role.accessControl[record.key][fieldName as keyof typeof role.accessControl[string]];
                              }) : false;

                            return (
                              <Checkbox
                                checked={allChecked}
                                onChange={(e) => {
                                  const checked = e.target.checked;
                                  const newAccessControl = { ...role?.accessControl };
                                  updatePermissionRecursive(record, 'all', checked, newAccessControl);
                                  setRole(prev => prev ? { ...prev, accessControl: newAccessControl } : null);
                                }}
                              />
                            );
                          },
                        },
                        {
                          title: 'View',
                          key: 'view',
                          width: 80,
                          render: (_: any, record: any) => (
                            <Checkbox
                              checked={role?.accessControl?.[record.key]?.view || false}
                              onChange={(e) => {
                                const newValue = e.target.checked;
                                const newAccessControl = { ...role?.accessControl };
                                updatePermissionRecursive(record, 'view', newValue, newAccessControl);
                                setRole(prev => prev ? { ...prev, accessControl: newAccessControl } : null);
                              }}
                            />
                          ),
                        },
                        {
                          title: 'Create',
                          key: 'create',
                          width: 80,
                          render: (_: any, record: any) => {
                            const isDisabled = record.createDisabled || record.key === 'network_inventory' || record.key === 'charger_requests' || record.key === 'project_timeline' || record.key === 'alert_dashboard' || record.key === 'session_monitoring' || record.key === 'session_analytics' || record.key === 'station_monitoring' || record.key === 'chargepoint_monitoring' || record.key === 'stock_monitoring' || record.key === 'spare_history' || record.key === 'dashboard_analytics' || record.key === 'audit_logs';
                            return (
                              <Checkbox
                                checked={isDisabled ? false : (role?.accessControl?.[record.key]?.create || false)}
                                disabled={isDisabled}
                                onChange={(e) => {
                                  const newValue = e.target.checked;
                                  const newAccessControl = { ...role?.accessControl };
                                  updatePermissionRecursive(record, 'create', newValue, newAccessControl);
                                  setRole(prev => prev ? { ...prev, accessControl: newAccessControl } : null);
                                }}
                              />
                            );
                          },
                        },
                        {
                          title: 'Edit',
                          key: 'modify',
                          width: 80,
                          render: (_: any, record: any) => {
                            const isDisabled = record.editDisabled || record.key === 'audit_logs';
                            return (
                              <Checkbox
                                checked={isDisabled ? false : (role?.accessControl?.[record.key]?.modify || false)}
                                disabled={isDisabled}
                                onChange={(e) => {
                                  const newValue = e.target.checked;
                                  const newAccessControl = { ...role?.accessControl };
                                  updatePermissionRecursive(record, 'modify', newValue, newAccessControl);
                                  setRole(prev => prev ? { ...prev, accessControl: newAccessControl } : null);
                                }}
                              />
                            );
                          },
                        },

                        ...(showDeleteColumn ? [{
                          title: 'Delete',
                          key: 'delete',
                          width: 80,
                          render: (_: any, record: any) => {
                            const isDisabled = record.deleteDisabled || record.key === 'project_timeline' || record.key === 'alert_dashboard' || record.key === 'session_monitoring' || record.key === 'session_analytics' || record.key === 'station_monitoring' || record.key === 'chargepoint_monitoring' || record.key === 'stock_monitoring' || record.key === 'spare_history' || record.key === 'dashboard_analytics' || record.key === 'audit_logs';
                            return (
                              <Checkbox
                                checked={isDisabled ? false : (role?.accessControl?.[record.key]?.delete || false)}
                                disabled={isDisabled}
                                onChange={(e) => {
                                  const newValue = e.target.checked;
                                  const newAccessControl = { ...role?.accessControl };
                                  updatePermissionRecursive(record, 'delete', newValue, newAccessControl);
                                  setRole(prev => prev ? { ...prev, accessControl: newAccessControl } : null);
                                }}
                              />
                            );
                          },
                        }] : []),
                      ];

                      return (
                        <div>
                          <div className="permission-section-header">
                            <Title level={4}>{category.label}</Title>
                          </div>

                          {category.description && (
                            <div className="permission-description">
                              {category.description}
                            </div>
                          )}

                          {category.items.length > 0 && (
                            <Table
                              columns={columns}
                              dataSource={category.items}
                              pagination={false}
                              rowKey="key"
                              className="permission-table"
                              size="small"
                              expandable={{
                                defaultExpandAllRows: true,
                                expandIcon: ({ expanded, onExpand, record }) =>
                                  record.children ? (
                                    <FontAwesomeIcon
                                      icon={expanded ? faCaretDown : faCaretRight}
                                      onClick={e => onExpand(record, e as any)}
                                      style={{ marginRight: 8, cursor: 'pointer', fontSize: '10px' }}
                                    />
                                  ) : (
                                    <span style={{ marginRight: 18 }} />
                                  )
                              }}
                            />
                          )}

                          {/* Actions Section */}
                          <div className="actions-section">
                            <Title level={4} style={{ marginBottom: 12, marginTop: 12 }}>Actions</Title>
                            {(() => {
                              const getActionDataSource = (category: string): ActionItem[] => {
                                if (category === 'installation') {
                                  const installationActions: ActionItem[] = [
                                    {
                                      key: 'kanban_module',
                                      action: 'Checklists',
                                      children: [
                                        { key: 'kanban_assignee', action: 'Assignee' },
                                        { key: 'kanban_approver', action: 'Approver' },
                                        { key: 'kanban_checklist_date', action: 'Checklist Date' },
                                        { key: 'kanban_dependency', action: 'Dependency' },
                                        { key: 'kanban_drag_drop', action: 'Drag N Drop' },
                                      ]
                                    },
                                    {
                                      key: 'timeline_module',
                                      action: 'Timeline',
                                      children: [
                                        { key: 'timeline_dependency', action: 'Dependency' },
                                        { key: 'timeline_drag_drop', action: 'Drag N Drop' },
                                      ]
                                    },
                                    {
                                      key: 'project_details_module',
                                      action: 'Project Details',
                                      children: [
                                        { key: 'modal_station_details', action: 'Station Details' },
                                        { key: 'modal_team_details', action: 'Team Details' },
                                        { key: 'modal_charger_details', action: 'Charger Details' },
                                        { key: 'modal_dso_details', action: 'DSO Details' },
                                        { key: 'modal_custom_sections', action: 'Custom Sections' },
                                        {
                                          key: 'modal_attachments',
                                          action: 'Attachments',
                                          children: [
                                            {
                                              key: 'modal_allowed_attachment_sources',
                                              action: 'Allowed attachment sources',
                                              children: [
                                                { key: 'modal_attachments_camera', action: 'In app camera' },
                                                { key: 'modal_attachments_gallery', action: 'Gallery and files' },
                                              ]
                                            }
                                          ]
                                        },
                                        { key: 'modal_edit_details', action: 'Edit Details' },
                                      ]
                                    },
                                    {
                                      key: 'approvals_module',
                                      action: 'Approvals',
                                      children: [
                                        { key: 'manage_approvals', action: 'Manage Approvals' },
                                      ]
                                    },
                                    {
                                      key: 'fc_module',
                                      action: 'FC'
                                    },
                                    {
                                      key: 'activity_module',
                                      action: 'Activity',
                                      children: [
                                        { key: 'activity_comments', action: 'Comments' },
                                        { key: 'activity_log', action: 'Activity' },
                                      ]
                                    },
                                    {
                                      key: 'actions_module',
                                      action: 'Actions',
                                      children: [
                                        { key: 'action_completed', action: 'Completed' },
                                        { key: 'action_archive', action: 'Archive' },
                                        { key: 'action_baseline', action: 'Baseline' },
                                        { key: 'action_take_live', action: 'Take Live' },
                                      ]
                                    }
                                  ];

                                  return installationActions.map((item) => {
                                    if (item.key !== 'fc_module') return item;

                                    const sanitizedChildren = sanitizeFcActionChildren(item.children as any);
                                    return sanitizedChildren ? { ...item, children: sanitizedChildren } : { key: item.key, action: item.action };
                                  });
                                } else if (category === 'service' || category === 'reactive_maintenance' || category === 'preventive_maintenance') {
                                  const prefix = (category === 'service' || category === 'reactive_maintenance') ? 'svc_' : 'pm_';
                                  const isPreventive = category === 'preventive_maintenance';
                                  return [
                                    {
                                      key: `${prefix}work_details`,
                                      action: 'Work Details',
                                      children: [
                                        { key: `${prefix}wd_geofenced_access`, action: 'Geo-fence override' },
                                        ...(isPreventive ? [{ key: `${prefix}wd_request_work`, action: 'Request work' }] : []),
                                        { key: `${prefix}wd_scheduled_date`, action: 'Scheduled date' },
                                        { key: `${prefix}wd_assignee`, action: 'Assignee' },
                                        { key: `${prefix}wd_description`, action: 'Description' },
                                        { key: `${prefix}wd_comments`, action: 'Comments' },
                                        { key: `${prefix}wd_activity`, action: 'Activity' },
                                        {
                                          key: `${prefix}wd_attachments`,
                                          action: 'Attachments',
                                          children: [
                                            {
                                              key: `${prefix}wd_allowed_attachment_sources`,
                                              action: 'Allowed attachment sources',
                                              children: [
                                                { key: `${prefix}wd_attachments_camera`, action: 'In app camera' },
                                                { key: `${prefix}wd_attachments_gallery`, action: 'Gallery and files' },
                                              ]
                                            }
                                          ]
                                        },
                                        { key: `${prefix}wd_approvals`, action: 'Approvals' },
                                      ]
                                    },
                                    {
                                      key: `${prefix}reports`,
                                      action: 'Reports',
                                      children: [
                                        { key: `${prefix}rep_workpack`, action: 'Workpack report' },
                                        { key: `${prefix}rep_monitoring`, action: isPreventive ? 'Preventive maintenance monitoring report' : 'Reactive maintenance monitoring report' },
                                      ]
                                    }
                                  ];
                                } else if (category === 'inventory') {
                                  return [
                                    { key: 'inv_export_charger_report', action: 'Export Charger Report' },
                                    { key: 'inv_export_stock_report', action: 'Export Stock Report' },
                                    { key: 'inv_export_charger_allocation_report', action: 'Export Charger Allocation Report' },
                                    { key: 'inv_move_to_client_inventory', action: 'Move to Client Inventory' }
                                  ];
                                } else if (category === 'field_team_management') {
                                  return [
                                    { key: 'ftm_field_person_location', action: 'Field person location' }
                                  ];
                                }

                                return [
                                  { key: 'kanban', action: 'Kanban', children: [] },
                                  { key: 'timeline', action: 'Timeline', children: [] },
                                  { key: 'details', action: 'Details', children: [] }
                                ];
                              };

                              const actionDataSource = getActionDataSource(selectedCategory);

                              return (
                                <Table<ActionItem>
                                  key={selectedCategory}
                                  columns={[
                                    {
                                      title: 'Actions',
                                      dataIndex: 'action',
                                      key: 'action',
                                      width: '80%',
                                      render: (text: string, record: ActionItem) => (
                                        <span style={{ fontWeight: record.children && record.children.length > 0 ? 600 : 400 }}>{text}</span>
                                      ),
                                    },
                                    {
                                      title: 'Permission',
                                      key: 'allow',
                                      width: '20%',
                                      render: (_: any, record: ActionItem) => {
                                        const isChecked = isItemChecked(record, role?.actions);
                                        const isIndeterminate = isItemIndeterminate(record, role?.actions);

                                        return (
                                          <Checkbox
                                            checked={isChecked}
                                            indeterminate={isIndeterminate}
                                            onChange={(e) => {
                                              const newValue = e.target.checked;
                                              const currentActions = { ...(form.getFieldValue('actions') || {}) };
                                              const descendantKeys = getAllDescendantKeys(record);

                                              descendantKeys.forEach((key: string) => {
                                                currentActions[key] = newValue;
                                              });

                                              syncParentActionKeys(actionDataSource, currentActions);

                                              form.setFieldValue('actions', currentActions);

                                              // Update role state
                                              setRole(prev => prev ? {
                                                ...prev,
                                                actions: currentActions
                                              } : null);
                                            }}
                                          />
                                        );
                                      },
                                    },
                                  ]}
                                  dataSource={actionDataSource}
                                  pagination={false}
                                  rowKey="key"
                                  className="actions-table"
                                  size="small"
                                  expandable={{
                                    defaultExpandAllRows: true,
                                    expandIcon: ({ expanded, onExpand, record }) =>
                                      record.children && record.children.length > 0 ? (
                                        <FontAwesomeIcon
                                          icon={expanded ? faCaretDown : faCaretRight}
                                          onClick={e => onExpand(record, e as any)}
                                          style={{ marginRight: 8, cursor: 'pointer', fontSize: '10px' }}
                                        />
                                      ) : (
                                        <span style={{ marginRight: 18 }} />
                                      )
                                  }}
                                />
                              );
                            })()}
                          </div>
                        </div>
                      );
                    })()}
                  </div>
                </div>
              </Col>
            </Row>
          </div>

          {/* Footer Actions */}
          <div className="permission-footer">
            <div className="footer-actions">
              <Button onClick={() => navigate('/role-management')}>
                Cancel
              </Button>
              <Button
                type="primary"
                htmlType="submit"
                style={{
                  backgroundColor: colors.primary.main,
                  borderColor: colors.primary.main
                }}
              >
                Save
              </Button>
            </div>
          </div>
        </Form>
      </div>
    </div>
  );
};

export default RoleDetail;
