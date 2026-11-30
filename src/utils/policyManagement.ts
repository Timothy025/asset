export type PolicyWorkType = 'Preventive Maintenance' | 'Reactive Maintenance'
export type PolicyNarrowField = 'oem' | 'chargerType'
export type PolicyHierarchyLevel =
  | 'root'
  | 'country'
  | 'region'
  | 'state'
  | 'city'
  | 'station'
  | 'chargePoint'
export type PolicyStatus = 'active' | 'fallback'

export interface PolicyNarrowCondition {
  field: PolicyNarrowField
  operator: 'is'
  values: string[]
}

export interface PolicyPairRank {
  otherPolicyId: string
  winnerPolicyId: string
}

export interface PolicyHierarchyNode {
  title: string
  key: string
  value: string
  level: PolicyHierarchyLevel
  children?: PolicyHierarchyNode[]
}

export interface PMPolicy {
  id: string
  policyName?: string
  name: string
  appliesTo: PolicyWorkType[]
  approver1?: string
  approver2?: string
  leadAssignee?: string
  assignee?: string | string[]
  reactiveApprover1?: string
  reactiveApprover2?: string
  reactiveLeadAssignee?: string
  reactiveAssignee?: string | string[]
  reactiveWorkScopes?: Array<{
    scope: string
    priority: 'Critical' | 'High' | 'Medium' | 'Low'
    sla: string
    workflow?: string
  }>
  works?: Array<{
    name: string
    templateTitle?: string
    frequency?: number | string
  }>
  assetCarePlan?: Array<{
    work: string
    frequency?: number | string
    frequencyValue?: number
    frequencyUnit?: PmFrequencyUnit
    frequencyMonths?: number
    templateId?: string
    templateTitle?: string
  }>
  workNames?: string[]
  hierarchyKey: string
  hierarchyKeys: string[]
  hierarchyLabel: string
  hierarchyLevel: PolicyHierarchyLevel
  hierarchyPath: string
  conditions: PolicyNarrowCondition[]
  status: PolicyStatus
  isDefault?: boolean
  pairRanks?: PolicyPairRank[]
  createdAt: string
  /** Legacy PM-frequency fields kept so older stored rows still type-check. */
  frequency?: number | string
  frequencyValue?: number
  frequencyUnit?: PmFrequencyUnit
  templateId?: string
  templateTitle?: string
  targetType?: 'Station' | 'Asset'
  assetType?: 'Chargers' | 'Spares'
  spareTypes?: string[]
  chargerCategory?: 'AC' | 'DC' | 'All'
  oems?: string[]
}

export const POLICY_STORAGE_KEY = 'approver-policies-v10'
export const MAINTENANCE_POLICY_STORAGE_KEY = 'pm-policies-list-v6'

export interface MaintenancePolicy {
  id: string
  policyName?: string
  name: string
  workNames?: string[]
  frequency: number
  templateId: string
  templateTitle: string
  workType?: 'Station' | 'Charger'
  hierarchyKey?: string
  hierarchyKeys?: string[]
  hierarchyLabel?: string
  hierarchyLevel?: PolicyHierarchyLevel
  hierarchyPath?: string
  conditions?: PolicyNarrowCondition[]
  createdAt: string
  assetCarePlan?: Array<{
    work: string
    frequency?: number | string
    frequencyValue?: number
    frequencyUnit?: PmFrequencyUnit
    frequencyMonths?: number
    templateId?: string
    templateTitle?: string
  }>
  /** Legacy PM-scope fields kept so older stored rows still type-check. */
  targetType?: 'Station' | 'Asset'
  assetType?: 'Chargers' | 'Spares'
  spareTypes?: string[]
  chargerCategory?: 'AC' | 'DC' | 'All'
  oems?: string[]
}

export const INITIAL_MAINTENANCE_POLICIES: MaintenancePolicy[] = [
  {
    id: 'POL-001',
    policyName: 'Quarterly AC Station General PM',
    name: 'AC Station Routine Inspection',
    workNames: ['AC Station Routine Inspection', 'Earth Pit & Surge Protection Check'],
    frequency: 3,
    templateId: 'work-template-1',
    templateTitle: 'Standard AC Charger PM Checklist',
    workType: 'Station',
    hierarchyKey: 'country_Italy',
    hierarchyKeys: ['country_Italy'],
    hierarchyLabel: 'Italy',
    hierarchyLevel: 'country',
    hierarchyPath: 'Italy',
    conditions: [],
    assetCarePlan: [
      { work: 'AC Station Routine Inspection', frequencyMonths: 3, templateId: 'work-template-1' },
      { work: 'Earth Pit & Surge Protection Check', frequencyMonths: 3, templateId: 'work-template-3' }
    ],
    createdAt: '2026-01-15'
  },
  {
    id: 'POL-005',
    policyName: 'Monthly Italy Charger Fleet PM',
    name: 'Monthly PM for EV Infra',
    workNames: ['Monthly PM for EV Infra', 'Transformer & Switchgear Check'],
    frequency: 1,
    templateId: 'TMP010',
    templateTitle: 'Monthly PM for EV Infra',
    workType: 'Charger',
    hierarchyKey: 'country_Italy',
    hierarchyKeys: ['country_Italy'],
    hierarchyLabel: 'Italy',
    hierarchyLevel: 'country',
    hierarchyPath: 'Italy',
    conditions: [],
    assetCarePlan: [
      { work: 'Monthly PM for EV Infra', frequencyMonths: 1, templateId: 'TMP010' },
      { work: 'Transformer & Switchgear Check', frequencyMonths: 1, templateId: 'work-template-3' }
    ],
    createdAt: '2026-03-01'
  },
  {
    id: 'POL-002',
    policyName: 'Bi-Annual DC Fast Charger OEM Maintenance',
    name: 'DC Fast Charger PM Routine',
    workNames: ['DC Fast Charger PM Routine', 'Standard AC Charger PM Checklist', 'Cooling System & Filter Cleaning'],
    frequency: 6,
    templateId: 'work-template-2',
    templateTitle: 'DC Fast Charger PM Routine',
    workType: 'Charger',
    hierarchyKey: 'region_North',
    hierarchyKeys: ['region_North'],
    hierarchyLabel: 'North',
    hierarchyLevel: 'region',
    hierarchyPath: 'Italy → North',
    conditions: [
      { field: 'chargerType', operator: 'is', values: ['DC'] },
      { field: 'oem', operator: 'is', values: ['ABB', 'Delta', 'Alpitronic'] }
    ],
    assetCarePlan: [
      { work: 'DC Fast Charger PM Routine', frequencyMonths: 6, templateId: 'work-template-2' },
      { work: 'Standard AC Charger PM Checklist', frequencyMonths: 6, templateId: 'work-template-1' },
      { work: 'Cooling System & Filter Cleaning', frequencyMonths: 6, templateId: 'work-template-1' }
    ],
    createdAt: '2026-02-01'
  },
  {
    id: 'POL-003',
    policyName: 'Monthly Spare Parts & Cable Inspection - Lombardy',
    name: 'Monthly Spare Parts & Cable Inspection',
    workNames: ['Monthly Spare Parts & Cable Inspection'],
    frequency: 1,
    templateId: 'work-template-3',
    templateTitle: 'Transformer & Switchgear Check',
    workType: 'Station',
    hierarchyKey: 'state_Lombardy',
    hierarchyKeys: ['state_Lombardy'],
    hierarchyLabel: 'Lombardy',
    hierarchyLevel: 'state',
    hierarchyPath: 'Italy → North → Lombardy',
    conditions: [],
    assetCarePlan: [
      { work: 'Monthly Spare Parts & Cable Inspection', frequencyMonths: 1, templateId: 'work-template-3' }
    ],
    createdAt: '2026-02-10'
  },
  {
    id: 'POL-004',
    policyName: 'Updated Frequency Example PM - Milano',
    name: 'Updated Frequency Example PM',
    workNames: ['Updated Frequency Example PM'],
    frequency: 6,
    templateId: 'work-template-1',
    templateTitle: 'Standard AC Charger PM Checklist',
    workType: 'Station',
    hierarchyKey: 'city_Milano',
    hierarchyKeys: ['city_Milano'],
    hierarchyLabel: 'Milano',
    hierarchyLevel: 'city',
    hierarchyPath: 'Italy → North → Lombardy → Milano',
    conditions: [],
    assetCarePlan: [
      { work: 'Updated Frequency Example PM', frequencyMonths: 6, templateId: 'work-template-1' }
    ],
    createdAt: '2026-08-20'
  }
]

