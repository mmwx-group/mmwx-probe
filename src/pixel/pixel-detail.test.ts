import { serverHealth } from '../probe-health'
import { renewalText, returnRouteRows, uptimeText } from './pixel-detail-data'
import { drawPixelServerRacks } from './pixel-room-art'
import { estimateDesktopCardH } from './pixel-room-state'

function check(value: boolean, message: string) {
  if (!value) throw new Error(message)
}

// 记录实际 canvas 图元的绘制顺序。选中后一台也不能把光圈画到前一台上面。
function drawing(selected: number | null) {
  const marks: string[] = []
  const canvas = new Proxy(
    {},
    {
      get:
        (_, name) =>
        (...values: number[]) => {
          if (name === 'ellipse') marks.push('ring-' + values[0])
          if (name === 'fill') marks.push('rack')
        },
    }
  ) as CanvasRenderingContext2D
  drawPixelServerRacks(
    canvas,
    [
      {
        wx: 30,
        wy: 10,
        wallSide: 'left',
        status: 'healthy',
        loadPct: 12,
        serverIndex: 0,
      },
      {
        wx: 50,
        wy: 20,
        wallSide: 'right',
        status: 'overload',
        loadPct: 100,
        serverIndex: 1,
      },
    ],
    selected,
    '#fb923c',
    0
  )
  return marks
}
for (const i of [0, 1]) {
  const marks = drawing(i)
  check(marks[0] === 'ring-' + (i === 0 ? 30 : 50), '先画选中光圈再画所有机柜')
  check(
    marks.includes('rack') && marks.slice(1).every((m) => m === 'rack'),
    '只画一次光圈'
  )
}
for (const i of [null, 5]) {
  check(
    drawing(i).every((m) => m === 'rack'),
    '未选中本机房不画光圈'
  )
}

const v6 = {
  online: true,
  telecom_paid_peer: true,
  return_routes_v6: [
    { carrier: 'telecom' as const, route_type: '163' },
    { carrier: 'mobile' as const, route_type: 'CMIN' },
  ],
}
const routes = returnRouteRows(v6)
check(
  routes.length === 2 && routes[0].family === 'IPv6',
  '仅有 IPv6 也展示回程'
)
check(
  routes[0].type === '163 PP' && routes[1].type === 'CMI',
  '回程名称与 Premium 保持一致'
)
check(
  estimateDesktopCardH(v6, 1) > estimateDesktopCardH({ online: true }, 1),
  '为 IPv6 徽章预留高度'
)
check(
  returnRouteRows({
    ...v6,
    return_routes: [{ carrier: 'unicom', route_type: '163' }],
  })[0].type === '163',
  '联通不套用电信付费对等'
)
check(returnRouteRows({ online: true }).length === 0, '缺少数据不构造线路')
check(serverHealth({ online: false }).score === 0, '离线健康度归零')
check(
  serverHealth({ ...v6, cpu_pct: 92 }).score === 82,
  '沿用 Premium 高负载扣分规则'
)
check(
  renewalText(
    {
      online: true,
      renewal_price: 0,
      renewal_currency: 'USD',
      renewal_cycle: 'quarter',
    },
    true
  ) === 'USD 0.00 · 每季度',
  '续费金额为零与缺失不同'
)
check(renewalText({ online: true }, false) === '', '无价格无周期时留空')
check(uptimeText(90060, true) === '1 天 1 小时 1 分钟', '按秒换算开机时长')
