import { chromium } from "playwright";
import fs from "fs";
import path from "path";

const userUploadedLogo = "C:/Users/bisho/.gemini/antigravity-ide/brain/05686806-27d4-4c42-883b-0bea128bb463/.user_uploaded/media_1789333066771.png";

/**
 * Builds a multi-resolution ICO file from an array of PNG buffers.
 * Each item in pngEntries: { width: number, height: number, buffer: Buffer }
 */
function buildIco(pngEntries) {
  const count = pngEntries.length;
  const headerLength = 6;
  const entryLength = 16;
  let offset = headerLength + entryLength * count;

  const totalSize = offset + pngEntries.reduce((sum, item) => sum + item.buffer.length, 0);
  const out = Buffer.alloc(totalSize);

  // ICONDIR Header
  out.writeUInt16LE(0, 0); // reserved
  out.writeUInt16LE(1, 2); // 1 = ICO icon
  out.writeUInt16LE(count, 4); // count of images

  let entryPos = 6;
  let dataPos = offset;

  for (const item of pngEntries) {
    out.writeUInt8(item.width >= 256 ? 0 : item.width, entryPos);
    out.writeUInt8(item.height >= 256 ? 0 : item.height, entryPos + 1);
    out.writeUInt8(0, entryPos + 2); // color palette count
    out.writeUInt8(0, entryPos + 3); // reserved
    out.writeUInt16LE(1, entryPos + 4); // color planes
    out.writeUInt16LE(32, entryPos + 6); // bits per pixel
    out.writeUInt32LE(item.buffer.length, entryPos + 8); // image data size in bytes
    out.writeUInt32LE(dataPos, entryPos + 12); // offset of image data

    item.buffer.copy(out, dataPos);
    entryPos += entryLength;
    dataPos += item.buffer.length;
  }

  return out;
}

