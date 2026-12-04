export const SEASONS = {
  WINTER: "winter"
};

export const SEASON_THEME_CLASSES = {
  [SEASONS.WINTER]: "winter-theme"
};

const JANUARY = 0;
const DECEMBER = 11;

const ENABLE_SANTA_SLEIGH = true;

export function isSantaSleighSeason(date = new Date()) {
  return ENABLE_SANTA_SLEIGH && isWinterSeason(date);
}

export function getActiveSeason(date = new Date()) {
  const month = date.getMonth();
  const day = date.getDate();
  if (month === DECEMBER || (month === JANUARY && day < 6)) {
    return SEASONS.WINTER;
  }
  return null;
}

export function isWinterSeason(date = new Date()) {
  return getActiveSeason(date) === SEASONS.WINTER;
}

// Groups December and the following early January under a single holiday season ID
export function getWinterSeasonId(date = new Date()) {
  const year = date.getFullYear();
  return date.getMonth() === JANUARY ? String(year - 1) : String(year);
}

// Computes ms until the next seasonal boundary (Dec 1 or Jan 6)
export function getNextSeasonTransitionMs(date = new Date()) {
  const year = date.getFullYear();
  const month = date.getMonth();
  const day = date.getDate();

  let nextBoundary;
  if (month === DECEMBER) {
    nextBoundary = new Date(year + 1, JANUARY, 6, 0, 0, 0, 0);
  } else if (month === JANUARY && day < 6) {
    nextBoundary = new Date(year, JANUARY, 6, 0, 0, 0, 0);
  } else {
    nextBoundary = new Date(year, DECEMBER, 1, 0, 0, 0, 0);
  }

  return Math.max(nextBoundary.getTime() - date.getTime(), 0);
}
