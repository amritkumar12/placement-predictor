const http = require('node:http');
const fs = require('node:fs');
const path = require('node:path');

const ROOT = __dirname;
const PORT = Number(process.env.PORT || 8000);

// Exact parameters recovered from model.pkl (sklearn LogisticRegression 1.9.0).
// The original training columns are placement.csv: cgpa, iq -> placement.
const MODEL = Object.freeze({
  coefficient: [3.2787144042500986, -0.051817130539200715],
  intercept: -0.2045554144919181,
  featureMean: [5.991, 123.58],
  featureScale: [1.1379011380607718, 39.74397564411491],
  source: 'model.pkl',
});

function probability(cgpa, iq) {
  const scaledCgpa = (cgpa - MODEL.featureMean[0]) / MODEL.featureScale[0];
  const scaledIq = (iq - MODEL.featureMean[1]) / MODEL.featureScale[1];
  const score = MODEL.intercept + MODEL.coefficient[0] * scaledCgpa + MODEL.coefficient[1] * scaledIq;
  return 1 / (1 + Math.exp(-score));
}

function json(res, status, body) {
  res.writeHead(status, { 'Content-Type': 'application/json; charset=utf-8', 'Cache-Control': 'no-store' });
  res.end(JSON.stringify(body));
}

function staticFile(req, res) {
  const requestPath = req.url === '/' ? '/index.html' : req.url.split('?')[0];
  const safePath = path.normalize(requestPath).replace(/^([/\\])+/, '');
  const filePath = path.join(ROOT, safePath);
  if (!filePath.startsWith(ROOT)) return json(res, 403, { error: 'Forbidden' });
  fs.readFile(filePath, (error, content) => {
    if (error) return json(res, 404, { error: 'Not found' });
    const types = { '.html': 'text/html; charset=utf-8', '.css': 'text/css; charset=utf-8', '.js': 'text/javascript; charset=utf-8' };
    res.writeHead(200, { 'Content-Type': types[path.extname(filePath)] || 'application/octet-stream' });
    res.end(content);
  });
}

const server = http.createServer((req, res) => {
  if (req.method === 'POST' && req.url === '/predict') {
    let body = '';
    req.on('data', chunk => { body += chunk; if (body.length > 10_000) req.destroy(); });
    req.on('end', () => {
      try {
        const input = JSON.parse(body);
        const cgpa = Number(input.cgpa);
        const iq = Number(input.iq);
        if (!Number.isFinite(cgpa) || !Number.isFinite(iq) || cgpa < 3 || cgpa > 10 || iq < 37 || iq > 233) {
          return json(res, 400, { error: 'Inputs are outside the expected range.' });
        }
        const value = probability(cgpa, iq);
        return json(res, 200, { prediction: value >= 0.5 ? 1 : 0, probability: value, model: MODEL.source });
      } catch { return json(res, 400, { error: 'Invalid JSON.' }); }
    });
    return;
  }
  if (req.method === 'GET') return staticFile(req, res);
  return json(res, 405, { error: 'Method not allowed' });
});

server.listen(PORT, () => {
  console.log(`Signal is running at http://localhost:${PORT}`);
});
