import { Link } from "react-router-dom";
import linkedin from "../assets/svg/linkedin_icon.svg";
import discord from "../assets/svg/discord_icon.svg";
import github from "../assets/svg/github_icon.svg";
import jitsi from "../assets/svg/jitsi_icon.svg";
// import instagram from "../assets/svg/instagram_icon.svg";
import dev from "../assets/svg/dev_icon.svg";
// import api from "../assets/svg/api-svgrepo-com.svg";
import {
  Tooltip,
  TooltipContent,
  TooltipProvider,
  TooltipTrigger
} from "./ui/tooltip";

const Footer = () => {
  const year = new Date().getFullYear();
  return (
    <footer className="w-[80%] flex flex-col gap-2 border-t border-border_grey pt-[20px] mb-5 lg:px-0">
      <section className="w-full max-w-[1440px] mx-auto flex justify-between flex-wrap items-start md:!gap-1">
        <TooltipProvider delayDuration={200}>
          <div className="flex gap-4 mx-auto justify-between items-center xs:mb-5 md:mx-0">
            {/* LinkedIn */}
            <Tooltip>
              <TooltipTrigger asChild>
                <Link
                  to="https://www.linkedin.com/company/asociatia-oportunitati-si-cariere/"
                  target="_blank"
                  rel="noopener noreferrer"
                  className="mx-1"
                >
                  <img
                    src={linkedin}
                    alt="linkedin icon"
                    loading="lazy"
                    className="max-w-[100px]"
                  />
                </Link>
              </TooltipTrigger>
              <TooltipContent className="bg-text_grey text-white px-3 py-1.5 rounded-md text-sm">
                <p>LinkedIn</p>
              </TooltipContent>
            </Tooltip>

            {/* Instagram (Commented out)
            <Tooltip>
              <TooltipTrigger asChild>
                <Link to="https://www.instagram.com/peviitor.ro"
                  target="_blank" rel="noopener noreferrer" className="mx-1"
                >
                  <img
                    src={instagram}
                    alt="instagram icon"
                    className="max-w-[100px]"
                  />
                </Link>
              </TooltipTrigger>
              <TooltipContent className="bg-text_grey text-white px-3 py-1.5 rounded-md text-sm">
                <p>Instagram</p>
              </TooltipContent>
            </Tooltip> 
            */}

            {/* Discord */}
            <Tooltip>
              <TooltipTrigger asChild>
                <Link
                  to="https://discord.gg/t2aEdmR52a"
                  target="_blank"
                  rel="noopener noreferrer"
                  className="mx-1"
                >
                  <img
                    src={discord}
                    alt="discord icon"
                    loading="lazy"
                    className="max-w-[100px]"
                  />
                </Link>
              </TooltipTrigger>
              <TooltipContent className="bg-text_grey text-white px-3 py-1.5 rounded-md text-sm">
                <p>Discord</p>
              </TooltipContent>
            </Tooltip>

            {/* GitHub */}
            <Tooltip>
              <TooltipTrigger asChild>
                <Link
                  to="https://github.com/peviitor-ro"
                  target="_blank"
                  rel="noopener noreferrer"
                  className="mx-1"
                >
                  <img
                    src={github}
                    alt="github icon"
                    loading="lazy"
                    className="max-w-[100px]"
                  />
                </Link>
              </TooltipTrigger>
              <TooltipContent className="bg-text_grey text-white px-3 py-1.5 rounded-md text-sm">
                <p>GitHub</p>
              </TooltipContent>
            </Tooltip>

            {/* Jitsi */}
            <Tooltip>
              <TooltipTrigger asChild>
                <Link
                  to="https://meet.jit.si/PEVIITOR.RO"
                  target="_blank"
                  rel="noopener noreferrer"
                  className="mx-1"
                >
                  <img
                    src={jitsi}
                    alt="jitsi icon"
                    loading="lazy"
                    className="max-w-[100px]"
                  />
                </Link>
              </TooltipTrigger>
              <TooltipContent className="bg-text_grey text-white px-3 py-1.5 rounded-md text-sm">
                <p>Jitsi</p>
              </TooltipContent>
            </Tooltip>

            {/* DEV Community */}
            <Tooltip>
              <TooltipTrigger asChild>
                <Link
                  to="https://dev.to/t/peviitor/latest"
                  target="_blank"
                  rel="noopener noreferrer"
                  className="mx-1"
                >
                  <img
                    src={dev}
                    alt="dev icon"
                    loading="lazy"
                    className="max-w-[100px]"
                  />
                </Link>
              </TooltipTrigger>
              <TooltipContent className="bg-text_grey text-white px-3 py-1.5 rounded-md text-sm">
                <p>DEV Community</p>
              </TooltipContent>
            </Tooltip>

            {/* API (Commented out)
            <Link to="https://api.peviitor.ro/"
              target="_blank" rel="noopener noreferrer" className="mx-2"
            >
              <img src={api} alt="API icon" className="max-w-[100px]" />
            </Link> 
            */}
          </div>
        </TooltipProvider>

        <div className="flex flex-col w-full items-start gap-5 md:w-auto md:mx-0 md:flex-row md:flex-wrap md:items-start lg:gap-20">
          <div className="flex flex-col gap-1">
            <h3>
              <strong>Implică-te!</strong>
            </h3>
            <Link
              to="https://discord.gg/KPMkdUfQNu"
              target="_blank"
              rel="noopener noreferrer"
            >
              Alătură-te cauzei noastre
            </Link>
            <Link
              to="https://oportunitatisicariere.ro/implica-te.html"
              target="_blank"
              rel="noopener noreferrer"
            >
              Cum poți ajuta
            </Link>
            <Link
              to="https://oportunitatisicariere.ro/misiunea-noastra.html"
              target="_blank"
              rel="noopener noreferrer"
            >
              Misiune
            </Link>
          </div>

          <div className="flex flex-col gap-1">
            <h3>
              <strong>Ecosistem</strong>
            </h3>
            <Link
              to="https://api.peviitor.ro/"
              target="_blank"
              rel="noopener noreferrer"
            >
              API
            </Link>
            <Link
              to="https://epic.peviitor.ro"
              target="_blank"
              rel="noopener noreferrer"
            >
              Epic
            </Link>
          </div>

          <div className="flex flex-col gap-1">
            <h3>
              <strong>Informații suplimentare</strong>
            </h3>
            <Link to="/conditii-de-utilizare">Condiții de utilizare</Link>
            <Link to="/politica-de-confidentialitate">
              Politica de confidențialitate
            </Link>
          </div>
        </div>
      </section>
      <section className="winter-contrast-text w-full max-w-[1440px] mx-auto flex flex-col items-center mt-[20px] text-steel_grey lg:flex-row lg:gap-4">
        <p> © {year} - Toate drepturile rezervate</p>
        <Link
          to="https://www.oportunitatisicariere.ro"
          target="_blank"
          rel="noopener noreferrer"
        >
          <strong>ASOCIAȚIA OPORTUNITĂȚI ȘI CARIERE</strong>
        </Link>
      </section>
    </footer>
  );
};

export default Footer;
