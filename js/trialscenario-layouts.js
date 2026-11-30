// Construction orders from the three tested scenario plans.
// Coordinates are production grid cells, with public frontage at the south edge.
export const TRIAL_LAYOUTS = [
{id:'rail',name:'Railspur Trade Yard',market:'rural',gate:[27,26],of:[5,23],
work:[
 ['aisle',24,6,30,25],['aisle',5,12,37,17],['aisle',5,5,7,11],['aisle',8,5,23,7],['aisle',31,7,37,11],['aisle',24,4,30,5],['walk',5,18,5,22],
 ['du10x20',8,11,23,11,{rotation:2}],['du10x20',8,18,23,18,{rotation:0}],['du10x10',31,6,36,6,{rotation:2}],
 ['light',22,12],['light',22,17],['light',31,13],['camera',26,25]
 ]},
{id:'lantern',name:'Lantern Lockers',market:'urban',gate:[22,25],of:[33,22],
work:[
 ['aisle',18,16,25,24],['aisle',10,18,17,22],['aisle',26,18,30,22],['loading',18,16,23,17],['walk',31,21,32,21],
 ['shell1',7,5,31,15],['hall',7,9,31,10],['hall',19,11,20,15],['doorWide',19,15,19,15,{dir:[0,1]}],
 ['iu5x5',8,8,17,8,{rotation:2}],['iu5x5',22,8,30,8,{rotation:2}],
 ['iu5x10',8,11,17,11,{rotation:0}],['iu5x10',22,11,30,11,{rotation:0}],
 ['light',9,9],['light',13,9],['light',17,9],['light',21,9],['light',25,9],['light',29,9],
 ['light',19,13],['light',20,16],['corral',24,16],['camera',22,24]
 ]},
{id:'night',name:'Night Shift Yard',market:'blank',gate:[14,25],of:[30,22],
work:[
 ['aisle',12,16,17,24],['aisle',18,14,37,19],['aisle',32,6,37,13],['aisle',8,6,31,9],['aisle',12,14,17,15],
 ['walk',29,20,34,21],['du10x10',8,5,25,5,{rotation:2}],['du10x20',31,10,31,13,{rotation:1}],['du10x10',18,20,29,20,{rotation:0}],
 ['light',16,19],['light',21,19],['light',32,14],['light',32,9],['camera',14,24],['camera',35,13]
 ]}
];
