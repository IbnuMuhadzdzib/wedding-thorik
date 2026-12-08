/**
 * DEV-only shared state for the static layout editor (Fase 5b).
 * Imported dynamically only when `import.meta.env.DEV` is true, so Vite tree-shakes
 * this module completely out of production builds.
 */
import { ref } from 'vue'

import bloomLeft from '../assets/scene/flower-1.webp'
import bloomCenter from '../assets/scene/flower-2.webp'
import bloomRight from '../assets/scene/flower-3.webp'
import bloomLily from '../assets/scene/flower-4.webp'
import bloomCluster from '../assets/scene/flower-5.webp'
import bloomCream from '../assets/scene/flower-7.webp'
import bloomDahlia from '../assets/scene/flower-8.webp'
import jogloScene from '../assets/scene/joglo.webp'
import canopy2 from '../assets/scene/canopy-2.webp'
import canopy3 from '../assets/scene/canopy-3.webp'
import farTree2 from '../assets/scene/tree-2.webp'
import farTree3 from '../assets/scene/tree-3.webp'
import midTree5 from '../assets/scene/tree-5.webp'
import midTree6 from '../assets/scene/tree-6.webp'
import midTree7 from '../assets/scene/tree-7.webp'
import banana from '../assets/scene/tree-8.webp'
import canopyLush from '../assets/scene/tree-9.webp'
import canopyDeep from '../assets/scene/tree-10.webp'
import canopyMaroon from '../assets/scene/tree-11.webp'
import canopyGold from '../assets/scene/tree-12.webp'
import { openSequence, type DecorItem } from '../config/openSequence'

const SRC_TO_IDENT = new Map<string, string>([
  [jogloScene, 'jogloScene'],
  [canopy2, 'canopy2'],
  [canopy3, 'canopy3'],
  [farTree2, 'farTree2'],
  [farTree3, 'farTree3'],
  [midTree5, 'midTree5'],
  [midTree6, 'midTree6'],
  [midTree7, 'midTree7'],
  [banana, 'banana'],
  [canopyLush, 'canopyLush'],
  [canopyDeep, 'canopyDeep'],
  [canopyMaroon, 'canopyMaroon'],
  [canopyGold, 'canopyGold'],
  [bloomLeft, 'bloomLeft'],
  [bloomCenter, 'bloomCenter'],
  [bloomRight, 'bloomRight'],
  [bloomLily, 'bloomLily'],
  [bloomCluster, 'bloomCluster'],
  [bloomCream, 'bloomCream'],
  [bloomDahlia, 'bloomDahlia'],
])

function cloneScene(list: DecorItem[]): DecorItem[] {
  return list.map((item) => ({
    ...item,
    style: { ...item.style },
  }))
}

const items = ref<DecorItem[]>(cloneScene(openSequence.scene))
const selectedId = ref<string | null>(openSequence.scene[0]?.id ?? null)
const editMode = ref(false)
const forceStaticHero = ref(false)
const overlayVisible = ref(false)
const overlayOpacity = ref(0.45)

export function parsePct(val: string | undefined, fallback = 0): number {
  if (!val) return fallback
  const m = val.match(/-?\d+(\.\d+)?/)
  return m ? Number(m[0]) : fallback
}

export function parseImgTransform(raw?: string): { flipX: boolean; rotateDeg: number } {
  if (!raw) return { flipX: false, rotateDeg: 0 }
  const flipX = /scaleX\(\s*-1\s*\)/.test(raw)
  const rotMatch = raw.match(/rotate\(\s*(-?\d+(?:\.\d+)?)deg\s*\)/)
  const rotateDeg = rotMatch ? Number(rotMatch[1]) : 0
  return { flipX, rotateDeg }
}

export function formatImgTransform(flipX: boolean, rotateDeg: number): string | undefined {
  const parts: string[] = []
  if (flipX) parts.push('scaleX(-1)')
  if (Math.abs(rotateDeg) > 0.01) parts.push(`rotate(${Math.round(rotateDeg)}deg)`)
  return parts.length > 0 ? parts.join(' ') : undefined
}

export function serializeSceneConfig(list: DecorItem[]): string {
  const lines = list.map((item) => {
    const srcExpr = SRC_TO_IDENT.get(item.src) ?? JSON.stringify(item.src)
    const styleEntries = Object.entries(item.style)
      .map(([k, v]) => `${k}: '${v}'`)
      .join(', ')
    const props: string[] = [
      `      id: '${item.id}',`,
      `      seqId: '${item.seqId}',`,
      `      src: ${srcExpr},`,
      `      style: { ${styleEntries} },`,
      `      zIndex: ${item.zIndex},`,
      `      transformOrigin: '${item.transformOrigin}',`,
    ]
    if (item.imgTransform) {
      props.push(`      imgTransform: '${item.imgTransform}',`)
    }
    if (item.opacity !== undefined && item.opacity !== 1) {
      props.push(`      opacity: ${Number(item.opacity.toFixed(2))},`)
    }
    return `    {\n${props.join('\n')}\n    },`
  })
  return `  scene: [\n${lines.join('\n')}\n  ],`
}

export function useDevLayout() {
  function resetAll(): void {
    items.value = cloneScene(openSequence.scene)
  }

  return {
    items,
    selectedId,
    editMode,
    forceStaticHero,
    overlayVisible,
    overlayOpacity,
    resetAll,
  }
}
