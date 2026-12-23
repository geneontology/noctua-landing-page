import type React from 'react'
import { Checkbox } from '@mantine/core'
import { FaCalendarDay, FaRegCheckCircle, FaRegTimesCircle, FaTasks } from 'react-icons/fa'
import { TbCircleDashed, TbHierarchy2, TbListDetails } from 'react-icons/tb'
import { useAppDispatch, useAppSelector } from '@/app/hooks'
import Chip from '@/@noctua.core/components/chip/Chip'
import { useIsAtLeast } from '@/@noctua.core/hooks/useBreakpoint'
import ContributorChips from '@/features/users/components/ContributorChips'
import { addFilter, clearAll, selectFiltersCount } from '../slices/modelSearchSlice'
import { selectSelectedModelIds, toggleModel } from '../slices/modelSelectionSlice'
import { selectDensity } from '@/@noctua.core/state/preferencesSlice'
import { FilterType } from '../models/searchCriteria'
import { CHIP_COLORS, TABLE_HEADER_TOP, chipColors, modelStateLabel } from '../data/modelConstants'
import { getStateColor } from '../data/stateColors'
import type { CamRow } from '../models/camSearch'
import ModelActionsMenu from './ModelActionsMenu'

interface ModelsTableProps {
  models: CamRow[]
  isFetching: boolean
  /** The current search failed; say so rather than "No models found." */
  isError?: boolean
}

/** 10px bold primary, matching the Angular `.mat-header-cell` — which is not uppercased. */
const HEADER_CELL = 'px-2.5 py-1.5 text-left text-2xs font-bold text-noc-primary'

const dateChip = chipColors(CHIP_COLORS.date)

const SavedMark: React.FC<{ modified: boolean }> = ({ modified }) =>
  modified ? (
    <FaRegTimesCircle
      className="inline text-red-500"
      title="Unsaved changes"
      aria-label="Unsaved changes"
    />
  ) : (
    <FaRegCheckCircle className="inline text-green-600" title="Saved" aria-label="Saved" />
  )

const EDITOR_MARKS = {
  sae: { Icon: TbListDetails, label: 'Standard Annotations model', color: 'text-violet-600' },
  vpe: { Icon: TbHierarchy2, label: 'GO-CAM (Visual Pathway) model', color: 'text-blue-600' },
  untagged: {
    Icon: TbCircleDashed,
    label: 'Not yet tagged as SAE or GO-CAM',
    color: 'text-gray-400',
  },
}

/** Which editor a model belongs to, from its SAE tag: true → SAE, false → VPE, absent → untagged. */
export const EditorMark: React.FC<{ saeTag?: boolean }> = ({ saeTag }) => {
  const { Icon, label, color } =
    EDITOR_MARKS[saeTag === true ? 'sae' : saeTag === false ? 'vpe' : 'untagged']
  return (
    <span role="img" aria-label={label} title={label} className={`inline-flex shrink-0 ${color}`}>
      <Icon size={18} aria-hidden="true" />
    </span>
  )
}

/** Coloured as in VPE, so a state reads the same in both apps; the icon takes
 *  the circle's text colour and a rule separates it from the label, as there. */
const StateChip: React.FC<{ state: string; onClick: () => void }> = ({ state, onClick }) => {
  const colors = getStateColor(state)
  return (
    <Chip
      size="sm"
      icon={<FaTasks size={10} />}
      chipClass={colors.chip}
      circleClass={`border-r ${colors.circle}`}
      title="Add state to filters"
      className="max-w-[200px]"
      onClick={onClick}
    >
      {modelStateLabel(state)}
    </Chip>
  )
}

const DateChip: React.FC<{ date: string; onClick: () => void }> = ({ date, onClick }) => (
  <Chip
    size="sm"
    icon={<FaCalendarDay size={10} className="text-[#59939e]" />}
    chipStyle={dateChip.chipStyle}
    circleStyle={dateChip.circleStyle}
    title="Add date to exact date filter"
    className="max-w-[200px]"
    onClick={onClick}
  >
    {date}
  </Chip>
)

