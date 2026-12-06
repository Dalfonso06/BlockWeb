import { useState } from 'react'
import { FormModal } from '@/components/ui/FormModal'
import { Select } from '@/components/ui/Select'
import { ApiError } from '@/api/client'
import { CheckCircleIcon } from '@/icons'
import { formatMonthDay, formatWeekday, todayDateKey, toDateKey } from '@/lib/date'
import { convertToMeters } from '@/lib/distance'
import { DistanceUnit, WorkoutCategory, WorkoutStatus } from '@/types/enums'
import { useWorkoutTypes } from '@/features/workout-types/hooks'
import { useSources } from '@/features/sources/hooks'
import { useSetEnduranceActivityDetail } from '@/features/endurance-details/hooks'
import { useCreateStrengthActivityDetail, useCreateStrengthSet } from '@/features/strength-details/hooks'
import { useUpdateWorkoutStatus } from '@/features/workouts/hooks'
import { useCreateActivity } from './hooks'
import { EnduranceDetailsFields, emptyEnduranceFields, type EnduranceFormFields } from './EnduranceDetailsFields'
import { StrengthDetailsFields, emptySetRow, type SetRow } from './StrengthDetailsFields'
import type { Workout } from '@/types/models'

interface ActivityFormModalProps {
  isOpen: boolean
  onClose: () => void
  fromWorkout?: Workout | null
}

function emptyForm(fromWorkout?: Workout | null) {
  return {
    workout_type_id: fromWorkout ? String(fromWorkout.workout_type_id) : '',
    name: fromWorkout?.title ?? '',
    date: fromWorkout ? fromWorkout.scheduled_start.slice(0, 10) : todayDateKey(),
    time: fromWorkout ? fromWorkout.scheduled_start.slice(11, 16) : '',
    durationMinutes: '',
    notes: '',
    exerciseId: '',
  }
}

