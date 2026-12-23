// The order is the daily rotation. Coordinates are relative to the full
// 2172 × 724 image, including the white margins, in all four light phases.
export const scenes = {
  valley: {
    top: 282, height: 173, shores: [400, 441], steam: [1640, 315, 1],
    lamps: [[802, 383, 41], [1774, 406, 18], [1875, 383, 48], [1955, 405, 22]]
  },
  temple: {
    top: 268, height: 236, shift: { day: 32 }, shores: [422, 489],
    lamps: [[493, 395, 28], [993, 411, 57], [1273, 391, 39], [1900, 391, 28]]
  },
  tokyo: {
    top: 291, height: 217, shores: [442, 491],
    lamps: [[1258, 363, 58], [1597, 374, 38], [1717, 388, 38]]
  },
  gorge: {
    top: 175, height: 457, shores: [491, 605], steam: [1811, 435, 1.1],
    lamps: [[319, 349, 30], [487, 357, 15], [2040, 348, 58], [2047, 458, 43]]
  },
  gate: {
    top: 258, height: 379, shores: [536, 622],
    lamps: [[121, 424, 58], [311, 487, 42], [531, 501, 36],
      [828, 422, 27], [1018, 422, 27]]
  },
  station: {
    top: 268, height: 311, shores: [420, 560], steam: [1894, 371, 0.66],
    lamps: [[323, 408, 19], [753, 405, 88], [930, 387, 56], [2044, 379, 37]]
  },
  canal: {
    top: 297, height: 321, shores: [510, 596],
    lamps: [[177, 421, 27], [264, 470, 39], [585, 450, 27],
      [1236, 458, 40], [1835, 442, 28], [2005, 407, 62]]
  }
};
