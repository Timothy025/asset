import React, { useState, useMemo } from 'react';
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
  Tree
} from 'antd';
import dayjs from 'dayjs';
import type { SortOrder } from 'antd/es/table/interface';
import { FontAwesomeIcon } from '@fortawesome/react-fontawesome';
import { faCalendar, faSearch, faDownload, faEye, faHome, faStop, faForward } from '@fortawesome/free-solid-svg-icons';
import { useNavigate } from 'react-router-dom';
import ChecklistModal from '../../components/ChecklistModal';
import IssueWorkModal from '../../components/IssueWorkModal';
import { Task } from '../ProjectDetail/ProjectDetail';
import { Checklist } from '../ProjectDetail/data/mockData';
import './PreventiveMaintenance.css';

const { RangePicker } = DatePicker;

interface MaintenanceTask {
  key: string;
  id: string;
  serialNumber: string;
  workTitle: string;
  stationName: string;
  cpId: string;
  commissionedOn: string;
  maintenanceDue: string;
  lastService: string;
  workAge: string;
  overdueBy: string;
  sla: string;
  status: 'UnAssigned' | 'Assigned' | 'In Progress' | 'Completed';
  priority: number;
  location: string;
  make: string;
  model: string;
  assignee?: string;
  chargerType: 'AC' | 'DC';
  chargerOwnership: 'Company' | 'Client';
  soldBy: 'Company' | 'Third Party';
  charger: string; // Charger name (make + model)
  skipped?: boolean;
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

const PreventiveMaintenance: React.FC = () => {
  const navigate = useNavigate();
  const [filterType, setFilterType] = useState<'all' | 'due3m' | 'skipped'>('all');
  const [globalSearch, setGlobalSearch] = useState('');
  const [isChecklistModalVisible, setIsChecklistModalVisible] = useState(false);
  const [selectedTask, setSelectedTask] = useState<Task | null>(null);
  const [selectedChecklist, setSelectedChecklist] = useState<Checklist | null>(null);
  const [selectedIssueTask, setSelectedIssueTask] = useState<MaintenanceTask | null>(null);
  const [isIssueWorkModalVisible, setIsIssueWorkModalVisible] = useState(false);
  const [maintenanceDueFilter, setMaintenanceDueFilter] = useState<[dayjs.Dayjs | null, dayjs.Dayjs | null] | null>(null);
  const [commissionedOnFilter, setCommissionedOnFilter] = useState<[dayjs.Dayjs | null, dayjs.Dayjs | null] | null>(null);
  const [lastMaintenanceFilter, setLastMaintenanceFilter] = useState<[dayjs.Dayjs | null, dayjs.Dayjs | null] | null>(null);
  const [lastServiceDateFilter, setLastServiceDateFilter] = useState<[dayjs.Dayjs | null, dayjs.Dayjs | null] | null>(null);
  const [isExportModalVisible, setIsExportModalVisible] = useState(false);
  const [downloadType, setDownloadType] = useState<'maintenance-due' | 'scheduled-dates' | 'actual-dates'>('maintenance-due');
  const [tableFilters, setTableFilters] = useState<{
    station?: string | string[];
    status?: string | string[];
    charger?: string | string[];
    chargerType?: string | string[];
    soldBy?: string | string[];
    chargerOwnership?: string | string[];
    overdueBy?: string | string[];
  }>({});

  // Handle table filter changes
  const handleTableFilterChange = (filters: any) => {
    const newTableFilters: any = {};

    Object.keys(filters).forEach(key => {
      if (filters[key] && filters[key].length > 0) {
        if (key === 'station') {
          newTableFilters.station = filters[key];
        } else if (key === 'status') {
          newTableFilters.status = filters[key];
        } else if (key === 'charger') {
          newTableFilters.charger = filters[key];
        } else if (key === 'chargerType') {
          newTableFilters.chargerType = filters[key];
        } else if (key === 'soldBy') {
          newTableFilters.soldBy = filters[key];
        } else if (key === 'chargerOwnership') {
          newTableFilters.chargerOwnership = filters[key];
        } else if (key === 'overdueBy') {
          newTableFilters.overdueBy = filters[key];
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
    const saved = localStorage.getItem('pm_tasks_state');
    if (saved) {
      try {
        const parsed = JSON.parse(saved);
        return parsed.map((task: any) => ({
          ...task,
          status: task.status === 'Overdue' ? 'UnAssigned' : task.status
        }));
      } catch (e) {
        console.error(e);
      }
    }

    const today = dayjs();
    const taskOffsets: Record<string, number> = {
      '1': 10, '2': 25, '3': 45, '4': 60, '5': 80, '6': 95, '7': 120, '8': 150,
      '9': -10, '10': -20, '11': 110, '12': 130, '13': 14, '14': 35, '15': 70,
      '16': 140, '17': 160, '18': -5, '19': 50, '20': 85, '21': 105, '22': 115,
      '23': 125, '24': 135, '25': -12
    };

    const rawMockData: MaintenanceTask[] = [
    {
      key: '1',
      id: 'WID:1647',
      serialNumber: 'TWBCE-HU1-4622-132',
      workTitle: 'Preventive Maintenance',
      stationName: 'Victory Tata Showroom',
      cpId: '1093',
      commissionedOn: '2024-09-02',
      maintenanceDue: '2024-12-02',
      lastService: '2024-09-01',
      workAge: '7 days ago',
      overdueBy: 'N/A',
      sla: 'N/A',
      status: 'UnAssigned',
      priority: 3,
      location: 'Erode',
      make: 'ABB',
      model: 'Terra 44',
      charger: 'ABB Terra 44',
      chargerType: 'DC',
      chargerOwnership: 'Company',
      soldBy: 'Company'
    },
    {
      key: '2',
      id: 'WID:1648',
      serialNumber: 'TWBCE-HU1-4622-133',
      workTitle: 'Preventive Maintenance',
      stationName: 'McDonald\'s Vienna',
      cpId: '1094',
      commissionedOn: '2024-08-15',
      maintenanceDue: '2024-11-15',
      lastService: '2024-08-15',
      workAge: '14 days ago',
      overdueBy: 'N/A',
      sla: 'N/A',
      status: 'UnAssigned',
      priority: 3,
      location: 'Vienna',
      make: 'Delta',
      model: 'ModelZ',
      charger: 'Delta ModelZ',
      chargerType: 'AC',
      chargerOwnership: 'Client',
      soldBy: 'Third Party'
    },
    {
      key: '3',
      id: 'WID:1752',
      serialNumber: 'TWBCE-HU1-4622-134',
      workTitle: 'Preventive Maintenance',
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
      assignee: 'Tom Anderson',
      model: 'ModelY',
      charger: 'Exicom ModelY',
      chargerType: 'DC',
      chargerOwnership: 'Company',
      soldBy: 'Company'
    },
    {
      key: '4',
      id: 'WID:1753',
      serialNumber: 'TWBCE-HU1-4622-135',
      workTitle: 'Preventive Maintenance',
      stationName: 'McDonald\'s Graz',
      cpId: '1096',
      commissionedOn: '2024-06-10',
      maintenanceDue: '2024-09-10',
      lastService: '2024-09-10',
      workAge: '1 day ago',
      overdueBy: 'N/A',
      sla: 'N/A',
      status: 'UnAssigned',
      priority: 3,
      location: 'Graz',
      make: 'Ador',
      model: 'ModelC',
      charger: 'Ador ModelC',
      chargerType: 'AC',
      chargerOwnership: 'Client',
      soldBy: 'Third Party'
    },
    {
      key: '5',
      id: 'WID:1754',
      serialNumber: 'TWBCE-HU1-4622-136',
      workTitle: 'Preventive Maintenance',
      stationName: 'McDonald\'s Linz',
      cpId: '1097',
      commissionedOn: '2024-05-05',
      maintenanceDue: '2024-08-05',
      lastService: '2024-08-05',
      workAge: '3 days ago',
      overdueBy: 'N/A',
      sla: 'N/A',
      status: 'UnAssigned',
      priority: 3,
      location: 'Linz',
      make: 'Siemens',
      model: 'ModelX',
      charger: 'Siemens ModelX',
      chargerType: 'DC',
      chargerOwnership: 'Company',
      soldBy: 'Company'
    },
    {
      key: '6',
      id: 'WID:1755',
      serialNumber: 'TWBCE-HU1-4622-137',
      workTitle: 'Preventive Maintenance',
      stationName: 'Shell Station Central',
      cpId: '1098',
      commissionedOn: '2024-04-12',
      maintenanceDue: '2024-07-12',
      lastService: '2024-07-12',
      workAge: '5 days ago',
      overdueBy: 'N/A',
      sla: 'N/A',
      status: 'In Progress',
      priority: 2,
      location: 'Vienna',
      make: 'Kempower',
      assignee: 'David Chen',
      model: 'ModelB',
      charger: 'Kempower ModelB',
      chargerType: 'DC',
      chargerOwnership: 'Client',
      soldBy: 'Third Party'
    },
    {
      key: '7',
      id: 'WID:1756',
      serialNumber: 'TWBCE-HU1-4622-138',
      workTitle: 'Preventive Maintenance',
      stationName: 'BP Express Mall',
      cpId: '1099',
      commissionedOn: '2024-03-18',
      maintenanceDue: '2024-06-18',
      lastService: '2024-06-18',
      workAge: '8 days ago',
      overdueBy: 'N/A',
      sla: 'N/A',
      status: 'Assigned',
      priority: 2,
      location: 'Graz',
      make: 'ABB',
      assignee: 'John Smith',
      model: 'Tera 7',
      charger: 'ABB Tera 7',
      chargerType: 'DC',
      chargerOwnership: 'Company',
      soldBy: 'Company'
    },
    {
      key: '8',
      id: 'WID:1757',
      serialNumber: 'TWBCE-HU1-4622-139',
      workTitle: 'Preventive Maintenance',
      stationName: 'Eni Service Center',
      cpId: '1100',
      commissionedOn: '2024-02-25',
      maintenanceDue: '2024-05-25',
      lastService: '2024-05-25',
      workAge: '12 days ago',
      overdueBy: 'N/A',
      sla: 'N/A',
      status: 'Completed',
      priority: 1,
      location: 'Salzburg',
      make: 'Delta',
      assignee: 'Jennifer Lee',
      model: 'ModelA',
      charger: 'Delta ModelA',
      chargerType: 'AC',
      chargerOwnership: 'Client',
      soldBy: 'Third Party'
    },
    {
      key: '9',
      id: 'WID:1758',
      serialNumber: 'TWBCE-HU1-4622-140',
      workTitle: 'Preventive Maintenance',
      stationName: 'OMV Highway Stop',
      cpId: '1101',
      commissionedOn: '2024-01-30',
      maintenanceDue: '2024-04-30',
      lastService: '2024-04-30',
      workAge: '15 days ago',
      overdueBy: '5 days',
      sla: 'N/A',
      status: 'UnAssigned',
      priority: 1,
      location: 'Linz',
      make: 'Exicom',
      model: 'ModelZ',
      charger: 'Exicom ModelZ',
      chargerType: 'DC',
      chargerOwnership: 'Company',
      soldBy: 'Company'
    },
    {
      key: '10',
      id: 'WID:1759',
      serialNumber: 'TWBCE-HU1-4622-141',
      workTitle: 'Preventive Maintenance',
      stationName: 'Aral City Center',
      cpId: '1102',
      commissionedOn: '2023-12-15',
      maintenanceDue: '2024-03-15',
      lastService: '2024-03-15',
      workAge: '20 days ago',
      overdueBy: 'N/A',
      sla: 'N/A',
      status: 'Completed',
      priority: 3,
      location: 'Vienna',
      make: 'Ador',
      assignee: 'Robert Kim',
      model: 'ModelY',
      charger: 'Ador ModelY',
      chargerType: 'AC',
      chargerOwnership: 'Client',
      soldBy: 'Third Party'
    },
    {
      key: '11',
      id: 'WID:1760',
      serialNumber: 'TWBCE-HU1-4622-142',
      workTitle: 'Preventive Maintenance',
      stationName: 'Total Energy Hub',
      cpId: '1103',
      commissionedOn: '2023-11-20',
      maintenanceDue: '2024-02-20',
      lastService: '2024-02-20',
      workAge: '25 days ago',
      overdueBy: 'N/A',
      sla: 'N/A',
      status: 'UnAssigned',
      priority: 2,
      location: 'Graz',
      make: 'Siemens',
      model: 'ModelC',
      charger: 'Siemens ModelC',
      chargerType: 'DC',
      chargerOwnership: 'Company',
      soldBy: 'Company'
    },
    {
      key: '12',
      id: 'WID:1761',
      serialNumber: 'TWBCE-HU1-4622-143',
      workTitle: 'Preventive Maintenance',
      stationName: 'Esso Shopping Plaza',
      cpId: '1104',
      commissionedOn: '2023-10-10',
      maintenanceDue: '2024-01-10',
      lastService: '2024-01-10',
      workAge: '30 days ago',
      overdueBy: 'N/A',
      sla: 'N/A',
      status: 'In Progress',
      priority: 1,
      location: 'Salzburg',
      make: 'Kempower',
      assignee: 'Emma Davis',
      model: 'ModelX',
      charger: 'Kempower ModelX',
      chargerType: 'DC',
      chargerOwnership: 'Company',
      soldBy: 'Company'
    },
    {
      key: '13',
      id: 'WID:1762',
      serialNumber: 'TWBCE-HU1-4622-144',
      workTitle: 'Preventive Maintenance',
      stationName: 'Jet Fuel Station',
      cpId: '1105',
      commissionedOn: '2023-09-05',
      maintenanceDue: '2023-12-05',
      lastService: '2023-12-05',
      workAge: '35 days ago',
      overdueBy: 'N/A',
      sla: 'N/A',
      status: 'Completed',
      priority: 3,
      location: 'Linz',
      make: 'ABB',
      model: 'ModelA',
      charger: 'ABB ModelA',
      chargerType: 'DC',
      chargerOwnership: 'Company',
      soldBy: 'Company'
    },
    {
      key: '14',
      id: 'WID:1763',
      serialNumber: 'TWBCE-HU1-4622-145',
      workTitle: 'Preventive Maintenance',
      stationName: 'Repsol Service Point',
      cpId: '1106',
      commissionedOn: '2023-08-15',
      maintenanceDue: '2023-11-15',
      lastService: '2023-11-15',
      workAge: '40 days ago',
      overdueBy: 'N/A',
      sla: 'N/A',
      status: 'Assigned',
      priority: 2,
      location: 'Vienna',
      make: 'Delta',
      assignee: 'Sarah Johnson',
      model: 'ModelB',
      charger: 'Delta ModelB',
      chargerType: 'AC',
      chargerOwnership: 'Client',
      soldBy: 'Third Party'
    },
    {
      key: '15',
      id: 'WID:1764',
      serialNumber: 'TWBCE-HU1-4622-146',
      workTitle: 'Preventive Maintenance',
      stationName: 'Cepsa Express',
      cpId: '1107',
      commissionedOn: '2023-07-22',
      maintenanceDue: '2023-10-22',
      lastService: '2023-10-22',
      workAge: '45 days ago',
      overdueBy: 'N/A',
      sla: 'N/A',
      status: 'UnAssigned',
      priority: 3,
      location: 'Graz',
      make: 'Exicom',
      model: 'ModelC',
      charger: 'Exicom ModelC',
      chargerType: 'DC',
      chargerOwnership: 'Company',
      soldBy: 'Company'
    },
    {
      key: '16',
      id: 'WID:1765',
      serialNumber: 'TWBCE-HU1-4622-147',
      workTitle: 'Preventive Maintenance',
      stationName: 'Q8 Service Center',
      cpId: '1108',
      commissionedOn: '2023-06-18',
      maintenanceDue: '2023-09-18',
      lastService: '2023-09-18',
      workAge: '50 days ago',
      overdueBy: 'N/A',
      sla: 'N/A',
      status: 'Completed',
      priority: 1,
      location: 'Salzburg',
      make: 'Ador',
      model: 'ModelX',
      charger: 'Ador ModelX',
      chargerType: 'AC',
      chargerOwnership: 'Client',
      soldBy: 'Third Party'
    },
    {
      key: '17',
      id: 'WID:1766',
      serialNumber: 'TWBCE-HU1-4622-148',
      workTitle: 'Preventive Maintenance',
      stationName: 'Avia Fuel Stop',
      cpId: '1109',
      commissionedOn: '2023-05-12',
      maintenanceDue: '2023-08-12',
      lastService: '2023-08-12',
      workAge: '55 days ago',
      overdueBy: 'N/A',
      sla: 'N/A',
      status: 'In Progress',
      priority: 2,
      location: 'Linz',
      make: 'Siemens',
      assignee: 'Alex Rodriguez',
      model: 'ModelY',
      charger: 'Siemens ModelY',
      chargerType: 'DC',
      chargerOwnership: 'Company',
      soldBy: 'Company'
    },
    {
      key: '18',
      id: 'WID:1767',
      serialNumber: 'TWBCE-HU1-4622-149',
      workTitle: 'Preventive Maintenance',
      stationName: 'MOL Station',
      cpId: '1110',
      commissionedOn: '2023-04-08',
      maintenanceDue: '2023-07-08',
      lastService: '2023-07-08',
      workAge: '65 days ago',
      overdueBy: '12 days',
      sla: 'N/A',
      status: 'UnAssigned',
      priority: 1,
      location: 'Vienna',
      make: 'Kempower',
      model: 'ModelZ',
      charger: 'Kempower ModelZ',
      chargerType: 'DC',
      chargerOwnership: 'Client',
      soldBy: 'Third Party'
    },
    {
      key: '19',
      id: 'WID:1768',
      serialNumber: 'TWBCE-HU1-4622-150',
      workTitle: 'Preventive Maintenance',
      stationName: 'Lukoil Express',
      cpId: '1111',
      commissionedOn: '2023-03-25',
      maintenanceDue: '2023-06-25',
      lastService: '2023-06-25',
      workAge: '65 days ago',
      overdueBy: 'N/A',
      sla: 'N/A',
      status: 'Assigned',
      priority: 3,
      location: 'Graz',
      make: 'ABB',
      assignee: 'Mike Wilson',
      model: 'ModelB',
      charger: 'ABB ModelB',
      chargerType: 'DC',
      chargerOwnership: 'Company',
      soldBy: 'Company'
    },
    {
      key: '20',
      id: 'WID:1769',
      serialNumber: 'TWBCE-HU1-4622-151',
      workTitle: 'Preventive Maintenance',
      stationName: 'Gazprom Energy',
      cpId: '1112',
      commissionedOn: '2023-02-14',
      maintenanceDue: '2023-05-14',
      lastService: '2023-05-14',
      workAge: '70 days ago',
      overdueBy: 'N/A',
      sla: 'N/A',
      status: 'Completed',
      priority: 2,
      location: 'Salzburg',
      make: 'Delta',
      model: 'ModelC',
      charger: 'Delta ModelC',
      chargerType: 'AC',
      chargerOwnership: 'Client',
      soldBy: 'Third Party'
    },
    {
      key: '21',
      id: 'WID:1770',
      serialNumber: 'TWBCE-HU1-4622-152',
      workTitle: 'Preventive Maintenance',
      stationName: 'Rosneft Station',
      cpId: '1113',
      commissionedOn: '2023-01-10',
      maintenanceDue: '2023-04-10',
      lastService: '2023-04-10',
      workAge: '75 days ago',
      overdueBy: 'N/A',
      sla: 'N/A',
      status: 'UnAssigned',
      priority: 1,
      location: 'Linz',
      make: 'Exicom',
      model: 'ModelX',
      charger: 'Exicom ModelX',
      chargerType: 'DC',
      chargerOwnership: 'Company',
      soldBy: 'Company'
    },
    {
      key: '22',
      id: 'WID:1771',
      serialNumber: 'TWBCE-HU1-4622-153',
      workTitle: 'Preventive Maintenance',
      stationName: 'Tatneft Service',
      cpId: '1114',
      commissionedOn: '2022-12-05',
      maintenanceDue: '2023-03-05',
      lastService: '2023-03-05',
      workAge: '80 days ago',
      overdueBy: 'N/A',
      sla: 'N/A',
      status: 'In Progress',
      priority: 2,
      location: 'Vienna',
      make: 'Ador',
      assignee: 'Maria Garcia',
      model: 'ModelY',
      charger: 'Ador ModelY',
      chargerType: 'AC',
      chargerOwnership: 'Client',
      soldBy: 'Third Party'
    },
    {
      key: '23',
      id: 'WID:1772',
      serialNumber: 'TWBCE-HU1-4622-154',
      workTitle: 'Preventive Maintenance',
      stationName: 'Surgutneftegaz',
      cpId: '1115',
      commissionedOn: '2022-11-20',
      maintenanceDue: '2023-02-20',
      lastService: '2023-02-20',
      workAge: '85 days ago',
      overdueBy: 'N/A',
      sla: 'N/A',
      status: 'Completed',
      priority: 3,
      location: 'Graz',
      make: 'Siemens',
      model: 'ModelZ',
      charger: 'Siemens ModelZ',
      chargerType: 'DC',
      chargerOwnership: 'Company',
      soldBy: 'Company'
    },
    {
      key: '24',
      id: 'WID:1773',
      serialNumber: 'TWBCE-HU1-4622-155',
      workTitle: 'Preventive Maintenance',
      stationName: 'Bashneft Station',
      cpId: '1116',
      commissionedOn: '2022-10-15',
      maintenanceDue: '2023-01-15',
      lastService: '2023-01-15',
      workAge: '90 days ago',
      overdueBy: 'N/A',
      sla: 'N/A',
      status: 'Assigned',
      priority: 1,
      location: 'Salzburg',
      make: 'Kempower',
      assignee: 'Lisa Brown',
      model: 'ModelA',
      charger: 'Kempower ModelA',
      chargerType: 'DC',
      chargerOwnership: 'Company',
      soldBy: 'Company'
    },
    {
      key: '25',
      id: 'WID:1774',
      serialNumber: 'TWBCE-HU1-4622-156',
      workTitle: 'Preventive Maintenance',
      stationName: 'Yukos Energy Hub',
      cpId: '1117',
      commissionedOn: '2022-09-08',
      maintenanceDue: '2022-12-08',
      lastService: '2022-12-08',
      workAge: '95 days ago',
      overdueBy: '8 days',
      sla: 'N/A',
      status: 'UnAssigned',
      priority: 1,
      location: 'Linz',
      make: 'ABB',
      model: 'ModelB',
      charger: 'ABB ModelB',
      chargerType: 'DC',
      chargerOwnership: 'Company',
      soldBy: 'Company'
    }
    ];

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

      return {
        ...task,
        maintenanceDue: due.format('YYYY-MM-DD'),
        commissionedOn: commissioned.format('YYYY-MM-DD'),
        lastService: last.format('YYYY-MM-DD'),
        overdueBy: overdueStr,
        status: status,
      };
    });

    localStorage.setItem('pm_tasks_state', JSON.stringify(shifted));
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
      case 'UnAssigned': return '#ff4d4f';
      case 'Assigned': return '#faad14';
      case 'In Progress': return '#1890ff';
      case 'Completed': return '#52c41a';
      case 'Overdue': return '#ff4d4f';
      default: return '#d9d9d9';
    }
  };


  const handleIssueWorkClick = (record: MaintenanceTask) => {
    setSelectedIssueTask(record);
    setIsIssueWorkModalVisible(true);
  };

  const handleIssueWorkConfirm = (formData: any) => {
    const taskId = formData.originalData.id;
    const selectedDate = typeof formData.startDate === 'string'
      ? formData.startDate
      : formData.startDate.format('YYYY-MM-DD');

    setMaintenanceTasks(prev => {
      const updated = prev.map(task => {
        if (task.id === taskId) {
          return {
            ...task,
            status: 'Assigned' as const,
            maintenanceDue: selectedDate,
            overdueBy: 'N/A'
          };
        }
        return task;
      });
      localStorage.setItem('pm_tasks_state', JSON.stringify(updated));
      return updated;
    });

    setIsIssueWorkModalVisible(false);
    setSelectedIssueTask(null);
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
                status: 'UnAssigned' as const,
                maintenanceDue: newDueDate.format('YYYY-MM-DD'),
                overdueBy: 'N/A'
              };
            }
            return task;
          });
          localStorage.setItem('pm_tasks_state', JSON.stringify(updated));
          return updated;
        });

        message.success(`Workpack skipped successfully! Next maintenance rescheduled to ${newDueDate.format('D MMM YYYY')} (${offsetDays} days offset).`);
      }
    });
  };

  const columns = useMemo(() => {
    const baseColumns: any[] = [
      {
        title: 'Charging Station',
        dataIndex: 'stationName',
        key: 'station',
        width: 180,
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
        width: 180,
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
        title: 'Work Name',
        dataIndex: 'workTitle',
        key: 'workName',
        width: 150,
        ellipsis: true,
        render: (title: string) => title || 'Preventive Maintenance'
      },
      {
        title: (
          <div style={{ display: 'flex', alignItems: 'center', gap: 6 }}>
            Work Age
            <Tooltip title="Number of days since the preventive maintenance work was issued">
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
        width: 110,
        sorter: (a: MaintenanceTask, b: MaintenanceTask) => {
          const aNum = parseInt(a.workAge) || 0;
          const bNum = parseInt(b.workAge) || 0;
          return aNum - bNum;
        },
        sortDirections: ['ascend', 'descend'] as SortOrder[],
        render: (age: string) => age || 'N/A'
      },
      {
        title: 'CP Type',
        dataIndex: 'chargerType',
        key: 'chargerType',
        width: 90,
        ellipsis: true,
        filters: [
          { text: 'AC', value: 'AC' },
          { text: 'DC', value: 'DC' }
        ],
        filterMultiple: true,
        onFilter: (value: boolean | React.Key, record: MaintenanceTask) => {
          return record.chargerType.toLowerCase() === String(value).toLowerCase();
        },
        render: (chargerType: string) => (
          <div style={{ fontSize: '13px', fontWeight: 500, color: '#333' }}>
            {chargerType}
          </div>
        ),
      },
      {
        title: 'Charger Ownership',
        dataIndex: 'chargerOwnership',
        key: 'chargerOwnership',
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
        title: (
          <div style={{ display: 'flex', alignItems: 'center', gap: 6 }}>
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
          </div>
        ),
        dataIndex: 'maintenanceDue',
        key: 'maintenanceDue',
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
          const date = dayjs(record.maintenanceDue);
          return (date.isAfter(start, 'day') || date.isSame(start, 'day')) && (date.isBefore(end, 'day') || date.isSame(end, 'day'));
        },
        sorter: (a: MaintenanceTask, b: MaintenanceTask) => new Date(a.maintenanceDue).getTime() - new Date(b.maintenanceDue).getTime(),
        sortDirections: ['ascend', 'descend'] as SortOrder[],
        render: (date: string) => dayjs(date).format('D MMM YYYY')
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
        title: (
          <div style={{ display: 'flex', alignItems: 'center', gap: 6 }}>
            Deviation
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
        width: 100,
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
            return <span style={{ color: '#ff4d4f', fontWeight: 500 }}>{Math.abs(deviationDays)}days delay</span>;
          }

          if (deviationDays > 0) {
            return <span style={{ color: '#52c41a', fontWeight: 500 }}>{deviationDays}days ahead</span>;
          }

          return <span style={{ color: '#1677ff', fontWeight: 500 }}>On-Time</span>;
        }
      },
      {
        title: 'Work Status',
        dataIndex: 'status',
        key: 'status',
        width: 100,
        filteredValue: getControlledFilterValue(tableFilters.status),
        filters: [
          { text: 'UnAssigned', value: 'UnAssigned' },
          { text: 'Assigned', value: 'Assigned' },
          { text: 'In Progress', value: 'In Progress' },
          { text: 'Completed', value: 'Completed' }
        ],
        onFilter: (value: boolean | React.Key, record: MaintenanceTask) =>
          record.status === value,
        render: (status: string) => (
          <Tag
            color={status === 'Completed' ? 'green' :
              status === 'In Progress' ? 'blue' :
                status === 'Assigned' ? 'orange' : 'default'}
            style={{
              color: getStatusColor(status),
              fontWeight: 500,
              border: 'none',
              borderRadius: '4px'
            }}
          >
            {status}
          </Tag>
        ),
      }
    ];

    baseColumns.push({
      title: 'Action',
      key: 'action',
      width: 120,
      render: (_: any, record: MaintenanceTask) => {
        const hasEarlierUnissued = maintenanceTasks.some(t => 
          t.cpId === record.cpId && 
          t.id !== record.id && 
          dayjs(t.maintenanceDue).isBefore(dayjs(record.maintenanceDue)) &&
          t.status === 'UnAssigned' && 
          !t.skipped
        );

        return (
          <Space size="small">
            {record.status === 'UnAssigned' && !record.skipped ? (
              <Tooltip title={hasEarlierUnissued ? "Previous sequence work must be issued first" : undefined}>
                <span>
                  <Button
                    type="primary"
                    danger
                    size="small"
                    disabled={hasEarlierUnissued}
                    style={{
                      backgroundColor: hasEarlierUnissued ? '#f5f5f5' : '#E23151',
                      borderColor: hasEarlierUnissued ? '#d9d9d9' : '#E23151',
                      color: hasEarlierUnissued ? 'rgba(0, 0, 0, 0.25)' : '#fff',
                      fontSize: '12px',
                      height: '24px',
                      padding: '0 8px'
                    }}
                    onClick={() => handleIssueWorkClick(record)}
                  >
                    + Issue work
                  </Button>
                </span>
              </Tooltip>
            ) : record.skipped ? (
              <Tag color="orange" style={{ margin: 0 }}>Skipped</Tag>
            ) : (
              <Button
                type="default"
                size="small"
                icon={<FontAwesomeIcon icon={faEye} />}
                style={{
                  fontSize: '12px',
                  height: '24px',
                  padding: '0 8px'
                }}
                onClick={() => handleViewWork(record.id)}
              >
                View Work
              </Button>
            )}
          </Space>
        );
      }
    });

    return baseColumns;
  }, [filterType, chargingStationTreeData, makeModelTreeData, navigate, tableFilters]);

  const handleChecklistSave = (checklist: Checklist) => {
    console.log('Checklist saved:', checklist);
    message.success('Maintenance checklist updated successfully!');
    setIsChecklistModalVisible(false);
    setSelectedTask(null);
    setSelectedChecklist(null);
  };

  const handleChecklistModalClose = () => {
    setIsChecklistModalVisible(false);
    setSelectedTask(null);
    setSelectedChecklist(null);
  };

  const handleTaskUpdate = (taskId: string, updates: Partial<Task>) => {
    console.log('Task updated:', taskId, updates);
    // Here you would typically update the maintenance task in your backend
    message.success('Task updated successfully!');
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
        assignee: maintenanceTask.assignee || 'Unassigned',
        dueDate: maintenanceTask.maintenanceDue,
        completed: maintenanceTask.status === 'Completed',
        createdAt: maintenanceTask.commissionedOn,
        updatedAt: maintenanceTask.lastService,
        actualHours: 0,
        estimatedHours: 8,
        tags: [maintenanceTask.status, maintenanceTask.location]
      };

      // Create a sample checklist for maintenance tasks
      const checklist: Checklist = {
        taskId: maintenanceTask.id,
        items: [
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
            type: 'string',
            label: 'Document maintenance activities',
            required: true
          }
        ]
      };

      setSelectedTask(task);
      setSelectedChecklist(checklist);
      setIsChecklistModalVisible(true);
    }
  };

  // Handle export button click
  const handleExportClick = () => {
    setIsExportModalVisible(true);
  };

  // Handle export modal confirm
  const handleExportConfirm = () => {
    // Perform export based on selected download type
    message.success(`Exporting report with ${downloadType === 'maintenance-due' ? 'Maintenance Due' : downloadType === 'scheduled-dates' ? 'Scheduled Dates' : 'Actual Dates'} data...`);
    setIsExportModalVisible(false);
    // TODO: Implement actual export logic here
  };

  // Handle export modal cancel
  const handleExportCancel = () => {
    setIsExportModalVisible(false);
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
        task.stationName.toLowerCase().includes(searchTerm) ||
        task.location.toLowerCase().includes(searchTerm) ||
        task.cpId.toLowerCase().includes(searchTerm) ||
        task.status.toLowerCase().includes(searchTerm) ||
        task.commissionedOn.toLowerCase().includes(searchTerm) ||
        task.maintenanceDue.toLowerCase().includes(searchTerm) ||
        task.lastService.toLowerCase().includes(searchTerm) ||
        task.workAge.toLowerCase().includes(searchTerm) ||
        task.sla.toLowerCase().includes(searchTerm) ||
        task.chargerType.toLowerCase().includes(searchTerm) ||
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
    if (tableFilters.chargerType && tableFilters.chargerType.length > 0) {
      const filterValues = Array.isArray(tableFilters.chargerType)
        ? tableFilters.chargerType
        : [tableFilters.chargerType];
      filtered = filtered.filter(task =>
        filterValues.some(filterValue =>
          task.chargerType.toLowerCase() === String(filterValue).toLowerCase()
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
            <Input
              placeholder="Search across all fields..."
              value={globalSearch}
              onChange={(e) => setGlobalSearch(e.target.value)}
              style={{
                borderRadius: '6px',
                border: '1px solid #e1e5e9',
                width: 400
              }}
              size="middle"
              allowClear
              prefix={<FontAwesomeIcon icon={faSearch} style={{ color: '#8c8c8c' }} />}
            />
          </div>

          <div style={{ display: 'flex', alignItems: 'center', gap: 12 }}>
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
                      <span style={{ fontWeight: 600 }}>Status:</span> {value}
                    </Tag>
                  )) : (
                    <Tag
                      key={`status-filter-${tableFilters.status}`}
                      closable
                      onClose={() => setTableFilters(prev => ({ ...prev, status: undefined }))}
                      className="filter-tag"
                    >
                      <span style={{ fontWeight: 600 }}>Status:</span> {tableFilters.status}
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
          </div>

        </div>

        {/* Table */}
        <div className="table-section">
          <Table
            columns={columns}
            dataSource={filteredMaintenanceTasks}
            rowKey="key"
            pagination={{
              pageSize: 20,
              showSizeChanger: true,
              showQuickJumper: true,
              style: { padding: '16px 24px 16px 0' },
              showTotal: (total, range) => `${range[0]}-${range[1]} of ${total} items`
            }}
            scroll={{ x: 'max-content' }}
            style={{ borderRadius: 4, overflow: 'hidden' }}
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
        </div>
      </div>


      {/* Export Modal */}
      <Modal
        title="Export Report"
        open={isExportModalVisible}
        onOk={handleExportConfirm}
        onCancel={handleExportCancel}
        okText="Export"
        cancelText="Cancel"
        width={500}
        okButtonProps={{
          style: {
            backgroundColor: '#E23151',
            borderColor: '#E23151'
          }
        }}
      >
        <div style={{ padding: '20px 0' }}>
          {/* Date Range Picker */}
          <div style={{ marginBottom: 24 }}>
            <div style={{ marginBottom: 8 }}>
              <span style={{ fontSize: 14, fontWeight: 500, color: '#262626' }}>
                Date Range:
              </span>
            </div>
            <RangePicker
              style={{ width: '100%' }}
              format="D MMM YYYY"
              placeholder={['Start date', 'End date']}
            />
          </div>

          {/* Download Type Selection */}
          <div style={{ marginBottom: 16 }}>
            <span style={{ fontSize: 14, fontWeight: 500, color: '#262626' }}>
              Select Download Type:
            </span>
          </div>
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
      </Modal>

      {/* Checklist Modal */}
      <ChecklistModal
        visible={isChecklistModalVisible}
        onClose={handleChecklistModalClose}
        task={selectedTask}
        checklist={selectedChecklist}
        onSave={handleChecklistSave}
        onTaskUpdate={handleTaskUpdate}
        reducedMargins={false}
        hideSaveButton={false}
        readOnly={false}
        isCompletedState={false}
      />
    </div>
  );
};

export default PreventiveMaintenance;