/** Ticks a model for "Open together". */
const SelectModel: React.FC<{ model: CamRow }> = ({ model }) => {
  const dispatch = useAppDispatch()
  const isSelected = useAppSelector(selectSelectedModelIds).includes(model.id)
  return (
    <Checkbox
      size="xs"
      checked={isSelected}
      onChange={() => dispatch(toggleModel(model.id))}
      aria-label={`Select ${model.title}`}
    />
  )
}

/** Placeholder rows while the first page loads, so the surface keeps its shape. */
const Skeleton: React.FC<{ rows?: number }> = ({ rows = 8 }) => (
  <div className="w-full grow bg-noc-surface pb-24" aria-hidden="true">
    {Array.from({ length: rows }, (_, i) => (
      <div key={i} className="flex items-center gap-3 border-b border-noc-rule px-3 py-2.5">
        <div className="h-3 grow animate-pulse rounded bg-gray-200" />
        <div className="h-3 w-10 animate-pulse rounded bg-gray-200" />
        <div className="h-[25px] w-24 animate-pulse rounded-full bg-gray-200" />
        <div className="h-[25px] w-28 animate-pulse rounded-full bg-gray-200" />
        <div className="h-[25px] w-32 animate-pulse rounded-full bg-gray-200" />
        <div className="h-6 w-20 animate-pulse rounded bg-gray-200" />
      </div>
    ))}
  </div>
)

const EmptyState: React.FC<{ filtered: boolean; failed: boolean; onClear: () => void }> = ({
  filtered,
  failed,
  onClear,
}) => (
  <div className="flex flex-col items-center gap-3 bg-noc-surface px-4 py-16 text-center">
    <p className="text-sm text-gray-600">
      {failed
        ? 'Could not load models. Try refreshing.'
        : filtered
          ? 'No match with these filters.'
          : 'No models found.'}
    </p>
    {filtered && !failed && (
      <button
        type="button"
        className="rounded-full border border-noc-primary/50 bg-white px-4 py-1.5 text-xs text-noc-primary shadow-sm hover:bg-noc-primary/5"
        onClick={onClear}
      >
        Clear all filters
      </button>
    )}
  </div>
)

