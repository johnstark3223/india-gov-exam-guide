// Sample data only: fares, speeds and people are made up for the trip planner.
// Replace with live transport data when a source is connected.

export type City = { name: string; state: string; lat: number; lng: number };

const c = (name: string, state: string, lat: number, lng: number): City => ({ name, state, lat, lng });

export const CITIES: City[] = [
  c("Agra", "Uttar Pradesh", 27.18, 78.01),
  c("Ahmedabad", "Gujarat", 23.02, 72.57),
  c("Ajmer", "Rajasthan", 26.45, 74.64),
  c("Alwar", "Rajasthan", 27.55, 76.63),
  c("Amritsar", "Punjab", 31.63, 74.87),
  c("Bengaluru", "Karnataka", 12.97, 77.59),
  c("Bhagalpur", "Bihar", 25.24, 86.97),
  c("Bhopal", "Madhya Pradesh", 23.26, 77.41),
  c("Bhubaneswar", "Odisha", 20.3, 85.82),
  c("Bikaner", "Rajasthan", 28.02, 73.31),
  c("Chandigarh", "Chandigarh", 30.73, 76.78),
  c("Chennai", "Tamil Nadu", 13.08, 80.27),
  c("Dehradun", "Uttarakhand", 30.32, 78.03),
  c("Delhi", "Delhi", 28.61, 77.21),
  c("Gaya", "Bihar", 24.79, 85.0),
  c("Gorakhpur", "Uttar Pradesh", 26.76, 83.37),
  c("Gurugram", "Haryana", 28.46, 77.03),
  c("Guwahati", "Assam", 26.14, 91.74),
  c("Gwalior", "Madhya Pradesh", 26.22, 78.18),
  c("Hisar", "Haryana", 29.15, 75.72),
  c("Hyderabad", "Telangana", 17.39, 78.49),
  c("Indore", "Madhya Pradesh", 22.72, 75.86),
  c("Jabalpur", "Madhya Pradesh", 23.18, 79.99),
  c("Jaipur", "Rajasthan", 26.91, 75.79),
  c("Jammu", "Jammu and Kashmir", 32.73, 74.86),
  c("Jodhpur", "Rajasthan", 26.24, 73.02),
  c("Kanpur", "Uttar Pradesh", 26.45, 80.33),
  c("Karnal", "Haryana", 29.69, 76.99),
  c("Kochi", "Kerala", 9.93, 76.27),
  c("Kolkata", "West Bengal", 22.57, 88.36),
  c("Kota", "Rajasthan", 25.18, 75.83),
  c("Lucknow", "Uttar Pradesh", 26.85, 80.95),
  c("Ludhiana", "Punjab", 30.9, 75.86),
  c("Meerut", "Uttar Pradesh", 28.98, 77.71),
  c("Mumbai", "Maharashtra", 19.08, 72.88),
  c("Muzaffarpur", "Bihar", 26.12, 85.39),
  c("Nagpur", "Maharashtra", 21.15, 79.09),
  c("Nashik", "Maharashtra", 20.0, 73.79),
  c("Patna", "Bihar", 25.59, 85.14),
  c("Prayagraj", "Uttar Pradesh", 25.44, 81.85),
  c("Pune", "Maharashtra", 18.52, 73.86),
  c("Raipur", "Chhattisgarh", 21.25, 81.63),
  c("Rajkot", "Gujarat", 22.3, 70.8),
  c("Ranchi", "Jharkhand", 23.34, 85.31),
  c("Rohtak", "Haryana", 28.9, 76.61),
  c("Shimla", "Himachal Pradesh", 31.1, 77.17),
  c("Sikar", "Rajasthan", 27.61, 75.14),
  c("Surat", "Gujarat", 21.17, 72.83),
  c("Thiruvananthapuram", "Kerala", 8.52, 76.94),
  c("Udaipur", "Rajasthan", 24.58, 73.71),
  c("Vadodara", "Gujarat", 22.31, 73.18),
  c("Varanasi", "Uttar Pradesh", 25.32, 82.97),
];

export function findCity(name: string): City | undefined {
  return CITIES.find((x) => x.name === name);
}

/** Vehicles we can arrange, most comfortable first. Fares are per km, one way. */
export const VEHICLES = [
  { id: "car", label: "Car", perKm: 12, minFare: 600, speed: 50, maxKm: Infinity },
  { id: "bike", label: "Bike", perKm: 4, minFare: 150, speed: 40, maxKm: 80 },
  { id: "bus", label: "Bus", perKm: 2, minFare: 80, speed: 35, maxKm: Infinity },
] as const;

export type Mode = {
  mode: string;
  kind: "Govt" | "Private";
  perKm: number;
  minFare: number;
  /** Average speed in km per hour, stops included. */
  speed: number;
};

export const LOCAL_MODES: Mode[] = [
  { mode: "Bike taxi (Rapido, Ola, Uber)", kind: "Private", perKm: 8, minFare: 30, speed: 25 },
  { mode: "Auto rickshaw", kind: "Private", perKm: 15, minFare: 40, speed: 22 },
  { mode: "City bus", kind: "Govt", perKm: 2, minFare: 10, speed: 15 },
];

export const INTERCITY_MODES: Mode[] = [
  { mode: "Train, sleeper class", kind: "Govt", perKm: 0.6, minFare: 100, speed: 55 },
  { mode: "Train, AC 3 tier", kind: "Govt", perKm: 1.5, minFare: 300, speed: 55 },
  { mode: "State roadways bus", kind: "Govt", perKm: 1.2, minFare: 30, speed: 42 },
  { mode: "Private AC bus", kind: "Private", perKm: 2, minFare: 100, speed: 48 },
];

export const STAYS = [
  { type: "Dharamshala or hostel bed", price: "₹200 to ₹400 a night", note: "Cheapest. Book early in exam season." },
  { type: "Budget lodge, non-AC room", price: "₹600 to ₹900 a night", note: "Private room near the station or centre." },
  { type: "Hotel, AC room", price: "₹1,200 to ₹2,000 a night", note: "Quiet room for a good night's sleep." },
];

export type Partner = { name: string; from: string; vehicle: string; seats: number; share: number; phone: string };

/** Sample people going to the same exam city. */
export function samplePartners(pickupCity: string, km: number): Partner[] {
  const share = (perKm: number) => Math.max(50, Math.round((km * perKm) / 10) * 10);
  return [
    { name: "Rahul S.", from: pickupCity, vehicle: "Car, sharing fuel", seats: 2, share: share(3), phone: "98XXX XXX12" },
    { name: "Pooja M.", from: pickupCity, vehicle: "Going by train, wants company", seats: 1, share: share(0.6), phone: "97XXX XXX48" },
    { name: "Imran K.", from: pickupCity, vehicle: "Bike, one pillion seat", seats: 1, share: share(1.5), phone: "96XXX XXX05" },
  ];
}
