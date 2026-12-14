import { skills, Think } from "@cloudflare/think"
import { routeAgentRequest } from "agents"
import { builtInSkills, skillsModel } from "./types.ts"

const catalog = skills.manifest({ id: "built-in", skills: builtInSkills })

export class SkillsAgent extends Think<Env> {
  override getModel() {
    return skillsModel
  }

  override getSystemPrompt() {
    return [
      "You are an assistant in a demo of Agent Skills on Cloudflare Agents.",
      "When a request matches a skill, call activate_skill first, then follow its instructions,",
      "including reading the resources it names with read_skill_resource.",
      "Keep answers short and answer in the user's language.",
    ].join(" ")
  }

  override getSkills() {
    return [catalog]
  }
}

export default {
  async fetch(request: Request, env: Env): Promise<Response> {
    return (await routeAgentRequest(request, env)) ?? new Response("Not found", { status: 404 })
  },
} satisfies ExportedHandler<Env>
