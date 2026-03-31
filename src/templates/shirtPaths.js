import { CANVAS_WIDTH_PX, CANVAS_HEIGHT_PX, getScaleFactor, MEASUREMENTS_CM } from '../constants/measurements.js';

/**
 * Generates SVG path data for the shirt silhouette.
 * Returns { path, bbox } where bbox = { x, y, width, height } in canvas pixels.
 */
export function getShirtPath(size, side, neckStyle, sleeveStyle) {
  const scale = getScaleFactor(size);
  const m = MEASUREMENTS_CM[size];

  const canvasW = CANVAS_WIDTH_PX;
  const canvasH = CANVAS_HEIGHT_PX;
  const centerX = canvasW / 2;

  // Pixel dimensions
  const frontHalfWidth = (m.chest / 2) * scale * 0.5; // front panel = half of half chest (folded view)
  const bodyWidth = (m.chest / 2) * scale;             // full front panel width (half chest)
  const bodyLength = m.length * scale;
  const shoulderW = m.shoulder * scale;
  const sleeveLen = m.sleeve * scale;
  const neckWidth = shoulderW * 0.40;
  const armholeDepth = bodyLength * 0.23;
  const armholeWidth = (bodyWidth - shoulderW) / 2;

  // Y positions
  const topY = (canvasH - bodyLength) / 2;
  const hemY = topY + bodyLength;
  const armholeY = topY + armholeDepth;
  const sleeveHemY = topY + armholeDepth * 0.65;

  // X positions
  const bodyLeft = centerX - bodyWidth / 2;
  const bodyRight = centerX + bodyWidth / 2;
  const shoulderLeft = centerX - shoulderW / 2;
  const shoulderRight = centerX + shoulderW / 2;

  // Neck geometry
  const neckLeft = centerX - neckWidth / 2;
  const neckRight = centerX + neckWidth / 2;

  // Back always uses scoop/crew neck
  const actualNeckStyle = side === 'back' ? 'crew' : neckStyle;

  let neckDepth;
  if (actualNeckStyle === 'v-neck') {
    neckDepth = bodyLength * 0.14;
  } else {
    neckDepth = bodyLength * 0.07;
  }

  // Build path based on sleeve style
  let path;
  if (sleeveStyle === 'sleeveless') {
    path = buildSleevelessPath({
      topY, hemY, bodyLeft, bodyRight,
      shoulderLeft, shoulderRight, armholeY,
      centerX, neckLeft, neckRight, neckDepth,
      neckStyle: actualNeckStyle, armholeWidth,
    });
  } else {
    const sleeveOuterLeft = shoulderLeft - sleeveLen;
    const sleeveOuterRight = shoulderRight + sleeveLen;
    path = buildShortSleevePath({
      topY, hemY, bodyLeft, bodyRight,
      shoulderLeft, shoulderRight, armholeY, sleeveHemY,
      sleeveOuterLeft, sleeveOuterRight,
      centerX, neckLeft, neckRight, neckDepth,
      neckStyle: actualNeckStyle,
    });
  }

  // Compute bounding box
  const bbox = {
    x: sleeveStyle === 'short'
      ? centerX - (MEASUREMENTS_CM[size].shoulder * scale) / 2 - (MEASUREMENTS_CM[size].sleeve * scale)
      : bodyLeft,
    y: topY,
    width: sleeveStyle === 'short'
      ? (MEASUREMENTS_CM[size].shoulder * scale) + (MEASUREMENTS_CM[size].sleeve * scale) * 2
      : bodyWidth,
    height: bodyLength,
  };

  return { path, bbox };
}

