// Each app's signature cheese, drawn as a small badge in its accent colour.
// Fixed shapes on a 24 x 24 grid, so every badge looks the same everywhere.
export interface Shape { tag: 'circle' | 'path' | 'rect', attrs: Record<string, string | number> }

const stroke = (d: string, width = 1.4): Shape => ({ tag: 'path', attrs: { d, fill: 'none', 'stroke-width': width, 'stroke-linecap': 'round' } })
/** A line cut out of a solid shape. */
const cut = (d: string, width = 1.3): Shape => ({ tag: 'path', attrs: { 'd': d, 'fill': 'none', 'stroke-width': width, 'stroke-linecap': 'round', 'data-knockout': 1 } })
const dot = (cx: number, cy: number, r: number): Shape => ({ tag: 'circle', attrs: { cx, cy, r } })

export const MOTIFS: Record<CheeseMotif, { cheese: string, shapes: Shape[] }> = {
  // A board with its handle and a wedge on it: Woodworking's.
  board: { cheese: 'The board', shapes: [{ tag: 'path', attrs: { d: 'M6 9.5A2.5 2.5 0 0 1 8.5 7H10V4.5a2 2 0 0 1 4 0V7h1.5A2.5 2.5 0 0 1 18 9.5v9a2.5 2.5 0 0 1-2.5 2.5h-7A2.5 2.5 0 0 1 6 18.5Z' } }, { tag: 'path', attrs: { 'd': 'M8.9 16.6 12.6 10.8 15.2 16.6Z', 'fill': 'none', 'stroke-width': 1.3, 'stroke-linejoin': 'round', 'data-knockout': 1 } }, cut('M12 4.6v.01', 1.6)] },
  // A wheel with a wedge out of it: the admin's.
  brie: { cheese: 'Brie', shapes: [{ tag: 'path', attrs: { d: 'M12 12V4a8 8 0 1 0 8 8Z' } }, { tag: 'path', attrs: { d: 'M14 10V3.6A6.8 6.8 0 0 1 20.4 10Z' } }] },
  // A heart with a heartbeat cut through it: Whey's (Pulse until 2026-12-19). Neufchâtel is the cheese made in a heart.
  neufchatel: { cheese: 'Neufchâtel', shapes: [{ tag: 'path', attrs: { d: 'M12 20.6C6.4 16.5 2.8 13.2 2.8 9.1 2.8 6.3 5 4.1 7.7 4.1c1.8 0 3.3 1 4.3 2.4 1-1.4 2.5-2.4 4.3-2.4 2.7 0 4.9 2.2 4.9 5 0 4.1-3.6 7.4-9.2 11.5Z' } }, { tag: 'path', attrs: { 'd': 'M4.6 11.4h3.1l1.6-3.1 2.5 6.1 1.8-4.3 1.1 1.3h4.7', 'fill': 'none', 'stroke-width': 1.4, 'stroke-linecap': 'round', 'stroke-linejoin': 'round', 'data-knockout': 1 } }] },
  gouda: { cheese: 'Gouda', shapes: [dot(12, 12, 7), { tag: 'circle', attrs: { cx: 12, cy: 12, r: 4, fill: 'none', 'stroke-width': 1.4, 'data-knockout': 1 } }] },
  cheddar: { cheese: 'Cheddar', shapes: [{ tag: 'path', attrs: { d: 'M2 13L5 10.5L8 12.5L11 9.5L14 12L17 10L20 12.5L22 11V22H2Z' } }] },
  stilton: { cheese: 'Stilton', shapes: [stroke('M2 8C8 4 13 12 22 7'), stroke('M2 13C8 9 14 17 22 12', 1.8), stroke('M2 18C8 14 14 21 22 17', 2.2)] },
  emmental: { cheese: 'Emmental', shapes: [dot(7, 8, 3), dot(16, 6, 2), dot(15, 15, 4), dot(6, 17, 2)] },
  parmigiano: { cheese: 'Parmigiano Reggiano', shapes: [6, 12, 18].flatMap(y => [4, 9, 14, 19].map(x => dot(x, y, 1.4)))},
  morbier: { cheese: 'Morbier', shapes: [{ tag: 'rect', attrs: { x: 3.5, y: 5.5, width: 17, height: 13, rx: 3 } }, cut('M3 12h18', 1.8)] },
  chevre: { cheese: 'Chèvre', shapes: [[5, 6, 30], [14, 5, -20], [9, 12, 60], [18, 13, 10], [6, 18, -40], [15, 19, 45]].map(([x, y, a]) => ({ tag: 'rect', attrs: { x, y, width: 4, height: 1.4, rx: 0.7, transform: `rotate(${a} ${x} ${y})` } }) as Shape) },
}
