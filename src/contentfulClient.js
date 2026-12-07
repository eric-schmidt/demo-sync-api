import { createClient } from 'contentful';

const {
  VITE_SPACE_ID: space,
  VITE_ENVIRONMENT_ID: environment,
  VITE_CDA_TOKEN: accessToken,
} = import.meta.env;

// Names of required variables that are missing from .env, so the UI can say
// what to fix instead of crashing at import time (createClient throws).
export const missingEnvVars = Object.entries({ VITE_SPACE_ID: space, VITE_CDA_TOKEN: accessToken })
  .filter(([, value]) => !value)
  .map(([name]) => name);

// The Sync API does not resolve links, so use the client mode that skips
// client-side link resolution. That keeps responses as plain JSON, which can be
// stored in localStorage as-is.
export const client = missingEnvVars.length
  ? null
  : createClient({ space, accessToken, environment: environment || 'master' }).withoutLinkResolution;
