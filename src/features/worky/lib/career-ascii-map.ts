import type { CarreraId } from '@/domain/vocational/types';
import type { CAREER_ASCII_LOADERS } from './career-ascii-loaders';

export type CareerAsciiSlug = keyof typeof CAREER_ASCII_LOADERS;

export interface CareerAsciiScenes {
  readonly hero: CareerAsciiSlug;
  readonly steps: readonly [CareerAsciiSlug, CareerAsciiSlug, CareerAsciiSlug];
  readonly study: CareerAsciiSlug;
  readonly family: CareerAsciiSlug;
}

export const CAREER_ASCII_BY_ID: Readonly<Record<CarreraId, CareerAsciiScenes>> = {
  // Systems engineering: architecture, delivery, and keeping services healthy.
  C01: { hero: 'architecture-map', steps: ['data-flow', 'er-diagram', 'ci-pipeline'], study: 'sequence-diagram', family: 'uptime-monitor' },
  C02: { hero: 'scatter-plot', steps: ['sql-query-runner', 'histogram', 'gradient-descent'], study: 'neural-forward-pass', family: 'line-chart-live' },
  C03: { hero: 'code-editor', steps: ['git-branching', 'coverage-report', 'blue-green-deploy'], study: 'state-machine', family: 'release-published' },
  C04: { hero: 'matrix-rain', steps: ['network-traffic', 'packet-sniffer', 'otp-code-entry'], study: 'oauth-flow', family: 'password-strength-meter' },
  C05: { hero: 'circuit-trace', steps: ['simple-circuit-current', 'oscilloscope-morph', 'front-panel-switches'], study: 'magnet-field-lines', family: 'smart-home-panel' },
  C06: { hero: 'sankey-flow', steps: ['gantt-chart', 'gauge-cluster', 'kanban-board'], study: 'flowchart', family: 'goal-progress-rings' },
  C07: { hero: 'east-river-bridge-sunrise', steps: ['terrain-flyover', 'empty-construction-crane', 'rope-bridge'], study: 'spring-mass', family: 'tower-bridge-lift' },
  C08: { hero: 'clockwork-gears', steps: ['rotating-cube', 'double-pendulum', 'gauge-cluster'], study: 'spring-coil', family: 'desk-fan' },
  C09: { hero: 'water-cycle-diagram', steps: ['weather-city-widget', 'nitrogen-cycle', 'rainforest-falls-mist'], study: 'energy-pyramid', family: 'growing-tree' },
  C10: { hero: 'rock-cycle-loop', steps: ['terrain-flyover', 'crystal-grains', 'delivery-route-tracker'], study: 'subduction-volcano', family: 'granite-towers-lake' },

  // Health: anatomy, monitoring, prevention and daily care.
  C11: { hero: 'heart-3d', steps: ['heart-blood-flow', 'lungs-breathing', 'heatmap-grid'], study: 'mitosis-stages', family: 'heartbeat-rule' },
  C12: { hero: 'heartbeat-rule', steps: ['calendar-month', 'pulse-line', 'heart-blood-flow'], study: 'lungs-breathing', family: 'voxel-heart' },
  C13: { hero: 'mind-map', steps: ['chat-thread', 'calendar-year-heatmap', 'line-chart-live'], study: 'venn-diagram', family: 'ripple-pond' },
  C14: { hero: 'prism-dispersion', steps: ['calendar-month', 'gauge-cluster', 'analog-clock'], study: 'rotating-cube', family: 'goal-progress-rings' },
  C15: { hero: 'fruit-bowl-apple-roll', steps: ['calculator-app', 'pie-chart', 'soup-ladle-bowls'], study: 'energy-pyramid', family: 'autumn-harvest' },
  C16: { hero: 'org-chart', steps: ['kanban-board', 'gantt-chart', 'goal-progress-rings'], study: 'flowchart', family: 'calendar-month' },
  C17: { hero: 'amber-ledger-spreadsheet', steps: ['data-table', 'spreadsheet-recalc', 'box-plot-live'], study: 'calculator-app', family: 'empty-payment-success' },
  C18: { hero: 'line-chart-live', steps: ['histogram', 'stacked-area-stream', 'stock-ticker'], study: 'scatter-plot', family: 'spinning-coin' },
  C19: { hero: 'funnel-conversion', steps: ['radar-chart-morph', 'marquee-sign', 'bar-chart-race'], study: 'pie-chart', family: 'star-rating-review' },
  C20: { hero: 'wireframe-globe', steps: ['world-map-pings', 'delivery-route-tracker', 'checkout-payment-flow'], study: 'sankey-flow', family: 'victoria-harbour-junk' },

  // Civic and creative work.
  C21: { hero: 'parliament-seats', steps: ['search-autocomplete', 'typewriter', 'timeline'], study: 'venn-diagram', family: 'colosseum-golden-hour' },
  C22: { hero: 'breaking-news-ticker', steps: ['teleprompter-script', 'studio-mixing-desk', 'subtitle-captions'], study: 'film-projector', family: 'radio-dial-tuning' },
  C23: { hero: 'chalkboard-lettering', steps: ['mind-map', 'paper-plane-loop', 'word-ladder-morph'], study: 'flowchart', family: 'sprouting-plant-smile' },
  C24: { hero: 'contributors-wall', steps: ['world-map-pings', 'chat-thread', 'calendar-month'], study: 'mind-map', family: 'living-root-bridge' },
  C25: { hero: 'wireframe-city', steps: ['terrain-flyover', 'rotating-cube', 'harbour-sails-opera'], study: 'penrose-growth', family: 'alpine-lake-village' },
  C26: { hero: 'color-picker-sliders', steps: ['pen-stroke-word', 'pixel-paint-program', 'kinetic-word-slam'], study: 'truchet-tiles', family: 'kaleidoscope' },

  // Applied technical careers.
  C27: { hero: 'ide-debugger-stepping', steps: ['file-tree', 'code-editor', 'test-runner-dots'], study: 'binary-search-steps', family: 'release-published' },
  C28: { hero: 'network-topology', steps: ['dns-resolution', 'load-balancer', 'cluster-rollout'], study: 'tcp-handshake', family: 'empty-cloud-saved' },
  C29: { hero: 'process-task-manager', steps: ['empty-offline-plug', 'post-memory-test', 'maintenance-mode'], study: 'boot-sequence', family: 'empty-reconnecting' },
  C30: { hero: 'window-tiling-manager', steps: ['color-picker-sliders', 'form-validation-errors', 'network-waterfall'], study: 'skeleton-loader', family: 'onboarding-stepper' },
  C31: { hero: 'robot-sign-crew', steps: ['front-panel-switches', 'oscilloscope-morph', 'circuit-breaker'], study: 'state-machine', family: 'robot-wave-blink' },
  C32: { hero: 'clockwork-gears', steps: ['speed-gauge', 'ide-debugger-stepping', 'circuit-lap-racer'], study: 'spring-coil', family: 'switchback-dusk-drive' },
  C33: { hero: 'simple-circuit-current', steps: ['circuit-breaker', 'gauge-cluster', 'circuit-trace'], study: 'magnet-field-lines', family: 'windmill' },
  C34: { hero: 'pulse-line', steps: ['onboarding-stepper', 'heartbeat-rule', 'calendar-month'], study: 'heart-blood-flow', family: 'voxel-heart' },
  C35: { hero: 'sizzling-skewer-grill', steps: ['boiling-pasta-pot', 'oven-bread-rise', 'cake-icing-turntable'], study: 'states-of-matter', family: 'birthday-cake' },
  C36: { hero: 'kanban-board', steps: ['data-table', 'calendar-month', 'checkout-payment-flow'], study: 'org-chart', family: 'goal-progress-rings' },
  C37: { hero: 'spreadsheet-recalc', steps: ['calculator-app', 'amber-ledger-spreadsheet', 'empty-payment-success'], study: 'donut-chart', family: 'sparkline-row' },
  C38: { hero: 'delivery-route-tracker', steps: ['data-table', 'crate-pusher', 'dijkstra-path'], study: 'sankey-flow', family: 'departures-hall-board' },
  C39: { hero: 'funnel-conversion', steps: ['neon-sign-flicker', 'heatmap-grid', 'bar-chart-race'], study: 'calendar-year-heatmap', family: 'star-rating-review' },
  C40: { hero: 'machu-picchu-cloud', steps: ['departures-hall-board', 'empty-welcome-door', 'star-rating-review'], study: 'world-map-pings', family: 'tropical-island' },
};
