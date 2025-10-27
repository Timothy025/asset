import React, { useState, useMemo, useContext, useEffect, useRef } from 'react';
import { Card, Typography, Tabs, Table, Button, Popconfirm, Select, message, Input, InputNumber, DatePicker, Row, Col, Statistic, Radio } from 'antd';
import type { GetRef, InputRef } from 'antd';
import { PlusOutlined, DeleteOutlined, CheckOutlined, CloseOutlined, DownloadOutlined } from '@ant-design/icons';
import { FontAwesomeIcon } from '@fortawesome/react-fontawesome';
import { faCaretDown, faCaretRight } from '@fortawesome/free-solid-svg-icons';
import dayjs, { Dayjs } from 'dayjs';
import ReactECharts from 'echarts-for-react';

const { Title, Text } = Typography;
const { TabPane } = Tabs;

interface ExpenseItem {
    id: string;
    item: string;
    costArea: string;
    category: 'capital' | 'operating';
    amount: number;
    expenseDate: string; // ISO date string
}

interface TableDataItem {
    key: string;
    type: 'item' | 'total' | 'new';
    category: 'capital' | 'operating';
    item: string;
    costArea: string;
    amount: number;
    id: string;
    expenseDate: string;
    isEditing?: boolean;
}

interface CategoryBreakdownItem {
    category: string;
    costArea: string;
    budgeted: number;
    actual: number;
    variance: number;
    variancePercent: number;
    status: string;
}

interface CumulativeDataItem {
    date: string;
    amount: number;
    cumulative: number;
    category: string;
}

interface CostAreaBreakdownItem {
    costArea: string;
    budgeted: number;
    actual: number;
}

// Currency configuration - easily configurable from code
const CURRENCY_CONFIG = {
    symbol: '₹',
    code: 'INR',
    locale: 'en-IN'
};

