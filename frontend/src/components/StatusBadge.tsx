import type { IdeaStatus } from '../types/idea'
import { STATUS_LABELS } from '../utils/format'

export function StatusBadge({ status }: { status: IdeaStatus }) {
  return <span className={`badge badge--${status.toLowerCase()}`}>{STATUS_LABELS[status]}</span>
}
