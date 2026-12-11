
const defaults = {
  temp: 23, hum: 48,
  tempHist: [], humHist: [],
  alMin: 15, alMax: 30,
  led: false, screen: true,
};
const state = { ...defaults, ...JSON.parse(localStorage.getItem('meteo') || '{}') };

function save() {
  localStorage.setItem('meteo', JSON.stringify(state));
}

const $ = (id) => document.getElementById(id);

// Тестові дані:
function readSensor() {
  state.temp += Math.random() - 0.5;
  state.hum = Math.min(100, Math.max(0, state.hum + Math.random() * 2 - 1));
  state.tempHist.push(state.temp);
  state.humHist.push(state.hum);
  if (state.tempHist.length > 40) {
    state.tempHist.shift();
    state.humHist.shift();
  }
}

function drawChart(id, data) {
  const min = Math.min(...data) - 0.5;
  const max = Math.max(...data) + 0.5;
  const points = data
    .map((v, i) => `${40 + (i * 355) / 39},${130 - ((v - min) / (max - min)) * 120}`)
    .join(' ');
  $(id).innerHTML =
    `<text x="0" y="14">${max.toFixed(1)}</text>` +
    `<text x="0" y="130">${min.toFixed(1)}</text>` +
    `<polyline points="${points}"/>`;
}

function range(data, unit) {
  return `мін ${Math.min(...data).toFixed(1)}, макс ${Math.max(...data).toFixed(1)} ${unit}`;
}

// Кожна частина малюється, лише якщо її елементи є на цій сторінці
function render() {
  if ($('temp')) {
    $('temp').textContent = state.temp.toFixed(1) + ' °C';
    $('hum').textContent = state.hum.toFixed(0) + ' %';
    // шкала температури від 0 до 50 °C
    $('tempArc').style.strokeDasharray = `${Math.min(100, Math.max(0, state.temp * 2))} 100`;
    $('humArc').style.strokeDasharray = `${state.hum} 100`;
    $('tempRange').textContent = range(state.tempHist, '°C');
    $('humRange').textContent = range(state.humHist, '%');
  }
  if ($('tempChart')) {
    drawChart('tempChart', state.tempHist);
    drawChart('humChart', state.humHist);
  }
  if ($('led')) {
    $('led').textContent = state.led ? 'Вимкнути LED' : 'Увімкнути LED';
    $('led').className = state.led ? 'on' : '';
    $('screen').textContent = state.screen ? 'Вимкнути екран' : 'Увімкнути екран';
    $('screen').className = state.screen ? 'on' : '';
  }
  const bad = state.temp < state.alMin || state.temp > state.alMax;
  $('alert').textContent = bad ? 'Тривога: температура поза межами норми' : '';
}

function tick() {
  readSensor();
  save();
  render();
}

if ($('led')) {
  $('led').addEventListener('click', () => { state.led = !state.led; save(); render(); });
  $('screen').addEventListener('click', () => { state.screen = !state.screen; save(); render(); });
}

if ($('limits')) {
  const fields = $('limits').elements;
  fields.min.value = state.alMin;
  fields.max.value = state.alMax;

  $('limits').addEventListener('submit', (event) => {
    event.preventDefault(); 
    const min = Number(fields.min.value);
    const max = Number(fields.max.value);
    if (min >= max) {
      $('formMsg').textContent = 'Мінімум має бути меншим за максимум';
      return;
    }
    state.alMin = min;
    state.alMax = max;
    save();
    render();
    $('formMsg').textContent = 'Пороги збережено';
  });
}

tick();
setInterval(tick, 3000);
