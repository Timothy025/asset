import React, { useState } from 'react';
import {
    Modal,
    Button,
    Typography,
    Tag,
    Row,
    Col,
    Space,
    Input,
    Select,
    message,
    DatePicker,
    Upload
} from 'antd';
import { FontAwesomeIcon } from '@fortawesome/react-fontawesome';
import {
    faCheck,
    faXmark,
    faImage,
    faPlus,
    faEdit,
    faUpload
} from '@fortawesome/free-solid-svg-icons';
import dayjs from 'dayjs';
import AttachmentGallery from '../AttachmentGallery';
import ProjectDetailChargerTable from '../ChargerDetailsTable/ProjectDetailChargerTable';

const { Option } = Select;
const { Title, Text } = Typography;

const dsoContacts = [
    { id: '1', name: 'Christian Wagner', phone: '+43 664 1234567', email: 'c.wagner@wienernetze.at' },
    { id: '2', name: 'Thomas Müller', phone: '+43 676 9876543', email: 't.mueller@evn.at' },
    { id: '3', name: 'Stefan Leitner', phone: '+43 650 5551111', email: 's.leitner@netznoe.at' }
];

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
    const [editingSections, setEditingSections] = useState({
        stationDetails: false,
        chargerDetails: false,
        teamDetails: false,
        dsoDetails: false,
        sparesDetails: false
    });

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

    const [editableData, setEditableData] = useState({
        stationName: project?.stationName || '',
        scheduledDate: project?.scheduledDate || '12-10-2024',
        signatureDate: project?.signatureDate || '',
        dsoApplicationNumber: 'DSO-2024-001',
        dsoName: 'Wiener Netze',
        dsoContactName: dsoContacts[0].name,
        dsoContactPhone: dsoContacts[0].phone,
        dsoContactEmail: dsoContacts[0].email,
        dsoDataRichiestaDiAllaccio: '',
        dsoRichiestaAllaccio: [] as any[],
        dsoSpecificaTecnica: [] as any[],
        dsoPreventivo: [] as any[],
        dsoIstanzaUrbanistica: [] as any[],
        dsoQuietanzaPagamento: [] as any[],
        dsoCdr: '',
        dsoScadenzaPreventivo: '',
        dsoRichiestaConnessione: [] as any[],
        dsoRichiestaConnessioneData: '',
        dsoPreventivoRicevuto: [] as any[],
        dsoPreventivoRicevutoData: '',
        dsoPreventivoAccettato: [] as any[],
        dsoPreventivoAccettatoData: '',
        dsoPodPosatoData: '',
        dsoPodAttivoData: '',
        spares: [],
        municipalityName: project?.municipality || 'Vienna'
    });

    const handleSectionEdit = (section: string) => {
        setEditingSections(prev => ({ ...prev, [section]: true }));
    };

    const handleSectionSave = (section: string) => {
        setEditingSections(prev => ({ ...prev, [section]: false }));
        message.success(`${section.replace(/([A-Z])/g, ' $1').trim()} updated successfully`);
    };

    const handleSectionCancel = (section: string) => {
        setEditingSections(prev => ({ ...prev, [section]: false }));
    };

    const handleFieldChange = (field: string, value: any) => {
        setEditableData(prev => ({ ...prev, [field]: value }));
    };

    const handleDsoContactChange = (field: 'name' | 'phone' | 'email', value: string) => {
        const contact = dsoContacts.find(c => c[field] === value);
        if (contact) {
            setEditableData(prev => ({
                ...prev,
                dsoContactName: contact.name,
                dsoContactPhone: contact.phone,
                dsoContactEmail: contact.email
            }));
        }
    };

    if (!project) return null;

    return (
        <Modal
            title={null}
            open={visible}
            onCancel={onClose}
            footer={null}
            width={1200}
            centered
            styles={{ body: { padding: 0, height: '80vh', display: 'flex', flexDirection: 'column' } }}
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
                            <Col span={24}>
                                <Text type="secondary" style={{ fontSize: 11, display: 'block', marginBottom: 4, fontWeight: 500 }}>DSO NAME</Text>
                                {editingSections.dsoDetails ? (
                                    <Select size="small" style={{ width: '100%', maxWidth: '300px' }} value={editableData.dsoName} onChange={val => handleFieldChange('dsoName', val)}>
                                        <Option value="Wiener Netze">Wiener Netze</Option>
                                        <Option value="EVN">EVN</Option>
                                    </Select>
                                ) : (
                                    <Text style={{ fontSize: 13, color: '#262626' }}>{editableData.dsoName}</Text>
                                )}
                            </Col>
                            <Col span={6}>
                                <Text type="secondary" style={{ fontSize: 11, display: 'block', marginBottom: 4, fontWeight: 500 }}>APPLICATION NUMBER</Text>
                                <Text style={{ fontSize: 13, color: '#262626' }}>{editableData.dsoApplicationNumber}</Text>
                            </Col>
                            <Col span={6}>
                                <Text type="secondary" style={{ fontSize: 11, display: 'block', marginBottom: 4, fontWeight: 500 }}>CONTACT PERSON</Text>
                                {editingSections.dsoDetails ? (
                                    <Select size="small" style={{ width: '100%' }} value={editableData.dsoContactName} onChange={val => handleDsoContactChange('name', val)}>
                                        {dsoContacts.map(contact => (
                                            <Option key={`name-${contact.id}`} value={contact.name}>{contact.name}</Option>
                                        ))}
                                    </Select>
                                ) : (
                                    <Text style={{ fontSize: 13, color: '#262626' }}>{editableData.dsoContactName}</Text>
                                )}
                            </Col>
                            <Col span={6}>
                                <Text type="secondary" style={{ fontSize: 11, display: 'block', marginBottom: 4, fontWeight: 500 }}>PHONE NUMBER</Text>
                                {editingSections.dsoDetails ? (
                                    <Select size="small" style={{ width: '100%' }} value={editableData.dsoContactPhone} onChange={val => handleDsoContactChange('phone', val)}>
                                        {dsoContacts.map(contact => (
                                            <Option key={`phone-${contact.id}`} value={contact.phone}>{contact.phone}</Option>
                                        ))}
                                    </Select>
                                ) : (
                                    <Text style={{ fontSize: 13, color: '#262626' }}>{editableData.dsoContactPhone}</Text>
                                )}
                            </Col>
                            <Col span={6}>
                                <Text type="secondary" style={{ fontSize: 11, display: 'block', marginBottom: 4, fontWeight: 500 }}>EMAIL ADDRESS</Text>
                                {editingSections.dsoDetails ? (
                                    <Select size="small" style={{ width: '100%' }} value={editableData.dsoContactEmail} onChange={val => handleDsoContactChange('email', val)}>
                                        {dsoContacts.map(contact => (
                                            <Option key={`email-${contact.id}`} value={contact.email}>{contact.email}</Option>
                                        ))}
                                    </Select>
                                ) : (
                                    <Text style={{ fontSize: 13, color: '#262626' }}>{editableData.dsoContactEmail}</Text>
                                )}
                            </Col>
                        </Row>

                        <div style={{ borderTop: '1px solid #f0f0f0', margin: '20px 0', paddingTop: '16px' }}>
                            <Text strong style={{ fontSize: 11, color: '#8c8c8c', textTransform: 'uppercase', letterSpacing: '0.05em', display: 'block', marginBottom: 16 }}>Technical Parameters</Text>
                            <Row gutter={[24, 20]}>
                                {[
                                    { label: 'DATA RICHIESTA DI ALLACCIO', key: 'dsoDataRichiestaDiAllaccio', type: 'date' },
                                    { label: 'RICHIESTA ALLACCIO', key: 'dsoRichiestaAllaccio', type: 'upload' },
                                    { label: 'SPECIFICA TECNICA', key: 'dsoSpecificaTecnica', type: 'upload' },
                                    { label: 'PREVENTIVO', key: 'dsoPreventivo', type: 'upload' },
                                    { label: 'ISTANZA URBANISTICA', key: 'dsoIstanzaUrbanistica', type: 'upload' },
                                    { label: 'QUIETANZA PAGAMENTO', key: 'dsoQuietanzaPagamento', type: 'upload' },
                                    { label: 'CDR', key: 'dsoCdr', type: 'text' },
                                    { label: 'SCADENZA PREVENTIVO', key: 'dsoScadenzaPreventivo', type: 'date' },
                                    { label: 'RICHIESTA CONNESSIONE', key: 'dsoRichiestaConnessione', type: 'upload' },
                                    { label: 'RICHIESTA CONNESSIONE DATA', key: 'dsoRichiestaConnessioneData', type: 'date' },
                                    { label: 'PREVENTIVO RICEVUTO', key: 'dsoPreventivoRicevuto', type: 'upload' },
                                    { label: 'PREVENTIVO RICEVUTO DATA', key: 'dsoPreventivoRicevutoData', type: 'date' },
                                    { label: 'PREVENTIVO ACCETTATO', key: 'dsoPreventivoAccettato', type: 'upload' },
                                    { label: 'PREVENTIVO ACCETTATO DATA', key: 'dsoPreventivoAccettatoData', type: 'date' },
                                    { label: 'POD POSATO DATA', key: 'dsoPodPosatoData', type: 'date' },
                                    { label: 'POD ATTIVO DATA', key: 'dsoPodAttivoData', type: 'date' }
                                ].map(field => (
                                    <Col span={6} key={field.key}>
                                        <Text type="secondary" style={{ fontSize: 11, display: 'block', marginBottom: 4, fontWeight: 500 }}>{field.label}</Text>
                                        {editingSections.dsoDetails ? (
                                            field.type === 'date' ? (
                                                <DatePicker size="small" style={{ width: '100%' }} value={editableData[field.key as keyof typeof editableData] ? dayjs(editableData[field.key as keyof typeof editableData] as string) : null} onChange={(_, dateStr) => handleFieldChange(field.key, dateStr)} />
                                            ) : field.type === 'upload' ? (
                                                <Upload fileList={editableData[field.key as keyof typeof editableData] as any[]} onChange={({ fileList }) => handleFieldChange(field.key, fileList)} beforeUpload={() => false}>
                                                    <Button size="small" icon={<FontAwesomeIcon icon={faUpload} />}>Upload</Button>
                                                </Upload>
                                            ) : (
                                                <Input size="small" value={editableData[field.key as keyof typeof editableData] as string} onChange={e => handleFieldChange(field.key, e.target.value)} />
                                            )
                                        ) : (
                                            field.type === 'upload' ? (
                                                <Text style={{ fontSize: 13, color: (editableData[field.key as keyof typeof editableData] as any[]).length > 0 ? '#1890ff' : '#bfbfbf' }}>
                                                    {(editableData[field.key as keyof typeof editableData] as any[]).length > 0 ? `${(editableData[field.key as keyof typeof editableData] as any[]).length} file(s)` : '-'}
                                                </Text>
                                            ) : (
                                                <Text style={{ fontSize: 13, color: '#262626' }}>{(editableData[field.key as keyof typeof editableData] as string) || '-'}</Text>
                                            )
                                        )}
                                    </Col>
                                ))}
                            </Row>
                        </div>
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
                            <ProjectDetailChargerTable disableStatusEdit data={[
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
