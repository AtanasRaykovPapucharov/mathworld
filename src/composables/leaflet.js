// Leaflet и markercluster се зареждат само веднъж за цялото приложение.
// markercluster разширява глобалния обект L при първото зареждане на модула. Ако при всяко отваряне на картата
// се правеше ново копие на L, второто копие нямаше да има markerClusterGroup и маркерите изчезваха.
let ready = null
export function loadLeaflet () {
  if (!ready) {
    ready = (async () => {
      const LNS = await import('leaflet')
      const L = { ...LNS }
      window.L = L
      await import('leaflet.markercluster')
      return L
    })()
  }
  return ready
}
