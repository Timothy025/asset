import React from 'react';
import { Tag } from 'antd';
import { 
  TbSquareRoundedNumber1Filled, 
  TbSquareRoundedNumber2Filled, 
  TbSquareRoundedNumber3Filled, 
  TbSquareRoundedNumber4Filled 
} from 'react-icons/tb';

interface PriorityDisplayProps {
  priority: string;
}

export const PriorityDisplay: React.FC<PriorityDisplayProps> = ({ priority }) => {
  const p = priority?.toLowerCase() || '';
  
  let Icon: any = TbSquareRoundedNumber4Filled;
  let color = 'default';
  let iconColor = '#8c8c8c';
  
  if (p === 'urgent' || p === 'critical') {
    Icon = TbSquareRoundedNumber1Filled;
    color = 'red';
    iconColor = '#cf1322';
  } else if (p === 'high') {
    Icon = TbSquareRoundedNumber2Filled;
    color = 'orange';
    iconColor = '#d46b08';
  } else if (p === 'medium') {
    Icon = TbSquareRoundedNumber3Filled;
    color = 'green';
    iconColor = '#389e0d';
  } else if (p === 'low') {
    Icon = TbSquareRoundedNumber4Filled;
    color = 'blue';
    iconColor = '#096dd9';
  }

  return (
    <Tag color={color} style={{ display: 'inline-flex', alignItems: 'center', gap: '4px', padding: '0 8px', borderRadius: '4px' }}>
      <Icon style={{ color: iconColor, fontSize: '16px' }} />
      <span style={{ textTransform: 'capitalize' }}>{priority}</span>
    </Tag>
  );
};

export default PriorityDisplay;
