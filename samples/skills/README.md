# skills

Agent Skills with progressive disclosure on the Think harness: one `SkillsAgent` per name (`/agents/skills-agent/<name>`), extending `Think` from `@cloudflare/think` on `@cf/zai-org/glm-4.7-flash`.

- `getSkills()` returns `skills.manifest({ id, skills })`: two skills defined in code, `release-notes` and `incident-summary`, each with a `SKILL.md`-style body and bundled `resources` (`references/` and `assets/` files).
- Only each skill's name and description go into the system prompt. When a request matches, the model calls `activate_skill` to load the instructions, then `read_skill_resource` to read the files the instructions name. The chat shows both tool calls.
- No script runner, so no Worker Loader binding is needed. The sample runs on the Workers Free plan.

`just-bash` is in `package.json` because `agents` imports it as an optional peer dependency and wrangler's bundler needs to resolve it.

Try it in the [live demo](https://s.conao3.com/tools/cloudflare-agents/samples/skills/).