export const POLICY_WORK_TYPE_OPTIONS: { label: string; value: PolicyWorkType }[] = [
  { label: 'Preventive Maintenance', value: 'Preventive Maintenance' },
  { label: 'Reactive Maintenance', value: 'Reactive Maintenance' }
]

export const POLICY_APPROVER_OPTIONS = [
  'J. Carter',
  'S. Hayes',
  'A. Brooks',
  'M. Rivera',
  'Andrea Meuschke',
  'Sarah Johnson',
  'Mike Chen',
  'Emma Davis',
  'David Wilson',
  'Lisa Rodriguez',
  'Alex Thompson',
  'Maria Garcia',
  'John Smith',
  'Anna Lee',
  'Dr. Michael Chang',
  'Nurse Sarah Park',
  'Carlos Mendez',
  'Sophie Turner',
  'Ryan Adams',
  'Tom Anderson',
  'Jessica Kim',
  'Amanda Foster',
  'Daniel Lee',
  'Rachel Green',
  'Kevin Martinez',
  'Lisa Wang',
  'Mark Johnson',
  'Patricia Davis',
  'Steve Wilson',
  'Karen Brown',
  'Ivy Nguyen',
  'Zoe Martin',
  'Alex Rodriguez',
  'Emily Davis',
  'David Kim',
  'James Carter',
  'Marcus Hale',
]

export const POLICY_NARROW_FIELDS: { label: string; value: PolicyNarrowField }[] = [
  { label: 'Charger type', value: 'chargerType' },
  { label: 'Make', value: 'oem' }
]

export const POLICY_NARROW_OPERATORS = [{ label: 'is', value: 'is' as const }]

export const POLICY_HIERARCHY_TREE: PolicyHierarchyNode[] = [
  {
    title: 'Italy',
    key: 'country_Italy',
    value: 'Italy',
    level: 'country',
    children: [
      {
        title: 'North',
        key: 'region_North',
        value: 'North',
        level: 'region',
        children: [
          {
            title: 'Lombardy',
            key: 'state_Lombardy',
            value: 'Lombardy',
            level: 'state',
            children: [
              {
                title: 'Milano',
                key: 'city_Milano',
                value: 'Milano',
                level: 'city',
                children: [
                  {
                    title: 'Stazione FS Milano Centrale',
                    key: 'station_Milano_Centrale',
                    value: 'Stazione FS Milano Centrale',
                    level: 'station',
                    children: [
                      { title: 'CP001', key: 'cp_CP001', value: 'CP001', level: 'chargePoint' },
                      { title: 'CP002', key: 'cp_CP002', value: 'CP002', level: 'chargePoint' }
                    ]
                  },
                  {
                    title: 'Parcheggio Duomo',
                    key: 'station_Parcheggio_Duomo',
                    value: 'Parcheggio Duomo',
                    level: 'station',
                    children: [
                      { title: 'CP003', key: 'cp_CP003', value: 'CP003', level: 'chargePoint' }
                    ]
                  },
                  {
                    title: 'Aeroporto Malpensa T2',
                    key: 'station_Malpensa_T2',
                    value: 'Aeroporto Malpensa T2',
                    level: 'station',
                    children: [
                      { title: 'CP004', key: 'cp_CP004', value: 'CP004', level: 'chargePoint' }
                    ]
                  }
                ]
              }
            ]
          },
          {
            title: 'Piedmont',
            key: 'state_Piedmont',
            value: 'Piedmont',
            level: 'state',
            children: [
              {
                title: 'Torino',
                key: 'city_Torino',
                value: 'Torino',
                level: 'city',
                children: [
                  {
                    title: 'Powy Hub Torino Centro',
                    key: 'station_Torino_Centro',
                    value: 'Powy Hub Torino Centro',
                    level: 'station',
                    children: [
                      { title: 'CP005', key: 'cp_CP005', value: 'CP005', level: 'chargePoint' }
                    ]
                  },
                  {
                    title: 'Lingotto Fiere',
                    key: 'station_Lingotto_Fiere',
                    value: 'Lingotto Fiere',
                    level: 'station',
                    children: [
                      { title: 'CP006', key: 'cp_CP006', value: 'CP006', level: 'chargePoint' }
                    ]
                  }
                ]
              }
            ]
          },
          {
            title: 'Emilia-Romagna',
            key: 'state_Emilia_Romagna',
            value: 'Emilia-Romagna',
            level: 'state',
            children: [
              {
                title: 'Bologna',
                key: 'city_Bologna',
                value: 'Bologna',
                level: 'city',
                children: [
                  {
                    title: 'Autostrada A1 Area Servizio',
                    key: 'station_Autostrada_A1',
                    value: 'Autostrada A1 Area Servizio',
                    level: 'station',
                    children: [
                      { title: 'CP007', key: 'cp_CP007', value: 'CP007', level: 'chargePoint' },
                      { title: 'CP008', key: 'cp_CP008', value: 'CP008', level: 'chargePoint' }
                    ]
                  }
                ]
              }
            ]
          }
        ]
      },
      {
        title: 'Central',
        key: 'region_Central',
        value: 'Central',
        level: 'region',
        children: [
          {
            title: 'Lazio',
            key: 'state_Lazio',
            value: 'Lazio',
            level: 'state',
            children: [
              {
                title: 'Roma',
                key: 'city_Roma',
                value: 'Roma',
                level: 'city',
                children: [
                  {
                    title: 'Aeroporto di Roma Fiumicino',
                    key: 'station_Roma_Fiumicino',
                    value: 'Aeroporto di Roma Fiumicino',
                    level: 'station',
                    children: [
                      { title: 'CP009', key: 'cp_CP009', value: 'CP009', level: 'chargePoint' },
                      { title: 'CP010', key: 'cp_CP010', value: 'CP010', level: 'chargePoint' }
                    ]
                  },
                  {
                    title: 'Stazione Termini',
                    key: 'station_Roma_Termini',
                    value: 'Stazione Termini',
                    level: 'station',
                    children: [
                      { title: 'CP011', key: 'cp_CP011', value: 'CP011', level: 'chargePoint' }
                    ]
                  }
                ]
              }
            ]
          },
          {
            title: 'Tuscany',
            key: 'state_Tuscany',
            value: 'Tuscany',
            level: 'state',
            children: [
              {
                title: 'Firenze',
                key: 'city_Firenze',
                value: 'Firenze',
                level: 'city',
                children: [
                  {
                    title: 'Centro Commerciale Firenze Nord',
                    key: 'station_Firenze_Nord',
                    value: 'Centro Commerciale Firenze Nord',
                    level: 'station',
                    children: [
                      { title: 'CP012', key: 'cp_CP012', value: 'CP012', level: 'chargePoint' }
                    ]
                  }
                ]
              }
            ]
          }
        ]
      }
    ]
  }
]

