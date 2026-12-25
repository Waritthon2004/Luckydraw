/** สุ่มจำนวนเต็ม 0 ถึง max-1 โดยทุกค่ามีโอกาสเท่ากัน */
export function randomInt(max: number): number {
  const limit = Math.floor(2 ** 32 / max) * max;
  const buffer = new Uint32Array(1);
  do {
    crypto.getRandomValues(buffer);
  } while (buffer[0] >= limit); // ทิ้งค่าส่วนเกิน กันความลำเอียงจาก %
  return buffer[0] % max;
}

/** หยิบหนึ่งค่าจาก list, คืน undefined ถ้า list ว่าง */
export function pick<T>(list: readonly T[]): T | undefined {
  return list.length ? list[randomInt(list.length)] : undefined;
}
