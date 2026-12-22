import { useState } from 'react'

// Architecture views drawn from each repo's README and source; no invented components.

const ideLayers = [
  {
    name: 'Browser',
    detail: 'React 19 · Monaco · Yjs · xterm.js',
    explain: 'The editor you type in. Monaco is the engine behind VS Code, Yjs merges edits from several people at once without conflicts, and xterm.js puts a real terminal in the page.',
  },
  {
    name: 'Caddy',
    detail: 'Automatic HTTPS · per-project subdomains',
    explain: 'The front door. It gets HTTPS certificates on its own and sends each project’s preview subdomain, and every deployed app, to the right place.',
  },
  {
    name: 'API + worker',
    detail: 'Express 5 · Prisma · Zod · WebSockets',
    explain: 'The brain. It signs people in, stores projects and files, and starts, stops and limits containers. Slow jobs run in a separate background worker fed by a Redis queue, so the editor never waits on them.',
  },
  {
    name: 'Project containers',
    detail: 'Docker · CPU/memory/process limits · isolated network · gVisor',
    explain: 'Where your code actually runs. Every project gets its own locked-down Docker container with capped CPU, memory and processes, no extra privileges and its own network, so one user’s code can never touch another’s. gVisor can add a second sandbox layer.',
  },
]

export function CloudIdeDiagram() {
  const [active, setActive] = useState(0)
  return (
    <figure className="diagram" aria-labelledby="ide-cap">
      <figcaption id="ide-cap" className="diagram-cap">Architecture: tap a layer to see what it does</figcaption>
      <ol className="flow">
        {ideLayers.map((l, i) => (
          <li key={l.name} className="flow-node" data-active={active === i}>
            <button type="button" aria-pressed={active === i} aria-controls="ide-explain" onClick={() => setActive(i)}>
              <strong>{l.name}</strong>
              <span>{l.detail}</span>
            </button>
          </li>
        ))}
      </ol>
      <p id="ide-explain" className="flow-explain" aria-live="polite">
        <span className="mono">{ideLayers[active].name}</span>
        {ideLayers[active].explain}
      </p>
      <ul className="stores" aria-label="Data stores used by the API">
        <li>PostgreSQL<small>platform + per-project DBs</small></li>
        <li>Redis<small>job queue · event pub/sub</small></li>
        <li>MinIO<small>file uploads (S3 API)</small></li>
      </ul>
    </figure>
  )
}

export function StreamJamDiagram() {
  const events = [
    ['user_connected', 'presence', '→'],
    ['update_activity', 'now listening', '→'],
    ['send_message', 'chat', '→'],
    ['users_online', 'broadcast', '←'],
    ['activity_updated', 'broadcast', '←'],
    ['receive_message', 'to recipient', '←'],
  ]
  return (
    <figure className="diagram" aria-labelledby="sj-cap">
      <figcaption id="sj-cap" className="diagram-cap">Real-time layer: Socket.io events from the source</figcaption>
      <div className="sj">
        <div className="sj-end">Client<small>React · Zustand</small></div>
        <ul className="sj-events">
          {events.map(([name, what, dir]) => (
            <li key={name} data-dir={dir === '→' ? 'up' : 'down'}>
              <code>{name}</code>
              <span><span aria-hidden="true">{dir} </span><span className="sr-only">{dir === '→' ? 'client to server: ' : 'server to client: '}</span>{what}</span>
            </li>
          ))}
        </ul>
        <div className="sj-end">Server<small>Express · Socket.io · MongoDB</small></div>
      </div>
      <p className="flow-explain">
        <span className="mono">How it works</span>
        Arrows pointing right are messages a listener’s app sends; arrows pointing left are what the server pushes back (to everyone, or to one chat partner) the instant it happens, with no page refresh.
      </p>
    </figure>
  )
}
