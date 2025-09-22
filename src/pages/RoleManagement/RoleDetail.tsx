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
import {
  ArrowLeftOutlined,
  SearchOutlined,
  TeamOutlined,
  EditOutlined,
  UserOutlined,
} from '@ant-design/icons';
import { primaryButtonStyle } from '../../styles/theme';
import './RoleManagement.css';

const { Title, Text } = Typography;

interface Role {
  id: string;
  name: string;
  hierarchy: {
    countries: string[];
    regions: string[];
    states: string[];
    stations: string[];
    chargePoints: string[];
  };
  accessControl: {
    [key: string]: {
      view: boolean;
      create: boolean;
      modify: boolean;
      delete: boolean;
    };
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
  const [hierarchySearch, setHierarchySearch] = useState('');
  const [role, setRole] = useState<Role | null>(null);
  const [loading, setLoading] = useState(true);
  const [selectedCategory, setSelectedCategory] = useState('installation');

  // Mock hierarchy data matching actual product structure
  const hierarchyData = {
    countries: ['India'],
    regions: ['South India', 'North India', 'East India', 'West India'],
    states: ['Tamil Nadu', 'Kerala', 'Karnataka', 'Telangana', 'Andhra Pradesh', 'Maharashtra', 'Delhi', 'Gujarat'],
    stations: [
      'PSG College of Technology',
      'Coimbatore Airport', 
      'KMCH',
      'Goa | Azora by Ayatana',
      'Ayyappaa Weigh Bridge | Pollachi',
      'Arunachalam Mahal | Pollachi',
      'Pantaloons | Tirupur',
      'Kollam | Pooyappally Service Co-Operative Bank Ltd'
    ],
    chargePoints: ['CP001', 'CP002', 'CP003', 'CP007', 'CP008', 'CS001', 'CS002']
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
      hierarchy: {
        countries: ['India'],
        regions: ['South'],
        states: ['Tamil Nadu', 'Kerala', 'Karnataka', 'Telangana', 'Andhra Pradesh'],
        stations: ['PSG College of Technology', 'Coimbatore Airport', 'KMCH'],
        chargePoints: ['CS001', 'CS002']
      },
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
      hierarchy: {
        countries: ['India'],
        regions: ['South'],
        states: ['Tamil Nadu', 'Kerala'],
        stations: ['PSG College of Technology', 'Coimbatore Airport'],
        chargePoints: ['CS001']
      },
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

    if (id) {
      fetchRole();
    }
  }, [id, form, navigate]);

  const handleSave = async (values: any) => {
    try {
      // Simulate API call
      await new Promise(resolve => setTimeout(resolve, 1000));
      message.success('Role updated successfully');
      navigate('/role-management');
    } catch (error) {
      message.error('Failed to update role');
    }
  };

  if (loading) {
    return <div>Loading...</div>;
  }

