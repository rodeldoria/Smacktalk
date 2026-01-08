import { useEffect } from 'react'
import { Link } from 'react-router-dom'
import { DashboardLayout } from '@/components/layout/DashboardLayout'
import { Button } from '@/components/ui/button'
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from '@/components/ui/card'
import { BookCard } from '@/components/book/BookCard'
import { PageLoader } from '@/components/shared/LoadingSpinner'
import { useBookStore } from '@/stores/bookStore'
import { Plus, BookOpen } from 'lucide-react'
import type { ShameBook } from '@/types'

// Mock data for demo
const mockBooks: ShameBook[] = [
  {
    id: '1',
    ownerId: 'user1',
    seasonYear: 2024,
    championshipWeek: 'Week 17',
    loserName: 'John Smith',
    loserTeamName: 'We Be Chubbin',
    loserScore: 110.06,
    winnerName: 'Mike Johnson',
    winnerTeamName: 'Purdy Good',
    winnerScore: 133.02,
    roastIntensity: 'savage',
    coverStyle: 'modern_minimal',
    coverImageUrl: 'https://placehold.co/432x648/1a1a2e/d4af37?text=Shame+Book+2024',
    status: 'ready',
    createdAt: new Date('2024-12-28'),
    updatedAt: new Date('2024-12-28'),
  },
  {
    id: '2',
    ownerId: 'user1',
    seasonYear: 2023,
    championshipWeek: 'Week 16',
    loserName: 'Tom Wilson',
    loserTeamName: 'Fantasy Failures',
    loserScore: 95.5,
    winnerName: 'Sarah Davis',
    winnerTeamName: 'Queen of QBs',
    winnerScore: 142.3,
    roastIntensity: 'biblical',
    coverStyle: 'epic_fantasy',
    coverImageUrl: 'https://placehold.co/432x648/2e1a1a/d4af37?text=Shame+Book+2023',
    status: 'ready',
    createdAt: new Date('2023-12-30'),
    updatedAt: new Date('2023-12-30'),
  },
]

export function DashboardPage() {
  const { books, isLoadingBooks, setBooks, setIsLoadingBooks } = useBookStore()

  useEffect(() => {
    // Simulate loading books - in production this would fetch from API
    setIsLoadingBooks(true)
    setTimeout(() => {
      setBooks(mockBooks)
      setIsLoadingBooks(false)
    }, 500)
  }, [setBooks, setIsLoadingBooks])

  if (isLoadingBooks) {
    return (
      <DashboardLayout>
        <PageLoader text="Loading your shame books..." />
      </DashboardLayout>
    )
  }

  return (
    <DashboardLayout>
      <div className="space-y-8">
        <div className="flex items-center justify-between">
          <div>
            <h1 className="font-serif text-3xl font-bold">My Shame Books</h1>
            <p className="text-muted-foreground mt-1">
              Manage your collection of fantasy football failures
            </p>
          </div>
          <Link to="/create">
            <Button variant="shame">
              <Plus className="h-4 w-4 mr-2" />
              Create New Book
            </Button>
          </Link>
        </div>

        {books.length === 0 ? (
          <Card className="border-dashed">
            <CardHeader className="text-center">
              <div className="mx-auto w-16 h-16 rounded-full bg-muted flex items-center justify-center mb-4">
                <BookOpen className="h-8 w-8 text-muted-foreground" />
              </div>
              <CardTitle>No Shame Books Yet</CardTitle>
              <CardDescription>
                Create your first shame book to immortalize a fantasy football failure
              </CardDescription>
            </CardHeader>
            <CardContent className="text-center pb-8">
              <Link to="/create">
                <Button variant="shame" size="lg">
                  <Plus className="h-4 w-4 mr-2" />
                  Create Your First Book
                </Button>
              </Link>
            </CardContent>
          </Card>
        ) : (
          <div className="grid sm:grid-cols-2 lg:grid-cols-3 xl:grid-cols-4 gap-6">
            {books.map((book) => (
              <BookCard key={book.id} book={book} />
            ))}
          </div>
        )}
      </div>
    </DashboardLayout>
  )
}
