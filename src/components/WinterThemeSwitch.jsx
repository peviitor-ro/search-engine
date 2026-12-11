import { useId } from "react";
import { Snowflake } from "lucide-react";
import { useSeasonalTheme } from "../context/seasonalThemeContext";
import { cn } from "@/lib/utils";

const WinterThemeSwitch = ({ className }) => {
  const { isWinter, isWinterSeasonActive, toggleWinterTheme } =
    useSeasonalTheme();
  const labelId = useId();

  if (!isWinterSeasonActive) return null;

  return (
    <div
      className={cn(
        "inline-flex items-center gap-2 select-none font-PoppinsRegular text-sm font-medium shrink-0 py-1",
        isWinter ? "text-white" : "text-text_grey",
        className
      )}
    >
      <span id={labelId} className="sr-only sm:not-sr-only">
        Atmosferă festivă
      </span>
      <span className="winter-switch-track">
        <input
          type="checkbox"
          role="switch"
          aria-labelledby={labelId}
          checked={isWinter}
          onChange={toggleWinterTheme}
          {...{ switch: "" }}
          className="winter-switch-input"
        />
        <span className="winter-switch-thumb" aria-hidden="true">
          <Snowflake className="w-4 h-4" strokeWidth={isWinter ? 2.6 : 2.2} />
        </span>
      </span>
    </div>
  );
};

export default WinterThemeSwitch;
