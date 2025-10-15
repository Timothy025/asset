import React, { useState } from 'react';
import { Card, Space, Button, Tooltip, Modal } from 'antd';
import { ExpandOutlined, DownloadOutlined } from '@ant-design/icons';
import './ChartCard.css';

export interface ChartCardProps {
    title: string | React.ReactNode;
    actions?: React.ReactNode;
    children: React.ReactNode;
    footer?: React.ReactNode;
    onDownload?: () => void;
    onFullscreen?: () => void;
}

const ChartCard: React.FC<ChartCardProps> = ({
    title,
    actions,
    children,
    footer,
    onDownload,
    onFullscreen
}) => {
    const [isFullscreen, setIsFullscreen] = useState(false);

    const handleDownload = () => {
        if (onDownload) {
            onDownload();
        } else {
            // Default download behavior - you can customize this
            const titleText = typeof title === 'string' ? title : 'Chart';
            console.log(`Downloading chart: ${titleText}`);
            // Here you could trigger a download of the chart as PNG/CSV
        }
    };

    const handleFullscreen = () => {
        if (onFullscreen) {
            onFullscreen();
        } else {
            setIsFullscreen(true);
        }
    };

    const handleCloseFullscreen = () => {
        setIsFullscreen(false);
    };

    return (
        <>
            <Card className="chart-card" title={
                <div className="chart-card-header">
                    {typeof title === 'string' ? (
                        <span className="chart-card-title">{title}</span>
                    ) : (
                        title
                    )}
                </div>
            } extra={
                <div className="chart-card-actions">
                    {actions}
                    <Space size={8}>
                        <Tooltip title="Download">
                            <Button
                                size="small"
                                type="text"
                                icon={<DownloadOutlined />}
                                onClick={handleDownload}
                            />
                        </Tooltip>
                        <Tooltip title="Fullscreen">
                            <Button
                                size="small"
                                type="text"
                                icon={<ExpandOutlined />}
                                onClick={handleFullscreen}
                            />
                        </Tooltip>
                    </Space>
                </div>
            }>
                <div className="chart-card-body">
                    {children}
                </div>
                {footer && (
                    <div className="chart-card-footer">
                        {footer}
                    </div>
                )}
            </Card>

            {/* Fullscreen Modal */}
            <Modal
                title={typeof title === 'string' ? title : 'Chart'}
                open={isFullscreen}
                onCancel={handleCloseFullscreen}
                footer={null}
                width="90vw"
                style={{ top: 20 }}
                bodyStyle={{ height: '80vh', padding: 0 }}
            >
                <div style={{ height: '100%', width: '100%' }}>
                    {children}
                </div>
            </Modal>
        </>
    );
};

export default ChartCard;
