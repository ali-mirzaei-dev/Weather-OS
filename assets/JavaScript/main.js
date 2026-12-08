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
    style: 'https://tiles.openfreemap.org/styles/positron'

    // Dark: https://tiles.openfreemap.org/styles/dark
    // Light: https://tiles.openfreemap.org/styles/positron


}).addTo(map)

// ------- CONNECTING TO API STRUCTURE------- //
let data
async function getAPI(url) {

    try {
        let response = await fetch(url)
        if (response.ok) {
            data = await response.json()
            console.log(data);
            return data

        } else {
            throw new Error('Weather API request failed')
        }
    }
    catch (error) {
        console.error('Weather error:', error)
    }
}

// ------- SELECTING A LOCATION BY CLICKING ON THE MAP ------- //
let targetLat = ""
let targetLong = ""

map.on("click", function (event) {
    targetLat = event.latlng.lat
    targetLong = event.latlng.lng

    Promise.all([
        openMeteo(),
        photon()
    ]).then(() => renderValue())
})

// ------- DATA GATHERING ------- //
let temperature
let feelsLike
let weatherCode
let isDay
let weatherDescription
let timeLive
let cityName

let humidity
let windSpeed
let windDirection
let windGusts
let pressure
let precipitation
let cloudCover
let dewPoint

let hourlyTimes
let hourlyTemperatures
let hourlyFeelsLike
let hourlyWeatherCodes
let hourlyPrecipitation
let hourlyPrecipitationProbability
let hourlyWindSpeeds

let forecastDays
let dailyWeatherCodes
let dailyMaxTemperatures
let dailyMinTemperatures
let dailyUVIndexes
let hourlyVis
let dailySunrises
let dailySunsets
let dailyPrecipitation
let dailyPrecipitationProbability
let dailyMaxWindSpeeds

let latitude
let longitude
let timezone
let elevation

// ------- CONNECTING TO OPENMETEO API ------- //
async function openMeteo() {
    let tempAPI = await getAPI(`https://api.open-meteo.com/v1/forecast?
latitude=${targetLat}
&longitude=${targetLong}
&current=temperature_2m,apparent_temperature,dew_point_2m,weather_code,relative_humidity_2m,wind_speed_10m,wind_direction_10m,wind_gusts_10m,pressure_msl,precipitation,cloud_cover,is_day
&hourly=temperature_2m,apparent_temperature,weather_code,precipitation_probability,precipitation,wind_speed_10m,uv_index,visibility
&daily=weather_code,temperature_2m_max,temperature_2m_min,uv_index_max,sunrise,sunset,precipitation_sum,precipitation_probability_max,wind_speed_10m_max
&forecast_days=7
&timezone=auto
&temperature_unit=celsius
&wind_speed_unit=kmh
&precipitation_unit=mm`.replace(/\s/g, ''))

    temperature = data.current.temperature_2m
    feelsLike = data.current.apparent_temperature
    weatherCode = data.current.weather_code
    isDay = data.current.is_day
    weatherDescription = data.current.weather_code
    timeLive = data.current.time.split("T")[1]

    humidity = data.current.relative_humidity_2m
    windSpeed = data.current.wind_speed_10m
    windDirection = data.current.wind_direction_10m
    windGusts = data.current.wind_gusts_10m
    pressure = data.current.pressure_msl
    precipitation = data.current.precipitation
    cloudCover = data.current.cloud_cover
    dewPoint = data.current.dew_point_2m

    hourlyTimes = data.hourly.time
    hourlyTemperatures = data.hourly.temperature_2m
    hourlyFeelsLike = data.hourly.apparent_temperature
    hourlyWeatherCodes = data.hourly.weather_code
    hourlyPrecipitation = data.hourly.precipitation
    hourlyPrecipitationProbability = data.hourly.precipitation_probability
    hourlyWindSpeeds = data.hourly.wind_speed_10m

    forecastDays = data.daily.time
    dailyWeatherCodes = data.daily.weather_code
    dailyMaxTemperatures = data.daily.temperature_2m_max
    dailyMinTemperatures = data.daily.temperature_2m_min
    dailyUVIndexes = data.daily.uv_index_max
    hourlyVis = data.hourly.visibility
    dailySunrises = data.daily.sunrise
    dailySunsets = data.daily.sunset
    dailyPrecipitation = data.daily.precipitation_sum
    dailyPrecipitationProbability = data.daily.precipitation_probability_max
    dailyMaxWindSpeeds = data.daily.wind_speed_10m_max

    latitude = data.latitude
    longitude = data.longitude
    timezone = data.timezone
    elevation = data.elevation

    renderValue()


}