const HIERARCHY_LEVEL_LABEL: Record<PolicyHierarchyLevel, string> = {
  root: 'All assets',
  country: 'Country',
  region: 'Region',
  state: 'State',
  city: 'City',
  station: 'Station',
  chargePoint: 'Charge Point'
}

export const formatHierarchyLevelLabel = (level: PolicyHierarchyLevel): string => HIERARCHY_LEVEL_LABEL[level]

export function flattenHierarchyTree(
  nodes: PolicyHierarchyNode[] = POLICY_HIERARCHY_TREE,
  ancestors: PolicyHierarchyNode[] = []
): Array<{ node: PolicyHierarchyNode; ancestors: PolicyHierarchyNode[] }> {
  return nodes.flatMap((node) => {
    const current = { node, ancestors }
    return [current, ...flattenHierarchyTree(node.children || [], [...ancestors, node])]
  })
}

const FLAT_HIERARCHY = flattenHierarchyTree()

export function findHierarchyNode(key?: string): PolicyHierarchyNode | undefined {
  if (!key) return undefined
  return FLAT_HIERARCHY.find((entry) => entry.node.key === key)?.node
}

export function getHierarchyMeta(key?: string): {
  node?: PolicyHierarchyNode
  label: string
  level: PolicyHierarchyLevel
  path: string
} {
  const resolvedKey = key === 'root' ? 'country_Italy' : key
  const entry = FLAT_HIERARCHY.find((item) => item.node.key === resolvedKey)
  if (!entry) {
    return { label: '', level: 'country', path: '' }
  }
  const chain = [...entry.ancestors, entry.node]
  return {
    node: entry.node,
    label: entry.node.title,
    level: entry.node.level,
    path: chain.map((node) => node.title).join(' → ')
  }
}

export function buildHierarchyFields(hierarchyKeysInput: unknown): {
  hierarchyKey: string
  hierarchyKeys: string[]
  hierarchyLabel: string
  hierarchyLevel: PolicyHierarchyLevel
  hierarchyPath: string
} {
  const asArray = Array.isArray(hierarchyKeysInput)
    ? hierarchyKeysInput.filter((key): key is string => typeof key === 'string' && Boolean(key))
    : (typeof hierarchyKeysInput === 'string' && hierarchyKeysInput ? [hierarchyKeysInput] : [])
  const compacted = compactHierarchyKeys(asArray)
  const hierarchyKeys = getPolicyHierarchyKeys({
    hierarchyKey: compacted[0] || '',
    hierarchyKeys: compacted
  })
  const primary = getHierarchyMeta(hierarchyKeys[0])
  return {
    hierarchyKey: hierarchyKeys[0] || '',
    hierarchyKeys,
    hierarchyLabel: hierarchyKeys.map((key) => getHierarchyMeta(key).label).join(', '),
    hierarchyLevel: primary.level,
    hierarchyPath: hierarchyKeys.map((key) => getHierarchyMeta(key).path).join(' | ')
  }
}

export function compactHierarchyKeys(
  keys: string[],
  nodes: PolicyHierarchyNode[] = POLICY_HIERARCHY_TREE
): string[] {
  const selected = new Set(keys)
  const result: string[] = []
  const walk = (list: PolicyHierarchyNode[]) => {
    list.forEach((node) => {
      if (selected.has(node.key)) {
        result.push(node.key)
        return
      }
      if (node.children?.length) walk(node.children)
    })
  }
  walk(nodes)
  return result
}

export function getPolicyHierarchyKeys(
  policy: Pick<PMPolicy, 'hierarchyKey'> & { hierarchyKeys?: string[] }
): string[] {
  const raw = Array.isArray(policy.hierarchyKeys) && policy.hierarchyKeys.length
    ? policy.hierarchyKeys
    : (policy.hierarchyKey ? [policy.hierarchyKey] : [])
  return Array.from(new Set(
    raw
      .map((key) => (key === 'root' ? 'country_Italy' : key))
      .filter((key): key is string => Boolean(key))
  ))
}

export function getPolicyAssignees(assignee?: string | string[] | null): string[] {
  if (Array.isArray(assignee)) {
    return assignee.map((name) => String(name).trim()).filter(Boolean)
  }
  if (typeof assignee === 'string' && assignee.trim()) {
    return assignee.split(',').map((name) => name.trim()).filter(Boolean)
  }
  return []
}

export function getPolicyNarrowValues(
  policy: Pick<PMPolicy, 'oems' | 'chargerCategory'> & { conditions?: PolicyNarrowCondition[] },
  field: PolicyNarrowField
): string[] {
  const fromConditions = (policy.conditions || [])
    .find((condition) => condition.field === field)
    ?.values
    ?.map((value) => String(value).trim())
    .filter(Boolean) ?? []

  if (fromConditions.length) return fromConditions

  if (field === 'oem' && policy.oems?.length) {
    return policy.oems.filter((oem) => Boolean(oem) && oem !== 'All OEMs')
  }

  if (field === 'chargerType' && policy.chargerCategory && policy.chargerCategory !== 'All') {
    return [policy.chargerCategory]
  }

  return []
}

