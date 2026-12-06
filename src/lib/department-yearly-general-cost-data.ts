/**
 * Department Wise Yearly General Cost Report Data (2026)
 * Transcribed from Department wise Yearly Cost.xlsx
 */

export interface DepartmentYearlyCostRecord {
  id: string;
  company?: string;
  store?: string;
  department: string;
  months: {
    jan: number;
    feb: number;
    mar: number;
    apr: number;
    may: number;
    jun: number;
    jul: number;
    aug: number;
    sep: number;
    oct: number;
  };
  grandTotal: number;
  avgPct: number;
  avgCost: number;
  items: string[];
}

export const DEPARTMENT_ITEMS_MAPPING: Record<string, string[]> = {
  'Accessories Store': ['HDPE Poly Bag 36"x50"', 'Tag Pin 25mm', 'Gum Tape 2.1/2"', 'Delivery Challan Book', 'Offset Paper A4', 'Ball Pen Black'],
  'Accounts & Finance': ['Offset Paper A4', 'Ball Pen Black', 'Calculator', 'Cartridge 45A', 'Facial Tissue'],
  'Admin & Compliance': ['Offset Paper A4', 'Ball Pen Black', 'Cartridge 45A', 'Gate Pass Book', 'Air Freshener', 'Facial Tissue'],
  'Chemicals store': ['Reactive Red D-3B', 'Caustic Soda Flakes', 'Acetic Acid 99%', 'Pigment Binder'],
  'Civil': ['Stone 1/2', 'Sylhet Sand', 'Thread Tape', 'UPVC Elbow Plain 1.1/2"', 'UPVC Plain Bend 40mm', 'UPVC Plain Bend 50mm', 'UPVC Plain Tee 50mm', 'Water Paper 120'],
  'Commercial': ['Offset Paper A4', 'Ball Pen Black', 'Delivery Challan Book', 'Gate Pass Book'],
  'Cutting': ['Auto Cutter Poly Width-100"', 'Cutter Knife-lager 90 (for Morgan)', 'Cutter Machine Knife 10"', 'Cutting Operation Sheet Book', 'Daily Input Chart', 'HDPE Poly Bag 36"x50"', 'Knife (YCG GT.V8.01.004.0024 YYC Auto Cutter)', 'Lay Punch Paper 84"', 'Marker Paper 72"', 'Marker Paper 84"', 'Marker Pen Black', 'Numbering Sticker', 'Gum Tape 2.1/2"'],
  'Dyeing Finishing': ['Caustic Soda Flakes', 'Acetic Acid 99%', 'Cotton Cleaning Rag', 'Grease EP-2', 'Lubricant'],
  'Dyeing Lab': ['Reactive Red D-3B', 'Pigment Binder', 'Acetic Acid 99%', 'Offset Paper A4'],
  'Dyeing Planning & Batch': ['Offset Paper A4', 'Ball Pen Black', 'Marker Pen Black', 'Daily Input Chart'],
  'Dyeing Production': ['Caustic Soda Flakes', 'Acetic Acid 99%', 'Lubricant', 'Cotton Cleaning Rag'],
  'EMB': ['Thread Snip Cutter', 'Offset Paper A4', 'Lubricant', 'Grease EP-2'],
  'Finish Fabrice Store': ['HDPE Poly Bag 36"x50"', 'Gum Tape 2.1/2"', 'Delivery Challan Book'],
  'General Store': ['Offset Paper A4', 'Ball Pen Black', 'Gum Tape 2.1/2"', 'Air Freshener', 'LED Tube Light 18W'],
  'Grey Fabric Store': ['HDPE Poly Bag 36"x50"', 'Delivery Challan Book', 'Marker Pen Black'],
  'Human Resources': ['Offset Paper A4', 'Ball Pen Black', 'Cartridge 45A', 'Gate Pass Book', 'Daily Input Chart'],
  'ICT': ['Cartridge 45A', 'Electric Wire 2.5RM', 'Offset Paper A4', 'Ball Pen Black'],
  'Industrial Engineering(I.E)': ['Offset Paper A4', 'Ball Pen Black', 'Calculator', 'Daily Input Chart'],
  'Internal Audit': ['Offset Paper A4', 'Ball Pen Black', 'Calculator', 'Cartridge 45A'],
  'Knitting': ['Lubricant', 'Grease EP-2', 'Cotton Cleaning Rag', 'LED Tube Light 18W'],
  'Knitting Needle': ['Knitting Needle Groz-Beckert', 'Sewing Needle DBx1 #11', 'Sewing Needle DPx5 #14'],
  'Maintenance': ['Electric Wire 2.5RM', 'LED Tube Light 18W', 'Grease EP-2', 'Sewing Machine Oil 10W', 'UPVC Elbow Plain 1.1/2"', 'Thread Tape'],
  'Marketing & Merchandising': ['Offset Paper A4', 'Ball Pen Black', 'Cartridge 45A', 'Delivery Challan Book'],
  'MSC': ['Offset Paper A4', 'Ball Pen Black', 'Calculator'],
  'Printing': ['Rubber Squeegee 65A', 'Pigment Binder', 'Marker Paper 72"', 'Cartridge 45A'],
  'Production Audit': ['Offset Paper A4', 'Ball Pen Black', 'Daily Input Chart'],
  'Production Planning': ['Offset Paper A4', 'Ball Pen Black', 'Daily Input Chart', 'Marker Pen Black'],
  'Quality All': ['Fabric Chalk White', 'Marker Pen Black', 'Offset Paper A4', 'Daily Input Chart'],
  'Recycling Management': ['HDPE Poly Bag 36"x50"', 'Gum Tape 2.1/2"'],
  'RMG Finishing': ['Gum Tape 2.1/2"', 'Tag Pin 25mm', 'Thread Snip Cutter', 'HDPE Poly Bag 36"x50"'],
  'RMG Maintenance': ['Sewing Machine Oil 10W', 'Grease EP-2', 'Electric Wire 2.5RM', 'LED Tube Light 18W'],
  'Sample': ['Sewing Needle DBx1 #11', 'Sewing Needle DPx5 #14', 'Looper Thread 40/2', 'Thread Snip Cutter', 'Fabric Chalk White'],
  'Sewing': ['Sewing Needle DBx1 #11', 'Sewing Needle DPx5 #14', 'Sewing Machine Oil 10W', 'Thread Snip Cutter', 'Looper Thread 40/2'],
  'Vat & Tex': ['Offset Paper A4', 'Ball Pen Black', 'Calculator'],
  'Yarn Store': ['HDPE Poly Bag 36"x50"', 'Delivery Challan Book', 'Gum Tape 2.1/2"']
};

