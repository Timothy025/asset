import React, { useState } from 'react';
import { Card, Row, Col, Tabs, DatePicker, Select, Space, Button, Typography } from 'antd';
import { BarChartOutlined, FilterOutlined } from '@ant-design/icons';
import PageHeader from '../../components/PageHeader/PageHeader';
import ReactECharts from 'echarts-for-react';
import ChartCard from '../../components/ChartCard/ChartCard';
import dayjs from 'dayjs';
import './Dashboard.css';

const { RangePicker } = DatePicker;
const { Option } = Select;
const { Text } = Typography;

const Dashboard: React.FC = () => {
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

    // Chart time grain state
    const [timeGrain, setTimeGrain] = useState<string>('daily');

    // Force chart re-render when filters change
    const [chartKey, setChartKey] = useState<number>(0);

    // Mock data for filter options
    const chargerTypes = ['AC', 'DC'];
    const powerRatings = ['7kW', '22kW', '60kW', '120kW', '150kW+'];
    const assignees = ['John Smith', 'Sarah Johnson', 'Mike Wilson', 'Lisa Brown', 'David Lee'];
    const clients = ['Client A', 'Client B', 'Client C', 'Client D', 'Client E'];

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
    const handleDownloadChart = (chartTitle: string, format: 'png' | 'csv' = 'png') => {
        console.log(`Downloading ${chartTitle} as ${format.toUpperCase()}`);
        // Here you would implement actual download logic
        // For now, we'll just show a message
        alert(`Downloading ${chartTitle} as ${format.toUpperCase()}`);
    };

    // Placeholder ECharts options
    const timeSeriesOptions = (title: string) => ({
        title: { show: false },
        tooltip: { trigger: 'axis' },
        grid: { left: 32, right: 16, top: 16, bottom: 80 },
        xAxis: { type: 'category', data: generateTimeData(timeGrain) },
        yAxis: { type: 'value' },
        series: [
            { name: 'Actual', type: 'line', smooth: true, data: [120, 132, 101, 134, 90, 230] },
            { name: 'Target', type: 'line', smooth: true, data: [110, 120, 115, 130, 125, 140] }
        ],
        legend: { bottom: 20, itemGap: 30, textStyle: { fontSize: 12 } }
    });

    const barOptions = (categories: string[], title?: string) => ({
        title: { show: false },
        tooltip: { trigger: 'axis' },
        grid: { left: 32, right: 16, top: 16, bottom: 32 },
        xAxis: { type: 'category', data: generateTimeData(timeGrain) },
        yAxis: { type: 'value' },
        series: [{ type: 'bar', data: generateTimeData(timeGrain).map(() => Math.floor(Math.random() * 100)) }]
    });

    const groupedBarOptions = (categories: string[]) => ({
        tooltip: { trigger: 'axis' },
        grid: { left: 32, right: 16, top: 16, bottom: 80 },
        xAxis: { type: 'category', data: generateTimeData(timeGrain) },
        yAxis: { type: 'value' },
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
        yAxis: { type: 'value' },
        legend: { bottom: 20, itemGap: 30, textStyle: { fontSize: 12 } },
        series: seriesNames.map((s) => ({
            name: s,
            type: 'bar',
            stack: 'total',
            data: categories.map(() => Math.floor(Math.random() * 100))
        }))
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
                color: (params: any) => {
                    // Color gradient based on cycle time
                    const colors = ['#52c41a', '#faad14', '#ff7875'];
                    const value = params.value;
                    if (value <= 8) return colors[0]; // Green for fast
                    if (value <= 15) return colors[1]; // Yellow for medium
                    return colors[2]; // Red for slow
                }
            },
            label: {
                show: true,
                position: 'right',
                formatter: '{c} days'
            }
        }]
    });

    const donutOptions = (name: string, segments: { name: string; value: number }[]) => ({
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
        yAxis: { type: 'value' },
        legend: { bottom: 20, itemGap: 30, textStyle: { fontSize: 12 } },
        series: seriesNames.map((s) => ({
            name: s,
            type: 'bar',
            stack: 'mix',
            data: generateTimeData(timeGrain).map(() => Math.floor(Math.random() * 100))
        }))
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
                sort: 'descending',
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
                    { value: drafts, name: 'Drafts', itemStyle: { color: '#ff7875' } },
                    { value: inProgress, name: 'In Progress', itemStyle: { color: '#faad14' } },
                    { value: completed, name: 'Completed', itemStyle: { color: '#52c41a' } }
                ]
            }]
        };
    };

    // Service & Maintenance Dashboard Chart Options
    const serviceStatusOptions = () => ({
        tooltip: { trigger: 'item' },
        grid: { left: 16, right: 16, top: 16, bottom: 100 },
        legend: { bottom: 20, itemGap: 20, textStyle: { fontSize: 11 } },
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
                { value: 45, name: 'Open', itemStyle: { color: '#ff7875' } },
                { value: 32, name: 'Assigned', itemStyle: { color: '#faad14' } },
                { value: 28, name: 'Working', itemStyle: { color: '#1890ff' } },
                { value: 15, name: 'Under Review', itemStyle: { color: '#722ed1' } },
                { value: 67, name: 'Completed', itemStyle: { color: '#52c41a' } }
            ]
        }]
    });

    const serviceStatusTimeOptions = () => ({
        tooltip: { trigger: 'axis' },
        grid: { left: 32, right: 16, top: 16, bottom: 100 },
        xAxis: { type: 'category', data: generateTimeData(timeGrain) },
        yAxis: { type: 'value' },
        legend: { bottom: 20, itemGap: 20, textStyle: { fontSize: 11 } },
        series: [
            { name: 'Open', type: 'line', stack: 'status', areaStyle: {}, data: generateTimeData(timeGrain).map(() => Math.floor(Math.random() * 20 + 10)) },
            { name: 'Assigned', type: 'line', stack: 'status', areaStyle: {}, data: generateTimeData(timeGrain).map(() => Math.floor(Math.random() * 15 + 5)) },
            { name: 'Working', type: 'line', stack: 'status', areaStyle: {}, data: generateTimeData(timeGrain).map(() => Math.floor(Math.random() * 25 + 15)) },
            { name: 'Under Review', type: 'line', stack: 'status', areaStyle: {}, data: generateTimeData(timeGrain).map(() => Math.floor(Math.random() * 10 + 5)) },
            { name: 'Completed', type: 'line', stack: 'status', areaStyle: {}, data: generateTimeData(timeGrain).map(() => Math.floor(Math.random() * 30 + 20)) }
        ]
    });

    const technicianProductivityOptions = () => ({
        tooltip: { trigger: 'axis' },
        grid: { left: 32, right: 16, top: 16, bottom: 80 },
        xAxis: {
            type: 'category',
            data: ['John Smith', 'Sarah Johnson', 'Mike Wilson', 'Lisa Brown', 'David Lee', 'Emma Davis'],
            axisLabel: { rotate: 45 }
        },
        yAxis: { type: 'value', name: 'Jobs Completed per Day' },
        legend: { show: false },
        series: [{
            name: 'Jobs Completed per Day',
            type: 'bar',
            data: [3.2, 4.1, 2.8, 3.9, 3.5, 4.3],
            itemStyle: {
                color: (params: any) => {
                    const colors = ['#52c41a', '#faad14', '#ff7875'];
                    const value = params.value;
                    if (value >= 4) return colors[0]; // Green for high productivity
                    if (value >= 3) return colors[1]; // Yellow for medium
                    return colors[2]; // Red for low
                }
            },
            label: {
                show: true,
                position: 'top',
                formatter: '{c}'
            }
        }]
    });

    const jobDurationOptions = () => ({
        tooltip: { trigger: 'axis' },
        grid: { left: 32, right: 16, top: 16, bottom: 80 },
        xAxis: { type: 'category', data: ['Installation', 'Maintenance', 'Repair'] },
        yAxis: { type: 'value', name: 'Hours' },
        legend: { show: false },
        series: [{
            name: 'Average Duration',
            type: 'bar',
            data: [4.5, 2.2, 3.8],
            itemStyle: {
                color: (params: any) => {
                    const colors = ['#52c41a', '#faad14', '#ff7875'];
                    const value = params.value;
                    if (value <= 2.5) return colors[0]; // Green for fast
                    if (value <= 4) return colors[1]; // Yellow for medium
                    return colors[2]; // Red for slow
                }
            },
            label: {
                show: true,
                position: 'top',
                formatter: '{c}h'
            }
        }]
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
                { value: 78, name: 'First-Time Fix', itemStyle: { color: '#52c41a' } },
                { value: 22, name: 'Requires Revisit', itemStyle: { color: '#ff7875' } }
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
                { value: 85, name: 'Within SLA', itemStyle: { color: '#52c41a' } },
                { value: 15, name: 'SLA Breached', itemStyle: { color: '#ff7875' } }
            ]
        }]
    });

    const slaActualsOptions = () => ({
        tooltip: { trigger: 'axis' },
        grid: { left: 32, right: 16, top: 16, bottom: 100 },
        xAxis: { type: 'category', data: generateTimeData(timeGrain) },
        yAxis: { type: 'value', name: 'Hours' },
        legend: { bottom: 20, itemGap: 20, textStyle: { fontSize: 11 } },
        series: [
            {
                name: 'SLA Target',
                type: 'line',
                smooth: true,
                data: generateTimeData(timeGrain).map(() => 4), // 4 hour SLA
                lineStyle: { color: '#ff7875', type: 'dashed' }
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
    const uptimeOptions = () => ({
        tooltip: { trigger: 'axis' },
        grid: { left: 32, right: 16, top: 16, bottom: 100 },
        xAxis: { type: 'category', data: generateTimeData(timeGrain) },
        yAxis: { type: 'value', name: 'Uptime %', min: 0, max: 100 },
        legend: { bottom: 20, itemGap: 20, textStyle: { fontSize: 11 } },
        series: [
            { name: 'Uptime %', type: 'bar', data: generateTimeData(timeGrain).map(() => Math.floor(Math.random() * 20 + 80)) },
            { name: 'Target (95%)', type: 'line', data: generateTimeData(timeGrain).map(() => 95), lineStyle: { color: '#ff7875', type: 'dashed' } }
        ]
    });

    const sessionsOptions = () => ({
        tooltip: { trigger: 'axis' },
        grid: { left: 32, right: 16, top: 16, bottom: 100 },
        xAxis: { type: 'category', data: generateTimeData(timeGrain) },
        yAxis: { type: 'value', name: 'Sessions' },
        legend: { bottom: 20, itemGap: 20, textStyle: { fontSize: 11 } },
        series: [
            { name: 'Normal Sessions', type: 'bar', stack: 'sessions', data: generateTimeData(timeGrain).map(() => Math.floor(Math.random() * 50 + 100)) },
            { name: 'Failed Sessions', type: 'bar', stack: 'sessions', data: generateTimeData(timeGrain).map(() => Math.floor(Math.random() * 10 + 5)), itemStyle: { color: '#ff7875' } }
        ]
    });

    const mtbfOptions = () => ({
        tooltip: { trigger: 'axis' },
        grid: { left: 32, right: 16, top: 16, bottom: 80 },
        xAxis: {
            type: 'category',
            data: ['Charger-001', 'Charger-002', 'Charger-003', 'Charger-004', 'Charger-005'],
            axisLabel: { rotate: 45 }
        },
        yAxis: { type: 'value', name: 'Hours' },
        legend: { show: false },
        series: [{
            name: 'MTBF (Hours)',
            type: 'bar',
            data: [120, 95, 150, 88, 135],
            itemStyle: {
                color: (params: any) => {
                    const colors = ['#52c41a', '#faad14', '#ff7875'];
                    const value = params.value;
                    if (value >= 120) return colors[0]; // Green for high MTBF
                    if (value >= 90) return colors[1]; // Yellow for medium
                    return colors[2]; // Red for low
                }
            },
            label: {
                show: true,
                position: 'top',
                formatter: '{c}h'
            }
        }]
    });

    const mttrOptions = () => ({
        tooltip: { trigger: 'axis' },
        grid: { left: 32, right: 16, top: 16, bottom: 100 },
        xAxis: { type: 'category', data: generateTimeData(timeGrain) },
        yAxis: { type: 'value', name: 'Hours' },
        legend: { bottom: 20, itemGap: 20, textStyle: { fontSize: 11 } },
        series: [
            { name: 'MTTR (Hours)', type: 'bar', data: generateTimeData(timeGrain).map(() => Math.floor(Math.random() * 4 + 2)) },
            { name: 'Target (4h)', type: 'line', data: generateTimeData(timeGrain).map(() => 4), lineStyle: { color: '#ff7875', type: 'dashed' } }
        ]
    });

    const energyUtilisationOptions = () => ({
        tooltip: { trigger: 'axis' },
        grid: { left: 32, right: 16, top: 16, bottom: 100 },
        xAxis: { type: 'category', data: generateTimeData(timeGrain) },
        yAxis: { type: 'value', name: 'Utilisation %', min: 0, max: 100 },
        legend: { bottom: 20, itemGap: 20, textStyle: { fontSize: 11 } },
        series: [
            { name: 'Energy Utilisation %', type: 'bar', data: generateTimeData(timeGrain).map(() => Math.floor(Math.random() * 30 + 40)) },
            { name: 'Target (80%)', type: 'line', data: generateTimeData(timeGrain).map(() => 80), lineStyle: { color: '#ff7875', type: 'dashed' } }
        ]
    });

    const timeUtilisationOptions = () => ({
        tooltip: { trigger: 'axis' },
        grid: { left: 32, right: 16, top: 16, bottom: 100 },
        xAxis: { type: 'category', data: generateTimeData(timeGrain) },
        yAxis: { type: 'value', name: 'Utilisation %', min: 0, max: 100 },
        legend: { bottom: 20, itemGap: 20, textStyle: { fontSize: 11 } },
        series: [
            { name: 'Time Utilisation %', type: 'bar', data: generateTimeData(timeGrain).map(() => Math.floor(Math.random() * 30 + 40)) }
        ]
    });

    const capacityOptions = () => ({
        tooltip: { trigger: 'axis' },
        grid: { left: 32, right: 16, top: 16, bottom: 100 },
        xAxis: { type: 'category', data: generateTimeData(timeGrain) },
        yAxis: { type: 'value', name: 'kW' },
        legend: { bottom: 20, itemGap: 20, textStyle: { fontSize: 11 } },
        series: [
            { name: 'Actual Peak (kW)', type: 'scatter', data: generateTimeData(timeGrain).map(() => Math.floor(Math.random() * 20 + 80)) },
            { name: 'Rated Capacity (120kW)', type: 'line', data: generateTimeData(timeGrain).map(() => 120), lineStyle: { color: '#ff7875', type: 'dashed' } }
        ]
    });

    const overdueMaintenanceOptions = () => ({
        tooltip: { trigger: 'item' },
        grid: { left: 16, right: 16, top: 16, bottom: 100 },
        legend: { bottom: 20, itemGap: 20, textStyle: { fontSize: 11 } },
        series: [{
            name: 'Maintenance Status',
            type: 'pie',
            radius: ['40%', '70%'],
            center: ['50%', '35%'],
            avoidLabelOverlap: false,
            itemStyle: { borderRadius: 6, borderColor: '#fff', borderWidth: 2 },
            label: { show: false },
            emphasis: { label: { show: true, fontSize: 14, fontWeight: 'bold' } },
            data: [
                { value: 12, name: 'Overdue', itemStyle: { color: '#ff7875' } },
                { value: 88, name: 'On Schedule', itemStyle: { color: '#52c41a' } }
            ]
        }]
    });

    const maintenanceComplianceOptions = () => ({
        tooltip: { trigger: 'axis' },
        grid: { left: 32, right: 16, top: 16, bottom: 100 },
        xAxis: { type: 'category', data: generateTimeData(timeGrain) },
        yAxis: { type: 'value', name: 'Compliance %', min: 0, max: 100 },
        legend: { bottom: 20, itemGap: 20, textStyle: { fontSize: 11 } },
        series: [
            { name: 'Compliance %', type: 'line', smooth: true, data: generateTimeData(timeGrain).map(() => Math.floor(Math.random() * 15 + 85)) },
            { name: 'Target (95%)', type: 'line', data: generateTimeData(timeGrain).map(() => 95), lineStyle: { color: '#ff7875', type: 'dashed' } }
        ]
    });

    const prechargingFailuresOptions = () => ({
        tooltip: { trigger: 'axis' },
        grid: { left: 32, right: 16, top: 16, bottom: 100 },
        xAxis: { type: 'category', data: generateTimeData(timeGrain) },
        yAxis: { type: 'value', name: 'Failure Count' },
        legend: { bottom: 20, itemGap: 20, textStyle: { fontSize: 11 } },
        series: [
            { name: 'Pre-charging Failures', type: 'bar', data: generateTimeData(timeGrain).map(() => Math.floor(Math.random() * 8 + 2)) }
        ]
    });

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
                                <Card className="filters-bar" style={{ marginBottom: 16 }}>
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
                                                    style={{ width: 200 }}
                                                />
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
                                                    {chargerTypes.map(type => (
                                                        <Option key={type} value={type}>{type}</Option>
                                                    ))}
                                                </Select>
                                            </div>

                                            <div style={{ display: 'flex', alignItems: 'center', gap: 8 }}>
                                                <Text>Power Rating:</Text>
                                                <Select
                                                    value={powerRating}
                                                    onChange={setPowerRating}
                                                    placeholder="All Ratings"
                                                    style={{ width: 120 }}
                                                    allowClear
                                                >
                                                    {powerRatings.map(rating => (
                                                        <Option key={rating} value={rating}>{rating}</Option>
                                                    ))}
                                                </Select>
                                            </div>

                                            <div style={{ display: 'flex', alignItems: 'center', gap: 8 }}>
                                                <Text>Assignee:</Text>
                                                <Select
                                                    value={assignee}
                                                    onChange={setAssignee}
                                                    placeholder="All Assignees"
                                                    style={{ width: 150 }}
                                                    allowClear
                                                >
                                                    {assignees.map(person => (
                                                        <Option key={person} value={person}>{person}</Option>
                                                    ))}
                                                </Select>
                                            </div>

                                            <div style={{ display: 'flex', alignItems: 'center', gap: 8 }}>
                                                <Text>Client:</Text>
                                                <Select
                                                    value={client}
                                                    onChange={setClient}
                                                    placeholder="All Clients"
                                                    style={{ width: 120 }}
                                                    allowClear
                                                >
                                                    {clients.map(clientName => (
                                                        <Option key={clientName} value={clientName}>{clientName}</Option>
                                                    ))}
                                                </Select>
                                            </div>

                                            <div style={{ display: 'flex', alignItems: 'center', gap: 8 }}>
                                                <Text>Time Grain:</Text>
                                                <Select
                                                    value={timeGrain}
                                                    onChange={setTimeGrain}
                                                    style={{ width: 120 }}
                                                >
                                                    {timeGrainOptions.map(option => (
                                                        <Option key={option.value} value={option.value}>{option.label}</Option>
                                                    ))}
                                                </Select>
                                            </div>

                                            <Button
                                                type="primary"
                                                size="small"
                                                onClick={() => {
                                                    // Apply filters logic here
                                                    console.log('Applying filters:', { dateRange, chargerType, powerRating, assignee, client, timeGrain });
                                                    // Force re-render of charts by updating chart key
                                                    setChartKey(prev => prev + 1);
                                                    // In a real app, this would trigger API calls to fetch filtered data
                                                }}
                                            >
                                                Apply Filters
                                            </Button>

                                            <Button
                                                size="small"
                                                onClick={() => {
                                                    setDateRange(null);
                                                    setChargerType(undefined);
                                                    setPowerRating(undefined);
                                                    setAssignee(undefined);
                                                    setClient(undefined);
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
                                            onDownload={() => handleDownloadChart('Project Pipeline Funnel', 'png')}
                                        >
                                            <ReactECharts key={`pipeline-funnel-${chartKey}`} option={funnelOptions()} style={{ height: '100%' }} />
                                        </ChartCard>
                                    </Col>
                                </Row>

                                {/* Second row: 2 large charts */}
                                <Row gutter={[16, 16]} style={{ marginTop: 16 }}>
                                    <Col xs={24} lg={12}>
                                        <ChartCard
                                            title="Chargers Commissioned (Time Series)"
                                            onDownload={() => handleDownloadChart('Chargers Commissioned', 'png')}
                                        >
                                            <ReactECharts key={`chargers-${chartKey}`} option={timeSeriesOptions('Chargers Commissioned')} style={{ height: '100%' }} />
                                        </ChartCard>
                                    </Col>
                                    <Col xs={24} lg={12}>
                                        <ChartCard
                                            title="Projects Completed (Time Series)"
                                            onDownload={() => handleDownloadChart('Projects Completed', 'png')}
                                        >
                                            <ReactECharts key={`projects-${chartKey}`} option={barOptions(generateTimeData(timeGrain))} style={{ height: '100%' }} />
                                        </ChartCard>
                                    </Col>
                                </Row>

                                {/* Third row: 2 medium charts */}
                                <Row gutter={[16, 16]} style={{ marginTop: 16 }}>
                                    <Col xs={24} lg={12}>
                                        <ChartCard
                                            title="New vs Completed Projects"
                                            onDownload={() => handleDownloadChart('New vs Completed Projects', 'png')}
                                        >
                                            <ReactECharts key={`new-vs-completed-${chartKey}`} option={groupedBarOptions(generateTimeData(timeGrain))} style={{ height: '100%' }} />
                                        </ChartCard>
                                    </Col>
                                    <Col xs={24} lg={12}>
                                        <ChartCard
                                            title="Projects by Stage"
                                            onDownload={() => handleDownloadChart('Projects by Stage', 'png')}
                                        >
                                            <ReactECharts key={`projects-stage-${chartKey}`} option={stackedBarOptions(['Survey', 'Civil', 'Electrical', 'Commissioning'], ['Active', 'Blocked', 'Delayed'])} style={{ height: '100%' }} />
                                        </ChartCard>
                                    </Col>
                                </Row>

                                {/* Lower row: 2 medium charts */}
                                <Row gutter={[16, 16]} style={{ marginTop: 16 }}>
                                    <Col xs={24} lg={12}>
                                        <ChartCard
                                            title="Average Cycle Time per Stage"
                                            onDownload={() => handleDownloadChart('Average Cycle Time per Stage', 'png')}
                                        >
                                            <ReactECharts key={`cycle-time-${chartKey}`} option={cycleTimeOptions(['Survey', 'Civil', 'Electrical', 'Commissioning'])} style={{ height: '100%' }} />
                                        </ChartCard>
                                    </Col>
                                    <Col xs={24} lg={12}>
                                        <ChartCard
                                            title="Delay Analysis (Trend)"
                                            onDownload={() => handleDownloadChart('Delay Analysis', 'png')}
                                        >
                                            <ReactECharts key={`delay-analysis-${chartKey}`} option={timeSeriesOptions('Delay Analysis')} style={{ height: '100%' }} />
                                        </ChartCard>
                                    </Col>
                                </Row>

                                {/* Bottom row: 2 large charts */}
                                <Row gutter={[16, 16]} style={{ marginTop: 16 }}>
                                    <Col xs={24} lg={12}>
                                        <ChartCard
                                            title="Charger Mix Installed"
                                            onDownload={() => handleDownloadChart('Charger Mix Installed', 'png')}
                                        >
                                            <ReactECharts key={`charger-mix-${chartKey}`} option={stackedColumnOptions(generateTimeData(timeGrain), ['AC 7kW', 'AC 22kW', 'DC 60kW', 'DC 120kW'])} style={{ height: '100%' }} />
                                        </ChartCard>
                                    </Col>
                                    <Col xs={24} lg={12}>
                                        <ChartCard
                                            title="Project Efficiency Benchmarks"
                                            onDownload={() => handleDownloadChart('Project Efficiency Benchmarks', 'png')}
                                        >
                                            <ReactECharts key={`efficiency-${chartKey}`} option={donutOptions('Efficiency', [
                                                { name: 'Ahead', value: 12 },
                                                { name: 'On time', value: 48 },
                                                { name: 'Delayed', value: 28 },
                                                { name: 'Critical', value: 12 }
                                            ])} style={{ height: '100%' }} />
                                        </ChartCard>
                                    </Col>
                                </Row>
                            </div>
                        )
                    },
                    {
                        key: 'service',
                        label: 'Service and maintenance',
                        children: (
                            <div className="dashboard-content">
                                {/* Global Filters */}
                                <Card className="filters-bar" style={{ marginBottom: 16 }}>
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
                                                <Text>Job Type:</Text>
                                                <Select
                                                    value={chargerType}
                                                    onChange={setChargerType}
                                                    placeholder="All Types"
                                                    style={{ width: 150 }}
                                                    allowClear
                                                >
                                                    <Option value="service">Service</Option>
                                                    <Option value="preventive-maintenance">Preventive maintenance</Option>
                                                </Select>
                                            </div>

                                            <div style={{ display: 'flex', alignItems: 'center', gap: 8 }}>
                                                <Text>Client:</Text>
                                                <Select
                                                    value={client}
                                                    onChange={setClient}
                                                    placeholder="All Clients"
                                                    style={{ width: 150 }}
                                                    allowClear
                                                >
                                                    {clients.map(client => (
                                                        <Option key={client} value={client}>{client}</Option>
                                                    ))}
                                                </Select>
                                            </div>

                                            <Button
                                                type="primary"
                                                size="small"
                                                onClick={() => {
                                                    console.log('Applying service filters:', { dateRange, assignee, chargerType, client, timeGrain });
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
                                                    setClient(undefined);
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
                                    <Col xs={24} lg={8}>
                                        <ChartCard
                                            title="Work Status Distribution"
                                            onDownload={() => handleDownloadChart('Work Status Distribution', 'png')}
                                        >
                                            <ReactECharts key={`status-dist-${chartKey}`} option={serviceStatusOptions()} style={{ height: '100%' }} />
                                        </ChartCard>
                                    </Col>
                                    <Col xs={24} lg={16}>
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

                                {/* Lower row: Quality & SLA */}
                                <Row gutter={[16, 16]} style={{ marginTop: 16 }}>
                                    <Col xs={24} lg={8}>
                                        <ChartCard
                                            title="First-Time Fix Rate"
                                            onDownload={() => handleDownloadChart('First-Time Fix Rate', 'png')}
                                        >
                                            <ReactECharts key={`fix-rate-${chartKey}`} option={firstTimeFixOptions()} style={{ height: '100%' }} />
                                        </ChartCard>
                                    </Col>
                                    <Col xs={24} lg={8}>
                                        <ChartCard
                                            title="SLA Compliance"
                                            onDownload={() => handleDownloadChart('SLA Compliance', 'png')}
                                        >
                                            <ReactECharts key={`sla-compliance-${chartKey}`} option={slaComplianceOptions()} style={{ height: '100%' }} />
                                        </ChartCard>
                                    </Col>
                                    <Col xs={24} lg={8}>
                                        <ChartCard
                                            title="SLA vs Actuals"
                                            onDownload={() => handleDownloadChart('SLA vs Actuals', 'png')}
                                        >
                                            <ReactECharts key={`sla-actuals-${chartKey}`} option={slaActualsOptions()} style={{ height: '100%' }} />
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
                                <Card className="filters-bar" style={{ marginBottom: 16 }}>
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
                                                <Text>Charger Type:</Text>
                                                <Select
                                                    value={chargerType}
                                                    onChange={setChargerType}
                                                    placeholder="All Types"
                                                    style={{ width: 120 }}
                                                    allowClear
                                                >
                                                    <Option value="AC">AC</Option>
                                                    <Option value="DC">DC</Option>
                                                </Select>
                                            </div>

                                            <div style={{ display: 'flex', alignItems: 'center', gap: 8 }}>
                                                <Text>Power Rating:</Text>
                                                <Select
                                                    value={powerRating}
                                                    onChange={setPowerRating}
                                                    placeholder="All Ratings"
                                                    style={{ width: 120 }}
                                                    allowClear
                                                >
                                                    {powerRatings.map(rating => (
                                                        <Option key={rating} value={rating}>{rating}</Option>
                                                    ))}
                                                </Select>
                                            </div>

                                            <div style={{ display: 'flex', alignItems: 'center', gap: 8 }}>
                                                <Text>Charger Model:</Text>
                                                <Select
                                                    value={assignee}
                                                    onChange={setAssignee}
                                                    placeholder="All Models"
                                                    style={{ width: 150 }}
                                                    allowClear
                                                >
                                                    <Option value="Model-A">Model A</Option>
                                                    <Option value="Model-B">Model B</Option>
                                                    <Option value="Model-C">Model C</Option>
                                                </Select>
                                            </div>

                                            <div style={{ display: 'flex', alignItems: 'center', gap: 8 }}>
                                                <Text>Firmware:</Text>
                                                <Select
                                                    value={client}
                                                    onChange={setClient}
                                                    placeholder="All Versions"
                                                    style={{ width: 150 }}
                                                    allowClear
                                                >
                                                    <Option value="v1.2.3">v1.2.3</Option>
                                                    <Option value="v1.2.4">v1.2.4</Option>
                                                    <Option value="v1.3.0">v1.3.0</Option>
                                                </Select>
                                            </div>

                                            <Button
                                                type="primary"
                                                size="small"
                                                onClick={() => {
                                                    console.log('Applying asset filters:', { dateRange, chargerType, powerRating, assignee, client, timeGrain });
                                                    setChartKey(prev => prev + 1);
                                                }}
                                            >
                                                Apply Filters
                                            </Button>

                                            <Button
                                                size="small"
                                                onClick={() => {
                                                    setDateRange(null);
                                                    setChargerType(undefined);
                                                    setPowerRating(undefined);
                                                    setAssignee(undefined);
                                                    setClient(undefined);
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
                                    <Col xs={24} lg={8}>
                                        <ChartCard
                                            title="Uptime (%) Over Time"
                                            onDownload={() => handleDownloadChart('Uptime Over Time', 'png')}
                                        >
                                            <ReactECharts key={`uptime-${chartKey}`} option={uptimeOptions()} style={{ height: '100%' }} />
                                        </ChartCard>
                                    </Col>
                                    <Col xs={24} lg={8}>
                                        <ChartCard
                                            title="Normal vs Failed Sessions"
                                            onDownload={() => handleDownloadChart('Normal vs Failed Sessions', 'png')}
                                        >
                                            <ReactECharts key={`sessions-${chartKey}`} option={sessionsOptions()} style={{ height: '100%' }} />
                                        </ChartCard>
                                    </Col>
                                    <Col xs={24} lg={8}>
                                        <ChartCard
                                            title="Pre-charging Failure Count"
                                            onDownload={() => handleDownloadChart('Pre-charging Failures', 'png')}
                                        >
                                            <ReactECharts key={`precharge-${chartKey}`} option={prechargingFailuresOptions()} style={{ height: '100%' }} />
                                        </ChartCard>
                                    </Col>
                                </Row>

                                {/* Middle row: Reliability & Repair */}
                                <Row gutter={[16, 16]} style={{ marginTop: 16 }}>
                                    <Col xs={24} lg={12}>
                                        <ChartCard
                                            title="MTBF by Asset"
                                            onDownload={() => handleDownloadChart('MTBF by Asset', 'png')}
                                        >
                                            <ReactECharts key={`mtbf-${chartKey}`} option={mtbfOptions()} style={{ height: '100%' }} />
                                        </ChartCard>
                                    </Col>
                                    <Col xs={24} lg={12}>
                                        <ChartCard
                                            title="MTTR Trend"
                                            onDownload={() => handleDownloadChart('MTTR Trend', 'png')}
                                        >
                                            <ReactECharts key={`mttr-${chartKey}`} option={mttrOptions()} style={{ height: '100%' }} />
                                        </ChartCard>
                                    </Col>
                                </Row>

                                {/* Third row: Utilisation */}
                                <Row gutter={[16, 16]} style={{ marginTop: 16 }}>
                                    <Col xs={24} lg={8}>
                                        <ChartCard
                                            title="Utilisation by Energy (kWh)"
                                            onDownload={() => handleDownloadChart('Utilisation by Energy', 'png')}
                                        >
                                            <ReactECharts key={`energy-util-${chartKey}`} option={energyUtilisationOptions()} style={{ height: '100%' }} />
                                        </ChartCard>
                                    </Col>
                                    <Col xs={24} lg={8}>
                                        <ChartCard
                                            title="Utilisation by Time (%)"
                                            onDownload={() => handleDownloadChart('Utilisation by Time', 'png')}
                                        >
                                            <ReactECharts key={`time-util-${chartKey}`} option={timeUtilisationOptions()} style={{ height: '100%' }} />
                                        </ChartCard>
                                    </Col>
                                    <Col xs={24} lg={8}>
                                        <ChartCard
                                            title="Capacity vs Actual Peak"
                                            onDownload={() => handleDownloadChart('Capacity vs Actual Peak', 'png')}
                                        >
                                            <ReactECharts key={`capacity-${chartKey}`} option={capacityOptions()} style={{ height: '100%' }} />
                                        </ChartCard>
                                    </Col>
                                </Row>

                                {/* Bottom row: Maintenance & Quality */}
                                <Row gutter={[16, 16]} style={{ marginTop: 16 }}>
                                    <Col xs={24} lg={12}>
                                        <ChartCard
                                            title="Overdue Maintenance"
                                            onDownload={() => handleDownloadChart('Overdue Maintenance', 'png')}
                                        >
                                            <ReactECharts key={`overdue-${chartKey}`} option={overdueMaintenanceOptions()} style={{ height: '100%' }} />
                                        </ChartCard>
                                    </Col>
                                    <Col xs={24} lg={12}>
                                        <ChartCard
                                            title="Maintenance Compliance Trend"
                                            onDownload={() => handleDownloadChart('Maintenance Compliance', 'png')}
                                        >
                                            <ReactECharts key={`compliance-${chartKey}`} option={maintenanceComplianceOptions()} style={{ height: '100%' }} />
                                        </ChartCard>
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