const ModelsTable: React.FC<ModelsTableProps> = ({ models, isFetching, isError = false }) => {
  const dispatch = useAppDispatch()
  const filtersCount = useAppSelector(selectFiltersCount)
  const isWide = useIsAtLeast('md')
  const density = useAppSelector(selectDensity)
  // Curators scan hundreds of rows; compact trades the chip breathing room for
  // roughly a third more rows per screen.
  const cellPad = density === 'compact' ? 'py-0.5' : 'py-1.5'

  const filterByState = (state: string) => () =>
    dispatch(addFilter({ type: FilterType.STATES, value: state }))
  const filterByDate = (date: string) => () =>
    dispatch(addFilter({ type: FilterType.EXACT_DATES, value: date }))
  const filterByContributor = (contributor: CamRow['contributors'][number]) =>
    dispatch(addFilter({ type: FilterType.CONTRIBUTORS, value: contributor }))

  if (models.length === 0 && isFetching) return <Skeleton />

  if (models.length === 0) {
    return (
      <EmptyState
        filtered={filtersCount > 0}
        failed={isError}
        onClear={() => dispatch(clearAll())}
      />
    )
  }

  // Below `md` the six columns cannot fit without a horizontal scroll that
  // hides the actions, so each model becomes a card instead.
  if (!isWide) {
    return (
      <div className="flex w-full grow flex-col gap-2 bg-noc-surface p-2 pb-24">
        {models.map(model => (
          <div key={model.id} className="rounded-md border border-noc-rule bg-white p-3 shadow-sm">
            <div className="mb-2 flex items-start gap-2">
              <SelectModel model={model} />
              <EditorMark saeTag={model.saeTag} />
              <span
                className="grow text-xs font-medium [overflow-wrap:anywhere] text-gray-900"
                title={model.id}
              >
                {model.title}
              </span>
              <SavedMark modified={model.modified} />
            </div>
            <div className="mb-2 flex flex-wrap items-center gap-1.5">
              {model.state && (
                <StateChip state={model.state} onClick={filterByState(model.state)} />
              )}
              {model.date && <DateChip date={model.date} onClick={filterByDate(model.date)} />}
            </div>
            <div className="mb-2">
              <ContributorChips
                contributors={model.contributors}
                onChipClick={filterByContributor}
              />
            </div>
            <ModelActionsMenu model={model} />
          </div>
        ))}
      </div>
    )
  }

  // No overflow container around the table: it would become the sticky header's
  // scroll ancestor and pin the header below the table top. The outer
  // #results-scroll handles both axes, as the Angular page scroller did.
  return (
    <div className="w-full grow bg-noc-surface pb-24">
      {/* 660px fits beside the 340px filter panel from `lg` (1024px) up. At 900px
          the Actions column sat off-screen up to ~1240px, and scrolling across
          to it slid the table out from under the sticky bars. The fixed columns
          are as narrow as their chips allow. */}
      <table className="w-full min-w-[660px] table-fixed border-collapse text-xs">
        {/* As in the Angular table, Contributors takes the spare width: a model
            can have many, while a long title just wraps onto a second line. */}
        <colgroup>
          <col style={{ width: '25%' }} />
          <col style={{ width: 52 }} />
          <col style={{ width: 120 }} />
          <col style={{ width: 118 }} />
          <col />
          <col style={{ width: 96 }} />
        </colgroup>
        <thead
          className="sticky z-10 bg-white shadow-[inset_0_-1px_0_var(--color-noc-rule)]"
          style={{ top: TABLE_HEADER_TOP }}
        >
          <tr className="h-[30px]">
            <th className={HEADER_CELL}>Title</th>
            <th className={`${HEADER_CELL} text-center`}>Saved</th>
            <th className={HEADER_CELL}>State</th>
            <th className={HEADER_CELL}>Date Modified</th>
            <th className={HEADER_CELL}>Contributors</th>
            <th className={HEADER_CELL} />
          </tr>
        </thead>
        <tbody>
          {models.map(model => (
            <tr key={model.id} className="border-b border-noc-rule align-middle hover:bg-white/60">
              {/* A title with no break point (an id run together, a long URL)
                  otherwise spills over the Saved and State columns. */}
              <td
                className={`${cellPad} pr-2.5 pl-3 text-xs [overflow-wrap:anywhere] text-gray-900`}
              >
                <div className="flex items-center gap-2">
                  <SelectModel model={model} />
                  <EditorMark saeTag={model.saeTag} />
                  <span title={model.id}>{model.title}</span>
                </div>
              </td>

              <td className={`${cellPad} text-center text-lg`}>
                <SavedMark modified={model.modified} />
              </td>

              <td className={`px-2.5 ${cellPad}`}>
                {model.state && (
                  <StateChip state={model.state} onClick={filterByState(model.state)} />
                )}
              </td>

              <td className={`px-2.5 ${cellPad}`}>
                {model.date && <DateChip date={model.date} onClick={filterByDate(model.date)} />}
              </td>

              <td className={`px-2.5 ${cellPad}`}>
                <ContributorChips
                  contributors={model.contributors}
                  onChipClick={filterByContributor}
                />
              </td>

              <td className={`px-2.5 ${cellPad}`}>
                <ModelActionsMenu model={model} />
              </td>
            </tr>
          ))}
        </tbody>
      </table>
    </div>
  )
}

export default ModelsTable
