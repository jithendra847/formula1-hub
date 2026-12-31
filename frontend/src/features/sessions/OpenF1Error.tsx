import { Message } from '../../components/Message'

function OpenF1Error() {
  return (
    <Message title="This data could not be loaded.">
      OpenF1 may be busy. It answers only 30 requests a minute, so please try again
      in a minute.
    </Message>
  )
}

export default OpenF1Error
