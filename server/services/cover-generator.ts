import Replicate from 'replicate'

interface CoverInput {
  loserName: string
  loserPhotoUrl?: string
  year: number
  leagueName: string
  style: 'sports_illustrated' | 'vintage_trophy' | 'modern_minimal' | 'epic_fantasy' | 'custom'
  customPrompt?: string
}

const stylePrompts: Record<string, string> = {
  sports_illustrated: `Sports magazine cover parody, bold red border, dramatic lighting on subject,
    large bold typography, professional sports photography style, high contrast,
    "CHAMPIONSHIP CHOKE" headline style, glossy magazine aesthetic`,

  vintage_trophy: `Vintage trophy room portrait, oil painting style, ornate golden frame,
    dramatic chiaroscuro lighting, Renaissance portraiture composition,
    ironic juxtaposition of noble style with shameful subject, museum quality`,

  modern_minimal: `Modern minimalist book cover design, clean typography,
    sophisticated color palette (navy, gold, cream), elegant sans-serif fonts,
    subtle geometric patterns, premium coffee table book aesthetic,
    high-end publishing quality`,

  epic_fantasy: `Epic fantasy book cover, dramatic storm clouds, golden light rays,
    heroic/tragic composition, fantasy novel aesthetic,
    ornate decorative borders, dramatic typography with metallic effects`,

  custom: '',
}

export async function generateCover(input: CoverInput): Promise<string> {
  const apiToken = process.env.REPLICATE_API_TOKEN

  if (!apiToken) {
    // Return placeholder image for demo mode
    return 'https://placehold.co/432x648/1a1a2e/d4af37?text=The+Shame+Book'
  }

  const replicate = new Replicate({ auth: apiToken })

  const basePrompt =
    input.style === 'custom' && input.customPrompt
      ? input.customPrompt
      : stylePrompts[input.style]

  const fullPrompt = `Book cover design for "The Shame Book: ${input.loserName}'s Fantasy Football Failure, ${input.year}".
${basePrompt}
Subject: A person in a defeated, shameful pose (head in hands, looking down, or comedic crying).
Include subtle football/trophy imagery.
Text on cover: "${input.loserName}" prominently displayed, "${input.year} Championship Loser" as subtitle.
League: "${input.leagueName}"
High resolution, print quality, 6x9 book cover aspect ratio.
Professional publishing quality, not cartoonish or cheap looking.`

  try {
    const output = await replicate.run('black-forest-labs/flux-1.1-pro', {
      input: {
        prompt: fullPrompt,
        aspect_ratio: '2:3',
        output_format: 'png',
        output_quality: 100,
        safety_tolerance: 2,
        prompt_upsampling: true,
      },
    })

    // Replicate returns the image URL
    if (typeof output === 'string') {
      return output
    }

    if (Array.isArray(output) && output.length > 0) {
      return output[0]
    }

    throw new Error('Unexpected output format from Replicate')
  } catch (error) {
    console.error('Cover generation error:', error)
    // Return placeholder on error
    return 'https://placehold.co/432x648/1a1a2e/d4af37?text=The+Shame+Book'
  }
}

export async function generateChapterHeader(
  chapterTitle: string,
  chapterTheme: string
): Promise<string> {
  const apiToken = process.env.REPLICATE_API_TOKEN

  if (!apiToken) {
    return 'https://placehold.co/800x200/1a1a2e/d4af37?text=Chapter+Header'
  }

  const replicate = new Replicate({ auth: apiToken })

  const prompt = `Decorative chapter header illustration for "${chapterTitle}".
Theme: ${chapterTheme}
Style: Elegant line art with gold accents, vintage book illustration style.
Include subtle football imagery (helmets, footballs, goalposts) integrated tastefully.
Black and white with gold highlights.
Horizontal banner format suitable for top of chapter page.
Publishing quality, refined, not cartoonish.`

  try {
    const output = await replicate.run('black-forest-labs/flux-1.1-pro', {
      input: {
        prompt,
        aspect_ratio: '16:9',
        output_format: 'png',
        output_quality: 100,
      },
    })

    if (typeof output === 'string') {
      return output
    }

    if (Array.isArray(output) && output.length > 0) {
      return output[0]
    }

    throw new Error('Unexpected output format')
  } catch (error) {
    console.error('Chapter header generation error:', error)
    return 'https://placehold.co/800x200/1a1a2e/d4af37?text=Chapter+Header'
  }
}
