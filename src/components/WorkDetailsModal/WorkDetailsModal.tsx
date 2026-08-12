import React from 'react';
import { Modal } from 'antd';
import WorkDetail from '../../pages/WorkDetail/WorkDetail';
import { WorkDetailsData } from '../../pages/WorkDetails/WorkDetailsPage';
import './WorkDetailsModal.css';

interface WorkDetailsModalProps {
  open: boolean;
  workData: WorkDetailsData | null;
  onClose: () => void;
}

const WorkDetailsModal: React.FC<WorkDetailsModalProps> = ({ open, workData, onClose }) => {
  return (
    <Modal
      open={open}
      onCancel={onClose}
      footer={null}
      width="95vw"
      style={{ top: 24, maxWidth: 1400 }}
      className="work-details-modal"
      destroyOnClose
      title={null}
    >
      {workData && <WorkDetail initialData={workData} />}
    </Modal>
  );
};

export default WorkDetailsModal;
