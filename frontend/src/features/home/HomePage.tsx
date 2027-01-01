import {
  Activity,
  ArrowDownRight,
  ArrowUpRight,
  Gauge,
  History,
  Scale,
  Timer,
  Trophy,
} from 'lucide-react'
import { Link } from 'react-router-dom'
import '../../components/Button.css'
import DataCredit from '../../components/DataCredit'
import { usePageTitle } from '../../utils/usePageTitle'
import AboutFormula1 from './AboutFormula1'
import ChampionshipPanel from './ChampionshipPanel'
import NextRace from './NextRace'
import SeasonNow from './SeasonNow'
import './HomePage.css'

// Each card represents a major destination within the F1 Hub platform.
const featureExplorationLinks = [
  {
    title: 'The Championship',
    description:
      'Explore seasons, race results, standings and unforgettable Grand Prix weekends.',
    path: '/seasons',
    icon: Trophy,
  },
  {
    title: 'Champions & Records',
    description:
      'Every world champion since 1950, and who has the most titles, wins and podiums.',
    path: '/history?view=champions',
    icon: History,
  },
  {
    title: 'Race Control',
    description:
      'Results of every session since 2023, and the messages from race control.',
    path: '/race-control',
    icon: Activity,
  },
  {
    title: 'Season Analytics',
    description:
      'See how every championship was won: points after each race, podiums and places gained.',
    path: '/analytics',
    icon: Gauge,
  },
  {
    title: 'Head to Head',
    description:
      'Compare two drivers or two teams of any era: titles, wins, poles and every season.',
    path: '/compare',
    icon: Scale,
  },
  {
    title: 'Laps & Tyres',
    description:
      'Compare the lap times of two drivers, and see who used which tyres, since 2023.',
    path: '/telemetry',
    icon: Timer,
  },
]

const platformHighlights = [
  { label: 'Championship', path: '/seasons' },
  { label: 'Drivers', path: '/drivers' },
  { label: 'Teams', path: '/teams' },
  { label: 'History', path: '/history' },
  { label: 'Telemetry', path: '/telemetry' },
  { label: 'Circuits', path: '/circuits' },
]

function HomePage() {
  usePageTitle('The world of Formula 1')

  return (
    <div className="home-page">
      {/* Introduces the platform and directs visitors to its main content. */}
      <section className="home-hero">
        <div className="home-hero__texture" aria-hidden="true" />

        <div className="home-hero__container">
          <div className="home-hero__content">
            <div className="home-hero__eyebrow">
              <span className="home-hero__eyebrow-line" />
              <span>THE WORLD OF FORMULA 1</span>
            </div>

            <h1 className="home-hero__headline">
              EVERY LAP.
              <br />
              EVERY
              <br />
              <span>LEGEND.</span>
            </h1>

            <p className="home-hero__description">
              Experience Formula 1 beyond the finish line. Explore its history,
              follow the championship, compare lap times and discover the
              drivers and teams that define the sport.
            </p>

            <div className="home-hero__actions">
              <Link to="/seasons" className="button button--main">
                Explore the championship
                <ArrowUpRight size={17} />
              </Link>

              <Link to="/history" className="home-hero__secondary-action">
                Discover F1 history
                <ArrowDownRight size={16} />
              </Link>
            </div>
          </div>

          <ChampionshipPanel />
        </div>

        <div className="home-hero__bottom-caption">
          <span>BUILT FOR THE LOVE OF RACING</span>
          <span>EST. 2026</span>
        </div>
      </section>

      {/* Highlights the breadth of information available across the platform. */}
      <nav className="platform-highlights" aria-label="Sections of F1 Hub">
        <div className="platform-highlights__container">
          {platformHighlights.map(({ label, path }, index) => (
            <Link to={path} className="platform-highlights__item" key={path}>
              <span className="platform-highlights__number">
                {`0${index + 1}`}
              </span>
              <span>{label}</span>
            </Link>
          ))}
        </div>
      </nav>

      <NextRace />
      <SeasonNow />
      <AboutFormula1 />

      {/* Provides direct access to the platform's main feature areas. */}
      <section className="feature-exploration">
        <div className="feature-exploration__heading">
          <div>
            <div className="feature-exploration__eyebrow">
              <span />
              EXPLORE F1 HUB
            </div>
            <h2>More than just racing.</h2>
          </div>

          <p>
            Everything that makes Formula 1 extraordinary, brought together
            in one place.
          </p>
        </div>

        <div className="feature-exploration__grid">
          {featureExplorationLinks.map(
            ({ title, description, path, icon: Icon }, index) => (
              <Link
                key={path}
                to={path}
                className="feature-exploration-card"
              >
                <div className="feature-exploration-card__header">
                  <span>{`0${index + 1}`}</span>
                  <Icon size={21} strokeWidth={1.5} />
                </div>

                <h3>{title}</h3>
                <p>{description}</p>

                <div className="feature-exploration-card__footer">
                  <span>Explore section</span>
                  <ArrowUpRight size={17} />
                </div>
              </Link>
            ),
          )}
        </div>
      </section>

      {/* Shared brand footer used as the closing element of the homepage. */}
      <footer className="home-footer">
        <div className="home-footer__container">
          <span className="home-footer__brand">
            F1<span>.</span>HUB
          </span>

          <div>
            <p>
              An independent platform built for Formula 1 enthusiasts.
            </p>
            <DataCredit />
          </div>

          <span className="home-footer__caption">THE WORLD OF F1</span>
        </div>
      </footer>
    </div>
  )
}

export default HomePage
