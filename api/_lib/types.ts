import type { IncomingMessage, ServerResponse } from 'node:http'

// Minimal shape matching what Vercel's Node.js runtime provides on top of
// plain http req/res, and what Express provides natively — so the same
// handler works unmodified against our local Express dev server and
// against Vercel's deployed runtime.
export type ApiRequest = IncomingMessage & {
  query: Record<string, string | string[] | undefined>
  body: unknown
}

export type ApiResponse = ServerResponse & {
  status: (statusCode: number) => ApiResponse
  json: (body: unknown) => void
}
