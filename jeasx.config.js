// https://www.jeasx.dev/configuration
//
// This file provides sensible defaults for various options.
// Feel free to customize them to suit your project's needs.

import querystring from "node:querystring";

export default {
  /** @type {() => import("esbuild").BuildOptions} */
  ESBUILD_SERVER_OPTIONS: () => ({
    // Timestamp used for cache busting (see `src/components/Layout.jsx`).
    define: { "process.env.BUILD_ID": `"${Date.now().toString(36)}"` },
    // Load SVG files as strings (see `src/loader.d.ts`).
    loader: { ".svg": "text" },
    // Create sourcemaps for debugging only in development.
    sourcemap: process.env.NODE_ENV === "development" && "inline",
  }),

  /** @type {() => import("esbuild").BuildOptions} */
  ESBUILD_BROWSER_OPTIONS: () => ({
    // Emit fonts as files with content-hashed names (see `src/browser/index.css`).
    loader: { ".woff2": "file" },
  }),

  /** @type {(fastify: import("fastify").FastifyInstance) => import("fastify").FastifyInstance} */
  FASTIFY_SERVER: (fastify) =>
    // Required only if you want to process form submissions via POST requests.
    fastify
      .addContentTypeParser(
        "application/x-www-form-urlencoded",
        { parseAs: "string" },
        async (_request, body) => querystring.parse(body),
      )
      // Read and write cookies, signed with a secret (see `src/admin`).
      .register(import("@fastify/cookie"), { secret: process.env.COOKIE_SECRET }),

  /** @type {() => import("fastify").FastifyServerOptions} */
  FASTIFY_SERVER_OPTIONS: () => ({
    // Log only errors in development to keep the console quiet.
    logger: { level: process.env.NODE_ENV === "development" ? "error" : "info" },
    // Enable this if a reverse proxy (e.g. Caddy) terminates TLS for your app. Otherwise, the
    // login cookie is sent without the "Secure" flag. Clients can fake the headers of a proxy,
    // so only use it if your app can't be reached directly.
    // See https://www.jeasx.dev/configuration#trust-proxy
    // trustProxy: true,
  }),

  /** @type {() => import("@fastify/send").SendOptions} */
  FASTIFY_SEND_OPTIONS: () => ({
    // Generate caching headers for static files.
    maxAge: process.env.NODE_ENV === "development" ? 0 : "365d",
  }),
};
