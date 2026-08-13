import re
import os

filepath = 'src/pages/WorkManagement/WorkManagementPage.tsx'

with open(filepath, 'r') as f:
    content = f.read()

# I will find the start and end of Create Service Work Modal
start_marker = "{/* Create Service Work Modal */}"
end_marker = "      </Modal>\n\n      <Modal\n        title={`Template Tasks — ${selectedTemplate.templateTitle}`}"

start_idx = content.find(start_marker)
# Find the end of the View Template Modal
view_modal_end = content.find("      </Modal>", start_idx + len(start_marker) + 1000)
# actually there are two modals.
# Create Service Work ends with </Modal>
first_modal_end = content.find("</Modal>", start_idx) + len("</Modal>")
# Next modal is View Template Modal
second_modal_start = content.find("<Modal", first_modal_end)
second_modal_end = content.find("</Modal>", second_modal_start) + len("</Modal>")

# Double check that we are capturing the right modals
chunk_to_replace = content[start_idx:second_modal_end]

# Wait, the structure inside is very complex. It's safer to reconstruct it from scratch exactly matching the requested layout.
new_modal_code = """{/* Create Service Work Modal */}
      <Modal
        title={editingWork ? 'Edit Service Work' : 'Create Service Work'}
        open={isCreateWorkModalOpen}
        onCancel={handleCloseCreateWorkModal}
        footer={null}
        width={1000}
        destroyOnHidden
        styles={{ body: { padding: '24px' } }}
      >
        <Form
          form={createWorkForm}
          layout="vertical"
          onFinish={handleCreateWork}
          style={{ marginTop: 8 }}
        >
          <Row gutter={24}>
            {/* Left Column - Form Fields */}
            <Col span={12}>
              {/* Work Title */}
              <Form.Item
                name="title"
                label="Work Title"
                rules={[
                  { required: true, message: 'Please enter the work title.' },
                  { max: 100, message: 'Title cannot exceed 100 characters.' }
                ]}
                style={{ marginBottom: 16 }}
              >
                <Input
                  placeholder="Enter work title (max 100 characters)"
                  maxLength={100}
                  suffix={<span style={{ color: '#999', fontSize: '12px' }}>
                    {createWorkForm.getFieldValue('title')?.length || 0} / 100
                  </span>}
                />
              </Form.Item>

              {/* Priority */}
              <Form.Item
                name="priority"
                label="Priority"
                rules={[
                  { required: true, message: 'Please select priority.' }
                ]}
                style={{ marginBottom: 16 }}
              >
                <Select placeholder="Choose priority">
                  <Option value="Low">Low</Option>
                  <Option value="Medium">Medium</Option>
                  <Option value="High">High</Option>
                  <Option value="Critical">Critical</Option>
                </Select>
              </Form.Item>

              {/* Charging Station and Charge Point Row */}
              <Row gutter={16}>
                <Col span={12}>
                  <Form.Item
                    name="chargingStation"
                    label="Charging Station"
                    rules={[
                      { required: true, message: 'Please select a charging station.' }
                    ]}
                    style={{ marginBottom: 16 }}
                  >
                    <Select placeholder="Choose charge station">
                      <Option value="Shell Recharge">Shell Recharge</Option>
                      <Option value="Tesco Extra">Tesco Extra</Option>
                      <Option value="Heathrow T5">Heathrow T5</Option>
                      <Option value="Moto Services">Moto Services</Option>
                      <Option value="Westfield">Westfield</Option>
                    </Select>
                  </Form.Item>
                </Col>
                <Col span={12}>
                  <Form.Item
                    name="chargePoint"
                    label="Charge Point"
                    rules={[
                      { required: true, message: 'Please select a charge point.' }
                    ]}
                    style={{ marginBottom: 16 }}
                  >
                    <Select placeholder="Choose CPID">
                      <Option value="CP001">CP001</Option>
                      <Option value="CP002">CP002</Option>
                      <Option value="CP003">CP003</Option>
                      <Option value="CP004">CP004</Option>
                      <Option value="CP005">CP005</Option>
                    </Select>
                  </Form.Item>
                </Col>
              </Row>

              <div className="preventive-work-feature">
                {selectedChargingStation && !showCombinedWorks && (
                  <div className="preventive-work-feature-card">
                    <div className="preventive-work-feature-copy">
                      <div className="preventive-work-feature-title">Recommended preventive works available</div>
                      <div className="preventive-work-feature-meta">
                        {stationPmWorks.length} scheduled for {selectedChargingStation} and nearby stations (10km radius)
                      </div>
                    </div>
                    <Button 
                      type="primary" 
                      icon={<FontAwesomeIcon icon={faEye} />}
                      className="view-preventive-work-btn"
                      onClick={() => setShowCombinedWorks(true)}
                    >
                      Recommended preventive works
                    </Button>
                  </div>
                )}
                
                {showCombinedWorks && (
                  <div className="preventive-work-ai-panel">
                    <div className="preventive-work-ai-header">
                      <div>
                        <h4>Preventive Works for Selected and Nearby Station(s)</h4>
                      </div>
                      <Button type="text" size="small" onClick={() => setShowCombinedWorks(false)}>
                        Hide
                      </Button>
                    </div>
                    <Table
                      className="preventive-work-ai-table"
                      dataSource={stationPmWorks.map(work => ({
                        key: work.id,
                        id: work.id,
                        title: work.workTitle,
                        date: work.maintenanceDue,
                        status: work.status,
                        assignee: work.assignee,
                        stationName: work.stationName,
                        cpId: work.cpId
                      }))}
                      rowSelection={{
                        selectedRowKeys: linkedWorkIds,
                        onChange: (selectedRowKeys) => {
                          setLinkedWorkIds(selectedRowKeys.map(key => String(key)));
                        }
                      }}
                      pagination={{ pageSize: 5 }}
                      size="small"
                      columns={[
                        { title: 'CPID', dataIndex: 'cpId', key: 'cpId' },
                        { title: 'Station', dataIndex: 'stationName', key: 'stationName' },
                        { title: 'Work ID', dataIndex: 'id', key: 'id' },
                        { title: 'Title', dataIndex: 'title', key: 'title' },
                        { 
                          title: 'Date', 
                          dataIndex: 'date', 
                          key: 'date',
                          render: (date: string) => dayjs(date).format('D MMM YYYY')
                        },
                        {
                          title: 'Action',
                          key: 'action',
                          render: (_, record) => {
                            const isLinked = linkedWorkIds.includes(record.id);
                            return (
                              <Button
                                type={isLinked ? 'default' : 'primary'}
                                size="small"
                                onClick={() => {
                                  setLinkedWorkIds(prev => 
                                    prev.includes(record.id) 
                                      ? prev.filter(id => id !== record.id)
                                      : [...prev, record.id]
                                  );
                                }}
                                style={{
                                  backgroundColor: isLinked ? undefined : colors.primary.main,
                                  borderColor: isLinked ? undefined : colors.primary.main,
                                  color: isLinked ? colors.primary.main : undefined
                                }}
                              >
                                {isLinked ? 'Remove' : 'Include'}
                              </Button>
                            );
                          }
                        }
                      ]}
                    />
                    {linkedWorkIds.length > 0 && (
                      <div className="linked-work-summary">
                        <span style={{ color: colors.primary.main }}>{linkedWorkIds.join(', ')}</span> will be issued along with this service work based on the details entered in this modal.
                      </div>
                    )}
                  </div>
                )}
              </div>

              {/* Date Range */}
              <Form.Item
                name="dateRange"
                label="Date Range"
                rules={[
                  { required: true, message: 'Please select date range.' }
                ]}
                style={{ marginBottom: 16 }}
              >
                <DatePicker.RangePicker
                  style={{ width: '100%' }}
                  placeholder={['Start date', 'End date']}
                />
              </Form.Item>

              {/* Service Type (Hidden, Defaults to Internal) */}
              <Form.Item name="serviceType" initialValue="Internal" hidden>
                <Input />
              </Form.Item>

              {/* Team Lead and Team Members Row */}
              <Row gutter={16}>
                <Col span={12}>
                  <Form.Item
                    name="teamLead"
                    label="Team Lead"
                    rules={[
                      { required: true, message: 'Please select a team lead.' }
                    ]}
                    style={{ marginBottom: 16 }}
                  >
                    <Select placeholder="Choose lead">
                      <Option value="John Smith">John Smith</Option>
                      <Option value="Sarah Johnson">Sarah Johnson</Option>
                      <Option value="Mike Wilson">Mike Wilson</Option>
                      <Option value="Lisa Brown">Lisa Brown</Option>
                    </Select>
                  </Form.Item>
                </Col>
                <Col span={12}>
                  <Form.Item
                    name="teamMembers"
                    label="Team Members"
                    rules={[
                      { required: true, message: 'Please select team members.' }
                    ]}
                    style={{ marginBottom: 16 }}
                  >
                    <Select
                      mode="multiple"
                      placeholder="Choose team members"
                      style={{ borderColor: createWorkForm.getFieldError('teamMembers') ? 'red' : undefined }}
                    >
                      <Option value="Alice Cooper">Alice Cooper</Option>
                      <Option value="Bob Davis">Bob Davis</Option>
                      <Option value="Carol Evans">Carol Evans</Option>
                      <Option value="David Foster">David Foster</Option>
                      <Option value="Emma Green">Emma Green</Option>
                    </Select>
                  </Form.Item>
                </Col>
              </Row>

              {/* Attachments */}
              <Form.Item label="Attachments" style={{ marginBottom: 16 }}>
                <Upload.Dragger
                  name="files"
                  multiple
                  beforeUpload={() => false}
                  style={{
                    border: '2px dashed #d9d9d9',
                    borderRadius: '6px',
                    backgroundColor: '#fafafa',
                    padding: '12px'
                  }}
                >
                  <div style={{ padding: '8px' }}>
                    <FontAwesomeIcon icon={faPaperclip} style={{
                      fontSize: '24px',
                      color: '#ff4d4f',
                      marginBottom: '8px'
                    }} />
                    <p style={{ margin: 0, color: '#666', fontSize: '14px' }}>
                      Click or drag file to this area to upload
                    </p>
                  </div>
                </Upload.Dragger>
              </Form.Item>
            </Col>

            {/* Right Column - Template Selection and Tasks */}
            <Col span={12}>
              <Form.Item
                name="template"
                label="Template"
                required
                style={{ marginBottom: 16 }}
              >
                <Select
                  placeholder="Select template"
                  value={selectedTemplate.templateId}
                  onChange={handleTemplateSelect}
                >
                  {WORK_MOCK_TEMPLATES.map((template) => (
                    <Option key={template.templateId} value={template.templateId}>
                      {template.templateTitle}
                    </Option>
                  ))}
                </Select>
              </Form.Item>

              <div style={{ marginTop: '16px', background: '#fafafa', padding: '16px', borderRadius: '8px', border: '1px solid #f0f0f0', minHeight: '300px' }}>
                <h4 style={{ marginTop: 0, marginBottom: '16px', color: '#262626' }}>Template Tasks</h4>
                
                {!selectedTemplate.templateId ? (
                  <div style={{ textAlign: 'center', color: '#8c8c8c', paddingTop: '40px' }}>
                    Select a template above to view its tasks.
                  </div>
                ) : localTasks.length === 0 ? (
                  <div style={{ textAlign: 'center', color: '#8c8c8c', paddingTop: '40px' }}>
                    No tasks configured for this template.
                  </div>
                ) : (
                  <div className="issue-work-template-task-list">
                    {localTasks.map((task) => (
                      <div
                        key={task.id}
                        className="checklist-task-item"
                        style={{
                          position: 'relative',
                          marginBottom: 12,
                          padding: '12px 16px',
                          background: '#fff',
                          borderRadius: 4,
                          border: '1px solid #e8e8e8'
                        }}
                      >
                        <Row gutter={[6, 6]} align="middle">
                          <Col flex="1">
                            {editingTaskId === task.id ? (
                              <Input 
                                value={editingText} 
                                onChange={(e) => setEditingText(e.target.value)} 
                                size="small" 
                              />
                            ) : (
                              <div style={{ fontSize: '13px', fontWeight: 600, color: '#333', padding: '4px 0' }}>
                                {task.description || 'No description'}
                                {task.required && (
                                  <span style={{ color: '#ff4d4f', marginLeft: 4 }}>*</span>
                                )}
                              </div>
                            )}
                          </Col>
                          <Col style={{ display: 'flex', justifyContent: 'flex-end', alignItems: 'center', gap: '8px' }}>
                            {editingTaskId !== task.id && (
                              <Tag
                                color={getDataTypeColor(task.dataType)}
                                style={{
                                  fontSize: '11px',
                                  fontWeight: 500,
                                  padding: '2px 8px',
                                  borderRadius: '4px',
                                  border: 'none',
                                  margin: 0
                                }}
                              >
                                {getDataTypeLabel(task.dataType) || '-'}
                              </Tag>
                            )}
                            {editingTaskId === task.id ? (
                              <>
                                <Button 
                                  type="text" 
                                  size="small" 
                                  icon={<FontAwesomeIcon icon={faCheck} style={{ color: '#52c41a' }} />} 
                                  onClick={() => {
                                    setLocalTasks(localTasks.map(t => t.id === task.id ? { ...t, description: editingText } : t));
                                    setEditingTaskId(null);
                                  }}
                                />
                                <Button 
                                  type="text" 
                                  size="small" 
                                  icon={<FontAwesomeIcon icon={faTimes} style={{ color: '#ff4d4f' }} />} 
                                  onClick={() => setEditingTaskId(null)}
                                />
                              </>
                            ) : (
                              <>
                                <Button 
                                  type="text" 
                                  size="small" 
                                  icon={<FontAwesomeIcon icon={faPen} style={{ color: '#8c8c8c' }} />} 
                                  onClick={() => {
                                    setEditingTaskId(task.id);
                                    setEditingText(task.description);
                                  }}
                                />
                                <Button 
                                  type="text" 
                                  size="small" 
                                  icon={<FontAwesomeIcon icon={faTrash} style={{ color: '#ff4d4f' }} />} 
                                  onClick={() => setLocalTasks(localTasks.filter(t => t.id !== task.id))}
                                />
                              </>
                            )}
                          </Col>
                        </Row>
                      </div>
                    ))}
                  </div>
                )}
              </div>
            </Col>
          </Row>

          {/* Footer */}
          <div style={{
            display: 'flex',
            justifyContent: 'flex-end',
            gap: '12px',
            marginTop: '24px',
            paddingTop: '16px',
            borderTop: '1px solid #f0f0f0'
          }}>
            <Button
              onClick={handleCloseCreateWorkModal}
              style={{
                border: '1px solid #d9d9d9',
                backgroundColor: 'white',
                color: '#262626'
              }}
            >
              Cancel
            </Button>
            <Button
              type="primary"
              htmlType="submit"
              style={{
                backgroundColor: colors.primary.main,
                borderColor: colors.primary.main
              }}
            >
              {editingWork ? 'Update' : 'Create Work'}
            </Button>
          </div>
        </Form>
      </Modal>"""

content = content[:start_idx] + new_modal_code + content[second_modal_end:]

# Also remove isViewTemplateModalOpen state and isTemplateSwapMode state
content = re.sub(r'const \[isViewTemplateModalOpen, setIsViewTemplateModalOpen\] = useState\(false\);\n', '', content)
content = re.sub(r'const \[isTemplateSwapMode, setIsTemplateSwapMode\] = useState\(false\);\n', '', content)
content = re.sub(r'setIsViewTemplateModalOpen\(false\);\n', '', content)
content = re.sub(r'setIsTemplateSwapMode\(false\);\n', '', content)
content = re.sub(r'setIsTemplateSwapMode\(\(prev\) => !prev\);\n', '', content)

# There is a handleSwapClick function which we can remove or leave. Let's remove it if it's there.
# handleSwapClick = () => { setIsTemplateSwapMode((prev) => !prev); };
content = re.sub(r'const handleSwapClick = \(\) => \{\n\s*setIsTemplateSwapMode\(\(prev\) => !prev\);\n\s*};\n', '', content)


with open(filepath, 'w') as f:
    f.write(content)

print("Redesigned Create Service Work Modal")
