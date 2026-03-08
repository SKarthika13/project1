import { BusRoute } from '@/types/bus';

const BASE_LAT = 13.0827;
const BASE_LNG = 80.2707;

function generateStops(names: string[], baseLat: number, baseLng: number) {
  return names.map((name, i) => ({
    id: `stop-${i}`,
    name,
    latitude: baseLat + (Math.random() - 0.5) * 0.05 * (i + 1),
    longitude: baseLng + (Math.random() - 0.5) * 0.05 * (i + 1),
    eta: (i + 1) * 8,
    isPassed: false,
  }));
}

const routeDefinitions: { name: string; stops: string[] }[] = [
  { name: 'Anna Statue – Thirumullaivoyal – Koyambedu', stops: ['Anna Statue', 'Thirumullaivoyal', 'Ambattur OT', 'Dunlop', 'Maduravoyal', 'Koyambedu', 'Vadapalani'] },
  { name: 'JJ Nagar – Anna Nagar – Loyola College', stops: ['JJ Nagar Bus Stand', 'Thirumangalam', 'Anna Nagar', 'Loyola College', 'Metha Nagar'] },
  { name: 'Kallikuppam – Ambattur – Kotturpuram', stops: ['Kallikuppam', 'Ambattur', 'Korattur', 'Kilpauk', 'Ega Theatre', 'Teynampet', 'Kotturpuram'] },
  { name: 'GRT School – Saidapet Court', stops: ['GRT School 7th Avenue', 'Saidapet', 'Saidapet Metro', 'Saidapet Court'] },
  { name: 'Redhills – Puzhal – Egmore', stops: ['Redhills', 'Puzhal', 'Kolathur', 'Perambur', 'Otteri', 'Egmore'] },
  { name: 'Madhavaram – Moolakadai – Egmore', stops: ['Madhavaram', 'Moolakadai', 'Vyasarpadi', 'Egmore'] },
  { name: 'Vinayagapuram – Purasaiwakkam', stops: ['Vinayagapuram', 'Villivakkam', 'Ayanavaram', 'Purasaiwakkam'] },
  { name: 'Royapetta – Mandaveli', stops: ['Royapetta', 'Mylapore', 'Mandaveli'] },
  { name: 'American Consulate – Indra Nagar', stops: ['American Consulate', 'TTK Road', 'Mandaveli', 'Indra Nagar'] },
  { name: 'Minjur – Ennore – Vimco Nagar', stops: ['Minjur', 'Ennore', 'Vimco Nagar'] },
  { name: 'Thiruvottiyur – Broadway', stops: ['Thiruvottiyur', 'Kasimedu', 'Royapuram', 'Broadway'] },
  { name: 'Triplicane – Ratna Cafe', stops: ['Triplicane', 'Ice House', 'Ratna Cafe'] },
  { name: 'Light House – MRC Nagar', stops: ['Light House', 'Santhome', 'MRC Nagar'] },
  { name: 'Kancheepuram – Tambaram', stops: ['Kancheepuram', 'Walajabad', 'Oragadam', 'Tambaram'] },
  { name: 'Chengalpet – Vandalur', stops: ['Chengalpet', 'Maraimalai Nagar', 'Vandalur'] },
  { name: 'Kuduvancherry – Tambaram', stops: ['Kuduvancherry', 'Urapakkam', 'Tambaram'] },
  { name: 'Kundrathur – Vels College', stops: ['Kundrathur', 'Pammal', 'Pallavaram', 'Vels College'] },
  { name: 'Asthinapuram – Camp Road', stops: ['Asthinapuram', 'Selaiyur', 'Camp Road'] },
  { name: 'Chrompet – Mahalakshmi Nagar', stops: ['Chrompet', 'MIT Gate', 'Mahalakshmi Nagar'] },
  { name: 'Medavakkam – Pallikaranai', stops: ['Medavakkam', 'Perumbakkam', 'Pallikaranai'] },
  { name: 'Porur – Ramapuram – Guindy', stops: ['Porur', 'Ramapuram', 'Guindy'] },
  { name: 'KK Nagar – Vadapalani', stops: ['KK Nagar', 'Vadapalani'] },
  { name: 'Velacherry – OMR', stops: ['Velacherry', 'Perungudi', 'Thorapakkam', 'OMR'] },
  { name: 'Sathyabama – Bollineni', stops: ['Sathyabama', 'DLF', 'Bollineni'] },
  { name: 'Navalur – SIPCOT', stops: ['Navalur', 'SIPCOT'] },
  { name: 'Chithalapakkam', stops: ['Chithalapakkam', "St. Joseph's College"] },
];

const statuses: BusRoute['status'][] = ['on-time', 'on-time', 'in-transit', 'delayed', 'on-time', 'boarding', 'on-time', 'in-transit'];
const driverNames = ['Rajesh K.', 'Suresh M.', 'Kumar S.', 'Venkat R.', 'Arun P.', 'Prakash T.', 'Dinesh V.', 'Ganesh B.'];

export const busRoutes: BusRoute[] = routeDefinitions.map((def, i) => {
  const statusIdx = i % statuses.length;
  const status = statuses[statusIdx];
  const currentStopIndex = Math.min(Math.floor(Math.random() * def.stops.length), def.stops.length - 1);
  const occupancy = Math.floor(Math.random() * 40) + 10;
  const stops = generateStops(def.stops, BASE_LAT + (i * 0.002), BASE_LNG + (i * 0.002));

  stops.forEach((stop, j) => {
    if (j < currentStopIndex) stop.isPassed = true;
  });

  return {
    id: `route-${i + 1}`,
    routeNumber: `R${String(i + 1).padStart(2, '0')}`,
    name: def.name,
    stops,
    totalCapacity: 50,
    currentOccupancy: occupancy,
    status,
    delayMinutes: status === 'delayed' ? Math.floor(Math.random() * 15) + 5 : 0,
    driverName: driverNames[i % driverNames.length],
    busNumber: `TN ${10 + i} AB ${1000 + i * 37}`,
    currentStopIndex,
    busLocation: {
      latitude: stops[currentStopIndex]?.latitude ?? BASE_LAT,
      longitude: stops[currentStopIndex]?.longitude ?? BASE_LNG,
    },
    speed: status === 'boarding' ? 0 : Math.floor(Math.random() * 30) + 20,
    startTime: '7:00 AM',
    estimatedEndTime: '8:30 AM',
  };
});
