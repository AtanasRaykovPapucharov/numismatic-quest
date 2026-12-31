// Each step uses the same puzzle engine as the book. Finishing a hunt opens the next one.
export const HUNTS = [
  { id: 'sea', plate: 'constantinople', rewards: ['arrowhead-money', 'olbia-dolphin'], steps: [
    { type: 'text', answers: ['аполония', 'apollonia', 'apolonia'] }, { type: 'choice', options: ['a', 'b', 'c'], answer: 'b', coin: 'arrowhead-money', side: 'obv' },
    { type: 'match', pairs: ['a', 'b', 'c', 'd'] }, { type: 'choice', options: ['a', 'b', 'c'], answer: 'c', coin: 'apollonia-anchor', side: 'obv' }] },
  { id: 'forum', plate: 'rome', rewards: ['ides-of-march', 'constantine-vota'], steps: [
    { type: 'text', answers: ['20'], numeric: true, coin: 'constantine-vota', side: 'rev' }, { type: 'choice', options: ['a', 'b', 'c'], answer: 'a', coin: 'caesar-comet', side: 'rev' },
    { type: 'order', items: ['a', 'b', 'c', 'd'] }, { type: 'scale', coin: 'ides-of-march', standard: 3.85, weights: [3.85, 3.79, 2.91], answer: 2 }] },
  { id: 'tsar', plate: 'tarnovo', rewards: ['asen-perpera', 'alexander-grosh'], steps: [
    { type: 'match', pairs: ['a', 'b', 'c', 'd'] }, { type: 'text', answers: ['1230'], numeric: true },
    { type: 'choice', options: ['a', 'b', 'c'], answer: 'b', coin: 'asen-perpera', side: 'rev' }, { type: 'order', items: ['a', 'b', 'c', 'd'] }] },
  { id: 'vault', plate: 'museum', rewards: ['double-eagle-1933', 'umayyad-dinar'], steps: [
    { type: 'choice', options: ['a', 'b', 'c'], answer: 'a', coin: 'pillar-dollar', side: 'obv' }, { type: 'match', pairs: ['a', 'b', 'c', 'd'] },
    { type: 'order', items: ['a', 'b', 'c', 'd'] }, { type: 'choice', options: ['a', 'b', 'c'], answer: 'c', coin: 'double-eagle-1933', side: 'rev' }] }
]
export const HUNT_BY_ID = Object.fromEntries(HUNTS.map((h) => [h.id, h]))
