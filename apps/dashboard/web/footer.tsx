import type { JSX } from "react"

type IconProps = { size?: number }

const svgProps = (size: number) => ({
  width: size,
  height: size,
  viewBox: "0 0 24 24",
  fill: "none",
  stroke: "currentColor",
  strokeWidth: 2,
  strokeLinecap: "round" as const,
  strokeLinejoin: "round" as const,
  "aria-hidden": true,
})

const BookIcon = ({ size = 14 }: IconProps) => (
  <svg {...svgProps(size)}>
    <path d="M2 4h6a4 4 0 0 1 4 4v12a3 3 0 0 0-3-3H2z" />
    <path d="M22 4h-6a4 4 0 0 0-4 4v12a3 3 0 0 1 3-3h7z" />
  </svg>
)

const BriefcaseIcon = ({ size = 14 }: IconProps) => (
  <svg {...svgProps(size)}>
    <rect x="2" y="7" width="20" height="14" rx="2" />
    <path d="M16 7V5a2 2 0 0 0-2-2h-4a2 2 0 0 0-2 2v2" />
  </svg>
)

const GridIcon = ({ size = 14 }: IconProps) => (
  <svg {...svgProps(size)}>
    <rect x="3" y="3" width="7" height="7" rx="1" />
    <rect x="14" y="3" width="7" height="7" rx="1" />
    <rect x="3" y="14" width="7" height="7" rx="1" />
    <rect x="14" y="14" width="7" height="7" rx="1" />
  </svg>
)

const PullRequestIcon = ({ size = 14 }: IconProps) => (
  <svg {...svgProps(size)}>
    <circle cx="6" cy="6" r="3" />
    <circle cx="18" cy="18" r="3" />
    <path d="M6 9v12" />
    <path d="M13 6h3a2 2 0 0 1 2 2v7" />
  </svg>
)

const ExternalIcon = ({ size = 14 }: IconProps) => (
  <svg {...svgProps(size)}>
    <path d="M7 17 17 7" />
    <path d="M7 7h10v10" />
  </svg>
)

const GithubIcon = ({ size = 14 }: IconProps) => (
  <svg width={size} height={size} viewBox="0 0 24 24" fill="currentColor" aria-hidden="true">
    <path d="M12 .5a11.5 11.5 0 0 0-3.64 22.41c.58.1.79-.25.79-.56v-2c-3.2.7-3.88-1.37-3.88-1.37-.52-1.33-1.28-1.69-1.28-1.69-1.05-.71.08-.7.08-.7 1.16.08 1.77 1.19 1.77 1.19 1.03 1.77 2.7 1.26 3.36.96.1-.75.4-1.26.73-1.55-2.55-.29-5.24-1.28-5.24-5.69 0-1.26.45-2.28 1.19-3.09-.12-.29-.52-1.46.11-3.05 0 0 .97-.31 3.17 1.18a11 11 0 0 1 5.77 0c2.2-1.49 3.17-1.18 3.17-1.18.63 1.59.23 2.76.11 3.05.74.81 1.19 1.83 1.19 3.09 0 4.42-2.69 5.39-5.26 5.68.41.36.78 1.06.78 2.14v3.17c0 .31.21.67.8.56A11.5 11.5 0 0 0 12 .5Z" />
  </svg>
)

const XIcon = ({ size = 13 }: IconProps) => (
  <svg width={size} height={size} viewBox="0 0 24 24" fill="currentColor" aria-hidden="true">
    <path d="M17.75 3h3.07l-6.7 7.66L22 21h-6.17l-4.83-6.32L5.47 21H2.4l7.17-8.2L2 3h6.33l4.37 5.77L17.75 3Zm-1.08 16.17h1.7L7.4 4.74H5.58l11.09 14.43Z" />
  </svg>
)

type AuthorLink = {
  href: string
  label: string
  icon: JSX.Element
  primary?: boolean
}

const authorLinks: readonly AuthorLink[] = [
  {
    href: "https://s.conao3.com/",
    label: "Blog (Conao3 Notes)",
    icon: <BookIcon />,
    primary: true,
  },
  {
    href: "https://s.conao3.com/en/portfolio/",
    label: "Portfolio",
    icon: <BriefcaseIcon />,
    primary: true,
  },
  { href: "https://s.conao3.com/sites/", label: "Tools", icon: <GridIcon /> },
  {
    href: "https://s.conao3.com/en/contributions/",
    label: "OSS Contributions",
    icon: <PullRequestIcon />,
  },
  { href: "https://github.com/conao3", label: "GitHub", icon: <GithubIcon /> },
  { href: "https://x.com/conao_3", label: "X (@conao_3)", icon: <XIcon /> },
]

const resourceLinks = [
  {
    href: "https://github.com/conao3/cloudflare-agents-sample",
    label: "GitHub (Apache-2.0)",
    icon: <GithubIcon />,
  },
  {
    href: "https://developers.cloudflare.com/agents/",
    label: "Cloudflare Agents Docs",
    icon: <ExternalIcon />,
  },
] as const

const pillBase =
  "inline-flex items-center gap-1.5 rounded-full border px-3 py-1 text-xs font-medium transition-colors"
const pillDefault =
  "border-zinc-200 bg-white text-zinc-700 hover:border-zinc-400 hover:text-zinc-900"
const pillPrimary = "border-orange-200 bg-orange-50/80 text-orange-900 hover:border-orange-400"

export const Footer = () => (
  <footer className="w-full border-t border-zinc-200 bg-zinc-100/75">
    <div className="mx-auto max-w-6xl px-4 py-8">
      <div className="grid gap-8 md:grid-cols-[minmax(0,1.25fr)_minmax(0,1fr)]">
        <section className="flex flex-col gap-4">
          <div className="flex items-start gap-3">
            <img
              src="/icon.jpg"
              alt="conao3"
              width={40}
              height={40}
              loading="lazy"
              className="h-10 w-10 shrink-0 rounded-full border border-zinc-200 object-cover"
            />
            <div>
              <p className="font-semibold text-zinc-900">conao3</p>
              <p className="text-base text-zinc-600">
                Software engineer building backend services, web apps, and open-source tools.
              </p>
            </div>
          </div>
          <nav aria-label="Author links" className="flex flex-wrap gap-2">
            {authorLinks.map((link) => (
              <a
                key={link.href}
                href={link.href}
                target="_blank"
                rel="noopener"
                className={`${pillBase} ${link.primary === true ? pillPrimary : pillDefault}`}
              >
                {link.icon}
                {link.label}
              </a>
            ))}
          </nav>
        </section>
        <section className="flex flex-col gap-3">
          <p className="text-base text-zinc-600">
            Interactive samples exploring Cloudflare Agents SDK, Durable Objects, MCP, and Workflows
            on the Workers free tier.
          </p>
          <div className="flex flex-wrap gap-x-4 gap-y-2 text-sm">
            {resourceLinks.map((link) => (
              <a
                key={link.href}
                href={link.href}
                target="_blank"
                rel="noopener"
                className="inline-flex items-center gap-1.5 text-zinc-700 hover:text-orange-700 hover:underline"
              >
                {link.icon}
                {link.label}
              </a>
            ))}
          </div>
        </section>
      </div>
    </div>
  </footer>
)
