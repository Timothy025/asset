import React, { useRef, useEffect } from 'react';
import { Typography, Table, Row, Col, Badge, Tag } from 'antd';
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
      bottom: '5%',
      top: '5%',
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
      show: true,
      top: 2,
      left: 'center',
      orient: 'horizontal',
      textStyle: {
        color: '#333333',
        fontSize: 11,
        fontFamily: 'IBM Plex Sans, sans-serif',
        fontWeight: 500,
      },
      itemWidth: 14,
      itemHeight: 14,
      itemGap: 10,
      padding: [0, 0, 0, 0],
    },
    grid: {
      left: '3%',
      right: '3%',
      bottom: '5%',
      top: '18%',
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
        name: 'Uptime %',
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

  // Vertical Grouped Bar for Sessions
  const sessionHorizontalOptions = {
    tooltip: {
      trigger: 'axis',
      axisPointer: { type: 'shadow' },
      backgroundColor: 'rgba(50, 50, 50, 0.9)',
      borderColor: colors.primary.main,
      borderWidth: 1,
      textStyle: {
        color: '#fff',
        fontSize: 10,
      },
    },
    legend: {
      show: true,
      top: 2,
      left: 'center',
      orient: 'horizontal',
      textStyle: {
        color: '#333333',
        fontSize: 11,
        fontFamily: 'IBM Plex Sans, sans-serif',
        fontWeight: 500,
      },
      itemWidth: 14,
      itemHeight: 14,
      itemGap: 16,
      padding: [0, 0, 0, 0],
    },
    grid: {
      left: '3%',
      right: '3%',
      bottom: '5%',
      top: '18%',
      containLabel: true,
    },
    xAxis: {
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
        name: 'Successful',
        type: 'bar',
        data: data.dailySessions.map((d) => d.positive),
        itemStyle: { 
          color: colors.semantic.success.main, 
          borderRadius: [3, 3, 0, 0],
        },
        label: { 
          show: true, 
          position: 'top', 
          fontSize: 9, 
          color: colors.semantic.success.main,
          fontFamily: 'IBM Plex Sans, sans-serif',
          fontWeight: 600,
        },
        barWidth: '30%',
        barGap: '10%',
      },
      {
        name: 'Failed',
        type: 'bar',
        data: data.dailySessions.map((d) => d.negative),
        itemStyle: { 
          color: colors.semantic.error.main, 
          borderRadius: [3, 3, 0, 0],
        },
        label: { 
          show: true, 
          position: 'top', 
          fontSize: 9, 
          color: colors.semantic.error.main,
          fontFamily: 'IBM Plex Sans, sans-serif',
          fontWeight: 600,
        },
        barWidth: '30%',
      },
    ],
  };

  // Calculate session data for breakdown chart
  const remoteStartTotal = data.sessions.byType.remoteStart.total;
  const autoChargeTotal = data.sessions.byType.autoChargeRfid.total;
  const remoteStartPositive = data.sessions.byType.remoteStart.positive;
  const autoChargePositive = data.sessions.byType.autoChargeRfid.positive;
  const remoteStartNegative = data.sessions.byType.remoteStart.negative;
  const autoChargeNegative = data.sessions.byType.autoChargeRfid.negative;
  const totalSessions = data.sessions.total;
  const totalPositive = data.sessions.positive;
  const totalNegative = data.sessions.negative;
  
  // Calculate percentages for session breakdown
  const percentages = [
    '', // Total - no percentage
    totalSessions > 0 ? `${Math.round((totalPositive / totalSessions) * 100)}%` : '0%',
    totalSessions > 0 ? `${Math.round((totalNegative / totalSessions) * 100)}%` : '0%',
  ];

  // Session Breakdown Chart Options (horizontal stacked bar)
  const sessionBreakdownOptions = {
    tooltip: {
      trigger: 'axis',
      axisPointer: { type: 'shadow' },
      backgroundColor: 'rgba(50, 50, 50, 0.9)',
      borderColor: colors.primary.main,
      borderWidth: 1,
      textStyle: { color: '#fff', fontSize: 10 },
    },
    legend: {
      show: true,
      top: 5,
      left: 'center',
      orient: 'horizontal',
      textStyle: {
        color: '#333333',
        fontSize: 12,
        fontFamily: 'IBM Plex Sans, sans-serif',
        fontWeight: 500,
      },
      itemWidth: 16,
      itemHeight: 16,
      itemGap: 24,
    },
    grid: {
      left: '3%',
      right: '10%',
      bottom: '5%',
      top: '22%',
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
      data: ['Total', 'Positive', 'Negative'],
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
        name: 'Remote Start Session',
        type: 'bar',
        stack: 'total',
        data: [remoteStartTotal, remoteStartPositive, remoteStartNegative],
        itemStyle: {
          color: '#8FBDD3',
          borderRadius: 0,
        },
        label: {
          show: true,
          position: 'inside',
          fontSize: 10,
          color: '#fff',
          fontFamily: 'IBM Plex Sans, sans-serif',
          fontWeight: 600,
        },
        barWidth: 20,
        barCategoryGap: '5%',
      },
      {
        name: 'Auto Charge/RFID Session',
        type: 'bar',
        stack: 'total',
        data: [autoChargeTotal, autoChargePositive, autoChargeNegative],
        itemStyle: {
          color: '#5A8F9E',
          borderRadius: [0, 3, 3, 0],
        },
        label: {
          show: true,
          position: 'inside',
          fontSize: 10,
          color: '#fff',
          fontFamily: 'IBM Plex Sans, sans-serif',
          fontWeight: 600,
        },
        barWidth: 20,
      },
      {
        name: 'Percentage',
        type: 'bar',
        stack: 'total',
        data: [0.01, 0.01, 0.01], // Small values to position labels
        itemStyle: {
          color: 'transparent',
        },
        label: {
          show: true,
          position: 'right',
          formatter: (params: any) => percentages[params.dataIndex],
          fontSize: 11,
          color: '#333333',
          fontFamily: 'IBM Plex Sans, sans-serif',
          fontWeight: 600,
        },
        barWidth: 20,
        silent: true,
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
                  style={{ height: '250px', width: '100%' }}
                  opts={{ renderer: 'canvas', width: 794, height: 250 }}
                  notMerge={true}
                  lazyUpdate={false}
                />
          </div>
        </div>
      </div>

      {/* Charts Section - 2 Charts Per Row */}
      <div className="charts-section">
        <Row gutter={[12, 0]}>
          <Col span={12}>
            <div className="content-card chart-card-large">
              <div className="card-header">
                <span className="card-title">Daily Uptime Trend</span>
              </div>
              <div className="chart-container-large">
                <ReactECharts 
                  option={uptimeCompactOptions} 
                  style={{ height: '250px', width: '100%' }}
                  opts={{ renderer: 'canvas', width: 391, height: 250 }}
                  notMerge={true}
                  lazyUpdate={false}
                />
              </div>
            </div>
          </Col>
          <Col span={12}>
            <div className="content-card chart-card-large">
              <div className="card-header">
                <span className="card-title">Daily Session Performance</span>
              </div>
              <div className="chart-container-large">
                <ReactECharts 
                  option={sessionHorizontalOptions} 
                  style={{ height: '250px', width: '100%' }}
                  opts={{ renderer: 'canvas', width: 391, height: 250 }}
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
        <div className="content-card full-width chart-card-large">
          <div className="card-header">
            <span className="card-title">Session Breakdown</span>
          </div>
          <div className="chart-container-large">
            <ReactECharts 
              option={sessionBreakdownOptions} 
              style={{ height: '250px', width: '100%' }}
              opts={{ renderer: 'canvas', width: 794, height: 370 }}
              notMerge={true}
              lazyUpdate={false}
            />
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
                <div className="error-code">{error.vendorErrorCode}</div>
                <div className="error-desc">{error.errorInfo}</div>
                <div className="error-count">{error.errorsReceived}</div>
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
              width: 55,
              render: (text: string) => <Tag color="blue" style={{ fontSize: '8px', margin: 0, padding: '1px 4px' }}>{text}</Tag>,
            },
            {
              title: 'Received On',
              dataIndex: 'receivedOn',
              key: 'receivedOn',
              width: 90,
              render: (text: string) => <Text style={{ fontSize: '8px' }}>{text}</Text>,
            },
            {
              title: 'Session Start',
              dataIndex: 'sessionStart',
              key: 'sessionStart',
              width: 65,
              render: (text: string) => {
                const colorMap: Record<string, string> = {
                  'RFID': 'purple',
                  'Remote Start': 'cyan',
                  'Auto Charge': 'geekblue',
                };
                return <Tag color={colorMap[text] || 'default'} style={{ fontSize: '8px', margin: 0, padding: '1px 4px' }}>{text}</Tag>;
              },
            },
            {
              title: 'OCPP Stop Error',
              dataIndex: 'ocppStopError',
              key: 'ocppStopError',
              width: 100,
              render: (text: string) => <Tag color="red" style={{ fontSize: '8px', margin: 0, padding: '1px 4px' }}>{text}</Tag>,
            },
            {
              title: 'Status Notification',
              dataIndex: 'statusNotification',
              key: 'statusNotification',
              width: 75,
              render: (text: string) => {
                const colorMap: Record<string, string> = {
                  'Finishing': 'orange',
                  'Unavailable': 'red',
                  'Available': 'green',
                };
                return <Tag color={colorMap[text] || 'default'} style={{ fontSize: '8px', margin: 0, padding: '1px 4px' }}>{text}</Tag>;
              },
            },
            {
              title: 'Status Notification Error',
              dataIndex: 'statusNotificationError',
              key: 'statusNotificationError',
              width: 100,
              render: (text: string) => <Tag color="volcano" style={{ fontSize: '8px', margin: 0, padding: '1px 4px' }}>{text}</Tag>,
            },
            {
              title: 'Status Notification Info',
              dataIndex: 'statusNotificationInfo',
              key: 'statusNotificationInfo',
              width: 95,
              render: (text: string) => <Text style={{ fontSize: '8px', color: '#666' }}>{text}</Text>,
            },
            {
              title: 'Vendor Error Code',
              dataIndex: 'vendorErrorCode',
              key: 'vendorErrorCode',
              width: 80,
              render: (text: string) => <Tag color="magenta" style={{ fontSize: '8px', margin: 0, padding: '1px 4px' }}>{text}</Tag>,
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
