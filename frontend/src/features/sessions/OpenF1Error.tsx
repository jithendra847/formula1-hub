import { LoadError } from '../../components/Message'

function OpenF1Error() {
  return (
    <LoadError reason="OpenF1 may be busy. It answers only 30 requests a minute, so please wait a moment." />
  )
}

export default OpenF1Error
