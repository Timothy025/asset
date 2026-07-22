import React, { useState, useMemo } from 'react';
import { useNavigate } from 'react-router-dom';
import {
  Card,
  Row,
  Col,
  Typography,
  Button,
  Space,
  Breadcrumb,
  Input,
  Table,
  Tag,
  Modal,
  Form,
  Select,
  Switch,
  message,
  Tooltip,
  Popconfirm,
  Badge,
  Avatar,
  Dropdown,
  Menu,
  Tabs,
  Collapse,
  Divider,
  InputNumber,
  MenuProps
} from 'antd';
import CommonSearchInput from '../../components/CommonSearchInput/CommonSearchInput';
import { FontAwesomeIcon } from '@fortawesome/react-fontawesome';
import { faHome, faPlus, faSearch, faEdit, faTrash, faUser, faGear, faEllipsisVertical, faUsers, faLock, faUnlock, faEye, faCopy } from '@fortawesome/free-solid-svg-icons';
import { CopyOutlined } from '@ant-design/icons';
import './RoleManagement.css';

const { Title, Text } = Typography;
const { Search } = Input;

interface Role {
  id: string;
  name: string;
  platformAccess?: {
    [key: string]: 'web' | 'mobile' | 'both';
  };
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

interface User {
  id: string;
  name: string;
  email: string;
  role: string;
  status: 'active' | 'inactive';
  lastLogin: string;
  avatar?: string;
  country?: string;
  phoneNumber?: string;
  countryCode?: string;
  phone?: string;
}

const RoleManagement: React.FC = () => {
  const navigate = useNavigate();
  const [searchText, setSearchText] = useState('');
  const [isRoleModalVisible, setIsRoleModalVisible] = useState(false);
  const [isUserModalVisible, setIsUserModalVisible] = useState(false);
  const [editingRole, setEditingRole] = useState<Role | null>(null);
  const [editingUser, setEditingUser] = useState<User | null>(null);
  const [activeTab, setActiveTab] = useState('roles');
  const [selectedRole, setSelectedRole] = useState<Role | null>(null);
  const [hierarchySearch, setHierarchySearch] = useState('');
  const [form] = Form.useForm();

  // Country code mapping
  const countryCodeMap: Record<string, string> = {
    'United States': '+1',
    'United Kingdom': '+44',
    'Canada': '+1',
    'Australia': '+61',
    'Germany': '+49',
    'France': '+33',
    'India': '+91',
    'Italy': '+39',
    'Spain': '+34',
    'Netherlands': '+31',
    'Russia': '+7',
  };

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

  // Access control data matching actual product modules
  const accessControlData = [
    {
      key: 'installation',
      label: 'Installation'
    },
    {
      key: 'alerts',
      label: 'Alerts'
    },
    {
      key: 'charging_sessions',
      label: 'Charging Sessions'
    },
    {
      key: 'work_management',
      label: 'Work Management'
    },
    {
      key: 'preventive_maintenance',
      label: 'Preventive Maintenance'
    },
    {
      key: 'charging_stations',
      label: 'Charging Stations'
    },
    {
      key: 'charge_points',
      label: 'Charge Points'
    },
    {
      key: 'clients',
      label: 'Clients'
    },
    {
      key: 'inventory',
      label: 'Inventory'
    },
    {
      key: 'role_management',
      label: 'Role Management'
    },
    {
      key: 'master_data',
      label: 'Master Data'
    },
    {
      key: 'system_actions',
      label: 'System Actions'
    },
    {
      key: 'reports_analytics',
      label: 'Reports & Analytics'
    },
    {
      key: 'user_settings',
      label: 'User Settings'
    },
    {
      key: 'admin_settings',
      label: 'Admin Settings'
    }
  ];

  // Mock data
  const roles: Role[] = [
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
      createdBy: 'John Smith'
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
      createdBy: 'Sarah Johnson'
    },
    {
      id: '3',
      name: 'Field Operator',
      hierarchy: {
        countries: [],
        regions: ['South'],
        states: ['Tamil Nadu', 'Kerala', 'Karnataka'],
        stations: ['PSG College of Technology'],
        chargePoints: []
      },
      accessControl: {
        installation: { view: true, create: false, modify: false, delete: false },
        alerts: { view: true, create: false, modify: true, delete: false },
        charging_sessions: { view: true, create: false, modify: true, delete: false },
        work_management: { view: true, create: false, modify: false, delete: false },
        preventive_maintenance: { view: true, create: false, modify: false, delete: false },
        charging_stations: { view: true, create: false, modify: false, delete: false },
        charge_points: { view: true, create: false, modify: false, delete: false },
        clients: { view: false, create: false, modify: false, delete: false },
        inventory: { view: true, create: false, modify: false, delete: false },
        role_management: { view: false, create: false, modify: false, delete: false },
        master_data: { view: false, create: false, modify: false, delete: false },
        system_actions: { view: true, create: false, modify: false, delete: false },
        reports_analytics: { view: true, create: false, modify: false, delete: false },
        user_settings: { view: true, create: false, modify: true, delete: false },
        admin_settings: { view: false, create: false, modify: false, delete: false }
      },
      userCount: 12,
      status: 'active',
      createdAt: '2024-01-16',
      updatedAt: '2024-01-19',
      createdBy: 'Mike Wilson'
    },
    {
      id: '4',
      name: 'Customer Support',
      hierarchy: {
        countries: [],
        regions: [],
        states: ['Tamil Nadu'],
        stations: ['PSG College of Technology', 'Coimbatore Airport'],
        chargePoints: ['CS001', 'CS002']
      },
      accessControl: {
        installation: { view: false, create: false, modify: false, delete: false },
        alerts: { view: true, create: false, modify: false, delete: false },
        charging_sessions: { view: true, create: false, modify: true, delete: false },
        work_management: { view: false, create: false, modify: false, delete: false },
        preventive_maintenance: { view: false, create: false, modify: false, delete: false },
        charging_stations: { view: true, create: false, modify: false, delete: false },
        charge_points: { view: true, create: false, modify: false, delete: false },
        clients: { view: true, create: false, modify: true, delete: false },
        inventory: { view: false, create: false, modify: false, delete: false },
        role_management: { view: false, create: false, modify: false, delete: false },
        master_data: { view: false, create: false, modify: false, delete: false },
        system_actions: { view: true, create: false, modify: false, delete: false },
        reports_analytics: { view: true, create: false, modify: false, delete: false },
        user_settings: { view: true, create: false, modify: true, delete: false },
        admin_settings: { view: false, create: false, modify: false, delete: false }
      },
      userCount: 25,
      status: 'active',
      createdAt: '2024-01-17',
      updatedAt: '2024-01-17',
      createdBy: 'Emily Davis'
    },
    {
      id: '5',
      name: 'Viewer',
      hierarchy: {
        countries: [],
        regions: [],
        states: [],
        stations: ['PSG College of Technology'],
        chargePoints: []
      },
      accessControl: {
        installation: { view: false, create: false, modify: false, delete: false },
        alerts: { view: true, create: false, modify: false, delete: false },
        charging_sessions: { view: true, create: false, modify: false, delete: false },
        work_management: { view: false, create: false, modify: false, delete: false },
        preventive_maintenance: { view: false, create: false, modify: false, delete: false },
        charging_stations: { view: true, create: false, modify: false, delete: false },
        charge_points: { view: true, create: false, modify: false, delete: false },
        clients: { view: true, create: false, modify: false, delete: false },
        inventory: { view: false, create: false, modify: false, delete: false },
        role_management: { view: false, create: false, modify: false, delete: false },
        master_data: { view: false, create: false, modify: false, delete: false },
        system_actions: { view: true, create: false, modify: false, delete: false },
        reports_analytics: { view: true, create: false, modify: false, delete: false },
        user_settings: { view: true, create: false, modify: true, delete: false },
        admin_settings: { view: false, create: false, modify: false, delete: false }
      },
      userCount: 8,
      status: 'inactive',
      createdAt: '2024-01-18',
      updatedAt: '2024-01-20',
      createdBy: 'Alex Thompson'
    }
  ];

