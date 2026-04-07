/* ================================================
   TRAVEL DASHBOARD — main.js
   Temps:  Open-Meteo  (sense clau)
   Divises: Frankfurter (BCE, mateixa font que Google)
   ================================================ */

// ─────────────────────────────────────────────────
// 1. DADES DE LES CIUTATS
// ─────────────────────────────────────────────────
const CITIES = {
  barcelona: {
    name: 'Barcelona',
    country: 'Espanya',
    flag: '🇪🇸',
    lat: 41.3851, lon: 2.1734,
    currency: 'EUR', currencySymbol: '€',
    timezone: 'Europe/Madrid',
    photo: 'https://images.unsplash.com/photo-1539037116277-4db20889f2d4?w=1200&q=80&auto=format&fit=crop',
    description: 'Barcelona és la capital de Catalunya i una de les ciutats més vibrants d\'Europa. Coneguda pel seu art modernista —les obres inacabades de Gaudí com la Sagrada Família o el Park Güell—, les seves platges urbanes i una gastronomia rica en sabors mediterranis. La Rambla, el barri Gòtic i el Mercat de la Boqueria fan d\'aquesta metròpoli una destinació inoblidable per als amants de la cultura i la vida al carrer.',
  },
  london: {
    name: 'London',
    country: 'Regne Unit',
    flag: '🇬🇧',
    lat: 51.5074, lon: -0.1278,
    currency: 'GBP', currencySymbol: '£',
    timezone: 'Europe/London',
    photo: 'https://images.unsplash.com/photo-1513635269975-59663e0ac1ad?w=1200&q=80&auto=format&fit=crop',
    description: 'Londres és una de les grans capitals del món, amb més de dos mil anys d\'història. La Torre de Londres, el Palau de Buckingham, el Museu Britànic i el mercat de Borough són algunes de les seves joies. La ciutat combina arquitectura clàssica amb barris ultramoderns com Canary Wharf o Shoreditch. Prepara\'t per un temps variable i porta sempre paraigua!',
  },
  paris: {
    name: 'Paris',
    country: 'França',
    flag: '🇫🇷',
    lat: 48.8566, lon: 2.3522,
    currency: 'EUR', currencySymbol: '€',
    timezone: 'Europe/Paris',
    photo: 'https://images.unsplash.com/photo-1502602898657-3e91760cbb34?w=1200&q=80&auto=format&fit=crop',
    description: 'París, la Ciutat de la Llum, és sinònim de romanticisme, moda i alta cuina. La Torre Eiffel, el Museu del Louvre, la Catedral de Notre-Dame i el barri de Montmartre amb el Sacré-Cœur la converteixen en una de les ciutats més visitades del planeta. Els seus cafès, les seves boulangeries i la seva elegància fan de cada passeig una experiència inoblidable.',
  },
  newyork: {
    name: 'New York',
    country: 'Estats Units',
    flag: '🇺🇸',
    lat: 40.7128, lon: -74.0060,
    currency: 'USD', currencySymbol: '$',
    timezone: 'America/New_York',
    photo: 'https://images.unsplash.com/photo-1485871981521-5b1fd3805eee?w=1200&q=80&auto=format&fit=crop',
    description: 'Nova York és la ciutat que mai dorm. Amb els seus gratacels icònics, Central Park, l\'Estàtua de la Llibertat i Times Square, la Gran Poma ofereix una energia inigualable. La seva escena artística, teatral —amb els espectacles de Broadway—, gastronòmica i multicultural la converteix en una de les destinacions més emocionants del món.',
  },
  tokyo: {
    name: 'Tokyo',
    country: 'Japó',
    flag: '🇯🇵',
    lat: 35.6762, lon: 139.6503,
    currency: 'JPY', currencySymbol: '¥',
    timezone: 'Asia/Tokyo',
    photo: 'https://images.unsplash.com/photo-1540959733332-eab4deabeeaf?w=1200&q=80&auto=format&fit=crop',
    description: 'Tòquio és una megaciutat on el futur i la tradició conviuen en perfecta harmonia. Temples xintoistes i jardins zen contrasten amb els districtes hipertecnològics d\'Akihabara i Shibuya. La cuina tokyota —amb més estrelles Michelin que cap altra ciutat del món— és una experiència en si mateixa. Els carrerons d\'Omoide Yokocho fan de Tòquio un destí absolutament fascinant.',
  },
};

