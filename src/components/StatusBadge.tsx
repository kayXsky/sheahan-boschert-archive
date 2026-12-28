import type { VerificationStatus } from '../types'

export function StatusBadge({ status }: { status: VerificationStatus }) {
  const slug = status.toLowerCase().replace(/\s+/g, '-')
  return <span className={`badge badge-${slug}`}>{status}</span>
}
