import React, { useState, useMemo, useContext, useEffect, useRef } from 'react';
import {
    Table,
    Button,
    Input,
    InputNumber,
    Space,
    Typography,
    Card,
    Row,
    Col,
    Statistic,
    Modal,
    Form,
    message,
    Popconfirm,
    Radio
} from 'antd';
import type { GetRef, InputRef, TableProps } from 'antd';
import type { InputNumberProps } from 'antd';
import {
    PlusOutlined,
    EditOutlined,
    DeleteOutlined,
    DollarOutlined,
    CalculatorOutlined
} from '@ant-design/icons';
import { FontAwesomeIcon } from '@fortawesome/react-fontawesome';
import { faCaretDown, faCaretRight } from '@fortawesome/free-solid-svg-icons';
import './FinanceView.css';

const { Title, Text } = Typography;

type FormInstance<T> = GetRef<typeof Form<T>>;

const EditableContext = React.createContext<FormInstance<any> | null>(null);

interface EditableRowProps {
    index: number;
}

const EditableRow: React.FC<EditableRowProps> = ({ index, ...props }) => {
    const [form] = Form.useForm();
    return (
        <Form form={form} component={false}>
            <EditableContext.Provider value={form}>
                <tr {...props} />
            </EditableContext.Provider>
        </Form>
    );
};

interface EditableCellProps {
    title: React.ReactNode;
    editable: boolean;
    dataIndex: string;
    record: any;
    handleSave: (record: any) => void;
    inputType?: 'text' | 'number';
}

const EditableCell: React.FC<React.PropsWithChildren<EditableCellProps>> = ({
    title,
    editable,
    children,
    dataIndex,
    record,
    handleSave,
    inputType = 'text',
    ...restProps
}) => {
    const [editing, setEditing] = useState(false);
    const inputRef = useRef<InputRef>(null);
    const inputNumberRef = useRef<any>(null);
    const form = useContext(EditableContext)!;

    useEffect(() => {
        if (editing) {
            if (inputType === 'number') {
                inputNumberRef.current?.focus();
            } else {
                inputRef.current?.focus();
            }
        }
    }, [editing, inputType]);

    const toggleEdit = () => {
        setEditing(!editing);
        form.setFieldsValue({ [dataIndex]: record[dataIndex] });
    };

    const save = async () => {
        try {
            const values = await form.validateFields();
            toggleEdit();
            handleSave({ ...record, ...values });
        } catch (errInfo) {
            console.log('Save failed:', errInfo);
        }
    };

    let childNode = children;

    if (editable) {
        childNode = editing ? (
            <Form.Item
                style={{ margin: 0 }}
                name={dataIndex}
                rules={[{ required: true, message: `${title} is required.` }]}
            >
                {inputType === 'number' ? (
                    <InputNumber
                        ref={inputNumberRef}
                        onPressEnter={save}
                        onBlur={save}
                        style={{ width: '100%' }}
                        min={0}
                        step={0.01}
                        formatter={(value) => `$ ${value}`.replace(/\B(?=(\d{3})+(?!\d))/g, ',')}
                    />
                ) : (
                    <Input ref={inputRef} onPressEnter={save} onBlur={save} />
                )}
            </Form.Item>
        ) : (
            <div
                className="editable-cell-value-wrap"
                style={{ paddingInlineEnd: 24, cursor: 'pointer' }}
                onClick={toggleEdit}
            >
                {children}
            </div>
        );
    }

    return <td {...restProps}>{childNode}</td>;
};

export interface CostItem {
    id: string;
    category: 'capital' | 'operating';
    name: string;
    amount: number;
    description?: string;
}

export interface BudgetData {
    capitalCosts: CostItem[];
    operatingCosts: CostItem[];
}

interface TableDataItem {
    key: string;
    type: 'group' | 'item' | 'empty' | 'new' | 'total';
    category: 'capital' | 'operating';
    name: string;
    amount: number;
    description?: string;
    isGroup?: boolean;
    id: string;
}

interface FormValues {
    category: 'capital' | 'operating';
    name: string;
    amount: number;
    description?: string;
}

interface FinanceViewProps {
    budgetData?: BudgetData;
    onBudgetUpdate?: (budgetData: BudgetData) => void;
}

