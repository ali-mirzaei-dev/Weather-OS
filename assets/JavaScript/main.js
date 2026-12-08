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
const skeletonHolders = document.querySelectorAll(".skeleton")

function clearWeatherValues() {
    selectTime.innerText = ""
    selectName.innerText = ""
    selectLat.innerText = ""
    selectLong.innerText = ""
    selectElevation.innerText = ""

    selectTemperature.innerText = ""
    selectHigh.innerText = ""
    selectLow.innerText = ""
    selectFell.innerText = ""

    selectHumidity.innerText = ""
    selectDew.innerText = ""
    selectWindSpeed.innerText = ""
    selectWindDirection.innerText = ""
    selectNWGust.innerText = ""

    selectUVIndex.innerText = ""
    selectUVDescription.innerText = ""
    selectVis.innerText = ""
    selectVisDescription.innerText = ""

    selectPrecipitation.innerText = ""
    selectPrssure.innerText = ""
    selectPrecipitationChance.innerText = ""

    selectWeatherDescription.innerText = ""

    selectNameHourly.innerText = ""
    selectNameDaily.innerText = ""

    hourlyForecastList.innerHTML = ""
    dailyForecastList.innerHTML = ""
}

map.on("click", function (event) {
    targetLat = event.latlng.lat
    targetLong = event.latlng.lng

    sendToast()
    clearWeatherValues()


    skeletonHolders.forEach((val) => {
        if (!val.classList.contains("skeleton")) {
            val.classList.add("skeleton")
        }
    })

    Promise.all([
        openMeteo(),
        photon()
    ]).then(() => {
        renderValue()
        skeletonHolders.forEach((val) => {
            val.classList.remove("skeleton")
        })
        toastMessage.remove()
    })
})



// ------- DATA GATHERING ------- //
let temperature
let feelsLike
let weatherCode
let isDay
let weatherDescription
let timeLive
let currentTimeIndex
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

    currentTimeIndex = hourlyTimes.findIndex(val => val.split("T")[1].slice(0, 2) === timeLive.slice(0, 2))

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
}

async function photon() {
    let tempApi = await getAPI(`https://photon.komoot.io/reverse?lat=${targetLat}&lon=${targetLong}`)

    cityName =
        tempApi?.features?.[0]?.properties?.city ||
        tempApi?.features?.[0]?.properties?.name ||
        tempApi?.features?.[0]?.properties?.county ||
        "Unknown Location"
}

// ------- WRITING THE CUSTOM DESCRIPTION FOR UV INDEX ------- //
function getUVDescription(uvIndex) {
    if (uvIndex <= 2) return "Low"
    if (uvIndex <= 5) return "Moderate"
    if (uvIndex <= 7) return "High"
    if (uvIndex <= 10) return "Very High"
    return "Extreme"
}

// ------- WRITING THE CUSTOM DESCRIPTION FOR VISIBILITY ------- //
function getVisibilityDescription(visibility) {
    let visibilityKm = visibility

    if (visibilityKm >= 1000) return "Excellent"
    if (visibilityKm >= 500) return "Good"
    if (visibilityKm >= 200) return "Moderate"
    if (visibilityKm >= 100) return "Poor"
    return "Very Poor"
}

// ------- CONVERTING WEATHER CODES TO ICONS ------- //
function getWeatherIcon(code) {
    if (code === 0) return "sun"
    if (code <= 2) return "cloud-sun"
    if (code === 3) return "cloud"
    if (code === 45 || code === 48) return "cloud-fog"
    if (code >= 51 && code <= 55) return "cloud-drizzle"
    if (code >= 56 && code <= 67) return "cloud-rain"
    if (code >= 71 && code <= 77) return "cloud-snow"
    if (code >= 80 && code <= 82) return "cloud-rain"
    if (code >= 85 && code <= 86) return "cloud-snow"
    if (code >= 95) return "cloud-lightning"

    return "cloud"
}

