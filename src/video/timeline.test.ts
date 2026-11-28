import test from 'node:test';
import assert from 'node:assert/strict';
import {
  TOTAL_DURATION_SECONDS,
  DOCUMENTARY_ACTS,
  DOCUMENTARY_SCENES,
  DOCUMENTARY_SUBTITLES,
  VOICE_PROFILES,
  formatTime,
  formatTimeWithMs,
  getCurrentAct,
  getCurrentScene,
  getActiveSubtitle,
  getNextSubtitle,
  getProgressPercentage,
  clampTime,
  getCameraTransform
} from './timeline';

test('TOTAL_DURATION_SECONDS equals exactly 600 seconds (10 minutes)', () => {
  assert.equal(TOTAL_DURATION_SECONDS, 600);
});

test('DOCUMENTARY_ACTS spans all 600 seconds continuously with 5 acts', () => {
  assert.equal(DOCUMENTARY_ACTS.length, 5);
  assert.equal(DOCUMENTARY_ACTS[0].startTime, 0);
  assert.equal(DOCUMENTARY_ACTS[DOCUMENTARY_ACTS.length - 1].endTime, 600);

  for (let i = 0; i < DOCUMENTARY_ACTS.length - 1; i++) {
    assert.equal(DOCUMENTARY_ACTS[i].endTime, DOCUMENTARY_ACTS[i + 1].startTime);
  }
});

test('DOCUMENTARY_SCENES spans 0 to 600 seconds continuously with 15 scenes', () => {
  assert.equal(DOCUMENTARY_SCENES.length, 15);
  assert.equal(DOCUMENTARY_SCENES[0].startTime, 0);
  assert.equal(DOCUMENTARY_SCENES[DOCUMENTARY_SCENES.length - 1].endTime, 600);

  for (let i = 0; i < DOCUMENTARY_SCENES.length - 1; i++) {
    assert.equal(DOCUMENTARY_SCENES[i].endTime, DOCUMENTARY_SCENES[i + 1].startTime);
    assert.ok(DOCUMENTARY_SCENES[i].actId >= 1 && DOCUMENTARY_SCENES[i].actId <= 5);
  }
});

test('DOCUMENTARY_SUBTITLES have 30 valid bilingual beats within [0, 600]', () => {
  assert.equal(DOCUMENTARY_SUBTITLES.length, 30);
  for (const sub of DOCUMENTARY_SUBTITLES) {
    assert.ok(sub.startTime >= 0 && sub.endTime <= 600);
    assert.ok(sub.startTime < sub.endTime);
    assert.ok(sub.textVi.trim().length > 0);
    assert.ok(sub.textEn.trim().length > 0);
  }
});

test('VOICE_PROFILES lists natural studio voices', () => {
  assert.ok(VOICE_PROFILES.length >= 4);
  assert.ok(VOICE_PROFILES.some((v) => v.id === 'Charon'));
  assert.ok(VOICE_PROFILES.some((v) => v.id === 'Kore'));
});

test('formatTime formats mm:ss and clamps at 10:00', () => {
  assert.equal(formatTime(0), '00:00');
  assert.equal(formatTime(120), '02:00');
  assert.equal(formatTime(240), '04:00');
  assert.equal(formatTime(390), '06:30');
  assert.equal(formatTime(510), '08:30');
  assert.equal(formatTime(600), '10:00');
  assert.equal(formatTime(750), '10:00');
  assert.equal(formatTime(-5), '00:00');
});

test('formatTimeWithMs formats tenths cleanly', () => {
  assert.equal(formatTimeWithMs(0), '00:00.0');
  assert.equal(formatTimeWithMs(245.5), '04:05.5');
  assert.equal(formatTimeWithMs(599.9), '09:59.9');
});

test('getCurrentAct resolves acts accurately across 10 minutes', () => {
  assert.equal(getCurrentAct(0).actNumber, 1);
  assert.equal(getCurrentAct(119.9).actNumber, 1);
  assert.equal(getCurrentAct(120).actNumber, 2);
  assert.equal(getCurrentAct(240).actNumber, 3);
  assert.equal(getCurrentAct(390).actNumber, 4);
  assert.equal(getCurrentAct(510).actNumber, 5);
  assert.equal(getCurrentAct(600).actNumber, 5);
});

test('getCurrentScene resolves 15 scene transitions accurately', () => {
  assert.equal(getCurrentScene(10).id, 's1');
  assert.equal(getCurrentScene(50).id, 's2');
  assert.equal(getCurrentScene(130).id, 's4');
  assert.equal(getCurrentScene(300).id, 's8');
  assert.equal(getCurrentScene(580).id, 's15');
});

test('getActiveSubtitle and getNextSubtitle resolve narration segments accurately', () => {
  const s1 = getActiveSubtitle(5);
  assert.ok(s1 !== null);
  assert.equal(s1?.id, 'sub-1');

  const gap = getActiveSubtitle(0.5);
  assert.equal(gap, null);

  const nextAfterGap = getNextSubtitle(0.5);
  assert.equal(nextAfterGap?.id, 'sub-1');

  const s30 = getActiveSubtitle(590);
  assert.ok(s30 !== null);
  assert.equal(s30?.id, 'sub-30');
});

test('getProgressPercentage and clampTime calculate 10-minute boundaries accurately', () => {
  assert.equal(getProgressPercentage(0), 0);
  assert.equal(getProgressPercentage(300), 50);
  assert.equal(getProgressPercentage(600), 100);
  assert.equal(clampTime(-10), 0);
  assert.equal(clampTime(360), 360);
  assert.equal(clampTime(900), 600);
  assert.equal(clampTime(Number.NaN), 0);
});

test('getCameraTransform computes deterministic eased Ken Burns camera motion', () => {
  const zoomInScene = DOCUMENTARY_SCENES[0]; // 0 to 40s zoom-in
  const startTransform = getCameraTransform(zoomInScene, 0);
  const endTransform = getCameraTransform(zoomInScene, 40);
  assert.equal(startTransform.scale, 1.0);
  assert.ok(Math.abs(endTransform.scale - 1.14) < 0.0001);

  const panLeftScene = DOCUMENTARY_SCENES[3]; // 120 to 160s pan-left
  const midPan = getCameraTransform(panLeftScene, 140);
  assert.equal(midPan.scale, 1.11);
  assert.ok(Math.abs(midPan.offsetX) < 0.0001);
});
