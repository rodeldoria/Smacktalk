import { Link } from 'react-router-dom'
import { Button } from '@/components/ui/button'
import { Card, CardContent } from '@/components/ui/card'
import { ToiletTrophy } from '@/components/shared/ToiletTrophy'
import { Header } from '@/components/layout/Header'
import { Footer } from '@/components/layout/Footer'
import { Upload, Sparkles, BookOpen, Printer, Trophy, Users, Star } from 'lucide-react'
import { motion } from 'framer-motion'

const steps = [
  {
    icon: Upload,
    title: 'Upload Screenshots',
    description: 'Upload your fantasy app screenshots. We support ESPN, Yahoo, Sleeper, and NFL.',
  },
  {
    icon: Sparkles,
    title: 'AI Generates Content',
    description: 'Our AI extracts stats, writes hilarious roast chapters, and creates stunning cover art.',
  },
  {
    icon: BookOpen,
    title: 'Preview & Customize',
    description: 'Review the generated book, add custom roasts, and choose your cover style.',
  },
  {
    icon: Printer,
    title: 'Print & Ship',
    description: 'Export print-ready files or order directly through our Lulu Publishing integration.',
  },
]

const features = [
  {
    icon: Trophy,
    title: 'Championship Coverage',
    description: 'Detailed analysis of every player that let them down when it mattered most.',
  },
  {
    icon: Users,
    title: 'League History',
    description: 'Track multi-year losers and build your hall of shame.',
  },
  {
    icon: Star,
    title: 'Multiple Roast Levels',
    description: 'From gentle ribbing to biblical devastation - choose your intensity.',
  },
]

