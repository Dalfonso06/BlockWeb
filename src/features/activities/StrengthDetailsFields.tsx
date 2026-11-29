import { useState } from 'react'
import { Select } from '@/components/ui/Select'
import { Button } from '@/components/ui/Button'
import { AddIcon, DeleteIcon } from '@/icons'
import { useExercises, useCreateExercise } from '@/features/exercises/hooks'
import { ExerciseCategory } from '@/types/enums'

export interface SetRow {
  reps: string
  weight: string
  isWarmup: boolean
}

export function emptySetRow(): SetRow {
  return { reps: '', weight: '', isWarmup: false }
}

interface StrengthDetailsFieldsProps {
  exerciseId: string
  onExerciseIdChange: (exerciseId: string) => void
  sets: SetRow[]
  onSetsChange: (sets: SetRow[]) => void
}

export function StrengthDetailsFields({ exerciseId, onExerciseIdChange, sets, onSetsChange }: StrengthDetailsFieldsProps) {
  const { data: exercises } = useExercises()
  const createExercise = useCreateExercise()

  const [isAddingExercise, setIsAddingExercise] = useState(false)
  const [newExerciseName, setNewExerciseName] = useState('')
  const [newExerciseCategory, setNewExerciseCategory] = useState<ExerciseCategory | ''>('')

  async function handleCreateExercise() {
    const name = newExerciseName.trim()
    if (!name || !newExerciseCategory) return
    const created = await createExercise.mutateAsync({ name, category: newExerciseCategory })
    onExerciseIdChange(String(created.id))
    setNewExerciseName('')
    setNewExerciseCategory('')
    setIsAddingExercise(false)
  }

  function updateSet(index: number, patch: Partial<SetRow>) {
    onSetsChange(sets.map((set, i) => (i === index ? { ...set, ...patch } : set)))
  }

  function addSet() {
    onSetsChange([...sets, emptySetRow()])
  }

  function removeSet(index: number) {
    onSetsChange(sets.filter((_, i) => i !== index))
  }

  return (
    <div className="space-y-4">
      <div className="space-y-1">
        <label htmlFor="activity-exercise" className="text-sm">
          Exercise
        </label>
        {!isAddingExercise ? (
          <div className="flex gap-2">
            <Select
              id="activity-exercise"
              value={exerciseId}
              onChange={(e) => onExerciseIdChange(e.target.value)}
              required
              className="flex-1"
            >
              <option value="" disabled>
                Select an exercise
              </option>
              {(exercises ?? []).map((exercise) => (
                <option key={exercise.id} value={exercise.id}>
                  {exercise.name}
                </option>
              ))}
            </Select>
            <Button type="button" variant="secondary" onClick={() => setIsAddingExercise(true)}>
              + New
            </Button>
          </div>
        ) : (
          <div className="space-y-2">
            <input
              value={newExerciseName}
              onChange={(e) => setNewExerciseName(e.target.value)}
              placeholder="e.g. Bench Press"
              autoFocus
              className="w-full rounded-md border border-neutral-300 px-3 py-2 text-sm dark:border-neutral-700 dark:bg-neutral-900"
            />
            <div className="flex gap-2">
              <Select
                value={newExerciseCategory}
                onChange={(e) => setNewExerciseCategory(e.target.value as ExerciseCategory)}
                className="flex-1"
              >
                <option value="" disabled>
                  Muscle group
                </option>
                {Object.values(ExerciseCategory).map((category) => (
                  <option key={category} value={category}>
                    {category[0].toUpperCase() + category.slice(1).replace('_', ' ')}
                  </option>
                ))}
              </Select>
              <Button type="button" onClick={handleCreateExercise} disabled={createExercise.isPending}>
                Add
              </Button>
              <Button type="button" variant="secondary" onClick={() => setIsAddingExercise(false)}>
                Cancel
              </Button>
            </div>
          </div>
        )}
      </div>

      <div className="space-y-2">
        <div className="flex items-center justify-between">
          <span className="text-sm">Sets</span>
          <button
            type="button"
            onClick={addSet}
            aria-label="Add set"
            className="flex items-center gap-1 text-xs text-accent hover:underline dark:text-accent-dark"
          >
            <AddIcon className="h-3 w-3" />
            Add set
          </button>
        </div>

        <div className="space-y-2">
          {sets.map((set, index) => (
            <div key={index} className="flex items-center gap-2">
              <input
                type="number"
                min="0"
                placeholder="Reps"
                value={set.reps}
                onChange={(e) => updateSet(index, { reps: e.target.value })}
                className="w-full rounded-md border border-neutral-300 px-3 py-2 text-sm dark:border-neutral-700 dark:bg-neutral-900"
              />
              <input
                type="number"
                min="0"
                step="0.5"
                placeholder="Weight (kg)"
                value={set.weight}
                onChange={(e) => updateSet(index, { weight: e.target.value })}
                className="w-full rounded-md border border-neutral-300 px-3 py-2 text-sm dark:border-neutral-700 dark:bg-neutral-900"
              />
              <label className="flex shrink-0 items-center gap-1 text-xs text-neutral-500">
                <input
                  type="checkbox"
                  checked={set.isWarmup}
                  onChange={(e) => updateSet(index, { isWarmup: e.target.checked })}
                />
                Warmup
              </label>
              <button
                type="button"
                onClick={() => removeSet(index)}
                disabled={sets.length === 1}
                aria-label="Remove set"
                className="shrink-0 text-neutral-400 disabled:cursor-not-allowed disabled:opacity-50 hover:text-red-600 dark:hover:text-red-400"
              >
                <DeleteIcon className="h-3.5 w-3.5" />
              </button>
            </div>
          ))}
        </div>
      </div>
    </div>
  )
}
