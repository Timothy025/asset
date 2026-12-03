import React, { useState, useMemo, useEffect } from 'react'
import { Modal, Avatar, Typography, Tag, Button, Tabs, Input, Dropdown, Select, message, Tooltip, Popover, TreeSelect, Radio } from 'antd'
import { FontAwesomeIcon } from '@fortawesome/react-fontawesome'
import { faUser, faClock, faCircleCheck, faBell, faHistory, faSquareCheck, faComment, faEdit, faFileLines, faCaretDown, faCircleXmark, faEllipsisVertical, faCheckCircle, faTimesCircle, faFilter } from '@fortawesome/free-solid-svg-icons'
import dayjs from 'dayjs';
import ChecklistModal from '../ChecklistModal/ChecklistModal'
import { Task, ProjectStage, ProjectDetailData } from '../../pages/ProjectDetail/ProjectDetail'
import AttachmentGallery from '../AttachmentGallery'
import './ActivityModal.css'

const { Text } = Typography
const { TabPane } = Tabs
const { TextArea } = Input
type ApprovalFilter = string[]

interface Activity {
  id: string
  type: 'task' | 'comment' | 'status' | 'assignment' | 'timeline' | 'approval' | 'baseline'
  title: string
  description: string
  user: string
  timestamp: string
  status?: string
  priority?: string
  taskName?: string
  stage?: string
  approvalType?: 'task' | 'work' | 'baseline'
  category?: 'milestone' | 'history' // Category to filter between milestone and history
  checklistName?: string // Checklist name for filtering comments
  attachments?: Array<{
    id: string
    name: string
    type: 'image' | 'document'
    url: string
    thumbnail?: string
  }>
}

interface ActivityModalProps {
  visible: boolean
  onClose: () => void
  activities?: Activity[]
  notificationCount?: number
  tasks?: Task[]
  onTaskUpdate?: (taskId: string, updates: Partial<Task>) => void
  onTaskMove?: (taskId: string, newStage: ProjectStage, newStatus?: string) => void
  project?: ProjectDetailData
  onProjectUpdate?: (updates: Partial<ProjectDetailData>) => void
  openFCModalForMilestone?: (milestoneId: string) => void
}

