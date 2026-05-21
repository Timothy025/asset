import React from 'react';
import ProjectDetail, { ProjectDetailData } from './ProjectDetail';
import prototypeData from '../../assets/prototypeData.json';
import { ProjectData } from '../../components/ProjectsList/ProjectsList';
import { Card, Row, Col, Typography, Tag, Space } from 'antd';
import { FontAwesomeIcon } from '@fortawesome/react-fontawesome';
import { faCalendar, faCheck, faFlag, faCirclePlay, faSignature } from '@fortawesome/free-solid-svg-icons';
import dayjs from 'dayjs';

const { Text, Title } = Typography;

const PoggioRuscoDetail: React.FC = () => {
  // Find the Poggio Rusco project data
  const rawProject = prototypeData.projects.find(p => p.stationName === 'Comune di Poggio Rusco - Via Dante Alighieri');
  
  if (!rawProject) {
    return <div>Project not found</div>;
  }

  // Enhance the project data for the demonstration
  const project: ProjectData = {
    ...(rawProject as any),
    projectId: 'PR-2024-001',
    signatureDate: '2025-07-05',
    projectPlannedStart: '2025-07-01',
    projectActualStart: '2025-07-05',
    projectPlannedEnd: '2025-12-15',
    projectActualEnd: undefined,
    // Specialized milestone history to trigger various KPI states
    milestoneHistory: [
      {
        id: 'ms-1',
        name: 'Project Start',
        condition: 'Initial project kickoff',
        date: '2025-07-05',
        actualStart: '2025-07-05',
        plannedStart: '2025-07-01'
      },
      {
        id: 'ms-2',
        name: 'Signature Date',
        condition: 'Contract signed',
        date: '2025-07-05',
        actualStart: '2025-07-05',
        plannedStart: '2025-07-05'
      },
      // "Permitting start" exists but no date, so Permitting Duration will show "Not Started"
      {
        id: 'ms-3',
        name: 'Permitting start',
        condition: 'Started permitting process',
        plannedStart: '2025-08-01'
      },
      // "Go-live" is missing entirely, so Time to Market will show the "Missing Data" warning
    ],
    // Custom field values
    customFields: [
      { id: 'field-pd-1', title: 'FOC', value: '2025-11-15', datatype: 'date' },
      { id: 'field-pd-2', title: 'COD', value: '2025-12-20', datatype: 'date' },
    ],
    // Ensure grid-connection-waiting stage is unstarted for the KPI demo
    stages: {
      ...rawProject.stages,
      'grid-connection-waiting': {
        progress: 0,
        isCompleted: false,
        isDelayed: false
      }
    }
  };

  return (
    <div className="poggio-rusco-special-page" style={{ height: '100%', overflow: 'auto' }}>
      <div style={{ 
        padding: '16px 24px', 
        backgroundColor: '#fff', 
        borderBottom: '1px solid #f0f0f0',
        display: 'flex',
        flexDirection: 'column',
        gap: '4px'
      }}>
        <div style={{ display: 'flex', alignItems: 'center', gap: '8px' }}>
          <Tag color="orange">Demonstration Page</Tag>
          <Title level={4} style={{ margin: 0 }}>Project: Comune di Poggio Rusco</Title>
        </div>
        <Text type="secondary">Showcasing new KPI warning icons, gray status tags, and project date references.</Text>
      </div>

      <div style={{ padding: '24px' }}>
        <Row gutter={[24, 24]}>
          <Col span={24}>
            <Card title={<Space><FontAwesomeIcon icon={faCalendar} /> Project Reference Dates</Space>} size="small">
              <Row gutter={[32, 16]}>
                <Col span={4}>
                  <Space direction="vertical" size={0}>
                    <Text type="secondary" style={{ fontSize: '12px' }}>Signature Date</Text>
                    <Space><FontAwesomeIcon icon={faSignature} style={{ color: '#1890ff' }} /> <Text strong>{dayjs(project.signatureDate).format('DD MMM YYYY')}</Text></Space>
                  </Space>
                </Col>
                <Col span={4}>
                  <Space direction="vertical" size={0}>
                    <Text type="secondary" style={{ fontSize: '12px' }}>Planned Start</Text>
                    <Space><FontAwesomeIcon icon={faCirclePlay} style={{ color: '#faad14' }} /> <Text strong>{dayjs(project.projectPlannedStart).format('DD MMM YYYY')}</Text></Space>
                  </Space>
                </Col>
                <Col span={4}>
                  <Space direction="vertical" size={0}>
                    <Text type="secondary" style={{ fontSize: '12px' }}>Actual Start</Text>
                    <Space><FontAwesomeIcon icon={faCirclePlay} style={{ color: '#52c41a' }} /> <Text strong>{dayjs(project.projectActualStart).format('DD MMM YYYY')}</Text></Space>
                  </Space>
                </Col>
                <Col span={4}>
                  <Space direction="vertical" size={0}>
                    <Text type="secondary" style={{ fontSize: '12px' }}>Planned End</Text>
                    <Space><FontAwesomeIcon icon={faFlag} style={{ color: '#ff4d4f' }} /> <Text strong>{dayjs(project.projectPlannedEnd).format('DD MMM YYYY')}</Text></Space>
                  </Space>
                </Col>
                <Col span={4}>
                  <Space direction="vertical" size={0}>
                    <Text type="secondary" style={{ fontSize: '12px' }}>Actual End</Text>
                    <Space><FontAwesomeIcon icon={faFlag} style={{ color: '#d9d9d9' }} /> <Text type="secondary">Not yet available</Text></Space>
                  </Space>
                </Col>
                <Col span={4}>
                  <Space direction="vertical" size={0}>
                    <Text type="secondary" style={{ fontSize: '12px' }}>COD (Custom Field)</Text>
                    <Space><FontAwesomeIcon icon={faCalendar} style={{ color: '#722ed1' }} /> <Text strong>20 Dec 2025</Text></Space>
                  </Space>
                </Col>
              </Row>
            </Card>
          </Col>
          
          <Col span={24}>
            <ProjectDetail 
              project={project as unknown as ProjectDetailData} 
              onUpdateProject={() => {}} 
            />
          </Col>
        </Row>
      </div>
    </div>
  );
};

export default PoggioRuscoDetail;
