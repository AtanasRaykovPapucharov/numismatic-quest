import { useText } from './useText'
/** Sample items borrow their name from the catalogue, so they follow the interface language. */
export function useItemText () {
  const { coin } = useText()
  const ref = (i) => (i.sample && i.obv?.startsWith('ref:') ? coin(i.obv.slice(4)) : null)
  return { title: (i) => ref(i)?.name || i.name, denom: (i) => ref(i)?.denom || i.denom }
}