// ------- SVG GENERATOR FOR ICONS ------- //
function createWeatherIcon(icon) {
    let icons = {
        sun: `
            <path d="M12 2v2" />
            <path d="m4.93 4.93 1.41 1.41" />
            <path d="M20 12h2" />
            <path d="m19.07 4.93-1.41 1.41" />
            <circle cx="12" cy="12" r="4" />
            <path d="M12 20v2" />
            <path d="m4.93 19.07 1.41-1.41" />
            <path d="M2 12h2" />
            <path d="m19.07 19.07-1.41-1.41" />
        `,
        "cloud-sun": `
            <path d="M12 2v2" />
            <path d="m4.93 4.93 1.41 1.41" />
            <path d="M20 12h2" />
            <path d="m19.07 4.93-1.41 1.41" />
            <path d="M15.947 12.65a4 4 0 0 0-5.925-4.128" />
            <path d="M13 22H7a5 5 0 1 1 4.9-6H13a3 3 0 0 1 0 6" />
        `,
        cloud: `
            <path d="M17.5 19H9a7 7 0 1 1 6.71-9h1.79a4.5 4.5 0 1 1 0 9" />
        `,
        "cloud-fog": `
            <path d="M17.5 15H9a7 7 0 1 1 6.71-9h1.79a4.5 4.5 0 1 1 0 9" />
            <path d="M3 19h18" />
            <path d="M5 22h14" />
        `,
        "cloud-drizzle": `
            <path d="M17.5 15H9a7 7 0 1 1 6.71-9h1.79a4.5 4.5 0 1 1 0 9" />
            <path d="M8 19v2" />
            <path d="M12 19v2" />
            <path d="M16 19v2" />
        `,
        "cloud-rain": `
            <path d="M17.5 15H9a7 7 0 1 1 6.71-9h1.79a4.5 4.5 0 1 1 0 9" />
            <path d="M8 18v4" />
            <path d="M16 18v4" />
            <path d="M12 20v2" />
        `,
        "cloud-snow": `
            <path d="M17.5 15H9a7 7 0 1 1 6.71-9h1.79a4.5 4.5 0 1 1 0 9" />
            <path d="m8 19 1 1-1 1" />
            <path d="m16 19-1 1 1 1" />
            <path d="M12 18v4" />
        `,
        "cloud-lightning": `
            <path d="M17.5 15H9a7 7 0 1 1 6.71-9h1.79a4.5 4.5 0 1 1 0 9" />
            <path d="m13 17-3 5h4l-2 4" />
        `
    }

    return `
        <svg class="icon relative size-5 text-text" viewBox="0 0 24 24"
             fill="none" stroke="currentColor" stroke-width="1.5"
             stroke-linecap="round" stroke-linejoin="round">
            ${icons[icon] || icons.cloud}
        </svg>
    `
}

// ------- WRITING THE CUSTOM DESCRIPTION FOR WEATHER CODES ------- //
function getWeatherDescription(code) {
    if (code === 0) return "Clear sky"
    if (code === 1) return "Mainly clear"
    if (code === 2) return "Partly cloudy"
    if (code === 3) return "Overcast"
    if (code === 45 || code === 48) return "Foggy"
    if (code >= 51 && code <= 55) return "Drizzle"
    if (code >= 56 && code <= 57) return "Freezing drizzle"
    if (code >= 61 && code <= 65) return "Rain"
    if (code >= 66 && code <= 67) return "Freezing rain"
    if (code >= 71 && code <= 75) return "Snowfall"
    if (code === 77) return "Snow grains"
    if (code >= 80 && code <= 82) return "Rain showers"
    if (code >= 85 && code <= 86) return "Snow showers"
    if (code === 95) return "Thunderstorm"
    if (code === 96 || code === 99) return "Thunderstorm with hail"

    return "Unknown conditions"
}

