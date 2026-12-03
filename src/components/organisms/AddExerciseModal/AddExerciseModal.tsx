import { useMemo, useRef, useState } from 'react'
import { IconButton } from '@/components/atoms/IconButton/IconButton'
import {
  FilterChipList,
  type FilterChipOption,
} from '@/components/molecules/FilterChipList/FilterChipList'
import { Modal } from '@/components/molecules/Modal/Modal'
import { SearchBar } from '@/components/molecules/SearchBar/SearchBar'
import { ExerciseList } from '@/components/organisms/ExerciseList/ExerciseList'
import { useCatalog } from '@/hooks/useCatalog'
import type { ExerciseCatalogItem } from '@/types/catalog'

type AddExerciseModalProps = {
  open: boolean
  onClose: () => void
  onSelectExercise: (exercise: ExerciseCatalogItem) => void
}

type AddExerciseModalBodyProps = {
  onClose: () => void
  onSelectExercise: (exercise: ExerciseCatalogItem) => void
}

function AddExerciseModalBody({ onClose, onSelectExercise }: AddExerciseModalBodyProps) {
  const {
    searchQuery,
    setSearchQuery,
    muscleGroups,
    selectedMuscleGroupId,
    setSelectedMuscleGroupId,
    exercises,
    isLoadingExercises,
    isLoadingMoreExercises,
    hasMoreExercises,
    exercisesError,
    loadMoreExercises,
    retryExercises,
  } = useCatalog()

  const [isSearchOpen, setIsSearchOpen] = useState(false)
  const searchTriggerRef = useRef<HTMLButtonElement>(null)

  const filterOptions = useMemo<ReadonlyArray<FilterChipOption>>(
    () => [
      { id: null, label: 'Todos' },
      ...muscleGroups.map((group) => ({ id: group.id, label: group.name })),
    ],
    [muscleGroups],
  )

  function handleToggleSearch() {
    if (isSearchOpen) {
      setIsSearchOpen(false)
      setSearchQuery('')
      return
    }
    setIsSearchOpen(true)
  }

  function handleCloseSearch() {
    setIsSearchOpen(false)
    setSearchQuery('')
    searchTriggerRef.current?.focus()
  }

  function handlePickById(exerciseId: number) {
    const selected = exercises.find((item) => item.id === exerciseId)
    if (selected) {
      onSelectExercise(selected)
    }
  }

  return (
    <>
      <div className="flex flex-col gap-3 border-b border-divider bg-surface px-4 pb-3 pt-4">
        <div className="flex items-center gap-2">
          <h2
            id="add-exercise-modal-title"
            className="min-w-0 flex-1 truncate text-lg font-bold text-white"
          >
            Añadir ejercicio
          </h2>

          <IconButton
            ref={searchTriggerRef}
            variant={isSearchOpen ? 'surface-accent' : 'surface'}
            size="sm"
            ariaLabel={isSearchOpen ? 'Cerrar búsqueda' : 'Buscar ejercicios'}
            aria-expanded={isSearchOpen}
            aria-controls="add-exercise-search-bar"
            onClick={handleToggleSearch}
            className={isSearchOpen ? '' : 'border border-line bg-surface-2 hover:bg-line'}
          >
            <svg
              width="18"
              height="18"
              viewBox="0 0 24 24"
              fill="none"
              stroke="currentColor"
              strokeWidth="1.9"
              strokeLinecap="round"
              strokeLinejoin="round"
              aria-hidden="true"
              className="h-[18px] w-[18px]"
            >
              <circle cx="11" cy="11" r="7" />
              <line x1="20" y1="20" x2="16.65" y2="16.65" />
            </svg>
          </IconButton>

          <IconButton
            variant="surface"
            size="sm"
            ariaLabel="Cerrar modal"
            onClick={onClose}
            className="border border-line bg-surface-2 hover:bg-line"
          >
            <svg
              width="18"
              height="18"
              viewBox="0 0 24 24"
              fill="none"
              stroke="currentColor"
              strokeWidth="2.1"
              strokeLinecap="round"
              strokeLinejoin="round"
              aria-hidden="true"
              className="h-[18px] w-[18px]"
            >
              <line x1="18" y1="6" x2="6" y2="18" />
              <line x1="6" y1="6" x2="18" y2="18" />
            </svg>
          </IconButton>
        </div>

        {isSearchOpen && (
          <SearchBar
            id="add-exercise-search-bar"
            value={searchQuery}
            label="Buscar ejercicios"
            placeholder="Buscar ejercicios…"
            onChange={setSearchQuery}
            onClose={handleCloseSearch}
          />
        )}

        <FilterChipList
          options={filterOptions}
          selectedId={selectedMuscleGroupId}
          onSelect={setSelectedMuscleGroupId}
          ariaLabel="Filtrar por grupo muscular"
        />
      </div>

      <div className="min-h-0 flex-1 overflow-y-auto bg-bg px-4 py-3">
        <ExerciseList
          exercises={exercises}
          isLoading={isLoadingExercises}
          isLoadingMore={isLoadingMoreExercises}
          hasMore={hasMoreExercises}
          error={exercisesError}
          onRetry={retryExercises}
          onLoadMore={loadMoreExercises}
          onSelectExercise={handlePickById}
          onAddExercise={onSelectExercise}
          className="pb-2"
        />
      </div>
    </>
  )
}

export function AddExerciseModal({
  open,
  onClose,
  onSelectExercise,
}: AddExerciseModalProps) {
  return (
    <Modal open={open} onClose={onClose} titleId="add-exercise-modal-title" placement="sheet">
      <AddExerciseModalBody onClose={onClose} onSelectExercise={onSelectExercise} />
    </Modal>
  )
}
