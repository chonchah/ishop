import { useCallback, useState } from 'react'
import { addReferenceValue, getReferenceList } from '../lib/storage'
import type { ReferenceKey } from '../lib/types'

export function useReferenceLists(key: ReferenceKey) {
  const [values, setValues] = useState<string[]>(() => getReferenceList(key))

  const addValue = useCallback(
    (value: string) => {
      setValues(addReferenceValue(key, value))
    },
    [key],
  )

  return { values, addValue }
}
