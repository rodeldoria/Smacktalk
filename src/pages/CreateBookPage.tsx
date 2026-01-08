import { useState } from 'react'
import { useNavigate } from 'react-router-dom'
import { Header } from '@/components/layout/Header'
import { Button } from '@/components/ui/button'
import { Input } from '@/components/ui/input'
import { Label } from '@/components/ui/label'
import { Textarea } from '@/components/ui/textarea'
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from '@/components/ui/card'
import { Progress } from '@/components/ui/progress'
import { ScreenshotDropzone } from '@/components/upload/ScreenshotDropzone'
import { RoastIntensitySlider } from '@/components/creator/RoastIntensitySlider'
import { CoverStylePicker } from '@/components/creator/CoverStylePicker'
import { PlayerStatsTable } from '@/components/book/PlayerStatsTable'
import { ChapterPreview } from '@/components/book/ChapterPreview'
import { LoadingSpinner } from '@/components/shared/LoadingSpinner'
import { useBookStore } from '@/stores/bookStore'
import { cn } from '@/lib/utils'
import {
  Upload,
  FileSearch,
  Palette,
  Sparkles,
  Download,
  ChevronLeft,
  ChevronRight,
  Check,
} from 'lucide-react'

const steps = [
  { number: 1, title: 'Upload Screenshots', icon: Upload },
  { number: 2, title: 'Review Data', icon: FileSearch },
  { number: 3, title: 'Customize', icon: Palette },
  { number: 4, title: 'Generate', icon: Sparkles },
  { number: 5, title: 'Export', icon: Download },
]