const BlankFinanceView: React.FC = () => {
    const [activeTab, setActiveTab] = useState('expenses');

    // Helper function to format currency
    const formatCurrency = (amount: number): string => {
        return `${CURRENCY_CONFIG.symbol} ${amount.toLocaleString(CURRENCY_CONFIG.locale, {
            minimumFractionDigits: 2,
            maximumFractionDigits: 2
        })}`;
    };
    const [expenseData, setExpenseData] = useState<ExpenseItem[]>([
        // Week 1-2: Heavy initial spending (overspending)
        {
            id: '1',
            item: 'DC Fast Charger Unit',
            costArea: 'Equipment',
            category: 'capital',
            amount: 1500000.00, // ₹15,00,000 (over budget)
            expenseDate: '2024-01-05'
        },
        {
            id: '2',
            item: 'Site Preparation',
            costArea: 'Installation',
            category: 'capital',
            amount: 400000.00, // ₹4,00,000
            expenseDate: '2024-01-08'
        },
        {
            id: '3',
            item: 'Electrician Services',
            costArea: 'Labor',
            category: 'operating',
            amount: 350000.00, // ₹3,50,000 (over budget)
            expenseDate: '2024-01-12'
        },
        {
            id: '4',
            item: 'Cables and Connectors',
            costArea: 'Materials',
            category: 'capital',
            amount: 300000.00, // ₹3,00,000
            expenseDate: '2024-01-15'
        },
        // Week 3-4: Moderate spending
        {
            id: '5',
            item: 'Installation Labor',
            costArea: 'Labor',
            category: 'operating',
            amount: 200000.00, // ₹2,00,000
            expenseDate: '2024-01-22'
        },
        {
            id: '6',
            item: 'Permits and Licenses',
            costArea: 'Permits',
            category: 'operating',
            amount: 150000.00, // ₹1,50,000
            expenseDate: '2024-01-25'
        },
        // Week 5-8: Steady spending
        {
            id: '7',
            item: 'Testing Equipment',
            costArea: 'Equipment',
            category: 'capital',
            amount: 100000.00, // ₹1,00,000
            expenseDate: '2024-02-05'
        },
        {
            id: '8',
            item: 'Monthly Maintenance',
            costArea: 'Maintenance',
            category: 'operating',
            amount: 50000.00, // ₹50,000
            expenseDate: '2024-02-15'
        },
        // Week 9-12: Final push with overruns
        {
            id: '9',
            item: 'Final Installation',
            costArea: 'Installation',
            category: 'capital',
            amount: 250000.00, // ₹2,50,000
            expenseDate: '2024-03-01'
        },
        {
            id: '10',
            item: 'Emergency Repairs',
            costArea: 'Maintenance',
            category: 'operating',
            amount: 100000.00, // ₹1,00,000
            expenseDate: '2024-03-05'
        },
        {
            id: '11',
            item: 'Additional Materials',
            costArea: 'Materials',
            category: 'capital',
            amount: 200000.00, // ₹2,00,000
            expenseDate: '2024-03-10'
        },
        {
            id: '12',
            item: 'Final Testing',
            costArea: 'Labor',
            category: 'operating',
            amount: 150000.00, // ₹1,50,000
            expenseDate: '2024-03-15'
        }
    ]);

    // Sample budget data for reports
    const budgetData = {
        capital: {
            budgeted: 2000000, // ₹20,00,000
            categories: {
                'Equipment': 1500000,
                'Materials': 300000,
                'Installation': 200000
            }
        },
        operating: {
            budgeted: 500000, // ₹5,00,000
            categories: {
                'Labor': 200000,
                'Maintenance': 150000,
                'Permits': 100000,
                'Other': 50000
            }
        }
    };

    // Cost area options for dropdown
    const costAreaOptions = [
        'Equipment',
        'Labor',
        'Materials',
        'Permits',
        'Site Preparation',
        'Installation',
        'Maintenance',
        'Other'
    ];

    const [isAddingNew, setIsAddingNew] = useState(false);
    const [newRowData, setNewRowData] = useState<Partial<ExpenseItem>>({
        item: '',
        costArea: '',
        category: 'capital',
        amount: 0,
        expenseDate: dayjs().format('YYYY-MM-DD')
    });
    const [chartViewMode, setChartViewMode] = useState<'absolute' | 'percentage'>('absolute');

    // Calculate totals
    const totals = useMemo(() => {
        const capitalTotal = expenseData.filter(item => item.category === 'capital').reduce((sum, item) => sum + item.amount, 0);
        const operatingTotal = expenseData.filter(item => item.category === 'operating').reduce((sum, item) => sum + item.amount, 0);
        const grandTotal = capitalTotal + operatingTotal;

        return {
            capital: capitalTotal,
            operating: operatingTotal,
            total: grandTotal
        };
    }, [expenseData]);

    // Reports data calculations
    const reportsData = useMemo(() => {
        // Calculate actual spending by category
        const actualByCategory = expenseData.reduce((acc, expense) => {
            const category = expense.category;
            const costArea = expense.costArea;

            if (!acc[category]) {
                acc[category] = {};
            }
            if (!acc[category][costArea]) {
                acc[category][costArea] = 0;
            }
            acc[category][costArea] += expense.amount;

            return acc;
        }, {} as Record<string, Record<string, number>>);

        // Calculate category breakdown for table
        const categoryBreakdown: CategoryBreakdownItem[] = [];

        // Capital categories
        Object.entries(budgetData.capital.categories).forEach(([category, budgeted]) => {
            const actual = actualByCategory.capital?.[category] || 0;
            const variance = actual - budgeted;
            const variancePercent = budgeted > 0 ? (variance / budgeted) * 100 : 0;

            categoryBreakdown.push({
                category: 'Capital',
                costArea: category,
                budgeted,
                actual,
                variance,
                variancePercent,
                status: variance > 0 ? 'Over Budget' : 'Under Budget'
            });
        });

        // Operating categories
        Object.entries(budgetData.operating.categories).forEach(([category, budgeted]) => {
            const actual = actualByCategory.operating?.[category] || 0;
            const variance = actual - budgeted;
            const variancePercent = budgeted > 0 ? (variance / budgeted) * 100 : 0;

            categoryBreakdown.push({
                category: 'Operating',
                costArea: category,
                budgeted,
                actual,
                variance,
                variancePercent,
                status: variance > 0 ? 'Over Budget' : 'Under Budget'
            });
        });

        // Calculate cumulative spending over time
        const timelineData = expenseData
            .map(expense => ({
                date: dayjs(expense.expenseDate),
                amount: expense.amount,
                category: expense.category
            }))
            .sort((a, b) => a.date.valueOf() - b.date.valueOf());

        const cumulativeData: CumulativeDataItem[] = [];
        let cumulativeAmount = 0;

        timelineData.forEach(item => {
            cumulativeAmount += item.amount;
            cumulativeData.push({
                date: item.date.format('DD/MM/YYYY'),
                amount: item.amount,
                cumulative: cumulativeAmount,
                category: item.category
            });
        });

        // Calculate cost area breakdown for the new chart
        const costAreaBreakdown: CostAreaBreakdownItem[] = [];
        const uniqueCostAreas = Array.from(new Set(expenseData.map(item => item.costArea)));

        uniqueCostAreas.forEach(costArea => {
            // Get budgeted amount for this cost area
            let budgeted = 0;
            if (budgetData.capital.categories[costArea as keyof typeof budgetData.capital.categories]) {
                budgeted += budgetData.capital.categories[costArea as keyof typeof budgetData.capital.categories];
            }
            if (budgetData.operating.categories[costArea as keyof typeof budgetData.operating.categories]) {
                budgeted += budgetData.operating.categories[costArea as keyof typeof budgetData.operating.categories];
            }

            // Get actual amount for this cost area
            const actual = expenseData
                .filter(item => item.costArea === costArea)
                .reduce((sum, item) => sum + item.amount, 0);

            costAreaBreakdown.push({
                costArea,
                budgeted,
                actual
            });
        });

        return {
            categoryBreakdown,
            cumulativeData,
            actualByCategory,
            costAreaBreakdown
        };
    }, [expenseData, budgetData]);

    const handleDeleteItem = (itemId: string) => {
        setExpenseData(prev => prev.filter(item => item.id !== itemId));
    };

    const handleAddItem = () => {
        if (isAddingNew) return; // Prevent adding multiple new rows
        setIsAddingNew(true);
        setNewRowData({
            item: '',
            costArea: '',
            category: 'capital',
            amount: 0
        });
    };

    const handleSaveNewItem = () => {
        if (!newRowData.item || !newRowData.costArea || !newRowData.expenseDate) {
            message.error('Please fill in all required fields');
            return;
        }

        const newItem: ExpenseItem = {
            id: Date.now().toString(),
            item: newRowData.item || '',
            costArea: newRowData.costArea || '',
            category: newRowData.category || 'capital',
            amount: Number(newRowData.amount) || 0,
            expenseDate: newRowData.expenseDate
        };

        setExpenseData(prev => [...prev, newItem]);
        setIsAddingNew(false);
        setNewRowData({
            item: '',
            costArea: '',
            category: 'capital',
            amount: 0,
            expenseDate: dayjs().format('YYYY-MM-DD')
        });
        message.success('Expense item added successfully');
    };

    const handleCancelNewItem = () => {
        setIsAddingNew(false);
        setNewRowData({
            item: '',
            costArea: '',
            category: 'capital',
            amount: 0,
            expenseDate: dayjs().format('YYYY-MM-DD')
        });
    };

    const handleNewRowChange = (field: keyof ExpenseItem, value: any) => {
        setNewRowData(prev => ({
            ...prev,
            [field]: value
        }));
    };

    const handleExportTable = () => {
        // Create CSV content
        const headers = ['Category', 'Cost Area', 'Budgeted Amount', 'Actual Spent', 'Variance (₹)', 'Variance (%)', 'Status'];
        const csvContent = [
            headers.join(','),
            ...reportsData.categoryBreakdown.map(item => [
                item.category,
                item.costArea,
                formatCurrency(item.budgeted),
                formatCurrency(item.actual),
                formatCurrency(item.variance),
                `${item.variancePercent.toFixed(1)}%`,
                item.status
            ].join(','))
        ].join('\n');

        // Create and download file
        const blob = new Blob([csvContent], { type: 'text/csv;charset=utf-8;' });
        const link = document.createElement('a');
        const url = URL.createObjectURL(blob);
        link.setAttribute('href', url);
        link.setAttribute('download', `expense-category-breakdown-${dayjs().format('YYYY-MM-DD')}.csv`);
        link.style.visibility = 'hidden';
        document.body.appendChild(link);
        link.click();
        
        // Clean up the link element safely
        if (link && link.parentNode) {
            try {
                link.parentNode.removeChild(link);
            } catch (error) {
                console.warn('Error removing download link:', error);
            }
        }
        
        // Clean up the object URL
        URL.revokeObjectURL(url);

        message.success('Table exported successfully');
    };

    // Prepare table data as simple list
    const tableData = useMemo(() => {
        const data: TableDataItem[] = [];

        // Add all expense items
        expenseData.forEach((expenseItem) => {
            data.push({
                key: expenseItem.id,
                type: 'item',
                category: expenseItem.category,
                item: expenseItem.item,
                costArea: expenseItem.costArea,
                amount: expenseItem.amount,
                id: expenseItem.id,
                expenseDate: expenseItem.expenseDate
            });
        });

        // Add new row if adding
        if (isAddingNew) {
            data.push({
                key: 'new-row',
                type: 'new',
                category: newRowData.category || 'capital',
                item: newRowData.item || '',
                costArea: newRowData.costArea || '',
                amount: newRowData.amount || 0,
                id: 'new-row',
                expenseDate: newRowData.expenseDate || dayjs().format('YYYY-MM-DD'),
                isEditing: true
            });
        }

        // Add grand total row
        data.push({
            key: 'grand-total',
            type: 'total',
            category: 'capital', // Arbitrary since it's a total
            item: 'Grand Total',
            costArea: '',
            amount: totals.total,
            id: 'grand-total',
            expenseDate: ''
        });

        return data;
    }, [expenseData, totals, isAddingNew, newRowData]);

    const expenseColumns = [
        {
            title: 'S.No',
            key: 'serial',
            width: 60,
            align: 'center' as const,
            render: (text: any, record: TableDataItem, index: number) => {
                if (record.type === 'total') {
                    return null; // No serial number for total row
                }
                if (record.type === 'new') {
                    return null; // No serial number for new row
                }
                // Calculate actual item index (excluding total and new)
                const itemIndex = tableData.slice(0, index).filter(item => item.type === 'item').length + 1;
                return (
                    <div style={{ fontSize: '13px' }}>
                        {itemIndex}
                    </div>
                );
            }
        },
        {
            title: 'Item',
            dataIndex: 'item',
            key: 'item',
            render: (text: string, record: TableDataItem) => {
                if (record.type === 'total') {
                    return (
                        <div style={{
                            fontWeight: 'bold',
                            fontSize: '14px',
                            color: '#000'
                        }}>
                            {text}
                        </div>
                    );
                }
                if (record.type === 'new') {
                    return (
                        <Input
                            placeholder="Enter item name"
                            value={newRowData.item}
                            onChange={(e) => handleNewRowChange('item', e.target.value)}
                            style={{ fontSize: '13px' }}
                        />
                    );
                }
                return (
                    <div style={{ fontSize: '13px', fontWeight: '500' }}>
                        {text}
                    </div>
                );
            }
        },
        {
            title: 'Expense Category',
            dataIndex: 'category',
            key: 'category',
            filters: [
                { text: 'Capital Costs', value: 'capital' },
                { text: 'Operating Costs', value: 'operating' }
            ],
            onFilter: (value: any, record: TableDataItem) => record.category === value,
            render: (category: 'capital' | 'operating', record: TableDataItem) => {
                if (record.type === 'total') {
                    return null; // No category for total row
                }
                if (record.type === 'new') {
                    return (
                        <Select
                            placeholder="Select category"
                            value={newRowData.category}
                            onChange={(value) => handleNewRowChange('category', value)}
                            style={{ width: '100%', fontSize: '13px' }}
                        >
                            <Select.Option value="capital">Capital Costs</Select.Option>
                            <Select.Option value="operating">Operating Costs</Select.Option>
                        </Select>
                    );
                }
                return (
                    <div style={{ fontSize: '13px', textTransform: 'capitalize' }}>
                        {category === 'capital' ? 'Capital Costs' : 'Operating Costs'}
                    </div>
                );
            }
        },
        {
            title: 'Cost Area',
            dataIndex: 'costArea',
            key: 'costArea',
            filters: costAreaOptions.map(option => ({
                text: option,
                value: option
            })),
            onFilter: (value: any, record: TableDataItem) => record.costArea === value,
            render: (text: string, record: TableDataItem) => {
                if (record.type === 'total') {
                    return null; // No cost area for total row
                }
                if (record.type === 'new') {
                    return (
                        <Select
                            placeholder="Select cost area"
                            value={newRowData.costArea || undefined}
                            onChange={(value) => handleNewRowChange('costArea', value)}
                            style={{ width: '100%', fontSize: '13px' }}
                        >
                            {costAreaOptions.map(option => (
                                <Select.Option key={option} value={option}>
                                    {option}
                                </Select.Option>
                            ))}
                        </Select>
                    );
                }
                return (
                    <div style={{ fontSize: '13px' }}>
                        {text}
                    </div>
                );
            }
        },
        {
            title: 'Expense Date',
            dataIndex: 'expenseDate',
            key: 'expenseDate',
            filterDropdown: ({ setSelectedKeys, selectedKeys, confirm, clearFilters }: any) => (
                <div style={{ padding: 8 }}>
                    <DatePicker.RangePicker
                        value={selectedKeys[0] ? [dayjs(selectedKeys[0][0]), dayjs(selectedKeys[0][1])] : null}
                        onChange={(dates) => {
                            setSelectedKeys(dates ? [dates] : []);
                        }}
                        style={{ width: '100%', marginBottom: 8 }}
                    />
                    <div style={{ display: 'flex', justifyContent: 'space-between' }}>
                        <Button
                            type="primary"
                            onClick={() => confirm()}
                            size="small"
                            style={{ width: 90 }}
                        >
                            Filter
                        </Button>
                        <Button
                            onClick={() => {
                                clearFilters?.();
                                confirm();
                            }}
                            size="small"
                            style={{ width: 90 }}
                        >
                            Reset
                        </Button>
                    </div>
                </div>
            ),
            onFilter: (value: any, record: TableDataItem) => {
                if (!value || !value[0] || !value[1]) return true;
                const recordDate = dayjs(record.expenseDate);
                return recordDate.isAfter(value[0].subtract(1, 'day')) && recordDate.isBefore(value[1].add(1, 'day'));
            },
            render: (date: string, record: TableDataItem) => {
                if (record.type === 'total') {
                    return null; // No date for total row
                }
                if (record.type === 'new') {
                    return (
                        <DatePicker
                            value={newRowData.expenseDate ? dayjs(newRowData.expenseDate) : null}
                            onChange={(date) => handleNewRowChange('expenseDate', date ? date.format('YYYY-MM-DD') : '')}
                            style={{ width: '100%', fontSize: '13px' }}
                            format="DD/MM/YYYY"
                        />
                    );
                }
                return (
                    <div style={{ fontSize: '13px' }}>
                        {dayjs(date).format('DD/MM/YYYY')}
                    </div>
                );
            }
        },
        {
            title: 'Amount',
            dataIndex: 'amount',
            key: 'amount',
            align: 'right' as const,
            render: (amount: number, record: TableDataItem) => {
                if (record.type === 'total') {
                    return (
                        <div style={{
                            fontWeight: 'bold',
                            fontSize: '14px',
                            color: '#000'
                        }}>
                            {formatCurrency(amount)}
                        </div>
                    );
                }
                if (record.type === 'new') {
                    return (
                        <InputNumber
                            placeholder="0.00"
                            value={newRowData.amount}
                            onChange={(value) => handleNewRowChange('amount', value || 0)}
                            min={0}
                            step={0.01}
                            style={{ width: '100%', fontSize: '13px' }}
                            formatter={(value) => {
                                if (!value) return '';
                                return `${CURRENCY_CONFIG.symbol} ${value}`.replace(/\B(?=(\d{3})+(?!\d))/g, ',');
                            }}
                            parser={((value: string | undefined) => {
                                if (!value) return 0;
                                const cleaned = value.replace(new RegExp(`\\${CURRENCY_CONFIG.symbol}\\s?|(,*)`), '');
                                const parsed = parseFloat(cleaned);
                                return isNaN(parsed) ? 0 : parsed;
                            }) as any}
                        />
                    );
                }
                return (
                    <div style={{ fontSize: '13px' }}>
                        {formatCurrency(amount)}
                    </div>
                );
            }
        },
        {
            title: 'Actions',
            key: 'actions',
            align: 'center' as const,
            width: 120,
            render: (text: any, record: TableDataItem) => {
                if (record.type === 'total') {
                    return null; // No actions for total row
                }
                if (record.type === 'new') {
                    return (
                        <div style={{ display: 'flex', gap: '8px' }}>
                            <Button
                                type="text"
                                size="small"
                                icon={<CheckOutlined />}
                                onClick={handleSaveNewItem}
                                style={{ color: '#52c41a' }}
                            />
                            <Button
                                type="text"
                                size="small"
                                icon={<CloseOutlined />}
                                onClick={handleCancelNewItem}
                                danger
                            />
                        </div>
                    );
                }
                return (
                    <Popconfirm
                        title="Are you sure you want to delete this expense?"
                        onConfirm={() => handleDeleteItem(record.id)}
                        okText="Yes"
                        cancelText="No"
                    >
                        <Button
                            type="text"
                            size="small"
                            icon={<DeleteOutlined />}
                            danger
                        />
                    </Popconfirm>
                );
            }
        }
    ];

    return (
        <div style={{ marginTop: '-8px' }}>
            <Tabs
                activeKey={activeTab}
                onChange={setActiveTab}
                style={{ margin: 0 }}
                tabBarGutter={32}
                tabBarStyle={{
                    marginBottom: '8px',
                    padding: '0 0'
                }}
            >
                <TabPane tab="Expenses" key="expenses">
                    <div style={{ marginTop: '0px' }}>
                        {/* Add Expense Button */}
                        <div style={{ marginBottom: '8px', display: 'flex', justifyContent: 'flex-end' }}>
                            <Button
                                type="link"
                                icon={<PlusOutlined />}
                                onClick={handleAddItem}
                                style={{ color: '#E23151' }}
                            >
                                Add Expense
                            </Button>
                        </div>

                        {/* Expenses Table */}
                        <Table
                            columns={expenseColumns}
                            dataSource={tableData}
                            pagination={false}
                            size="small"
                            rowKey="key"
                            style={{ fontSize: '13px' }}
                            className="no-padding-table"
                            rowClassName={(record) => {
                                if (record.type === 'total') return 'total-row';
                                if (record.type === 'new') return 'new-row';
                                return 'item-row';
                            }}
                        />
                    </div>
                </TabPane>
                <TabPane tab="Report" key="report">
                    <div style={{ marginTop: '0px' }}>
                        <Row gutter={[16, 16]}>
                            {/* Budget vs Actual Summary */}
                            <Col xs={24} sm={24} md={8} lg={8} xl={8}>
                                <Card
                                    title={
                                        <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center' }}>
                                            <span>Budget vs Actual Summary</span>
                                            <Radio.Group
                                                value={chartViewMode}
                                                onChange={(e) => setChartViewMode(e.target.value)}
                                                size="small"
                                                style={{ marginLeft: '16px' }}
                                            >
                                                <Radio.Button value="absolute">Absolute</Radio.Button>
                                                <Radio.Button value="percentage">Percentage</Radio.Button>
                                            </Radio.Group>
                                        </div>
                                    }
                                    size="small"
                                >
                                    <div style={{ height: '350px', width: '100%', minWidth: '300px' }}>
                                        <ReactECharts
                                            option={{
                                                tooltip: {
                                                    trigger: 'axis',
                                                    axisPointer: {
                                                        type: 'shadow'
                                                    },
                                                    formatter: function (params: any) {
                                                        let result = params[0].axisValue + '<br/>';
                                                        params.forEach((param: any) => {
                                                            if (chartViewMode === 'percentage') {
                                                                result += param.marker + param.seriesName + ': ' + param.value.toFixed(1) + '%<br/>';
                                                            } else {
                                                                result += param.marker + param.seriesName + ': ' + formatCurrency(param.value) + '<br/>';
                                                            }
                                                        });
                                                        return result;
                                                    }
                                                },
                                                legend: {
                                                    data: ['Budgeted', 'Actual Spent'],
                                                    bottom: 0,
                                                    left: 'center',
                                                    orient: 'horizontal'
                                                },
                                                grid: {
                                                    left: '3%',
                                                    right: '4%',
                                                    bottom: '15%',
                                                    top: '10%',
                                                    containLabel: true
                                                },
                                                xAxis: {
                                                    type: 'category',
                                                    data: ['Capital', 'Operating'],
                                                    axisLabel: {
                                                        interval: 0,
                                                        rotate: 0
                                                    }
                                                },
                                                yAxis: {
                                                    type: 'value',
                                                    axisLabel: {
                                                        formatter: chartViewMode === 'percentage'
                                                            ? (value: number) => value.toFixed(0) + '%'
                                                            : (value: number) => formatCurrency(value),
                                                        interval: 'auto'
                                                    }
                                                },
                                                series: [
                                                    {
                                                        name: 'Budgeted',
                                                        type: 'bar',
                                                        data: chartViewMode === 'percentage'
                                                            ? [100, 100] // 100% for budgeted
                                                            : [
                                                                budgetData.capital.budgeted,
                                                                budgetData.operating.budgeted
                                                            ],
                                                        itemStyle: {
                                                            color: '#d9d9d9'
                                                        }
                                                    },
                                                    {
                                                        name: 'Actual Spent',
                                                        type: 'bar',
                                                        data: chartViewMode === 'percentage'
                                                            ? [
                                                                (totals.capital / budgetData.capital.budgeted) * 100,
                                                                (totals.operating / budgetData.operating.budgeted) * 100
                                                            ]
                                                            : [
                                                                totals.capital,
                                                                totals.operating
                                                            ],
                                                        itemStyle: {
                                                            color: '#1890ff'
                                                        }
                                                    }
                                                ]
                                            }}
                                            style={{ height: '100%', width: '100%' }}
                                        />
                                    </div>
                                </Card>
                            </Col>

                            {/* Budget vs Actual by Cost Area */}
                            <Col xs={24} sm={24} md={8} lg={8} xl={8}>
                                <Card title="Budget vs Actual by Cost Area" size="small">
                                    <div style={{ height: '350px', width: '100%', minWidth: '300px' }}>
                                        <ReactECharts
                                            option={{
                                                tooltip: {
                                                    trigger: 'axis',
                                                    axisPointer: {
                                                        type: 'shadow'
                                                    },
                                                    formatter: function (params: any) {
                                                        let result = params[0].axisValue + '<br/>';
                                                        params.forEach((param: any) => {
                                                            result += param.marker + param.seriesName + ': ' + formatCurrency(param.value) + '<br/>';
                                                        });
                                                        return result;
                                                    }
                                                },
                                                legend: {
                                                    data: ['Budgeted', 'Actual Spent'],
                                                    bottom: 0,
                                                    left: 'center',
                                                    orient: 'horizontal'
                                                },
                                                grid: {
                                                    left: '3%',
                                                    right: '4%',
                                                    bottom: '15%',
                                                    top: '10%',
                                                    containLabel: true
                                                },
                                                xAxis: {
                                                    type: 'category',
                                                    data: reportsData.costAreaBreakdown.map(item => item.costArea),
                                                    axisLabel: {
                                                        interval: 0,
                                                        rotate: 45,
                                                        fontSize: 10
                                                    }
                                                },
                                                yAxis: {
                                                    type: 'value',
                                                    axisLabel: {
                                                        formatter: (value: number) => formatCurrency(value),
                                                        interval: 'auto',
                                                        fontSize: 10
                                                    }
                                                },
                                                series: [
                                                    {
                                                        name: 'Budgeted',
                                                        type: 'bar',
                                                        data: reportsData.costAreaBreakdown.map(item => item.budgeted),
                                                        itemStyle: {
                                                            color: '#d9d9d9'
                                                        }
                                                    },
                                                    {
                                                        name: 'Actual Spent',
                                                        type: 'bar',
                                                        data: reportsData.costAreaBreakdown.map(item => item.actual),
                                                        itemStyle: {
                                                            color: '#1890ff'
                                                        }
                                                    }
                                                ]
                                            }}
                                            style={{ height: '100%', width: '100%' }}
                                        />
                                    </div>
                                </Card>
                            </Col>

                            {/* Budget Burndown */}
                            <Col xs={24} sm={24} md={8} lg={8} xl={8}>
                                <Card title="Budget Burndown" size="small">
                                    <div style={{ height: '350px', width: '100%', minWidth: '300px' }}>
                                        <ReactECharts
                                            option={{
                                                tooltip: {
                                                    trigger: 'axis',
                                                    formatter: function (params: any) {
                                                        let result = params[0].axisValue + '<br/>';
                                                        params.forEach((param: any) => {
                                                            result += param.marker + param.seriesName + ': ' + formatCurrency(param.value) + '<br/>';
                                                        });
                                                        return result;
                                                    }
                                                },
                                                legend: {
                                                    data: ['Planned Budget', 'Actual Spend', 'Remaining Budget'],
                                                    bottom: 0,
                                                    left: 'center',
                                                    orient: 'horizontal'
                                                },
                                                grid: {
                                                    left: '3%',
                                                    right: '4%',
                                                    bottom: '15%',
                                                    top: '10%',
                                                    containLabel: true
                                                },
                                                xAxis: {
                                                    type: 'category',
                                                    data: reportsData.cumulativeData.map(item => item.date),
                                                    axisLabel: {
                                                        interval: 'auto',
                                                        rotate: 45,
                                                        fontSize: 10
                                                    }
                                                },
                                                yAxis: {
                                                    type: 'value',
                                                    axisLabel: {
                                                        formatter: (value: number) => formatCurrency(value),
                                                        interval: 'auto',
                                                        fontSize: 10
                                                    }
                                                },
                                                series: [
                                                    {
                                                        name: 'Planned Budget',
                                                        type: 'line',
                                                        data: reportsData.cumulativeData.map(() => budgetData.capital.budgeted + budgetData.operating.budgeted),
                                                        lineStyle: {
                                                            color: '#d9d9d9',
                                                            type: 'dashed',
                                                            width: 2
                                                        },
                                                        symbol: 'none'
                                                    },
                                                    {
                                                        name: 'Actual Spend',
                                                        type: 'line',
                                                        data: reportsData.cumulativeData.map(item => item.cumulative),
                                                        smooth: true,
                                                        lineStyle: {
                                                            color: '#ff4d4f',
                                                            width: 3
                                                        },
                                                        areaStyle: {
                                                            color: {
                                                                type: 'linear',
                                                                x: 0,
                                                                y: 0,
                                                                x2: 0,
                                                                y2: 1,
                                                                colorStops: [{
                                                                    offset: 0, color: 'rgba(255, 77, 79, 0.3)'
                                                                }, {
                                                                    offset: 1, color: 'rgba(255, 77, 79, 0.1)'
                                                                }]
                                                            }
                                                        }
                                                    },
                                                    {
                                                        name: 'Remaining Budget',
                                                        type: 'line',
                                                        data: reportsData.cumulativeData.map(item => {
                                                            const totalBudget = budgetData.capital.budgeted + budgetData.operating.budgeted;
                                                            return Math.max(0, totalBudget - item.cumulative);
                                                        }),
                                                        smooth: true,
                                                        lineStyle: {
                                                            color: '#52c41a',
                                                            width: 3
                                                        },
                                                        areaStyle: {
                                                            color: {
                                                                type: 'linear',
                                                                x: 0,
                                                                y: 0,
                                                                x2: 0,
                                                                y2: 1,
                                                                colorStops: [{
                                                                    offset: 0, color: 'rgba(82, 196, 26, 0.3)'
                                                                }, {
                                                                    offset: 1, color: 'rgba(82, 196, 26, 0.1)'
                                                                }]
                                                            }
                                                        }
                                                    }
                                                ]
                                            }}
                                            style={{ height: '100%', width: '100%' }}
                                        />
                                    </div>
                                </Card>
                            </Col>
                        </Row>

                        {/* Expense Category Breakdown Table */}
                        <Row gutter={[16, 16]} style={{ marginTop: '16px' }}>
                            <Col span={24}>
                                <Card
                                    title={
                                        <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center' }}>
                                            <span>Expense Category Breakdown</span>
                                            <Button
                                                type="link"
                                                icon={<DownloadOutlined />}
                                                size="small"
                                                onClick={handleExportTable}
                                                style={{ marginLeft: '16px', color: '#E23151' }}
                                            >
                                                Export
                                            </Button>
                                        </div>
                                    }
                                    size="small"
                                >
                                    <Table
                                        dataSource={reportsData.categoryBreakdown}
                                        pagination={false}
                                        size="small"
                                        columns={[
                                            {
                                                title: 'Category',
                                                dataIndex: 'category',
                                                key: 'category',
                                                filters: [
                                                    { text: 'Capital', value: 'Capital' },
                                                    { text: 'Operating', value: 'Operating' }
                                                ],
                                                onFilter: (value: any, record: CategoryBreakdownItem) => record.category === value
                                            },
                                            {
                                                title: 'Cost Area',
                                                dataIndex: 'costArea',
                                                key: 'costArea',
                                                filters: [
                                                    { text: 'Equipment', value: 'Equipment' },
                                                    { text: 'Materials', value: 'Materials' },
                                                    { text: 'Installation', value: 'Installation' },
                                                    { text: 'Labor', value: 'Labor' },
                                                    { text: 'Maintenance', value: 'Maintenance' },
                                                    { text: 'Permits', value: 'Permits' },
                                                    { text: 'Other', value: 'Other' }
                                                ],
                                                onFilter: (value: any, record: CategoryBreakdownItem) => record.costArea === value
                                            },
                                            {
                                                title: 'Budgeted Amount',
                                                dataIndex: 'budgeted',
                                                key: 'budgeted',
                                                align: 'right',
                                                render: (amount: number) => formatCurrency(amount)
                                            },
                                            {
                                                title: 'Actual Spent',
                                                dataIndex: 'actual',
                                                key: 'actual',
                                                align: 'right',
                                                render: (amount: number) => formatCurrency(amount)
                                            },
                                            {
                                                title: 'Variance (₹)',
                                                dataIndex: 'variance',
                                                key: 'variance',
                                                align: 'right',
                                                render: (variance: number) => (
                                                    <span style={{
                                                        color: variance > 0 ? '#ff4d4f' : '#52c41a',
                                                        fontWeight: 'bold'
                                                    }}>
                                                        {variance > 0 ? '+' : ''}{formatCurrency(variance)}
                                                    </span>
                                                )
                                            },
                                            {
                                                title: 'Variance (%)',
                                                dataIndex: 'variancePercent',
                                                key: 'variancePercent',
                                                align: 'right',
                                                render: (percent: number) => (
                                                    <span style={{
                                                        color: percent > 0 ? '#ff4d4f' : '#52c41a',
                                                        fontWeight: 'bold'
                                                    }}>
                                                        {percent > 0 ? '+' : ''}{percent.toFixed(1)}%
                                                    </span>
                                                )
                                            },
                                            {
                                                title: 'Status',
                                                dataIndex: 'status',
                                                key: 'status',
                                                filters: [
                                                    { text: 'Under Budget', value: 'Under Budget' },
                                                    { text: 'Over Budget', value: 'Over Budget' }
                                                ],
                                                onFilter: (value: any, record: CategoryBreakdownItem) => record.status === value,
                                                render: (status: string) => (
                                                    <span style={{
                                                        color: status === 'Over Budget' ? '#ff4d4f' : '#52c41a',
                                                        fontWeight: 'bold'
                                                    }}>
                                                        {status}
                                                    </span>
                                                )
                                            }
                                        ]}
                                    />
                                </Card>
                            </Col>
                        </Row>
                    </div>
                </TabPane>
            </Tabs>
        </div>
    );
};

export default BlankFinanceView;
