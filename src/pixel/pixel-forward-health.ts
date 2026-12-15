import type { ForwardChainServerData } from '../types'

export type RackHealthState = 'ok' | 'unknown' | 'fault'

// 出口没有下一跳时没有出向探测。由流量补全的中转组也没有逐机健康数据。
export function getServerRackState(
  srv: ForwardChainServerData,
  role: 'entry' | 'mid' | 'exit',
  isInferredMid?: boolean
): RackHealthState {
  if (isInferredMid) return 'unknown'
  if (srv.healthy) return 'ok'
  if (role === 'exit' && srv.to_next_ms === 0 && (srv.loss_pct ?? 0) === 0) {
    return 'unknown'
  }
  return 'fault'
}