export function CreateBookPage() {
  const navigate = useNavigate()
  const {
    step,
    setStep,
    nextStep,
    prevStep,
    screenshots,
    screenshotPreviews,
    addScreenshots,
    removeScreenshot,
    isExtracting,
    setIsExtracting,
    setExtractedData,
    loserName,
    loserTeamName,
    loserScore,
    winnerName,
    winnerTeamName,
    winnerScore,
    championshipWeek,
    seasonYear,
    players,
    updateMatchupData,
    roastIntensity,
    coverStyle,
    customRoasts,
    additionalContext,
    setRoastIntensity,
    setCoverStyle,
    setCustomRoasts,
    setAdditionalContext,
    generatedStory,
    isGeneratingStory,
    setIsGeneratingStory,
    setGeneratedStory,
    generatedCoverUrl,
    isGeneratingCover,
    setIsGeneratingCover,
    setGeneratedCoverUrl,
    pdfUrl,
    isGeneratingPdf,
    setIsGeneratingPdf,
    setPdfUrl,
    resetCreator,
  } = useBookStore()

  const [localError, setLocalError] = useState<string | null>(null)

  const handleExtract = async () => {
    if (screenshots.length === 0) {
      setLocalError('Please upload at least one screenshot')
      return
    }

    setIsExtracting(true)
    setLocalError(null)

    try {
      // Convert first screenshot to base64
      const file = screenshots[0]
      const base64 = await fileToBase64(file)

      const response = await fetch('/api/books/temp/extract', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ imageBase64: base64.split(',')[1] }),
      })

      if (!response.ok) {
        throw new Error('Failed to extract data')
      }

      const { extractedData } = await response.json()
      setExtractedData(extractedData)
      nextStep()
    } catch {
      // Use mock data for demo
      setExtractedData({
        platform: 'sleeper',
        week: 'Week 17',
        isChampionship: true,
        leftTeam: {
          name: 'Purdy Good',
          ownerHandle: '@savi1',
          score: 133.02,
          record: '11-3',
        },
        rightTeam: {
          name: 'We Be Chubbin',
          ownerHandle: '@Kkang7103',
          score: 110.06,
          record: '10-4',
        },
        players: [
          { name: 'B. Purdy', position: 'QB', team: 'SF', points: 37.92, projected: 20.39, isStarter: true, teamSide: 'left' },
          { name: 'M. Stafford', position: 'QB', team: 'LAR', points: 15.76, projected: 19.56, isStarter: true, teamSide: 'right' },
          { name: 'J. Gibbs', position: 'RB', team: 'DET', points: 5.4, projected: 19.9, isStarter: true, teamSide: 'right' },
          { name: 'D. London', position: 'WR', team: 'ATL', points: 0.9, projected: 13.27, isStarter: true, teamSide: 'right' },
        ],
      })
      nextStep()
    } finally {
      setIsExtracting(false)
    }
  }

  const handleGenerateStory = async () => {
    setIsGeneratingStory(true)
    setLocalError(null)

    try {
      // Simulate API call with timeout
      await new Promise((resolve) => setTimeout(resolve, 2000))

      // Mock story for demo
      setGeneratedStory({
        title: `The Ballad of ${loserName}'s Demise`,
        subtitle: 'A Tale of Hubris, Heartbreak, and Historical Humiliation',
        dedication: `To ${loserName}, who proved that even the worst fantasy managers can make it to the championship... but not past it.`,
        chapters: [
          {
            number: 1,
            title: 'The Setup: Pride Before the Fall',
            content: `It was the best of times for ${winnerName}, it was the worst of times for ${loserName}. The ${seasonYear} fantasy football championship loomed large, a battle that would define legacies and destroy friendships.\n\n${loserName}, the self-proclaimed "fantasy football genius" with the team "${loserTeamName}", had somehow stumbled their way to the championship game.`,
          },
          {
            number: 2,
            title: 'The Collapse: When Dreams Die',
            content: `The game started, and immediately things went wrong for ${loserName}. Player after player underperformed, each disappointing performance more crushing than the last.\n\nThe final score? ${winnerName}: ${winnerScore} points. ${loserName}: ${loserScore} points. A defeat so complete, so thorough, that historians will study it for generations.`,
          },
          {
            number: 3,
            title: "The Victor's Glory",
            content: `While ${loserName} was busy collecting disappointments like Pokemon cards, ${winnerName} was putting together one of the most dominant championship performances in league history.\n\nTheir team, "${winnerTeamName}", fired on all cylinders.`,
          },
          {
            number: 4,
            title: 'The Eternal Shame',
            content: `And so, ${loserName} enters the Hall of Shame. Their name will be spoken in whispered tones at draft parties. Their lineup decisions will be used as cautionary tales for future generations.\n\nMay they never live this down.`,
          },
        ],
        epilogue: `In the immortal words of ${loserName}'s fantasy season: "It's not about the journey. It's about losing spectacularly at the finish line."`,
        backCoverBlurb: `This commemorative edition captures the historic failure of ${loserName} in the ${seasonYear} fantasy football championship.`,
      })
    } catch {
      setLocalError('Failed to generate story')
    } finally {
      setIsGeneratingStory(false)
    }
  }

  const handleGenerateCover = async () => {
    setIsGeneratingCover(true)

    try {
      await new Promise((resolve) => setTimeout(resolve, 2000))
      setGeneratedCoverUrl('https://placehold.co/432x648/1a1a2e/d4af37?text=The+Shame+Book')
    } finally {
      setIsGeneratingCover(false)
    }
  }

  const handleGeneratePdf = async () => {
    setIsGeneratingPdf(true)

    try {
      await new Promise((resolve) => setTimeout(resolve, 2000))
      setPdfUrl('/demo-shame-book.pdf')
    } finally {
      setIsGeneratingPdf(false)
    }
  }

  const handleFinish = () => {
    resetCreator()
    navigate('/dashboard')
  }

  const canProceed = () => {
    switch (step) {
      case 1:
        return screenshots.length > 0
      case 2:
        return loserName && winnerName
      case 3:
        return true
      case 4:
        return generatedStory && generatedCoverUrl
      case 5:
        return true
      default:
        return false
    }
  }

  return (
    <div className="min-h-screen flex flex-col bg-muted/30">
      <Header />

      <main className="flex-1 container py-8">
        {/* Progress Steps */}
        <div className="mb-8">
          <div className="flex items-center justify-between mb-4">
            {steps.map((s, index) => (
              <div key={s.number} className="flex items-center">
                <button
                  onClick={() => s.number <= step && setStep(s.number)}
                  disabled={s.number > step}
                  className={cn(
                    'flex items-center gap-2 px-4 py-2 rounded-full text-sm font-medium transition-colors',
                    step === s.number
                      ? 'bg-primary text-primary-foreground'
                      : s.number < step
                      ? 'bg-primary/20 text-primary cursor-pointer hover:bg-primary/30'
                      : 'bg-muted text-muted-foreground'
                  )}
                >
                  {s.number < step ? (
                    <Check className="h-4 w-4" />
                  ) : (
                    <s.icon className="h-4 w-4" />
                  )}
                  <span className="hidden md:inline">{s.title}</span>
                </button>
                {index < steps.length - 1 && (
                  <div
                    className={cn(
                      'h-0.5 w-8 md:w-16 mx-2',
                      s.number < step ? 'bg-primary' : 'bg-muted'
                    )}
                  />
                )}
              </div>
            ))}
          </div>
          <Progress value={(step / steps.length) * 100} className="h-2" />
        </div>

        {/* Step Content */}
        <Card>
          <CardHeader>
            <CardTitle className="font-serif text-2xl">
              {steps[step - 1].title}
            </CardTitle>
            <CardDescription>
              {step === 1 && 'Upload screenshots from your fantasy football app'}
              {step === 2 && 'Review and edit the extracted matchup data'}
              {step === 3 && 'Customize the roast intensity and cover style'}
              {step === 4 && 'Generate your AI-powered shame book content'}
              {step === 5 && 'Download and export your completed shame book'}
            </CardDescription>
          </CardHeader>
          <CardContent>
            {localError && (
              <div className="mb-4 p-3 rounded-md bg-destructive/10 text-destructive text-sm">
                {localError}
              </div>
            )}

            {/* Step 1: Upload */}
            {step === 1 && (
              <div className="space-y-6">
                <ScreenshotDropzone
                  screenshots={screenshots}
                  previews={screenshotPreviews}
                  onAdd={addScreenshots}
                  onRemove={removeScreenshot}
                  disabled={isExtracting}
                />

                <div className="bg-muted/50 rounded-lg p-4">
                  <h4 className="font-medium mb-2">Supported Platforms</h4>
                  <p className="text-sm text-muted-foreground">
                    ESPN, Yahoo Fantasy, Sleeper, NFL Fantasy. Our AI will automatically detect
                    the platform and extract player stats, scores, and matchup data.
                  </p>
                </div>
              </div>
            )}

            {/* Step 2: Review Data */}
            {step === 2 && (
              <div className="space-y-6">
                <div className="grid md:grid-cols-2 gap-6">
                  <div className="space-y-4">
                    <h4 className="font-semibold text-lg text-destructive">Loser (Championship Runner-up)</h4>
                    <div className="space-y-3">
                      <div>
                        <Label htmlFor="loserName">Owner Name</Label>
                        <Input
                          id="loserName"
                          value={loserName}
                          onChange={(e) => updateMatchupData({ loserName: e.target.value })}
                        />
                      </div>
                      <div>
                        <Label htmlFor="loserTeam">Team Name</Label>
                        <Input
                          id="loserTeam"
                          value={loserTeamName}
                          onChange={(e) => updateMatchupData({ loserTeamName: e.target.value })}
                        />
                      </div>
                      <div>
                        <Label htmlFor="loserScore">Final Score</Label>
                        <Input
                          id="loserScore"
                          type="number"
                          step="0.01"
                          value={loserScore}
                          onChange={(e) => updateMatchupData({ loserScore: parseFloat(e.target.value) })}
                        />
                      </div>
                    </div>
                  </div>

                  <div className="space-y-4">
                    <h4 className="font-semibold text-lg text-green-600">Winner (Champion)</h4>
                    <div className="space-y-3">
                      <div>
                        <Label htmlFor="winnerName">Owner Name</Label>
                        <Input
                          id="winnerName"
                          value={winnerName}
                          onChange={(e) => updateMatchupData({ winnerName: e.target.value })}
                        />
                      </div>
                      <div>
                        <Label htmlFor="winnerTeam">Team Name</Label>
                        <Input
                          id="winnerTeam"
                          value={winnerTeamName}
                          onChange={(e) => updateMatchupData({ winnerTeamName: e.target.value })}
                        />
                      </div>
                      <div>
                        <Label htmlFor="winnerScore">Final Score</Label>
                        <Input
                          id="winnerScore"
                          type="number"
                          step="0.01"
                          value={winnerScore}
                          onChange={(e) => updateMatchupData({ winnerScore: parseFloat(e.target.value) })}
                        />
                      </div>
                    </div>
                  </div>
                </div>

                <div className="grid md:grid-cols-2 gap-4">
                  <div>
                    <Label htmlFor="week">Championship Week</Label>
                    <Input
                      id="week"
                      value={championshipWeek}
                      onChange={(e) => updateMatchupData({ championshipWeek: e.target.value })}
                    />
                  </div>
                  <div>
                    <Label htmlFor="year">Season Year</Label>
                    <Input
                      id="year"
                      type="number"
                      value={seasonYear}
                      onChange={(e) => updateMatchupData({ seasonYear: parseInt(e.target.value) })}
                    />
                  </div>
                </div>

                {players.length > 0 && (
                  <div>
                    <h4 className="font-semibold mb-3">Player Stats</h4>
                    <PlayerStatsTable players={players} />
                  </div>
                )}
              </div>
            )}

            {/* Step 3: Customize */}
            {step === 3 && (
              <div className="space-y-8">
                <RoastIntensitySlider
                  value={roastIntensity}
                  onChange={setRoastIntensity}
                />

                <CoverStylePicker
                  value={coverStyle}
                  onChange={setCoverStyle}
                />

                <div className="space-y-2">
                  <Label htmlFor="customRoasts">Custom Roasts (Optional)</Label>
                  <Textarea
                    id="customRoasts"
                    placeholder="Add specific inside jokes, nicknames, or roasts you want included..."
                    value={customRoasts}
                    onChange={(e) => setCustomRoasts(e.target.value)}
                    rows={4}
                  />
                </div>

                <div className="space-y-2">
                  <Label htmlFor="additionalContext">Additional Context (Optional)</Label>
                  <Textarea
                    id="additionalContext"
                    placeholder="Any additional context about the matchup, league history, etc..."
                    value={additionalContext}
                    onChange={(e) => setAdditionalContext(e.target.value)}
                    rows={4}
                  />
                </div>
              </div>
            )}

            {/* Step 4: Generate */}
            {step === 4 && (
              <div className="space-y-8">
                <div className="grid md:grid-cols-2 gap-8">
                  <div className="space-y-4">
                    <h4 className="font-semibold">Story Generation</h4>
                    {!generatedStory ? (
                      <div className="text-center py-8">
                        <Button
                          onClick={handleGenerateStory}
                          disabled={isGeneratingStory}
                          variant="shame"
                          size="lg"
                        >
                          {isGeneratingStory ? (
                            <>
                              <LoadingSpinner size="sm" className="mr-2" />
                              Generating Story...
                            </>
                          ) : (
                            <>
                              <Sparkles className="h-4 w-4 mr-2" />
                              Generate Story
                            </>
                          )}
                        </Button>
                      </div>
                    ) : (
                      <ChapterPreview story={generatedStory} />
                    )}
                  </div>

                  <div className="space-y-4">
                    <h4 className="font-semibold">Cover Generation</h4>
                    {!generatedCoverUrl ? (
                      <div className="text-center py-8">
                        <Button
                          onClick={handleGenerateCover}
                          disabled={isGeneratingCover || !generatedStory}
                          variant="shame"
                          size="lg"
                        >
                          {isGeneratingCover ? (
                            <>
                              <LoadingSpinner size="sm" className="mr-2" />
                              Generating Cover...
                            </>
                          ) : (
                            <>
                              <Palette className="h-4 w-4 mr-2" />
                              Generate Cover
                            </>
                          )}
                        </Button>
                        {!generatedStory && (
                          <p className="text-sm text-muted-foreground mt-2">
                            Generate the story first
                          </p>
                        )}
                      </div>
                    ) : (
                      <div className="aspect-[2/3] rounded-lg overflow-hidden book-cover-shadow mx-auto max-w-[300px]">
                        <img
                          src={generatedCoverUrl}
                          alt="Generated cover"
                          className="w-full h-full object-cover"
                        />
                      </div>
                    )}
                  </div>
                </div>
              </div>
            )}

            {/* Step 5: Export */}
            {step === 5 && (
              <div className="space-y-8">
                <div className="grid md:grid-cols-2 gap-8">
                  <div className="space-y-4">
                    <h4 className="font-semibold">Your Shame Book</h4>
                    {generatedCoverUrl && (
                      <div className="aspect-[2/3] rounded-lg overflow-hidden book-cover-shadow mx-auto max-w-[300px]">
                        <img
                          src={generatedCoverUrl}
                          alt="Book cover"
                          className="w-full h-full object-cover"
                        />
                      </div>
                    )}
                  </div>

                  <div className="space-y-6">
                    <div>
                      <h4 className="font-semibold mb-4">Export Options</h4>
                      <div className="space-y-3">
                        <Button
                          onClick={handleGeneratePdf}
                          disabled={isGeneratingPdf}
                          className="w-full justify-start"
                          variant="outline"
                        >
                          {isGeneratingPdf ? (
                            <LoadingSpinner size="sm" className="mr-2" />
                          ) : (
                            <Download className="h-4 w-4 mr-2" />
                          )}
                          Download PDF
                        </Button>

                        <Button className="w-full justify-start" variant="outline">
                          <Download className="h-4 w-4 mr-2" />
                          Export for Lulu Publishing
                        </Button>
                      </div>
                    </div>

                    {pdfUrl && (
                      <div className="p-4 rounded-lg bg-green-50 dark:bg-green-900/20 text-green-600 dark:text-green-400">
                        <p className="font-medium">PDF Ready!</p>
                        <p className="text-sm">Your shame book has been generated and is ready for download.</p>
                      </div>
                    )}

                    <div className="bg-muted/50 rounded-lg p-4">
                      <h5 className="font-medium mb-2">Lulu Publishing</h5>
                      <p className="text-sm text-muted-foreground">
                        Export print-ready files compatible with Lulu Publishing to create physical copies of your shame book.
                      </p>
                    </div>
                  </div>
                </div>
              </div>
            )}
          </CardContent>
        </Card>

        {/* Navigation */}
        <div className="flex items-center justify-between mt-6">
          <Button
            variant="outline"
            onClick={prevStep}
            disabled={step === 1}
          >
            <ChevronLeft className="h-4 w-4 mr-2" />
            Previous
          </Button>

          {step < 5 ? (
            <Button
              variant="shame"
              onClick={step === 1 ? handleExtract : nextStep}
              disabled={!canProceed() || isExtracting}
            >
              {isExtracting ? (
                <>
                  <LoadingSpinner size="sm" className="mr-2" />
                  Extracting...
                </>
              ) : (
                <>
                  {step === 1 ? 'Extract & Continue' : 'Continue'}
                  <ChevronRight className="h-4 w-4 ml-2" />
                </>
              )}
            </Button>
          ) : (
            <Button variant="shame" onClick={handleFinish}>
              <Check className="h-4 w-4 mr-2" />
              Finish & Save
            </Button>
          )}
        </div>
      </main>
    </div>
  )
}

async function fileToBase64(file: File): Promise<string> {
  return new Promise((resolve, reject) => {
    const reader = new FileReader()
    reader.readAsDataURL(file)
    reader.onload = () => resolve(reader.result as string)
    reader.onerror = reject
  })
}
