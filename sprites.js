// Crop boxes into assets/otacon-sheet.png.
// Row boundaries are stored as fractions of the sheet's own height (measured
// once against the original 1116x611 export) so the same layout still lines
// up correctly if the sheet is ever re-exported at a different resolution.
// The sheet is a loose 12-column grid; rows are NOT equal height, and there's
// also a caption strip at the very bottom that isn't a sprite row.

const SHEET_W = 586;
const SHEET_H = 321;
const COL_W = SHEET_W / 12; // 12 columns across the widest rows

const ROW_FRACTIONS = [
  { y: 0 / 611,   h: 131 / 611 }, // row 0: idle/standing variants
  { y: 131 / 611, h: 128 / 611 }, // row 1: thumbs-up / gesture variants
  { y: 259 / 611, h: 142 / 611 }, // row 2: turning/side poses + shrinking icon sizes
  { y: 401 / 611, h: 157 / 611 }, // row 3: talking / shocked / glitch-static poses
];
const ROWS = ROW_FRACTIONS.map(({ y, h }) => ({ y: y * SHEET_H, h: h * SHEET_H }));
const ROW_H = ROWS[0].h; // used only as the calibration default in app.js

function cell(col, row, colSpan = 1) {
  const r = ROWS[row];
  return { x: col * COL_W, y: r.y, w: COL_W * colSpan, h: r.h };
}

const OTACON_SPRITES = {
  idle:        cell(0, 0),
  idleAlt:     cell(3, 0),
  armsCrossed: cell(7, 0),
  thumbsUp:    cell(0, 1),
  wave:        cell(4, 1),
  talk1:       cell(0, 3),
  talk2:       cell(1, 3),
  shocked:     cell(2, 3),
  static:      { ...cell(9, 3), w: COL_W * 0.8 },
};

const OTACON_STATE_ORDER = [
  'idle', 'idleAlt', 'armsCrossed', 'thumbsUp', 'wave',
  'talk1', 'talk2', 'shocked', 'static',
];
