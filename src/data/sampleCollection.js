// Demonstration data only. Prices are illustrative and are labelled as samples in the interface.
const s = (ref, name, denom, country, civ, year, metal, weight, diameter, grade, value, price, acquired, fav = false) => ({ name, denom, country, civ, year, metal, weight, diameter, grade, value, price, acquired, fav, notes: '', provenance: '', obv: `ref:${ref}`, rev: `ref:${ref}` })
export const SAMPLE_ITEMS = [
  s('bg-1-lev-1882', '1 лев 1882', '1 лев', 'BG', 'modernbg', 1882, 'silver', 4.92, 23, 'VF', 45, 30, '2024-03-16', true),
  s('bg-10-stotinki-1881', '10 стотинки 1881', '10 стотинки', 'BG', 'modernbg', 1881, 'copper', 9.8, 30, 'F', 12, 8, '2024-05-04'),
  s('constantine-vota', 'Константин I, VOT XX', 'Нумус', 'HR', 'rome', 321, 'bronze', 3.05, 18.5, 'VF', 35, 28, '2024-09-21'),
  s('anonymous-follis', 'Анонимен фолис A2', 'Фолис', 'TR', 'byzantium', 1000, 'bronze', 11.4, 28, 'F', 30, 25, '2025-01-18'),
  s('mecidiye-kurus', 'Меджидие, 20 гроша', '20 куруша', 'TR', 'revival', 1844, 'silver', 23.7, 37, 'VF', 60, 48, '2025-02-08', true),
  s('pillar-dollar', '8 реала, копие', '8 реала', 'MX', 'world', 1732, 'silver', 26.8, 38.5, 'VF', 20, 15, '2025-04-12'),
  s('apollonia-anchor', 'Драхма, Аполония Понтика', 'Драхма', 'BG', 'thrace', -400, 'silver', 3.1, 14, 'VF', 90, 75, '2025-07-26'),
  s('bg-1-lev-2002', '1 лев 2002', '1 лев', 'BG', 'modernbg', 2002, 'bimetal', 7, 24.5, 'UNC', 5, 0.51, '2025-12-31'),
  s('bg-euro-2026', '1 евро 2026, първи ден', '1 евро', 'BG', 'modernbg', 2026, 'bimetal', 7.5, 23.25, 'UNC', 3, 1, '2026-01-01', true)
]
