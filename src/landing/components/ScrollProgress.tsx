import React from "react"
import { useScrollProgress } from "../../hooks/useScrollProgress"

export const ScrollProgress: React.FC = () => {
  const progress = useScrollProgress()

  return (
    <div
      className="fixed top-0 left-0 right-0 h-[2px] z-[100] bg-transparent pointer-events-none"
      role="progressbar"
      aria-valuenow={Math.round(progress)}
      aria-valuemin={0}
      aria-valuemax={100}
    >
      <div
        className="h-full bg-[#ff5a1f] shadow-[0_0_10px_#ff5a1f,0_0_20px_rgba(255,90,31,0.5)] transition-all duration-75 ease-out"
        style={{ width: `${progress}%` }}
      />
    </div>
  )
}

