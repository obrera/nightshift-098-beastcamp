import type { CampOutcome } from './simulation'

import { type CompanionArchetype, type TrainingFocus, trainingFocuses } from '../data/archetypes'

export function generateCompanionSvg({
  archetype,
  outcome,
  schedule,
}: {
  archetype: CompanionArchetype
  outcome: CampOutcome
  schedule: TrainingFocus[]
}) {
  const [primary, secondary, ink] = archetype.palette
  const rings = schedule
    .slice(0, 14)
    .map((focus, index) => {
      const angle = (index / 14) * Math.PI * 2
      const x = 320 + Math.cos(angle) * 188
      const y = 320 + Math.sin(angle) * 188
      return `<circle cx="${x.toFixed(1)}" cy="${y.toFixed(1)}" r="${8 + (index % 3)}" fill="${trainingFocuses[focus].color}" opacity="0.82"/>`
    })
    .join('')
  const body = getSilhouette(archetype.silhouette, primary, secondary, ink)
  const badge = outcome.rarity.includes('Mythic') ? 'MYTHIC' : outcome.rarity.includes('Elite') ? 'ELITE' : 'TRAINED'

  return `<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 640 640" role="img" aria-label="${escapeXml(archetype.name)} BeastCamp asset">
  <defs>
    <radialGradient id="campGlow" cx="50%" cy="42%" r="62%">
      <stop offset="0%" stop-color="${secondary}" stop-opacity="0.92"/>
      <stop offset="46%" stop-color="${primary}" stop-opacity="0.42"/>
      <stop offset="100%" stop-color="#030712"/>
    </radialGradient>
    <filter id="soft"><feDropShadow dx="0" dy="18" stdDeviation="18" flood-color="#000" flood-opacity="0.45"/></filter>
  </defs>
  <rect width="640" height="640" fill="#030712"/>
  <path d="M0 455 C110 390 185 430 290 392 C405 350 485 380 640 315 L640 640 L0 640 Z" fill="#0f172a"/>
  <circle cx="320" cy="310" r="242" fill="url(#campGlow)" opacity="0.96"/>
  <circle cx="320" cy="310" r="208" fill="none" stroke="${secondary}" stroke-width="2" stroke-opacity="0.35"/>
  ${rings}
  <g filter="url(#soft)">${body}</g>
  <rect x="70" y="492" width="500" height="76" rx="12" fill="#020617" opacity="0.82" stroke="${primary}" stroke-opacity="0.5"/>
  <text x="94" y="526" fill="#f8fafc" font-family="Inter,Arial,sans-serif" font-size="28" font-weight="700">${escapeXml(archetype.name)}</text>
  <text x="94" y="552" fill="#cbd5e1" font-family="Inter,Arial,sans-serif" font-size="16">Growth ${outcome.growthScore} / Mood ${outcome.mood} / ${badge}</text>
  <text x="470" y="538" fill="${secondary}" font-family="Inter,Arial,sans-serif" font-size="18" font-weight="700" text-anchor="middle">098</text>
</svg>`
}

export function svgDataUri(svg: string) {
  return `data:image/svg+xml;utf8,${encodeURIComponent(svg)}`
}

function escapeXml(value: string) {
  return value.replaceAll('&', '&amp;').replaceAll('<', '&lt;').replaceAll('>', '&gt;').replaceAll('"', '&quot;')
}

function getSilhouette(kind: CompanionArchetype['silhouette'], primary: string, secondary: string, ink: string) {
  if (kind === 'cat') {
    return `<path d="M206 360 C208 280 255 222 321 222 C392 222 443 278 443 360 C443 420 395 464 323 464 C250 464 204 421 206 360Z" fill="${primary}"/>
    <path d="M240 249 L256 180 L303 229 M392 249 L381 180 L337 229" fill="${primary}"/>
    <path d="M251 366 C287 392 356 392 394 366" fill="none" stroke="${ink}" stroke-width="12" stroke-linecap="round" opacity="0.5"/>
    <circle cx="289" cy="315" r="13" fill="${secondary}"/><circle cx="356" cy="315" r="13" fill="${secondary}"/>`
  }
  if (kind === 'deer') {
    return `<path d="M214 386 C226 310 276 255 342 257 C413 260 455 318 439 389 C424 452 367 477 294 461 C238 448 205 421 214 386Z" fill="${primary}"/>
    <path d="M287 258 C269 210 244 181 208 166 M287 258 C259 231 224 225 190 235 M379 265 C409 213 437 185 472 174 M379 265 C407 235 442 230 477 241" fill="none" stroke="${secondary}" stroke-width="16" stroke-linecap="round"/>
    <circle cx="302" cy="330" r="11" fill="#0f172a"/><circle cx="372" cy="334" r="11" fill="#0f172a"/>`
  }
  if (kind === 'griffin') {
    return `<path d="M201 372 C244 300 275 260 338 265 C404 270 438 324 429 392 C414 446 358 474 290 450 C241 434 206 407 201 372Z" fill="${primary}"/>
    <path d="M259 312 C192 270 154 224 120 165 C197 180 251 211 304 270 M383 311 C451 267 492 223 520 161 C450 178 390 213 336 271" fill="${secondary}" opacity="0.86"/>
    <path d="M326 275 L385 234 L371 294" fill="${primary}"/><circle cx="354" cy="321" r="12" fill="#f8fafc"/>`
  }
  return `<path d="M154 356 C238 250 403 250 491 356 C424 414 230 416 154 356Z" fill="${primary}"/>
    <path d="M230 357 C268 304 374 304 414 357 C366 386 281 387 230 357Z" fill="${secondary}" opacity="0.84"/>
    <path d="M154 356 L91 411 M491 356 L552 411" stroke="${primary}" stroke-width="26" stroke-linecap="round"/>
    <circle cx="292" cy="342" r="9" fill="#020617"/><circle cx="352" cy="342" r="9" fill="#020617"/>`
}
