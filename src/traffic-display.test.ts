import { sharedTrafficUnit, trafficBase } from "./traffic-display";

function ok(condition: unknown, message = "assertion failed") {
  if (!condition) throw new Error(message);
}
const equal = (a: unknown, b: unknown, message?: string) =>
  ok(a === b, message ?? `${String(a)} !== ${String(b)}`);

// #2092:服务器设成十进制,探针按 1000 进位;没设或二进制按 1024
equal(trafficBase("decimal"), 1000);
equal(trafficBase("binary"), 1024);
equal(trafficBase(undefined), 1024);
equal(trafficBase("unknown"), 1024);

// 多台合计:全部十进制才是 decimal,混着的、空列表为 undefined
equal(sharedTrafficUnit([{ traffic_unit: "decimal" }, { traffic_unit: "decimal" }]), "decimal");
equal(sharedTrafficUnit([{ traffic_unit: "decimal" }, { traffic_unit: "binary" }]), undefined);
equal(sharedTrafficUnit([{ traffic_unit: "decimal" }, {}]), undefined);
equal(sharedTrafficUnit([]), undefined);
