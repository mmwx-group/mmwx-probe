import {
  billingTrafficUsed,
  displayReturnRoute,
  formatBitSpeed,
  formatNetSpeed,
  formatTrafficCompact,
  isGoldReturnRoute,
} from './format'

function equal(actual: unknown, expected: unknown) {
  if (actual !== expected) throw new Error([actual, expected].join(' !== '))
}

// 机房优先展示本期计费用量，零用量不回退到旧计数
const server = { online: true, traffic_used_up: 10 }
equal(billingTrafficUsed(server), 10)
const counters = { ...server, traffic_used_total: 30 }
equal(billingTrafficUsed(counters), 30)
equal(billingTrafficUsed({ ...counters, traffic_used: 0 }), 0)
equal(billingTrafficUsed({ online: false }), 0)

// 像素机房与转发链使用内置探针的容量和网速单位
equal(formatTrafficCompact(1_500_000_000, 'decimal'), '1.5 GB')
equal(formatTrafficCompact(1024 ** 3, 'binary'), '1 GiB')
equal(formatTrafficCompact(1024 ** 3), '1 GB')
equal(formatTrafficCompact(1024 ** 4, 'binary'), '1 TiB')
equal(formatNetSpeed(1_250_000), '1.25 MB/s')
equal(formatBitSpeed(1_250_000), '10.0 Mbps')

// 回程线路名称和金牌识别与内置探针一致
equal(displayReturnRoute('CMIN'), 'CMI')
equal(isGoldReturnRoute('cn2 gia'), true)
equal(isGoldReturnRoute('CMIN2'), true)
equal(isGoldReturnRoute('CMIN'), false)
