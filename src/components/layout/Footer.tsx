import { Link } from "react-router-dom";
import LetterSwapForward from "../ui/text/letter-swap-forward-anim";
import { cn } from "@/lib/utils";
import MorphButton from "../ui/morph-button";
import { HugeiconsIcon } from "@hugeicons/react";
import { Linkedin02Icon, GithubIcon, Mail01Icon, File01Icon } from "@hugeicons/core-free-icons";
import FooterBurstHeart from "../ui/FooterBurstHeart";

function FooterTooltip({ label }: { label: string }) {
  return (
    <span
      role="tooltip"
      className={cn(
        "pointer-events-none select-none absolute bottom-full left-1/2 -translate-x-1/2 mb-2.5 z-50",
        "px-2.5 py-1 rounded-lg whitespace-nowrap",
        "bg-[#1f2126] text-fog-white border border-white/15",
        "text-[11px] font-sans font-medium tracking-wide leading-snug",
        "shadow-[0_8px_24px_-4px_rgba(0,0,0,0.65)]",
        "opacity-0 translate-y-1 scale-95",
        "group-hover/tooltip:opacity-100 group-hover/tooltip:translate-y-0 group-hover/tooltip:scale-100",
        "group-focus-visible/tooltip:opacity-100 group-focus-visible/tooltip:translate-y-0 group-focus-visible/tooltip:scale-100",
        "transition-all duration-200 ease-out"
      )}
    >
      {label}
      <span
        aria-hidden="true"
        className="absolute -bottom-[5px] left-1/2 -translate-x-1/2 w-2 h-2 rotate-45 bg-[#1f2126] border-r border-b border-white/15"
      />
    </span>
  );
}

export default function Footer() {
  return (
    <footer 
      className={cn(
        "w-full relative z-20 flex flex-col items-center shrink-0 overflow-x-clip transition-colors duration-500",
        "bg-[oklch(14.5%_0_none)] shadow-none border-none"
      )}
    >
      <div className="w-full relative z-10 max-w-[1400px] py-8 md:py-9 px-6 md:px-12 flex flex-col md:flex-row justify-between items-center md:items-start gap-6 md:gap-0">
        
        {/* Left side: Brand & Social */}
        <div className="flex flex-col items-center md:items-start gap-3">
          <div className="flex flex-col items-center md:items-start font-sans">
            <div className="flex items-center gap-2.5">
              <Link
                to="/"
                className="inline-flex items-center text-[18px] font-bold tracking-tight text-white leading-none translate-y-[8px]"
              >
                <LetterSwapForward label="POFEI" />
              </Link>
              <FooterBurstHeart />
            </div>
            <p className="text-[12px] tracking-[0.2em] font-bold mt-3 text-ash-gray leading-none">
              Product Designer & AI Builder
            </p>
          </div>
          
          <div className="flex items-center gap-3 mt-2">
            <a
              href="https://www.linkedin.com/in/pofei-r-79586395/"
              target="_blank"
              rel="noreferrer"
              aria-label="LinkedIn"
              className="group/tooltip relative inline-flex items-center justify-center"
            >
              <MorphButton>
                <HugeiconsIcon icon={Linkedin02Icon} size={18} />
              </MorphButton>
              <FooterTooltip label="LinkedIn" />
            </a>
            <a
              href="https://github.com/PatrickJan88/My-Portfolio-Web"
              target="_blank"
              rel="noreferrer"
              aria-label="GitHub"
              className="group/tooltip relative inline-flex items-center justify-center"
            >
              <MorphButton>
                <HugeiconsIcon icon={GithubIcon} size={18} />
              </MorphButton>
              <FooterTooltip label="GitHub" />
            </a>
            <Link
              to="/contact"
              aria-label="Contact Me"
              className="group/tooltip relative inline-flex items-center justify-center"
            >
              <MorphButton>
                <HugeiconsIcon icon={Mail01Icon} size={18} />
              </MorphButton>
              <FooterTooltip label="Contact Me" />
            </Link>
            <a
              href="/docs/Pofei_Ran_CV_UX_UI_Designer.pdf"
              target="_blank"
              rel="noreferrer"
              aria-label="Resume"
              className="group/tooltip relative inline-flex items-center justify-center"
            >
              <MorphButton>
                <HugeiconsIcon icon={File01Icon} size={18} />
              </MorphButton>
              <FooterTooltip label="Resume" />
            </a>
          </div>
        </div>

        {/* Right side: Navigation */}
        <div className="flex items-center justify-center md:justify-end w-full md:w-auto h-full md:mt-1">
          <nav className="flex items-center gap-6 text-[13px] font-semibold tracking-widest font-sans text-white">
            <Link to="/" className="hover:text-slate-gray transition-colors">Home</Link>
            <Link to="/projects" className="hover:text-slate-gray transition-colors">Projects</Link>
            <Link to="/contact" className="hover:text-slate-gray transition-colors">Contact</Link>
          </nav>
        </div>
      </div>

      <div className="w-full relative z-10 border-t border-[oklch(20.5%_0_none)] py-2 flex items-center justify-center">
        <div className="w-full max-w-[1400px] px-6 md:px-12 flex flex-col md:flex-row justify-center md:justify-between items-center gap-1 md:gap-0">
          <span className="text-center md:text-left text-[12px] tracking-[0.15em] font-semibold font-sans text-slate-gray">
            © {new Date().getFullYear()} All Rights Reserved
          </span>
          <span className="text-center md:text-right text-[10px] tracking-[0.15em] font-bold text-slate-gray">
            Imagining &nbsp;·&nbsp; Building &nbsp;·&nbsp; Beyond
          </span>
        </div>
      </div>
    </footer>
  );
}
