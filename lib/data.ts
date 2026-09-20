export type Student = { name: string; enrollment: string; department: string; year: string };

export const ROOM = { name: 'Classroom A', floor: 'Second floor' };

const DEPT = 'Architecture and Planning';
const YEAR = '5th Year';

export const STUDENTS: Student[] = [
  { name: 'Abhay Kishor', enrollment: '22110001', department: DEPT, year: YEAR },
  { name: 'Abhiudit Sharma', enrollment: '22110003', department: DEPT, year: YEAR },
  { name: 'Arnav Sharma', enrollment: '22110004', department: DEPT, year: YEAR },
  { name: 'Aryan Raj', enrollment: '22110005', department: DEPT, year: YEAR },
  { name: 'Aryan Sharma', enrollment: '22110006', department: DEPT, year: YEAR },
  { name: 'Ashish Jaiswal', enrollment: '22110007', department: DEPT, year: YEAR },
  { name: 'Ashish Nagar', enrollment: '22110008', department: DEPT, year: YEAR },
  { name: 'Ayush Goyal', enrollment: '22110009', department: DEPT, year: YEAR },
  { name: 'Bhavesh Deshmukh', enrollment: '22110010', department: DEPT, year: YEAR },
  { name: 'Bhavya Bhargav', enrollment: '22110011', department: DEPT, year: YEAR },
  { name: 'Chaitanya Rajput', enrollment: '22110012', department: DEPT, year: YEAR },
  { name: 'Likith Kumar', enrollment: '22110013', department: DEPT, year: YEAR },
  { name: 'Devija Chandra', enrollment: '22110014', department: DEPT, year: YEAR },
  { name: 'Damodhar', enrollment: '22110015', department: DEPT, year: YEAR },
  { name: 'Dinesh Jat', enrollment: '22110016', department: DEPT, year: YEAR },
  { name: 'Divyansh Agarwal', enrollment: '22110017', department: DEPT, year: YEAR },
  { name: 'Diya Parmar', enrollment: '22110018', department: DEPT, year: YEAR },
  { name: 'Govind Kumar', enrollment: '22110019', department: DEPT, year: YEAR },
  { name: 'Honey Garg', enrollment: '22110020', department: DEPT, year: YEAR },
  { name: 'Jai Pandey', enrollment: '22110021', department: DEPT, year: YEAR },
  { name: 'Kashish Verma', enrollment: '22110022', department: DEPT, year: YEAR },
  { name: 'Khushi Batra', enrollment: '22110023', department: DEPT, year: YEAR },
  { name: 'Krutiman Sethi', enrollment: '22110024', department: DEPT, year: YEAR },
  { name: 'M Sai Jyotishwar', enrollment: '22110025', department: DEPT, year: YEAR },
  { name: 'Nazneen Tamatgar', enrollment: '22110026', department: DEPT, year: YEAR },
  { name: 'Rohit Rameshwaram', enrollment: '22110027', department: DEPT, year: YEAR },
  { name: 'Reshma', enrollment: '22110028', department: DEPT, year: YEAR },
  { name: 'Rupak Bardhan', enrollment: '22110030', department: DEPT, year: YEAR },
  { name: 'Sahil Dagar', enrollment: '22110031', department: DEPT, year: YEAR },
  { name: 'Sakasham Jain', enrollment: '22110032', department: DEPT, year: YEAR },
  { name: 'Shivam Bhandari', enrollment: '22110033', department: DEPT, year: YEAR },
  { name: 'Shivang Gupta', enrollment: '22110034', department: DEPT, year: YEAR },
  { name: 'Shreya Choudhary', enrollment: '22110035', department: DEPT, year: YEAR },
  { name: 'Shreyash Shrivastava', enrollment: '22110036', department: DEPT, year: YEAR },
  { name: 'Sikandar Ali', enrollment: '22110037', department: DEPT, year: YEAR },
  { name: 'Soham Chatterjee', enrollment: '22110038', department: DEPT, year: YEAR },
  { name: 'Sudharshan Jadhav', enrollment: '22110039', department: DEPT, year: YEAR },
  { name: 'Tripti Thakur', enrollment: '22110040', department: DEPT, year: YEAR },
  { name: 'Utkarsh Mishra', enrollment: '22110041', department: DEPT, year: YEAR },
  { name: 'Yuvraj', enrollment: '22110042', department: DEPT, year: YEAR },
];

/** Table letter → chair numbers (matches classroom plan). */
export const TABLE_CHAIRS: Record<string, number[]> = {
  A: [1, 2, 3],
  B: [4, 5, 6],
  C: [7, 8, 9],
  D: [10, 11, 12],
  E: [13, 14, 15],
  F: [16, 17, 18],
  G: [19, 20, 21],
  H: [22, 23, 24],
  I: [25, 26, 27],
  J: [28, 29, 30],
  K: [31, 32],
  L: [33, 34],
  M: [35, 36],
  N: [37, 38],
  O: [39, 40],
};

/** Five rows × three columns (left · middle · right). */
export const CLASSROOM_GRID: string[][] = [
  ['A', 'F', 'K'],
  ['B', 'G', 'L'],
  ['C', 'H', 'M'],
  ['D', 'I', 'N'],
  ['E', 'J', 'O'],
];

export const ALL_SEATS: string[] = Object.values(TABLE_CHAIRS)
  .flat()
  .sort((a, b) => a - b)
  .map(String);

export const TOTAL_SEATS = ALL_SEATS.length;

export const CHAIR_TABLE: Record<number, string> = Object.fromEntries(
  Object.entries(TABLE_CHAIRS).flatMap(([table, chairs]) => chairs.map((c) => [c, table])),
) as Record<number, string>;

export function seatLabel(seatId: string): string {
  const n = Number(seatId);
  const table = CHAIR_TABLE[n];
  return table ? `Chair ${n} · Table ${table}` : `Chair ${seatId}`;
}

export const ENROLLMENT_RE = /^\d{8}$/;
export const findStudent = (enrollment: string) => STUDENTS.find((s) => s.enrollment === enrollment);
export const initials = (name: string) =>
  name.split(' ').map((p) => p[0]).slice(0, 2).join('').toUpperCase();
