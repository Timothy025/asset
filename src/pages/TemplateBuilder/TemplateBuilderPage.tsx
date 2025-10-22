import React, { useState, useEffect } from 'react'
import { useNavigate, useLocation } from 'react-router-dom'
import { 
  Breadcrumb, 
  Button, 
  Input, 
  Select, 
  message, 
  Card,
  Space,
  Typography,
  Tag,
  Divider,
  Collapse,
  Form,
  InputNumber,
  Switch,
  Popconfirm,
  Tooltip
} from 'antd'
import {
  HomeOutlined,
  PlusOutlined,
  DeleteOutlined,
  EditOutlined,
  SaveOutlined,
  ArrowLeftOutlined
} from '@ant-design/icons'
import './TemplateBuilderPage.css'

const { Title, Text } = Typography
const { Panel } = Collapse
const { TextArea } = Input

interface ChecklistItem {
  id: string
  title: string
  description: string
  dataType: 'text' | 'multiple_choice' | 'image' | 'number' | 'date' | 'checkbox'
  required: boolean
  options?: string[]
}

interface ChecklistGroup {
  id: string
  title: string
  stage: string
  items: ChecklistItem[]
}

interface TemplateData {
  templateId: string
  templateTitle: string
  templateType: 'Installation' | 'Service' | 'Preventive'
  checklistGroups: ChecklistGroup[]
}

