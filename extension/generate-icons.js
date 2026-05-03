#!/usr/bin/env node

// Generates PNG icons for the Chrome extension.
// Usage: npm install canvas && node generate-icons.js
// Or just create your own 16x16, 48x48, 128x128 PNGs in icons/.

const fs = require('fs');
const path = require('path');

let createCanvas;
try {
  createCanvas = require('canvas').createCanvas;
} catch {
  console.log('canvas module not found. Creating placeholder SVG-based icons instead.');
  createPlaceholders();
  process.exit(0);
}

const sizes = [16, 48, 128];
const outDir = path.join(__dirname, 'icons');

if (!fs.existsSync(outDir)) fs.mkdirSync(outDir);

for (const size of sizes) {
  const canvas = createCanvas(size, size);
  const ctx = canvas.getContext('2d');
  const r = size * 0.2;

  // Rounded rect background
  ctx.beginPath();
  ctx.moveTo(r, 0);
  ctx.lineTo(size - r, 0);
  ctx.quadraticCurveTo(size, 0, size, r);
  ctx.lineTo(size, size - r);
  ctx.quadraticCurveTo(size, size, size - r, size);
  ctx.lineTo(r, size);
  ctx.quadraticCurveTo(0, size, 0, size - r);
  ctx.lineTo(0, r);
  ctx.quadraticCurveTo(0, 0, r, 0);
  ctx.closePath();
  ctx.fillStyle = '#185FA5';
  ctx.fill();

  // White lines (briefcase-like)
  ctx.strokeStyle = '#ffffff';
  ctx.lineCap = 'round';
  ctx.lineWidth = Math.max(1, size * 0.08);
  const pad = size * 0.28;
  const gap = size * 0.14;
  ctx.beginPath();
  ctx.moveTo(pad, size * 0.38);
  ctx.lineTo(size - pad, size * 0.38);
  ctx.stroke();
  ctx.beginPath();
  ctx.moveTo(pad, size * 0.38 + gap);
  ctx.lineTo(size - pad, size * 0.38 + gap);
  ctx.stroke();
  ctx.beginPath();
  ctx.moveTo(pad, size * 0.38 + gap * 2);
  ctx.lineTo(size - pad - size * 0.12, size * 0.38 + gap * 2);
  ctx.stroke();

  const buf = canvas.toBuffer('image/png');
  fs.writeFileSync(path.join(outDir, `icon${size}.png`), buf);
  console.log(`Created icons/icon${size}.png`);
}

function createPlaceholders() {
  const outDir = path.join(__dirname, 'icons');
  if (!fs.existsSync(outDir)) fs.mkdirSync(outDir);

  for (const size of [16, 48, 128]) {
    const svg = `<svg xmlns="http://www.w3.org/2000/svg" width="${size}" height="${size}" viewBox="0 0 32 32">
  <rect width="32" height="32" rx="6" fill="#185FA5"/>
  <path d="M9 12h14M9 16h14M9 20h10" stroke="#fff" stroke-width="2" stroke-linecap="round"/>
</svg>`;
    fs.writeFileSync(path.join(outDir, `icon${size}.svg`), svg);
    console.log(`Created icons/icon${size}.svg (SVG placeholder -- convert to PNG for Chrome)`);
  }
}
