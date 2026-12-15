// 与内置喵星工坊的速率和容量精度保持一致，流量以 GB / GiB 起算。
import type { ProbeServer } from '../types'
import { billableTraffic, trafficBase } from '../traffic-display'

const KB = 1000

export function billingTrafficUsed(server: ProbeServer): number {
  return billableTraffic(server) ?? server.traffic_used_up ?? 0
}

export function formatNetSpeed(bytesPerSec: number): string {
  if (!bytesPerSec) return '0 B/s'
  if (bytesPerSec < KB) return `${Math.round(bytesPerSec)} B/s`
  if (bytesPerSec < KB * KB) return `${(bytesPerSec / KB).toFixed(1)} KB/s`
  if (bytesPerSec < KB * KB * KB)
    return `${(bytesPerSec / KB / KB).toFixed(2)} MB/s`
  return `${(bytesPerSec / KB / KB / KB).toFixed(2)} GB/s`
}

// 比特速率:入参仍是 B/s,×8 后按十进制进位到 bps/Kbps/Mbps…
// 与 formatNetSpeed 共用十进制进制,便于「单机 MB/s ×8 = 汇总 Mbps」对得上。
export function formatBitSpeed(bytesPerSecond: number): string {
  let value = Math.max(0, bytesPerSecond) * 8
  const units = ['bps', 'Kbps', 'Mbps', 'Gbps', 'Tbps']
  let unit = 0
  while (value >= KB && unit < units.length - 1) {
    value /= KB
    unit++
  }
  return `${value.toFixed(value >= 100 ? 0 : value >= 10 ? 1 : 2)} ${units[unit]}`
}

export function formatTrafficCompact(
  bytes: number,
  unit?: string
): string {
  const divisor = trafficBase(unit)
  const units = unit === 'binary' ? ['GiB', 'TiB', 'PiB'] : ['GB', 'TB', 'PB']
  if (!bytes || bytes <= 0) return `0 ${units[0]}`
  let val = bytes / divisor ** 3
  let i = 0
  // 到 1000 就进下一级(除数仍是 1024):「1000 GB」四位数太长,探针卡片里会把前面的标签挤成省略号
  while (val >= 1000 && i < units.length - 1) {
    val /= divisor
    i++
  }
  const digits = val < 10 ? 1 : 0 // 小值留 1 位,大值取整
  return `${val.toFixed(digits).replace(/\.0$/, '')} ${units[i]}`
}

function normalizeReturnRoute(route: string): string {
  return route.toUpperCase().replace(/[^A-Z0-9]/g, '')
}

export function isGoldReturnRoute(route: string): boolean {
  return ['CN2GIA', 'CTGGIA', '9929', 'CMIN2', '163PP'].includes(
    normalizeReturnRoute(route)
  )
}

export function displayReturnRoute(route: string): string {
  return normalizeReturnRoute(route) === 'CMIN' ? 'CMI' : route
}
