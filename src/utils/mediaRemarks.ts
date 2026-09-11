import { isMediaAttachmentType } from './checklistDataTypes'

/** @deprecated Prefer a single empty media slot (`['']`); field team adds images + remarks progressively. */
export const THREE_PHOTO_REMARKS = ['Photo 1', 'Photo 2', 'Photo 3', 'Photo 4']

/** Expanded demo photos from EV charger maintenance inspections (served from /images/pm). */
export const PM_DEMO_PHOTOS = [
  { src: '/images/pm/pm-1.png', remark: 'Overview of charging station & parking bay' },
  { src: '/images/pm/pm-2.jpeg', remark: 'Close-up of charger cabinet & screen condition' },
  { src: '/images/pm/pm-3.webp', remark: 'Surrounding area / cable management accessories' },
  { src: '/images/pm/pm-4.jpg', remark: 'Commercial DC fast charger dual-gun inspection' },
  { src: '/images/pm/pm-5.jpg', remark: 'Cable alley & terminal connection verification' },
  { src: '/images/pm/pm-6.jpg', remark: 'Main LT / DB panel & breaker switch inspection' },
  { src: '/images/pm/pm-7.webp', remark: 'Earthing pit & ground integrity measurement' },
  { src: '/images/pm/pm-8.webp', remark: 'Charging gun, inlet & contact pins cleanliness' },
  { src: '/images/pm/pm-9.jpg', remark: 'Internal component blower cleaning & dust removal' },
  { src: '/images/pm/pm-10.jpg', remark: 'Surge protection device & MFM meter readings' },
  { src: '/images/pm/pm-11.webp', remark: 'Canopy structural check & foundation bolt tightness' },
  { src: '/images/pm/pm-12.webp', remark: 'Safety signage & fire extinguisher readiness' },
] as const

export const isDocumentEvidenceItem = (item: { options?: string[]; description?: string; label?: string }) => {
  const blob = `${item.description || ''} ${item.label || ''} ${(item.options || []).join(' ')}`
  return /certificate|document|SLD|diagram|\.pdf/i.test(blob)
}

const PHOTO_COLORS = ['#0ea5e9', '#10b981', '#f59e0b', '#8b5cf6', '#ec4899', '#14b8a6']

export const examplePhotoDataUri = (label: string, index: number) => {
  const fill = PHOTO_COLORS[index % PHOTO_COLORS.length]
  const safe = (label || `Photo ${index + 1}`).replace(/[<>&']/g, '')
  const svg = `<svg xmlns="http://www.w3.org/2000/svg" width="240" height="160"><rect width="240" height="160" fill="${fill}"/><text x="120" y="86" text-anchor="middle" fill="#fff" font-size="16" font-family="Arial,sans-serif">${safe}</text></svg>`
  return `data:image/svg+xml;charset=utf-8,${encodeURIComponent(svg)}`
}

export const exampleDocumentName = (label: string) =>
  `${(label || 'attachment').toLowerCase().replace(/[^a-z0-9]+/g, '-').replace(/^-|-$/g, '') || 'attachment'}.pdf`

const wantsPhotoEvidence = (item: { options?: string[]; description?: string; label?: string; dataType?: string }) => {
  if (isDocumentEvidenceItem(item)) return false
  if (isMediaAttachmentType(item.dataType)) return true
  return /photo|image|media|upload/i.test(`${item.description || ''} ${item.label || ''}`)
}

/** Seed demo attachment URLs for View Work / completed previews. */
export const exampleAttachmentValues = (item: {
  id?: string
  options?: string[]
  description?: string
  label?: string
  dataType?: string
}) => {
  const options = item.options?.length ? item.options : ['']
  if (isDocumentEvidenceItem(item)) {
    if (options.length < 2 && options.every((o) => !String(o || '').trim())) {
      return [exampleDocumentName('evidence')]
    }
    return options.map((option) => exampleDocumentName(option))
  }
  if (wantsPhotoEvidence(item)) {
    const matchCount = (() => {
      const m = (item.description || item.label || '').match(/upload\s+(\d+)\s+(photo|image|file|media)/i)
      return m ? parseInt(m[1], 10) : 0
    })()
    const count = options.length > 1 ? options.length : matchCount > 1 ? matchCount : 1
    const idHash = (item.id || item.description || item.label || '').split('').reduce((acc, c) => acc + c.charCodeAt(0), 0)
    return Array.from({ length: count }, (_, index) => PM_DEMO_PHOTOS[(idHash + index) % PM_DEMO_PHOTOS.length].src)
  }
  if (options.length < 2) return undefined
  return options.map((option, index) => examplePhotoDataUri(option || `Photo ${index + 1}`, index))
}

/** Remarks labels paired with seeded PM demo photos. */
export const exampleAttachmentRemarks = (item: {
  id?: string
  options?: string[]
  description?: string
  label?: string
  dataType?: string
}) => {
  if (!wantsPhotoEvidence(item) || isDocumentEvidenceItem(item)) {
    return item.options?.length ? [...item.options] : undefined
  }
  const matchCount = (() => {
    const m = (item.description || item.label || '').match(/upload\s+(\d+)\s+(photo|image|file|media)/i)
    return m ? parseInt(m[1], 10) : 0
  })()
  const rawEntries = item.options?.length && (item.options.length > 1 || item.options[0])
    ? item.options
    : matchCount > 1
      ? Array.from({ length: matchCount }, (_, i) => `Photo ${i + 1}`)
      : undefined

  if (!rawEntries || rawEntries.length <= 1) {
    return rawEntries
  }
  const idHash = (item.id || item.description || item.label || '').split('').reduce((acc, c) => acc + c.charCodeAt(0), 0)
  return Array.from({ length: rawEntries.length }, (_, index) => {
    const existing = String(rawEntries[index] || '').trim()
    if (existing) return existing
    return PM_DEMO_PHOTOS[(idHash + index) % PM_DEMO_PHOTOS.length].remark
  })
}
