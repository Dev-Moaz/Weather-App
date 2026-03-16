// --- العناصر والبيانات الأساسية ---
const input = document.querySelector(".search-container .search-wrapper input");
const searchDiv = document.querySelector(".search-container .search-wrapper");
const settings = document.querySelector(".settings");
const dropDownMenu = document.querySelector(".dropdown-menu");
const switchMode = document.querySelector(".switch-btn");

let weatherDataGlobal; // لتخزين البيانات محلياً للتحويل السريع
let isImperial = false; // حالة نظام القياس

const weatherIcons = {
    0: "weather-app-main/assets/images/icon-sunny.webp",
    1: "weather-app-main/assets/images/icon-sunny.webp",
    2: "weather-app-main/assets/images/icon-partly-cloudy.webp",
    3: "weather-app-main/assets/images/icon-overcast.webp",
    45: "weather-app-main/assets/images/icon-overcast.webp",
    48: "weather-app-main/assets/images/icon-overcast.webp",
    51: "weather-app-main/assets/images/icon-rain.webp",
    53: "weather-app-main/assets/images/icon-rain.webp",
    55: "weather-app-main/assets/images/icon-rain.webp",
    61: "weather-app-main/assets/images/icon-rain.webp",
    63: "weather-app-main/assets/images/icon-rain.webp",
    65: "weather-app-main/assets/images/icon-rain.webp",
    80: "weather-app-main/assets/images/icon-rain.webp",
    81: "weather-app-main/assets/images/icon-rain.webp",
    82: "weather-app-main/assets/images/icon-rain.webp",
    71: "weather-app-main/assets/images/icon-snow.webp",
    73: "weather-app-main/assets/images/icon-snow.webp",
    75: "weather-app-main/assets/images/icon-snow.webp",
    77: "weather-app-main/assets/images/icon-snow.webp",
    85: "weather-app-main/assets/images/icon-snow.webp",
    86: "weather-app-main/assets/images/icon-snow.webp",
    95: "weather-app-main/assets/images/icon-storm.webp",
    96: "weather-app-main/assets/images/icon-storm.webp",
    99: "weather-app-main/assets/images/icon-storm.webp",
};

// --- دوال المساعدة (Helpers) ---

// معادلة التحويل للحرارة
const formatTemp = (c) => isImperial ? Math.round((c * 9/5) + 32) : Math.round(c);
// معادلة التحويل للسرعة (كم/س إلى ميل/س)
const formatWind = (k) => isImperial ? Math.round(k * 0.621371) : Math.round(k);

const convertTo12Hour = (time) => {
    let [hours, minutes] = time.split(':');
    hours = parseInt(hours);
    const period = hours >= 12 ? 'PM' : 'AM';
    hours = hours % 12 || 12;
    return `${hours} ${period}`;
};

// --- العمليات الأساسية ---

async function getCoords(cityName) {
    const geoUrl = `https://geocoding-api.open-meteo.com/v1/search?name=${cityName}&count=1&language=en&format=json`;
    const response = await fetch(geoUrl);
    const result = await response.json();
    if (result.results && result.results.length > 0) {
        return result.results[0];
    } else {
        alert("City Doesn't Exist Try Again!");
        return null;
    }
}

async function getWeatherData(lat, lon) {
    try {
        const url = `https://api.open-meteo.com/v1/forecast?latitude=${lat}&longitude=${lon}&current=temperature_2m,relative_humidity_2m,apparent_temperature,precipitation,wind_speed_10m&hourly=temperature_2m,weather_code&daily=weather_code,temperature_2m_max,temperature_2m_min&timezone=auto`;
        const response = await fetch(url);
        return await response.json();
    } catch (error) {
        console.error("An Error Happened:", error);
    }
}

function updateWeatherUI(cityName, weatherData) {
    const tempUnit = isImperial ? "°F" : "°C";
    const windUnit = isImperial ? "mph" : "km/h";
    
    const options = { weekday: 'long', month: 'short', day: 'numeric', year: 'numeric' };
    const dateObj = new Date(weatherData.current.time);

    document.querySelector(".temp-display .temp-value").textContent = `${formatTemp(weatherData.current.temperature_2m)}${tempUnit}`;
    document.querySelector(".city-name").textContent = cityName;
    document.querySelector(".current-date").textContent = dateObj.toLocaleDateString('en-US', options);
    
    document.querySelector("#humidity-value").textContent = `${weatherData.current.relative_humidity_2m}%`;
    document.querySelector("#feels-like-value").textContent = `${formatTemp(weatherData.current.apparent_temperature)}${tempUnit}`;
    document.querySelector("#precipitation-value").textContent = `${weatherData.current.precipitation} mm`;
    document.querySelector("#wind-speed-value").textContent = `${formatWind(weatherData.current.wind_speed_10m)} ${windUnit}`;
    
    document.querySelector(".range .high").textContent = `${formatTemp(weatherData.daily.temperature_2m_max[0])}`;
    document.querySelector(".range .low").textContent = `${formatTemp(weatherData.daily.temperature_2m_min[0])}${tempUnit}`;
}

