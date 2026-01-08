import { create } from 'zustand'
import type {
  ShameBook,
  ExtractedMatchup,
  GeneratedStory,
  RoastIntensity,
  CoverStyle,
  BookPlayer
} from '@/types'

interface BookCreatorState {
  // Current book being created/edited
  currentBookId: string | null
  step: number

  // Step 1: Screenshots
  screenshots: File[]
  screenshotPreviews: string[]

  // Step 2: Extracted Data
  extractedData: ExtractedMatchup | null
  isExtracting: boolean
  extractionError: string | null

  // Manually edited data
  loserName: string
  loserTeamName: string
  loserScore: number
  winnerName: string
  winnerTeamName: string
  winnerScore: number
  championshipWeek: string
  seasonYear: number
  players: BookPlayer[]

  // Step 3: Loser photo and customization
  loserPhoto: File | null
  loserPhotoPreview: string | null
  roastIntensity: RoastIntensity
  coverStyle: CoverStyle
  customRoasts: string
  additionalContext: string

  // Step 4: Generated content
  generatedStory: GeneratedStory | null
  isGeneratingStory: boolean
  storyError: string | null

  generatedCoverUrl: string | null
  isGeneratingCover: boolean
  coverError: string | null

  // Step 5: Export
  pdfUrl: string | null
  isGeneratingPdf: boolean
  pdfError: string | null
}

interface BookStoreState extends BookCreatorState {
  // User's saved books
  books: ShameBook[]
  isLoadingBooks: boolean

  // Actions
  setStep: (step: number) => void
  nextStep: () => void
  prevStep: () => void

  addScreenshots: (files: File[]) => void
  removeScreenshot: (index: number) => void
  clearScreenshots: () => void

  setExtractedData: (data: ExtractedMatchup | null) => void
  setIsExtracting: (value: boolean) => void
  setExtractionError: (error: string | null) => void

  updateMatchupData: (data: Partial<BookCreatorState>) => void
  updatePlayer: (index: number, player: Partial<BookPlayer>) => void
  addPlayer: (player: BookPlayer) => void
  removePlayer: (index: number) => void

  setLoserPhoto: (file: File | null) => void
  setRoastIntensity: (intensity: RoastIntensity) => void
  setCoverStyle: (style: CoverStyle) => void
  setCustomRoasts: (roasts: string) => void
  setAdditionalContext: (context: string) => void

  setGeneratedStory: (story: GeneratedStory | null) => void
  setIsGeneratingStory: (value: boolean) => void
  setStoryError: (error: string | null) => void

  setGeneratedCoverUrl: (url: string | null) => void
  setIsGeneratingCover: (value: boolean) => void
  setCoverError: (error: string | null) => void

  setPdfUrl: (url: string | null) => void
  setIsGeneratingPdf: (value: boolean) => void
  setPdfError: (error: string | null) => void

  setBooks: (books: ShameBook[]) => void
  setIsLoadingBooks: (value: boolean) => void

  resetCreator: () => void
}

const initialCreatorState: BookCreatorState = {
  currentBookId: null,
  step: 1,
  screenshots: [],
  screenshotPreviews: [],
  extractedData: null,
  isExtracting: false,
  extractionError: null,
  loserName: '',
  loserTeamName: '',
  loserScore: 0,
  winnerName: '',
  winnerTeamName: '',
  winnerScore: 0,
  championshipWeek: 'Week 17',
  seasonYear: new Date().getFullYear(),
  players: [],
  loserPhoto: null,
  loserPhotoPreview: null,
  roastIntensity: 'medium',
  coverStyle: 'modern_minimal',
  customRoasts: '',
  additionalContext: '',
  generatedStory: null,
  isGeneratingStory: false,
  storyError: null,
  generatedCoverUrl: null,
  isGeneratingCover: false,
  coverError: null,
  pdfUrl: null,
  isGeneratingPdf: false,
  pdfError: null,
}

