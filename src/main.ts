import { McpServer } from '@modelcontextprotocol/sdk/server/mcp.js'
import { StdioServerTransport } from '@modelcontextprotocol/sdk/server/stdio.js'
import { simpleGit } from 'simple-git'
import { z } from 'zod'
import { spawn } from 'node:child_process'

const server = new McpServer({
  name: 'git-log-server',
  version: '0.0.1',
})

server.registerTool(
  'generate',
  {
    description: 'generate git log report',
    inputSchema: {
      repoPath: z.string().describe('current repo path'),
      startTime: z.string().describe('start time with format YYYY-MM-DD'),
      endTime: z.string().describe('end time with format YYYY-MM-DD'),
    }
  },
  async ({ repoPath, startTime, endTime }) => {
    const res = await getLog(repoPath, startTime, endTime)

    return {
      content: [
        {
          type: 'text',
          // text: 'success',
          text: res.all.map(item => `${item.hash} ${item.date} ${item.message}`).join('\n'),
        }
      ]
    }
  }
)

export async function getLog(repoPath: string, startTime: string, endTime: string) {
  const git = simpleGit(repoPath, { binary: 'git' })

  return await git.log({
    '--since': startTime,
    '--until': endTime,
    '--oneline': null,
  }).catch(error => {
    throw new Error(error)
  })
}

async function main() {
  const transport = new StdioServerTransport()
  await server.connect(transport)
}

main()