// ─────────────────────────────────────────────────
// 2. SELECTORS DOM
// ─────────────────────────────────────────────────
const landing      = document.getElementById('landing');
const app          = document.getElementById('app');
const cityGrid     = document.getElementById('cityGrid');
const backBtn      = document.getElementById('backBtn');
const citySelector = document.getElementById('citySelector');

const heroImg      = document.getElementById('heroImg');
const heroFlag     = document.getElementById('heroFlag');
const heroCity     = document.getElementById('heroCity');
const heroCountry  = document.getElementById('heroCountry');
const heroPillTemp = document.getElementById('heroPillTemp');
const heroPillCur  = document.getElementById('heroPillCurrency');
const heroPillRain = document.getElementById('heroPillRain');

const resumDesc       = document.getElementById('resumDesc');
const weatherEmoji    = document.getElementById('weatherEmoji');
const weatherTemp     = document.getElementById('weatherTemp');
const weatherHumidity = document.getElementById('weatherHumidity');
const weatherWind     = document.getElementById('weatherWind');
const weatherFeels    = document.getElementById('weatherFeels');
const weatherCondition= document.getElementById('weatherCondition');
const rainFill        = document.getElementById('rainFill');
const rainPct         = document.getElementById('rainPct');

const eurAmountInput   = document.getElementById('eurAmount');
const convertBtn       = document.getElementById('convertBtn');
const currencyLabel    = document.getElementById('currencyLabel');
const currencyResultEl = document.getElementById('currencyResult');
const currencyRate     = document.getElementById('currencyRate');
const tipMessage       = document.getElementById('tipMessage');

// ─────────────────────────────────────────────────
// 3. ESTAT GLOBAL
// ─────────────────────────────────────────────────
let currentCity    = null;
let currentTemp    = null;
let currentRainPct = 0;
let exchangeRate   = null;

// ─────────────────────────────────────────────────
// 4. FUNCIONS AUXILIARS
// ─────────────────────────────────────────────────

// Descripció textual de la condició WMO
function getConditionText(code) {
  if (code === 0)               return 'Cel clar';
  if (code === 1)               return 'Principalment clar';
  if (code === 2)               return 'Parcialment ennuvolat';
  if (code === 3)               return 'Ennuvolat';
  if (code >= 45 && code <= 48) return 'Boira';
  if (code >= 51 && code <= 55) return 'Plugim lleuger';
  if (code >= 56 && code <= 57) return 'Plugim gelat';
  if (code >= 61 && code <= 63) return 'Pluja moderada';
  if (code === 65)               return 'Pluja forta';
  if (code >= 66 && code <= 67) return 'Pluja gelada';
  if (code >= 71 && code <= 73) return 'Nevada moderada';
  if (code === 75)               return 'Nevada forta';
  if (code === 77)               return 'Graupel';
  if (code >= 80 && code <= 82) return 'Xàfecs';
  if (code === 85 || code === 86) return 'Xàfecs de neu';
  if (code >= 95 && code <= 99) return 'Tempesta elèctrica';
  return 'Variable';
}

function getWeatherEmoji(code) {
  if (code === 0)               return '☀️';
  if (code <= 2)                return '🌤️';
  if (code === 3)               return '☁️';
  if (code <= 48)               return '🌫️';
  if (code <= 57)               return '🌦️';
  if (code <= 67)               return '🌧️';
  if (code <= 77)               return '❄️';
  if (code <= 82)               return '🌦️';
  if (code <= 99)               return '⛈️';
  return '🌡️';
}

function getRainText(pct) {
  if (pct < 20) return '☀️ Sense pluja';
  if (pct < 50) return '⛅ Possible pluja';
  return '🌧️ Probable pluja';
}

// Format moneda: JPY sense decimals, resta 2 decimals
function formatAmount(num, currency) {
  if (currency === 'JPY') {
    // JPY: arrodonir a enters, format amb punts de milers
    return Math.round(num).toLocaleString('es-ES');
  }
  return num.toLocaleString('es-ES', { minimumFractionDigits: 2, maximumFractionDigits: 2 });
}

