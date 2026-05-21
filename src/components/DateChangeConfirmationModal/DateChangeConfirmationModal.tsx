import React from 'react';
import { Modal, Typography, Table, Alert } from 'antd';
import dayjs from 'dayjs';
import type { DependencyImpact, ProjectDateImpact } from '../../utils/dependencyUtils';
import { colors } from '../../styles/theme';

const { Text } = Typography;

interface DateChangeConfirmationModalProps {
    visible: boolean;
    onConfirm: () => void;
    onCancel: () => void;
    checklistTitle: string;
    newStartDate: string;
    newEndDate: string;
    dependencyImpacts: DependencyImpact[];
    projectDateImpact?: ProjectDateImpact;
}

const DateChangeConfirmationModal: React.FC<DateChangeConfirmationModalProps> = ({
    visible,
    onConfirm,
    onCancel,
    dependencyImpacts,
    projectDateImpact
}) => {
    const formatDate = (dateString: string) => {
        return dayjs(dateString).format('D MMM YYYY');
    };

    const hasDependencyImpacts = dependencyImpacts.length > 0;
    const hasProjectImpact = projectDateImpact?.isAffected;

    // Columns for dependency impacts table
    const columns = [
        {
            title: 'Checklist',
            dataIndex: 'checklistTitle',
            key: 'checklistTitle',
            width: '34%',
            render: (text: string) => <Text strong>{text}</Text>
        },
        {
            title: 'Current Dependent Dates',
            key: 'currentDates',
            width: '33%',
            render: (_: any, record: DependencyImpact) => (
                <Text type="secondary" style={{ fontSize: 12 }}>
                    {formatDate(record.currentStartDate)} - {formatDate(record.currentEndDate)}
                </Text>
            )
        },
        {
            title: 'Revised Dependent Dates',
            key: 'revisedDates',
            width: '33%',
            render: (_: any, record: DependencyImpact) => (
                <Text style={{ fontSize: 12, color: colors.primary.main, fontWeight: 500 }}>
                    {formatDate(record.revisedStartDate)} - {formatDate(record.revisedEndDate)}
                </Text>
            )
        }
    ];

    return (
        <Modal
            title="Checklist Timeline Impact"
            open={visible}
            onOk={onConfirm}
            onCancel={onCancel}
            width={800}
            okText="Yes"
            cancelText="No"
            okButtonProps={{
                style: {
                    backgroundColor: colors.primary.main,
                    borderColor: colors.primary.main
                }
            }}
            cancelButtonProps={{
                style: {
                    borderRadius: 4
                }
            }}
        >
            <Alert
                type="warning"
                showIcon
                style={{ marginBottom: 16 }}
                message="The updated checklist timeline impacts the overall project schedule. Do you want to proceed with the updates?"
            />

            {hasProjectImpact && projectDateImpact && (
                <div style={{ marginBottom: hasDependencyImpacts ? 16 : 0 }}>
                    <Text strong style={{ display: 'block', marginBottom: 8 }}>
                        Project End Date Impact
                    </Text>
                    <div style={{
                        padding: 12,
                        background: colors.semantic.warning.light,
                        border: `1px solid ${colors.semantic.warning.main}`,
                        borderRadius: 6
                    }}>
                        <div style={{ display: 'flex', justifyContent: 'space-between', marginBottom: 6 }}>
                            <Text>Current Project End Date</Text>
                            <Text strong>{formatDate(projectDateImpact.currentEndDate)}</Text>
                        </div>
                        <div style={{ display: 'flex', justifyContent: 'space-between' }}>
                            <Text>Revised Project End Date</Text>
                            <Text strong style={{ color: colors.semantic.warning.main }}>{formatDate(projectDateImpact.revisedEndDate)}</Text>
                        </div>
                    </div>
                </div>
            )}

            {hasDependencyImpacts && (
                <div>
                    <Text strong style={{ display: 'block', marginBottom: 8 }}>
                        Dependent Checklists Affected
                    </Text>
                    <Table
                        columns={columns}
                        dataSource={dependencyImpacts}
                        rowKey="checklistId"
                        pagination={false}
                        size="small"
                        bordered
                        scroll={{ y: 300 }}
                    />
                </div>
            )}
        </Modal>
    );
};

export default DateChangeConfirmationModal;
