import { Router } from 'express'
import { createClient } from '@supabase/supabase-js'
import { authenticateUser } from '../middleware/auth'

const router = Router()

const supabaseUrl = process.env.VITE_SUPABASE_URL || ''
const supabaseServiceKey = process.env.SUPABASE_SERVICE_ROLE_KEY || ''

const supabase = createClient(supabaseUrl, supabaseServiceKey)

// Get all leagues for user
router.get('/', authenticateUser, async (req, res) => {
  try {
    const userId = req.user?.id

    const { data, error } = await supabase
      .from('leagues')
      .select('*, league_members(*)')
      .eq('owner_id', userId)
      .order('created_at', { ascending: false })

    if (error) {
      return res.status(400).json({ error: error.message })
    }

    res.json({ leagues: data })
  } catch (err) {
    const message = err instanceof Error ? err.message : 'Failed to fetch leagues'
    res.status(500).json({ error: message })
  }
})

// Create a new league
router.post('/', authenticateUser, async (req, res) => {
  try {
    const userId = req.user?.id
    const { name, platform } = req.body

    const { data, error } = await supabase
      .from('leagues')
      .insert({
        owner_id: userId,
        name,
        platform,
      })
      .select()
      .single()

    if (error) {
      return res.status(400).json({ error: error.message })
    }

    res.json({ league: data })
  } catch (err) {
    const message = err instanceof Error ? err.message : 'Failed to create league'
    res.status(500).json({ error: message })
  }
})

// Get a specific league
router.get('/:id', authenticateUser, async (req, res) => {
  try {
    const userId = req.user?.id
    const { id } = req.params

    const { data, error } = await supabase
      .from('leagues')
      .select('*, league_members(*), shame_books(*)')
      .eq('id', id)
      .eq('owner_id', userId)
      .single()

    if (error) {
      return res.status(404).json({ error: 'League not found' })
    }

    res.json({ league: data })
  } catch (err) {
    const message = err instanceof Error ? err.message : 'Failed to fetch league'
    res.status(500).json({ error: message })
  }
})

// Update a league
router.put('/:id', authenticateUser, async (req, res) => {
  try {
    const userId = req.user?.id
    const { id } = req.params
    const { name, platform } = req.body

    const { data, error } = await supabase
      .from('leagues')
      .update({
        name,
        platform,
        updated_at: new Date().toISOString(),
      })
      .eq('id', id)
      .eq('owner_id', userId)
      .select()
      .single()

    if (error) {
      return res.status(400).json({ error: error.message })
    }

    res.json({ league: data })
  } catch (err) {
    const message = err instanceof Error ? err.message : 'Failed to update league'
    res.status(500).json({ error: message })
  }
})

// Delete a league
router.delete('/:id', authenticateUser, async (req, res) => {
  try {
    const userId = req.user?.id
    const { id } = req.params

    const { error } = await supabase
      .from('leagues')
      .delete()
      .eq('id', id)
      .eq('owner_id', userId)

    if (error) {
      return res.status(400).json({ error: error.message })
    }

    res.json({ success: true })
  } catch (err) {
    const message = err instanceof Error ? err.message : 'Failed to delete league'
    res.status(500).json({ error: message })
  }
})

// Add a member to a league
router.post('/:id/members', authenticateUser, async (req, res) => {
  try {
    const userId = req.user?.id
    const { id } = req.params
    const { name, email, photoUrl } = req.body

    // Verify league ownership
    const { data: league, error: leagueError } = await supabase
      .from('leagues')
      .select('id')
      .eq('id', id)
      .eq('owner_id', userId)
      .single()

    if (leagueError || !league) {
      return res.status(404).json({ error: 'League not found' })
    }

    const { data, error } = await supabase
      .from('league_members')
      .insert({
        league_id: id,
        name,
        email,
        photo_url: photoUrl,
      })
      .select()
      .single()

    if (error) {
      return res.status(400).json({ error: error.message })
    }

    res.json({ member: data })
  } catch (err) {
    const message = err instanceof Error ? err.message : 'Failed to add member'
    res.status(500).json({ error: message })
  }
})

export default router
