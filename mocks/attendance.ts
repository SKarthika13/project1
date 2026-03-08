import { AttendanceRecord, StudentProfile } from '@/types/bus';

export const studentProfile: StudentProfile = {
  id: 'student-1',
  name: 'Arjun Krishnan',
  rollNumber: 'CS2024-0142',
  department: 'Computer Science',
  year: '3rd Year',
  selectedRoute: 'route-23',
  selectedStop: 'Perungudi',
  attendancePercentage: 92,
  totalDays: 120,
  presentDays: 110,
};

export const attendanceRecords: AttendanceRecord[] = [
  { id: 'a1', date: '2026-02-21', routeId: 'route-23', routeName: 'Velacherry – OMR', stopName: 'Perungudi', boardingTime: '7:22 AM', status: 'present' },
  { id: 'a2', date: '2026-02-20', routeId: 'route-23', routeName: 'Velacherry – OMR', stopName: 'Perungudi', boardingTime: '7:18 AM', status: 'present' },
  { id: 'a3', date: '2026-02-19', routeId: 'route-23', routeName: 'Velacherry – OMR', stopName: 'Perungudi', boardingTime: '7:35 AM', status: 'late' },
  { id: 'a4', date: '2026-02-18', routeId: 'route-23', routeName: 'Velacherry – OMR', stopName: 'Perungudi', boardingTime: '7:20 AM', status: 'present' },
  { id: 'a5', date: '2026-02-17', routeId: 'route-23', routeName: 'Velacherry – OMR', stopName: 'Perungudi', boardingTime: '-', status: 'absent' },
  { id: 'a6', date: '2026-02-16', routeId: 'route-23', routeName: 'Velacherry – OMR', stopName: 'Perungudi', boardingTime: '7:21 AM', status: 'present' },
  { id: 'a7', date: '2026-02-15', routeId: 'route-23', routeName: 'Velacherry – OMR', stopName: 'Perungudi', boardingTime: '7:19 AM', status: 'present' },
  { id: 'a8', date: '2026-02-14', routeId: 'route-23', routeName: 'Velacherry – OMR', stopName: 'Perungudi', boardingTime: '7:25 AM', status: 'present' },
  { id: 'a9', date: '2026-02-13', routeId: 'route-23', routeName: 'Velacherry – OMR', stopName: 'Perungudi', boardingTime: '7:22 AM', status: 'present' },
  { id: 'a10', date: '2026-02-12', routeId: 'route-23', routeName: 'Velacherry – OMR', stopName: 'Perungudi', boardingTime: '7:30 AM', status: 'late' },
];
