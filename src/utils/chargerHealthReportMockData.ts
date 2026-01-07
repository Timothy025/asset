import dayjs from 'dayjs';

export interface ChargerHealthReportData {
  // Header Information
  serialNumber: string;
  dateRange: {
    start: string;
    end: string;
  };
  make?: string;
  model?: string;
  cpid: string;
  station?: string;
  capacity?: string;

  // Performance Summary
  averageUptime: number; // percentage
  peakPowerDelivered: number; // kW
  maxPeakPower?: number; // kW - maximum peak power capacity

  // Session Analytics
  sessions: {
    total: number;
    positive: number;
    negative: number;
    byType: {
      remoteStart: {
        positive: number;
        negative: number;
        total: number;
      };
      autoChargeRfid: {
        positive: number;
        negative: number;
        total: number;
      };
    };
  };

  // Daily Analytics
  dailyUptime: Array<{
    date: string;
    uptime: number; // percentage
  }>;

  dailySessions: Array<{
    date: string;
    positive: number;
    negative: number;
    total: number;
  }>;

  // Error Summary
  errorSummary: Array<{
    vendorErrorCode: string;
    errorInfo: string;
    errorsReceived: number;
  }>;

  // Failed Transactions
  failedTransactions: Array<{
    tid: string;
    receivedOn: string;
    sessionStart: string;
    ocppStopError: string;
    statusNotification: string;
    statusNotificationError: string;
    statusNotificationInfo: string;
    vendorErrorCode: string;
  }>;
}

export const generateChargerHealthReportMockData = (
  serialNumber: string = '100055',
  startDate: string = '2025-11-01',
  endDate: string = '2025-11-04'
): ChargerHealthReportData => {
  const start = dayjs(startDate);
  const end = dayjs(endDate);

  // Generate daily data
  const dailyUptime = [];
  const dailySessions = [];
  const days = end.diff(start, 'day') + 1;

  for (let i = 0; i < days; i++) {
    const date = start.add(i, 'day');
    dailyUptime.push({
      date: date.format('DD MMM YYYY'),
      uptime: 98.5 - i * 1.0, // Decreasing trend: 98.5%, 97.5%, 96.5%, 95.5%
    });

    // Daily session data matching the reference images
    if (i === 0) {
      // 01-11-2025: ~7 positive, ~1.5 negative
      dailySessions.push({
        date: date.format('DD MMM YYYY'),
        positive: 7,
        negative: 2,
        total: 9,
      });
    } else if (i === 1) {
      // 02-11-2025: ~8 positive, 0 negative
      dailySessions.push({
        date: date.format('DD MMM YYYY'),
        positive: 8,
        negative: 0,
        total: 8,
      });
    } else if (i === 2) {
      // 03-11-2025: ~3.5 positive, ~1.5 negative
      dailySessions.push({
        date: date.format('DD MMM YYYY'),
        positive: 4,
        negative: 1,
        total: 5,
      });
    } else if (i === 3) {
      // 04-11-2025: ~4 positive, ~1 negative
      dailySessions.push({
        date: date.format('DD MMM YYYY'),
        positive: 4,
        negative: 1,
        total: 5,
      });
    }
  }

  // Calculate totals
  const totalPositive = dailySessions.reduce((sum, day) => sum + day.positive, 0);
  const totalNegative = dailySessions.reduce((sum, day) => sum + day.negative, 0);
  const totalSessions = totalPositive + totalNegative;

  // Session breakdown by type (matching reference: 10 Remote Start, 5 Auto Charge/RFID)
  // Negative: 2 Remote Start, 2 Auto Charge/RFID = 4 total negative
  // Positive: 8 Remote Start, 3 Auto Charge/RFID = 11 total positive
  const remoteStartPositive = 8;
  const remoteStartNegative = 2;
  const autoChargeRfidPositive = 3;
  const autoChargeRfidNegative = 2;

  // Error summary matching reference images
  const errorSummary = [
    {
      vendorErrorCode: 'Comm_Fail',
      errorInfo: 'Communication Timeout',
      errorsReceived: 2,
    },
    {
      vendorErrorCode: '00002',
      errorInfo: 'EV Disconnected',
      errorsReceived: 1,
    },
    {
      vendorErrorCode: '40098',
      errorInfo: 'Charging gun failure',
      errorsReceived: 1,
    },
  ];

  // Failed transaction details matching reference images
  const failedTransactions = [
    {
      tid: 'TXN-001',
      receivedOn: '01 Nov 2025 08:22:34 AM',
      sessionStart: 'RFID',
      ocppStopError: 'EVCommunication Error',
      statusNotification: 'Finishing',
      statusNotificationError: 'ConnectorLock Failure',
      statusNotificationInfo: 'Communication Timeout',
      vendorErrorCode: 'Comm_Fail',
    },
    {
      tid: 'TXN-009',
      receivedOn: '01 Nov 2025 10:22:34 AM',
      sessionStart: 'RFID',
      ocppStopError: 'EVCommunication Error',
      statusNotification: 'Finishing',
      statusNotificationError: 'ConnectorLock Failure',
      statusNotificationInfo: 'Communication Timeout',
      vendorErrorCode: 'Comm_Fail',
    },
    {
      tid: 'TXN-014',
      receivedOn: '03 Nov 2025 09:22:34 PM',
      sessionStart: 'Remote Start',
      ocppStopError: 'OtherError',
      statusNotification: 'Unavailable',
      statusNotificationError: 'PowerLoss',
      statusNotificationInfo: 'EV Disconnected',
      vendorErrorCode: '00002',
    },
    {
      tid: 'TXN-078',
      receivedOn: '04 Nov 2025 08:52:24 AM',
      sessionStart: 'Auto Charge',
      ocppStopError: '10001',
      statusNotification: 'Finishing',
      statusNotificationError: 'OverCurrent',
      statusNotificationInfo: 'Charging gun failure',
      vendorErrorCode: '40098',
    },
  ];

  // Calculate average uptime
  const averageUptime = dailyUptime.reduce((sum, day) => sum + day.uptime, 0) / dailyUptime.length;

  return {
    serialNumber,
    dateRange: {
      start: start.format('DD MMM YYYY'),
      end: end.format('DD MMM YYYY'),
    },
    make: 'ABB',
    model: 'Terra AC',
    cpid: '10005',
    station: 'Station A',
    capacity: '50 kW',
    averageUptime: parseFloat(averageUptime.toFixed(2)),
    peakPowerDelivered: 73,
    maxPeakPower: 50, // Maximum peak power capacity in kW
    sessions: {
      total: totalSessions,
      positive: totalPositive,
      negative: totalNegative,
      byType: {
        remoteStart: {
          positive: remoteStartPositive,
          negative: remoteStartNegative,
          total: remoteStartPositive + remoteStartNegative,
        },
        autoChargeRfid: {
          positive: autoChargeRfidPositive,
          negative: autoChargeRfidNegative,
          total: autoChargeRfidPositive + autoChargeRfidNegative,
        },
      },
    },
    dailyUptime,
    dailySessions,
    errorSummary,
    failedTransactions,
  };
};

