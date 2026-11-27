export interface StateSolarMeta {
  state: string;
  defaultTariffInr: number;
  peakSunHours: number;
  discoms: string[];
  majorCities: string[];
}

export const INDIAN_STATES: StateSolarMeta[] = [
  {
    state: 'Maharashtra',
    defaultTariffInr: 8.5,
    peakSunHours: 4.8,
    discoms: ['MSEDCL (Mahavitaran)', 'Tata Power', 'Adani Electricity', 'BEST'],
    majorCities: ['Pune', 'Mumbai', 'Nagpur', 'Nashik', 'Thane'],
  },
  {
    state: 'Gujarat',
    defaultTariffInr: 5.8,
    peakSunHours: 5.1,
    discoms: ['UGVCL', 'MGVCL', 'DGVCL', 'PGVCL', 'Torrent Power'],
    majorCities: ['Ahmedabad', 'Surat', 'Vadodara', 'Rajkot'],
  },
  {
    state: 'Karnataka',
    defaultTariffInr: 7.5,
    peakSunHours: 4.7,
    discoms: ['BESCOM', 'MESCOM', 'HESCOM', 'GESCOM', 'CESC Mysore'],
    majorCities: ['Bengaluru', 'Mysuru', 'Mangaluru', 'Hubballi'],
  },
  {
    state: 'Delhi',
    defaultTariffInr: 7.0,
    peakSunHours: 4.6,
    discoms: ['BSES Rajdhani', 'BSES Yamuna', 'Tata Power-DDL', 'NDMC'],
    majorCities: ['New Delhi', 'Dwarka', 'Rohini', 'South Delhi'],
  },
  {
    state: 'Tamil Nadu',
    defaultTariffInr: 6.5,
    peakSunHours: 4.8,
    discoms: ['TANGEDCO (TNPDCL)'],
    majorCities: ['Chennai', 'Coimbatore', 'Madurai', 'Tiruchirappalli'],
  },
  {
    state: 'Rajasthan',
    defaultTariffInr: 7.8,
    peakSunHours: 5.2,
    discoms: ['JVVNL (Jaipur Discom)', 'AVVNL (Ajmer)', 'JdVVNL (Jodhpur)'],
    majorCities: ['Jaipur', 'Jodhpur', 'Udaipur', 'Kota'],
  },
  {
    state: 'Uttar Pradesh',
    defaultTariffInr: 6.8,
    peakSunHours: 4.5,
    discoms: ['PVVNL', 'MVVNL', 'DVVNL', 'PuVVNL', 'NPCL (Noida)'],
    majorCities: ['Lucknow', 'Noida', 'Kanpur', 'Varanasi', 'Agra'],
  },
  {
    state: 'Telangana',
    defaultTariffInr: 7.4,
    peakSunHours: 4.8,
    discoms: ['TGSPDCL', 'TGNPDCL'],
    majorCities: ['Hyderabad', 'Warangal', 'Nizamabad'],
  },
  {
    state: 'Madhya Pradesh',
    defaultTariffInr: 6.9,
    peakSunHours: 4.9,
    discoms: ['MPMKVVCL', 'MPPKVVCL', 'MPWZ'],
    majorCities: ['Indore', 'Bhopal', 'Jabalpur', 'Gwalior'],
  },
  {
    state: 'Kerala',
    defaultTariffInr: 7.2,
    peakSunHours: 4.4,
    discoms: ['KSEBL'],
    majorCities: ['Kochi', 'Thiruvananthapuram', 'Kozhikode'],
  },
  {
    state: 'Punjab',
    defaultTariffInr: 6.7,
    peakSunHours: 4.6,
    discoms: ['PSPCL'],
    majorCities: ['Chandigarh', 'Ludhiana', 'Amritsar', 'Jalandhar'],
  },
  {
    state: 'Haryana',
    defaultTariffInr: 6.9,
    peakSunHours: 4.6,
    discoms: ['UHBVN', 'DHBVN'],
    majorCities: ['Gurugram', 'Faridabad', 'Panipat', 'Karnal'],
  },
  {
    state: 'West Bengal',
    defaultTariffInr: 7.6,
    peakSunHours: 4.3,
    discoms: ['WBSEDCL', 'CESC Kolkata'],
    majorCities: ['Kolkata', 'Siliguri', 'Durgapur'],
  },
  {
    state: 'Andhra Pradesh',
    defaultTariffInr: 6.9,
    peakSunHours: 4.9,
    discoms: ['APSPDCL', 'APEPDCL', 'APCPDCL'],
    majorCities: ['Visakhapatnam', 'Vijayawada', 'Tirupati'],
  },
  {
    state: 'Bihar',
    defaultTariffInr: 7.1,
    peakSunHours: 4.4,
    discoms: ['NBPDCL', 'SBPDCL'],
    majorCities: ['Patna', 'Gaya', 'Muzaffarpur'],
  },
];

export function getStateMeta(stateName: string): StateSolarMeta {
  return (
    INDIAN_STATES.find((s) => s.state.toLowerCase() === stateName.toLowerCase()) ||
    INDIAN_STATES[0]
  );
}
