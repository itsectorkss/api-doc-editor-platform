import type { DocPage, DocPageContent, EndpointBlock } from '@/types/docs'

function blockToMd(b: EndpointBlock) {
  const lines: string[] = []
  lines.push(`\n---\n`)
  lines.push(`## ${b.title}`)
  lines.push(`**${b.method}** \`${b.path}\`  `)
  lines.push(`Auth: \`${b.auth}\``)
  if (b.description) lines.push(`\n${b.description}\n`)
  const paramTable = (rows: any[]) => {
    if (!rows.length) return ''
    const header = `| name | type | required | description | example |\n|---|---|---:|---|---|`
    const body = rows
      .map((r) => `| ${r.name} | ${r.type} | ${r.required ? 'yes' : 'no'} | ${r.description ?? ''} | ${r.example ?? ''} |`)
      .join('\n')
    return header + '\n' + body
  }
  const pp = paramTable(b.pathParams)
  const qp = paramTable(b.queryParams)
  if (pp) lines.push(`\n### Path params\n${pp}\n`)
  if (qp) lines.push(`\n### Query params\n${qp}\n`)
  if (b.requestBody) {
    lines.push(`\n### Request body\nContent-Type: \`${b.requestBody.contentType}\``)
    if (b.requestBody.schema) lines.push(`\nSchema:\n\n\`\`\`\n${b.requestBody.schema}\n\`\`\``)
    if (b.requestBody.example) lines.push(`\nExample:\n\n\`\`\`json\n${b.requestBody.example}\n\`\`\``)
  }
  if (b.responses.length) {
    lines.push(`\n### Responses`)
    b.responses.forEach((r) => {
      lines.push(`\n- **${r.status}** ${r.description ?? ''}`)
      if (r.example) lines.push(`\n\`\`\`json\n${r.example}\n\`\`\``)
    })
  }
  if (b.errors.length) {
    lines.push(`\n### Errors`)
    b.errors.forEach((e) => {
      lines.push(`\n- **${e.status}** ${e.code ?? ''} ${e.message ?? ''}`)
    })
  }
  return lines.join('\n')
}

export function exportPageToMarkdown(page: DocPage, content: DocPageContent): string {
  const header = `# ${page.title}\n\n_Status: ${page.status}, version: ${page.version}, updated: ${page.updatedAt}_\n`
  const md = content.markdown ?? ''
  const blocks = (content.blocks ?? []).map(blockToMd).join('\n')
  return header + '\n' + md + '\n' + blocks + '\n'
}
