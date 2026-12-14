import { builtInSkills, skillsModel } from "@cfas/skills/types"
import { ChatView } from "../chat-view.tsx"
import { Card } from "../ui.tsx"

export const SkillsPage = () => (
  <ChatView
    harness="think"
    agentName="skills-agent"
    instance="default"
    suggestions={[
      "Write release notes for v1.4.0: dark mode, faster search, fixed a crash on logout.",
      "Our checkout page returned 500 errors for 20 minutes and nobody could pay. Summarize the incident.",
      "What skills do you have?",
    ]}
    side={
      <Card title="Skills (defined in code)">
        <ul className="flex flex-col gap-3 text-base">
          {builtInSkills.map((skill) => (
            <li key={skill.name} className="rounded border border-zinc-200 p-2">
              <code className="font-semibold text-zinc-900">{skill.name}</code>
              <p className="mt-1 text-sm text-zinc-600">{skill.description}</p>
              <ul className="mt-1 text-sm text-zinc-500">
                {skill.resources.map((r) => (
                  <li key={r.path}>
                    <code>{r.path}</code>
                  </li>
                ))}
              </ul>
            </li>
          ))}
        </ul>
        <p className="mt-3 text-sm text-zinc-500">
          Only the names and descriptions are in the system prompt. Watch the chat for{" "}
          <code>activate_skill</code> and <code>read_skill_resource</code>: the model loads the
          instructions and files only when a request matches.
        </p>
        <p className="mt-2 text-sm text-zinc-500">
          Model: <code>{skillsModel}</code>
        </p>
      </Card>
    }
  />
)
