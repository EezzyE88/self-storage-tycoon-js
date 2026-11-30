// Production construction orders, with public frontage at the south edge.
export const TRIAL_LAYOUTS = [
  {
    id: 'rail', name: 'Railspur Trade Yard', market: 'rural', W: 38, H: 30,
    gate: [25, 20], of: [28, 17],
    work: [
      // A direct entry spine serves the trade court, west manoeuvring head and small-unit court.
      ['aisle', 23, 5, 27, 19],
      ['aisle', 3, 9, 22, 14],
      ['aisle', 3, 7, 6, 8],
      ['aisle', 3, 15, 6, 16],
      ['aisle', 28, 5, 31, 8],
      ['du10x20', 7, 8, 22, 8, { rotation: 2 }],
      ['du10x20', 7, 15, 22, 15, { rotation: 0 }],
      ['du10x10', 26, 4, 31, 4, { rotation: 2 }],
      ['walk', 28, 16, 31, 16],
      ['light', 7, 11], ['light', 15, 11], ['light', 23, 11], ['light', 27, 7],
      ['camera', 25, 19],
    ],
  },
  {
    id: 'lantern', name: 'Lantern Lockers', market: 'urban', W: 32, H: 31,
    gate: [15, 21], of: [21, 18],
    work: [
      // Keep the cart apron off the main turning strip and lead it directly to the building door.
      ['aisle', 13, 15, 17, 20],
      ['aisle', 9, 14, 12, 15],
      ['aisle', 9, 16, 12, 18], ['aisle', 18, 16, 20, 18],
      ['loading', 9, 14, 12, 17],
      ['walk', 13, 14, 21, 14], ['walk', 21, 15, 21, 17],
      ['walk', 22, 17, 24, 17],
      ['shell1', 4, 3, 26, 13],
      ['hall', 4, 7, 26, 8], ['hall', 14, 9, 15, 13],
      ['doorWide', 14, 13, 14, 13, { dir: [0, 1] }],
      ['iu5x5', 5, 6, 13, 6, { rotation: 2 }],
      ['iu5x5', 16, 6, 25, 6, { rotation: 2 }],
      ['iu5x10', 5, 9, 13, 9, { rotation: 0 }],
      ['iu5x10', 16, 9, 25, 9, { rotation: 0 }],
      ['light', 5, 7], ['light', 9, 7], ['light', 13, 7],
      ['light', 17, 7], ['light', 21, 7], ['light', 25, 7],
      ['light', 14, 11], ['light', 14, 14], ['corral', 15, 14],
      ['camera', 15, 20],
    ],
  },
  {
    id: 'night', name: 'Night Shift Yard', market: 'blank', W: 37, H: 30,
    gate: [14, 20], of: [28, 17],
    work: [
      // Continuous patrol and tenant loop around the inventory island.
      ['aisle', 4, 6, 27, 9],
      ['aisle', 4, 10, 8, 15], ['aisle', 24, 10, 27, 15],
      ['aisle', 4, 16, 27, 19],
      ['du10x10', 8, 5, 25, 5, { rotation: 2 }],
      ['du10x20', 23, 10, 23, 13, { rotation: 1 }],
      ['du10x10', 11, 15, 22, 15, { rotation: 2 }],
      ['walk', 28, 16, 31, 16],
      ['light', 14, 20], ['light', 25, 11],
      ['camera', 14, 20], ['camera', 25, 11],
    ],
  },
];
