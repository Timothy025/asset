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
  MenuProps,
  Radio,
  TreeSelect,
  Tree
} from 'antd';
import CommonSearchInput from '../../components/CommonSearchInput/CommonSearchInput';
import useLocalStorage from '../../hooks/useLocalStorage';
import { FontAwesomeIcon } from '@fortawesome/react-fontawesome';
import { faHome, faPlus, faSearch, faEdit, faTrash, faUser, faGear, faEllipsisVertical, faUsers, faLock, faUnlock, faEye, faCopy, faInfoCircle } from '@fortawesome/free-solid-svg-icons';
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
  assignmentType?: 'none' | 'hierarchy' | 'oem' | 'asset';
  hierarchyLevel?: 'country' | 'region' | 'state' | 'station' | 'chargePoint';
  hierarchyValue?: string;
  oem?: string;
  assetCategory?: 'charger_oem' | 'spare_part';
  sparePart?: string;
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
  const assignmentTypeWatch = Form.useWatch('assignmentType', form);
  const hierarchyLevelWatch = Form.useWatch('hierarchyLevel', form);
  const assetCategoryWatch = Form.useWatch('assetCategory', form);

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

  // Mock hierarchy tree data matching actual EV infrastructure tree structure
  const hierarchyTreeData = [
    {
      title: 'India (Country)',
      value: 'India',
      key: 'country_India',
      level: 'country',
      children: [
        {
          title: 'South India (Region)',
          value: 'South India',
          key: 'region_South_India',
          level: 'region',
          children: [
            {
              title: 'Tamil Nadu (State)',
              value: 'Tamil Nadu',
              key: 'state_Tamil_Nadu',
              level: 'state',
              children: [
                {
                  title: 'PSG College of Technology (Station)',
                  value: 'PSG College of Technology',
                  key: 'station_PSG',
                  level: 'station',
                  children: [
                    { title: 'CP001 (Charge Point)', value: 'CP001', key: 'cp_CP001', level: 'chargePoint' },
                    { title: 'CP002 (Charge Point)', value: 'CP002', key: 'cp_CP002', level: 'chargePoint' }
                  ]
                },
                {
                  title: 'Coimbatore Airport (Station)',
                  value: 'Coimbatore Airport',
                  key: 'station_CBE_Airport',
                  level: 'station',
                  children: [
                    { title: 'CP003 (Charge Point)', value: 'CP003', key: 'cp_CP003', level: 'chargePoint' }
                  ]
                },
                {
                  title: 'KMCH (Station)',
                  value: 'KMCH',
                  key: 'station_KMCH',
                  level: 'station',
                  children: [
                    { title: 'CS001 (Charge Point)', value: 'CS001', key: 'cp_CS001', level: 'chargePoint' }
                  ]
                }
              ]
            },
            {
              title: 'Kerala (State)',
              value: 'Kerala',
              key: 'state_Kerala',
              level: 'state',
              children: [
                {
                  title: 'Kollam | Service Co-Op (Station)',
                  value: 'Kollam | Service Co-Op',
                  key: 'station_Kollam',
                  level: 'station',
                  children: [
                    { title: 'CP007 (Charge Point)', value: 'CP007', key: 'cp_CP007', level: 'chargePoint' }
                  ]
                }
              ]
            },
            {
              title: 'Karnataka (State)',
              value: 'Karnataka',
              key: 'state_Karnataka',
              level: 'state',
              children: [
                {
                  title: 'Bangalore Tech Park (Station)',
                  value: 'Bangalore Tech Park',
                  key: 'station_BTP',
                  level: 'station',
                  children: [
                    { title: 'CP008 (Charge Point)', value: 'CP008', key: 'cp_CP008', level: 'chargePoint' }
                  ]
                }
              ]
            }
          ]
        },
        {
          title: 'West India (Region)',
          value: 'West India',
          key: 'region_West_India',
          level: 'region',
          children: [
            {
              title: 'Goa (State)',
              value: 'Goa',
              key: 'state_Goa',
              level: 'state',
              children: [
                {
                  title: 'Goa | Azora by Ayatana (Station)',
                  value: 'Goa | Azora by Ayatana',
                  key: 'station_Goa_Azora',
                  level: 'station',
                  children: [
                    { title: 'CS002 (Charge Point)', value: 'CS002', key: 'cp_CS002', level: 'chargePoint' }
                  ]
                }
              ]
            },
            {
              title: 'Maharashtra (State)',
              value: 'Maharashtra',
              key: 'state_Maharashtra',
              level: 'state',
              children: [
                {
                  title: 'Mumbai Central Hub (Station)',
                  value: 'Mumbai Central Hub',
                  key: 'station_Mumbai',
                  level: 'station'
                }
              ]
            }
          ]
        }
      ]
    }
  ];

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
      key: 'field_team_management',
      label: 'Field Team Management'
    },
    {
      key: 'master_data',
      label: 'Master Data'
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

  const [users, setUsers] = useLocalStorage<User[]>('user_management_users_v2', [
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
      phone: '5551234567',
      assignmentType: 'hierarchy',
      hierarchyLevel: 'region',
      hierarchyValue: 'South India'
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
      phone: '7700123456',
      assignmentType: 'oem',
      oem: 'ABB'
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
      phone: '9876543210',
      assignmentType: 'hierarchy',
      hierarchyLevel: 'station',
      hierarchyValue: 'PSG College of Technology'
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
      phone: '412345678',
      assignmentType: 'oem',
      oem: 'Delta'
    }
  ]);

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
    // Set default country code & assignment type
    form.setFieldsValue({ countryCode: '+1', assignmentType: 'none' });
  };

  const handleEditUser = (user: User) => {
    setEditingUser(user);
    setIsUserModalVisible(true);
    const formValues: any = {
      ...user,
      assignmentType: user.assignmentType || 'none',
      hierarchyTreeSelect: user.hierarchyValue || undefined,
      oem: user.oem ? (typeof user.oem === 'string' ? user.oem.split(', ') : user.oem) : undefined,
      sparePart: user.sparePart ? (typeof user.sparePart === 'string' ? user.sparePart.split(', ') : user.sparePart) : undefined
    };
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
    setUsers((prev) => prev.filter((u) => u.id !== userId));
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
      title: 'Work Pre-Assignment',
      key: 'preAssignment',
      width: 220,
      render: (_: any, record: User) => {
        if (record.assignmentType === 'hierarchy' && record.hierarchyValue) {
          const levelLabel = record.hierarchyLevel
            ? record.hierarchyLevel.charAt(0).toUpperCase() + record.hierarchyLevel.slice(1)
            : 'Level';
          return (
            <div style={{ display: 'flex', alignItems: 'center', gap: 6 }}>
              <Tag color="purple" style={{ borderRadius: 4, fontWeight: 500, margin: 0 }}>
                Hierarchy: {levelLabel}
              </Tag>
              <Tooltip
                title={
                  <div style={{ maxWidth: '300px' }}>
                    <div style={{
                      color: '#666',
                      fontSize: '13px',
                      padding: '8px',
                      backgroundColor: '#f8f9fa',
                      borderRadius: '4px',
                      border: '1px solid #e9ecef'
                    }}>
                      <div style={{ fontWeight: 'bold', marginBottom: '6px', color: '#333', fontSize: '13px' }}>
                        Pre-Assignment Details
                      </div>
                      <div style={{
                        padding: '6px 8px',
                        backgroundColor: 'white',
                        borderRadius: '3px',
                        border: '1px solid #e9ecef'
                      }}>
                        <div style={{ fontSize: '12px', lineHeight: '1.4', color: '#262626' }}>
                          <div><strong>Assigned {levelLabel}:</strong> {record.hierarchyValue}</div>
                        </div>
                      </div>
                    </div>
                  </div>
                }
                placement="top"
                overlayStyle={{ maxWidth: '320px' }}
              >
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
              </Tooltip>
            </div>
          );
        }
        if (record.assignmentType === 'asset' || record.assignmentType === 'oem' || record.oem || record.sparePart) {
          const isSpare = record.assetCategory === 'spare_part' || Boolean(record.sparePart);
          const assignedVal = isSpare ? (record.sparePart || 'All Spares') : (record.oem || 'All OEMs');
          const tagLabel = isSpare ? 'Spare Pre-assigned' : 'OEM Pre-assigned';
          const tagColor = isSpare ? 'cyan' : 'orange';

          return (
            <div style={{ display: 'flex', alignItems: 'center', gap: 6 }}>
              <Tag color={tagColor} style={{ borderRadius: 4, fontWeight: 500, margin: 0 }}>
                {tagLabel}
              </Tag>
              <Tooltip
                title={
                  <div style={{ maxWidth: '300px' }}>
                    <div style={{
                      color: '#666',
                      fontSize: '13px',
                      padding: '8px',
                      backgroundColor: '#f8f9fa',
                      borderRadius: '4px',
                      border: '1px solid #e9ecef'
                    }}>
                      <div style={{ fontWeight: 'bold', marginBottom: '6px', color: '#333', fontSize: '13px' }}>
                        Pre-Assignment Details
                      </div>
                      <div style={{
                        padding: '6px 8px',
                        backgroundColor: 'white',
                        borderRadius: '3px',
                        border: '1px solid #e9ecef'
                      }}>
                        <div style={{ fontSize: '12px', lineHeight: '1.4', color: '#262626' }}>
                          <div><strong>{isSpare ? 'Assigned Spare Part:' : 'Assigned OEM:'}</strong> {assignedVal}</div>
                        </div>
                      </div>
                    </div>
                  </div>
                }
                placement="top"
                overlayStyle={{ maxWidth: '320px' }}
              >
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
              </Tooltip>
            </div>
          );
        }
        return <span style={{ color: '#9ca3af', fontSize: 13 }}>None</span>;
      },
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
            const assignmentType = values.assignmentType || 'none';
            const oem = Array.isArray(values.oem) ? values.oem.join(', ') : values.oem;
            const sparePart = Array.isArray(values.sparePart) ? values.sparePart.join(', ') : values.sparePart;

            if (editingUser) {
              setUsers((prev) =>
                prev.map((u) =>
                  u.id === editingUser.id
                    ? {
                        ...u,
                        ...values,
                        assignmentType,
                        oem,
                        sparePart,
                        phoneNumber: `${values.countryCode || ''} ${values.phone || ''}`.trim()
                      }
                    : u
                )
              );
              message.success('User updated successfully');
            } else {
              const newUser: User = {
                id: String(Date.now()),
                ...values,
                assignmentType,
                oem,
                sparePart,
                lastLogin: 'Just now',
                avatar: (values.name || 'U')
                  .split(' ')
                  .map((n: string) => n[0])
                  .join('')
                  .toUpperCase()
                  .slice(0, 2),
                phoneNumber: `${values.countryCode || ''} ${values.phone || ''}`.trim()
              };
              setUsers((prev) => [newUser, ...prev]);
              message.success('User added successfully');
            }
            setIsUserModalVisible(false);
            setEditingUser(null);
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

          <Divider style={{ margin: '16px 0 12px 0' }} />

          <Form.Item
            name="assignmentType"
            label="Pre-assign By"
          >
            <Radio.Group style={{ display: 'flex', gap: 16 }}>
              <Radio value="none">None</Radio>
              <Radio value="hierarchy">Hierarchy</Radio>
              <Radio value="asset">Asset</Radio>
            </Radio.Group>
          </Form.Item>

          {assignmentTypeWatch === 'hierarchy' && (
            <div style={{ backgroundColor: '#f9fafb', border: '1px solid #e5e7eb', borderRadius: 6, padding: 14, marginBottom: 14 }}>
              <Form.Item
                name="hierarchyTreeSelect"
                label="Hierarchy Selection"
              >
                <TreeSelect
                  style={{ width: '100%' }}
                  dropdownStyle={{ maxHeight: 350, overflow: 'auto' }}
                  treeData={hierarchyTreeData}
                  placeholder="Select Country, Region, State, Station or Charge Point..."
                  treeDefaultExpandAll={false}
                  treeCheckable={true}
                  showCheckedStrategy={TreeSelect.SHOW_ALL}
                  maxTagCount="responsive"
                  allowClear
                  showSearch
                  treeNodeFilterProp="title"
                  onChange={(val, labelList, extra: any) => {
                    const formattedVal = Array.isArray(val) ? val.join(', ') : val;
                    form.setFieldsValue({
                      hierarchyValue: formattedVal
                    });
                  }}
                />
              </Form.Item>
              <Form.Item name="hierarchyLevel" hidden><Input /></Form.Item>
              <Form.Item name="hierarchyValue" hidden><Input /></Form.Item>
            </div>
          )}

          {assignmentTypeWatch === 'asset' && (
            <div style={{ backgroundColor: '#f9fafb', border: '1px solid #e5e7eb', borderRadius: 6, padding: 14, marginBottom: 14 }}>
              <Form.Item
                name="assetCategory"
                label="Asset Category"
              >
                <Radio.Group style={{ display: 'flex', gap: 16 }}>
                  <Radio value="charger_oem">Charger OEM</Radio>
                  <Radio value="spare_part">Spare Part</Radio>
                </Radio.Group>
              </Form.Item>

              {assetCategoryWatch === 'charger_oem' && (
                <Form.Item
                  name="oem"
                  label="Charger OEM / Brand"
                >
                  <Select
                    mode="multiple"
                    placeholder="Select Charger OEMs..."
                    maxTagCount="responsive"
                    allowClear
                    options={[
                      { label: 'All OEMs', value: 'All OEMs' },
                      { label: 'ABB', value: 'ABB' },
                      { label: 'Delta', value: 'Delta' },
                      { label: 'Tritium', value: 'Tritium' },
                      { label: 'Schneider Electric', value: 'Schneider Electric' },
                      { label: 'Kempower', value: 'Kempower' },
                      { label: 'Alpitronic', value: 'Alpitronic' },
                      { label: 'Phihong', value: 'Phihong' },
                      { label: 'Tellus', value: 'Tellus' }
                    ]}
                  />
                </Form.Item>
              )}

              {assetCategoryWatch === 'spare_part' && (
                <Form.Item
                  name="sparePart"
                  label="Spare Part Name"
                >
                  <Select
                    mode="multiple"
                    placeholder="Select Spare Parts..."
                    maxTagCount="responsive"
                    allowClear
                    options={[
                      { label: 'Cable Assemblies', value: 'Cable Assemblies' },
                      { label: 'Power Modules', value: 'Power Modules' },
                      { label: 'Connectors & Guns', value: 'Connectors & Guns' },
                      { label: 'Controllers & PCBA', value: 'Controllers & PCBA' },
                      { label: 'Air & Dust Filters', value: 'Air & Dust Filters' },
                      { label: 'Surge Protection Devices (SPD)', value: 'Surge Protection Devices (SPD)' },
                      { label: 'Circuit Breakers & Contactors', value: 'Circuit Breakers & Contactors' },
                      { label: 'Cooling Fans & Heat Exchangers', value: 'Cooling Fans & Heat Exchangers' },
                      { label: 'Metering & Sensors', value: 'Metering & Sensors' }
                    ]}
                  />
                </Form.Item>
              )}
            </div>
          )}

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
