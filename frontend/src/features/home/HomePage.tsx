import {
  Activity,
  ArrowDownRight,
  ArrowUpRight,
  CalendarDays,
  Gauge,
  History,
  Map,
  Trophy,
} from 'lucide-react'
import { Link } from 'react-router-dom'
import './HomePage.css'

// Each card represents a major destination within the F1 Hub platform.
const featureExplorationLinks = [
  {
    number: '01',
    title: 'The Championship',
    description:
      'Explore seasons, race results, standings and unforgettable Grand Prix weekends.',
    path: '/seasons',
    icon: Trophy,
  },
  {
    number: '02',
    title: 'Legends & History',
    description:
      'Discover legendary drivers, iconic rivalries and defining moments in F1.',
    path: '/history',
    icon: History,
  },
  {
    number: '03',
    title: 'Race Control',
    description:
      'Follow the action through timing, session information and race data.',
    path: '/race-control',
    icon: Activity,
  },
  {
    number: '04',
    title: 'Telemetry & Analytics',
    description:
      'Go beyond the results with performance data and technical insights.',
    path: '/analytics',
    icon: Gauge,
  },
  {
    number: '05',
    title: 'Circuit Explorer',
    description:
      'Explore circuits, track layouts, corners and their unique characteristics.',
    path: '/circuits',
    icon: Map,
  },
  {
    number: '06',
    title: 'Race Calendar',
    description:
      'Explore the championship calendar and individual Grand Prix weekends.',
    path: '/seasons',
    icon: CalendarDays,
  },
]

const platformHighlights = [
  'Championship',
  'Drivers',
  'Teams',
  'History',
  'Technology',
  'Circuits',
]

function HomePage() {
  return (
    <main className="home-page">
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
              follow the championship, understand the technology and discover
              the stories that define the sport.
            </p>

            <div className="home-hero__actions">
              <Link to="/seasons" className="home-hero__primary-action">
                Explore the championship
                <ArrowUpRight size={17} />
              </Link>

              <Link to="/history" className="home-hero__secondary-action">
                Discover F1 history
                <ArrowDownRight size={16} />
              </Link>
            </div>
          </div>

          {/* Season overview is a content panel, not a live-data feed. */}
          <aside className="championship-overview-panel">
            <div className="championship-overview-panel__header">
              <span>THE CHAMPIONSHIP</span>
              <span className="championship-overview-panel__season-tag">
                2026
              </span>
            </div>

            <div className="championship-overview-panel__title">
              <p>SPEED. STRATEGY. PRECISION.</p>
              <h2>
                THE
                <br />
                <span>2026</span>
                <br />
                SEASON
              </h2>
            </div>

            <div className="championship-overview-panel__footer">
              <p>
                From the opening lights to the final chequered flag, explore
                the drivers, teams, circuits and moments of the championship.
              </p>

              <Link
                to="/seasons"
                className="championship-overview-panel__link"
              >
                <span>View season overview</span>
                <ArrowUpRight size={18} />
              </Link>
            </div>

            <span
              className="championship-overview-panel__watermark"
              aria-hidden="true"
            >
              F1
            </span>
          </aside>
        </div>

        <div className="home-hero__bottom-caption">
          <span>BUILT FOR THE LOVE OF RACING</span>
          <span>EST. 2026</span>
        </div>
      </section>

      {/* Highlights the breadth of information available across the platform. */}
      <section
        className="platform-highlights"
        aria-label="F1 Hub platform highlights"
      >
        <div className="platform-highlights__container">
          {platformHighlights.map((highlight, index) => (
            <div className="platform-highlights__item" key={highlight}>
              <span className="platform-highlights__number">
                {String(index + 1).padStart(2, '0')}
              </span>
              <span>{highlight}</span>
            </div>
          ))}
        </div>
      </section>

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
            ({ number, title, description, path, icon: Icon }) => (
              <Link
                key={number}
                to={path}
                className="feature-exploration-card"
              >
                <div className="feature-exploration-card__header">
                  <span>{number}</span>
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

          <p>
            An independent platform built for Formula 1 enthusiasts.
          </p>

          <span className="home-footer__caption">THE WORLD OF F1</span>
        </div>
      </footer>
    </main>
  )
}

export default HomePage
