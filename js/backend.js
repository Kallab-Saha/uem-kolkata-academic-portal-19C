// Data model and browser storage layer extracted from the original portal.
const STORAGE_KEY = 'UEMK_ERP_STATE_V1';

    // Default Initial Dataset
    function getDefaultState() {
      return {
        admin: {
          id: 'Kallab',
          password: '741165',
          name: 'KALLAB SAHA (Chief Administrator)'
        },
        teachers: [
          {
            id: 'Subham',
            password: '741166',
            name: 'Prof. Subham',
            subject: 'Data Structures & Algorithms',
            permissions: {
              attendance: true,
              assignments: true,
              routine: true,
              marks: true,
              materials: true,
              viewStudents: true,
              calendar: true
            }
          },
          {
            id: 'Saikat',
            password: '741167',
            name: 'Prof. Saikat',
            subject: 'Database Management Systems',
            permissions: {
              attendance: true,
              assignments: true,
              routine: true,
              marks: true,
              materials: true,
              viewStudents: true,
              calendar: true
            }
          },
          {
            id: 'Shivam',
            password: '741168',
            name: 'Prof. Shivam',
            subject: 'Operating Systems',
            permissions: {
              attendance: true,
              assignments: true,
              routine: true,
              marks: true,
              materials: true,
              viewStudents: true,
              calendar: true
            }
          }
        ],
        subjects: [
          { code: 'CS501', name: 'Data Structures & Algorithms', maxMarks: 100, passMarks: 40 },
          { code: 'CS502', name: 'Database Management Systems', maxMarks: 100, passMarks: 40 },
          { code: 'CS503', name: 'Operating Systems', maxMarks: 100, passMarks: 40 },
          { code: 'CS504', name: 'Computer Networks', maxMarks: 100, passMarks: 40 }
        ],
        students: [
          {
            id: '12024002034149',
            password: '1234',
            name: 'KALLAB SAHA',
            course: 'B.Tech, C.S.E(I.O.T.)',
            semester: '5',
            section: 'C',
            rollNo: '19',
            email: 'kallab.saha@uem.edu.in',
            phone: '+91 9830011223',
            marks: { CS501: 88, CS502: 84, CS503: 91, CS504: 79 },
            attendance: {
              CS501: { attended: 36, total: 40 },
              CS502: { attended: 34, total: 40 },
              CS503: { attended: 38, total: 40 },
              CS504: { attended: 31, total: 40 }
            }
          },
          {
            id: 'UEM20261002',
            password: 'pass1002',
            name: 'ANANYA SEN',
            course: 'B.Tech, C.S.E(I.O.T.)',
            semester: '5',
            section: 'C',
            rollNo: '04',
            email: 'ananya.sen@uem.edu.in',
            phone: '+91 9830044556',
            marks: { CS501: 92, CS502: 89, CS503: 85, CS504: 90 },
            attendance: {
              CS501: { attended: 39, total: 40 },
              CS502: { attended: 37, total: 40 },
              CS503: { attended: 36, total: 40 },
              CS504: { attended: 38, total: 40 }
            }
          },
          {
            id: 'UEM20261003',
            password: 'pass1003',
            name: 'RAHUL DAS',
            course: 'B.Tech, C.S.E(I.O.T.)',
            semester: '5',
            section: 'C',
            rollNo: '12',
            email: 'rahul.das@uem.edu.in',
            phone: '+91 9830077889',
            marks: { CS501: 35, CS502: 64, CS503: 58, CS504: 61 },
            attendance: {
              CS501: { attended: 26, total: 40 },
              CS502: { attended: 28, total: 40 },
              CS503: { attended: 30, total: 40 },
              CS504: { attended: 27, total: 40 }
            }
          },
          {
            id: 'UEM20261004',
            password: 'pass1004',
            name: 'PRIYA MUKHERJEE',
            course: 'B.Tech, C.S.E(I.O.T.)',
            semester: '5',
            section: 'C',
            rollNo: '22',
            email: 'priya.m@uem.edu.in',
            phone: '+91 9830099112',
            marks: { CS501: 76, CS502: 81, CS503: 74, CS504: 80 },
            attendance: {
              CS501: { attended: 35, total: 40 },
              CS502: { attended: 33, total: 40 },
              CS503: { attended: 34, total: 40 },
              CS504: { attended: 35, total: 40 }
            }
          }
        ],
        applications: [
          {
            appId: 'APP-2026-01',
            name: 'SOUMYAJIT BOSE',
            course: 'B.Tech, C.S.E(I.O.T.)',
            semester: '5',
            section: 'C',
            rollNo: '27',
            email: 'soumyajit.b@uem.edu.in',
            phone: '+91 9831122334',
            submittedAt: '2026-11-25 14:20'
          }
        ],
        routine: {
          Mon: ['CS501 (Subham)', 'CS502 (Saikat)', 'CS503 (Shivam)', 'CS504', 'Break', 'DSA Lab', 'DSA Lab', 'Mentoring'],
          Tue: ['CS502 (Saikat)', 'CS503 (Shivam)', 'CS501 (Subham)', 'CS504', 'Break', 'DBMS Lab', 'DBMS Lab', 'Seminar'],
          Wed: ['CS503 (Shivam)', 'CS501 (Subham)', 'CS504', 'CS502 (Saikat)', 'Break', 'OS Lab', 'OS Lab', 'Sports'],
          Thu: ['CS504', 'CS502 (Saikat)', 'CS501 (Subham)', 'CS503 (Shivam)', 'Break', 'IoT Workshop', 'IoT Workshop', 'Tutorial'],
          Fri: ['CS501 (Subham)', 'CS504', 'CS502 (Saikat)', 'CS503 (Shivam)', 'Break', 'Project Work', 'Project Work', 'Club Activity']
        },
        assignments: [
          {
            id: 'ASG-101',
            title: 'Graph Traversal & Shortest Path Implementation',
            subject: 'Data Structures & Algorithms (CS501)',
            teacher: 'Prof. Subham',
            instructions: 'Implement Dijkstra and BFS in Java/C++ with time complexity report.',
            onlineDeadline: '2026-12-05',
            classroomLink: 'https://classroom.google.com',
            offlineDeadline: '2026-12-08',
            offlineVenue: 'Dept. of CSE Staff Room (3rd Floor, Desk 4)'
          },
          {
            id: 'ASG-102',
            title: 'Normalization & SQL Joins Practical File',
            subject: 'Database Management Systems (CS502)',
            teacher: 'Prof. Saikat',
            instructions: 'Submit ER Diagram and normalized schema up to BCNF.',
            onlineDeadline: '2026-12-07',
            classroomLink: 'https://classroom.google.com',
            offlineDeadline: '2026-12-10',
            offlineVenue: 'DBMS Lab - Room B-204'
          }
        ],
        materials: [
          {
            id: 'MAT-01',
            title: 'Unit 3: Trees, AVL & B-Trees Lecture Notes',
            subject: 'Data Structures & Algorithms',
            uploadedBy: 'Prof. Subham',
            type: 'PDF Document',
            link: 'https://uem.edu.in/notes/dsa-unit3'
          },
          {
            id: 'MAT-02',
            title: 'Transaction Management & Concurrency Control',
            subject: 'Database Management Systems',
            uploadedBy: 'Prof. Saikat',
            type: 'Lecture Slides',
            link: 'https://uem.edu.in/notes/dbms-concurrency'
          }
        ],
        academicCalendar: [
          {
            id: 'CAL-01',
            event: 'Mid-Semester Internal Examinations',
            dates: 'December 14 – December 19, 2026',
            updatedBy: 'Chief Administrator'
          },
          {
            id: 'CAL-02',
            event: 'Practical & Viva-Voce Week',
            dates: 'January 04 – January 09, 2027',
            updatedBy: 'Chief Administrator'
          },
          {
            id: 'CAL-03',
            event: 'End-Semester Theory Examinations',
            dates: 'January 18 – January 30, 2027',
            updatedBy: 'Chief Administrator'
          },
          {
            id: 'CAL-04',
            event: 'Semester Result Publication',
            dates: 'February 15, 2027',
            updatedBy: 'Chief Administrator'
          }
        ]
      };
    }

    // Load or Initialize State
    function loadState() {
      try {
        const raw = localStorage.getItem(STORAGE_KEY);
        if (raw) {
          const parsed = JSON.parse(raw);
          if (!parsed.academicCalendar) {
            parsed.academicCalendar = getDefaultState().academicCalendar;
          }
          // Ensure calendar permission exists for legacy teacher objects
          if (Array.isArray(parsed.teachers)) {
            parsed.teachers.forEach(t => {
              if (t.permissions && typeof t.permissions.calendar === 'undefined') {
                t.permissions.calendar = true;
              }
            });
          }
          return parsed;
        }
      } catch (e) {
        console.error('Failed to load state:', e);
      }
      const def = getDefaultState();
      localStorage.setItem(STORAGE_KEY, JSON.stringify(def));
      return def;
    }

    function saveState() {
      localStorage.setItem(STORAGE_KEY, JSON.stringify(appState));
    }
