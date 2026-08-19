// perflens.config.js
// PerfLens — Pre & Post Performance Tool
// Docs: https://github.com/your-org/perflens

/** @type {import('./packages/cli/src/types/shared').PerfLensConfig} */
module.exports = {
  platform: 'web',

  // Branch to compare against (used to label 'pre' in CI)
  baseline: 'main',

  // Pages you want to profile (relative paths, resolved against baseUrl)
  pages: [
     '/',              // or whatever your real routes are
    '/salary-split',
    '/expenses',
    '/budget',
  ],

  // Your app URL — local dev server or a deployed preview URL
  baseUrl: 'http://localhost:3000',

  // How much change is allowed before it counts as a regression
  thresholds: {
    lcp:        200,      // ms  — Largest Contentful Paint
    cls:        0.05,     // score — Cumulative Layout Shift
    fid:        50,       // ms  — First Input Delay
    tti:        300,      // ms  — Time to Interactive
    bundleSize: '50kb',   // JS bundle increase per route
    score:      5,        // Lighthouse score drop
  },

  // AI root cause analysis via Groq (free — get key at console.groq.com)
  // Uncomment and add your key, then run: npm run perf:ai
  ai: {
    provider: 'groq',
    apiKey:   process.env.GROQ_API_KEY,
  },

  output: {
    postToPr: false,     // set true to auto-post report as MR/PR comment in CI
    // slack: 'https://hooks.slack.com/your-webhook-url',
  },
}