export function formatHierarchyNodeLabel(key: string): string {
  const meta = getHierarchyMeta(key)
  if (!meta.label) return key
  return `${formatHierarchyLevelLabel(meta.level)}: ${meta.label}`
}

export function formatHierarchyBreadcrumb(key?: string): string {
  const resolvedKey = key === 'root' ? 'country_Italy' : key
  if (!resolvedKey) return ''
  const entry = FLAT_HIERARCHY.find((item) => item.node.key === resolvedKey)
  if (!entry) {
    return getHierarchyMeta(resolvedKey).path.replace(/\s*→\s*/g, '>')
  }
  return [...entry.ancestors, entry.node].map((node) => node.title).join('>')
}

export function getAncestorKeys(key?: string): string[] {
  const entry = FLAT_HIERARCHY.find((item) => item.node.key === key)
  if (!entry) return []
  return entry.ancestors.map((node) => node.key)
}

export type HierarchyCascaderOption = {
  label: string
  value: string
  children?: HierarchyCascaderOption[]
}

export function toHierarchyCascaderOptions(
  nodes: PolicyHierarchyNode[] = POLICY_HIERARCHY_TREE
): HierarchyCascaderOption[] {
  return nodes.map((node) => ({
    label: node.title,
    value: node.key,
    children: node.children?.length ? toHierarchyCascaderOptions(node.children) : undefined
  }))
}

export const HIERARCHY_CASCADER_OPTIONS = toHierarchyCascaderOptions()

export function getHierarchyCascaderPath(key?: string): string[] | undefined {
  if (!key) return undefined
  if (!findHierarchyNode(key)) return undefined
  return [...getAncestorKeys(key), key]
}

export function parseHierarchyDisplayPath(path?: string): string[] | undefined {
  if (!path) return undefined
  const fromKey = getHierarchyCascaderPath(path)
  if (fromKey) return fromKey

  const parts = path.split(/\s*(?:>|\/|→)\s*/).map((part) => part.trim()).filter(Boolean)
  if (!parts.length) return undefined

  const keys: string[] = []
  let nodes = POLICY_HIERARCHY_TREE
  for (const part of parts) {
    const match = nodes.find((node) => node.title === part || node.value === part)
    if (!match) return keys.length ? keys : undefined
    keys.push(match.key)
    nodes = match.children || []
  }
  return keys
}

export function normalizeHierarchyCascaderValue(
  value?: string | string[] | null
): string[] | undefined {
  if (value == null || value === '') return undefined
  if (typeof value === 'string') return parseHierarchyDisplayPath(value)
  const keys = value.filter((key): key is string => typeof key === 'string' && Boolean(key))
  if (!keys.length) return undefined
  if (keys.length === 1) return getHierarchyCascaderPath(keys[0]) || keys
  return keys.every((key) => findHierarchyNode(key)) ? keys : undefined
}

export function getDescendantKeys(key?: string): string[] {
  const node = findHierarchyNode(key)
  if (!node) return []
  return flattenHierarchyTree(node.children || []).map((entry) => entry.node.key)
}

export function expandHierarchyKeys(keys: string[]): string[] {
  const expanded = new Set<string>()
  keys.forEach((key) => {
    if (!key) return
    const resolved = key === 'root' ? 'country_Italy' : key
    expanded.add(resolved)
    getDescendantKeys(resolved).forEach((descendant) => expanded.add(descendant))
  })
  return Array.from(expanded)
}

export function hierarchiesOverlap(aKey: string, bKey: string): boolean {
  if (!aKey || !bKey) return false
  if (aKey === bKey) return true
  return getAncestorKeys(aKey).includes(bKey) || getAncestorKeys(bKey).includes(aKey)
}

/** Fields needed to check whether a PM work row is covered by a maintenance policy. */
export type MaintenanceTaskPolicyMatchInput = {
  workType?: 'Station' | 'Asset' | 'Charger'
  state?: string
  make?: string
  chargerType?: string
}

/** Map a task state name to a hierarchy key (falls back to country for unknown states). */
export function resolveTaskHierarchyKey(task: MaintenanceTaskPolicyMatchInput): string | undefined {
  const stateName = (task.state || '').trim()
  if (!stateName) return undefined

  const stateEntry = FLAT_HIERARCHY.find(
    (entry) =>
      entry.node.level === 'state'
      && entry.node.title.toLowerCase() === stateName.toLowerCase()
  )
  if (stateEntry) return stateEntry.node.key

  // Unknown state still sits under Italy so country-level policies can cover it.
  return 'country_Italy'
}

/**
 * True when the policy's work type + hierarchy + narrow conditions cover the task.
 * Policy hierarchy must be the task location or an ancestor of it (broader policy wins).
 */
export function doesMaintenancePolicyCoverTask(
  policy: MaintenancePolicy,
  task: MaintenanceTaskPolicyMatchInput
): boolean {
  const policyWorkType = policy.workType || policy.targetType || 'Station'
  const taskWorkType =
    task.workType === 'Asset' || task.workType === 'Charger' ? 'Charger' : 'Station'

  if (policyWorkType === 'Station' && taskWorkType !== 'Station') return false
  if (policyWorkType === 'Charger' && taskWorkType !== 'Charger') return false
  if (policyWorkType === 'Asset' && taskWorkType !== 'Charger') return false

  const taskKey = resolveTaskHierarchyKey(task)
  if (!taskKey) return false

  const policyKeys = getPolicyHierarchyKeys({
    hierarchyKey: policy.hierarchyKey || '',
    hierarchyKeys: policy.hierarchyKeys
  })
  if (!policyKeys.length) return false

  const taskScope = new Set([taskKey, ...getAncestorKeys(taskKey)])
  const hierarchyMatches = policyKeys.some((policyKey) => taskScope.has(policyKey))
  if (!hierarchyMatches) return false

  const conditions = [...(policy.conditions || [])]
  if (!conditions.some((condition) => condition.field === 'oem') && policy.oems?.length) {
    const oemValues = policy.oems.filter((oem) => oem && oem !== 'All' && oem !== 'All OEMs')
    if (oemValues.length) {
      conditions.push({ field: 'oem', operator: 'is', values: oemValues })
    }
  }
  if (
    !conditions.some((condition) => condition.field === 'chargerType')
    && policy.chargerCategory
    && policy.chargerCategory !== 'All'
  ) {
    conditions.push({
      field: 'chargerType',
      operator: 'is',
      values: [policy.chargerCategory]
    })
  }

  for (const condition of conditions) {
    if (!condition.values?.length) continue
    if (condition.values.includes('All')) continue
    if (condition.field === 'oem') {
      if (!condition.values.includes(task.make || '')) return false
    }
    if (condition.field === 'chargerType') {
      if (!condition.values.includes(task.chargerType || '')) return false
    }
  }

  return true
}

