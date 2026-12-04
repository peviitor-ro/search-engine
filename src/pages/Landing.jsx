import {
  useState,
  useEffect,
  useRef,
  useCallback,
  lazy,
  Suspense
} from "react";
import { getNumberOfJobs } from "../utils/fetchData";
// images
import dungi from "../assets/svg/dungi.svg";
// racheta
import racheta from "../assets/svg/racheta.svg";
// components
import Logo from "../components/Logo";
import Search from "../components/Search";
import Footer from "../components/Footer";
import WinterThemeSwitch from "../components/WinterThemeSwitch";
import WinterWelcomeModal from "../components/WinterWelcomeModal";
// context
import { useSeasonalTheme } from "../context/seasonalThemeContext";

const SantaSleigh = lazy(() => import("../components/SantaSleigh"));

// Brief lead-in while header logo pops in and shaders pre-compile asynchronously
const LOGO_ANIMATION_DELAY_MS = 400;
const MOBILE_SLEIGH_MOUNT_DELAY_MS = 1050;

const SLEIGH_PLACEHOLDER_CLASS =
  "w-[300px] h-[200px] sm:w-[340px] sm:h-[227px] md:w-[376px] md:h-[251px] mt-6 lg:mt-0";

const Landing = () => {
  const { isSantaSleigh } = useSeasonalTheme();
  const navRef = useRef(null);
  const heroTextRef = useRef(null);
  const sleighSlotRef = useRef(null);
  const [data, setData] = useState();
  const [loading, setLoading] = useState(false);
  const [inputWidth, setInputWidth] = useState(300);
  const [sleighReady, setSleighReady] = useState(false);
  const [canMountSleigh, setCanMountSleigh] = useState(false);
  const isMobileViewport =
    typeof window !== "undefined" && window.innerWidth < 768;

  useEffect(() => {
    const fetchJobsData = async () => {
      try {
        setLoading(true);
        const numFound = await getNumberOfJobs();

        if (numFound) {
          setData(numFound);
        }
      } catch (error) {
        console.log(error);
      } finally {
        setLoading(false);
      }
    };

    fetchJobsData();
  }, []);

  const calculateInputWidth = () => {
    const screenWidth = window.innerWidth;

    if (screenWidth < 768) {
      setInputWidth(300);
    } else if (screenWidth >= 768 && screenWidth < 1024) {
      setInputWidth(360);
    } else if (screenWidth >= 1024 && screenWidth < 1280) {
      setInputWidth(590);
    } else if (screenWidth >= 1280) {
      setInputWidth(735);
    }
  };

  useEffect(() => {
    calculateInputWidth();
    window.addEventListener("resize", calculateInputWidth);
    return () => {
      window.removeEventListener("resize", calculateInputWidth);
    };
  }, []);

  const handleSleighReady = useCallback(() => {
    setSleighReady(true);
  }, []);

  useEffect(() => {
    if (!isSantaSleigh) {
      setSleighReady(false);
      setCanMountSleigh(false);
      return undefined;
    }

    const prefersReducedMotion =
      typeof window.matchMedia === "function" &&
      window.matchMedia("(prefers-reduced-motion: reduce)").matches;

    if (!isMobileViewport || prefersReducedMotion) {
      setCanMountSleigh(true);
      return undefined;
    }

    // On mobile, wait until the header logo animation completes AND the sleigh slot is in view
    let logoDone = false;
    let slotVisible = false;
    let observer = null;

    const tryMount = () => {
      if (logoDone && slotVisible) {
        setCanMountSleigh(true);
      }
    };

    const timerId = window.setTimeout(() => {
      logoDone = true;
      tryMount();
    }, MOBILE_SLEIGH_MOUNT_DELAY_MS);

    const slotEl = sleighSlotRef.current;
    if (slotEl && typeof IntersectionObserver === "function") {
      observer = new IntersectionObserver(
        (entries) => {
          if (entries[0]?.isIntersecting) {
            slotVisible = true;
            tryMount();
            observer.disconnect();
            observer = null;
          }
        },
        { rootMargin: "80px 0px" }
      );
      observer.observe(slotEl);
    } else {
      slotVisible = true;
    }

    return () => {
      window.clearTimeout(timerId);
      if (observer) observer.disconnect();
    };
  }, [isSantaSleigh, isMobileViewport]);

  useEffect(() => {
    if (!isSantaSleigh || !sleighReady) return undefined;

    let cancelled = false;
    let audio = null;

    import("../assets/audio/sleigh-bells.mp3").then(({ default: src }) => {
      if (cancelled) return;
      try {
        audio = new Audio(src);
        audio.volume = 0.85;
        const playPromise = audio.play();
        if (playPromise && typeof playPromise.catch === "function") {
          playPromise.catch(() => {});
        }
      } catch {
        // Ignore audio errors in non-browser test environments
      }
    });

    return () => {
      cancelled = true;
      if (audio) {
        try {
          audio.pause();
          audio.currentTime = 0;
        } catch {
          // Ignore pause errors in jsdom
        }
      }
    };
  }, [isSantaSleigh, sleighReady]);

  return (
    <div className="landing-page flex flex-col justify-between items-center py-5 min-h-[100vh] overflow-x-clip">
      <WinterWelcomeModal />
      <nav
        ref={navRef}
        className="relative z-20 w-[80%] md:w-[80%] max-w-[1500px] border-b border-border_grey flex items-center justify-between pb-1"
      >
        <Logo alt="peviitor-logo" />
        <WinterThemeSwitch />
      </nav>

      <main className="w-[70%] max-w-[1350px] gap-y-10 flex flex-wrap justify-center xs:gap-0 sm:gap-0 md:gap-2 lg:gap-0 items-center sm:items-start mt-[8em] mb-[10em] font-PoppinsRegular text-left">
        <div className="order-1">
          <div
            ref={heroTextRef}
            className="relative w-[300px] md:w-[486px] lg:w-[340px] xl:w-[486px]"
          >
            <h1 className="text-text_orange text-[40px] md:text-[44px] xl:text-6xl font-semibold  mb-2 leading-[110%]">
              Locul de muncă visat,
              <img
                src={dungi}
                alt="dungi"
                className="absolute top-[125px] left-[-3px] scale-[0.7] md:scale-[0.9] md:top-[90px] md:left-[-5px] lg:top-[138px] lg:left-[-30px] lg:scale-[0.7] xl:top-[113px] xl:left-[220px] xl:scale-110"
              />{" "}
              la un click distanță
            </h1>
            <h2 className="winter-contrast-text text-lg leading-6 text-text_grey">
              {loading ? (
                <>
                  Peste{" "}
                  <div className="animate-pulse inline-block h-3 bg-gray-300 rounded w-16" />{" "}
                  de locuri de muncă din România actualizate zilnic
                </>
              ) : data?.total.jobs > 0 ? (
                <>
                  Peste{" "}
                  <strong className="text-black">{data.total.jobs}</strong> de
                  locuri de muncă din România actualizate zilnic
                </>
              ) : (
                "Descoperă locuri de muncă din România, actualizate zilnic."
              )}
            </h2>
          </div>
        </div>
        <div ref={sleighSlotRef} className="order-3 lg:order-1 relative z-10">
          {isSantaSleigh ? (
            canMountSleigh ? (
              <Suspense
                fallback={
                  <div
                    aria-hidden="true"
                    className={SLEIGH_PLACEHOLDER_CLASS}
                  />
                }
              >
                <SantaSleigh
                  logoRef={navRef}
                  heroTextRef={heroTextRef}
                  entranceDelayMs={
                    isMobileViewport ? 0 : LOGO_ANIMATION_DELAY_MS
                  }
                  onReady={handleSleighReady}
                />
              </Suspense>
            ) : (
              <div aria-hidden="true" className={SLEIGH_PLACEHOLDER_CLASS} />
            )
          ) : (
            <img
              src={racheta}
              alt="racheta"
              width="376"
              height="251"
              {...{ fetchpriority: "high" }}
              className="min-w-[250px] mt-6 lg:mt-0 md:min-w-full"
            />
          )}
        </div>
        <div className="flex justify-center items-center order-2 2xl:shrink-0 2xl:grow-0 ">
          <Search inputWidth={inputWidth} />
        </div>
      </main>
      <Footer />
    </div>
  );
};

export default Landing;
