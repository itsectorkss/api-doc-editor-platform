import type { EndpointBlock } from '@/types/docs'

export type CurlOptions = {
  baseUrl?: string
  bearerTokenPlaceholder?: string
  apiKeyHeaderName?: string
  apiKeyPlaceholder?: string
}

function withQuery(path: string, q: EndpointBlock['queryParams']): string {
  if (!q?.length) return path
  const pairs = q
    .filter((p) => p.required)
    .map((p) => `${encodeURIComponent(p.name)}=${encodeURIComponent(p.example ?? `<${p.type}>`)}`)
  if (!pairs.length) return path
  return `${path}?${pairs.join('&')}`
}

export function buildCurl(block: EndpointBlock, opts: CurlOptions = {}): string {
  const baseUrl = (opts.baseUrl ?? 'https://api.example.com').replace(/\/$/, '')
  const token = opts.bearerTokenPlaceholder ?? '<token>'
  const apiKeyHeaderName = opts.apiKeyHeaderName ?? 'x-api-key'
  const apiKey = opts.apiKeyPlaceholder ?? '<apiKey>'

  const pathParams = block.pathParams ?? []
  let path = block.path
  for (const p of pathParams) {
    path = path.replace(`{${p.name}}`, encodeURIComponent(p.example ?? `<${p.name}>`))
  }

  const url = `${baseUrl}${withQuery(path, block.queryParams ?? [])}`

  const parts: string[] = []
  parts.push('curl')
  parts.push('-X', block.method)
  parts.push(`"${url}"`)

  if (block.auth === 'bearer') {
    parts.push('-H', `"Authorization: Bearer ${token}"`)
  }
  if (block.auth === 'apiKey') {
    parts.push('-H', `"${apiKeyHeaderName}: ${apiKey}"`)
  }

  const hasBody = Boolean(block.requestBody?.example)
  if (hasBody) {
    parts.push('-H', `"Content-Type: ${block.requestBody!.contentType}"`)
    // use single quotes for JSON payload to avoid escaping
    parts.push("--data", `'${block.requestBody!.example!.replace(/\n/g, '\\n')}'`)
  }

  return parts.join(' ') + (hasBody ? '' : '')
}
