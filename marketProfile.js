// marketProfile.js

const TICK_SIZE = 0.5;
const VALUE_AREA_PCT = 0.70;

function roundToTick(price) {
  return Math.round(price / TICK_SIZE) * TICK_SIZE;
}

function buildVolumeProfile(candles) {
  const profile = {};

  for (const candle of candles) {
    const low    = roundToTick(candle.low);
    const high   = roundToTick(candle.high);
    const levels = [];

    for (let p = low; p <= high; p = roundToTick(p + TICK_SIZE)) {
      levels.push(parseFloat(p.toFixed(1)));
    }

    if (!levels.length) continue;

    const volPerLevel = candle.volume / levels.length;

    for (const level of levels) {
      const key = level.toFixed(1);
      profile[key] = (profile[key] || 0) + volPerLevel;
    }
  }

  return profile;
}

function calculateMarketProfile(candles) {
  if (!candles || candles.length === 0) {
    throw new Error("No candle data provided");
  }

  const profile = buildVolumeProfile(candles);

  const levels = Object.entries(profile)
    .map(([price, vol]) => ({ price: parseFloat(price), vol }))
    .sort((a, b) => a.price - b.price);

  const totalVolume  = levels.reduce((sum, l) => sum + l.vol, 0);
  const targetVolume = totalVolume * VALUE_AREA_PCT;

  // POC → highest volume level
  const poc = levels.reduce((max, l) => (l.vol > max.vol ? l : max), levels[0]);

  let vahIdx = levels.findIndex((l) => l.price === poc.price);
  let valIdx = vahIdx;
  let accumulated = poc.vol;

  // Expand value area from POC, always adding higher-volume side
  while (accumulated < targetVolume) {
    const upVol   = vahIdx + 1 < levels.length ? levels[vahIdx + 1].vol : 0;
    const downVol = valIdx - 1 >= 0            ? levels[valIdx - 1].vol : 0;

    if (upVol === 0 && downVol === 0) break;

    if (upVol >= downVol) {
      vahIdx++;
      accumulated += upVol;
    } else {
      valIdx--;
      accumulated += downVol;
    }
  }

  return {
    poc: levels[levels.findIndex((l) => l.price === poc.price)].price,
    vah: levels[vahIdx].price,
    val: levels[valIdx].price,
  };
}

module.exports = { calculateMarketProfile };