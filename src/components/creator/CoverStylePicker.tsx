import { Label } from '@/components/ui/label'
import { cn } from '@/lib/utils'
import type { CoverStyle } from '@/types'

interface CoverStylePickerProps {
  value: CoverStyle
  onChange: (value: CoverStyle) => void
  disabled?: boolean
}

const coverStyles: {
  value: CoverStyle
  label: string
  description: string
  preview: string
}[] = [
  {
    value: 'sports_illustrated',
    label: 'Sports Illustrated',
    description: 'Bold magazine cover parody',
    preview: 'https://placehold.co/200x300/dc2626/ffffff?text=SI+Style',
  },
  {
    value: 'vintage_trophy',
    label: 'Vintage Trophy',
    description: 'Classic oil painting aesthetic',
    preview: 'https://placehold.co/200x300/78350f/d4af37?text=Vintage',
  },
  {
    value: 'modern_minimal',
    label: 'Modern Minimal',
    description: 'Clean, sophisticated design',
    preview: 'https://placehold.co/200x300/1e3a5f/d4af37?text=Minimal',
  },
  {
    value: 'epic_fantasy',
    label: 'Epic Fantasy',
    description: 'Dramatic fantasy novel style',
    preview: 'https://placehold.co/200x300/312e81/f59e0b?text=Fantasy',
  },
]

export function CoverStylePicker({
  value,
  onChange,
  disabled = false,
}: CoverStylePickerProps) {
  return (
    <div className="space-y-4">
      <Label className="text-base font-medium">Cover Style</Label>

      <div className="grid grid-cols-2 md:grid-cols-4 gap-4">
        {coverStyles.map((style) => (
          <button
            key={style.value}
            type="button"
            onClick={() => onChange(style.value)}
            disabled={disabled}
            className={cn(
              'group relative rounded-lg overflow-hidden border-2 transition-all',
              value === style.value
                ? 'border-primary ring-2 ring-primary ring-offset-2'
                : 'border-transparent hover:border-muted-foreground/50',
              disabled && 'opacity-50 cursor-not-allowed'
            )}
          >
            <div className="aspect-[2/3]">
              <img
                src={style.preview}
                alt={style.label}
                className="w-full h-full object-cover"
              />
            </div>
            <div className="absolute inset-0 bg-gradient-to-t from-black/80 via-black/20 to-transparent flex flex-col justify-end p-3 text-white text-left">
              <p className="font-semibold text-sm">{style.label}</p>
              <p className="text-xs opacity-80">{style.description}</p>
            </div>
            {value === style.value && (
              <div className="absolute top-2 right-2 w-6 h-6 rounded-full bg-primary text-primary-foreground flex items-center justify-center">
                <svg
                  className="w-4 h-4"
                  fill="none"
                  viewBox="0 0 24 24"
                  stroke="currentColor"
                >
                  <path
                    strokeLinecap="round"
                    strokeLinejoin="round"
                    strokeWidth={2}
                    d="M5 13l4 4L19 7"
                  />
                </svg>
              </div>
            )}
          </button>
        ))}
      </div>
    </div>
  )
}
