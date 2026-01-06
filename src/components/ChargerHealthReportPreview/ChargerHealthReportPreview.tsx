import React, { useRef, useEffect } from 'react';
import { Typography, Table, Row, Col, Badge, Tag } from 'antd';
import { FontAwesomeIcon } from '@fortawesome/react-fontawesome';
import { faBolt, faSignal } from '@fortawesome/free-solid-svg-icons';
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
  const positivePercentage = totalSessions > 0 ? Math.round((totalPositive / totalSessions) * 100) : 0;
  const negativePercentage = totalSessions > 0 ? Math.round((totalNegative / totalSessions) * 100) : 0;

  // Compact Line Chart for Uptime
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
      left: '12%',
      right: '8%',
      bottom: '10%',
      top: '18%',
      containLabel: true,
    },
    xAxis: {
      type: 'category',
      data: data.dailyUptime.map((d) => {
        const parts = d.date.split('-');
        const day = parts[0];
        const monthNum = parseInt(parts[1], 10);
        const monthNames = ['Jan', 'Feb', 'Mar', 'Apr', 'May', 'Jun', 'Jul', 'Aug', 'Sep', 'Oct', 'Nov', 'Dec'];
        return `${day} ${monthNames[monthNum - 1]}`; // DD Mon format
      }),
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
      left: '12%',
      right: '8%',
      bottom: '10%',
      top: '18%',
      containLabel: true,
    },
    xAxis: {
      type: 'category',
      data: data.dailySessions.map((d) => {
        const parts = d.date.split('-');
        const day = parts[0];
        const monthNum = parseInt(parts[1], 10);
        const monthNames = ['Jan', 'Feb', 'Mar', 'Apr', 'May', 'Jun', 'Jul', 'Aug', 'Sep', 'Oct', 'Nov', 'Dec'];
        return `${day} ${monthNames[monthNum - 1]}`; // DD Mon format
      }),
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

  // Session Breakdown Chart Options (single horizontal stacked bar)
  const sessionBreakdownOptions = {
    tooltip: {
      trigger: 'axis',
      axisPointer: { type: 'shadow' },
      backgroundColor: 'rgba(50, 50, 50, 0.9)',
      borderColor: colors.primary.main,
      borderWidth: 1,
      textStyle: { color: '#fff', fontSize: 10 },
      formatter: (params: any) => {
        let result = params[0].name + '<br/>';
        params.forEach((param: any) => {
          result += param.marker + param.seriesName + ': ' + param.value;
          if (param.seriesName === 'Positive') {
            result += ` (${positivePercentage}%)`;
          } else if (param.seriesName === 'Negative') {
            result += ` (${negativePercentage}%)`;
          }
          result += '<br/>';
        });
        return result;
      },
    },
    legend: {
      show: true,
      top: 2,
      left: 'center',
      orient: 'horizontal',
      textStyle: {
        color: '#333333',
        fontSize: 10,
        fontFamily: 'IBM Plex Sans, sans-serif',
        fontWeight: 500,
      },
      itemWidth: 12,
      itemHeight: 12,
      itemGap: 16,
    },
    grid: {
      left: '2%',
      right: '2%',
      bottom: '2%',
      top: '12%',
      containLabel: false,
    },
    xAxis: {
      type: 'value',
      max: totalSessions,
      axisLine: { 
        show: false,
      },
      axisTick: { show: false },
      axisLabel: { 
        show: false,
      },
      splitLine: { 
        show: false,
      },
    },
    yAxis: {
      type: 'category',
      data: [''],
      axisLine: { 
        show: false,
        lineStyle: { color: colors.neutral[300] },
      },
      axisTick: { show: false },
      axisLabel: {
        show: false,
        fontSize: 11,
        color: colors.text.secondary,
        fontFamily: 'IBM Plex Sans, sans-serif',
        fontWeight: 500,
      },
    },
    series: [
      {
        name: 'Positive',
        type: 'bar',
        stack: 'sessions',
        data: [totalPositive],
        itemStyle: {
          color: colors.semantic.success.main,
          borderRadius: [0, 0, 0, 0],
        },
        label: {
          show: true,
          position: 'inside',
          formatter: () => `${totalPositive} (${positivePercentage}%)`,
          fontSize: 11,
          color: '#fff',
          fontFamily: 'IBM Plex Sans, sans-serif',
          fontWeight: 600,
        },
        barWidth: 25,
      },
      {
        name: 'Negative',
        type: 'bar',
        stack: 'sessions',
        data: [totalNegative],
        itemStyle: {
          color: colors.semantic.error.main,
          borderRadius: [0, 3, 3, 0],
        },
        label: {
          show: true,
          position: 'inside',
          formatter: () => `${totalNegative} (${negativePercentage}%)`,
          fontSize: 11,
          color: '#fff',
          fontFamily: 'IBM Plex Sans, sans-serif',
          fontWeight: 600,
        },
        barWidth: 25,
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
              <div className="banner-title">{data.serialNumber} HEALTH REPORT</div>
              <div className="banner-subtitle">
                {data.make && `Make: ${data.make}`}
                {data.model && ` | Model: ${data.model}`}
                {data.make || data.model ? ' | ' : ''}CPID: {data.cpid}
                {data.station && ` | Station: ${data.station}`}
                {data.capacity && ` | Capacity: ${data.capacity}`}
                <span className="banner-date-inline"> | {data.dateRange.start} - {data.dateRange.end}</span>
              </div>
            </div>
          </div>
        </div>
      </div>

      {/* Quick Stats Row - Only Average Uptime and Capacity vs Max Peak Power */}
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
        <div className="stat-box info">
          <div className="stat-icon">
            <FontAwesomeIcon icon={faBolt} />
          </div>
          <div className="stat-content">
            <div className="stat-value">
              {data.capacity ? data.capacity.replace(/\s/g, '') : 'N/A'}/{data.maxPeakPower || data.peakPowerDelivered}kW
            </div>
            <div className="stat-label">Max Peak power by Capacity</div>
          </div>
        </div>
      </div>

      {/* Session Breakdown - Stacked Bar Style (from Alerts) */}
      <div className="session-breakdown-section">
        <div className="content-card full-width">
          <div className="card-header">
            <span className="card-title">Total Sessions: {totalSessions}</span>
          </div>
          <div className="session-stacked-bar-container">
            <div className="session-stacked-bar" style={{ height: '24px' }}>
              <div 
                className="session-bar-segment positive"
                style={{
                  width: `${positivePercentage}%`,
                  background: colors.semantic.success.main,
                  height: '100%',
                  borderTopLeftRadius: '4px',
                  borderBottomLeftRadius: '4px',
                  display: 'flex',
                  alignItems: 'center',
                  justifyContent: 'center',
                  color: '#fff',
                  fontSize: '10px',
                  fontWeight: 600,
                  fontFamily: 'IBM Plex Sans, sans-serif',
                }}
                title={`Positive: ${totalPositive} (${positivePercentage}%)`}
              >
                {totalPositive > 0 && positivePercentage > 10 ? `${totalPositive} (${positivePercentage}%)` : ''}
              </div>
              <div 
                className="session-bar-segment negative"
                style={{
                  width: `${negativePercentage}%`,
                  background: colors.semantic.error.main,
                  height: '100%',
                  borderTopRightRadius: '4px',
                  borderBottomRightRadius: '4px',
                  display: 'flex',
                  alignItems: 'center',
                  justifyContent: 'center',
                  color: '#fff',
                  fontSize: '10px',
                  fontWeight: 600,
                  fontFamily: 'IBM Plex Sans, sans-serif',
                }}
                title={`Negative: ${totalNegative} (${negativePercentage}%)`}
              >
                {totalNegative > 0 ? `${totalNegative} (${negativePercentage}%)` : ''}
              </div>
            </div>
            <div className="session-bar-labels">
              <div className="session-bar-label-item">
                <span className="session-bar-legend positive"></span>
                <span className="session-bar-text">Positive: {totalPositive} ({positivePercentage}%)</span>
              </div>
              <div className="session-bar-label-item">
                <span className="session-bar-legend negative"></span>
                <span className="session-bar-text">Negative: {totalNegative} ({negativePercentage}%)</span>
              </div>
            </div>
            <div className="session-breakdown-details">
              <div className="session-detail-row">
                <span className="session-detail-label">Positive Sessions ({totalPositive}):</span>
                <span className="session-detail-text">Remote Start Session: {remoteStartPositive} | Auto Charge/RFID Session: {autoChargePositive}</span>
              </div>
              <div className="session-detail-row">
                <span className="session-detail-label">Negative Sessions ({totalNegative}):</span>
                <span className="session-detail-text">Remote Start Session: {remoteStartNegative} | Auto Charge/RFID Session: {autoChargeNegative}</span>
              </div>
            </div>
          </div>
        </div>
      </div>

      {/* Error Analysis - Below Sessions Chart */}
      <div className="error-section">
        <div className="content-card full-width">
          <div className="card-header">
            <span className="card-title">
              Error Summary ({data.errorSummary.reduce((sum, e) => sum + e.errorsReceived, 0)})
            </span>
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
                  style={{ height: '200px', width: '100%' }}
                  opts={{ renderer: 'canvas', width: 375, height: 200 }}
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
                  style={{ height: '200px', width: '100%' }}
                  opts={{ renderer: 'canvas', width: 375, height: 200 }}
                  notMerge={true}
                  lazyUpdate={false}
                />
              </div>
            </div>
          </Col>
        </Row>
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
