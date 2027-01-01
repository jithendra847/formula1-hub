import { ArrowUpRight } from 'lucide-react'
import { Link } from 'react-router-dom'
import '../../components/Button.css'
import './AboutFormula1.css'

// Explains the sport and this website to visitors who are new to both.
function AboutFormula1() {
  return (
    <section className="about-f1">
      <h2>What is Formula 1?</h2>

      <div className="about-f1__texts">
        <div>
          <h3>The sport</h3>
          <p>
            Formula 1 is the highest class of racing with open cars that have a single
            seat. Teams design and build their own cars, so it is a contest of engineers
            as much as of drivers. In 2026 eleven teams took part, with two cars each.
          </p>
          <p>
            The name comes from the rules: a “formula” that every car has to follow. The
            world championship has been held every year since 1950.
          </p>
        </div>

        <div>
          <h3>The weekend</h3>
          <p>
            A race is called a Grand Prix and takes a whole weekend. The teams practise
            first, qualifying on Saturday decides who starts in front, and the race of
            about 300 kilometres is usually on Sunday.
          </p>
          <p>
            Some weekends also have a sprint, a short race of about 100 kilometres with
            points of its own.
          </p>
        </div>

        <div>
          <h3>The two titles</h3>
          <p>
            The first ten drivers of a race score points, 25 for a win and 1 for tenth
            place. After the last race the driver with the most points is world champion.
          </p>
          <p>
            The points of both cars also count for the team. That is why a season has two
            champions: a driver and a constructor, as teams are called in the rules.
          </p>
        </div>
      </div>

      <p className="about-f1__website">
        F1 Hub brings all of this together: every race since 1950, every driver, team and
        circuit, and the stories behind the numbers.
      </p>
      <Link to="/history" className="button">
        Read the story of Formula 1
        <ArrowUpRight size={17} />
      </Link>
    </section>
  )
}

export default AboutFormula1
