import { createContext, useContext } from "react";

export const SeasonalThemeContext = createContext({
  season: null,
  isWinter: false,
  isWinterSeasonActive: false,
  isSantaSleigh: false,
  hasSeenModal: true,
  setWinterTheme: () => {},
  toggleWinterTheme: () => {}
});

export function useSeasonalTheme() {
  return useContext(SeasonalThemeContext);
}
