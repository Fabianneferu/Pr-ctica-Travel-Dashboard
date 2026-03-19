/* ================================================
   TRAVEL DASHBOARD — main.js
   APIs: Open-Meteo (weather) · Frankfurter (forex)
   ================================================ */

// ─────────────────────────────────────────────────
// 1. DADES DE LES CIUTATS
// ─────────────────────────────────────────────────
const CITIES = {
  barcelona: {
    name: 'Barcelona',
    country: 'Espanya',
    lat: 41.3851,
    lon: 2.1734,
    currency: 'EUR',
    currencySymbol: '€',
    timezone: 'Europe/Madrid',
  },
  london: {
    name: 'London',
    country: 'Regne Unit',
    lat: 51.5074,
    lon: -0.1278,
    currency: 'GBP',
    currencySymbol: '£',
    timezone: 'Europe/London',
  },
  paris: {
    name: 'Paris',
    country: 'França',
    lat: 48.8566,
    lon: 2.3522,
    currency: 'EUR',
    currencySymbol: '€',
    timezone: 'Europe/Paris',
  },
  newyork: {
    name: 'New York',
    country: 'Estats Units',
    lat: 40.7128,
    lon: -74.0060,
    currency: 'USD',
    currencySymbol: '$',
    timezone: 'America/New_York',
  },
  tokyo: {
    name: 'Tokyo',
    country: 'Japó',
    lat: 35.6762,
    lon: 139.6503,
    currency: 'JPY',
    currencySymbol: '¥',
    timezone: 'Asia/Tokyo',
  },
};

// ─────────────────────────────────────────────────
// 2. SELECTORS DOM
// ─────────────────────────────────────────────────
const citySelector  = document.getElementById('citySelector');
const placeholder   = document.getElementById('placeholder');
const dashboard     = document.getElementById('dashboard');

const resumCity     = document.getElementById('resumCity');
const resumCountry  = document.getElementById('resumCountry');
const resumTemp     = document.getElementById('resumTemp');
const resumCurrency = document.getElementById('resumCurrency');

const weatherEmoji  = document.getElementById('weatherEmoji');
const weatherTemp   = document.getElementById('weatherTemp');
const weatherHumidity = document.getElementById('weatherHumidity');
const weatherWind   = document.getElementById('weatherWind');
const weatherRain   = document.getElementById('weatherRain');
const rainFill      = document.getElementById('rainFill');
const rainPct       = document.getElementById('rainPct');

const eurAmountInput = document.getElementById('eurAmount');
const convertBtn    = document.getElementById('convertBtn');
const currencyLabel = document.getElementById('currencyLabel');
const currencyResult = document.getElementById('currencyResult');
const currencyRate  = document.getElementById('currencyRate');

const tipMessage    = document.getElementById('tipMessage');

// ─────────────────────────────────────────────────
// 3. ESTAT GLOBAL
// ─────────────────────────────────────────────────
let currentCity   = null;  // objecte ciutat seleccionada
let currentTemp   = null;  // temperatura actual (per recomanació)
let currentRainPct = 0;    // probabilitat de pluja (%)
let exchangeRate  = null;  // taxa de canvi EUR → moneda local

// ─────────────────────────────────────────────────
// 4. FUNCIONS AUXILIARS
// ─────────────────────────────────────────────────

/**
 * Retorna un emoji i text descriptiu en funció de la probabilitat de pluja.
 * @param {number} pct - Percentatge de probabilitat (0-100)
 * @returns {{ emoji: string, text: string }}
 */
function getRainInfo(pct) {
  if (pct < 20)  return { emoji: '☀️', text: 'Sense pluja' };
  if (pct < 50)  return { emoji: '⛅', text: 'Possible pluja' };
  return             { emoji: '🌧️', text: 'Probable pluja' };
}

/**
 * Retorna un emoji del temps en funció del codi WMO.
 * @param {number} code - WMO weather code
 * @returns {string} emoji
 */
function getWeatherEmoji(code) {
  if (code === 0)               return '☀️';
  if (code <= 2)                return '⛅';
  if (code <= 3)                return '☁️';
  if (code <= 49)               return '🌫️';
  if (code <= 67)               return '🌧️';
  if (code <= 77)               return '❄️';
  if (code <= 82)               return '🌦️';
  if (code <= 99)               return '⛈️';
  return '🌡️';
}