export const DEFAULT_YEARLY_GENERAL_COST_RECORDS: DepartmentYearlyCostRecord[] = [
  {
    "id": "dyc-001",
    "department": "Accessories Store",
    "months": {
      "jan": 37989.899999999994,
      "feb": 49054.130000000005,
      "mar": 25803.440000000002,
      "apr": 71158.3,
      "may": 66906.54,
      "jun": 45208.840000000004,
      "jul": 86101.06,
      "aug": 91004.98000000001,
      "sep": 25772.8,
      "oct": 47098.280000000006
    },
    "grandTotal": 546098.27,
    "avgPct": 0.0033711623325327336,
    "avgCost": 54609.827000000005,
    "items": []
  },
  {
    "id": "dyc-002",
    "department": "Accounts & Finance",
    "months": {
      "jan": 0,
      "feb": 0,
      "mar": 0,
      "apr": 0,
      "may": 0,
      "jun": 1358.21,
      "jul": 4640.25,
      "aug": 14586.009999999998,
      "sep": 11214.109999999999,
      "oct": 1847.62
    },
    "grandTotal": 33646.2,
    "avgPct": 0.0002077040128196393,
    "avgCost": 3364.62,
    "items": []
  },
  {
    "id": "dyc-003",
    "department": "Admin & Compliance",
    "months": {
      "jan": 695755.29,
      "feb": 4250490.0200000005,
      "mar": 784828.47,
      "apr": 1494614.4000000001,
      "may": 2009979.2900000005,
      "jun": 2189541.9899999998,
      "jul": 7281529.430000001,
      "aug": 903823.6099999998,
      "sep": 374875.88,
      "oct": 566919.15
    },
    "grandTotal": 20552357.529999997,
    "avgPct": 0.12687338040803806,
    "avgCost": 2055235.7529999998,
    "items": []
  },
  {
    "id": "dyc-004",
    "department": "Chemicals store",
    "months": {
      "jan": 142980,
      "feb": 5746.32,
      "mar": 3404.5899999999997,
      "apr": 735.58,
      "may": 17459.440000000002,
      "jun": 136375.44,
      "jul": 9005.16,
      "aug": 22210.719999999998,
      "sep": 3489.5,
      "oct": 193971
    },
    "grandTotal": 535377.75,
    "avgPct": 0.0033049826443803357,
    "avgCost": 53537.775,
    "items": []
  },
  {
    "id": "dyc-005",
    "department": "Civil",
    "months": {
      "jan": 0,
      "feb": 0,
      "mar": 0,
      "apr": 0,
      "may": 0,
      "jun": 30307.68,
      "jul": 2257049.96,
      "aug": 943913.69,
      "sep": 3953787.4699999993,
      "oct": 1355874.6600000001
    },
    "grandTotal": 8540933.459999999,
    "avgPct": 0.05272471045370729,
    "avgCost": 854093.3459999999,
    "items": []
  },
  {
    "id": "dyc-006",
    "department": "Commercial",
    "months": {
      "jan": 0,
      "feb": 0,
      "mar": 0,
      "apr": 0,
      "may": 0,
      "jun": 5126.85,
      "jul": 4967.98,
      "aug": 4308.25,
      "sep": 4132.47,
      "oct": 2358
    },
    "grandTotal": 20893.55,
    "avgPct": 0.0001289796225739541,
    "avgCost": 2089.355,
    "items": []
  },
  {
    "id": "dyc-007",
    "department": "Cutting",
    "months": {
      "jan": 1742805.74,
      "feb": 1001136.76,
      "mar": 1273848.92,
      "apr": 1358238.4799999997,
      "may": 1300552.32,
      "jun": 1323161.96,
      "jul": 2341363.9,
      "aug": 1925664.87,
      "sep": 1337874.4200000002,
      "oct": 1363220.77
    },
    "grandTotal": 14967868.139999999,
    "avgPct": 0.09239932818663714,
    "avgCost": 1496786.8139999998,
    "items": []
  },
  {
    "id": "dyc-008",
    "department": "Dyeing Finishing",
    "months": {
      "jan": 1775697.63,
      "feb": 1207454.3599999999,
      "mar": 939040.96,
      "apr": 1481230.4099999997,
      "may": 1434035.1099999996,
      "jun": 1045852.01,
      "jul": 1309486.1200000003,
      "aug": 1511281.1000000003,
      "sep": 1188933.59,
      "oct": 1400051.5599999998
    },
    "grandTotal": 13293062.85,
    "avgPct": 0.08206045546328176,
    "avgCost": 1329306.285,
    "items": []
  },
  {
    "id": "dyc-009",
    "department": "Dyeing Lab",
    "months": {
      "jan": 0,
      "feb": 0,
      "mar": 0,
      "apr": 0,
      "may": 0,
      "jun": 257183.25,
      "jul": 66529.34,
      "aug": 374631.51,
      "sep": 278720.11,
      "oct": 40211.28
    },
    "grandTotal": 1017275.49,
    "avgPct": 0.006279823618003367,
    "avgCost": 101727.549,
    "items": []
  },
  {
    "id": "dyc-010",
    "department": "Dyeing Planning & Batch",
    "months": {
      "jan": 0,
      "feb": 0,
      "mar": 0,
      "apr": 0,
      "may": 0,
      "jun": 49060.770000000004,
      "jul": 67921.79000000001,
      "aug": 51372.71,
      "sep": 74172.67,
      "oct": 64429.240000000005
    },
    "grandTotal": 306957.18,
    "avgPct": 0.0018949015951221931,
    "avgCost": 30695.718,
    "items": []
  },
  {
    "id": "dyc-011",
    "department": "Dyeing Production",
    "months": {
      "jan": 227298.76,
      "feb": 145361.61000000002,
      "mar": 138431.61,
      "apr": 160772.23,
      "may": 117333.66,
      "jun": 206793.36,
      "jul": 225855.04,
      "aug": 189466.18,
      "sep": 118987.16,
      "oct": 149536.94
    },
    "grandTotal": 1679836.5499999998,
    "avgPct": 0.010369931591564534,
    "avgCost": 167983.65499999997,
    "items": []
  },
  {
    "id": "dyc-012",
    "department": "EMB",
    "months": {
      "jan": 85279,
      "feb": 15288.5,
      "mar": 62262.72,
      "apr": 21862.44,
      "may": 46546,
      "jun": 38754.34,
      "jul": 67667.22,
      "aug": 24272.17,
      "sep": 52100.01,
      "oct": 52237.14
    },
    "grandTotal": 466269.54,
    "avgPct": 0.0028783652987132966,
    "avgCost": 46626.954,
    "items": []
  },
  {
    "id": "dyc-013",
    "department": "Finish Fabrice Store",
    "months": {
      "jan": 44868.68,
      "feb": 41807.979999999996,
      "mar": 17721.620000000003,
      "apr": 650.84,
      "may": 21989.19,
      "jun": 23561,
      "jul": 104698.43000000001,
      "aug": 35741.44,
      "sep": 36739.759999999995,
      "oct": 44422.479999999996
    },
    "grandTotal": 372201.42,
    "avgPct": 0.0022976659626099813,
    "avgCost": 37220.142,
    "items": []
  },
  {
    "id": "dyc-014",
    "department": "General Store",
    "months": {
      "jan": 9945,
      "feb": 13145,
      "mar": 29173.94,
      "apr": 44622.8,
      "may": 16204.710000000001,
      "jun": 17125.99,
      "jul": 150037.01,
      "aug": 57026.65,
      "sep": 25118.12,
      "oct": 34497.68
    },
    "grandTotal": 396896.9,
    "avgPct": 0.002450115579342544,
    "avgCost": 39689.69,
    "items": []
  },
  {
    "id": "dyc-015",
    "department": "Grey Fabric Store",
    "months": {
      "jan": 17557.66,
      "feb": 23339,
      "mar": 73251.17,
      "apr": 17879.25,
      "may": 69336.9,
      "jun": 26643.88,
      "jul": 14550.010000000002,
      "aug": 16984.4,
      "sep": 24544.36,
      "oct": 11969.2
    },
    "grandTotal": 296055.83,
    "avgPct": 0.0018276056110243938,
    "avgCost": 29605.583000000002,
    "items": []
  },
  {
    "id": "dyc-016",
    "department": "Human Resources",
    "months": {
      "jan": 36710.89000000001,
      "feb": 15199.5,
      "mar": 6985.04,
      "apr": 64489.159999999996,
      "may": 20258.55,
      "jun": 211352.2,
      "jul": 203626.9,
      "aug": 64234.77,
      "sep": 31316.74,
      "oct": 69464.56
    },
    "grandTotal": 723638.31,
    "avgPct": 0.004467148766191194,
    "avgCost": 72363.831,
    "items": []
  },
  {
    "id": "dyc-017",
    "department": "ICT",
    "months": {
      "jan": 0,
      "feb": 0,
      "mar": 0,
      "apr": 0,
      "may": 0,
      "jun": 2066.5,
      "jul": 302185,
      "aug": 65848.25,
      "sep": 2602327.8,
      "oct": 927710
    },
    "grandTotal": 3900137.55,
    "avgPct": 0.024076246936758285,
    "avgCost": 390013.755,
    "items": []
  },
  {
    "id": "dyc-018",
    "department": "Industrial Engineering(I.E)",
    "months": {
      "jan": 0,
      "feb": 0,
      "mar": 0,
      "apr": 0,
      "may": 0,
      "jun": 3396.16,
      "jul": 4625.52,
      "aug": 2822.7999999999997,
      "sep": 4555.3,
      "oct": 3384.3599999999997
    },
    "grandTotal": 18784.14,
    "avgPct": 0.00011595785721317413,
    "avgCost": 1878.414,
    "items": []
  },
  {
    "id": "dyc-019",
    "department": "Internal Audit",
    "months": {
      "jan": 0,
      "feb": 0,
      "mar": 0,
      "apr": 0,
      "may": 0,
      "jun": 2991.8,
      "jul": 1410,
      "aug": 42.5,
      "sep": 1108,
      "oct": 1388.9099999999999
    },
    "grandTotal": 6941.21,
    "avgPct": 0.00004284933130112193,
    "avgCost": 694.121,
    "items": []
  },
  {
    "id": "dyc-020",
    "department": "Knitting",
    "months": {
      "jan": 531556.95,
      "feb": 135998,
      "mar": 456467.2,
      "apr": 449543.22,
      "may": 564023.4,
      "jun": 370668.68,
      "jul": 302264.9,
      "aug": 593028.98,
      "sep": 140636.75,
      "oct": 54769.08
    },
    "grandTotal": 3598957.16,
    "avgPct": 0.02221700649993083,
    "avgCost": 359895.716,
    "items": []
  },
  {
    "id": "dyc-021",
    "department": "Knitting Needle",
    "months": {
      "jan": 1759713,
      "feb": 781612,
      "mar": 740989.6,
      "apr": 922887,
      "may": 479011.5,
      "jun": 137862.5,
      "jul": 57245.5,
      "aug": 150912,
      "sep": 1528592,
      "oct": 545250.5
    },
    "grandTotal": 7104075.6,
    "avgPct": 0.043854729791004236,
    "avgCost": 710407.5599999999,
    "items": []
  },
  {
    "id": "dyc-022",
    "department": "Maintenance",
    "months": {
      "jan": 4024829.2600000002,
      "feb": 8500925.57,
      "mar": 6453715.549999999,
      "apr": 5371096.820000001,
      "may": 3030445.12,
      "jun": 6639404.1291,
      "jul": 4252185.5578000005,
      "aug": 4549364.777999999,
      "sep": 3130142.69,
      "oct": 4958345.07
    },
    "grandTotal": 50910454.5449,
    "avgPct": 0.31427934516966477,
    "avgCost": 5091045.45449,
    "items": []
  },
  {
    "id": "dyc-023",
    "department": "Marketing & Merchandising",
    "months": {
      "jan": 0,
      "feb": 0,
      "mar": 0,
      "apr": 0,
      "may": 0,
      "jun": 159581.52,
      "jul": 280538.12,
      "aug": 311942.24,
      "sep": 193382.23,
      "oct": 287296.7100000001
    },
    "grandTotal": 1232740.82,
    "avgPct": 0.007609929652696967,
    "avgCost": 123274.08200000001,
    "items": []
  },
  {
    "id": "dyc-024",
    "department": "MSC",
    "months": {
      "jan": 0,
      "feb": 0,
      "mar": 0,
      "apr": 0,
      "may": 0,
      "jun": 2841.0699999999997,
      "jul": 8680.24,
      "aug": 2948.15,
      "sep": 6380.83,
      "oct": 4858.469999999999
    },
    "grandTotal": 25708.760000000002,
    "avgPct": 0.00015870477547589418,
    "avgCost": 2570.876,
    "items": []
  },
  {
    "id": "dyc-025",
    "department": "Printing",
    "months": {
      "jan": 276669.16000000003,
      "feb": 246837.66999999998,
      "mar": 180542.94,
      "apr": 709218.77,
      "may": 286143.95,
      "jun": 439484.01999999996,
      "jul": 520988.14999999997,
      "aug": 551567.8500000001,
      "sep": 502319.66,
      "oct": 421333.62
    },
    "grandTotal": 4135105.79,
    "avgPct": 0.02552674792448255,
    "avgCost": 413510.579,
    "items": []
  },
  {
    "id": "dyc-026",
    "department": "Production Audit",
    "months": {
      "jan": 0,
      "feb": 0,
      "mar": 0,
      "apr": 0,
      "may": 0,
      "jun": 25014.41,
      "jul": 354,
      "aug": 1171.5,
      "sep": 5413,
      "oct": 3025.8500000000004
    },
    "grandTotal": 34978.76,
    "avgPct": 0.00021593014413084056,
    "avgCost": 3497.876,
    "items": []
  },
  {
    "id": "dyc-027",
    "department": "Production Planning",
    "months": {
      "jan": 0,
      "feb": 0,
      "mar": 0,
      "apr": 0,
      "may": 0,
      "jun": 11512.189999999999,
      "jul": 9092.24,
      "aug": 13192.6,
      "sep": 6565.12,
      "oct": 9576
    },
    "grandTotal": 49938.15,
    "avgPct": 0.00030827713524228805,
    "avgCost": 4993.8150000000005,
    "items": []
  },
  {
    "id": "dyc-028",
    "department": "Quality All",
    "months": {
      "jan": 535246.2699999999,
      "feb": 479220.2299999999,
      "mar": 191703.12,
      "apr": 377883.71999999986,
      "may": 304647.83999999997,
      "jun": 323198.32999999996,
      "jul": 520174.48999999993,
      "aug": 390198.12000000005,
      "sep": 254435.80000000002,
      "oct": 282617.9
    },
    "grandTotal": 3659325.819999999,
    "avgPct": 0.022589673039704838,
    "avgCost": 365932.5819999999,
    "items": []
  },
  {
    "id": "dyc-029",
    "department": "Recycling Management",
    "months": {
      "jan": 0,
      "feb": 0,
      "mar": 0,
      "apr": 0,
      "may": 0,
      "jun": 1841.89,
      "jul": 0,
      "aug": 874.05,
      "sep": 760,
      "oct": 598.79
    },
    "grandTotal": 4074.73,
    "avgPct": 0.000025154037369942786,
    "avgCost": 407.473,
    "items": []
  },
  {
    "id": "dyc-030",
    "department": "RMG Finishing",
    "months": {
      "jan": 814621.7,
      "feb": 449060.05,
      "mar": 708120.4400000001,
      "apr": 718601.82,
      "may": 1178343.4599999997,
      "jun": 809365.1000000001,
      "jul": 850157.89,
      "aug": 1487305.18,
      "sep": 645644.28,
      "oct": 491153.36999999994
    },
    "grandTotal": 8152373.29,
    "avgPct": 0.05032605900032233,
    "avgCost": 815237.329,
    "items": []
  },
  {
    "id": "dyc-031",
    "department": "RMG Maintenance",
    "months": {
      "jan": 0,
      "feb": 0,
      "mar": 0,
      "apr": 0,
      "may": 0,
      "jun": 1555659.38,
      "jul": 2231110.5900000003,
      "aug": 1729430,
      "sep": 563275.5,
      "oct": 2648906.99
    },
    "grandTotal": 8728382.46,
    "avgPct": 0.05388186667042802,
    "avgCost": 872838.246,
    "items": []
  },
  {
    "id": "dyc-032",
    "department": "Sample",
    "months": {
      "jan": 123525.96999999999,
      "feb": 264739.6,
      "mar": 301842.41000000003,
      "apr": 323093.31000000006,
      "may": 344746.85,
      "jun": 136196.50999999998,
      "jul": 261838.61000000004,
      "aug": 777351.5499999998,
      "sep": 257691.57,
      "oct": 566243.59
    },
    "grandTotal": 3357269.9699999997,
    "avgPct": 0.0207250282316538,
    "avgCost": 335726.997,
    "items": []
  },
  {
    "id": "dyc-033",
    "department": "Sewing",
    "months": {
      "jan": 253460.01,
      "feb": 212882.47000000003,
      "mar": 248040.83999999997,
      "apr": 293222.07,
      "may": 351951.04,
      "jun": 261269.69,
      "jul": 337188.05000000005,
      "aug": 383637.4799999999,
      "sep": 329284.48,
      "oct": 508661.1099999999
    },
    "grandTotal": 3179597.2399999998,
    "avgPct": 0.019628222678883492,
    "avgCost": 317959.724,
    "items": []
  },
  {
    "id": "dyc-034",
    "department": "Vat & Tex",
    "months": {
      "jan": 0,
      "feb": 0,
      "mar": 0,
      "apr": 0,
      "may": 0,
      "jun": 1173.0900000000001,
      "jul": 487,
      "aug": 1430,
      "sep": 1430,
      "oct": 432.5
    },
    "grandTotal": 4952.59,
    "avgPct": 0.00003057322422295586,
    "avgCost": 495.259,
    "items": []
  },
  {
    "id": "dyc-035",
    "department": "Yarn Store",
    "months": {
      "jan": 13270.62,
      "feb": 9623.54,
      "mar": 7630.57,
      "apr": 8075.06,
      "may": 58651.97,
      "jun": 5001.21,
      "jul": 10430.18,
      "aug": 4168.26,
      "sep": 11393.46,
      "oct": 9680.3
    },
    "grandTotal": 137925.17,
    "avgPct": 0.0008514367529715372,
    "avgCost": 13792.517000000002,
    "items": []
  }
];