function buildTip(city, temp, rain, rate, eur) {
  const lines = [];
  if (temp !== null) {
    if (temp >= 25)      lines.push('☀️ Avui fa bon temps a ' + city.name + ' (' + temp + '°C). Perfecte per passejar!');
    else if (temp >= 15) lines.push('🌤️ Temperatura agradable a ' + city.name + ': ' + temp + '°C.');
    else if (temp >= 5)  lines.push('🧥 Porta jaqueta: a ' + city.name + ' fa fresquet (' + temp + '°C).');
    else                 lines.push('🥶 Fa molt fred a ' + city.name + ' (' + temp + '°C). Abriga\'t bé!');
  }
  if (rain >= 50)      lines.push('🌂 Alta probabilitat de pluja (' + rain + '%). Porta paraigua!');
  else if (rain >= 20) lines.push('💧 Possible pluja (' + rain + '%). Potser millor portar paraigua.');

  if (rate !== null && city.currency !== 'EUR') {
    lines.push('💱 ' + formatAmount(eur, 'EUR') + ' EUR = ' + formatAmount(eur * rate, city.currency) + ' ' + city.currency + '.');
  } else if (city.currency === 'EUR') {
    lines.push('💶 A ' + city.name + ' s\'utilitza l\'Euro. No cal canviar divises!');
  }
  return lines.join('\n\n') || '✈️ Bon viatge!';
}

function setLoading(el) { el.innerHTML = '<span class="loading"></span>'; }
function setError(el, msg) { el.innerHTML = '<span class="error-msg">' + msg + '</span>'; }

// ─────────────────────────────────────────────────
// 5. API METEOROLOGIA — Open-Meteo
// ─────────────────────────────────────────────────
async function fetchWeather(city) {
  const url = 'https://api.open-meteo.com/v1/forecast'
    + '?latitude='  + city.lat
    + '&longitude=' + city.lon
    + '&current=temperature_2m,apparent_temperature,relative_humidity_2m,wind_speed_10m,weather_code'
    + '&hourly=precipitation_probability'
    + '&forecast_days=1'
    + '&timezone=' + encodeURIComponent(city.timezone);
  const res = await fetch(url);
  if (!res.ok) throw new Error('Error meteo ' + res.status);
  return res.json();
}

function renderWeather(data) {
  const cur    = data.current;
  const temp   = Math.round(cur.temperature_2m);
  const feels  = Math.round(cur.apparent_temperature);
  const hum    = cur.relative_humidity_2m;
  const wind   = Math.round(cur.wind_speed_10m);
  const code   = cur.weather_code;

  // Probabilitat pluja: mitja de les properes 6h (hora actual + 5)
  const hourly  = data.hourly.precipitation_probability.slice(0, 6);
  const avgRain = Math.round(hourly.reduce(function(a, b) { return a + b; }, 0) / hourly.length);
  currentRainPct = avgRain;
  currentTemp    = temp;

  // Widget meteorologia
  weatherEmoji.textContent     = getWeatherEmoji(code);
  weatherTemp.textContent      = temp + '°C';
  weatherHumidity.textContent  = hum + '%';
  weatherWind.textContent      = wind + ' km/h';
  weatherFeels.textContent     = feels + '°C';
  weatherCondition.textContent = getConditionText(code);

  rainFill.style.width = avgRain + '%';
  rainPct.textContent  = avgRain + '%';

  // Pills del hero
  heroPillTemp.textContent = getWeatherEmoji(code) + ' ' + temp + '°C';
  heroPillRain.textContent = getRainText(avgRain);
}

// ─────────────────────────────────────────────────
// 6. API DIVISES — Frankfurter (BCE = mateixa font que Google)
//    GET https://api.frankfurter.app/latest?base=EUR&symbols=GBP
//    Resposta: { "rates": { "GBP": 0.8534 } }
// ─────────────────────────────────────────────────
async function fetchExchangeRate(currency) {
  if (currency === 'EUR') { exchangeRate = 1; return 1; }

  // open.er-api.com: CORS obert, sense clau, 100% fiable des del navegador
  // Resposta: { "result": "success", "rates": { "GBP": 0.853, "JPY": 161.2, ... } }
  const res  = await fetch('https://open.er-api.com/v6/latest/EUR');
  if (!res.ok) throw new Error('Error HTTP ' + res.status);

  const data = await res.json();
  if (data.result !== 'success') throw new Error('API error: ' + data['error-type']);

  const rate = data.rates[currency];
  if (rate === undefined || rate === null) throw new Error('Taxa no trobada per ' + currency);

  exchangeRate = rate;
  return rate;
}

