import React from 'react';
import { Modal, Tag } from 'antd';
import { FontAwesomeIcon } from '@fortawesome/react-fontawesome';
import { faImage } from '@fortawesome/free-solid-svg-icons';
import AttachmentGallery, { Attachment as AttachmentGalleryAttachment } from '../AttachmentGallery';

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
  onDelete?: (fileUrl: string) => void;
}

const AttachmentModal: React.FC<AttachmentModalProps> = ({
  visible,
  onClose,
  attachments,
  taskName,
  onDelete
}) => {
  // Convert old attachment format to new format
  const convertedAttachments: AttachmentGalleryAttachment[] = attachments.map(att => ({
    id: att.id,
    url: att.thumbnail || att.url,
    fileName: att.name,
    name: att.name,
    fileType: att.type,
    fileSize: parseFloat(att.size) * 1024 * 1024, // Convert MB to bytes (approximate)
    createdAt: att.uploadedAt,
    updatedBy: att.uploadedBy,
  }));
  return (
    <Modal
      title={
        <div style={{ display: 'flex', alignItems: 'center', gap: '8px' }}>
          <FontAwesomeIcon icon={faImage} style={{ color: '#E23151' }} />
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
      maskClosable={true}
      footer={null}
      width="90vw"
      destroyOnHidden
      style={{ top: 20, maxWidth: 1440 }}
    >
      <AttachmentGallery
        attachments={convertedAttachments}
        title=""
        emptyMessage="No attachments found"
        onDelete={onDelete}
        simpleMode={false}
        showDetails={true}
        wrap={true}
      />
    </Modal>
  );
};

export default AttachmentModal; 