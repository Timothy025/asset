import React, { useState } from 'react';
import { Card, Row, Col, Tabs, DatePicker, Select, Space, Button, Typography, InputNumber, Input, Tooltip, Table, Switch, TreeSelect } from 'antd';
import { BarChartOutlined, FilterOutlined, InfoCircleOutlined, DownloadOutlined } from '@ant-design/icons';
import PageHeader from '../../components/PageHeader/PageHeader';
import ReactECharts from 'echarts-for-react';
import ChartCard from '../../components/ChartCard/ChartCard';
import dayjs from 'dayjs';
import './Dashboard.css';

const { RangePicker } = DatePicker;
const { Option } = Select;
const { Text } = Typography;

const Dashboard: React.FC = () => {
    // Standard B2B Color Palette
    const COLORS = {
        PRIMARY: '#1890ff',      // Blue - Primary actions, main data, information
        SUCCESS: '#52c41a',      // Green - Completed, success states
        WARNING: '#faad14',      // Orange - Warning, pending states
        ERROR: '#ff4d4f'         // Red - Errors, failures, overdue
    };

    // Filter state - Installation Tab
    const getDefaultDateRange = (): [any, any] => {
        const today = dayjs();
        const sevenDaysAgo = today.subtract(7, 'day');
        return [sevenDaysAgo, today.subtract(1, 'day')]; // Exclude today
    };
    const [installationDateRange, setInstallationDateRange] = useState<[any, any] | null>(getDefaultDateRange());
    const [installationAssignee, setInstallationAssignee] = useState<string | undefined>(undefined);
    const [installationChargerType, setInstallationChargerType] = useState<string | undefined>(undefined);
    const [installationClient, setInstallationClient] = useState<string | undefined>(undefined);
    
    // Filter state - Service Tab
    const [serviceDateRange, setServiceDateRange] = useState<[any, any] | null>(getDefaultDateRange());
    const [serviceAssignee, setServiceAssignee] = useState<string | undefined>(undefined);
    const [serviceChargerType, setServiceChargerType] = useState<string | undefined>(undefined);
    const [servicePriority, setServicePriority] = useState<string | undefined>(undefined);
    
    // Filter state - Assets Tab
    const [assetsDateRange, setAssetsDateRange] = useState<[any, any] | null>(getDefaultDateRange());
    const [uptimeTarget, setUptimeTarget] = useState<number>(95);
    
    // Assets tab specific filters
    const [cpid, setCpid] = useState<string | undefined>(undefined);
    const [serialNumber, setSerialNumber] = useState<string | undefined>(undefined);
    const [stationName, setStationName] = useState<string | undefined>(undefined);
    
    // Hierarchical filter states
    const [stationCpidHierarchy, setStationCpidHierarchy] = useState<string[]>([]);
    const [makeModelHierarchy, setMakeModelHierarchy] = useState<string[]>([]);
    const [connectorType, setConnectorType] = useState<string | undefined>(undefined);
    const [make, setMake] = useState<string | undefined>(undefined);
    const [stateName, setStateName] = useState<string | undefined>(undefined);
    const [minUptime, setMinUptime] = useState<number | undefined>(undefined);
    const [maxUptime, setMaxUptime] = useState<number | undefined>(undefined);
    const [uptimeXAxisView, setUptimeXAxisView] = useState<string>('cpid');
    const [sessionsXAxisView, setSessionsXAxisView] = useState<string>('time');
    const [minSoc, setMinSoc] = useState<number | undefined>(undefined);
    const [maxSoc, setMaxSoc] = useState<number | undefined>(undefined);
    
    // Alerts filter state
    const [alertsFilter, setAlertsFilter] = useState<string>('all');
    const [legendFilter, setLegendFilter] = useState<string[]>([]);
    
    // Network Growth view state
    const [networkGrowthView, setNetworkGrowthView] = useState<boolean>(false); // false = Chart, true = Table
    
    // Network Growth table data
    const getNetworkGrowthTableData = () => {
        const dates = ['Jan-21', 'Feb-21', 'Mar-21', 'Apr-21', 'May-21', 'Jun-21', 'Jul-21', 'Aug-21', 'Sep-21', 'Oct-21', 'Nov-21', 'Dec-21', 'Jan-22', 'Feb-22', 'Mar-22', 'Apr-22', 'May-22', 'Jun-22', 'Jul-22', 'Aug-22', 'Sep-22', 'Oct-22', 'Nov-22', 'Dec-22', 'Jan-23', 'Feb-23', 'Mar-23', 'Apr-23', 'May-23', 'Jun-23', 'Jul-23', 'Aug-23', 'Sep-23', 'Oct-23', 'Nov-23', 'Dec-23', 'Jan-24', 'Feb-24', 'Mar-24', 'Apr-24', 'May-24', 'Jun-24', 'Jul-24', 'Aug-24', 'Sep-24', 'Oct-24', 'Nov-24'];
        
        const units = [70, 1088, 2353, 2423, 407, 1087, 6485, 9547, 11526, 15700, 18887, 26320, 22261, 29986, 44601, 55716, 63211, 64827, 64757, 76674, 79470, 94055, 90384, 127827, 142779, 156369, 140975, 162542, 182991, 167481, 175149, 197818, 168544, 206562, 193657, 236155, 241910, 219271, 235565, 266658, 284476, 255122, 248387, 264399, 279696, 292260, 307703];
        
        const chargers24kW = [1, 1, 3, 3, 3, 3, 3, 3, 5, 6, 10, 14, 16, 17, 24, 24, 29, 30, 32, 36, 36, 39, 40, 46, 49, 50, 56, 56, 56, 59, 60, 60, 57, 56, 60, 60, 62, 61, 61, 58, 59, 59, 58, 58, 58, 60, 61];
        const chargers30kW = [0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 1, 2, 2, 2, 2, 2, 2, 2, 2, 3, 3, 3, 3, 4, 4, 7, 12, 12, 12, 13, 12, 12, 11, 12, 12, 13, 15, 14, 13, 14];
        const chargers50kW = [1, 2, 2, 3, 4, 5, 7, 7, 8, 8, 10, 11, 11, 13, 15, 15, 15, 18, 20, 21, 23, 23, 23, 24, 25, 25, 26, 29, 31, 32, 32, 32, 34, 35, 33, 34, 36, 36, 37, 37, 36, 36, 36, 36, 35, 34, 33];
        const chargers60kW = [0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 1, 1, 3, 5, 8, 8, 10, 11, 12, 16, 20, 21, 25, 31, 37, 41, 48];
        const chargers120kW = [0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 1, 2, 3, 3, 3, 3, 5, 6, 8];
        const chargers200kW = [0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 1, 2, 2];
        const chargers240kW = [0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 1, 1, 1, 1, 1, 1, 1];

        return dates.map((date, index) => ({
            key: index,
            period: date,
            units: units[index]?.toLocaleString() || '0',
            chargers24kW: chargers24kW[index] || 0,
            chargers30kW: chargers30kW[index] || 0,
            chargers50kW: chargers50kW[index] || 0,
            chargers60kW: chargers60kW[index] || 0,
            chargers120kW: chargers120kW[index] || 0,
            chargers200kW: chargers200kW[index] || 0,
            chargers240kW: chargers240kW[index] || 0,
            totalChargers: (chargers24kW[index] || 0) + (chargers30kW[index] || 0) + (chargers50kW[index] || 0) + (chargers60kW[index] || 0) + (chargers120kW[index] || 0) + (chargers200kW[index] || 0) + (chargers240kW[index] || 0)
        }));
    };
    const [mtbfTarget, setMtbfTarget] = useState<number>(1000);
    const [mttrTarget, setMttrTarget] = useState<number>(4);
    const [makeTableView, setMakeTableView] = useState<boolean>(false); // false = Date, true = Month
    const [networkPerformanceView, setNetworkPerformanceView] = useState<boolean>(false); // false = Date, true = Month
    const [lowUptimeView, setLowUptimeView] = useState<boolean>(false); // false = Date, true = Month
    const [selectedCPs, setSelectedCPs] = useState<string[]>([]);
    const [xAxisPerspective, setXAxisPerspective] = useState<string>('month');
    const [networkPerformanceTarget, setNetworkPerformanceTarget] = useState<number>(80);
    const [sortOrder, setSortOrder] = useState<string | undefined>(undefined);

    // Available CPs for low uptime chart
    const availableCPs = [
        { id: '5038', name: '5038-Club Mahindra Janjehli Resort | Kataru', uptime: 1.47, region: 'Himachal Pradesh', city: 'Kataru' },
        { id: '1208', name: '1208-Kovai bakes | Mathampalayam', uptime: 27.36, region: 'Tamil Nadu', city: 'Mathampalayam' },
        { id: '5021', name: '5021-Club Mahindra Resort | Puducherry', uptime: 28.46, region: 'Puducherry', city: 'Puducherry' },
        { id: '1133', name: '1133-Sree Saravana Bhavan | Sankagiri | BESS', uptime: 35.34, region: 'Tamil Nadu', city: 'Sankagiri' },
        { id: '302', name: '302-Vel Saravana Bhavan | Dindigul', uptime: 39.52, region: 'Tamil Nadu', city: 'Dindigul' },
        { id: '1001', name: '1001-Test Station Alpha | Mumbai', uptime: 15.23, region: 'Maharashtra', city: 'Mumbai' },
        { id: '2002', name: '2002-Test Station Beta | Delhi', uptime: 22.45, region: 'Delhi', city: 'Delhi' },
        { id: '3003', name: '3003-Test Station Gamma | Bangalore', uptime: 18.67, region: 'Karnataka', city: 'Bangalore' },
        { id: '4004', name: '4004-Test Station Delta | Chennai', uptime: 25.89, region: 'Tamil Nadu', city: 'Chennai' },
        { id: '5005', name: '5005-Test Station Epsilon | Kolkata', uptime: 12.34, region: 'West Bengal', city: 'Kolkata' }
    ];

    // Tree data for CP selection
    const cpTreeData = [
        {
            title: 'Himachal Pradesh',
            value: 'HP',
            key: 'HP',
            children: [
                {
                    title: 'Kataru',
                    value: 'HP-Kataru',
                    key: 'HP-Kataru',
                    children: availableCPs.filter(cp => cp.region === 'Himachal Pradesh').map(cp => ({
                        title: `${cp.id} - ${cp.name.split('|')[0].trim()}`,
                        value: cp.id,
                        key: cp.id
                    }))
                }
            ]
        },
        {
            title: 'Tamil Nadu',
            value: 'TN',
            key: 'TN',
            children: [
                {
                    title: 'Mathampalayam',
                    value: 'TN-Mathampalayam',
                    key: 'TN-Mathampalayam',
                    children: availableCPs.filter(cp => cp.city === 'Mathampalayam').map(cp => ({
                        title: `${cp.id} - ${cp.name.split('|')[0].trim()}`,
                        value: cp.id,
                        key: cp.id
                    }))
                },
                {
                    title: 'Puducherry',
                    value: 'TN-Puducherry',
                    key: 'TN-Puducherry',
                    children: availableCPs.filter(cp => cp.city === 'Puducherry').map(cp => ({
                        title: `${cp.id} - ${cp.name.split('|')[0].trim()}`,
                        value: cp.id,
                        key: cp.id
                    }))
                },
                {
                    title: 'Sankagiri',
                    value: 'TN-Sankagiri',
                    key: 'TN-Sankagiri',
                    children: availableCPs.filter(cp => cp.city === 'Sankagiri').map(cp => ({
                        title: `${cp.id} - ${cp.name.split('|')[0].trim()}`,
                        value: cp.id,
                        key: cp.id
                    }))
                },
                {
                    title: 'Dindigul',
                    value: 'TN-Dindigul',
                    key: 'TN-Dindigul',
                    children: availableCPs.filter(cp => cp.city === 'Dindigul').map(cp => ({
                        title: `${cp.id} - ${cp.name.split('|')[0].trim()}`,
                        value: cp.id,
                        key: cp.id
                    }))
                },
                {
                    title: 'Chennai',
                    value: 'TN-Chennai',
                    key: 'TN-Chennai',
                    children: availableCPs.filter(cp => cp.city === 'Chennai').map(cp => ({
                        title: `${cp.id} - ${cp.name.split('|')[0].trim()}`,
                        value: cp.id,
                        key: cp.id
                    }))
                }
            ]
        },
        {
            title: 'Maharashtra',
            value: 'MH',
            key: 'MH',
            children: [
                {
                    title: 'Mumbai',
                    value: 'MH-Mumbai',
                    key: 'MH-Mumbai',
                    children: availableCPs.filter(cp => cp.city === 'Mumbai').map(cp => ({
                        title: `${cp.id} - ${cp.name.split('|')[0].trim()}`,
                        value: cp.id,
                        key: cp.id
                    }))
                }
            ]
        },
        {
            title: 'Delhi',
            value: 'DL',
            key: 'DL',
            children: [
                {
                    title: 'Delhi',
                    value: 'DL-Delhi',
                    key: 'DL-Delhi',
                    children: availableCPs.filter(cp => cp.city === 'Delhi').map(cp => ({
                        title: `${cp.id} - ${cp.name.split('|')[0].trim()}`,
                        value: cp.id,
                        key: cp.id
                    }))
                }
            ]
        },
        {
            title: 'Karnataka',
            value: 'KA',
            key: 'KA',
            children: [
                {
                    title: 'Bangalore',
                    value: 'KA-Bangalore',
                    key: 'KA-Bangalore',
                    children: availableCPs.filter(cp => cp.city === 'Bangalore').map(cp => ({
                        title: `${cp.id} - ${cp.name.split('|')[0].trim()}`,
                        value: cp.id,
                        key: cp.id
                    }))
                }
            ]
        },
        {
            title: 'West Bengal',
            value: 'WB',
            key: 'WB',
            children: [
                {
                    title: 'Kolkata',
                    value: 'WB-Kolkata',
                    key: 'WB-Kolkata',
                    children: availableCPs.filter(cp => cp.city === 'Kolkata').map(cp => ({
                        title: `${cp.id} - ${cp.name.split('|')[0].trim()}`,
                        value: cp.id,
                        key: cp.id
                    }))
                }
            ]
        }
    ];

    // Chart time grain state
    const [timeGrain, setTimeGrain] = useState<string>('daily');

    // Force chart re-render when filters change
    const [chartKey, setChartKey] = useState<number>(0);

    // Mock data for filter options
    const chargerTypes = ['AC', 'DC'];
    const powerRatings = ['7kW', '22kW', '60kW', '120kW', '150kW+'];
    const assignees = ['John Smith', 'Sarah Johnson', 'Mike Wilson', 'Lisa Brown', 'David Lee'];

    // Mock data for Make table
    const makeTableData = [
        { key: '1', make: 'UFC', totalTransactions: 171, positiveStopPercent: 91.23, negativeStopPercent: 8.77 },
        { key: '2', make: 'ABB', totalTransactions: 519, positiveStopPercent: 85.74, negativeStopPercent: 14.26 },
        { key: '3', make: 'Mindra', totalTransactions: 184, positiveStopPercent: 81.52, negativeStopPercent: 18.48 },
        { key: '4', make: 'Exicom', totalTransactions: 1188, positiveStopPercent: 64.9, negativeStopPercent: 35.1 },
        { key: '5', make: 'Kempower', totalTransactions: 52, positiveStopPercent: 86.54, negativeStopPercent: 13.46 },
        { key: '6', make: 'ADORDigatron', totalTransactions: 24, positiveStopPercent: 100, negativeStopPercent: 0 },
        { key: '7', make: 'Chatura Energies', totalTransactions: 22, positiveStopPercent: 100, negativeStopPercent: 0 },
        { key: '8', make: 'BrightBlu', totalTransactions: 9, positiveStopPercent: 100, negativeStopPercent: 0 },
        { key: '9', make: 'Flextron', totalTransactions: 10, positiveStopPercent: 90, negativeStopPercent: 10 },
        { key: '10', make: 'Siemens Masstech', totalTransactions: 18, positiveStopPercent: 66.67, negativeStopPercent: 33.33 },
        { key: '11', make: 'Plugzmart', totalTransactions: 14, positiveStopPercent: 100, negativeStopPercent: 0 },
        { key: '12', make: 'TellusPower', totalTransactions: 65, positiveStopPercent: 64.62, negativeStopPercent: 35.38 },
        { key: '13', make: 'Grand Total', totalTransactions: 2301, positiveStopPercent: 74.62, negativeStopPercent: 25.38, isGrandTotal: true }
    ];

    // Make table columns
    const makeTableColumns = [
        {
            title: 'Make',
            dataIndex: 'make',
            key: 'make',
            sorter: (a: any, b: any) => a.make.localeCompare(b.make),
            render: (text: string, record: any) => (
                <span style={{ 
                    fontWeight: record.isGrandTotal ? 600 : 400,
                    color: record.isGrandTotal ? COLORS.PRIMARY : 'inherit'
                }}>
                    {text}
                </span>
            )
        },
        {
            title: 'Total Transactions',
            dataIndex: 'totalTransactions',
            key: 'totalTransactions',
            sorter: (a: any, b: any) => a.totalTransactions - b.totalTransactions,
            align: 'right' as const,
            render: (text: number, record: any) => (
                <span style={{ 
                    fontWeight: record.isGrandTotal ? 600 : 400,
                    color: record.isGrandTotal ? COLORS.PRIMARY : 'inherit'
                }}>
                    {text.toLocaleString()}
                </span>
            )
        },
        {
            title: 'Positive Stop %',
            dataIndex: 'positiveStopPercent',
            key: 'positiveStopPercent',
            sorter: (a: any, b: any) => a.positiveStopPercent - b.positiveStopPercent,
            align: 'right' as const,
            render: (text: number, record: any) => (
                <span style={{ 
                    fontWeight: record.isGrandTotal ? 600 : 400,
                    color: record.isGrandTotal ? COLORS.PRIMARY : 'inherit'
                }}>
                    {text.toFixed(2)}
                </span>
            )
        },
        {
            title: 'Negative Stop %',
            dataIndex: 'negativeStopPercent',
            key: 'negativeStopPercent',
            sorter: (a: any, b: any) => a.negativeStopPercent - b.negativeStopPercent,
            align: 'right' as const,
            render: (text: number, record: any) => (
                <span style={{ 
                    fontWeight: record.isGrandTotal ? 600 : 400,
                    color: record.isGrandTotal ? COLORS.PRIMARY : 'inherit'
                }}>
                    {text.toFixed(2)}
                </span>
            )
        }
    ];
    const clients = ['Client A', 'Client B', 'Client C', 'Client D', 'Client E'];
    
    // Assets tab filter options
    const cpids = ['CP001', 'CP002', 'CP003', 'CP004', 'CP005', 'CP006', 'CP007', 'CP008'];
    const serialNumbers = ['SN001234', 'SN001235', 'SN001236', 'SN001237', 'SN001238', 'SN001239'];
    const stationNames = ['Downtown Station', 'Mall Plaza', 'Airport Terminal', 'University Campus', 'Hospital Complex', 'Shopping Center'];
    
    // Hierarchical filter data
    const stationCpidOptions = [
        {
            value: 'Downtown Station',
            label: 'Downtown Station',
            children: [
                { value: 'CP001', label: 'CP001' },
                { value: 'CP002', label: 'CP002' },
                { value: 'CP003', label: 'CP003' }
            ]
        },
        {
            value: 'Mall Plaza',
            label: 'Mall Plaza',
            children: [
                { value: 'CP004', label: 'CP004' },
                { value: 'CP005', label: 'CP005' }
            ]
        },
        {
            value: 'Airport Terminal',
            label: 'Airport Terminal',
            children: [
                { value: 'CP006', label: 'CP006' },
                { value: 'CP007', label: 'CP007' },
                { value: 'CP008', label: 'CP008' }
            ]
        },
        {
            value: 'University Campus',
            label: 'University Campus',
            children: [
                { value: 'CP009', label: 'CP009' },
                { value: 'CP010', label: 'CP010' }
            ]
        },
        {
            value: 'Hospital Complex',
            label: 'Hospital Complex',
            children: [
                { value: 'CP011', label: 'CP011' }
            ]
        },
        {
            value: 'Shopping Center',
            label: 'Shopping Center',
            children: [
                { value: 'CP012', label: 'CP012' },
                { value: 'CP013', label: 'CP013' }
            ]
        }
    ];
    
    const makeModelOptions = [
        {
            value: 'ABB',
            label: 'ABB',
            children: [
                { value: 'Terra AC', label: 'Terra AC' },
                { value: 'Terra DC', label: 'Terra DC' },
                { value: 'Terra HP', label: 'Terra HP' }
            ]
        },
        {
            value: 'Tesla',
            label: 'Tesla',
            children: [
                { value: 'Supercharger V3', label: 'Supercharger V3' },
                { value: 'Supercharger V4', label: 'Supercharger V4' },
                { value: 'Destination Charger', label: 'Destination Charger' }
            ]
        },
        {
            value: 'Schneider',
            label: 'Schneider',
            children: [
                { value: 'EVLink AC', label: 'EVLink AC' },
                { value: 'EVLink DC', label: 'EVLink DC' }
            ]
        },
        {
            value: 'Siemens',
            label: 'Siemens',
            children: [
                { value: 'VersiCharge', label: 'VersiCharge' },
                { value: 'SICHARGE', label: 'SICHARGE' }
            ]
        },
        {
            value: 'Delta',
            label: 'Delta',
            children: [
                { value: 'AC Max', label: 'AC Max' },
                { value: 'DC Ultra', label: 'DC Ultra' }
            ]
        }
    ];
    const connectorTypes = ['Type 2', 'CCS', 'CHAdeMO', 'Tesla Supercharger'];
    const makes = ['ABB', 'Tesla', 'Schneider', 'Siemens', 'Delta'];
    const stateNames = ['California', 'Texas', 'New York', 'Florida', 'Illinois', 'Pennsylvania'];

    // Time grain options
    const timeGrainOptions = [
        { value: 'daily', label: 'Daily' },
        { value: 'weekly', label: 'Weekly' },
        { value: 'monthly', label: 'Monthly' },
        { value: 'quarterly', label: 'Quarterly' },
        { value: 'yearly', label: 'Yearly' }
    ];

    // Generate data based on time grain and date range
    const generateTimeData = (grain: string) => {
        // Use date range if available, otherwise use default periods
        let startDate: Date;
        let endDate: Date;

        if (installationDateRange && installationDateRange[0] && installationDateRange[1]) {
            startDate = installationDateRange[0].toDate();
            endDate = installationDateRange[1].toDate();
            console.log('Using date range:', { startDate, endDate, grain });
        } else {
            // Default to last 6 months if no date range selected
            endDate = new Date();
            startDate = new Date();
            startDate.setMonth(startDate.getMonth() - 6);
            console.log('Using default range:', { startDate, endDate, grain });
        }

        const dates: string[] = [];

        switch (grain) {
            case 'daily':
                const currentDay = new Date(startDate);
                while (currentDay <= endDate) {
                    dates.push(currentDay.toLocaleDateString('en-US', { month: 'short', day: 'numeric' }));
                    currentDay.setDate(currentDay.getDate() + 1);
                }
                break;
            case 'weekly':
                // Start from the beginning of the week containing startDate
                const weekStart = new Date(startDate);
                const dayOfWeek = weekStart.getDay();
                weekStart.setDate(weekStart.getDate() - dayOfWeek);

                while (weekStart <= endDate) {
                    dates.push(`Week of ${weekStart.toLocaleDateString('en-US', { month: 'short', day: 'numeric' })}`);
                    weekStart.setDate(weekStart.getDate() + 7);
                }
                break;
            case 'monthly':
                const currentMonth = new Date(startDate.getFullYear(), startDate.getMonth(), 1);
                while (currentMonth <= endDate) {
                    dates.push(currentMonth.toLocaleDateString('en-US', { month: 'short', year: '2-digit' }));
                    currentMonth.setMonth(currentMonth.getMonth() + 1);
                }
                break;
            case 'quarterly':
                const currentQuarter = new Date(startDate.getFullYear(), Math.floor(startDate.getMonth() / 3) * 3, 1);
                while (currentQuarter <= endDate) {
                    const quarter = Math.floor(currentQuarter.getMonth() / 3) + 1;
                    const year = currentQuarter.getFullYear();
                    dates.push(`Q${quarter} ${year}`);
                    currentQuarter.setMonth(currentQuarter.getMonth() + 3);
                }
                break;
            case 'yearly':
                const currentYear = startDate.getFullYear();
                const endYear = endDate.getFullYear();
                for (let year = currentYear; year <= endYear; year++) {
                    dates.push(year.toString());
                }
                break;
            default:
                return ['Jan', 'Feb', 'Mar', 'Apr', 'May', 'Jun'];
        }

        console.log('Generated dates:', dates);
        return dates;
    };

    // Download handlers for each chart
    const handleDownloadChart = (chartTitle: string, format: 'png' | 'pdf' | 'csv' = 'png') => {
        console.log(`Downloading ${chartTitle} as ${format.toUpperCase()}`);
        
        // Get the chart instance by finding the ReactECharts component
        // This is a simplified approach - in a real implementation, you'd need to
        // store chart instances or use refs to access the ECharts instance
        const chartElement = document.querySelector(`[data-chart-title="${chartTitle}"]`);
        
        if (chartElement) {
            // Get the ECharts instance
            const echartsInstance = (window as any).echarts?.getInstanceByDom(chartElement);
            
            if (echartsInstance) {
                if (format === 'png') {
                    // Export as PNG
                    const dataURL = echartsInstance.getDataURL({
                        type: 'png',
                        pixelRatio: 2,
                        backgroundColor: '#fff'
                    });
                    
                    // Create download link
                    const link = document.createElement('a');
                    link.download = `${chartTitle.replace(/[^a-z0-9]/gi, '_').toLowerCase()}.png`;
                    link.href = dataURL;
                    link.click();
                } else if (format === 'pdf') {
                    // Export as PDF (requires additional library like jsPDF)
                    const dataURL = echartsInstance.getDataURL({
                        type: 'png',
                        pixelRatio: 2,
                        backgroundColor: '#fff'
                    });
                    
                    // For PDF export, you would typically use jsPDF library
                    // This is a placeholder - you'd need to install and import jsPDF
                    console.log('PDF export would require jsPDF library');
                    alert('PDF export requires jsPDF library to be installed');
                } else if (format === 'csv') {
                    // Export chart data as CSV
                    const option = echartsInstance.getOption();
                    console.log('CSV export would extract data from:', option);
                    alert('CSV export would extract chart data');
                }
            } else {
                console.warn('ECharts instance not found for chart:', chartTitle);
                alert('Chart not ready for download');
            }
        } else {
            console.warn('Chart element not found:', chartTitle);
            alert('Chart not found');
        }
    };

    // Placeholder ECharts options
    const timeSeriesOptions = (title: string) => ({
        title: { show: false },
        tooltip: { trigger: 'axis' },
        grid: { left: 32, right: 16, top: 16, bottom: 80 },
        xAxis: { type: 'category', data: generateTimeData(timeGrain) },
        yAxis: { 
            type: 'value',
            name: 'Count',
            nameLocation: 'middle',
            nameGap: 50,
            nameTextStyle: {
                color: '#262626',
                fontSize: 12,
                fontWeight: 'bold'
            },
            axisLabel: { show: false }
        },
        series: [
            { name: 'Actual', type: 'line', smooth: true, data: [120, 132, 101, 134, 90, 230] },
            { name: 'Target', type: 'line', smooth: true, data: [110, 120, 115, 130, 125, 140] }
        ],
        legend: { bottom: 20, itemGap: 30, textStyle: { fontSize: 12 } }
    });

    // Delay Analysis Trend - Stacked bar chart
    const delayAnalysisOptions = () => ({
        title: { show: false },
        tooltip: { 
            trigger: 'axis',
            formatter: function(params: any) {
                let result = params[0].name + '<br/>';
                params.forEach((param: any) => {
                    result += param.marker + param.seriesName + ': ' + param.value + ' projects<br/>';
                });
                return result;
            }
        },
        grid: { left: 32, right: 16, top: 16, bottom: 80 },
        xAxis: { 
            type: 'category', 
            data: generateTimeData(timeGrain),
            axisLabel: {
                rotate: 45
            }
        },
        yAxis: { 
            type: 'value',
            name: 'Project Count',
            nameLocation: 'middle',
            nameGap: 50,
            nameTextStyle: {
                color: '#262626',
                fontSize: 12,
                fontWeight: 'bold'
            },
            axisLabel: { show: false }
        },
        legend: { bottom: 20, itemGap: 30, textStyle: { fontSize: 12 } },
        series: [
            {
                name: 'FC0 Count',
                type: 'bar',
                stack: 'completion',
                data: generateTimeData(timeGrain).map(() => Math.floor(Math.random() * 15 + 5)), // 5-20 FC0 projects
                itemStyle: { color: COLORS.SUCCESS }, // Green for FC0
                label: { show: false }
            },
            {
                name: 'Actual Completion',
                type: 'bar',
                stack: 'completion',
                data: generateTimeData(timeGrain).map(() => Math.floor(Math.random() * 20 + 10)), // 10-30 actual completions
                itemStyle: { color: COLORS.PRIMARY }, // Blue for actual completion
                label: { show: false }
            }
        ]
    });

    // Chargers Commissioned - Stacked bar chart with AC/DC categorization
    const chargersCommissionedOptions = () => ({
        tooltip: { 
            trigger: 'axis',
            formatter: function(params: any) {
                let result = params[0].name + '<br/>';
                params.forEach((param: any) => {
                    result += param.marker + param.seriesName + ': ' + param.value + ' chargers<br/>';
                });
                return result;
            }
        },
        grid: { left: 32, right: 16, top: 16, bottom: 80 },
        xAxis: { 
            type: 'category', 
            data: generateTimeData(timeGrain),
            axisLabel: {
                rotate: 45
            }
        },
        yAxis: { 
            type: 'value',
            name: 'Number of Chargers',
            nameLocation: 'middle',
            nameGap: 50,
            nameTextStyle: {
                color: '#262626',
                fontSize: 12,
                fontWeight: 'bold'
            },
            axisLabel: { show: false }
        },
        legend: { bottom: 20, itemGap: 30, textStyle: { fontSize: 12 } },
        series: [
            {
                name: 'AC Chargers',
            type: 'bar', 
                stack: 'chargerType',
                data: generateTimeData(timeGrain).map(() => Math.floor(Math.random() * 25 + 10)), // 10-35 AC chargers
                itemStyle: { color: COLORS.PRIMARY }, // Blue for AC
                label: { show: false }
            },
            {
                name: 'DC Chargers',
                type: 'bar',
                stack: 'chargerType',
                data: generateTimeData(timeGrain).map(() => Math.floor(Math.random() * 20 + 5)), // 5-25 DC chargers
                itemStyle: { color: COLORS.SUCCESS }, // Green for DC
                label: { show: false }
            }
        ]
    });

    const barOptions = (categories: string[], title?: string) => ({
        title: { show: false },
        tooltip: { 
            trigger: 'axis',
            formatter: function(params: any) {
                return params[0].name + '<br/>' + 
                       params[0].marker + 'Projects Completed: ' + params[0].value;
            }
        },
        grid: { left: 32, right: 16, top: 16, bottom: 32 },
        xAxis: { type: 'category', data: generateTimeData(timeGrain) },
        yAxis: { 
            type: 'value',
            name: 'Count',
            nameLocation: 'middle',
            nameGap: 50,
            nameTextStyle: {
                color: '#262626',
                fontSize: 12,
                fontWeight: 'bold'
            },
            axisLabel: { show: false }
        },
        series: [{ 
            name: 'Projects Completed',
            type: 'bar', 
            data: generateTimeData(timeGrain).map(() => Math.floor(Math.random() * 100)),
            itemStyle: { color: COLORS.PRIMARY }
        }]
    });

    const groupedBarOptions = (categories: string[]) => ({
        tooltip: { trigger: 'axis' },
        grid: { left: 32, right: 16, top: 16, bottom: 80 },
        xAxis: { type: 'category', data: generateTimeData(timeGrain) },
        yAxis: { 
            type: 'value',
            name: 'Count',
            nameLocation: 'middle',
            nameGap: 50,
            nameTextStyle: {
                color: '#262626',
                fontSize: 12,
                fontWeight: 'bold'
            },
            axisLabel: { show: false }
        },
        legend: { bottom: 20, itemGap: 30, textStyle: { fontSize: 12 } },
        series: [
            { name: 'New', type: 'bar', data: generateTimeData(timeGrain).map(() => Math.floor(Math.random() * 80 + 20)) },
            { name: 'Completed', type: 'bar', data: generateTimeData(timeGrain).map(() => Math.floor(Math.random() * 80 + 20)) }
        ]
    });

    const stackedBarOptions = (categories: string[], seriesNames: string[]) => ({
        tooltip: { trigger: 'axis' },
        grid: { left: 32, right: 16, top: 16, bottom: 80 },
        xAxis: { type: 'category', data: categories },
        yAxis: { 
            type: 'value',
            name: 'Count',
            nameLocation: 'middle',
            nameGap: 50,
            nameTextStyle: {
                color: '#262626',
                fontSize: 12,
                fontWeight: 'bold'
            },
            axisLabel: { show: false }
        },
        legend: { bottom: 20, itemGap: 30, textStyle: { fontSize: 12 } },
        series: seriesNames.map((s) => ({
            name: s,
            type: 'bar',
            stack: 'total',
            data: categories.map(() => Math.floor(Math.random() * 100))
        }))
    });

    // Projects by Status chart options
    const projectsByStatusOptions = () => ({
        tooltip: { trigger: 'axis' },
        grid: { left: 32, right: 16, top: 16, bottom: 80 },
        xAxis: { 
            type: 'category', 
            data: ['Unassigned', 'Assigned', 'Working', 'Under Review', 'Completed'] 
        },
        yAxis: { 
            type: 'value',
            name: 'Count',
            nameLocation: 'middle',
            nameGap: 50,
            nameTextStyle: {
                color: '#262626',
                fontSize: 12,
                fontWeight: 'bold'
            },
            axisLabel: { show: false }
        },
        legend: { bottom: 20, itemGap: 30, textStyle: { fontSize: 12 } },
        series: [
            {
                name: 'Survey',
                type: 'bar',
                stack: 'stages',
                data: [12, 8, 15, 5, 3],
                itemStyle: { color: COLORS.ERROR }
            },
            {
                name: 'Civil',
                type: 'bar',
                stack: 'stages',
                data: [8, 12, 18, 8, 6],
                itemStyle: { color: COLORS.WARNING }
            },
            {
                name: 'Electrical',
                type: 'bar',
                stack: 'stages',
                data: [5, 15, 22, 12, 10],
                itemStyle: { color: COLORS.PRIMARY }
            },
            {
                name: 'Commissioning',
                type: 'bar',
                stack: 'stages',
                data: [3, 8, 12, 15, 18],
                itemStyle: { color: COLORS.SUCCESS }
            }
        ]
    });

    // Horizontal bar chart for cycle time per stage
    const cycleTimeOptions = (categories: string[]) => ({
        tooltip: {
            trigger: 'axis',
            formatter: '{b}: {c} days'
        },
        grid: { left: 32, right: 16, top: 16, bottom: 80 },
        xAxis: {
            type: 'value',
            name: 'Days',
            nameLocation: 'middle',
            nameGap: 30
        },
        yAxis: {
            type: 'category',
            data: categories,
            axisLabel: {
                interval: 0,
                formatter: (value: string) => value.length > 10 ? value.substring(0, 10) + '...' : value
            }
        },
        series: [{
            name: 'Average Cycle Time',
            type: 'bar',
            data: categories.map(() => Math.floor(Math.random() * 15 + 5)), // 5-20 days
            itemStyle: {
                color: COLORS.PRIMARY // Single blue color for all bars
            },
            label: { show: false }
        }]
    });

    const donutOptions = (name: string, segments: { name: string; value: number; itemStyle?: { color: string } }[]) => ({
        tooltip: { trigger: 'item' },
        legend: { bottom: 20, itemGap: 30, textStyle: { fontSize: 12 } },
        series: [
            {
                name,
                type: 'pie',
                radius: ['50%', '70%'],
                center: ['50%', '40%'],
                avoidLabelOverlap: false,
                itemStyle: { borderRadius: 6, borderColor: '#fff', borderWidth: 2 },
                label: { show: false },
                emphasis: { label: { show: true, fontSize: 14, fontWeight: 'bold' } },
                labelLine: { show: false },
                data: segments
            }
        ]
    });

    const stackedColumnOptions = (categories: string[], seriesNames: string[]) => ({
        tooltip: { trigger: 'axis' },
        grid: { left: 32, right: 16, top: 16, bottom: 80 },
        xAxis: { type: 'category', data: generateTimeData(timeGrain) },
        yAxis: { 
            type: 'value',
            name: 'Count',
            nameLocation: 'middle',
            nameGap: 50,
            nameTextStyle: {
                color: '#262626',
                fontSize: 12,
                fontWeight: 'bold'
            },
            axisLabel: { show: false }
        },
        legend: { bottom: 20, itemGap: 30, textStyle: { fontSize: 12 } },
        series: seriesNames.map((s) => ({
            name: s,
            type: 'bar',
            stack: 'mix',
            data: generateTimeData(timeGrain).map(() => Math.floor(Math.random() * 100))
        }))
    });


    // Jobs Completed per Day per Technician
    const technicianProductivityOptions = () => ({
        tooltip: { 
            trigger: 'axis',
            formatter: function(params: any) {
                return params[0].name + '<br/>' + 
                       params[0].marker + 'Jobs Completed: ' + params[0].value + ' per day';
            }
        },
        grid: { left: 32, right: 16, top: 16, bottom: 80 },
        xAxis: {
            type: 'category',
            data: ['John Smith', 'Sarah Johnson', 'Mike Wilson', 'Lisa Brown', 'David Lee', 'Emma Davis'],
            axisLabel: { 
                rotate: 45,
                interval: 0
            }
        },
        yAxis: { 
            type: 'value', 
            name: 'Jobs per Day',
            nameLocation: 'middle',
            nameGap: 50,
            nameTextStyle: {
                color: '#262626',
                fontSize: 12,
                fontWeight: 'bold'
            },
            axisLabel: { show: false }
        },
        legend: { show: false },
        series: [{
            name: 'Jobs Completed per Day',
            type: 'bar',
            data: [3.2, 4.1, 2.8, 3.9, 3.5, 4.3],
            itemStyle: { color: COLORS.PRIMARY },
            label: { show: false }
        }]
    });

    // Funnel chart options for project pipeline
    const funnelOptions = () => {
        // Generate data based on current filters
        let totalProjects = 150; // Base number of projects

        // Adjust based on date range
        if (installationDateRange && installationDateRange[0] && installationDateRange[1]) {
            const daysDiff = Math.ceil((installationDateRange[1].toDate().getTime() - installationDateRange[0].toDate().getTime()) / (1000 * 60 * 60 * 24));
            totalProjects = Math.max(50, Math.min(300, Math.floor(daysDiff * 2))); // Scale based on date range
        }

        // Adjust based on other filters
        let filterMultiplier = 1;
        if (installationChargerType) filterMultiplier *= 0.8; // Fewer projects when filtering by type
        if (installationAssignee) filterMultiplier *= 0.6; // Much fewer when filtering by assignee
        if (installationClient) filterMultiplier *= 0.7; // Fewer when filtering by client

        const adjustedTotal = Math.floor(totalProjects * filterMultiplier);

        const drafts = Math.floor(adjustedTotal * 0.3);
        const inProgress = Math.floor(adjustedTotal * 0.5);
        const completed = Math.floor(adjustedTotal * 0.2);

        return {
            title: { show: false },
            tooltip: {
                trigger: 'item',
                formatter: '{a} <br/>{b}: {c} ({d}%)'
            },
            legend: { bottom: 20, itemGap: 30, textStyle: { fontSize: 12 } },
            series: [{
                name: 'Project Pipeline',
                type: 'funnel',
                left: '10%',
                top: 60,
                bottom: 60,
                width: '80%',
                min: 0,
                max: adjustedTotal,
                minSize: '0%',
                maxSize: '100%',
                sort: 'none',
                gap: 2,
                label: {
                    show: true,
                    position: 'inside',
                    formatter: '{b}: {c}',
                    fontSize: 12
                },
                labelLine: {
                    length: 10,
                    lineStyle: {
                        width: 1,
                        type: 'solid'
                    }
                },
                itemStyle: {
                    borderColor: '#fff',
                    borderWidth: 1
                },
                emphasis: {
                    label: {
                        fontSize: 14
                    }
                },
                data: [
                    { value: drafts, name: 'Drafts', itemStyle: { color: COLORS.ERROR } },
                    { value: inProgress, name: 'In-Progress', itemStyle: { color: COLORS.WARNING } },
                    { value: completed, name: 'Completed', itemStyle: { color: COLORS.SUCCESS } }
                ]
            }]
        };
    };

    // Service & Maintenance Dashboard Chart Options
    const serviceStatusOptions = () => {
        // Define specific colors for each status to match Status Over Time chart
        const statusColors = [
            '#5470c6', // Unassigned
            '#91cc75', // Assigned
            '#fac858', // Accepted
            '#ee6666', // En-route
            '#73c0de', // Working
            '#3ba272', // Forwarded
            '#fc8452', // In-review
            '#9a60b4', // Completed in-review
            '#ea7ccc'  // Completed
        ];
        
        return {
        tooltip: { trigger: 'item' },
        grid: { left: 16, right: 16, top: 16, bottom: 100 },
        legend: { bottom: 20, itemGap: 20, textStyle: { fontSize: 11 } },
            color: statusColors, // Set the color palette
        series: [{
            name: 'Work Status',
            type: 'pie',
            radius: ['40%', '70%'],
            center: ['50%', '35%'],
            avoidLabelOverlap: false,
            itemStyle: { borderRadius: 6, borderColor: '#fff', borderWidth: 2 },
            label: { show: false },
            emphasis: { label: { show: true, fontSize: 14, fontWeight: 'bold' } },
            data: [
                    { value: 12, name: 'Unassigned' },
                    { value: 18, name: 'Assigned' },
                    { value: 15, name: 'Accepted' },
                    { value: 22, name: 'En-route' },
                    { value: 28, name: 'Working' },
                    { value: 8, name: 'Forwarded' },
                    { value: 12, name: 'In-review' },
                    { value: 10, name: 'Completed in-review' },
                    { value: 35, name: 'Completed' }
                ]
            }]
        };
    };

    const serviceStatusTimeOptions = () => {
        // Use the same color palette as Work Status Distribution
        const statusColors = [
            '#5470c6', // Unassigned (blue)
            '#91cc75', // Assigned (green)
            '#fac858', // Accepted (yellow)
            '#ee6666', // En-route (red)
            '#73c0de', // Working (cyan)
            '#3ba272', // Forwarded (teal)
            '#fc8452', // In-review (orange)
            '#9a60b4', // Completed in-review (purple)
            '#ea7ccc'  // Completed (pink)
        ];
        
        return {
        tooltip: { trigger: 'axis' },
        grid: { left: 32, right: 16, top: 16, bottom: 100 },
        xAxis: { type: 'category', data: generateTimeData(timeGrain) },
            yAxis: { 
                type: 'value',
                name: 'Count',
                nameLocation: 'middle',
                nameGap: 50,
                nameTextStyle: {
                    color: '#262626',
                    fontSize: 12,
                    fontWeight: 'bold'
                },
                axisLabel: { show: false }
            },
        legend: { bottom: 20, itemGap: 20, textStyle: { fontSize: 11 } },
            color: statusColors, // Set the color palette
        series: [
            { name: 'Unassigned', type: 'line', stack: 'status', areaStyle: {}, data: generateTimeData(timeGrain).map(() => Math.floor(Math.random() * 8 + 5)) },
            { name: 'Assigned', type: 'line', stack: 'status', areaStyle: {}, data: generateTimeData(timeGrain).map(() => Math.floor(Math.random() * 12 + 8)) },
            { name: 'Accepted', type: 'line', stack: 'status', areaStyle: {}, data: generateTimeData(timeGrain).map(() => Math.floor(Math.random() * 10 + 6)) },
            { name: 'En-route', type: 'line', stack: 'status', areaStyle: {}, data: generateTimeData(timeGrain).map(() => Math.floor(Math.random() * 15 + 10)) },
            { name: 'Working', type: 'line', stack: 'status', areaStyle: {}, data: generateTimeData(timeGrain).map(() => Math.floor(Math.random() * 18 + 12)) },
            { name: 'Forwarded', type: 'line', stack: 'status', areaStyle: {}, data: generateTimeData(timeGrain).map(() => Math.floor(Math.random() * 6 + 3)) },
            { name: 'In-review', type: 'line', stack: 'status', areaStyle: {}, data: generateTimeData(timeGrain).map(() => Math.floor(Math.random() * 8 + 5)) },
            { name: 'Completed in-review', type: 'line', stack: 'status', areaStyle: {}, data: generateTimeData(timeGrain).map(() => Math.floor(Math.random() * 7 + 4)) },
            { name: 'Completed', type: 'line', stack: 'status', areaStyle: {}, data: generateTimeData(timeGrain).map(() => Math.floor(Math.random() * 25 + 15)) }
        ]
        };
    };


    const jobDurationOptions = () => ({
        tooltip: { 
            trigger: 'axis',
            formatter: function(params: any) {
                let result = params[0].name + '<br/>';
                params.forEach((param: any) => {
                    result += param.marker + param.seriesName + ': ' + param.value + 'h<br/>';
                });
                return result;
            }
        },
        grid: { left: 32, right: 16, top: 16, bottom: 80 },
        xAxis: { type: 'category', data: ['Installation', 'Maintenance', 'Repair'] },
        yAxis: { 
            type: 'value', 
            name: 'Hours',
            nameLocation: 'middle',
            nameGap: 50,
            nameTextStyle: {
                color: '#262626',
                fontSize: 12,
                fontWeight: 'bold'
            },
            axisLabel: { show: false }
        },
        legend: { 
            show: true,
            bottom: 20, 
            itemGap: 30, 
            textStyle: { fontSize: 12 },
            data: ['AC Chargers', 'DC Chargers']
        },
        series: [
            {
                name: 'AC Chargers',
                type: 'bar',
                stack: 'duration',
                data: [3.2, 1.8, 2.5],
                itemStyle: { color: COLORS.PRIMARY },
            label: { show: false }
            },
            {
                name: 'DC Chargers',
                type: 'bar',
                stack: 'duration',
                data: [1.3, 0.4, 1.3],
                itemStyle: { color: COLORS.SUCCESS },
            label: { show: false }
            }
        ]
    });

    const firstTimeFixOptions = () => ({
        tooltip: { trigger: 'item' },
        grid: { left: 16, right: 16, top: 16, bottom: 100 },
        legend: { bottom: 20, itemGap: 20, textStyle: { fontSize: 11 } },
        series: [{
            name: 'Fix Rate',
            type: 'pie',
            radius: ['40%', '70%'],
            center: ['50%', '35%'],
            avoidLabelOverlap: false,
            itemStyle: { borderRadius: 6, borderColor: '#fff', borderWidth: 2 },
            label: { show: false },
            emphasis: { label: { show: true, fontSize: 14, fontWeight: 'bold' } },
            data: [
                { value: 78, name: 'First-Time Fix', itemStyle: { color: COLORS.SUCCESS } },
                { value: 22, name: 'Requires Revisit', itemStyle: { color: COLORS.ERROR } }
            ]
        }]
    });

    const slaComplianceOptions = () => ({
        tooltip: { trigger: 'item' },
        grid: { left: 16, right: 16, top: 16, bottom: 100 },
        legend: { bottom: 20, itemGap: 20, textStyle: { fontSize: 11 } },
        series: [{
            name: 'SLA Compliance',
            type: 'pie',
            radius: ['40%', '70%'],
            center: ['50%', '35%'],
            avoidLabelOverlap: false,
            itemStyle: { borderRadius: 6, borderColor: '#fff', borderWidth: 2 },
            label: { show: false },
            emphasis: { label: { show: true, fontSize: 14, fontWeight: 'bold' } },
            data: [
                { value: 85, name: 'Within SLA', itemStyle: { color: COLORS.SUCCESS } },
                { value: 15, name: 'SLA Breached', itemStyle: { color: COLORS.ERROR } }
            ]
        }]
    });

    const slaActualsOptions = () => ({
        tooltip: { trigger: 'axis' },
        grid: { left: 32, right: 16, top: 16, bottom: 100 },
        xAxis: { type: 'category', data: generateTimeData(timeGrain) },
        yAxis: { 
            type: 'value', 
            name: 'Hours',
            nameLocation: 'middle',
            nameGap: 50,
            nameTextStyle: {
                color: '#262626',
                fontSize: 12,
                fontWeight: 'bold'
            },
            axisLabel: { show: false }
        },
        legend: { bottom: 20, itemGap: 20, textStyle: { fontSize: 11 } },
        series: [
            {
                name: 'SLA Target',
                type: 'line',
                smooth: true,
                data: generateTimeData(timeGrain).map(() => 4), // 4 hour SLA
                lineStyle: { color: COLORS.ERROR, type: 'dashed' }
            },
            {
                name: 'Actual Completion',
                type: 'line',
                smooth: true,
                data: generateTimeData(timeGrain).map(() => Math.floor(Math.random() * 3 + 2)) // 2-5 hours
            }
        ]
    });

    // Assets Dashboard Chart Options
    const uptimeOptions = () => {
        // Define data based on X-axis view
        let allData: number[];
        let allLabels: string[];
        
        if (uptimeXAxisView === 'time') {
            // Trend over time data
            allData = [88, 92, 85, 94, 89, 91, 87, 95, 90, 93];
            allLabels = generateTimeData(timeGrain);
        } else if (uptimeXAxisView === 'make') {
            // Make-based data
            allData = [89.2, 92.5, 87.8, 91.3, 88.7];
            allLabels = ['ABB', 'Tesla', 'Schneider', 'Siemens', 'Delta'];
        } else {
            // CPID-based data (default)
            allData = [42.4, 42.9, 43.3, 43.7, 44.0, 44.6, 45.02, 13.29];
            allLabels = [
                'CP001-ABB-7kW', 'CP002-Tesla-22kW', 'CP003-ABB-60kW', 'CP004-Tesla-120kW', 
                'CP005-ABB-150kW', 'CP006-Tesla-7kW', 'CP007-ABB-22kW', 'CP008-Tesla-60kW'
            ];
        }
        
        let filteredData = allData;
        let filteredLabels = allLabels;
        
        if (minUptime !== undefined || maxUptime !== undefined) {
            const filtered = allData.map((value, index) => ({ value, label: allLabels[index], index }))
                .filter(item => {
                    const meetsMin = minUptime === undefined || item.value >= minUptime;
                    const meetsMax = maxUptime === undefined || item.value <= maxUptime;
                    return meetsMin && meetsMax;
                });
            
            filteredData = filtered.map(item => item.value);
            filteredLabels = filtered.map(item => item.label);
        }
        
        return {
        tooltip: { 
            trigger: 'item',
            backgroundColor: '#2c2c2c',
            borderColor: '#2c2c2c',
            textStyle: {
                color: '#ffffff',
                fontSize: 12
            },
            formatter: function(params: any) {
                const cpid = params.name;
                const uptimePercentage = params.value;
                
                // Mock data for additional metrics
                const totalUptimeHours = (uptimePercentage / 100) * 744; // Assuming 31 days * 24 hours
                const connectorCount = 1;
                const numDays = 31;
                const totalPossibleHours = 744;
                
                return `
                    <div style="color: #ffffff; font-size: 12px;">
                        <div style="font-weight: bold; margin-bottom: 8px; color: #ffffff;">
                            ${cpid} | Sample Station Name
                        </div>
                        <div style="display: flex; justify-content: space-between; margin-bottom: 4px;">
                            <span style="color: #ffffff;">uptime_percentage:</span>
                            <span style="font-weight: bold; color: #ffffff;">${uptimePercentage.toFixed(2)}</span>
                        </div>
                        <div style="display: flex; justify-content: space-between; margin-bottom: 4px;">
                            <span style="color: #ffffff;">total_uptime_hours:</span>
                            <span style="font-weight: bold; color: #ffffff;">${totalUptimeHours.toFixed(1)}</span>
                        </div>
                        <div style="display: flex; justify-content: space-between; margin-bottom: 4px;">
                            <span style="color: #ffffff;">connector_count:</span>
                            <span style="font-weight: bold; color: #ffffff;">${connectorCount}</span>
                        </div>
                        <div style="display: flex; justify-content: space-between; margin-bottom: 4px;">
                            <span style="color: #ffffff;">num_days:</span>
                            <span style="font-weight: bold; color: #ffffff;">${numDays}</span>
                        </div>
                        <div style="display: flex; justify-content: space-between;">
                            <span style="color: #ffffff;">total_possible_hours:</span>
                            <span style="font-weight: bold; color: #ffffff;">${totalPossibleHours}</span>
                        </div>
                    </div>
                `;
            }
        },
        grid: { left: 32, right: 16, top: 16, bottom: 100 },
        xAxis: { 
            type: 'category', 
            data: filteredLabels,
            name: uptimeXAxisView === 'time' ? 'Time' : uptimeXAxisView === 'make' ? 'Make' : 'Charge Point ID',
            nameLocation: 'middle',
            nameGap: 50,
            axisLabel: { 
                rotate: uptimeXAxisView === 'cpid' ? 45 : 0,
                interval: 0
            }
        },
        yAxis: { 
            type: 'value', 
            name: 'Uptime Percentage (%)',
            nameLocation: 'middle',
            nameGap: 50,
            nameTextStyle: {
                color: '#262626',
                fontSize: 12,
                fontWeight: 'bold'
            },
            min: 0, 
            max: 100,
            axisLabel: { show: false }
        },
        legend: { 
            bottom: 20, 
            itemGap: 20, 
            textStyle: { fontSize: 11 } 
        },
        series: [
            { 
                name: 'Uptime %', 
                type: 'bar', 
                data: filteredData,
                itemStyle: { color: COLORS.PRIMARY },
                label: { show: false }
            },
            { 
                name: `Target (${uptimeTarget}%)`, 
                type: 'line', 
                data: filteredData.map(() => uptimeTarget), 
                lineStyle: { color: COLORS.ERROR, type: 'dashed' },
                symbol: 'none'
            }
        ]
        };
    };

    const sessionsOptions = () => {
        // Define data based on X-axis view
        let allLabels: string[];
        let allNegativeStopData: number[];
        let allPositiveStopWithIssuesData: number[];
        let allPositiveStopWithoutIssuesData: number[];
        
        if (sessionsXAxisView === 'serial') {
            // Serial number-based data
            allLabels = ['SN001234', 'SN001235', 'SN001236', 'SN001237', 'SN001238', 'SN001239'];
            allNegativeStopData = [120, 135, 110, 145, 130, 125];
            allPositiveStopWithIssuesData = [8, 12, 6, 15, 10, 9];
            allPositiveStopWithoutIssuesData = [25, 30, 22, 35, 28, 26];
        } else if (sessionsXAxisView === 'make') {
            // Make-based data
            allLabels = ['ABB', 'Tesla', 'Schneider', 'Siemens', 'Delta'];
            allNegativeStopData = [150, 140, 160, 145, 155];
            allPositiveStopWithIssuesData = [12, 10, 15, 11, 13];
            allPositiveStopWithoutIssuesData = [30, 28, 35, 29, 32];
        } else {
            // Time trend data (default)
            allLabels = generateTimeData(timeGrain);
            allNegativeStopData = allLabels.map(() => Math.floor(Math.random() * 50 + 100));
            allPositiveStopWithIssuesData = allLabels.map(() => Math.floor(Math.random() * 15 + 5));
            allPositiveStopWithoutIssuesData = allLabels.map(() => Math.floor(Math.random() * 30 + 20));
        }
        
        // Apply SOC filtering if specified
        let filteredLabels = allLabels;
        let filteredNegativeStopData = allNegativeStopData;
        let filteredPositiveStopWithIssuesData = allPositiveStopWithIssuesData;
        let filteredPositiveStopWithoutIssuesData = allPositiveStopWithoutIssuesData;
        
        if (minSoc !== undefined || maxSoc !== undefined) {
            const filtered = allLabels.map((label, index) => ({
                label,
                negativeStop: allNegativeStopData[index],
                positiveStopWithIssues: allPositiveStopWithIssuesData[index],
                positiveStopWithoutIssues: allPositiveStopWithoutIssuesData[index],
                index
            })).filter(item => {
                // Mock SOC values for filtering (0-100%)
                const mockSoc = Math.floor(Math.random() * 100);
                const meetsMin = minSoc === undefined || mockSoc >= minSoc;
                const meetsMax = maxSoc === undefined || mockSoc <= maxSoc;
                return meetsMin && meetsMax;
            });
            
            filteredLabels = filtered.map(item => item.label);
            filteredNegativeStopData = filtered.map(item => item.negativeStop);
            filteredPositiveStopWithIssuesData = filtered.map(item => item.positiveStopWithIssues);
            filteredPositiveStopWithoutIssuesData = filtered.map(item => item.positiveStopWithoutIssues);
        }
        
        return {
            tooltip: { 
                trigger: 'axis',
                formatter: function(params: any) {
                    let result = params[0].name + '<br/>';
                    params.forEach((param: any) => {
                        result += param.marker + param.seriesName + ': ' + param.value + '<br/>';
                    });
                    return result;
                }
            },
        grid: { left: 32, right: 16, top: 16, bottom: 100 },
            xAxis: { 
                type: 'category', 
                data: filteredLabels,
                name: sessionsXAxisView === 'time' ? 'Time' : sessionsXAxisView === 'serial' ? 'Serial Number' : 'Make',
                nameLocation: 'middle',
                nameGap: 50,
                axisLabel: { 
                    rotate: sessionsXAxisView === 'serial' ? 45 : 0,
                    interval: 0
                }
            },
            yAxis: { 
                type: 'value', 
                name: 'Transaction Count',
                nameLocation: 'middle',
                nameGap: 30
            },
            legend: { 
                bottom: 20, 
                itemGap: 20, 
                textStyle: { fontSize: 11 } 
            },
        series: [
                { 
                    name: 'Negative Stop', 
                    type: 'bar', 
                    stack: 'sessions', 
                    data: filteredNegativeStopData,
                    itemStyle: { color: COLORS.SUCCESS }
                },
                { 
                    name: 'Positive Stop with Issues', 
                    type: 'bar', 
                    stack: 'sessions', 
                    data: filteredPositiveStopWithIssuesData,
                    itemStyle: { color: COLORS.WARNING }
                },
                { 
                    name: 'Positive Stop without Issues', 
                    type: 'bar', 
                    stack: 'sessions', 
                    data: filteredPositiveStopWithoutIssuesData,
                    itemStyle: { color: COLORS.PRIMARY }
                }
            ]
        };
    };

    const mtbfOptions = () => ({
        tooltip: { trigger: 'axis' },
        grid: { left: 32, right: 16, top: 16, bottom: 80 },
        xAxis: {
            type: 'category',
            data: ['Charger-001', 'Charger-002', 'Charger-003', 'Charger-004', 'Charger-005'],
            axisLabel: { rotate: 45 }
        },
        yAxis: { 
            type: 'value', 
            name: 'Hours',
            nameLocation: 'middle',
            nameGap: 50,
            nameTextStyle: {
                color: '#262626',
                fontSize: 12,
                fontWeight: 'bold'
            },
            axisLabel: { show: false }
        },
        legend: { 
            bottom: 20, 
            itemGap: 20, 
            textStyle: { fontSize: 11 } 
        },
        series: [
            {
            name: 'MTBF (Hours)',
            type: 'bar',
                data: [1200, 950, 1500, 880, 1350],
                itemStyle: { color: COLORS.PRIMARY },
            label: { show: false }
            },
            {
                name: `Target (${mtbfTarget}h)`,
                type: 'line',
                data: [mtbfTarget, mtbfTarget, mtbfTarget, mtbfTarget, mtbfTarget],
                lineStyle: { color: COLORS.ERROR, type: 'dashed' },
                symbol: 'none'
            }
        ]
    });

    const mttrOptions = () => ({
        tooltip: { trigger: 'axis' },
        grid: { left: 32, right: 16, top: 16, bottom: 100 },
        xAxis: { 
            type: 'category', 
            data: generateTimeData(timeGrain),
            name: 'Time',
            nameLocation: 'middle',
            nameGap: 30
        },
        yAxis: { 
            type: 'value', 
            name: 'Hours',
            nameLocation: 'middle',
            nameGap: 50,
            nameTextStyle: {
                color: '#262626',
                fontSize: 12,
                fontWeight: 'bold'
            },
            axisLabel: { show: false }
        },
        legend: { 
            bottom: 20, 
            itemGap: 20, 
            textStyle: { fontSize: 11 } 
        },
        series: [
            { 
                name: 'MTTR (Hours)', 
                type: 'bar', 
                data: generateTimeData(timeGrain).map(() => Math.floor(Math.random() * 4 + 2)),
                itemStyle: { color: COLORS.SUCCESS }
            },
            { 
                name: `Target (${mttrTarget}h)`, 
                type: 'line', 
                data: generateTimeData(timeGrain).map(() => mttrTarget), 
                lineStyle: { color: COLORS.ERROR, type: 'dashed' },
                symbol: 'none'
            }
        ]
    });


    const capacityOptions = () => ({
        tooltip: { trigger: 'axis' },
        grid: { left: 32, right: 16, top: 16, bottom: 100 },
        xAxis: { type: 'category', data: generateTimeData(timeGrain) },
        yAxis: { 
            type: 'value', 
            name: 'kW', 
            nameLocation: 'middle', 
            nameGap: 50,
            nameTextStyle: {
                color: '#262626',
                fontSize: 12,
                fontWeight: 'bold'
            },
            axisLabel: { show: false }
        },
        legend: { bottom: 20, itemGap: 20, textStyle: { fontSize: 11 } },
        series: [
            { name: 'Actual Peak (kW)', type: 'scatter', data: generateTimeData(timeGrain).map(() => Math.floor(Math.random() * 20 + 80)) },
            { name: 'Rated Capacity (120kW)', type: 'line', data: generateTimeData(timeGrain).map(() => 120), lineStyle: { color: COLORS.ERROR, type: 'dashed' } }
        ]
    });

    const overduePreventiveMaintenanceOptions = () => {
        // Filter data based on charger type
        let overdueCount = 12;
        let onScheduleCount = 88;
        
        if (serviceChargerType === 'ac') {
            overdueCount = 8;
            onScheduleCount = 65;
        } else if (serviceChargerType === 'dc') {
            overdueCount = 4;
            onScheduleCount = 23;
        }
        
        return {
        tooltip: { trigger: 'item' },
        grid: { left: 16, right: 16, top: 16, bottom: 100 },
        legend: { bottom: 20, itemGap: 20, textStyle: { fontSize: 11 } },
        series: [{
                name: 'Preventive Maintenance Status',
            type: 'pie',
            radius: ['40%', '70%'],
            center: ['50%', '35%'],
            avoidLabelOverlap: false,
            itemStyle: { borderRadius: 6, borderColor: '#fff', borderWidth: 2 },
            label: { show: false },
            emphasis: { label: { show: true, fontSize: 14, fontWeight: 'bold' } },
            data: [
                    { value: overdueCount, name: 'Overdue', itemStyle: { color: COLORS.ERROR } },
                    { value: onScheduleCount, name: 'On Schedule', itemStyle: { color: COLORS.SUCCESS } }
            ]
        }]
        };
    };

    const maintenanceComplianceOptions = () => ({
        tooltip: { trigger: 'axis' },
        grid: { left: 32, right: 16, top: 16, bottom: 100 },
        xAxis: { type: 'category', data: generateTimeData(timeGrain) },
        yAxis: { 
            type: 'value', 
            name: 'Compliance %', 
            min: 0, 
            max: 100, 
            nameLocation: 'middle', 
            nameGap: 50,
            nameTextStyle: {
                color: '#262626',
                fontSize: 12,
                fontWeight: 'bold'
            },
            axisLabel: { show: false }
        },
        legend: { bottom: 20, itemGap: 20, textStyle: { fontSize: 11 } },
        series: [
            { name: 'Compliance %', type: 'line', smooth: true, data: generateTimeData(timeGrain).map(() => Math.floor(Math.random() * 15 + 85)) },
            { name: 'Target (95%)', type: 'line', data: generateTimeData(timeGrain).map(() => 95), lineStyle: { color: COLORS.ERROR, type: 'dashed' } }
        ]
    });

    const allErrorEventsOptions = () => ({
        tooltip: { 
            trigger: 'axis',
            formatter: function(params: any) {
                let result = params[0].name + '<br/>';
                params.forEach((param: any) => {
                    result += param.marker + param.seriesName + ': ' + param.value + '<br/>';
                });
                return result;
            }
        },
        grid: { left: 32, right: 16, top: 16, bottom: 80 },
        xAxis: {
            type: 'category',
            data: ['Aug 26, 2025', 'Aug 27, 2025', 'Aug 28, 2025', 'Aug 29, 2025'],
            axisLabel: { rotate: 45 }
        },
        yAxis: { 
            type: 'value', 
            name: 'Event Count',
            nameLocation: 'middle',
            nameGap: 50,
            nameTextStyle: {
                color: '#262626',
                fontSize: 12,
                fontWeight: 'bold'
            },
            axisLabel: { show: false }
        },
        legend: { 
            bottom: 20, 
            itemGap: 20, 
            textStyle: { fontSize: 11 } 
        },
        series: [
            {
                name: 'SessionFailure',
                type: 'bar',
                stack: 'errors',
                data: [590, 10023, 2033, 38],
                itemStyle: { color: COLORS.WARNING }
            },
            {
                name: 'ChargerLoggedError',
                type: 'bar',
                stack: 'errors',
                data: [5, 15, 8, 2],
                itemStyle: { color: COLORS.PRIMARY }
            },
            {
                name: 'NonStarterSessionWithErrorCode',
                type: 'bar',
                stack: 'errors',
                data: [0, 0, 0, 0],
                itemStyle: { color: COLORS.ERROR }
            }
        ]
    });

    const networkChargerPerformanceOptions = () => {
        // Use global X-axis perspective to determine data
        let xAxisData: string[];
        let xAxisName: string;
        
        if (xAxisPerspective === 'month') {
            // Default: Show OEM data
            xAxisData = ['UFC', 'ABB', 'Mindra', 'Exicom', 'Kempower', 'ADORDigatron', 'Chatura Energies', 'BrightBlu', 'Flextron', 'Siemens Masstech', 'Plugzmart', 'TellusPower', 'Amara Raja', 'Delta'];
            xAxisName = 'OEM';
        } else if (xAxisPerspective === 'quarter') {
            // Show quarterly data
            xAxisData = ['Q1 2024', 'Q2 2024', 'Q3 2024', 'Q4 2024'];
            xAxisName = 'Quarter';
        } else {
            // Show yearly data
            xAxisData = ['2022', '2023', '2024'];
            xAxisName = 'Year';
        }
        
        return {
        tooltip: { 
            trigger: 'axis',
                backgroundColor: '#2c2c2c',
                borderColor: '#2c2c2c',
                textStyle: {
                    color: '#ffffff',
                    fontSize: 12
                },
            formatter: function(params: any) {
                    const category = params[0].name;
                    let result = `
                        <div style="color: #ffffff; font-size: 12px;">
                            <div style="font-weight: bold; margin-bottom: 8px; color: #ffffff;">
                                ${category} - Network Performance
                            </div>
                    `;
                    
                params.forEach((param: any) => {
                        const value = param.value;
                        const seriesName = param.seriesName;
                        const color = param.color;
                        
                        result += `
                            <div style="display: flex; justify-content: space-between; margin-bottom: 4px;">
                                <span style="color: #ffffff;">${seriesName}:</span>
                                <span style="font-weight: bold; color: ${color};">${value}%</span>
                            </div>
                        `;
                    });
                    
                    // Add total transactions calculation
                    const totalTransactions = params.reduce((sum: number, param: any) => sum + param.value, 0);
                    result += `
                            <div style="border-top: 1px solid #444; margin-top: 8px; padding-top: 8px;">
                                <div style="display: flex; justify-content: space-between; margin-bottom: 4px;">
                                    <span style="color: #ffffff;">Total Performance:</span>
                                    <span style="font-weight: bold; color: #ffffff;">${totalTransactions.toFixed(1)}%</span>
                                </div>
                                <div style="display: flex; justify-content: space-between;">
                                    <span style="color: #ffffff;">Status:</span>
                                    <span style="font-weight: bold; color: ${totalTransactions >= 80 ? '#52c41a' : totalTransactions >= 60 ? '#faad14' : '#ff4d4f'};">${totalTransactions >= 80 ? 'Good' : totalTransactions >= 60 ? 'Fair' : 'Poor'}</span>
                                </div>
                            </div>
                        </div>
                    `;
                    
                return result;
            }
        },
        grid: { left: 32, right: 16, top: 16, bottom: 100 },
        xAxis: {
            type: 'category',
                data: xAxisData,
                name: xAxisName,
            nameLocation: 'middle',
                nameGap: 50,
            axisLabel: { 
                    rotate: xAxisPerspective === 'month' ? 45 : 0,
                interval: 0
            }
        },
        yAxis: { 
            type: 'value', 
            name: 'Transaction Count',
            nameLocation: 'middle',
                nameGap: 50,
                nameTextStyle: {
                    color: '#262626',
                    fontSize: 12,
                    fontWeight: 'bold'
                },
            min: 0,
            max: 100,
                axisLabel: { show: false }
        },
        legend: { 
            bottom: 20, 
            itemGap: 20, 
            textStyle: { fontSize: 11 } 
        },
        series: [
            {
                name: 'Positive Stop %',
                type: 'bar',
                stack: 'total',
                    data: xAxisData.map(() => Math.floor(Math.random() * 30 + 70)), // 70-100% range
                    itemStyle: { color: COLORS.SUCCESS },
                    label: { show: false }
            },
            {
                name: 'Negative Stop %',
                type: 'bar',
                stack: 'total',
                    data: xAxisData.map(() => Math.floor(Math.random() * 30 + 0)), // 0-30% range
                    itemStyle: { color: COLORS.WARNING },
                    label: { show: false }
                },
                {
                    name: `Target (${networkPerformanceTarget}%)`,
                    type: 'line',
                    data: xAxisData.map(() => networkPerformanceTarget),
                    lineStyle: { color: COLORS.ERROR, type: 'dashed', width: 2 },
                    symbol: 'none',
                    yAxisIndex: 0
                }
            ]
        };
    };

    const lowUptimeOptions = () => {
        // Show top 5 lowest uptime CPs (original data from image)
        const filteredCPs = availableCPs
            .sort((a, b) => a.uptime - b.uptime)
            .slice(0, 5);
        
        return {
            tooltip: { 
                trigger: 'axis',
                backgroundColor: '#2c2c2c',
                borderColor: '#2c2c2c',
                textStyle: {
                    color: '#ffffff',
                    fontSize: 12
                },
                formatter: function(params: any) {
                    const cpid = params[0].name;
                    const uptimePercentage = params[0].value;
                    
                    // Mock data for additional metrics
                    const totalUptimeHours = (uptimePercentage / 100) * 744; // Assuming 31 days * 24 hours
                    const downtimeHours = 744 - totalUptimeHours;
                    const connectorCount = 1;
                    const numDays = 31;
                    const totalPossibleHours = 744;
                    
                    return `
                        <div style="color: #ffffff; font-size: 12px;">
                            <div style="font-weight: bold; margin-bottom: 8px; color: #ffffff;">
                                ${cpid} | Low Uptime Alert
                            </div>
                            <div style="display: flex; justify-content: space-between; margin-bottom: 4px;">
                                <span style="color: #ffffff;">Uptime Percentage:</span>
                                <span style="font-weight: bold; color: #ff4d4f;">${uptimePercentage.toFixed(2)}%</span>
                            </div>
                            <div style="display: flex; justify-content: space-between; margin-bottom: 4px;">
                                <span style="color: #ffffff;">Total Uptime Hours:</span>
                                <span style="font-weight: bold; color: #ffffff;">${totalUptimeHours.toFixed(1)}h</span>
                            </div>
                            <div style="display: flex; justify-content: space-between; margin-bottom: 4px;">
                                <span style="color: #ffffff;">Downtime Hours:</span>
                                <span style="font-weight: bold; color: #ff4d4f;">${downtimeHours.toFixed(1)}h</span>
                            </div>
                            <div style="display: flex; justify-content: space-between; margin-bottom: 4px;">
                                <span style="color: #ffffff;">Connector Count:</span>
                                <span style="font-weight: bold; color: #ffffff;">${connectorCount}</span>
                            </div>
                            <div style="display: flex; justify-content: space-between; margin-bottom: 4px;">
                                <span style="color: #ffffff;">Period (Days):</span>
                                <span style="font-weight: bold; color: #ffffff;">${numDays}</span>
                            </div>
                            <div style="border-top: 1px solid #444; margin-top: 8px; padding-top: 8px;">
                                <div style="display: flex; justify-content: space-between; margin-bottom: 4px;">
                                    <span style="color: #ffffff;">Status:</span>
                                    <span style="font-weight: bold; color: #ff4d4f;">Critical</span>
                                </div>
                                <div style="display: flex; justify-content: space-between;">
                                    <span style="color: #ffffff;">Action Required:</span>
                                    <span style="font-weight: bold; color: #faad14;">Immediate</span>
                                </div>
                            </div>
                        </div>
                    `;
                }
            },
            grid: { left: 16, right: 16, top: 16, bottom: 16, containLabel: true },
            xAxis: {
                type: 'category',
                data: filteredCPs.map(cp => cp.name),
                name: 'Charge Point ID',
                nameLocation: 'middle',
                nameGap: 50,
                nameTextStyle: {
                    color: '#666',
                    fontSize: 12,
                    fontWeight: 'bold'
                },
                axisLabel: {
                    formatter: function(value: string) {
                        // Truncate long names for better display
                        return value.length > 15 ? value.substring(0, 15) + '...' : value;
                    },
                    color: '#333',
                    fontSize: 11,
                    margin: 8,
                    rotate: 45
                },
                axisLine: {
                    lineStyle: { color: '#e8e8e8' }
                },
                axisTick: {
                    show: false
                }
            },
            yAxis: {
                type: 'value',
                name: 'Uptime Percentage %',
                nameLocation: 'middle',
                nameGap: 50,
                nameTextStyle: {
                    color: '#666',
                    fontSize: 12,
                    fontWeight: 'bold'
                },
                min: 0,
                max: 40,
                axisLabel: { show: false },
                axisLine: {
                    lineStyle: { color: '#e8e8e8' }
                },
                splitLine: {
                    lineStyle: { 
                        color: '#f0f0f0',
                        type: 'dashed'
                    }
                }
            },
            series: [{
                name: 'Uptime %',
                type: 'bar',
                data: filteredCPs.map(cp => cp.uptime),
                itemStyle: { color: COLORS.PRIMARY },
                label: { show: false }
            }]
        };
    };

    // Failed Transaction Analysis Chart Options - Stacked Bar Chart
    const failedTransactionsTimeOptions = (filter: string = 'all', legendFiltered: string[] = []) => {
        // Mock data for different error types across time periods
        const errorTypesData = {
            'GUNALM_ELOCKFAIL': [15, 25, 20, 35, 20, 25, 30],
            'PLC_LOW_LEVEL_COMM_FAIL': [12, 20, 18, 30, 18, 22, 25],
            'EV_REQ_ST': [10, 18, 15, 25, 15, 18, 20],
            'EVDisconnected': [8, 15, 12, 20, 12, 15, 18],
            'PARAM_CFG_FAILED': [6, 12, 10, 18, 10, 12, 15],
            'COMM_WITH_EV': [5, 10, 8, 15, 8, 10, 12],
            'Wrong CP Level': [4, 8, 6, 12, 6, 8, 10],
            'INSULATE_INSPECT': [3, 6, 5, 10, 5, 6, 8],
            'Error at Authentication stage': [2, 4, 3, 8, 3, 4, 6],
            'CABLE_FAULT': [1, 3, 2, 6, 2, 3, 5],
            'OVER_CURRENT': [1, 2, 1, 4, 1, 2, 3],
            'UNDER_VOLTAGE': [1, 1, 1, 3, 1, 1, 2]
        };

        const errorTypeColors = {
            'GUNALM_ELOCKFAIL': '#fa8c16',
            'PLC_LOW_LEVEL_COMM_FAIL': '#722ed1',
            'EV_REQ_ST': '#1890ff',
            'EVDisconnected': '#52c41a',
            'PARAM_CFG_FAILED': '#ff4d4f',
            'COMM_WITH_EV': '#13c2c2',
            'Wrong CP Level': '#8c8c8c',
            'INSULATE_INSPECT': '#eb2f96',
            'Error at Authentication stage': '#2f54eb',
            'CABLE_FAULT': '#fa541c',
            'OVER_CURRENT': '#f5222d',
            'UNDER_VOLTAGE': '#faad14'
        };

        // Filter data based on selected filter
        let filteredErrorTypes = Object.keys(errorTypesData);
        if (filter === 'session-failure') {
            // Session-related failures
            filteredErrorTypes = ['GUNALM_ELOCKFAIL', 'PLC_LOW_LEVEL_COMM_FAIL', 'EV_REQ_ST', 'EVDisconnected', 'COMM_WITH_EV'];
        } else if (filter === 'non-session-failure') {
            // Non-session related failures
            filteredErrorTypes = ['PARAM_CFG_FAILED', 'Wrong CP Level', 'INSULATE_INSPECT', 'CABLE_FAULT', 'OVER_CURRENT', 'UNDER_VOLTAGE'];
        } else if (filter === 'pre-charging-failure') {
            // Pre-charging failures with error codes
            filteredErrorTypes = ['Error at Authentication stage', 'GUNALM_ELOCKFAIL', 'PLC_LOW_LEVEL_COMM_FAIL', 'PARAM_CFG_FAILED'];
        } else if (filter !== 'all' && errorTypesData.hasOwnProperty(filter)) {
            // Individual error type selected
            filteredErrorTypes = [filter];
        }

        // Apply legend filter (hide specific error types)
        if (legendFiltered.length > 0) {
            filteredErrorTypes = filteredErrorTypes.filter(errorType => !legendFiltered.includes(errorType));
        }

        // Create series data for filtered error types
        const series = filteredErrorTypes.map(errorType => ({
            name: errorType,
            type: 'bar',
            stack: 'total',
            data: errorTypesData[errorType as keyof typeof errorTypesData],
            itemStyle: { color: errorTypeColors[errorType as keyof typeof errorTypeColors] },
            emphasis: {
                focus: 'series'
            }
        }));

        return {
            tooltip: { 
                trigger: 'axis',
                axisPointer: {
                    type: 'shadow'
                },
                formatter: function(params: any) {
                    let result = params[0].name + '<br/>';
                    let total = 0;
                    params.forEach((param: any) => {
                        result += param.marker + param.seriesName + ': ' + param.value + '<br/>';
                        total += param.value;
                    });
                    result += '<br/>Total: ' + total;
                    return result;
                }
            },
            legend: {
                data: filteredErrorTypes,
                bottom: 10,
                type: 'scroll',
                orient: 'horizontal',
                selected: Object.keys(errorTypesData).reduce((acc, errorType) => {
                    acc[errorType] = !legendFiltered.includes(errorType);
                    return acc;
                }, {} as Record<string, boolean>)
            },
            grid: { left: 32, right: 16, top: 16, bottom: 100 },
            xAxis: { 
                type: 'category', 
                data: ['16 Oct', '17 Oct', '18 Oct', '19 Oct', '20 Oct', '21 Oct', '22 Oct'],
                axisLabel: {
                    rotate: 45
                }
            },
            yAxis: { 
                type: 'value',
                name: 'Failed Transactions',
                nameLocation: 'middle',
                nameGap: 50,
                nameTextStyle: {
                    color: '#262626',
                    fontSize: 12,
                    fontWeight: 'bold'
                },
                axisLabel: { show: false }
            },
            series: series
        };
    };


    // Month Wise Report Chart Options
    const monthWiseReportOptions = () => {
        const dates = ['Jan-21', 'Feb-21', 'Mar-21', 'Apr-21', 'May-21', 'Jun-21', 'Jul-21', 'Aug-21', 'Sep-21', 'Oct-21', 'Nov-21', 'Dec-21', 'Jan-22', 'Feb-22', 'Mar-22', 'Apr-22', 'May-22', 'Jun-22', 'Jul-22', 'Aug-22', 'Sep-22', 'Oct-22', 'Nov-22', 'Dec-22', 'Jan-23', 'Feb-23', 'Mar-23', 'Apr-23', 'May-23', 'Jun-23', 'Jul-23', 'Aug-23', 'Sep-23', 'Oct-23', 'Nov-23', 'Dec-23', 'Jan-24', 'Feb-24', 'Mar-24', 'Apr-24', 'May-24', 'Jun-24', 'Jul-24', 'Aug-24', 'Sep-24', 'Oct-24', 'Nov-24'];
        
        const units = [70, 1088, 2353, 2423, 407, 1087, 6485, 9547, 11526, 15700, 18887, 26320, 22261, 29986, 44601, 55716, 63211, 64827, 64757, 76674, 79470, 94055, 90384, 127827, 142779, 156369, 140975, 162542, 182991, 167481, 175149, 197818, 168544, 206562, 193657, 236155, 241910, 219271, 235565, 266658, 284476, 255122, 248387, 264399, 279696, 292260, 307703];
        
        const chargers24kW = [1, 1, 3, 3, 3, 3, 3, 3, 5, 6, 10, 14, 16, 17, 24, 24, 29, 30, 32, 36, 36, 39, 40, 46, 49, 50, 56, 56, 56, 59, 60, 60, 57, 56, 60, 60, 62, 61, 61, 58, 59, 59, 58, 58, 58, 60, 61];
        const chargers30kW = [0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 1, 2, 2, 2, 2, 2, 2, 2, 2, 3, 3, 3, 3, 4, 4, 7, 12, 12, 12, 13, 12, 12, 11, 12, 12, 13, 15, 14, 13, 14];
        const chargers50kW = [1, 2, 2, 3, 4, 5, 7, 7, 8, 8, 10, 11, 11, 13, 15, 15, 15, 18, 20, 21, 23, 23, 23, 24, 25, 25, 26, 29, 31, 32, 32, 32, 34, 35, 33, 34, 36, 36, 37, 37, 36, 36, 36, 36, 35, 34, 33];
        const chargers60kW = [0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 1, 1, 3, 5, 8, 8, 10, 11, 12, 16, 20, 21, 25, 31, 37, 41, 48];
        const chargers120kW = [0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 1, 2, 3, 3, 3, 3, 5, 6, 8];
        const chargers200kW = [0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 1, 2, 2];
        const chargers240kW = [0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 1, 1, 1, 1, 1, 1, 1];

        return {
            tooltip: { 
                trigger: 'axis',
                formatter: function(params: any) {
                    let result = params[0].name + '<br/>';
                    params.forEach((param: any) => {
                        result += param.marker + param.seriesName + ': ' + param.value + '<br/>';
                    });
                    return result;
                }
            },
            legend: {
                data: ['Units', '24kW Chargers', '30kW Chargers', '50kW Chargers', '60kW Chargers', '120kW Chargers', '200kW Chargers', '240kW Chargers'],
                bottom: 10
            },
            grid: { left: 32, right: 16, top: 16, bottom: 100 },
            xAxis: { 
                type: 'category', 
                data: dates,
                axisLabel: {
                    rotate: 45,
                    interval: 2 // Show every 2nd label to avoid overcrowding
                }
            },
            yAxis: [
                {
                    type: 'value',
                    name: 'Units',
                    nameLocation: 'middle',
                    nameGap: 50,
                    nameTextStyle: {
                        color: '#262626',
                        fontSize: 12,
                        fontWeight: 'bold'
                    },
                    axisLabel: { show: false }
                },
                {
                    type: 'value',
                    name: 'Chargers',
                    nameLocation: 'middle',
                    nameGap: 50,
                    nameTextStyle: {
                        color: '#262626',
                        fontSize: 12,
                        fontWeight: 'bold'
                    },
                    axisLabel: { show: false }
                }
            ],
            series: [
                {
                    name: 'Units',
                    type: 'line',
                    yAxisIndex: 0,
                    data: units,
                    itemStyle: { color: COLORS.PRIMARY },
                    lineStyle: { width: 3 },
                    symbol: 'circle',
                    symbolSize: 4
                },
                {
                    name: '24kW Chargers',
                    type: 'bar',
                    yAxisIndex: 1,
                    data: chargers24kW,
                    itemStyle: { color: '#5470c6' },
                    stack: 'chargers'
                },
                {
                    name: '30kW Chargers',
                    type: 'bar',
                    yAxisIndex: 1,
                    data: chargers30kW,
                    itemStyle: { color: '#91cc75' },
                    stack: 'chargers'
                },
                {
                    name: '50kW Chargers',
                    type: 'bar',
                    yAxisIndex: 1,
                    data: chargers50kW,
                    itemStyle: { color: '#fac858' },
                    stack: 'chargers'
                },
                {
                    name: '60kW Chargers',
                    type: 'bar',
                    yAxisIndex: 1,
                    data: chargers60kW,
                    itemStyle: { color: '#ee6666' },
                    stack: 'chargers'
                },
                {
                    name: '120kW Chargers',
                    type: 'bar',
                    yAxisIndex: 1,
                    data: chargers120kW,
                    itemStyle: { color: '#73c0de' },
                    stack: 'chargers'
                },
                {
                    name: '200kW Chargers',
                    type: 'bar',
                    yAxisIndex: 1,
                    data: chargers200kW,
                    itemStyle: { color: '#3ba272' },
                    stack: 'chargers'
                },
                {
                    name: '240kW Chargers',
                    type: 'bar',
                    yAxisIndex: 1,
                    data: chargers240kW,
                    itemStyle: { color: '#fc8452' },
                    stack: 'chargers'
                }
            ]
        };
    };

    return (
        <div className="dashboard-page">
            <PageHeader
                title="Dashboard"
                breadcrumbs={[
                    { title: 'Dashboard' }
                ]}
            />

            {/* Dashboard Content */}
            <Tabs
                items={[
                    {
                        key: 'installation',
                        label: 'Installation',
                        children: (
                            <div className="dashboard-content">
                                {/* Global Filters Bar */}
                                <Card className="filters-bar" style={{ 
                                    marginBottom: 16,
                                    position: 'sticky',
                                    top: 0,
                                    zIndex: 9999,
                                    backgroundColor: '#ffffff',
                                    boxShadow: '0 2px 8px rgba(0, 0, 0, 0.1)',
                                    border: '1px solid #f0f0f0'
                                }}>
                                    <div style={{ display: 'flex', alignItems: 'center', gap: 16, flexWrap: 'wrap' }}>
                                        <div style={{ display: 'flex', alignItems: 'center', gap: 8 }}>
                                            <FilterOutlined style={{ color: '#666' }} />
                                            <Text strong>Filters:</Text>
                                        </div>

                                        <Space size="middle" wrap>
                                            <div style={{ display: 'flex', alignItems: 'center', gap: 8 }}>
                                                <Text>Date Range:</Text>
                                                <RangePicker
                                                    value={installationDateRange}
                                                    onChange={setInstallationDateRange}
                                                    style={{ width: 240 }}
                                                />
                                            </div>

                                            <div style={{ display: 'flex', alignItems: 'center', gap: 8 }}>
                                                <Text>Assignee:</Text>
                                                <Select
                                                    value={installationAssignee}
                                                    onChange={setInstallationAssignee}
                                                    placeholder="All Technicians"
                                                    style={{ width: 150 }}
                                                    allowClear
                                                >
                                                    {assignees.map(person => (
                                                        <Option key={person} value={person}>{person}</Option>
                                                    ))}
                                                </Select>
                                            </div>

                                            <div style={{ display: 'flex', alignItems: 'center', gap: 8 }}>
                                                <Text>Charger Type:</Text>
                                                <Select
                                                    value={installationChargerType}
                                                    onChange={setInstallationChargerType}
                                                    placeholder="All Types"
                                                    style={{ width: 150 }}
                                                    allowClear
                                                >
                                                    <Option value="ac">AC Chargers</Option>
                                                    <Option value="dc">DC Chargers</Option>
                                                    <Option value="both">Both Types</Option>
                                                </Select>
                                            </div>

                                            <div style={{ display: 'flex', alignItems: 'center', gap: 8 }}>
                                                <Text>Client:</Text>
                                                <Select
                                                    value={installationClient}
                                                    onChange={setInstallationClient}
                                                    placeholder="All Clients"
                                                    style={{ width: 150 }}
                                                    allowClear
                                                >
                                                    {clients.map(client => (
                                                        <Option key={client} value={client}>{client}</Option>
                                                    ))}
                                                </Select>
                                            </div>

                                            <div style={{ display: 'flex', alignItems: 'center', gap: 8 }}>
                                                <Text>X-Axis View:</Text>
                                                <Select
                                                    value={xAxisPerspective}
                                                    onChange={setXAxisPerspective}
                                                    style={{ width: 120 }}
                                                >
                                                    <Option value="month">Month</Option>
                                                    <Option value="quarter">Quarter</Option>
                                                    <Option value="year">Year</Option>
                                                </Select>
                                            </div>

                                            <div style={{ display: 'flex', alignItems: 'center', gap: 8 }}>
                                                <Text>Sort Order:</Text>
                                                <Select
                                                    value={sortOrder}
                                                    onChange={setSortOrder}
                                                    placeholder="Default"
                                                    style={{ width: 120 }}
                                                    allowClear
                                                >
                                                    <Option value="high-low">High to Low</Option>
                                                    <Option value="low-high">Low to High</Option>
                                                </Select>
                                            </div>

                                            <Button
                                                type="primary"
                                                size="small"
                                                style={{ backgroundColor: '#E23151', borderColor: '#E23151' }}
                                                onClick={() => {
                                                    console.log('Applying installation filters:', { installationDateRange, installationAssignee, installationChargerType, installationClient, xAxisPerspective, sortOrder });
                                                    setChartKey(prev => prev + 1);
                                                }}
                                            >
                                                Apply Filters
                                            </Button>

                                            <Button
                                                size="small"
                                                onClick={() => {
                                                    setInstallationDateRange(null);
                                                    setInstallationAssignee(undefined);
                                                    setInstallationChargerType(undefined);
                                                    setInstallationClient(undefined);
                                                    setXAxisPerspective('month');
                                                    setSortOrder(undefined);
                                                }}
                                            >
                                                Clear All
                                            </Button>
                                        </Space>
                                    </div>
                                </Card>

                                {/* Top row: Project Pipeline Funnel - Full width */}
                                <Row gutter={[16, 16]} style={{ marginTop: 16 }}>
                                    <Col xs={24}>
                                        <ChartCard
                                            title="Project Pipeline Funnel"
                                            onDownload={(format) => handleDownloadChart('Project Pipeline Funnel', format || 'png')}
                                        >
                                            <ReactECharts key={`pipeline-funnel-${chartKey}`} option={funnelOptions()} style={{ height: '100%' }} />
                                        </ChartCard>
                                    </Col>
                                </Row>

                                {/* Second row: 2 charts */}
                                <Row gutter={[16, 16]} style={{ marginTop: 16 }}>
                                    <Col xs={24} lg={12}>
                                        <ChartCard
                                            title="Chargers Commissioned"
                                            onDownload={(format) => handleDownloadChart('Chargers Commissioned', format || 'png')}
                                        >
                                            <ReactECharts key={`chargers-${chartKey}`} option={chargersCommissionedOptions()} style={{ height: '100%' }} />
                                        </ChartCard>
                                    </Col>
                                    <Col xs={24} lg={12}>
                                        <ChartCard
                                            title="Projects Completed"
                                            onDownload={(format) => handleDownloadChart('Projects Completed', format || 'png')}
                                        >
                                            <ReactECharts key={`projects-${chartKey}`} option={barOptions(generateTimeData(timeGrain))} style={{ height: '100%' }} />
                                        </ChartCard>
                                    </Col>
                                </Row>

                                {/* Third row: 2 charts */}
                                <Row gutter={[16, 16]} style={{ marginTop: 16 }}>
                                    <Col xs={24} lg={12}>
                                        <ChartCard
                                            title="Projects by Status"
                                            onDownload={() => handleDownloadChart('Projects by Status', 'png')}
                                        >
                                            <ReactECharts key={`projects-status-${chartKey}`} option={projectsByStatusOptions()} style={{ height: '100%' }} />
                                        </ChartCard>
                                    </Col>
                                    <Col xs={24} lg={12}>
                                        <ChartCard
                                            title="Average Cycle Time per Stage"
                                            onDownload={() => handleDownloadChart('Average Cycle Time per Stage', 'png')}
                                        >
                                            <ReactECharts key={`cycle-time-${chartKey}`} option={cycleTimeOptions(['Survey', 'Civil', 'Electrical', 'Commissioning'])} style={{ height: '100%' }} />
                                        </ChartCard>
                                    </Col>
                                </Row>

                                {/* Fourth row: Delay Analysis */}
                                <Row gutter={[16, 16]} style={{ marginTop: 16 }}>
                                    <Col xs={24}>
                                        <ChartCard
                                            title="Delay Analysis (Trend)"
                                            onDownload={() => handleDownloadChart('Delay Analysis', 'png')}
                                        >
                                            <ReactECharts key={`delay-analysis-${chartKey}`} option={delayAnalysisOptions()} style={{ height: '100%' }} />
                                        </ChartCard>
                                    </Col>
                                </Row>

                                {/* Fifth row: 2 charts */}
                                <Row gutter={[16, 16]} style={{ marginTop: 16 }}>
                                    <Col xs={24} lg={12}>
                                        <ChartCard
                                            title="Project Efficiency Benchmarks"
                                            onDownload={() => handleDownloadChart('Project Efficiency Benchmarks', 'png')}
                                        >
                                            <ReactECharts key={`efficiency-${chartKey}`} option={donutOptions('Efficiency', [
                                                { name: 'Ahead', value: 12, itemStyle: { color: COLORS.SUCCESS } },
                                                { name: 'On-time', value: 48, itemStyle: { color: COLORS.PRIMARY } },
                                                { name: 'Delayed', value: 28, itemStyle: { color: COLORS.ERROR } }
                                            ])} style={{ height: '100%' }} />
                                        </ChartCard>
                                    </Col>
                                    <Col xs={24} lg={12}>
                                        <ChartCard
                                            title="Jobs Completed per Day per Technician"
                                            onDownload={() => handleDownloadChart('Jobs Completed per Day per Technician', 'png')}
                                        >
                                            <ReactECharts key={`technician-productivity-${chartKey}`} option={technicianProductivityOptions()} style={{ height: '100%' }} />
                                        </ChartCard>
                                    </Col>
                                </Row>
                            </div>
                        )
                    },
                    {
                        key: 'service',
                        label: 'Preventive and Service',
                        children: (
                            <div className="dashboard-content">
                                {/* Global Filters */}
                                <Card className="filters-bar" style={{ 
                                    marginBottom: 16,
                                    position: 'sticky',
                                    top: 0,
                                    zIndex: 9999,
                                    backgroundColor: '#ffffff',
                                    boxShadow: '0 2px 8px rgba(0, 0, 0, 0.1)',
                                    border: '1px solid #f0f0f0'
                                }}>
                                    <div style={{ display: 'flex', alignItems: 'center', gap: 16, flexWrap: 'wrap' }}>
                                        <div style={{ display: 'flex', alignItems: 'center', gap: 8 }}>
                                            <FilterOutlined style={{ color: '#666' }} />
                                            <Text strong>Filters:</Text>
                                        </div>

                                        <Space size="middle" wrap>
                                            <div style={{ display: 'flex', alignItems: 'center', gap: 8 }}>
                                                <Text>Date Range:</Text>
                                                <RangePicker
                                                    value={serviceDateRange}
                                                    onChange={setServiceDateRange}
                                                    style={{ width: 240 }}
                                                />
                                            </div>

                                            <div style={{ display: 'flex', alignItems: 'center', gap: 8 }}>
                                                <Text>Assignee:</Text>
                                                <Select
                                                    value={serviceAssignee}
                                                    onChange={setServiceAssignee}
                                                    placeholder="All Technicians"
                                                    style={{ width: 150 }}
                                                    allowClear
                                                >
                                                    {assignees.map(assignee => (
                                                        <Option key={assignee} value={assignee}>{assignee}</Option>
                                                    ))}
                                                </Select>
                                            </div>

                                            <div style={{ display: 'flex', alignItems: 'center', gap: 8 }}>
                                                <Text>Charger Type:</Text>
                                                <Select
                                                    value={serviceChargerType}
                                                    onChange={setServiceChargerType}
                                                    placeholder="All Types"
                                                    style={{ width: 120 }}
                                                    allowClear
                                                >
                                                    <Option value="ac">AC</Option>
                                                    <Option value="dc">DC</Option>
                                                </Select>
                                            </div>

                                            <div style={{ display: 'flex', alignItems: 'center', gap: 8 }}>
                                                <Text>Priority:</Text>
                                                <Select
                                                    value={servicePriority}
                                                    onChange={setServicePriority}
                                                    placeholder="All Priorities"
                                                    style={{ width: 120 }}
                                                    allowClear
                                                >
                                                    <Option value="low">Low</Option>
                                                    <Option value="medium">Medium</Option>
                                                    <Option value="high">High</Option>
                                                    <Option value="critical">Critical</Option>
                                                </Select>
                                            </div>

                                            <div style={{ display: 'flex', alignItems: 'center', gap: 8 }}>
                                                <Text>X-Axis View:</Text>
                                                <Select
                                                    value={xAxisPerspective}
                                                    onChange={setXAxisPerspective}
                                                    style={{ width: 120 }}
                                                >
                                                    <Option value="month">Month</Option>
                                                    <Option value="quarter">Quarter</Option>
                                                    <Option value="year">Year</Option>
                                                </Select>
                                            </div>

                                            <div style={{ display: 'flex', alignItems: 'center', gap: 8 }}>
                                                <Text>Sort Order:</Text>
                                                <Select
                                                    value={sortOrder}
                                                    onChange={setSortOrder}
                                                    placeholder="Default"
                                                    style={{ width: 120 }}
                                                    allowClear
                                                >
                                                    <Option value="high-low">High to Low</Option>
                                                    <Option value="low-high">Low to High</Option>
                                                </Select>
                                            </div>

                                            <Button
                                                type="primary"
                                                size="small"
                                                style={{ backgroundColor: '#E23151', borderColor: '#E23151' }}
                                                onClick={() => {
                                                    console.log('Applying preventive and service filters:', { serviceDateRange, serviceAssignee, serviceChargerType, servicePriority, xAxisPerspective, sortOrder });
                                                    setChartKey(prev => prev + 1);
                                                }}
                                            >
                                                Apply Filters
                                            </Button>

                                            <Button
                                                size="small"
                                                onClick={() => {
                                                    setServiceDateRange(null);
                                                    setServiceAssignee(undefined);
                                                    setServiceChargerType(undefined);
                                                    setServicePriority(undefined);
                                                    setXAxisPerspective('month');
                                                    setSortOrder(undefined);
                                                }}
                                            >
                                                Clear All
                                            </Button>
                                        </Space>
                                    </div>
                                </Card>

                                {/* Service & Maintenance Charts */}
                                {/* Top row: Status Distribution */}
                                <Row gutter={[16, 16]} style={{ marginTop: 16 }}>
                                    <Col xs={24} lg={12}>
                                        <ChartCard
                                            title="Work Status Distribution"
                                            onDownload={() => handleDownloadChart('Work Status Distribution', 'png')}
                                        >
                                            <ReactECharts key={`status-dist-${chartKey}`} option={serviceStatusOptions()} style={{ height: '100%' }} />
                                        </ChartCard>
                                    </Col>
                                    <Col xs={24} lg={12}>
                                        <ChartCard
                                            title="Status Over Time"
                                            onDownload={() => handleDownloadChart('Status Over Time', 'png')}
                                        >
                                            <ReactECharts key={`status-time-${chartKey}`} option={serviceStatusTimeOptions()} style={{ height: '100%' }} />
                                        </ChartCard>
                                    </Col>
                                </Row>

                                {/* Middle row: Technician Productivity */}
                                <Row gutter={[16, 16]} style={{ marginTop: 16 }}>
                                    <Col xs={24} lg={12}>
                                        <ChartCard
                                            title="Jobs Completed per Day per Technician"
                                            onDownload={() => handleDownloadChart('Jobs Completed per Day per Technician', 'png')}
                                        >
                                            <ReactECharts key={`tech-productivity-${chartKey}`} option={technicianProductivityOptions()} style={{ height: '100%' }} />
                                        </ChartCard>
                                    </Col>
                                    <Col xs={24} lg={12}>
                                        <ChartCard
                                            title="Average Time per Job"
                                            onDownload={() => handleDownloadChart('Average Time per Job', 'png')}
                                        >
                                            <ReactECharts key={`job-duration-${chartKey}`} option={jobDurationOptions()} style={{ height: '100%' }} />
                                        </ChartCard>
                                    </Col>
                                </Row>

                                {/* Third row: Preventive Maintenance */}
                                <Row gutter={[16, 16]} style={{ marginTop: 16 }}>
                                    <Col xs={24} lg={12}>
                                        <ChartCard
                                            title="Overdue Preventive Maintenance"
                                            onDownload={() => handleDownloadChart('Overdue Preventive Maintenance', 'png')}
                                        >
                                            <ReactECharts key={`overdue-preventive-${chartKey}`} option={overduePreventiveMaintenanceOptions()} style={{ height: '100%' }} />
                                        </ChartCard>
                                    </Col>
                                </Row>

                            </div>
                        )
                    },
                    {
                        key: 'assets',
                        label: 'Assets',
                        children: (
                            <div className="dashboard-content">
                                {/* Global Filters */}
                                <Card className="filters-bar" style={{ 
                                    marginBottom: 16,
                                    position: 'sticky',
                                    top: 0,
                                    zIndex: 9999,
                                    backgroundColor: '#ffffff',
                                    boxShadow: '0 2px 8px rgba(0, 0, 0, 0.1)',
                                    border: '1px solid #f0f0f0'
                                }}>
                                    <div style={{ display: 'flex', alignItems: 'center', gap: 16, flexWrap: 'wrap' }}>
                                        <Space size="middle" wrap>
                                            <div style={{ display: 'flex', alignItems: 'center', gap: 8 }}>
                                                <Text>Date Range:</Text>
                                                <RangePicker
                                                    value={assetsDateRange}
                                                    onChange={setAssetsDateRange}
                                                    style={{ width: 240 }}
                                                />
                                            </div>

                                            <div style={{ display: 'flex', alignItems: 'center', gap: 8 }}>
                                                <Text>Station/CPID:</Text>
                                                <TreeSelect
                                                    value={stationCpidHierarchy}
                                                    onChange={setStationCpidHierarchy}
                                                    placeholder="Select Station/CPID"
                                                    style={{ width: 200 }}
                                                    allowClear
                                                    treeData={stationCpidOptions}
                                                    treeDefaultExpandAll
                                                    showSearch
                                                    treeNodeFilterProp="label"
                                                />
                                            </div>

                                            <div style={{ display: 'flex', alignItems: 'center', gap: 8 }}>
                                                <Text>Serial Number:</Text>
                                                <Input
                                                    value={serialNumber}
                                                    onChange={(e) => setSerialNumber(e.target.value)}
                                                    placeholder="Enter serial number"
                                                    style={{ width: 150 }}
                                                    allowClear
                                                />
                                            </div>

                                            <div style={{ display: 'flex', alignItems: 'center', gap: 8 }}>
                                                <Text>Connector Type:</Text>
                                                <Select
                                                    value={connectorType}
                                                    onChange={setConnectorType}
                                                    placeholder="All Types"
                                                    style={{ width: 150 }}
                                                    allowClear
                                                >
                                                    {connectorTypes.map(type => (
                                                        <Option key={type} value={type}>{type}</Option>
                                                    ))}
                                                </Select>
                                            </div>

                                            <div style={{ display: 'flex', alignItems: 'center', gap: 8 }}>
                                                <Text>Make/Model:</Text>
                                                <TreeSelect
                                                    value={makeModelHierarchy}
                                                    onChange={setMakeModelHierarchy}
                                                    placeholder="Select Make/Model"
                                                    style={{ width: 180 }}
                                                    allowClear
                                                    treeData={makeModelOptions}
                                                    treeDefaultExpandAll
                                                    showSearch
                                                    treeNodeFilterProp="label"
                                                />
                                            </div>

                                            <div style={{ display: 'flex', alignItems: 'center', gap: 8 }}>
                                                <Text>State Name:</Text>
                                                <Select
                                                    value={stateName}
                                                    onChange={setStateName}
                                                    placeholder="All States"
                                                    style={{ width: 120 }}
                                                    allowClear
                                                >
                                                    {stateNames.map(state => (
                                                        <Option key={state} value={state}>{state}</Option>
                                                    ))}
                                                </Select>
                                            </div>

                                            <div style={{ display: 'flex', alignItems: 'center', gap: 8 }}>
                                                <Text>X-Axis View:</Text>
                                                <Select
                                                    value={xAxisPerspective}
                                                    onChange={setXAxisPerspective}
                                                    style={{ width: 120 }}
                                                >
                                                    <Option value="month">Month</Option>
                                                    <Option value="quarter">Quarter</Option>
                                                    <Option value="year">Year</Option>
                                                </Select>
                                            </div>

                                            <div style={{ display: 'flex', alignItems: 'center', gap: 8 }}>
                                                <Text>Sort Order:</Text>
                                                <Select
                                                    value={sortOrder}
                                                    onChange={setSortOrder}
                                                    placeholder="Default"
                                                    style={{ width: 120 }}
                                                    allowClear
                                                >
                                                    <Option value="high-low">High to Low</Option>
                                                    <Option value="low-high">Low to High</Option>
                                                </Select>
                                            </div>

                                            <Button
                                                type="primary"
                                                size="small"
                                                style={{ backgroundColor: '#E23151', borderColor: '#E23151' }}
                                                onClick={() => {
                                                    console.log('Applying asset filters:', { 
                                                        assetsDateRange, stationCpidHierarchy, serialNumber, 
                                                        connectorType, makeModelHierarchy, stateName, xAxisPerspective, sortOrder
                                                    });
                                                    setChartKey(prev => prev + 1);
                                                }}
                                            >
                                                Apply Filters
                                            </Button>

                                            <Button
                                                size="small"
                                                onClick={() => {
                                                    setAssetsDateRange(null);
                                                    setStationCpidHierarchy([]);
                                                    setSerialNumber(undefined);
                                                    setConnectorType(undefined);
                                                    setMakeModelHierarchy([]);
                                                    setStateName(undefined);
                                                    setXAxisPerspective('month');
                                                    setSortOrder(undefined);
                                                }}
                                            >
                                                Clear All
                                            </Button>
                                        </Space>
                                    </div>
                                </Card>

                                {/* Assets Dashboard Charts */}
                                {/* Top row: Availability & Performance */}
                                <Row gutter={[16, 16]} style={{ marginTop: 16 }}>
                                    <Col xs={24}>
                                        <ChartCard
                                            title="Uptime (%) Over Time"
                                            onDownload={(format) => handleDownloadChart('Uptime Over Time', format || 'png')}
                                            actions={
                                                <Space size={8} style={{ marginRight: 8 }}>
                                                    <Select
                                                        value={uptimeXAxisView}
                                                        onChange={setUptimeXAxisView}
                                                        size="small"
                                                        style={{ width: 120 }}
                                                    >
                                                        <Option value="cpid">CPID</Option>
                                                        <Option value="make">Make</Option>
                                                        <Option value="time">Time Trend</Option>
                                                    </Select>
                                                    <div style={{ display: 'flex', alignItems: 'center', gap: 4 }}>
                                                        <Text style={{ fontSize: 12, color: '#666' }}>Min Uptime(%):</Text>
                                                        <InputNumber
                                                            value={minUptime}
                                                            onChange={(value) => setMinUptime(value || undefined)}
                                                            min={0}
                                                            max={100}
                                                            size="small"
                                                            style={{ width: 80 }}
                                                            formatter={value => `${value}%`}
                                                            parser={value => Number(value!.replace('%', ''))}
                                                            placeholder="Min"
                                                        />
                                                    </div>
                                                    <div style={{ display: 'flex', alignItems: 'center', gap: 4 }}>
                                                        <Text style={{ fontSize: 12, color: '#666' }}>Max Uptime(%):</Text>
                                                        <InputNumber
                                                            value={maxUptime}
                                                            onChange={(value) => setMaxUptime(value || undefined)}
                                                            min={0}
                                                            max={100}
                                                            size="small"
                                                            style={{ width: 80 }}
                                                            formatter={value => `${value}%`}
                                                            parser={value => Number(value!.replace('%', ''))}
                                                            placeholder="Max"
                                                        />
                                                    </div>
                                                    <div style={{ display: 'flex', alignItems: 'center', gap: 4 }}>
                                                        <Text style={{ fontSize: 12, color: '#666' }}>Target(%):</Text>
                                                        <InputNumber
                                                            value={uptimeTarget}
                                                            onChange={(value) => setUptimeTarget(value || 95)}
                                                            min={0}
                                                            max={100}
                                                            size="small"
                                                            style={{ width: 80 }}
                                                            formatter={value => `${value}%`}
                                                            parser={value => Number(value!.replace('%', ''))}
                                                            placeholder="Target"
                                                        />
                                                    </div>
                                                </Space>
                                            }
                                        >
                                            <ReactECharts key={`uptime-${chartKey}`} option={uptimeOptions()} style={{ height: '100%' }} />
                                        </ChartCard>
                                    </Col>
                                </Row>

                                {/* Second row: Sessions and Error Events */}
                                <Row gutter={[16, 16]} style={{ marginTop: 16 }}>
                                    <Col xs={24} lg={12}>
                                        <ChartCard
                                            title="Normal vs Failed Sessions"
                                            onDownload={() => handleDownloadChart('Normal vs Failed Sessions', 'png')}
                                            actions={
                                                <Space size={8} style={{ marginRight: 8 }}>
                                                    <Select
                                                        value={sessionsXAxisView}
                                                        onChange={setSessionsXAxisView}
                                                        size="small"
                                                        style={{ width: 120 }}
                                                    >
                                                        <Option value="time">Time Trend</Option>
                                                        <Option value="serial">Serial Number</Option>
                                                        <Option value="make">Make</Option>
                                                    </Select>
                                                    <div style={{ display: 'flex', alignItems: 'center', gap: 4 }}>
                                                        <Text style={{ fontSize: 12, color: '#666' }}>Min SOC(%):</Text>
                                                        <InputNumber
                                                            value={minSoc}
                                                            onChange={(value) => setMinSoc(value || undefined)}
                                                            min={0}
                                                            max={100}
                                                            size="small"
                                                            style={{ width: 80 }}
                                                            formatter={value => `${value}%`}
                                                            parser={value => Number(value!.replace('%', ''))}
                                                            placeholder="Min"
                                                        />
                                                    </div>
                                                    <div style={{ display: 'flex', alignItems: 'center', gap: 4 }}>
                                                        <Text style={{ fontSize: 12, color: '#666' }}>Max SOC(%):</Text>
                                                        <InputNumber
                                                            value={maxSoc}
                                                            onChange={(value) => setMaxSoc(value || undefined)}
                                                            min={0}
                                                            max={100}
                                                            size="small"
                                                            style={{ width: 80 }}
                                                            formatter={value => `${value}%`}
                                                            parser={value => Number(value!.replace('%', ''))}
                                                            placeholder="Max"
                                                        />
                                                    </div>
                                                </Space>
                                            }
                                        >
                                            <ReactECharts key={`sessions-${chartKey}`} option={sessionsOptions()} style={{ height: '100%' }} />
                                        </ChartCard>
                                    </Col>
                                    <Col xs={24} lg={12}>
                                        <ChartCard
                                            title="All Error Events"
                                            onDownload={() => handleDownloadChart('All Error Events', 'png')}
                                        >
                                            <ReactECharts key={`error-events-${chartKey}`} option={allErrorEventsOptions()} style={{ height: '100%' }} />
                                        </ChartCard>
                                    </Col>
                                </Row>


                                {/* Fourth row: Reliability & Repair */}
                                <Row gutter={[16, 16]} style={{ marginTop: 16 }}>
                                    <Col xs={24} lg={12}>
                                        <ChartCard
                                            title={
                                                <Space>
                                                    MTBF by Asset
                                                    <Tooltip title="Mean Time Between Failures - Average time between equipment failures">
                                                        <InfoCircleOutlined style={{ color: COLORS.PRIMARY, cursor: 'help' }} />
                                                    </Tooltip>
                                                </Space>
                                            }
                                            onDownload={() => handleDownloadChart('MTBF by Asset', 'png')}
                                            actions={
                                                <Space size={8} style={{ marginRight: 8 }}>
                                                    <div style={{ display: 'flex', alignItems: 'center', gap: 4 }}>
                                                        <Text style={{ fontSize: 12, color: '#666' }}>Target (h):</Text>
                                                        <InputNumber
                                                            value={mtbfTarget}
                                                            onChange={(value) => setMtbfTarget(value || 1000)}
                                                            min={100}
                                                            max={5000}
                                                            size="small"
                                                            style={{ width: 80 }}
                                                            formatter={value => `${value}h`}
                                                            parser={value => Number(value!.replace('h', ''))}
                                                        />
                                                    </div>
                                                </Space>
                                            }
                                        >
                                            <ReactECharts key={`mtbf-${chartKey}`} option={mtbfOptions()} style={{ height: '100%' }} />
                                        </ChartCard>
                                    </Col>
                                    <Col xs={24} lg={12}>
                                        <ChartCard
                                            title={
                                                <Space>
                                                    MTTR Trend
                                                    <Tooltip title="Mean Time To Repair - Average time required to repair equipment failures">
                                                        <InfoCircleOutlined style={{ color: COLORS.PRIMARY, cursor: 'help' }} />
                                                    </Tooltip>
                                                </Space>
                                            }
                                            onDownload={() => handleDownloadChart('MTTR Trend', 'png')}
                                            actions={
                                                <Space size={8} style={{ marginRight: 8 }}>
                                                    <div style={{ display: 'flex', alignItems: 'center', gap: 4 }}>
                                                        <Text style={{ fontSize: 12, color: '#666' }}>Target (h):</Text>
                                                        <InputNumber
                                                            value={mttrTarget}
                                                            onChange={(value) => setMttrTarget(value || 4)}
                                                            min={1}
                                                            max={24}
                                                            size="small"
                                                            style={{ width: 80 }}
                                                            formatter={value => `${value}h`}
                                                            parser={value => Number(value!.replace('h', ''))}
                                                        />
                                                    </div>
                                                </Space>
                                            }
                                        >
                                            <ReactECharts key={`mttr-${chartKey}`} option={mttrOptions()} style={{ height: '100%' }} />
                                        </ChartCard>
                                    </Col>
                                </Row>

                                {/* Fifth row: Alerts Time Trend - Single Row */}
                                <Row gutter={[16, 16]} style={{ marginTop: 16 }}>
                                    <Col xs={24}>
                                        <ChartCard
                                            title="Alerts Time Trend"
                                            onDownload={() => handleDownloadChart('Failed Transaction Analysis', 'png')}
                                            actions={
                                                <Space>
                                                    <Select
                                                        value={alertsFilter}
                                                        onChange={setAlertsFilter}
                                                        style={{ width: 250 }}
                                                        placeholder="Filter by Error Category"
                                                    >
                                                        <Option value="all">All Error Types</Option>
                                                        <Option value="session-failure">Session Failure</Option>
                                                        <Option value="non-session-failure">Non-Session Failure</Option>
                                                        <Option value="pre-charging-failure">Pre-Charging Failure with ErrorCode</Option>
                                                    </Select>
                                                    <Select
                                                        mode="multiple"
                                                        value={legendFilter}
                                                        onChange={setLegendFilter}
                                                        style={{ width: 200 }}
                                                        placeholder="Hide Error Types"
                                                        showSearch
                                                        maxTagCount="responsive"
                                                        filterOption={(input, option) =>
                                                            String(option?.children || '').toLowerCase().includes(input.toLowerCase())
                                                        }
                                                    >
                                                        <Option value="GUNALM_ELOCKFAIL">GUNALM_ELOCKFAIL</Option>
                                                        <Option value="PLC_LOW_LEVEL_COMM_FAIL">PLC_LOW_LEVEL_COMM_FAIL</Option>
                                                        <Option value="EV_REQ_ST">EV_REQ_ST</Option>
                                                        <Option value="EVDisconnected">EVDisconnected</Option>
                                                        <Option value="PARAM_CFG_FAILED">PARAM_CFG_FAILED</Option>
                                                        <Option value="COMM_WITH_EV">COMM_WITH_EV</Option>
                                                        <Option value="Wrong CP Level">Wrong CP Level</Option>
                                                        <Option value="INSULATE_INSPECT">INSULATE_INSPECT</Option>
                                                        <Option value="Error at Authentication stage">Error at Authentication stage</Option>
                                                        <Option value="CABLE_FAULT">CABLE_FAULT</Option>
                                                        <Option value="OVER_CURRENT">OVER_CURRENT</Option>
                                                        <Option value="UNDER_VOLTAGE">UNDER_VOLTAGE</Option>
                                                    </Select>
                                                </Space>
                                            }
                                        >
                                            <ReactECharts 
                                                key={`failed-transactions-${chartKey}-${alertsFilter}-${legendFilter.join(',')}`} 
                                                option={failedTransactionsTimeOptions(alertsFilter, legendFilter)} 
                                                style={{ height: '100%' }} 
                                            />
                                        </ChartCard>
                                    </Col>
                                </Row>

                                {/* Sixth row: Low Uptime CPs and Charger Performance Charts */}
                                <Row gutter={[16, 16]} style={{ marginTop: 16 }}>
                                    <Col xs={24} lg={12}>
                                        <div style={{ height: '420px' }}>
                                            <ChartCard
                                                title="CP's With Less than 40% Uptime"
                                                onDownload={() => handleDownloadChart('CPs With Less than 40% Uptime', 'png')}
                                                actions={
                                                    <Space size={8} style={{ marginRight: 8 }}>
                                                        <div style={{ display: 'flex', alignItems: 'center', gap: 4 }}>
                                                            <Text style={{ fontSize: 12, color: '#666' }}>Date</Text>
                                                            <Switch
                                                                size="small"
                                                                checked={lowUptimeView}
                                                                onChange={setLowUptimeView}
                                                            />
                                                            <Text style={{ fontSize: 12, color: '#666' }}>Month</Text>
                                                        </div>
                                                    </Space>
                                                }
                                            >
                                                <ReactECharts key={`low-uptime-${chartKey}`} option={lowUptimeOptions()} style={{ height: 'calc(100% - 60px)' }} />
                                        </ChartCard>
                                        </div>
                                    </Col>
                                    <Col xs={24} lg={12}>
                                        <div style={{ height: '420px' }}>
                                            <ChartCard
                                                title="Charger Performance"
                                                onDownload={() => handleDownloadChart('Network Charger Performance', 'png')}
                                                actions={
                                                    <Space size={8} style={{ marginRight: 8 }}>
                                                        <div style={{ display: 'flex', alignItems: 'center', gap: 4 }}>
                                                            <Text style={{ fontSize: 12, color: '#666' }}>Target (%):</Text>
                                                            <InputNumber
                                                                value={networkPerformanceTarget}
                                                                onChange={(value) => setNetworkPerformanceTarget(value || 80)}
                                                                min={0}
                                                                max={100}
                                                                size="small"
                                                                style={{ width: 80 }}
                                                                formatter={value => `${value}%`}
                                                                parser={value => Number(value!.replace('%', ''))}
                                                            />
                                                        </div>
                                                    </Space>
                                                }
                                            >
                                                <ReactECharts key={`network-performance-${chartKey}`} option={networkChargerPerformanceOptions()} style={{ height: 'calc(100% - 60px)' }} />
                                        </ChartCard>
                                        </div>
                                    </Col>
                                </Row>


                                {/* Month Wise Report Chart */}
                                <Row gutter={[16, 16]} style={{ marginTop: 16 }}>
                                    <Col xs={24}>
                                        <ChartCard
                                            title="Network Growth"
                                            onDownload={() => handleDownloadChart('Network Growth', 'png')}
                                            actions={
                                                <div style={{ display: 'flex', alignItems: 'center', gap: 8 }}>
                                                    <Text style={{ fontSize: 12, color: '#666' }}>Chart</Text>
                                                    <Switch
                                                        size="small"
                                                        checked={networkGrowthView}
                                                        onChange={setNetworkGrowthView}
                                                    />
                                                    <Text style={{ fontSize: 12, color: '#666' }}>Table</Text>
                                                </div>
                                            }
                                        >
                                            {networkGrowthView ? (
                                                <Table
                                                    dataSource={getNetworkGrowthTableData()}
                                                    columns={[
                                                        {
                                                            title: 'Period',
                                                            dataIndex: 'period',
                                                            key: 'period',
                                                            width: 100,
                                                            fixed: 'left'
                                                        },
                                                        {
                                                            title: 'Units',
                                                            dataIndex: 'units',
                                                            key: 'units',
                                                            width: 120,
                                                            align: 'right'
                                                        },
                                                        {
                                                            title: '24kW',
                                                            dataIndex: 'chargers24kW',
                                                            key: 'chargers24kW',
                                                            width: 80,
                                                            align: 'center'
                                                        },
                                                        {
                                                            title: '30kW',
                                                            dataIndex: 'chargers30kW',
                                                            key: 'chargers30kW',
                                                            width: 80,
                                                            align: 'center'
                                                        },
                                                        {
                                                            title: '50kW',
                                                            dataIndex: 'chargers50kW',
                                                            key: 'chargers50kW',
                                                            width: 80,
                                                            align: 'center'
                                                        },
                                                        {
                                                            title: '60kW',
                                                            dataIndex: 'chargers60kW',
                                                            key: 'chargers60kW',
                                                            width: 80,
                                                            align: 'center'
                                                        },
                                                        {
                                                            title: '120kW',
                                                            dataIndex: 'chargers120kW',
                                                            key: 'chargers120kW',
                                                            width: 80,
                                                            align: 'center'
                                                        },
                                                        {
                                                            title: '200kW',
                                                            dataIndex: 'chargers200kW',
                                                            key: 'chargers200kW',
                                                            width: 80,
                                                            align: 'center'
                                                        },
                                                        {
                                                            title: '240kW',
                                                            dataIndex: 'chargers240kW',
                                                            key: 'chargers240kW',
                                                            width: 80,
                                                            align: 'center'
                                                        },
                                                        {
                                                            title: 'Total',
                                                            dataIndex: 'totalChargers',
                                                            key: 'totalChargers',
                                                            width: 80,
                                                            align: 'center',
                                                            render: (value: number) => (
                                                                <Text strong style={{ color: COLORS.PRIMARY }}>
                                                                    {value}
                                                                </Text>
                                                            )
                                                        }
                                                    ]}
                                                    pagination={{
                                                        pageSize: 20,
                                                        showSizeChanger: true,
                                                        showQuickJumper: true,
                                                        showTotal: (total, range) => 
                                                            `${range[0]}-${range[1]} of ${total} items`
                                                    }}
                                                    scroll={{ x: 800, y: 400 }}
                                                    size="small"
                                                />
                                            ) : (
                                            <ReactECharts 
                                                key={`month-wise-report-${chartKey}`} 
                                                option={monthWiseReportOptions()} 
                                                style={{ height: '100%' }} 
                                            />
                                            )}
                                        </ChartCard>
                                    </Col>
                                </Row>

                                {/* Last row: Network Charger Performance Table */}
                                <Row gutter={[16, 16]} style={{ marginTop: 16 }}>
                                    <Col xs={24}>
                                        <div style={{ height: '420px' }}>
                                            <Card
                                                style={{ marginBottom: 0 }}
                                                title={
                                                    <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center' }}>
                                                        <span>Network Charger Performance</span>
                                                        <div style={{ display: 'flex', alignItems: 'center', gap: 8 }}>
                                                            <Text style={{ fontSize: 12, color: '#666' }}>Date</Text>
                                                            <Switch
                                                                size="small"
                                                                checked={makeTableView}
                                                                onChange={setMakeTableView}
                                                            />
                                                            <Text style={{ fontSize: 12, color: '#666' }}>Month</Text>
                                                        </div>
                                                    </div>
                                                }
                                                extra={
                                                    <Space>
                                                        <Button size="small" icon={<DownloadOutlined />}>
                                                            Export
                                                        </Button>
                                                    </Space>
                                                }
                                            >
                                                <Table
                                                    columns={[
                                                        { title: 'OEM', dataIndex: 'oem', key: 'oem' },
                                                        { title: 'Positive Stop %', dataIndex: 'positiveStop', key: 'positiveStop' },
                                                        { title: 'Negative Stop %', dataIndex: 'negativeStop', key: 'negativeStop' },
                                                        { title: 'Total Transactions', dataIndex: 'totalTransactions', key: 'totalTransactions' }
                                                    ]}
                                                    dataSource={[
                                                        { key: '1', oem: 'UFC', positiveStop: '91.23%', negativeStop: '8.77%', totalTransactions: '1000' },
                                                        { key: '2', oem: 'ABB', positiveStop: '85.74%', negativeStop: '14.26%', totalTransactions: '850' },
                                                        { key: '3', oem: 'Mindra', positiveStop: '81.52%', negativeStop: '18.48%', totalTransactions: '750' },
                                                        { key: '4', oem: 'Exicom', positiveStop: '64.90%', negativeStop: '35.10%', totalTransactions: '600' },
                                                        { key: '5', oem: 'Kempower', positiveStop: '86.54%', negativeStop: '13.46%', totalTransactions: '900' }
                                                    ]}
                                                    pagination={false}
                                                    size="small"
                                                    scroll={{ y: 300 }}
                                                    style={{
                                                        backgroundColor: '#fff'
                                                    }}
                                                    components={{
                                                        header: {
                                                            cell: (props: any) => (
                                                                <th {...props} style={{
                                                                    ...props.style,
                                                                    backgroundColor: '#fafafa',
                                                                    color: '#262626',
                                                                    fontWeight: 600,
                                                                    fontSize: '12px',
                                                                    borderBottom: '1px solid #f0f0f0',
                                                                    padding: '8px 12px',
                                                                    position: 'sticky',
                                                                    top: 0,
                                                                    zIndex: 1
                                                                }} />
                                                            )
                                                        }
                                                    }}
                                                />
                                            </Card>
                                        </div>
                                    </Col>
                                </Row>

                            </div>
                        )
                    }
                ]}
            />
        </div>
    );
};

export default Dashboard;