export function isMaintenanceTaskInPolicy(
  task: MaintenanceTaskPolicyMatchInput,
  policies: MaintenancePolicy[]
): boolean {
  return (policies || []).some((policy) => doesMaintenancePolicyCoverTask(policy, task))
}

export function formatHierarchyAnchor(policy: Pick<PMPolicy, 'hierarchyLevel' | 'hierarchyLabel' | 'hierarchyKey'> & { hierarchyKeys?: string[] }): string {
  const keys = getPolicyHierarchyKeys(policy)
  if (!keys.length) {
    if (!policy.hierarchyLabel) return '—'
    return `${formatHierarchyLevelLabel(policy.hierarchyLevel)}: ${policy.hierarchyLabel}`
  }
  return keys.map(formatHierarchyNodeLabel).join(', ')
}

export function formatNarrowFieldLabel(field: PolicyNarrowField): string {
  return POLICY_NARROW_FIELDS.find((item) => item.value === field)?.label || field
}

export function formatConditionChip(condition: PolicyNarrowCondition): string {
  return `${formatNarrowFieldLabel(condition.field)} = ${condition.values.join(', ')}`
}

export function normalizeConditions(conditions?: PolicyNarrowCondition[]): PolicyNarrowCondition[] {
  if (!Array.isArray(conditions)) return []
  const allowedFields = new Set<PolicyNarrowField>(POLICY_NARROW_FIELDS.map((item) => item.value))
  return conditions
    .filter((condition): condition is PolicyNarrowCondition =>
      allowedFields.has(condition?.field as PolicyNarrowField)
      && Array.isArray(condition.values)
      && condition.values.length > 0
    )
    .map((condition) => ({
      field: condition.field,
      operator: 'is' as const,
      values: Array.from(new Set(condition.values.map((value) => String(value).trim()).filter(Boolean)))
    }))
    .filter((condition) => condition.values.length > 0)
}

function conditionsByField(conditions: PolicyNarrowCondition[]): Map<PolicyNarrowField, string[]> {
  const map = new Map<PolicyNarrowField, string[]>()
  normalizeConditions(conditions).forEach((condition) => {
    map.set(condition.field, condition.values)
  })
  return map
}

/** True when every asset matching `narrower` also matches `broader`. */
export function isConditionSubset(
  narrower: PolicyNarrowCondition[],
  broader: PolicyNarrowCondition[]
): boolean {
  const broaderMap = conditionsByField(broader)
  const narrowerMap = conditionsByField(narrower)

  for (const [field, broaderValues] of broaderMap.entries()) {
    const narrowerValues = narrowerMap.get(field)
    if (!narrowerValues) return false
    if (!narrowerValues.every((value) => broaderValues.includes(value))) return false
  }
  return true
}

export function conditionsCanBothMatch(
  a: PolicyNarrowCondition[],
  b: PolicyNarrowCondition[]
): boolean {
  const aMap = conditionsByField(a)
  const bMap = conditionsByField(b)

  for (const [field, aValues] of aMap.entries()) {
    const bValues = bMap.get(field)
    if (!bValues) continue
    if (!aValues.some((value) => bValues.includes(value))) return false
  }
  return true
}

export function workTypesOverlap(a: PolicyWorkType[] = [], b: PolicyWorkType[] = []): boolean {
  return a.some((type) => b.includes(type))
}

export function pairAlreadyRanked(
  policy: PMPolicy,
  otherId: string
): boolean {
  return (policy.pairRanks || []).some((rank) => rank.otherPolicyId === otherId)
}

export function findPolicyCollision(
  candidate: Pick<PMPolicy, 'id' | 'appliesTo' | 'hierarchyKey' | 'conditions'> & { hierarchyKeys?: string[]; pairRanks?: PolicyPairRank[] },
  policies: PMPolicy[]
): PMPolicy | null {
  const candidateConditions = normalizeConditions(candidate.conditions)
  const candidateKeys = getPolicyHierarchyKeys(candidate)

  for (const existing of policies) {
    if (existing.id === candidate.id) continue
    if (!workTypesOverlap(candidate.appliesTo, existing.appliesTo)) continue
    const existingKeys = getPolicyHierarchyKeys(existing)
    if (!candidateKeys.some((aKey) => existingKeys.some((bKey) => hierarchiesOverlap(aKey, bKey)))) continue
    if (pairAlreadyRanked(existing, candidate.id) || pairAlreadyRanked({ pairRanks: candidate.pairRanks } as PMPolicy, existing.id)) {
      continue
    }
    if (!conditionsCanBothMatch(candidateConditions, existing.conditions)) continue
    if (
      isConditionSubset(candidateConditions, existing.conditions) ||
      isConditionSubset(existing.conditions, candidateConditions)
    ) {
      continue
    }
    return existing
  }
  return null
}

export function mergePolicyConditions(
  a: PolicyNarrowCondition[],
  b: PolicyNarrowCondition[]
): PolicyNarrowCondition[] {
  const aMap = conditionsByField(a)
  const bMap = conditionsByField(b)
  const fields = Array.from(new Set([...aMap.keys(), ...bMap.keys()]))

  return fields.map((field) => {
    const aValues = aMap.get(field)
    const bValues = bMap.get(field)
    const values = aValues && bValues
      ? aValues.filter((value) => bValues.includes(value))
      : (aValues || bValues || [])
    return { field, operator: 'is' as const, values }
  }).filter((condition) => condition.values.length > 0)
}

export function getNarrowFieldValues(
  field: PolicyNarrowField | undefined,
  catalog: Array<{ oem?: string; model?: string; type?: string }>
): { label: string; value: string }[] {
  const allOption = { label: 'All', value: 'All' }

  if (field === 'chargerType') {
    return [
      allOption,
      { label: 'AC', value: 'AC' },
      { label: 'DC', value: 'DC' },
      { label: 'HPC', value: 'HPC' }
    ]
  }

  const unique = (values: Array<string | undefined>) =>
    Array.from(new Set(values.map((value) => String(value || '').trim()).filter(Boolean))).sort((a, b) => a.localeCompare(b))

  if (field === 'oem') {
    return [allOption, ...unique(catalog.map((item) => item.oem)).map((value) => ({ label: value, value }))]
  }
  return []
}

export function filterHierarchyTree(
  nodes: PolicyHierarchyNode[],
  term: string
): PolicyHierarchyNode[] {
  const query = term.trim().toLowerCase()
  if (!query) return nodes

  const walk = (list: PolicyHierarchyNode[]): PolicyHierarchyNode[] => {
    const result: PolicyHierarchyNode[] = []
    list.forEach((node) => {
      const selfMatch = node.title.toLowerCase().includes(query)
      const childMatches = node.children ? walk(node.children) : []
      if (selfMatch) {
        result.push(node)
      } else if (childMatches.length > 0) {
        result.push({ ...node, children: childMatches })
      }
    })
    return result
  }

  return walk(nodes)
}

