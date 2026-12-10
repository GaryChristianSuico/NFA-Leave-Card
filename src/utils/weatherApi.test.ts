import assert from 'node:assert/strict';
import test from 'node:test';
import {
  NFA_WEATHER_PRESETS,
  isQuotaExceededApiError,
  parseCurrentConditionsPayload,
  parseDailyForecastPayload,
} from './weatherApi';

test('isQuotaExceededApiError flags 429 and RESOURCE_EXHAUSTED without false positives on 404/500', () => {
  assert.equal(isQuotaExceededApiError(429, {}), true);
  assert.equal(
    isQuotaExceededApiError(403, { error: { status: 'RESOURCE_EXHAUSTED', code: 429 } }),
    true,
  );
  assert.equal(isQuotaExceededApiError(404, { error: { status: 'NOT_FOUND' } }), false);
  assert.equal(isQuotaExceededApiError(500, null), false);
});

test('parseDailyForecastPayload bounds-checks empty arrays and parses 3-day outlook cleanly', () => {
  assert.deepEqual(parseDailyForecastPayload({}), []);
  assert.deepEqual(parseDailyForecastPayload({ forecastDays: [] }), []);

  const parsed = parseDailyForecastPayload({
    forecastDays: [
      {
        displayDate: { year: 2026, month: 12, day: 10 },
        daytimeForecast: {
          weatherCondition: {
            iconBaseUri: 'https://maps.gstatic.com/weather/v1/partly_cloudy',
            description: { text: 'Partly sunny' },
            type: 'PARTLY_CLOUDY',
          },
          precipitation: { probability: { percent: 25 } },
        },
        maxTemperature: { degrees: 32.4 },
        minTemperature: { degrees: 24.1 },
      },
    ],
  });

  assert.equal(parsed.length, 1);
  assert.equal(parsed[0].conditionText, 'Partly sunny');
  assert.equal(parsed[0].iconUrl, 'https://maps.gstatic.com/weather/v1/partly_cloudy.svg');
  assert.equal(parsed[0].maxTempC, 32.4);
  assert.equal(parsed[0].minTempC, 24.1);
  assert.equal(parsed[0].rainChancePercent, 25);
});

test('parseCurrentConditionsPayload formats Google Weather API payload into WeatherReport', () => {
  const preset = NFA_WEATHER_PRESETS[0];
  const report = parseCurrentConditionsPayload(
    {
      currentTime: '2026-12-09T09:00:00Z',
      timeZone: { id: 'Asia/Manila' },
      isDaytime: true,
      weatherCondition: {
        iconBaseUri: 'https://maps.gstatic.com/weather/v1/sunny',
        description: { text: 'Sunny' },
        type: 'CLEAR',
      },
      temperature: { degrees: 31.2 },
      feelsLikeTemperature: { degrees: 34.5 },
      relativeHumidity: 68,
      uvIndex: 7,
      precipitation: { probability: { percent: 15 } },
      wind: {
        direction: { cardinal: 'EAST_NORTHEAST' },
        speed: { value: 14 },
      },
    },
    { label: preset.city, latitude: preset.latitude, longitude: preset.longitude },
  );

  assert.equal(report.locationLabel, preset.city);
  assert.equal(report.temperatureC, 31.2);
  assert.equal(report.feelsLikeC, 34.5);
  assert.equal(report.humidityPercent, 68);
  assert.equal(report.windKph, 14);
  assert.equal(report.windCardinal, 'ENE');
  assert.equal(report.rainChancePercent, 15);
  assert.equal(report.iconUrl, 'https://maps.gstatic.com/weather/v1/sunny.svg');
});