// ─────────────────────────────────────────────────
// 7. CONVERSIÓ
// ─────────────────────────────────────────────────
function performConversion() {
  if (!currentCity || exchangeRate === null) return;

  const eur = parseFloat(eurAmountInput.value);
  if (isNaN(eur) || eur < 0) {
    currencyResultEl.textContent = '—';
    currencyRate.textContent     = 'Import no vàlid';
    return;
  }

  const result = eur * exchangeRate;

  currencyResultEl.textContent = currentCity.currencySymbol + ' ' + formatAmount(result, currentCity.currency);

  if (currentCity.currency === 'EUR') {
    currencyRate.textContent = '1 EUR = 1 EUR';
  } else {
    // Mostrar taxa amb fins a 6 decimals significatius, sense zeros finals
    const rateFormatted = parseFloat(exchangeRate.toPrecision(6));
    currencyRate.textContent = '1 EUR = ' + rateFormatted + ' ' + currentCity.currency;
  }

  // Actualitzar pill i consell
  heroPillCur.textContent  = '💱 ' + currentCity.currency;
  tipMessage.textContent   = buildTip(currentCity, currentTemp, currentRainPct, exchangeRate, eur);
}

// ─────────────────────────────────────────────────
// 8. NAVEGACIÓ: landing ↔ dashboard
// ─────────────────────────────────────────────────
function showApp(cityKey) {
  landing.classList.add('hidden');
  app.classList.remove('hidden');
  loadCity(cityKey);
}

function showLanding() {
  app.classList.add('hidden');
  landing.classList.remove('hidden');
  // Reset selector
  citySelector.value = '';
}

// ─────────────────────────────────────────────────
// 9. CÀRREGA PRINCIPAL
// ─────────────────────────────────────────────────
async function loadCity(cityKey) {
  const city = CITIES[cityKey];
  if (!city) return;

  currentCity    = city;
  exchangeRate   = null;
  currentTemp    = null;
  currentRainPct = 0;

  // Sincronitzar selector
  citySelector.value = cityKey;

  // Hero
  heroImg.style.opacity = '0';
  heroImg.src           = city.photo;
  heroImg.alt           = city.name;
  heroImg.onload        = function() { heroImg.style.opacity = '1'; };
  heroFlag.textContent    = city.flag;
  heroCity.textContent    = city.name;
  heroCountry.textContent = city.country;
  heroPillTemp.textContent = '⏳ —';
  heroPillCur.textContent  = '💱 ' + city.currency;
  heroPillRain.textContent = '🌧 —';

  // Resum
  resumDesc.textContent = city.description;

  // Reset widgets
  weatherEmoji.textContent     = '⏳';
  setLoading(weatherTemp);
  weatherHumidity.textContent  = '…';
  weatherWind.textContent      = '…';
  weatherFeels.textContent     = '…';
  weatherCondition.textContent = '…';
  rainFill.style.width         = '0%';
  rainPct.textContent          = '—';

  currencyLabel.textContent    = city.currency + ' (' + city.currencySymbol + ')';
  currencyResultEl.textContent = '—';
  currencyRate.textContent     = 'Carregant taxa…';
  tipMessage.textContent       = '…';

  // Fetch paral·lel
  const [meteoRes, divRes] = await Promise.allSettled([
    fetchWeather(city),
    fetchExchangeRate(city.currency),
  ]);

  // Meteorologia
  if (meteoRes.status === 'fulfilled') {
    renderWeather(meteoRes.value);
  } else {
    setError(weatherTemp, 'Error');
    weatherEmoji.textContent = '❌';
    console.error('Meteo:', meteoRes.reason);
  }

  // Divises
  if (divRes.status === 'fulfilled') {
    exchangeRate = divRes.value;
    performConversion();
  } else {
    setError(currencyResultEl, 'Error carregant taxa');
    currencyRate.textContent = divRes.reason.message;
    console.error('Divises:', divRes.reason);
  }

  // Consell final
  tipMessage.textContent = buildTip(
    city, currentTemp, currentRainPct, exchangeRate,
    parseFloat(eurAmountInput.value) || 100
  );
}

// ─────────────────────────────────────────────────
// 10. EVENT LISTENERS
// ─────────────────────────────────────────────────

// Targetes de la landing
cityGrid.addEventListener('click', function(e) {
  const card = e.target.closest('.city-card');
  if (card) showApp(card.dataset.city);
});

// Selector del header
citySelector.addEventListener('change', function(e) {
  if (e.target.value) loadCity(e.target.value);
});

// Botó tornar
backBtn.addEventListener('click', showLanding);

// Botó convertir
convertBtn.addEventListener('click', performConversion);

// Enter al camp import
eurAmountInput.addEventListener('keydown', function(e) {
  if (e.key === 'Enter') performConversion();
});