/**
 * Formata un número amb separador de milers i decimals.
 * @param {number} num
 * @param {number} decimals
 * @returns {string}
 */
function formatNumber(num, decimals = 2) {
  return num.toLocaleString('ca-ES', {
    minimumFractionDigits: decimals,
    maximumFractionDigits: decimals,
  });
}

/**
 * Genera el missatge de recomanació de viatge.
 * @param {object} city
 * @param {number} temp
 * @param {number} rainPct
 * @param {number|null} rate
 * @param {number} eurAmount
 * @returns {string}
 */
function buildTipMessage(city, temp, rainPct, rate, eurAmount) {
  const tips = [];

  // Consell de temperatura
  if (temp !== null) {
    if (temp >= 25) {
      tips.push(`☀️ Avui fa bon temps per passejar per ${city.name} — ${temp}°C!`);
    } else if (temp >= 15) {
      tips.push(`🌤️ Temperatura agradable a ${city.name}: ${temp}°C. Perfecte per descobrir la ciutat.`);
    } else if (temp >= 5) {
      tips.push(`🧥 Recorda portar jaqueta: la temperatura a ${city.name} és baixa (${temp}°C).`);
    } else {
      tips.push(`🥶 Fa molt fred a ${city.name} (${temp}°C). Abriga't bé!`);
    }
  }

  // Consell de pluja
  if (rainPct >= 50) {
    tips.push(`🌂 Alta probabilitat de pluja (${rainPct}%). No oblidis el paraigua!`);
  } else if (rainPct >= 20) {
    tips.push(`💧 Hi ha possibilitat de pluja (${rainPct}%). Podria ser bona idea portar paraigua.`);
  }

  // Consell de moneda
  if (rate !== null && city.currency !== 'EUR') {
    const converted = (eurAmount * rate).toFixed(0);
    tips.push(`💱 ${formatNumber(eurAmount, 0)} EUR equivalen a ${formatNumber(parseFloat(converted), 0)} ${city.currency}.`);
  } else if (city.currency === 'EUR') {
    tips.push(`💶 A ${city.name} s'utilitza l'Euro, igual que aquí. No cal canviar divises!`);
  }

  return tips.join('\n\n') || '✈️ Bon viatge!';
}

// ─────────────────────────────────────────────────
// 5. FETCH METEOROLOGIA — Open-Meteo
// ─────────────────────────────────────────────────
async function fetchWeather(city) {
  const url = `https://api.open-meteo.com/v1/forecast`
    + `?latitude=${city.lat}&longitude=${city.lon}`
    + `&current=temperature_2m,relative_humidity_2m,wind_speed_10m,weather_code`
    + `&hourly=precipitation_probability`
    + `&forecast_days=1`
    + `&timezone=${encodeURIComponent(city.timezone)}`;

  const response = await fetch(url);
  if (!response.ok) throw new Error(`Error meteorologia: ${response.status}`);
  return response.json();
}

/**
 * Actualitza el widget del temps al DOM.
 * @param {object} data - Resposta d'Open-Meteo
 */
function renderWeather(data) {
  const current = data.current;
  const temp       = current.temperature_2m;
  const humidity   = current.relative_humidity_2m;
  const wind       = current.wind_speed_10m;
  const wmoCode    = current.weather_code;

  // Probabilitat de pluja: mitja de les properes 6 hores
  const precipHourly = data.hourly.precipitation_probability.slice(0, 6);
  const avgRain = Math.round(precipHourly.reduce((a, b) => a + b, 0) / precipHourly.length);
  currentRainPct = avgRain;

  const rainInfo = getRainInfo(avgRain);

  // Emoji del temps
  weatherEmoji.textContent = getWeatherEmoji(wmoCode);
  weatherTemp.textContent  = `${temp}°C`;
  weatherHumidity.textContent = `${humidity}%`;
  weatherWind.textContent  = `${wind} km/h`;
  weatherRain.textContent  = rainInfo.text;

  // Barra de pluja
  rainFill.style.width = `${avgRain}%`;
  rainPct.textContent  = `${avgRain}%`;

  // Actualitzar resum hero
  resumTemp.textContent = `${temp}°C`;

  // Guardar temp global
  currentTemp = temp;
}

