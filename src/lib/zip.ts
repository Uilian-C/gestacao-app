// Um .zip simples, montado no próprio celular: os arquivos entram sem
// compressão (fotos e vídeos já são comprimidos). Sem ZIP64: serve até 4 GB.

const TABLE = Uint32Array.from({ length: 256 }, (_, n) => {
  let c = n;
  for (let k = 0; k < 8; k++) c = c & 1 ? 0xedb88320 ^ (c >>> 1) : c >>> 1;
  return c >>> 0;
});

export function crc32(bytes: Uint8Array): number {
  let c = 0xffffffff;
  for (const b of bytes) c = TABLE[(c ^ b) & 0xff] ^ (c >>> 8);
  return (c ^ 0xffffffff) >>> 0;
}

/** Campos de um cabeçalho: [bytes, valor], em ordem, little-endian. */
function record(fields: Array<[2 | 4, number]>) {
  const out = new Uint8Array(fields.reduce((n, [size]) => n + size, 0));
  const view = new DataView(out.buffer);
  let at = 0;
  for (const [size, value] of fields) {
    if (size === 2) view.setUint16(at, value, true);
    else view.setUint32(at, value, true);
    at += size;
  }
  return out;
}

export function zipWriter(now = new Date()) {
  const parts: BlobPart[] = [];
  const central: BlobPart[] = [];
  let offset = 0;
  let centralSize = 0;
  let count = 0;
  const time = (now.getHours() << 11) | (now.getMinutes() << 5) | (now.getSeconds() >> 1);
  const date = ((now.getFullYear() - 1980) << 9) | ((now.getMonth() + 1) << 5) | now.getDate();
  return {
    async add(name: string, data: Blob) {
      const path = new TextEncoder().encode(name);
      const crc = crc32(new Uint8Array(await data.arrayBuffer()));
      // 0x0800: o nome está em UTF-8.
      const common: Array<[2 | 4, number]> = [[2, 20], [2, 0x0800], [2, 0], [2, time], [2, date], [4, crc], [4, data.size], [4, data.size], [2, path.length], [2, 0]];
      const local = record([[4, 0x04034b50], ...common]);
      parts.push(local, path, data);
      const entry = record([[4, 0x02014b50], [2, 20], ...common, [2, 0], [2, 0], [2, 0], [4, 0], [4, offset]]);
      central.push(entry, path);
      offset += local.length + path.length + data.size;
      centralSize += entry.length + path.length;
      count++;
    },
    finish(): Blob {
      const end = record([[4, 0x06054b50], [2, 0], [2, 0], [2, count], [2, count], [4, centralSize], [4, offset], [2, 0]]);
      return new Blob([...parts, ...central, end], { type: 'application/zip' });
    },
  };
}