export function ActivityFormModal({ isOpen, onClose, fromWorkout = null }: ActivityFormModalProps) {
  const { data: workoutTypes } = useWorkoutTypes()
  const { data: sources, isLoading: isLoadingSources } = useSources()
  const createActivity = useCreateActivity()
  const setEnduranceDetail = useSetEnduranceActivityDetail()
  const createStrengthDetail = useCreateStrengthActivityDetail()
  const createStrengthSet = useCreateStrengthSet()
  const updateWorkoutStatus = useUpdateWorkoutStatus(fromWorkout?.training_week_id ?? -1)

  const [form, setForm] = useState(() => emptyForm(fromWorkout))
  const [enduranceFields, setEnduranceFields] = useState<EnduranceFormFields>(emptyEnduranceFields)
  const [sets, setSets] = useState<SetRow[]>(() => [emptySetRow()])
  const [submitError, setSubmitError] = useState<string | null>(null)

  const manualSource = sources?.find((source) => source.key === 'manual') ?? null
  const selectedWorkoutType = (workoutTypes ?? []).find((type) => type.id === Number(form.workout_type_id)) ?? null
  const category = selectedWorkoutType?.category ?? null
  const distanceUnitLabel = selectedWorkoutType?.default_unit ?? DistanceUnit.M

  const isSubmitting =
    createActivity.isPending ||
    setEnduranceDetail.isPending ||
    createStrengthDetail.isPending ||
    createStrengthSet.isPending ||
    updateWorkoutStatus.isPending

  function handleClose() {
    setForm(emptyForm(fromWorkout))
    setEnduranceFields(emptyEnduranceFields())
    setSets([emptySetRow()])
    setSubmitError(null)
    onClose()
  }

  async function handleSubmit(markComplete: boolean) {
    setSubmitError(null)

    if (!manualSource) {
      setSubmitError('Manual logging is not available right now. Please try again later.')
      return
    }

    const payload = {
      workout_type_id: Number(form.workout_type_id),
      planned_workout_id: fromWorkout?.id ?? null,
      name: form.name.trim() ? form.name.trim() : null,
      started_at: `${form.date}T${form.time}:00`,
      elapsed_duration_seconds: Number(form.durationMinutes) * 60,
      notes: form.notes.trim() ? form.notes.trim() : null,
      source_id: manualSource.id,
    }

    let activityId: number
    try {
      const activity = await createActivity.mutateAsync(payload)
      activityId = activity.id
    } catch (err) {
      setSubmitError(err instanceof ApiError ? err.message : 'Something went wrong. Please try again.')
      return
    }

    try {
      if (category === WorkoutCategory.Endurance) {
        const enduranceDetailPayload = {
          distance_meters: enduranceFields.distance
            ? convertToMeters(Number(enduranceFields.distance), distanceUnitLabel)
            : undefined,
          elevation_gain_meters: enduranceFields.elevationGain ? Number(enduranceFields.elevationGain) : undefined,
          average_power: enduranceFields.averagePower ? Number(enduranceFields.averagePower) : undefined,
          max_power: enduranceFields.maxPower ? Number(enduranceFields.maxPower) : undefined,
          average_cadence: enduranceFields.averageCadence ? Number(enduranceFields.averageCadence) : undefined,
        }
        if (Object.values(enduranceDetailPayload).some((value) => value !== undefined)) {
          await setEnduranceDetail.mutateAsync({ activityId, payload: enduranceDetailPayload })
        }
      } else if (category === WorkoutCategory.Strength && form.exerciseId) {
        const detail = await createStrengthDetail.mutateAsync({
          activity_id: activityId,
          exercise_id: Number(form.exerciseId),
          sequence: 1,
        })

        const filledSets = sets.filter((set) => set.reps.trim() || set.weight.trim())
        for (const [index, set] of filledSets.entries()) {
          await createStrengthSet.mutateAsync({
            strength_exercise_id: detail.id,
            set_number: index + 1,
            reps: set.reps ? Number(set.reps) : undefined,
            weight: set.weight ? Number(set.weight) : undefined,
            is_warmup: set.isWarmup,
          })
        }
      }
    } catch (err) {
      const message = err instanceof ApiError ? err.message : 'Something went wrong. Please try again.'
      setSubmitError(`Activity logged, but saving the extra details failed: ${message}`)
      return
    }

    if (fromWorkout && markComplete) {
      try {
        await updateWorkoutStatus.mutateAsync({ id: fromWorkout.id, status: WorkoutStatus.Completed })
      } catch (err) {
        const message = err instanceof ApiError ? err.message : 'Something went wrong. Please try again.'
        setSubmitError(`Activity logged, but marking the workout as complete failed: ${message}`)
        return
      }
    }

    handleClose()
  }

  return (
    <FormModal
      isOpen={isOpen}
      onClose={handleClose}
      title="Log Activity"
      onSubmit={() => handleSubmit(false)}
      isSubmitting={isSubmitting}
      submitError={submitError}
      submitLabel="Log"
      extraButtons={[
        {
          label: 'Log & Complete',
          icon: CheckCircleIcon,
          onClick: () => handleSubmit(true),
          hidden: !fromWorkout,
        },
      ]}
    >
      <div className="space-y-4">
        {fromWorkout && (
          <p className="text-sm text-neutral-500">
            Logging for{' '}
            <span className="font-medium text-neutral-700 dark:text-neutral-300">{fromWorkout.title}</span> ·{' '}
            {formatWeekday(toDateKey(fromWorkout.scheduled_start))},{' '}
            {formatMonthDay(toDateKey(fromWorkout.scheduled_start))}
          </p>
        )}

        <div className="space-y-1">
          <label htmlFor="activity-type" className="text-sm">
            Type
          </label>
          <Select
            id="activity-type"
            value={form.workout_type_id}
            onChange={(e) => setForm({ ...form, workout_type_id: e.target.value })}
            required
            disabled={!!fromWorkout}
          >
            <option value="" disabled>
              Select a type
            </option>
            {(workoutTypes ?? []).map((type) => (
              <option key={type.id} value={type.id}>
                {type.name}
              </option>
            ))}
          </Select>
        </div>

        <div className="space-y-1">
          <label htmlFor="activity-name" className="text-sm">
            Name (optional)
          </label>
          <input
            id="activity-name"
            value={form.name}
            onChange={(e) => setForm({ ...form, name: e.target.value })}
            className="w-full rounded-md border border-neutral-300 px-3 py-2 text-sm dark:border-neutral-700 dark:bg-neutral-900"
          />
        </div>

        <div className="grid grid-cols-2 gap-3">
          <div className="space-y-1">
            <label htmlFor="activity-date" className="text-sm">
              Date
            </label>
            <input
              id="activity-date"
              type="date"
              value={form.date}
              onChange={(e) => setForm({ ...form, date: e.target.value })}
              required
              className="w-full rounded-md border border-neutral-300 px-3 py-2 text-sm dark:border-neutral-700 dark:bg-neutral-900"
            />
          </div>

          <div className="space-y-1">
            <label htmlFor="activity-time" className="text-sm">
              Time
            </label>
            <input
              id="activity-time"
              type="time"
              value={form.time}
              onChange={(e) => setForm({ ...form, time: e.target.value })}
              required
              className="w-full rounded-md border border-neutral-300 px-3 py-2 text-sm dark:border-neutral-700 dark:bg-neutral-900"
            />
          </div>
        </div>

        <div className="space-y-1">
          <label htmlFor="activity-duration" className="text-sm">
            Duration (min)
          </label>
          <input
            id="activity-duration"
            type="number"
            min="1"
            value={form.durationMinutes}
            onChange={(e) => setForm({ ...form, durationMinutes: e.target.value })}
            required
            className="w-full rounded-md border border-neutral-300 px-3 py-2 text-sm dark:border-neutral-700 dark:bg-neutral-900"
          />
        </div>

        {category === WorkoutCategory.Endurance && (
          <EnduranceDetailsFields
            fields={enduranceFields}
            onChange={(patch) => setEnduranceFields((f) => ({ ...f, ...patch }))}
            unitLabel={distanceUnitLabel}
          />
        )}

        {category === WorkoutCategory.Strength && (
          <StrengthDetailsFields
            exerciseId={form.exerciseId}
            onExerciseIdChange={(exerciseId) => setForm({ ...form, exerciseId })}
            sets={sets}
            onSetsChange={setSets}
          />
        )}

        <div className="space-y-1">
          <label htmlFor="activity-notes" className="text-sm">
            Notes
          </label>
          <textarea
            id="activity-notes"
            value={form.notes}
            onChange={(e) => setForm({ ...form, notes: e.target.value })}
            rows={2}
            className="w-full rounded-md border border-neutral-300 px-3 py-2 text-sm dark:border-neutral-700 dark:bg-neutral-900"
          />
        </div>

        {!isLoadingSources && !manualSource && (
          <p className="text-sm text-red-600 dark:text-red-400">
            Manual logging is not available right now. Please try again later.
          </p>
        )}
      </div>
    </FormModal>
  )
}
