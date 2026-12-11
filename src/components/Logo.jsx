import LogoSvg from "../assets/svg/logo.svg?react";
import santaHat from "../assets/svg/santa-hat.svg";
import { useSeasonalTheme } from "../context/seasonalThemeContext";
import { cn } from "@/lib/utils";

const LOGO_WORDS = ["pe", "viitor"];

const Logo = ({ alt = "peviitor", className, festive = false }) => {
  const { isWinter } = useSeasonalTheme();
  const isFestiveLogo = festive || isWinter;

  if (!isFestiveLogo) {
    return (
      <span className={cn("relative inline-block", className)}>
        <LogoSvg role="img" aria-label={alt} className="block" />
      </span>
    );
  }

  let letterIndex = 0;

  return (
    <span
      className={cn(
        "winter-logo-wrapper winter-logo-festive relative inline-flex items-center",
        className
      )}
    >
      <span role="img" aria-label={alt} className="winter-logo-text">
        {LOGO_WORDS.map((word, wordIdx) => (
          <span
            key={word}
            aria-hidden="true"
            className={wordIdx > 0 ? "ml-[0.24em] inline-flex" : "inline-flex"}
          >
            {Array.from(word).map((char, charIdx) => {
              const delay = `${(0.05 + letterIndex * 0.055).toFixed(3)}s`;
              letterIndex += 1;

              return (
                <span
                  key={`${wordIdx}-${charIdx}`}
                  className="winter-logo-letter"
                  style={{ "--pop-delay": delay }}
                >
                  {char}
                </span>
              );
            })}
          </span>
        ))}
      </span>
      <img
        src={santaHat}
        alt=""
        aria-hidden="true"
        className="winter-santa-hat"
      />
    </span>
  );
};

export default Logo;
