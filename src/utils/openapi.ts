import type { EndpointBlock, EndpointMethod } from '@/types/docs'

type OpenApi = {
  openapi?: string
  swagger?: string
  paths?: Record<string, Record<string, any>>
}

export type OpenApiChoice = { id: string; method: EndpointMethod; path: string; summary?: string }

export function listOpenApiChoices(json: unknown): OpenApiChoice[] {
  const doc = json as OpenApi
  if (!doc?.paths) return []
  const out: OpenApiChoice[] = []
  for (const [path, methods] of Object.entries(doc.paths)) {
    for (const [m, op] of Object.entries(methods)) {
      const up = m.toUpperCase()
      if (!['GET','POST','PUT','PATCH','DELETE'].includes(up)) continue
      out.push({ id: `${up} ${path}`, method: up as EndpointMethod, path, summary: op?.summary })
    }
  }
  return out
}

export function makeBlockFromOpenApi(json: unknown, choice: OpenApiChoice): EndpointBlock | null {
  const doc = json as OpenApi
  const op = doc?.paths?.[choice.path]?.[choice.method.toLowerCase()]
  if (!op) return null

  const id = crypto.randomUUID()
  const pathParams = Array.isArray(op.parameters)
    ? op.parameters
        .filter((p: any) => p?.in === 'path')
        .map((p: any) => ({
          name: p.name ?? '',
          type: p.schema?.type ?? 'string',
          required: Boolean(p.required),
          description: p.description,
          example: p.example ? String(p.example) : undefined,
        }))
    : []
  const queryParams = Array.isArray(op.parameters)
    ? op.parameters
        .filter((p: any) => p?.in === 'query')
        .map((p: any) => ({
          name: p.name ?? '',
          type: p.schema?.type ?? 'string',
          required: Boolean(p.required),
          description: p.description,
          example: p.example ? String(p.example) : undefined,
        }))
    : []

  const reqJson = op.requestBody?.content?.['application/json']
  const requestBody = reqJson
    ? {
        contentType: 'application/json' as const,
        schema: reqJson.schema ? JSON.stringify(reqJson.schema, null, 2) : undefined,
        example: reqJson.example ? JSON.stringify(reqJson.example, null, 2) : undefined,
      }
    : undefined

  const responses = op.responses
    ? Object.entries(op.responses).map(([status, r]: any) => ({
        status: Number(status),
        description: r?.description,
        example: r?.content?.['application/json']?.example
          ? JSON.stringify(r.content['application/json'].example, null, 2)
          : undefined,
      }))
    : []

  return {
    id,
    title: op.summary ?? `${choice.method} ${choice.path}`,
    method: choice.method,
    path: choice.path,
    auth: 'bearer',
    description: op.description ?? '',
    pathParams,
    queryParams,
    requestBody,
    responses,
    errors: [],
  }
}
