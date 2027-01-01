import { useIntroduction } from '../services/wikipedia'
import './About.css'
import './Loading.css'

// The start of a Wikipedia article. Without an answer from Wikipedia, only the link
// to the article is left, and the rest of the page works as usual.
function About({ address }: { address: string }) {
  const introduction = useIntroduction(address)
  const [first, second] = introduction.data ?? []

  // A short first paragraph needs the second one to tell enough.
  const paragraphs = first ? [first] : []
  if (first && second && first.length < 500) paragraphs.push(second)

  return (
    <div className="about">
      {introduction.isPending && <div className="placeholder about__placeholder" />}
      {paragraphs.map((paragraph) => (
        <p key={paragraph}>{paragraph}</p>
      ))}

      <p className="about__source">
        <a href={address}>Read more on Wikipedia</a>
        {paragraphs.length > 0 && (
          <>
            . This text is from there,{' '}
            <a href="https://creativecommons.org/licenses/by-sa/4.0/">CC BY-SA 4.0</a>.
          </>
        )}
      </p>
    </div>
  )
}

export default About
