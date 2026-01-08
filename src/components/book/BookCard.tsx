import { Link } from 'react-router-dom'
import { Card, CardContent, CardFooter } from '@/components/ui/card'
import { Button } from '@/components/ui/button'
import { cn, formatScore } from '@/lib/utils'
import type { ShameBook } from '@/types'
import { Eye, Edit, Download, MoreVertical } from 'lucide-react'
import {
  DropdownMenu,
  DropdownMenuContent,
  DropdownMenuItem,
  DropdownMenuTrigger,
} from '@/components/ui/dropdown-menu'

interface BookCardProps {
  book: ShameBook
}

const statusColors = {
  draft: 'bg-yellow-100 text-yellow-800',
  generating: 'bg-blue-100 text-blue-800',
  ready: 'bg-green-100 text-green-800',
  printed: 'bg-purple-100 text-purple-800',
  shipped: 'bg-green-100 text-green-800',
}

const intensityLabels = {
  mild: 'Mild',
  medium: 'Medium',
  savage: 'Savage',
  biblical: 'Biblical',
}

export function BookCard({ book }: BookCardProps) {
  return (
    <Card className="group overflow-hidden hover:shadow-lg transition-shadow">
      <Link to={`/books/${book.id}`}>
        <div className="aspect-[2/3] relative overflow-hidden bg-muted">
          {book.coverImageUrl ? (
            <img
              src={book.coverImageUrl}
              alt={`${book.loserName}'s Shame Book`}
              className="object-cover w-full h-full group-hover:scale-105 transition-transform duration-300"
            />
          ) : (
            <div className="w-full h-full flex items-center justify-center bg-gradient-to-br from-amber-100 to-orange-100 dark:from-amber-900/20 dark:to-orange-900/20">
              <div className="text-center p-4">
                <p className="font-serif text-lg font-bold">{book.loserName}</p>
                <p className="text-sm text-muted-foreground">{book.seasonYear}</p>
              </div>
            </div>
          )}
          <div className="absolute top-2 right-2">
            <span
              className={cn(
                'px-2 py-1 rounded-full text-xs font-medium',
                statusColors[book.status]
              )}
            >
              {book.status.charAt(0).toUpperCase() + book.status.slice(1)}
            </span>
          </div>
        </div>
      </Link>

      <CardContent className="p-4">
        <h3 className="font-semibold truncate">{book.loserName}'s Shame Book</h3>
        <p className="text-sm text-muted-foreground">{book.seasonYear} Season</p>
        <div className="mt-2 flex items-center justify-between text-sm">
          <span className="text-muted-foreground">
            {book.loserTeamName} ({formatScore(book.loserScore || 0)})
          </span>
          <span className="text-xs px-2 py-0.5 rounded bg-muted">
            {intensityLabels[book.roastIntensity]}
          </span>
        </div>
        <p className="text-sm text-green-600 mt-1">
          Lost to: {book.winnerName} ({formatScore(book.winnerScore || 0)})
        </p>
      </CardContent>

      <CardFooter className="p-4 pt-0 flex gap-2">
        <Link to={`/books/${book.id}`} className="flex-1">
          <Button variant="outline" size="sm" className="w-full">
            <Eye className="h-4 w-4 mr-2" />
            View
          </Button>
        </Link>
        <Link to={`/books/${book.id}/edit`}>
          <Button variant="outline" size="sm">
            <Edit className="h-4 w-4" />
          </Button>
        </Link>
        <DropdownMenu>
          <DropdownMenuTrigger asChild>
            <Button variant="outline" size="sm">
              <MoreVertical className="h-4 w-4" />
            </Button>
          </DropdownMenuTrigger>
          <DropdownMenuContent align="end">
            <DropdownMenuItem>
              <Download className="h-4 w-4 mr-2" />
              Download PDF
            </DropdownMenuItem>
            <DropdownMenuItem className="text-destructive">
              Delete Book
            </DropdownMenuItem>
          </DropdownMenuContent>
        </DropdownMenu>
      </CardFooter>
    </Card>
  )
}
