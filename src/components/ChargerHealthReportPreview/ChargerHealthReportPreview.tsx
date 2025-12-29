import React, { useRef, useEffect } from 'react';
import { Typography, Table, Tag, Row, Col, Badge } from 'antd';
import { FontAwesomeIcon } from '@fortawesome/react-fontawesome';
import { faBolt, faExclamationTriangle, faCheckCircle, faTimesCircle, faSignal } from '@fortawesome/free-solid-svg-icons';
import ReactECharts from 'echarts-for-react';
import { ChargerHealthReportData } from '../../utils/chargerHealthReportMockData';
import { colors } from '../../styles/theme';
import './ChargerHealthReportPreview.css';

const { Text } = Typography;

interface ChargerHealthReportPreviewProps {
  data: ChargerHealthReportData;
  onRefReady?: (ref: HTMLDivElement | null) => void;
}

const ChargerHealthReportPreview: React.FC<ChargerHealthReportPreviewProps> = ({
  data,
  onRefReady,
}) => {
  const containerRef = useRef<HTMLDivElement>(null);

  useEffect(() => {
    if (containerRef.current && onRefReady) {
      // Wait longer to ensure all charts are fully rendered
      const timer = setTimeout(() => {
        onRefReady(containerRef.current);
      }, 1000);
      return () => clearTimeout(timer);
    }
  }, [onRefReady, data]);

  // Calculate success rate
  const successRate = ((data.sessions.positive / data.sessions.total) * 100).toFixed(1);

  // Performance Metrics Bar Chart
  const performanceMetricsOptions = {
    tooltip: {
      trigger: 'axis',
      axisPointer: {
        type: 'shadow',
      },
      backgroundColor: 'rgba(50, 50, 50, 0.95)',
      borderColor: colors.primary.main,
      borderWidth: 2,
      textStyle: {
        color: '#fff',
        fontSize: 13,
        fontFamily: 'IBM Plex Sans, sans-serif',
      },
      padding: [8, 12],
    },
    legend: {
      show: false,
    },
    grid: {
      left: '3%',
      right: '3%',
      bottom: '12%',
      top: '8%',
      containLabel: true,
    },
    xAxis: {
      type: 'category',
      data: ['Uptime %', 'Success Rate %', 'Peak Power (kW)'],
      axisLine: { 
        show: true,
        lineStyle: { color: colors.neutral[300] },
      },
      axisTick: { show: false },
      axisLabel: { 
        fontSize: 10, 
        color: colors.text.secondary,
        fontFamily: 'IBM Plex Sans, sans-serif',
      },
    },
    yAxis: {
      type: 'value',
      axisLine: { 
        show: true,
        lineStyle: { color: colors.neutral[300] },
      },
      axisTick: { show: false },
      axisLabel: { 
        fontSize: 10, 
        color: colors.text.secondary,
        fontFamily: 'IBM Plex Sans, sans-serif',
      },
      splitLine: { 
        show: true,
        lineStyle: { 
          type: 'dashed',
          color: colors.neutral[200],
        },
      },
    },
    series: [
      {
        name: 'Performance Metrics',
        type: 'bar',
        data: [
          {
            value: data.averageUptime,
            itemStyle: { color: colors.semantic.info.main },
          },
          {
            value: parseFloat(successRate),
            itemStyle: { color: colors.semantic.success.main },
          },
          {
            value: data.peakPowerDelivered,
            itemStyle: { color: colors.primary.main },
          },
        ],
        label: {
          show: true,
          position: 'top',
          fontSize: 11,
          fontFamily: 'IBM Plex Sans, sans-serif',
          fontWeight: 600,
          color: '#333333',
          formatter: (params: any) => {
            if (params.dataIndex === 2) {
              return `${params.value} kW`;
            }
            return `${params.value}%`;
          },
        },
        barWidth: '45%',
        barMaxWidth: 60,
      },
    ],
  };

  // Compact Line Chart for Uptime (without red line)
  const uptimeCompactOptions = {
    tooltip: {
      trigger: 'axis',
      backgroundColor: 'rgba(50, 50, 50, 0.9)',
      borderColor: colors.primary.main,
      borderWidth: 1,
      textStyle: {
        color: '#fff',
        fontSize: 12,
      },
    },
    legend: {
      show: false,
    },
    grid: {
      left: '3%',
      right: '3%',
      bottom: '12%',
      top: '8%',
      containLabel: true,
    },
    xAxis: {
      type: 'category',
      data: data.dailyUptime.map((d) => d.date.split('-')[0]),
      axisLine: { 
        show: true,
        lineStyle: { color: colors.neutral[300] },
      },
      axisTick: { show: false },
      axisLabel: { 
        fontSize: 10, 
        color: colors.text.secondary,
        fontFamily: 'IBM Plex Sans, sans-serif',
      },
    },
    yAxis: {
      type: 'value',
      min: 90,
      max: 100,
      axisLine: { 
        show: true,
        lineStyle: { color: colors.neutral[300] },
      },
      axisTick: { show: false },
      axisLabel: { 
        fontSize: 10, 
        formatter: '{value}%', 
        color: colors.text.secondary,
        fontFamily: 'IBM Plex Sans, sans-serif',
      },
      splitLine: { 
        show: true,
        lineStyle: { 
          type: 'dashed',
          color: colors.neutral[200],
        },
      },
    },
    series: [
      {
        name: 'Uptime Percentage',
        type: 'line',
        smooth: true,
        symbol: 'circle',
        symbolSize: 6,
        lineStyle: { 
          color: colors.semantic.info.main, 
          width: 3,
        },
        itemStyle: { 
          color: colors.semantic.info.main,
          borderColor: '#fff',
          borderWidth: 2,
        },
        areaStyle: { 
          color: {
            type: 'linear',
            x: 0,
            y: 0,
            x2: 0,
            y2: 1,
            colorStops: [
              { offset: 0, color: 'rgba(0, 101, 255, 0.2)' },
              { offset: 1, color: 'rgba(0, 101, 255, 0.05)' },
            ],
          },
        },
        data: data.dailyUptime.map((d) => d.uptime),
      },
    ],
  };

  // Horizontal Bar for Sessions
  const sessionHorizontalOptions = {
    tooltip: {
      trigger: 'axis',
      axisPointer: { type: 'shadow' },
      backgroundColor: 'rgba(50, 50, 50, 0.9)',
      borderColor: colors.primary.main,
      borderWidth: 1,
      textStyle: {
        color: '#fff',
        fontSize: 8,
      },
    },
    legend: {
      show: false,
    },
    grid: {
      left: '12%',
      right: '5%',
      bottom: '12%',
      top: '8%',
      containLabel: true,
    },
    xAxis: {
      type: 'value',
      axisLine: { 
        show: true,
        lineStyle: { color: colors.neutral[300] },
      },
      axisTick: { show: false },
      axisLabel: { 
        fontSize: 10, 
        color: colors.text.secondary,
        fontFamily: 'IBM Plex Sans, sans-serif',
      },
      splitLine: { 
        show: true,
        lineStyle: { 
          type: 'dashed',
          color: colors.neutral[200],
        },
      },
    },
    yAxis: {
      type: 'category',
      data: data.dailySessions.map((d) => d.date.split('-')[0]),
      axisLine: { 
        show: true,
        lineStyle: { color: colors.neutral[300] },
      },
      axisTick: { show: false },
      axisLabel: { 
        fontSize: 10, 
        color: colors.text.secondary,
        fontFamily: 'IBM Plex Sans, sans-serif',
      },
    },
    series: [
      {
        name: 'Successful Sessions',
        type: 'bar',
        data: data.dailySessions.map((d) => d.positive),
        itemStyle: { 
          color: colors.semantic.success.main, 
          borderRadius: [0, 3, 3, 0],
        },
        label: { 
          show: true, 
          position: 'right', 
          fontSize: 9, 
          color: colors.semantic.success.main,
          fontFamily: 'IBM Plex Sans, sans-serif',
          fontWeight: 600,
        },
        barWidth: 14,
      },
      {
        name: 'Failed Sessions',
        type: 'bar',
        data: data.dailySessions.map((d) => d.negative),
        itemStyle: { 
          color: colors.semantic.error.main, 
          borderRadius: [0, 3, 3, 0],
        },
        label: { 
          show: true, 
          position: 'right', 
          fontSize: 9, 
          color: colors.semantic.error.main,
          fontFamily: 'IBM Plex Sans, sans-serif',
          fontWeight: 600,
        },
        barWidth: 14,
      },
    ],
  };

  return (
    <div ref={containerRef} className="pdf-report-container">
      {/* Top Banner Header */}
      <div className="report-banner">
        <div className="banner-content">
          <div className="banner-left">
            <div className="banner-icon-box">
              <FontAwesomeIcon icon={faBolt} />
            </div>
            <div>
              <div className="banner-title">CHARGER HEALTH REPORT</div>
              <div className="banner-subtitle">
                Serial: {data.serialNumber} | CPID: {data.cpid}
                {data.station && ` | Station: ${data.station}`}
                {data.capacity && ` | Capacity: ${data.capacity}`}
                <span className="banner-date-inline"> | {data.dateRange.start} - {data.dateRange.end}</span>
              </div>
            </div>
          </div>
        </div>
      </div>

      {/* Quick Stats Row */}
      <div className="quick-stats-row">
        <div className="stat-box primary">
          <div className="stat-icon">
            <FontAwesomeIcon icon={faSignal} />
          </div>
          <div className="stat-content">
            <div className="stat-value">{data.averageUptime}%</div>
            <div className="stat-label">Average Uptime</div>
          </div>
        </div>
        <div className="stat-box success">
          <div className="stat-icon">
            <FontAwesomeIcon icon={faCheckCircle} />
          </div>
          <div className="stat-content">
            <div className="stat-value">{data.sessions.positive}</div>
            <div className="stat-label">Successful Sessions</div>
          </div>
        </div>
        <div className="stat-box warning">
          <div className="stat-icon">
            <FontAwesomeIcon icon={faTimesCircle} />
          </div>
          <div className="stat-content">
            <div className="stat-value">{data.sessions.negative}</div>
            <div className="stat-label">Failed Sessions</div>
          </div>
        </div>
        <div className="stat-box danger">
          <div className="stat-icon">
            <FontAwesomeIcon icon={faExclamationTriangle} />
          </div>
          <div className="stat-content">
            <div className="stat-value">{data.errorSummary.reduce((sum, e) => sum + e.errorsReceived, 0)}</div>
            <div className="stat-label">Total Errors</div>
          </div>
        </div>
      </div>

      {/* Performance Metrics - Bar Chart */}
      <div className="metrics-section">
        <div className="content-card full-width chart-card-large">
          <div className="card-header">
            <span className="card-title">Performance Metrics</span>
          </div>
          <div className="chart-container-large">
                <ReactECharts 
                  option={performanceMetricsOptions} 
                  style={{ height: '140px', width: '100%' }}
                  opts={{ renderer: 'canvas' }}
                  notMerge={true}
                  lazyUpdate={false}
                />
          </div>
        </div>
      </div>

      {/* Charts Section - 2 Charts Per Row */}
      <div className="charts-section">
        <Row gutter={[16, 16]}>
          <Col xs={24} lg={12}>
            <div className="content-card chart-card-large">
              <div className="card-header">
                <span className="card-title">Daily Uptime Trend</span>
              </div>
              <div className="chart-container-large">
                <ReactECharts 
                  option={uptimeCompactOptions} 
                  style={{ height: '140px', width: '100%' }}
                  opts={{ renderer: 'canvas' }}
                  notMerge={true}
                  lazyUpdate={false}
                />
              </div>
            </div>
          </Col>
          <Col xs={24} lg={12}>
            <div className="content-card chart-card-large">
              <div className="card-header">
                <span className="card-title">Daily Session Performance</span>
              </div>
              <div className="chart-container-large">
                <ReactECharts 
                  option={sessionHorizontalOptions} 
                  style={{ height: '140px', width: '100%' }}
                  opts={{ renderer: 'canvas' }}
                  notMerge={true}
                  lazyUpdate={false}
                />
              </div>
            </div>
          </Col>
        </Row>
      </div>

      {/* Session Breakdown - Full Width */}
      <div className="session-breakdown-section">
        <div className="content-card full-width">
          <div className="card-header">
            <span className="card-title">Session Breakdown</span>
          </div>
          <div className="session-breakdown">
            <div className="breakdown-row">
              <div className="breakdown-label">Remote Start</div>
              <div className="breakdown-bars">
                <div className="breakdown-bar positive" style={{ width: `${(data.sessions.byType.remoteStart.positive / data.sessions.byType.remoteStart.total) * 100}%` }}>
                  <span>{data.sessions.byType.remoteStart.positive}</span>
                </div>
                <div className="breakdown-bar negative" style={{ width: `${(data.sessions.byType.remoteStart.negative / data.sessions.byType.remoteStart.total) * 100}%` }}>
                  <span>{data.sessions.byType.remoteStart.negative}</span>
                </div>
              </div>
              <div className="breakdown-total">{data.sessions.byType.remoteStart.total}</div>
            </div>
            <div className="breakdown-row">
              <div className="breakdown-label">Auto Charge/RFID</div>
              <div className="breakdown-bars">
                <div className="breakdown-bar positive" style={{ width: `${(data.sessions.byType.autoChargeRfid.positive / data.sessions.byType.autoChargeRfid.total) * 100}%` }}>
                  <span>{data.sessions.byType.autoChargeRfid.positive}</span>
                </div>
                <div className="breakdown-bar negative" style={{ width: `${(data.sessions.byType.autoChargeRfid.negative / data.sessions.byType.autoChargeRfid.total) * 100}%` }}>
                  <span>{data.sessions.byType.autoChargeRfid.negative}</span>
                </div>
              </div>
              <div className="breakdown-total">{data.sessions.byType.autoChargeRfid.total}</div>
            </div>
          </div>
        </div>
      </div>

      {/* Error Analysis */}
      <div className="error-section">
        <div className="content-card full-width">
          <div className="card-header">
            <span className="card-title">Error Summary</span>
          </div>
          <div className="error-list">
            {data.errorSummary.map((error, index) => (
              <div key={index} className="error-item">
                <Badge count={error.errorsReceived} style={{ backgroundColor: colors.semantic.error.main }}>
                  <div className="error-code">{error.vendorErrorCode}</div>
                </Badge>
                <div className="error-desc">{error.errorInfo}</div>
              </div>
            ))}
          </div>
        </div>
      </div>

      {/* Failed Transactions Table */}
      <div className="table-section">
        <div className="section-title-bar">
          <span>Failed Transaction Details</span>
          <Badge count={data.failedTransactions.length} style={{ marginLeft: 6 }} />
        </div>
        <Table
          dataSource={data.failedTransactions}
          columns={[
            {
              title: 'TID',
              dataIndex: 'tid',
              key: 'tid',
              width: 70,
              render: (text: string) => <Text code style={{ fontSize: '9px', color: '#E23151' }}>{text}</Text>,
            },
            {
              title: 'Timestamp',
              dataIndex: 'receivedOn',
              key: 'receivedOn',
              width: 120,
              render: (text: string) => <Text style={{ fontSize: '9px' }}>{text}</Text>,
            },
            {
              title: 'Method',
              dataIndex: 'sessionStart',
              key: 'sessionStart',
              width: 80,
              render: (text: string) => (
                <Tag color={text === 'Remote Start' ? 'blue' : 'purple'} style={{ fontSize: '8px', padding: '1px 5px', lineHeight: '16px' }}>
                  {text}
                </Tag>
              ),
            },
            {
              title: 'Error',
              dataIndex: 'ocppStopError',
              key: 'ocppStopError',
              width: 90,
              render: (text: string) => <Text style={{ fontSize: '9px', color: '#ff4d4f' }}>{text}</Text>,
            },
            {
              title: 'Status',
              dataIndex: 'statusNotification',
              key: 'statusNotification',
              width: 70,
              render: (text: string) => (
                <Tag color={text === 'Finishing' ? 'orange' : 'red'} style={{ fontSize: '8px', padding: '1px 5px', lineHeight: '16px' }}>
                  {text}
                </Tag>
              ),
            },
            {
              title: 'Details',
              dataIndex: 'statusNotificationInfo',
              key: 'statusNotificationInfo',
              render: (text: string) => <Text style={{ fontSize: '9px', color: '#666' }}>{text}</Text>,
            },
          ]}
          pagination={false}
          size="small"
          rowKey="tid"
          className="report-table-compact"
        />
      </div>

      {/* Footer */}
      <div className="report-footer">
        <Text type="secondary" style={{ fontSize: '10px' }}>
          Report Generated: {new Date().toLocaleDateString('en-US', { year: 'numeric', month: 'long', day: 'numeric' })}
        </Text>
      </div>
    </div>
  );
};

export default ChargerHealthReportPreview;
