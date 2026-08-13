import React, { useState, useEffect, useRef } from 'react';
import { Input, Button, Typography, Checkbox, Card } from 'antd';
import { FontAwesomeIcon } from '@fortawesome/react-fontawesome';
import { faSearch, faFilter, faXmark } from '@fortawesome/free-solid-svg-icons';

const { Text } = Typography;

export interface FilterState {
  keyword: string;
  stage: string[];
  assignee: string[];
  priority: string[];
  status: string[];
}

interface FilterModalProps {
  visible: boolean;
  onClose: () => void;
  filters: FilterState;
  onFiltersChange: (filters: FilterState) => void;
  assignees: string[];
  stages: string[];
  statuses: string[];
}

const FilterModal: React.FC<FilterModalProps> = ({
  visible,
  onClose,
  filters,
  onFiltersChange,
  assignees,
  stages,
  statuses
}) => {
  const [localFilters, setLocalFilters] = useState<FilterState>(filters);
  const dropdownRef = useRef<HTMLDivElement>(null);

  // Sync localFilters when parent filters change
  useEffect(() => {
    setLocalFilters(filters);
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [filters.keyword, filters.stage, filters.assignee, filters.priority, filters.status]);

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

  const handleStageChange = (value: string[]) => {
    const newFilters = { ...localFilters, stage: value };
    setLocalFilters(newFilters);
    onFiltersChange(newFilters);
  };

  const handleAssigneeChange = (value: string[]) => {
    const newFilters = { ...localFilters, assignee: value };
    setLocalFilters(newFilters);
    onFiltersChange(newFilters);
  };

  const handlePriorityChange = (value: string[]) => {
    const newFilters = { ...localFilters, priority: value };
    setLocalFilters(newFilters);
    onFiltersChange(newFilters);
  };

  const handleStatusChange = (value: string[]) => {
    const newFilters = { ...localFilters, status: value };
    setLocalFilters(newFilters);
    onFiltersChange(newFilters);
  };

  const clearAllFilters = () => {
    const clearedFilters: FilterState = {
      keyword: '',
      stage: [],
      assignee: [],
      priority: [],
      status: []
    };
    setLocalFilters(clearedFilters);
    onFiltersChange(clearedFilters);
  };

  const stageOptions = [
    ...stages.map(stage => ({
      value: stage,
      label: stage === 'unassigned' ? 'Unassigned' :
                             stage === 'accepted' ? 'Assigned' :
             stage === 'working' ? 'Working' :
             stage === 'under-review' ? 'Under Review' :
             stage === 'completed' ? 'Completed' :
             stage === 'executive-project' ? 'Executive Project' :
             stage === 'permitting' ? 'Permitting' :
             stage === 'installation-planning' ? 'Installation Planning' :
             stage === 'in-installation' ? 'In Installation' :
             stage === 'operational' ? 'Operational' :
             stage
    }))
  ];

  const assigneeOptions = [
    ...assignees.map(assignee => ({
      value: assignee,
      label: assignee
    }))
  ];

  const priorityOptions = [
    { value: 'low', label: 'Low' },
    { value: 'medium', label: 'Medium' },
    { value: 'high', label: 'High' },
    { value: 'urgent', label: 'Urgent' }
  ];

  const statusOptions = [
    ...statuses.map(status => ({
      value: status,
      label: status === 'unassigned' ? 'Unassigned' :
                             status === 'accepted' ? 'Assigned' :
             status === 'working' ? 'Working' :
             status === 'under-review' ? 'Under Review' :
             status === 'completed' ? 'Completed' :
             status
    }))
  ];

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
        {/* Sticky Header and Search Container */}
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
              <Text strong style={{ fontSize: '14px', color: '#172b4d', textTransform: 'uppercase' }}>Filter Tasks</Text>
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
              placeholder="Search tasks by title or description..."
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
          maxHeight: 'calc(75vh - 140px)'
        }}>
           {/* Stage Filter */}
           <div>
             <Text strong style={{ display: 'block', marginBottom: '8px', fontSize: '13px', color: '#172b4d', textTransform: 'uppercase' }}>
               Stage
             </Text>
             <div style={{ display: 'flex', flexDirection: 'column', gap: '4px' }}>
               {stageOptions.map(option => (
                 <Checkbox
                   key={option.value}
                   checked={localFilters.stage.includes(option.value)}
                   onChange={(e) => {
                     if (e.target.checked) {
                       handleStageChange([...localFilters.stage, option.value]);
                     } else {
                       handleStageChange(localFilters.stage.filter(s => s !== option.value));
                     }
                   }}
                   style={{ fontSize: '12px', color: '#6b778c' }}
                 >
                   {option.label}
                 </Checkbox>
               ))}
             </div>
           </div>

           {/* Assignee Filter */}
           <div>
             <Text strong style={{ display: 'block', marginBottom: '8px', fontSize: '13px', color: '#172b4d', textTransform: 'uppercase' }}>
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

           {/* Priority Filter */}
           <div>
             <Text strong style={{ display: 'block', marginBottom: '8px', fontSize: '13px', color: '#172b4d', textTransform: 'uppercase' }}>
               Priority
             </Text>
             <div style={{ display: 'flex', flexDirection: 'column', gap: '4px' }}>
               {priorityOptions.map(option => (
                 <Checkbox
                   key={option.value}
                   checked={localFilters.priority.includes(option.value)}
                   onChange={(e) => {
                     if (e.target.checked) {
                       handlePriorityChange([...localFilters.priority, option.value]);
                     } else {
                       handlePriorityChange(localFilters.priority.filter(p => p !== option.value));
                     }
                   }}
                   style={{ fontSize: '12px', color: '#6b778c' }}
                 >
                   {option.label}
                 </Checkbox>
               ))}
             </div>
           </div>

           {/* Status Filter */}
           <div>
             <Text strong style={{ display: 'block', marginBottom: '8px', fontSize: '13px', color: '#172b4d', textTransform: 'uppercase' }}>
               Status
             </Text>
             <div style={{ display: 'flex', flexDirection: 'column', gap: '4px' }}>
               {statusOptions.map(option => (
                 <Checkbox
                   key={option.value}
                   checked={localFilters.status.includes(option.value)}
                   onChange={(e) => {
                     if (e.target.checked) {
                       handleStatusChange([...localFilters.status, option.value]);
                     } else {
                       handleStatusChange(localFilters.status.filter(s => s !== option.value));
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
         {(localFilters.stage.length > 0 || localFilters.assignee.length > 0 || localFilters.priority.length > 0 || localFilters.status.length > 0) && (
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
                 localFilters.stage.length > 0 && `${localFilters.stage.length} stage(s)`,
                 localFilters.assignee.length > 0 && `${localFilters.assignee.length} assignee(s)`,
                 localFilters.priority.length > 0 && `${localFilters.priority.length} priority(ies)`,
                 localFilters.status.length > 0 && `${localFilters.status.length} status(es)`
               ].filter(Boolean).join(', ')}
             </Text>
           </div>
         )}
       </Card>
    </div>
  );
};

export default FilterModal;
