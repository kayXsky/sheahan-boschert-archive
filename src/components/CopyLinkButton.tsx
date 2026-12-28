import { useState } from 'react'
import { personPublicUrl } from '../lib/paths'

export function CopyLinkButton({
  slug,
  label = 'Copy link for Ancestry',
}: {
  slug: string
  label?: string
}) {
  const [copied, setCopied] = useState(false)
  const url = personPublicUrl(slug)

  async function copy() {
    try {
      await navigator.clipboard.writeText(url)
    } catch {
      const field = document.createElement('textarea')
      field.value = url
      document.body.appendChild(field)
      field.select()
      document.execCommand('copy')
      field.remove()
    }
    setCopied(true)
    window.setTimeout(() => setCopied(false), 1800)
  }

  return (
    <button type="button" className="btn btn-gold" onClick={copy}>
      {copied ? 'Link copied' : label}
    </button>
  )
}