// ------- WEATHER DIRECTION FINDER ------- //
function getWindDirection(degrees) {
    const directions = [
        "N", "NNE", "NE", "ENE",
        "E", "ESE", "SE", "SSE",
        "S", "SSW", "SW", "WSW",
        "W", "WNW", "NW", "NNW"
    ]

    return directions[Math.round(degrees / 22.5) % 16]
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
const selectUVIndex = document.getElementById("selectUVIndex")
const selectUVDescription = document.getElementById("selectUVDescription")
const selectVis = document.getElementById("selectVis")
const selectVisDescription = document.getElementById("selectVisDescription")
const selectPrecipitation = document.getElementById("selectPrecipitation")
const selectPrssure = document.getElementById("selectPrssure")
const selectPrecipitationChance = document.getElementById("selectPrecipitationChance")
const selectNameHourly = document.getElementById("selectNameHourly")
const selectNameDaily = document.getElementById("selectNameDaily")
const hourlyForecastList = document.getElementById("hourlyForecastList")
const dailyForecastList = document.getElementById("dailyForecastList")
const selectWeatherDescription = document.getElementById("selectWeatherDescription")
const selectWindDirection = document.getElementById("selectWindDirection")
let selectWeatherIcon = document.getElementById("selectWeatherIcon")
selectWeatherIcon.outerHTML = createWeatherIcon(getWeatherIcon(weatherCode))
selectWindDirection.innerText = getWindDirection(windDirection)

// const  = document.getElementById("")

// ------- RENDERING THE VALUES ------- //
function renderValue() {
    hourlyForecastList.innerHTML = ""
    dailyForecastList.innerHTML = ""

    // ------- RENDERING THE STATIC VALUES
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
    selectNameHourly.innerText = cityName
    selectNameDaily.innerText = cityName
    selectWeatherDescription.innerText = getWeatherDescription(weatherCode)
    selectWindDirection.innerText = getWindDirection(windDirection)

    // .innerText = 

    // ------- HOURLY GENERATOR
    for (let i = currentTimeIndex; i < currentTimeIndex + 12; i++) {

        let _li = document.createElement("li")
        _li.className = `relative flex w-19.5 flex-none flex-col items-center gap-1.5 border-r border-border/40 px-2 py-4 last:border-r-0 sm:w-23.5 ${i === currentTimeIndex ? "bg-primary/6" : ""}`
        let forecastTime = hourlyTimes[i].split("T")[1]
        let forecastTemp = Math.round(hourlyTemperatures[i])
        let forecastPrecip = hourlyPrecipitationProbability[i]
        let forecastCode = hourlyWeatherCodes[i]
        let forecastIcon = getWeatherIcon(forecastCode)

        _li.innerHTML = `
          ${i === currentTimeIndex ? `
              <span class="absolute inset-x-0 top-0 h-0.5 bg-primary"></span>
              <span class="absolute inset-0 bg-primary/6"></span>
          ` : ""}

          <span class="relative font-mono text-[10px] ${i === currentTimeIndex ? "font-semibold text-primary" : "font-medium text-text-secondary"} tracking-[0.14em]">
              ${i === currentTimeIndex ? "NOW" : forecastTime}
          </span>

          ${createWeatherIcon(forecastIcon)}

          <span class="relative text-[15px] font-semibold tabular-nums">
              ${forecastTemp}°
          </span>

          <span class="relative flex items-center gap-0.5 text-[10px] text-text-secondary">
              <svg class="icon size-2.5" viewBox="0 0 24 24">
                  <path d="M12 22a7 7 0 0 0 7-7c0-2-1-3.9-3-5.5s-3.5-4-4-6.5c-.5 2.5-2 4.9-4 6.5S5 13 5 15a7 7 0 0 0 7 7" />
              </svg>
              ${forecastPrecip}%
          </span>`

        hourlyForecastList.append(_li)
    }


    // ------- 7-DAY FORECAST GENERATOR
    let weekMin = Math.min(...dailyMinTemperatures)
    let weekMax = Math.max(...dailyMaxTemperatures)
    let weekRange = weekMax - weekMin || 1

    for (let i = 0; i < 7; i++) {

        let _li2 = document.createElement("li")
        _li2.className = "flex items-center gap-3 border-b border-border/40 px-3 py-3 last:border-b-0"

        let forecastDay = i === 0
            ? "Today"
            : new Date(forecastDays[i] + "T00:00:00").toLocaleDateString("en-US", {
                weekday: "short"
            })

        let forecastCode = dailyWeatherCodes[i]
        let forecastIcon = getWeatherIcon(forecastCode)
        let forecastMin = Math.round(dailyMinTemperatures[i])
        let forecastMax = Math.round(dailyMaxTemperatures[i])
        let forecastAvg = (forecastMin + forecastMax) / 2
        let avgPosition = ((forecastAvg - weekMin) / weekRange) * 100
        let forecastPrecip = dailyPrecipitationProbability[i]

        let barLeft = ((forecastMin - weekMin) / weekRange) * 100
        let barWidth = ((forecastMax - forecastMin) / weekRange) * 100

        _li2.innerHTML = `

        <span class="w-12 shrink-0 text-sm font-semibold">${forecastDay}</span>

        <div class="flex w-9 shrink-0 justify-center">${createWeatherIcon(forecastIcon)}</div>

        <span class="w-10 shrink-0 text-xs text-text-secondary">${forecastPrecip}%</span>

        <div class="relative h-1.5 flex-1 rounded-full bg-surface-hover">

        <div class="absolute top-0 h-full rounded-full bg-primary" style="left: ${barLeft}%; width: ${barWidth}%"></div>

            <span class="absolute top-1/2 size-2 -translate-x-1/2 -translate-y-1/2 rounded-full bg-white ring-2 ring-primary" style="left: ${avgPosition}%"></span>
        </div>

        <span class="w-8 text-right text-sm font-semibold tabular-nums">${forecastMax}°</span>

        <span class="w-8 text-right text-sm text-text-secondary tabular-nums">${forecastMin}°</span>`

        dailyForecastList.append(_li2)
    }


}

// ------- TOAST ------- //
let toastMessage

// ------- TOAST ------- //
function sendToast(message = "Updating weather...") {

    toastMessage = document.createElement("div")

    toastMessage.className = `
        absolute inset-0 z-[1000]
        flex items-center justify-center
        rounded-2xl
        bg-background/35 backdrop-blur-[5px]
        opacity-0 transition-opacity duration-300
    `

    toastMessage.innerHTML = `
        <div class="
            flex flex-col items-center gap-4
            rounded-2xl border border-border
            bg-surface/95 px-10 py-8
            shadow-2xl
        ">
            <div class="relative flex size-14 items-center justify-center">

                <div class="
                    absolute inset-0 rounded-full
                    border-[3px] border-border
                "></div>

                <div class="
                    absolute inset-0 rounded-full
                    border-[3px] border-transparent
                    border-t-primary
                    animate-spin
                "></div>

                <svg class="size-6 text-primary" viewBox="0 0 24 24"
                    fill="none" stroke="currentColor"
                    stroke-width="1.8" stroke-linecap="round">
                    <path d="M12 3v2"/>
                    <path d="M12 19v2"/>
                    <path d="m4.93 4.93 1.42 1.42"/>
                    <path d="m17.65 17.65 1.42 1.42"/>
                    <path d="M3 12h2"/>
                    <path d="M19 12h2"/>
                    <path d="m4.93 19.07 1.42-1.42"/>
                    <path d="m17.65 6.35 1.42-1.42"/>
                </svg>
            </div>

            <div class="text-center">
                <p class="text-base font-semibold text-text">
                    ${message}
                </p>

                <p class="mt-1 text-xs text-text-secondary">
                    Fetching the latest conditions
                </p>
            </div>
        </div>
    `

    // Make the overlay cover the map
    document.getElementById("map").append(toastMessage)

    requestAnimationFrame(() => {
        toastMessage.classList.remove("opacity-0")
        toastMessage.classList.add("opacity-100")
    })

    return toastMessage
}