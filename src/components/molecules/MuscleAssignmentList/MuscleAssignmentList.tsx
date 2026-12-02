import { FilterChip } from '@/components/atoms/FilterChip/FilterChip'
import { IconButton } from '@/components/atoms/IconButton/IconButton'
import { ProgressBar } from '@/components/atoms/progressBar/ProgressBar'
import type { MuscleGroup, MuscleRole } from '@/types/catalog'
import type { MuscleAssignmentInput } from '@/types/createExercise'
import {
  getMuscleRoleWeightPercent,
  getNextDefaultMuscleRole,
} from '@/utils/createExerciseValidation'
import { getMuscleRoleLabel } from '@/utils/exerciseDetail'

const ROLE_ORDER: ReadonlyArray<MuscleRole> = ['PRIMARIO', 'SECUNDARIO', 'TERCIARIO']

type MuscleAssignmentListProps = {
  muscleGroups: ReadonlyArray<MuscleGroup>
  assignments: ReadonlyArray<MuscleAssignmentInput>
  onChange: (nextAssignments: MuscleAssignmentInput[]) => void
  error?: string
  disabled?: boolean
}

export function MuscleAssignmentList({
  muscleGroups,
  assignments,
  onChange,
  error,
  disabled = false,
}: MuscleAssignmentListProps) {
  const selectedIds = new Set(assignments.map((assignment) => assignment.muscle_group_id))
  const groupNameById = new Map(muscleGroups.map((group) => [group.id, group.name]))

  function handleToggleMuscleGroup(muscleGroupId: number) {
    if (selectedIds.has(muscleGroupId)) {
      onChange(assignments.filter((assignment) => assignment.muscle_group_id !== muscleGroupId))
      return
    }

    const defaultRole = getNextDefaultMuscleRole(assignments)
    onChange([...assignments, { muscle_group_id: muscleGroupId, muscle_role: defaultRole }])
  }

  function handleRoleChange(muscleGroupId: number, nextRole: MuscleRole) {
    onChange(
      assignments.map((assignment) =>
        assignment.muscle_group_id === muscleGroupId
          ? { ...assignment, muscle_role: nextRole }
          : assignment,
      ),
    )
  }

  function handleRemoveMuscleGroup(muscleGroupId: number) {
    onChange(assignments.filter((assignment) => assignment.muscle_group_id !== muscleGroupId))
  }

  return (
    <div className="flex flex-col gap-4">
      <div
        role="group"
        aria-label="Seleccionar grupos musculares"
        className="flex flex-wrap gap-2"
      >
        {muscleGroups.map((group) => (
          <FilterChip
            key={group.id}
            label={group.name}
            isActive={selectedIds.has(group.id)}
            disabled={disabled}
            onClick={() => handleToggleMuscleGroup(group.id)}
          />
        ))}
      </div>

      {assignments.length === 0 ? (
        <p className="rounded-xl border border-dashed border-divider px-4 py-3 text-xs text-muted">
          Toca uno o varios grupos musculares para asignar su implicación.
        </p>
      ) : (
        <ul className="flex flex-col gap-3" aria-label="Músculos seleccionados">
          {assignments.map((assignment) => {
            const groupName =
              groupNameById.get(assignment.muscle_group_id) ??
              `Grupo #${assignment.muscle_group_id}`
            const weightPercent = getMuscleRoleWeightPercent(assignment.muscle_role)
            const roleLabel = getMuscleRoleLabel(assignment.muscle_role)

            return (
              <li
                key={assignment.muscle_group_id}
                className="flex flex-col gap-3 rounded-xl border border-divider bg-surface-2/60 p-3.5"
              >
                <div className="flex items-center justify-between gap-3">
                  <div className="min-w-0">
                    <p className="truncate text-sm font-semibold text-white">{groupName}</p>
                    <p className="text-xs text-muted">
                      {roleLabel} · {weightPercent}%
                    </p>
                  </div>
                  <IconButton
                    ariaLabel={`Quitar ${groupName}`}
                    variant="surface"
                    size="sm"
                    disabled={disabled}
                    onClick={() => handleRemoveMuscleGroup(assignment.muscle_group_id)}
                  >
                    <svg
                      width="16"
                      height="16"
                      viewBox="0 0 24 24"
                      fill="none"
                      stroke="currentColor"
                      strokeWidth="2.2"
                      strokeLinecap="round"
                      strokeLinejoin="round"
                      aria-hidden="true"
                    >
                      <line x1="18" y1="6" x2="6" y2="18" />
                      <line x1="6" y1="6" x2="18" y2="18" />
                    </svg>
                  </IconButton>
                </div>

                <ProgressBar
                  value={weightPercent}
                  label={`${groupName}: ${roleLabel} · ${weightPercent}%`}
                />

                <div
                  role="group"
                  aria-label={`Rol muscular de ${groupName}`}
                  className="grid grid-cols-3 gap-1.5"
                >
                  {ROLE_ORDER.map((role) => {
                    const isSelectedRole = assignment.muscle_role === role
                    const percent = getMuscleRoleWeightPercent(role)

                    return (
                      <button
                        key={role}
                        type="button"
                        aria-pressed={isSelectedRole}
                        disabled={disabled}
                        onClick={() => handleRoleChange(assignment.muscle_group_id, role)}
                        className={`cursor-pointer rounded-lg border px-2 py-1.5 text-center text-xs transition-colors focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-accent-light disabled:cursor-not-allowed disabled:opacity-50 ${
                          isSelectedRole
                            ? 'border-accent bg-accent text-on-accent font-semibold'
                            : 'border-divider bg-surface text-muted hover:border-line hover:text-white'
                        }`}
                      >
                        <span className="block">{getMuscleRoleLabel(role)}</span>
                        <span className="block text-[11px] opacity-85">{percent}%</span>
                      </button>
                    )
                  })}
                </div>
              </li>
            )
          })}
        </ul>
      )}

      {error && (
        <p id="create-exercise-muscles-error" role="alert" className="text-sm text-danger">
          {error}
        </p>
      )}
    </div>
  )
}
