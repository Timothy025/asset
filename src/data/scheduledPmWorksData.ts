import dayjs from 'dayjs';

export interface ScheduledPmWork {
  id: string;
  serialNumber: string;
  workTitle: string;
  stationName: string;
  location: string;
  cpId?: string;
  priority: number;
  maintenanceDue: string;
  assignee: string;
  charger: string;
  status: 'UnAssigned' | 'Assigned' | 'In Progress' | 'Completed' | 'Overdue';
  workScope?: 'Station' | 'Asset';
}

export const scheduledPmWorksData: ScheduledPmWork[] = [
  {
    id: 'PM-1000',
    serialNumber: 'TWBCE-HU1-4622-131',
    workTitle: 'Monthly PM for EV Infra',
    stationName: 'Pune Central Station',
    location: 'Shivajinagar',
    cpId: 'CPID-KN-01',
    priority: 1,
    maintenanceDue: dayjs().add(3, 'day').format('YYYY-MM-DD'),
    assignee: 'Tim',
    charger: 'ABB Terra 54',
    status: 'Assigned',
    workScope: 'Station'
  },
  {
    id: 'PM-1001',
    serialNumber: 'SN-CP001-A',
    workTitle: 'Monthly PM for EV Charger',
    stationName: 'Shell Recharge',
    location: 'Downtown Charging Hub',
    cpId: 'CP001',
    priority: 2,
    maintenanceDue: dayjs().add(7, 'day').format('YYYY-MM-DD'),
    assignee: 'John Smith',
    charger: 'ABB Terra 54',
    status: 'UnAssigned',
    workScope: 'Asset'
  },
  {
    id: 'PM-1002',
    serialNumber: '-',
    workTitle: 'Half yearly PM for HT Yard',
    stationName: 'Tesco Extra',
    location: 'Mall Area',
    priority: 3,
    maintenanceDue: dayjs().add(20, 'day').format('YYYY-MM-DD'),
    assignee: 'Mike Wilson',
    charger: '-',
    status: 'UnAssigned',
    workScope: 'Station'
  },
  {
    id: 'PM-1003',
    serialNumber: 'SN-CP001-A',
    workTitle: 'DC Fast Charger Filter Replacement',
    stationName: 'Shell Recharge',
    location: 'Downtown Charging Hub',
    cpId: 'CP001',
    priority: 2,
    maintenanceDue: dayjs().add(45, 'day').format('YYYY-MM-DD'),
    assignee: 'Sarah Johnson',
    charger: 'ABB Terra 54',
    status: 'Assigned',
    workScope: 'Asset'
  },
  {
    id: 'PM-1003b',
    serialNumber: 'SN-CP002-A',
    workTitle: 'CCS2 Connector Cable Inspection',
    stationName: 'Shell Recharge',
    location: 'Downtown Charging Hub',
    cpId: 'CP002',
    priority: 4,
    maintenanceDue: dayjs().add(18, 'day').format('YYYY-MM-DD'),
    assignee: 'Mike Wilson',
    charger: 'Delta UFC 150',
    status: 'UnAssigned',
    workScope: 'Asset'
  },
  {
    id: 'PM-ST-1001',
    serialNumber: '-',
    workTitle: 'Station Electrical Panel Inspection',
    stationName: 'Shell Recharge',
    location: 'Downtown Charging Hub',
    priority: 2,
    maintenanceDue: dayjs().add(14, 'day').format('YYYY-MM-DD'),
    assignee: 'John Smith',
    charger: '-',
    status: 'UnAssigned',
    workScope: 'Station'
  },
  {
    id: 'PM-1004',
    serialNumber: 'SN-CP003-B',
    workTitle: 'RFID Reader Firmware Update',
    stationName: 'Tesco Extra',
    location: 'Mall Area',
    cpId: 'CP003',
    priority: 3,
    maintenanceDue: dayjs().add(11, 'day').format('YYYY-MM-DD'),
    assignee: 'Lisa Brown',
    charger: 'Exicom Harmony',
    status: 'UnAssigned',
    workScope: 'Asset'
  },
  {
    id: 'PM-ST-1002',
    serialNumber: '-',
    workTitle: 'Station Grounding Inspection',
    stationName: 'Tesco Extra',
    location: 'Mall Area',
    priority: 3,
    maintenanceDue: dayjs().add(55, 'day').format('YYYY-MM-DD'),
    assignee: 'Mike Wilson',
    charger: '-',
    status: 'UnAssigned',
    workScope: 'Station'
  },
  {
    id: 'PM-1005',
    serialNumber: 'SN-CP004-C',
    workTitle: 'Power Module Calibration',
    stationName: 'Heathrow T5',
    location: 'Airport Parking',
    cpId: 'CP004',
    priority: 2,
    maintenanceDue: dayjs().add(36, 'day').format('YYYY-MM-DD'),
    assignee: 'David Foster',
    charger: 'Tritium RTM75',
    status: 'Assigned',
    workScope: 'Asset'
  },
  {
    id: 'PM-ST-1003',
    serialNumber: '-',
    workTitle: 'Site Civil & Canopy Inspection',
    stationName: 'Heathrow T5',
    location: 'Airport Parking',
    priority: 2,
    maintenanceDue: dayjs().add(28, 'day').format('YYYY-MM-DD'),
    assignee: 'Lisa Brown',
    charger: '-',
    status: 'UnAssigned',
    workScope: 'Station'
  },
  {
    id: 'PM-1006',
    serialNumber: 'SN-CP005-D',
    workTitle: 'Cooling System Maintenance',
    stationName: 'Moto Services',
    location: 'Highway Plaza',
    cpId: 'CP005',
    priority: 3,
    maintenanceDue: dayjs().add(26, 'day').format('YYYY-MM-DD'),
    assignee: 'Emma Green',
    charger: 'Tesla Supercharger V3',
    status: 'UnAssigned',
    workScope: 'Asset'
  },
  {
    id: 'PM-1007',
    serialNumber: 'SN-CP002-A',
    workTitle: 'Grid Connection Stability Check',
    stationName: 'Shell Recharge',
    location: 'Downtown Charging Hub',
    cpId: 'CP002',
    priority: 1,
    maintenanceDue: dayjs().add(74, 'day').format('YYYY-MM-DD'),
    assignee: 'Carol Evans',
    charger: 'Delta UFC 150',
    status: 'Assigned',
    workScope: 'Asset'
  },
  {
    id: 'PM-1008',
    serialNumber: 'SN-CP006-E',
    workTitle: 'AC Charger Contactor Replacement',
    stationName: 'Westfield',
    location: 'Shopping Center',
    cpId: 'CP006',
    priority: 3,
    maintenanceDue: dayjs().add(21, 'day').format('YYYY-MM-DD'),
    assignee: 'Alice Cooper',
    charger: 'ABB Terra 54',
    status: 'UnAssigned',
    workScope: 'Asset'
  },
  {
    id: 'PM-ST-1004',
    serialNumber: '-',
    workTitle: 'Station Lighting & CCTV Check',
    stationName: 'Westfield',
    location: 'Shopping Center',
    priority: 3,
    maintenanceDue: dayjs().add(16, 'day').format('YYYY-MM-DD'),
    assignee: 'Emma Green',
    charger: '-',
    status: 'UnAssigned',
    workScope: 'Station'
  }
];

export const getNearbyStationPmWorks = (selectedStation?: string): ScheduledPmWork[] => {
  const defaultStation = 'Shell Recharge';
  const target = (selectedStation || defaultStation).split('|')[0].trim();
  
  const allStations = Array.from(new Set(scheduledPmWorksData.map((w) => w.stationName)));
  const foundIdx = allStations.findIndex(
    (s) => s.toLowerCase() === target.toLowerCase() || target.toLowerCase().includes(s.toLowerCase())
  );
  
  const matchedStation = foundIdx >= 0 ? allStations[foundIdx] : defaultStation;
  const baseIdx = foundIdx >= 0 ? foundIdx : allStations.indexOf(defaultStation);

  const nearbyStations = [
    matchedStation,
    allStations[(baseIdx + 1) % allStations.length],
    allStations[(baseIdx + 2) % allStations.length],
  ].filter(Boolean);

  return [...scheduledPmWorksData.filter((work) => nearbyStations.includes(work.stationName))].sort(
    (a, b) => dayjs(a.maintenanceDue).valueOf() - dayjs(b.maintenanceDue).valueOf()
  );
};
