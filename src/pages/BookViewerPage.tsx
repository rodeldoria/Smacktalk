import { useEffect, useState } from 'react'
import { useParams, Link } from 'react-router-dom'
import { Header } from '@/components/layout/Header'
import { Button } from '@/components/ui/button'
import { Card, CardContent } from '@/components/ui/card'
import { Tabs, TabsContent, TabsList, TabsTrigger } from '@/components/ui/tabs'
import { ScrollArea } from '@/components/ui/scroll-area'
import { PageLoader } from '@/components/shared/LoadingSpinner'
import { cn, formatScore } from '@/lib/utils'
import type { ShameBook, GeneratedStory } from '@/types'
import { Edit, Download, Share2, ChevronLeft, ChevronRight, Printer } from 'lucide-react'

// Mock book data for demo
const getMockBook = (id: string): ShameBook & { storyContent: GeneratedStory } => ({
  id,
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
  coverImageUrl: 'https://placehold.co/432x648/1a1a2e/d4af37?text=The+Shame+Book+2024',
  status: 'ready',
  createdAt: new Date('2024-12-28'),
  updatedAt: new Date('2024-12-28'),
  storyContent: {
    title: "The Ballad of John Smith's Demise",
    subtitle: 'A Tale of Hubris, Heartbreak, and Historical Humiliation',
    dedication: 'To John Smith, who proved that even the worst fantasy managers can make it to the championship... but not past it.',
    chapters: [
      {
        number: 1,
        title: 'The Setup: Pride Before the Fall',
        content: `It was the best of times for Mike Johnson, it was the worst of times for John Smith. The 2024 fantasy football championship loomed large, a battle that would define legacies and destroy friendships.

John Smith, the self-proclaimed "fantasy football genius" with the team "We Be Chubbin", had somehow stumbled their way to the championship game. Perhaps it was luck. Perhaps it was the kindness of the fantasy gods. Either way, they stood on the precipice of greatness... only to be pushed off by their own incompetence.

The stage was set for what many predicted would be a close battle. Little did anyone know, it would be a massacre of epic proportions.`,
      },
      {
        number: 2,
        title: 'The Collapse: When Dreams Die',
        content: `The game started, and immediately things went wrong for John Smith. Player after player underperformed, each disappointing performance more crushing than the last.

Jahmyr Gibbs, projected for nearly 20 points, managed a pathetic 5.4 points while fumbling away any hope of victory. Drake London, supposed to be a reliable target, contributed a whopping 0.9 points. Not 9 points. Zero point nine.

Matthew Stafford, the veteran quarterback trusted to lead the charge, threw three interceptions in the championship game. THREE. In the most important game of the fantasy season.

The final score? Mike Johnson: 133.02 points. John Smith: 110.06 points. A defeat so complete, so thorough, that historians will study it for generations.

This wasn't just a loss. This was a masterclass in how NOT to win a fantasy football championship.`,
      },
      {
        number: 3,
        title: "The Victor's Glory",
        content: `While John Smith was busy collecting disappointments like Pokemon cards, Mike Johnson was putting together one of the most dominant championship performances in league history.

Their team, "Purdy Good", fired on all cylinders. Brock Purdy put up a staggering 37.92 points, nearly doubling his projection. Every start was the right start. Every player showed up when it mattered most.

This is what championship pedigree looks like. This is what separates the winners from the losers. And John Smith? Well, we all know which category they belong to now.`,
      },
      {
        number: 4,
        title: 'The Eternal Shame',
        content: `And so, John Smith enters the Hall of Shame. Their name will be spoken in whispered tones at draft parties. Their lineup decisions will be used as cautionary tales for future generations.

This book serves as a permanent reminder that fantasy football is not a game of skill for some people. For John Smith, it's a game of spectacular, unforgettable failure.

Every year, when the league gathers, this book will be brought out. The pages will be turned. The laughter will echo. And John Smith will have to sit there and take it.

May they never live this down.`,
      },
    ],
    epilogue: 'In the immortal words of John Smith\'s fantasy season: "It\'s not about the journey. It\'s about losing spectacularly at the finish line."',
    backCoverBlurb: 'This commemorative edition captures the historic failure of John Smith in the 2024 fantasy football championship. Featuring detailed analysis of every wrong decision, this book is a must-read for anyone who enjoys watching dreams die.',
  },
})

