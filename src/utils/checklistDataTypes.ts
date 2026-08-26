export const getDataTypeOptions = () => [
  { value: 'boolean', label: 'Yes / No' },
  { value: 'text', label: 'Text' },
  { value: 'number', label: 'Number' },
  { value: 'date', label: 'Date' },
  { value: 'textarea', label: 'Long Text' },
  { value: 'image', label: 'Image' },
  { value: 'media', label: 'Media' },
  { value: 'multiple_choice', label: 'Multiple Choice' },
  { value: 'radio', label: 'Radio' },
  { value: 'checkbox', label: 'Checkbox' },
  { value: 'dropdown', label: 'Dropdown' },
  { value: 'none', label: 'None' },
  { value: 'three_phase_voltage', label: '3 Phase Voltage' },
  { value: 'email', label: 'Email' }
]

export const getDataTypeLabel = (dataType?: string): string => {
  if (!dataType) return 'None'
  const option = getDataTypeOptions().find((opt) => opt.value === dataType)
  return option ? option.label : dataType.charAt(0).toUpperCase() + dataType.slice(1).replace(/_/g, ' ')
}

export const getDataTypeColor = (dataType?: string): string => {
  const colorMap: Record<string, string> = {
    text: 'blue',
    textarea: 'cyan',
    email: 'cyan',
    multiple_choice: 'purple',
    radio: 'purple',
    checkbox: 'purple',
    dropdown: 'purple',
    none: 'default',
    boolean: 'default',
    three_phase_voltage: 'geekblue',
    image: 'green',
    media: 'green',
    number: 'orange',
    date: 'magenta',
  }
  return colorMap[dataType || 'none'] || 'default'
}

export const THREE_PHASE_VOLTAGE_FIELDS = ['L-N', 'L-E', 'L-L', 'N-E'] as const

export const CHOICE_DATA_TYPES = ['multiple_choice', 'radio', 'checkbox', 'dropdown'] as const

/** Text / number / date / media / image can have multiple slots (+ Add Another) */
export const MULTI_INPUT_DATA_TYPES = ['text', 'number', 'date', 'media', 'image'] as const

/** Max response + remarks rows for text / number / date */
export const MAX_MULTI_INPUT_SLOTS = 4

/** Media / image can keep adding attachment + remarks rows */
export const MAX_MEDIA_ATTACHMENT_SLOTS = 20

export const isMediaAttachmentType = (dataType?: string) =>
  dataType === 'media' || dataType === 'image'

export const maxMultiInputSlots = (dataType?: string) =>
  isMediaAttachmentType(dataType) || dataType === 'document' || dataType === 'Document'
    ? MAX_MEDIA_ATTACHMENT_SLOTS
    : MAX_MULTI_INPUT_SLOTS

/** Media always has per-slot remarks; text/number/date only after + Add Another. */
export const showsPerSlotRemarks = (dataType?: string, slotCount = 1) =>
  isMediaAttachmentType(dataType) ||
  dataType === 'document' ||
  dataType === 'Document' ||
  dataType === 'image' ||
  dataType === 'media' ||
  slotCount > 1

export const usesTaskOptions = (dataType?: string): boolean =>
  !!dataType &&
  ((CHOICE_DATA_TYPES as readonly string[]).includes(dataType) ||
    (MULTI_INPUT_DATA_TYPES as readonly string[]).includes(dataType))
