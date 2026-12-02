// Reference solution for exercise 02: cutting a message into packets and
// putting it back together.

export type Packet = { seq: number; data: string };

export function splitIntoPackets(message: string, size: number): Packet[] {
  if (size < 1) {
    throw new Error("每個封包至少要有 1 個字");
  }
  const packets: Packet[] = [];
  let seq = 0;
  for (let start = 0; start < message.length; start += size) {
    packets.push({ seq, data: message.slice(start, start + size) });
    seq++;
  }
  return packets;
}

export function reassemble(packets: readonly Packet[]): string {
  // A duplicate packet sets the same key again, so each seq counts once.
  const bySeq = new Map<number, string>();
  let largest = -1;
  for (const packet of packets) {
    bySeq.set(packet.seq, packet.data);
    if (packet.seq > largest) {
      largest = packet.seq;
    }
  }
  let message = "";
  for (let seq = 0; seq <= largest; seq++) {
    const data = bySeq.get(seq);
    if (data === undefined) {
      throw new Error(`缺少第 ${seq} 號封包`);
    }
    message += data;
  }
  return message;
}

export function missingSeqs(
  packets: readonly Packet[],
  total: number,
): number[] {
  const received = new Set<number>();
  for (const packet of packets) {
    received.add(packet.seq);
  }
  const missing: number[] = [];
  for (let seq = 0; seq < total; seq++) {
    if (!received.has(seq)) {
      missing.push(seq);
    }
  }
  return missing;
}
