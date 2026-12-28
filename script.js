
// Get HTML Elements
const cityInput = document.getElementById("cityInput");
const searchBtn = document.getElementById("searchBtn");

const cityName = document.getElementById("cityName");
const temperature = document.getElementById("temperature");
const humidity = document.getElementById("humidity");
const windSpeed = document.getElementById("windSpeed");
const description = document.getElementById("description");
const weatherIcon = document.getElementById("weatherIcon");
const message = document.getElementById("message");

// Weather condition function
function getWeatherInfo(code) {

    const weatherConditions = {
        0: ["Clear Sky", "☀️"],
        1: ["Mainly Clear", "🌤️"],
        2: ["Partly Cloudy", "⛅"],
        3: ["Overcast", "☁️"],
        45: ["Foggy", "🌫️"],
        48: ["Foggy", "🌫️"],
        51: ["Light Drizzle", "🌦️"],
        53: ["Drizzle", "🌦️"],
        55: ["Heavy Drizzle", "🌧️"],
        61: ["Light Rain", "🌧️"],
        63: ["Moderate Rain", "🌧️"],
        65: ["Heavy Rain", "⛈️"],
        71: ["Light Snow", "❄️"],
        73: ["Snow", "❄️"],
        75: ["Heavy Snow", "❄️"],
        80: ["Rain Showers", "🌦️"],
        81: ["Rain Showers", "🌧️"],
        82: ["Heavy Rain Showers", "⛈️"],
        95: ["Thunderstorm", "⛈️"],
        96: ["Thunderstorm", "⛈️"],
        99: ["Thunderstorm", "⛈️"]
    };

    return weatherConditions[code] || ["Unknown Weather", "🌡️"];
}


// Main Weather Function
async function getWeather() {

    const city = cityInput.value.trim();

    // Check empty input
    if (city === "") {
        message.textContent = "Please enter a city name!";
        return;
    }

    message.textContent = "Loading weather data...";
    searchBtn.disabled = true;

    try {

        // Step 1: Get city coordinates
        const geoURL =
            `https://geocoding-api.open-meteo.com/v1/search?name=${encodeURIComponent(city)}&count=1&language=en&format=json`;

        const geoResponse = await fetch(geoURL);

        if (!geoResponse.ok) {
            throw new Error("Unable to connect to the server.");
        }

        const geoData = await geoResponse.json();

        if (!geoData.results || geoData.results.length === 0) {
            throw new Error("City not found! Please enter a valid city.");
        }

        const location = geoData.results[0];

        const latitude = location.latitude;
        const longitude = location.longitude;

        // Step 2: Get weather information
        const weatherURL =
            `https://api.open-meteo.com/v1/forecast?latitude=${latitude}&longitude=${longitude}&current=temperature_2m,relative_humidity_2m,weather_code,wind_speed_10m&temperature_unit=celsius&wind_speed_unit=kmh&timezone=auto`;

        const weatherResponse = await fetch(weatherURL);

        if (!weatherResponse.ok) {
            throw new Error("Unable to fetch weather information.");
        }

        const weatherData = await weatherResponse.json();

        // Step 3: Extract nested JSON data
        const current = weatherData.current;

        const temp = current.temperature_2m;
        const humidityValue = current.relative_humidity_2m;
        const wind = current.wind_speed_10m;
        const code = current.weather_code;

        // Step 4: Get weather description
        const weather = getWeatherInfo(code);

        // Step 5: Display weather information
        cityName.textContent =
            `${location.name}, ${location.country}`;

        temperature.textContent = `${temp}°C`;
        humidity.textContent = `${humidityValue}%`;
        windSpeed.textContent = `${wind} km/h`;

        description.textContent = weather[0];
        weatherIcon.textContent = weather[1];

        message.textContent = "";

    } catch (error) {

        message.textContent = error.message;

        console.error("Weather Error:", error);

    } finally {

        searchBtn.disabled = false;

    }
}


// Search Button Event
searchBtn.addEventListener("click", getWeather);


// Enter Key Event
cityInput.addEventListener("keydown", function(event) {

    if (event.key === "Enter") {
        getWeather();
    }

});
