import { Circle, CubicBezier, Layout, Line, Node, Path, Rect, Txt, makeScene2D } from '@motion-canvas/2d'
import { ThreadGenerator, all, delay, sequence, useThread, waitFor } from '@motion-canvas/core'
import { AITP_STEPS } from '../../../src/app/components/aitp-explainer/aitp-steps'

const NAVY = '#002240', BLUE = '#0061e0', GREEN = '#7ed958', RED = '#d9534f', YELLOW = '#f5c33b', PALE = '#b9d3f6', GREY = '#b3c2d4', BG = '#f6f6f6'
const CELL: Record<string, string> = { endo: NAVY, fib: GREEN, my: BLUE, t: RED, b: YELLOW, nk: PALE }
const COLORS = Object.values(CELL)
const SPOTS = [[0, 0], [-12, -10], [12, -10], [-12, 10], [12, 10], [0, -19], [0, 19]]
const MIX = [['t', 'b', 't', 'b', 't', 'b', 'my'], ['fib', 'fib', 'fib', 'my', 'fib', 'fib', 'endo'], ['my', 'my', 'my', 't', 'my', 'endo', 'my']]
const COUNTS = [100, 36, 340, 780, 796, 58]
const WIDTHS = [60, 44, 72, 52, 66, 40, 58]

type Point = [number, number]

const WIDE = {
  W: 640, H: 360,
  patients: [170, 320, 470], personY: 115, nameY: 180, drugY: 215, sampleY: 222, sampleLabelY: 278, cells: ['T and B cells', 'Fibroblasts', 'Myeloid cells'],
  mark: [320, 160] as Point, endScale: 1.3, endLabelY: 270,
  biopsy: [120, 175] as Point, rows: [260, 75, 28], geneLabel: [400, 278] as Point,
  dataRows: [40, 70, 28], model: [370, 150] as Point, pillOut: [535, 150] as Point, pillLabel: [535, 195] as Point,
  donut: [320, 165, 80], ctapLabel: [320, 278] as Point,
  small: [130, 180, 55], chipX: 360, chipYs: [110, 180, 250], drugX: 507, block: [495, 404], wire: [[194, 180], [260, 180], [260, 250], [318, 250]] as Point[], tall: false,
  drugsLabel: [320, 70] as Point, caps: [140, 60, 40, 125, 170], pick: [320, 215] as Point, pickScale: 2.2, drug: [320, 272] as Point,
  chain: [[90, 160], [235, 160], [380, 160], [550, 160]] as Point[], chainLabel: [0, 45],
  caption: [348, 560], align: 'left' as 'left' | 'center'
}

const TALL: typeof WIDE = {
  W: 360, H: 540,
  patients: [70, 180, 290], personY: 140, nameY: 205, drugY: 240, sampleY: 265, sampleLabelY: 322, cells: ['T + B', 'Fibroblast', 'Myeloid'],
  mark: [180, 190], endScale: 1.6, endLabelY: 310,
  biopsy: [180, 90], rows: [90, 190, 24], geneLabel: [180, 385],
  dataRows: [90, 25, 20], model: [110, 220], pillOut: [280, 220], pillLabel: [280, 262],
  donut: [180, 190, 100], ctapLabel: [180, 345],
  small: [180, 105, 55], chipX: 110, chipYs: [240, 310, 380], drugX: 240, block: [228, 154], wire: [[116, 105], [40, 105], [40, 380], [68, 380]], tall: true,
  drugsLabel: [180, 50], caps: [42, 46, 34, 100, 140], pick: [180, 220], pickScale: 2, drug: [180, 300],
  chain: [[110, 90], [110, 170], [110, 250], [110, 330]], chainLabel: [40, 0],
  caption: [530, 320], align: 'center'
}

