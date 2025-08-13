import React from 'react';
import { Modal, Typography, Space, Tag, Button, Image } from 'antd';
import { 
  PictureOutlined, 
  VideoCameraOutlined, 
  FileOutlined,
  DownloadOutlined,
  EyeOutlined,
  DeleteOutlined
} from '@ant-design/icons';

const { Text, Title } = Typography;

interface Attachment {
  id: string;
  name: string;
  type: 'image' | 'video' | 'document';
  url: string;
  size: string;
  uploadedBy: string;
  uploadedAt: string;
  thumbnail?: string;
}

interface AttachmentModalProps {
  visible: boolean;
  onClose: () => void;
  attachments: Attachment[];
  taskName?: string;
}

const AttachmentModal: React.FC<AttachmentModalProps> = ({
  visible,
  onClose,
  attachments,
  taskName
}) => {
  const getAttachmentIcon = (type: string) => {
    switch (type) {
      case 'image':
        return <PictureOutlined style={{ color: '#52c41a' }} />;
      case 'video':
        return <VideoCameraOutlined style={{ color: '#1890ff' }} />;
      case 'document':
        return <FileOutlined style={{ color: '#faad14' }} />;
      default:
        return <FileOutlined />;
    }
  };

  const getAttachmentColor = (type: string) => {
    switch (type) {
      case 'image':
        return '#52c41a';
      case 'video':
        return '#1890ff';
      case 'document':
        return '#faad14';
      default:
        return '#666';
    }
  };

  const formatFileSize = (size: string) => {
    return size;
  };

  const formatDate = (dateString: string) => {
    const date = new Date(dateString);
    return date.toLocaleDateString('en-US', {
      month: 'short',
      day: 'numeric',
      year: 'numeric'
    });
  };

  const handleDownload = (attachment: Attachment) => {
    // Handle download logic
    console.log('Downloading:', attachment.name);
  };

  const handlePreview = (attachment: Attachment) => {
    // Handle preview logic
    console.log('Previewing:', attachment.name);
  };

  return (
    <Modal
      title={
        <div style={{ display: 'flex', alignItems: 'center', gap: '8px' }}>
          <PictureOutlined style={{ color: '#E23151' }} />
          <span>Attachments</span>
          {taskName && (
            <Tag color="#E23151" style={{ marginLeft: '8px', fontSize: '11px' }}>
              {taskName}
            </Tag>
          )}
        </div>
      }
      open={visible}
      onCancel={onClose}
      footer={null}
      width={700}
      destroyOnClose
      style={{ top: 20 }}
    >
      <div style={{ 
        maxHeight: '70vh', 
        overflowY: 'auto',
        padding: '0 4px'
      }}>
        {attachments.length === 0 ? (
          <div style={{ 
            textAlign: 'center', 
            padding: '40px 20px', 
            color: '#8c8c8c',
            backgroundColor: '#fafafa',
            borderRadius: '6px',
            margin: '8px 0'
          }}>
            <PictureOutlined style={{ fontSize: '24px', marginBottom: '8px', color: '#d9d9d9' }} />
            <div style={{ fontSize: '14px', color: '#8c8c8c' }}>No attachments found</div>
            <div style={{ fontSize: '12px', color: '#bfbfbf', marginTop: '4px' }}>
              Attachments will appear here when added
            </div>
          </div>
        ) : (
          <div style={{ display: 'grid', gridTemplateColumns: 'repeat(auto-fill, minmax(200px, 1fr))', gap: '12px' }}>
            {attachments.map((attachment) => (
              <div
                key={attachment.id}
                style={{
                  backgroundColor: 'white',
                  borderRadius: '6px',
                  border: '1px solid #f0f0f0',
                  overflow: 'hidden',
                  transition: 'all 0.2s ease'
                }}
                onMouseEnter={(e) => {
                  e.currentTarget.style.boxShadow = '0 2px 8px rgba(0, 0, 0, 0.1)';
                  e.currentTarget.style.transform = 'translateY(-2px)';
                }}
                onMouseLeave={(e) => {
                  e.currentTarget.style.boxShadow = 'none';
                  e.currentTarget.style.transform = 'translateY(0)';
                }}
              >
                {/* Thumbnail/Preview */}
                <div style={{ 
                  height: '120px', 
                  backgroundColor: '#fafafa',
                  display: 'flex',
                  alignItems: 'center',
                  justifyContent: 'center',
                  position: 'relative'
                }}>
                  {attachment.type === 'image' && attachment.thumbnail ? (
                    <Image
                      src={attachment.thumbnail}
                      alt={attachment.name}
                      style={{ 
                        width: '100%', 
                        height: '100%', 
                        objectFit: 'cover' 
                      }}
                      preview={false}
                    />
                  ) : (
                    <div style={{
                      fontSize: '32px',
                      color: getAttachmentColor(attachment.type) + '40'
                    }}>
                      {getAttachmentIcon(attachment.type)}
                    </div>
                  )}
                  
                  {/* Type badge */}
                  <div style={{
                    position: 'absolute',
                    top: '8px',
                    right: '8px',
                    backgroundColor: getAttachmentColor(attachment.type) + '20',
                    borderRadius: '4px',
                    padding: '2px 6px'
                  }}>
                    <Text style={{ 
                      fontSize: '10px', 
                      color: getAttachmentColor(attachment.type),
                      fontWeight: '500'
                    }}>
                      {attachment.type.toUpperCase()}
                    </Text>
                  </div>
                </div>

                {/* Content */}
                <div style={{ padding: '12px' }}>
                  <Text strong style={{ 
                    fontSize: '12px', 
                    color: '#262626',
                    display: 'block',
                    marginBottom: '4px',
                    lineHeight: '1.3'
                  }}>
                    {attachment.name}
                  </Text>
                  
                  <div style={{ display: 'flex', alignItems: 'center', gap: '8px', marginBottom: '8px' }}>
                    <Text style={{ 
                      fontSize: '10px', 
                      color: '#8c8c8c'
                    }}>
                      {formatFileSize(attachment.size)}
                    </Text>
                    <Text style={{ 
                      fontSize: '10px', 
                      color: '#bfbfbf'
                    }}>
                      {formatDate(attachment.uploadedAt)}
                    </Text>
                  </div>

                  <Text style={{ 
                    fontSize: '10px', 
                    color: '#8c8c8c',
                    display: 'block',
                    marginBottom: '8px'
                  }}>
                    by {attachment.uploadedBy}
                  </Text>

                  {/* Action buttons */}
                  <div style={{ display: 'flex', gap: '6px' }}>
                    <Button
                      size="small"
                      icon={<EyeOutlined />}
                      onClick={() => handlePreview(attachment)}
                      style={{
                        fontSize: '10px',
                        height: '24px',
                        width: '24px',
                        padding: '0',
                        backgroundColor: 'rgba(245, 245, 245, 0.8)',
                        border: '1px solid #f0f0f0',
                        color: '#666',
                        display: 'flex',
                        alignItems: 'center',
                        justifyContent: 'center'
                      }}
                    />
                    <Button
                      size="small"
                      icon={<DeleteOutlined />}
                      onClick={() => handleDownload(attachment)}
                      style={{
                        fontSize: '10px',
                        height: '24px',
                        width: '24px',
                        padding: '0',
                        backgroundColor: 'rgba(245, 245, 245, 0.8)',
                        border: '1px solid #f0f0f0',
                        color: '#666',
                        display: 'flex',
                        alignItems: 'center',
                        justifyContent: 'center'
                      }}
                    />
                  </div>
                </div>
              </div>
            ))}
          </div>
        )}
      </div>
    </Modal>
  );
};

export default AttachmentModal; 