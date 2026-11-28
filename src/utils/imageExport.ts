export type AspectPreset = '16:9' | '4:3' | '1:1';
export type TonePreset = 'original' | 'editorial' | 'documentary';

export interface CropRect {
  sx: number;
  sy: number;
  sw: number;
  sh: number;
  targetWidth: number;
  targetHeight: number;
}

const ASPECT_RATIO_VALUES: Record<AspectPreset, number> = {
  '16:9': 16 / 9,
  '4:3': 4 / 3,
  '1:1': 1,
};

export function calculateCropRect(
  sourceWidth: number,
  sourceHeight: number,
  aspect: AspectPreset
): CropRect {
  if (sourceWidth <= 0 || sourceHeight <= 0) {
    return { sx: 0, sy: 0, sw: 0, sh: 0, targetWidth: 0, targetHeight: 0 };
  }

  const targetRatio = ASPECT_RATIO_VALUES[aspect];
  const sourceRatio = sourceWidth / sourceHeight;

  let sw = sourceWidth;
  let sh = sourceHeight;
  let sx = 0;
  let sy = 0;

  if (Math.abs(sourceRatio - targetRatio) > 0.001) {
    if (sourceRatio > targetRatio) {
      sw = Math.round(sourceHeight * targetRatio);
      sx = Math.round((sourceWidth - sw) / 2);
    } else {
      sh = Math.round(sourceWidth / targetRatio);
      sy = Math.round((sourceHeight - sh) / 2);
    }
  }

  return {
    sx,
    sy,
    sw,
    sh,
    targetWidth: sw,
    targetHeight: sh,
  };
}

export function getFilterCss(tone: TonePreset): string {
  switch (tone) {
    case 'editorial':
      return 'contrast(1.12) saturate(0.9) brightness(0.98)';
    case 'documentary':
      return 'contrast(1.2) saturate(0.55) sepia(0.12)';
    case 'original':
    default:
      return 'none';
  }
}

export function wrapTextLines(
  text: string,
  maxCharsPerLine: number
): string[] {
  const cleaned = text.trim();
  if (!cleaned) return [];
  if (maxCharsPerLine <= 0) return [cleaned];

  const words = cleaned.split(/\s+/);
  const lines: string[] = [];
  let currentLine = '';

  for (const word of words) {
    if (!currentLine) {
      currentLine = word;
    } else if (currentLine.length + 1 + word.length <= maxCharsPerLine) {
      currentLine += ` ${word}`;
    } else {
      lines.push(currentLine);
      currentLine = word;
    }
  }

  if (currentLine) {
    lines.push(currentLine);
  }

  return lines;
}

export interface ExportOptions {
  aspect: AspectPreset;
  tone: TonePreset;
  showCaptionOverlay: boolean;
  headline: string;
  subheadline: string;
}

export function renderEditorialCanvas(
  img: HTMLImageElement,
  options: ExportOptions
): HTMLCanvasElement {
  const srcW = img.naturalWidth || img.width;
  const srcH = img.naturalHeight || img.height;
  const crop = calculateCropRect(srcW, srcH, options.aspect);

  const canvas = document.createElement('canvas');
  canvas.width = crop.targetWidth;
  canvas.height = crop.targetHeight;

  const ctx = canvas.getContext('2d');
  if (!ctx) return canvas;

  ctx.filter = getFilterCss(options.tone);
  ctx.drawImage(
    img,
    crop.sx,
    crop.sy,
    crop.sw,
    crop.sh,
    0,
    0,
    crop.targetWidth,
    crop.targetHeight
  );
  ctx.filter = 'none';

  if (options.showCaptionOverlay && (options.headline.trim() || options.subheadline.trim())) {
    const scrimHeight = Math.round(crop.targetHeight * 0.42);
    const gradient = ctx.createLinearGradient(
      0,
      crop.targetHeight - scrimHeight,
      0,
      crop.targetHeight
    );
    gradient.addColorStop(0, 'rgba(0, 0, 0, 0)');
    gradient.addColorStop(0.55, 'rgba(0, 0, 0, 0.72)');
    gradient.addColorStop(1, 'rgba(0, 0, 0, 0.92)');
    ctx.fillStyle = gradient;
    ctx.fillRect(0, crop.targetHeight - scrimHeight, crop.targetWidth, scrimHeight);

    const padX = Math.round(crop.targetWidth * 0.05);
    const padBottom = Math.round(crop.targetHeight * 0.06);
    const headlineSize = Math.max(24, Math.round(crop.targetWidth * 0.036));
    const subSize = Math.max(14, Math.round(crop.targetWidth * 0.018));

    const maxChars = options.aspect === '1:1' ? 28 : 44;
    const headlineLines = wrapTextLines(options.headline, maxChars).slice(0, 3);
    const subLine = options.subheadline.trim();

    let cursorY = crop.targetHeight - padBottom;
    if (subLine) {
      ctx.font = `500 ${subSize}px "Be Vietnam Pro", sans-serif`;
      ctx.fillStyle = 'rgba(229, 231, 235, 0.92)';
      ctx.fillText(subLine, padX, cursorY);
      cursorY -= subSize * 1.65;
    }

    if (headlineLines.length > 0) {
      ctx.font = `700 ${headlineSize}px "Be Vietnam Pro", sans-serif`;
      ctx.fillStyle = '#FFFFFF';
      for (let i = headlineLines.length - 1; i >= 0; i--) {
        ctx.fillText(headlineLines[i], padX, cursorY);
        cursorY -= headlineSize * 1.24;
      }
    }
  }

  return canvas;
}
