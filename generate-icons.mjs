import fs from "fs";
import zlib from "zlib";

const C_TRANSPARENT = new Uint8Array([0, 0, 0, 0]);
const C_NAVY = new Uint8Array([0, 0, 128, 255]);
const C_RED = new Uint8Array([220, 38, 38, 255]);
const C_YELLOW = new Uint8Array([250, 204, 21, 255]);
const C_WHITE = new Uint8Array([255, 255, 255, 255]);

function createPng(width, height, drawFn) {
  const raw = Buffer.alloc((width * 4 + 1) * height);

  for (let y = 0; y < height; y++) {
    const rowStart = y * (width * 4 + 1);
    raw[rowStart] = 0;
    for (let x = 0; x < width; x++) {
      const rgba = drawFn(x / width, y / height);
      const px = rowStart + 1 + x * 4;
      raw[px] = rgba[0];
      raw[px + 1] = rgba[1];
      raw[px + 2] = rgba[2];
      raw[px + 3] = rgba[3];
    }
  }

  const crcTable = new Uint32Array(256);
  for (let n = 0; n < 256; n++) {
    let c = n;
    for (let k = 0; k < 8; k++) c = c & 1 ? 0xedb88320 ^ (c >>> 1) : c >>> 1;
    crcTable[n] = c;
  }

  const crc32 = (buf) => {
    let crc = 0xffffffff;
    for (let i = 0; i < buf.length; i++) {
      crc = crcTable[(crc ^ buf[i]) & 0xff] ^ (crc >>> 8);
    }
    return (crc ^ 0xffffffff) >>> 0;
  };

  const chunk = (type, data) => {
    const typeBuf = Buffer.from(type);
    const lenBuf = Buffer.alloc(4);
    lenBuf.writeUInt32BE(data.length, 0);
    const crcBuf = Buffer.alloc(4);
    crcBuf.writeUInt32BE(crc32(Buffer.concat([typeBuf, data])), 0);
    return Buffer.concat([lenBuf, typeBuf, data, crcBuf]);
  };

  const ihdr = Buffer.alloc(13);
  ihdr.writeUInt32BE(width, 0);
  ihdr.writeUInt32BE(height, 4);
  ihdr[8] = 8;
  ihdr[9] = 6;

  return Buffer.concat([
    Buffer.from([137, 80, 78, 71, 13, 10, 26, 10]),
    chunk("IHDR", ihdr),
    chunk("IDAT", zlib.deflateSync(raw)),
    chunk("IEND", Buffer.alloc(0)),
  ]);
}

function distToSegment(px, py, x1, y1, x2, y2) {
  const l2 = (x2 - x1) ** 2 + (y2 - y1) ** 2;
  let t = l2 === 0 ? 0 : ((px - x1) * (x2 - x1) + (py - y1) * (y2 - y1)) / l2;
  t = Math.max(0, Math.min(1, t));
  return Math.hypot(px - (x1 + t * (x2 - x1)), py - (y1 + t * (y2 - y1)));
}

function drawBookPulsePenIcon(u, v) {
  // ১. রাউন্ডেড নেভি ব্লু ব্যাকগ্রাউন্ড ও গোল্ডেন বর্ডার
  const cx = Math.abs(u - 0.5);
  const cy = Math.abs(v - 0.5);
  const r = 0.2;
  const qx = Math.max(cx - (0.5 - r), 0);
  const qy = Math.max(cy - (0.5 - r), 0);
  const outsideDist = Math.hypot(qx, qy) - r;

  if (outsideDist > 0) return C_TRANSPARENT;
  if (outsideDist > -0.022) return C_YELLOW;

  // ২. তির্যক কলম (Diagonal Pen - ডানপাশ থেকে ওপর-নিচ)
  const angle = (38 * Math.PI) / 180;
  const dx = u - 0.74;
  const dy = v - 0.36;
  const px = dx * Math.cos(angle) + dy * Math.sin(angle);
  const py = -dx * Math.sin(angle) + dy * Math.cos(angle);

  if (Math.abs(px) < 0.045) {
    if (py >= -0.22 && py < -0.15) return C_RED; // কলমের টপ ইরেজার/ক্যাপ
    if (py >= -0.15 && py <= 0.14) {
      if (Math.abs(px) > 0.032) return C_NAVY; // কলমের বর্ডার
      return C_YELLOW; // সোনালি কলমের বডি
    }
    if (py > 0.14 && py <= 0.24) {
      const tipHalf = 0.045 * (1 - (py - 0.14) / 0.1);
      if (Math.abs(px) <= tipHalf) return C_RED; // কলমের নিব
    }
  }

  // ৩. বইয়ের ওপরের পালস ওয়েভ (Pulse Wave)
  const pulsePts = [
    [0.12, 0.3],
    [0.3, 0.3],
    [0.36, 0.16],
    [0.44, 0.4],
    [0.52, 0.2],
    [0.58, 0.3],
    [0.88, 0.3],
  ];
  for (let i = 0; i < pulsePts.length - 1; i++) {
    const [x1, y1] = pulsePts[i];
    const [x2, y2] = pulsePts[i + 1];
    const d = distToSegment(u, v, x1, y1, x2, y2);
    if (d < 0.016) return C_YELLOW;
    if (d < 0.032) return C_RED;
  }

  // ৪. খোলা বই (Open Book - নিচের অংশে)
  if (u >= 0.13 && u <= 0.87 && v >= 0.46 && v <= 0.86) {
    const halfDist = Math.abs(u - 0.5);
    const curveOffset = 0.04 * (1 - halfDist / 0.37);
    const topY = 0.47 + curveOffset;
    const botY = 0.83 + curveOffset;

    if (v >= topY && v <= botY) {
      if (halfDist < 0.014) return C_RED; // বইয়ের মাঝের লাল ভাঁজ
      if (
        v - topY < 0.022 ||
        botY - v < 0.022 ||
        u - 0.13 < 0.022 ||
        0.87 - u < 0.022
      ) {
        return C_YELLOW; // বইয়ের গোল্ডেন বর্ডার
      }
      // বইয়ের পৃষ্ঠার নীল লাইন
      const relY = v - topY;
      if (
        (Math.abs(relY - 0.11) < 0.012 || Math.abs(relY - 0.21) < 0.012) &&
        halfDist > 0.05 &&
        halfDist < 0.28
      ) {
        return C_NAVY;
      }
      return C_WHITE;
    }
  }

  return C_NAVY;
}

if (!fs.existsSync("public")) fs.mkdirSync("public");

fs.writeFileSync("public/favicon.png", createPng(64, 64, drawBookPulsePenIcon));
fs.writeFileSync(
  "public/icon-192.png",
  createPng(192, 192, drawBookPulsePenIcon),
);
fs.writeFileSync(
  "public/icon-512.png",
  createPng(512, 512, drawBookPulsePenIcon),
);
fs.writeFileSync(
  "public/apple-touch-icon.png",
  createPng(180, 180, drawBookPulsePenIcon),
);

console.log(
  "✅ MedhaPulse Book + Pulse + Pen PNG আইকনগুলো public/ ফোল্ডারে তৈরি হয়েছে!",
);
