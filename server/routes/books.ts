import { Router } from 'express'
import { createClient } from '@supabase/supabase-js'
import { authenticateUser } from '../middleware/auth'
import { extractFromScreenshot } from '../services/screenshot-extractor'
import { generateStory } from '../services/story-generator'
import { generateCover } from '../services/cover-generator'
import { generatePDF, exportForLulu } from '../services/pdf-generator'

const router = Router()

const supabaseUrl = process.env.VITE_SUPABASE_URL || ''
const supabaseServiceKey = process.env.SUPABASE_SERVICE_ROLE_KEY || ''

const supabase = createClient(supabaseUrl, supabaseServiceKey)

// Get all books for user
router.get('/', authenticateUser, async (req, res) => {
  try {
    const userId = req.user?.id

    const { data, error } = await supabase
      .from('shame_books')
      .select('*')
      .eq('owner_id', userId)
      .order('created_at', { ascending: false })

    if (error) {
      return res.status(400).json({ error: error.message })
    }

    res.json({ books: data })
  } catch (err) {
    const message = err instanceof Error ? err.message : 'Failed to fetch books'
    res.status(500).json({ error: message })
  }
})

// Get a specific book with all related data
router.get('/:id', authenticateUser, async (req, res) => {
  try {
    const userId = req.user?.id
    const { id } = req.params

    const { data, error } = await supabase
      .from('shame_books')
      .select(`
        *,
        book_players(*),
        book_screenshots(*),
        book_assets(*)
      `)
      .eq('id', id)
      .eq('owner_id', userId)
      .single()

    if (error) {
      return res.status(404).json({ error: 'Book not found' })
    }

    res.json({ book: data })
  } catch (err) {
    const message = err instanceof Error ? err.message : 'Failed to fetch book'
    res.status(500).json({ error: message })
  }
})

// Create a new book
router.post('/', authenticateUser, async (req, res) => {
  try {
    const userId = req.user?.id
    const bookData = req.body

    const { data, error } = await supabase
      .from('shame_books')
      .insert({
        owner_id: userId,
        ...bookData,
        status: 'draft',
      })
      .select()
      .single()

    if (error) {
      return res.status(400).json({ error: error.message })
    }

    res.json({ book: data })
  } catch (err) {
    const message = err instanceof Error ? err.message : 'Failed to create book'
    res.status(500).json({ error: message })
  }
})

// Update a book
router.put('/:id', authenticateUser, async (req, res) => {
  try {
    const userId = req.user?.id
    const { id } = req.params
    const bookData = req.body

    const { data, error } = await supabase
      .from('shame_books')
      .update({
        ...bookData,
        updated_at: new Date().toISOString(),
      })
      .eq('id', id)
      .eq('owner_id', userId)
      .select()
      .single()

    if (error) {
      return res.status(400).json({ error: error.message })
    }

    res.json({ book: data })
  } catch (err) {
    const message = err instanceof Error ? err.message : 'Failed to update book'
    res.status(500).json({ error: message })
  }
})

// Delete a book
router.delete('/:id', authenticateUser, async (req, res) => {
  try {
    const userId = req.user?.id
    const { id } = req.params

    const { error } = await supabase
      .from('shame_books')
      .delete()
      .eq('id', id)
      .eq('owner_id', userId)

    if (error) {
      return res.status(400).json({ error: error.message })
    }

    res.json({ success: true })
  } catch (err) {
    const message = err instanceof Error ? err.message : 'Failed to delete book'
    res.status(500).json({ error: message })
  }
})

// Upload screenshots
router.post('/:id/screenshots', authenticateUser, async (req, res) => {
  try {
    const userId = req.user?.id
    const { id } = req.params
    const { images } = req.body // Array of base64 images

    // Verify book ownership
    const { data: book, error: bookError } = await supabase
      .from('shame_books')
      .select('id')
      .eq('id', id)
      .eq('owner_id', userId)
      .single()

    if (bookError || !book) {
      return res.status(404).json({ error: 'Book not found' })
    }

    const screenshots = []
    for (const imageBase64 of images) {
      // Upload to storage
      const fileName = `${id}/${Date.now()}.png`
      const buffer = Buffer.from(imageBase64, 'base64')

      const { data: uploadData, error: uploadError } = await supabase
        .storage
        .from('screenshots')
        .upload(fileName, buffer, {
          contentType: 'image/png',
        })

      if (uploadError) {
        console.error('Upload error:', uploadError)
        continue
      }

      const { data: { publicUrl } } = supabase
        .storage
        .from('screenshots')
        .getPublicUrl(fileName)

      // Create screenshot record
      const { data: screenshot, error: screenshotError } = await supabase
        .from('book_screenshots')
        .insert({
          shame_book_id: id,
          image_url: publicUrl,
        })
        .select()
        .single()

      if (!screenshotError && screenshot) {
        screenshots.push(screenshot)
      }
    }

    res.json({ screenshots })
  } catch (err) {
    const message = err instanceof Error ? err.message : 'Failed to upload screenshots'
    res.status(500).json({ error: message })
  }
})

