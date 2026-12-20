let searchInput = document.querySelector("#cityInput");
let searchButton = document.querySelector("#searchBtn");
let cityName = document.querySelector("#cityName");
let temperature = document.querySelector("#temperature");
let condition = document.querySelector("#condition");
let weatherIcon = document.querySelector("#weatherIcon");
let feelsLike = document.querySelector("#feelsLike");
let humidity = document.querySelector("#humidity");
let windSpeed = document.querySelector("#windSpeed");
let Status = document.querySelector("#status");

function searchCity() {
    let city = searchInput.value.trim();

    if (city === "") {
        Status.innerText = "Please enter a city name.";
    } else {
        getCoordinates(city);
    }
}

searchButton.addEventListener("click", searchCity);

searchInput.addEventListener("keydown", (event) => {
    if (event.key === "Enter") {
        searchCity();
    }
});

async function getCoordinates(city){
    Status.innerText = "Loading...";
    try{
        const Coordinates_URL = `https://geocoding-api.open-meteo.com/v1/search?name=${encodeURIComponent(city)}&count=1`;

        let response = await fetch(Coordinates_URL);
        if(!response.ok){
            throw new Error("Unable to fetch city data");
        }
        let data = await response.json();

        if(!data.results || data.results.length === 0){
            Status.innerText = "City not found. Please try again.";
            return;
        }

        let longitude = data.results[0].longitude;
        let latitude = data.results[0].latitude;
        let country = data.results[0].country;
        let cityNameValue = data.results[0].name;

        cityName.innerText = `${cityNameValue}, ${country}`;

        await getWeather(latitude, longitude);
        
    }catch(error){
        Status.innerText = "Something went wrong. Check your internet connection.";
        console.error(error);
    }
    
}

async function getWeather(latitude, longitude) {
    try{
    const url = `https://api.open-meteo.com/v1/forecast?latitude=${latitude}&longitude=${longitude}&current=temperature_2m,relative_humidity_2m,apparent_temperature,is_day,precipitation,weather_code,wind_speed_10m`;

    let response = await fetch(url);
    if (!response.ok) {
            throw new Error("Unable to fetch weather data");
    }
    let weatherData = await response.json();

    let temperatureValue = weatherData.current.temperature_2m;
    let feelsLikeValue = weatherData.current.apparent_temperature;
    let humidityValue = weatherData.current.relative_humidity_2m;
    let windSpeedValue = weatherData.current.wind_speed_10m;
    let weatherCode = weatherData.current.weather_code;
    let isDay = weatherData.current.is_day;

    let weatherCondition;
    let iconCode;

    if(weatherCode === 0){
        weatherCondition = "Clear sky";
        iconCode = isDay? "01d" : "01n";

    }else if(weatherCode === 1){ 
        weatherCondition = "Mainly clear";
        iconCode = isDay? "02d" : "02n";

    }else if(weatherCode === 2){
        weatherCondition = "Partly cloudy";
        iconCode = isDay? "02d" : "02n";

    }else if(weatherCode === 3){
        weatherCondition = "Overcast";
        iconCode = isDay? "04d" : "04n";

    }else if(weatherCode === 45 || weatherCode === 48){
        weatherCondition = "Fog";
        iconCode = isDay? "50d" : "50n";

    }else if(weatherCode >= 51 && weatherCode <=57){ 
        weatherCondition = "Drizzle";
        iconCode = isDay? "09d" : "09n";

    }else if(weatherCode >= 61 && weatherCode <= 67){ 
        weatherCondition = "Rain";
        iconCode = isDay? "10d" : "10n";

    }else if(weatherCode >= 71 && weatherCode <= 77){ 
        weatherCondition = "Snow";
        iconCode = isDay? "13d" : "13n";

    }else if(weatherCode >= 80 && weatherCode <= 82){ 
        weatherCondition = "Rain Showers";
        iconCode = isDay? "09d" : "09n";

    }else if(weatherCode >= 95 && weatherCode <= 99){ 
        weatherCondition = "ThunderStorm";
        iconCode = isDay? "11d" : "11n";

    }else{
        weatherCondition = "Unknown weather";
        iconCode = isDay? "01d" : "01n";
    }

    let iconURL = `https://openweathermap.org/img/wn/${iconCode}@2x.png`;
    weatherIcon.src = iconURL;
    condition.innerText = weatherCondition;

    temperature.innerText = `${temperatureValue}°C`;
    feelsLike.innerText = `${feelsLikeValue}°C`;
    humidity.innerText  = `${humidityValue}%`;
    windSpeed.innerText = `${windSpeedValue} km/h`;

    Status.innerText = "";

    }catch(error){
        Status.innerText = "Unable to load weather. Please try again.";
        console.error(error);
    }
    
}
//Default: when page loads
getCoordinates("Delhi");