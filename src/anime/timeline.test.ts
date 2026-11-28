import test from 'node:test';
import assert from 'node:assert/strict';
import {
  formatTime,
  formatTimeWithMs,
  getCurrentAct,
  getCurrentScene,
  getActiveSubtitle,
  getProgressPercentage,
  clampTime,
  TOTAL_DURATION_SECONDS,
  ANIME_ACTS,
  ANIME_SCENES,
  ANIME_SUBTITLES
} from './timeline';

test('TOTAL_DURATION_SECONDS equals 300 seconds (5 minutes)', () => {
  assert.equal(TOTAL_DURATION_SECONDS, 300);
});

test('formatTime properly formats seconds to mm:ss', () => {
  assert.equal(formatTime(0), '00:00');
  assert.equal(formatTime(45), '00:45');
  assert.equal(formatTime(75), '01:15');
  assert.equal(formatTime(300), '05:00');
  assert.equal(formatTime(350), '05:00'); // clamps
  assert.equal(formatTime(-10), '00:00');
});

test('formatTimeWithMs formats tenths of seconds', () => {
  assert.equal(formatTimeWithMs(0), '00:00.0');
  assert.equal(formatTimeWithMs(12.5), '00:12.5');
  assert.equal(formatTimeWithMs(299.9), '04:59.9');
});

test('ANIME_ACTS spans all 5 minutes without gaps', () => {
  assert.equal(ANIME_ACTS.length, 5);
  assert.equal(ANIME_ACTS[0].startTime, 0);
  assert.equal(ANIME_ACTS[ANIME_ACTS.length - 1].endTime, 300);

  for (let i = 0; i < ANIME_ACTS.length - 1; i++) {
    assert.equal(ANIME_ACTS[i].endTime, ANIME_ACTS[i + 1].startTime);
  }
});

test('getCurrentAct returns correct act across the 5 minutes', () => {
  assert.equal(getCurrentAct(10).actNumber, 1);
  assert.equal(getCurrentAct(45).actNumber, 1);
  assert.equal(getCurrentAct(60).actNumber, 2);
  assert.equal(getCurrentAct(120).actNumber, 3);
  assert.equal(getCurrentAct(200).actNumber, 4);
  assert.equal(getCurrentAct(280).actNumber, 5);
});

test('getCurrentScene accurately resolves subdivided scenes', () => {
  const scene1 = getCurrentScene(10);
  assert.equal(scene1.id, 's1');
  const scene4 = getCurrentScene(90);
  assert.equal(scene4.id, 's4');
  const scene8 = getCurrentScene(210);
  assert.equal(scene8.id, 's8');
});

test('getActiveSubtitle returns matching subtitle or null if silent', () => {
  const sub1 = getActiveSubtitle(5);
  assert.ok(sub1 !== null);
  assert.equal(sub1?.speaker, 'Người Dẫn Truyện');

  const silentTime = getActiveSubtitle(0.5);
  assert.equal(silentTime, null);

  const subClimax = getActiveSubtitle(170);
  assert.ok(subClimax !== null);
  assert.equal(subClimax?.speaker, 'Quỷ Cẩu');
});

test('getProgressPercentage calculates correct completion', () => {
  assert.equal(getProgressPercentage(0), 0);
  assert.equal(getProgressPercentage(150), 50);
  assert.equal(getProgressPercentage(300), 100);
});

test('clampTime protects time boundary', () => {
  assert.equal(clampTime(-5), 0);
  assert.equal(clampTime(120), 120);
  assert.equal(clampTime(500), 300);
});