const ActivityModal: React.FC<ActivityModalProps> = ({
  visible,
  onClose,
  activities = [],
  notificationCount,
  tasks = [],
  onTaskUpdate,
  onTaskMove,
  project,
  onProjectUpdate,
  openFCModalForMilestone
}) => {
  const [activeTab, setActiveTab] = useState('approvals')
  const [scopeFilter, setScopeFilter] = useState<'all' | 'checklist' | 'projects'>('all')
  const [filterPopoverOpen, setFilterPopoverOpen] = useState<boolean>(false)
  const [commentText, setCommentText] = useState('')
  const [editingCommentId, setEditingCommentId] = useState<string | null>(null)
  const [editingCommentText, setEditingCommentText] = useState('')
  const [checklistModalVisible, setChecklistModalVisible] = useState(false)
  const [selectedTask, setSelectedTask] = useState<Task | null>(null)
  const [selectedChecklistFilter, setSelectedChecklistFilter] = useState<string[]>([]) // Filter by checklist name (multiple select)
  const [approvalFilter, setApprovalFilter] = useState<string[]>([])
  const [approvalModalVisible, setApprovalModalVisible] = useState(false)
  const [approvalAction, setApprovalAction] = useState<'approve' | 'reject' | null>(null)
  const [approvalTaskId, setApprovalTaskId] = useState<string | null>(null)
  const [approvalComment, setApprovalComment] = useState('')
  const [isSubmittingApproval, setIsSubmittingApproval] = useState(false)

  // Mock data for different activity types using our project context
  const mockActivities: Activity[] = [
    {
      id: '1',
      type: 'status',
      title: 'Status Changed',
      description: 'Moved from "In Progress" to "Under Review"',
      user: 'Sarah Johnson',
      timestamp: new Date(Date.now() - 30 * 60 * 1000).toISOString(),
      status: 'Under Review',
      taskName: 'Site Survey and Analysis',
      stage: 'Installation Planning',
      category: 'history',
      checklistName: 'Site Preparation Checklist',
      attachments: [
        {
          id: 'att1',
          name: 'status_report.pdf',
          type: 'document',
          url: '#',
          thumbnail: undefined
        },
        {
          id: 'att2',
          name: 'progress_photos.jpg',
          type: 'image',
          url: '#',
          thumbnail: '/images/image_1.jpg'
        },
        {
          id: 'att50',
          name: 'completion_checklist.xlsx',
          type: 'document',
          url: '#',
          thumbnail: undefined
        },
        {
          id: 'att51',
          name: 'final_photos.jpg',
          type: 'image',
          url: '#',
          thumbnail: '/images/image_2.jpg'
        }
      ]
    },
    {
      id: '2',
      type: 'comment',
      title: 'Comment Added',
      description: 'Need to review the permit requirements before proceeding with the installation. The environmental assessment shows some concerns that need to be addressed.',
      user: 'Mike Chen',
      timestamp: new Date(Date.now() - 2 * 60 * 60 * 1000).toISOString(),
      taskName: 'Environmental Impact Assessment',
      stage: 'Permitting',
      checklistName: 'Environmental Compliance Checklist',
      attachments: [
        {
          id: 'att3',
          name: 'environmental_assessment.pdf',
          type: 'document',
          url: '#',
          thumbnail: undefined
        },
        {
          id: 'att4',
          name: 'site_photos.jpg',
          type: 'image',
          url: '#',
          thumbnail: '/images/image_2.jpg'
        },
        {
          id: 'att5',
          name: 'permit_requirements.docx',
          type: 'document',
          url: '#',
          thumbnail: undefined
        },
        {
          id: 'att52',
          name: 'environmental_impact_study.pdf',
          type: 'document',
          url: '#',
          thumbnail: undefined
        },
        {
          id: 'att53',
          name: 'site_analysis_photos.jpg',
          type: 'image',
          url: '#',
          thumbnail: '/images/image_3.webp'
        }
      ]
    },
    {
      id: '3',
      type: 'timeline',
      title: 'Baseline Updated',
      description: 'Project timeline extended by 2 weeks due to weather delays and permit processing time',
      user: 'David Kim',
      timestamp: new Date(Date.now() - 4 * 60 * 60 * 1000).toISOString(),
      status: 'Updated',
      taskName: 'Project Timeline',
      stage: 'Executive Project',
      category: 'history',
      attachments: [
        {
          id: 'att6',
          name: 'updated_timeline.xlsx',
          type: 'document',
          url: '#',
          thumbnail: undefined
        },
        {
          id: 'att7',
          name: 'weather_report.pdf',
          type: 'document',
          url: '#',
          thumbnail: undefined
        },
        {
          id: 'att8',
          name: 'timeline_chart.png',
          type: 'image',
          url: '#',
          thumbnail: '/images/image_3.webp'
        },
        {
          id: 'att54',
          name: 'delay_analysis.pdf',
          type: 'document',
          url: '#',
          thumbnail: undefined
        },
        {
          id: 'att55',
          name: 'updated_gantt_chart.png',
          type: 'image',
          url: '#',
          thumbnail: '/images/image_4.webp'
        }
      ]
    },
    {
      id: '3-milestone',
      type: 'timeline',
      title: 'Milestone Reached',
      description: 'Milestone 4: Site Preparation Complete - All sites have been prepared and are ready for installation',
      user: 'Sarah Johnson',
      timestamp: new Date(Date.now() - 5 * 60 * 60 * 1000).toISOString(),
      status: 'Completed',
      taskName: 'Milestone 4: Site Preparation Complete',
      stage: 'Installation Planning',
      category: 'milestone',
      attachments: [
        {
          id: 'att-m1',
          name: 'milestone_report.pdf',
          type: 'document',
          url: '#',
          thumbnail: undefined
        },
        {
          id: 'att-m2',
          name: 'milestone_photos.jpg',
          type: 'image',
          url: '#',
          thumbnail: '/images/image_1.jpg'
        }
      ]
    },
    {
      id: 'milestone-2',
      type: 'timeline',
      title: 'Milestone Completed',
      description: 'Milestone 2: Permitting Phase Complete - All required permits have been obtained and documentation is finalized',
      user: 'Alex Rodriguez',
      timestamp: new Date(Date.now() - 12 * 60 * 60 * 1000).toISOString(),
      status: 'Completed',
      taskName: 'Milestone 2: Permitting Phase Complete',
      stage: 'Permitting',
      category: 'milestone',
      attachments: [
        {
          id: 'att-m3',
          name: 'permits_collection.pdf',
          type: 'document',
          url: '#',
          thumbnail: undefined
        },
        {
          id: 'att-m4',
          name: 'permit_certificates.jpg',
          type: 'image',
          url: '#',
          thumbnail: '/images/image_2.jpg'
        }
      ]
    },
    {
      id: '4',
      type: 'approval',
      title: 'Work Approved',
      description: 'Installation plan approved by project manager after technical review. All technical specifications meet requirements and safety standards have been verified.',
      user: 'Emily Davis',
      timestamp: new Date(Date.now() - 6 * 60 * 60 * 1000).toISOString(),
      approvalType: 'work',
      taskName: 'Installation Plan',
      stage: 'Installation Planning',
      attachments: [
        {
          id: 'att9',
          name: 'installation_plan.pdf',
          type: 'document',
          url: '#',
          thumbnail: undefined
        },
        {
          id: 'att10',
          name: 'technical_review.docx',
          type: 'document',
          url: '#',
          thumbnail: undefined
        },
        {
          id: 'att11',
          name: 'approval_signature.jpg',
          type: 'image',
          url: '#',
          thumbnail: '/images/image_4.webp'
        },
        {
          id: 'att56',
          name: 'safety_compliance_report.pdf',
          type: 'document',
          url: '#',
          thumbnail: undefined
        },
        {
          id: 'att57',
          name: 'approval_photos.jpg',
          type: 'image',
          url: '#',
          thumbnail: '/images/image_1.jpg'
        }
      ]
    },
    {
      id: '5',
      type: 'assignment',
      title: 'Task Assigned',
      description: 'Assigned electrical installation to Contractor Team A',
      user: 'Alex Rodriguez',
      timestamp: new Date(Date.now() - 8 * 60 * 60 * 1000).toISOString(),
      taskName: 'Site 1-10 Installation',
      stage: 'In Installation',
      attachments: [
        {
          id: 'att12',
          name: 'assignment_contract.pdf',
          type: 'document',
          url: '#',
          thumbnail: undefined
        },
        {
          id: 'att13',
          name: 'team_roster.xlsx',
          type: 'document',
          url: '#',
          thumbnail: undefined
        },
        {
          id: 'att14',
          name: 'site_map.jpg',
          type: 'image',
          url: '#',
          thumbnail: '/images/image_1.jpg'
        },
        {
          id: 'att58',
          name: 'work_schedule.pdf',
          type: 'document',
          url: '#',
          thumbnail: undefined
        },
        {
          id: 'att59',
          name: 'team_photos.jpg',
          type: 'image',
          url: '#',
          thumbnail: '/images/image_2.jpg'
        }
      ]
    },
    {
      id: '6',
      type: 'comment',
      title: 'Comment Added',
      description: 'Equipment delivery confirmed for next week. All components have been verified and are ready for installation.',
      user: 'Mike Chen',
      timestamp: new Date(Date.now() - 24 * 60 * 60 * 1000).toISOString(),
      taskName: 'Site 11-20 Installation',
      stage: 'In Installation',
      checklistName: 'Installation Checklist',
      attachments: [
        {
          id: 'att15',
          name: 'equipment_inventory.xlsx',
          type: 'document',
          url: '#',
          thumbnail: undefined
        },
        {
          id: 'att16',
          name: 'delivery_schedule.pdf',
          type: 'document',
          url: '#',
          thumbnail: undefined
        },
        {
          id: 'att17',
          name: 'equipment_photos.jpg',
          type: 'image',
          url: '#',
          thumbnail: '/images/image_1.jpg'
        },
        {
          id: 'att18',
          name: 'installation_diagram.png',
          type: 'image',
          url: '#',
          thumbnail: '/images/image_2.jpg'
        }
      ]
    },
    {
      id: '7',
      type: 'task',
      title: 'Task Completed',
      description: 'Successfully completed the building permits application process',
      user: 'Emily Davis',
      timestamp: new Date(Date.now() - 36 * 60 * 60 * 1000).toISOString(),
      status: 'Completed',
      taskName: 'Building Permits Application',
      stage: 'Permitting',
      attachments: [
        {
          id: 'att19',
          name: 'building_permits.pdf',
          type: 'document',
          url: '#',
          thumbnail: undefined
        },
        {
          id: 'att20',
          name: 'completion_certificate.jpg',
          type: 'image',
          url: '#',
          thumbnail: '/images/image_3.webp'
        },
        {
          id: 'att21',
          name: 'final_documents.zip',
          type: 'document',
          url: '#',
          thumbnail: undefined
        }
      ]
    },
    {
      id: '8',
      type: 'comment',
      title: 'Comment Added',
      description: 'Site preparation work approved after safety inspection. Here are the final inspection photos and safety certificates.',
      user: 'David Kim',
      timestamp: new Date(Date.now() - 48 * 60 * 60 * 1000).toISOString(),
      taskName: 'Site Preparation',
      stage: 'Installation Planning',
      checklistName: 'Site Preparation Checklist',
      attachments: [
        {
          id: 'att22',
          name: 'safety_certificate.pdf',
          type: 'document',
          url: '#',
          thumbnail: undefined
        },
        {
          id: 'att23',
          name: 'inspection_photos.jpg',
          type: 'image',
          url: '#',
          thumbnail: '/images/image_4.webp'
        },
        {
          id: 'att24',
          name: 'site_layout.pdf',
          type: 'document',
          url: '#',
          thumbnail: undefined
        }
      ]
    },
    {
      id: '9',
      type: 'approval',
      title: 'Work Rejected',
      description: 'Site preparation work rejected due to incomplete safety documentation. Additional safety inspections required before approval.',
      user: 'Emily Davis',
      timestamp: new Date(Date.now() - 72 * 60 * 60 * 1000).toISOString(),
      approvalType: 'work',
      taskName: 'Site Preparation',
      stage: 'In Installation',
      attachments: [
        {
          id: 'att25',
          name: 'rejection_report.pdf',
          type: 'document',
          url: '#',
          thumbnail: undefined
        },
        {
          id: 'att26',
          name: 'safety_issues_list.pdf',
          type: 'document',
          url: '#',
          thumbnail: undefined
        }
      ]
    },
    {
      id: '10',
      type: 'approval',
      title: 'Task Approval Required',
      description: 'Network configuration completed. All connectivity tests passed. Ready for final approval to move to operational stage.',
      user: 'David Kim',
      timestamp: new Date(Date.now() - 2 * 60 * 60 * 1000).toISOString(),
      approvalType: 'task',
      taskName: 'Network Configuration',
      stage: 'In Installation',
      attachments: [
        {
          id: 'att27',
          name: 'network_test_results.pdf',
          type: 'document',
          url: '#',
          thumbnail: undefined
        },
        {
          id: 'att28',
          name: 'configuration_files.zip',
          type: 'document',
          url: '#',
          thumbnail: undefined
        },
        {
          id: 'att29',
          name: 'network_diagram.png',
          type: 'image',
          url: '#',
          thumbnail: '/images/image_1.jpg'
        }
      ]
    },
    {
      id: '16',
      type: 'approval',
      title: 'Environmental Compliance Approved',
      description: 'Environmental impact assessment approved after thorough review. All compliance requirements have been met and documentation is complete. Project can proceed to next phase.',
      user: 'Alex Rodriguez',
      timestamp: new Date(Date.now() - 1 * 60 * 60 * 1000).toISOString(),
      approvalType: 'work',
      taskName: 'Environmental Compliance Review',
      stage: 'In Installation',
      attachments: [
        {
          id: 'att60',
          name: 'environmental_approval.pdf',
          type: 'document',
          url: '#',
          thumbnail: undefined
        },
        {
          id: 'att61',
          name: 'compliance_certificate.jpg',
          type: 'image',
          url: '#',
          thumbnail: '/images/image_3.webp'
        },
        {
          id: 'att62',
          name: 'assessment_report.pdf',
          type: 'document',
          url: '#',
          thumbnail: undefined
        }
      ]
    },
    {
      id: '17',
      type: 'approval',
      title: 'Quality Assurance Rejected',
      description: 'QA testing rejected due to incomplete test coverage. Several critical test cases were not executed. Additional testing required before approval can be granted.',
      user: 'Lisa Chen',
      timestamp: new Date(Date.now() - 3 * 60 * 60 * 1000).toISOString(),
      approvalType: 'work',
      taskName: 'Quality Assurance Testing',
      stage: 'In Installation',
      attachments: [
        {
          id: 'att63',
          name: 'qa_rejection_report.pdf',
          type: 'document',
          url: '#',
          thumbnail: undefined
        },
        {
          id: 'att64',
          name: 'missing_test_cases.xlsx',
          type: 'document',
          url: '#',
          thumbnail: undefined
        },
        {
          id: 'att65',
          name: 'test_coverage_analysis.pdf',
          type: 'document',
          url: '#',
          thumbnail: undefined
        }
      ]
    },
    {
      id: '18',
      type: 'approval',
      title: 'Security Assessment Approved',
      description: 'Security assessment approved after comprehensive review. All security protocols have been implemented correctly and access controls are functioning properly.',
      user: 'Robert Wilson',
      timestamp: new Date(Date.now() - 4 * 60 * 60 * 1000).toISOString(),
      approvalType: 'work',
      taskName: 'Site Security Assessment',
      stage: 'In Installation',
      attachments: [
        {
          id: 'att66',
          name: 'security_approval.pdf',
          type: 'document',
          url: '#',
          thumbnail: undefined
        },
        {
          id: 'att67',
          name: 'security_certificate.jpg',
          type: 'image',
          url: '#',
          thumbnail: '/images/image_4.webp'
        },
        {
          id: 'att68',
          name: 'access_control_report.pdf',
          type: 'document',
          url: '#',
          thumbnail: undefined
        }
      ]
    },
    {
      id: '19',
      type: 'approval',
      title: 'Training Materials Rejected',
      description: 'Customer training materials rejected due to outdated information and missing critical procedures. Content needs to be updated with latest system features and safety protocols.',
      user: 'Sarah Johnson',
      timestamp: new Date(Date.now() - 5 * 60 * 60 * 1000).toISOString(),
      approvalType: 'work',
      taskName: 'Customer Training Materials',
      stage: 'In Installation',
      attachments: [
        {
          id: 'att69',
          name: 'training_rejection.pdf',
          type: 'document',
          url: '#',
          thumbnail: undefined
        },
        {
          id: 'att70',
          name: 'outdated_content_list.xlsx',
          type: 'document',
          url: '#',
          thumbnail: undefined
        },
        {
          id: 'att71',
          name: 'required_updates.pdf',
          type: 'document',
          url: '#',
          thumbnail: undefined
        }
      ]
    },
    {
      id: '20',
      type: 'approval',
      title: 'Maintenance Schedule Approved',
      description: 'Preventive maintenance schedule approved after technical review. All maintenance procedures are well-defined and schedules are realistic. Ready for implementation.',
      user: 'Jennifer Lee',
      timestamp: new Date(Date.now() - 6 * 60 * 60 * 1000).toISOString(),
      approvalType: 'work',
      taskName: 'Maintenance Schedule Planning',
      stage: 'In Installation',
      attachments: [
        {
          id: 'att72',
          name: 'maintenance_approval.pdf',
          type: 'document',
          url: '#',
          thumbnail: undefined
        },
        {
          id: 'att73',
          name: 'maintenance_schedule.xlsx',
          type: 'document',
          url: '#',
          thumbnail: undefined
        },
        {
          id: 'att74',
          name: 'procedures_manual.pdf',
          type: 'document',
          url: '#',
          thumbnail: undefined
        }
      ]
    },
    {
      id: '21',
      type: 'approval',
      title: 'Baseline Change Approval Required',
      description: 'Project timeline baseline change request submitted. Additional 2 weeks required due to supply chain delays. Impact analysis and revised schedule attached.',
      user: 'Sarah Johnson',
      timestamp: new Date(Date.now() - 7 * 60 * 60 * 1000).toISOString(),
      approvalType: 'baseline',
      taskName: 'Project Timeline',
      stage: 'Executive Project',
      category: 'history',
      attachments: [
        {
          id: 'att75',
          name: 'baseline_change_request.pdf',
          type: 'document',
          url: '#',
          thumbnail: undefined
        },
        {
          id: 'att76',
          name: 'impact_analysis.xlsx',
          type: 'document',
          url: '#',
          thumbnail: undefined
        },
        {
          id: 'att77',
          name: 'revised_schedule.pdf',
          type: 'document',
          url: '#',
          thumbnail: undefined
        }
      ]
    },
    {
      id: '22',
      type: 'approval',
      title: 'Budget Overrun Approval Required',
      description: 'Budget overrun request submitted for additional equipment costs. Detailed cost breakdown and justification provided. Requires executive approval.',
      user: 'David Kim',
      timestamp: new Date(Date.now() - 8 * 60 * 60 * 1000).toISOString(),
      approvalType: 'work',
      taskName: 'Budget Management',
      stage: 'Executive Project',
      attachments: [
        {
          id: 'att78',
          name: 'budget_overrun_request.pdf',
          type: 'document',
          url: '#',
          thumbnail: undefined
        },
        {
          id: 'att79',
          name: 'cost_breakdown.xlsx',
          type: 'document',
          url: '#',
          thumbnail: undefined
        },
        {
          id: 'att80',
          name: 'justification_document.pdf',
          type: 'document',
          url: '#',
          thumbnail: undefined
        }
      ]
    },
    {
      id: '23',
      type: 'approval',
      title: 'Safety Protocol Approval Required',
      description: 'New safety protocols developed for high-voltage equipment handling. Safety training materials and procedures ready for review and approval.',
      user: 'Emily Davis',
      timestamp: new Date(Date.now() - 9 * 60 * 60 * 1000).toISOString(),
      approvalType: 'work',
      taskName: 'Safety Protocol Development',
      stage: 'Installation Planning',
      attachments: [
        {
          id: 'att81',
          name: 'safety_protocols.pdf',
          type: 'document',
          url: '#',
          thumbnail: undefined
        },
        {
          id: 'att82',
          name: 'training_materials.zip',
          type: 'document',
          url: '#',
          thumbnail: undefined
        },
        {
          id: 'att83',
          name: 'safety_checklist.xlsx',
          type: 'document',
          url: '#',
          thumbnail: undefined
        }
      ]
    },
    {
      id: '24',
      type: 'approval',
      title: 'Vendor Contract Approved',
      description: 'Vendor contract for electrical components approved after legal review. All terms and conditions are acceptable and within budget constraints.',
      user: 'Robert Wilson',
      timestamp: new Date(Date.now() - 10 * 60 * 60 * 1000).toISOString(),
      approvalType: 'work',
      taskName: 'Vendor Contract Review',
      stage: 'Installation Planning',
      attachments: [
        {
          id: 'att84',
          name: 'vendor_contract.pdf',
          type: 'document',
          url: '#',
          thumbnail: undefined
        },
        {
          id: 'att85',
          name: 'legal_review.pdf',
          type: 'document',
          url: '#',
          thumbnail: undefined
        },
        {
          id: 'att86',
          name: 'contract_summary.xlsx',
          type: 'document',
          url: '#',
          thumbnail: undefined
        }
      ]
    },
    {
      id: '25',
      type: 'approval',
      title: 'Technical Specification Rejected',
      description: 'Technical specifications rejected due to non-compliance with industry standards. Several key requirements are missing and need to be addressed.',
      user: 'Mike Chen',
      timestamp: new Date(Date.now() - 11 * 60 * 60 * 1000).toISOString(),
      approvalType: 'work',
      taskName: 'Technical Specifications',
      stage: 'Installation Planning',
      attachments: [
        {
          id: 'att87',
          name: 'technical_rejection.pdf',
          type: 'document',
          url: '#',
          thumbnail: undefined
        },
        {
          id: 'att88',
          name: 'compliance_issues.xlsx',
          type: 'document',
          url: '#',
          thumbnail: undefined
        },
        {
          id: 'att89',
          name: 'required_changes.pdf',
          type: 'document',
          url: '#',
          thumbnail: undefined
        }
      ]
    },
    {
      id: '11',
      type: 'comment',
      title: 'Comment Added',
      description: 'Safety inspection completed for all charging stations. All safety protocols have been followed and documented. Ready for final review.',
      user: 'Emily Davis',
      timestamp: new Date(Date.now() - 3 * 60 * 60 * 1000).toISOString(),
      taskName: 'Safety Inspection',
      stage: 'In Installation',
      checklistName: 'Safety Inspection Checklist',
      attachments: [
        {
          id: 'att30',
          name: 'safety_inspection_report.pdf',
          type: 'document',
          url: '#',
          thumbnail: undefined
        },
        {
          id: 'att31',
          name: 'safety_checklist.xlsx',
          type: 'document',
          url: '#',
          thumbnail: undefined
        },
        {
          id: 'att32',
          name: 'inspection_photos.jpg',
          type: 'image',
          url: '#',
          thumbnail: '/images/image_2.jpg'
        },
        {
          id: 'att33',
          name: 'safety_video.mp4',
          type: 'document',
          url: '#',
          thumbnail: undefined
        }
      ]
    },
    {
      id: '12',
      type: 'comment',
      title: 'Comment Added',
      description: 'Electrical testing completed successfully. All circuits are functioning properly and meet safety standards. Test results and photos attached.',
      user: 'David Kim',
      timestamp: new Date(Date.now() - 4 * 60 * 60 * 1000).toISOString(),
      taskName: 'Electrical Testing',
      stage: 'In Installation',
      checklistName: 'Electrical Testing Checklist',
      attachments: [
        {
          id: 'att34',
          name: 'electrical_test_results.pdf',
          type: 'document',
          url: '#',
          thumbnail: undefined
        },
        {
          id: 'att35',
          name: 'circuit_diagrams.pdf',
          type: 'document',
          url: '#',
          thumbnail: undefined
        },
        {
          id: 'att36',
          name: 'electrical_photos.jpg',
          type: 'image',
          url: '#',
          thumbnail: '/images/image_3.webp'
        },
        {
          id: 'att37',
          name: 'voltage_readings.xlsx',
          type: 'document',
          url: '#',
          thumbnail: undefined
        }
      ]
    },
    {
      id: '13',
      type: 'comment',
      title: 'Comment Added',
      description: 'Software configuration completed for all charging stations. All systems are communicating properly and ready for integration testing.',
      user: 'Lisa Chen',
      timestamp: new Date(Date.now() - 5 * 60 * 60 * 1000).toISOString(),
      taskName: 'Software Configuration',
      stage: 'In Installation',
      checklistName: 'Software Configuration Checklist',
      attachments: [
        {
          id: 'att38',
          name: 'software_config.pdf',
          type: 'document',
          url: '#',
          thumbnail: undefined
        },
        {
          id: 'att39',
          name: 'system_logs.txt',
          type: 'document',
          url: '#',
          thumbnail: undefined
        },
        {
          id: 'att40',
          name: 'software_screenshot.png',
          type: 'image',
          url: '#',
          thumbnail: '/images/image_4.webp'
        },
        {
          id: 'att41',
          name: 'api_documentation.pdf',
          type: 'document',
          url: '#',
          thumbnail: undefined
        }
      ]
    },
    {
      id: '14',
      type: 'comment',
      title: 'Comment Added',
      description: 'Quality assurance testing completed. All charging stations meet quality standards and are ready for final approval.',
      user: 'Lisa Chen',
      timestamp: new Date(Date.now() - 6 * 60 * 60 * 1000).toISOString(),
      taskName: 'Quality Assurance',
      stage: 'In Installation',
      checklistName: 'Quality Assurance Checklist',
      attachments: [
        {
          id: 'att42',
          name: 'qa_report.pdf',
          type: 'document',
          url: '#',
          thumbnail: undefined
        },
        {
          id: 'att43',
          name: 'test_results.xlsx',
          type: 'document',
          url: '#',
          thumbnail: undefined
        },
        {
          id: 'att44',
          name: 'qa_photos.jpg',
          type: 'image',
          url: '#',
          thumbnail: '/images/image_1.jpg'
        },
        {
          id: 'att45',
          name: 'quality_metrics.pdf',
          type: 'document',
          url: '#',
          thumbnail: undefined
        }
      ]
    },
    {
      id: '15',
      type: 'comment',
      title: 'Comment Added',
      description: 'Customer training materials prepared and ready for review. All documentation and videos are complete.',
      user: 'Sarah Johnson',
      timestamp: new Date(Date.now() - 7 * 60 * 60 * 1000).toISOString(),
      taskName: 'Customer Training',
      stage: 'Installation Planning',
      checklistName: 'Training Materials Checklist',
      attachments: [
        {
          id: 'att46',
          name: 'training_manual.pdf',
          type: 'document',
          url: '#',
          thumbnail: undefined
        },
        {
          id: 'att47',
          name: 'training_video.mp4',
          type: 'document',
          url: '#',
          thumbnail: undefined
        },
        {
          id: 'att48',
          name: 'training_slides.pptx',
          type: 'document',
          url: '#',
          thumbnail: undefined
        },
        {
          id: 'att49',
          name: 'training_photos.jpg',
          type: 'image',
          url: '#',
          thumbnail: '/images/image_2.jpg'
        }
      ]
    }
  ]

  const [internalActivities, setInternalActivities] = useState<Activity[]>(activities.length > 0 ? activities : mockActivities)
  const allActivities = internalActivities

  // Mock tasks for approvals (tasks in "Under Review" stage)
  const mockUnderReviewTasks: Task[] = [
    {
      id: 'task-1',
      title: 'Site 31-40 Installation',
      description: 'Installation of charging stations at sites 31-40. All equipment has been installed and tested. Ready for final approval before moving to operational stage.',
      stage: 'in-installation' as ProjectStage,
      completed: false,
      dueDate: '2024-12-14',
      assignee: 'Mike Chen',
      priority: 'high',
      createdAt: '2024-11-30',
      updatedAt: '2024-12-01'
    },
    {
      id: 'task-2',
      title: 'Electrical Safety Inspection',
      description: 'Final electrical safety inspection for all installed equipment. All safety protocols have been followed and documented. Inspection report attached.',
      stage: 'in-installation' as ProjectStage,
      completed: false,
      dueDate: '2024-12-20',
      assignee: 'Emily Davis',
      priority: 'urgent',
      createdAt: '2024-12-01',
      updatedAt: '2024-12-02'
    },
    {
      id: 'task-3',
      title: 'Network Configuration',
      description: 'Configure network settings for all charging stations. Network connectivity tests completed successfully. Configuration files and test results attached.',
      stage: 'in-installation' as ProjectStage,
      completed: false,
      dueDate: '2024-12-15',
      assignee: 'David Kim',
      priority: 'medium',
      createdAt: '2024-12-02',
      updatedAt: '2024-12-03'
    },
    {
      id: 'task-4',
      title: 'Environmental Compliance Review',
      description: 'Environmental impact assessment completed. All compliance requirements have been met. Documentation and test results ready for review.',
      stage: 'in-installation' as ProjectStage,
      completed: false,
      dueDate: '2024-12-18',
      assignee: 'Alex Rodriguez',
      priority: 'high',
      createdAt: '2024-12-03',
      updatedAt: '2024-12-04'
    },
    {
      id: 'task-5',
      title: 'Customer Training Materials',
      description: 'Training materials and documentation prepared for customer onboarding. All videos, manuals, and guides are complete and ready for approval.',
      stage: 'in-installation' as ProjectStage,
      completed: false,
      dueDate: '2024-12-22',
      assignee: 'Sarah Johnson',
      priority: 'medium',
      createdAt: '2024-12-04',
      updatedAt: '2024-12-05'
    },
    {
      id: 'task-6',
      title: 'Quality Assurance Testing',
      description: 'QA testing completed for all charging stations. All quality standards have been met. Test reports and certification documents attached.',
      stage: 'in-installation' as ProjectStage,
      completed: false,
      dueDate: '2024-12-16',
      assignee: 'Lisa Chen',
      priority: 'high',
      createdAt: '2024-12-05',
      updatedAt: '2024-12-06'
    },
    {
      id: 'task-7',
      title: 'Site Security Assessment',
      description: 'Security assessment completed for all installation sites. Security protocols and access controls have been implemented and tested.',
      stage: 'in-installation' as ProjectStage,
      completed: false,
      dueDate: '2024-12-19',
      assignee: 'Robert Wilson',
      priority: 'urgent',
      createdAt: '2024-12-06',
      updatedAt: '2024-12-07'
    },
    {
      id: 'task-8',
      title: 'Maintenance Schedule Planning',
      description: 'Preventive maintenance schedule has been developed for all charging stations. Maintenance procedures and schedules are ready for review.',
      stage: 'in-installation' as ProjectStage,
      completed: false,
      dueDate: '2024-12-25',
      assignee: 'Jennifer Lee',
      priority: 'low',
      createdAt: '2024-12-07',
      updatedAt: '2024-12-08'
    }
  ]

  const underReviewTasks = tasks.filter(task => (task as any).status === 'under-review').length > 0 
    ? tasks.filter(task => (task as any).status === 'under-review') 
    : mockUnderReviewTasks

  const currentUserName = project?.manager || 'Sarah Johnson'
  const isMyApprovalTask = (task: Task) => {
    const assignees = (task.assignee || '')
      .split(',')
      .map(assignee => assignee.trim().toLowerCase())
      .filter(Boolean)
    return assignees.includes(currentUserName.toLowerCase())
  }
  const approverNames = useMemo(() => {
    const names = new Set<string>()
    underReviewTasks.forEach(task => {
      (task.assignee || '').split(',').forEach(a => {
        const name = a.trim()
        if (name) names.add(name)
      })
    })
    return Array.from(names).sort()
  }, [underReviewTasks])

  useEffect(() => {
    if (approvalFilter.length === 0 && approverNames.length > 0) {
      setApprovalFilter([approverNames[0]])
    }
  }, [approverNames, approvalFilter])

  const filteredApprovalTasks = useMemo(() => {
    if (approvalFilter.length === 0) return underReviewTasks
    return underReviewTasks.filter(task => {
      const assignees = (task.assignee || '').split(',').map(a => a.trim())
      return assignees.some(a => approvalFilter.includes(a))
    })
  }, [underReviewTasks, approvalFilter])

  // Mock checklist data for approval tasks
  const getMockChecklist = (taskId: string) => ({
    id: `checklist-${taskId}`,
    taskId: taskId,
    items: [
      {
        id: 'item-1',
        type: 'string' as const,
        label: 'Site Assessment Completed',
        value: '',
        required: true,
        assignee: 'Mike Chen',
        placeholder: 'Enter assessment details'
      },
      {
        id: 'item-2',
        type: 'select' as const,
        label: 'Safety Equipment Status',
        value: '',
        required: true,
        assignee: 'David Kim',
        options: ['All Present', 'Partially Available', 'Missing Items', 'Under Maintenance']
      },
      {
        id: 'item-3',
        type: 'date' as const,
        label: 'Completion Date',
        value: '',
        required: true,
        assignee: 'Sarah Johnson'
      },
      {
        id: 'item-4',
        type: 'image' as const,
        label: 'Site Photos',
        value: '',
        required: false,
        assignee: 'Alex Rodriguez'
      },
      {
        id: 'item-5',
        type: 'textarea' as const,
        label: 'Additional Notes',
        value: '',
        required: false,
        assignee: 'Sarah Johnson',
        placeholder: 'Enter any additional observations or comments'
      }
    ]
  })

  // eslint-disable-next-line @typescript-eslint/no-unused-vars
  const getActivityIcon = (type: Activity['type']) => {
    switch (type) {
      case 'task':
        return <FontAwesomeIcon icon={faCircleCheck} style={{ color: '#52c41a' }} />
      case 'comment':
        return <FontAwesomeIcon icon={faComment} style={{ color: '#1890ff' }} />
      case 'status':
        return <FontAwesomeIcon icon={faClock} style={{ color: '#faad14' }} />
      case 'assignment':
        return <FontAwesomeIcon icon={faUser} style={{ color: '#722ed1' }} />
      case 'timeline':
        return <FontAwesomeIcon icon={faHistory} style={{ color: '#13c2c2' }} />
      case 'approval':
        return <FontAwesomeIcon icon={faSquareCheck} style={{ color: '#52c41a' }} />
      case 'baseline':
        return <FontAwesomeIcon icon={faEdit} style={{ color: '#eb2f96' }} />
      default:
        return <FontAwesomeIcon icon={faUser} />
    }
  }

  // eslint-disable-next-line @typescript-eslint/no-unused-vars
  const getActivityColor = (type: Activity['type']) => {
    switch (type) {
      case 'task':
        return '#52c41a'
      case 'comment':
        return '#1890ff'
      case 'status':
        return '#faad14'
      case 'assignment':
        return '#722ed1'
      case 'timeline':
        return '#13c2c2'
      case 'approval':
        return '#52c41a'
      case 'baseline':
        return '#eb2f96'
      default:
        return '#666'
    }
  }

  const getActivityTypeLabel = (type: Activity['type']) => {
    switch (type) {
      case 'task':
        return 'TASK'
      case 'comment':
        return 'COMMENTS'
      case 'status':
        return 'HISTORY'
      case 'assignment':
        return 'ASSIGNMENT'
      case 'timeline':
        return 'HISTORY'
      case 'approval':
        return 'APPROVAL'
      case 'baseline':
        return 'HISTORY'
      default:
        return 'ACTIVITY'
    }
  }

  const formatTimestamp = (timestamp: string) => {
    const date = new Date(timestamp)
    return dayjs(timestamp).format('D MMM YYYY') + ' at ' + date.toLocaleTimeString('en-US', {
      hour: 'numeric',
      minute: '2-digit',
      hour12: true
    })
  }

  // Unused function - kept for potential future use
  //   // Unused function - kept for potential future use
  // const formatDateRange = (startDate: string, endDate?: string) => {
  //   const start = dayjs(startDate)
  //   const startFormatted = start.format('D MMM YYYY')
  //
  //   if (!endDate) {
  //     return startFormatted
  //   }
  //
  //   const end = dayjs(endDate)
  //   const endFormatted = end.format('D MMM YYYY')
  //
  //   return `${startFormatted} - ${endFormatted}`
  // }

  const getInitials = (name: string) => {
    return name.split(' ').map(n => n[0]).join('').toUpperCase()
  }

  const filterActivitiesByType = (type: string) => {
    if (type === 'all') {
      let filtered = allActivities
      if (activeTab === 'all') {
        if (scopeFilter === 'projects') {
          filtered = filtered.filter(activity => !activity.checklistName && activity.category !== 'milestone')
        } else if (scopeFilter === 'checklist') {
          filtered = filtered.filter(activity => Boolean(activity.checklistName))
        }
        if (selectedChecklistFilter.length > 0) {
          filtered = filtered.filter(activity =>
            activity.checklistName && selectedChecklistFilter.includes(activity.checklistName)
          )
        }
      }
      return filtered
    }
    if (type === 'comments') {
      let filtered = allActivities.filter(activity => activity.type === 'comment')
      // Apply checklist filter if selected
      if (activeTab === 'comments' && selectedChecklistFilter.length > 0) {
        filtered = filtered.filter(activity =>
          activity.checklistName && selectedChecklistFilter.includes(activity.checklistName)
        )
      }
      return filtered
    }
    if (type === 'timeline') {
      let filtered = allActivities.filter(activity => ['timeline', 'baseline', 'status'].includes(activity.type))
      if (activeTab === 'timeline') {
        if (scopeFilter === 'projects') {
          filtered = filtered.filter(activity => !activity.checklistName && activity.category !== 'milestone')
        } else if (scopeFilter === 'checklist') {
          filtered = filtered.filter(activity => Boolean(activity.checklistName))
        }
        if (selectedChecklistFilter.length > 0) {
          filtered = filtered.filter(activity =>
            activity.checklistName && selectedChecklistFilter.includes(activity.checklistName)
          )
        }
      }
      return filtered
    }
    if (type === 'approvals') return allActivities.filter(activity => activity.type === 'approval')
    return allActivities
  }

  // Build hierarchical Stage -> Checklist tree data matching template structure
  const stageChecklistTreeData = useMemo(() => {
    const stageOrder = [
      'Executive Project',
      'Permitting',
      'Installation Planning',
      'In Installation',
      'Take Station Live',
      'Operational'
    ]
    const stageMap = new Map<string, Set<string>>()

    allActivities.forEach(activity => {
      if (!activity.checklistName) return
      const stageName = activity.stage || 'General'
      if (!stageMap.has(stageName)) stageMap.set(stageName, new Set())
      stageMap.get(stageName)!.add(activity.checklistName)
    })

    const sortedStages = Array.from(stageMap.keys()).sort((a, b) => {
      const idxA = stageOrder.indexOf(a)
      const idxB = stageOrder.indexOf(b)
      if (idxA !== -1 && idxB !== -1) return idxA - idxB
      if (idxA !== -1) return -1
      if (idxB !== -1) return 1
      return a.localeCompare(b)
    })

    return sortedStages.map(stageName => ({
      title: stageName,
      value: `__stage__:${stageName}`,
      key: `__stage__:${stageName}`,
      children: Array.from(stageMap.get(stageName) || [])
        .sort()
        .map(checklistName => ({
          title: checklistName,
          value: checklistName,
          key: checklistName
        }))
    }))
  }, [allActivities])

  // eslint-disable-next-line @typescript-eslint/no-unused-vars
  const quickActions = [
    { emoji: '🎉', text: 'Looks good!' },
    { emoji: '👋', text: 'Need help?' },
    { emoji: '⛔', text: 'This is blocked...' },
    { emoji: '🔍', text: 'Can you clarify...?' }
  ]

  // eslint-disable-next-line @typescript-eslint/no-unused-vars
  const handleQuickAction = (text: string) => {
    setCommentText(text)
  }

  // eslint-disable-next-line @typescript-eslint/no-unused-vars
  const handleSendComment = () => {
    if (commentText.trim()) {
      const newComment: Activity = {
        id: 'new-comment-' + Date.now(),
        type: 'comment',
        title: 'Comment Added',
        description: commentText,
        user: 'Current User',
        timestamp: new Date().toISOString(),
        
      }
      setInternalActivities([newComment, ...internalActivities])
      setCommentText('')
    }
  }

  const handleEditComment = (activityId: string, currentText: string) => {
    setEditingCommentId(activityId)
    setEditingCommentText(currentText)
  }

  const handleSaveEdit = (activityId: string) => {
    if (editingCommentText.trim()) {
      setInternalActivities(prev => prev.map(a => 
        a.id === activityId ? { ...a, description: editingCommentText } : a
      ))
      setEditingCommentId(null)
      setEditingCommentText('')
    }
  }

  const handleCancelEdit = () => {
    setEditingCommentId(null)
    setEditingCommentText('')
  }

  const handleDeleteComment = (activityId: string) => {
    setInternalActivities(prev => prev.filter(a => a.id !== activityId))
  }

  const handleCardClick = (task: Task) => {
    setSelectedTask(task)
    setChecklistModalVisible(true)
  }

  const handleChecklistSave = (checklist: any) => {
    console.log('Checklist saved:', checklist)
    // Here you would typically save the checklist to your backend
  }

  const handleApproval = (taskId: string, action: 'approve' | 'reject', comment?: string) => {
    if (comment?.trim()) {
      // Approved/rejected from the checklist modal, which already collected the comment
      submitApproval(taskId, action, comment.trim())
      return
    }
    setApprovalTaskId(taskId)
    setApprovalAction(action)
    setApprovalComment('')
    setApprovalModalVisible(true)
  }

  const submitApproval = (taskId: string, action: 'approve' | 'reject', comment: string) => {
    setIsSubmittingApproval(true)
    
    // Simulate API delay
    setTimeout(() => {
      const task = underReviewTasks.find(t => t.id === taskId)
      const currentStage = task?.stage || 'installation'
      
      if (action === 'approve') {
        console.log('Approving task:', taskId, task?.title)
        
        if (onTaskUpdate) {
          onTaskUpdate(taskId, { 
            completed: true,
            comments: [
              ...(task?.comments || []),
              {
                id: `approval-${Date.now()}`,
                user: currentUserName,
                avatar: '',
                content: comment,
                approvalAction: 'approved' as const,
                timestamp: new Date().toISOString()
              }
            ]
          })
        }
        if (onTaskMove) {
          // Stay in current stage but set status to completed
          onTaskMove(taskId, currentStage, 'completed')
        }
        
        message.success('Task approved successfully.')
      } else {
        console.log('Rejecting task:', taskId, task?.title)
        
        if (onTaskUpdate) {
          onTaskUpdate(taskId, { 
            completed: false,
            comments: [
              ...(task?.comments || []),
              {
                id: `rejection-${Date.now()}`,
                user: currentUserName,
                avatar: '',
                content: comment,
                approvalAction: 'rejected' as const,
                timestamp: new Date().toISOString()
              }
            ]
          })
        }
        if (onTaskMove) {
          // Move back to working status in current stage
          onTaskMove(taskId, currentStage, 'working')
        }
        
        message.error('Task rejected.')
      }
      
      setIsSubmittingApproval(false)
      setApprovalModalVisible(false)
      setApprovalTaskId(null)
      setApprovalAction(null)
      setApprovalComment('')
    }, 600)
  }

  const handleConfirmApproval = () => {
    if (!approvalTaskId || !approvalAction || !approvalComment.trim()) {
      message.warning('Please enter a comment for the approval action.')
      return
    }
    submitApproval(approvalTaskId, approvalAction, approvalComment)
  }

  const renderTaskCard = (task: Task) => {
    return (
      <div
        key={task.id}
        onClick={() => handleCardClick(task)}
        style={{
          backgroundColor: '#F6F6F6',
          borderRadius: 6,
          padding: 8,
          marginBottom: 6,
          border: '1px solid #e1e5e9',
          position: 'relative',
          cursor: 'pointer',
          transition: 'all 0.2s ease'
        }}
        onMouseEnter={(e) => {
          e.currentTarget.style.backgroundColor = '#f0f0f0'
          e.currentTarget.style.transform = 'translateY(-1px)'
          e.currentTarget.style.boxShadow = '0 2px 8px rgba(0, 0, 0, 0.1)'
        }}
        onMouseLeave={(e) => {
          e.currentTarget.style.backgroundColor = '#F6F6F6'
          e.currentTarget.style.transform = 'translateY(0)'
          e.currentTarget.style.boxShadow = 'none'
        }}
      >
        {/* Checklist Heading */}
        <div style={{ marginBottom: 4, paddingRight: 120 }}>
          <Text strong style={{
            fontSize: 13,
            color: '#172b4d',
            fontWeight: 600
          }}>
            {task.title}
          </Text>
        </div>

        {/* Stage and Moved by Information - Same line */}
        <div style={{ marginBottom: 0 }}>
          <Text type="secondary" style={{ fontSize: 11, color: '#6b778c' }}>
            Stage: <Text strong style={{ color: '#172b4d' }}>{task.stage}</Text>
            {' • '}
            Moved by: <Text strong style={{ color: '#172b4d' }}>{(task as any).movedBy || (task.assignee || '').split(',')[0].trim() || 'Unknown'}</Text>
            {' • '}
            Approver: <Text strong style={{ color: '#1890ff' }}>{task.assignee || 'Unassigned'}</Text>
          </Text>
        </div>

        {/* Approval Actions - Positioned in right center */}
        <div style={{
          position: 'absolute',
          top: '50%',
          right: 8,
          transform: 'translateY(-50%)',
          display: 'flex',
          alignItems: 'center',
          gap: '8px'
        }}>
          <Tooltip title={!isMyApprovalTask(task) ? "Only the assigned reviewer can approve this task" : ""}>
            <Button
              type={isMyApprovalTask(task) ? "primary" : "default"}
              size="small"
              disabled={!isMyApprovalTask(task)}
              icon={<FontAwesomeIcon icon={faCheckCircle} style={{ fontSize: '12px' }} />}
              onClick={(e) => {
                e.stopPropagation()
                handleApproval(task.id, 'approve')
              }}
              style={{
                backgroundColor: isMyApprovalTask(task) ? '#52c41a' : '#f0f0f0',
                borderColor: isMyApprovalTask(task) ? '#52c41a' : '#d9d9d9',
                fontSize: '11px',
                fontWeight: 600,
                height: '28px',
                padding: '0 12px',
                borderRadius: '6px',
                boxShadow: isMyApprovalTask(task) ? '0 1px 3px rgba(0, 0, 0, 0.1)' : 'none',
                display: 'flex',
                alignItems: 'center',
                gap: '6px',
                transition: 'all 0.2s ease',
                border: isMyApprovalTask(task) ? 'none' : '1px solid #d9d9d9',
                color: isMyApprovalTask(task) ? 'white' : '#595959'
              }}
              className={!isMyApprovalTask(task) ? 'disabled-btn-override' : ''}
              onMouseEnter={(e) => {
                if (isMyApprovalTask(task)) {
                  e.currentTarget.style.backgroundColor = '#389e0d'
                  e.currentTarget.style.transform = 'translateY(-1px)'
                  e.currentTarget.style.boxShadow = '0 2px 6px rgba(0, 0, 0, 0.15)'
                }
              }}
              onMouseLeave={(e) => {
                if (isMyApprovalTask(task)) {
                  e.currentTarget.style.backgroundColor = '#52c41a'
                  e.currentTarget.style.transform = 'translateY(0)'
                  e.currentTarget.style.boxShadow = '0 1px 3px rgba(0, 0, 0, 0.1)'
                }
              }}
            >
              Accept
            </Button>
          </Tooltip>
          <Tooltip title={!isMyApprovalTask(task) ? "Only the assigned reviewer can reject this task" : ""}>
            <Button
              size="small"
              disabled={!isMyApprovalTask(task)}
              icon={<FontAwesomeIcon icon={faTimesCircle} style={{ fontSize: '12px' }} />}
              onClick={(e) => {
                e.stopPropagation()
                handleApproval(task.id, 'reject')
              }}
              style={{
                backgroundColor: isMyApprovalTask(task) ? '#FEF2F2' : '#f0f0f0',
                borderColor: isMyApprovalTask(task) ? '#F87171' : '#d9d9d9',
                color: isMyApprovalTask(task) ? '#DC2626' : '#595959',
                fontSize: '11px',
                fontWeight: 600,
                height: '28px',
                padding: '0 12px',
                borderRadius: '6px',
                boxShadow: isMyApprovalTask(task) ? '0 1px 3px rgba(0, 0, 0, 0.1)' : 'none',
                display: 'flex',
                alignItems: 'center',
                gap: '6px',
                transition: 'all 0.2s ease',
                border: '1px solid #d9d9d9'
              }}
              className={!isMyApprovalTask(task) ? 'disabled-btn-override' : ''}
              onMouseEnter={(e) => {
                if (isMyApprovalTask(task)) {
                  e.currentTarget.style.backgroundColor = '#FEE2E2'
                  e.currentTarget.style.transform = 'translateY(-1px)'
                  e.currentTarget.style.boxShadow = '0 2px 6px rgba(0, 0, 0, 0.15)'
                }
              }}
              onMouseLeave={(e) => {
                if (isMyApprovalTask(task)) {
                  e.currentTarget.style.backgroundColor = '#FEF2F2'
                  e.currentTarget.style.transform = 'translateY(0)'
                  e.currentTarget.style.boxShadow = '0 1px 3px rgba(0, 0, 0, 0.1)'
                }
              }}
            >
              Reject
            </Button>
          </Tooltip>
        </div>
      </div>
    )
  }

  const renderActivityItem = (activity: Activity) => (
    <div
      key={activity.id}
      style={{
        display: 'flex',
        alignItems: 'flex-start',
        gap: '12px',
        padding: '12px 0',
        borderBottom: '1px solid #e1e5e9',
        color: '#172b4d'
      }}
    >
      <Avatar
        size={32}
        style={{
          backgroundColor: '#27ae60',
          color: '#ffffff',
          flexShrink: 0,
          fontWeight: 600
        }}
      >
        {getInitials(activity.user)}
      </Avatar>

      <div style={{ flex: 1, minWidth: 0 }}>
        <div style={{ display: 'flex', alignItems: 'center', justifyContent: 'space-between', marginBottom: '4px' }}>
          <div style={{ display: 'flex', alignItems: 'center', gap: '8px', flex: 1, minWidth: 0 }}>
            <Text strong style={{
              fontSize: '14px',
              color: '#172b4d',
              textTransform: 'uppercase',
              whiteSpace: 'nowrap'
            }}>
              {activity.user}
            </Text>
            <Text style={{
              fontSize: '13px',
              color: '#6b778c',
              textTransform: 'lowercase',
              whiteSpace: 'nowrap',
              overflow: 'hidden',
              textOverflow: 'ellipsis',
              flex: 1
            }}>
              {activity.title.toLowerCase()}
            </Text>
          </div>

          <div style={{ display: 'flex', alignItems: 'center', gap: '6px' }}>
            <Tag
              style={{
                fontSize: '10px',
                padding: '0 8px',
                height: '18px',
                lineHeight: '16px',
                margin: 0,
                backgroundColor: 'transparent',
                border: '1px solid #e1e5e9',
                color: '#6b778c',
                borderRadius: '4px',
                textTransform: 'uppercase',
                fontWeight: 600,
                flexShrink: 0
              }}
            >
              {getActivityTypeLabel(activity.type)}
            </Tag>

            {/* 3 Dots Menu for Comments */}
            {activity.type === 'comment' && (
              <Dropdown
                menu={{
                  items: [
                    {
                      key: 'edit',
                      label: 'Edit',
                      icon: <FontAwesomeIcon icon={faEdit} />,
                      onClick: () => handleEditComment(activity.id, activity.description)
                    },
                    {
                      key: 'delete',
                      label: 'Delete',
                      icon: <FontAwesomeIcon icon={faCircleXmark} style={{ color: '#EB2139' }} />,
                      onClick: () => handleDeleteComment(activity.id),
                      danger: true
                    }
                  ]
                }}
                trigger={['click']}
                placement="bottomRight"
              >
                <Button
                  type="text"
                  size="small"
                  icon={<FontAwesomeIcon icon={faEllipsisVertical} />}
                  style={{
                    width: '24px',
                    height: '24px',
                    padding: '0',
                    border: 'none',
                    backgroundColor: 'transparent',
                    color: '#6b778c',
                    display: 'flex',
                    alignItems: 'center',
                    justifyContent: 'center'
                  }}
                />
              </Dropdown>
            )}
          </div>
        </div>

        <Text style={{
          fontSize: '12px',
          color: '#6b778c',
          display: 'block',
          marginBottom: '6px'
        }}>
          {formatTimestamp(activity.timestamp)}
        </Text>



        {/* Show edit input if editing, otherwise show description */}
        {editingCommentId === activity.id ? (
          <div style={{ marginBottom: '6px' }}>
            <TextArea
              value={editingCommentText}
              onChange={(e) => setEditingCommentText(e.target.value)}
              autoSize={{ minRows: 2, maxRows: 4 }}
              style={{
                border: '1px solid #e1e5e9',
                borderRadius: '6px',
                fontSize: '13px',
                resize: 'none',
                backgroundColor: '#ffffff',
                color: '#172b4d',
                marginBottom: '8px'
              }}
            />
            <div style={{ display: 'flex', gap: '8px' }}>
              <Button
                type="primary"
                size="small"
                onClick={() => handleSaveEdit(activity.id)}
                style={{
                  fontSize: '12px',
                  height: '28px',
                  padding: '0 12px'
                }}
              >
                Save
              </Button>
              <Button
                size="small"
                onClick={handleCancelEdit}
                style={{
                  fontSize: '12px',
                  height: '28px',
                  padding: '0 12px'
                }}
              >
                Cancel
              </Button>
            </div>
          </div>
        ) : (
          <Text style={{
            fontSize: '13px',
            color: '#172b4d',
            lineHeight: '1.4',
            display: 'block',
            marginBottom: '6px'
          }}>
            {activity.description}
          </Text>
        )}

        {activity.taskName && (
          <div style={{
            display: 'flex',
            alignItems: 'center',
            gap: '8px',
            marginBottom: '6px',
            padding: '6px 10px',
            backgroundColor: '#f4f5f7',
            borderRadius: '4px',
            width: 'fit-content'
          }}>
            <FontAwesomeIcon icon={faFileLines} style={{ fontSize: '12px', color: '#6b778c' }} />
            <Text style={{ fontSize: '12px', color: '#172b4d', fontWeight: 500 }}>
              {activity.taskName}
            </Text>
            {activity.checklistName && (
              <Text style={{ fontSize: '11px', color: '#1890ff', fontWeight: 500 }}>
                • {activity.checklistName}
              </Text>
            )}
            {activity.stage && (
              <Text style={{ fontSize: '11px', color: '#6b778c' }}>
                • {activity.stage}
              </Text>
            )}
          </div>
        )}

        {/* Attachments Section */}
        {activity.attachments && activity.attachments.length > 0 && (
          <div style={{ marginTop: '8px' }}>
            <AttachmentGallery
              attachments={activity.attachments.map(att => ({
                id: att.id,
                url: (att.url && att.url !== '#') ? att.url : (att.thumbnail || att.url),
                fileName: att.name,
                name: att.name,
                fileType: att.type,
              }))}
              title=""
              emptyMessage=""
              simpleMode={true}
              showDetails={false}
            />
          </div>
        )}

        {/* Special rendering for approval activities */}
        {activity.type === 'approval' && (
          <div style={{ marginTop: '12px' }}>
            <div style={{
              padding: '12px',
              backgroundColor: '#F6F6F6',
              borderRadius: '8px',
              border: '1px solid #e1e5e9',
              display: 'flex',
              flexDirection: 'column',
              gap: '12px'
            }}>
              <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center' }}>
                <Text strong style={{ fontSize: '13px', color: '#172b4d' }}>
                  {activity.title}
                </Text>
                {activity.approvalType && (
                  <Tag color="blue" style={{ fontSize: '10px', margin: 0, textTransform: 'uppercase' }}>
                    {activity.approvalType}
                  </Tag>
                )}
              </div>
              
              <div style={{ display: 'flex', alignItems: 'center', justifyContent: 'space-between', gap: '8px' }}>
                {(() => {
                  const task = tasks.find(t => t.title === activity.taskName) || (activity.id ? tasks.find(t => t.id === activity.id) : null);
                  const isDisabled = task ? !isMyApprovalTask(task) : false;
                  const taskId = task?.id || activity.id;
                  const approverName = task?.assignee || 'Unassigned';

                  return (
                    <>
                      <div style={{ display: 'flex', alignItems: 'center', gap: '4px' }}>
                        <Text style={{ fontSize: '11px', color: '#6b778c' }}>Approver:</Text>
                        <Text strong style={{ fontSize: '11px', color: '#1890ff' }}>{approverName}</Text>
                      </div>
                      <div style={{ display: 'flex', gap: '8px' }}>
                      <Tooltip title={isDisabled ? "Only the assigned reviewer can approve this task" : ""}>
                        <Button 
                          type={isDisabled ? "default" : "primary"} 
                          size="small"
                          disabled={isDisabled}
                          icon={<FontAwesomeIcon icon={faCheckCircle} style={{ fontSize: '12px' }} />}
                          onClick={() => handleApproval(taskId, 'approve')}
                          style={{ 
                            backgroundColor: isDisabled ? '#f0f0f0' : '#52c41a', 
                            borderColor: isDisabled ? '#d9d9d9' : '#52c41a',
                            color: isDisabled ? '#595959' : 'white',
                            fontSize: '11px',
                            height: '28px',
                            borderRadius: '6px',
                            border: isDisabled ? '1px solid #d9d9d9' : 'none'
                          }}
                          className={isDisabled ? 'disabled-btn-override' : ''}
                        >
                          Accept
                        </Button>
                      </Tooltip>
                      <Tooltip title={isDisabled ? "Only the assigned reviewer can reject this task" : ""}>
                        <Button 
                          size="small"
                          disabled={isDisabled}
                          icon={<FontAwesomeIcon icon={faTimesCircle} style={{ fontSize: '12px' }} />}
                          onClick={() => handleApproval(taskId, 'reject')}
                          style={{ 
                            backgroundColor: isDisabled ? '#f0f0f0' : '#FEF2F2',
                            color: isDisabled ? '#595959' : '#DC2626',
                            borderColor: isDisabled ? '#d9d9d9' : '#F87171',
                            fontSize: '11px',
                            height: '28px',
                            borderRadius: '6px'
                          }}
                          className={isDisabled ? 'disabled-btn-override' : ''}
                        >
                          Reject
                        </Button>
                      </Tooltip>
                      </div>
                    </>
                  );
                })()}
              </div>
            </div>
          </div>
        )}
      </div>
    </div>
  )

  const renderTabContent = (type: string) => {
    if (type === 'approvals') {
      if (underReviewTasks.length === 0) {
        return (
          <div style={{
            textAlign: 'center',
            padding: '30px 20px',
            color: '#6b778c',
            backgroundColor: '#f4f5f7',
            borderRadius: '6px',
            margin: '6px 0'
          }}>
            <FontAwesomeIcon icon={faSquareCheck} style={{ fontSize: '24px', marginBottom: '8px', color: '#c1c7d0' }} />
            <div style={{ fontSize: '14px', color: '#6b778c' }}>
              No tasks pending approval
            </div>
            <div style={{ fontSize: '12px', color: '#97a0af', marginTop: '4px' }}>
              No tasks are currently awaiting review
            </div>
          </div>
        )
      }

      if (filteredApprovalTasks.length === 0) {
        return (
          <div style={{
            textAlign: 'center',
            padding: '30px 20px',
            color: '#6b778c',
            backgroundColor: '#f4f5f7',
            borderRadius: '6px',
            margin: '6px 0'
          }}>
            <FontAwesomeIcon icon={faSquareCheck} style={{ fontSize: '24px', marginBottom: '8px', color: '#c1c7d0' }} />
            <div style={{ fontSize: '14px', color: '#6b778c' }}>
              No approvals found
            </div>
            <div style={{ fontSize: '12px', color: '#97a0af', marginTop: '4px' }}>
              No tasks are currently under review for this filter
            </div>
          </div>
        )
      }

      return (
        <div style={{ display: 'flex', flexDirection: 'column' }}>
          {filteredApprovalTasks.map(renderTaskCard)}
        </div>
      )
    }

    const filteredActivities = filterActivitiesByType(type)

    if (filteredActivities.length === 0) {
      return (
        <div style={{
          textAlign: 'center',
          padding: '30px 20px',
          color: '#6b778c',
          backgroundColor: '#f4f5f7',
          borderRadius: '6px',
          margin: '6px 0'
        }}>
          <FontAwesomeIcon icon={faBell} style={{ fontSize: '24px', marginBottom: '8px', color: '#c1c7d0' }} />
          <div style={{ fontSize: '14px', color: '#6b778c' }}>
            No {type === 'all' ? 'activities' : type} found
          </div>
          <div style={{ fontSize: '12px', color: '#97a0af', marginTop: '4px' }}>
            {type === 'all' ? 'New activities will appear here' :
              type === 'comments' ? 'Comments will appear here' :
                type === 'timeline' ? 'Timeline updates will appear here' :
                  'Approval requests will appear here'}
          </div>
        </div>
      )
    }

    return (
      <div style={{ display: 'flex', flexDirection: 'column' }}>
        {filteredActivities.map(renderActivityItem)}
      </div>
    )
  }

  return (
    <>
    <Modal
      title={
        <div style={{
          display: 'flex',
          alignItems: 'center',
          gap: '8px',
          color: '#172b4d',
          fontSize: '18px',
          fontWeight: 600
        }}>
          <span>Activity</span>
        </div>
      }
      open={visible}
      onCancel={onClose}
      maskClosable={true}
      footer={null}
      width={800}
      destroyOnHidden
      style={{ top: 20 }}
      styles={{ body: {
        padding: '0',
        backgroundColor: '#ffffff',
        borderRadius: '8px',
        maxHeight: 'calc(100vh - 200px)',
        display: 'flex',
        flexDirection: 'column',
        overflow: 'hidden'
      } }}
    >
      {/* Tabs */}
      <div style={{
        backgroundColor: '#ffffff',
        borderBottom: '1px solid #e1e5e9',
        padding: '0 20px',
        flexShrink: 0
      }}>
        <div style={{
          display: 'flex',
          alignItems: 'center',
          justifyContent: 'space-between',
          borderBottom: '1px solid #e1e5e9'
        }}>
          <Tabs
            activeKey={activeTab}
            onChange={(key) => {
              setActiveTab(key)
              // Reset filters when switching tabs
              if (key !== 'all' && key !== 'timeline') {
                setScopeFilter('all')
              }
              if (key !== 'all' && key !== 'comments' && key !== 'timeline') {
                setSelectedChecklistFilter([])
              }
            }}
            size="small"
            style={{ margin: 0 }}
            tabBarStyle={{
              margin: 0,
              borderBottom: 'none'
            }}
            tabBarGutter={32}
          >
            <TabPane
              tab={
                <span style={{
                  fontSize: '13px',
                  fontWeight: 500,
                  color: activeTab === 'all' ? '#172b4d' : '#6b778c'
                }}>
                  All ({filterActivitiesByType('all').length})
                </span>
              }
              key="all"
            />
            <TabPane
              tab={
                <span style={{
                  fontSize: '13px',
                  fontWeight: 500,
                  color: activeTab === 'comments' ? '#172b4d' : '#6b778c'
                }}>
                  Comments ({filterActivitiesByType('comments').length})
                </span>
              }
              key="comments"
            />
            <TabPane
              tab={
                <span style={{
                  fontSize: '13px',
                  fontWeight: 500,
                  color: activeTab === 'timeline' ? '#172b4d' : '#6b778c'
                }}>
                  Activity ({filterActivitiesByType('timeline').length})
                </span>
              }
              key="timeline"
            />
            <TabPane
              tab={
                <span style={{
                  fontSize: '13px',
                  fontWeight: 500,
                  color: activeTab === 'approvals' ? '#172b4d' : '#6b778c'
                }}>
                  Approvals ({underReviewTasks.length})
                </span>
              }
              key="approvals"
            />
          </Tabs>

          {activeTab === 'approvals' ? (
            <Select
              mode="multiple"
              maxTagCount="responsive"
              placeholder="Select approvers"
              value={approvalFilter}
              onChange={(value) => setApprovalFilter(value)}
              size="small"
              style={{ minWidth: 200 }}
              options={approverNames.map(name => ({
                value: name,
                label: `${name} (${underReviewTasks.filter(t => (t.assignee || '').includes(name)).length})`
              }))}
            />
          ) : (
            <div style={{ display: 'flex', alignItems: 'center', gap: '8px' }}>
              {(activeTab === 'all' || activeTab === 'comments' || activeTab === 'timeline') && (() => {
                const activeFilterCount =
                  ((activeTab === 'all' || activeTab === 'timeline') && scopeFilter !== 'all' ? 1 : 0) +
                  selectedChecklistFilter.length;
                return (
                  <Popover
                    open={filterPopoverOpen}
                    onOpenChange={setFilterPopoverOpen}
                    trigger="click"
                    placement="bottomRight"
                    zIndex={1500}
                    content={
                      <div style={{ width: 320, display: 'flex', flexDirection: 'column', gap: '12px', padding: '4px 0' }}>
                        <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center' }}>
                          <Text strong style={{ fontSize: '13px', color: '#172b4d' }}>Filters</Text>
                          {activeFilterCount > 0 && (
                            <Button
                              type="link"
                              size="small"
                              onClick={() => {
                                setScopeFilter('all');
                                setSelectedChecklistFilter([]);
                              }}
                              style={{ padding: 0, height: 'auto', fontSize: '12px', color: '#E23151' }}
                            >
                              Clear all
                            </Button>
                          )}
                        </div>

                        {(activeTab === 'all' || activeTab === 'timeline') && (
                          <div style={{ display: 'flex', flexDirection: 'column', gap: '6px' }}>
                            <Text style={{ fontSize: '12px', color: '#6b778c', fontWeight: 500 }}>
                              Scope
                            </Text>
                            <Radio.Group
                              value={scopeFilter === 'all' ? undefined : scopeFilter}
                              onChange={(e) => {
                                const val = e.target.value as 'checklist' | 'projects';
                                setScopeFilter(val);
                                if (val === 'projects') {
                                  setSelectedChecklistFilter([]);
                                }
                              }}
                            >
                              <Radio value="checklist">Checklist</Radio>
                              <Radio value="projects">Projects</Radio>
                            </Radio.Group>
                          </div>
                        )}

                        {!((activeTab === 'all' || activeTab === 'timeline') && scopeFilter === 'projects') && (
                          <div style={{ display: 'flex', flexDirection: 'column', gap: '6px' }}>
                            <Text style={{ fontSize: '12px', color: '#6b778c', fontWeight: 500 }}>
                              Checklist (by Stage)
                            </Text>
                            <TreeSelect
                              treeData={stageChecklistTreeData}
                              value={selectedChecklistFilter}
                              onChange={(values: string[]) => setSelectedChecklistFilter(values || [])}
                              treeCheckable
                              showCheckedStrategy={TreeSelect.SHOW_CHILD}
                              treeDefaultExpandAll
                              allowClear
                              showSearch
                              placeholder="All Stages & Checklists"
                              maxTagCount="responsive"
                              size="small"
                              style={{ width: '100%' }}
                              dropdownStyle={{ maxHeight: 320, overflow: 'auto', zIndex: 2000 }}
                            />
                          </div>
                        )}
                      </div>
                    }
                  >
                    <Button
                      type="default"
                      size="small"
                      icon={<FontAwesomeIcon icon={faFilter} style={{ fontSize: '11px' }} />}
                      style={{
                        fontSize: '12px',
                        height: '28px',
                        padding: '0 10px',
                        display: 'inline-flex',
                        alignItems: 'center',
                        gap: '6px',
                        ...(activeFilterCount > 0 ? {
                          borderColor: '#E23151',
                          color: '#E23151',
                          backgroundColor: '#fff1f2',
                          fontWeight: 500
                        } : {
                          color: '#595959'
                        })
                      }}
                    >
                      Filter{activeFilterCount > 0 ? ` (${activeFilterCount})` : ''}
                    </Button>
                  </Popover>
                );
              })()}
              <Dropdown
                menu={{
                  items: [
                    { key: 'newest', label: 'Newest first' },
                    { key: 'oldest', label: 'Oldest first' }
                  ]
                }}
                trigger={['click']}
              >
                <Button
                  type="text"
                  size="small"
                  icon={<FontAwesomeIcon icon={faCaretDown} />}
                  style={{ color: '#6b778c' }}
                >
                  Sort
                </Button>
              </Dropdown>
            </div>
          )}
        </div>
      </div>

      {/* Active filter pills bar (shown only when filters are applied) */}
      {(activeTab === 'all' || activeTab === 'comments' || activeTab === 'timeline') &&
        (((activeTab === 'all' || activeTab === 'timeline') && scopeFilter !== 'all') || selectedChecklistFilter.length > 0) && (
        <div style={{
          backgroundColor: '#fafafa',
          borderBottom: '1px solid #e1e5e9',
          padding: '8px 20px',
          display: 'flex',
          alignItems: 'center',
          flexWrap: 'wrap',
          gap: '6px',
          flexShrink: 0
        }}>
          <Text style={{ fontSize: '11.5px', color: '#6b778c', fontWeight: 500, marginRight: '4px' }}>
            Active filters:
          </Text>
          {(activeTab === 'all' || activeTab === 'timeline') && scopeFilter !== 'all' && (
            <Tag
              closable
              onClose={() => setScopeFilter('all')}
              style={{ margin: 0, fontSize: '11.5px', borderColor: '#E23151', color: '#E23151', backgroundColor: '#fff1f2' }}
            >
              {scopeFilter === 'checklist' ? 'Checklist' : 'Projects'}
            </Tag>
          )}
          {selectedChecklistFilter.map(name => (
            <Tag
              key={name}
              closable
              onClose={() => setSelectedChecklistFilter(prev => prev.filter(n => n !== name))}
              style={{ margin: 0, fontSize: '11.5px', borderColor: '#d9d9d9', color: '#262626', backgroundColor: '#ffffff' }}
            >
              {name}
            </Tag>
          ))}
          <Button
            type="link"
            size="small"
            onClick={() => {
              setScopeFilter('all');
              setSelectedChecklistFilter([]);
            }}
            style={{ fontSize: '11.5px', padding: '0 4px', height: 'auto', color: '#E23151' }}
          >
            Clear all
          </Button>
        </div>
      )}

      {/* Comment Input Section (for Comments and All tabs) - COMMENTED OUT */}
      {/* 
      {(activeTab === 'comments' || activeTab === 'all') && (
        <div style={{ 
          backgroundColor: '#ffffff',
          borderBottom: '1px solid #e1e5e9',
          padding: '12px 20px'
        }}>
          <div style={{ display: 'flex', gap: '12px' }}>
            <Avatar 
              size={32}
              style={{ backgroundColor: '#0052cc', flexShrink: 0 }}
            >
              TIM
            </Avatar>
            
            <div style={{ flex: 1, position: 'relative' }}>
              <TextArea
                value={commentText}
                onChange={(e) => setCommentText(e.target.value)}
                placeholder="Add a comment..."
                autoSize={{ minRows: 3, maxRows: 6 }}
                style={{
                  border: '1px solid #e1e5e9',
                  borderRadius: '6px',
                  fontSize: '13px',
                  resize: 'none',
                  backgroundColor: '#ffffff',
                  color: '#172b4d',
                  paddingRight: '40px'
                }}
              />
              
              <Button
                type="text"
                size="small"
                icon={<PaperClipOutlined />}
                style={{
                  position: 'absolute',
                  top: '8px',
                  right: '8px',
                  width: '24px',
                  height: '24px',
                  padding: '0',
                  border: 'none',
                  backgroundColor: 'transparent',
                  color: '#6b778c',
                  display: 'flex',
                  alignItems: 'center',
                  justifyContent: 'center'
                }}
                onClick={() => {
                  console.log('Attachment button clicked')
                }}
              />
              
              <div style={{ 
                display: 'flex', 
                alignItems: 'center', 
                gap: '8px', 
                marginTop: '6px',
                flexWrap: 'wrap'
              }}>
                {quickActions.map((action, index) => (
                  <Button
                    key={index}
                    type="text"
                    size="small"
                    onClick={() => handleQuickAction(action.text)}
                    style={{
                      fontSize: '12px',
                      color: '#6b778c',
                      padding: '4px 8px',
                      height: 'auto',
                      border: '1px solid #e1e5e9',
                      borderRadius: '4px'
                    }}
                  >
                    <span style={{ marginRight: '4px' }}>{action.emoji}</span>
                    {action.text}
                  </Button>
                ))}
                <Button
                  type="text"
                  size="small"
                  icon={<FontAwesomeIcon icon={faCaretDown} />}
                  style={{
                    fontSize: '12px',
                    color: '#6b778c',
                    padding: '4px 8px',
                    height: 'auto'
                  }}
                />
              </div>
            </div>
          </div>
        </div>
      )}
      */}

      {/* Activities List */}
      <div style={{
        flex: 1,
        overflowY: 'auto',
        overflowX: 'hidden',
        padding: '12px 20px',
        backgroundColor: '#ffffff',
        minHeight: 0
      }}>
        {renderTabContent(activeTab)}
      </div>
    </Modal>

    {/* Checklist Modal */}
    {selectedTask && (
      <ChecklistModal
        visible={checklistModalVisible}
        onClose={() => {
          setChecklistModalVisible(false)
          setSelectedTask(null)
        }}
        task={selectedTask}
        checklist={getMockChecklist(selectedTask.id)}
        onSave={handleChecklistSave}
        onTaskUpdate={onTaskUpdate}
        isCompletedState={true}
        onApprove={(taskId, comment) => handleApproval(taskId, 'approve', comment)}
        onReject={(taskId, comment) => handleApproval(taskId, 'reject', comment)}
        project={project}
        onProjectUpdate={onProjectUpdate}
        allTasks={tasks}
        openFCModalForMilestone={openFCModalForMilestone}
      />
    )}

      {/* Approval Confirmation Modal */}
      <Modal
        title={
          <div style={{ display: 'flex', alignItems: 'center', gap: '12px' }}>
            <div style={{ 
              width: '36px', 
              height: '36px', 
              borderRadius: '50%', 
              backgroundColor: approvalAction === 'approve' ? '#E6F7FF' : '#FFF1F0',
              display: 'flex',
              alignItems: 'center',
              justifyContent: 'center'
            }}>
              <FontAwesomeIcon 
                icon={approvalAction === 'approve' ? faCheckCircle : faTimesCircle} 
                style={{ color: approvalAction === 'approve' ? '#1890ff' : '#ff4d4f', fontSize: '18px' }} 
              />
            </div>
            <span style={{ fontSize: '16px', fontWeight: 600 }}>
              {approvalAction === 'approve' ? 'Confirm Approval' : 'Confirm Rejection'}
            </span>
          </div>
        }
        open={approvalModalVisible}
        onCancel={() => !isSubmittingApproval && setApprovalModalVisible(false)}
        footer={[
          <Button key="cancel" onClick={() => setApprovalModalVisible(false)} disabled={isSubmittingApproval}>
            Cancel
          </Button>,
          <Button 
            key="confirm" 
            type="primary" 
            danger={approvalAction === 'reject'}
            loading={isSubmittingApproval}
            onClick={handleConfirmApproval}
            style={{
              backgroundColor: approvalAction === 'approve' ? '#52c41a' : '#ff4d4f',
              borderColor: approvalAction === 'approve' ? '#52c41a' : '#ff4d4f'
            }}
          >
            {approvalAction === 'approve' ? 'Approve' : 'Reject'}
          </Button>
        ]}
        width={400}
        centered
        destroyOnHidden
      >
        <div style={{ marginTop: '12px' }}>
          <Text style={{ fontSize: '14px', color: '#4a5568', display: 'block', marginBottom: '16px' }}>
            Please provide a {approvalAction === 'approve' ? 'comment' : 'reason'} for this {approvalAction === 'approve' ? 'approval' : 'rejection'}.
          </Text>
          <TextArea
            rows={4}
            value={approvalComment}
            onChange={(e) => setApprovalComment(e.target.value)}
            placeholder={approvalAction === 'approve' ? "Enter approval comments..." : "Enter reason for rejection..."}
            style={{ borderRadius: '8px' }}
          />
        </div>
      </Modal>
  </>
  )
}

export default ActivityModal 