  const users: User[] = [
    {
      id: '1',
      name: 'John Smith',
      email: 'john.smith@company.com',
      role: 'Super Admin',
      status: 'active',
      lastLogin: '2024-01-20 14:30',
      avatar: 'JS',
      country: 'United States',
      countryCode: '+1',
      phone: '5551234567'
    },
    {
      id: '2',
      name: 'Sarah Johnson',
      email: 'sarah.johnson@company.com',
      role: 'Admin',
      status: 'active',
      lastLogin: '2024-01-20 13:45',
      avatar: 'SJ',
      country: 'United Kingdom',
      countryCode: '+44',
      phone: '7700123456'
    },
    {
      id: '3',
      name: 'Mike Wilson',
      email: 'mike.wilson@company.com',
      role: 'Manager',
      status: 'active',
      lastLogin: '2024-01-20 12:15',
      avatar: 'MW',
      country: 'India',
      countryCode: '+91',
      phone: '9876543210'
    },
    {
      id: '4',
      name: 'Emily Davis',
      email: 'emily.davis@company.com',
      role: 'Operator',
      status: 'inactive',
      lastLogin: '2024-01-19 16:20',
      avatar: 'ED',
      country: 'Australia',
      countryCode: '+61',
      phone: '412345678'
    }
  ];