function buildSleevelessPath({
  topY, hemY, bodyLeft, bodyRight,
  shoulderLeft, shoulderRight, armholeY,
  centerX, neckLeft, neckRight, neckDepth,
  neckStyle, armholeWidth,
}) {
  const armholeCurveDepth = (armholeY - topY) * 0.4;

  if (neckStyle === 'v-neck') {
    const neckTipY = topY + neckDepth;
    return [
      `M ${shoulderLeft} ${topY}`,
      // Left armhole curve (inward)
      `C ${shoulderLeft - armholeWidth * 0.3} ${topY + armholeCurveDepth}`,
      `  ${bodyLeft + armholeWidth * 0.1} ${armholeY - armholeCurveDepth * 0.5}`,
      `  ${bodyLeft} ${armholeY}`,
      // Left side seam down to hem
      `L ${bodyLeft} ${hemY}`,
      // Hem
      `L ${bodyRight} ${hemY}`,
      // Right side seam up
      `L ${bodyRight} ${armholeY}`,
      // Right armhole curve
      `C ${bodyRight - armholeWidth * 0.1} ${armholeY - armholeCurveDepth * 0.5}`,
      `  ${shoulderRight + armholeWidth * 0.3} ${topY + armholeCurveDepth}`,
      `  ${shoulderRight} ${topY}`,
      // Right shoulder to neck
      `L ${neckRight} ${topY}`,
      // V-neck right side
      `L ${centerX} ${neckTipY}`,
      // V-neck left side
      `L ${neckLeft} ${topY}`,
      // Left shoulder back to start
      `L ${shoulderLeft} ${topY}`,
      'Z',
    ].join(' ');
  } else {
    // Crew neck
    const neckCurveDepth = neckDepth;
    const neckControlY = topY + neckCurveDepth * 0.3;
    return [
      `M ${shoulderLeft} ${topY}`,
      `C ${shoulderLeft - armholeWidth * 0.3} ${topY + armholeCurveDepth}`,
      `  ${bodyLeft + armholeWidth * 0.1} ${armholeY - armholeCurveDepth * 0.5}`,
      `  ${bodyLeft} ${armholeY}`,
      `L ${bodyLeft} ${hemY}`,
      `L ${bodyRight} ${hemY}`,
      `L ${bodyRight} ${armholeY}`,
      `C ${bodyRight - armholeWidth * 0.1} ${armholeY - armholeCurveDepth * 0.5}`,
      `  ${shoulderRight + armholeWidth * 0.3} ${topY + armholeCurveDepth}`,
      `  ${shoulderRight} ${topY}`,
      // Crew neck curve right
      `L ${neckRight} ${topY}`,
      `C ${neckRight} ${neckControlY + neckCurveDepth * 0.4}`,
      `  ${centerX + (neckRight - centerX) * 0.5} ${topY + neckCurveDepth}`,
      `  ${centerX} ${topY + neckCurveDepth}`,
      // Crew neck curve left
      `C ${centerX - (neckRight - centerX) * 0.5} ${topY + neckCurveDepth}`,
      `  ${neckLeft} ${neckControlY + neckCurveDepth * 0.4}`,
      `  ${neckLeft} ${topY}`,
      `L ${shoulderLeft} ${topY}`,
      'Z',
    ].join(' ');
  }
}

function buildShortSleevePath({
  topY, hemY, bodyLeft, bodyRight,
  shoulderLeft, shoulderRight, armholeY, sleeveHemY,
  sleeveOuterLeft, sleeveOuterRight,
  centerX, neckLeft, neckRight, neckDepth,
  neckStyle,
}) {
  const armholeCurveY = topY + (armholeY - topY) * 0.5;
  const sleeveAngle = (sleeveHemY - topY) * 0.6;

  if (neckStyle === 'v-neck') {
    const neckTipY = topY + neckDepth;
    return [
      // Start at left shoulder/neck join
      `M ${shoulderLeft} ${topY}`,
      // Left sleeve outer
      `L ${sleeveOuterLeft} ${sleeveHemY}`,
      // Sleeve hem (slight curve)
      `C ${sleeveOuterLeft + (shoulderLeft - sleeveOuterLeft) * 0.5} ${sleeveHemY + 8}`,
      `  ${shoulderLeft - 10} ${armholeY + 10}`,
      `  ${bodyLeft} ${armholeY}`,
      // Left body side down to hem
      `L ${bodyLeft} ${hemY}`,
      `L ${bodyRight} ${hemY}`,
      `L ${bodyRight} ${armholeY}`,
      // Right armhole up
      `C ${shoulderRight + 10} ${armholeY + 10}`,
      `  ${sleeveOuterRight - (shoulderRight - sleeveOuterRight + bodyRight - shoulderRight) * 0.5} ${sleeveHemY + 8}`,
      `  ${sleeveOuterRight} ${sleeveHemY}`,
      `L ${shoulderRight} ${topY}`,
      // Right shoulder → neck
      `L ${neckRight} ${topY}`,
      // V-neck
      `L ${centerX} ${neckTipY}`,
      `L ${neckLeft} ${topY}`,
      `Z`,
    ].join(' ');
  } else {
    // Crew neck
    const neckCurveDepth = neckDepth;
    const neckControlY = topY + neckCurveDepth * 0.3;
    return [
      `M ${shoulderLeft} ${topY}`,
      `L ${sleeveOuterLeft} ${sleeveHemY}`,
      `C ${sleeveOuterLeft + (shoulderLeft - sleeveOuterLeft) * 0.5} ${sleeveHemY + 8}`,
      `  ${shoulderLeft - 10} ${armholeY + 10}`,
      `  ${bodyLeft} ${armholeY}`,
      `L ${bodyLeft} ${hemY}`,
      `L ${bodyRight} ${hemY}`,
      `L ${bodyRight} ${armholeY}`,
      `C ${shoulderRight + 10} ${armholeY + 10}`,
      `  ${sleeveOuterRight - (shoulderRight - sleeveOuterRight + bodyRight - shoulderRight) * 0.5} ${sleeveHemY + 8}`,
      `  ${sleeveOuterRight} ${sleeveHemY}`,
      `L ${shoulderRight} ${topY}`,
      // Crew neck
      `L ${neckRight} ${topY}`,
      `C ${neckRight} ${neckControlY + neckCurveDepth * 0.4}`,
      `  ${centerX + (neckRight - centerX) * 0.5} ${topY + neckCurveDepth}`,
      `  ${centerX} ${topY + neckCurveDepth}`,
      `C ${centerX - (neckRight - centerX) * 0.5} ${topY + neckCurveDepth}`,
      `  ${neckLeft} ${neckControlY + neckCurveDepth * 0.4}`,
      `  ${neckLeft} ${topY}`,
      `Z`,
    ].join(' ');
  }
}

