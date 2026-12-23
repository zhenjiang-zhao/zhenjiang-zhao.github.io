// Openings between the painted handrails and posts. The gaps let the original
// snow and ironwork stay in front of the passing train, at every time of day.
function railing(posts, openings, top) {
  const path = new Path2D();
  const left = posts[0];
  const right = posts[posts.length - 1];
  path.rect(0, 0, left, 724);
  path.rect(left, 0, right - left, top);
  path.rect(right, 0, 2172 - right, 724);
  for (let i = 1; i < posts.length; i++) {
    for (const [y, height] of openings) {
      path.rect(posts[i - 1] + 1.1, y, posts[i] - posts[i - 1] - 2.2, height);
    }
  }
  return path;
}

export const gorge = {
  // The tunnel cuts off the rear coach; the opposite bank rises into the pines.
  clip: new Path2D(
    'M126 412L123 376Q126 352 148 352L154 330H1780L1754 355L1781 351L1798 344L1806 358' +
    'Q1785 370 1789 383L1814 383L1806 392L1826 399L1809 412Z'
  ),
  railing: railing([
    442, 459, 487, 515, 545, 573, 603, 633, 666, 694, 730, 777, 814, 841, 866,
    896, 926, 952, 980, 1005, 1036, 1053, 1080, 1102, 1130, 1159, 1188, 1219,
    1247, 1277, 1306, 1336, 1365, 1392, 1430, 1456, 1484, 1512, 1540, 1570,
    1603, 1632, 1666, 1698, 1730, 1750, 1771, 1807
  ], [[394, 4.8], [401.6, 4.4], [409.6, 1.2]], 391.4),
  heightAt: x => 410.7 + 0.0000016 * (x - 1120) * (x - 1120),
  start: -40, end: 2160, initial: 1170, speed: 58, cars: 2, spacing: 198, profile: 3.54,
  edge: '#632e31', body: '#b43829', trim: '#f2d9a8', stripe: '#ed9955', doors: [1, 8]
};

// Let isolated strands through the train silhouette rather than cutting out
// the entire crown of the tree.
const willow = new Path2D();
willow.rect(0, 0, 2172, 724);
for (const [x, end] of [
  [1508, 1499], [1531, 1526], [1543, 1542], [1549, 1546], [1575, 1568],
  [1582, 1579], [1585, 1586], [1590, 1592], [1600, 1600], [1663, 1657],
  [1668, 1662], [1678, 1672], [1685, 1682], [1694, 1696], [1706, 1705],
  [1716, 1714], [1721, 1719], [1734, 1732], [1742, 1744], [1754, 1753], [1777, 1776]
]) {
  willow.moveTo(x, 374);
  willow.lineTo(end, 413);
  willow.lineTo(end + 1.6, 413);
  willow.lineTo(x + 1.1, 374);
  willow.closePath();
}

export const canal = {
  // The left rooftops and right willow are closer than the viaduct.
  clip: new Path2D(
    'M319 357H1799L1812 363L1839 371L1854 399L1830 412H467L419 394L358 375Z'
  ),
  willow,
  railing: railing([
    468, 489, 512, 537, 562, 590, 616, 646, 669, 693, 716, 735, 758, 798, 819,
    841, 871, 889, 916, 941, 974, 1002, 1038, 1051, 1077, 1100, 1128, 1150,
    1187, 1223, 1260, 1293, 1344, 1382, 1427, 1473, 1520, 1568, 1612, 1642,
    1683, 1715, 1754, 1800, 1848
  ], [[401, 3.4], [406.6, 4]], 398.8),
  heightAt: () => 411.2,
  start: 212, end: 2330, initial: 1286, speed: 76, cars: 3, spacing: 164, profile: 2.68,
  edge: '#384950', body: '#587584', trim: '#d6dadd', stripe: '#ed9c32', doors: [1, 4, 8]
};

export const station = {
  // The track ends at the creek. This single diesel car turns back at the shelter.
  heightAt: x => 500.8 - 0.0021 * x,
  cars: 1, spacing: 380, profile: 6.25,
  edge: '#213d49', body: '#226868', trim: '#f1dfbc', stripe: '#f1ae54', doors: [1, 8]
};

// Cruise, brake at constant deceleration, dwell, then retrace the same profile.
// The clock starts on approach so there is a car in the still illustration.
export function stationPosition(seconds) {
  const stop = 956;
  const speed = 142;
  const coast = 4.5;
  const brake = 8.5;
  const dwell = 8;
  const arrival = coast + brake;
  const time = (seconds + coast + 1) % (2 * arrival + dwell + 12);
  const remaining = Math.max(arrival - time, time - arrival - dwell, 0);
  const reverse = time > arrival + dwell / 2;
  const x = stop - (remaining < brake
    ? speed * remaining * remaining / (2 * brake)
    : speed * (remaining - brake / 2));
  return { x, reverse };
}
