import { useEffect, useState } from 'react'
import { enumerateDates, toDateKey } from '@/lib/date'
import { useWorkoutTypes, useWorkoutTypeUnits } from '@/features/workout-types/hooks'
import { TrainingWeekHeader } from '@/features/training-weeks/TrainingWeekHeader'
import { useTrainingWeekBreakdown } from '@/features/training-weeks/hooks'
import { ConfirmDialog } from '@/components/ui/ConfirmDialog'
import { useDeleteWorkout, useUpdateWorkoutStatus, useWorkouts } from './hooks'
import { DayScheduleRow } from './DayScheduleRow'
import { WorkoutFormModal } from './WorkoutFormModal'
import { WeekTypeBreakdown } from './WeekTypeBreakdown'
import { WeekQuickActions } from './WeekQuickActions'
import { ActivityFormModal } from '@/features/activities/ActivityFormModal'
import { useActivities } from '@/features/activities/hooks'
import type { Activity, TrainingWeek, Workout } from '@/types/models'

interface WeekScheduleBreakdownProps {
  week: TrainingWeek
}

type WorkoutModalState = { mode: 'add'; date?: string } | { mode: 'edit'; workout: Workout } | null

export function WeekScheduleBreakdown({ week }: WeekScheduleBreakdownProps) {
  const [workoutModalState, setWorkoutModalState] = useState<WorkoutModalState>(null)
  const [deletingWorkout, setDeletingWorkout] = useState<Workout | null>(null)
  const [selectedWorkoutId, setSelectedWorkoutId] = useState<number | null>(null)
  const [loggingActivityForWorkout, setLoggingActivityForWorkout] = useState<Workout | null>(null)

  const { data: workouts, isLoading: isLoadingWorkouts } = useWorkouts(week.id)
  const { data: workoutTypes, isLoading: isLoadingWorkoutTypes } = useWorkoutTypes()
  const { data: workoutTypeUnits, isLoading: isLoadingWorkoutTypeUnits } = useWorkoutTypeUnits()
  const { data: breakdown, isLoading: isLoadingBreakdown } = useTrainingWeekBreakdown(week.id)
  const { data: activities, isLoading: isLoadingActivities } = useActivities()
  const deleteWorkout = useDeleteWorkout(week.id)
  const updateWorkoutStatus = useUpdateWorkoutStatus(week.id)

  useEffect(() => {
    setSelectedWorkoutId(null)
  }, [week.id])

  if (
    isLoadingWorkouts ||
    isLoadingWorkoutTypes ||
    isLoadingWorkoutTypeUnits ||
    isLoadingBreakdown ||
    isLoadingActivities
  ) {
    return <p className="text-sm text-neutral-500">Loading…</p>
  }

  const workoutTypeNameById = Object.fromEntries(
    (workoutTypes ?? []).map((workoutType) => [workoutType.id, workoutType.name]),
  )

  const workoutTypeUnitById = Object.fromEntries(
    (workoutTypeUnits ?? []).map((workoutType) => [workoutType.id, workoutType.unit]),
  )
  const workoutTypeUnitByName = Object.fromEntries(
    (workoutTypeUnits ?? []).map((workoutType) => [workoutType.name, workoutType.unit]),
  )

  const activitiesByWorkoutId = new Map<number, Activity[]>()
  for (const activity of activities ?? []) {
    if (activity.planned_workout_id == null) continue
    const existing = activitiesByWorkoutId.get(activity.planned_workout_id)
    if (existing) {
      existing.push(activity)
    } else {
      activitiesByWorkoutId.set(activity.planned_workout_id, [activity])
    }
  }

  const workoutsByDate = new Map<string, Workout[]>()
  for (const workout of workouts ?? []) {
    const dateKey = toDateKey(workout.scheduled_start)
    const existing = workoutsByDate.get(dateKey)
    if (existing) {
      existing.push(workout)
    } else {
      workoutsByDate.set(dateKey, [workout])
    }
  }

  const dates = enumerateDates(week.start_date, week.end_date)
  const selectedWorkout = (workouts ?? []).find((workout) => workout.id === selectedWorkoutId) ?? null

  function handleSelectWorkout(workout: Workout) {
    setSelectedWorkoutId((current) => (current === workout.id ? null : workout.id))
  }

  async function handleConfirmDeleteWorkout() {
    if (!deletingWorkout) return
    await deleteWorkout.mutateAsync(deletingWorkout.id)
    setDeletingWorkout(null)
  }

  const modalKey =
    workoutModalState === null
      ? 'closed'
      : workoutModalState.mode === 'add'
        ? `add-${workoutModalState.date ?? 'any'}`
        : `edit-${workoutModalState.workout.id}`

  return (
    <div>
      <div className="flex items-start gap-4">
        <div className="min-w-0 flex-1 rounded-md border border-neutral-200 dark:border-neutral-800">
          <TrainingWeekHeader
            week={week}
            workoutCount={workouts?.length ?? 0}
            plannedVolumeMinutes={breakdown?.total_planned_duration_minutes ?? 0}
          />

          <div className="px-4">
            {dates.map((date) => (
              <DayScheduleRow
                key={date}
                date={date}
                workouts={workoutsByDate.get(date) ?? []}
                workoutTypeNameById={workoutTypeNameById}
                workoutTypeUnitById={workoutTypeUnitById}
                activitiesByWorkoutId={activitiesByWorkoutId}
                selectedWorkoutId={selectedWorkoutId}
                onSelectWorkout={handleSelectWorkout}
                onAddWorkout={(d) => setWorkoutModalState({ mode: 'add', date: d })}
                onEditWorkout={(workout) => setWorkoutModalState({ mode: 'edit', workout })}
                onDeleteWorkout={(workout) => setDeletingWorkout(workout)}
                onUpdateWorkoutStatus={(workout, status) => updateWorkoutStatus.mutate({ id: workout.id, status })}
                onLogActivity={(workout) => setLoggingActivityForWorkout(workout)}
              />
            ))}
          </div>
        </div>

        <div className="sticky top-4 flex w-64 shrink-0 flex-col gap-4 self-start">
          <WeekTypeBreakdown
            workoutTypes={breakdown?.workout_types ?? []}
            workoutTypeUnitByName={workoutTypeUnitByName}
            totalMinutes={breakdown?.total_planned_duration_minutes ?? 0}
          />

          {selectedWorkout && (
            <div className="rounded-md border border-neutral-200 p-4 dark:border-neutral-800">
              <h4 className="text-sm font-semibold text-neutral-900 dark:text-neutral-100">
                {selectedWorkout.title}
              </h4>
              <p className="mt-2 whitespace-pre-line text-sm text-neutral-700 dark:text-neutral-300">
                {selectedWorkout.notes || <span className="text-neutral-400">No notes added for this workout.</span>}
              </p>
            </div>
          )}

          <WeekQuickActions onAddWorkout={() => setWorkoutModalState({ mode: 'add' })} />
        </div>
      </div>

      <WorkoutFormModal
        key={modalKey}
        isOpen={workoutModalState !== null}
        onClose={() => setWorkoutModalState(null)}
        week={week}
        workout={workoutModalState?.mode === 'edit' ? workoutModalState.workout : null}
        date={workoutModalState?.mode === 'add' ? workoutModalState.date : undefined}
      />

      <ActivityFormModal
        key={loggingActivityForWorkout?.id ?? 'closed'}
        isOpen={loggingActivityForWorkout !== null}
        onClose={() => setLoggingActivityForWorkout(null)}
        fromWorkout={loggingActivityForWorkout}
      />

      <ConfirmDialog
        isOpen={deletingWorkout !== null}
        onClose={() => setDeletingWorkout(null)}
        onConfirm={handleConfirmDeleteWorkout}
        title="Delete Workout"
        description={deletingWorkout ? `Delete "${deletingWorkout.title}"? This cannot be undone.` : undefined}
        confirmLabel="Delete"
        isConfirming={deleteWorkout.isPending}
      />
    </div>
  )
}
