// This file configures the initialization of Sentry on the client.
// The config you add here will be used whenever a users loads a page in their browser.
// https://docs.sentry.io/platforms/javascript/guides/nextjs/

import * as Sentry from "@sentry/nextjs";

Sentry.init({
  dsn: "https://cb0dc0980a5bf25c60abbba43f1826d1@o4511101206396928.ingest.us.sentry.io/4511101210525696",

  // Keep tracing lightweight so client interactions (typing/scrolling) never stutter
  tracesSampleRate: 0.1,

  // Setting this option to true will print useful information to the console while you're setting up Sentry.
  debug: false,
});
