import React from 'react';
import { Card, Row, Col, Breadcrumb, Button, Typography, Space } from 'antd';
import { FontAwesomeIcon } from '@fortawesome/react-fontawesome';
import { faHome, faChartBar } from '@fortawesome/free-solid-svg-icons';
import { useNavigate } from 'react-router-dom';
import './Analytics.css';

const { Title } = Typography;

const Dashboard: React.FC = () => {
    const navigate = useNavigate();
    
    return (
        <div className="dashboard-page">
            {/* Page Header */}
            <div className="page-header">
                <Breadcrumb 
                    style={{ color: '#666666' }} 
                    items={[
                        {
                            title: (
                                <Button
                                    type="text"
                                    icon={<FontAwesomeIcon icon={faHome} style={{ color: '#666666' }} />}
                                    onClick={() => navigate('/dashboard')}
                                    style={{ padding: 0, height: 'auto', color: '#666666' }}
                                />
                            )
                        },
                        { title: 'Dashboard' }
                    ]} 
                />
                <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', flexWrap: 'wrap', gap: 16, marginBottom: 16 }}>
                    <div style={{ display: 'flex', alignItems: 'center', gap: 8 }}>
                        <FontAwesomeIcon icon={faChartBar} style={{ fontSize: '24px', color: '#1890ff' }} />
                        <Title level={1} style={{ margin: 0, fontSize: '28px', fontWeight: '600' }}>
                            Dashboard
                        </Title>
                    </div>
                </div>
            </div>

            {/* Dashboard Content */}
            <div className="dashboard-content">
                <Row gutter={[16, 16]}>
                    <Col xs={24} sm={12} lg={8}>
                        <Card title="Performance Overview" className="dashboard-card">
                            <div className="dashboard-placeholder">
                                <FontAwesomeIcon icon={faChartBar} style={{ fontSize: '48px', color: '#d9d9d9', marginBottom: '16px' }} />
                                <p>Performance metrics and KPIs will be displayed here</p>
                            </div>
                        </Card>
                    </Col>
                    <Col xs={24} sm={12} lg={8}>
                        <Card title="Usage Statistics" className="dashboard-card">
                            <div className="dashboard-placeholder">
                                <FontAwesomeIcon icon={faChartBar} style={{ fontSize: '48px', color: '#d9d9d9', marginBottom: '16px' }} />
                                <p>Usage patterns and trends will be shown here</p>
                            </div>
                        </Card>
                    </Col>
                    <Col xs={24} sm={12} lg={8}>
                        <Card title="Revenue Analytics" className="dashboard-card">
                            <div className="dashboard-placeholder">
                                <FontAwesomeIcon icon={faChartBar} style={{ fontSize: '48px', color: '#d9d9d9', marginBottom: '16px' }} />
                                <p>Revenue insights and financial metrics</p>
                            </div>
                        </Card>
                    </Col>
                    <Col xs={24} sm={12} lg={8}>
                        <Card title="Charging Sessions" className="dashboard-card">
                            <div className="dashboard-placeholder">
                                <FontAwesomeIcon icon={faChartBar} style={{ fontSize: '48px', color: '#d9d9d9', marginBottom: '16px' }} />
                                <p>Charging session analytics and patterns</p>
                            </div>
                        </Card>
                    </Col>
                    <Col xs={24} sm={12} lg={8}>
                        <Card title="Station Performance" className="dashboard-card">
                            <div className="dashboard-placeholder">
                                <FontAwesomeIcon icon={faChartBar} style={{ fontSize: '48px', color: '#d9d9d9', marginBottom: '16px' }} />
                                <p>Individual station performance metrics</p>
                            </div>
                        </Card>
                    </Col>
                    <Col xs={24} sm={12} lg={8}>
                        <Card title="Predictive Analytics" className="dashboard-card">
                            <div className="dashboard-placeholder">
                                <FontAwesomeIcon icon={faChartBar} style={{ fontSize: '48px', color: '#d9d9d9', marginBottom: '16px' }} />
                                <p>AI-powered insights and predictions</p>
                            </div>
                        </Card>
                    </Col>
                </Row>
            </div>
        </div>
    );
};

export default Dashboard;
