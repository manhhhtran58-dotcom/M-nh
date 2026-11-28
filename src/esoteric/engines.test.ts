import test from 'node:test';
import assert from 'node:assert/strict';
import {
  analyzeIChingLines,
  calculateBaZi,
  calculateFengShui,
  calculateKuaNumber,
  calculateLiuRen,
  calculateLiuYao,
  calculateMeiHua,
  calculateQiMen,
  calculateTaiYi,
  calculateZiWei,
  toJulianDayNumber
} from './easternEngines';
import {
  calculateAstrology,
  calculateNumerology,
  castGeomancyShield,
  castIfaOdu,
  castRunes,
  drawLenormandSpread,
  drawTarotSpread
} from './westernGlobalEngines';
import { HEXAGRAMS } from './hexagramsData';
import { FULL_TAROT_DECK, LENORMAND_DECK } from './tarotData';
import { ELDER_FUTHARK, GEOMANTIC_FIGURES, PRINCIPAL_ODU_16 } from './ancientData';
import { ESOTERIC_TRADITIONS } from './knowledgeBase';

test('Knowledge base datasets are complete', () => {
  assert.equal(HEXAGRAMS.length, 64);
  assert.equal(FULL_TAROT_DECK.length, 78);
  assert.equal(LENORMAND_DECK.length, 36);
  assert.equal(ELDER_FUTHARK.length, 24);
  assert.equal(GEOMANTIC_FIGURES.length, 16);
  assert.equal(PRINCIPAL_ODU_16.length, 16);
  assert.equal(ESOTERIC_TRADITIONS.length, 20);
});

test('I Ching binary hexagram lookup and nuclear/changed hexagram calculation', () => {
  // Thuần Càn (111111) with bottom line changing (9) -> Thiên Phong Cấu (011111)
  const res = analyzeIChingLines([9, 7, 7, 7, 7, 7], 'three_coins');
  assert.equal(res.primaryHexagram.number, 1);
  assert.equal(res.primaryHexagram.name, 'Thuần Càn');
  assert.deepEqual(res.movingIndices, [1]);
  assert.equal(res.changedHexagram?.number, 44);
  assert.equal(res.changedHexagram?.name, 'Thiên Phong Cấu');
});

test('Mei Hua Yi Shu Ti/Yong Five Elements calculation', () => {
  // 1=Càn (Kim), 6=Khảm (Thủy), total=7 -> line 1 moving -> Lower is Dụng (Khảm Thủy), Upper is Thể (Càn Kim)
  const mh = calculateMeiHua(1, 6);
  assert.equal(mh.movingLine, 1);
  assert.equal(mh.tiTrigram.name, 'Càn');
  assert.equal(mh.yongTrigram.name, 'Khảm');
  assert.equal(mh.interaction.relation, 'Thể sinh Dụng (Tiêu Hao)');
});

test('Julian Day Number and BaZi Four Pillars deterministic verification', () => {
  // 2000-01-01 is JDN 2451545 -> Day Pillar Mậu Ngọ, Year Pillar before Lập Xuân = Kỷ Mão
  assert.equal(toJulianDayNumber(2000, 1, 1), 2451545);
  const bazi = calculateBaZi('2000-01-01', '12:00');
  assert.equal(bazi.yearPillar.ganzhi, 'Kỷ Mão');
  assert.equal(bazi.dayPillar.ganzhi, 'Mậu Ngọ');
  assert.equal(bazi.dayMaster, 'Mậu');
});

test('Zi Wei Dou Shu places 12 palaces and all 14 major stars', () => {
  const zw = calculateZiWei(3, 15, 0, 0); // Month 3, Day 15, Tý hour, Giáp year
  assert.equal(zw.palaces.length, 12);
  assert.equal(zw.mingBranch, 'Thìn');
  const allStars = zw.palaces.flatMap((p) => p.stars);
  assert.equal(allStars.length, 14);
  assert.ok(allStars.includes('Tử Vi'));
  assert.ok(allStars.includes('Thiên Phủ'));
});

test('Feng Shui Kua number and Flying Stars 9-palace grid', () => {
  assert.equal(calculateKuaNumber(1990, 'male'), 1);
  assert.equal(calculateKuaNumber(2005, 'female'), 2);
  const fs = calculateFengShui(1990, 'male', 9, 'Nam');
  assert.equal(fs.group, 'Đông Tứ Mệnh');
  assert.equal(fs.flyingStarsGrid.length, 9);
});

test('San Shi (Liu Yao, Qi Men, Liu Ren, Tai Yi) deterministic outputs', () => {
  const ly = calculateLiuYao([7, 8, 7, 8, 7, 8], '2026-11-19');
  assert.equal(ly.lines.length, 6);
  assert.equal(ly.xunKong.length, 2);

  const qm = calculateQiMen('2026-11-19', '10:30');
  assert.equal(qm.palaces.length, 9);
  assert.equal(qm.dunType, 'Âm Độn');

  const lr = calculateLiuRen('2026-11-19', '10:30');
  assert.equal(lr.fourClasses.length, 4);
  assert.equal(lr.threeTransmissions.length, 3);

  const ty = calculateTaiYi(2026);
  assert.ok(ty.juNumber >= 1 && ty.juNumber <= 72);
});

test('Pythagorean, Chaldean, and Gematria Numerology with Vietnamese diacritics', () => {
  const num = calculateNumerology('Nguyễn Minh Anh', '1996-07-14', 2026);
  assert.equal(num.normalizedName, 'NGUYENMINHANH');
  assert.equal(num.lifePath, 1); // 1996(25->7) + 7 + 14(5) = 19 -> 10 -> 1
  assert.ok(num.chaldeanCompound > 0);
  assert.ok(num.latinGematria > 0);
});

test('Multi-tradition Astrology (Tropical, Jyotish, Mayan Tzolkin, Tibetan)', () => {
  // 2012-12-21 is famously 4 Ahau (Tone 4, Ahau = 20th seal, Kin 160)
  const maya = calculateAstrology('2012-12-21');
  assert.equal(maya.mayanTone, 4);
  assert.ok(maya.mayanSeal.includes('Ahau'));
  assert.equal(maya.mayanKin, 160);
});

test('Geomancy Shield Chart mathematical parity invariant (Judge always has even total dots)', () => {
  for (let i = 0; i < 10; i++) {
    const shield = castGeomancyShield();
    const sumBits = shield.judge.bits.reduce((a, b) => a + b, 0);
    assert.equal(sumBits % 2, 0);
  }
  const tarot = drawTarotSpread(3);
  assert.equal(tarot.cards.length, 3);
  const len = drawLenormandSpread(3);
  assert.equal(len.cards.length, 3);
  const runes = castRunes(3);
  assert.equal(runes.length, 3);
  const ifa = castIfaOdu();
  assert.ok(ifa.combinedName.length > 0);
});
