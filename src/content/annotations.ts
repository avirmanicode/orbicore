export type CadAnnotation = {
  id: string
  label: string
  short?: string
  x: number
  y: number
  lx: number
  ly: number
  align?: 'left' | 'right'
}

export const cadAnnotations: Record<string, CadAnnotation[]> = {
  closed: [
    { id: 'solar-top', label: 'Solar panel', short: 'Top', x: 56, y: 22, lx: 78, ly: 12, align: 'left' },
    { id: 'brain', label: '4 Brain', x: 50, y: 35, lx: 20, ly: 30, align: 'right' },
    { id: 'switches', label: '3 Switches', short: 'Switches', x: 50, y: 49, lx: 20, ly: 48, align: 'right' },
    { id: 'charge', label: '2 Charge + Sense', short: 'Charge', x: 50, y: 61, lx: 20, ly: 62, align: 'right' },
    { id: 'cells', label: '1 Cells', x: 50, y: 74, lx: 20, ly: 80, align: 'right' },
    { id: 'solar-side', label: 'Solar cells', short: 'Side', x: 72, y: 46, lx: 82, ly: 40, align: 'left' },
  ],
  open: [
    { id: 'solar-top', label: 'Solar panel', short: 'Top', x: 52, y: 24, lx: 78, ly: 14, align: 'left' },
    { id: 'brain', label: '4 Brain', x: 48, y: 48, lx: 20, ly: 40, align: 'right' },
    { id: 'switches', label: '3 Switches', short: 'Switches', x: 46, y: 62, lx: 20, ly: 56, align: 'right' },
    { id: 'charge', label: '2 Charge + Sense', short: 'Charge', x: 44, y: 71, lx: 20, ly: 70, align: 'right' },
    { id: 'cells', label: '1 Cells', x: 40, y: 80, lx: 20, ly: 86, align: 'right' },
    { id: 'solar-side', label: 'Solar cells', short: 'Side', x: 70, y: 48, lx: 80, ly: 38, align: 'left' },
  ],
  exploded: [
    { id: 'top', label: 'Top panel', short: 'Top', x: 60, y: 16, lx: 78, ly: 10, align: 'left' },
    { id: 'brain', label: '4 Brain', x: 44, y: 46, lx: 20, ly: 34, align: 'right' },
    { id: 'switches', label: '3 Switches', short: 'Switches', x: 40, y: 61, lx: 20, ly: 54, align: 'right' },
    { id: 'charge', label: '2 Charge + Sense', short: 'Charge', x: 42, y: 71, lx: 20, ly: 70, align: 'right' },
    { id: 'cells', label: '1 Cells', x: 40, y: 82, lx: 20, ly: 86, align: 'right' },
    { id: 'solar-side', label: 'Solar panel', short: 'Panel', x: 70, y: 56, lx: 82, ly: 64, align: 'left' },
    { id: 'vents', label: 'Vents', x: 74, y: 36, lx: 82, ly: 26, align: 'left' },
  ],
  internal: [
    { id: 'brain', label: '4 Brain', x: 50, y: 32, lx: 80, ly: 18, align: 'left' },
    { id: 'switches', label: '3 Switches', short: 'Switches', x: 48, y: 46, lx: 20, ly: 42, align: 'right' },
    { id: 'charge', label: '2 Charge + Sense', short: 'Charge', x: 46, y: 58, lx: 20, ly: 60, align: 'right' },
    { id: 'cells', label: '1 Cells', x: 42, y: 68, lx: 20, ly: 78, align: 'right' },
    { id: 'solar-side', label: 'Solar cells', short: 'Side', x: 68, y: 54, lx: 80, ly: 44, align: 'left' },
  ],
  top: [
    { id: 'brain', label: '4 Brain', x: 43, y: 42, lx: 78, ly: 22, align: 'left' },
    { id: 'switches', label: '3 Switches', short: 'Switches', x: 44, y: 57, lx: 20, ly: 54, align: 'right' },
    { id: 'charge', label: '2 Charge + Sense', short: 'Charge', x: 46, y: 68, lx: 20, ly: 70, align: 'right' },
    { id: 'cells', label: '1 Cells', x: 42, y: 78, lx: 20, ly: 86, align: 'right' },
  ],
  front: [
    { id: 'brain', label: '4 Brain', x: 67, y: 16, lx: 82, ly: 12, align: 'left' },
    { id: 'data', label: 'DATA', x: 39, y: 24, lx: 20, ly: 18, align: 'right' },
    { id: 'sd', label: 'SD', x: 59, y: 25, lx: 82, ly: 28, align: 'left' },
    { id: 'switches', label: '3 Switches', short: 'Switches', x: 64, y: 38, lx: 82, ly: 40, align: 'left' },
    { id: 'charge', label: '2 Charge + Sense', short: 'Charge', x: 66, y: 54, lx: 82, ly: 56, align: 'left' },
    { id: 'cells', label: '1 Cells', x: 65, y: 74, lx: 82, ly: 78, align: 'left' },
  ],
  side: [
    { id: 'solar-side', label: 'Solar cells', short: 'Solar', x: 58, y: 40, lx: 78, ly: 22, align: 'left' },
  ],
  back: [
    { id: 'vents', label: 'Vents', x: 46, y: 40, lx: 20, ly: 28, align: 'right' },
    { id: 'solar-side', label: 'Solar cells', short: 'Solar', x: 72, y: 44, lx: 82, ly: 26, align: 'left' },
    { id: 'opening', label: 'Panel opening', short: 'Opening', x: 33, y: 72, lx: 20, ly: 82, align: 'right' },
  ],
  cells: [
    { id: 'bay-a', label: 'Bay A', x: 34, y: 36, lx: 20, ly: 24, align: 'right' },
    { id: 'bay-b', label: 'Bay B', x: 54, y: 37, lx: 22, ly: 62, align: 'right' },
    { id: 'bay-c', label: 'Bay C, closed', short: 'Bay C', x: 74, y: 44, lx: 82, ly: 30, align: 'left' },
    { id: 'cells', label: '1 Cells', x: 48, y: 68, lx: 78, ly: 80, align: 'left' },
  ],
  charge: [
    { id: 'label', label: '2 Charge + Sense', short: 'Charge', x: 52, y: 66, lx: 78, ly: 80, align: 'left' },
    { id: 'boards', label: 'Charge boards', short: 'Boards', x: 51, y: 50, lx: 20, ly: 24, align: 'right' },
    { id: 'sense', label: 'Sense boards', short: 'Sense', x: 32, y: 48, lx: 18, ly: 68, align: 'right' },
  ],
  switches: [
    { id: 'label', label: '3 Switches', short: 'Switches', x: 52, y: 68, lx: 78, ly: 80, align: 'left' },
    { id: 'blocks', label: 'Switch blocks', short: 'Blocks', x: 40, y: 40, lx: 20, ly: 28, align: 'right' },
    { id: 'row', label: 'Rear connectors', short: 'Connectors', x: 66, y: 38, lx: 78, ly: 20, align: 'left' },
  ],
  brain: [
    { id: 'label', label: '4 Brain', x: 52, y: 66, lx: 78, ly: 80, align: 'left' },
    { id: 'data', label: 'DATA', x: 24, y: 55, lx: 20, ly: 68, align: 'right' },
    { id: 'sd', label: 'SD', x: 44, y: 70, lx: 20, ly: 84, align: 'right' },
    { id: 'board', label: 'Controller board', short: 'Board', x: 36, y: 42, lx: 20, ly: 28, align: 'right' },
    { id: 'rise', label: 'Raised connectors', short: 'Connectors', x: 64, y: 32, lx: 78, ly: 18, align: 'left' },
  ],
}
