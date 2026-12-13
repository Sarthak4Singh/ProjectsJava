/**
 * Client-side Portrait Studio Processor:
 * Crops image to 300x300 smart upper-center frame (matching fo-face,z-0.75)
 * and, when removeBackground is enabled locally without cloud keys, strips
 * contiguous perimeter background pixels into smooth alpha transparency.
 */
export async function processLocalPortraitFile(file, removeBackground = false) {
  return new Promise((resolve, reject) => {
    const img = new Image();
    const objectUrl = URL.createObjectURL(file);

    img.onload = () => {
      try {
        const size = 300;
        const canvas = document.createElement('canvas');
        canvas.width = size;
        canvas.height = size;
        const ctx = canvas.getContext('2d', { willReadFrequently: true });

        // Center-top crop biased toward head/shoulders (fo-face approximation)
        const minSide = Math.min(img.width, img.height);
        const sx = Math.max(0, (img.width - minSide) / 2);
        const sy = Math.max(0, (img.height - minSide) * 0.18);

        ctx.drawImage(img, sx, sy, minSide, minSide, 0, 0, size, size);

        if (removeBackground) {
          const imageData = ctx.getImageData(0, 0, size, size);
          const data = imageData.data;

          // Sample corner & top-edge pixels to estimate background color clusters
          const samples = [];
          const sampleCoords = [
            [4, 4],
            [size - 5, 4],
            [4, 45],
            [size - 5, 45],
            [Math.floor(size / 2), 3],
            [20, 4],
            [size - 20, 4],
          ];
          for (const [cx, cy] of sampleCoords) {
            const idx = (cy * size + cx) * 4;
            samples.push([data[idx], data[idx + 1], data[idx + 2]]);
          }

          const colorDist = (r, g, b) => {
            let best = Infinity;
            for (const [sr, sg, sb] of samples) {
              const d = Math.hypot(r - sr, g - sg, b - sb);
              if (d < best) best = d;
            }
            return best;
          };

          // Flood-fill from image borders so interior clothes/eyes are preserved!
          const visited = new Uint8Array(size * size);
          const bgMask = new Float32Array(size * size);
          const queue = [];

          const enqueueBorder = (x, y) => {
            const p = y * size + x;
            if (visited[p]) return;
            const idx = p * 4;
            if (colorDist(data[idx], data[idx + 1], data[idx + 2]) < 56) {
              visited[p] = 1;
              queue.push(p);
            }
          };

          for (let x = 0; x < size; x++) {
            enqueueBorder(x, 0);
          }
          for (let y = 0; y < size; y++) {
            enqueueBorder(0, y);
            enqueueBorder(size - 1, y);
          }

          let head = 0;
          while (head < queue.length) {
            const p = queue[head++];
            const idx = p * 4;
            const dist = colorDist(data[idx], data[idx + 1], data[idx + 2]);
            bgMask[p] = dist < 38 ? 1.0 : Math.max(0, 1 - (dist - 38) / 22);

            const x = p % size;
            const y = Math.floor(p / size);
            const neighbors = [
              [x - 1, y],
              [x + 1, y],
              [x, y - 1],
              [x, y + 1],
            ];
            for (const [nx, ny] of neighbors) {
              if (nx < 0 || nx >= size || ny < 0 || ny >= size) continue;
              const np = ny * size + nx;
              if (visited[np]) continue;
              const nIdx = np * 4;
              const nDist = colorDist(data[nIdx], data[nIdx + 1], data[nIdx + 2]);
              if (nDist < 54) {
                visited[np] = 1;
                queue.push(np);
              }
            }
          }

          for (let p = 0; p < size * size; p++) {
            if (bgMask[p] > 0) {
              data[p * 4 + 3] = Math.round(255 * (1 - bgMask[p]));
            }
          }

          ctx.putImageData(imageData, 0, 0);
        }

        canvas.toBlob(
          (blob) => {
            URL.revokeObjectURL(objectUrl);
            if (!blob) return reject(new Error('Canvas export failed'));
            const processedFile = new File([blob], 'portrait-processed.png', {
              type: 'image/png',
            });
            const previewUrl = canvas.toDataURL('image/png');
            resolve({ processedFile, previewUrl });
          },
          'image/png',
          0.92
        );
      } catch (e) {
        URL.revokeObjectURL(objectUrl);
        reject(e);
      }
    };

    img.onerror = () => {
      URL.revokeObjectURL(objectUrl);
      reject(new Error('Failed to load portrait image'));
    };

    img.src = objectUrl;
  });
}

/**
 * Generates a synthetic casual indoor portrait image (colored wall background + avatar)
 * so users can test AI Background Removal in one click even without a local webcam photo.
 */
export async function createDemoPortraitFile() {
  const size = 360;
  const canvas = document.createElement('canvas');
  canvas.width = size;
  canvas.height = size;
  const ctx = canvas.getContext('2d');

  // Warm indoor office background
  ctx.fillStyle = '#fde68a';
  ctx.fillRect(0, 0, size, size);

  // Shoulders / blazer
  ctx.fillStyle = '#1e293b';
  ctx.beginPath();
  ctx.ellipse(size / 2, size + 10, 125, 115, 0, Math.PI, 0, false);
  ctx.fill();

  // Collar / shirt
  ctx.fillStyle = '#f8fafc';
  ctx.beginPath();
  ctx.moveTo(size / 2 - 28, size - 95);
  ctx.lineTo(size / 2 + 28, size - 95);
  ctx.lineTo(size / 2, size - 35);
  ctx.closePath();
  ctx.fill();

  // Tie
  ctx.fillStyle = '#2563eb';
  ctx.beginPath();
  ctx.moveTo(size / 2 - 8, size - 88);
  ctx.lineTo(size / 2 + 8, size - 88);
  ctx.lineTo(size / 2 + 11, size - 42);
  ctx.lineTo(size / 2, size - 28);
  ctx.lineTo(size / 2 - 11, size - 42);
  ctx.closePath();
  ctx.fill();

  // Neck
  ctx.fillStyle = '#e0ac69';
  ctx.fillRect(size / 2 - 22, 188, 44, 48);

  // Head
  ctx.fillStyle = '#f1c27d';
  ctx.beginPath();
  ctx.ellipse(size / 2, 142, 60, 72, 0, 0, Math.PI * 2);
  ctx.fill();

  // Hair
  ctx.fillStyle = '#0f172a';
  ctx.beginPath();
  ctx.ellipse(size / 2, 100, 64, 42, 0, Math.PI, 0, false);
  ctx.fill();
  ctx.beginPath();
  ctx.arc(size / 2 - 52, 120, 16, 0, Math.PI * 2);
  ctx.arc(size / 2 + 52, 120, 16, 0, Math.PI * 2);
  ctx.fill();

  // Eyes & smile
  ctx.fillStyle = '#0f172a';
  ctx.beginPath();
  ctx.arc(size / 2 - 22, 138, 5, 0, Math.PI * 2);
  ctx.arc(size / 2 + 22, 138, 5, 0, Math.PI * 2);
  ctx.fill();

  ctx.strokeStyle = '#7c2d12';
  ctx.lineWidth = 3.5;
  ctx.lineCap = 'round';
  ctx.beginPath();
  ctx.arc(size / 2, 158, 18, 0.15 * Math.PI, 0.85 * Math.PI);
  ctx.stroke();

  return new Promise((resolve) => {
    canvas.toBlob((blob) => {
      resolve(new File([blob], 'sample-headshot.png', { type: 'image/png' }));
    }, 'image/png');
  });
}