DEFAULT_YEARLY_GENERAL_COST_RECORDS.forEach(r => {
  if (DEPARTMENT_ITEMS_MAPPING[r.department]) {
    r.items = DEPARTMENT_ITEMS_MAPPING[r.department];
  }
});

export const ALL_YEARLY_GENERAL_COST_ITEMS: string[] = Array.from(
  new Set(Object.values(DEPARTMENT_ITEMS_MAPPING).flat())
).sort();

export const ALL_YEARLY_COST_COMPANIES: string[] = [
  "Pakiza Knit Composite Ltd.",
  "Pakiza Apparels Ltd.",
  "Pakiza Spinning Mills Ltd.",
];

export const ALL_YEARLY_COST_STORES: string[] = [
  "Central Main Store",
  "Dyeing Chemical Store",
  "Yarn Store",
  "Accessories Store",
  "Finish Fabric Store",
  "General Store",
];

function getDefaultCompanyForDept(dept: string): string {
  const d = dept.toLowerCase();
  if (d.includes("dyeing") || d.includes("knitting") || d.includes("yarn") || d.includes("chemical") || d.includes("fabric")) {
    return "Pakiza Knit Composite Ltd.";
  }
  if (d.includes("cutting") || d.includes("sewing") || d.includes("rmg") || d.includes("emb") || d.includes("accessories") || d.includes("sample") || d.includes("printing")) {
    return "Pakiza Apparels Ltd.";
  }
  return "Pakiza Spinning Mills Ltd.";
}

function getDefaultStoreForDept(dept: string): string {
  const d = dept.toLowerCase();
  if (d.includes("chemical") || d.includes("dyeing")) return "Dyeing Chemical Store";
  if (d.includes("yarn") || d.includes("knitting")) return "Yarn Store";
  if (d.includes("accessories") || d.includes("cutting") || d.includes("sewing") || d.includes("emb")) return "Accessories Store";
  if (d.includes("fabric")) return "Finish Fabric Store";
  if (d.includes("general")) return "General Store";
  return "Central Main Store";
}

export function getStoredYearlyCostRecords(): DepartmentYearlyCostRecord[] {
  return DEFAULT_YEARLY_GENERAL_COST_RECORDS.map((r) => ({
    ...r,
    company: r.company || getDefaultCompanyForDept(r.department),
    store: r.store || getDefaultStoreForDept(r.department),
  }));
}
