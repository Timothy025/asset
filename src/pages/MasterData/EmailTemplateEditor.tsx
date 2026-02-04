import React, { useState, useRef, useEffect } from 'react';
import { useNavigate } from 'react-router-dom';
import {
    Layout,
    Form,
    Input,
    Button,
    Upload,
    Tag,
    Typography,
    Space,
    Row,
    Col,
    message,
    Breadcrumb,
    Tooltip,
    Select
} from 'antd';
import { FontAwesomeIcon } from '@fortawesome/react-fontawesome';
import theme from '../../styles/theme';
import {
    faSave,
    faPaperclip,
    faImage,
    faHome,
    faBold,
    faItalic,
    faUnderline,
    faStrikethrough,
    faListUl,
    faListOl,
    faQuoteRight,
    faLink,
    faCode,
    faEllipsisH,
    faTrashCan,
    faPalette,
    faFont,
    faFileAlt
} from '@fortawesome/free-solid-svg-icons';
import './EmailTemplateEditor.css';

const { Text } = Typography;

const primaryButtonStyle = {
    backgroundColor: theme.colors.primary.main,
    borderColor: theme.colors.primary.main,
    color: '#fff',
    borderRadius: '4px',
    height: '40px',
    padding: '0 24px',
    fontWeight: 500
};

const secondaryButtonStyle = {
    backgroundColor: '#fff',
    borderColor: '#d9d9d9',
    color: theme.colors.text.primary,
    borderRadius: '4px',
    height: '40px',
    padding: '0 24px',
    fontWeight: 500
};

const existingUsers = [
    { name: 'Sarah Johnson', email: 'sarah.johnson@irissuite.com' },
    { name: 'Mike Chen', email: 'mike.chen@irissuite.com' },
    { name: 'Alex Rodriguez', email: 'alex.rodriguez@irissuite.com' },
    { name: 'Emily Davis', email: 'emily.davis@irissuite.com' },
    { name: 'David Kim', email: 'david.kim@irissuite.com' }
];