const FinanceView: React.FC<FinanceViewProps> = ({
    budgetData = { capitalCosts: [], operatingCosts: [] },
    onBudgetUpdate
}) => {
    const [isAddModalVisible, setIsAddModalVisible] = useState(false);
    const [isEditModalVisible, setIsEditModalVisible] = useState(false);
    const [editingItem, setEditingItem] = useState<CostItem | null>(null);
    const [form] = Form.useForm();
    const [expandedGroups, setExpandedGroups] = useState<{ [key: string]: boolean }>({
        'capital': true,
        'operating': true
    });
    const [addingNewItem, setAddingNewItem] = useState<{ [key: string]: boolean }>({
        'capital': false,
        'operating': false
    });

    // Calculate totals
    const totals = useMemo(() => {
        const capitalTotal = budgetData.capitalCosts.reduce((sum, item) => sum + item.amount, 0);
        const operatingTotal = budgetData.operatingCosts.reduce((sum, item) => sum + item.amount, 0);
        const grandTotal = capitalTotal + operatingTotal;

        return {
            capital: capitalTotal,
            operating: operatingTotal,
            total: grandTotal
        };
    }, [budgetData]);

    const handleAddItem = (values: FormValues) => {
        const newItem: CostItem = {
            id: Date.now().toString(),
            category: values.category,
            name: values.name,
            amount: Number(values.amount) || 0,
            description: values.description
        };

        const updatedBudget = {
            capitalCosts: values.category === 'capital'
                ? [...budgetData.capitalCosts, newItem]
                : budgetData.capitalCosts,
            operatingCosts: values.category === 'operating'
                ? [...budgetData.operatingCosts, newItem]
                : budgetData.operatingCosts
        };

        onBudgetUpdate?.(updatedBudget);
        setIsAddModalVisible(false);
        form.resetFields();
        message.success('Cost item added successfully');
    };

    const handleEditItem = (values: FormValues) => {
        if (!editingItem) return;

        const updatedBudget = {
            capitalCosts: budgetData.capitalCosts.map(item =>
                item.id === editingItem.id
                    ? { ...item, name: values.name, amount: Number(values.amount) || 0, description: values.description }
                    : item
            ),
            operatingCosts: budgetData.operatingCosts.map(item =>
                item.id === editingItem.id
                    ? { ...item, name: values.name, amount: Number(values.amount) || 0, description: values.description }
                    : item
            )
        };

        onBudgetUpdate?.(updatedBudget);
        setIsEditModalVisible(false);
        setEditingItem(null);
        form.resetFields();
        message.success('Cost item updated successfully');
    };

    const handleDeleteItem = (itemId: string, category: 'capital' | 'operating') => {
        const updatedBudget = {
            capitalCosts: category === 'capital'
                ? budgetData.capitalCosts.filter(item => item.id !== itemId)
                : budgetData.capitalCosts,
            operatingCosts: category === 'operating'
                ? budgetData.operatingCosts.filter(item => item.id !== itemId)
                : budgetData.operatingCosts
        };

        onBudgetUpdate?.(updatedBudget);
        message.success('Cost item deleted successfully');
    };

    const openEditModal = (item: CostItem) => {
        setEditingItem(item);
        form.setFieldsValue({
            name: item.name,
            amount: item.amount,
            description: item.description || ''
        });
        setIsEditModalVisible(true);
    };

    const toggleGroup = (groupKey: string) => {
        setExpandedGroups(prev => ({
            ...prev,
            [groupKey]: !prev[groupKey]
        }));
    };

    const handleSave = (row: any) => {
        if (row.type === 'item') {
            const updatedBudget = {
                capitalCosts: budgetData.capitalCosts.map(item =>
                    item.id === row.id
                        ? { ...item, name: row.name, amount: Number(row.amount) || 0, description: row.description }
                        : item
                ),
                operatingCosts: budgetData.operatingCosts.map(item =>
                    item.id === row.id
                        ? { ...item, name: row.name, amount: Number(row.amount) || 0, description: row.description }
                        : item
                )
            };
            onBudgetUpdate?.(updatedBudget);
            message.success('Cost item updated successfully');
        } else if (row.type === 'new') {
            // Handle adding new item
            const newItem: CostItem = {
                id: Date.now().toString(),
                category: row.category,
                name: row.name || 'New Cost Item',
                amount: Number(row.amount) || 0,
                description: row.description
            };

            const updatedBudget = {
                capitalCosts: row.category === 'capital'
                    ? [...budgetData.capitalCosts, newItem]
                    : budgetData.capitalCosts,
                operatingCosts: row.category === 'operating'
                    ? [...budgetData.operatingCosts, newItem]
                    : budgetData.operatingCosts
            };

            onBudgetUpdate?.(updatedBudget);
            setAddingNewItem(prev => ({
                ...prev,
                [row.category]: false
            }));
            message.success('Cost item added successfully');
        }
    };

    const startAddingNewItem = (category: 'capital' | 'operating') => {
        setAddingNewItem(prev => ({
            ...prev,
            [category]: true
        }));
    };

    const cancelAddingNewItem = (category: 'capital' | 'operating') => {
        setAddingNewItem(prev => ({
            ...prev,
            [category]: false
        }));
    };

    // Prepare table data with grouped rows
    const tableData = useMemo(() => {
        const data: TableDataItem[] = [];

        // Capital Costs Group
        data.push({
            key: 'capital-header',
            type: 'group',
            category: 'capital',
            name: 'Capital Costs',
            amount: totals.capital,
            isGroup: true,
            id: 'capital-header'
        });

        // Only add capital cost items if the group is expanded
        if (expandedGroups.capital) {
            if (budgetData.capitalCosts.length === 0 && !addingNewItem.capital) {
                // Add empty state for capital costs
                data.push({
                    key: 'capital-empty',
                    type: 'empty',
                    category: 'capital',
                    name: 'No cost areas added yet',
                    amount: 0,
                    isGroup: false,
                    id: 'capital-empty'
                });
            } else {
                budgetData.capitalCosts.forEach((item, index) => {
                    data.push({
                        key: `capital-${item.id}`,
                        type: 'item',
                        ...item
                    });
                });
            }

            // Add new item row if adding
            if (addingNewItem.capital) {
                data.push({
                    key: 'capital-new',
                    type: 'new',
                    category: 'capital',
                    name: '',
                    amount: 0,
                    isGroup: false,
                    id: 'capital-new'
                });
            }
        }

        // Operating Costs Group
        data.push({
            key: 'operating-header',
            type: 'group',
            category: 'operating',
            name: 'Operating Costs',
            amount: totals.operating,
            isGroup: true,
            id: 'operating-header'
        });

        // Only add operating cost items if the group is expanded
        if (expandedGroups.operating) {
            if (budgetData.operatingCosts.length === 0 && !addingNewItem.operating) {
                // Add empty state for operating costs
                data.push({
                    key: 'operating-empty',
                    type: 'empty',
                    category: 'operating',
                    name: 'No cost areas added yet',
                    amount: 0,
                    isGroup: false,
                    id: 'operating-empty'
                });
            } else {
                budgetData.operatingCosts.forEach((item, index) => {
                    data.push({
                        key: `operating-${item.id}`,
                        type: 'item',
                        ...item
                    });
                });
            }

            // Add new item row if adding
            if (addingNewItem.operating) {
                data.push({
                    key: 'operating-new',
                    type: 'new',
                    category: 'operating',
                    name: '',
                    amount: 0,
                    isGroup: false,
                    id: 'operating-new'
                });
            }
        }

        // Add grand total row
        data.push({
            key: 'grand-total',
            type: 'total',
            category: 'capital', // Arbitrary since it's a total
            name: 'Grand Total',
            amount: totals.total,
            isGroup: false,
            id: 'grand-total'
        });

        return data;
    }, [budgetData, totals, expandedGroups, addingNewItem]);

    const columns = [
        {
            title: 'S.No',
            key: 'serial',
            width: 60,
            align: 'center' as const,
            render: (text: any, record: TableDataItem, index: number) => {
                if (record.isGroup) {
                    // Show Roman numerals for group headers
                    const groupIndex = record.category === 'capital' ? 1 : 2;
                    const romanNumerals = ['', 'I', 'II', 'III', 'IV', 'V'];
                    return (
                        <div style={{ fontSize: '13px', fontWeight: 'bold', color: '#E23151' }}>
                            {romanNumerals[groupIndex]}
                        </div>
                    );
                }
                if (record.type === 'empty' || record.type === 'new' || record.type === 'total') {
                    return null; // No serial number for empty states, new items, or total row
                }
                // Calculate actual item index (excluding group headers, empty states, and new items)
                const itemIndex = tableData.slice(0, index).filter(item => !item.isGroup && item.type === 'item').length + 1;
                return (
                    <div style={{ fontSize: '13px' }}>
                        {itemIndex}
                    </div>
                );
            }
        },
        {
            title: 'Cost Area',
            dataIndex: 'name',
            key: 'name',
            editable: true,
            render: (text: string, record: TableDataItem) => {
                if (record.isGroup) {
                    const isExpanded = expandedGroups[record.category];
                    return (
                        <div
                            style={{
                                fontWeight: 'bold',
                                fontSize: '13px',
                                color: '#E23151',
                                cursor: 'pointer',
                                display: 'flex',
                                alignItems: 'center',
                                gap: '8px'
                            }}
                            onClick={() => toggleGroup(record.category)}
                        >
                            <FontAwesomeIcon
                                icon={isExpanded ? faCaretDown : faCaretRight}
                                style={{ fontSize: '12px' }}
                            />
                            {text}
                        </div>
                    );
                }
                if (record.type === 'empty') {
                    return (
                        <div style={{ paddingLeft: '20px' }}>
                            <div style={{ fontSize: '13px', color: '#999', fontStyle: 'italic' }}>
                                {text}
                            </div>
                        </div>
                    );
                }
                if (record.type === 'new') {
                    return (
                        <div style={{ paddingLeft: '20px' }}>
                            <div style={{ fontSize: '13px', color: '#666', fontStyle: 'italic' }}>
                                Click to add cost area name
                            </div>
                        </div>
                    );
                }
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
                return (
                    <div style={{ paddingLeft: '20px' }}>
                        <div style={{ fontWeight: '500', fontSize: '13px' }}>{text}</div>
                        {record.description && (
                            <Text type="secondary" style={{ fontSize: '12px' }}>
                                {record.description}
                            </Text>
                        )}
                    </div>
                );
            }
        },
        {
            title: 'Amount',
            dataIndex: 'amount',
            key: 'amount',
            align: 'right' as const,
            editable: true,
            inputType: 'number',
            render: (amount: number, record: TableDataItem) => {
                if (record.isGroup) {
                    return (
                        <div style={{ fontWeight: 'bold', fontSize: '13px', color: '#E23151' }}>
                            ${amount.toLocaleString('en-US', { minimumFractionDigits: 2 })}
                        </div>
                    );
                }
                if (record.type === 'empty') {
                    return (
                        <div style={{ paddingLeft: '20px', fontSize: '13px', color: '#999' }}>
                            —
                        </div>
                    );
                }
                if (record.type === 'new') {
                    return (
                        <div style={{ paddingLeft: '20px', fontSize: '13px', color: '#666', fontStyle: 'italic' }}>
                            Click to add amount
                        </div>
                    );
                }
                if (record.type === 'total') {
                    return (
                        <div style={{
                            fontWeight: 'bold',
                            fontSize: '14px',
                            color: '#000'
                        }}>
                            ${amount.toLocaleString('en-US', { minimumFractionDigits: 2 })}
                        </div>
                    );
                }
                return (
                    <div style={{ paddingLeft: '20px', fontSize: '13px' }}>
                        ${amount.toLocaleString('en-US', { minimumFractionDigits: 2 })}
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
                if (record.isGroup) {
                    return (
                        <Button
                            type="primary"
                            size="small"
                            icon={<PlusOutlined />}
                            onClick={() => startAddingNewItem(record.category)}
                        >
                            Add
                        </Button>
                    );
                }
                if (record.type === 'empty') {
                    return null;
                }
                if (record.type === 'new') {
                    return (
                        <Button
                            type="link"
                            size="small"
                            onClick={() => cancelAddingNewItem(record.category)}
                        >
                            Cancel
                        </Button>
                    );
                }
                if (record.type === 'total') {
                    return null; // No actions for total row
                }
                return (
                    <Popconfirm
                        title="Are you sure you want to delete this cost item?"
                        onConfirm={() => handleDeleteItem(record.id, record.category)}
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

    const components = {
        body: {
            row: EditableRow,
            cell: EditableCell,
        },
    };

    const editableColumns = columns.map((col) => {
        if (!col.editable) {
            return col;
        }
        return {
            ...col,
            onCell: (record: TableDataItem) => ({
                record,
                editable: col.editable && (record.type === 'item' || record.type === 'new'),
                dataIndex: col.dataIndex,
                title: col.title,
                inputType: col.inputType,
                handleSave,
            }),
        };
    });

    return (
        <div style={{ marginTop: '8px' }}>

            {/* Budget Table */}
            <div style={{ marginBottom: '24px' }}>
                <Table
                    components={components}
                    columns={editableColumns}
                    dataSource={tableData}
                    pagination={false}
                    size="small"
                    rowClassName={(record) => {
                        if (record.isGroup) return 'group-row';
                        if (record.type === 'total') return 'total-row';
                        return 'item-row';
                    }}
                    style={{ fontSize: '13px' }}
                    className="no-padding-table"
                />
            </div>

            {/* Add Cost Item Modal */}
            <Modal
                title="Add Cost Item"
                open={isAddModalVisible}
                onCancel={() => {
                    setIsAddModalVisible(false);
                    form.resetFields();
                }}
                footer={null}
                width={500}
            >
                <Form
                    form={form}
                    layout="vertical"
                    onFinish={handleAddItem}
                >
                    <Form.Item
                        name="category"
                        label="Category"
                        rules={[{ required: true, message: 'Please select a category' }]}
                    >
                        <Radio.Group>
                            <Radio value="capital">Capital Costs</Radio>
                            <Radio value="operating">Operating Costs</Radio>
                        </Radio.Group>
                    </Form.Item>

                    <Form.Item
                        name="name"
                        label="Cost Area Name"
                        rules={[{ required: true, message: 'Please enter the cost area name' }]}
                    >
                        <Input placeholder="e.g., Equipment, Labor, Materials" />
                    </Form.Item>

                    <Form.Item
                        name="amount"
                        label="Amount"
                        rules={[{ required: true, message: 'Please enter the amount' }]}
                    >
                        <InputNumber
                            style={{ width: '100%' }}
                            placeholder="0.00"
                            min={0}
                            step={0.01}
                            formatter={(value) => `$ ${value}`.replace(/\B(?=(\d{3})+(?!\d))/g, ',')}
                        />
                    </Form.Item>

                    <Form.Item
                        name="description"
                        label="Description (Optional)"
                    >
                        <Input.TextArea
                            rows={3}
                            placeholder="Add any additional details about this cost area"
                        />
                    </Form.Item>

                    <Form.Item style={{ marginBottom: 0, textAlign: 'right' }}>
                        <Space>
                            <Button onClick={() => {
                                setIsAddModalVisible(false);
                                form.resetFields();
                            }}>
                                Cancel
                            </Button>
                            <Button type="primary" htmlType="submit">
                                Add Cost Item
                            </Button>
                        </Space>
                    </Form.Item>
                </Form>
            </Modal>

            {/* Edit Cost Item Modal */}
            <Modal
                title="Edit Cost Item"
                open={isEditModalVisible}
                onCancel={() => {
                    setIsEditModalVisible(false);
                    setEditingItem(null);
                    form.resetFields();
                }}
                footer={null}
                width={500}
            >
                <Form
                    form={form}
                    layout="vertical"
                    onFinish={handleEditItem}
                >
                    <Form.Item
                        name="name"
                        label="Cost Area Name"
                        rules={[{ required: true, message: 'Please enter the cost area name' }]}
                    >
                        <Input placeholder="e.g., Equipment, Labor, Materials" />
                    </Form.Item>

                    <Form.Item
                        name="amount"
                        label="Amount"
                        rules={[{ required: true, message: 'Please enter the amount' }]}
                    >
                        <InputNumber
                            style={{ width: '100%' }}
                            placeholder="0.00"
                            min={0}
                            step={0.01}
                            formatter={(value) => `$ ${value}`.replace(/\B(?=(\d{3})+(?!\d))/g, ',')}
                        />
                    </Form.Item>

                    <Form.Item
                        name="description"
                        label="Description (Optional)"
                    >
                        <Input.TextArea
                            rows={3}
                            placeholder="Add any additional details about this cost area"
                        />
                    </Form.Item>

                    <Form.Item style={{ marginBottom: 0, textAlign: 'right' }}>
                        <Space>
                            <Button onClick={() => {
                                setIsEditModalVisible(false);
                                setEditingItem(null);
                                form.resetFields();
                            }}>
                                Cancel
                            </Button>
                            <Button type="primary" htmlType="submit">
                                Update Cost Item
                            </Button>
                        </Space>
                    </Form.Item>
                </Form>
            </Modal>

        </div>
    );
};

export default FinanceView;