async function main() {
  console.log("Launching browser for high-quality favicon rendering...");
  const browser = await chromium.launch({
    executablePath: "C:\\Program Files (x86)\\Microsoft\\Edge\\Application\\msedge.exe",
    headless: true,
  });
  const page = await browser.newPage();

  const logoBase64 = fs.readFileSync(userUploadedLogo).toString("base64");
  const logoDataUrl = `data:image/png;base64,${logoBase64}`;

  // Sizes to generate:
  // 16, 32, 48 (Google standard), 96 (Google 2x), 180 (Apple touch), 192 (Google 4x / Android), 512 (PWA / Master mark)
  const sizes = [16, 32, 48, 96, 180, 192, 512];

  const renderedMap = await page.evaluate(async ({ url, targetSizes }) => {
    return new Promise((resolve) => {
      const img = new Image();
      img.onload = () => {
        const results = {};

        // Logo coordinates in source 1024x682:
        // Bounding box: minX: 192, maxX: 877 (w: 686), minY: 58, maxY: 559 (h: 502)
        // Optical center in source: X ~ 480, Y ~ 308.5
        const srcOptX = 480;
        const srcOptY = 308.5;
        const srcW = 686;
        const srcH = 502;

        for (const size of targetSizes) {
          const canvas = document.createElement("canvas");
          canvas.width = size;
          canvas.height = size;
          const ctx = canvas.getContext("2d");
          ctx.imageSmoothingEnabled = true;
          ctx.imageSmoothingQuality = "high";

          // Target dimension: 80% of canvas gives optimal safe zone for Google circle avatar
          // while leaving plenty of visual weight for browser tab icons.
          const targetDim = size * 0.80;
          const scale = targetDim / srcW;

          const destOptX = size / 2;
          const destOptY = size / 2;

          const drawX = destOptX - (srcOptX - 192) * scale;
          const drawY = destOptY - (srcOptY - 58) * scale;
          const drawW = srcW * scale;
          const drawH = srcH * scale;

          ctx.drawImage(img, 192, 58, srcW, srcH, drawX, drawY, drawW, drawH);

          // For small sizes (16 & 32), slightly boost saturation/luma to ensure razor-sharp clarity on dark tabs
          if (size <= 32) {
            const imgData = ctx.getImageData(0, 0, size, size);
            const d = imgData.data;
            for (let i = 0; i < d.length; i += 4) {
              if (d[i + 3] > 30) {
                // Subtle lift to blue channel and alpha thresholding for crisp edges
                d[i] = Math.min(255, Math.round(d[i] * 1.05));
                d[i + 1] = Math.min(255, Math.round(d[i + 1] * 1.05));
                d[i + 2] = Math.min(255, Math.round(d[i + 2] * 1.08));
              }
            }
            ctx.putImageData(imgData, 0, 0);
          }

          results[size] = canvas.toDataURL("image/png");
        }

        resolve(results);
      };
      img.src = url;
    });
  }, { url: logoDataUrl, targetSizes: sizes });

  await browser.close();

  // Save individual PNGs
  const publicDir = path.resolve("public");
  const serverAssetsDir = path.resolve("server/assets");

  const pngBuffers = {};
  for (const size of sizes) {
    const b64 = renderedMap[size].replace(/^data:image\/png;base64,/, "");
    pngBuffers[size] = Buffer.from(b64, "base64");
  }

  // 1. Standard sized PNGs
  fs.writeFileSync(path.join(publicDir, "favicon-16x16.png"), pngBuffers[16]);
  fs.writeFileSync(path.join(publicDir, "favicon-32x32.png"), pngBuffers[32]);
  fs.writeFileSync(path.join(publicDir, "favicon-48x48.png"), pngBuffers[48]);
  fs.writeFileSync(path.join(publicDir, "favicon-96x96.png"), pngBuffers[96]);
  fs.writeFileSync(path.join(publicDir, "favicon-192x192.png"), pngBuffers[192]);
  fs.writeFileSync(path.join(publicDir, "favicon-512x512.png"), pngBuffers[512]);
  fs.writeFileSync(path.join(publicDir, "apple-touch-icon.png"), pngBuffers[180]);

  // 2. Main brand mark PNG (512x512)
  fs.writeFileSync(path.join(publicDir, "certifygrc-mark.png"), pngBuffers[512]);
  fs.writeFileSync(path.join(serverAssetsDir, "certifygrc-mark.png"), pngBuffers[512]);

  // 3. Multi-resolution favicon.ico (16, 32, 48)
  const icoData = buildIco([
    { width: 16, height: 16, buffer: pngBuffers[16] },
    { width: 32, height: 32, buffer: pngBuffers[32] },
    { width: 48, height: 48, buffer: pngBuffers[48] },
  ]);
  fs.writeFileSync(path.join(publicDir, "favicon.ico"), icoData);

  // 4. Vector SVG representation
  // An SVG with viewBox="0 0 512 512" that embeds the high-res 512x512 base64 PNG data
  const b64_512 = pngBuffers[512].toString("base64");
  const svgContent = `<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 512 512" role="img" aria-label="CertifyGRC">
  <image href="data:image/png;base64,${b64_512}" width="512" height="512" />
</svg>
`;
  fs.writeFileSync(path.join(publicDir, "certifygrc-mark.svg"), svgContent);
  fs.writeFileSync(path.join(publicDir, "favicon.svg"), svgContent);

  // 5. site.webmanifest
  const webmanifest = {
    name: "CertifyGRC",
    short_name: "CertifyGRC",
    description: "Continuous Compliance & GRC Platform",
    icons: [
      {
        src: "/favicon-192x192.png",
        sizes: "192x192",
        type: "image/png",
      },
      {
        src: "/favicon-512x512.png",
        sizes: "512x512",
        type: "image/png",
      },
      {
        src: "/apple-touch-icon.png",
        sizes: "180x180",
        type: "image/png",
      },
    ],
    theme_color: "#05070d",
    background_color: "#05070d",
    display: "standalone",
  };
  fs.writeFileSync(path.join(publicDir, "site.webmanifest"), JSON.stringify(webmanifest, null, 2) + "\n");

  console.log("All brand favicons and assets successfully generated!");
  console.log("favicon.ico size:", fs.statSync(path.join(publicDir, "favicon.ico")).size, "bytes");
}

main().catch(console.error);
