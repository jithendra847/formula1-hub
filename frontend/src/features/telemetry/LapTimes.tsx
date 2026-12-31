import { useSearchParams } from 'react-router-dom'
import Chart from '../../components/Chart'
import { Message } from '../../components/Message'
import '../../components/Section.css'
import Select from '../../components/Select'
import type { SessionDriver } from '../../types/openf1'
import { driverName } from '../../utils/format'
import OpenF1Error from '../sessions/OpenF1Error'
import FastestLapTable from './FastestLapTable'
import { lapsChart } from './laps'
import './telemetry.css'
import { useLaps } from './telemetryQueries'

type LapTimesProps = {
  sessionKey: string
  // In the order in which they finished.
  drivers: SessionDriver[]
}

function LapTimes({ sessionKey, drivers }: LapTimesProps) {
  const [searchParams, setSearchParams] = useSearchParams()
  const laps = useLaps(sessionKey)

  if (laps.isPending) return <Message title="Loading the lap times…" />
  if (laps.isError) return <OpenF1Error />
  if (laps.data.length === 0 || drivers.length < 2) {
    return <Message title="OpenF1 has no lap times for this session." />
  }

  // The chosen drivers are part of the address, for example ?first=3&second=81.
  // Without a choice, compare the best two.
  function chosenDriver(name: string) {
    const number = searchParams.get(name)
    return drivers.find((driver) => String(driver.driver_number) === number)
  }
  const first = chosenDriver('first') ?? drivers[0]
  const second = chosenDriver('second') ?? drivers[1]

  const options = drivers.map((driver) => ({
    value: String(driver.driver_number),
    label: driverName(driver),
  }))

  function choose(firstNumber: string | number, secondNumber: string | number) {
    setSearchParams(
      { view: 'laps', first: String(firstNumber), second: String(secondNumber) },
      { preventScrollReset: true },
    )
  }

  return (
    <>
      <section className="section">
        <h2 className="section__title">Two drivers, lap by lap</h2>
        <p className="section__text">
          A lower line is faster. Laps more than 10% slower than the fastest one are left
          out, such as pit stops and laps behind the safety car.
        </p>

        <div className="driver-choice">
          <Select
            label="First driver"
            value={String(first.driver_number)}
            options={options}
            onChange={(number) => choose(number, second.driver_number)}
          />
          <Select
            label="Second driver"
            value={String(second.driver_number)}
            options={options}
            onChange={(number) => choose(first.driver_number, number)}
          />
        </div>

        <Chart option={lapsChart(laps.data, first, second)} height={420} />
      </section>

      <section className="section">
        <h2 className="section__title">Fastest laps</h2>
        <p className="section__text">
          The best lap of each driver. OpenF1 also counts laps that were deleted for
          leaving the track, so a time can be faster than in the result.
        </p>
        <FastestLapTable laps={laps.data} drivers={drivers} />
      </section>
    </>
  )
}

export default LapTimes
