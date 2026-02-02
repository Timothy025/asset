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
  Radio
} from 'antd';
import dayjs from 'dayjs';
import type { SortOrder } from 'antd/es/table/interface';
import { FontAwesomeIcon } from '@fortawesome/react-fontawesome';
import { faCalendar, faSearch, faDownload, faEye, faHome, faStop } from '@fortawesome/free-solid-svg-icons';
import { useNavigate } from 'react-router-dom';
import ChecklistModal from '../../components/ChecklistModal';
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
  status: 'UnAssigned' | 'Assigned' | 'In Progress' | 'Completed' | 'Overdue';
  priority: number;
  location: string;
  make: string;
  model: string;
  assignee?: string;
  chargerType: 'AC' | 'DC';
  chargerOwnership: 'Company' | 'Client';
  soldBy: 'Company' | 'Third Party';
  charger: string; // Charger name (make + model)
}

const PreventiveMaintenance: React.FC = () => {
  const navigate = useNavigate();
  const [activeTab, setActiveTab] = useState('summary');
  const [globalSearch, setGlobalSearch] = useState('');
  const [isChecklistModalVisible, setIsChecklistModalVisible] = useState(false);
  const [selectedTask, setSelectedTask] = useState<Task | null>(null);
  const [selectedChecklist, setSelectedChecklist] = useState<Checklist | null>(null);
  const [selectedMonth, setSelectedMonth] = useState<string>('all');
  const [currentYear, setCurrentYear] = useState<number>(2025);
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
        }
      }
    });

    setTableFilters(newTableFilters);
  };

  // Mock data for maintenance tasks
  const [maintenanceTasks] = useState<MaintenanceTask[]>([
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
      status: 'Overdue',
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
      status: 'Overdue',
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
      status: 'Overdue',
      priority: 1,
      location: 'Linz',
      make: 'ABB',
      model: 'ModelB',
      charger: 'ABB ModelB',
      chargerType: 'DC',
      chargerOwnership: 'Company',
      soldBy: 'Company'
    }
  ]);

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


  const columns = [
    {
      title: 'ID',
      dataIndex: 'id',
      key: 'id',
      width: 100,
      ellipsis: true,
      sorter: (a: MaintenanceTask, b: MaintenanceTask) => a.id.localeCompare(b.id),
      sortDirections: ['ascend', 'descend'] as SortOrder[]
    },
    {
      title: 'Serial number',
      dataIndex: 'serialNumber',
      key: 'serialNumber',
      width: 180,
      ellipsis: true,
      render: (serialNumber: string) => (
        <a
          href={`/serial-numbers/${serialNumber}`}
          style={{
            color: '#E23151',
            cursor: 'pointer',
            textDecoration: 'none'
          }}
          onMouseEnter={(e) => e.currentTarget.style.textDecoration = 'underline'}
          onMouseLeave={(e) => e.currentTarget.style.textDecoration = 'none'}
        >
          {serialNumber}
        </a>
      ),
    },
    {
      title: 'Work title',
      dataIndex: 'workTitle',
      key: 'workTitle',
      width: 150,
      ellipsis: true,
    },
    {
      title: 'Charger Station & CPID',
      key: 'station',
      width: 200,
      ellipsis: true,
      filters: [
        { text: 'Victory Tata Showroom', value: 'Victory Tata Showroom' },
        { text: 'McDonald\'s Vienna', value: 'McDonald\'s Vienna' },
        { text: 'McDonald\'s Salzburg', value: 'McDonald\'s Salzburg' },
        { text: 'McDonald\'s Graz', value: 'McDonald\'s Graz' },
        { text: 'McDonald\'s Linz', value: 'McDonald\'s Linz' }
      ],
      onFilter: (value: boolean | React.Key, record: MaintenanceTask) =>
        record.stationName === value,
      render: (record: MaintenanceTask) => (
        <div>
          <div style={{
            fontWeight: 500
          }}>
            {record.stationName} | {record.location}
          </div>
          <div style={{
            fontSize: '12px',
            color: '#E23151',
            fontWeight: 500,
            cursor: 'pointer',
            textDecoration: 'none'
          }}>
            {record.cpId}
          </div>
        </div>
      ),
    },
    {
      title: 'Commissioned on',
      dataIndex: 'commissionedOn',
      key: 'commissionedOn',
      width: 120,
      ellipsis: true,
      sorter: (a: MaintenanceTask, b: MaintenanceTask) =>
        new Date(a.commissionedOn).getTime() - new Date(b.commissionedOn).getTime(),
      sortDirections: ['ascend', 'descend'] as SortOrder[],
      filterDropdown: ({ setSelectedKeys, selectedKeys, confirm, clearFilters }: any) => (
        <div style={{ padding: 8 }}>
          <RangePicker
            value={commissionedOnFilter}
            onChange={(dates) => {
              setCommissionedOnFilter(dates);
              setSelectedKeys(dates ? [dates as any] : []);
            }}
            style={{ width: '100%', marginBottom: 8 }}
            placeholder={['Start date', 'End date']}
            suffixIcon={<FontAwesomeIcon icon={faCalendar} />}
          />
          <div style={{ display: 'flex', justifyContent: 'space-between' }}>
            <Button
              type="primary"
              onClick={() => {
                confirm();
              }}
              size="small"
              style={{ width: 90 }}
            >
              Filter
            </Button>
            <Button
              onClick={() => {
                setCommissionedOnFilter(null);
                clearFilters?.();
              }}
              size="small"
              style={{ width: 90 }}
            >
              Reset
            </Button>
          </div>
        </div>
      ),
      filteredValue: commissionedOnFilter ? [commissionedOnFilter as any] : [],
      onFilter: (value: any, record: MaintenanceTask) => {
        if (!commissionedOnFilter || !commissionedOnFilter[0] || !commissionedOnFilter[1]) {
          return true;
        }
        const startDate = commissionedOnFilter[0].format('YYYY-MM-DD');
        const endDate = commissionedOnFilter[1].format('YYYY-MM-DD');
        const taskDate = record.commissionedOn;
        return taskDate >= startDate && taskDate <= endDate;
      }
    },
    {
      title: 'Maintenance Due',
      dataIndex: 'maintenanceDue',
      key: 'maintenanceDue',
      width: 120,
      ellipsis: true,
      sorter: (a: MaintenanceTask, b: MaintenanceTask) =>
        new Date(a.maintenanceDue).getTime() - new Date(b.maintenanceDue).getTime(),
      sortDirections: ['ascend', 'descend'] as SortOrder[],
      filterDropdown: ({ setSelectedKeys, selectedKeys, confirm, clearFilters }: any) => (
        <div style={{ padding: 8 }}>
          <RangePicker
            value={maintenanceDueFilter}
            onChange={(dates) => {
              setMaintenanceDueFilter(dates);
              setSelectedKeys(dates ? [dates as any] : []);
            }}
            style={{ width: '100%', marginBottom: 8 }}
            placeholder={['Start date', 'End date']}
            suffixIcon={<FontAwesomeIcon icon={faCalendar} />}
          />
          <div style={{ display: 'flex', justifyContent: 'space-between' }}>
            <Button
              type="primary"
              onClick={() => {
                confirm();
              }}
              size="small"
              style={{ width: 90 }}
            >
              Filter
            </Button>
            <Button
              onClick={() => {
                setMaintenanceDueFilter(null);
                clearFilters?.();
              }}
              size="small"
              style={{ width: 90 }}
            >
              Reset
            </Button>
          </div>
        </div>
      ),
      filteredValue: maintenanceDueFilter ? [maintenanceDueFilter as any] : [],
      onFilter: (value: any, record: MaintenanceTask) => {
        if (!maintenanceDueFilter || !maintenanceDueFilter[0] || !maintenanceDueFilter[1]) {
          return true;
        }
        const startDate = maintenanceDueFilter[0].format('YYYY-MM-DD');
        const endDate = maintenanceDueFilter[1].format('YYYY-MM-DD');
        const taskDate = record.maintenanceDue;
        return taskDate >= startDate && taskDate <= endDate;
      }
    },
    {
      title: 'Last service',
      dataIndex: 'lastService',
      key: 'lastService',
      width: 120,
      ellipsis: true,
      sorter: (a: MaintenanceTask, b: MaintenanceTask) =>
        new Date(a.lastService).getTime() - new Date(b.lastService).getTime(),
      sortDirections: ['ascend', 'descend'] as SortOrder[],
      filterDropdown: ({ setSelectedKeys, selectedKeys, confirm, clearFilters }: any) => (
        <div style={{ padding: 8 }}>
          <RangePicker
            value={lastServiceDateFilter}
            onChange={(dates) => {
              setLastServiceDateFilter(dates);
              setSelectedKeys(dates ? [dates as any] : []);
            }}
            style={{ width: '100%', marginBottom: 8 }}
            placeholder={['Start date', 'End date']}
            suffixIcon={<FontAwesomeIcon icon={faCalendar} />}
          />
          <div style={{ display: 'flex', justifyContent: 'space-between' }}>
            <Button
              type="primary"
              onClick={() => {
                confirm();
              }}
              size="small"
              style={{ width: 90 }}
            >
              Filter
            </Button>
            <Button
              onClick={() => {
                setLastServiceDateFilter(null);
                clearFilters?.();
              }}
              size="small"
              style={{ width: 90 }}
            >
              Reset
            </Button>
          </div>
        </div>
      ),
      filteredValue: lastServiceDateFilter ? [lastServiceDateFilter as any] : [],
      onFilter: (value: any, record: MaintenanceTask) => {
        if (!lastServiceDateFilter || !lastServiceDateFilter[0] || !lastServiceDateFilter[1]) {
          return true;
        }
        const startDate = lastServiceDateFilter[0].format('YYYY-MM-DD');
        const endDate = lastServiceDateFilter[1].format('YYYY-MM-DD');
        const taskDate = record.lastService;
        return taskDate >= startDate && taskDate <= endDate;
      }
    },
    {
      title: 'Work age',
      dataIndex: 'workAge',
      key: 'workAge',
      width: 100,
      ellipsis: true,
    },
    {
      title: 'Overdue by',
      dataIndex: 'overdueBy',
      key: 'overdueBy',
      width: 100,
      ellipsis: true,
      sorter: (a: MaintenanceTask, b: MaintenanceTask) => {
        const getValue = (str: string) => {
          if (str === 'N/A') return -1;
          const match = str.match(/(\d+)/);
          return match ? parseInt(match[0]) : 0;
        };
        return getValue(a.overdueBy) - getValue(b.overdueBy);
      },
      sortDirections: ['descend', 'ascend'] as SortOrder[],
      filters: Array.from(new Set(maintenanceTasks.map(task => task.overdueBy)))
        .sort((a, b) => {
          if (a === 'N/A') return -1;
          if (b === 'N/A') return 1;
          const valA = parseInt(a.match(/(\d+)/)?.[0] || '0');
          const valB = parseInt(b.match(/(\d+)/)?.[0] || '0');
          return valA - valB;
        })
        .map(value => ({
          text: value,
          value: value
        })),
      onFilter: (value: boolean | React.Key, record: MaintenanceTask) => record.overdueBy === value,
      render: (overdueBy: string) => (
        <span style={{
          color: overdueBy !== 'N/A' ? '#ff4d4f' : '#8c8c8c',
          fontWeight: overdueBy !== 'N/A' ? 500 : 400
        }}>
          {overdueBy}
        </span>
      ),
    },
    {
      title: 'SLA',
      dataIndex: 'sla',
      key: 'sla',
      width: 80,
      ellipsis: true,
    },
    {
      title: 'Status',
      dataIndex: 'status',
      key: 'status',
      width: 100,
      ellipsis: true,
      filters: [
        { text: 'UnAssigned', value: 'UnAssigned' },
        { text: 'Assigned', value: 'Assigned' },
        { text: 'In Progress', value: 'In Progress' },
        { text: 'Completed', value: 'Completed' },
        { text: 'Overdue', value: 'Overdue' }
      ],
      onFilter: (value: boolean | React.Key, record: MaintenanceTask) =>
        record.status === value,
      render: (status: string) => (
        <Tag
          color={status === 'Completed' ? 'green' :
            status === 'In Progress' ? 'blue' :
              status === 'Overdue' ? 'red' :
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
    },
    {
      title: 'Action',
      key: 'action',
      width: 120,
      ellipsis: true,
      render: (record: MaintenanceTask) => (
        <Space>
          {record.status === 'UnAssigned' ? (
            <>
              <Button
                type="primary"
                danger
                size="small"
                style={{
                  backgroundColor: '#E23151',
                  borderColor: '#E23151',
                  fontSize: '12px',
                  height: '24px',
                  padding: '0 8px'
                }}
                onClick={() => handleViewWork(record.id)}
              >
                + Issue work
              </Button>
              <Button
                type="text"
                size="small"
                icon={<FontAwesomeIcon icon={faStop} />}
                style={{
                  color: '#d9d9d9',
                  fontSize: '16px'
                }}
              />
            </>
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
      ),
    },
  ];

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

  const handleYearChange = (date: any) => {
    if (date) {
      const year = date.year();
      setCurrentYear(year);
      message.success(`Year changed to ${year}`);
    }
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

  // Filter tasks based on global search and maintenance due filter
  const filteredMaintenanceTasks = useMemo(() => {
    let filtered = maintenanceTasks;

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

    return filtered;
  }, [maintenanceTasks, globalSearch, maintenanceDueFilter, commissionedOnFilter, lastMaintenanceFilter, lastServiceDateFilter, tableFilters]);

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
        {/* Tabs */}
        <Tabs
          activeKey={activeTab}
          onChange={setActiveTab}
          className="work-management-tabs"
          items={[
            {
              key: 'summary',
              label: 'Summary',
            },
            {
              key: 'schedule',
              label: 'Schedule',
            }
          ]}
        />

        {/* Tab Content */}
        {activeTab === 'summary' && (
          <div style={{ padding: '2px 8px' }}>

            {/* Search Results Indicator */}
            <div style={{
              display: 'flex',
              justifyContent: 'space-between',
              alignItems: 'center',
              marginTop: 8,
              marginBottom: 8,
            }}>
              <div style={{ display: 'flex', alignItems: 'center', gap: 8 }}>
                <div style={{ fontSize: 14, color: '#666' }}>
                  {(() => {
                    const totalTasks = maintenanceTasks.length
                    const filteredCount = filteredMaintenanceTasks.length
                    const hasFilter = globalSearch || (maintenanceDueFilter && maintenanceDueFilter[0] && maintenanceDueFilter[1]) || (commissionedOnFilter && commissionedOnFilter[0] && commissionedOnFilter[1]) || (lastMaintenanceFilter && lastMaintenanceFilter[0] && lastMaintenanceFilter[1]) || (lastServiceDateFilter && lastServiceDateFilter[0] && lastServiceDateFilter[1]) || Object.keys(tableFilters).some(key => tableFilters[key as keyof typeof tableFilters])

                    if (hasFilter && filteredCount !== totalTasks) {
                      return `${filteredCount} out of ${totalTasks} result${totalTasks !== 1 ? 's' : ''}`
                    } else {
                      return `${filteredCount} result${filteredCount !== 1 ? 's' : ''}`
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
                      <span style={{ fontWeight: 600 }}>Maintenance Due:</span> {maintenanceDueFilter[0].format('DD MMM YYYY')} - {maintenanceDueFilter[1].format('DD MMM YYYY')}
                    </Tag>
                  )}
                  {commissionedOnFilter && commissionedOnFilter[0] && commissionedOnFilter[1] && (
                    <Tag
                      key="commissioned-on-filter"
                      closable
                      onClose={() => setCommissionedOnFilter(null)}
                      className="filter-tag"
                    >
                      <span style={{ fontWeight: 600 }}>Commissioned On:</span> {commissionedOnFilter[0].format('DD MMM YYYY')} - {commissionedOnFilter[1].format('DD MMM YYYY')}
                    </Tag>
                  )}
                  {lastMaintenanceFilter && lastMaintenanceFilter[0] && lastMaintenanceFilter[1] && (
                    <Tag
                      key="last-maintenance-filter"
                      closable
                      onClose={() => setLastMaintenanceFilter(null)}
                      className="filter-tag"
                    >
                      <span style={{ fontWeight: 600 }}>Last Maintenance:</span> {lastMaintenanceFilter[0].format('DD MMM YYYY')} - {lastMaintenanceFilter[1].format('DD MMM YYYY')}
                    </Tag>
                  )}
                  {lastServiceDateFilter && lastServiceDateFilter[0] && lastServiceDateFilter[1] && (
                    <Tag
                      key="last-service-date-filter"
                      closable
                      onClose={() => setLastServiceDateFilter(null)}
                      className="filter-tag"
                    >
                      <span style={{ fontWeight: 600 }}>Last Service Date:</span> {lastServiceDateFilter[0].format('DD MMM YYYY')} - {lastServiceDateFilter[1].format('DD MMM YYYY')}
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
                          <span style={{ fontWeight: 600 }}>Station:</span> {value}
                        </Tag>
                      )) : (
                        <Tag
                          key={`station-filter-${tableFilters.station}`}
                          closable
                          onClose={() => setTableFilters(prev => ({ ...prev, station: undefined }))}
                          className="filter-tag"
                        >
                          <span style={{ fontWeight: 600 }}>Station:</span> {tableFilters.station}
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
                          <span style={{ fontWeight: 600 }}>Charger:</span> {value}
                        </Tag>
                      )) : (
                        <Tag
                          key={`charger-filter-${tableFilters.charger}`}
                          closable
                          onClose={() => setTableFilters(prev => ({ ...prev, charger: undefined }))}
                          className="filter-tag"
                        >
                          <span style={{ fontWeight: 600 }}>Charger:</span> {tableFilters.charger}
                        </Tag>
                      )}
                    </>
                  )}
                  {tableFilters.chargerType && (
                    <>
                      {Array.isArray(tableFilters.chargerType) ? tableFilters.chargerType.map((value: string, index: number) => (
                        <Tag
                          key={`charger-type-filter-${value}-${index}`}
                          closable
                          onClose={() => {
                            if (Array.isArray(tableFilters.chargerType)) {
                              const newValues = tableFilters.chargerType.filter((v: string, i: number) => i !== index)
                              setTableFilters(prev => ({
                                ...prev,
                                chargerType: newValues.length > 0 ? newValues : undefined
                              }))
                            }
                          }}
                          className="filter-tag"
                        >
                          <span style={{ fontWeight: 600 }}>Charger Type:</span> {value}
                        </Tag>
                      )) : (
                        <Tag
                          key={`charger-type-filter-${tableFilters.chargerType}`}
                          closable
                          onClose={() => setTableFilters(prev => ({ ...prev, chargerType: undefined }))}
                          className="filter-tag"
                        >
                          <span style={{ fontWeight: 600 }}>Charger Type:</span> {tableFilters.chargerType}
                        </Tag>
                      )}
                    </>
                  )}
                  {tableFilters.soldBy && (
                    <>
                      {Array.isArray(tableFilters.soldBy) ? tableFilters.soldBy.map((value: string, index: number) => (
                        <Tag
                          key={`sold-by-filter-${value}-${index}`}
                          closable
                          onClose={() => {
                            if (Array.isArray(tableFilters.soldBy)) {
                              const newValues = tableFilters.soldBy.filter((v: string, i: number) => i !== index)
                              setTableFilters(prev => ({
                                ...prev,
                                soldBy: newValues.length > 0 ? newValues : undefined
                              }))
                            }
                          }}
                          className="filter-tag"
                        >
                          <span style={{ fontWeight: 600 }}>Sold By:</span> {value}
                        </Tag>
                      )) : (
                        <Tag
                          key={`sold-by-filter-${tableFilters.soldBy}`}
                          closable
                          onClose={() => setTableFilters(prev => ({ ...prev, soldBy: undefined }))}
                          className="filter-tag"
                        >
                          <span style={{ fontWeight: 600 }}>Sold By:</span> {tableFilters.soldBy}
                        </Tag>
                      )}
                    </>
                  )}
                  {tableFilters.chargerOwnership && (
                    <>
                      {Array.isArray(tableFilters.chargerOwnership) ? tableFilters.chargerOwnership.map((value: string, index: number) => (
                        <Tag
                          key={`charger-ownership-filter-${value}-${index}`}
                          closable
                          onClose={() => {
                            if (Array.isArray(tableFilters.chargerOwnership)) {
                              const newValues = tableFilters.chargerOwnership.filter((v: string, i: number) => i !== index)
                              setTableFilters(prev => ({
                                ...prev,
                                chargerOwnership: newValues.length > 0 ? newValues : undefined
                              }))
                            }
                          }}
                          className="filter-tag"
                        >
                          <span style={{ fontWeight: 600 }}>Charger Ownership:</span> {value}
                        </Tag>
                      )) : (
                        <Tag
                          key={`charger-ownership-filter-${tableFilters.chargerOwnership}`}
                          closable
                          onClose={() => setTableFilters(prev => ({ ...prev, chargerOwnership: undefined }))}
                          className="filter-tag"
                        >
                          <span style={{ fontWeight: 600 }}>Charger Ownership:</span> {tableFilters.chargerOwnership}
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

            <Table
              dataSource={filteredMaintenanceTasks}
              onChange={(pagination, filters, sorter) => {
                handleTableFilterChange(filters);
              }}
              columns={[
                {
                  title: 'CPID',
                  dataIndex: 'cpId',
                  key: 'cpId',
                  width: 120,
                  sorter: (a, b) => a.cpId.localeCompare(b.cpId),
                  sortDirections: ['ascend', 'descend'] as SortOrder[],
                  render: (cpId: string) => (
                    <span style={{
                      color: '#E23151',
                      cursor: 'pointer',
                      textDecoration: 'none'
                    }}>
                      {cpId}
                    </span>
                  ),
                },
                {
                  title: 'Station',
                  dataIndex: 'stationName',
                  key: 'stationName',
                  width: 200,
                  sorter: (a, b) => a.stationName.localeCompare(b.stationName),
                  sortDirections: ['ascend', 'descend'] as SortOrder[],
                  render: (stationName: string) => (
                    <span style={{
                      color: '#E23151',
                      cursor: 'pointer',
                      textDecoration: 'none'
                    }}>
                      {stationName}
                    </span>
                  ),
                },
                {
                  title: 'Charger Type',
                  dataIndex: 'chargerType',
                  key: 'chargerType',
                  width: 120,
                  filters: [
                    { text: 'AC', value: 'AC' },
                    { text: 'DC', value: 'DC' }
                  ],
                  filterMultiple: true,
                  onFilter: (value: boolean | React.Key, record: MaintenanceTask) => {
                    // Ant Design calls onFilter for each selected value when filterMultiple is true
                    // So value is a single value, not an array
                    return record.chargerType.toLowerCase() === String(value).toLowerCase();
                  },
                  render: (chargerType: string) => chargerType,
                },
                {
                  title: 'Charger',
                  key: 'charger',
                  width: 150,
                  sorter: (a, b) => a.make.localeCompare(b.make),
                  filters: makeModelTreeData,
                  filterMode: 'tree' as const,
                  filterSearch: true,
                  filterMultiple: true,
                  onFilter: (value: any, record: MaintenanceTask) => {
                    const selectedValues = Array.isArray(value) ? value : [value]
                    return selectedValues.some(selectedValue => {
                      if (selectedValue === record.make) {
                        // Make level - match any model from this make
                        return true
                      } else if (selectedValue.includes('_')) {
                        // Model level - match specific make and model
                        const [make, model] = selectedValue.split('_')
                        return record.make === make && record.model === model
                      }
                      return false
                    })
                  },
                  render: (_, record) => (
                    <div style={{
                      fontSize: '13px',
                      lineHeight: '18px'
                    }}>
                      <span style={{ fontWeight: 600 }}>{record.make}</span> {record.model}
                    </div>
                  ),
                },
                {
                  title: 'Serial Number',
                  dataIndex: 'serialNumber',
                  key: 'serialNumber',
                  width: 180,
                  sorter: (a, b) => a.serialNumber.localeCompare(b.serialNumber),
                  sortDirections: ['ascend', 'descend'] as SortOrder[],
                  render: (serialNumber: string) => (
                    <a
                      href={`/serial-numbers/${serialNumber}`}
                      style={{
                        color: '#E23151',
                        cursor: 'pointer',
                        textDecoration: 'none'
                      }}
                      onMouseEnter={(e) => e.currentTarget.style.textDecoration = 'underline'}
                      onMouseLeave={(e) => e.currentTarget.style.textDecoration = 'none'}
                    >
                      {serialNumber}
                    </a>
                  ),
                },
                {
                  title: 'Charger Ownership',
                  dataIndex: 'chargerOwnership',
                  key: 'chargerOwnership',
                  width: 150,
                  filters: [
                    { text: 'Company', value: 'Company' },
                    { text: 'Client', value: 'Client' }
                  ],
                  filterMultiple: true,
                  onFilter: (value: boolean | React.Key, record: MaintenanceTask) => {
                    // Ant Design calls onFilter for each selected value when filterMultiple is true
                    // So value is a single value, not an array
                    return record.chargerOwnership.toLowerCase() === String(value).toLowerCase();
                  },
                  render: (ownership: string) => ownership,
                },
                {
                  title: 'Sold By',
                  dataIndex: 'soldBy',
                  key: 'soldBy',
                  width: 130,
                  filters: [
                    { text: 'Company', value: 'Company' },
                    { text: 'Third Party', value: 'Third Party' }
                  ],
                  filterMultiple: true,
                  onFilter: (value: boolean | React.Key, record: MaintenanceTask) => {
                    // Ant Design calls onFilter for each selected value when filterMultiple is true
                    // So value is a single value, not an array
                    return record.soldBy.toLowerCase() === String(value).toLowerCase();
                  },
                  render: (soldBy: string) => soldBy,
                },
                {
                  title: 'Commissioned on',
                  dataIndex: 'commissionedOn',
                  key: 'commissionedOn',
                  width: 140,
                  sorter: (a, b) => new Date(a.commissionedOn).getTime() - new Date(b.commissionedOn).getTime(),
                  sortDirections: ['ascend', 'descend'] as SortOrder[],
                  filterDropdown: ({ setSelectedKeys, selectedKeys, confirm, clearFilters }: any) => (
                    <div style={{ padding: 8 }}>
                      <RangePicker
                        value={commissionedOnFilter}
                        onChange={(dates) => {
                          setCommissionedOnFilter(dates);
                          setSelectedKeys(dates ? [dates as any] : []);
                        }}
                        style={{ width: '100%', marginBottom: 8 }}
                        placeholder={['Start date', 'End date']}
                        suffixIcon={<FontAwesomeIcon icon={faCalendar} />}
                      />
                      <div style={{ display: 'flex', justifyContent: 'space-between' }}>
                        <Button
                          type="primary"
                          onClick={() => {
                            confirm();
                          }}
                          size="small"
                          style={{ width: 90 }}
                        >
                          Filter
                        </Button>
                        <Button
                          onClick={() => {
                            setCommissionedOnFilter(null);
                            clearFilters?.();
                          }}
                          size="small"
                          style={{ width: 90 }}
                        >
                          Reset
                        </Button>
                      </div>
                    </div>
                  ),
                  filteredValue: commissionedOnFilter ? [commissionedOnFilter as any] : [],
                  onFilter: (value: any, record: MaintenanceTask) => {
                    if (!commissionedOnFilter || !commissionedOnFilter[0] || !commissionedOnFilter[1]) {
                      return true;
                    }
                    const startDate = commissionedOnFilter[0].format('YYYY-MM-DD');
                    const endDate = commissionedOnFilter[1].format('YYYY-MM-DD');
                    const taskDate = record.commissionedOn;
                    return taskDate >= startDate && taskDate <= endDate;
                  },
                  render: (date: string) => {
                    return dayjs(date).format('DD MMM YYYY');
                  }
                },
                {
                  title: 'Last Maintenance',
                  dataIndex: 'lastService',
                  key: 'lastService',
                  width: 140,
                  sorter: (a, b) => new Date(a.lastService).getTime() - new Date(b.lastService).getTime(),
                  sortDirections: ['ascend', 'descend'] as SortOrder[],
                  filterDropdown: ({ setSelectedKeys, selectedKeys, confirm, clearFilters }: any) => (
                    <div style={{ padding: 8 }}>
                      <RangePicker
                        value={lastMaintenanceFilter}
                        onChange={(dates) => {
                          setLastMaintenanceFilter(dates);
                          setSelectedKeys(dates ? [dates as any] : []);
                        }}
                        style={{ width: '100%', marginBottom: 8 }}
                        placeholder={['Start date', 'End date']}
                        suffixIcon={<FontAwesomeIcon icon={faCalendar} />}
                      />
                      <div style={{ display: 'flex', justifyContent: 'space-between' }}>
                        <Button
                          type="primary"
                          onClick={() => {
                            confirm();
                          }}
                          size="small"
                          style={{ width: 90 }}
                        >
                          Filter
                        </Button>
                        <Button
                          onClick={() => {
                            setLastMaintenanceFilter(null);
                            clearFilters?.();
                          }}
                          size="small"
                          style={{ width: 90 }}
                        >
                          Reset
                        </Button>
                      </div>
                    </div>
                  ),
                  filteredValue: lastMaintenanceFilter ? [lastMaintenanceFilter as any] : [],
                  onFilter: (value: any, record: MaintenanceTask) => {
                    if (!lastMaintenanceFilter || !lastMaintenanceFilter[0] || !lastMaintenanceFilter[1]) {
                      return true;
                    }
                    const startDate = lastMaintenanceFilter[0].format('YYYY-MM-DD');
                    const endDate = lastMaintenanceFilter[1].format('YYYY-MM-DD');
                    const taskDate = record.lastService;
                    return taskDate >= startDate && taskDate <= endDate;
                  },
                  render: (date: string, record: MaintenanceTask) => {
                    const formattedDate = dayjs(date).format('DD MMM YYYY');

                    return (
                      <div style={{
                        display: 'flex',
                        alignItems: 'center',
                        gap: 6,
                        padding: '4px 8px',
                        borderRadius: '6px',
                        fontSize: 12
                      }}>
                        <span style={{ color: '#262626', fontSize: 12 }}>
                          {formattedDate}
                        </span>
                        <Tooltip
                          title={
                            <div style={{ maxWidth: '320px' }}>
                              <div style={{
                                color: '#666',
                                fontSize: '13px',
                                padding: '8px',
                                backgroundColor: '#f8f9fa',
                                borderRadius: '4px',
                                border: '1px solid #e9ecef'
                              }}>
                                <div style={{ fontWeight: 'bold', marginBottom: '6px', color: '#333', fontSize: '13px' }}>
                                  Last Maintenance Details
                                </div>
                                <div style={{
                                  padding: '4px',
                                  backgroundColor: 'white',
                                  borderRadius: '3px',
                                  border: '1px solid #e9ecef'
                                }}>
                                  <div style={{ fontSize: '12px', lineHeight: '1.3' }}>
                                    <div><strong>Work Title:</strong> {record.workTitle || 'Preventive Maintenance'}</div>
                                    <div><strong>Assignee:</strong> {record.assignee || 'Unassigned'}</div>
                                  </div>
                                </div>
                              </div>
                            </div>
                          }
                          placement="right"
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
                              flexShrink: 0
                            }}
                          >
                            i
                          </span>
                        </Tooltip>
                      </div>
                    );
                  }
                },
                {
                  title: 'Maintenance Due',
                  dataIndex: 'maintenanceDue',
                  key: 'maintenanceDue',
                  width: 140,
                  sorter: (a, b) => new Date(a.maintenanceDue).getTime() - new Date(b.maintenanceDue).getTime(),
                  sortDirections: ['ascend', 'descend'] as SortOrder[],
                  filterDropdown: ({ setSelectedKeys, selectedKeys, confirm, clearFilters }: any) => (
                    <div style={{ padding: 8 }}>
                      <RangePicker
                        value={maintenanceDueFilter}
                        onChange={(dates) => {
                          setMaintenanceDueFilter(dates);
                          setSelectedKeys(dates ? [dates as any] : []);
                        }}
                        style={{ width: '100%', marginBottom: 8 }}
                        placeholder={['Start date', 'End date']}
                        suffixIcon={<FontAwesomeIcon icon={faCalendar} />}
                      />
                      <div style={{ display: 'flex', justifyContent: 'space-between' }}>
                        <Button
                          type="primary"
                          onClick={() => {
                            confirm();
                          }}
                          size="small"
                          style={{ width: 90 }}
                        >
                          Filter
                        </Button>
                        <Button
                          onClick={() => {
                            setMaintenanceDueFilter(null);
                            clearFilters?.();
                          }}
                          size="small"
                          style={{ width: 90 }}
                        >
                          Reset
                        </Button>
                      </div>
                    </div>
                  ),
                  filteredValue: maintenanceDueFilter ? [maintenanceDueFilter as any] : [],
                  onFilter: (value: any, record: MaintenanceTask) => {
                    if (!maintenanceDueFilter || !maintenanceDueFilter[0] || !maintenanceDueFilter[1]) {
                      return true;
                    }
                    const startDate = maintenanceDueFilter[0].format('YYYY-MM-DD');
                    const endDate = maintenanceDueFilter[1].format('YYYY-MM-DD');
                    const taskDate = record.maintenanceDue;
                    return taskDate >= startDate && taskDate <= endDate;
                  },
                  render: (date: string, record: MaintenanceTask) => {
                    const formattedDate = dayjs(date).format('DD MMM YYYY');

                    return (
                      <div style={{
                        display: 'flex',
                        alignItems: 'center',
                        gap: 6,
                        padding: '4px 8px',
                        borderRadius: '6px',
                        fontSize: 12
                      }}>
                        <span style={{ color: '#262626', fontSize: 12 }}>
                          {formattedDate}
                        </span>
                        <Tooltip
                          title={
                            <div style={{ maxWidth: '320px' }}>
                              <div style={{
                                color: '#666',
                                fontSize: '13px',
                                padding: '8px',
                                backgroundColor: '#f8f9fa',
                                borderRadius: '4px',
                                border: '1px solid #e9ecef'
                              }}>
                                <div style={{ fontWeight: 'bold', marginBottom: '6px', color: '#333', fontSize: '13px' }}>
                                  Maintenance Due Details
                                </div>
                                <div style={{
                                  padding: '4px',
                                  backgroundColor: 'white',
                                  borderRadius: '3px',
                                  border: '1px solid #e9ecef'
                                }}>
                                  <div style={{ fontSize: '12px', lineHeight: '1.3' }}>
                                    <div><strong>Work Title:</strong> {record.workTitle || 'Preventive Maintenance'}</div>
                                    <div><strong>Assignee:</strong> {record.assignee || 'Unassigned'}</div>
                                  </div>
                                </div>
                              </div>
                            </div>
                          }
                          placement="right"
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
                              flexShrink: 0
                            }}
                          >
                            i
                          </span>
                        </Tooltip>
                      </div>
                    );
                  }
                },
                {
                  title: 'Action',
                  key: 'action',
                  width: 120,
                  ellipsis: true,
                  render: (record: MaintenanceTask) => (
                    <Space>
                      {record.status === 'UnAssigned' ? (
                        <>
                          <Button
                            type="primary"
                            danger
                            size="small"
                            style={{
                              backgroundColor: '#E23151',
                              borderColor: '#E23151',
                              fontSize: '12px',
                              height: '24px',
                              padding: '0 8px'
                            }}
                            onClick={() => handleViewWork(record.id)}
                          >
                            + Issue work
                          </Button>
                          <Button
                            type="text"
                            size="small"
                            icon={<FontAwesomeIcon icon={faStop} />}
                            style={{
                              color: '#d9d9d9',
                              fontSize: '16px'
                            }}
                          />
                        </>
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
                  ),
                },
              ]}
              pagination={{
                pageSize: 20,
                showSizeChanger: true,
                showQuickJumper: true,
                showTotal: (total, range) => `${range[0]}-${range[1]} of ${total} items`,
                style: { marginTop: 16, textAlign: 'right' }
              }}
              scroll={{ x: 1000 }}
              className="summary-table"
              rowKey="key"
            />
          </div>
        )}

        {activeTab === 'schedule' && (
          <>
            {/* Monthly Overview */}
            <div className="monthly-overview">
              <div style={{ display: 'flex', alignItems: 'center', gap: 12, width: '100%' }}>
                <div style={{ flex: 1 }}>
                  <div style={{
                    display: 'flex',
                    gap: '2px',
                    padding: '2px 0',
                    backgroundColor: 'transparent',
                    borderRadius: '6px',
                    overflowX: 'auto',
                    justifyContent: 'flex-start'
                  }}>
                    {[
                      { label: 'All', value: 'all', count: 524 },
                      { label: 'Jan', value: 'jan', count: 12 },
                      { label: 'Feb', value: 'feb', count: 28 },
                      { label: 'Mar', value: 'mar', count: 45 },
                      { label: 'Apr', value: 'apr', count: 67 },
                      { label: 'May', value: 'may', count: 89 },
                      { label: 'Jun', value: 'jun', count: 34 },
                      { label: 'Jul', value: 'jul', count: 56 },
                      { label: 'Aug', value: 'aug', count: 78 },
                      { label: 'Sep', value: 'sep', count: 23 },
                      { label: 'Oct', value: 'oct', count: 91 },
                      { label: 'Nov', value: 'nov', count: 45 },
                      { label: 'Dec', value: 'dec', count: 156 }
                    ].map((month) => (
                      <button
                        key={month.value}
                        onClick={() => setSelectedMonth(month.value)}
                        style={{
                          display: 'flex',
                          alignItems: 'center',
                          gap: '6px',
                          padding: '8px 12px',
                          border: 'none',
                          borderRadius: '4px',
                          backgroundColor: selectedMonth === month.value ? '#E23151' : '#f5f5f5',
                          color: selectedMonth === month.value ? '#ffffff' : '#666666',
                          fontSize: '13px',
                          fontWeight: selectedMonth === month.value ? '600' : '500',
                          cursor: 'pointer',
                          transition: 'all 0.2s ease',
                          whiteSpace: 'nowrap',
                          minWidth: 'fit-content'
                        }}
                        onMouseEnter={(e) => {
                          if (selectedMonth !== month.value) {
                            e.currentTarget.style.backgroundColor = '#f0f0f0';
                            e.currentTarget.style.color = '#333333';
                          }
                        }}
                        onMouseLeave={(e) => {
                          if (selectedMonth !== month.value) {
                            e.currentTarget.style.backgroundColor = 'transparent';
                            e.currentTarget.style.color = '#666666';
                          }
                        }}
                      >
                        <span>{month.label}</span>
                        <Badge
                          count={month.count}
                          style={{
                            backgroundColor: selectedMonth === month.value ? '#ffffff' : '#E23151',
                            color: selectedMonth === month.value ? '#E23151' : '#ffffff',
                            fontSize: '11px',
                            fontWeight: '600',
                            minWidth: '18px',
                            height: '18px',
                            lineHeight: '18px',
                            borderRadius: '9px',
                            border: 'none',
                            boxShadow: 'none'
                          }}
                        />
                      </button>
                    ))}
                  </div>
                </div>

                <DatePicker
                  picker="year"
                  value={currentYear ? dayjs(`${currentYear}-01-01`) : null}
                  onChange={handleYearChange}
                  placeholder="Select Year"
                  style={{
                    width: 120,
                    height: 32,
                    borderRadius: 6,
                    border: '1px solid #e1e5e9',
                    flexShrink: 0
                  }}
                  suffixIcon={<FontAwesomeIcon icon={faCalendar} style={{ color: '#8c8c8c' }} />}
                />
              </div>
            </div>


            {/* Search Results Indicator */}
            <div style={{
              display: 'flex',
              justifyContent: 'space-between',
              alignItems: 'center',
              marginTop: 8,
              marginBottom: 8,
            }}>
              <div style={{ display: 'flex', alignItems: 'center', gap: 8 }}>
                <div style={{ fontSize: 14, color: '#666' }}>
                  {(() => {
                    const totalTasks = maintenanceTasks.length
                    const filteredCount = filteredMaintenanceTasks.length
                    const hasFilter = globalSearch || (maintenanceDueFilter && maintenanceDueFilter[0] && maintenanceDueFilter[1]) || (commissionedOnFilter && commissionedOnFilter[0] && commissionedOnFilter[1]) || (lastMaintenanceFilter && lastMaintenanceFilter[0] && lastMaintenanceFilter[1]) || (lastServiceDateFilter && lastServiceDateFilter[0] && lastServiceDateFilter[1]) || Object.keys(tableFilters).some(key => tableFilters[key as keyof typeof tableFilters])

                    if (hasFilter && filteredCount !== totalTasks) {
                      return `${filteredCount} out of ${totalTasks} result${totalTasks !== 1 ? 's' : ''}`
                    } else {
                      return `${filteredCount} result${filteredCount !== 1 ? 's' : ''}`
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
                      <span style={{ fontWeight: 600 }}>Maintenance Due:</span> {maintenanceDueFilter[0].format('DD MMM YYYY')} - {maintenanceDueFilter[1].format('DD MMM YYYY')}
                    </Tag>
                  )}
                  {commissionedOnFilter && commissionedOnFilter[0] && commissionedOnFilter[1] && (
                    <Tag
                      key="commissioned-on-filter"
                      closable
                      onClose={() => setCommissionedOnFilter(null)}
                      className="filter-tag"
                    >
                      <span style={{ fontWeight: 600 }}>Commissioned On:</span> {commissionedOnFilter[0].format('DD MMM YYYY')} - {commissionedOnFilter[1].format('DD MMM YYYY')}
                    </Tag>
                  )}
                  {lastMaintenanceFilter && lastMaintenanceFilter[0] && lastMaintenanceFilter[1] && (
                    <Tag
                      key="last-maintenance-filter"
                      closable
                      onClose={() => setLastMaintenanceFilter(null)}
                      className="filter-tag"
                    >
                      <span style={{ fontWeight: 600 }}>Last Maintenance:</span> {lastMaintenanceFilter[0].format('DD MMM YYYY')} - {lastMaintenanceFilter[1].format('DD MMM YYYY')}
                    </Tag>
                  )}
                  {lastServiceDateFilter && lastServiceDateFilter[0] && lastServiceDateFilter[1] && (
                    <Tag
                      key="last-service-date-filter"
                      closable
                      onClose={() => setLastServiceDateFilter(null)}
                      className="filter-tag"
                    >
                      <span style={{ fontWeight: 600 }}>Last Service Date:</span> {lastServiceDateFilter[0].format('DD MMM YYYY')} - {lastServiceDateFilter[1].format('DD MMM YYYY')}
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
                          <span style={{ fontWeight: 600 }}>Station:</span> {value}
                        </Tag>
                      )) : (
                        <Tag
                          key={`station-filter-${tableFilters.station}`}
                          closable
                          onClose={() => setTableFilters(prev => ({ ...prev, station: undefined }))}
                          className="filter-tag"
                        >
                          <span style={{ fontWeight: 600 }}>Station:</span> {tableFilters.station}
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
                          <span style={{ fontWeight: 600 }}>Charger:</span> {value}
                        </Tag>
                      )) : (
                        <Tag
                          key={`charger-filter-${tableFilters.charger}`}
                          closable
                          onClose={() => setTableFilters(prev => ({ ...prev, charger: undefined }))}
                          className="filter-tag"
                        >
                          <span style={{ fontWeight: 600 }}>Charger:</span> {tableFilters.charger}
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
          </>
        )}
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
              format="DD MMM YYYY"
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
