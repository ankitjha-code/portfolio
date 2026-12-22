import { experience, projects } from './data.js'

// Every place a skill can point to: Dentalkart case studies, whole jobs and projects.
const places = [
  ...experience.flatMap((job) => [
    { id: job.id, label: `${job.company}: all work`, stack: [] },
    ...(job.chapters ?? []).map((c) => ({ id: c.id, label: `${c.title} (${job.company})`, stack: c.stack })),
  ]),
  ...projects.map((p) => ({ id: p.id, label: `${p.name} (project)`, stack: p.stack })),
]

// Stack tags and skill names are written differently ("React 19", "Tailwind CSS"); reduce both to one key.
const alias = { 'tailwind css': 'tailwind', 'django rest framework': 'drf', 'neon postgresql': 'postgresql', 'gemini api': 'llm apis' }
const key = (s) => {
  const k = s.toLowerCase().replace(/\s+\d+$/, '')
  return alias[k] ?? k
}

export const skillName = (item) => (typeof item === 'string' ? item : item.name)

// Places where a skill was used: explicit `where` ids first, then every stack tag that matches.
export function evidenceFor(item) {
  const name = skillName(item)
  const explicit = typeof item === 'string' ? [] : item.where ?? []
  const ids = new Set(explicit)
  for (const p of places) if (p.stack.some((t) => key(t) === key(name))) ids.add(p.id)
  return [...ids].map((id) => places.find((p) => p.id === id)).filter(Boolean)
}
