import { describe, expect, it } from 'vitest';
import { crc32, zipWriter } from './zip';

const text = (s: string) => new TextEncoder().encode(s);

describe('zip', () => {
  it('calcula o CRC-32', () => expect(crc32(text('123456789'))).toBe(0xcbf43926));

  it('monta o índice com os arquivos e as posições', async () => {
    const zip = zipWriter();
    await zip.add('a.txt', new Blob(['oi']));
    await zip.add('pasta/é.txt', new Blob(['tumtum']));
    const bytes = new Uint8Array(await zip.finish().arrayBuffer());
    const view = new DataView(bytes.buffer);
    const end = bytes.length - 22;
    expect(view.getUint32(end, true)).toBe(0x06054b50);
    expect(view.getUint16(end + 10, true)).toBe(2);
    const central = view.getUint32(end + 16, true);
    expect(view.getUint32(central, true)).toBe(0x02014b50);
    expect(view.getUint32(view.getUint32(central + 42, true), true)).toBe(0x04034b50);
  });
});
