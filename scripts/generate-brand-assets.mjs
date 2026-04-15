import fs from "node:fs/promises";
import path from "node:path";
import sharp from "sharp";

const root = path.resolve(process.cwd());
const assetsDir = path.join(root, "assets");

await fs.mkdir(assetsDir, { recursive: true });

function iconSvg({ size, includeBg }) {
  const bg = includeBg
    ? `<rect width="${size}" height="${size}" rx="${Math.round(size * 0.22)}" fill="#07070A"/>`
    : "";

  const pad = Math.round(size * 0.14);
  const w = size - pad * 2;

  // Simple "A" ribbon mark using a gradient + subtle glow.
  return `
<svg width="${size}" height="${size}" viewBox="0 0 ${size} ${size}" xmlns="http://www.w3.org/2000/svg">
  <defs>
    <linearGradient id="g" x1="0" y1="0" x2="1" y2="1">
      <stop offset="0" stop-color="#24F2C9"/>
      <stop offset="0.55" stop-color="#6B6CFF"/>
      <stop offset="1" stop-color="#B449FF"/>
    </linearGradient>
    <filter id="glow" x="-40%" y="-40%" width="180%" height="180%">
      <feGaussianBlur stdDeviation="${Math.max(6, size * 0.012)}" result="b"/>
      <feColorMatrix in="b" type="matrix"
        values="
          1 0 0 0 0
          0 1 0 0 0
          0 0 1 0 0
          0 0 0 0.55 0"/>
      <feMerge>
        <feMergeNode/>
        <feMergeNode in="SourceGraphic"/>
      </feMerge>
    </filter>
  </defs>
  ${bg}
  <g transform="translate(${pad} ${pad})" filter="url(#glow)">
    <path d="
      M ${w * 0.10} ${w * 0.92}
      L ${w * 0.42} ${w * 0.08}
      Q ${w * 0.50} ${w * -0.02} ${w * 0.58} ${w * 0.08}
      L ${w * 0.90} ${w * 0.92}
      Q ${w * 0.93} ${w * 1.00} ${w * 0.86} ${w * 1.00}
      L ${w * 0.74} ${w * 1.00}
      Q ${w * 0.69} ${w * 1.00} ${w * 0.67} ${w * 0.95}
      L ${w * 0.60} ${w * 0.76}
      L ${w * 0.40} ${w * 0.76}
      L ${w * 0.33} ${w * 0.95}
      Q ${w * 0.31} ${w * 1.00} ${w * 0.26} ${w * 1.00}
      L ${w * 0.14} ${w * 1.00}
      Q ${w * 0.07} ${w * 1.00} ${w * 0.10} ${w * 0.92}
      Z
      M ${w * 0.47} ${w * 0.56}
      L ${w * 0.53} ${w * 0.56}
      L ${w * 0.50} ${w * 0.46}
      Z
    " fill="url(#g)" />
  </g>
</svg>`.trim();
}

async function writePngFromSvg(outPath, svg, size) {
  const buf = Buffer.from(svg);
  await sharp(buf, { density: 300 })
    .resize(size, size, { fit: "cover" })
    .png({ compressionLevel: 9, adaptiveFiltering: true })
    .toFile(outPath);
}

// App icon (square) + Android adaptive icon foreground (transparent bg) + in-app logo.
await writePngFromSvg(path.join(assetsDir, "icon.png"), iconSvg({ size: 1024, includeBg: true }), 1024);
await writePngFromSvg(
  path.join(assetsDir, "adaptive-icon.png"),
  iconSvg({ size: 1024, includeBg: false }),
  1024
);
await writePngFromSvg(path.join(assetsDir, "logo.png"), iconSvg({ size: 1024, includeBg: false }), 1024);

// Simple splash placeholder: re-use icon for now.
await fs.copyFile(path.join(assetsDir, "icon.png"), path.join(assetsDir, "splash.png"));

console.log("Generated assets into:", assetsDir);

