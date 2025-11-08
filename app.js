// Weather App JS
const apiKey = "ad7d4a16f14fa8a8d8033d2cd8a17499"; // <--- your API key

const cityInput = document.getElementById("cityInput");
const searchBtn = document.getElementById("searchBtn");
const weatherCard = document.getElementById("weatherCard");
const errorMsg = document.getElementById("errorMsg");

// Fullscreen toggle
document.getElementById('fullscreenBtn').onclick = function() {
  if (!document.fullscreenElement) {
    document.documentElement.requestFullscreen();
  } else {
    document.exitFullscreen();
  }
}

// Hourly Forecast Button
document.getElementById('hourlyBtn').onclick = async function() {
  const city = cityInput.value.trim();
  if (!city) return showError("Please enter a city name");
  await fetchHourlyForecast(city);
};

searchBtn.addEventListener("click", () => {
  const city = cityInput.value.trim();
  if (!city) return showError("Please enter a city name");
  fetchWeather(city);
});

cityInput.addEventListener("keyup", (e) => {
  if(e.key === "Enter") searchBtn.click();
});

// Fetch weather data from OpenWeatherMap
async function fetchWeather(city) {
  clearError();
  weatherCard.style.opacity = 0;
  try {
    const res = await fetch(
      `https://api.openweathermap.org/data/2.5/weather?q=${encodeURIComponent(city)}&units=metric&appid=${apiKey}`
    );
    if (!res.ok) {
      throw new Error("Invalid city name!");
    }
    const data = await res.json();
    renderWeather(data);
    // Hide hourlyWeather unless "Hourly Forecast" is clicked
    document.getElementById("hourlyWeather").innerHTML = "";
  } catch (e) {
    showError(e.message);
  }
}

// Render weather data to UI
function renderWeather(data) {
  document.getElementById("cityName").textContent = `${data.name}, ${data.sys.country}`;
  document.getElementById("temp").textContent = Math.round(data.main.temp);
  document.getElementById("humidity").textContent = data.main.humidity;
  document.getElementById("wind").textContent = data.wind.speed;
  const condition = data.weather[0].main;
  document.getElementById("condition").textContent = condition;

  // Weather icon
  document.getElementById("iconContainer").innerHTML = getWeatherIcon(condition);

  // Dynamic background
  setBackground(condition);

  // Placeholder AI summary
  getWeatherSummary(condition, Math.round(data.main.temp), data.name);

  weatherCard.style.opacity = 1;
}

// Weather icon using condition
function getWeatherIcon(condition) {
  switch (condition.toLowerCase()) {
    case "clear":   return '<i class="fas fa-sun text-yellow-400"></i>';
    case "clouds":  return '<i class="fas fa-cloud text-gray-500"></i>';
    case "rain":    return '<i class="fas fa-cloud-showers-heavy text-blue-400"></i>';
    case "drizzle": return '<i class="fas fa-cloud-rain text-blue-300"></i>';
    case "thunderstorm": return '<i class="fas fa-bolt text-yellow-500"></i>';
    case "snow":    return '<i class="fas fa-snowflake text-blue-200"></i>';
    case "mist":
    case "fog":
      return '<i class="fas fa-smog text-gray-400"></i>';
    default:        return '<i class="fas fa-question-circle text-gray-300"></i>';
  }
}

// Enhanced Dynamic background based on weather
function setBackground(condition) {
  const bg = document.getElementById("bg");
  switch (condition.toLowerCase()) {
    case "clear":
      bg.style.background = "linear-gradient(135deg,#ffe680,#87ceeb)";
      break;
    case "clouds":
      bg.style.background = "linear-gradient(135deg,#dbeafe,#6b7280)";
      break;
    case "rain":
    case "drizzle":
      bg.style.background = "linear-gradient(135deg,#7f9cf5,#63b3ed)";
      break;
    case "thunderstorm":
      bg.style.background = "linear-gradient(135deg,#d1d5db,#fde68a)";
      break;
    case "snow":
      bg.style.background = "linear-gradient(135deg,#f0f9ff,#cfe2f3)";
      break;
    case "mist":
    case "fog":
      bg.style.background = "linear-gradient(135deg,#cfd8dc,#90a4ae)";
      break;
    default:
      bg.style.background = "linear-gradient(135deg,#89f7fe 0%, #66a6ff 100%)";
  }
}

// Show error message
function showError(msg) {
  errorMsg.textContent = msg;
  errorMsg.classList.remove("hidden");
  weatherCard.style.opacity = 0;
}
// Clear error message
function clearError() {
  errorMsg.textContent = "";
  errorMsg.classList.add("hidden");
}

// Placeholder for AI weather summary generation
function getWeatherSummary(condition, temp, city) {
  let summary = `It's currently ${getConditionWord(condition)} in ${city}. The temperature is ${temp}°C. Enjoy your day!`;
  document.getElementById("aiSummary").textContent = summary;
}
function getConditionWord(cond) {
  switch (cond.toLowerCase()) {
    case "clear":   return "sunny";
    case "clouds":  return "cloudy";
    case "rain":    return "rainy";
    case "drizzle": return "light rain";
    case "thunderstorm": return "stormy";
    case "snow":    return "snowy";
    case "mist":
    case "fog":     return "foggy";
    default:        return cond.toLowerCase();
  }
}

// Hourly Forecast (next 24h in 3h intervals)
async function fetchHourlyForecast(city) {
  clearError();
  document.getElementById("hourlyWeather").innerHTML = "Loading...";
  try {
    const res = await fetch(
      `https://api.openweathermap.org/data/2.5/forecast?q=${encodeURIComponent(city)}&units=metric&appid=${apiKey}`
    );
    if (!res.ok) { throw new Error("Hourly forecast not found"); }
    const data = await res.json();
    renderHourly(data.list.slice(0, 8)); // next 24 hours (every 3 hours)
  } catch (e) {
    document.getElementById("hourlyWeather").innerHTML = `<span class="text-red-500">${e.message}</span>`;
  }
}

// Render Hourly Forecast
function renderHourly(hourlyArr) {
  let html = `<div class="grid grid-cols-2 sm:grid-cols-4 gap-2">`;
  for (let h of hourlyArr) {
    const time = new Date(h.dt * 1000).toLocaleTimeString([], {hour: '2-digit', minute:'2-digit'});
    html += `
      <div class="p-2 rounded bg-white bg-opacity-80 shadow text-center text-blue-700">
        <div>${time}</div>
        <div><img src="https://openweathermap.org/img/wn/${h.weather[0].icon}@2x.png" alt="${h.weather[0].main}" width="32"></div>
        <div>${Math.round(h.main.temp)}°C</div>
      </div>
    `;
  }
  html += `</div>`;
  document.getElementById("hourlyWeather").innerHTML = html;
}