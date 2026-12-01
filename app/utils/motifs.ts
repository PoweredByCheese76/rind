// Each app's signature cheese, drawn as a small badge in its accent colour.
// Fixed shapes on a 24 x 24 grid, so every badge looks the same everywhere.
export interface Shape { tag: 'circle' | 'path' | 'rect', attrs: Record<string, string | number> }

const stroke = (d: string, width = 1.4): Shape => ({ tag: 'path', attrs: { d, fill: 'none', 'stroke-width': width, 'stroke-linecap': 'round' } })
const dot = (cx: number, cy: number, r: number): Shape => ({ tag: 'circle', attrs: { cx, cy, r } })

export const MOTIFS: Record<CheeseMotif, { cheese: string, shapes: Shape[] }> = {
  board: { cheese: 'The board', shapes: [stroke('M3 7Q12 5 21 7'), stroke('M3 12Q12 14 21 12'), stroke('M3 17Q12 15 21 17')] },
  gouda: { cheese: 'Gouda', shapes: [dot(12, 12, 7), { tag: 'circle', attrs: { cx: 12, cy: 12, r: 4, fill: 'none', 'stroke-width': 1.4, 'data-knockout': 1 } }] },
  cheddar: { cheese: 'Cheddar', shapes: [{ tag: 'path', attrs: { d: 'M2 13L5 10.5L8 12.5L11 9.5L14 12L17 10L20 12.5L22 11V22H2Z' } }] },
  stilton: { cheese: 'Stilton', shapes: [stroke('M2 8C8 4 13 12 22 7'), stroke('M2 13C8 9 14 17 22 12', 1.8), stroke('M2 18C8 14 14 21 22 17', 2.2)] },
  emmental: { cheese: 'Emmental', shapes: [dot(7, 8, 3), dot(16, 6, 2), dot(15, 15, 4), dot(6, 17, 2)] },
  parmigiano: { cheese: 'Parmigiano Reggiano', shapes: [6, 12, 18].flatMap(y => [4, 9, 14, 19].map(x => dot(x, y, 1.4)))},
  morbier: { cheese: 'Morbier', shapes: [{ tag: 'rect', attrs: { x: 2, y: 11, width: 20, height: 2.5, rx: 1 } }] },
  chevre: { cheese: 'Chèvre', shapes: [[5, 6, 30], [14, 5, -20], [9, 12, 60], [18, 13, 10], [6, 18, -40], [15, 19, 45]].map(([x, y, a]) => ({ tag: 'rect', attrs: { x, y, width: 4, height: 1.4, rx: 0.7, transform: `rotate(${a} ${x} ${y})` } }) as Shape) },
}
