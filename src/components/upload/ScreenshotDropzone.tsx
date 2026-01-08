import { useCallback } from 'react'
import { useDropzone } from 'react-dropzone'
import { cn } from '@/lib/utils'
import { Upload, X, Image as ImageIcon } from 'lucide-react'
import { Button } from '@/components/ui/button'

interface ScreenshotDropzoneProps {
  screenshots: File[]
  previews: string[]
  onAdd: (files: File[]) => void
  onRemove: (index: number) => void
  maxFiles?: number
  disabled?: boolean
}

export function ScreenshotDropzone({
  screenshots,
  previews,
  onAdd,
  onRemove,
  maxFiles = 10,
  disabled = false,
}: ScreenshotDropzoneProps) {
  const onDrop = useCallback(
    (acceptedFiles: File[]) => {
      const remaining = maxFiles - screenshots.length
      const filesToAdd = acceptedFiles.slice(0, remaining)
      if (filesToAdd.length > 0) {
        onAdd(filesToAdd)
      }
    },
    [screenshots.length, maxFiles, onAdd]
  )

  const { getRootProps, getInputProps, isDragActive } = useDropzone({
    onDrop,
    accept: {
      'image/*': ['.png', '.jpg', '.jpeg', '.webp'],
    },
    disabled: disabled || screenshots.length >= maxFiles,
    multiple: true,
  })

  return (
    <div className="space-y-4">
      <div
        {...getRootProps()}
        className={cn(
          'border-2 border-dashed rounded-lg p-8 text-center cursor-pointer transition-colors',
          isDragActive && 'border-primary bg-primary/5',
          disabled && 'opacity-50 cursor-not-allowed',
          screenshots.length >= maxFiles && 'opacity-50 cursor-not-allowed'
        )}
      >
        <input {...getInputProps()} />
        <div className="flex flex-col items-center gap-2">
          <Upload className="h-10 w-10 text-muted-foreground" />
          <div>
            <p className="font-medium">
              {isDragActive
                ? 'Drop your screenshots here'
                : 'Drag & drop screenshots here'}
            </p>
            <p className="text-sm text-muted-foreground">
              or click to browse (PNG, JPG, WEBP)
            </p>
          </div>
          <p className="text-xs text-muted-foreground">
            {screenshots.length}/{maxFiles} screenshots uploaded
          </p>
        </div>
      </div>

      {previews.length > 0 && (
        <div className="grid grid-cols-2 md:grid-cols-3 lg:grid-cols-4 gap-4">
          {previews.map((preview, index) => (
            <div
              key={preview}
              className="relative group aspect-video rounded-lg overflow-hidden border bg-muted"
            >
              <img
                src={preview}
                alt={`Screenshot ${index + 1}`}
                className="object-cover w-full h-full"
              />
              <div className="absolute inset-0 bg-black/50 opacity-0 group-hover:opacity-100 transition-opacity flex items-center justify-center">
                <Button
                  variant="destructive"
                  size="sm"
                  onClick={() => onRemove(index)}
                  disabled={disabled}
                >
                  <X className="h-4 w-4 mr-1" />
                  Remove
                </Button>
              </div>
              <div className="absolute bottom-2 left-2 flex items-center gap-1 text-xs text-white bg-black/50 px-2 py-1 rounded">
                <ImageIcon className="h-3 w-3" />
                {index + 1}
              </div>
            </div>
          ))}
        </div>
      )}
    </div>
  )
}
