import React, { useState, useEffect } from 'react';
import { useParams, useNavigate } from 'react-router-dom';
import {
  Card,
  Typography,
  Button,
  Form,
  Input,
  Select,
  Divider,
  message,
  Breadcrumb,
  Row,
  Col,
  Checkbox,
  Space,
  Table,
} from 'antd';
import { FontAwesomeIcon } from '@fortawesome/react-fontawesome';
import { faArrowLeft, faSearch, faUsers, faEdit, faUser, faChevronDown, faChevronRight } from '@fortawesome/free-solid-svg-icons';
import { ArrowLeftOutlined } from '@ant-design/icons';
import { primaryButtonStyle, colors } from '../../styles/theme';
import HierarchicalCheckbox, { HierarchyNode } from '../../components/HierarchicalCheckbox/HierarchicalCheckbox';
import './RoleManagement.css';

const { Title, Text } = Typography;

interface Role {
  id: string;
  name: string;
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
  }

  interface PermissionCategory {
    key: string;
    label: string;
    description?: string;
    items: PermissionItem[];
  }

  // Permission categories matching the actual project modules
  const permissionCategories: PermissionCategory[] = [
    {
      key: 'installation',
      label: 'Installation',
      items: [
        { key: 'projects', label: 'Projects', permissions: ['View', 'Create', 'Edit', 'Delete'] },
        { key: 'project_details', label: 'Project Details', permissions: ['View', 'Edit'] },
        { key: 'project_tasks', label: 'Project Tasks', permissions: ['View', 'Create', 'Edit', 'Delete'] },
        { key: 'project_timeline', label: 'Project Timeline', permissions: ['View', 'Edit'] }
      ]
    },
    {
      key: 'alerts',
      label: 'Alerts',
      items: [
        { key: 'alert_dashboard', label: 'Alert Dashboard', permissions: ['View'] },
        { key: 'ocpp_alerts', label: 'OCPP Alerts', permissions: ['View', 'Manage'] },
        { key: 'alert_settings', label: 'Alert Settings', permissions: ['View', 'Edit'] }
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
      key: 'work_management',
      label: 'Work Management',
      description: 'Manage work orders, tasks, and maintenance activities across the charging infrastructure.',
      items: [
        { key: 'work_orders', label: 'Work Orders', permissions: ['View', 'Create', 'Edit', 'Delete'] },
        { key: 'task_management', label: 'Task Management', permissions: ['View', 'Create', 'Edit', 'Delete'] },
        { key: 'work_scheduling', label: 'Work Scheduling', permissions: ['View', 'Edit'] }
      ]
    },
    {
      key: 'preventive_maintenance',
      label: 'Preventive Maintenance',
      items: [
        { key: 'maintenance_schedules', label: 'Maintenance Schedules', permissions: ['View', 'Create', 'Edit', 'Delete'] },
        { key: 'maintenance_tasks', label: 'Maintenance Tasks', permissions: ['View', 'Create', 'Edit', 'Delete'] },
        { key: 'maintenance_reports', label: 'Maintenance Reports', permissions: ['View', 'Create', 'Export'] }
      ]
    },
    {
      key: 'charging_stations',
      label: 'Charging Stations',
      items: [
        { key: 'station_management', label: 'Station Management', permissions: ['View', 'Create', 'Edit', 'Delete'] },
        { key: 'station_monitoring', label: 'Station Monitoring', permissions: ['View'] },
        { key: 'station_configuration', label: 'Station Configuration', permissions: ['View', 'Edit'] }
      ]
    },
    {
      key: 'charge_points',
      label: 'Charge Points',
      items: [
        { key: 'chargepoint_management', label: 'Charge Point Management', permissions: ['View', 'Create', 'Edit', 'Delete'] },
        { key: 'chargepoint_monitoring', label: 'Charge Point Monitoring', permissions: ['View'] },
        { key: 'chargepoint_configuration', label: 'Charge Point Configuration', permissions: ['View', 'Edit'] }
      ]
    },
    {
      key: 'clients',
      label: 'Clients',
      items: [
        { key: 'client_management', label: 'Client Management', permissions: ['View', 'Create', 'Edit', 'Delete'] },
        { key: 'client_details', label: 'Client Details', permissions: ['View', 'Edit'] },
        { key: 'client_contracts', label: 'Client Contracts', permissions: ['View', 'Create', 'Edit', 'Delete'] }
      ]
    },
    {
      key: 'inventory',
      label: 'Inventory',
      items: [
        { key: 'inventory_management', label: 'Inventory Management', permissions: ['View', 'Create', 'Edit', 'Delete'] },
        { key: 'stock_monitoring', label: 'Stock Monitoring', permissions: ['View'] },
        { key: 'inventory_reports', label: 'Inventory Reports', permissions: ['View', 'Create', 'Export'] }
      ]
    },
    {
      key: 'spare_parts',
      label: 'Spare Parts',
      description: 'Manage spare parts inventory, stock levels, assignments, and movement history.',
      items: [
        { key: 'spare_parts_management', label: 'Spare Parts Management', permissions: ['View', 'Create', 'Edit', 'Delete'] },
        { key: 'stock_management', label: 'Stock Management', permissions: ['View', 'Create', 'Edit'] },
        { key: 'spare_assignment', label: 'Spare Assignment', permissions: ['View', 'Create', 'Edit', 'Delete'] },
        { key: 'spare_movement', label: 'Spare Movement', permissions: ['View', 'Create', 'Edit'] },
        { key: 'spare_history', label: 'Movement History', permissions: ['View'] },
        { key: 'stock_export', label: 'Stock Export', permissions: ['View', 'Export'] }
      ]
    },
    {
      key: 'role_management',
      label: 'Role Management',
      items: [
        { key: 'role_administration', label: 'Role Administration', permissions: ['View', 'Create', 'Edit', 'Delete'] },
        { key: 'user_management', label: 'User Management', permissions: ['View', 'Create', 'Edit', 'Delete'] },
        { key: 'permission_management', label: 'Permission Management', permissions: ['View', 'Edit'] }
      ]
    },
    {
      key: 'master_data',
      label: 'Master Data',
      items: [
        { key: 'data_management', label: 'Data Management', permissions: ['View', 'Create', 'Edit', 'Delete'] },
        { key: 'data_import_export', label: 'Data Import/Export', permissions: ['View', 'Create', 'Export'] },
        { key: 'data_validation', label: 'Data Validation', permissions: ['View', 'Edit'] }
      ]
    },
    {
      key: 'system_actions',
      label: 'System Actions',
      items: [
        { key: 'create_records', label: 'Create Records', appliesTo: ['Projects', 'Work Orders', 'Clients', 'Stations', 'Charge Points'] },
        { key: 'search_records', label: 'Search Records', appliesTo: ['All Modules'] },
        { key: 'export_data', label: 'Export Data', appliesTo: ['Reports', 'Analytics', 'Inventory', 'Sessions'] },
        { key: 'bulk_operations', label: 'Bulk Operations', appliesTo: ['Stations', 'Charge Points', 'Clients', 'Inventory'] }
      ]
    },
    {
      key: 'reports_analytics',
      label: 'Reports & Analytics',
      items: [
        { key: 'dashboard_analytics', label: 'Dashboard Analytics', permissions: ['View'] },
        { key: 'custom_reports', label: 'Custom Reports', permissions: ['View', 'Create', 'Edit', 'Delete'] },
        { key: 'data_export', label: 'Data Export', permissions: ['View', 'Export'] }
      ]
    },
    {
      key: 'user_settings',
      label: 'User Settings',
      items: [
        { key: 'profile_management', label: 'Profile Management', permissions: ['View', 'Edit'] },
        { key: 'preferences', label: 'User Preferences', permissions: ['View', 'Edit'] },
        { key: 'notifications', label: 'Notification Settings', permissions: ['View', 'Edit'] }
      ]
    },
    {
      key: 'admin_settings',
      label: 'Admin Settings',
      items: [
        { key: 'system_configuration', label: 'System Configuration', permissions: ['View', 'Edit'] },
        { key: 'security_settings', label: 'Security Settings', permissions: ['View', 'Edit'] },
        { key: 'audit_logs', label: 'Audit Logs', permissions: ['View'] }
      ]
    }
  ];

  // Mock data - in real app, this would come from API
  const mockRoles: Role[] = [
    {
      id: '1',
      name: 'Business Admin',
      hierarchy: ['india', 'south-india', 'tamil-nadu', 'kerala', 'karnataka', 'coimbatore-stations', 'psg-college', 'coimbatore-airport', 'kmch-station', 'cs001', 'cs002'],
      accessControl: {
        installation: { view: true, create: false, modify: false, delete: false },
        alerts: { view: true, create: false, modify: false, delete: false },
        charging_sessions: { view: true, create: false, modify: false, delete: false },
        work_management: { view: true, create: false, modify: false, delete: false },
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
        work_management: { view: true, create: true, modify: true, delete: false },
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
      userCount: 5,
      status: 'active',
      createdAt: '2024-01-15',
      updatedAt: '2024-01-18',
      createdBy: 'Business Admin'
    }
  ];

  useEffect(() => {
    // Simulate API call
    const fetchRole = async () => {
      setLoading(true);
      try {
        const foundRole = mockRoles.find(r => r.id === id);
        if (foundRole) {
          setRole(foundRole);
          form.setFieldsValue(foundRole);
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
        userCount: 0,
        status: 'active',
        createdAt: new Date().toISOString(),
        updatedAt: new Date().toISOString(),
        createdBy: 'Current User'
      });
      form.resetFields();
      setLoading(false);
    }
  }, [id, form, navigate]);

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
          <div className="role-name-section">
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
                  <div className="permission-table-container">
                    {(() => {
                      const category = permissionCategories.find(cat => cat.key === selectedCategory);
                      if (!category) return null;

                      const columns = [
                        {
                          title: 'Data',
                          dataIndex: 'label',
                          key: 'data',
                          width: 200,
                          render: (text: string) => (
                            <span style={{ fontWeight: 500 }}>{text}</span>
                          ),
                        },
                        {
                          title: 'All',
                          key: 'all',
                          width: 80,
                          render: (_: any, record: any) => {
                            const allChecked = record.permissions && role?.accessControl?.[record.key] ?
                              record.permissions.every((perm: string) =>
                                role.accessControl[record.key][perm.toLowerCase().replace(' ', '_') as keyof typeof role.accessControl[string]]
                              ) : false;

                            return (
                              <Checkbox
                                checked={allChecked}
                                onChange={(e) => {
                                  const checked = e.target.checked;
                                  if (record.permissions) {
                                    record.permissions.forEach((permission: string) => {
                                      const fieldName = permission.toLowerCase().replace(' ', '_');
                                      form.setFieldValue(['accessControl', record.key, fieldName], checked);
                                    });

                                    // Update role state
                                    setRole(prev => prev ? {
                                      ...prev,
                                      accessControl: {
                                        ...prev.accessControl,
                                        [record.key]: {
                                          ...prev.accessControl[record.key],
                                          view: checked,
                                          create: checked,
                                          modify: checked,
                                          delete: checked
                                        }
                                      }
                                    } : null);
                                  }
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
                                form.setFieldValue(['accessControl', record.key, 'view'], newValue);
                                setRole(prev => prev ? {
                                  ...prev,
                                  accessControl: {
                                    ...prev.accessControl,
                                    [record.key]: {
                                      ...prev.accessControl[record.key],
                                      view: newValue
                                    }
                                  }
                                } : null);
                              }}
                            />
                          ),
                        },
                        {
                          title: 'Create',
                          key: 'create',
                          width: 80,
                          render: (_: any, record: any) => {
                            const isDisabled = record.key === 'project_timeline' || record.key === 'alert_dashboard' || record.key === 'session_monitoring' || record.key === 'session_analytics' || record.key === 'station_monitoring' || record.key === 'chargepoint_monitoring' || record.key === 'stock_monitoring' || record.key === 'spare_history' || record.key === 'dashboard_analytics' || record.key === 'audit_logs';
                            return (
                              <Checkbox
                                checked={role?.accessControl?.[record.key]?.create || false}
                                disabled={isDisabled}
                                onChange={(e) => {
                                  const newValue = e.target.checked;
                                  form.setFieldValue(['accessControl', record.key, 'create'], newValue);
                                  setRole(prev => prev ? {
                                    ...prev,
                                    accessControl: {
                                      ...prev.accessControl,
                                      [record.key]: {
                                        ...prev.accessControl[record.key],
                                        create: newValue
                                      }
                                    }
                                  } : null);
                                }}
                              />
                            );
                          },
                        },
                        {
                          title: 'Edit',
                          key: 'edit',
                          width: 80,
                          render: (_: any, record: any) => {
                            const isDisabled = record.key === 'project_timeline' || record.key === 'alert_dashboard' || record.key === 'session_monitoring' || record.key === 'session_analytics' || record.key === 'station_monitoring' || record.key === 'chargepoint_monitoring' || record.key === 'stock_monitoring' || record.key === 'spare_history' || record.key === 'dashboard_analytics' || record.key === 'audit_logs';
                            return (
                              <Checkbox
                                checked={role?.accessControl?.[record.key]?.modify || false}
                                disabled={isDisabled}
                                onChange={(e) => {
                                  const newValue = e.target.checked;
                                  form.setFieldValue(['accessControl', record.key, 'modify'], newValue);
                                  setRole(prev => prev ? {
                                    ...prev,
                                    accessControl: {
                                      ...prev.accessControl,
                                      [record.key]: {
                                        ...prev.accessControl[record.key],
                                        modify: newValue
                                      }
                                    }
                                  } : null);
                                }}
                              />
                            );
                          },
                        },
                        {
                          title: 'Delete',
                          key: 'delete',
                          width: 80,
                          render: (_: any, record: any) => {
                            const isDisabled = record.key === 'project_timeline' || record.key === 'alert_dashboard' || record.key === 'session_monitoring' || record.key === 'session_analytics' || record.key === 'station_monitoring' || record.key === 'chargepoint_monitoring' || record.key === 'stock_monitoring' || record.key === 'spare_history' || record.key === 'dashboard_analytics' || record.key === 'audit_logs';
                            return (
                              <Checkbox
                                checked={role?.accessControl?.[record.key]?.delete || false}
                                disabled={isDisabled}
                                onChange={(e) => {
                                  const newValue = e.target.checked;
                                  form.setFieldValue(['accessControl', record.key, 'delete'], newValue);
                                  setRole(prev => prev ? {
                                    ...prev,
                                    accessControl: {
                                      ...prev.accessControl,
                                      [record.key]: {
                                        ...prev.accessControl[record.key],
                                        delete: newValue
                                      }
                                    }
                                  } : null);
                                }}
                              />
                            );
                          },
                        },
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

                          <Table
                            columns={columns}
                            dataSource={category.items}
                            pagination={false}
                            rowKey="key"
                            className="permission-table"
                            size="small"
                          />

                          {/* Actions Section */}
                          {/* Actions Section */}
                          <div className="actions-section">
                            <Title level={4} style={{ marginBottom: 12, marginTop: 12 }}>Actions</Title>
                            <Table
                              columns={[
                                {
                                  title: 'Actions',
                                  dataIndex: 'action',
                                  key: 'action',
                                  width: '80%',
                                  render: (text: string, record: any) => (
                                    <span style={{ fontWeight: record.children ? 600 : 400 }}>{text}</span>
                                  ),
                                },
                                {
                                  title: 'Allow',
                                  key: 'allow',
                                  width: '20%',
                                  render: (_: any, record: any) => {
                                    const isChecked = record.children
                                      ? record.children.every((child: any) => role?.actions?.[child.key])
                                      : !!role?.actions?.[record.key];

                                    const isIndeterminate = record.children &&
                                      !isChecked &&
                                      record.children.some((child: any) => role?.actions?.[child.key]);

                                    return (
                                      <Checkbox
                                        checked={isChecked}
                                        indeterminate={isIndeterminate}
                                        onChange={(e) => {
                                          const newValue = e.target.checked;
                                          const currentActions = { ...(form.getFieldValue('actions') || {}) };

                                          if (record.children) {
                                            record.children.forEach((child: any) => {
                                              currentActions[child.key] = newValue;
                                            });
                                          } else {
                                            currentActions[record.key] = newValue;
                                          }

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
                              dataSource={[
                                {
                                  key: 'installation_module',
                                  action: 'Installation',
                                  children: [
                                    { key: 'view_statistics', action: 'View Statistics' },
                                    { key: 'assign_team', action: 'Assign Team Members' },
                                    { key: 'bulk_move_projects', action: 'Bulk Move Projects' },
                                    { key: 'generate_reports', action: 'Generate Reports' },
                                    { key: 'export_installation_data', action: 'Export Data' },
                                    { key: 'assign_spare_parts', action: 'Assign Spare Parts' },
                                    { key: 'unassign_spare_parts', action: 'Unassign Spare Parts' },
                                  ]
                                },
                                {
                                  key: 'project_details_module',
                                  action: 'Project Details',
                                  children: [
                                    { key: 'take_live', action: 'Take Live' },
                                    { key: 'complete_project', action: 'Complete' },
                                    { key: 'rebase_project', action: 'Rebase' },
                                    { key: 'approve_project', action: 'Approve Project' },
                                    { key: 'reject_project', action: 'Reject Project' },
                                    { key: 'update_status', action: 'Update Project Status' },
                                    { key: 'manage_budget', action: 'Manage Budget' },
                                  ]
                                },
                                {
                                  key: 'project_details_modal_module',
                                  action: 'Project Details Modal',
                                  children: [
                                    { key: 'modal_station_details', action: 'Station Details' },
                                    { key: 'modal_team_details', action: 'Team Details' },
                                    { key: 'modal_charger_details', action: 'Charger Details' },
                                    { key: 'modal_dso_details', action: 'DSO Details' },
                                    { key: 'modal_contractor_details', action: 'Contractor Details' },
                                    { key: 'modal_sub_contractor_details', action: 'Sub Contractor Details' },
                                    { key: 'modal_attachments', action: 'Attachments' },
                                    { key: 'modal_edit_details', action: 'Edit Details' },
                                  ]
                                },
                                {
                                  key: 'work_management_module',
                                  action: 'Work Management',
                                  children: [
                                    { key: 'schedule_maintenance', action: 'Schedule Maintenance' },
                                  ]
                                },
                                {
                                  key: 'alerts_module',
                                  action: 'Alerts',
                                  children: [
                                    { key: 'handle_alerts', action: 'Handle Alerts' },
                                  ]
                                },
                                {
                                  key: 'infrastructure_module',
                                  action: 'Infrastructure',
                                  children: [
                                    { key: 'configure_stations', action: 'Configure Stations' },
                                    { key: 'monitor_sessions', action: 'Monitor Sessions' },
                                  ]
                                },
                                {
                                  key: 'inventory_module',
                                  action: 'Inventory',
                                  children: [
                                    { key: 'manage_inventory', action: 'Manage Inventory' },
                                    { key: 'move_spare_parts', action: 'Move Spare Parts' },
                                    { key: 'mark_spare_damaged', action: 'Mark Spare as Damaged' },
                                    { key: 'export_stock', action: 'Export Stock Data' },
                                  ]
                                }
                              ]}
                              pagination={false}
                              rowKey="key"
                              className="actions-table"
                              size="small"
                              expandable={{
                                defaultExpandAllRows: true,
                                expandIcon: ({ expanded, onExpand, record }) =>
                                  record.children ? (
                                    <FontAwesomeIcon
                                      icon={expanded ? faChevronDown : faChevronRight}
                                      onClick={e => onExpand(record, e as any)}
                                      style={{ marginRight: 8, cursor: 'pointer', fontSize: '10px' }}
                                    />
                                  ) : (
                                    <span style={{ marginRight: 18 }} />
                                  )
                              }}
                            />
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