// Extract data from screenshots
router.post('/:id/extract', authenticateUser, async (req, res) => {
  try {
    const userId = req.user?.id
    const { id } = req.params
    const { imageBase64 } = req.body

    // Verify book ownership
    const { data: book, error: bookError } = await supabase
      .from('shame_books')
      .select('id')
      .eq('id', id)
      .eq('owner_id', userId)
      .single()

    if (bookError || !book) {
      return res.status(404).json({ error: 'Book not found' })
    }

    const extractedData = await extractFromScreenshot(imageBase64)

    res.json({ extractedData })
  } catch (err) {
    const message = err instanceof Error ? err.message : 'Failed to extract data'
    res.status(500).json({ error: message })
  }
})

// Generate story
router.post('/:id/generate-story', authenticateUser, async (req, res) => {
  try {
    const userId = req.user?.id
    const { id } = req.params

    // Get book data
    const { data: book, error: bookError } = await supabase
      .from('shame_books')
      .select(`
        *,
        book_players(*)
      `)
      .eq('id', id)
      .eq('owner_id', userId)
      .single()

    if (bookError || !book) {
      return res.status(404).json({ error: 'Book not found' })
    }

    // Update status
    await supabase
      .from('shame_books')
      .update({ status: 'generating' })
      .eq('id', id)

    const story = await generateStory({
      loser: {
        name: book.loser_name,
        teamName: book.loser_team_name || '',
        score: book.loser_score || 0,
      },
      winner: {
        name: book.winner_name,
        teamName: book.winner_team_name || '',
        score: book.winner_score || 0,
      },
      players: book.book_players.map((p: Record<string, unknown>) => ({
        name: p.player_name,
        position: p.position,
        points: p.points_scored,
        projected: p.points_projected,
        teamSide: p.team_side,
        statLine: p.stat_line,
      })),
      league: {
        name: 'Fantasy League',
        year: book.season_year,
        week: book.championship_week || 'Championship Week',
      },
      roastIntensity: book.roast_intensity,
      customRoasts: book.custom_roasts,
      additionalContext: book.additional_context,
    })

    // Save story to book
    await supabase
      .from('shame_books')
      .update({
        story_content: story,
        story_raw: JSON.stringify(story),
        status: 'ready',
        updated_at: new Date().toISOString(),
      })
      .eq('id', id)

    res.json({ story })
  } catch (err) {
    const message = err instanceof Error ? err.message : 'Failed to generate story'
    res.status(500).json({ error: message })
  }
})

// Generate cover
router.post('/:id/generate-cover', authenticateUser, async (req, res) => {
  try {
    const userId = req.user?.id
    const { id } = req.params

    // Get book data
    const { data: book, error: bookError } = await supabase
      .from('shame_books')
      .select('*')
      .eq('id', id)
      .eq('owner_id', userId)
      .single()

    if (bookError || !book) {
      return res.status(404).json({ error: 'Book not found' })
    }

    const coverUrl = await generateCover({
      loserName: book.loser_name,
      loserPhotoUrl: book.loser_photo_url,
      year: book.season_year,
      leagueName: 'Fantasy League',
      style: book.cover_style,
    })

    // Save cover to book
    await supabase
      .from('shame_books')
      .update({
        cover_image_url: coverUrl,
        updated_at: new Date().toISOString(),
      })
      .eq('id', id)

    // Create asset record
    await supabase
      .from('book_assets')
      .insert({
        shame_book_id: id,
        asset_type: 'cover',
        image_url: coverUrl,
      })

    res.json({ coverUrl })
  } catch (err) {
    const message = err instanceof Error ? err.message : 'Failed to generate cover'
    res.status(500).json({ error: message })
  }
})

