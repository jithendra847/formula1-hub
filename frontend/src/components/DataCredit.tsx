import './DataCredit.css'

// The licence of our race data requires this credit on every page that shows it.
function DataCredit() {
  return (
    <p className="data-credit">
      Race data from{' '}
      <a href="https://github.com/jolpica/jolpica-f1">Jolpica F1</a>, licensed
      under{' '}
      <a href="https://creativecommons.org/licenses/by-nc-sa/4.0/">
        CC BY-NC-SA 4.0
      </a>
      . Schedule and session data from <a href="https://openf1.org">OpenF1</a>.
    </p>
  )
}

export default DataCredit