  if (!role) {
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
            { title: `Edit Role: ${role.name}` }
          ]}
        />
        <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', marginTop: 16 }}>
          <Title level={2} style={{ margin: 0 }}>Edit Role: {role.name}</Title>
        </div>
      </div>

      <div className="page-content">
        <Form
          form={form}
          layout="vertical"
          onFinish={handleSave}
          initialValues={role}
        >
          {/* Role Name Section */}
          <div className="role-name-section">
            <Title level={4} style={{ marginBottom: 16 }}>Role Name</Title>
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
              <Title level={4} style={{ marginBottom: 16 }}>Access Level Hierarchy</Title>
              <div className="hierarchy-selector">
                <div className="hierarchy-search">
                  <Input
                    placeholder="Search locations"
                    prefix={<SearchOutlined />}
                    value={hierarchySearch}
                    onChange={(e) => setHierarchySearch(e.target.value)}
                    style={{ marginBottom: 16 }}
                  />
                </div>
                <div className="hierarchy-levels">
                  <div className="hierarchy-column">
                    <div className="hierarchy-title">Level 1: Country</div>
                    <div className="hierarchy-items">
                      {hierarchyData.countries.map((country) => (
                        <div key={country} className="hierarchy-item">
                          <div
                            className={`hierarchy-checkbox ${
                              role.hierarchy.countries.includes(country) ? 'checked' : ''
                            }`}
                            onClick={() => {
                              const currentCountries = form.getFieldValue(['hierarchy', 'countries']) || [];
                              const newCountries = currentCountries.includes(country)
                                ? currentCountries.filter((c: string) => c !== country)
                                : [...currentCountries, country];
                              form.setFieldValue(['hierarchy', 'countries'], newCountries);
                            }}
                          >
                            {role.hierarchy.countries.includes(country) ? '✓' : ''}
                          </div>
                          <span className="hierarchy-label">{country}</span>
                        </div>
                      ))}
                    </div>
                  </div>
                  
                  <div className="hierarchy-column">
                    <div className="hierarchy-title">Level 2: Region</div>
                    <div className="hierarchy-items">
                      {hierarchyData.regions.map((region) => (
                        <div key={region} className="hierarchy-item">
                          <div
                            className={`hierarchy-checkbox ${
                              role.hierarchy.regions.includes(region) ? 'checked' : ''
                            }`}
                            onClick={() => {
                              const currentRegions = form.getFieldValue(['hierarchy', 'regions']) || [];
                              const newRegions = currentRegions.includes(region)
                                ? currentRegions.filter((r: string) => r !== region)
                                : [...currentRegions, region];
                              form.setFieldValue(['hierarchy', 'regions'], newRegions);
                            }}
                          >
                            {role.hierarchy.regions.includes(region) ? '✓' : ''}
                          </div>
                          <span className="hierarchy-label">{region}</span>
                        </div>
                      ))}
                    </div>
                  </div>
                  
                  <div className="hierarchy-column">
                    <div className="hierarchy-title">Level 3: State</div>
                    <div className="hierarchy-items">
                      {hierarchyData.states.map((state) => (
                        <div key={state} className="hierarchy-item">
                          <div
                            className={`hierarchy-checkbox ${
                              role.hierarchy.states.includes(state) ? 'checked' : ''
                            }`}
                            onClick={() => {
                              const currentStates = form.getFieldValue(['hierarchy', 'states']) || [];
                              const newStates = currentStates.includes(state)
                                ? currentStates.filter((s: string) => s !== state)
                                : [...currentStates, state];
                              form.setFieldValue(['hierarchy', 'states'], newStates);
                            }}
                          >
                            {role.hierarchy.states.includes(state) ? '✓' : ''}
                          </div>
                          <span className="hierarchy-label">{state}</span>
                        </div>
                      ))}
                    </div>
                  </div>
                  
                  <div className="hierarchy-column">
                    <div className="hierarchy-title">Level 4: Charging Station</div>
                    <div className="hierarchy-items">
                      {hierarchyData.stations.map((station) => (
                        <div key={station} className="hierarchy-item">
                          <div
                            className={`hierarchy-checkbox ${
                              role.hierarchy.stations.includes(station) ? 'checked' : ''
                            }`}
                            onClick={() => {
                              const currentStations = form.getFieldValue(['hierarchy', 'stations']) || [];
                              const newStations = currentStations.includes(station)
                                ? currentStations.filter((s: string) => s !== station)
                                : [...currentStations, station];
                              form.setFieldValue(['hierarchy', 'stations'], newStations);
                            }}
                          >
                            {role.hierarchy.stations.includes(station) ? '✓' : ''}
                          </div>
                          <span className="hierarchy-label">{station}</span>
                        </div>
                      ))}
                    </div>
                  </div>
                  
                  <div className="hierarchy-column">
                    <div className="hierarchy-title">Level 5: Charge Point</div>
                    <div className="hierarchy-items">
                      {hierarchyData.chargePoints.map((chargePoint) => (
                        <div key={chargePoint} className="hierarchy-item">
                          <div
                            className={`hierarchy-checkbox ${
                              role.hierarchy.chargePoints.includes(chargePoint) ? 'checked' : ''
                            }`}
                            onClick={() => {
                              const currentChargePoints = form.getFieldValue(['hierarchy', 'chargePoints']) || [];
                              const newChargePoints = currentChargePoints.includes(chargePoint)
                                ? currentChargePoints.filter((cp: string) => cp !== chargePoint)
                                : [...currentChargePoints, chargePoint];
                              form.setFieldValue(['hierarchy', 'chargePoints'], newChargePoints);
                            }}
                          >
                            {role.hierarchy.chargePoints.includes(chargePoint) ? '✓' : ''}
                          </div>
                          <span className="hierarchy-label">{chargePoint}</span>
                        </div>
                      ))}
                    </div>
                  </div>
                </div>
              </div>
            </div>
          </div>

          {/* Module Selection Section */}
          <div className="module-selection-content">
            <Title level={4} style={{ marginBottom: 16 }}>Module Selection</Title>
            <Row gutter={24}>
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
                        checked={role.accessControl[category.key]?.view || false}
                        onChange={(e) => {
                          const checked = e.target.checked;
                          form.setFieldValue(['accessControl', category.key, 'view'], checked);
                          if (!checked) {
                            form.setFieldValue(['accessControl', category.key, 'create'], false);
                            form.setFieldValue(['accessControl', category.key, 'modify'], false);
                            form.setFieldValue(['accessControl', category.key, 'delete'], false);
                          }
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
                          const allChecked = record.permissions ? 
                            record.permissions.every((perm: string) => 
                              role.accessControl[record.key]?.[perm.toLowerCase().replace(' ', '_') as keyof typeof role.accessControl[string]]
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
                            checked={role.accessControl[record.key]?.view || false}
                            onChange={(e) => {
                              form.setFieldValue(['accessControl', record.key, 'view'], e.target.checked);
                            }}
                          />
                        ),
                      },
                      {
                        title: 'Create',
                        key: 'create',
                        width: 80,
                        render: (_: any, record: any) => {
                          const isDisabled = record.key === 'project_timeline' || record.key === 'alert_dashboard' || record.key === 'session_monitoring' || record.key === 'session_analytics' || record.key === 'station_monitoring' || record.key === 'chargepoint_monitoring' || record.key === 'stock_monitoring' || record.key === 'dashboard_analytics' || record.key === 'audit_logs';
                          return (
                            <Checkbox
                              checked={role.accessControl[record.key]?.create || false}
                              disabled={isDisabled}
                              onChange={(e) => {
                                form.setFieldValue(['accessControl', record.key, 'create'], e.target.checked);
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
                          const isDisabled = record.key === 'project_timeline' || record.key === 'alert_dashboard' || record.key === 'session_monitoring' || record.key === 'session_analytics' || record.key === 'station_monitoring' || record.key === 'chargepoint_monitoring' || record.key === 'stock_monitoring' || record.key === 'dashboard_analytics' || record.key === 'audit_logs';
                          return (
                            <Checkbox
                              checked={role.accessControl[record.key]?.modify || false}
                              disabled={isDisabled}
                              onChange={(e) => {
                                form.setFieldValue(['accessControl', record.key, 'modify'], e.target.checked);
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
                          const isDisabled = record.key === 'project_timeline' || record.key === 'alert_dashboard' || record.key === 'session_monitoring' || record.key === 'session_analytics' || record.key === 'station_monitoring' || record.key === 'chargepoint_monitoring' || record.key === 'stock_monitoring' || record.key === 'dashboard_analytics' || record.key === 'audit_logs';
                          return (
                            <Checkbox
                              checked={role.accessControl[record.key]?.delete || false}
                              disabled={isDisabled}
                              onChange={(e) => {
                                form.setFieldValue(['accessControl', record.key, 'delete'], e.target.checked);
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
                        <div className="actions-section">
                          <Title level={4} style={{ marginBottom: 16, marginTop: 16 }}>Actions</Title>
                          <Form.Item
                            name="requiredActions"
                            style={{ marginBottom: 0 }}
                          >
                            <Select
                              mode="multiple"
                              placeholder="Select required actions"
                              style={{ width: '100%' }}
                              options={[
                                { label: 'Approve Project', value: 'approve_project' },
                                { label: 'Reject Project', value: 'reject_project' },
                                { label: 'Assign Team Members', value: 'assign_team' },
                                { label: 'Update Project Status', value: 'update_status' },
                                { label: 'Generate Reports', value: 'generate_reports' },
                                { label: 'Manage Budget', value: 'manage_budget' },
                                { label: 'Schedule Maintenance', value: 'schedule_maintenance' },
                                { label: 'Handle Alerts', value: 'handle_alerts' },
                                { label: 'Configure Stations', value: 'configure_stations' },
                                { label: 'Monitor Sessions', value: 'monitor_sessions' },
                                { label: 'Manage Inventory', value: 'manage_inventory' },
                                { label: 'Process Payments', value: 'process_payments' },
                                { label: 'Export Data', value: 'export_data' },
                                { label: 'Backup System', value: 'backup_system' },
                                { label: 'System Configuration', value: 'system_config' },
                              ]}
                            />
                          </Form.Item>
                        </div>
                      </div>
                    );
                  })()}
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
              <Button type="primary" htmlType="submit" style={{ backgroundColor: '#E23151', borderColor: '#E23151' }}>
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
