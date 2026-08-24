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

/** Text / number / date can have multiple response slots (+ Add Another), max 4 */
export const MULTI_INPUT_DATA_TYPES = ['text', 'number', 'date'] as const

export const usesTaskOptions = (dataType?: string): boolean =>
  !!dataType &&
  ((CHOICE_DATA_TYPES as readonly string[]).includes(dataType) ||
    (MULTI_INPUT_DATA_TYPES as readonly string[]).includes(dataType))
