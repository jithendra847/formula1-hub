import { Link } from 'react-router-dom'
import './Story.css'

// The history of Formula 1 in our own words. Results are checked with our database,
// everything else with the sources in docs/DECISIONS.md.
function Story() {
  return (
    <article className="story">
      <section className="section">
        <h2>The 1950s: the beginning</h2>
        <p>
          The world championship began on 13 May 1950 at Silverstone, an old airfield in
          England. <Link to="/drivers/farina">Nino Farina</Link> won{' '}
          <Link to="/races/31">that first race</Link> in an Alfa Romeo, and at the end
          of the year the first title too. The cars had their engine in front of the
          driver, and helmets only became compulsory in 1952.
        </p>
        <p>
          One name stands above the decade:{' '}
          <Link to="/drivers/fangio">Juan Manuel Fangio</Link>, who won five titles with
          four different teams. In 1958{' '}
          <Link to="/drivers/hawthorn">Mike Hawthorn</Link> beat{' '}
          <Link to="/drivers/moss">Stirling Moss</Link> by a single point, although Moss
          had won four races and Hawthorn only one. In the same year the teams got their
          own championship, and Vanwall won the first one.
        </p>
      </section>

      <section className="section">
        <h2>The 1960s: the engine moves back</h2>
        <p>
          At the start of 1958 Moss won in Argentina with a small Cooper that had its
          engine behind the driver. Within a few years every team built cars that way.
          Lotus went further with the Lotus 25, the first Formula 1 car whose body was
          also its frame, which made it lighter and stiffer.{' '}
          <Link to="/drivers/clark">Jim Clark</Link> won the titles of 1963 and 1965 for
          Lotus.
        </p>
        <p>
          In 1964 <Link to="/drivers/surtees">John Surtees</Link> became champion and is
          still the only person with world titles on two wheels and on four. In 1967 Clark
          won the <Link to="/races/191">Dutch Grand Prix</Link> with a new engine, the
          Cosworth DFV. It was its first race, and 154 more wins followed.
        </p>
      </section>

      <section className="section">
        <h2>The 1970s: danger and new ideas</h2>
        <p>
          Racing was still very dangerous. <Link to="/drivers/rindt">Jochen Rindt</Link>{' '}
          died at Monza in 1970 while leading the championship. Nobody passed his points
          in the last races, so he is the only champion who won the title after his
          death.
        </p>
        <p>
          In <Link to="/seasons/1976">1976</Link>{' '}
          <Link to="/drivers/lauda">Niki Lauda</Link> was badly burned in a crash in
          Germany, and was back in the car six weeks later.{' '}
          <Link to="/drivers/hunt">James Hunt</Link> still took the title, by one point.
          That same year Tyrrell won in Sweden with a car that had six wheels. Renault
          brought the turbo engine in 1977 and won with it for the first time in{' '}
          <Link to="/races/359">France in 1979</Link>.
        </p>
      </section>

      <section className="section">
        <h2>The 1980s: turbo power</h2>
        <p>
          In 1981 McLaren raced one of the first cars with a body made of carbon fibre,
          the material of every Formula 1 car today. In 1983{' '}
          <Link to="/drivers/piquet">Nelson Piquet</Link> was the first champion with a
          turbo engine. A year later Lauda beat{' '}
          <Link to="/drivers/prost">Alain Prost</Link> by half a point, still the
          smallest gap ever.
        </p>
        <p>
          Then came the rivalry of Prost and{' '}
          <Link to="/drivers/senna">Ayrton Senna</Link>. As team-mates at{' '}
          <Link to="/teams/mclaren">McLaren</Link> in{' '}
          <Link to="/seasons/1988">1988</Link> they won 15 of the 16 races, and Senna took
          the title. Turbo engines were banned after that season.
        </p>
      </section>

      <section className="section">
        <h2>The 1990s: computers and a turning point</h2>
        <p>
          Cars now had electronics that helped the driver, such as suspension that
          adjusted itself. Most of these helpers were banned for 1994. In the same year{' '}
          <Link to="/drivers/ratzenberger">Roland Ratzenberger</Link> and Ayrton Senna
          died on the same weekend, at the{' '}
          <Link to="/races/589">San Marino Grand Prix</Link>. Safety became the most
          important question of the sport.
        </p>
        <p>
          <Link to="/drivers/michael_schumacher">Michael Schumacher</Link> won the titles
          of 1994 and 1995 with Benetton, and then moved to Ferrari, which had been
          without a drivers’ title since 1979.
        </p>
      </section>

      <section className="section">
        <h2>The 2000s: Schumacher and Ferrari</h2>
        <p>
          Schumacher and <Link to="/teams/ferrari">Ferrari</Link> won five titles in a
          row from 2000 to 2004. <Link to="/drivers/alonso">Fernando Alonso</Link> and
          Renault ended that in 2005.
        </p>
        <p>
          In 2008 <Link to="/drivers/massa">Felipe Massa</Link> won the{' '}
          <Link to="/races/841">last race in Brazil</Link>, but{' '}
          <Link to="/drivers/hamilton">Lewis Hamilton</Link> finished fifth and was
          champion by one point. A year later Brawn, a team saved from closing just before
          the season, won both titles in the only year it raced.
        </p>
      </section>

      <section className="section">
        <h2>The 2010s: two teams in front</h2>
        <p>
          <Link to="/drivers/vettel">Sebastian Vettel</Link> and{' '}
          <Link to="/teams/red_bull">Red Bull</Link> won every title from 2010 to 2013. In
          2014 hybrid engines arrived, which combine a smaller turbo engine with electric
          power. <Link to="/teams/mercedes">Mercedes</Link> built the best one and won
          eight team titles in a row.
        </p>
        <p>
          Since 2018 every car has the halo, a strong bar that protects the head of the
          driver.
        </p>
      </section>

      <section className="section">
        <h2>The 2020s: a new generation</h2>
        <p>
          In 2020 Hamilton won a seventh title, as many as Schumacher. In 2021 Hamilton
          and <Link to="/drivers/max_verstappen">Max Verstappen</Link> came to the{' '}
          <Link to="/races/1095">last race</Link> with the same number of points, and
          Verstappen won it. Three more titles followed. In{' '}
          <Link to="/seasons/2023">2023</Link> Red Bull won all races but one.
        </p>
        <p>
          A limit on what teams may spend and new rules for the cars brought the others
          closer. McLaren won the team title of 2024, its first since 1998, and{' '}
          <Link to="/drivers/norris">Lando Norris</Link> the drivers’ title of 2025. In{' '}
          <Link to="/seasons/2026">2026</Link> cars and engines were new again, and{' '}
          <Link to="/drivers/antonelli">Andrea Kimi Antonelli</Link> became the youngest
          champion of all time, at the age of 20.
        </p>
      </section>
    </article>
  )
}

export default Story
