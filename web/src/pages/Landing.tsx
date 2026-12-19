import Header from '../components/Header'
import Hero from '../components/Hero'
import Reactions from '../components/Reactions'
import Motivation from '../components/Motivation'
import Cabinet from '../components/Cabinet'
import Tech from '../components/Tech'
import Footer from '../components/Footer'
import '../App.css'

/** Лендинг-презентация «ЖМИ» (по макету). */
export default function Landing() {
  return (
    <div className="landing">
      <Header />
      <main>
        <Hero />
        <Reactions />
        <Motivation />
        <Cabinet />
        <Tech />
      </main>
      <Footer />
    </div>
  )
}
