// The data of the test station that the read-only tests check: test-data/<environment>.json.
// Staging and production have different stations, drivers, weeks and numbers, so these values are kept per
// environment (TEST_ENV: staging, production; production-wsws uses the production file).
// Production values were read from the production station on 2026-11-19 (GET requests only).
const path = require('path');

const env = process.env.TEST_ENV || 'staging';
const file = env.startsWith('production') ? 'production' : env;

const data = require(path.join(__dirname, '..', 'test-data', file + '.json'));

// The n weeks that end with the given week, oldest first: weeksUpTo('202634', 3) → ['202632', '202633', '202634'].
// Weeks of the same year only (the test weeks are not near the start of a year).
data.weeksUpTo = (week, n) => {
  const year = String(week).slice(0, 4);
  const last = Number(String(week).slice(4));
  return Array.from({ length: n }, (_, i) => year + String(last - n + 1 + i).padStart(2, '0'));
};

module.exports = data;
