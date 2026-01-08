import { Slider } from '@/components/ui/slider'
import { Label } from '@/components/ui/label'
import { cn } from '@/lib/utils'
import type { RoastIntensity } from '@/types'
import { Flame, Skull, Book, Zap } from 'lucide-react'

interface RoastIntensitySliderProps {
  value: RoastIntensity
  onChange: (value: RoastIntensity) => void
  disabled?: boolean
}

const intensityLevels: {
  value: RoastIntensity
  label: string
  description: string
  icon: typeof Flame
  color: string
}[] = [
  {
    value: 'mild',
    label: 'Mild',
    description: 'Gentle teasing, good-natured ribbing',
    icon: Zap,
    color: 'text-green-500',
  },
  {
    value: 'medium',
    label: 'Medium',
    description: 'Solid roasting with clever burns',
    icon: Flame,
    color: 'text-yellow-500',
  },
  {
    value: 'savage',
    label: 'Savage',
    description: 'Brutal takedowns, no mercy',
    icon: Skull,
    color: 'text-orange-500',
  },
  {
    value: 'biblical',
    label: 'Biblical',
    description: 'Epic, grandiose style with mythological flair',
    icon: Book,
    color: 'text-red-500',
  },
]

const intensityToValue = {
  mild: 0,
  medium: 1,
  savage: 2,
  biblical: 3,
}

const valueToIntensity: RoastIntensity[] = ['mild', 'medium', 'savage', 'biblical']

export function RoastIntensitySlider({
  value,
  onChange,
  disabled = false,
}: RoastIntensitySliderProps) {
  const currentLevel = intensityLevels.find((l) => l.value === value) || intensityLevels[1]
  const Icon = currentLevel.icon

  return (
    <div className="space-y-4">
      <div className="flex items-center justify-between">
        <Label className="text-base font-medium">Roast Intensity</Label>
        <div className={cn('flex items-center gap-2', currentLevel.color)}>
          <Icon className="h-5 w-5" />
          <span className="font-semibold">{currentLevel.label}</span>
        </div>
      </div>

      <Slider
        value={[intensityToValue[value]]}
        onValueChange={([v]) => onChange(valueToIntensity[v])}
        min={0}
        max={3}
        step={1}
        disabled={disabled}
        className="py-4"
      />

      <div className="flex justify-between text-xs text-muted-foreground">
        {intensityLevels.map((level) => (
          <span
            key={level.value}
            className={cn(
              'transition-colors',
              value === level.value && level.color
            )}
          >
            {level.label}
          </span>
        ))}
      </div>

      <p className="text-sm text-muted-foreground">{currentLevel.description}</p>
    </div>
  )
}
