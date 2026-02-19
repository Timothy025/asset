import React, { useState } from 'react';
import {
    Modal,
    Button,
    Typography,
    Tag,
    Row,
    Col,
    Space,
    Divider,
    Input,
    Select,
    DatePicker,
    message
} from 'antd';
import { FontAwesomeIcon } from '@fortawesome/react-fontawesome';
import {
    faInfoCircle,
    faEdit,
    faCheck,
    faXmark,
    faImage,
    faPaperclip,
    faPlus
} from '@fortawesome/free-solid-svg-icons';
import dayjs from 'dayjs';
import AttachmentGallery from '../AttachmentGallery';
import ProjectDetailChargerTable from '../ChargerDetailsTable/ProjectDetailChargerTable';

const { Title, Text } = Typography;
const { Option } = Select;

interface ProjectDetailsModalProps {
    visible: boolean;
    onClose: () => void;
    project: any;
}

const ProjectDetailsModal: React.FC<ProjectDetailsModalProps> = ({
    visible,
    onClose,
    project
}) => {
    const [isEditing, setIsEditing] = useState(false);
    const [editingSections, setEditingSections] = useState({
        stationDetails: false,
        chargerDetails: false,
        teamDetails: false,
        dsoDetails: false,
        sparesDetails: false,
        contractorDetails: false,
        subContractorDetails: false,
        otherDetails: false
    });

    const [editableData, setEditableData] = useState({
        stationName: project?.stationName || '',
        scheduledDate: project?.scheduledDate || '12-10-2024',
        signatureDate: project?.signatureDate || '',
        dsoApplicationNumber: 'DSO-2024-001',
        dsoName: 'Wiener Netze',
        spares: [],
        contractorName: 'Rapid Logistics',
        subContractorName: 'BrightBlu Charging',
        municipalityName: project?.municipality || 'Vienna'
    });

    const handleSectionEdit = (section: string) => {
        setEditingSections(prev => ({ ...prev, [section]: true }));
        setIsEditing(true);
    };

    const handleSectionSave = (section: string) => {
        setEditingSections(prev => ({ ...prev, [section]: false }));
        message.success(`${section.replace(/([A-Z])/g, ' $1').trim()} updated successfully`);

        // Check if any other section is still being edited
        const otherSectionsEditing = Object.entries(editingSections).some(([key, val]) => key !== section && val === true);
        if (!otherSectionsEditing) {
            setIsEditing(false);
        }
    };

    const handleSectionCancel = (section: string) => {
        setEditingSections(prev => ({ ...prev, [section]: false }));
        const otherSectionsEditing = Object.entries(editingSections).some(([key, val]) => key !== section && val === true);
        if (!otherSectionsEditing) {
            setIsEditing(false);
        }
    };

    const handleFieldChange = (field: string, value: any) => {
        setEditableData(prev => ({ ...prev, [field]: value }));
    };

    const spareOptions = [
        "AC-Socket type-2 22kW/32A with shutter",
        "AC-type 2 cable 3,5m",
        "AC-type 2 cable 5m",
        "Fondazione in Cemento",
        "KIT RETROFIT",
        "Assieme plinto stand OPT compact",
        "OPT Compact Embedded LTE",
        "Stand. Mod.",
        "Kit Wall Mount per Opt Compact (accessorio backlight retroilluminato)",
        "Kit retrofit PAX IM-30 per HYC50 Alpitronic",
        "Smart OPT Compact Wallmount",
        "7KM2200-2EA30-1EA1 (SIEMENS)",
        "7KM2200-2EA40-1EA1 (SIEMENS)",
        "LinkRay 32 Charger Versione",
        "Reduxi Controller STANDARD",
        "Reduxi controller STANDARD DIN",
        "Gateway Plug & Play",
        "Ground Sensor - LoRa",
        "NB- IoT Ground Sensor",
        "OPT Stands (generic)",
        "Solar gateway"
    ];

    if (!project) return null;

    return (
        <Modal
            title={null}
            open={visible}
            onCancel={onClose}
            footer={null}
            width={1200}
            centered
            bodyStyle={{ padding: 0, height: '80vh', display: 'flex', flexDirection: 'column' }}
            closeIcon={<span style={{ color: '#666', fontSize: 18, fontWeight: 700 }}>&times;</span>}
        >
            {/* Header */}
            <div style={{ padding: '16px 24px', borderBottom: '1px solid #f0f0f0', flexShrink: 0 }}>
                <div style={{ display: 'flex', alignItems: 'center', gap: 12 }}>
                    <Title level={4} style={{ margin: 0 }}>Project Details</Title>
                    <Tag color="#E23151" style={{ borderRadius: 4, fontWeight: 600 }}>{project.name}</Tag>
                    <Tag style={{ borderRadius: 4 }}>ID: {project.key || 'PRJ-001'}</Tag>
                </div>
            </div>

            {/* Content */}
            <div style={{ display: 'flex', flex: 1, overflow: 'hidden', background: '#f0f2f5' }}>
                {/* Left Side - Details */}
                <div style={{ flex: 1, overflowY: 'auto', padding: '16px', display: 'flex', flexDirection: 'column', gap: '16px' }}>

                    {/* Station Details */}
                    <div style={{ background: '#fff', borderRadius: 8, padding: '16px', boxShadow: '0 1px 2px rgba(0,0,0,0.03)' }}>
                        <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', marginBottom: 16 }}>
                            <Space>
                                <div style={{ width: 4, height: 16, background: '#E23151', borderRadius: 2 }} />
                                <Text strong style={{ fontSize: 13, color: '#262626', textTransform: 'uppercase', letterSpacing: '0.02em' }}>Station Details</Text>
                            </Space>
                            <Space>
                                <Tag color="success" style={{ borderRadius: 4, margin: 0, fontSize: 11 }}>ACTIVE</Tag>
                                {!editingSections.stationDetails ? (
                                    <Button type="text" size="small" icon={<FontAwesomeIcon icon={faEdit} style={{ color: '#8c8c8c' }} />} onClick={() => handleSectionEdit('stationDetails')} />
                                ) : (
                                    <Space size={4}>
                                        <Button type="text" size="small" icon={<FontAwesomeIcon icon={faCheck} style={{ color: '#52c41a' }} />} onClick={() => handleSectionSave('stationDetails')} />
                                        <Button type="text" size="small" icon={<FontAwesomeIcon icon={faXmark} style={{ color: '#ff4d4f' }} />} onClick={() => handleSectionCancel('stationDetails')} />
                                    </Space>
                                )}
                            </Space>
                        </div>
                        <Row gutter={[24, 20]}>
                            <Col span={8}>
                                <Text type="secondary" style={{ fontSize: 11, display: 'block', marginBottom: 4, fontWeight: 500 }}>CHARGE STATION NAME</Text>
                                <Text style={{ fontSize: 13, color: '#262626', fontWeight: 500 }}>{editableData.stationName}</Text>
                            </Col>
                            <Col span={8}>
                                <Text type="secondary" style={{ fontSize: 11, display: 'block', marginBottom: 4, fontWeight: 500 }}>SCHEDULED DATE</Text>
                                {editingSections.stationDetails ? (
                                    <Input size="small" value={editableData.scheduledDate} onChange={e => handleFieldChange('scheduledDate', e.target.value)} style={{ borderRadius: 4 }} />
                                ) : (
                                    <Text style={{ fontSize: 13, color: '#262626' }}>{editableData.scheduledDate}</Text>
                                )}
                            </Col>
                            <Col span={8}>
                                <Text type="secondary" style={{ fontSize: 11, display: 'block', marginBottom: 4, fontWeight: 500 }}>MUNICIPALITY</Text>
                                {editingSections.stationDetails ? (
                                    <Input size="small" value={editableData.municipalityName} onChange={e => handleFieldChange('municipalityName', e.target.value)} style={{ borderRadius: 4 }} />
                                ) : (
                                    <Text style={{ fontSize: 13, color: '#262626' }}>{editableData.municipalityName}</Text>
                                )}
                            </Col>
                        </Row>
                    </div>

                    {/* DSO Details */}
                    <div style={{ background: '#fff', borderRadius: 8, padding: '16px', boxShadow: '0 1px 2px rgba(0,0,0,0.03)' }}>
                        <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', marginBottom: 16 }}>
                            <Space>
                                <div style={{ width: 4, height: 16, background: '#1890ff', borderRadius: 2 }} />
                                <Text strong style={{ fontSize: 13, color: '#262626', textTransform: 'uppercase', letterSpacing: '0.02em' }}>DSO Details</Text>
                            </Space>
                            {!editingSections.dsoDetails ? (
                                <Button type="text" size="small" icon={<FontAwesomeIcon icon={faEdit} style={{ color: '#8c8c8c' }} />} onClick={() => handleSectionEdit('dsoDetails')} />
                            ) : (
                                <Space size={4}>
                                    <Button type="text" size="small" icon={<FontAwesomeIcon icon={faCheck} style={{ color: '#52c41a' }} />} onClick={() => handleSectionSave('dsoDetails')} />
                                    <Button type="text" size="small" icon={<FontAwesomeIcon icon={faXmark} style={{ color: '#ff4d4f' }} />} onClick={() => handleSectionCancel('dsoDetails')} />
                                </Space>
                            )}
                        </div>
                        <Row gutter={[24, 20]}>
                            <Col span={8}>
                                <Text type="secondary" style={{ fontSize: 11, display: 'block', marginBottom: 4, fontWeight: 500 }}>DSO NAME</Text>
                                {editingSections.dsoDetails ? (
                                    <Select size="small" style={{ width: '100%' }} value={editableData.dsoName} onChange={val => handleFieldChange('dsoName', val)}>
                                        <Option value="Wiener Netze">Wiener Netze</Option>
                                        <Option value="EVN">EVN</Option>
                                    </Select>
                                ) : (
                                    <Text style={{ fontSize: 13, color: '#262626' }}>{editableData.dsoName}</Text>
                                )}
                            </Col>
                            <Col span={12}>
                                <Text type="secondary" style={{ fontSize: 11, display: 'block', marginBottom: 4, fontWeight: 500 }}>APPLICATION NUMBER</Text>
                                <Text style={{ fontSize: 13, color: '#262626' }}>{editableData.dsoApplicationNumber}</Text>
                            </Col>
                        </Row>
                    </div>

                    {/* Spares Details */}
                    <div style={{ background: '#fff', borderRadius: 8, padding: '16px', boxShadow: '0 1px 2px rgba(0,0,0,0.03)' }}>
                        <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', marginBottom: 16 }}>
                            <Space>
                                <div style={{ width: 4, height: 16, background: '#722ed1', borderRadius: 2 }} />
                                <Text strong style={{ fontSize: 13, color: '#262626', textTransform: 'uppercase', letterSpacing: '0.02em' }}>Spares</Text>
                            </Space>
                            <Space>
                                {!editingSections.sparesDetails ? (
                                    <Button type="text" size="small" icon={<FontAwesomeIcon icon={faEdit} style={{ color: '#8c8c8c' }} />} onClick={() => handleSectionEdit('sparesDetails')} />
                                ) : (
                                    <Space size={4}>
                                        <Button type="text" size="small" icon={<FontAwesomeIcon icon={faCheck} style={{ color: '#52c41a' }} />} onClick={() => handleSectionSave('sparesDetails')} />
                                        <Button type="text" size="small" icon={<FontAwesomeIcon icon={faXmark} style={{ color: '#ff4d4f' }} />} onClick={() => handleSectionCancel('sparesDetails')} />
                                    </Space>
                                )}
                            </Space>
                        </div>
                        <Row gutter={[24, 20]}>
                            <Col span={24}>
                                <Text type="secondary" style={{ fontSize: 11, display: 'block', marginBottom: 4, fontWeight: 500 }}>SELECTED SPARES</Text>
                                {editingSections.sparesDetails ? (
                                    <Select
                                        mode="multiple"
                                        size="small"
                                        style={{ width: '100%' }}
                                        placeholder="Select spares"
                                        value={editableData.spares}
                                        onChange={val => handleFieldChange('spares', val)}
                                        maxTagCount="responsive"
                                    >
                                        {spareOptions.map(option => (
                                            <Option key={option} value={option}>{option}</Option>
                                        ))}
                                    </Select>
                                ) : (
                                    <div style={{ display: 'flex', flexWrap: 'wrap', gap: 4 }}>
                                        {editableData.spares && editableData.spares.length > 0 ? (
                                            (editableData.spares as string[]).map((spare, idx) => (
                                                <Tag key={idx} style={{ margin: 0 }}>{spare}</Tag>
                                            ))
                                        ) : (
                                            <Text style={{ fontSize: 13, color: '#bfbfbf', fontStyle: 'italic' }}>No spares selected</Text>
                                        )}
                                    </div>
                                )}
                            </Col>
                        </Row>
                    </div>

                    {/* Team Details */}
                    <div style={{ background: '#fff', borderRadius: 8, padding: '16px', boxShadow: '0 1px 2px rgba(0,0,0,0.03)' }}>
                        <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', marginBottom: 16 }}>
                            <Space>
                                <div style={{ width: 4, height: 16, background: '#fa8c16', borderRadius: 2 }} />
                                <Text strong style={{ fontSize: 13, color: '#262626', textTransform: 'uppercase', letterSpacing: '0.02em' }}>Team Members</Text>
                            </Space>
                        </div>
                        <Row gutter={[24, 20]}>
                            <Col span={8}>
                                <Text type="secondary" style={{ fontSize: 11, display: 'block', marginBottom: 4, fontWeight: 500 }}>PROJECT MANAGER</Text>
                                <Text style={{ fontSize: 13, color: '#262626' }}>Sarah Johnson</Text>
                            </Col>
                            <Col span={8}>
                                <Text type="secondary" style={{ fontSize: 11, display: 'block', marginBottom: 4, fontWeight: 500 }}>TECHNICAL LEAD</Text>
                                <Text style={{ fontSize: 13, color: '#262626' }}>Mike Chen</Text>
                            </Col>
                        </Row>
                    </div>

                    {/* Charger Details */}
                    <div style={{ background: '#fff', borderRadius: 8, padding: '16px', boxShadow: '0 1px 2px rgba(0,0,0,0.03)' }}>
                        <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', marginBottom: 16 }}>
                            <Space>
                                <div style={{ width: 4, height: 16, background: '#52c41a', borderRadius: 2 }} />
                                <Text strong style={{ fontSize: 13, color: '#262626', textTransform: 'uppercase', letterSpacing: '0.02em' }}>Charger Information</Text>
                            </Space>
                        </div>
                        <div style={{ overflowX: 'auto' }}>
                            <ProjectDetailChargerTable data={[
                                {
                                    key: '1',
                                    cpid: 'AT*PWAY*E001*001',
                                    make: 'Alpitronic',
                                    model: 'Hypercharger HYC300',
                                    type: 'DC',
                                    power: 300,
                                    serialNumber: 'SN12345678',
                                    numberOfConnectors: 2,
                                    customer: 'Powy',
                                    requestStatus: 'approved'
                                }
                            ]} />
                        </div>
                    </div>

                    {/* Contractor Details */}
                    <div style={{ background: '#fff', borderRadius: 8, padding: '16px', boxShadow: '0 1px 2px rgba(0,0,0,0.03)' }}>
                        <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', marginBottom: 16 }}>
                            <Space>
                                <div style={{ width: 4, height: 16, background: '#722ed1', borderRadius: 2 }} />
                                <Text strong style={{ fontSize: 13, color: '#262626', textTransform: 'uppercase', letterSpacing: '0.02em' }}>Partners & Contractor</Text>
                            </Space>
                            {!editingSections.contractorDetails ? (
                                <Button type="text" size="small" icon={<FontAwesomeIcon icon={faEdit} style={{ color: '#8c8c8c' }} />} onClick={() => handleSectionEdit('contractorDetails')} />
                            ) : (
                                <Space size={4}>
                                    <Button type="text" size="small" icon={<FontAwesomeIcon icon={faCheck} style={{ color: '#52c41a' }} />} onClick={() => handleSectionSave('contractorDetails')} />
                                    <Button type="text" size="small" icon={<FontAwesomeIcon icon={faXmark} style={{ color: '#ff4d4f' }} />} onClick={() => handleSectionCancel('contractorDetails')} />
                                </Space>
                            )}
                        </div>
                        <Row gutter={[24, 20]}>
                            <Col span={8}>
                                <Text type="secondary" style={{ fontSize: 11, display: 'block', marginBottom: 4, fontWeight: 500 }}>MAIN CONTRACTOR</Text>
                                <Text style={{ fontSize: 13, color: '#262626' }}>{editableData.contractorName}</Text>
                            </Col>
                            <Col span={8}>
                                <Text type="secondary" style={{ fontSize: 11, display: 'block', marginBottom: 4, fontWeight: 500 }}>SUB CONTRACTOR</Text>
                                <Text style={{ fontSize: 13, color: '#262626' }}>{editableData.subContractorName}</Text>
                            </Col>
                        </Row>
                    </div>
                </div>

                {/* Right Side - Media/Attachments */}
                <div style={{ width: 360, padding: '16px', background: '#fff', borderLeft: '1px solid #e8e8e8', display: 'flex', flexDirection: 'column' }}>
                    <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', marginBottom: 16, paddingBottom: 12, borderBottom: '1px solid #f0f0f0' }}>
                        <Space>
                            <FontAwesomeIcon icon={faImage} style={{ color: '#fa8c16' }} />
                            <Text strong style={{ fontSize: 13 }}>ATTACHMENTS</Text>
                        </Space>
                        <Button type="text" size="small" icon={<FontAwesomeIcon icon={faPlus} style={{ fontSize: 11 }} />} />
                    </div>
                    <div style={{ flex: 1, overflowY: 'auto' }}>
                        <AttachmentGallery
                            attachments={[
                                { id: 'att-1', name: 'Site Map', fileType: 'image', url: '/images/image_1.jpg' },
                                { id: 'att-2', name: 'Permit Docs', fileType: 'document', url: '#' }
                            ]}
                            simpleMode
                        />
                    </div>
                </div>
            </div>

            {/* Footer */}
            <div style={{ padding: '12px 24px', borderTop: '1px solid #f0f0f0', display: 'flex', justifyContent: 'flex-end', gap: 12, flexShrink: 0 }}>
                <Button onClick={onClose}>Close</Button>
                <Button type="primary" style={{ background: '#E23151', borderColor: '#E23151' }} onClick={() => message.info('Main project changes saved')}>
                    Save All Changes
                </Button>
            </div>
        </Modal>
    );
};

export default ProjectDetailsModal;