// ─────────────────────────────────────────────────
// 6. FETCH CANVI DE MONEDA — Frankfurter
// ─────────────────────────────────────────────────
async function fetchExchangeRate(targetCurrency) {
  if (targetCurrency === 'EUR') {
    exchangeRate = 1;
    return 1;
  }
  const url = `https://api.frankfurter.dev/v1/latest?base=EUR&symbols=${targetCurrency}`;
  const response = await fetch(url);
  if (!response.ok) throw new Error(`Error moneda: ${response.status}`);
  const data = await response.json();
  const rate = data.rates[targetCurrency];
  if (!rate) throw new Error(`Taxa no trobada per ${targetCurrency}`);
  exchangeRate = rate;
  return rate;
}

/**
 * Realitza la conversió i actualitza el DOM.
 */
function performConversion() {
  if (!currentCity || exchangeRate === null) return;

  const eur = parseFloat(eurAmountInput.value);
  if (isNaN(eur) || eur < 0) {
    currencyResult.textContent = '—';
    currencyRate.textContent   = 'Import no vàlid';
    return;
  }

  const result = eur * exchangeRate;
  const decimals = currentCity.currency === 'JPY' ? 0 : 2;

  currencyResult.textContent = `${currentCity.currencySymbol}${formatNumber(result, decimals)}`;
  currencyRate.textContent   = `1 EUR = ${formatNumber(exchangeRate)} ${currentCity.currency}`;

  // Actualitzar recomanació
  tipMessage.textContent = buildTipMessage(currentCity, currentTemp, currentRainPct, exchangeRate, eur);
}

/**
 * Inicialitza el widget de moneda.
 * @param {object} city
 * @param {number} rate
 */
function renderCurrency(city, rate) {
  currencyLabel.textContent = `${city.currency} (${city.currencySymbol})`;
  exchangeRate = rate;
  performConversion();
}

// ─────────────────────────────────────────────────
// 7. CÀRREGA PRINCIPAL
// ─────────────────────────────────────────────────

/**
 * Posa un text de càrrega en un element.
 * @param {Element} el
 */
function setLoading(el) {
  el.innerHTML = '<span class="loading"></span>';
}

/**
 * Carrega totes les dades per a la ciutat seleccionada.
 * @param {string} cityKey
 */
async function loadCity(cityKey) {
  const city = CITIES[cityKey];
  if (!city) return;

  currentCity = city;

  // Mostrar dashboard, amagar placeholder
  placeholder.classList.add('hidden');
  dashboard.classList.remove('hidden');

  // Resum hero bàsic (sense esperar API)
  resumCity.textContent    = city.name;
  resumCountry.textContent = city.country;
  resumCurrency.textContent = city.currency;
  setLoading(resumTemp);

  // Reset widgets
  setLoading(weatherTemp);
  weatherEmoji.textContent    = '⏳';
  weatherHumidity.textContent = '…';
  weatherWind.textContent     = '…';
  weatherRain.textContent     = '…';
  rainFill.style.width        = '0%';
  rainPct.textContent         = '—';

  currencyResult.textContent = '—';
  currencyRate.textContent   = '…';
  tipMessage.textContent     = '…';

  // Fetch en paral·lel
  const [weatherResult, currencyResult2] = await Promise.allSettled([
    fetchWeather(city),
    fetchExchangeRate(city.currency),
  ]);

  // Meteorologia
  if (weatherResult.status === 'fulfilled') {
    renderWeather(weatherResult.value);
  } else {
    weatherTemp.textContent    = 'Error';
    weatherEmoji.textContent   = '❌';
    console.error('Error API meteo:', weatherResult.reason);
  }

  // Moneda
  if (currencyResult2.status === 'fulfilled') {
    renderCurrency(city, currencyResult2.value);
  } else {
    currencyResult.textContent = 'Error';
    console.error('Error API moneda:', currencyResult2.reason);
  }

  // Recomanació final
  tipMessage.textContent = buildTipMessage(
    city,
    currentTemp,
    currentRainPct,
    exchangeRate,
    parseFloat(eurAmountInput.value) || 100
  );
}

// ─────────────────────────────────────────────────
// 8. EVENT LISTENERS
// ─────────────────────────────────────────────────
citySelector.addEventListener('change', (e) => {
  const key = e.target.value;
  if (key) loadCity(key);
});

convertBtn.addEventListener('click', performConversion);

// Permetre conversió en prémer Enter
eurAmountInput.addEventListener('keydown', (e) => {
  if (e.key === 'Enter') performConversion();
});
