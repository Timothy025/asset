import React, { useState } from 'react';
import { Modal, Table, Button, Tag, Space, Input } from 'antd';
import { FontAwesomeIcon } from '@fortawesome/react-fontawesome';
import { faCheck, faSearch, faImage, faCheckCircle, faTimesCircle } from '@fortawesome/free-solid-svg-icons';
import AttachmentModal from '../AttachmentModal';
import ChecklistModal from '../ChecklistModal';

interface ApprovalModalProps {
    visible: boolean;
    onClose: () => void;
}

interface ApprovalItem {
    key: string;
    id: number;
    checkList: string;
    project: string;
    assignee: string;
    approver: string;
    gallery: string;
    status: 'pending' | 'approved' | 'rejected';
    attachments?: Array<{
        id: string;
        name: string;
        type: 'image' | 'video' | 'document';
        url: string;
        size: string;
        uploadedBy: string;
        uploadedAt: string;
        thumbnail?: string;
    }>;
}

const ApprovalModal: React.FC<ApprovalModalProps> = ({ visible, onClose }) => {
    const [attachmentModalVisible, setAttachmentModalVisible] = useState(false);
    const [selectedAttachments, setSelectedAttachments] = useState<Array<{
        id: string;
        name: string;
        type: 'image' | 'video' | 'document';
        url: string;
        size: string;
        uploadedBy: string;
        uploadedAt: string;
        thumbnail?: string;
    }>>([]);
    const [selectedTaskName, setSelectedTaskName] = useState('');
    const [checklistModalVisible, setChecklistModalVisible] = useState(false);
    const [, setSelectedChecklist] = useState<string>('');

    // Mock checklist data for the approval modal context
    const mockChecklist = {
        id: 'approval-checklist',
        taskId: 'approval-task',
        title: 'Approval Checklist',
        description: 'Checklist for approval process',
        items: [
            {
                id: 'item1',
                label: 'Site Survey Completed',
                type: 'string' as const,
                required: true,
                value: 'Completed',
                completed: true
            },
            {
                id: 'item2',
                label: 'Permit Application Submitted',
                type: 'string' as const,
                required: true,
                value: 'Submitted',
                completed: true
            },
            {
                id: 'item3',
                label: 'Equipment Installation',
                type: 'string' as const,
                required: true,
                value: 'Installed',
                completed: true
            },
            {
                id: 'item4',
                label: 'Electrical Inspection Passed',
                type: 'string' as const,
                required: true,
                value: 'Passed',
                completed: true
            },
            {
                id: 'item5',
                label: 'Safety Certification Obtained',
                type: 'string' as const,
                required: true,
                value: 'Certified',
                completed: true
            },
            {
                id: 'item6',
                label: 'Network Connectivity Tested',
                type: 'string' as const,
                required: true,
                value: 'Connected',
                completed: true
            }
        ]
    };

    const mockTask = {
        id: 'approval-task',
        title: 'Approval Process',
        assignee: 'John Smith',
        dueDate: new Date().toISOString(),
        stage: 'executive-design' as const,
        completed: false,
        priority: 'medium' as const,
        createdAt: new Date().toISOString(),
        updatedAt: new Date().toISOString()
    };

    // Mock data for the approval table
    const approvalData: ApprovalItem[] = [
        {
            key: '1',
            id: 1,
            checkList: 'Site Survey Completed',
            project: 'Downtown Charging Station',
            assignee: 'John Smith',
            approver: 'Admin User',
            gallery: 'survey_photos.jpg',
            status: 'pending',
            attachments: [
                {
                    id: '1',
                    name: 'Site Survey Photos',
                    type: 'image',
                    url: '/images/survey1.jpg',
                    size: '2.4 MB',
                    uploadedBy: 'John Smith',
                    uploadedAt: '2024-01-15',
                    thumbnail: '/images/survey1_thumb.jpg'
                },
                {
                    id: '2',
                    name: 'Survey Report',
                    type: 'document',
                    url: '/documents/survey_report.pdf',
                    size: '1.2 MB',
                    uploadedBy: 'John Smith',
                    uploadedAt: '2024-01-15'
                }
            ]
        },
        {
            key: '2',
            id: 2,
            checkList: 'Permit Application Submitted',
            project: 'Mall Parking Lot EV Hub',
            assignee: 'Sarah Johnson',
            approver: 'Rohit Sharma',
            gallery: 'permit_docs.pdf',
            status: 'pending',
            attachments: [
                {
                    id: '3',
                    name: 'Permit Application',
                    type: 'document',
                    url: '/documents/permit_app.pdf',
                    size: '3.1 MB',
                    uploadedBy: 'Sarah Johnson',
                    uploadedAt: '2024-01-14'
                },
                {
                    id: '4',
                    name: 'Site Layout',
                    type: 'image',
                    url: '/images/layout.jpg',
                    size: '1.8 MB',
                    uploadedBy: 'Sarah Johnson',
                    uploadedAt: '2024-01-14',
                    thumbnail: '/images/layout_thumb.jpg'
                }
            ]
        },
        {
            key: '3',
            id: 3,
            checkList: 'Equipment Installation',
            project: 'Highway Rest Stop Chargers',
            assignee: 'Mike Wilson',
            approver: 'Sarah Johnson',
            gallery: 'installation_video.mp4',
            status: 'pending',
            attachments: [
                {
                    id: '5',
                    name: 'Installation Video',
                    type: 'video',
                    url: '/videos/installation.mp4',
                    size: '15.2 MB',
                    uploadedBy: 'Mike Wilson',
                    uploadedAt: '2024-01-13'
                },
                {
                    id: '6',
                    name: 'Equipment Checklist',
                    type: 'document',
                    url: '/documents/equipment_checklist.pdf',
                    size: '0.8 MB',
                    uploadedBy: 'Mike Wilson',
                    uploadedAt: '2024-01-13'
                }
            ]
        }
    ];

    const handleApprove = (record: ApprovalItem) => {
        console.log('Approved:', record);
        // Here you would typically make an API call to approve the item
    };

    const handleReject = (record: ApprovalItem) => {
        console.log('Rejected:', record);
        // Here you would typically make an API call to reject the item
    };

    const handleGalleryClick = (record: ApprovalItem) => {
        setSelectedAttachments(record.attachments || []);
        setSelectedTaskName(record.checkList);
        setAttachmentModalVisible(true);
    };

    const handleChecklistClick = (checklistName: string) => {
        console.log('Checklist clicked:', checklistName);
        setSelectedChecklist(checklistName);
        setChecklistModalVisible(true);
    };

    const hasMediaMap: Record<string, 'Has Media' | 'No Media'> = approvalData.reduce((acc, item) => {
        const hasMedia = item.attachments && item.attachments.length > 0;
        acc[item.key] = hasMedia ? 'Has Media' : 'No Media';
        return acc;
    }, {} as Record<string, 'Has Media' | 'No Media'>);

    const [searchText, setSearchText] = React.useState('');

    const columns = [
        {
            title: '#',
            dataIndex: 'id',
            key: 'id',
            width: 60,
            align: 'center' as const,
            sorter: (a: ApprovalItem, b: ApprovalItem) => a.id - b.id,
            sortDirections: ['ascend', 'descend'] as any[],
            render: (id: number) => (
                <span style={{ fontWeight: 'bold', color: '#666', fontSize: '12px' }}>{id}</span>
            )
        },
        {
            title: 'Check list',
            dataIndex: 'checkList',
            key: 'checkList',
            width: 200,
            sorter: (a: ApprovalItem, b: ApprovalItem) => a.checkList.localeCompare(b.checkList),
            sortDirections: ['ascend', 'descend'] as any[],
            filters: Array.from(new Set(approvalData.map(item => item.checkList))).map(checkList => ({
                text: checkList,
                value: checkList
            })),
            filterSearch: true,
            onFilter: (value: boolean | React.Key, record: ApprovalItem) => {
                return record.checkList === String(value);
            },
            render: (text: string) => (
                <Button
                    type="text"
                    style={{ 
                        fontSize: '12px',
                        padding: 0,
                        height: 'auto',
                        color: '#E23151',
                        textDecoration: 'underline',
                        cursor: 'pointer'
                    }}
                    onClick={() => handleChecklistClick(text)}
                >
                    {text}
                </Button>
            )
        },
        {
            title: 'Project',
            dataIndex: 'project',
            key: 'project',
            width: 180,
            sorter: (a: ApprovalItem, b: ApprovalItem) => a.project.localeCompare(b.project),
            sortDirections: ['ascend', 'descend'] as any[],
            filters: Array.from(new Set(approvalData.map(item => item.project))).map(project => ({
                text: project,
                value: project
            })),
            filterSearch: true,
            onFilter: (value: boolean | React.Key, record: ApprovalItem) => {
                return record.project === String(value);
            },
            render: (text: string) => (
                <span style={{ fontSize: '12px', color: '#000000' }}>{text}</span>
            )
        },
        {
            title: 'Assignee',
            dataIndex: 'assignee',
            key: 'assignee',
            width: 120,
            filters: Array.from(new Set(approvalData.map(item => item.assignee))).map(assignee => ({
                text: assignee,
                value: assignee
            })),
            filterSearch: true,
            onFilter: (value: boolean | React.Key, record: ApprovalItem) => {
                return record.assignee === String(value);
            },
            render: (text: string) => (
                <Tag color="blue" style={{ fontSize: '11px', padding: '2px 6px' }}>{text}</Tag>
            )
        },
        {
            title: 'Approver',
            dataIndex: 'approver',
            key: 'approver',
            width: 120,
            filters: Array.from(new Set(approvalData.map(item => item.approver))).map(approver => ({
                text: approver,
                value: approver
            })),
            filterSearch: true,
            onFilter: (value: boolean | React.Key, record: ApprovalItem) => {
                return record.approver === String(value);
            },
            render: (text: string) => (
                <Tag color="orange" style={{ fontSize: '11px', padding: '2px 6px' }}>{text}</Tag>
            )
        },
        {
            title: 'Gallery',
            dataIndex: 'gallery',
            key: 'gallery',
            width: 100,
            align: 'center' as const,
            filters: [
                { text: 'Has Media', value: 'Has Media' },
                { text: 'No Media', value: 'No Media' }
            ],
            onFilter: (value: boolean | React.Key, record: ApprovalItem) => {
                const status = hasMediaMap[record.key];
                return status === String(value);
            },
            render: (text: string, record: ApprovalItem) => (
                <div style={{ 
                    display: 'flex', 
                    alignItems: 'center', 
                    justifyContent: 'center',
                    width: '100%',
                    height: '100%'
                }}>
                    <Button
                        type="text"
                        icon={<FontAwesomeIcon icon={faImage} style={{ fontSize: '24px' }} />}
                        style={{ 
                            color: '#E23151',
                            borderRadius: '3px',
                            width: '28px',
                            height: '28px',
                            display: 'flex',
                            alignItems: 'center',
                            justifyContent: 'center'
                        }}
                        onClick={() => handleGalleryClick(record)}
                        disabled={!record.attachments || record.attachments.length === 0}
                    />
                </div>
            )
        },
        {
            title: 'Actions',
            key: 'actions',
            width: 120,
            align: 'center' as const,
            render: (_: any, record: ApprovalItem) => (
                <div style={{ 
                    display: 'flex', 
                    alignItems: 'center', 
                    justifyContent: 'center',
                    width: '100%',
                    height: '100%'
                }}>
                    <Space size={4}>
                        <Button
                            type="text"
                            icon={<FontAwesomeIcon icon={faCheckCircle} style={{ fontSize: '24px' }} />}
                            style={{
                                color: '#52c41a',
                                width: '28px',
                                height: '28px',
                                display: 'flex',
                                alignItems: 'center',
                                justifyContent: 'center'
                            }}
                            onClick={() => handleApprove(record)}
                            title="Approve"
                        />
                        <Button
                            type="text"
                            icon={<FontAwesomeIcon icon={faTimesCircle} style={{ fontSize: '24px' }} />}
                            style={{
                                color: '#ff4d4f',
                                width: '28px',
                                height: '28px',
                                display: 'flex',
                                alignItems: 'center',
                                justifyContent: 'center'
                            }}
                            onClick={() => handleReject(record)}
                            title="Reject"
                        />
                    </Space>
                </div>
            )
        }
    ];

    return (
        <>
            <Modal
            title={
                <div style={{ 
                    display: 'flex', 
                    alignItems: 'center', 
                    gap: '6px',
                    fontSize: '16px',
                    fontWeight: '600'
                }}>
                    <FontAwesomeIcon icon={faCheck} style={{ color: '#52c41a', fontSize: '14px' }} />
                    Approval Checklist
                </div>
            }
            open={visible}
            onCancel={onClose}
            maskClosable={true}
            footer={null}
            width={1000}
            style={{ top: 20 }}
            styles={{ body: { padding: '8px 8px' } }}
        >
            <div style={{ 
                backgroundColor: '#fafafa', 
                padding: '6px', 
                borderRadius: '6px',
                border: '1px solid #f0f0f0'
            }}>
                <div style={{ 
                    marginBottom: 8, 
                    display: 'flex', 
                    justifyContent: 'flex-end', 
                    alignItems: 'center' 
                }}>
                    <div style={{ display: 'flex', width: 320, borderRadius: '6px', overflow: 'hidden', border: '1px solid #d9d9d9' }}>
                    <Input
                        placeholder="Search by ID, Checklist, Project, Assignee"
                        value={searchText}
                        onChange={(e: React.ChangeEvent<HTMLInputElement>) => setSearchText(e.target.value)}
                            style={{ 
                                flex: 1,
                                fontSize: '12px',
                                border: 'none',
                                borderRadius: 0,
                                boxShadow: 'none'
                            }}
                            onPressEnter={() => {
                                // Handle search on enter
                            }}
                        />
                        <Button
                            type="primary"
                            icon={<FontAwesomeIcon icon={faSearch} style={{ color: '#fff', fontSize: '16px' }} />}
                            onClick={() => {
                                // Handle search button click
                            }}
                            style={{
                                backgroundColor: '#E23151',
                                borderColor: '#E23151',
                                borderRadius: 0,
                                height: '32px',
                                width: '40px',
                                display: 'flex',
                                alignItems: 'center',
                                justifyContent: 'center',
                                padding: 0,
                                minWidth: '40px'
                            }}
                    />
                    </div>
                </div>
                <Table
                    columns={columns}
                    dataSource={approvalData.filter(item => {
                        if (!searchText) return true;
                        const query = searchText.toLowerCase();
                        const idMatch = String(item.id).toLowerCase().includes(query);
                        const checklistMatch = item.checkList.toLowerCase().includes(query);
                        const projectMatch = item.project.toLowerCase().includes(query);
                        const assigneeMatch = item.assignee.toLowerCase().includes(query);
                        const approverMatch = item.approver.toLowerCase().includes(query);
                        return idMatch || checklistMatch || projectMatch || assigneeMatch || approverMatch;
                    })}
                    pagination={false}
                    size="small"
                    style={{ 
                        backgroundColor: 'white',
                        borderRadius: '4px',
                        overflow: 'hidden'
                    }}
                    components={{
                        body: {
                            row: (props: any) => (
                                <tr {...props} style={{ height: '32px' }} />
                            )
                        }
                    }}
                    rowClassName={(record) => 
                        record.status === 'approved' ? 'approved-row' : 
                        record.status === 'rejected' ? 'rejected-row' : 'pending-row'
                    }
                />
            </div>
        </Modal>
        
        {/* Attachment Modal */}
        <AttachmentModal
            visible={attachmentModalVisible}
            onClose={() => setAttachmentModalVisible(false)}
            attachments={selectedAttachments}
            taskName={selectedTaskName}
        />

        {/* Checklist Modal */}
        <ChecklistModal
            visible={checklistModalVisible}
            onClose={() => setChecklistModalVisible(false)}
            task={mockTask}
            checklist={mockChecklist}
            onSave={(checklist: any) => {
                console.log('Checklist saved:', checklist);
                setChecklistModalVisible(false);
            }}
            readOnly={true}
            hideSaveButton={true}
        />
        </>
    );
};

export default ApprovalModal;