  const filteredRoles = useMemo(() => {
    return roles.filter(role =>
      role.name.toLowerCase().includes(searchText.toLowerCase())
    );
  }, [searchText, roles]);

  const filteredUsers = useMemo(() => {
    return users.filter(user =>
      user.name.toLowerCase().includes(searchText.toLowerCase()) ||
      user.email.toLowerCase().includes(searchText.toLowerCase()) ||
      user.role.toLowerCase().includes(searchText.toLowerCase())
    );
  }, [searchText, users]);

  const handleCreateRole = () => {
    navigate('/role-management/new');
  };

  const handleEditRole = (role: Role) => {
    navigate(`/role-management/${role.id}`);
  };

  const handleSelectRole = (role: Role) => {
    setSelectedRole(role);
    form.setFieldsValue(role);
  };

  const handleDeleteRole = (roleId: string) => {
    message.success('Role deleted successfully');
  };

  const handleCreateUser = () => {
    setEditingUser(null);
    setIsUserModalVisible(true);
    form.resetFields();
    // Set default country code
    form.setFieldsValue({ countryCode: '+1' });
  };

  const handleEditUser = (user: User) => {
    setEditingUser(user);
    setIsUserModalVisible(true);
    const formValues: any = { ...user };
    // If user has a country, prepopulate the country code
    if (user.country && countryCodeMap[user.country]) {
      formValues.countryCode = countryCodeMap[user.country];
    }
    // If user has phoneNumber, split it into countryCode and phone if needed
    const phoneNumber = user.phoneNumber;
    if (phoneNumber && typeof phoneNumber === 'string') {
      // Check if phoneNumber already includes country code
      const hasCountryCode = Object.values(countryCodeMap).some(code =>
        phoneNumber.startsWith(code)
      );
      if (!hasCountryCode && user.country && countryCodeMap[user.country]) {
        // If no country code in phoneNumber, set it separately
        formValues.countryCode = countryCodeMap[user.country];
        formValues.phone = phoneNumber;
      } else if (hasCountryCode) {
        // Extract country code and phone number
        const code = Object.values(countryCodeMap).find(c =>
          phoneNumber.startsWith(c)
        );
        if (code) {
          formValues.countryCode = code;
          formValues.phone = phoneNumber.replace(code, '').trim();
        }
      }
    }
    form.setFieldsValue(formValues);
  };

  const handleDeleteUser = (userId: string) => {
    message.success('User deleted successfully');
  };