export const INITIAL_PM_POLICIES: PMPolicy[] = [
  {
    id: 'POL-001',
    name: 'Italy National Default',
    appliesTo: ['Preventive Maintenance', 'Reactive Maintenance'],
    approver1: 'J. Carter',
    approver2: 'S. Hayes',
    leadAssignee: 'Sarah Johnson',
    assignee: ['Mike Chen', 'Emma Davis'],
    reactiveApprover1: 'Marcus Vance',
    reactiveApprover2: 'Helen Cho',
    reactiveLeadAssignee: 'Marco Rossi',
    reactiveAssignee: ['Matteo Bianchi', 'Sofia Ricci'],
    works: [
      { name: 'Quarterly General Inspection', templateTitle: 'Standard AC Charger PM Checklist', frequency: 3 },
      { name: 'Emergency Stop & Safety Interlock Check', templateTitle: 'Transformer & Switchgear Check', frequency: 3 }
    ],
    reactiveWorkScopes: [
      { scope: 'Critical System Down & Grid Trip', priority: 'Critical', sla: '2 Hours Response', workflow: 'Automated telemetry alarm → Primary Approver authorizes immediate dispatch' },
      { scope: 'Cable & Connector Physical Damage', priority: 'High', sla: '4 Hours Response', workflow: 'Lead assigns on-call field technician' },
      { scope: 'Payment Terminal & Screen Unresponsive', priority: 'Medium', sla: '8 Hours Response', workflow: 'Standard ticket validation and technician assignment' }
    ],
    hierarchyKey: 'country_Italy',
    hierarchyKeys: ['country_Italy'],
    hierarchyLabel: 'Italy',
    hierarchyLevel: 'country',
    hierarchyPath: 'Italy',
    conditions: [],
    status: 'fallback',
    isDefault: true,
    createdAt: '2026-01-15'
  },
  {
    id: 'POL-002',
    name: 'North Italy Regional Policy',
    appliesTo: ['Preventive Maintenance', 'Reactive Maintenance'],
    approver1: 'S. Hayes',
    approver2: 'A. Brooks',
    leadAssignee: 'David Wilson',
    assignee: ['Lisa Rodriguez'],
    reactiveApprover1: 'Andrea Meuschke',
    reactiveApprover2: 'Carlos Mendez',
    reactiveLeadAssignee: 'Alessandro Ferrari',
    reactiveAssignee: ['Luca Romano', 'Giulia Colombo'],
    works: [
      { name: 'Monthly Regional Fleet Health Check', templateTitle: 'Standard AC Charger PM Checklist', frequency: 1 },
      { name: 'Quarterly Power Distribution Audit', templateTitle: 'Transformer & Switchgear Check', frequency: 3 }
    ],
    reactiveWorkScopes: [
      { scope: 'Transformer & Main Feeder Breakdown', priority: 'Critical', sla: '2 Hours Response', workflow: 'Urgent notification to Regional Approver' },
      { scope: 'Charger Dispenser Gun Jam / Lock Failure', priority: 'High', sla: '4 Hours Response', workflow: 'Rapid dispatch to station field engineer' },
      { scope: 'Network Connectivity Drop & Modem Fault', priority: 'Medium', sla: '6 Hours Response', workflow: 'Remote diagnostic & local sim replacement' }
    ],
    hierarchyKey: 'region_North',
    hierarchyKeys: ['region_North'],
    hierarchyLabel: 'North',
    hierarchyLevel: 'region',
    hierarchyPath: 'Italy → North',
    conditions: [],
    status: 'active',
    createdAt: '2026-01-20'
  },
  {
    id: 'POL-003',
    name: 'Lombardy Regional Policy',
    appliesTo: ['Preventive Maintenance', 'Reactive Maintenance'],
    approver1: 'M. Rivera',
    approver2: 'Andrea Meuschke',
    leadAssignee: 'Alex Thompson',
    assignee: ['Maria Garcia', 'John Smith', 'Anna Lee'],
    reactiveApprover1: 'S. Hayes',
    reactiveApprover2: 'J. Carter',
    reactiveLeadAssignee: 'Francesco Conti',
    reactiveAssignee: ['Davide Bruno', 'Chiara Gallo'],
    works: [
      { name: 'Lombardy Region Routine PM Audit', templateTitle: 'Standard AC Charger PM Checklist', frequency: 3 },
      { name: 'Earth Pit & Surge Protection Check', templateTitle: 'Transformer & Switchgear Check', frequency: 3 }
    ],
    reactiveWorkScopes: [
      { scope: 'Emergency Charger Breakdown & Safety Tripping', priority: 'Critical', sla: '2 Hours Response', workflow: 'State Approver sign-off and immediate field response' },
      { scope: 'Gun, Cable & Connector Hardware Replacement', priority: 'High', sla: '4 Hours Response', workflow: 'Lead assigns on-field hardware technician' },
      { scope: 'Power Module & Inverter Failure', priority: 'Critical', sla: '3 Hours Response', workflow: 'OEM power stack diagnostic & module replacement' },
      { scope: 'OCPP Network & Controller Communication Fault', priority: 'Medium', sla: '8 Hours Response', workflow: 'Modem, SIM & controller reset / firmware reload' }
    ],
    hierarchyKey: 'state_Lombardy',
    hierarchyKeys: ['state_Lombardy'],
    hierarchyLabel: 'Lombardy',
    hierarchyLevel: 'state',
    hierarchyPath: 'Italy → North → Lombardy',
    conditions: [],
    status: 'active',
    createdAt: '2026-02-01'
  },
  {
    id: 'POL-004',
    name: 'Alpitronic & ABB — Lombardy AMC',
    appliesTo: ['Preventive Maintenance', 'Reactive Maintenance'],
    approver1: 'Emily Davis',
    approver2: 'David Kim',
    leadAssignee: 'Dr. Michael Chang',
    assignee: ['Nurse Sarah Park', 'Mike Chen'],
    reactiveApprover1: 'Sarah Connor',
    reactiveApprover2: 'Alex Vance',
    reactiveLeadAssignee: 'Giorgio Moretti',
    reactiveAssignee: ['Elena Costa', 'Roberto Fontana'],
    works: [
      { name: 'Alpitronic OEM Routine Check', templateTitle: 'Exicom OEM Routine Check', frequency: 3 },
      { name: 'Power Module & Thermal Inspection', templateTitle: 'DC Fast Charger PM Routine', frequency: 6 }
    ],
    reactiveWorkScopes: [
      { scope: 'Emergency Charger Breakdown & Safety Tripping', priority: 'Critical', sla: '2 Hours Response', workflow: 'Immediate ticket dispatch upon critical station fault alarm' },
      { scope: 'Gun, Cable & Connector Hardware Replacement', priority: 'High', sla: '4 Hours Response', workflow: 'Physical inspection & component swap by on-field technician' },
      { scope: 'Power Module & Inverter Failure', priority: 'Critical', sla: '3 Hours Response', workflow: 'OEM power stack diagnostic & module replacement' },
      { scope: 'OCPP Network & Controller Communication Fault', priority: 'Medium', sla: '8 Hours Response', workflow: 'Modem, SIM & controller reset / firmware reload' }
    ],
    hierarchyKey: 'state_Lombardy',
    hierarchyKeys: ['state_Lombardy'],
    hierarchyLabel: 'Lombardy',
    hierarchyLevel: 'state',
    hierarchyPath: 'Italy → North → Lombardy',
    conditions: [{ field: 'oem', operator: 'is', values: ['Alpitronic'] }],
    status: 'active',
    createdAt: '2026-02-10'
  },
  {
    id: 'POL-005',
    name: 'Emilia-Romagna Fast Charger Policy',
    appliesTo: ['Preventive Maintenance', 'Reactive Maintenance'],
    approver1: 'Andrea Meuschke',
    approver2: 'Alex Rodriguez',
    leadAssignee: 'Carlos Mendez',
    assignee: ['Sophie Turner', 'Ryan Adams'],
    reactiveApprover1: 'A. Brooks',
    reactiveApprover2: 'Emily Davis',
    reactiveLeadAssignee: 'Enrico Santoro',
    reactiveAssignee: ['Paolo Rinaldi', 'Martina Caruso'],
    works: [
      { name: 'DC Fast Charger Bi-Monthly Service', templateTitle: 'DC Fast Charger PM Routine', frequency: 2 },
      { name: 'Cooling Loop & Liquid Chiller Inspection', templateTitle: 'DC Fast Charger PM Routine', frequency: 4 }
    ],
    reactiveWorkScopes: [
      { scope: 'High Voltage DC Isolation Fault', priority: 'Critical', sla: '2 Hours Response', workflow: 'Rapid dispatch of certified DC fast charging specialist' },
      { scope: 'CCS2 Connector Temperature Sensor Error', priority: 'High', sla: '3 Hours Response', workflow: 'Connector handle thermistor diagnostic & swap' }
    ],
    hierarchyKey: 'state_Emilia_Romagna',
    hierarchyKeys: ['state_Emilia_Romagna'],
    hierarchyLabel: 'Emilia-Romagna',
    hierarchyLevel: 'state',
    hierarchyPath: 'Italy → North → Emilia-Romagna',
    conditions: [{ field: 'chargerType', operator: 'is', values: ['DC'] }],
    status: 'active',
    createdAt: '2026-02-15'
  },
  {
    id: 'POL-006',
    name: 'Milano Centrale Transit Hub Policy',
    appliesTo: ['Preventive Maintenance', 'Reactive Maintenance'],
    approver1: 'J. Carter',
    approver2: 'S. Hayes',
    leadAssignee: 'Tom Anderson',
    assignee: ['Jessica Kim'],
    reactiveApprover1: 'M. Rivera',
    reactiveApprover2: 'David Kim',
    reactiveLeadAssignee: 'Fabio Ferrara',
    reactiveAssignee: ['Alessio De Luca'],
    works: [
      { name: 'Tech Park Charger Bi-Weekly Audit', templateTitle: 'Standard AC Charger PM Checklist', frequency: 1 }
    ],
    reactiveWorkScopes: [
      { scope: 'Fleet Hub Unscheduled Power Outage', priority: 'Critical', sla: '1 Hour Response', workflow: 'Dedicated on-campus technician emergency dispatch' }
    ],
    hierarchyKey: 'station_Milano_Centrale',
    hierarchyKeys: ['station_Milano_Centrale'],
    hierarchyLabel: 'Stazione FS Milano Centrale',
    hierarchyLevel: 'station',
    hierarchyPath: 'Italy → North → Lombardy → Milano → Stazione FS Milano Centrale',
    conditions: [],
    status: 'active',
    createdAt: '2026-02-20'
  },
  {
    id: 'POL-007',
    name: 'Central Italy Corridor Policy',
    appliesTo: ['Preventive Maintenance', 'Reactive Maintenance'],
    approver1: 'A. Brooks',
    approver2: 'M. Rivera',
    leadAssignee: 'Amanda Foster',
    assignee: ['Daniel Lee', 'Rachel Green'],
    reactiveApprover1: 'S. Hayes',
    reactiveApprover2: 'Andrea Meuschke',
    reactiveLeadAssignee: 'Simone Leone',
    reactiveAssignee: ['Federico Villa', 'Silvia Longo'],
    works: [
      { name: 'Central Corridor Monthly PM', templateTitle: 'Standard AC Charger PM Checklist', frequency: 1 },
      { name: 'Substation Transformer Periodic Inspection', templateTitle: 'Transformer & Switchgear Check', frequency: 6 }
    ],
    reactiveWorkScopes: [
      { scope: 'Central Hub Grid Drop & Emergency Repair', priority: 'Critical', sla: '2 Hours Response', workflow: 'Central Region Approver immediate sign-off' }
    ],
    hierarchyKey: 'region_Central',
    hierarchyKeys: ['region_Central'],
    hierarchyLabel: 'Central',
    hierarchyLevel: 'region',
    hierarchyPath: 'Italy → Central',
    conditions: [],
    status: 'active',
    createdAt: '2026-02-25'
  },
  {
    id: 'POL-008',
    name: 'Roma Fiumicino Airport PM Policy',
    appliesTo: ['Preventive Maintenance', 'Reactive Maintenance'],
    approver1: 'Emily Davis',
    approver2: 'A. Brooks',
    leadAssignee: 'Zoe Martin',
    assignee: ['Karthik Raman'],
    reactiveApprover1: 'Sarah Connor',
    reactiveApprover2: 'Andrea Meuschke',
    reactiveLeadAssignee: 'Daniele Martinelli',
    reactiveAssignee: ['Gianluca Gatti'],
    works: [
      { name: 'Airport Fleet Rapid Charger Service', templateTitle: 'DC Fast Charger PM Routine', frequency: 1 },
      { name: 'Surge Protection & Earthing Verification', templateTitle: 'Transformer & Switchgear Check', frequency: 3 }
    ],
    reactiveWorkScopes: [
      { scope: 'Airport VIP Bay Charger Down', priority: 'Critical', sla: '1 Hour Response', workflow: 'Immediate dispatch with airport apron security clearance' }
    ],
    hierarchyKey: 'station_Roma_Fiumicino',
    hierarchyKeys: ['station_Roma_Fiumicino'],
    hierarchyLabel: 'Aeroporto di Roma Fiumicino',
    hierarchyLevel: 'station',
    hierarchyPath: 'Italy → Central → Lazio → Roma → Aeroporto di Roma Fiumicino',
    conditions: [],
    status: 'active',
    createdAt: '2026-03-01'
  },
  {
    id: 'POL-009',
    name: 'Torino High-Power DC Policy',
    appliesTo: ['Preventive Maintenance', 'Reactive Maintenance'],
    approver1: 'Alex Rodriguez',
    approver2: 'David Kim',
    leadAssignee: 'Mark Johnson',
    assignee: ['Patricia Davis', 'Steve Wilson', 'Karen Brown'],
    reactiveApprover1: 'Sarah Johnson',
    reactiveApprover2: 'Marcus Vance',
    reactiveLeadAssignee: 'Riccardo Barbieri',
    reactiveAssignee: ['Lorenzo Serra', 'Camilla Marchetti'],
    works: [
      { name: 'Ultra-Fast Charger Liquid Cooling Service', templateTitle: 'DC Fast Charger PM Routine', frequency: 2 },
      { name: 'Heavy Duty Cable Assembly Test', templateTitle: 'Transformer & Switchgear Check', frequency: 3 }
    ],
    reactiveWorkScopes: [
      { scope: 'Chiller Unit Pump Failure & Overheat', priority: 'Critical', sla: '1 Hour Response', workflow: 'High-Power DC certified rapid response crew' },
      { scope: 'Emergency Stop Activated / Button Jammed', priority: 'High', sla: '2 Hours Response', workflow: 'On-site verification and electrical reset' }
    ],
    hierarchyKey: 'station_Torino_Centro',
    hierarchyKeys: ['station_Torino_Centro'],
    hierarchyLabel: 'Powy Hub Torino Centro',
    hierarchyLevel: 'station',
    hierarchyPath: 'Italy → North → Piedmont → Torino → Powy Hub Torino Centro',
    conditions: [{ field: 'chargerType', operator: 'is', values: ['DC'] }],
    status: 'active',
    createdAt: '2026-03-05'
  },
  {
    id: 'POL-010',
    name: 'Firenze Nord Commercial Fleet Policy',
    appliesTo: ['Reactive Maintenance', 'Preventive Maintenance'],
    approver1: 'David Kim',
    approver2: 'J. Carter',
    leadAssignee: 'Ivy Nguyen',
    assignee: ['George Mathew'],
    reactiveApprover1: 'Helen Cho',
    reactiveApprover2: 'S. Hayes',
    reactiveLeadAssignee: 'Vincenzo Vitale',
    reactiveAssignee: ['Stefano Galli'],
    works: [
      { name: 'Tuscany Hub Quarterly PM Inspection', templateTitle: 'Standard AC Charger PM Checklist', frequency: 3 }
    ],
    reactiveWorkScopes: [
      { scope: 'Severe Ground Leakage Current Tripping', priority: 'Critical', sla: '2 Hours Response', workflow: 'Local Firenze engineer priority dispatch' }
    ],
    hierarchyKey: 'station_Firenze_Nord',
    hierarchyKeys: ['station_Firenze_Nord'],
    hierarchyLabel: 'Centro Commerciale Firenze Nord',
    hierarchyLevel: 'station',
    hierarchyPath: 'Italy → Central → Tuscany → Firenze → Centro Commerciale Firenze Nord',
    conditions: [],
    status: 'active',
    createdAt: '2026-03-10'
  },
  {
    id: 'POL-011',
    name: 'Autostrada A1 Highway PM Policy',
    appliesTo: ['Preventive Maintenance', 'Reactive Maintenance'],
    approver1: 'M. Rivera',
    approver2: 'Emily Davis',
    leadAssignee: 'Kevin Martinez',
    assignee: ['Lisa Wang'],
    reactiveApprover1: 'Alex Rodriguez',
    reactiveApprover2: 'Carlos Mendez',
    reactiveLeadAssignee: 'Massimo Grassi',
    reactiveAssignee: ['Claudio Monti'],
    works: [
      { name: 'Highway Fast Charging Rigorous Inspection', templateTitle: 'Standard AC Charger PM Checklist', frequency: 1 }
    ],
    reactiveWorkScopes: [
      { scope: 'Corridor Fast Charger Breakdown', priority: 'Critical', sla: '1 Hour Response', workflow: 'Motorway field crew emergency dispatch' }
    ],
    hierarchyKey: 'station_Autostrada_A1',
    hierarchyKeys: ['station_Autostrada_A1'],
    hierarchyLabel: 'Autostrada A1 Area Servizio',
    hierarchyLevel: 'station',
    hierarchyPath: 'Italy → North → Emilia-Romagna → Bologna → Autostrada A1 Area Servizio',
    conditions: [],
    status: 'active',
    createdAt: '2026-03-12'
  }
]

