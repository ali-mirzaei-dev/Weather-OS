import * as L from 'leaflet'
import { maplibreGL } from '@maplibre/maplibre-gl-leaflet'
import { setWorkerUrl } from 'maplibre-gl'
import workerUrl from 'maplibre-gl/dist/maplibre-gl-worker.mjs?worker&url'

import 'leaflet/dist/leaflet.css'
import 'maplibre-gl/dist/maplibre-gl.css'

setWorkerUrl(workerUrl)

const map = L.map('leaflet-map', {
    zoomControl: false
}).setView([35.69, 51.39], 5)

maplibreGL({
    style: 'https://tiles.openfreemap.org/styles/dark'

    // Dark: https://tiles.openfreemap.org/styles/dark
    // Light: https://tiles.openfreemap.org/styles/positron


}).addTo(map)


let targetLat = ""
let targetLong = ""

map.on("click", function (event) {
    targetLat = event.latlng.lat
    targetLong = event.latlng.lng
})