  const roleColumns = [
    {
      title: 'Role Name',
      dataIndex: 'name',
      key: 'name',
      render: (text: string, record: Role) => (
        <div>
          <div style={{ fontWeight: 500, color: '#262626' }}>{text}</div>
        </div>
      ),
    },
    {
      title: 'Users',
      dataIndex: 'userCount',
      key: 'userCount',
      render: (count: number) => (
        <Badge count={count} style={{ backgroundColor: '#52c41a' }} />
      ),
    },
    {
      title: 'Last Updated',
      dataIndex: 'updatedAt',
      key: 'updatedAt',
      render: (date: string, record: Role) => (
        <div>
          <div style={{ fontWeight: 500, color: '#262626' }}>{date}</div>
          <div style={{ fontSize: 12, color: '#8c8c8c' }}>by {record.createdBy}</div>
        </div>
      ),
    },
    {
      title: 'Actions',
      key: 'actions',
      render: (_: any, record: Role) => (
        <Space>
          <Tooltip title="Edit Role">
            <Button
              type="text"
              icon={<FontAwesomeIcon icon={faEdit} />}
              onClick={() => handleEditRole(record)}
            />
          </Tooltip>
          <Tooltip title="Duplicate Role">
            <Button
              type="text"
              icon={<CopyOutlined />}
              onClick={() => message.info('Duplicate functionality coming soon')}
            />
          </Tooltip>
          <Popconfirm
            title="Delete Role"
            description="Are you sure you want to delete this role?"
            onConfirm={() => handleDeleteRole(record.id)}
            okText="Yes"
            cancelText="No"
          >
            <Tooltip title="Delete Role">
              <Button
                type="text"
                danger
                icon={<FontAwesomeIcon icon={faTrash} />}
              />
            </Tooltip>
          </Popconfirm>
        </Space>
      ),
    },
  ];

  const userColumns = [
    {
      title: 'User',
      dataIndex: 'name',
      key: 'name',
      render: (text: string, record: User) => (
        <div style={{ display: 'flex', alignItems: 'center', gap: 12 }}>
          <Avatar size="small" style={{ backgroundColor: '#1890ff' }}>
            {record.avatar}
          </Avatar>
          <div>
            <div style={{ fontWeight: 500, color: '#262626' }}>{text}</div>
            <div style={{ fontSize: 12, color: '#8c8c8c' }}>{record.email}</div>
          </div>
        </div>
      ),
    },
    {
      title: 'Role',
      dataIndex: 'role',
      key: 'role',
      render: (role: string) => (
        <Tag color="blue">{role}</Tag>
      ),
    },
    {
      title: 'Country',
      dataIndex: 'country',
      key: 'country',
      render: (country: string) => (
        <div style={{ fontSize: 13, color: '#262626' }}>
          {country || '-'}
        </div>
      ),
    },
    {
      title: 'Phone Number',
      dataIndex: 'phoneNumber',
      key: 'phoneNumber',
      render: (phoneNumber: string, record: User) => {
        // Display phone number with country code if available
        if (record.countryCode && record.phone) {
          return (
            <div style={{ fontSize: 13, color: '#262626' }}>
              {record.countryCode} {record.phone}
            </div>
          );
        }
        if (phoneNumber) {
          return (
            <div style={{ fontSize: 13, color: '#262626' }}>
              {phoneNumber}
            </div>
          );
        }
        return <div style={{ fontSize: 13, color: '#8c8c8c' }}>-</div>;
      },
    },
    {
      title: 'Status',
      dataIndex: 'status',
      key: 'status',
      render: (status: string) => (
        <Tag color={status === 'active' ? 'green' : 'red'}>
          {status === 'active' ? 'Active' : 'Inactive'}
        </Tag>
      ),
    },
    {
      title: 'Last Login',
      dataIndex: 'lastLogin',
      key: 'lastLogin',
      render: (date: string) => (
        <div style={{ fontSize: 13, color: '#262626' }}>{date}</div>
      ),
    },
    {
      title: 'Actions',
      key: 'actions',
      render: (_: any, record: User) => (
        <Space>
          <Tooltip title="View Details">
            <Button
              type="text"
              icon={<FontAwesomeIcon icon={faEye} />}
              onClick={() => message.info('View details coming soon')}
            />
          </Tooltip>
          <Tooltip title="Edit User">
            <Button
              type="text"
              icon={<FontAwesomeIcon icon={faEdit} />}
              onClick={() => handleEditUser(record)}
            />
          </Tooltip>
          <Popconfirm
            title="Delete User"
            description="Are you sure you want to delete this user?"
            onConfirm={() => handleDeleteUser(record.id)}
            okText="Yes"
            cancelText="No"
          >
            <Tooltip title="Delete User">
              <Button
                type="text"
                danger
                icon={<FontAwesomeIcon icon={faTrash} />}
              />
            </Tooltip>
          </Popconfirm>
        </Space>
      ),
    },
  ];

