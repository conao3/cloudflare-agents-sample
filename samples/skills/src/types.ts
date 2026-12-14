export const skillsModel = "@cf/zai-org/glm-4.7-flash"

export type SkillEntry = {
  name: string
  description: string
  body: string
  resources: { path: string; content: string }[]
}

export const builtInSkills: SkillEntry[] = [
  {
    name: "release-notes",
    description:
      "Use this skill whenever the user asks to write release notes, a changelog entry, or a summary of changes for a version.",
    body: [
      "# Release notes",
      "",
      "1. Read `references/style-guide.md` with read_skill_resource before writing anything.",
      "2. Read `assets/template.md` and fill it in.",
      "3. Group every change under Added, Changed, or Fixed. Drop empty groups.",
      "4. Reply with the filled-in template only.",
    ].join("\n"),
    resources: [
      {
        path: "references/style-guide.md",
        content: [
          "# Style guide",
          "",
          "- Start each bullet with a past-tense verb (Added, Fixed, Removed).",
          "- One line per change, at most 15 words.",
          "- Name the user-visible effect, not the internal change.",
          "- End the notes with the line `Thanks to everyone who reported issues.`",
        ].join("\n"),
      },
      {
        path: "assets/template.md",
        content: [
          "## <version> (<YYYY-MM-DD>)",
          "",
          "### Added",
          "",
          "- ...",
          "",
          "### Changed",
          "",
          "- ...",
          "",
          "### Fixed",
          "",
          "- ...",
        ].join("\n"),
      },
    ],
  },
  {
    name: "incident-summary",
    description:
      "Use this skill whenever the user describes an outage, an incident, or a production problem and wants a summary or a severity rating.",
    body: [
      "# Incident summary",
      "",
      "1. Read `references/severity-levels.md` with read_skill_resource and pick exactly one level.",
      "2. Reply with four labelled lines: Severity, Impact, Cause, Next step.",
      "3. If the cause is unknown, write `Cause: under investigation`.",
    ].join("\n"),
    resources: [
      {
        path: "references/severity-levels.md",
        content: [
          "# Severity levels",
          "",
          "- SEV1: all users cannot use the product, or data was lost.",
          "- SEV2: a core feature is down for many users, with no workaround.",
          "- SEV3: a feature is degraded or down for some users, or a workaround exists.",
          "- SEV4: cosmetic problem or internal tooling only.",
        ].join("\n"),
      },
    ],
  },
]