function displayDailyForecast(weatherData) {
    const tempUnit = isImperial ? "°F" : "°C";
    const days = ["Sunday", "Monday", "Tuesday", "Wednesday", "Thursday", "Friday", "Saturday"];
    const todayName = new Date().toLocaleDateString('en-US', { weekday: 'long' });
    const week = [...days.slice(days.indexOf(todayName)), ...days.slice(0, days.indexOf(todayName))];

    const forecastContainer = document.querySelector(".forecast-row");
    const dayCardTemplate = document.querySelector(".day-card");
    forecastContainer.innerHTML = "";

    for (let i = 0; i < 7; i++) {
        let newCard = dayCardTemplate.cloneNode(true);
        newCard.querySelector(".day").textContent = week[i];
        newCard.querySelector("img").src = weatherIcons[weatherData.daily.weather_code[i]];
        newCard.querySelector(".high").textContent = `${formatTemp(weatherData.daily.temperature_2m_max[i])}${tempUnit}`;
        newCard.querySelector(".low").textContent = `${formatTemp(weatherData.daily.temperature_2m_min[i])}${tempUnit}`;
        forecastContainer.appendChild(newCard);
    }
}

function displayHourlyForecast(weatherData) {
    const tempUnit = isImperial ? "°F" : "°C";
    const now = new Date();
    const currentHour = now.getHours();
    
    const hourlyContainer = document.querySelector(".hourly-list");
    const hourlyItemTemplate = document.querySelector(".hourly-item");
    hourlyContainer.innerHTML = "";

    for (let i = 0; i < 8; i++) {
        const index = currentHour + i;
        let newHour = hourlyItemTemplate.cloneNode(true);
        
        const timeString = weatherData.hourly.time[index].split("T")[1].slice(0, 5);
        newHour.querySelector("span").textContent = convertTo12Hour(timeString);
        newHour.querySelector(".temp").textContent = `${formatTemp(weatherData.hourly.temperature_2m[index])}${tempUnit}`;
        newHour.querySelector("img").src = weatherIcons[weatherData.hourly.weather_code[index]];
        
        hourlyContainer.appendChild(newHour);
    }
}

// --- أحداث المستخدم (Events) ---

const searchButton = document.querySelector("#searchBtn");
searchButton.addEventListener("click", async () => {
    let cityName = input.value.trim();
    if (!cityName) return;

    const coords = await getCoords(cityName);
    if (coords) {
        weatherDataGlobal = await getWeatherData(coords.latitude, coords.longitude);
        // جعل أول حرف كبير في اسم المدينة
        const formattedName = coords.name; 
        updateWeatherUI(formattedName, weatherDataGlobal);
        displayDailyForecast(weatherDataGlobal);
        displayHourlyForecast(weatherDataGlobal);
    }
    input.value = "";
});

// ميزة التحويل Imperial / Metric
switchMode.addEventListener("click", () => {
    isImperial = !isImperial;
    switchMode.textContent = isImperial ? "Switch to Metric (°C)" : "Switch to Imperial (°F)";
    
    if (weatherDataGlobal) {
        const currentCity = document.querySelector(".city-name").textContent;
        updateWeatherUI(currentCity, weatherDataGlobal);
        displayDailyForecast(weatherDataGlobal);
        displayHourlyForecast(weatherDataGlobal);
    }
});

// تحسينات الواجهة
input.addEventListener("focus", () => searchDiv.style.border = "1px solid white");
input.addEventListener("blur", () => searchDiv.style.border = "none");
searchDiv.addEventListener("click", () => input.focus());
settings.addEventListener("click", () => dropDownMenu.classList.toggle("show"));

// التحميل المبدئي
window.addEventListener("load", () => {
    input.value = "Cairo, Egypt";
    searchButton.click();
});