export type DocStatus = 'draft' | 'published'

export type DocPage = {
  id: string
  parentId: string | null
  title: string
  slug: string
  status: DocStatus
  version: number
  updatedAt: string // ISO
}

export type ParamRow = {
  name: string
  type: string
  required: boolean
  description?: string
  example?: string
}

export type RequestBody = {
  contentType: 'application/json'
  schema?: string
  example?: string
}

export type EndpointResponse = {
  status: number
  description?: string
  example?: string
}

export type EndpointError = {
  status: number
  code?: string
  message?: string
}

export type EndpointMethod = 'GET' | 'POST' | 'PUT' | 'PATCH' | 'DELETE'
export type EndpointAuth = 'none' | 'bearer' | 'apiKey'

export type EndpointBlock = {
  id: string
  title: string
  method: EndpointMethod
  path: string
  auth: EndpointAuth
  description: string
  pathParams: ParamRow[]
  queryParams: ParamRow[]
  requestBody?: RequestBody
  responses: EndpointResponse[]
  errors: EndpointError[]
}

export type DocPageContent = {
  pageId: string
  markdown: string
  blocks: EndpointBlock[]
}

export type SearchHit = Pick<DocPage, 'id' | 'title' | 'slug'>
