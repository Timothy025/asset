import React, { useState } from 'react';
import { Card, Typography, Button, Space } from 'antd';
import HierarchicalCheckbox, { HierarchyNode } from './HierarchicalCheckbox';

const { Title, Text } = Typography;

const HierarchicalCheckboxDemo: React.FC = () => {
  const [selectedItems, setSelectedItems] = useState<string[]>([]);

  // Demo hierarchy data
  const demoData: HierarchyNode[] = [
    {
      id: 'india',
      label: 'India',
      children: [
        {
          id: 'south-india',
          label: 'South India',
          children: [
            {
              id: 'tamil-nadu',
              label: 'Tamil Nadu',
              children: [
                {
                  id: 'coimbatore-stations',
                  label: 'Coimbatore Stations',
                  children: [
                    {
                      id: 'psg-college',
                      label: 'PSG College of Technology',
                      children: [
                        { id: 'cp001', label: 'CP001' },
                        { id: 'cp002', label: 'CP002' }
                      ]
                    },
                    {
                      id: 'coimbatore-airport',
                      label: 'Coimbatore Airport',
                      children: [
                        { id: 'cp003', label: 'CP003' },
                        { id: 'cp007', label: 'CP007' }
                      ]
                    }
                  ]
                },
                {
                  id: 'kmch-station',
                  label: 'KMCH',
                  children: [
                    { id: 'cp008', label: 'CP008' }
                  ]
                }
              ]
            },
            {
              id: 'kerala',
              label: 'Kerala',
              children: [
                {
                  id: 'kollam-station',
                  label: 'Kollam Station',
                  children: [
                    { id: 'cs001', label: 'CS001' },
                    { id: 'cs002', label: 'CS002' }
                  ]
                }
              ]
            }
          ]
        },
        {
          id: 'north-india',
          label: 'North India',
          children: [
            {
              id: 'delhi',
              label: 'Delhi',
              children: [
                {
                  id: 'delhi-stations',
                  label: 'Delhi Stations',
                  children: [
                    { id: 'station-d1', label: 'Delhi Station 1' },
                    { id: 'station-d2', label: 'Delhi Station 2' }
                  ]
                }
              ]
            }
          ]
        }
      ]
    }
  ];

  const handleSelectionChange = (items: string[]) => {
    setSelectedItems(items);
    console.log('Selected items:', items);
  };

  const clearSelection = () => {
    setSelectedItems([]);
  };

  const selectAll = () => {
    // Get all node IDs from the hierarchy
    const getAllIds = (nodes: HierarchyNode[]): string[] => {
      return nodes.reduce((acc, node) => {
        acc.push(node.id);
        if (node.children) {
          acc.push(...getAllIds(node.children));
        }
        return acc;
      }, [] as string[]);
    };
    
    setSelectedItems(getAllIds(demoData));
  };

  return (
    <div style={{ padding: '20px', maxWidth: '800px', margin: '0 auto' }}>
      <Title level={2}>Hierarchical Checkbox Demo</Title>
      <Text type="secondary">
        This demo shows the hierarchical checkbox selection with partial selection states.
        Notice how parent nodes show partial selection (indeterminate state) when only some children are selected.
      </Text>
      
      <Card style={{ marginTop: '20px' }}>
        <Space style={{ marginBottom: '16px' }}>
          <Button onClick={selectAll}>Select All</Button>
          <Button onClick={clearSelection}>Clear All</Button>
        </Space>
        
        <HierarchicalCheckbox
          data={demoData}
          selectedItems={selectedItems}
          onSelectionChange={handleSelectionChange}
          searchable={true}
          placeholder="Search locations..."
        />
        
        <div style={{ marginTop: '16px', padding: '12px', background: '#f5f5f5', borderRadius: '4px' }}>
          <Text strong>Selected Items ({selectedItems.length}):</Text>
          <div style={{ marginTop: '8px' }}>
            {selectedItems.length > 0 ? (
              selectedItems.map(item => (
                <span key={item} style={{ 
                  display: 'inline-block', 
                  margin: '2px 4px 2px 0', 
                  padding: '2px 6px', 
                  background: '#E23151', 
                  color: 'white', 
                  borderRadius: '3px',
                  fontSize: '12px'
                }}>
                  {item}
                </span>
              ))
            ) : (
              <Text type="secondary">No items selected</Text>
            )}
          </div>
        </div>
      </Card>
    </div>
  );
};

export default HierarchicalCheckboxDemo;


