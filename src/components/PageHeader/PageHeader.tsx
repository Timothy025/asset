import React from 'react';
import { Breadcrumb, Button, Typography } from 'antd';
import { HomeOutlined, ArrowLeftOutlined } from '@ant-design/icons';
import { useNavigate } from 'react-router-dom';
import './PageHeader.css';

const { Title } = Typography;

export interface BreadcrumbItem {
  title: React.ReactNode;
  href?: string;
  onClick?: () => void;
}

export interface PageHeaderProps {
  title: string | React.ReactNode;
  breadcrumbs?: BreadcrumbItem[];
  showBackButton?: boolean;
  onBackClick?: () => void;
  centerContent?: React.ReactNode;
  children?: React.ReactNode;
  className?: string;
}

const PageHeader: React.FC<PageHeaderProps> = ({
  title,
  breadcrumbs = [],
  showBackButton = false,
  onBackClick,
  centerContent,
  children,
  className = ''
}) => {
  const navigate = useNavigate();

  const defaultBreadcrumbs: BreadcrumbItem[] = [
    {
      title: (
        <Button
          type="text"
          icon={<HomeOutlined style={{ color: '#666666' }} />}
          onClick={() => navigate('/')}
          style={{ padding: 0, height: 'auto', color: '#666666' }}
        />
      )
    },
    ...breadcrumbs
  ];

  const handleBackClick = () => {
    if (onBackClick) {
      onBackClick();
    } else {
      navigate(-1);
    }
  };

  return (
    <div className={`page-header ${className}`}>
      {/* Breadcrumb Section */}
      <div className="page-header-breadcrumb">
        <Breadcrumb 
          style={{ color: '#666666' }} 
          items={[
            ...(showBackButton ? [{
              title: (
                <Button
                  type="text"
                  icon={<ArrowLeftOutlined />}
                  onClick={handleBackClick}
                  style={{ padding: 0, height: 'auto' }}
                />
              )
            }] : []),
            ...defaultBreadcrumbs.map((item, index) => ({
              key: index,
              title: item.href ? (
                <Button
                  type="text"
                  onClick={() => navigate(item.href!)}
                  style={{ padding: 0, height: 'auto', color: '#666666' }}
                >
                  {item.title}
                </Button>
              ) : item.onClick ? (
                <Button
                  type="text"
                  onClick={item.onClick}
                  style={{ padding: 0, height: 'auto', color: '#666666' }}
                >
                  {item.title}
                </Button>
              ) : (
                item.title
              )
            }))
          ]}
        />
      </div>

      {/* Main Header Content */}
      <div className="page-header-content">
        <Title level={1} className="page-header-title">
          {title}
        </Title>
        {centerContent && (
          <div className="page-header-center-content">
            {centerContent}
          </div>
        )}
        {children && (
          <div className="page-header-actions">
            {children}
          </div>
        )}
      </div>
    </div>
  );
};

export default PageHeader;
