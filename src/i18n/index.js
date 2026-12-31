/** Each language is its own chunk. Only the active one is downloaded; the other arrives when it is chosen. */
export const LOCALES = ['bg', 'en']
const load = { bg: () => import('./bg/index.js'), en: () => import('./en/index.js') }
export const loadMessages = async (l) => (await load[l]()).default
