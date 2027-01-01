import '../../components/Loading.css'
import { usePhoto } from '../../services/wikipedia'
import './DriverPhoto.css'

type DriverPhotoProps = {
  name: string
  // The Wikipedia article about the driver.
  address: string
}

// The photo of a driver with its photographer. Without a free photo, nothing is shown.
function DriverPhoto({ name, address }: DriverPhotoProps) {
  const photo = usePhoto(address)

  if (photo.isPending) return <div className="placeholder driver-photo driver-photo--loading" />
  if (!photo.data) return null

  const { image, page, author, license } = photo.data
  return (
    <figure className="driver-photo">
      <img src={image} alt={name} />
      <figcaption>
        Photo: <a href={page}>{author}</a>, {license}
      </figcaption>
    </figure>
  )
}

export default DriverPhoto