export function LandingPage() {
  return (
    <div className="min-h-screen flex flex-col">
      <Header />

      {/* Hero Section */}
      <section className="relative overflow-hidden bg-gradient-to-b from-amber-50 to-white dark:from-amber-950/20 dark:to-background">
        <div className="container py-20 md:py-32">
          <div className="grid lg:grid-cols-2 gap-12 items-center">
            <motion.div
              initial={{ opacity: 0, y: 20 }}
              animate={{ opacity: 1, y: 0 }}
              transition={{ duration: 0.5 }}
              className="space-y-6"
            >
              <h1 className="font-serif text-4xl md:text-6xl font-bold tracking-tight">
                Immortalize Their{' '}
                <span className="bg-gradient-to-r from-amber-500 to-orange-600 bg-clip-text text-transparent">
                  Failure
                </span>{' '}
                in Print
              </h1>
              <p className="text-xl text-muted-foreground max-w-lg">
                Transform your fantasy football championship loser's humiliation into a beautiful,
                AI-generated coffee table book. The gift that keeps on roasting.
              </p>
              <div className="flex flex-col sm:flex-row gap-4">
                <Link to="/create">
                  <Button size="xl" variant="shame">
                    Create Your Shame Book
                  </Button>
                </Link>
                <Link to="/examples">
                  <Button size="xl" variant="outline">
                    See Examples
                  </Button>
                </Link>
              </div>
              <p className="text-sm text-muted-foreground">
                No credit card required. Start for free.
              </p>
            </motion.div>

            <motion.div
              initial={{ opacity: 0, scale: 0.9 }}
              animate={{ opacity: 1, scale: 1 }}
              transition={{ duration: 0.5, delay: 0.2 }}
              className="relative"
            >
              <div className="relative mx-auto w-72 h-96 transform rotate-3 hover:rotate-0 transition-transform duration-300">
                <div className="absolute inset-0 bg-gradient-to-br from-amber-400 to-orange-600 rounded-lg book-cover-shadow" />
                <div className="absolute inset-2 bg-background rounded-lg flex flex-col items-center justify-center p-6 text-center">
                  <ToiletTrophy className="w-24 h-24 mb-4" animate />
                  <h3 className="font-serif text-xl font-bold">The Shame Book</h3>
                  <p className="text-sm text-muted-foreground mt-2">2024 Championship Loser</p>
                  <p className="text-lg font-serif mt-4">"Your Name Here"</p>
                </div>
              </div>
            </motion.div>
          </div>
        </div>
      </section>

      {/* How It Works */}
      <section className="py-20 md:py-32">
        <div className="container">
          <div className="text-center mb-16">
            <h2 className="font-serif text-3xl md:text-4xl font-bold mb-4">
              How It Works
            </h2>
            <p className="text-lg text-muted-foreground max-w-2xl mx-auto">
              Creating a shame book is easy. Just upload your screenshots and let our AI do the rest.
            </p>
          </div>

          <div className="grid md:grid-cols-2 lg:grid-cols-4 gap-8">
            {steps.map((step, index) => (
              <motion.div
                key={step.title}
                initial={{ opacity: 0, y: 20 }}
                whileInView={{ opacity: 1, y: 0 }}
                transition={{ duration: 0.5, delay: index * 0.1 }}
                viewport={{ once: true }}
              >
                <Card className="h-full hover:shadow-lg transition-shadow">
                  <CardContent className="pt-6">
                    <div className="w-12 h-12 rounded-full bg-primary/10 flex items-center justify-center mb-4">
                      <step.icon className="h-6 w-6 text-primary" />
                    </div>
                    <div className="text-sm font-medium text-primary mb-2">
                      Step {index + 1}
                    </div>
                    <h3 className="font-semibold text-lg mb-2">{step.title}</h3>
                    <p className="text-sm text-muted-foreground">{step.description}</p>
                  </CardContent>
                </Card>
              </motion.div>
            ))}
          </div>
        </div>
      </section>

      {/* Features */}
      <section className="py-20 md:py-32 bg-muted/50">
        <div className="container">
          <div className="text-center mb-16">
            <h2 className="font-serif text-3xl md:text-4xl font-bold mb-4">
              Features Built for Maximum Shame
            </h2>
            <p className="text-lg text-muted-foreground max-w-2xl mx-auto">
              Everything you need to create the perfect roast book for your league's biggest loser.
            </p>
          </div>

          <div className="grid md:grid-cols-3 gap-8">
            {features.map((feature, index) => (
              <motion.div
                key={feature.title}
                initial={{ opacity: 0, y: 20 }}
                whileInView={{ opacity: 1, y: 0 }}
                transition={{ duration: 0.5, delay: index * 0.1 }}
                viewport={{ once: true }}
                className="text-center"
              >
                <div className="w-16 h-16 rounded-full bg-primary/10 flex items-center justify-center mx-auto mb-4">
                  <feature.icon className="h-8 w-8 text-primary" />
                </div>
                <h3 className="font-semibold text-xl mb-2">{feature.title}</h3>
                <p className="text-muted-foreground">{feature.description}</p>
              </motion.div>
            ))}
          </div>
        </div>
      </section>

      {/* CTA Section */}
      <section className="py-20 md:py-32">
        <div className="container">
          <div className="relative overflow-hidden rounded-2xl bg-gradient-to-r from-amber-500 to-orange-600 p-8 md:p-16 text-center text-white">
            <motion.div
              initial={{ opacity: 0, y: 20 }}
              whileInView={{ opacity: 1, y: 0 }}
              transition={{ duration: 0.5 }}
              viewport={{ once: true }}
            >
              <h2 className="font-serif text-3xl md:text-4xl font-bold mb-4">
                Ready to Immortalize Their Failure?
              </h2>
              <p className="text-lg opacity-90 max-w-2xl mx-auto mb-8">
                Don't let this championship loss fade into obscurity. Create a permanent reminder
                that your league will talk about for years.
              </p>
              <Link to="/create">
                <Button size="xl" variant="secondary" className="bg-white text-orange-600 hover:bg-white/90">
                  Create Your Shame Book Now
                </Button>
              </Link>
            </motion.div>
          </div>
        </div>
      </section>

      <Footer />
    </div>
  )
}
