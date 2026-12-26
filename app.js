const cgpa = document.querySelector('#cgpa');
const iq = document.querySelector('#iq');
const cgpaOutput = document.querySelector('#cgpa-output');
const iqOutput = document.querySelector('#iq-output');
const form = document.querySelector('#predict-form');
const resultCard = document.querySelector('#result-card');
const resultIcon = document.querySelector('#result-icon');
const resultLabel = document.querySelector('#result-label');
const resultTitle = document.querySelector('#result-title');
const resultCopy = document.querySelector('#result-copy');
const probabilityValue = document.querySelector('#probability-value');
const probabilityBar = document.querySelector('#probability-bar');
const modelNote = document.querySelector('#model-note');

function syncLabels() {
  cgpaOutput.value = Number(cgpa.value).toFixed(1);
  cgpaOutput.textContent = Number(cgpa.value).toFixed(1);
  iqOutput.value = iq.value;
  iqOutput.textContent = iq.value;
}

async function predict(event) {
  event.preventDefault();
  const submit = form.querySelector('button');
  submit.disabled = true;
  submit.querySelector('span').textContent = 'Reading signals…';
  resultCard.classList.remove('is-updating');
  requestAnimationFrame(() => resultCard.classList.add('is-updating'));

  try {
    const response = await fetch('/predict', {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({ cgpa: Number(cgpa.value), iq: Number(iq.value) }),
    });
    if (!response.ok) throw new Error('Prediction unavailable');
    const data = await response.json();
    const percent = Math.round(data.probability * 100);
    const placed = data.prediction === 1;

    resultCard.classList.toggle('is-positive', placed);
    resultIcon.textContent = placed ? '✦' : '↗';
    resultLabel.textContent = placed ? 'Estimated outcome · positive' : 'Estimated outcome · developing';
    resultTitle.innerHTML = placed ? 'A strong<br />signal.' : 'Keep building<br />your signal.';
    resultCopy.textContent = placed
      ? 'Your current profile is aligned with a positive placement prediction in this model. Keep the momentum going.'
      : 'The model sees a lower placement probability right now. Targeted improvement can shift the signal over time.';
    probabilityValue.textContent = `${percent}%`;
    probabilityBar.style.width = `${percent}%`;
    modelNote.textContent = `CGPA ${Number(cgpa.value).toFixed(1)} · IQ ${iq.value}`;
  } catch (error) {
    resultLabel.textContent = 'Prediction unavailable';
    resultTitle.innerHTML = 'Try that<br />again.';
    resultCopy.textContent = 'The model service could not be reached. Check that the local server is running.';
    modelNote.textContent = 'Connection issue';
  } finally {
    submit.disabled = false;
    submit.querySelector('span').textContent = 'Run prediction';
  }
}

cgpa.addEventListener('input', syncLabels);
iq.addEventListener('input', syncLabels);
form.addEventListener('submit', predict);
syncLabels();
