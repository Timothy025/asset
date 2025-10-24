import React, { useState } from 'react';
import { Card, Row, Col, Tabs, DatePicker, Select, Space, Button, Typography, InputNumber, Input, Tooltip, Table, Switch, TreeSelect, Tag } from 'antd';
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

    // Filter state
    // Set default date range to last 7 days (excluding today)
    const getDefaultDateRange = (): [any, any] => {
        const today = dayjs();
        const sevenDaysAgo = today.subtract(7, 'day');
        return [sevenDaysAgo, today.subtract(1, 'day')]; // Exclude today
    };
    const [dateRange, setDateRange] = useState<[any, any] | null>(getDefaultDateRange());
    const [chargerType, setChargerType] = useState<string | undefined>(undefined);
    const [powerRating, setPowerRating] = useState<string | undefined>(undefined);
    const [assignee, setAssignee] = useState<string | undefined>(undefined);
    const [client, setClient] = useState<string | undefined>(undefined);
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
    const [mtbfTarget, setMtbfTarget] = useState<number>(1000);
    const [mttrTarget, setMttrTarget] = useState<number>(4);
    const [makeTableView, setMakeTableView] = useState<boolean>(false); // false = Date, true = Month
    const [networkPerformanceView, setNetworkPerformanceView] = useState<boolean>(false); // false = Date, true = Month
    const [lowUptimeView, setLowUptimeView] = useState<boolean>(false); // false = Date, true = Month
    const [selectedCPs, setSelectedCPs] = useState<string[]>([]);
    const [xAxisPerspective, setXAxisPerspective] = useState<string>('month');
    const [sortOrder, setSortOrder] = useState<string>('high-to-low');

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

        if (dateRange && dateRange[0] && dateRange[1]) {
            startDate = dateRange[0].toDate();
            endDate = dateRange[1].toDate();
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
        if (dateRange && dateRange[0] && dateRange[1]) {
            const daysDiff = Math.ceil((dateRange[1].toDate().getTime() - dateRange[0].toDate().getTime()) / (1000 * 60 * 60 * 24));
            totalProjects = Math.max(50, Math.min(300, Math.floor(daysDiff * 2))); // Scale based on date range
        }

        // Adjust based on other filters
        let filterMultiplier = 1;
        if (chargerType) filterMultiplier *= 0.8; // Fewer projects when filtering by type
        if (powerRating) filterMultiplier *= 0.9; // Fewer projects when filtering by power
        if (assignee) filterMultiplier *= 0.6; // Much fewer when filtering by assignee
        if (client) filterMultiplier *= 0.7; // Fewer when filtering by client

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
        
        if (chargerType === 'ac') {
            overdueCount = 8;
            onScheduleCount = 65;
        } else if (chargerType === 'dc') {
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

    const networkChargerPerformanceOptions = () => ({
        tooltip: { 
            trigger: 'axis',
            backgroundColor: '#2c2c2c',
            borderColor: '#2c2c2c',
            textStyle: {
                color: '#ffffff',
                fontSize: 12
            },
            formatter: function(params: any) {
                const oem = params[0].name;
                let result = `
                    <div style="color: #ffffff; font-size: 12px;">
                        <div style="font-weight: bold; margin-bottom: 8px; color: #ffffff;">
                            ${oem} - Network Performance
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
            data: ['UFC', 'ABB', 'Mindra', 'Exicom', 'Kempower', 'ADORDigatron', 'Chatura Energies', 'BrightBlu', 'Flextron', 'Siemens Masstech', 'Plugzmart', 'TellusPower', 'Amara Raja', 'Delta'],
            name: 'OEM',
            nameLocation: 'middle',
            nameGap: 50,
            axisLabel: { 
                rotate: 45,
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
                data: [91.23, 85.74, 81.52, 64.9, 86.54, 100, 100, 100, 90, 66.67, 100, 64.62, 25, 80.95],
                itemStyle: { color: COLORS.SUCCESS },
                label: { show: false }
            },
            {
                name: 'Negative Stop %',
                type: 'bar',
                stack: 'total',
                data: [8.77, 14.26, 18.48, 35.1, 13.46, 0, 0, 0, 10, 33.33, 0, 35.38, 75, 19.05],
                itemStyle: { color: COLORS.WARNING },
                label: { show: false }
            }
        ]
    });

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

    // Failed Transaction Analysis Chart Options
    const failedTransactionTypesOptions = () => ({
        tooltip: {
            trigger: 'item',
            backgroundColor: '#fff',
            borderColor: '#ccc',
            borderWidth: 1,
            textStyle: {
                color: '#333',
                fontSize: 12
            },
            formatter: function(params: any) {
                return `<div style="padding: 8px;">
                    <div style="font-weight: 600; color: #333; margin-bottom: 4px;">${params.name}</div>
                    <div style="color: #666;">Frequency: ${params.value}</div>
                    <div style="color: #666;">Percentage: ${params.percent}%</div>
                </div>`;
            }
        },
        series: [{
            name: 'Failed Transaction Types',
            type: 'wordCloud',
            sizeRange: [14, 60],
            rotationRange: [-45, 45],
            rotationStep: 15,
            gridSize: 6,
            shape: 'circle',
            width: '100%',
            height: '100%',
            textStyle: {
                fontFamily: 'Inter, -apple-system, BlinkMacSystemFont, sans-serif',
                fontWeight: '600'
            },
            emphasis: {
                focus: 'self',
                textStyle: {
                    shadowBlur: 15,
                    shadowColor: '#333',
                    fontWeight: 'bold'
                }
            },
            data: [
                { name: 'GUNALM_ELOCKFAIL', value: 45, textStyle: { color: '#ff6b35', fontSize: 24 } },
                { name: 'PLC_LOW_LEVEL_COMM_FAIL', value: 35, textStyle: { color: '#8e44ad', fontSize: 20 } },
                { name: 'EV_REQ_S1', value: 30, textStyle: { color: '#3498db', fontSize: 18 } },
                { name: 'EVDisconnected', value: 25, textStyle: { color: '#27ae60', fontSize: 16 } },
                { name: 'PARAM_CFG_FAILED', value: 20, textStyle: { color: '#e74c3c', fontSize: 14 } },
                { name: 'COMM_WITH_EV', value: 18, textStyle: { color: '#1abc9c', fontSize: 13 } },
                { name: 'Wrong CP Level', value: 15, textStyle: { color: '#f39c12', fontSize: 12 } },
                { name: 'INSULATE_INSPECT', value: 12, textStyle: { color: '#e67e22', fontSize: 11 } },
                { name: 'Error at Authentication stage', value: 10, textStyle: { color: '#95a5a6', fontSize: 10 } }
            ]
        }]
    });

    const failedTransactionsTimeOptions = () => ({
        tooltip: {
            trigger: 'axis',
            backgroundColor: '#fff',
            borderColor: '#ccc',
            borderWidth: 1,
            textStyle: {
                color: '#333',
                fontSize: 12
            },
            formatter: function(params: any) {
                const data = params[0];
                return `<div style="padding: 8px;">
                    <div style="font-weight: 600; color: #333; margin-bottom: 4px;">${data.axisValue}</div>
                    <div style="color: #666;">Failed Transactions: <span style="font-weight: 600; color: #e74c3c;">${data.value}</span></div>
                    <div style="color: #999; font-size: 11px;">Peak day: 19 Oct (165 failures)</div>
                </div>`;
            },
            axisPointer: {
                type: 'shadow',
                shadowStyle: {
                    color: 'rgba(0, 0, 0, 0.1)'
                }
            }
        },
        grid: {
            left: '8%',
            right: '8%',
            bottom: '15%',
            top: '15%',
            containLabel: true
        },
        xAxis: {
            type: 'category',
            data: ['16 Oct', '17 Oct', '18 Oct', '19 Oct', '20 Oct', '21 Oct', '22 Oct'],
            axisLabel: {
                fontSize: 11,
                color: '#666',
                fontWeight: '500'
            },
            axisLine: {
                lineStyle: { color: '#e8e8e8' }
            },
            axisTick: {
                lineStyle: { color: '#e8e8e8' }
            }
        },
        yAxis: {
            type: 'value',
            name: 'Failed Transactions',
            nameLocation: 'middle',
            nameGap: 40,
            nameTextStyle: {
                color: '#666',
                fontSize: 11,
                fontWeight: '600'
            },
            axisLabel: { 
                show: true,
                fontSize: 10,
                color: '#666'
            },
            axisLine: {
                lineStyle: { color: '#e8e8e8' }
            },
            splitLine: {
                lineStyle: { 
                    color: '#f5f5f5',
                    type: 'solid'
                }
            }
        },
        series: [{
            name: 'Failed Transactions',
            type: 'bar',
            data: [
                { value: 60, itemStyle: { color: '#3498db' } },
                { value: 100, itemStyle: { color: '#3498db' } },
                { value: 110, itemStyle: { color: '#f39c12' } },
                { value: 165, itemStyle: { color: '#e74c3c' } },
                { value: 100, itemStyle: { color: '#3498db' } },
                { value: 115, itemStyle: { color: '#f39c12' } },
                { value: 120, itemStyle: { color: '#f39c12' } }
            ],
            barWidth: '60%',
            label: { 
                show: true,
                position: 'top',
                fontSize: 10,
                color: '#666',
                fontWeight: '600'
            },
            emphasis: {
                itemStyle: {
                    shadowBlur: 10,
                    shadowColor: 'rgba(0, 0, 0, 0.3)'
                }
            }
        }]
    });

    // Month Wise Report Data
    const monthWiseReportData = [
        { key: '1', month: 'Jan-21', units: 70, value: '1,602', valuePerUnit: 23, occupancy: 0, power24: 1, power30: 0, power50: 1, power60: 0, power120: 0, power200: 0, power240: 0 },
        { key: '2', month: 'Feb-21', units: 1088, value: '23,189', valuePerUnit: 21, occupancy: 3, power24: 1, power30: 0, power50: 2, power60: 0, power120: 0, power200: 0, power240: 0 },
        { key: '3', month: 'Mar-21', units: 2353, value: '39,001', valuePerUnit: 17, occupancy: 5, power24: 3, power30: 0, power50: 2, power60: 0, power120: 0, power200: 0, power240: 0 },
        { key: '4', month: 'Apr-21', units: 2423, value: '43,239', valuePerUnit: 18, occupancy: 4, power24: 3, power30: 0, power50: 3, power60: 0, power120: 0, power200: 0, power240: 0 },
        { key: '5', month: 'May-21', units: 407, value: '8,061', valuePerUnit: 20, occupancy: 0, power24: 3, power30: 0, power50: 4, power60: 0, power120: 0, power200: 0, power240: 0 },
        { key: '6', month: 'Jun-21', units: 1087, value: '20,164', valuePerUnit: 19, occupancy: 1, power24: 3, power30: 0, power50: 5, power60: 0, power120: 0, power200: 0, power240: 0 },
        { key: '7', month: 'Jul-21', units: 6485, value: '1,47,932', valuePerUnit: 23, occupancy: 5, power24: 3, power30: 0, power50: 7, power60: 0, power120: 0, power200: 0, power240: 0 },
        { key: '8', month: 'Aug-21', units: 9547, value: '2,18,893', valuePerUnit: 23, occupancy: 8, power24: 3, power30: 0, power50: 7, power60: 0, power120: 0, power200: 0, power240: 0 },
        { key: '9', month: 'Sep-21', units: 11526, value: '2,63,213', valuePerUnit: 23, occupancy: 7, power24: 5, power30: 0, power50: 8, power60: 0, power120: 0, power200: 0, power240: 0 },
        { key: '10', month: 'Oct-21', units: 15700, value: '3,51,965', valuePerUnit: 22, occupancy: 10, power24: 6, power30: 0, power50: 8, power60: 0, power120: 0, power200: 0, power240: 0 },
        { key: '11', month: 'Nov-21', units: 18887, value: '3,58,148', valuePerUnit: 19, occupancy: 9, power24: 10, power30: 0, power50: 10, power60: 0, power120: 0, power200: 0, power240: 0 },
        { key: '12', month: 'Dec-21', units: 26320, value: '5,10,889', valuePerUnit: 19, occupancy: 10, power24: 14, power30: 0, power50: 11, power60: 0, power120: 0, power200: 0, power240: 0 },
        { key: '13', month: 'Jan-22', units: 22261, value: '4,43,710', valuePerUnit: 20, occupancy: 8, power24: 16, power30: 0, power50: 11, power60: 0, power120: 0, power200: 0, power240: 0 },
        { key: '14', month: 'Feb-22', units: 29986, value: '5,92,767', valuePerUnit: 20, occupancy: 9, power24: 17, power30: 0, power50: 13, power60: 0, power120: 0, power200: 0, power240: 0 },
        { key: '15', month: 'Mar-22', units: 44601, value: '8,82,232', valuePerUnit: 20, occupancy: 11, power24: 24, power30: 0, power50: 15, power60: 0, power120: 0, power200: 0, power240: 0 },
        { key: '16', month: 'Apr-22', units: 55716, value: '11,18,606', valuePerUnit: 20, occupancy: 14, power24: 24, power30: 0, power50: 15, power60: 0, power120: 0, power200: 0, power240: 0 },
        { key: '17', month: 'May-22', units: 63211, value: '13,41,475', valuePerUnit: 21, occupancy: 15, power24: 29, power30: 0, power50: 15, power60: 0, power120: 0, power200: 0, power240: 0 },
        { key: '18', month: 'Jun-22', units: 64827, value: '13,47,218', valuePerUnit: 21, occupancy: 13, power24: 30, power30: 1, power50: 18, power60: 0, power120: 0, power200: 0, power240: 0 },
        { key: '19', month: 'Jul-22', units: 64757, value: '12,97,670', valuePerUnit: 20, occupancy: 12, power24: 32, power30: 2, power50: 20, power60: 0, power120: 0, power200: 0, power240: 0 },
        { key: '20', month: 'Aug-22', units: 76674, value: '15,76,483', valuePerUnit: 21, occupancy: 13, power24: 36, power30: 2, power50: 21, power60: 0, power120: 0, power200: 0, power240: 0 },
        { key: '21', month: 'Sep-22', units: 79470, value: '16,88,624', valuePerUnit: 21, occupancy: 13, power24: 36, power30: 2, power50: 23, power60: 0, power120: 0, power200: 0, power240: 0 },
        { key: '22', month: 'Oct-22', units: 94055, value: '20,89,903', valuePerUnit: 22, occupancy: 15, power24: 39, power30: 2, power50: 23, power60: 0, power120: 0, power200: 0, power240: 0 },
        { key: '23', month: 'Nov-22', units: 90384, value: '20,26,964', valuePerUnit: 22, occupancy: 14, power24: 40, power30: 2, power50: 23, power60: 0, power120: 0, power200: 0, power240: 0 },
        { key: '24', month: 'Dec-22', units: 127827, value: '29,39,460', valuePerUnit: 23, occupancy: 18, power24: 46, power30: 2, power50: 24, power60: 0, power120: 0, power200: 0, power240: 0 },
        { key: '25', month: 'Jan-23', units: 142779, value: '32,47,204', valuePerUnit: 23, occupancy: 19, power24: 49, power30: 2, power50: 25, power60: 0, power120: 0, power200: 0, power240: 0 },
        { key: '26', month: 'Feb-23', units: 156369, value: '35,75,750', valuePerUnit: 23, occupancy: 21, power24: 50, power30: 2, power50: 25, power60: 0, power120: 0, power200: 0, power240: 0 },
        { key: '27', month: 'Mar-23', units: 140975, value: '32,02,869', valuePerUnit: 23, occupancy: 17, power24: 56, power30: 3, power50: 26, power60: 0, power120: 0, power200: 0, power240: 0 },
        { key: '28', month: 'Apr-23', units: 162542, value: '36,05,045', valuePerUnit: 22, occupancy: 19, power24: 56, power30: 3, power50: 29, power60: 0, power120: 0, power200: 0, power240: 0 },
        { key: '29', month: 'May-23', units: 182991, value: '40,84,842', valuePerUnit: 22, occupancy: 20, power24: 56, power30: 3, power50: 31, power60: 0, power120: 0, power200: 0, power240: 0 },
        { key: '30', month: 'Jun-23', units: 167481, value: '37,48,154', valuePerUnit: 22, occupancy: 18, power24: 59, power30: 3, power50: 32, power60: 0, power120: 0, power200: 0, power240: 0 },
        { key: '31', month: 'Jul-23', units: 175149, value: '39,24,825', valuePerUnit: 22, occupancy: 18, power24: 60, power30: 4, power50: 32, power60: 1, power120: 0, power200: 0, power240: 0 },
        { key: '32', month: 'Aug-23', units: 197818, value: '44,37,264', valuePerUnit: 22, occupancy: 20, power24: 60, power30: 4, power50: 32, power60: 1, power120: 0, power200: 0, power240: 0 },
        { key: '33', month: 'Sep-23', units: 168544, value: '38,49,361', valuePerUnit: 23, occupancy: 16, power24: 57, power30: 7, power50: 34, power60: 3, power120: 0, power200: 0, power240: 0 },
        { key: '34', month: 'Oct-23', units: 206562, value: '46,49,460', valuePerUnit: 23, occupancy: 18, power24: 56, power30: 12, power50: 35, power60: 5, power120: 0, power200: 0, power240: 0 },
        { key: '35', month: 'Nov-23', units: 193657, value: '42,95,088', valuePerUnit: 22, occupancy: 16, power24: 60, power30: 12, power50: 33, power60: 8, power120: 0, power200: 0, power240: 0 },
        { key: '36', month: 'Dec-23', units: 236155, value: '52,91,992', valuePerUnit: 22, occupancy: 20, power24: 60, power30: 12, power50: 34, power60: 8, power120: 0, power200: 0, power240: 0 },
        { key: '37', month: 'Jan-24', units: 241910, value: '54,23,741', valuePerUnit: 22, occupancy: 19, power24: 62, power30: 13, power50: 36, power60: 10, power120: 0, power200: 0, power240: 0 },
        { key: '38', month: 'Feb-24', units: 219271, value: '49,29,459', valuePerUnit: 22, occupancy: 17, power24: 61, power30: 12, power50: 36, power60: 11, power120: 0, power200: 0, power240: 0 },
        { key: '39', month: 'Mar-24', units: 235565, value: '53,10,438', valuePerUnit: 23, occupancy: 17, power24: 61, power30: 12, power50: 37, power60: 12, power120: 1, power200: 0, power240: 0 },
        { key: '40', month: 'Apr-24', units: 266658, value: '60,16,886', valuePerUnit: 23, occupancy: 19, power24: 58, power30: 11, power50: 37, power60: 16, power120: 2, power200: 0, power240: 0 },
        { key: '41', month: 'May-24', units: 284476, value: '64,18,966', valuePerUnit: 23, occupancy: 18, power24: 59, power30: 12, power50: 36, power60: 20, power120: 3, power200: 0, power240: 1 },
        { key: '42', month: 'Jun-24', units: 255122, value: '57,78,043', valuePerUnit: 23, occupancy: 16, power24: 59, power30: 12, power50: 36, power60: 21, power120: 3, power200: 0, power240: 1 },
        { key: '43', month: 'Jul-24', units: 248387, value: '56,27,173', valuePerUnit: 23, occupancy: 15, power24: 58, power30: 13, power50: 36, power60: 25, power120: 3, power200: 0, power240: 1 },
        { key: '44', month: 'Aug-24', units: 264399, value: '60,12,276', valuePerUnit: 23, occupancy: 14, power24: 58, power30: 15, power50: 36, power60: 31, power120: 3, power200: 0, power240: 1 },
        { key: '45', month: 'Sep-24', units: 279696, value: '62,85,834', valuePerUnit: 22, occupancy: 14, power24: 58, power30: 14, power50: 35, power60: 37, power120: 5, power200: 1, power240: 1 },
        { key: '46', month: 'Oct-24', units: 292260, value: '65,68,392', valuePerUnit: 22, occupancy: 13, power24: 60, power30: 13, power50: 34, power60: 41, power120: 6, power200: 2, power240: 1 },
        { key: '47', month: 'Nov-24', units: 307703, value: '68,58,759', valuePerUnit: 22, occupancy: 13, power24: 61, power30: 14, power50: 33, power60: 48, power120: 8, power200: 2, power240: 1 },
        { key: '48', month: 'TOTAL', units: 5936131, value: '13,24,73,229', valuePerUnit: 22, occupancy: 16, power24: 61, power30: 14, power50: 33, power60: 48, power120: 8, power200: 2, power240: 1 }
    ];

    return (
        <div className="dashboard-page" style={{ height: '100vh', overflow: 'hidden' }}>
            <PageHeader
                title="Dashboard"
                breadcrumbs={[
                    { title: 'Dashboard' }
                ]}
            />

            {/* Dashboard Content */}
            <div style={{ height: 'calc(100vh - 120px)', overflow: 'auto' }}>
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
                                    zIndex: 100,
                                    backgroundColor: '#ffffff',
                                    boxShadow: '0 2px 8px rgba(0, 0, 0, 0.1)'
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
                                                    value={dateRange}
                                                    onChange={setDateRange}
                                                    style={{ width: 240 }}
                                                />
                                            </div>

                                            <div style={{ display: 'flex', alignItems: 'center', gap: 8 }}>
                                                <Text>Assignee:</Text>
                                                <Select
                                                    value={assignee}
                                                    onChange={setAssignee}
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
                                                    value={chargerType}
                                                    onChange={setChargerType}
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
                                                <Text>Sort:</Text>
                                                <Select
                                                    value={sortOrder}
                                                    onChange={setSortOrder}
                                                    style={{ width: 140 }}
                                                >
                                                    <Option value="high-to-low">High to Low</Option>
                                                    <Option value="low-to-high">Low to High</Option>
                                                </Select>
                                            </div>

                                            <Button
                                                type="primary"
                                                size="small"
                                                style={{ backgroundColor: '#E23151', borderColor: '#E23151' }}
                                                onClick={() => {
                                                    console.log('Applying installation filters:', { dateRange, assignee, chargerType, xAxisPerspective, sortOrder });
                                                    setChartKey(prev => prev + 1);
                                                }}
                                            >
                                                Apply Filters
                                            </Button>

                                            <Button
                                                size="small"
                                                onClick={() => {
                                                    setDateRange(null);
                                                    setAssignee(undefined);
                                                    setChargerType(undefined);
                                                    setXAxisPerspective('month');
                                                    setSortOrder('high-to-low');
                                                }}
                                            >
                                                Clear All
                                            </Button>
                                        </Space>
                                    </div>
                                </Card>

                                {/* Top row: Project Pipeline Funnel - Full width */}
                                <Row gutter={[16, 16]}>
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
                                    zIndex: 100,
                                    backgroundColor: '#ffffff',
                                    boxShadow: '0 2px 8px rgba(0, 0, 0, 0.1)'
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
                                                    value={dateRange}
                                                    onChange={setDateRange}
                                                    style={{ width: 240 }}
                                                />
                                            </div>

                                            <div style={{ display: 'flex', alignItems: 'center', gap: 8 }}>
                                                <Text>Assignee:</Text>
                                                <Select
                                                    value={assignee}
                                                    onChange={setAssignee}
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
                                                    value={chargerType}
                                                    onChange={setChargerType}
                                                    placeholder="All Types"
                                                    style={{ width: 120 }}
                                                    allowClear
                                                >
                                                    <Option value="ac">AC</Option>
                                                    <Option value="dc">DC</Option>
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
                                                <Text>Sort:</Text>
                                                <Select
                                                    value={sortOrder}
                                                    onChange={setSortOrder}
                                                    style={{ width: 140 }}
                                                >
                                                    <Option value="high-to-low">High to Low</Option>
                                                    <Option value="low-to-high">Low to High</Option>
                                                </Select>
                                            </div>

                                            <Button
                                                type="primary"
                                                size="small"
                                                style={{ backgroundColor: '#E23151', borderColor: '#E23151' }}
                                                onClick={() => {
                                                    console.log('Applying preventive and service filters:', { dateRange, assignee, chargerType, xAxisPerspective, sortOrder });
                                                    setChartKey(prev => prev + 1);
                                                }}
                                            >
                                                Apply Filters
                                            </Button>

                                            <Button
                                                size="small"
                                                onClick={() => {
                                                    setDateRange(null);
                                                    setAssignee(undefined);
                                                    setChargerType(undefined);
                                                    setXAxisPerspective('month');
                                                    setSortOrder('high-to-low');
                                                }}
                                            >
                                                Clear All
                                            </Button>
                                        </Space>
                                    </div>
                                </Card>

                                {/* Service & Maintenance Charts */}
                                {/* Top row: Status Distribution */}
                                <Row gutter={[16, 16]}>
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
                                    zIndex: 100,
                                    backgroundColor: '#ffffff',
                                    boxShadow: '0 2px 8px rgba(0, 0, 0, 0.1)'
                                }}>
                                    <div style={{ display: 'flex', alignItems: 'center', gap: 16, flexWrap: 'wrap' }}>
                                        <Space size="middle" wrap>
                                            <div style={{ display: 'flex', alignItems: 'center', gap: 8 }}>
                                                <Text>Date Range:</Text>
                                                <RangePicker
                                                    value={dateRange}
                                                    onChange={setDateRange}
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
                                                <Text>Sort:</Text>
                                                <Select
                                                    value={sortOrder}
                                                    onChange={setSortOrder}
                                                    style={{ width: 140 }}
                                                >
                                                    <Option value="high-to-low">High to Low</Option>
                                                    <Option value="low-to-high">Low to High</Option>
                                                </Select>
                                            </div>

                                            <Button
                                                type="primary"
                                                size="small"
                                                style={{ backgroundColor: '#E23151', borderColor: '#E23151' }}
                                                onClick={() => {
                                                    console.log('Applying asset filters:', { 
                                                        dateRange, stationCpidHierarchy, serialNumber, 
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
                                                    setDateRange(null);
                                                    setStationCpidHierarchy([]);
                                                    setSerialNumber(undefined);
                                                    setConnectorType(undefined);
                                                    setMakeModelHierarchy([]);
                                                    setStateName(undefined);
                                                }}
                                            >
                                                Clear All
                                            </Button>
                                        </Space>
                                    </div>
                                </Card>

                                {/* Assets Dashboard Charts */}
                                {/* Top row: Availability & Performance */}
                                <Row gutter={[16, 16]}>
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

                                {/* Third row: Network Performance */}
                                <Row gutter={[16, 16]} style={{ marginTop: 16 }}>
                                    <Col xs={24}>
                                        <ChartCard
                                            title="Network Charger Performance"
                                            onDownload={() => handleDownloadChart('Network Charger Performance', 'png')}
                                            actions={
                                                <Space size={8} style={{ marginRight: 8 }}>
                                                    <div style={{ display: 'flex', alignItems: 'center', gap: 4 }}>
                                                        <Text style={{ fontSize: 12, color: '#666' }}>Date</Text>
                                                        <Switch
                                                            size="small"
                                                            checked={networkPerformanceView}
                                                            onChange={setNetworkPerformanceView}
                                                        />
                                                        <Text style={{ fontSize: 12, color: '#666' }}>Month</Text>
                                                    </div>
                                                </Space>
                                            }
                                        >
                                            <ReactECharts key={`network-performance-${chartKey}`} option={networkChargerPerformanceOptions()} style={{ height: '100%' }} />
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

                                {/* Fifth row: Low Uptime CPs */}
                                <Row gutter={[16, 16]} style={{ marginTop: 16 }}>
                                    <Col xs={24}>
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
                                </Row>

                                {/* Sixth row: Network Performance Table */}
                                <Row gutter={[16, 16]} style={{ marginTop: 16 }}>
                                    <Col xs={24}>
                                        <div style={{ height: '420px' }}>
                                            <Card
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

                                {/* Failed Transaction Analysis */}
                                <Row gutter={[16, 16]} style={{ marginTop: 16 }}>
                                    <Col xs={24}>
                                        <Card 
                                            title="Failed Transaction Analysis"
                                            style={{ marginBottom: 16 }}
                                            extra={
                                                <Space>
                                                    <Button 
                                                        type="primary" 
                                                        size="small"
                                                        icon={<DownloadOutlined />}
                                                        onClick={() => handleDownloadChart('Failed Transaction Analysis', 'png')}
                                                    >
                                                        Export Analysis
                                                    </Button>
                                                </Space>
                                            }
                                        >
                                            <Row gutter={[24, 24]}>
                                                <Col xs={24} lg={12}>
                                                    <div style={{ 
                                                        backgroundColor: '#f8f9fa', 
                                                        borderRadius: '8px', 
                                                        padding: '20px',
                                                        border: '1px solid #e9ecef',
                                                        height: '400px'
                                                    }}>
                                                        <div style={{ 
                                                            marginBottom: '16px',
                                                            display: 'flex',
                                                            alignItems: 'center',
                                                            justifyContent: 'space-between'
                                                        }}>
                                                            <h4 style={{ 
                                                                margin: 0, 
                                                                color: '#495057',
                                                                fontSize: '16px',
                                                                fontWeight: 600
                                                            }}>
                                                                Failed Transaction Types
                                                            </h4>
                                                            <Tag color="orange" style={{ fontSize: '12px' }}>
                                                                Word Cloud
                                                            </Tag>
                                                        </div>
                                                        <ReactECharts 
                                                            key={`failed-transaction-types-${chartKey}`} 
                                                            option={failedTransactionTypesOptions()} 
                                                            style={{ height: '320px' }} 
                                                        />
                                                    </div>
                                                </Col>
                                                <Col xs={24} lg={12}>
                                                    <div style={{ 
                                                        backgroundColor: '#f8f9fa', 
                                                        borderRadius: '8px', 
                                                        padding: '20px',
                                                        border: '1px solid #e9ecef',
                                                        height: '400px'
                                                    }}>
                                                        <div style={{ 
                                                            marginBottom: '16px',
                                                            display: 'flex',
                                                            alignItems: 'center',
                                                            justifyContent: 'space-between'
                                                        }}>
                                                            <h4 style={{ 
                                                                margin: 0, 
                                                                color: '#495057',
                                                                fontSize: '16px',
                                                                fontWeight: 600
                                                            }}>
                                                                Failed Transactions Over Time
                                                            </h4>
                                                            <Tag color="blue" style={{ fontSize: '12px' }}>
                                                                Bar Chart
                                                            </Tag>
                                                        </div>
                                                        <ReactECharts 
                                                            key={`failed-transactions-time-${chartKey}`} 
                                                            option={failedTransactionsTimeOptions()} 
                                                            style={{ height: '320px' }} 
                                                        />
                                                    </div>
                                                </Col>
                                            </Row>
                                        </Card>
                                    </Col>
                                </Row>

                                {/* Month Wise Report */}
                                <Row gutter={[16, 16]} style={{ marginTop: 16 }}>
                                    <Col xs={24}>
                                        <Card 
                                            title="Month Wise Report 2021-2024"
                                            style={{ marginBottom: 16 }}
                                            extra={
                                                <Button 
                                                    type="primary" 
                                                    size="small"
                                                    icon={<DownloadOutlined />}
                                                    onClick={() => handleDownloadChart('Month Wise Report', 'png')}
                                                >
                                                    Export
                                                </Button>
                                            }
                                        >
                                            <Table
                                                columns={[
                                                    { title: 'Month', dataIndex: 'month', key: 'month', width: 120, fixed: 'left' },
                                                    { title: 'Units', dataIndex: 'units', key: 'units', width: 100, align: 'right' },
                                                    { title: 'Value', dataIndex: 'value', key: 'value', width: 120, align: 'right' },
                                                    { title: 'Value/units', dataIndex: 'valuePerUnit', key: 'valuePerUnit', width: 120, align: 'right' },
                                                    { title: 'Occupancy %', dataIndex: 'occupancy', key: 'occupancy', width: 120, align: 'right' },
                                                    { title: '24kW', dataIndex: 'power24', key: 'power24', width: 80, align: 'right' },
                                                    { title: '30kW', dataIndex: 'power30', key: 'power30', width: 80, align: 'right' },
                                                    { title: '50kW', dataIndex: 'power50', key: 'power50', width: 80, align: 'right' },
                                                    { title: '60kW', dataIndex: 'power60', key: 'power60', width: 80, align: 'right' },
                                                    { title: '120kW', dataIndex: 'power120', key: 'power120', width: 80, align: 'right' },
                                                    { title: '200kW', dataIndex: 'power200', key: 'power200', width: 80, align: 'right' },
                                                    { title: '240kW', dataIndex: 'power240', key: 'power240', width: 80, align: 'right' }
                                                ]}
                                                dataSource={monthWiseReportData}
                                                pagination={{ pageSize: 20, showSizeChanger: true }}
                                                size="small"
                                                scroll={{ x: 1200, y: 400 }}
                                                style={{ backgroundColor: '#fff' }}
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
                                    </Col>
                                </Row>

                            </div>
                        )
                    }
                ]}
            />
            </div>
        </div>
    );
};

export default Dashboard;