  const primaryButtonStyle = {
    backgroundColor: '#E23151',
    borderColor: '#E23151',
    color: 'white',
    fontWeight: 500,
  };

  return (
    <div className="role-management-page">
      <div className="page-header">
        <Breadcrumb
          items={[
            {
              title: (
                <Button
                  type="text"
                  icon={<FontAwesomeIcon icon={faHome} style={{ color: '#666666' }} />}
                  onClick={() => navigate('/')}
                  style={{ padding: 0, height: 'auto', color: '#666666' }}
                />
              ),
            },
            { title: 'Role Management' },
          ]}
          style={{ color: '#666666' }}
        />
        <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center' }}>
          <div style={{ display: 'flex', alignItems: 'center', gap: 16 }}>
            <h1>Role Management</h1>
          </div>

          {/* Search Bar - Center aligned */}
          <div
            style={{
              display: 'flex',
              justifyContent: 'center',
              alignItems: 'center',
              flex: 1,
              margin: '0 24px',
            }}
          >
            <CommonSearchInput
              placeholder="Search roles, users, permissions..."
              value={searchText}
              onChange={setSearchText}
              maxWidth={400}
            />
          </div>

          <div style={{ display: 'flex', gap: 12 }}>
            <Button
              type="primary"
              size="large"
              style={primaryButtonStyle}
              icon={<FontAwesomeIcon icon={faPlus} />}
              onClick={activeTab === 'roles' ? handleCreateRole : handleCreateUser}
            >
              {activeTab === 'roles' ? 'Create Role' : 'Add User'}
            </Button>
          </div>
        </div>
      </div>

      <div className="page-content">
        <Tabs
          activeKey={activeTab}
          onChange={setActiveTab}
          items={[
            {
              key: 'roles',
              label: `Roles (${roles.length})`,
              children: (
                <Table
                  dataSource={filteredRoles}
                  columns={roleColumns}
                  pagination={false}
                  rowKey="id"
                  onRow={(record) => ({
                    onClick: () => {
                      // Navigate to role detail page
                      navigate(`/role-management/${record.id}`);
                    },
                    style: { cursor: 'pointer' }
                  })}
                  className="roles-table"
                />
              ),
            },
            {
              key: 'users',
              label: `Users (${users.length})`,
              children: (
                <Table
                  columns={userColumns}
                  dataSource={filteredUsers}
                  rowKey="id"
                  pagination={{
                    pageSize: 10,
                    showSizeChanger: true,
                    showQuickJumper: true,
                    showTotal: (total, range) =>
                      `${range[0]}-${range[1]} of ${total} users`,
                  }}
                />
              ),
            },
          ]}
        />
      </div>

      {/* Role Modal */}
      <Modal
        title={editingRole ? 'Edit Role' : 'Create New Role'}
        open={isRoleModalVisible}
        onCancel={() => setIsRoleModalVisible(false)}
        footer={null}
        width={600}
      >
        <Form
          form={form}
          layout="vertical"
          onFinish={(values) => {
            message.success(editingRole ? 'Role updated successfully' : 'Role created successfully');
            setIsRoleModalVisible(false);
          }}
        >
          <Form.Item
            name="name"
            label="Role Name"
            rules={[{ required: true, message: 'Please enter role name' }]}
          >
            <Input placeholder="Enter role name" />
          </Form.Item>

          <Form.Item
            name={['permissions', 'modules']}
            label="Modules"
            rules={[{ required: true, message: 'Please select modules' }]}
          >
            <Select
              mode="multiple"
              placeholder="Select modules"
              options={[
                { label: 'User Management', value: 'user_management' },
                { label: 'Role Management', value: 'role_management' },
                { label: 'System Settings', value: 'system_settings' },
                { label: 'Data Export', value: 'data_export' },
                { label: 'Billing', value: 'billing' },
                { label: 'Alerts', value: 'alerts' },
                { label: 'Maintenance', value: 'maintenance' },
                { label: 'User View', value: 'user_view' },
                { label: 'Data View', value: 'data_view' },
                { label: 'Reports', value: 'reports' },
                { label: 'Basic Reports', value: 'basic_reports' },
              ]}
            />
          </Form.Item>

          <Form.Item
            name={['permissions', 'credFields']}
            label="CRED Fields"
            rules={[{ required: true, message: 'Please select CRED fields' }]}
          >
            <Select
              mode="multiple"
              placeholder="Select CRED fields"
              options={[
                { label: 'All Fields', value: 'all_fields' },
                { label: 'User Data', value: 'user_data' },
                { label: 'Station Data', value: 'station_data' },
                { label: 'Session Data', value: 'session_data' },
                { label: 'Billing Data', value: 'billing_data' },
                { label: 'Maintenance Data', value: 'maintenance_data' },
                { label: 'Alert Data', value: 'alert_data' },
              ]}
            />
          </Form.Item>

          <Form.Item
            name={['permissions', 'hierarchy']}
            label="Access Hierarchy"
          >
            <div style={{ display: 'flex', flexDirection: 'column', gap: 12 }}>
              <div style={{ display: 'flex', alignItems: 'center', gap: 8 }}>
                <Form.Item
                  name={['permissions', 'hierarchy', 'country']}
                  valuePropName="checked"
                  style={{ margin: 0 }}
                >
                  <Switch size="small" />
                </Form.Item>
                <span style={{ fontSize: 14 }}>Country Level</span>
              </div>
              <div style={{ display: 'flex', alignItems: 'center', gap: 8 }}>
                <Form.Item
                  name={['permissions', 'hierarchy', 'region']}
                  valuePropName="checked"
                  style={{ margin: 0 }}
                >
                  <Switch size="small" />
                </Form.Item>
                <span style={{ fontSize: 14 }}>Region Level</span>
              </div>
              <div style={{ display: 'flex', alignItems: 'center', gap: 8 }}>
                <Form.Item
                  name={['permissions', 'hierarchy', 'city']}
                  valuePropName="checked"
                  style={{ margin: 0 }}
                >
                  <Switch size="small" />
                </Form.Item>
                <span style={{ fontSize: 14 }}>City Level</span>
              </div>
              <div style={{ display: 'flex', alignItems: 'center', gap: 8 }}>
                <Form.Item
                  name={['permissions', 'hierarchy', 'station']}
                  valuePropName="checked"
                  style={{ margin: 0 }}
                >
                  <Switch size="small" />
                </Form.Item>
                <span style={{ fontSize: 14 }}>Station Level</span>
              </div>
              <div style={{ display: 'flex', alignItems: 'center', gap: 8 }}>
                <Form.Item
                  name={['permissions', 'hierarchy', 'connector']}
                  valuePropName="checked"
                  style={{ margin: 0 }}
                >
                  <Switch size="small" />
                </Form.Item>
                <span style={{ fontSize: 14 }}>Connector Level</span>
              </div>
            </div>
          </Form.Item>

          <Form.Item
            name="status"
            label="Status"
            valuePropName="checked"
            getValueFromEvent={(checked) => (checked ? 'active' : 'inactive')}
            getValueProps={(value) => ({ checked: value === 'active' })}
          >
            <Switch
              checkedChildren="Active"
              unCheckedChildren="Inactive"
            />
          </Form.Item>

          <Form.Item style={{ marginBottom: 0, textAlign: 'right' }}>
            <Space>
              <Button onClick={() => setIsRoleModalVisible(false)}>
                Cancel
              </Button>
              <Button type="primary" htmlType="submit" style={primaryButtonStyle}>
                {editingRole ? 'Update Role' : 'Create Role'}
              </Button>
            </Space>
          </Form.Item>
        </Form>
      </Modal>

      {/* User Modal */}
      <Modal
        title={editingUser ? 'Edit User' : 'Add New User'}
        open={isUserModalVisible}
        onCancel={() => setIsUserModalVisible(false)}
        footer={null}
        width={500}
      >
        <Form
          form={form}
          layout="vertical"
          onFinish={(values) => {
            message.success(editingUser ? 'User updated successfully' : 'User created successfully');
            setIsUserModalVisible(false);
          }}
        >
          <Form.Item
            name="name"
            label="Full Name"
            rules={[{ required: true, message: 'Please enter full name' }]}
          >
            <Input placeholder="Enter full name" />
          </Form.Item>

          <Form.Item
            name="email"
            label="Email"
            rules={[
              { required: true, message: 'Please enter email' },
              { type: 'email', message: 'Please enter valid email' },
            ]}
          >
            <Input placeholder="Enter email address" />
          </Form.Item>

          <Form.Item
            name="country"
            label="Country"
            rules={[{ required: true, message: 'Please select country' }]}
          >
            <Select
              placeholder="Select country"
              onChange={(value) => {
                // Auto-update country code when country is selected
                const code = countryCodeMap[value];
                if (code) {
                  form.setFieldsValue({ countryCode: code });
                }
              }}
              options={[
                { label: 'United States', value: 'United States' },
                { label: 'United Kingdom', value: 'United Kingdom' },
                { label: 'Canada', value: 'Canada' },
                { label: 'Australia', value: 'Australia' },
                { label: 'Germany', value: 'Germany' },
                { label: 'France', value: 'France' },
                { label: 'India', value: 'India' },
                { label: 'Italy', value: 'Italy' },
                { label: 'Spain', value: 'Spain' },
                { label: 'Netherlands', value: 'Netherlands' },
                { label: 'Russia', value: 'Russia' },
              ]}
            />
          </Form.Item>

          <Form.Item
            name="phoneNumber"
            label="Phone Number"
            rules={[{ required: true, message: 'Please enter phone number' }]}
          >
            <Input.Group compact>
              <Form.Item
                name="countryCode"
                noStyle
              >
                <Input
                  style={{ width: '20%' }}
                  placeholder="Code"
                  readOnly
                />
              </Form.Item>
              <Form.Item
                name="phone"
                noStyle
                rules={[{ required: true, message: 'Please enter phone number' }]}
              >
                <Input
                  style={{ width: '80%' }}
                  placeholder="Enter phone number"
                />
              </Form.Item>
            </Input.Group>
          </Form.Item>

          <Form.Item
            name="role"
            label="Role"
            rules={[{ required: true, message: 'Please select role' }]}
          >
            <Select
              placeholder="Select role"
              options={roles.map(role => ({
                label: role.name,
                value: role.name,
              }))}
            />
          </Form.Item>

          <Form.Item
            name="status"
            label="Status"
            valuePropName="checked"
            getValueFromEvent={(checked) => (checked ? 'active' : 'inactive')}
            getValueProps={(value) => ({ checked: value === 'active' })}
          >
            <Switch
              checkedChildren="Active"
              unCheckedChildren="Inactive"
            />
          </Form.Item>

          <Form.Item style={{ marginBottom: 0, textAlign: 'right' }}>
            <Space>
              <Button onClick={() => setIsUserModalVisible(false)}>
                Cancel
              </Button>
              <Button type="primary" htmlType="submit" style={primaryButtonStyle}>
                {editingUser ? 'Update User' : 'Add User'}
              </Button>
            </Space>
          </Form.Item>
        </Form>
      </Modal>
    </div>
  );
};

export default RoleManagement;
