export interface BusStop {
  id: string;
  name: string;
  latitude: number;
  longitude: number;
  eta: number;
  isPassed: boolean;
}

export interface BusRoute {
  id: string;
  routeNumber: string;
  name: string;
  stops: BusStop[];
  totalCapacity: number;
  currentOccupancy: number;
  status: 'on-time' | 'delayed' | 'boarding' | 'in-transit' | 'completed' | 'not-started';
  delayMinutes: number;
  driverName: string;
  busNumber: string;
  currentStopIndex: number;
  busLocation: {
    latitude: number;
    longitude: number;
  };
  speed: number;
  startTime: string;
  estimatedEndTime: string;
}

export interface Notification {
  id: string;
  type: 'reminder' | 'arrival' | 'delay' | 'full' | 'attendance';
  title: string;
  message: string;
  time: string;
  routeId: string;
  read: boolean;
}

export interface AttendanceRecord {
  id: string;
  date: string;
  routeId: string;
  routeName: string;
  stopName: string;
  boardingTime: string;
  status: 'present' | 'absent' | 'late';
}

export interface StudentProfile {
  id: string;
  name: string;
  rollNumber: string;
  department: string;
  year: string;
  selectedRoute: string;
  selectedStop: string;
  attendancePercentage: number;
  totalDays: number;
  presentDays: number;
}
