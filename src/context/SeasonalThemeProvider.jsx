import { useCallback, useEffect, useState } from "react";
import { SeasonalThemeContext } from "./seasonalThemeContext";
import SeasonalBackground from "../components/SeasonalBackground";
import {
  SEASONS,
  SEASON_THEME_CLASSES,
  getNextSeasonTransitionMs,
  getWinterSeasonId,
  isSantaSleighSeason,
  isWinterSeason
} from "../utils/seasonalTheme";

// Max 32-bit signed int delay for setTimeout (~24.8 days)
const MAX_TIMEOUT_MS = 2147483647;
const WINTER_PREF_KEY = "peviitor_winter_theme_enabled";
const WINTER_MODAL_SEEN_KEY = "peviitor_winter_modal_seen";

function readStorage(key) {
  try {
    return window.localStorage.getItem(key);
  } catch {
    return null;
  }
}

function writeStorage(key, value) {
  try {
    window.localStorage.setItem(key, value);
  } catch {
    // Ignore storage errors (private browsing, quota, jsdom)
  }
}

function readWinterPrefForSeason(targetSeasonId) {
  const raw = readStorage(WINTER_PREF_KEY);
  if (raw === `${targetSeasonId}:true`) return true;
  if (raw === `${targetSeasonId}:false`) return false;
  // Backwards-compatible fallback if an unprefixed value was saved in the same season
  if (raw === "true" && readStorage(WINTER_MODAL_SEEN_KEY) === targetSeasonId) {
    return true;
  }
  return false;
}

export const SeasonalThemeProvider = ({ children }) => {
  const [isWinterSeasonActive, setIsWinterSeasonActive] = useState(() =>
    isWinterSeason()
  );
  const [seasonId, setSeasonId] = useState(() => getWinterSeasonId());
  const [isSantaSleighAllowed, setIsSantaSleighAllowed] = useState(() =>
    isSantaSleighSeason()
  );
  const [seenSeasonId, setSeenSeasonId] = useState(() =>
    readStorage(WINTER_MODAL_SEEN_KEY)
  );
  const [winterEnabled, setWinterEnabled] = useState(() =>
    readWinterPrefForSeason(getWinterSeasonId())
  );

  const hasSeenModal = seenSeasonId === seasonId;
  const isWinter = isWinterSeasonActive && hasSeenModal && winterEnabled;
  const season = isWinter ? SEASONS.WINTER : null;
  const isSantaSleigh = isWinter && isSantaSleighAllowed;

  const setWinterTheme = useCallback(
    (enabled) => {
      const next = Boolean(enabled);
      setWinterEnabled(next);
      writeStorage(WINTER_PREF_KEY, `${seasonId}:${next}`);
      setSeenSeasonId(seasonId);
      writeStorage(WINTER_MODAL_SEEN_KEY, seasonId);
    },
    [seasonId]
  );

  const toggleWinterTheme = useCallback(() => {
    setWinterEnabled((prev) => {
      const next = !(hasSeenModal && prev);
      writeStorage(WINTER_PREF_KEY, `${seasonId}:${next}`);
      return next;
    });
    setSeenSeasonId(seasonId);
    writeStorage(WINTER_MODAL_SEEN_KEY, seasonId);
  }, [seasonId, hasSeenModal]);

  useEffect(() => {
    const root = document.documentElement;
    const allThemeClasses = Object.values(SEASON_THEME_CLASSES);

    root.classList.remove(...allThemeClasses);
    if (season && SEASON_THEME_CLASSES[season]) {
      root.classList.add(SEASON_THEME_CLASSES[season]);
    }

    return () => {
      root.classList.remove(...allThemeClasses);
    };
  }, [season]);

  useEffect(() => {
    let timeoutId;

    const scheduleCheck = () => {
      const now = new Date();
      const currentSeasonId = getWinterSeasonId(now);
      setIsWinterSeasonActive(isWinterSeason(now));
      setSeasonId(currentSeasonId);
      setWinterEnabled(readWinterPrefForSeason(currentSeasonId));
      setIsSantaSleighAllowed(isSantaSleighSeason(now));

      const msUntilNextTransition = getNextSeasonTransitionMs(now);
      const delay = Math.min(
        Math.max(msUntilNextTransition, 1000),
        MAX_TIMEOUT_MS
      );

      timeoutId = window.setTimeout(scheduleCheck, delay);
    };

    scheduleCheck();

    return () => {
      if (timeoutId !== undefined) {
        window.clearTimeout(timeoutId);
      }
    };
  }, []);

  return (
    <SeasonalThemeContext.Provider
      value={{
        season,
        isWinter,
        isWinterSeasonActive,
        isSantaSleigh,
        hasSeenModal,
        setWinterTheme,
        toggleWinterTheme
      }}
    >
      <SeasonalBackground />
      {children}
    </SeasonalThemeContext.Provider>
  );
};
