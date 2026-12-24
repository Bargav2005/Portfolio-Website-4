import { createContext, useContext } from 'react'

export interface CursorState {
  text?: string
  bg?: string
  fg?: string
  hover?: boolean
}

export interface CursorContextValue {
  setCursor: (next: CursorState) => void
  resetCursor: () => void
}

export const CursorContext = createContext<CursorContextValue>({
  setCursor: () => {},
  resetCursor: () => {},
})

export function useCursor() {
  return useContext(CursorContext)
}
