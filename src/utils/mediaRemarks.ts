export const THREE_PHOTO_REMARKS = ['Photo 1', 'Photo 2', 'Photo 3']

export const isDocumentEvidenceItem = (item: { options?: string[]; description?: string; label?: string }) => {
  const blob = `${item.description || ''} ${item.label || ''} ${(item.options || []).join(' ')}`
  return /certificate|document|SLD|diagram|\.pdf/i.test(blob)
}

const PHOTO_COLORS = ['#0ea5e9', '#10b981', '#f59e0b']

export const examplePhotoDataUri = (label: string, index: number) => {
  const fill = PHOTO_COLORS[index % PHOTO_COLORS.length]
  const safe = (label || `Photo ${index + 1}`).replace(/[<>&]/g, '')
  const svg = `<svg xmlns="http://www.w3.org/2000/svg" width="240" height="160"><rect width="240" height="160" fill="${fill}"/><text x="120" y="86" text-anchor="middle" fill="#fff" font-size="16" font-family="Arial,sans-serif">${safe}</text></svg>`
  return `data:image/svg+xml;charset=utf-8,${encodeURIComponent(svg)}`
}

export const exampleDocumentName = (label: string) =>
  `${(label || 'attachment').toLowerCase().replace(/[^a-z0-9]+/g, '-').replace(/^-|-$/g, '') || 'attachment'}.pdf`

export const exampleAttachmentValues = (item: { options?: string[]; description?: string; label?: string }) => {
  const options = item.options?.length ? item.options : []
  if (options.length < 2) return undefined
  if (isDocumentEvidenceItem(item)) {
    return options.map((option) => exampleDocumentName(option))
  }
  return options.map((option, index) => examplePhotoDataUri(option || `Photo ${index + 1}`, index))
}
