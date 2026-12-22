import type { Contributor, Group } from '@/features/users/models/contributor'
import { AnnotationKey } from './operations'

/** A model as it comes back from Barista's `/search/models` endpoint. */
export interface CamSearchResponseItem {
  id: string
  title: string
  date: string
  state: string
  contributors: string[]
  groups: string[]
  /** The SAE tag (minerva#612): `true` on a Standard Annotations model; `false` or omitted otherwise. */
  [AnnotationKey.ANNOTATION_EDITOR_SAE]?: boolean | string
  'modified-p'?: boolean
}

/** A model row, with contributor/group URIs still unresolved. */
export interface CamSearchResult {
  id: string
  title: string
  date: string
  state: string
  /** Whether the model is tagged as a Standard Annotations model; `false` or no tag is a GO-CAM model. */
  saeTag: boolean
  modified: boolean
  contributorUris: string[]
  groupIds: string[]
}

/** A row after contributor/group URIs are joined against the metadata slice. */
export interface CamRow extends CamSearchResult {
  contributors: Contributor[]
  groups: Group[]
}

export interface CamPage {
  pageNumber: number
  size: number
}

export const PAGE_SIZE_OPTIONS = [10, 25, 50, 100]
export const DEFAULT_PAGE_SIZE = 50

/** True only for a model tagged `true`; `false`, no tag and anything unrecognised are not SAE. */
const readSaeTag = (item: CamSearchResponseItem): boolean => {
  const value = item[AnnotationKey.ANNOTATION_EDITOR_SAE]
  return value === true || value === 'true'
}

export const mapCamSearchResponse = (items: CamSearchResponseItem[] = []): CamSearchResult[] =>
  items.map(item => ({
    id: item.id,
    title: item.title,
    date: item.date,
    state: item.state,
    saeTag: readSaeTag(item),
    modified: item['modified-p'] === true,
    contributorUris: item.contributors ?? [],
    groupIds: item.groups ?? [],
  }))
