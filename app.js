/*
Weather App - Work in Progress
Built by Daniel Wiltey - Marin County, California, USA
Vibe coding challenge for fun and practice - while listening to music from Bristol, UK. YES MUSH git up
*/
// Weather app JavaScript
// API key resolution order:
// 1. `window.APP_CONFIG.API_KEY` provided by `config.js` (recommended)
// 2. global `API_KEY` variable (legacy)
var API_KEY = (window.APP_CONFIG && window.APP_CONFIG.API_KEY) || window.API_KEY || null;

const form = document.getElementById('searchForm');
const zipInput = document.getElementById('zipInput');
const countrySelect = document.getElementById('countrySelect');
const card = document.getElementById('card');
const iconImg = document.getElementById('icon');
const locationEl = document.getElementById('location');
const descEl = document.getElementById('desc');
const tempEl = document.getElementById('temp');
const feelsEl = document.getElementById('feels');
const humidityEl = document.getElementById('humidity');
const windEl = document.getElementById('wind');
const overlay = document.getElementById('weatherOverlay');

form.addEventListener('submit', e => {
	e.preventDefault();
	const q = zipInput.value.trim();
	const country = countrySelect.value.trim();
	if(!q) return alert('Enter an area code or city name');
	fetchWeather(q,country);
});

async function fetchWeather(queryValue, country){
	if(!API_KEY){
		alert('No API key found. Copy config.example.js to config.js and set your OpenWeatherMap API key.');
		return;
	}

	let query;

	const cc = (country && country !== "Auto") ? country : "us";

	if (/^\d{5}$/.test(queryValue)) {
	  // ZIP
	  query = `zip=${encodeURIComponent(queryValue)},${cc}`;
	} else {
	  // City name
	  query = `q=${encodeURIComponent(queryValue)},${cc}`;
	}

	const url = `https://api.openweathermap.org/data/2.5/weather?${query}&units=imperial&appid=${API_KEY}`;
	try{
		console.log("REQUEST URL:", url);
		const res = await fetch(url);
		if(!res.ok){
			let body = '<no body>';
			try{ body = await res.text(); }catch(e){}
			console.error('Fetch failed', res.status, body);
			throw new Error(`Location not found (${res.status}): ${body}`);
		}
		const data = await res.json();
		console.log('RESPONSE DATA:', data);
		updateUI(data);
	}catch(err){
		console.error(err);
		alert('Error: ' + err.message);
	}
}

function updateUI(data){
	card.classList.remove('hidden');
	const loc = `${data.name}${data.sys && data.sys.country ? ', ' + data.sys.country : ''}`;
	locationEl.textContent = loc;
	descEl.textContent = data.weather && data.weather[0] ? data.weather[0].description : '';
	const icon = data.weather && data.weather[0] ? data.weather[0].icon : '';
	if(icon) iconImg.src = `https://openweathermap.org/img/wn/${icon}@2x.png`;
	tempEl.innerHTML = `${Math.round(data.main.temp)}°F`;
	feelsEl.textContent = `Feels like ${Math.round(data.main.feels_like)}°F`;
	humidityEl.textContent = data.main.humidity;
	windEl.textContent = data.wind.speed;

	// Determine visual class
	const weatherMain = (data.weather && data.weather[0] && data.weather[0].main || '').toLowerCase();
	const id = data.weather && data.weather[0] && data.weather[0].id || 0;
	let cls = 'sunny';
	if(weatherMain.includes('cloud')) cls = 'cloudy';
	if(weatherMain.includes('rain') || weatherMain.includes('drizzle')) cls = 'rainy';
	if(weatherMain.includes('thunder')) cls = 'thunder';
	if(weatherMain.includes('snow')) cls = 'snow';
	if(weatherMain.includes('mist')||weatherMain.includes('fog')||weatherMain.includes('haze')) cls = 'fog';

	// temperature-based overrides (imperial thresholds)
	// 30°C ≈ 86°F, 5°C ≈ 41°F
	if(data.main.temp >= 86) cls = 'hot';
	if(data.main.temp <= 41) cls = 'cold';

	applyOverlay(cls);
}

function applyOverlay(cls){
	// set body class
	document.body.className = cls;
	// clear overlay children
	overlay.innerHTML = '';
	if(cls === 'rainy'){
		const rain = document.createElement('div');
		rain.className = 'rain';
		// create many drops
		for(let i=0;i<80;i++){
			const d = document.createElement('span');
			d.className = 'drop';
			d.style.left = Math.random()*100 + 'vw';
			d.style.animationDelay = (Math.random()*1.2) + 's';
			d.style.opacity = (Math.random()*0.2 + 0.03).toString();
			d.style.height = (10 + Math.random()*30) + 'vh';
			rain.appendChild(d);
		}
		overlay.appendChild(rain);
	}
	if(cls === 'snow'){
		const snow = document.createElement('div');
		snow.className = 'snow';
		for(let i=0;i<60;i++){
			const f = document.createElement('span');
			f.className = 'flake';
			f.style.left = Math.random()*100 + 'vw';
			f.style.animationDelay = (Math.random()*6) + 's';
			f.style.opacity = (0.5 + Math.random()*0.6).toString();
			const size = 4 + Math.random()*10;
			f.style.width = size + 'px';
			f.style.height = size + 'px';
			snow.appendChild(f);
		}
		overlay.appendChild(snow);
	}
	if(cls === 'cloudy' || cls === 'fog'){
		const clouds = document.createElement('div');
		clouds.className = 'clouds';
		const c1 = document.createElement('div'); c1.className = 'cloud c1';
		const c2 = document.createElement('div'); c2.className = 'cloud c2';
		clouds.appendChild(c1); clouds.appendChild(c2);
		overlay.appendChild(clouds);
	}
	if(cls === 'thunder'){
		const flash = document.createElement('div'); flash.className='flash';
		overlay.appendChild(flash);
		// also show rain
		applyOverlay('rainy');
		// keep thunder flash on top
		overlay.appendChild(flash);
	}
}

// Optional: fetch example for initial location (uncomment to auto-fetch)
// fetchWeather('10001','us');

