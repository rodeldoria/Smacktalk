import { useState } from 'react'
import { Tabs, TabsContent, TabsList, TabsTrigger } from '@/components/ui/tabs'
import { Card, CardContent, CardHeader, CardTitle } from '@/components/ui/card'
import { ScrollArea } from '@/components/ui/scroll-area'
import type { GeneratedStory } from '@/types'

interface ChapterPreviewProps {
  story: GeneratedStory
}

export function ChapterPreview({ story }: ChapterPreviewProps) {
  const [activeTab, setActiveTab] = useState('overview')

  return (
    <div className="space-y-4">
      <Card>
        <CardHeader className="pb-3">
          <CardTitle className="font-serif text-xl">{story.title}</CardTitle>
          <p className="text-sm text-muted-foreground italic">{story.subtitle}</p>
        </CardHeader>
        <CardContent>
          <p className="text-sm text-muted-foreground italic border-l-2 border-primary pl-4">
            "{story.dedication}"
          </p>
        </CardContent>
      </Card>

      <Tabs value={activeTab} onValueChange={setActiveTab}>
        <TabsList className="w-full">
          <TabsTrigger value="overview" className="flex-1">
            Overview
          </TabsTrigger>
          {story.chapters.map((chapter) => (
            <TabsTrigger key={chapter.number} value={`chapter-${chapter.number}`} className="flex-1">
              Ch. {chapter.number}
            </TabsTrigger>
          ))}
        </TabsList>

        <TabsContent value="overview">
          <Card>
            <CardContent className="pt-6">
              <div className="space-y-4">
                <div>
                  <h4 className="font-semibold mb-2">Chapters</h4>
                  <ol className="list-decimal list-inside space-y-1 text-sm text-muted-foreground">
                    {story.chapters.map((chapter) => (
                      <li key={chapter.number}>{chapter.title}</li>
                    ))}
                  </ol>
                </div>

                <div>
                  <h4 className="font-semibold mb-2">Back Cover</h4>
                  <p className="text-sm text-muted-foreground italic">
                    "{story.backCoverBlurb}"
                  </p>
                </div>
              </div>
            </CardContent>
          </Card>
        </TabsContent>

        {story.chapters.map((chapter) => (
          <TabsContent key={chapter.number} value={`chapter-${chapter.number}`}>
            <Card>
              <CardHeader>
                <div className="text-sm text-muted-foreground">
                  Chapter {chapter.number}
                </div>
                <CardTitle className="font-serif">{chapter.title}</CardTitle>
              </CardHeader>
              <CardContent>
                <ScrollArea className="h-[300px] pr-4">
                  <div className="prose prose-sm dark:prose-invert">
                    {chapter.content.split('\n\n').map((paragraph, index) => (
                      <p key={index} className="mb-4">
                        {paragraph}
                      </p>
                    ))}
                  </div>
                </ScrollArea>
              </CardContent>
            </Card>
          </TabsContent>
        ))}
      </Tabs>

      <Card>
        <CardHeader>
          <CardTitle className="text-base">Epilogue</CardTitle>
        </CardHeader>
        <CardContent>
          <p className="text-sm italic text-center text-muted-foreground">
            "{story.epilogue}"
          </p>
        </CardContent>
      </Card>
    </div>
  )
}
