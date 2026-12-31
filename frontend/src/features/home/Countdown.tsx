// The time that is left, in days, hours, minutes and seconds.
function Countdown({ milliseconds }: { milliseconds: number }) {
  if (milliseconds <= 0) {
    return <p className="countdown__started">The race should have started.</p>
  }

  const seconds = Math.floor(milliseconds / 1000)
  const parts = [
    { label: 'Days', value: Math.floor(seconds / 86400) },
    { label: 'Hours', value: Math.floor(seconds / 3600) % 24 },
    { label: 'Minutes', value: Math.floor(seconds / 60) % 60 },
    { label: 'Seconds', value: seconds % 60 },
  ]

  return (
    <div className="countdown" role="timer" aria-label="Time until the race">
      {parts.map((part) => (
        <div key={part.label}>
          <span className="countdown__value">{part.value}</span>
          <span className="countdown__label">{part.label}</span>
        </div>
      ))}
    </div>
  )
}

export default Countdown
