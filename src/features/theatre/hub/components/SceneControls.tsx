
import { Minus, Plus, RotateCcw } from 'lucide-react'

interface SceneControlsProps {
  onZoomIn: () => void
  onZoomOut: () => void
  onReset: () => void
}

export default function SceneControls({
  onZoomIn,
  onZoomOut,
  onReset,
}: SceneControlsProps) {
  const buttonClass =
    'flex h-9 w-9 items-center justify-center rounded-lg text-slate-300 transition hover:bg-white/10 hover:text-white active:scale-95'

  return (
    <div className="absolute bottom-5 right-5 z-20 flex items-center gap-2 rounded-2xl border border-white/10 bg-[#0B1321]/90 p-2 shadow-2xl backdrop-blur-xl">
      <button
        type="button"
        aria-label="Zoom in"
        title="Zoom in"
        onClick={onZoomIn}
        className={buttonClass}
      >
        <Plus size={17} />
      </button>

      <button
        type="button"
        aria-label="Zoom out"
        title="Zoom out"
        onClick={onZoomOut}
        className={buttonClass}
      >
        <Minus size={17} />
      </button>

      <div className="mx-1 h-6 w-px bg-white/15" />

      <button
        type="button"
        aria-label="Reset camera view"
        title="Reset view"
        onClick={onReset}
        className={buttonClass}
      >
        <RotateCcw size={16} />
      </button>

      <div className="mx-1 h-6 w-px bg-white/15" />

      <span className="px-2 font-mono text-[10px] font-semibold tracking-wider text-slate-400">
        ISOMETRIC 3D
      </span>
    </div>
  )
}