async function photon() {
    let tempApi = await getAPI(`https://photon.komoot.io/reverse?lat=${targetLat}&lon=${targetLong}`)

    cityName =
        tempApi?.features?.[0]?.properties?.city ||
        tempApi?.features?.[0]?.properties?.name ||
        tempApi?.features?.[0]?.properties?.county ||
        "Unknown Location"
    renderValue()
}

function getUVDescription(uvIndex) {
    if (uvIndex <= 2) return "Low"
    if (uvIndex <= 5) return "Moderate"
    if (uvIndex <= 7) return "High"
    if (uvIndex <= 10) return "Very High"
    return "Extreme"
}

function getVisibilityDescription(visibility) {
    let visibilityKm = visibility

    if (visibilityKm >= 1000) return "Excellent"
    if (visibilityKm >= 500) return "Good"
    if (visibilityKm >= 200) return "Moderate"
    if (visibilityKm >= 100) return "Poor"
    return "Very Poor"
}


// ------- RENDERING THE VALUES IN HTML ------- //
const selectTime = document.getElementById("selectTime")
const selectName = document.getElementById("selectName")
const selectLat = document.getElementById("selectLat")
const selectLong = document.getElementById("selectLong")
const selectElevation = document.getElementById("selectElevation")
const selectTemperature = document.getElementById("selectTemperature")
const selectHigh = document.getElementById("selectHigh")
const selectLow = document.getElementById("selectLow")
const selectFell = document.getElementById("selectFell")
const selectHumidity = document.getElementById("selectHumidity")
const selectDew = document.getElementById("selectDew")
const selectWindSpeed = document.getElementById("selectWindSpeed")
const selectNWGust = document.getElementById("selectNWGust")
const selectUVIndex = document.getElementById("selectUVIndex")
const selectUVDescription = document.getElementById("selectUVDescription")
const selectVis = document.getElementById("selectVis")
const selectVisDescription = document.getElementById("selectVisDescription")
const selectPrecipitation = document.getElementById("selectPrecipitation")
const selectPrssure = document.getElementById("selectPrssure")
const selectPrecipitationChance = document.getElementById("selectPrecipitationChance")
// const  = document.getElementById("")
// const  = document.getElementById("")
// const  = document.getElementById("")
// const  = document.getElementById("")
// const  = document.getElementById("")
// const  = document.getElementById("")
// const  = document.getElementById("")
// const  = document.getElementById("")
// const  = document.getElementById("")
// const  = document.getElementById("")
// const  = document.getElementById("")
// const  = document.getElementById("") 

function renderValue() {
    selectTime.innerText = timeLive
    selectName.innerText = cityName
    selectLat.innerText = targetLat.toFixed(2)
    selectLong.innerText = targetLong.toFixed(2)
    selectElevation.innerText = elevation
    selectHigh.innerText = dailyMaxTemperatures[0]
    selectLow.innerText = dailyMinTemperatures[0]
    selectFell.innerText = feelsLike
    selectTemperature.innerText = temperature
    selectHumidity.innerText = humidity
    selectDew.innerText = dewPoint
    selectWindSpeed.innerText = windSpeed
    selectNWGust.innerText = windGusts
    selectUVIndex.innerText = dailyUVIndexes[0]
    selectUVDescription.innerText = getUVDescription(dailyUVIndexes[0])
    selectVis.innerText = hourlyVis[0]
    selectVisDescription.innerText = getVisibilityDescription(hourlyVis[0])
    selectPrecipitation.innerText = dailyPrecipitation[0]
    selectPrssure.innerText = pressure
    selectPrecipitationChance.innerText = dailyPrecipitationProbability[0]
    // .innerText = 
    // .innerText = 
    // .innerText = 
    // .innerText = 
    // .innerText = 
    // .innerText = 
    // .innerText = 
    // .innerText = 


}