const TemplateBuilderPage: React.FC = () => {
  const navigate = useNavigate()
  const location = useLocation()
  
  // Get template data from navigation state or use default
  const initialTemplateData: TemplateData = location.state?.templateData || {
    templateId: 'TMP001',
    templateTitle: 'New Template',
    templateType: 'Installation',
    checklistGroups: []
  }

  const [templateData, setTemplateData] = useState<TemplateData>(initialTemplateData)
  const [isEditingTitle, setIsEditingTitle] = useState(false)
  const [tempTitle, setTempTitle] = useState(templateData.templateTitle)
  const [checklistGroups, setChecklistGroups] = useState<ChecklistGroup[]>(templateData.checklistGroups)
  const [isAddingGroup, setIsAddingGroup] = useState(false)
  const [newGroupTitle, setNewGroupTitle] = useState('')
  const [newGroupStage, setNewGroupStage] = useState('')

  // Auto-save functionality
  useEffect(() => {
    const autoSave = () => {
      setTemplateData(prev => ({
        ...prev,
        templateTitle: tempTitle,
        checklistGroups
      }))
      message.success('Template auto-saved', 1)
    }

    const timeoutId = setTimeout(autoSave, 2000) // Auto-save after 2 seconds of inactivity
    return () => clearTimeout(timeoutId)
  }, [tempTitle, checklistGroups])

  const handleTitleSave = () => {
    setTemplateData(prev => ({
      ...prev,
      templateTitle: tempTitle
    }))
    setIsEditingTitle(false)
    message.success('Template title saved')
  }

  const handleTitleCancel = () => {
    setTempTitle(templateData.templateTitle)
    setIsEditingTitle(false)
  }

  const handleAddGroup = () => {
    if (!newGroupTitle.trim()) {
      message.error('Please enter a group title')
      return
    }

    const newGroup: ChecklistGroup = {
      id: `group_${Date.now()}`,
      title: newGroupTitle,
      stage: newGroupStage || 'General',
      items: []
    }

    setChecklistGroups(prev => [...prev, newGroup])
    setNewGroupTitle('')
    setNewGroupStage('')
    setIsAddingGroup(false)
    message.success('Checklist group added')
  }

  const handleDeleteGroup = (groupId: string) => {
    setChecklistGroups(prev => prev.filter(group => group.id !== groupId))
    message.success('Checklist group deleted')
  }

  const handleAddChecklistItem = (groupId: string) => {
    const newItem: ChecklistItem = {
      id: `item_${Date.now()}`,
      title: 'New Checklist Item',
      description: '',
      dataType: 'text',
      required: false,
      options: []
    }

    setChecklistGroups(prev => 
      prev.map(group => 
        group.id === groupId 
          ? { ...group, items: [...group.items, newItem] }
          : group
      )
    )
  }

  const handleDeleteChecklistItem = (groupId: string, itemId: string) => {
    setChecklistGroups(prev => 
      prev.map(group => 
        group.id === groupId 
          ? { ...group, items: group.items.filter(item => item.id !== itemId) }
          : group
      )
    )
  }

  const handleUpdateChecklistItem = (groupId: string, itemId: string, updates: Partial<ChecklistItem>) => {
    setChecklistGroups(prev => 
      prev.map(group => 
        group.id === groupId 
          ? { 
              ...group, 
              items: group.items.map(item => 
                item.id === itemId ? { ...item, ...updates } : item
              )
            }
          : group
      )
    )
  }

  const handleSaveTemplate = () => {
    const finalTemplateData = {
      ...templateData,
      templateTitle: tempTitle,
      checklistGroups
    }
    
    console.log('Saving template:', finalTemplateData)
    message.success('Template saved successfully')
    navigate('/master-data')
  }

  const getDataTypeOptions = () => [
    { value: 'text', label: 'Text' },
    { value: 'multiple_choice', label: 'Multiple Choice' },
    { value: 'image', label: 'Image' },
    { value: 'number', label: 'Number' },
    { value: 'date', label: 'Date' },
    { value: 'checkbox', label: 'Checkbox' }
  ]

  const getStageOptions = () => [
    { value: 'General', label: 'General' },
    { value: 'Planning', label: 'Planning' },
    { value: 'Execution', label: 'Execution' },
    { value: 'Review', label: 'Review' },
    { value: 'Completion', label: 'Completion' }
  ]

  const getTemplateTypeColor = (type: string) => {
    const colors = {
      'Installation': 'blue',
      'Service': 'green',
      'Preventive': 'orange'
    }
    return colors[type as keyof typeof colors] || 'default'
  }

  return (
    <div className="template-builder-page">
      <div className="page-header">
        <Breadcrumb 
          items={[
            { 
              title: <Button 
                type="text" 
                icon={<HomeOutlined style={{ color: '#666666' }} />} 
                onClick={() => navigate('/')}
                style={{ padding: 0, height: 'auto', color: '#666666' }}
              />
            },
            { 
              title: <span 
                onClick={() => navigate('/master-data')} 
                style={{ cursor: 'pointer', color: '#1890ff' }}
              >
                Master Data
              </span>
            },
            { title: 'Template Builder' }
          ]}
          style={{ color: '#666666' }}
        />
        <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center' }}>
          <div style={{ display: 'flex', alignItems: 'center', gap: 16 }}>
            <div className="template-title-section">
              {isEditingTitle ? (
                <div style={{ display: 'flex', alignItems: 'center', gap: 8 }}>
                  <Input
                    value={tempTitle}
                    onChange={(e) => setTempTitle(e.target.value)}
                    onPressEnter={handleTitleSave}
                    onBlur={handleTitleSave}
                    autoFocus
                    style={{ fontSize: '24px', fontWeight: 600 }}
                  />
                  <Button type="primary" size="small" icon={<SaveOutlined />} onClick={handleTitleSave}>
                    Save
                  </Button>
                  <Button size="small" onClick={handleTitleCancel}>
                    Cancel
                  </Button>
                </div>
              ) : (
                <div style={{ display: 'flex', alignItems: 'center', gap: 12 }}>
                  <h1 
                    style={{ margin: 0, cursor: 'pointer' }}
                    onClick={() => setIsEditingTitle(true)}
                  >
                    {templateData.templateTitle}
                  </h1>
                  <Tag color={getTemplateTypeColor(templateData.templateType)}>
                    {templateData.templateType}
                  </Tag>
                  <Text type="secondary">(Click title to edit)</Text>
                </div>
              )}
            </div>
          </div>
          <div style={{ display: 'flex', gap: '12px', alignItems: 'center' }}>
            <Button 
              icon={<ArrowLeftOutlined />} 
              onClick={() => navigate('/master-data')}
            >
              Back
            </Button>
            <Button onClick={handleSaveTemplate} type="primary" icon={<SaveOutlined />}>
              Save Template
            </Button>
          </div>
        </div>
      </div>

      <Divider />

      {/* Checklist Groups */}
      <div className="checklist-groups">
        <Collapse 
          defaultActiveKey={checklistGroups.map(group => group.id)}
          ghost
          expandIconPosition="right"
        >
          {checklistGroups.map((group) => (
            <Panel
              key={group.id}
              header={
                <div style={{ display: 'flex', alignItems: 'center', justifyContent: 'space-between', width: '100%' }}>
                  <div style={{ display: 'flex', alignItems: 'center', gap: 12 }}>
                    <Title level={4} style={{ margin: 0 }}>{group.title}</Title>
                    <Tag color="blue">{group.stage}</Tag>
                  </div>
                  <Space>
                    <Button
                      type="primary"
                      size="small"
                      icon={<PlusOutlined />}
                      onClick={(e) => {
                        e.stopPropagation()
                        handleAddChecklistItem(group.id)
                      }}
                    >
                      Add Checklist
                    </Button>
                    <Popconfirm
                      title="Are you sure you want to delete this group?"
                      onConfirm={() => handleDeleteGroup(group.id)}
                      okText="Yes"
                      cancelText="No"
                    >
                      <Button
                        type="text"
                        danger
                        size="small"
                        icon={<DeleteOutlined />}
                        onClick={(e) => e.stopPropagation()}
                      />
                    </Popconfirm>
                  </Space>
                </div>
              }
            >
              <div className="checklist-items">
                {group.items.map((item, index) => (
                  <Card key={item.id} size="small" style={{ marginBottom: 12 }}>
                    <div style={{ display: 'flex', alignItems: 'flex-start', gap: 12 }}>
                      <div style={{ flex: 1 }}>
                        <div style={{ display: 'flex', alignItems: 'center', gap: 8, marginBottom: 8 }}>
                          <Input
                            value={item.title}
                            onChange={(e) => handleUpdateChecklistItem(group.id, item.id, { title: e.target.value })}
                            placeholder="Enter Description"
                            style={{ fontWeight: 500 }}
                          />
                          <Select
                            value={item.dataType}
                            onChange={(value) => handleUpdateChecklistItem(group.id, item.id, { dataType: value })}
                            options={getDataTypeOptions()}
                            style={{ width: 150 }}
                          />
                          <Switch
                            checked={item.required}
                            onChange={(checked) => handleUpdateChecklistItem(group.id, item.id, { required: checked })}
                            checkedChildren="Required"
                            unCheckedChildren="Optional"
                          />
                          <Button
                            type="text"
                            danger
                            size="small"
                            icon={<DeleteOutlined />}
                            onClick={() => handleDeleteChecklistItem(group.id, item.id)}
                          />
                        </div>
                        
                        {item.dataType === 'multiple_choice' && (
                          <div style={{ marginTop: 8 }}>
                            <Text strong>Options:</Text>
                            <div style={{ marginTop: 4 }}>
                              {item.options?.map((option, optionIndex) => (
                                <div key={optionIndex} style={{ display: 'flex', alignItems: 'center', gap: 8, marginBottom: 4 }}>
                                  <input type="radio" disabled />
                                  <Input
                                    value={option}
                                    onChange={(e) => {
                                      const newOptions = [...(item.options || [])]
                                      newOptions[optionIndex] = e.target.value
                                      handleUpdateChecklistItem(group.id, item.id, { options: newOptions })
                                    }}
                                    placeholder="Option text"
                                    size="small"
                                  />
                                  <Button
                                    type="text"
                                    danger
                                    size="small"
                                    icon={<DeleteOutlined />}
                                    onClick={() => {
                                      const newOptions = item.options?.filter((_, i) => i !== optionIndex) || []
                                      handleUpdateChecklistItem(group.id, item.id, { options: newOptions })
                                    }}
                                  />
                                </div>
                              ))}
                              <Button
                                type="dashed"
                                size="small"
                                onClick={() => {
                                  const newOptions = [...(item.options || []), '']
                                  handleUpdateChecklistItem(group.id, item.id, { options: newOptions })
                                }}
                              >
                                + Add Option
                              </Button>
                            </div>
                          </div>
                        )}

                        {item.dataType === 'image' && (
                          <div style={{ marginTop: 8 }}>
                            <Button type="dashed" size="small">
                              + Add Attachment
                            </Button>
                          </div>
                        )}
                      </div>
                    </div>
                  </Card>
                ))}
                
                {group.items.length === 0 && (
                  <div style={{ textAlign: 'center', padding: '20px', color: '#999' }}>
                    No checklist items yet. Click "Add Checklist" to get started.
                  </div>
                )}
              </div>
            </Panel>
          ))}
        </Collapse>

        {/* Add New Group */}
        {isAddingGroup ? (
          <Card style={{ marginTop: 16, border: '2px dashed #d9d9d9' }}>
            <div style={{ display: 'flex', alignItems: 'center', gap: 12 }}>
              <Input
                placeholder="Enter group title"
                value={newGroupTitle}
                onChange={(e) => setNewGroupTitle(e.target.value)}
                style={{ flex: 1 }}
              />
              <Select
                placeholder="Select Stage"
                value={newGroupStage}
                onChange={setNewGroupStage}
                options={getStageOptions()}
                style={{ width: 150 }}
              />
              <Button type="primary" onClick={handleAddGroup}>
                Add Group
              </Button>
              <Button onClick={() => {
                setIsAddingGroup(false)
                setNewGroupTitle('')
                setNewGroupStage('')
              }}>
                Cancel
              </Button>
            </div>
          </Card>
        ) : (
          <Button
            type="dashed"
            icon={<PlusOutlined />}
            onClick={() => setIsAddingGroup(true)}
            style={{ width: '100%', marginTop: 16, height: 48 }}
          >
            Add Checklist Group
          </Button>
        )}
      </div>
    </div>
  )
}

export default TemplateBuilderPage
