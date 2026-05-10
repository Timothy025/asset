import React from 'react';
import { Input } from 'antd';
import { FontAwesomeIcon } from '@fortawesome/react-fontawesome';
import { faSearch } from '@fortawesome/free-solid-svg-icons';

import { t } from '../../utils/i18n';

interface CommonSearchInputProps {
  placeholder?: string;
  value: string;
  onChange: (value: string) => void;
  style?: React.CSSProperties;
  maxWidth?: number | string;
  minWidth?: number | string;
}

const CommonSearchInput: React.FC<CommonSearchInputProps> = ({
  placeholder,
  value,
  onChange,
  style,
  maxWidth = 450,
  minWidth = 200,
}) => {
  return (
    <Input
      placeholder={placeholder || t('Search...')}
      value={value}
      onChange={(e) => onChange(e.target.value)}
      style={{
        width: '100%',
        maxWidth: maxWidth,
        minWidth: minWidth,
        borderRadius: '8px',
        border: '1px solid #d9d9d9',
        height: '36px',
        ...style,
      }}
      size="middle"
      allowClear
      suffix={<FontAwesomeIcon icon={faSearch} style={{ color: '#8c8c8c' }} />}
    />
  );
};

export default CommonSearchInput;
