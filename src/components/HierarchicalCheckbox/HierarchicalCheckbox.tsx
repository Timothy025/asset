import React, { useState, useMemo } from 'react';
import { Checkbox, Input, Typography } from 'antd';
import { FontAwesomeIcon } from '@fortawesome/react-fontawesome';
import { faSearch } from '@fortawesome/free-solid-svg-icons';
import './HierarchicalCheckbox.css';

const { Text } = Typography;

export interface HierarchyNode {
  id: string;
  label: string;
  children?: HierarchyNode[];
  parentId?: string;
}

export interface HierarchicalCheckboxProps {
  data: HierarchyNode[];
  selectedItems: string[];
  onSelectionChange: (selectedItems: string[]) => void;
  searchable?: boolean;
  placeholder?: string;
  className?: string;
}

interface CheckboxState {
  checked: boolean;
  indeterminate: boolean;
}

const HierarchicalCheckbox: React.FC<HierarchicalCheckboxProps> = ({
  data,
  selectedItems,
  onSelectionChange,
  searchable = true,
  placeholder = "Search locations...",
  className = ""
}) => {
  const [searchValue, setSearchValue] = useState('');
  const [expandedNodes, setExpandedNodes] = useState<Set<string>>(new Set());

  // Flatten the hierarchy for easier processing
  const flattenedData = useMemo(() => {
    const flatten = (nodes: HierarchyNode[], parentId?: string): HierarchyNode[] => {
      return nodes.reduce((acc, node) => {
        const nodeWithParent = { ...node, parentId };
        acc.push(nodeWithParent);
        if (node.children) {
          acc.push(...flatten(node.children, node.id));
        }
        return acc;
      }, [] as HierarchyNode[]);
    };
    return flatten(data);
  }, [data]);

  // Create a map for quick lookup
  const nodeMap = useMemo(() => {
    const map = new Map<string, HierarchyNode>();
    flattenedData.forEach(node => {
      map.set(node.id, node);
    });
    return map;
  }, [flattenedData]);

  // Get children of a node
  const getChildren = (nodeId: string): HierarchyNode[] => {
    return flattenedData.filter(node => node.parentId === nodeId);
  };

  // Get all descendants of a node
  const getAllDescendants = (nodeId: string): string[] => {
    const children = getChildren(nodeId);
    let descendants: string[] = [];
    
    children.forEach(child => {
      descendants.push(child.id);
      descendants.push(...getAllDescendants(child.id));
    });
    
    return descendants;
  };

  // Get all ancestors of a node (unused - kept for potential future use)
  // const getAllAncestors = (nodeId: string): string[] => {
  //   const node = nodeMap.get(nodeId);
  //   if (!node || !node.parentId) return [];
  //   
  //   const ancestors = [node.parentId];
  //   ancestors.push(...getAllAncestors(node.parentId));
  //   return ancestors;
  // };

  // Calculate checkbox state for a node
  const getCheckboxState = (nodeId: string): CheckboxState => {
    const isSelected = selectedItems.includes(nodeId);
    const children = getChildren(nodeId);
    
    if (children.length === 0) {
      // Leaf node
      return {
        checked: isSelected,
        indeterminate: false
      };
    }

    // Parent node - check children states
    const childStates = children.map(child => getCheckboxState(child.id));
    const allChildrenChecked = childStates.every(state => state.checked);
    const someChildrenChecked = childStates.some(state => state.checked || state.indeterminate);

    if (allChildrenChecked) {
      return {
        checked: true,
        indeterminate: false
      };
    } else if (someChildrenChecked) {
      return {
        checked: false,
        indeterminate: true
      };
    } else {
      return {
        checked: false,
        indeterminate: false
      };
    }
  };

  // Handle checkbox change
  const handleCheckboxChange = (nodeId: string, checked: boolean, event?: any) => {
    // Prevent form submission
    if (event) {
      event.preventDefault();
      event.stopPropagation();
    }

    const node = nodeMap.get(nodeId);
    if (!node) return;

    let newSelectedItems = [...selectedItems];

    if (checked) {
      // Add this node and all its descendants
      const descendants = getAllDescendants(nodeId);
      const itemsToAdd = [nodeId, ...descendants].filter(id => !newSelectedItems.includes(id));
      newSelectedItems.push(...itemsToAdd);
    } else {
      // Remove this node and all its descendants
      const descendants = getAllDescendants(nodeId);
      const itemsToRemove = [nodeId, ...descendants];
      newSelectedItems = newSelectedItems.filter(id => !itemsToRemove.includes(id));
    }

    onSelectionChange(newSelectedItems);
  };

  // Handle parent selection when all children are selected (unused - kept for potential future use)
  // const handleParentSelection = (nodeId: string) => {
  //   const children = getChildren(nodeId);
  //   const allChildrenSelected = children.every(child => selectedItems.includes(child.id));
  //   
  //   if (allChildrenSelected) {
  //     // If all children are selected, select the parent and deselect children
  //     const descendants = getAllDescendants(nodeId);
  //     const newSelectedItems = selectedItems.filter(id => !descendants.includes(id));
  //     newSelectedItems.push(nodeId);
  //     onSelectionChange(newSelectedItems);
  //   } else {
  //     // Otherwise, select all children
  //     const descendants = getAllDescendants(nodeId);
  //     const itemsToAdd = descendants.filter(id => !selectedItems.includes(id));
  //     onSelectionChange([...selectedItems, ...itemsToAdd]);
  //   }
  // };

  // Filter data based on search
  const filteredData = useMemo(() => {
    if (!searchValue.trim()) return data;
    
    const filterNodes = (nodes: HierarchyNode[]): HierarchyNode[] => {
      return nodes.reduce((acc, node) => {
        const matchesSearch = node.label.toLowerCase().includes(searchValue.toLowerCase());
        const children = node.children ? filterNodes(node.children) : [];
        const hasMatchingChildren = children.length > 0;
        
        if (matchesSearch || hasMatchingChildren) {
          acc.push({
            ...node,
            children: hasMatchingChildren ? children : node.children
          });
        }
        
        return acc;
      }, [] as HierarchyNode[]);
    };
    
    return filterNodes(data);
  }, [data, searchValue]);

  // Render a single node
  const renderNode = (node: HierarchyNode, level: number = 0) => {
    const children = getChildren(node.id);
    const hasChildren = children.length > 0;
    const isExpanded = expandedNodes.has(node.id);
    const checkboxState = getCheckboxState(node.id);

    return (
      <div key={node.id} className="hierarchy-node">
        <div 
          className="hierarchy-item"
          style={{ paddingLeft: `${level * 20}px` }}
          onClick={(e) => {
            e.preventDefault();
            e.stopPropagation();
          }}
        >
          <div className="hierarchy-item-content">
            {hasChildren && (
              <button
                type="button"
                className="expand-button"
                onClick={(e) => {
                  e.preventDefault();
                  e.stopPropagation();
                  const newExpanded = new Set(expandedNodes);
                  if (isExpanded) {
                    newExpanded.delete(node.id);
                  } else {
                    newExpanded.add(node.id);
                  }
                  setExpandedNodes(newExpanded);
                }}
              >
                {isExpanded ? '▼' : '▶'}
              </button>
            )}
            
            <Checkbox
              checked={checkboxState.checked}
              indeterminate={checkboxState.indeterminate}
              onChange={(e) => {
                e.preventDefault();
                e.stopPropagation();
                handleCheckboxChange(node.id, e.target.checked, e);
              }}
              onClick={(e) => {
                e.preventDefault();
                e.stopPropagation();
              }}
              className="hierarchy-checkbox"
            />
            
            <span className="hierarchy-label">{node.label}</span>
          </div>
        </div>
        
        {hasChildren && isExpanded && (
          <div className="hierarchy-children">
            {children.map(child => renderNode(child, level + 1))}
          </div>
        )}
      </div>
    );
  };

  return (
    <div 
      className={`hierarchical-checkbox ${className}`}
      onClick={(e) => e.stopPropagation()}
      onKeyDown={(e) => e.stopPropagation()}
    >
      {searchable && (
        <div className="hierarchy-search">
          <Input
            placeholder={placeholder}
            prefix={<FontAwesomeIcon icon={faSearch} />}
            value={searchValue}
            onChange={(e) => setSearchValue(e.target.value)}
            allowClear
          />
        </div>
      )}
      
      <div className="hierarchy-tree">
        {filteredData.map(node => renderNode(node))}
      </div>
      
      {selectedItems.length > 0 && (
        <div className="selection-summary">
          <Text type="secondary">
            {selectedItems.length} item{selectedItems.length !== 1 ? 's' : ''} selected
          </Text>
        </div>
      )}
    </div>
  );
};

export default HierarchicalCheckbox;
