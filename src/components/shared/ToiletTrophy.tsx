import { cn } from '@/lib/utils'

interface ToiletTrophyProps {
  className?: string
  animate?: boolean
}

export function ToiletTrophy({ className, animate = false }: ToiletTrophyProps) {
  return (
    <svg
      viewBox="0 0 64 64"
      className={cn(
        'toilet-trophy',
        animate && 'animate-float',
        className
      )}
      fill="none"
      xmlns="http://www.w3.org/2000/svg"
    >
      {/* Trophy base */}
      <rect x="20" y="52" width="24" height="6" rx="1" fill="#CD7F32" />
      <rect x="24" y="46" width="16" height="8" rx="1" fill="#D4AF37" />

      {/* Trophy stem */}
      <rect x="28" y="38" width="8" height="10" fill="#D4AF37" />

      {/* Trophy bowl (toilet shaped) */}
      <ellipse cx="32" cy="24" rx="18" ry="14" fill="#F5F5DC" stroke="#D4AF37" strokeWidth="2" />
      <ellipse cx="32" cy="22" rx="14" ry="10" fill="#89CFF0" opacity="0.3" />

      {/* Toilet seat */}
      <ellipse cx="32" cy="24" rx="16" ry="12" fill="none" stroke="#E8E8E8" strokeWidth="3" />

      {/* Handles */}
      <path
        d="M14 20 C 10 20, 8 24, 8 28 C 8 32, 12 34, 14 32"
        stroke="#D4AF37"
        strokeWidth="3"
        fill="none"
      />
      <path
        d="M50 20 C 54 20, 56 24, 56 28 C 56 32, 52 34, 50 32"
        stroke="#D4AF37"
        strokeWidth="3"
        fill="none"
      />

      {/* Shame tear drop */}
      <path
        d="M32 10 Q 34 14, 32 18 Q 30 14, 32 10"
        fill="#89CFF0"
      />

      {/* Number 2 */}
      <text
        x="32"
        y="28"
        textAnchor="middle"
        dominantBaseline="middle"
        fontSize="12"
        fontWeight="bold"
        fill="#CD7F32"
      >
        #2
      </text>
    </svg>
  )
}