/**
 * Returns a simplified version of the shirt path for pattern pieces
 * in real-world mm coordinates (at exportDPI).
 */
export function getPatternBoundaryPath(size, side, neckStyle, sleeveStyle, dpi = 72) {
  const CM_TO_PX = dpi / 2.54;
  const m = MEASUREMENTS_CM[size];
  const actualNeckStyle = side === 'back' ? 'crew' : neckStyle;

  const bodyWidth = (m.chest / 2) * CM_TO_PX;
  const bodyLength = m.length * CM_TO_PX;
  const shoulderW = m.shoulder * CM_TO_PX;
  const sleeveLen = m.sleeve * CM_TO_PX;
  const neckWidth = shoulderW * 0.40;
  const armholeDepth = bodyLength * 0.23;
  const armholeWidth = (bodyWidth - shoulderW) / 2;
  const sleeveHemY = armholeDepth * 0.65;

  const centerX = bodyWidth / 2;
  const topY = 0;
  const hemY = bodyLength;
  const bodyLeft = 0;
  const bodyRight = bodyWidth;
  const shoulderLeft = centerX - shoulderW / 2;
  const shoulderRight = centerX + shoulderW / 2;
  const neckLeft = centerX - neckWidth / 2;
  const neckRight = centerX + neckWidth / 2;

  let neckDepth;
  if (actualNeckStyle === 'v-neck') {
    neckDepth = bodyLength * 0.14;
  } else {
    neckDepth = bodyLength * 0.07;
  }

  if (sleeveStyle === 'sleeveless') {
    const armholeCurveDepth = armholeDepth * 0.4;
    if (actualNeckStyle === 'v-neck') {
      const neckTipY = neckDepth;
      return {
        path: [
          `M ${shoulderLeft} ${topY}`,
          `C ${shoulderLeft - armholeWidth * 0.3} ${armholeCurveDepth}`,
          `  ${bodyLeft + armholeWidth * 0.1} ${armholeDepth - armholeCurveDepth * 0.5}`,
          `  ${bodyLeft} ${armholeDepth}`,
          `L ${bodyLeft} ${hemY}`,
          `L ${bodyRight} ${hemY}`,
          `L ${bodyRight} ${armholeDepth}`,
          `C ${bodyRight - armholeWidth * 0.1} ${armholeDepth - armholeCurveDepth * 0.5}`,
          `  ${shoulderRight + armholeWidth * 0.3} ${armholeCurveDepth}`,
          `  ${shoulderRight} ${topY}`,
          `L ${neckRight} ${topY}`,
          `L ${centerX} ${neckTipY}`,
          `L ${neckLeft} ${topY}`,
          `Z`,
        ].join(' '),
        width: bodyWidth,
        height: bodyLength,
      };
    } else {
      const neckControlY = neckDepth * 0.3;
      const armholeCurveDepth = armholeDepth * 0.4;
      return {
        path: [
          `M ${shoulderLeft} ${topY}`,
          `C ${shoulderLeft - armholeWidth * 0.3} ${armholeCurveDepth}`,
          `  ${bodyLeft + armholeWidth * 0.1} ${armholeDepth - armholeCurveDepth * 0.5}`,
          `  ${bodyLeft} ${armholeDepth}`,
          `L ${bodyLeft} ${hemY}`,
          `L ${bodyRight} ${hemY}`,
          `L ${bodyRight} ${armholeDepth}`,
          `C ${bodyRight - armholeWidth * 0.1} ${armholeDepth - armholeCurveDepth * 0.5}`,
          `  ${shoulderRight + armholeWidth * 0.3} ${armholeCurveDepth}`,
          `  ${shoulderRight} ${topY}`,
          `L ${neckRight} ${topY}`,
          `C ${neckRight} ${neckControlY + neckDepth * 0.4}`,
          `  ${centerX + (neckRight - centerX) * 0.5} ${neckDepth}`,
          `  ${centerX} ${neckDepth}`,
          `C ${centerX - (neckRight - centerX) * 0.5} ${neckDepth}`,
          `  ${neckLeft} ${neckControlY + neckDepth * 0.4}`,
          `  ${neckLeft} ${topY}`,
          `Z`,
        ].join(' '),
        width: bodyWidth,
        height: bodyLength,
      };
    }
  } else {
    // Short sleeve — for pattern we only export the body piece (sleeve is separate)
    const neckControlY = neckDepth * 0.3;
    const armholeCurveDepth = armholeDepth * 0.4;
    const totalWidth = bodyWidth + sleeveLen * 2;
    const offsetX = sleeveLen;

    if (actualNeckStyle === 'v-neck') {
      const neckTipY = neckDepth;
      return {
        path: [
          `M ${offsetX + shoulderLeft} ${topY}`,
          `L ${0} ${sleeveHemY}`,
          `C ${offsetX * 0.5} ${sleeveHemY + 8}`,
          `  ${offsetX + shoulderLeft - 10} ${armholeDepth + 10}`,
          `  ${offsetX + bodyLeft} ${armholeDepth}`,
          `L ${offsetX + bodyLeft} ${hemY}`,
          `L ${offsetX + bodyRight} ${hemY}`,
          `L ${offsetX + bodyRight} ${armholeDepth}`,
          `C ${offsetX + shoulderRight + 10} ${armholeDepth + 10}`,
          `  ${offsetX + bodyWidth + offsetX * 0.5} ${sleeveHemY + 8}`,
          `  ${totalWidth} ${sleeveHemY}`,
          `L ${offsetX + shoulderRight} ${topY}`,
          `L ${offsetX + neckRight} ${topY}`,
          `L ${offsetX + centerX} ${neckTipY}`,
          `L ${offsetX + neckLeft} ${topY}`,
          `Z`,
        ].join(' '),
        width: totalWidth,
        height: bodyLength,
      };
    } else {
      return {
        path: [
          `M ${offsetX + shoulderLeft} ${topY}`,
          `L ${0} ${sleeveHemY}`,
          `C ${offsetX * 0.5} ${sleeveHemY + 8}`,
          `  ${offsetX + shoulderLeft - 10} ${armholeDepth + 10}`,
          `  ${offsetX + bodyLeft} ${armholeDepth}`,
          `L ${offsetX + bodyLeft} ${hemY}`,
          `L ${offsetX + bodyRight} ${hemY}`,
          `L ${offsetX + bodyRight} ${armholeDepth}`,
          `C ${offsetX + shoulderRight + 10} ${armholeDepth + 10}`,
          `  ${offsetX + bodyWidth + offsetX * 0.5} ${sleeveHemY + 8}`,
          `  ${totalWidth} ${sleeveHemY}`,
          `L ${offsetX + shoulderRight} ${topY}`,
          `L ${offsetX + neckRight} ${topY}`,
          `C ${offsetX + neckRight} ${neckControlY + neckDepth * 0.4}`,
          `  ${offsetX + centerX + (neckRight - centerX) * 0.5} ${neckDepth}`,
          `  ${offsetX + centerX} ${neckDepth}`,
          `C ${offsetX + centerX - (neckRight - centerX) * 0.5} ${neckDepth}`,
          `  ${offsetX + neckLeft} ${neckControlY + neckDepth * 0.4}`,
          `  ${offsetX + neckLeft} ${topY}`,
          `Z`,
        ].join(' '),
        width: totalWidth,
        height: bodyLength,
      };
    }
  }
}
