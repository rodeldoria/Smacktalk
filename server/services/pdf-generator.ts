import ReactPDF, {
  Document,
  Page,
  Text,
  View,
  Image,
  StyleSheet,
  Font,
} from '@react-pdf/renderer'
import React from 'react'

// Register fonts (using Google Fonts CDN)
Font.register({
  family: 'Playfair',
  src: 'https://fonts.gstatic.com/s/playfairdisplay/v30/nuFiD-vYSZviVYUb_rj3ij__anPXDTzYgA.ttf',
})

Font.register({
  family: 'Lora',
  src: 'https://fonts.gstatic.com/s/lora/v32/0QI6MX1D_JOuGQbT0gvTJPa787weuxJBkq0.ttf',
})

const styles = StyleSheet.create({
  page: {
    padding: 72,
    fontFamily: 'Lora',
    fontSize: 11,
    lineHeight: 1.6,
  },
  coverPage: {
    padding: 0,
  },
  coverImage: {
    width: '100%',
    height: '100%',
    objectFit: 'cover',
  },
  titlePage: {
    display: 'flex',
    flexDirection: 'column',
    justifyContent: 'center',
    alignItems: 'center',
    height: '100%',
  },
  title: {
    fontFamily: 'Playfair',
    fontSize: 36,
    textAlign: 'center',
    marginBottom: 20,
  },
  subtitle: {
    fontFamily: 'Playfair',
    fontSize: 18,
    textAlign: 'center',
    color: '#666',
    marginBottom: 40,
  },
  dedication: {
    fontStyle: 'italic',
    textAlign: 'center',
    marginTop: 40,
    fontSize: 12,
  },
  chapterTitle: {
    fontFamily: 'Playfair',
    fontSize: 24,
    marginBottom: 30,
    textAlign: 'center',
  },
  chapterNumber: {
    fontFamily: 'Playfair',
    fontSize: 14,
    textAlign: 'center',
    marginBottom: 10,
    color: '#999',
  },
  paragraph: {
    marginBottom: 15,
    textAlign: 'justify',
  },
  epilogue: {
    fontStyle: 'italic',
    textAlign: 'center',
    marginTop: 50,
  },
  pageNumber: {
    position: 'absolute',
    bottom: 36,
    left: 0,
    right: 0,
    textAlign: 'center',
    fontSize: 10,
    color: '#999',
  },
  metadata: {
    fontSize: 10,
    color: '#666',
    marginTop: 10,
  },
})

interface BookContent {
  coverImageUrl: string
  title: string
  subtitle: string
  dedication: string
  loserName: string
  year: number
  leagueName: string
  chapters: Array<{
    number: number
    title: string
    content: string
    headerImageUrl?: string
  }>
  epilogue: string
}

const ShameBookPDF: React.FC<{ content: BookContent }> = ({ content }) => (
  React.createElement(Document, {},
    // Cover Page
    React.createElement(Page, { size: [432, 648], style: styles.coverPage },
      React.createElement(Image, { src: content.coverImageUrl, style: styles.coverImage })
    ),
    // Title Page
    React.createElement(Page, { size: [432, 648], style: styles.page },
      React.createElement(View, { style: styles.titlePage },
        React.createElement(Text, { style: styles.title }, content.title),
        React.createElement(Text, { style: styles.subtitle }, content.subtitle),
        React.createElement(Text, { style: styles.metadata }, content.loserName),
        React.createElement(Text, { style: styles.metadata }, content.leagueName),
        React.createElement(Text, { style: styles.metadata }, `${content.year} Season`),
        React.createElement(Text, { style: styles.dedication }, content.dedication)
      )
    ),
    // Chapters
    ...content.chapters.map((chapter) =>
      React.createElement(Page, { key: chapter.number, size: [432, 648], style: styles.page },
        chapter.headerImageUrl &&
          React.createElement(Image, {
            src: chapter.headerImageUrl,
            style: { width: '100%', height: 80, marginBottom: 20 },
          }),
        React.createElement(Text, { style: styles.chapterNumber }, `Chapter ${chapter.number}`),
        React.createElement(Text, { style: styles.chapterTitle }, chapter.title),
        ...chapter.content.split('\n\n').map((para, i) =>
          React.createElement(Text, { key: i, style: styles.paragraph }, para)
        ),
        React.createElement(Text, { style: styles.pageNumber }, String(chapter.number + 2))
      )
    ),
    // Epilogue
    React.createElement(Page, { size: [432, 648], style: styles.page },
      React.createElement(View, { style: { marginTop: 200 } },
        React.createElement(Text, { style: styles.epilogue }, content.epilogue)
      )
    )
  )
)

export async function generatePDF(content: BookContent): Promise<Buffer> {
  try {
    const pdfDoc = React.createElement(ShameBookPDF, { content })
    const pdfStream = await ReactPDF.renderToStream(pdfDoc)

    const chunks: Buffer[] = []
    for await (const chunk of pdfStream) {
      chunks.push(Buffer.from(chunk))
    }

    return Buffer.concat(chunks)
  } catch (error) {
    console.error('PDF generation error:', error)
    throw new Error('Failed to generate PDF')
  }
}

export interface LuluExport {
  interiorPdf: Buffer
  coverPdf: Buffer
  metadata: {
    title: string
    contributors: Array<{ name: string; role: string }>
    trim_size: string
    page_count: number
    binding_type: string
    interior_color: string
    paper_type: string
  }
}

export async function exportForLulu(content: BookContent): Promise<LuluExport> {
  const interiorPdf = await generatePDF(content)

  const pageCount = content.chapters.length + 4

  return {
    interiorPdf,
    coverPdf: interiorPdf, // Would generate separate cover PDF for Lulu
    metadata: {
      title: content.title,
      contributors: [{ name: content.leagueName, role: 'AUTHOR' }],
      trim_size: 'US_TRADE', // 6x9
      page_count: pageCount,
      binding_type: 'PERFECT',
      interior_color: 'STANDARD_BW',
      paper_type: 'CREAM',
    },
  }
}
