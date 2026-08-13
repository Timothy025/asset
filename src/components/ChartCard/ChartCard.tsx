import React, { useState } from 'react';
import { Card, Space, Button, Tooltip, Modal, Dropdown, Menu } from 'antd';
import { FontAwesomeIcon } from '@fortawesome/react-fontawesome';
import { faExpand, faDownload, faCaretDown } from '@fortawesome/free-solid-svg-icons';
import './ChartCard.css';

export interface ChartCardProps {
    title: string | React.ReactNode;
    actions?: React.ReactNode;
    children: React.ReactNode;
    footer?: React.ReactNode;
    onDownload?: (format?: 'png' | 'pdf' | 'csv') => void;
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

    const handleDownload = (format: 'png' | 'pdf' | 'csv' = 'png') => {
        if (onDownload) {
            onDownload(format);
        } else {
            // Default download behavior - you can customize this
            const titleText = typeof title === 'string' ? title : 'Chart';
            console.log(`Downloading chart: ${titleText} as ${format.toUpperCase()}`);
            // Here you could trigger a download of the chart as PNG/PDF/CSV
        }
    };

    const downloadMenu = (
        <Menu
            onClick={({ key }) => handleDownload(key as 'png' | 'pdf' | 'csv')}
            items={[
                {
                    key: 'png',
                    label: 'Download as PNG',
                    icon: <FontAwesomeIcon icon={faDownload} />
                },
                {
                    key: 'pdf',
                    label: 'Download as PDF',
                    icon: <FontAwesomeIcon icon={faDownload} />
                },
                {
                    key: 'csv',
                    label: 'Download as CSV',
                    icon: <FontAwesomeIcon icon={faDownload} />
                }
            ]}
        />
    );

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
                        <Dropdown overlay={downloadMenu} trigger={['click']}>
                            <Tooltip title="Download">
                                <Button
                                    size="small"
                                    type="text"
                                    icon={<FontAwesomeIcon icon={faDownload} />}
                                >
                                    <FontAwesomeIcon icon={faCaretDown} />
                                </Button>
                            </Tooltip>
                        </Dropdown>
                        <Tooltip title="Fullscreen">
                            <Button
                                size="small"
                                type="text"
                                icon={<FontAwesomeIcon icon={faExpand} />}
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
                styles={{ body: { height: '80vh', padding: 0 } }}
            >
                <div style={{ height: '100%', width: '100%' }}>
                    {children}
                </div>
            </Modal>
        </>
    );
};

export default ChartCard;