const EmailTemplateEditor: React.FC = () => {
    const navigate = useNavigate();
    const [form] = Form.useForm();
    const editorRef = useRef<HTMLDivElement>(null);

    // Preview State
    const [previewTo, setPreviewTo] = useState<string[]>([]);
    const [previewSubject, setPreviewSubject] = useState('Welcome to Iris Suite');
    const [previewBody, setPreviewBody] = useState('Dear User,<br><br>This is a preview of your email template.');
    const [attachments, setAttachments] = useState<any[]>([]);

    const handleFormChange = (changedValues: any) => {
        if (changedValues.to !== undefined) setPreviewTo(changedValues.to);
        if (changedValues.subject !== undefined) setPreviewSubject(changedValues.subject);
        // Body is handled via the custom editor
    };

    const handleEditorInput = () => {
        if (editorRef.current) {
            const content = editorRef.current.innerHTML;
            form.setFieldsValue({ body: content });
            setPreviewBody(content);
        }
    };

    const execCommand = (command: string, value: string | undefined = undefined) => {
        document.execCommand(command, false, value);
        handleEditorInput();
        if (editorRef.current) editorRef.current.focus();
    };

    const handleFileUpload = (info: any) => {
        const { fileList } = info;
        setAttachments(fileList);
        message.success(`${info.file.name} attached.`);
    };

    const handleInsertImage = () => {
        const url = prompt('Enter image URL:');
        if (url) {
            execCommand('insertImage', url);
        }
    };

    const handleAddLink = () => {
        const url = prompt('Enter URL:');
        if (url) {
            execCommand('createLink', url);
        }
    };

    const handleClear = () => {
        if (editorRef.current) {
            editorRef.current.innerHTML = '';
            handleEditorInput();
        }
    };

    const handleSave = () => {
        form.validateFields().then(values => {
            console.log('Form Values:', values);
            message.success('Email Template saved successfully!');
            navigate('/master-data');
        });
    };

    // Initialize blockquote styling and placeholder behavior
    useEffect(() => {
        if (editorRef.current && !editorRef.current.innerHTML) {
            // editorRef.current.innerHTML = 'Dear User,<br><br>Type your message here...';
            // handleEditorInput();
        }
    }, []);

    return (
        <div className="email-template-editor-page" style={{ height: 'calc(100vh - 120px)', display: 'flex', flexDirection: 'column' }}>
            {/* Page Header */}
            <div className="page-header">
                <Breadcrumb
                    items={[
                        {
                            title: <Button
                                type="text"
                                icon={<FontAwesomeIcon icon={faHome} style={{ color: '#666666' }} />}
                                onClick={() => navigate('/')}
                                style={{ padding: 0, height: 'auto', color: '#666666' }}
                            />
                        },
                        {
                            title: <span
                                onClick={() => navigate('/master-data')}
                                style={{ cursor: 'pointer', color: theme.colors.primary.main }}
                            >
                                Master Data
                            </span>
                        },
                        { title: 'Create Email Template' }
                    ]}
                    style={{ color: '#666666' }}
                />
                <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center' }}>
                    <div style={{ display: 'flex', alignItems: 'center', gap: '16px' }}>
                        <h1>Create Email Template</h1>
                    </div>
                    <div style={{ display: 'flex', gap: '12px', alignItems: 'center' }}>
                        <Button type="primary" icon={<FontAwesomeIcon icon={faSave} />} onClick={handleSave} style={primaryButtonStyle}>
                            Save Template
                        </Button>
                    </div>
                </div>
            </div>

            <div className="page-content" style={{ flex: 1, overflow: 'hidden', background: theme.colors.surface.background }}>
                <Row style={{ height: '100%' }}>
                    {/* LEFT PANEL: EDITOR */}
                    <Col span={12} style={{
                        height: '100%',
                        overflowY: 'auto',
                        padding: '24px',
                        borderRight: `1px solid ${theme.colors.surface.divider}`,
                        background: theme.colors.surface.background
                    }}>
                        <Form
                            form={form}
                            layout="vertical"
                            onValuesChange={handleFormChange}
                            initialValues={{
                                name: '',
                                to: [],
                                subject: '',
                                body: ''
                            }}
                            style={{ height: '100%', display: 'flex', flexDirection: 'column' }}
                        >
                            <Form.Item
                                label="Template Name"
                                name="name"
                                rules={[{ required: true, message: 'Please enter a template name' }]}
                                style={{ marginBottom: 16 }}
                            >
                                <Input placeholder="e.g., Installation Completion Notification" />
                            </Form.Item>

                            <Form.Item
                                label="To"
                                name="to"
                                rules={[{ required: true, message: 'Please enter at least one recipient' }]}
                                style={{ marginBottom: 16 }}
                            >
                                <Select
                                    mode="tags"
                                    placeholder="Add recipients (press enter to add multiple)"
                                    style={{ width: '100%' }}
                                    tokenSeparators={[',', ' ']}
                                >
                                    {existingUsers.map(user => (
                                        <Select.Option key={user.email} value={user.email}>
                                            <div style={{ display: 'flex', flexDirection: 'column' }}>
                                                <span style={{ fontWeight: 500 }}>{user.name}</span>
                                                <span style={{ fontSize: '11px', color: '#888' }}>{user.email}</span>
                                            </div>
                                        </Select.Option>
                                    ))}
                                </Select>
                            </Form.Item>

                            <Form.Item
                                label="Email Subject"
                                name="subject"
                                rules={[{ required: true, message: 'Please enter an email subject' }]}
                                style={{ marginBottom: 16 }}
                            >
                                <Input placeholder="e.g., Installation Completed for {ProjectName}" />
                            </Form.Item>

                            <Form.Item
                                label="Email Body"
                                name="body"
                                rules={[{ required: true, message: 'Please enter email content' }]}
                                style={{ flex: 1, marginBottom: 0 }}
                                className="full-height-body-item"
                            >
                                <div style={{
                                    border: `1px solid ${theme.colors.surface.border}`,
                                    borderRadius: '8px',
                                    overflow: 'hidden',
                                    background: '#fff',
                                    display: 'flex',
                                    flexDirection: 'column',
                                    flex: 1
                                }}>
                                    {/* Rich Text Toolbar */}
                                    <div style={{
                                        padding: '10px 16px',
                                        background: '#fafafa',
                                        display: 'flex',
                                        alignItems: 'center',
                                        justifyContent: 'space-between',
                                        borderBottom: `1px solid ${theme.colors.surface.divider}`
                                    }}>
                                        <Space size={18} style={{ color: theme.colors.text.secondary }}>
                                            <Tooltip title="Bold"><FontAwesomeIcon icon={faBold} onClick={() => execCommand('bold')} style={{ cursor: 'pointer', fontSize: '14px' }} /></Tooltip>
                                            <Tooltip title="Italic"><FontAwesomeIcon icon={faItalic} onClick={() => execCommand('italic')} style={{ cursor: 'pointer', fontSize: '14px' }} /></Tooltip>
                                            <Tooltip title="Underline"><FontAwesomeIcon icon={faUnderline} onClick={() => execCommand('underline')} style={{ cursor: 'pointer', fontSize: '14px' }} /></Tooltip>
                                            <Tooltip title="Strikethrough"><FontAwesomeIcon icon={faStrikethrough} onClick={() => execCommand('strikethrough')} style={{ cursor: 'pointer', fontSize: '14px' }} /></Tooltip>
                                            <div style={{ width: '1px', height: '20px', background: theme.colors.surface.divider, margin: '0 4px' }} />
                                            <Tooltip title="Bullet List"><FontAwesomeIcon icon={faListUl} onClick={() => execCommand('insertUnorderedList')} style={{ cursor: 'pointer', fontSize: '14px' }} /></Tooltip>
                                            <Tooltip title="Numbered List"><FontAwesomeIcon icon={faListOl} onClick={() => execCommand('insertOrderedList')} style={{ cursor: 'pointer', fontSize: '14px' }} /></Tooltip>
                                            <div style={{ width: '1px', height: '20px', background: theme.colors.surface.divider, margin: '0 4px' }} />
                                            <Tooltip title="Text Color"><FontAwesomeIcon icon={faPalette} onClick={() => execCommand('foreColor', '#E23151')} style={{ cursor: 'pointer', fontSize: '14px' }} /></Tooltip>
                                            <Tooltip title="Font Size"><FontAwesomeIcon icon={faFont} onClick={() => execCommand('fontSize', '4')} style={{ cursor: 'pointer', fontSize: '14px' }} /></Tooltip>
                                            <div style={{ width: '1px', height: '20px', background: theme.colors.surface.divider, margin: '0 4px' }} />
                                            <Tooltip title="Quote"><FontAwesomeIcon icon={faQuoteRight} onClick={() => execCommand('formatBlock', 'blockquote')} style={{ cursor: 'pointer', fontSize: '14px' }} /></Tooltip>
                                            <Tooltip title="Link"><FontAwesomeIcon icon={faLink} onClick={handleAddLink} style={{ cursor: 'pointer', fontSize: '14px' }} /></Tooltip>
                                            <Tooltip title="Code"><FontAwesomeIcon icon={faCode} onClick={() => execCommand('formatBlock', 'pre')} style={{ cursor: 'pointer', fontSize: '14px' }} /></Tooltip>
                                            <Tooltip title="More"><FontAwesomeIcon icon={faEllipsisH} style={{ cursor: 'pointer', fontSize: '14px' }} /></Tooltip>
                                        </Space>
                                        <Space size={18} style={{ color: theme.colors.text.secondary }}>
                                            <Upload showUploadList={false} multiple onChange={handleFileUpload}>
                                                <Tooltip title="Attach File"><FontAwesomeIcon icon={faPaperclip} style={{ cursor: 'pointer', fontSize: '16px' }} /></Tooltip>
                                            </Upload>
                                            <Tooltip title="Insert Image"><FontAwesomeIcon icon={faImage} onClick={handleInsertImage} style={{ cursor: 'pointer', fontSize: '16px' }} /></Tooltip>
                                            <Tooltip title="Clear All"><FontAwesomeIcon icon={faTrashCan} onClick={handleClear} style={{ cursor: 'pointer', color: '#ff4d4f', fontSize: '16px' }} /></Tooltip>
                                        </Space>
                                    </div>
                                    <div
                                        ref={editorRef}
                                        contentEditable
                                        onInput={handleEditorInput}
                                        style={{
                                            outline: 'none',
                                            border: 'none',
                                            padding: '16px',
                                            background: '#fff',
                                            color: theme.colors.text.primary,
                                            fontSize: '15px',
                                            flex: 1,
                                            overflowY: 'auto'
                                        }}
                                        dangerouslySetInnerHTML={{ __html: '' }} // Let the editor manage its own content
                                    />
                                    {/* Attachment List within editor area */}
                                    {attachments.length > 0 && (
                                        <div style={{ padding: '8px 16px', borderTop: `1px solid ${theme.colors.surface.divider}`, background: '#f9f9f9' }}>
                                            <Space wrap>
                                                {attachments.map((file, idx) => (
                                                    <Tag
                                                        key={idx}
                                                        closable
                                                        onClose={() => setAttachments(attachments.filter((_, i) => i !== idx))}
                                                        icon={<FontAwesomeIcon icon={faFileAlt} style={{ marginRight: 6 }} />}
                                                        style={{ padding: '4px 8px', borderRadius: '4px' }}
                                                    >
                                                        {file.name}
                                                    </Tag>
                                                ))}
                                            </Space>
                                        </div>
                                    )}
                                </div>
                            </Form.Item>
                        </Form>
                    </Col>

                    {/* RIGHT PANEL: PREVIEW */}
                    <Col span={12} style={{
                        height: '100%',
                        padding: '24px',
                        background: '#F0F2F5',
                        display: 'flex',
                        flexDirection: 'column'
                    }}>
                        <div style={{
                            maxWidth: '700px',
                            width: '100%',
                            margin: '0 auto',
                            background: '#fff',
                            boxShadow: theme.shadows.md,
                            borderRadius: '12px',
                            overflow: 'hidden',
                            border: `1px solid ${theme.colors.surface.border}`,
                            display: 'flex',
                            flexDirection: 'column',
                            flex: 1
                        }}>
                            <div style={{
                                padding: '16px 24px',
                                background: '#fafafa',
                                borderBottom: `1px solid ${theme.colors.surface.divider}`,
                                display: 'flex',
                                alignItems: 'center'
                            }}>
                                <div style={{ display: 'flex', gap: '8px', marginRight: '20px' }}>
                                    <div style={{ width: 12, height: 12, borderRadius: '50%', background: '#ff5f57' }}></div>
                                    <div style={{ width: 12, height: 12, borderRadius: '50%', background: '#ffbd2e' }}></div>
                                    <div style={{ width: 12, height: 12, borderRadius: '50%', background: '#28c940' }}></div>
                                </div>
                                <Text strong style={{ color: theme.colors.text.secondary, fontSize: '13px' }}>Preview: New Message</Text>
                            </div>

                            <div style={{ padding: '24px 32px', borderBottom: `1px solid ${theme.colors.surface.divider}` }}>
                                <div style={{ marginBottom: 12, display: 'flex', alignItems: 'flex-start' }}>
                                    <Text type="secondary" style={{ width: 80, fontSize: '14px', flexShrink: 0 }}>To:</Text>
                                    <Space wrap size={4}>
                                        {previewTo.length > 0 ? (
                                            previewTo.map((email, index) => (
                                                <Tag key={index} color="blue" style={{ margin: 0 }}>{email}</Tag>
                                            ))
                                        ) : (
                                            <Tag color="default" style={{ margin: 0, fontStyle: 'italic', opacity: 0.6 }}>No recipients</Tag>
                                        )}
                                    </Space>
                                </div>
                                <div style={{ display: 'flex', alignItems: 'center' }}>
                                    <Text type="secondary" style={{ width: 80, fontSize: '14px', flexShrink: 0 }}>Subject:</Text>
                                    <Text strong style={{ fontSize: '14px' }}>{previewSubject || '(No Subject)'}</Text>
                                </div>
                            </div>

                            <div style={{ padding: '24px 32px', flex: 1, overflowY: 'auto' }}>
                                <div
                                    style={{
                                        fontFamily: '-apple-system, BlinkMacSystemFont, "Segoe UI", Roboto, sans-serif',
                                        lineHeight: '1.6',
                                        color: theme.colors.text.primary,
                                        fontSize: '15px'
                                    }}
                                    dangerouslySetInnerHTML={{ __html: previewBody || '<span style="color: #999; font-style: italic;">Start typing content to see preview...</span>' }}
                                />
                                {attachments.length > 0 && (
                                    <div style={{ marginTop: 24, borderTop: '1px solid #eee', paddingTop: 16 }}>
                                        <Text type="secondary" strong style={{ fontSize: '12px', display: 'block', marginBottom: 8 }}>Attachments:</Text>
                                        <Space wrap>
                                            {attachments.map((file, idx) => (
                                                <div key={idx} style={{ display: 'flex', alignItems: 'center', gap: 8, padding: '4px 8px', background: '#f5f5f5', borderRadius: 4, border: '1px solid #ddd' }}>
                                                    <FontAwesomeIcon icon={faFileAlt} style={{ color: '#666' }} />
                                                    <Text style={{ fontSize: '12px' }}>{file.name}</Text>
                                                </div>
                                            ))}
                                        </Space>
                                    </div>
                                )}
                            </div>
                        </div>
                    </Col>
                </Row>
            </div>
        </div>
    );
};

export default EmailTemplateEditor;
