// Exercise 02: cutting a message into packets and putting it back together.
//
// Replace the `throw new Error(...)` line inside each function with your
// own code, then run: bun test cs/20
//
// Every packet carries its number `seq` (counting from 0) and a piece of
// the message. Packets can arrive out of order, arrive twice, or not
// arrive at all.

export type Packet = { seq: number; data: string };

// Cut `message` into pieces of `size` characters, in order. The last piece
// may be shorter. The first packet has seq 0, the next seq 1, and so on.
// An empty message gives an empty array.
// `size` is a whole number. When it is smaller than 1, throw
// new Error("每個封包至少要有 1 個字").
// `message.slice(start, end)` copies the characters from `start` up to,
// but not including, `end` (an `end` past the last character is fine).
// splitIntoPackets("你好世界！", 2)
//   -> [{ seq: 0, data: "你好" }, { seq: 1, data: "世界" },
//       { seq: 2, data: "！" }]
// splitIntoPackets("", 3) -> []
export function splitIntoPackets(message: string, size: number): Packet[] {
  // TODO: walk through the message `size` characters at a time
  throw new Error("TODO：尚未完成 splitIntoPackets");
}

// Put the message back together from `packets`, which may be out of order
// and may contain the same packet twice (same seq, same data). Use each
// seq once, from seq 0 up to the largest seq in `packets`.
// When a seq in that range is missing, throw
// new Error(`缺少第 ${seq} 號封包`) with the smallest missing seq.
// No packets at all gives "". Do not change the array passed in.
// Hint: one way is a Map from seq to data (a duplicate just sets the same
// key again); `map.get(seq)` returns undefined when that seq never came.
// reassemble([{ seq: 1, data: "世界" }, { seq: 0, data: "你好" },
//             { seq: 1, data: "世界" }]) -> "你好世界"
// reassemble([{ seq: 0, data: "你好" }, { seq: 2, data: "！" }])
//   -> throws "缺少第 1 號封包"
export function reassemble(packets: readonly Packet[]): string {
  // TODO: remember each seq once, then read them back in order
  throw new Error("TODO：尚未完成 reassemble");
}

// The sender sent `total` packets, with seq 0 to total - 1. Return the
// seqs that are not in `packets`, from small to large, so the sender can
// send them again. Order and duplicates in `packets` do not matter.
// When nothing is missing, return []. Do not change the array passed in.
// Hint: a Set of the seqs that arrived tells you quickly whether a seq
// came.
// missingSeqs([{ seq: 2, data: "c" }, { seq: 0, data: "a" }], 5)
//   -> [1, 3, 4]
// missingSeqs([], 3) -> [0, 1, 2]
export function missingSeqs(
  packets: readonly Packet[],
  total: number,
): number[] {
  // TODO: note which seqs arrived, then check 0 to total - 1
  throw new Error("TODO：尚未完成 missingSeqs");
}