export default makeScene2D(function* (view) {
  const L = view.height() > view.width() ? TALL : WIDE
  const root = <Node scale={view.width() / L.W} position={[-view.width() / 2, -view.height() / 2]} /> as Node
  view.add(root)

  const label = (text: string, [x, y]: Point, big = false, start = false) => (
    <Txt text={text} x={x} y={y} offsetX={start ? -1 : 0} fontFamily="Poppins" fontWeight={500} fontSize={big ? 24 : 15} fill={big ? BLUE : NAVY} opacity={0} />
  ) as Txt
  const show = (node: Node, at: number) => delay(at, node.opacity(1, 0.5))

  const mark = ([x, y]: Point, scale = 1) => {
    const outer = <Circle size={81} lineWidth={13} stroke={GREEN} rotation={-90} end={0} /> as Circle
    const inner = <Circle size={59} lineWidth={9} stroke={BLUE} rotation={-90} end={0} /> as Circle
    const node = <Node x={x} y={y} scale={scale}>{outer}{inner}</Node> as Node
    return { node, draw: (at: number) => all(delay(at, outer.end(1, 0.9)), delay(at + 0.4, inner.end(1, 0.9))) }
  }

  const person = (x: number, drawn = false) => {
    const head = <Circle y={-14} size={22} lineWidth={3} stroke={NAVY} rotation={-90} end={drawn ? 1 : 0} /> as Circle
    const body = <Path data="M-20 26a20 20 0 0 1 40 0" lineWidth={3} stroke={NAVY} lineCap="round" end={drawn ? 1 : 0} /> as Path
    const node = <Node x={x} y={L.personY}>{head}{body}</Node> as Node
    return {
      node,
      draw: (at: number) => all(delay(at, head.end(1, 0.7)), delay(at + 0.3, body.end(1, 0.7))),
      fail: () => all(head.stroke(RED, 0.4), body.stroke(RED, 0.4))
    }
  }

  const sample = ([x, y]: Point, colors: string[], shown = true) => {
    const dots = colors.map((color, i) => <Circle x={SPOTS[i][0]} y={SPOTS[i][1]} size={10} fill={color} scale={shown ? 1 : 0} /> as Circle)
    const node = <Node x={x} y={y}><Circle size={64} lineWidth={2} stroke={GREY} />{dots}</Node> as Node
    return { node, dots }
  }

  const badge = ([x, y]: Point, bad = false, fill?: string) => (
    <Node x={x} y={y} scale={0}>
      <Circle size={26} lineWidth={2.5} stroke={bad ? RED : GREEN} fill={fill} />
      {bad
        ? [<Line points={[[-5, -5], [5, 5]]} lineWidth={2.5} stroke={RED} lineCap="round" />, <Line points={[[5, -5], [-5, 5]]} lineWidth={2.5} stroke={RED} lineCap="round" />]
        : <Line points={[[-6, 0], [-2, 4], [6, -4]]} lineWidth={2.5} stroke={BLUE} lineCap="round" lineJoin="round" />}
    </Node>
  ) as Node

  const ring = ([cx, cy, radius]: number[], width: number, thick: number, drawn: boolean) => {
    const total = COUNTS.reduce((sum, count) => sum + count, 0)
    let angle = -90
    return COUNTS.map((count, i) => {
      const hi = i == 3 || i == 4
      const target = angle + count / total * 360 - 0.6
      const arc = <Circle x={cx} y={cy} size={radius * 2} lineWidth={hi ? thick : width} stroke={COLORS[i]} lineCap="butt" startAngle={angle} endAngle={drawn ? target : angle} /> as Circle
      angle += count / total * 360
      return { arc, target, hi }
    })
  }

  const pill = (left: string, right: string, x: number, y: number) => (
    <Node x={x} y={y}>
      <Rect x={-9} width={18} height={16} radius={[8, 0, 0, 8]} fill={left} />
      <Rect x={9} width={18} height={16} radius={[0, 8, 8, 0]} fill={right} />
    </Node>
  ) as Node

  const matrix = ([rx, ry, step] = L.rows) => {
    return WIDTHS.flatMap((width, row) => {
      const y = ry + row * step + 3
      const second = 46 - width / 3
      return [
        <Circle x={rx} y={y} size={10} fill={COLORS[row % 6]} />,
        <Rect x={rx + 16 + width / 2} y={y} width={width} height={6} radius={3} fill={NAVY} />,
        <Rect x={rx + 24 + width + second / 2} y={y} width={second} height={6} radius={3} fill={BLUE} />,
        <Rect x={rx + 84 + width * 2 / 3} y={y} width={12} height={6} radius={3} fill={PALE} />
      ] as Node[]
    })
  }

  const steps: ((g: Node) => ThreadGenerator)[] = [
    function* (g) {
      const people = L.patients.map(x => person(x))
      const names = L.patients.map((x, i) => label('Patient ' + (i + 1), [x, L.nameY]))
      g.add([...people.map(p => p.node), ...names])
      yield* all(...people.map((p, i) => p.draw(0.2 + i * 0.4)), ...names.map((n, i) => show(n, 0.6 + i * 0.4)))
    },
    function* (g) {
      const people = L.patients.map(x => person(x, true))
      const y = L.personY - 50
      const pills = L.patients.map(x => pill(BLUE, GREEN, x, y - 40).opacity(0))
      const badges = L.patients.map((x, i) => badge([x, L.nameY], i > 0))
      g.add([...people.map(p => p.node), ...badges, ...pills])
      yield* all(...pills.map(p => all(p.opacity(1, 0.4), p.y(y, 1))))
      yield* waitFor(0.3)
      yield* all(...pills.map(p => all(p.y(y + 20, 0.4), p.opacity(0, 0.4))))
      yield* all(...badges.map(b => b.scale(1, 0.4)), people[1].fail(), people[2].fail())
    },
    function* (g) {
      const people = L.patients.map(x => person(x, true))
      const samples = MIX.map((mix, p) => sample([L.patients[p], L.sampleY], mix.map(cell => CELL[cell]), false))
      const names = L.cells.map((t, i) => label(t, [L.patients[i], L.sampleLabelY]))
      g.add([...people.map(p => p.node), ...samples.map(s => s.node), ...names])
      yield* all(
        ...samples.map((s, p) => delay(0.3 + p * 0.4, sequence(0.08, ...s.dots.map(dot => dot.scale(1, 0.4))))),
        ...names.map(n => show(n, 1.6))
      )
    },
    function* (g) {
      const people = L.patients.map(x => person(x, true))
      const samples = MIX.map((mix, p) => sample([L.patients[p], L.sampleY], mix.map(cell => CELL[cell])))
      g.add([...people.map(p => p.node), ...samples.map(s => s.node)])
      yield* waitFor(0.6)
      yield* all(...samples.flatMap(s => s.dots.map(dot => dot.fill(GREY, 1.2))))
    },
    function* (g) {
      const biopsy = sample(L.biopsy, SPOTS.map((_, i) => COLORS[i % 6]))
      const bits = matrix()
      const targets = bits.map(bit => bit.position())
      bits.forEach(bit => bit.position(L.biopsy).scale(0.3).opacity(0))
      const tag = label('Biopsy', [L.biopsy[0], L.biopsy[1] + 58])
      const gene = label('Gene activity in each cell', L.geneLabel)
      g.add([biopsy.node, ...bits, tag, gene])
      yield* all(
        show(tag, 0.2),
        delay(0.4, sequence(0.05, ...bits.map((bit, i) => all(bit.position(targets[i], 0.9), bit.scale(1, 0.9), bit.opacity(1, 0.3))))),
        show(gene, 2)
      )
    },
    function* (g) {
      const [rx, ry, step] = L.dataRows
      const rows = matrix(L.dataRows)
      const model = mark([0, 0])
      const hub = <Node position={L.model}>{model.node}</Node> as Node
      const flow = WIDTHS.flatMap((width, row) => [0, 1].map(k => (
        <Circle x={rx + (k ? 16 + width : 0)} y={ry + row * step + 3} size={8} fill={k ? BLUE : COLORS[row % 6]} opacity={0} />
      ) as Circle))
      const signature = <Node position={L.model} opacity={0}>{ring([0, 0, 40.5], 13, 13, true).map(a => a.arc)}</Node> as Node
      const out = pill(BLUE, GREEN, L.model[0], L.model[1]).opacity(0)
      const tag = label('Recommended drug', L.pillLabel)
      const name = label('AITP', [L.model[0], L.model[1] + 72], true)
      const unique = label(L.tall ? 'Ring signature' : 'Ring signature of the patient', [L.model[0], L.model[1] + 85])
      g.add([...rows, ...flow, hub, signature, out, name, unique, tag])
      const [outer, inner] = model.node.children() as Circle[]
      yield* all(
        outer.end(1, 0.8),
        show(name, 0.6),
        delay(0.8, sequence(0.12, ...flow.map(dot => all(dot.opacity(1, 0.2), dot.position(L.model, 1), delay(0.8, dot.opacity(0, 0.2)))))),
        delay(1.2, inner.end(1, 2.4)),
        delay(3.8, hub.scale(1.08, 0.3).to(1, 0.3)),
        delay(4.3, all(outer.opacity(0, 0.7), inner.scale(0, 0.7), signature.opacity(1, 0.7), signature.scale(1.25, 0.7), name.opacity(0, 0.4))),
        show(unique, 4.9),
        delay(5.4, all(out.opacity(1, 0.3), out.position(L.pillOut, 0.8), out.scale(2, 0.8))),
        show(tag, 6.1)
      )
    },
    function* (g) {
      const arcs = ring(L.donut, 14, 14, false)
      const ctap = label('CTAP: T cell + B cell', L.ctapLabel)
      g.add([...arcs.map(a => a.arc), ctap])
      yield* all(
        delay(0.2, sequence(0.35, ...arcs.map(a => a.arc.endAngle(a.target, 0.5)))),
        delay(2.6, all(...arcs.filter(a => a.hi).map(a => a.arc.lineWidth(22, 0.6)))),
        show(ctap, 3)
      )
    },
    function* (g) {
      const arcs = ring(L.small, 12, 18, true)
      const chips = ['TNF-α', 'IL-6', 'B cells'].map((t, i) => (
        <Rect layout x={L.chipX} y={L.chipYs[i]} padding={[3, 16]} radius={16} lineWidth={2} stroke={GREEN} fill={BG} opacity={0}>
          <Txt text={t} fontFamily="Poppins" fontWeight={500} fontSize={15} fill={NAVY} />
        </Rect>
      ) as Rect)
      const drugs = ['Adalimumab', 'Sarilumab', 'Rituximab'].map((t, i) => label(t, [L.drugX, L.chipYs[i]], false, true))
      const [from, to] = L.block
      const blocks = L.chipYs.map(y => ({
        line: <Line points={[[from, y], [to, y]]} lineWidth={3} stroke={NAVY} lineCap="round" end={0} /> as Line,
        bar: <Line points={[[to, y - 9], [to, y + 9]]} lineWidth={3} stroke={NAVY} lineCap="round" scale={0} /> as Line
      }))
      const [p0, p1, p2, p3] = L.wire
      const wire = <CubicBezier p0={p0} p1={p1} p2={p2} p3={p3} lineWidth={3} stroke={BLUE} end={0} /> as CubicBezier
      g.add([...arcs.map(a => a.arc), wire, ...blocks.flatMap(b => [b.line, b.bar]), ...chips, ...drugs])
      yield* all(
        ...chips.map((chip, i) => show(chip, 0.4 + i * 0.2)),
        ...drugs.map((drug, i) => show(drug, 1 + i * 0.2)),
        ...blocks.map((b, i) => delay(1.2 + i * 0.2, all(b.line.end(1, 0.5), delay(0.4, b.bar.scale(1, 0.3))))),
        delay(2.6, wire.end(1, 1)),
        delay(3.6, all(chips[2].fill(GREEN, 0.4), drugs[2].fill(BLUE, 0.4)))
      )
    },
    function* (g) {
      const [cx, dx, w, row1, row2] = L.caps
      const caps = Array.from({ length: 14 }, (_, i) => <Rect x={cx + (i % 7) * dx} y={i < 7 ? row1 : row2} width={w} height={16} radius={8} lineWidth={2.5} stroke={GREY} scale={0} /> as Rect)
      const title = label('14 FDA-approved RA drugs', L.drugsLabel)
      const drug = label('Rituximab', L.drug, true)
      const chosen = caps[3]
      g.add([...caps, title, drug])
      yield* all(
        show(title, 0.3),
        delay(0.4, sequence(0.05, ...caps.map(cap => cap.scale(1, 0.4)))),
        delay(2.2, all(
          chosen.fill(BLUE, 0.4),
          chosen.stroke(BLUE, 0.4),
          delay(0.4, all(chosen.position(L.pick, 0.6), chosen.scale(L.pickScale, 0.6))),
          ...caps.filter(cap => cap !== chosen).map(cap => cap.opacity(0.15, 0.6))
        )),
        show(drug, 3.2)
      )
    },
    function* (g) {
      const people = L.patients.map(x => person(x, true))
      const y = L.personY - 50
      const kinds = [[BLUE, YELLOW, 'Rituximab'], [BLUE, GREEN, 'Sarilumab'], [NAVY, BLUE, 'Adalimumab']]
      const pills = L.patients.map((x, i) => pill(kinds[i][0], kinds[i][1], x, y - 40).opacity(0))
      const badges = L.patients.map(x => badge([x, L.nameY]))
      const drugs = L.patients.map((x, i) => label(kinds[i][2], [x, L.drugY]))
      g.add([...people.map(p => p.node), ...badges, ...drugs, ...pills])
      yield* all(...pills.map(p => all(p.opacity(1, 0.4), p.y(y, 1))), ...drugs.map(d => show(d, 0.4)))
      yield* waitFor(0.3)
      yield* all(...pills.map(p => all(p.y(y + 20, 0.4), p.opacity(0, 0.4))))
      yield* all(...badges.map(b => b.scale(1, 0.4)))
    },
    function* (g) {
      const nodes = L.chain
      const line = <Line points={[nodes[0], nodes[3]]} lineWidth={3} stroke={GREY} end={0} /> as Line
      const badges = nodes.map(node => badge(node, false, BG))
      const names = ['Cells', 'CTAP', 'B cells', 'Rituximab'].map((t, i) => label(t, [nodes[i][0] + L.chainLabel[0], nodes[i][1] + L.chainLabel[1]], false, L.tall))
      g.add([line, ...badges, ...names])
      yield* all(
        delay(0.3, line.end(1, 3)),
        ...badges.map((b, i) => delay(0.4 + i * 0.9, b.scale(1, 0.4))),
        ...names.map((n, i) => show(n, 0.5 + i * 0.9))
      )
    },
    function* (g) {
      const end = mark(L.mark, L.endScale)
      const name = label('AITP', [L.mark[0], L.endLabelY], true)
      g.add([end.node, name])
      yield* all(end.draw(0.2), show(name, 1.4))
    }
  ]

  for (const [i, step] of AITP_STEPS.entries()) {
    const g = <Node /> as Node
    const caption = (
      <Layout layout direction="column" alignItems="center" width={L.caption[1]} x={L.W / 2} y={L.caption[0]} offsetY={1} opacity={0}>
        <Txt text={step.text} textWrap maxWidth={L.caption[1]} textAlign={L.align} fontFamily="Poppins" fontSize={15} lineHeight={22} fill={NAVY} />
      </Layout>
    ) as Layout
    g.add(caption)
    root.add(g)
    yield caption.opacity(1, 0.3)
    const start = useThread().time()
    yield* steps[i](g)
    const last = i == AITP_STEPS.length - 1
    const left = step.seconds - (useThread().time() - start) - (last ? 0 : 0.4)
    if (left > 0) yield* waitFor(left)
    if (!last) {
      yield* g.opacity(0, 0.4)
      g.remove()
    }
  }
})
