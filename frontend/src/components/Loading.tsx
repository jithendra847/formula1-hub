import './Loading.css'
import './Page.css'

// Grey bars in place of content that is on its way.
export function Loading({ text }: { text: string }) {
  return (
    <div className="loading" role="status">
      <p className="loading__text">{text}</p>
      {[1, 2, 3, 4].map((row) => (
        <div key={row} className="placeholder loading__row" />
      ))}
    </div>
  )
}

// The same for a whole page, with a bar for its title.
export function LoadingPage({ text }: { text: string }) {
  return (
    <div className="page">
      <div className="placeholder loading__title" />
      <Loading text={text} />
    </div>
  )
}
