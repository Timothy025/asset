import React, { useState } from 'react';
import { Modal, Table, Button, Tag, Image, Space } from 'antd';
import { CheckOutlined, CloseOutlined } from '@ant-design/icons';
import { FontAwesomeIcon } from '@fortawesome/react-fontawesome';
import { faImage, faCheck, faTimes, faFilter, faCheckCircle, faTimesCircle } from '@fortawesome/free-solid-svg-icons';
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
    const [filteredData, setFilteredData] = useState<ApprovalItem[]>([]);
    const [checklistModalVisible, setChecklistModalVisible] = useState(false);
    const [selectedChecklist, setSelectedChecklist] = useState<string>('');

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
        stage: 'executive-project' as const,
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

    const columns = [
        {
            title: '#',
            dataIndex: 'id',
            key: 'id',
            width: 60,
            align: 'center' as const,
            render: (id: number) => (
                <span style={{ fontWeight: 'bold', color: '#666', fontSize: '12px' }}>{id}</span>
            )
        },
        {
            title: 'Check list',
            dataIndex: 'checkList',
            key: 'checkList',
            width: 200,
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
            title: 'Gallery',
            dataIndex: 'gallery',
            key: 'gallery',
            width: 100,
            align: 'center' as const,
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
                    <CheckOutlined style={{ color: '#52c41a', fontSize: '14px' }} />
                    Approval Checklist
                </div>
            }
            open={visible}
            onCancel={onClose}
            footer={null}
            width={1000}
            style={{ top: 20 }}
            bodyStyle={{ padding: '8px 8px' }}
        >
            <div style={{ 
                backgroundColor: '#fafafa', 
                padding: '6px', 
                borderRadius: '6px',
                border: '1px solid #f0f0f0'
            }}>
                <Table
                    columns={columns}
                    dataSource={approvalData}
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
