import { getServerRackState } from './pixel-forward-health'

const noSample = { name: 'edge', to_next_ms: 0, healthy: false }

function check(condition: boolean, message: string) {
  if (!condition) throw new Error(message)
}

check(getServerRackState(noSample, 'exit') === 'unknown', '未测出口不能显示故障')
check(getServerRackState(noSample, 'entry') === 'fault', '入口失联仍需告警')
check(getServerRackState(noSample, 'mid') === 'fault', '中转失联仍需告警')
check(
  getServerRackState(noSample, 'mid', true) === 'unknown',
  '由流量补全的中转没有逐机探测结果'
)
check(
  getServerRackState({ ...noSample, loss_pct: 100 }, 'exit') === 'fault',
  '有丢包证据的出口仍需告警'
)
check(
  getServerRackState({ ...noSample, healthy: true }, 'mid') === 'ok',
  '健康的中转应正常显示'
)
