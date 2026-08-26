import { isMediaAttachmentType } from './checklistDataTypes'

/** @deprecated Prefer a single empty media slot (`['']`); field team adds images + remarks progressively. */
export const THREE_PHOTO_REMARKS = ['Photo 1', 'Photo 2', 'Photo 3']

/** Demo photos from `Images_PM` (served from /images/pm). */
export const PM_DEMO_PHOTOS = [
  { src: '/images/pm/pm-1.png', remark: 'Overview of inspection area' },
  { src: '/images/pm/pm-2.jpeg', remark: 'Close-up of equipment condition' },
  { src: '/images/pm/pm-3.webp', remark: 'Surrounding area / accessories' },
  { src: '/images/pm/pm-4.jpg', remark: 'Additional evidence photo' },
] as const

export const isDocumentEvidenceItem = (item: { options?: string[]; description?: string; label?: string }) => {
  const blob = `${item.description || ''} ${item.label || ''} ${(item.options || []).join(' ')}`
  return /certificate|document|SLD|diagram|\.pdf/i.test(blob)
}

const PHOTO_COLORS = ['#0ea5e9', '#10b981', '#f59e0b']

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
    const count = options.length > 1 ? options.length : Math.min(3, PM_DEMO_PHOTOS.length)
    return Array.from({ length: count }, (_, index) => PM_DEMO_PHOTOS[index % PM_DEMO_PHOTOS.length].src)
  }
  if (options.length < 2) return undefined
  return options.map((option, index) => examplePhotoDataUri(option || `Photo ${index + 1}`, index))
}

/** Remarks labels paired with seeded PM demo photos. */
export const exampleAttachmentRemarks = (item: {
  options?: string[]
  description?: string
  label?: string
  dataType?: string
}) => {
  if (!wantsPhotoEvidence(item) || isDocumentEvidenceItem(item)) {
    return item.options?.length ? [...item.options] : undefined
  }
  const options = item.options?.length ? item.options : ['']
  const count = options.length > 1 ? options.length : Math.min(3, PM_DEMO_PHOTOS.length)
  return Array.from({ length: count }, (_, index) => {
    const existing = String(options[index] || '').trim()
    if (existing) return existing
    return PM_DEMO_PHOTOS[index % PM_DEMO_PHOTOS.length].remark
  })
}
