import * as L from 'leaflet'
import { maplibreGL } from '@maplibre/maplibre-gl-leaflet'
import { setWorkerUrl } from 'maplibre-gl'
import workerUrl from 'maplibre-gl/dist/maplibre-gl-worker.mjs?worker&url'

import 'leaflet/dist/leaflet.css'
import 'maplibre-gl/dist/maplibre-gl.css'

setWorkerUrl(workerUrl)

// ------- MAP STARTER ------- //
const map = L.map('leaflet-map', {
    zoomControl: false
}).setView([35.69, -51.39], 5)

// ------- CUSTOM PIN MARKER FOR MAP ------- //
const weatherMarkerIcon = L.divIcon({
    className: "",
    html: `
        <div class="weather-marker">
            <div class="weather-marker-pulse"></div>
            <div class="weather-marker-pulse pulse-delay"></div>

            <svg class="weather-marker-pin" viewBox="0 0 48 58">
                <path
                    d="M24 2C12.4 2 3 11.4 3 23C3 38 24 56 24 56S45 38 45 23C45 11.4 35.6 2 24 2Z"
                    fill="#C5E85A"
                    stroke="#101312"
                    stroke-width="2.5"
                />
                <circle cx="24" cy="23" r="8" fill="#101312"/>
                <circle cx="24" cy="23" r="3" fill="#C5E85A"/>
            </svg>
        </div>
    `,
    iconSize: [28, 36],
    iconAnchor: [14, 35]
})

// ------- ATTACHING THE MARKER TO MAP ------- //
let selectedMarker = L.marker([35.69, 51.39], {
    icon: weatherMarkerIcon,
    interactive: false
}).addTo(map)

// ------- MAP STYLE ------- //
const mapStyleLayer = maplibreGL({
    style: 'https://tiles.openfreemap.org/styles/positron'
}).addTo(map)

const mapLibreMap = mapStyleLayer.getMaplibreMap()

// ------- SWITCHING MAP STYLE ------- //
const switchModeMenu = document.getElementById('switchMode')
const mapStylePopup = document.getElementById('mapStylePopup')
const mapStyleButtons = document.querySelectorAll(".map-style-option")
const styleCheck = document.querySelectorAll("style-check")

mapStyleButtons.forEach((val) => {

    val.addEventListener("click", function () {

        mapStyleButtons.forEach((btn) => {
            btn.classList.remove("activeStyle")
            btn.children[0].classList.add("hidden")
        })

        let tempMode = val.getAttribute("data-style")
        mapLibreMap.setStyle(
            `https://tiles.openfreemap.org/styles/${tempMode}`
        )

        val.classList.add("activeStyle")
        val.children[0].classList.remove("hidden")

        mapStylePopup.classList.add("hidden")
    })
})

switchModeMenu.addEventListener("click", () => {
    mapStylePopup.classList.remove("hidden")
})

// ------- ZOOM In / OUT ------- //
const selectZoomIn = document.getElementById("selectZoomIn")
const selectZoomOut = document.getElementById("selectZoomOut")

selectZoomIn.addEventListener("click", () => {
    map.zoomIn()
})

selectZoomOut.addEventListener("click", () => {
    map.zoomOut()
})

// ------- CONNECTING TO API STRUCTURE------- //
let data
async function getAPI(url, signal) {

    try {
        let response = await fetch(url, { signal })
        if (response.ok) {
            data = await response.json()
            return data

        } else {
            throw new Error('Weather API request failed')
        }
    }
    catch (error) {
        if (error.name === "AbortError") return

        console.error("API error:", error)
        throw error
    }
}

// ------- VALUES RESET ------- //
function clearWeatherValues() {
    selectTime.innerText = "--"
    selectName.innerText = "--"
    selectLat.innerText = "--"
    selectLong.innerText = "--"
    selectElevation.innerText = "--"

    selectTemperature.innerText = "--"
    selectHigh.innerText = "--"
    selectLow.innerText = "--"
    selectFell.innerText = "--"

    selectHumidity.innerText = "--"
    selectDew.innerText = "--"
    selectWindSpeed.innerText = "--"
    selectWindDirection.innerText = "--"
    selectNWGust.innerText = "--"

    selectUVIndex.innerText = "--"
    selectUVDescription.innerText = "--"
    selectVis.innerText = "--"
    selectVisDescription.innerText = "--"

    selectPrecipitation.innerText = "--"
    selectPrssure.innerText = "--"
    selectPrecipitationChance.innerText = "--"

    selectWeatherDescription.innerText = "--"

    selectNameHourly.innerText = "--"
    selectNameDaily.innerText = "--"

    hourlyForecastList.innerHTML = "--"
    dailyForecastList.innerHTML = "--"
}

