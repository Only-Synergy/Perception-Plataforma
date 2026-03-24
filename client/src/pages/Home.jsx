import Navbar from '../components/layout/Navbar'
import Hero from '../components/ui/Hero'
import HowItWorks from '../components/ui/HowItWorks'
import PerceptionLevels from '../components/ui/PerceptionLevels'
import Footer from '../components/ui/Footer'

export default function Home() {
  return (
    <div className="noise bg-synergy-black min-h-screen">
      <Navbar />
      <Hero />
      <HowItWorks />
      <PerceptionLevels />
      <Footer />
    </div>
  )
}