// Generate PDF
router.post('/:id/generate-pdf', authenticateUser, async (req, res) => {
  try {
    const userId = req.user?.id
    const { id } = req.params

    // Get book data
    const { data: book, error: bookError } = await supabase
      .from('shame_books')
      .select('*')
      .eq('id', id)
      .eq('owner_id', userId)
      .single()

    if (bookError || !book) {
      return res.status(404).json({ error: 'Book not found' })
    }

    if (!book.story_content || !book.cover_image_url) {
      return res.status(400).json({ error: 'Story and cover must be generated first' })
    }

    const pdfBuffer = await generatePDF({
      coverImageUrl: book.cover_image_url,
      title: book.story_content.title,
      subtitle: book.story_content.subtitle,
      dedication: book.story_content.dedication,
      loserName: book.loser_name,
      year: book.season_year,
      leagueName: 'Fantasy League',
      chapters: book.story_content.chapters,
      epilogue: book.story_content.epilogue,
    })

    // Upload PDF
    const fileName = `${id}/shame-book.pdf`
    const { error: uploadError } = await supabase
      .storage
      .from('generated-pdfs')
      .upload(fileName, pdfBuffer, {
        contentType: 'application/pdf',
        upsert: true,
      })

    if (uploadError) {
      return res.status(500).json({ error: 'Failed to upload PDF' })
    }

    const { data: { publicUrl } } = supabase
      .storage
      .from('generated-pdfs')
      .getPublicUrl(fileName)

    // Update book with PDF URL
    await supabase
      .from('shame_books')
      .update({
        pdf_url: publicUrl,
        status: 'ready',
        updated_at: new Date().toISOString(),
      })
      .eq('id', id)

    res.json({ pdfUrl: publicUrl })
  } catch (err) {
    const message = err instanceof Error ? err.message : 'Failed to generate PDF'
    res.status(500).json({ error: message })
  }
})

// Export for Lulu
router.post('/:id/export-lulu', authenticateUser, async (req, res) => {
  try {
    const userId = req.user?.id
    const { id } = req.params

    // Get book data
    const { data: book, error: bookError } = await supabase
      .from('shame_books')
      .select('*')
      .eq('id', id)
      .eq('owner_id', userId)
      .single()

    if (bookError || !book) {
      return res.status(404).json({ error: 'Book not found' })
    }

    if (!book.story_content || !book.cover_image_url) {
      return res.status(400).json({ error: 'Story and cover must be generated first' })
    }

    const luluExport = await exportForLulu({
      coverImageUrl: book.cover_image_url,
      title: book.story_content.title,
      subtitle: book.story_content.subtitle,
      dedication: book.story_content.dedication,
      loserName: book.loser_name,
      year: book.season_year,
      leagueName: 'Fantasy League',
      chapters: book.story_content.chapters,
      epilogue: book.story_content.epilogue,
    })

    res.json({
      metadata: luluExport.metadata,
      message: 'Export prepared. Download the PDFs and upload to Lulu Publishing.',
    })
  } catch (err) {
    const message = err instanceof Error ? err.message : 'Failed to export for Lulu'
    res.status(500).json({ error: message })
  }
})

// Add players to book
router.post('/:id/players', authenticateUser, async (req, res) => {
  try {
    const userId = req.user?.id
    const { id } = req.params
    const { players } = req.body

    // Verify book ownership
    const { data: book, error: bookError } = await supabase
      .from('shame_books')
      .select('id')
      .eq('id', id)
      .eq('owner_id', userId)
      .single()

    if (bookError || !book) {
      return res.status(404).json({ error: 'Book not found' })
    }

    // Delete existing players
    await supabase
      .from('book_players')
      .delete()
      .eq('shame_book_id', id)

    // Insert new players
    const playersToInsert = players.map((p: Record<string, unknown>) => ({
      shame_book_id: id,
      player_name: p.playerName,
      position: p.position,
      nfl_team: p.nflTeam,
      points_scored: p.pointsScored,
      points_projected: p.pointsProjected,
      team_side: p.teamSide,
      is_starter: p.isStarter,
      stat_line: p.statLine,
      notable_events: p.notableEvents,
    }))

    const { data, error } = await supabase
      .from('book_players')
      .insert(playersToInsert)
      .select()

    if (error) {
      return res.status(400).json({ error: error.message })
    }

    res.json({ players: data })
  } catch (err) {
    const message = err instanceof Error ? err.message : 'Failed to add players'
    res.status(500).json({ error: message })
  }
})

export default router
