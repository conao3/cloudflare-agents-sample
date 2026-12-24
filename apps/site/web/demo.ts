import { isLocal } from "./base.ts"

const section = document.getElementById("demo")
const root = document.getElementById("demo-root")
const button = document.getElementById("demo-start")

if (section !== null && root !== null && button instanceof HTMLButtonElement) {
  if (isLocal) section.hidden = false

  const start = async () => {
    if (button.disabled) return
    button.disabled = true
    button.textContent = "Loading…"
    try {
      const { mount } = await import("./mount.tsx")
      await mount(root, section.dataset["sample"] ?? "")
    } catch (e) {
      console.error(e)
      button.disabled = false
      button.textContent = "Loading failed. Try again"
    }
  }
  const startFromHash = () => {
    if (window.location.hash === "#demo" && !section.hidden) void start()
  }

  button.addEventListener("click", () => void start())
  window.addEventListener("hashchange", startFromHash)
  startFromHash()
}
