document.addEventListener('DOMContentLoaded', () => {
    const API_KEY = 'dfa3f3a816dc45cb8af64920252208'; 
    const API_URL = 'https://api.weatherapi.com/v1/current.json';
    const FORECAST_API_URL = 'https://api.weatherapi.com/v1/forecast.json';

    // Main UI elements
    const cityInput = document.getElementById('city-input');
    const searchBtn = document.getElementById('search-btn');
    const locationBtn = document.getElementById('location-btn');
    const weatherContainer = document.querySelector('.weather-info-container');
    const forecastButtonContainer = document.querySelector('.forecast-button-container');

    // Weather display elements
    const cityNameEl = document.getElementById('city-name');
    const currentDateEl = document.getElementById('current-date');
    const weatherIconEl = document.getElementById('weather-icon');
    const temperatureEl = document.getElementById('temperature');
    const weatherConditionEl = document.getElementById('weather-condition');
    const windSpeedEl = document.getElementById('wind-speed');
    const humidityEl = document.getElementById('humidity');
    const pressureEl = document.getElementById('pressure');
    const uvIndexEl = document.getElementById('uv-index');
    const cloudCoverEl = document.getElementById('cloud-cover');
    const feelsLikeEl = document.getElementById('feels-like');

    // Modal elements
    const forecastBtn = document.getElementById('forecast-btn');
    const forecastModal = document.getElementById('forecast-modal');
    const closeButton = document.querySelector('.close-button');
    const forecastCardsContainer = document.getElementById('forecast-cards');

    // Function to fetch current weather data from API
    const fetchWeather = async (query) => {
        try {
            const response = await fetch(`${API_URL}?key=${API_KEY}&q=${query}&aqi=yes`);
            if (!response.ok) {
                if (response.status === 400) {
                    throw new Error('City not found. Please check the spelling.');
                }
                throw new Error('An error occurred fetching weather data.');
            }
            const data = await response.json();
            updateUI(data);
        } catch (error) {
            alert(error.message);
        }
    };

    // Function to fetch 5-day forecast data
    const fetchForecast = async (query) => {
        try {
            const response = await fetch(`${FORECAST_API_URL}?key=${API_KEY}&q=${query}&days=5&aqi=no&alerts=no`);
            if (!response.ok) {
                throw new Error('Could not fetch forecast data.');
            }
            const data = await response.json();
            displayForecast(data.forecast.forecastday);
        } catch (error) {
            alert(error.message);
            console.error('Forecast error:', error);
        }
    };

    // Function to update the UI with weather data
    const updateUI = (data) => {
        const { location, current } = data;

        // Update main weather info
        cityNameEl.textContent = location.name;
        currentDateEl.textContent = new Date(location.localtime).toLocaleDateString('en-US', {
            weekday: 'long', year: 'numeric', month: 'long', day: 'numeric'
        });
        weatherIconEl.src = `https:${current.condition.icon}`;
        weatherIconEl.alt = current.condition.text;
        temperatureEl.textContent = Math.round(current.temp_c);
        weatherConditionEl.textContent = current.condition.text;

        // Update additional info
        windSpeedEl.textContent = `${current.wind_kph} km/h`;
        humidityEl.textContent = `${current.humidity}%`;
        pressureEl.textContent = `${current.pressure_mb} mb`;
        uvIndexEl.textContent = current.uv;
        cloudCoverEl.textContent = `${current.cloud}%`;
        feelsLikeEl.textContent = `${Math.round(current.feelslike_c)}°C`;
        
        // Show weather container and forecast button
        weatherContainer.style.display = 'flex';
        forecastButtonContainer.style.display = 'block';
        
        // Change theme based on time of day
        const isDay = current.is_day === 1;
        document.body.classList.toggle('night-theme', !isDay);
    };

    // Function to create and display forecast cards in the modal
    const displayForecast = (forecastDays) => {
        forecastCardsContainer.innerHTML = ''; 
        forecastDays.forEach(day => {
            const date = new Date(day.date_epoch * 1000);
            const dayName = date.toLocaleDateString('en-US', { weekday: 'short' });

            const forecastCard = document.createElement('div');
            forecastCard.className = 'forecast-card';
            forecastCard.innerHTML = `
                <h4>${dayName}</h4>
                <img src="https:${day.day.condition.icon}" alt="${day.day.condition.text}">
                <p>${Math.round(day.day.maxtemp_c)}° / ${Math.round(day.day.mintemp_c)}°</p>
            `;
            forecastCardsContainer.appendChild(forecastCard);
        });
    };

    // Event listener for search button
    searchBtn.addEventListener('click', () => {
        const city = cityInput.value.trim();
        if (city) {
            fetchWeather(city);
        }
    });

    // Event listener for Enter key
    cityInput.addEventListener('keydown', (e) => {
        if (e.key === 'Enter') {
            searchBtn.click();
        }
    });

    // Event listener for current location button
    locationBtn.addEventListener('click', () => {
        if (navigator.geolocation) {
            navigator.geolocation.getCurrentPosition(
                (position) => {
                    const { latitude, longitude } = position.coords;
                    fetchWeather(`${latitude},${longitude}`);
                },
                (error) => {
                    alert('Could not get your location. Please enter a city manually.');
                    console.error('Geolocation error:', error);
                }
            );
        } else {
            alert('Geolocation is not supported by your browser.');
        }
    });

    // --- Modal Event Listeners ---
    forecastBtn.addEventListener('click', () => {
        const city = cityNameEl.textContent;
        if (city) {
            fetchForecast(city);
            forecastModal.style.display = 'block';
        }
    });

    closeButton.addEventListener('click', () => {
        forecastModal.style.display = 'none';
    });

    window.addEventListener('click', (event) => {
        if (event.target === forecastModal) {
            forecastModal.style.display = 'none';
        }
    });

    // Initial weather fetch for a default city
    fetchWeather('London');
});