import { formatDuration, formatTime } from '@/lib/date'
import { formatDistance } from '@/lib/distance'
import { ActionMenu } from '@/components/ui/ActionMenu'
import { CheckCircleIcon, CheckIcon, CircleIcon, MinusIcon } from '@/icons'
import { WorkoutTypeIcon } from '@/features/workout-types/WorkoutTypeIcon'
import { WorkoutStatusPill } from './WorkoutStatusPill'
import type { Activity, Workout } from '@/types/models'
import type { DistanceUnit, WorkoutStatus } from '@/types/enums'

const NOTES_PREVIEW_WORD_LIMIT = 10

function truncateWords(text: string, limit: number): string {
  const words = text.split(/\s+/)
  return words.length <= limit ? text : `${words.slice(0, limit).join(' ')}…`
}

interface WorkoutSummaryProps {
  workout: Workout
  workoutTypeName: string
  unit: DistanceUnit | null
  isSelected?: boolean
  onSelect?: () => void
  onEdit?: () => void
  onDelete?: () => void
  onUpdateStatus?: (status: WorkoutStatus) => void
  onLogActivity?: (workout: Workout) => void
  activities?: Activity[]
}

export function WorkoutSummary({
  workout,
  workoutTypeName,
  unit,
  isSelected = false,
  onSelect,
  onEdit,
  onDelete,
  onUpdateStatus,
  onLogActivity,
  activities = [],
}: WorkoutSummaryProps) {
  const distanceLabel = workout.planned_distance != null ? formatDistance(workout.planned_distance, unit) : '—'
  const isCompleted = workout.status === 'completed'
  const isSkipped = workout.status === 'skipped'

  return (
    <div
      onClick={onSelect}
      className={`group/workout rounded-md px-3 py-2 text-sm transition-colors ${
        isSelected ? 'bg-accent/10' : onSelect ? 'cursor-pointer hover:bg-neutral-100 dark:hover:bg-neutral-800' : ''
      }`}
    >
      <div className="grid grid-cols-[6rem_8rem_6rem_1fr_auto] items-center gap-2">
        <button
          type="button"
          onClick={(e) => {
            e.stopPropagation()
            onUpdateStatus?.(isCompleted ? 'planned' : 'completed')
          }}
          disabled={!onUpdateStatus || isSkipped}
          aria-label={`Mark ${workout.title} as ${isCompleted ? 'planned' : 'completed'}`}
          aria-pressed={isCompleted}
          className="text-neutral-400 disabled:cursor-not-allowed disabled:opacity-50 hover:text-accent dark:hover:text-accent-dark"
        >
          {isSkipped ? (
            <MinusIcon className="h-4 w-4" />
          ) : isCompleted ? (
            <CheckIcon className="h-4 w-4 text-emerald-500 dark:text-accent-dark" />
          ) : (
            <CircleIcon className="h-4 w-4" />
          )}
        </button>

        <div className={isSkipped ? 'opacity-50' : ''}>
          <div className="flex items-center gap-2 font-medium text-neutral-900 dark:text-neutral-100">
            <WorkoutTypeIcon workoutTypeName={workoutTypeName} className="h-5 w-5" />
            {workoutTypeName}
          </div>
          <div className="text-xs text-neutral-500">{workout.title}</div>
        </div>

        <div className={isSkipped ? 'opacity-50' : ''}>
          <div className="font-medium text-neutral-900 dark:text-neutral-100">{distanceLabel}</div>
          <div className="text-xs text-neutral-500">{formatTime(workout.scheduled_start)}</div>
        </div>

        <div className={`flex h-full items-center overflow-hidden pr-3 ${isSkipped ? 'opacity-50' : ''}`}>
          {workout.notes && (
            <p className="line-clamp-1 text-xs text-neutral-500">
              {truncateWords(workout.notes, NOTES_PREVIEW_WORD_LIMIT)}
            </p>
          )}
        </div>

        <div className="flex items-center justify-end gap-4">
          <WorkoutStatusPill status={workout.status} />
          {(onEdit || onDelete || onUpdateStatus || onLogActivity) && (
            <div onClick={(e) => e.stopPropagation()}>
              <ActionMenu
                label={`Actions for ${workout.title}`}
                actions={[
                  ...(onEdit ? [{ label: 'Edit', onClick: onEdit }] : []),
                  ...(onLogActivity ? [{ label: 'Log Activity', onClick: () => onLogActivity(workout) }] : []),
                  ...(onUpdateStatus && workout.status === 'planned'
                    ? [{ label: 'Skip', onClick: () => onUpdateStatus('skipped') }]
                    : []),
                  ...(onUpdateStatus && isSkipped
                    ? [{ label: 'Restore', onClick: () => onUpdateStatus('planned') }]
                    : []),
                  ...(onDelete ? [{ label: 'Delete', onClick: onDelete, danger: true }] : []),
                ]}
              />
            </div>
          )}
        </div>
      </div>

      {activities.length > 0 && (
        <div
          className={`mt-2 divide-y border-t pt-2 pl-26 ${
            isSelected
              ? 'divide-neutral-300 border-neutral-300 dark:divide-neutral-700 dark:border-neutral-700'
              : onSelect
                ? 'divide-neutral-100 border-neutral-100 group-hover/workout:divide-neutral-900 group-hover/workout:border-neutral-200 dark:divide-neutral-900 dark:border-neutral-900 dark:group-hover/workout:divide-neutral-800 dark:group-hover/workout:border-neutral-700'
                : 'divide-neutral-100 border-neutral-100 dark:divide-neutral-900 dark:border-neutral-900'
          }`}
        >
          {activities.map((activity) => (
            <div
              key={activity.id}
              className="flex items-center justify-between gap-3 py-1 text-xs text-neutral-500"
            >
              <span className="flex items-center gap-1.5">
                <CheckCircleIcon className="h-3 w-3 shrink-0 text-emerald-500" />
                {activity.name ?? 'Activity'}
              </span>
              <span className="shrink-0">
                {formatDuration(Math.round(activity.elapsed_duration_seconds / 60))} ·{' '}
                {formatTime(activity.started_at)}
              </span>
            </div>
          ))}
        </div>
      )}
    </div>
  )
}