export function BookViewerPage() {
  const { id } = useParams<{ id: string }>()
  const [book, setBook] = useState<(ShameBook & { storyContent: GeneratedStory }) | null>(null)
  const [isLoading, setIsLoading] = useState(true)
  const [currentPage, setCurrentPage] = useState(0)

  useEffect(() => {
    // Simulate loading
    setIsLoading(true)
    setTimeout(() => {
      if (id) {
        setBook(getMockBook(id))
      }
      setIsLoading(false)
    }, 500)
  }, [id])

  if (isLoading) {
    return (
      <div className="min-h-screen flex flex-col">
        <Header />
        <PageLoader text="Loading your shame book..." />
      </div>
    )
  }

  if (!book) {
    return (
      <div className="min-h-screen flex flex-col">
        <Header />
        <div className="flex-1 flex items-center justify-center">
          <div className="text-center">
            <h2 className="text-2xl font-bold mb-2">Book Not Found</h2>
            <p className="text-muted-foreground mb-4">
              The shame book you're looking for doesn't exist.
            </p>
            <Link to="/dashboard">
              <Button>Back to Dashboard</Button>
            </Link>
          </div>
        </div>
      </div>
    )
  }

  const pages = [
    { type: 'cover', content: null },
    { type: 'title', content: book.storyContent },
    ...book.storyContent.chapters.map((chapter) => ({
      type: 'chapter',
      content: chapter,
    })),
    { type: 'epilogue', content: book.storyContent.epilogue },
  ]

  const totalPages = pages.length

  return (
    <div className="min-h-screen flex flex-col bg-muted/30">
      <Header />

      <main className="flex-1 container py-8">
        <div className="flex items-center justify-between mb-8">
          <div>
            <h1 className="font-serif text-3xl font-bold">{book.storyContent.title}</h1>
            <p className="text-muted-foreground">
              {book.seasonYear} Season - {book.loserName} vs {book.winnerName}
            </p>
          </div>
          <div className="flex items-center gap-2">
            <Link to={`/books/${book.id}/edit`}>
              <Button variant="outline">
                <Edit className="h-4 w-4 mr-2" />
                Edit
              </Button>
            </Link>
            <Button variant="outline">
              <Share2 className="h-4 w-4 mr-2" />
              Share
            </Button>
            <Button variant="outline">
              <Download className="h-4 w-4 mr-2" />
              Download PDF
            </Button>
            <Button variant="shame">
              <Printer className="h-4 w-4 mr-2" />
              Order Print
            </Button>
          </div>
        </div>

        <Tabs defaultValue="book" className="space-y-6">
          <TabsList>
            <TabsTrigger value="book">Book Preview</TabsTrigger>
            <TabsTrigger value="details">Details</TabsTrigger>
            <TabsTrigger value="stats">Stats</TabsTrigger>
          </TabsList>

          <TabsContent value="book">
            <div className="flex flex-col items-center">
              {/* Book Display */}
              <div className="relative w-full max-w-3xl">
                <div className="aspect-[3/2] bg-gradient-to-br from-amber-100 to-orange-100 dark:from-amber-900/20 dark:to-orange-900/20 rounded-lg shadow-2xl overflow-hidden">
                  <div className="grid grid-cols-2 h-full">
                    {/* Left Page */}
                    <div className="bg-[#faf8f5] p-8 flex items-center justify-center border-r border-amber-200">
                      {currentPage === 0 ? (
                        <div className="text-center text-muted-foreground">
                          <p className="text-sm">Front Cover</p>
                        </div>
                      ) : currentPage === 1 ? (
                        <div className="text-center text-muted-foreground">
                          <p className="text-sm">Inside Cover</p>
                        </div>
                      ) : (
                        <PageContent page={pages[currentPage - 1]} />
                      )}
                    </div>

                    {/* Right Page */}
                    <div className="bg-[#faf8f5] p-8 flex items-center justify-center">
                      {currentPage === 0 ? (
                        <img
                          src={book.coverImageUrl}
                          alt="Cover"
                          className="max-h-full max-w-full object-contain rounded shadow-lg"
                        />
                      ) : (
                        <PageContent page={pages[currentPage]} />
                      )}
                    </div>
                  </div>
                </div>

                {/* Navigation */}
                <div className="flex items-center justify-center gap-4 mt-6">
                  <Button
                    variant="outline"
                    size="icon"
                    onClick={() => setCurrentPage(Math.max(0, currentPage - 1))}
                    disabled={currentPage === 0}
                  >
                    <ChevronLeft className="h-4 w-4" />
                  </Button>
                  <span className="text-sm text-muted-foreground">
                    Page {currentPage + 1} of {totalPages}
                  </span>
                  <Button
                    variant="outline"
                    size="icon"
                    onClick={() => setCurrentPage(Math.min(totalPages - 1, currentPage + 1))}
                    disabled={currentPage === totalPages - 1}
                  >
                    <ChevronRight className="h-4 w-4" />
                  </Button>
                </div>
              </div>
            </div>
          </TabsContent>

          <TabsContent value="details">
            <div className="grid md:grid-cols-2 gap-6">
              <Card>
                <CardContent className="pt-6">
                  <h3 className="font-semibold mb-4 text-destructive">Championship Loser</h3>
                  <div className="space-y-2 text-sm">
                    <p><span className="text-muted-foreground">Name:</span> {book.loserName}</p>
                    <p><span className="text-muted-foreground">Team:</span> {book.loserTeamName}</p>
                    <p><span className="text-muted-foreground">Score:</span> {formatScore(book.loserScore || 0)}</p>
                  </div>
                </CardContent>
              </Card>

              <Card>
                <CardContent className="pt-6">
                  <h3 className="font-semibold mb-4 text-green-600">Champion</h3>
                  <div className="space-y-2 text-sm">
                    <p><span className="text-muted-foreground">Name:</span> {book.winnerName}</p>
                    <p><span className="text-muted-foreground">Team:</span> {book.winnerTeamName}</p>
                    <p><span className="text-muted-foreground">Score:</span> {formatScore(book.winnerScore || 0)}</p>
                  </div>
                </CardContent>
              </Card>

              <Card className="md:col-span-2">
                <CardContent className="pt-6">
                  <h3 className="font-semibold mb-4">Book Settings</h3>
                  <div className="grid grid-cols-2 md:grid-cols-4 gap-4 text-sm">
                    <div>
                      <p className="text-muted-foreground">Season</p>
                      <p className="font-medium">{book.seasonYear}</p>
                    </div>
                    <div>
                      <p className="text-muted-foreground">Week</p>
                      <p className="font-medium">{book.championshipWeek}</p>
                    </div>
                    <div>
                      <p className="text-muted-foreground">Roast Intensity</p>
                      <p className="font-medium capitalize">{book.roastIntensity}</p>
                    </div>
                    <div>
                      <p className="text-muted-foreground">Cover Style</p>
                      <p className="font-medium capitalize">{book.coverStyle?.replace('_', ' ')}</p>
                    </div>
                  </div>
                </CardContent>
              </Card>
            </div>
          </TabsContent>

          <TabsContent value="stats">
            <Card>
              <CardContent className="pt-6">
                <h3 className="font-semibold mb-4">Matchup Statistics</h3>
                <div className="grid grid-cols-3 gap-4 text-center">
                  <div>
                    <p className="text-2xl font-bold text-destructive">
                      {formatScore(book.loserScore || 0)}
                    </p>
                    <p className="text-sm text-muted-foreground">{book.loserTeamName}</p>
                  </div>
                  <div>
                    <p className="text-lg font-medium text-muted-foreground">vs</p>
                    <p className="text-sm text-muted-foreground">
                      Margin: {formatScore((book.winnerScore || 0) - (book.loserScore || 0))}
                    </p>
                  </div>
                  <div>
                    <p className="text-2xl font-bold text-green-600">
                      {formatScore(book.winnerScore || 0)}
                    </p>
                    <p className="text-sm text-muted-foreground">{book.winnerTeamName}</p>
                  </div>
                </div>
              </CardContent>
            </Card>
          </TabsContent>
        </Tabs>
      </main>
    </div>
  )
}

