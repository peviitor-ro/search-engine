import { useEffect, useId, useRef } from "react";
import { Snowflake, X } from "lucide-react";
import Logo from "./Logo";
import { useSeasonalTheme } from "../context/seasonalThemeContext";

const BAUBLE_PALETTES = [
  { light: "#ff8a8a", mid: "#e11d48", dark: "#881337" },
  { light: "#fef08a", mid: "#f59e0b", dark: "#b45309" },
  { light: "#6ee7b7", mid: "#10b981", dark: "#065f46" }
];

const FESTIVE_WORDS = ["sărbători", "fericite"];

const ChristmasBauble = ({ id, palette }) => (
  <svg
    viewBox="0 0 18 20"
    aria-hidden="true"
    className="winter-festive-bauble"
  >
    <defs>
      <radialGradient id={id} cx="35%" cy="32%" r="65%">
        <stop offset="0%" stopColor={palette.light} />
        <stop offset="55%" stopColor={palette.mid} />
        <stop offset="100%" stopColor={palette.dark} />
      </radialGradient>
    </defs>
    <circle
      cx="9"
      cy="2.2"
      r="1.4"
      fill="none"
      stroke="#fde68a"
      strokeWidth="1.2"
    />
    <rect x="6.5" y="3.2" width="5" height="2.4" rx="0.8" fill="#f59e0b" />
    <circle cx="9" cy="12" r="6.8" fill={`url(#${id})`} />
    <ellipse
      cx="6.8"
      cy="9.6"
      rx="1.8"
      ry="2.5"
      transform="rotate(-24 6.8 9.6)"
      fill="#ffffff"
      fillOpacity="0.65"
    />
  </svg>
);

const BreveAccent = () => (
  <svg
    viewBox="0 0 24 12"
    aria-hidden="true"
    className="winter-festive-breve"
  >
    <path
      d="M 3,3.5 C 6.5,10 17.5,10 21,3.5"
      fill="none"
      stroke="#f4f9ff"
      strokeWidth="3.2"
      strokeLinecap="round"
    />
  </svg>
);

const FestiveHolidayPhrase = ({ baseId }) => {
  let letterIndex = 0;
  let baubleIndex = 0;

  return (
    <span className="winter-festive-phrase text-[34px] sm:text-[42px] mt-4">
      <span className="sr-only">sărbători fericite!</span>
      {FESTIVE_WORDS.map((word, wordIdx) => (
        <span
          key={word}
          aria-hidden="true"
          className={wordIdx > 0 ? "ml-[0.26em] inline-flex" : "inline-flex"}
        >
          {Array.from(word).map((char, charIdx) => {
            const delay = `${(0.54 + letterIndex * 0.045).toFixed(3)}s`;
            letterIndex += 1;

            if (char === "i") {
              const palette =
                BAUBLE_PALETTES[baubleIndex % BAUBLE_PALETTES.length];
              const gradId = `${baseId}-bauble-${baubleIndex}`;
              baubleIndex += 1;
              return (
                <span
                  key={`${wordIdx}-${charIdx}`}
                  className="winter-festive-letter"
                  style={{ "--pop-delay": delay }}
                >
                  <span className="winter-festive-i-stem">i</span>
                  <ChristmasBauble id={gradId} palette={palette} />
                </span>
              );
            }

            if (char === "ă") {
              return (
                <span
                  key={`${wordIdx}-${charIdx}`}
                  className="winter-festive-letter"
                  style={{ "--pop-delay": delay }}
                >
                  a
                  <BreveAccent />
                </span>
              );
            }

            return (
              <span
                key={`${wordIdx}-${charIdx}`}
                className="winter-festive-letter"
                style={{ "--pop-delay": delay }}
              >
                {char}
              </span>
            );
          })}
        </span>
      ))}
    </span>
  );
};

const WinterWelcomeModal = () => {
  const { isWinterSeasonActive, hasSeenModal, setWinterTheme } =
    useSeasonalTheme();
  const dialogRef = useRef(null);
  const acceptBtnRef = useRef(null);
  const titleId = useId();
  const baseId = useId().replace(/:/g, "");

  const shouldShow = isWinterSeasonActive && !hasSeenModal;

  useEffect(() => {
    const dialog = dialogRef.current;
    if (!dialog || !shouldShow) return;

    if (typeof dialog.showModal === "function" && !dialog.open) {
      dialog.showModal();
      acceptBtnRef.current?.focus({ preventScroll: true });
    }

    const handleCancel = (e) => {
      e.preventDefault();
    };

    const handleClose = () => {
      if (dialog.open) return;

      const action = dialog.returnValue;
      dialog.returnValue = "";

      if (action === "accept") {
        setWinterTheme(true);
      } else if (action === "decline") {
        setWinterTheme(false);
      }
    };

    dialog.addEventListener("cancel", handleCancel);
    dialog.addEventListener("close", handleClose);

    return () => {
      dialog.removeEventListener("cancel", handleCancel);
      dialog.removeEventListener("close", handleClose);
    };
  }, [shouldShow, setWinterTheme]);

  if (!shouldShow) return null;

  return (
    <dialog
      ref={dialogRef}
      aria-labelledby={titleId}
      {...{ closedby: "none" }}
      className="winter-welcome-dialog font-PoppinsRegular"
    >
      <div className="relative flex flex-col items-center text-center px-6 pt-11 pb-7 sm:px-8">
        <form method="dialog" className="absolute top-4 right-4">
          <button
            type="submit"
            value="decline"
            aria-label="Închide"
            className="flex h-8 w-8 items-center justify-center rounded-full text-sky-100/80 transition-colors hover:bg-white/15 hover:text-white"
          >
            <X className="h-4 w-4" aria-hidden="true" />
          </button>
        </form>

        <h1
          id={titleId}
          className="flex flex-col items-center text-xl sm:text-2xl font-semibold text-white leading-snug mb-4"
        >
          <span className="inline-flex flex-wrap items-center justify-center gap-x-2 gap-y-1">
            <span>Echipa</span>
            <Logo festive alt="pe Viitor" className="translate-y-[2px]" />
            <span>vă urează</span>
          </span>
          <FestiveHolidayPhrase baseId={baseId} />
        </h1>

        <p className="text-base text-sky-100 mb-6">
          Dorești să activezi atmosfera festivă?
        </p>

        <form
          method="dialog"
          className="flex flex-col sm:flex-row items-center justify-center gap-3 w-full"
        >
          <button
            ref={acceptBtnRef}
            type="submit"
            value="accept"
            className="inline-flex w-full sm:w-auto items-center justify-center gap-2 rounded-full bg-text_orange px-6 py-2.5 text-sm font-semibold text-white shadow-md transition hover:brightness-110"
          >
            <Snowflake className="h-4 w-4" aria-hidden="true" />
            Da, activează
          </button>
          <button
            type="submit"
            value="decline"
            className="inline-flex w-full sm:w-auto items-center justify-center rounded-full border border-sky-200/45 bg-white/10 px-6 py-2.5 text-sm font-medium text-white transition hover:bg-white/20"
          >
            Nu, mulțumesc
          </button>
        </form>

        <p className="text-xs text-sky-200/85 mt-5">
          O poți activa sau dezactiva oricând din butonul aflat în antet.
        </p>
      </div>
    </dialog>
  );
};

export default WinterWelcomeModal;
