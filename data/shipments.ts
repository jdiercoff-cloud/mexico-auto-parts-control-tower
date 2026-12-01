export type ShipmentStatus =
  | "In Transit"
  | "At Border"
  | "Delayed"
  | "Delivered";

export type RiskLevel = "Low" | "Medium" | "High";

export interface Shipment {
  id: string;
  partNumber: string;
  partName: string;
  supplier: string;
  origin: string;
  destination: string;
  crossing: string;
  eta: string;
  status: ShipmentStatus;
  risk: RiskLevel;
}

export const shipments: Shipment[] = [
  {
    id: "SHP-2401",
    partNumber: "BRK-2041",
    partName: "Brake rotor kit",
    supplier: "Aceros del Bajío",
    origin: "León, Gto.",
    destination: "Detroit, MI",
    crossing: "Laredo, TX",
    eta: "2026-12-03",
    status: "In Transit",
    risk: "Low",
  },
  {
    id: "SHP-2402",
    partNumber: "HAR-7782",
    partName: "Wiring harness",
    supplier: "Arneses de Córdoba",
    origin: "Córdoba, Ver.",
    destination: "Toledo, OH",
    crossing: "Eagle Pass, TX",
    eta: "2026-12-04",
    status: "At Border",
    risk: "Medium",
  },
  {
    id: "SHP-2403",
    partNumber: "ENG-3310",
    partName: "Engine mount",
    supplier: "Fundiciones de Silao",
    origin: "Silao, Gto.",
    destination: "Louisville, KY",
    crossing: "Laredo, TX",
    eta: "2026-12-02",
    status: "Delayed",
    risk: "High",
  },
  {
    id: "SHP-2404",
    partNumber: "SUS-1194",
    partName: "Suspension control arm",
    supplier: "Metalform Saltillo",
    origin: "Saltillo, Coah.",
    destination: "Nashville, TN",
    crossing: "El Paso, TX",
    eta: "2026-12-05",
    status: "In Transit",
    risk: "Low",
  },
  {
    id: "SHP-2405",
    partNumber: "SEN-4408",
    partName: "Sensor housing",
    supplier: "Plásticos del Centro",
    origin: "Querétaro, Qro.",
    destination: "Austin, TX",
    crossing: "Laredo, TX",
    eta: "2026-12-03",
    status: "At Border",
    risk: "Low",
  },
  {
    id: "SHP-2406",
    partNumber: "TRA-9056",
    partName: "Transmission gear set",
    supplier: "Transmisiones de Guanajuato",
    origin: "Guanajuato, Gto.",
    destination: "Kansas City, MO",
    crossing: "Laredo, TX",
    eta: "2026-12-06",
    status: "In Transit",
    risk: "Medium",
  },
  {
    id: "SHP-2407",
    partNumber: "WHE-6621",
    partName: "Aluminum wheel",
    supplier: "Ruedas de Monterrey",
    origin: "Monterrey, N.L.",
    destination: "Denver, CO",
    crossing: "El Paso, TX",
    eta: "2026-12-07",
    status: "In Transit",
    risk: "Low",
  },
  {
    id: "SHP-2408",
    partNumber: "RAD-2275",
    partName: "Radiator assembly",
    supplier: "Termoflux Puebla",
    origin: "Puebla, Pue.",
    destination: "Chicago, IL",
    crossing: "Laredo, TX",
    eta: "2026-12-08",
    status: "Delayed",
    risk: "High",
  },
  {
    id: "SHP-2409",
    partNumber: "DOR-5503",
    partName: "Door panel",
    supplier: "Interiores de Tijuana",
    origin: "Tijuana, B.C.",
    destination: "Los Angeles, CA",
    crossing: "Otay Mesa, CA",
    eta: "2026-12-02",
    status: "Delivered",
    risk: "Low",
  },
  {
    id: "SHP-2410",
    partNumber: "BRG-8834",
    partName: "Bearing kit",
    supplier: "Precisión San Luis",
    origin: "San Luis Potosí, S.L.P.",
    destination: "Columbus, OH",
    crossing: "Eagle Pass, TX",
    eta: "2026-12-05",
    status: "In Transit",
    risk: "Medium",
  },
  {
    id: "SHP-2411",
    partNumber: "ALU-7719",
    partName: "Extruded aluminum rail",
    supplier: "Aluminios del Norte",
    origin: "Chihuahua, Chih.",
    destination: "Phoenix, AZ",
    crossing: "Nogales, AZ",
    eta: "2026-12-06",
    status: "At Border",
    risk: "Medium",
  },
  {
    id: "SHP-2412",
    partNumber: "CLT-1198",
    partName: "Clutch kit",
    supplier: "Embragues León",
    origin: "León, Gto.",
    destination: "Indianapolis, IN",
    crossing: "Laredo, TX",
    eta: "2026-12-09",
    status: "Delayed",
    risk: "High",
  },
];

export interface DashboardSummary {
  total: number;
  inTransit: number;
  atBorder: number;
  delayed: number;
  highRisk: number;
}

export function getDashboardSummary(items: Shipment[]): DashboardSummary {
  return {
    total: items.length,
    inTransit: items.filter((item) => item.status === "In Transit").length,
    atBorder: items.filter((item) => item.status === "At Border").length,
    delayed: items.filter((item) => item.status === "Delayed").length,
    highRisk: items.filter((item) => item.risk === "High").length,
  };
}