/** Format frequency months for display (supports legacy string values from localStorage). */
export const formatPmFrequencyMonths = (frequency: number | string | undefined): string => {
  if (typeof frequency === 'number' && Number.isFinite(frequency)) {
    return `${frequency} ${frequency === 1 ? 'month' : 'months'}`
  }
  if (typeof frequency === 'string' && frequency.trim()) {
    const parsed = Number(frequency)
    if (Number.isFinite(parsed) && parsed > 0) {
      return `${parsed} ${parsed === 1 ? 'month' : 'months'}`
    }
    return frequency
  }
  return '-'
}

/** Normalize stored frequency (number or legacy label) to months for form inputs. */
export const parsePmFrequencyMonths = (frequency: number | string | undefined): number | undefined => {
  if (typeof frequency === 'number' && Number.isFinite(frequency) && frequency > 0) return frequency
  if (typeof frequency !== 'string') return undefined
  const trimmed = frequency.trim()
  const asNumber = Number(trimmed)
  if (Number.isFinite(asNumber) && asNumber > 0) return asNumber
  const legacy: Record<string, number> = {
    Monthly: 1,
    'Every 2 Months': 2,
    Quarterly: 3,
    'Bi-Annually': 6,
    'Bi-Annual': 6,
    Annually: 12,
    Annual: 12
  }
  return legacy[trimmed]
}

export type PmFrequencyUnit = 'days' | 'weeks' | 'months'

export const parsePmFrequency = (
  frequency: number | string | undefined
): { value: number; unit: PmFrequencyUnit } | undefined => {
  const months = parsePmFrequencyMonths(frequency)
  if (months !== undefined) return { value: months, unit: 'months' }
  if (typeof frequency === 'string') {
    const m = frequency.trim().match(/^(\d+(?:\.\d+)?)\s*(days?|weeks?|months?)$/i)
    if (m) {
      const u = m[2].toLowerCase()
      const unit: PmFrequencyUnit = u.startsWith('day') ? 'days' : u.startsWith('week') ? 'weeks' : 'months'
      return { value: parseFloat(m[1]), unit }
    }
  }
  return undefined
}