export const useBookStore = create<BookStoreState>((set) => ({
  ...initialCreatorState,
  books: [],
  isLoadingBooks: false,

  setStep: (step) => set({ step }),
  nextStep: () => set((state) => ({ step: Math.min(state.step + 1, 5) })),
  prevStep: () => set((state) => ({ step: Math.max(state.step - 1, 1) })),

  addScreenshots: (files) => set((state) => {
    const newPreviews = files.map(file => URL.createObjectURL(file))
    return {
      screenshots: [...state.screenshots, ...files],
      screenshotPreviews: [...state.screenshotPreviews, ...newPreviews],
    }
  }),

  removeScreenshot: (index) => set((state) => {
    const newScreenshots = [...state.screenshots]
    const newPreviews = [...state.screenshotPreviews]

    // Revoke the URL to avoid memory leaks
    URL.revokeObjectURL(newPreviews[index])

    newScreenshots.splice(index, 1)
    newPreviews.splice(index, 1)

    return {
      screenshots: newScreenshots,
      screenshotPreviews: newPreviews,
    }
  }),

  clearScreenshots: () => set((state) => {
    // Revoke all URLs
    state.screenshotPreviews.forEach(url => URL.revokeObjectURL(url))
    return {
      screenshots: [],
      screenshotPreviews: [],
    }
  }),

  setExtractedData: (data) => set((state) => {
    if (!data) return { extractedData: null }

    // Transform extracted data into editable form fields
    const isLeftTeamLoser = data.leftTeam.score < data.rightTeam.score
    const loserTeam = isLeftTeamLoser ? data.leftTeam : data.rightTeam
    const winnerTeam = isLeftTeamLoser ? data.rightTeam : data.leftTeam

    const players: BookPlayer[] = data.players.map((p, index) => ({
      id: `temp-${index}`,
      shameBookId: '',
      playerName: p.name,
      position: p.position as BookPlayer['position'],
      nflTeam: p.team,
      pointsScored: p.points,
      pointsProjected: p.projected,
      pointDifferential: p.points - p.projected,
      teamSide: (p.teamSide === 'left' ? (isLeftTeamLoser ? 'loser' : 'winner') : (isLeftTeamLoser ? 'winner' : 'loser')) as 'loser' | 'winner',
      isStarter: p.isStarter,
      statLine: p.statLine,
      createdAt: new Date(),
    }))

    return {
      extractedData: data,
      loserName: loserTeam.ownerHandle || loserTeam.name,
      loserTeamName: loserTeam.name,
      loserScore: loserTeam.score,
      winnerName: winnerTeam.ownerHandle || winnerTeam.name,
      winnerTeamName: winnerTeam.name,
      winnerScore: winnerTeam.score,
      championshipWeek: data.week,
      players,
    }
  }),

  setIsExtracting: (value) => set({ isExtracting: value }),
  setExtractionError: (error) => set({ extractionError: error }),

  updateMatchupData: (data) => set(data),

  updatePlayer: (index, player) => set((state) => {
    const newPlayers = [...state.players]
    newPlayers[index] = { ...newPlayers[index], ...player }
    return { players: newPlayers }
  }),

  addPlayer: (player) => set((state) => ({
    players: [...state.players, player]
  })),

  removePlayer: (index) => set((state) => {
    const newPlayers = [...state.players]
    newPlayers.splice(index, 1)
    return { players: newPlayers }
  }),

  setLoserPhoto: (file) => set((state) => {
    // Revoke old preview URL
    if (state.loserPhotoPreview) {
      URL.revokeObjectURL(state.loserPhotoPreview)
    }

    return {
      loserPhoto: file,
      loserPhotoPreview: file ? URL.createObjectURL(file) : null,
    }
  }),

  setRoastIntensity: (intensity) => set({ roastIntensity: intensity }),
  setCoverStyle: (style) => set({ coverStyle: style }),
  setCustomRoasts: (roasts) => set({ customRoasts: roasts }),
  setAdditionalContext: (context) => set({ additionalContext: context }),

  setGeneratedStory: (story) => set({ generatedStory: story }),
  setIsGeneratingStory: (value) => set({ isGeneratingStory: value }),
  setStoryError: (error) => set({ storyError: error }),

  setGeneratedCoverUrl: (url) => set({ generatedCoverUrl: url }),
  setIsGeneratingCover: (value) => set({ isGeneratingCover: value }),
  setCoverError: (error) => set({ coverError: error }),

  setPdfUrl: (url) => set({ pdfUrl: url }),
  setIsGeneratingPdf: (value) => set({ isGeneratingPdf: value }),
  setPdfError: (error) => set({ pdfError: error }),

  setBooks: (books) => set({ books }),
  setIsLoadingBooks: (value) => set({ isLoadingBooks: value }),

  resetCreator: () => set((state) => {
    // Clean up URLs
    state.screenshotPreviews.forEach(url => URL.revokeObjectURL(url))
    if (state.loserPhotoPreview) {
      URL.revokeObjectURL(state.loserPhotoPreview)
    }
    return initialCreatorState
  }),
}))
