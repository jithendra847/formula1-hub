import './DataCredit.css'

// The licences of our data require this credit on every page that shows it.
function DataCredit() {
  return (
    <p className="data-credit">
      Race data from{' '}
      <a href="https://github.com/jolpica/jolpica-f1">Jolpica F1</a>, licensed
      under{' '}
      <a href="https://creativecommons.org/licenses/by-nc-sa/4.0/">
        CC BY-NC-SA 4.0
      </a>
      . Schedule and session data from <a href="https://openf1.org">OpenF1</a>. Circuit
      maps based on{' '}
      <a href="https://github.com/julesr0y/f1-circuits-svg">f1-circuits-svg</a>,{' '}
      <a href="https://creativecommons.org/licenses/by/4.0/">CC BY 4.0</a>.
    </p>
  )
}

export default DataCredit