interface PageContentProps {
  page: {
    type: string
    content: unknown
  }
}

function PageContent({ page }: PageContentProps) {
  if (page.type === 'title') {
    const story = page.content as GeneratedStory
    return (
      <div className="text-center">
        <h2 className="font-serif text-2xl font-bold mb-2">{story.title}</h2>
        <p className="text-sm text-muted-foreground italic mb-8">{story.subtitle}</p>
        <p className="text-sm italic border-l-2 border-primary pl-4 text-left">
          "{story.dedication}"
        </p>
      </div>
    )
  }

  if (page.type === 'chapter') {
    const chapter = page.content as GeneratedStory['chapters'][0]
    return (
      <ScrollArea className="h-full">
        <div className="pr-4">
          <p className="text-xs text-muted-foreground mb-1">Chapter {chapter.number}</p>
          <h3 className="font-serif text-lg font-bold mb-4">{chapter.title}</h3>
          <div className="text-sm leading-relaxed space-y-3">
            {chapter.content.split('\n\n').map((para, i) => (
              <p key={i}>{para}</p>
            ))}
          </div>
        </div>
      </ScrollArea>
    )
  }

  if (page.type === 'epilogue') {
    return (
      <div className="text-center">
        <h3 className="font-serif text-lg font-bold mb-4">Epilogue</h3>
        <p className="text-sm italic text-muted-foreground">
          "{page.content as string}"
        </p>
      </div>
    )
  }

  return null
}
