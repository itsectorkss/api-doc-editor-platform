import type { DocPage, DocPageContent, EndpointBlock } from '@/types/docs'

function isoNow() {
  return new Date().toISOString()
}

export type Db = {
  pages: DocPage[]
  contentById: Record<string, DocPageContent>
  // token -> role
  tokens: Record<string, 'viewer' | 'editor' | 'admin'>
}

function makeBlock(partial: Partial<EndpointBlock> & Pick<EndpointBlock, 'title' | 'method' | 'path'>): EndpointBlock {
  return {
    id: crypto.randomUUID(),
    title: partial.title,
    method: partial.method,
    path: partial.path,
    auth: partial.auth ?? 'bearer',
    description: partial.description ?? '',
    pathParams: partial.pathParams ?? [],
    queryParams: partial.queryParams ?? [],
    requestBody: partial.requestBody,
    responses: partial.responses ?? [],
    errors: partial.errors ?? [],
  }
}

export function createSeedDb(): Db {
  const now = isoNow()

  // CMS-like documentation structure (fits “Vue + MKDocs documentation” roles)
  const pages: DocPage[] = [
    { id: 'p1', parentId: null, title: 'Introduction', slug: 'introduction', status: 'published', version: 1, updatedAt: now },
    { id: 'p2', parentId: null, title: 'Architecture', slug: 'architecture', status: 'published', version: 1, updatedAt: now },
    { id: 'p3', parentId: null, title: 'Authentication', slug: 'authentication', status: 'published', version: 2, updatedAt: now },
    { id: 'p4', parentId: null, title: 'Roles & Permissions (RBAC)', slug: 'rbac', status: 'published', version: 1, updatedAt: now },

    { id: 'p5', parentId: null, title: 'API Reference', slug: 'api-reference', status: 'published', version: 1, updatedAt: now },

    { id: 'p6', parentId: 'p5', title: 'Users', slug: 'users', status: 'published', version: 3, updatedAt: now },
    { id: 'p7', parentId: 'p5', title: 'Content Pages', slug: 'content-pages', status: 'published', version: 2, updatedAt: now },
    { id: 'p8', parentId: 'p5', title: 'Media', slug: 'media', status: 'draft', version: 1, updatedAt: now },
    { id: 'p9', parentId: 'p5', title: 'Webhooks', slug: 'webhooks', status: 'published', version: 1, updatedAt: now },

    { id: 'p10', parentId: null, title: 'Errors', slug: 'errors', status: 'published', version: 1, updatedAt: now },
    { id: 'p11', parentId: null, title: 'Pagination & Filtering', slug: 'pagination', status: 'published', version: 1, updatedAt: now },
    { id: 'p12', parentId: null, title: 'Changelog', slug: 'changelog', status: 'published', version: 6, updatedAt: now },
  ]

  // ---- Endpoint blocks (CMS API style) ----

  const blocksAuth: EndpointBlock[] = [
    makeBlock({
      title: 'Login (email + password)',
      method: 'POST',
      path: '/api/v1/auth/login',
      auth: 'none',
      description: 'Exchange credentials for an access token. Tokens expire in 60 minutes.',
      requestBody: {
        contentType: 'application/json',
        schema: '{ "email": "string", "password": "string" }',
        example: JSON.stringify({ email: 'admin@example.com', password: '********' }, null, 2),
      },
      responses: [
        {
          status: 200,
          description: 'OK',
          example: JSON.stringify(
            {
              token: 'eyJhbGciOiJIUzI1NiIsInR5cCI6IkpXVCJ9...',
              expiresIn: 3600,
              user: { id: 'u_admin', email: 'admin@example.com', role: 'admin' },
            },
            null,
            2,
          ),
        },
      ],
      errors: [
        { status: 400, code: 'VALIDATION_ERROR', message: 'Email/password required' },
        { status: 401, code: 'INVALID_CREDENTIALS', message: 'Invalid email or password' },
      ],
    }),
    makeBlock({
      title: 'Refresh token',
      method: 'POST',
      path: '/api/v1/auth/refresh',
      auth: 'bearer',
      description: 'Issue a new token before expiration. Requires a valid current token.',
      responses: [
        {
          status: 200,
          description: 'OK',
          example: JSON.stringify({ token: 'eyJ...new', expiresIn: 3600 }, null, 2),
        },
      ],
      errors: [{ status: 401, code: 'UNAUTHORIZED', message: 'Missing or invalid token' }],
    }),
    makeBlock({
      title: 'Logout',
      method: 'POST',
      path: '/api/v1/auth/logout',
      auth: 'bearer',
      description: 'Invalidate current token (server-side).',
      responses: [{ status: 204, description: 'No Content' }],
      errors: [{ status: 401, code: 'UNAUTHORIZED', message: 'Missing or invalid token' }],
    }),
  ]

  const blocksUsers: EndpointBlock[] = [
    makeBlock({
      title: 'List users',
      method: 'GET',
      path: '/api/v1/users',
      description: 'Returns a paginated list of users. Supports filtering and search.',
      queryParams: [
        { name: 'page', type: 'number', required: false, description: 'Page number (1-based)', example: '1' },
        { name: 'limit', type: 'number', required: false, description: 'Items per page (max 100)', example: '20' },
        { name: 'q', type: 'string', required: false, description: 'Search by email or name', example: 'kate' },
        { name: 'role', type: 'string', required: false, description: 'Filter by role', example: 'editor' },
        { name: 'sort', type: 'string', required: false, description: 'Sort field', example: 'createdAt' },
        { name: 'order', type: 'string', required: false, description: 'Sort order', example: 'desc' },
      ],
      responses: [
        {
          status: 200,
          description: 'OK',
          example: JSON.stringify(
            {
              data: [
                { id: 'u_admin', email: 'admin@example.com', role: 'admin', createdAt: '2025-01-15T10:12:00Z' },
                { id: 'u_ed', email: 'editor@example.com', role: 'editor', createdAt: '2025-02-01T09:00:00Z' },
              ],
              meta: { page: 1, limit: 20, total: 124, hasNext: true },
            },
            null,
            2,
          ),
        },
      ],
      errors: [{ status: 401, code: 'UNAUTHORIZED', message: 'Missing or invalid token' }],
    }),
    makeBlock({
      title: 'Get user',
      method: 'GET',
      path: '/api/v1/users/{id}',
      description: 'Returns a user by id.',
      pathParams: [{ name: 'id', type: 'string', required: true, description: 'User id', example: 'u_admin' }],
      responses: [
        {
          status: 200,
          description: 'OK',
          example: JSON.stringify(
            {
              id: 'u_admin',
              email: 'admin@example.com',
              name: 'Admin',
              role: 'admin',
              createdAt: '2025-01-15T10:12:00Z',
              lastLoginAt: '2026-02-19T09:43:00Z',
            },
            null,
            2,
          ),
        },
      ],
      errors: [
        { status: 401, code: 'UNAUTHORIZED', message: 'Missing or invalid token' },
        { status: 404, code: 'USER_NOT_FOUND', message: 'User does not exist' },
      ],
    }),
    makeBlock({
      title: 'Create user',
      method: 'POST',
      path: '/api/v1/users',
      description: 'Creates a new user. Admin only.',
      requestBody: {
        contentType: 'application/json',
        schema: '{ "email": "string", "name": "string", "role": "viewer|editor|admin" }',
        example: JSON.stringify({ email: 'new@example.com', name: 'New User', role: 'viewer' }, null, 2),
      },
      responses: [
        {
          status: 201,
          description: 'Created',
          example: JSON.stringify({ id: 'u_999', email: 'new@example.com', role: 'viewer', createdAt: '2026-02-19T10:00:00Z' }, null, 2),
        },
      ],
      errors: [
        { status: 400, code: 'VALIDATION_ERROR', message: 'Invalid payload' },
        { status: 403, code: 'FORBIDDEN', message: 'Admin role required' },
      ],
    }),
    makeBlock({
      title: 'Update user',
      method: 'PATCH',
      path: '/api/v1/users/{id}',
      description: 'Updates a user. Admin/editor depending on policy.',
      pathParams: [{ name: 'id', type: 'string', required: true, description: 'User id', example: 'u_ed' }],
      requestBody: {
        contentType: 'application/json',
        schema: '{ "name"?: "string", "role"?: "viewer|editor|admin" }',
        example: JSON.stringify({ name: 'Editor Kate', role: 'editor' }, null, 2),
      },
      responses: [{ status: 200, description: 'OK', example: JSON.stringify({ id: 'u_ed', name: 'Editor Kate', role: 'editor' }, null, 2) }],
      errors: [
        { status: 400, code: 'VALIDATION_ERROR', message: 'Invalid payload' },
        { status: 403, code: 'FORBIDDEN', message: 'Not enough permissions' },
        { status: 404, code: 'USER_NOT_FOUND', message: 'User does not exist' },
      ],
    }),
    makeBlock({
      title: 'Delete user',
      method: 'DELETE',
      path: '/api/v1/users/{id}',
      description: 'Deletes a user. Admin only.',
      pathParams: [{ name: 'id', type: 'string', required: true, description: 'User id', example: 'u_999' }],
      responses: [{ status: 204, description: 'No Content' }],
      errors: [
        { status: 403, code: 'FORBIDDEN', message: 'Admin role required' },
        { status: 404, code: 'USER_NOT_FOUND', message: 'User does not exist' },
      ],
    }),
  ]

  const blocksContentPages: EndpointBlock[] = [
    makeBlock({
      title: 'List pages',
      method: 'GET',
      path: '/api/v1/pages',
      description: 'Returns the content tree (flat list with parentId).',
      queryParams: [
        { name: 'status', type: 'string', required: false, description: 'Filter by status', example: 'published' },
        { name: 'q', type: 'string', required: false, description: 'Search by title/slug', example: 'pricing' },
      ],
      responses: [
        {
          status: 200,
          description: 'OK',
          example: JSON.stringify(
            {
              data: [
                { id: 'pg_root', parentId: null, title: 'Website', slug: 'website', status: 'published' },
                { id: 'pg_home', parentId: 'pg_root', title: 'Home', slug: 'home', status: 'published' },
                { id: 'pg_pricing', parentId: 'pg_root', title: 'Pricing', slug: 'pricing', status: 'draft' },
              ],
            },
            null,
            2,
          ),
        },
      ],
      errors: [{ status: 401, code: 'UNAUTHORIZED', message: 'Missing or invalid token' }],
    }),
    makeBlock({
      title: 'Create page',
      method: 'POST',
      path: '/api/v1/pages',
      description: 'Creates a new CMS page (draft).',
      requestBody: {
        contentType: 'application/json',
        schema: '{ "parentId"?: "string|null", "title": "string", "slug": "string" }',
        example: JSON.stringify({ parentId: 'pg_root', title: 'FAQ', slug: 'faq' }, null, 2),
      },
      responses: [
        {
          status: 201,
          description: 'Created',
          example: JSON.stringify({ id: 'pg_faq', parentId: 'pg_root', title: 'FAQ', slug: 'faq', status: 'draft', version: 1 }, null, 2),
        },
      ],
      errors: [
        { status: 400, code: 'VALIDATION_ERROR', message: 'Invalid payload' },
        { status: 409, code: 'SLUG_CONFLICT', message: 'Slug already exists' },
      ],
    }),
    makeBlock({
      title: 'Publish page',
      method: 'POST',
      path: '/api/v1/pages/{id}/publish',
      description: 'Publishes a draft page and increments its version.',
      pathParams: [{ name: 'id', type: 'string', required: true, description: 'Page id', example: 'pg_pricing' }],
      responses: [
        {
          status: 200,
          description: 'OK',
          example: JSON.stringify({ id: 'pg_pricing', status: 'published', version: 4, updatedAt: '2026-02-19T10:12:00Z' }, null, 2),
        },
      ],
      errors: [
        { status: 403, code: 'FORBIDDEN', message: 'Publishing requires editor/admin role (policy dependent)' },
        { status: 404, code: 'PAGE_NOT_FOUND', message: 'Page does not exist' },
      ],
    }),
  ]

  const blocksMedia: EndpointBlock[] = [
    makeBlock({
      title: 'Upload media',
      method: 'POST',
      path: '/api/v1/media/upload',
      description: 'Uploads a file and returns a media descriptor. Multipart form-data.',
      requestBody: {
        contentType: 'application/json',
        schema: 'multipart/form-data: file=<binary>, folder=<string?>',
        example: 'curl -X POST -H "Authorization: Bearer <token>" -F "file=@avatar.png" -F "folder=users" https://api.example.com/api/v1/media/upload',
      },
      responses: [
        {
          status: 201,
          description: 'Created',
          example: JSON.stringify({ id: 'm_123', filename: 'avatar.png', url: 'https://cdn.example.com/m_123.png', size: 34211 }, null, 2),
        },
      ],
      errors: [
        { status: 400, code: 'INVALID_FILE', message: 'Unsupported file type' },
        { status: 413, code: 'FILE_TOO_LARGE', message: 'Max size exceeded' },
      ],
    }),
    makeBlock({
      title: 'Get media metadata',
      method: 'GET',
      path: '/api/v1/media/{id}',
      description: 'Returns metadata for uploaded media object.',
      pathParams: [{ name: 'id', type: 'string', required: true, description: 'Media id', example: 'm_123' }],
      responses: [{ status: 200, description: 'OK', example: JSON.stringify({ id: 'm_123', filename: 'avatar.png', url: 'https://cdn.example.com/m_123.png' }, null, 2) }],
      errors: [{ status: 404, code: 'MEDIA_NOT_FOUND', message: 'Media object does not exist' }],
    }),
  ]

  const blocksWebhooks: EndpointBlock[] = [
    makeBlock({
      title: 'List webhooks',
      method: 'GET',
      path: '/api/v1/webhooks',
      description: 'Lists registered webhook endpoints.',
      responses: [
        {
          status: 200,
          description: 'OK',
          example: JSON.stringify(
            {
              data: [
                { id: 'wh_1', url: 'https://hooks.site/cms', events: ['page.published', 'media.uploaded'], enabled: true },
              ],
            },
            null,
            2,
          ),
        },
      ],
      errors: [{ status: 401, code: 'UNAUTHORIZED', message: 'Missing or invalid token' }],
    }),
    makeBlock({
      title: 'Create webhook',
      method: 'POST',
      path: '/api/v1/webhooks',
      description: 'Creates a webhook subscription.',
      requestBody: {
        contentType: 'application/json',
        schema: '{ "url": "string", "events": "string[]", "secret"?: "string" }',
        example: JSON.stringify({ url: 'https://hooks.site/cms', events: ['page.published'], secret: 'whsec_xxx' }, null, 2),
      },
      responses: [{ status: 201, description: 'Created', example: JSON.stringify({ id: 'wh_2', enabled: true }, null, 2) }],
      errors: [{ status: 400, code: 'VALIDATION_ERROR', message: 'Invalid payload' }],
    }),
    makeBlock({
      title: 'Delete webhook',
      method: 'DELETE',
      path: '/api/v1/webhooks/{id}',
      description: 'Deletes a webhook subscription.',
      pathParams: [{ name: 'id', type: 'string', required: true, description: 'Webhook id', example: 'wh_2' }],
      responses: [{ status: 204, description: 'No Content' }],
      errors: [{ status: 404, code: 'WEBHOOK_NOT_FOUND', message: 'Webhook does not exist' }],
    }),
  ]

  // ---- Page contents ----
  const contentById: Record<string, DocPageContent> = {
    p1: {
      pageId: 'p1',
            markdown: [
        "# PepperPoppy CMS API (Demo)",
        "",
        "This is a **realistic, production-shaped** documentation sample for a CMS backend.",
        "It is designed to demonstrate how you would maintain docs for an existing system.",
        "",
        "## Base URL",
        "",
        "```txt",
        "https://api.example.com",
        "```",
        "",
        "## Quick start",
        "",
        "1. Login to get a token",
        "2. Call APIs with `Authorization: Bearer <token>`",
        "3. Use pagination and filtering parameters for list endpoints",
        "",
        "### Example request",
        "",
        "```bash",
        "curl -X GET \"https://api.example.com/api/v1/pages?page=1&limit=20\" \\",
        "  -H \"Authorization: Bearer <token>\" \\",
        "  -H \"Content-Type: application/json\"",
        "```",
        "",
        "## Conventions",
        "",
        "### Content type",
        "",
        "- Requests: `application/json` unless specified (uploads use `multipart/form-data`)",
        "- Responses: JSON",
        "",
        "### Date/time",
        "",
        "- All timestamps are ISO 8601 strings (UTC)",
        "",
        "### IDs",
        "",
        "Stable string IDs with prefixes:",
        "",
        "- `u_` users",
        "- `pg_` pages",
        "- `m_` media",
        "- `wh_` webhooks",
        "- `req_` request ids",
        "",
        "### Standard response envelopes",
        "",
        "List responses:",
        "",
        "```json",
        "{",
        "  \"data\": [],",
        "  \"meta\": { \"page\": 1, \"limit\": 20, \"total\": 0, \"hasNext\": false }",
        "}",
        "```",
        "",
        "Error responses are described in **Errors**.",
        "",
        "## Working with MKDocs",
        "",
        "This editor can **Export `.md`** for each page.",
        "In a real workflow you would commit exported markdown into an MKDocs repo (`docs/` folder),",
        "then publish via CI."
      ].join('\n'),
      blocks: [],
    },

    p2: {
      pageId: 'p2',
            markdown: [
        "# Architecture",
        "",
        "This section documents how the CMS backend behaves at a high level.",
        "",
        "## Modules",
        "",
        "- **Auth**: tokens, sessions",
        "- **Users**: accounts + roles",
        "- **Content**: pages tree, drafts, publishing, versions",
        "- **Media**: uploads, metadata, CDN urls",
        "- **Webhooks**: events for integrations",
        "",
        "## Draft \u2192 Publish lifecycle",
        "",
        "A typical content lifecycle:",
        "",
        "1. **Create draft** (`POST /pages`)",
        "2. **Update draft** (`PUT /pages/{id}`) as many times as needed",
        "3. **Preview** generated from draft state (server-side render or client-side render)",
        "4. **Publish** (`POST /pages/{id}/publish`)  ",
        "   - page `status` becomes `published`",
        "   - `version` increments",
        "   - triggers `page.published` webhook",
        "",
        "## Versioning model",
        "",
        "- Each publish increments `version`",
        "- A publish is immutable in real systems (audit trail)",
        "- Draft edits do not change the published version until publish happens",
        "",
        "## Request pipeline (typical)",
        "",
        "```txt",
        "HTTP request",
        "  -> auth middleware",
        "  -> RBAC policy check",
        "  -> validation",
        "  -> handler",
        "  -> response envelope + requestId",
        "```",
        "",
        "## Observability",
        "",
        "All responses should include `requestId` (also returned in `X-Request-Id` header in many backends)",
        "to correlate logs and errors."
      ].join('\n'),
      blocks: [],
    },

    p3: {
      pageId: 'p3',
            markdown: [
        "# Authentication",
        "",
        "The CMS uses **Bearer access tokens**.",
        "",
        "## Headers",
        "",
        "```txt",
        "Authorization: Bearer <token>",
        "```",
        "",
        "## Token TTL",
        "",
        "- Access tokens expire in **60 minutes**",
        "- Use refresh endpoint to rotate token",
        "- Logout invalidates current token (server-side)",
        "",
        "## Environments",
        "",
        "In real deployments you typically have:",
        "",
        "- `https://api.example.com` (production)",
        "- `https://api.staging.example.com` (staging)",
        "",
        "## Endpoints",
        "",
        "Below are typical auth endpoints used by the frontend."
      ].join('\n'),
      blocks: blocksAuth,
    },

    p4: {
      pageId: 'p4',
            markdown: [
        "# Roles & Permissions (RBAC)",
        "",
        "The CMS uses **RBAC** (role-based access control).",
        "",
        "## Roles",
        "",
        "- **viewer** \u2014 read-only",
        "- **editor** \u2014 can edit content drafts, cannot publish",
        "- **admin** \u2014 full access (publishing, user management, destructive actions)",
        "",
        "## Typical policies",
        "",
        "| Endpoint | Permission |",
        "|---|---|",
        "| `GET /pages` | viewer+ |",
        "| `POST /pages` | editor+ |",
        "| `PUT /pages/{id}` | editor+ |",
        "| `POST /pages/{id}/publish` | admin |",
        "| `POST /users` | admin |",
        "| `DELETE /webhooks/{id}` | admin |",
        "",
        "## Notes for implementers",
        "",
        "Real projects often combine:",
        "",
        "- role checks",
        "- ownership checks (can edit only assigned sections)",
        "- environment constraints (some actions disabled in prod)"
      ].join('\n'),
      blocks: [],
    },

    p5: {
      pageId: 'p5',
            markdown: [
        "# API Reference",
        "",
        "Choose a resource in the sidebar.",
        "",
        "This demo intentionally includes **real-life details**:",
        "",
        "- pagination and filtering",
        "- auth headers",
        "- validation errors",
        "- consistent response envelopes",
        "- webhooks for integrations"
      ].join('\n'),
      blocks: [],
    },

    p6: {
      pageId: 'p6',
            markdown: [
        "# Users",
        "",
        "User management endpoints.",
        "",
        "## Data model (simplified)",
        "",
        "```json",
        "{",
        "  \"id\": \"u_123\",",
        "  \"email\": \"user@example.com\",",
        "  \"name\": \"Kate\",",
        "  \"role\": \"editor\",",
        "  \"createdAt\": \"2025-02-01T09:00:00Z\",",
        "  \"lastLoginAt\": \"2026-02-19T09:43:00Z\"",
        "}",
        "```",
        "",
        "## Notes",
        "",
        "- Admins can create/update roles",
        "- Emails must be unique",
        "- Mutations should be audited in real systems",
        "",
        "Endpoints below include pagination and typical error cases."
      ].join('\n'),
      blocks: blocksUsers,
    },

    p7: {
      pageId: 'p7',
            markdown: [
        "# Content Pages",
        "",
        "Pages form a tree using `parentId`.",
        "",
        "## Data model (simplified)",
        "",
        "```json",
        "{",
        "  \"id\": \"pg_home\",",
        "  \"parentId\": null,",
        "  \"title\": \"Home\",",
        "  \"slug\": \"home\",",
        "  \"status\": \"draft\",",
        "  \"version\": 3,",
        "  \"updatedAt\": \"2026-02-19T10:00:00Z\"",
        "}",
        "```",
        "",
        "## Draft vs published",
        "",
        "- Draft changes are saved without changing `version`",
        "- Publish increments `version` and sets status to `published`",
        "",
        "## Slug rules",
        "",
        "- lowercase",
        "- `a-z`, `0-9`, `-`",
        "- must be unique within a site/space"
      ].join('\n'),
      blocks: blocksContentPages,
    },

    p8: {
      pageId: 'p8',
            markdown: [
        "# Media",
        "",
        "Media module handles uploads and metadata.",
        "",
        "## Upload patterns",
        "",
        "Common strategies:",
        "",
        "- simple upload for small files",
        "- chunked upload for big files (not covered in this demo)",
        "",
        "## Storage",
        "",
        "A typical backend returns:",
        "",
        "- internal `id`",
        "- public `url` (often CDN)",
        "- metadata (size, mime, width/height for images)"
      ].join('\n'),
      blocks: blocksMedia,
    },

    p9: {
      pageId: 'p9',
            markdown: [
        "# Webhooks",
        "",
        "Webhooks let external systems react to CMS events.",
        "",
        "## Event types",
        "",
        "- `page.published`",
        "- `page.updated`",
        "- `media.uploaded`",
        "",
        "## Delivery",
        "",
        "- Backend sends a POST request to your `url`",
        "- Use `secret` to sign payloads (HMAC)",
        "- Receiver must reply with 2xx to confirm delivery",
        "",
        "## Retries",
        "",
        "Best practice: exponential backoff + dead-letter queue for permanent failures."
      ].join('\n'),
      blocks: blocksWebhooks,
    },

    p10: {
      pageId: 'p10',
            markdown: [
        "# Errors",
        "",
        "All error responses use a consistent envelope.",
        "",
        "## Envelope",
        "",
        "```json",
        "{",
        "  \"error\": {",
        "    \"code\": \"VALIDATION_ERROR\",",
        "    \"message\": \"Invalid payload\",",
        "    \"details\": [",
        "      { \"path\": \"email\", \"message\": \"Invalid email\" }",
        "    ],",
        "    \"requestId\": \"req_9f1c...\"",
        "  }",
        "}",
        "```",
        "",
        "## HTTP status mapping",
        "",
        "| Status | Meaning | Example codes |",
        "|---:|---|---|",
        "| 400 | Validation | `VALIDATION_ERROR` |",
        "| 401 | Not authenticated | `UNAUTHORIZED` |",
        "| 403 | Not authorized | `FORBIDDEN` |",
        "| 404 | Not found | `NOT_FOUND`, `USER_NOT_FOUND` |",
        "| 409 | Conflict | `SLUG_TAKEN` |",
        "| 429 | Rate limited | `RATE_LIMITED` |",
        "| 500 | Server error | `INTERNAL_ERROR` |",
        "",
        "## Debugging tips",
        "",
        "- log `requestId`",
        "- store backend timestamp + endpoint + user id"
      ].join('\n'),
      blocks: [],
    },

    p11: {
      pageId: 'p11',
            markdown: [
        "# Pagination & Filtering",
        "",
        "List endpoints support pagination + filtering.",
        "",
        "## Pagination",
        "",
        "Query params:",
        "",
        "- `page` (1-based)",
        "- `limit` (max 100)",
        "",
        "Response:",
        "",
        "```json",
        "{",
        "  \"data\": [],",
        "  \"meta\": { \"page\": 1, \"limit\": 20, \"total\": 124, \"hasNext\": true }",
        "}",
        "```",
        "",
        "## Filtering patterns",
        "",
        "- `q` \u2014 free-text search",
        "- explicit filters \u2014 `role=editor`, `status=published`",
        "- sorting \u2014 `sort=createdAt&order=desc`",
        "",
        "## Cursor pagination",
        "",
        "Some systems use cursor pagination for large datasets; not used in this demo."
      ].join('\n'),
      blocks: [],
    },

    p12: {
      pageId: 'p12',
            markdown: [
        "# Changelog",
        "",
        "- v0.8: Added screenshot mode + cURL snippets + localStorage persistence",
        "- v0.7: Expanded CMS demo documentation (architecture/RBAC/errors/pagination)",
        "- v0.6: OpenAPI JSON import",
        "- v0.5: Export page to markdown",
        "- v0.4: Endpoint blocks editor",
        "- v0.3: Draft/publish versioning",
        "- v0.2: Auth + roles",
        "- v0.1: MVP scaffold"
      ].join('\n'),
      blocks: [],
    },
  }

  const tokens: Db['tokens'] = {
    'token-viewer': 'viewer',
    'token-editor': 'editor',
    'token-admin': 'admin',
  }

  return { pages, contentById, tokens }
}
