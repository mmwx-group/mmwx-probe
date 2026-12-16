import { billableTraffic } from './traffic-display'
import type { ProbeServer } from './types'

export function averageLatency(server: ProbeServer): number | undefined {
  const values = (server.ping || [])
    .map((series) => series.current_ms)
    .filter((value) => value >= 0)
  if (!values.length) return undefined
  return Math.round(
    values.reduce((total, value) => total + value, 0) / values.length
  )
}

export function percentage(used?: number, total?: number): number {
  if (!total || total <= 0) return 0
  return Math.min(100, Math.max(0, (Number(used || 0) / total) * 100))
}

export function resourcePercentage(
  used?: number,
  total?: number
): number | undefined {
  if (used === undefined || !total) return undefined
  return percentage(used, total)
}

type HealthResult = {
  score: number
  label: '卓越' | '良好' | '注意' | '异常'
  tone: 'excellent' | 'good' | 'warning' | 'critical'
  issues: string[]
}

export function serverHealth(server: ProbeServer, zh = true): HealthResult {
  if (!server.online) {
    return {
      score: 0,
      label: '异常',
      tone: 'critical',
      issues: [zh ? '服务器离线' : 'Server offline'],
    }
  }
  let score = 100
  const issues: string[] = []
  const mem = resourcePercentage(server.mem_used, server.mem_total)
  const disk = resourcePercentage(server.disk_used, server.disk_total)
  const resources = [
    ['CPU', server.cpu_pct],
    [zh ? '内存' : 'Memory', mem],
    [zh ? '硬盘' : 'Disk', disk],
  ] as const
  for (const [name, value] of resources) {
    if (value === undefined) continue
    if (value >= 90) {
      score -= 18
      issues.push(zh ? `${name}压力过高` : `Critical ${name} usage`)
    } else if (value >= 75) {
      score -= 9
      issues.push(zh ? `${name}压力偏高` : `High ${name} usage`)
    }
  }
  const latency = averageLatency(server)
  const losses = (server.ping || [])
    .map((item) => item.loss_pct)
    .filter((value) => value >= 0)
  const loss = losses.length
    ? losses.reduce((total, value) => total + value, 0) / losses.length
    : undefined
  if (latency !== undefined && latency >= 250) {
    score -= 18
    issues.push(zh ? '网络延迟过高' : 'Very high latency')
  } else if (latency !== undefined && latency >= 120) {
    score -= 8
    issues.push(zh ? '网络延迟偏高' : 'High latency')
  }
  if (loss !== undefined && loss >= 10) {
    score -= 20
    issues.push(zh ? '丢包严重' : 'Severe packet loss')
  } else if (loss !== undefined && loss >= 3) {
    score -= 9
    issues.push(zh ? '存在丢包' : 'Packet loss')
  }
  if (server.traffic_limit) {
    const used = billableTraffic(server) ?? 0
    const quota = percentage(used, server.traffic_limit)
    if (quota >= 95) {
      score -= 16
      issues.push(zh ? '流量额度即将耗尽' : 'Quota almost exhausted')
    } else if (quota >= 80) {
      score -= 7
      issues.push(zh ? '流量额度偏高' : 'High traffic usage')
    }
  }
  if (server.expires_at) {
    const days = Math.ceil(
      (new Date(`${server.expires_at}T00:00:00`).getTime() - Date.now()) /
        86400000
    )
    if (days < 0) {
      score -= 20
      issues.push(zh ? '服务器已到期' : 'Server expired')
    } else if (days <= 14) {
      score -= 8
      issues.push(zh ? '服务器即将到期' : 'Renewal due soon')
    }
  }
  score = Math.max(0, Math.round(score))
  if (score >= 90) return { score, label: '卓越', tone: 'excellent', issues }
  if (score >= 75) return { score, label: '良好', tone: 'good', issues }
  if (score >= 55) return { score, label: '注意', tone: 'warning', issues }
  return { score, label: '异常', tone: 'critical', issues }
}
