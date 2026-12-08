import Image from "next/image";
import Link from "next/link";
import { Mail } from "lucide-react";

function GithubIcon() {
  return (
    <svg viewBox="0 0 24 24" fill="currentColor" className="h-4 w-4">
      <path d="M12 .5C5.73.5.5 5.73.5 12c0 5.08 3.29 9.39 7.86 10.91.57.1.78-.25.78-.55 0-.27-.01-1.16-.02-2.1-3.2.7-3.88-1.36-3.88-1.36-.52-1.33-1.28-1.68-1.28-1.68-1.04-.71.08-.7.08-.7 1.15.08 1.76 1.18 1.76 1.18 1.03 1.76 2.69 1.25 3.34.96.1-.75.4-1.25.73-1.54-2.55-.29-5.24-1.28-5.24-5.69 0-1.26.45-2.29 1.18-3.09-.12-.29-.51-1.46.11-3.05 0 0 .96-.31 3.15 1.18a10.9 10.9 0 0 1 5.73 0c2.19-1.49 3.15-1.18 3.15-1.18.62 1.59.23 2.76.11 3.05.74.8 1.18 1.83 1.18 3.09 0 4.42-2.7 5.4-5.26 5.68.42.36.78 1.07.78 2.17 0 1.57-.01 2.83-.01 3.22 0 .3.2.66.79.55A11.5 11.5 0 0 0 23.5 12C23.5 5.73 18.27.5 12 .5Z" />
    </svg>
  );
}

function LinkedinIcon() {
  return (
    <svg viewBox="0 0 24 24" fill="currentColor" className="h-4 w-4">
      <path d="M20.45 20.45h-3.56v-5.57c0-1.33-.02-3.04-1.85-3.04-1.86 0-2.15 1.45-2.15 2.94v5.67H9.33V9h3.41v1.56h.05c.48-.9 1.64-1.85 3.37-1.85 3.6 0 4.27 2.37 4.27 5.46v6.28ZM5.34 7.43a2.07 2.07 0 1 1 0-4.14 2.07 2.07 0 0 1 0 4.14ZM7.12 20.45H3.56V9h3.56v11.45Z" />
    </svg>
  );
}

const SOCIALS = [
  { label: "GitHub", href: "https://github.com/", icon: <GithubIcon /> },
  { label: "LinkedIn", href: "https://www.linkedin.com/", icon: <LinkedinIcon /> },
  { label: "Email", href: "mailto:hello@lineup.app", icon: <Mail className="h-4 w-4" /> },
];

const PRODUCT_LINKS = [
  { label: "Features", href: "/#how-it-works" },
  { label: "Roadmap", href: "#" },
];

const CONNECT_LINKS = [
  { label: "GitHub", href: "https://github.com/" },
  { label: "LinkedIn", href: "https://www.linkedin.com/" },
  { label: "Contact", href: "mailto:hello@lineup.app" },
];

export function Footer() {
  const year = new Date().getFullYear();

  return (
    <footer className="relative overflow-hidden border-t border-border">
      <div
        aria-hidden
        className="pointer-events-none absolute inset-x-0 bottom-[-10%] z-0 select-none overflow-hidden text-center"
      >
        <span
          className="block whitespace-nowrap font-black uppercase leading-none tracking-tight"
          style={{
            fontSize: "clamp(4rem, 18vw, 13rem)",
            color: "rgba(255,255,255,0.02)",
            WebkitTextStroke: "1px rgba(255,255,255,0.08)",
          }}
        >
          LineUp
        </span>
      </div>

      <div className="relative z-10 mx-auto max-w-7xl px-4 py-16 sm:px-6">
        <div className="flex flex-col gap-10 sm:flex-row sm:justify-between">
          <div>
            <Link href="/" className="-ml-2 flex items-center gap-2 text-white">
              <Image src="/logo1.svg" alt="" width={8105} height={6191} className="h-8 w-auto" />
              <span className="text-lg font-semibold">LineUp</span>
            </Link>
            <p className="mt-4 max-w-xs text-sm text-muted-foreground">
              Follow every sport you love — all in one place.
            </p>
            <div className="mt-5 flex gap-3">
              {SOCIALS.map((social) => (
                <a
                  key={social.label}
                  href={social.href}
                  target="_blank"
                  rel="noreferrer"
                  aria-label={social.label}
                  className="flex h-9 w-9 items-center justify-center rounded-full border border-white/15 text-muted-foreground transition-colors hover:border-white/30 hover:text-foreground"
                >
                  {social.icon}
                </a>
              ))}
            </div>
          </div>

          <div className="flex gap-16">
            <div>
              <h3 className="text-sm font-semibold text-foreground">Product</h3>
              <ul className="mt-4 space-y-3 text-sm text-muted-foreground">
                {PRODUCT_LINKS.map((link) => (
                  <li key={link.label}>
                    <Link href={link.href} className="hover:text-foreground">
                      {link.label}
                    </Link>
                  </li>
                ))}
              </ul>
            </div>

            <div>
              <h3 className="text-sm font-semibold text-foreground">Connect</h3>
              <ul className="mt-4 space-y-3 text-sm text-muted-foreground">
                {CONNECT_LINKS.map((link) => (
                  <li key={link.label}>
                    <a href={link.href} target="_blank" rel="noreferrer" className="hover:text-foreground">
                      {link.label}
                    </a>
                  </li>
                ))}
              </ul>
            </div>
          </div>
        </div>

        <div className="mt-16 flex flex-col gap-3 text-xs text-muted-foreground sm:flex-row sm:items-center sm:justify-between">
          <p>
            © {year} LineUp — Built by Judechihan
          </p>
          <a href="https://github.com/" target="_blank" rel="noreferrer" className="hover:text-foreground">
            Source code
          </a>
        </div>
      </div>
    </footer>
  );
}
