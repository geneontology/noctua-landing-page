import type React from 'react'
import { Button } from '@mantine/core'
import { useAppDispatch, useAppSelector } from '@/app/hooks'
import { selectBaristaToken } from '@/features/auth/slices/authSlice'
import { buildOpenTogetherUrl } from '../services/modelUrls'
import { clearSelection, selectSelectedModelIds } from '../slices/modelSelectionSlice'

/** Opens the ticked models as one graph. Nothing is shown until a model is ticked. */
const OpenTogether: React.FC = () => {
  const dispatch = useAppDispatch()
  const modelIds = useAppSelector(selectSelectedModelIds)
  const baristaToken = useAppSelector(selectBaristaToken)
  if (modelIds.length === 0) return null

  return (
    <div className="flex items-center gap-2 text-xs">
      {modelIds.length} selected
      <Button
        component="a"
        href={buildOpenTogetherUrl(modelIds, baristaToken)}
        target="_blank"
        rel="noreferrer"
        size="compact-xs"
      >
        Open together
      </Button>
      <Button size="compact-xs" variant="subtle" onClick={() => dispatch(clearSelection())}>
        Clear selection
      </Button>
    </div>
  )
}

export default OpenTogether