// ------- CLICKING ON MAP ENGINE ------- //
let targetLat = ""
let targetLong = ""
const skeletonHolders = document.querySelectorAll(".skeleton")
map.on("click", function (event) {
    targetLat = event.latlng.lat
    targetLong = event.latlng.lng

    selectedMarker.setLatLng([targetLat, targetLong])

    clearWeatherValues()

    let toast = sendToast("Updating weather...")

    skeletonHolders.forEach((val) => {
        val.classList.add("skeleton")
    })

    Promise.all([
        openMeteo(),
        photonReverse()
    ])
        .then(() => {
            renderValue()

            map.flyTo([targetLat, targetLong], 12, {
                duration: 1.5,
                easeLinearity: 0.25
            })
        })
        .catch((error) => {
            console.error("Location update failed:", error)
            sendToast("Unable to update location. Please try again.")
        })
        .finally(() => {
            skeletonHolders.forEach((val) => {
                val.classList.remove("skeleton")
            })

            toast.remove()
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
let hourlyPressure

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
    &hourly=temperature_2m,apparent_temperature,weather_code,precipitation_probability,precipitation,wind_speed_10m,uv_index,visibility,pressure_msl
    &daily=weather_code,temperature_2m_max,temperature_2m_min,uv_index_max,sunrise,sunset,precipitation_sum,precipitation_probability_max,wind_speed_10m_max
    &forecast_days=7
    &timezone=auto
    &temperature_unit=celsius
    &wind_speed_unit=kmh
    &precipitation_unit=mm`.replace(/\s/g, ''))

    temperature = tempAPI.current.temperature_2m
    feelsLike = tempAPI.current.apparent_temperature
    weatherCode = tempAPI.current.weather_code
    isDay = tempAPI.current.is_day
    weatherDescription = tempAPI.current.weather_code
    timeLive = tempAPI.current.time.split("T")[1]

    humidity = tempAPI.current.relative_humidity_2m
    windSpeed = tempAPI.current.wind_speed_10m
    windDirection = tempAPI.current.wind_direction_10m
    windGusts = tempAPI.current.wind_gusts_10m
    pressure = tempAPI.current.pressure_msl
    precipitation = tempAPI.current.precipitation
    cloudCover = tempAPI.current.cloud_cover
    dewPoint = tempAPI.current.dew_point_2m
    hourlyPressure = tempAPI.hourly.pressure_msl
    hourlyTimes = tempAPI.hourly.time

    currentTimeIndex = hourlyTimes.findIndex(val => val.split("T")[1].slice(0, 2) === timeLive.slice(0, 2))

    hourlyTemperatures = tempAPI.hourly.temperature_2m
    hourlyFeelsLike = tempAPI.hourly.apparent_temperature
    hourlyWeatherCodes = tempAPI.hourly.weather_code
    hourlyPrecipitation = tempAPI.hourly.precipitation
    hourlyPrecipitationProbability = tempAPI.hourly.precipitation_probability
    hourlyWindSpeeds = tempAPI.hourly.wind_speed_10m

    forecastDays = tempAPI.daily.time
    dailyWeatherCodes = tempAPI.daily.weather_code
    dailyMaxTemperatures = tempAPI.daily.temperature_2m_max
    dailyMinTemperatures = tempAPI.daily.temperature_2m_min
    dailyUVIndexes = tempAPI.daily.uv_index_max
    hourlyVis = tempAPI.hourly.visibility
    dailySunrises = tempAPI.daily.sunrise
    dailySunsets = tempAPI.daily.sunset
    dailyPrecipitation = tempAPI.daily.precipitation_sum
    dailyPrecipitationProbability = tempAPI.daily.precipitation_probability_max

    dailyMaxWindSpeeds = tempAPI.daily.wind_speed_10m_max

    latitude = tempAPI.latitude
    longitude = tempAPI.longitude
    timezone = tempAPI.timezone
    elevation = tempAPI.elevation
}

// ------- FETCHING THE NAME BY COORDINATES ------- //
async function photonReverse() {
    let tempApi = await getAPI(`https://photon.komoot.io/reverse?lat=${targetLat}&lon=${targetLong}`)

    cityName =
        tempApi?.features?.[0]?.properties?.city ||
        tempApi?.features?.[0]?.properties?.name ||
        tempApi?.features?.[0]?.properties?.county ||
        "Unknown Location"
}

let dataForward
let searchRequest = 0

// ------- FETCHING THE COORDINATES BY NAME ------- //
async function photonForward(sendName, currentRequestId) {

    searchController = new AbortController()

    let tempAPI = await getAPI(
        `https://photon.komoot.io/api/?q=${encodeURIComponent(sendName)}&limit=5`,
        searchController.signal
    )

    if (currentRequestId !== searchRequest) return false
    if (!tempAPI) {
        console.log("Photon request failed")
        return false
    }
    dataForward = tempAPI

    return true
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
        "N", "NE", "E", "SE",
        "S", "SW", "W", "NW"
    ]

    return directions[Math.round(degrees / 45) % 8]
}

// ------- WIND COMPASS SVG GENERATOR ------- //
function createWindCompass(degrees) {

    let rotation = ((degrees % 360) + 360) % 360

    return `
        <svg viewBox="0 0 140 140"
            class="h-37.5 w-37.5"
            role="img"
            aria-label="Wind direction: ${rotation} degrees">

            <circle cx="70" cy="70" r="54"
                fill="none" stroke="#3A423B"
                stroke-width="1.5" opacity="0.7" />

            <!-- Ticks -->
            <path d="M70 16v7M117 70h7M70 124v7M16 70h7"
                stroke="#929B91" stroke-width="1.5"
                stroke-linecap="round" opacity="0.75" />

            <path d="M105.4 34.6l2.8-2.8M105.4 105.4l2.8 2.8M34.6 105.4l-2.8 2.8M34.6 34.6l-2.8-2.8"
                stroke="#3A423B" stroke-width="1.5"
                stroke-linecap="round" />

            <!-- Labels -->
            <text x="70" y="12" text-anchor="middle" font-size="8.5" fill="#929B91">N</text>
            <text x="128" y="73" text-anchor="middle" font-size="8.5" fill="#929B91">E</text>
            <text x="70" y="135" text-anchor="middle" font-size="8.5" fill="#929B91">S</text>
            <text x="12" y="73" text-anchor="middle" font-size="8.5" fill="#929B91">W</text>

            <!-- Dynamic needle -->
            <g transform="rotate(${rotation} 70 70)">
                <polygon points="70,20 64.5,70 75.5,70" fill="#C5E85A" />
                <polygon points="64.5,70 75.5,70 70,88"
                    fill="#929B91" opacity="0.5" />
            </g>

            <circle cx="70" cy="70" r="4.5"
                fill="#101312" stroke="#3A423B" stroke-width="1.5" />
        </svg>
    `
}

// ------- HUMIDITY SVG GENERATOR ------- //
function createHumidityGauge(humidity) {
    let value = Math.max(0, Math.min(100, humidity))

    return `
        <svg viewBox="0 0 140 140" class="h-full w-full" role="img"
            aria-label="Humidity: ${value}%">

            <circle cx="70" cy="70" r="54"
                fill="none"
                stroke="#3A423B"
                stroke-width="9"
                opacity="0.45" />

            <circle cx="70" cy="70" r="54"
                fill="none"
                stroke="#C5E85A"
                stroke-width="9"
                stroke-linecap="round"
                pathLength="100"
                stroke-dasharray="${value} 100"
                transform="rotate(-90 70 70)"
                class="draw-chart" />
        </svg>
    `
}

// ------- HUMIDITY COMFORT ------- //
function getHumidityComfort(humidity) {
    if (humidity <= 30) return "Dry"
    if (humidity <= 40) return "Slightly Dry"
    if (humidity <= 60) return "Comfortable"
    if (humidity <= 70) return "Slightly Humid"
    if (humidity <= 80) return "Humid"
    return "Very Humid"
}

// ------- UV INDEX GAUGE SVG GENERATOR------- //
function createUVGauge(uvIndex) {
    let value = Math.max(0, Math.min(11, uvIndex))
    let percentage = (value / 11) * 100

    let angle = 180 - (value / 11) * 180
    let radians = angle * Math.PI / 180

    let centerX = 90
    let centerY = 92
    let needleLength = 56

    let needleX = centerX + needleLength * Math.cos(radians)
    let needleY = centerY - needleLength * Math.sin(radians)

    return `
        <svg viewBox="0 0 180 104" class="h-37.5 w-auto" role="img"
            aria-label="UV Index: ${value} out of 11">

            <!-- Background arc -->
            <path d="M20 92 A70 70 0 0 1 160 92"
                fill="none" stroke="#3A423B"
                stroke-width="9" stroke-linecap="round" opacity="0.45" />

            <!-- Progress arc -->
            <path d="M20 92 A70 70 0 0 1 160 92"
                fill="none" stroke="#C5E85A"
                stroke-width="9" stroke-linecap="round"
                pathLength="100"
                stroke-dasharray="${percentage} 100"
                class="draw-chart" />

            <!-- Gauge ticks -->
            <path d="M20 92H14M44.2 39.1 40.2 34.6M90 22V16M135.8 39.1l4-4.5M160 92h6"
                stroke="#929B91" stroke-width="1.4"
                stroke-linecap="round" opacity="0.7" />

            <!-- Needle -->
            <line x1="${centerX}" y1="${centerY}"
                x2="${needleX}" y2="${needleY}"
                stroke="#C5E85A" stroke-width="2.5"
                stroke-linecap="round" />

            <circle cx="90" cy="92" r="4"
                fill="#101312" stroke="#3A423B" stroke-width="1.5" />

            <!-- Scale labels -->
            <text x="16" y="103" text-anchor="middle"
                font-size="8" fill="#929B91">0</text>

            <text x="166" y="103" text-anchor="middle"
                font-size="8" fill="#929B91">11</text>
        </svg>
    `
}

// ------- UV PROTECTION ------- //
function getUVProtection(uvIndex) {
    if (uvIndex <= 2) return "No protection needed"
    if (uvIndex <= 5) return "Wear sunscreen"
    if (uvIndex <= 7) return "Extra protection"
    if (uvIndex <= 10) return "Avoid midday sun"
    return "Avoid sun exposure"
}

// ------- DAYLIGHT ARC SVG GENERATOR ------- //
function createDaylightGauge(sunrise, sunset, currentTime) {
    function getMinutes(time) {
        let clock = time.split("T").pop().slice(0, 5)
        let [hours, minutes] = clock.split(":").map(Number)

        return hours * 60 + minutes
    }

    let sunriseMinutes = getMinutes(sunrise)
    let sunsetMinutes = getMinutes(sunset)
    let currentMinutes = getMinutes(currentTime)

    let daylightDuration = sunsetMinutes - sunriseMinutes

    let progress = Math.max(
        0,
        Math.min(1, (currentMinutes - sunriseMinutes) / daylightDuration)
    )

    let angle = Math.PI * progress
    let sunX = 100 - 78 * Math.cos(angle)
    let sunY = 88 - 78 * Math.sin(angle)

    let isDaylight = currentMinutes >= sunriseMinutes &&
        currentMinutes <= sunsetMinutes

    return `
        <svg viewBox="0 0 200 112" class="h-37.5 w-auto" role="img"
            aria-label="Daylight from ${sunrise} to ${sunset}">

            <!-- Background arc -->
            <path d="M22 88 A78 78 0 0 1 178 88"
                fill="none" stroke="#3A423B"
                stroke-width="1.5" stroke-dasharray="3 5"
                opacity="0.75" />

            <!-- Baseline -->
            <line x1="8" y1="88" x2="192" y2="88"
                stroke="#3A423B" stroke-width="1.5" opacity="0.8" />

            <!-- Sunrise marker -->
            <circle cx="22" cy="88" r="2.2" fill="#929B91" />

            <!-- Sunset marker -->
            <circle cx="178" cy="88" r="2.2"
                fill="#541F32" stroke="#8A4258" stroke-width="0.8" />

            ${isDaylight ? `
                <!-- Dynamic sun -->
                <circle cx="${sunX}" cy="${sunY}" r="6"
                    fill="#C5E85A" />

                <path d="
                    M${sunX} ${sunY - 12}v4
                    M${sunX + 10.5} ${sunY}h4
                    M${sunX + 7.2} ${sunY - 7.2}l3-3
                    M${sunX - 7.2} ${sunY - 7.2}l-3-3
                "
                    stroke="#C5E85A" stroke-width="1.8"
                    stroke-linecap="round" />
            ` : ""}

            <!-- Sunrise and sunset times -->
            <text x="22" y="104" text-anchor="middle"
                font-size="9" fill="#929B91">${sunrise.slice(-5)}</text>

            <text x="178" y="104" text-anchor="middle"
                font-size="9" fill="#929B91">${sunset.slice(-5)}</text>
        </svg>
    `
}

// ------- DAYLIGHT DETAILS ------- //
function getDaylightDetails(sunrise, sunset, currentTime) {

    function getMinutes(time) {
        let clock = time.includes("T") ? time.split("T")[1] : time
        let [hours, minutes] = clock.slice(0, 5).split(":").map(Number)

        return hours * 60 + minutes
    }

    function formatDuration(minutes) {
        let hours = Math.floor(minutes / 60)
        let remainingMinutes = minutes % 60

        return `${hours}H ${String(remainingMinutes).padStart(2, "0")}M`
    }

    function formatTime(minutes) {
        let hours = Math.floor(minutes / 60)
        let mins = minutes % 60

        return `${String(hours).padStart(2, "0")}:${String(mins).padStart(2, "0")}`
    }

    let sunriseMinutes = getMinutes(sunrise)
    let sunsetMinutes = getMinutes(sunset)
    let currentMinutes = getMinutes(currentTime)

    let daylightDuration = sunsetMinutes - sunriseMinutes
    let solarNoon = Math.floor((sunriseMinutes + sunsetMinutes) / 2)

    let remaining = ""

    if (currentMinutes < sunriseMinutes) {
        remaining = `Starts in ${formatDuration(sunriseMinutes - currentMinutes)}`
    } else if (currentMinutes < sunsetMinutes) {
        remaining = formatDuration(sunsetMinutes - currentMinutes)
    } else {
        remaining = "Daylight ended"
    }

    return {
        duration: formatDuration(daylightDuration),
        remaining: remaining,
        solarNoon: formatTime(solarNoon)
    }
}

// ------- PRECIPITATION CHART GENERATOR ------- //
function createPrecipitationChart(times, precipitation, startIndex) {
    let chartTimes = times.slice(startIndex, startIndex + 8)
    let chartValues = precipitation.slice(startIndex, startIndex + 8)

    let maxPrecipitation = Math.max(...chartValues, 0.1)

    let bars = chartValues.map((value, index) => {
        let height = value === 0
            ? 6
            : Math.max((value / maxPrecipitation) * 100, 6)

        let opacity = value === 0 ? "bg-primary/40" :
            value < maxPrecipitation * 0.4 ? "bg-primary/60" :
                value < maxPrecipitation * 0.75 ? "bg-primary/80" :
                    "bg-primary"

        let hour = chartTimes[index].split("T")[1].slice(0, 2)

        return `
            <div class="flex h-full min-w-0 flex-1 items-end"
                title="${hour}:00 · ${value.toFixed(1)} mm">

                <div class="bar-grow w-full rounded-[3px] ${opacity}"
                    style="height: ${height}%; animation-delay: ${index * 60}ms;">
                </div>
            </div>
        `
    }).join("")

    let labels = chartTimes.map(time => {
        let hour = time.split("T")[1].slice(0, 2)

        return `
            <span class="min-w-0 flex-1 text-center font-mono text-[9px] text-text-secondary">
                ${hour}
            </span>
        `
    }).join("")

    return `
        <div class="flex h-26 items-end gap-1.5 px-0.5" role="img"
            aria-label="Hourly precipitation forecast for the next 8 hours">
            ${bars}
        </div>

        <div class="flex gap-1.5 px-0.5">
            ${labels}
        </div>
    `
}

// ------- PRECIPITATION ADVICE ------- //
function getPrecipitationAdvice(precipitation, probability, startIndex) {
    let nextHoursPrecip = precipitation.slice(startIndex, startIndex + 8)
    let nextHoursProbability = probability.slice(startIndex, startIndex + 8)

    let maxRain = Math.max(...nextHoursPrecip, 0)
    let maxChance = Math.max(...nextHoursProbability, 0)

    if (maxChance >= 70 || maxRain >= 2) {
        return "Take an umbrella ☂"
    }

    if (maxChance >= 40 || maxRain >= 0.5) {
        return "Bring a light umbrella"
    }

    if (maxChance >= 20 || maxRain > 0) {
        return "Possible light rain"
    }

    return "No umbrella needed"
}

// ------- PRESSURE CHART SVG GENERATOR ------- //
function createPressureChart(pressures, startIndex) {
    let values = pressures.slice(startIndex, startIndex + 8)

    if (values.length < 2) return ""

    let minPressure = Math.min(...values)
    let maxPressure = Math.max(...values)

    // Prevent division by zero when all values are equal
    let range = maxPressure - minPressure || 1

    let points = values.map((value, index) => {
        let x = (index / (values.length - 1)) * 194

        let y = 40 - ((value - minPressure) / range) * 28

        return `${x},${y}`
    })

    let firstPoint = points[0].split(",")
    let lastPoint = points[points.length - 1].split(",")

    let areaPath = `
        M${firstPoint[0]} ${firstPoint[1]}
        ${points.slice(1).map(point => `L${point}`).join(" ")}
        L194 56 L0 56 Z
    `

    return `
        <svg viewBox="0 0 200 56"
            class="h-14 w-full"
            role="img"
            aria-label="Hourly atmospheric pressure trend">

            <!-- Reference line -->
            <line x1="0" y1="40" x2="200" y2="40"
                stroke="#3A423B" stroke-width="1"
                stroke-dasharray="2 4" opacity="0.8" />

            <!-- Pressure area -->
            <path d="${areaPath}"
                fill="#C5E85A" opacity="0.08" />

            <!-- Trend line -->
            <polyline points="${points.join(" ")}"
                fill="none" stroke="#C5E85A"
                stroke-width="2" stroke-linecap="round"
                stroke-linejoin="round" />

            <!-- Current pressure marker -->
            <circle cx="${lastPoint[0]}" cy="${lastPoint[1]}"
                r="3" fill="#C5E85A" />
        </svg>
    `
}

// ------- PRESSURE LEVEL ------- //
function getPressureLevel(pressure) {
    if (pressure < 1000) return "Low"
    if (pressure < 1020) return "Normal"
    return "High"
}

// ------- PRESSURE ADVICE ------- //
function getPressureAdvice(pressure) {
    if (pressure < 1000) return "Unsettled weather"
    if (pressure < 1020) return "Moderate conditions"
    return "Generally stable"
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
const humidityGauge = document.getElementById("humidityGauge")
const selectHumidityGauge = document.getElementById("selectHumidityGauge")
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
const selectNameInsight = document.getElementById("selectNameInsight")
const selectWindSpeedInsight = document.getElementById("selectWindSpeedInsight")
const windCompass = document.getElementById("windCompass")
const selectWindDirection1 = document.getElementById("selectWindDirection1")
const selectWindDirection2 = document.getElementById("selectWindDirection2")
const selectWindDegreeInsight = document.getElementById("selectWindDegreeInsight")
const selectWindGustsInsights = document.getElementById("selectWindGustsInsights")
const selectHumidityInsight = document.getElementById("selectHumidityInsight")
const selectDewPointInsight = document.getElementById("selectDewPointInsight")
const selectHumidityComfort = document.getElementById("selectHumidityComfort")
const selectUVIndexInsight = document.getElementById("selectUVIndexInsight")
const selectUVIndexDescriptionInsight = document.getElementById("selectUVIndexDescriptionInsight")
const uvGauge = document.getElementById("uvGauge")
const selectUVProtection = document.getElementById("selectUVProtection")
const daylightGauge = document.getElementById("daylightGauge")
const selectDaylightDuration = document.getElementById("selectDaylightDuration")
const selectDaylightRemaining = document.getElementById("selectDaylightRemaining")
const selectSolarNoon = document.getElementById("selectSolarNoon")
const selectPrecipitationInsight = document.getElementById("selectPrecipitationInsight")
const precipitationChart = document.getElementById("precipitationChart")
const selectExpectedPrecipitationInsight = document.getElementById("selectExpectedPrecipitationInsight")
const selectPrecipitationAdvice = document.getElementById("selectPrecipitationAdvice")
const selectPressureInsight = document.getElementById("selectPressureInsight")
const selectPressureInsight2 = document.getElementById("selectPressureInsight2")
const pressureChart = document.getElementById("pressureChart")
const selectPressureLevel = document.getElementById("selectPressureLevel")
const selectPressureAdvice = document.getElementById("selectPressureAdvice")

// ------- RENDERING THE VALUES ------- //
function renderValue() {
    hourlyForecastList.innerHTML = ""
    dailyForecastList.innerHTML = ""

    // ------- NAME
    selectName.innerText = cityName
    selectNameInsight.innerText = cityName
    selectNameHourly.innerText = cityName
    selectNameDaily.innerText = cityName

    // COORDINATES
    selectLat.innerText = targetLat.toFixed(2)
    selectLong.innerText = targetLong.toFixed(2)
    selectElevation.innerText = elevation

    // TIME
    selectTime.innerText = timeLive
    daylightGauge.innerHTML = createDaylightGauge(dailySunrises[0], dailySunsets[0], timeLive)
    let daylight = getDaylightDetails(dailySunrises[0], dailySunsets[0], timeLive)
    selectDaylightDuration.innerText = daylight.duration
    selectDaylightRemaining.innerText = daylight.remaining
    selectSolarNoon.innerText = daylight.solarNoon

    // TEMPERATURE
    selectHigh.innerText = dailyMaxTemperatures[0]
    selectLow.innerText = dailyMinTemperatures[0]
    selectFell.innerText = feelsLike
    selectTemperature.innerText = temperature
    selectWeatherDescription.innerText = getWeatherDescription(weatherCode)
    updateWeatherScene(weatherCode, isDay)

    // HUMIDITY
    selectHumidity.innerText = humidity
    selectHumidityInsight.innerText = humidity
    selectDew.innerText = dewPoint
    selectDewPointInsight.innerText = dewPoint
    humidityGauge.innerHTML = createHumidityGauge(humidity)
    selectHumidityGauge.innerText = humidity
    selectHumidityComfort.innerText = getHumidityComfort(humidity)

    // WIND
    selectWindSpeed.innerText = windSpeed
    selectWindSpeedInsight.innerText = windSpeed
    windCompass.innerHTML = createWindCompass(windDirection)
    selectNWGust.innerText = windGusts
    selectWindDirection.innerText = getWindDirection(windDirection)
    selectWindDirection1.innerText = getWindDirection(windDirection)
    selectWindDirection2.innerText = getWindDirection(windDirection)
    selectWindDegreeInsight.innerText = windDirection
    selectWindGustsInsights.innerText = windGusts

    // UV INDEX
    selectUVIndex.innerText = dailyUVIndexes[0]
    selectUVIndexInsight.innerText = dailyUVIndexes[0]
    selectUVDescription.innerText = getUVDescription(dailyUVIndexes[0])
    selectUVIndexDescriptionInsight.innerText = getUVDescription(dailyUVIndexes[0])
    uvGauge.innerHTML = createUVGauge(dailyUVIndexes[0])
    selectUVProtection.innerText = getUVProtection(dailyUVIndexes[0])

    // PRECIPITATION
    selectPrecipitation.innerText = dailyPrecipitation[0]
    selectPrecipitationInsight.innerText = dailyPrecipitation[0]
    selectPrecipitationChance.innerText = hourlyPrecipitationProbability[0]
    precipitationChart.innerHTML = createPrecipitationChart(hourlyTimes, hourlyPrecipitation, currentTimeIndex)
    selectExpectedPrecipitationInsight.innerText = dailyPrecipitation[0].toFixed(1)
    selectPrecipitationAdvice.innerText = getPrecipitationAdvice(hourlyPrecipitation, hourlyPrecipitationProbability, currentTimeIndex)

    // PRESSURE
    selectPrssure.innerText = pressure
    selectPressureInsight.innerText = pressure
    selectPressureInsight2.innerText = pressure
    pressureChart.innerHTML = createPressureChart(hourlyPressure, currentTimeIndex)
    selectPressureLevel.innerText = getPressureLevel(pressure)
    selectPressureAdvice.innerText = getPressureAdvice(pressure)

    // VISIBILITY
    selectVis.innerText = hourlyVis[0]
    selectVisDescription.innerText = getVisibilityDescription(hourlyVis[0])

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

// ------- MAP TOAST ------- //
let toastMessage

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

// ------- SEARCH TOAST ------- //
let searchToast

function showSearchToast() {
    searchToast?.remove()

    searchToast = document.createElement("div")

    searchToast.className = " fixed top-6 left-1/2 -translate-x-1/2 z-[9999] w-64 rounded-xl border border-border bg-surface px-4 py-3 shadow-xl"


    searchToast.innerHTML = `
        <p class="mb-2 text-sm font-medium text-text" >Searching locations..</p>

        <div class="h-1 overflow-hidden rounded-full bg-surface-hover">
            <div class="search-progress h-full w-2/5 rounded-full bg-primary"></div>
        </div>
    `

    document.body.append(searchToast)
}

function hideSearchToast() {
    searchToast?.remove()
    searchToast = null
}

// ------- SEARCH ENGINE ------- //
const globalSearch = document.getElementById("globalSearch")
const searchResults = document.getElementById('searchResults')
let searchTimer
let searchController

globalSearch.addEventListener("input", async () => {

    const searchValue = globalSearch.value

    clearTimeout(searchTimer)
    searchController?.abort()
    searchRequest++
    hideSearchToast()

    if (searchValue.trim().length < 3) {
        searchResults.classList.add("hidden")
        return
    }

    showSearchToast()
    searchResults.innerHTML = ""
    searchResults.classList.remove("hidden")

    searchTimer = setTimeout(async () => {

        let requestId = searchRequest

        let isLatest = await photonForward(searchValue, requestId)

        if (requestId !== searchRequest) return

        hideSearchToast()

        if (isLatest && dataForward) {
            searchSuggestionList()
        } else {
            searchResults.classList.add("hidden")
        }
        if (isLatest) {
            if (dataForward) {
                searchSuggestionList()
            } else {
                searchResults.classList.add("hidden")
            }
        }

    }, 500)
})

// ------- SUGGESTION LIST GENERATOR ------- //
function searchSuggestionList() {

    searchResults.innerHTML = ""

    if (!dataForward || !dataForward.features.length) {
        searchResults.classList.add("hidden")
        console.log("error2");

        return
    }

    for (let i = 0; i < dataForward.features.length; i++) {

        let _li2 = document.createElement("li")

        _li2.className = " flex items-center gap-3 px-4 py-3 cursor-pointer transition-colors duration-200 hover:bg-surface-hover"
        _li2.dataset.lat = dataForward.features[0].geometry.coordinates[1]
        _li2.dataset.long = dataForward.features[0].geometry.coordinates[0]
        _li2.dataset.name =
            dataForward.features[i].properties.name ||
            dataForward.features[i].properties.city ||
            "Unknown Location"
        _li2.addEventListener("click", function () {
            chooseCity(this)
        })

        _li2.innerHTML = `
            <div class="grid size-9 shrink-0 place-items-center rounded-lg bg-background" >
            <svg class="size-4 text-primary" viewBox="0 0 24 24"
                fill="none" stroke="currentColor" stroke-width="1.8"
                stroke-linecap="round" stroke-linejoin="round">
                <path d="M20 10c0 5-8 12-8 12S4 15 4 10a8 8 0 1 1 16 0Z" />
                <circle cx="12" cy="10" r="2.5" />
            </svg>
            </div>

            <div class="min-w-0 flex-1">
                <p class="truncate text-sm font-semibold text-text">
                    ${dataForward.features[i].properties.name || dataForward.features[i].properties.city || "Unknown location"}
                </p>
                <p class="truncate text-xs text-text-secondary">
                    ${[dataForward.features[i].properties.city, dataForward.features[i].properties.state, dataForward.features[i].properties.country]
                .filter(Boolean)
                .filter((value, index, array) => array.indexOf(value) === index)
                .join(", ")}
                </p>
            </div>
                    
            <svg class="size-4 shrink-0 text-text-secondary" viewBox="0 0 24 24"
                fill="none" stroke="currentColor" stroke-width="1.8"
                stroke-linecap="round" stroke-linejoin="round">
                <path d="M7 17 17 7M7 7h10v10"/>
            </svg>`

        searchResults.append(_li2)
    }
}

// ------- SELECTING A SUGGESTED CITY ------- //
function chooseCity(element) {
    targetLat = +element.getAttribute("data-lat")
    targetLong = +element.getAttribute("data-long")
    cityName = element.dataset.name

    sendToast()
    clearWeatherValues()

    skeletonHolders.forEach((val) => {
        if (!val.classList.contains("skeleton")) {
            val.classList.add("skeleton")
        }
    })

    openMeteo()
        .then(() => {
            renderValue()

            map.flyTo([targetLat, targetLong], 12, {
                duration: 1.5,
                easeLinearity: 0.25
            })

            selectedMarker.setLatLng([targetLat, targetLong])

            searchResults.classList.add("hidden")
            globalSearch.value = ""
        })
        .catch((error) => {
            console.error("Weather loading failed:", error)

            sendToast("Failed to load weather. Please try again.")
        })
        .finally(() => {
            skeletonHolders.forEach((val) => {
                val.classList.remove("skeleton")
            })

            toastMessage.remove()
        })
}

// ------- ON LOAD DATA ------- //
// async function loadInitialWeather() {

//     targetLat = 35.667652
//     targetLong = 51.403595
//     map.flyTo([targetLat, targetLong], 10, {
//         duration: 3,
//         easeLinearity: 0.25
//     })


//     skeletonHolders.forEach((val) => {
//         val.classList.add("skeleton")
//     })

//     try {

//         await Promise.all([
//             openMeteo(),
//             cityName = "Tehran"

//         ])

//         renderValue()

//     } catch (error) {

//         console.error("Initial weather loading failed:", error)

//     } finally {

//         skeletonHolders.forEach((val) => {
//             val.classList.remove("skeleton")
//         })

//     }
// }

// loadInitialWeather()

// ------- WEATHER SCENE ------- //
function updateWeatherScene(code, isDay) {

    const weatherScene = document.getElementById("weatherScene")
    const sceneDescription = document.getElementById("sceneDescription")

    weatherScene.classList.toggle("day", isDay === 1)
    weatherScene.classList.toggle("night", isDay === 0)

    const sceneClasses = [
        "scene-clear",
        "scene-partly",
        "scene-cloudy",
        "scene-rainy",
        "scene-snowy",
        "scene-stormy",
        "scene-foggy"
    ]

    let sceneClass
    let description

    if (code === 0) {
        sceneClass = "scene-clear"
        description = "Clear sky"
    }
    else if (code === 1 || code === 2) {
        sceneClass = "scene-partly"
        description = "Partly cloudy"
    }
    else if (code === 3) {
        sceneClass = "scene-cloudy"
        description = "Overcast sky"
    }
    else if ([45, 48].includes(code)) {
        sceneClass = "scene-foggy"
        description = "Foggy conditions"
    }
    else if ([51, 53, 55, 56, 57, 61, 63, 65, 66, 67, 80, 81, 82].includes(code)) {
        sceneClass = "scene-rainy"
        description = "Rain and drizzle"
    }
    else if ([71, 73, 75, 77, 85, 86].includes(code)) {
        sceneClass = "scene-snowy"
        description = "Snowfall"
    }
    else if ([95, 96, 99].includes(code)) {
        sceneClass = "scene-stormy"
        description = "Thunderstorm"
    }
    else {
        sceneClass = "scene-cloudy"
        description = "Variable conditions"
    }

    weatherScene.classList.remove(...sceneClasses)
    weatherScene.classList.add(sceneClass)

    sceneDescription.textContent = description
}

// ------- UPDATING LIVE TIME FOR USER ------- //
const localDate = document.getElementById("localDate")
const localTime = document.getElementById("localTime")
const localTimezone = document.getElementById("localTimezone")

function updateLocalClock() {
    const now = new Date()

    localDate.textContent = now.toLocaleDateString("en-US", {
        weekday: "short",
        month: "short",
        day: "numeric"
    }).toUpperCase()

    localTime.textContent = now.toLocaleTimeString("en-GB", {
        hour: "2-digit",
        minute: "2-digit",
        hour12: false
    })

    const timezone = Intl.DateTimeFormat("en", {
        timeZoneName: "short"
    }).formatToParts(now)

    localTimezone.textContent = timezone.find(part => part.type === "timeZoneName").value
}

updateLocalClock()
setInterval(updateLocalClock, 1000)