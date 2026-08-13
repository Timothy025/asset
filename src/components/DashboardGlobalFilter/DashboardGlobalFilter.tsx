import React, { useState, useEffect, useRef } from 'react';
import { Input, Button, Typography, Checkbox, Card, DatePicker, Select } from 'antd';
import { FontAwesomeIcon } from '@fortawesome/react-fontawesome';
import { faSearch, faFilter, faXmark, faCalendar, faUser, faBolt } from '@fortawesome/free-solid-svg-icons';
import dayjs from 'dayjs';
import { colors } from '../../styles/theme';
import './DashboardGlobalFilter.css';

const { Text } = Typography;
const { RangePicker } = DatePicker;
const { Option } = Select;

export interface DashboardFilterState {
  dateRange: [any, any] | null;
  assignee: string[];
  chargerType: string[];
  keyword: string;
}

interface DashboardGlobalFilterProps {
  visible: boolean;
  onClose: () => void;
  filters: DashboardFilterState;
  onFiltersChange: (filters: DashboardFilterState) => void;
  onApplyFilters: () => void;
  onClearFilters: () => void;
  assignees: string[];
  chargerTypes: string[];
}

const DashboardGlobalFilter: React.FC<DashboardGlobalFilterProps> = ({
  visible,
  onClose,
  filters,
  onFiltersChange,
  onApplyFilters,
  onClearFilters,
  assignees,
  chargerTypes
}) => {
  const [localFilters, setLocalFilters] = useState<DashboardFilterState>(filters);
  const dropdownRef = useRef<HTMLDivElement>(null);

  // Sync localFilters when parent filters change
  useEffect(() => {
    setLocalFilters(filters);
  }, [filters.dateRange, filters.assignee, filters.chargerType, filters.keyword]);

  // Handle click outside to close dropdown
  useEffect(() => {
    const handleClickOutside = (event: MouseEvent) => {
      if (dropdownRef.current && !dropdownRef.current.contains(event.target as Node)) {
        onClose();
      }
    };

    if (visible) {
      document.addEventListener('mousedown', handleClickOutside);
    }

    return () => {
      document.removeEventListener('mousedown', handleClickOutside);
    };
  }, [visible, onClose]);

  const handleKeywordChange = (value: string) => {
    const newFilters = { ...localFilters, keyword: value };
    setLocalFilters(newFilters);
    onFiltersChange(newFilters);
  };

  const handleDateRangeChange = (dates: [any, any] | null) => {
    const newFilters = { ...localFilters, dateRange: dates };
    setLocalFilters(newFilters);
    onFiltersChange(newFilters);
  };

  const handleAssigneeChange = (value: string[]) => {
    const newFilters = { ...localFilters, assignee: value };
    setLocalFilters(newFilters);
    onFiltersChange(newFilters);
  };

  const handleChargerTypeChange = (value: string[]) => {
    const newFilters = { ...localFilters, chargerType: value };
    setLocalFilters(newFilters);
    onFiltersChange(newFilters);
  };

  const clearAllFilters = () => {
    const clearedFilters: DashboardFilterState = {
      dateRange: null,
      assignee: [],
      chargerType: [],
      keyword: ''
    };
    setLocalFilters(clearedFilters);
    onFiltersChange(clearedFilters);
    onClearFilters();
  };

  const applyFilters = () => {
    onApplyFilters();
    onClose();
  };

  const assigneeOptions = assignees.map(assignee => ({
    value: assignee,
    label: assignee
  }));

  const chargerTypeOptions = chargerTypes.map(type => ({
    value: type,
    label: type
  }));

  if (!visible) return null;

  return (
    <div
      ref={dropdownRef}
      style={{
        position: 'fixed',
        top: '162px',
        right: '320px',
        zIndex: 999999,
        backgroundColor: 'white',
        border: '1px solid #e1e5e9',
        borderRadius: '8px',
        boxShadow: '0 8px 24px rgba(0, 0, 0, 0.12)',
        width: '420px',
        maxHeight: '75vh',
        display: 'flex',
        flexDirection: 'column'
      }}
    >
      <Card
        size="small"
        style={{
          border: 'none',
          borderRadius: '8px',
          boxShadow: 'none',
          height: '100%',
          display: 'flex',
          flexDirection: 'column'
        }}
        styles={{ body: {
          padding: '16px',
          height: '100%',
          display: 'flex',
          flexDirection: 'column'
        } }}
      >
        {/* Sticky Header */}
        <div style={{
          position: 'sticky',
          top: 0,
          backgroundColor: 'white',
          zIndex: 10,
          paddingBottom: '12px',
          borderBottom: '1px solid #f0f0f0',
          marginBottom: '12px'
        }}>
          {/* Header */}
          <div style={{
            display: 'flex',
            alignItems: 'center',
            justifyContent: 'space-between',
            marginBottom: '16px'
          }}>
            <div style={{ display: 'flex', alignItems: 'center', gap: '8px' }}>
              <FontAwesomeIcon icon={faFilter} style={{ color: '#1890ff', fontSize: '16px' }} />
              <Text strong style={{ fontSize: '14px', color: '#172b4d', textTransform: 'uppercase' }}>Global Filter</Text>
            </div>
            <Button
              type="text"
              size="small"
              icon={<FontAwesomeIcon icon={faXmark} />}
              onClick={clearAllFilters}
              style={{
                color: '#6b778c',
                fontSize: '12px',
                height: '24px',
                padding: '0 8px'
              }}
            >
              Clear All
            </Button>
          </div>

          {/* Search Section */}
          <div>
            <Text strong style={{ display: 'block', marginBottom: '8px', fontSize: '13px', color: '#172b4d', textTransform: 'uppercase' }}>
              Search
            </Text>
            <Input
              placeholder="Search dashboard data..."
              value={localFilters.keyword}
              onChange={(e) => handleKeywordChange(e.target.value)}
              prefix={<FontAwesomeIcon icon={faSearch} style={{ color: '#8c8c8c' }} />}
              style={{
                borderRadius: '6px',
                border: '1px solid #e1e5e9'
              }}
            />
          </div>
        </div>

        {/* Scrollable Filters Section */}
        <div style={{ 
          display: 'flex', 
          flexDirection: 'column', 
          gap: '16px',
          flex: 1,
          overflowY: 'auto',
          paddingRight: '4px',
          maxHeight: 'calc(75vh - 200px)'
        }}>
          {/* Date Range Filter */}
          <div>
            <Text strong style={{ display: 'block', marginBottom: '8px', fontSize: '13px', color: '#172b4d', textTransform: 'uppercase' }}>
              <FontAwesomeIcon icon={faCalendar} style={{ marginRight: '4px' }} />
              Date Range
            </Text>
            <RangePicker
              value={localFilters.dateRange}
              onChange={handleDateRangeChange}
              style={{ width: '100%' }}
              placeholder={['Start Date', 'End Date']}
            />
          </div>

          {/* Assignee Filter */}
          <div>
            <Text strong style={{ display: 'block', marginBottom: '8px', fontSize: '13px', color: '#172b4d', textTransform: 'uppercase' }}>
              <FontAwesomeIcon icon={faUser} style={{ marginRight: '4px' }} />
              Assignee
            </Text>
            <div style={{ display: 'flex', flexDirection: 'column', gap: '4px' }}>
              {assigneeOptions.map(option => (
                <Checkbox
                  key={option.value}
                  checked={localFilters.assignee.includes(option.value)}
                  onChange={(e) => {
                    if (e.target.checked) {
                      handleAssigneeChange([...localFilters.assignee, option.value]);
                    } else {
                      handleAssigneeChange(localFilters.assignee.filter(a => a !== option.value));
                    }
                  }}
                  style={{ fontSize: '12px', color: '#6b778c' }}
                >
                  {option.label}
                </Checkbox>
              ))}
            </div>
          </div>

          {/* Charger Type Filter */}
          <div>
            <Text strong style={{ display: 'block', marginBottom: '8px', fontSize: '13px', color: '#172b4d', textTransform: 'uppercase' }}>
              <FontAwesomeIcon icon={faBolt} style={{ marginRight: '4px' }} />
              Charger Type
            </Text>
            <div style={{ display: 'flex', flexDirection: 'column', gap: '4px' }}>
              {chargerTypeOptions.map(option => (
                <Checkbox
                  key={option.value}
                  checked={localFilters.chargerType.includes(option.value)}
                  onChange={(e) => {
                    if (e.target.checked) {
                      handleChargerTypeChange([...localFilters.chargerType, option.value]);
                    } else {
                      handleChargerTypeChange(localFilters.chargerType.filter(t => t !== option.value));
                    }
                  }}
                  style={{ fontSize: '12px', color: '#6b778c' }}
                >
                  {option.label}
                </Checkbox>
              ))}
            </div>
          </div>
        </div>

        {/* Fixed Active Filters Summary */}
        {(localFilters.assignee.length > 0 || localFilters.chargerType.length > 0 || localFilters.dateRange || localFilters.keyword) && (
          <div style={{
            marginTop: '16px',
            padding: '8px 12px',
            backgroundColor: '#f6f8fa',
            borderRadius: '6px',
            border: '1px solid #e1e5e9',
            flexShrink: 0
          }}>
            <Text style={{ fontSize: '12px', color: '#6b778c', fontWeight: '500' }}>
              Active Filters: {[
                localFilters.dateRange && 'Date Range',
                localFilters.assignee.length > 0 && `${localFilters.assignee.length} assignee(s)`,
                localFilters.chargerType.length > 0 && `${localFilters.chargerType.length} charger type(s)`,
                localFilters.keyword && 'Search'
              ].filter(Boolean).join(', ')}
            </Text>
          </div>
        )}

        {/* Action Buttons */}
        <div style={{
          marginTop: '16px',
          display: 'flex',
          gap: '8px',
          flexShrink: 0
        }}>
          <Button
            type="primary"
            size="small"
            onClick={applyFilters}
            className="dashboard-filter-apply-btn"
            style={{
              flex: 1,
              height: '32px',
              fontSize: '12px',
              fontWeight: '500'
            }}
          >
            Apply Filters
          </Button>
          <Button
            size="small"
            onClick={onClose}
            style={{
              height: '32px',
              fontSize: '12px'
            }}
          >
            Cancel
          </Button>
        </div>
      </Card>
    </div>
  );
};

export default DashboardGlobalFilter;
