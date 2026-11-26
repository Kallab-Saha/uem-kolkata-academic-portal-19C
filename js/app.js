// Front-end application logic extracted from the original portal.
let appState = loadState();
    let currentUser = null; // { role: 'Admin' | 'Teacher' | 'Student', id: string }
    let activeSubKey = null;
    let expandedModules = {};
    let currentCaptcha = '';

    // Utility: Escape HTML safely for input values
    function escHtml(str) {
      if (str === null || str === undefined) return '';
      return String(str)
        .replace(/&/g, '&amp;')
        .replace(/</g, '&lt;')
        .replace(/>/g, '&gt;')
        .replace(/"/g, '&quot;')
        .replace(/'/g, '&#39;');
    }

    // Utility: Toast Notification
    function showToast(message, type = 'info') {
      const container = document.getElementById('toast-container');
      const el = document.createElement('div');
      let colors = 'bg-[#003366] text-white border-[#002244]';
      if (type === 'success') colors = 'bg-[#1b4d2e] text-white border-[#123820]';
      if (type === 'error') colors = 'bg-[#8b1a1a] text-white border-[#631010]';
      el.className = `px-3.5 py-2 border shadow text-[12px] font-semibold ${colors}`;
      el.textContent = message;
      container.appendChild(el);
      setTimeout(() => {
        el.remove();
      }, 3600);
    }

    // Live Clock
    function updateClock() {
      const now = new Date();
      const el = document.getElementById('live-clock');
      if (el) {
        el.textContent = now.toLocaleString('en-IN', {
          weekday: 'short',
          day: '2-digit',
          month: 'short',
          year: 'numeric',
          hour: '2-digit',
          minute: '2-digit',
          second: '2-digit'
        });
      }
    }

    // Captcha Generator
    function generateCaptcha() {
      const chars = 'ABCDEFGHJKLMNPQRSTUVWXYZ23456789';
      let code = '';
      for (let i = 0; i < 4; i++) {
        code += chars.charAt(Math.floor(Math.random() * chars.length));
      }
      currentCaptcha = code;
      const disp = document.getElementById('captcha-display');
      if (disp) disp.textContent = code;
    }

    // Public Tab Switching
    function switchPublicTab(tab) {
      const overview = document.getElementById('public-tab-overview');
      const apply = document.getElementById('public-tab-apply');
      const btnOv = document.getElementById('tab-btn-overview');
      const btnAp = document.getElementById('tab-btn-apply');

      overview.classList.add('hidden');
      apply.classList.add('hidden');

      btnOv.className = 'w-full text-left px-3.5 py-2.5 text-[12px] font-bold bg-[#f4f6f8] text-[#003366] hover:bg-[#e6ebf0] cursor-pointer';
      btnAp.className = 'w-full text-left px-3.5 py-2.5 text-[12px] font-bold bg-[#f4f6f8] text-[#003366] hover:bg-[#e6ebf0] cursor-pointer';

      if (tab === 'overview') {
        overview.classList.remove('hidden');
        btnOv.className = 'w-full text-left px-3.5 py-2.5 text-[12px] font-bold bg-[#003366] text-white cursor-pointer';
      } else if (tab === 'apply') {
        apply.classList.remove('hidden');
        btnAp.className = 'w-full text-left px-3.5 py-2.5 text-[12px] font-bold bg-[#003366] text-white cursor-pointer';
      }
    }

    // Public Student ID Application Submission
    function submitStudentApplication(e) {
      e.preventDefault();
      const name = document.getElementById('app-name').value.trim().toUpperCase();
      const course = document.getElementById('app-course').value;
      const semester = document.getElementById('app-sem').value;
      const section = document.getElementById('app-sec').value.trim().toUpperCase();
      const rollNo = document.getElementById('app-roll').value.trim();
      const email = document.getElementById('app-email').value.trim();
      const phone = document.getElementById('app-phone').value.trim();

      if (!name || !rollNo || !email || !phone) {
        showToast('Please fill all required fields.', 'error');
        return;
      }

      const appId = 'APP-' + new Date().getFullYear() + '-' + String(appState.applications.length + 1).padStart(2, '0');
      appState.applications.unshift({
        appId,
        name,
        course,
        semester,
        section,
        rollNo,
        email,
        phone,
        submittedAt: new Date().toLocaleString('en-IN')
      });
      saveState();

      document.getElementById('student-application-form').reset();
      showToast(`Application ${appId} submitted to Administrator for approval.`, 'success');
      switchPublicTab('overview');
    }

    // Admin Gate Modal Controls
    function openAdminGateModal() {
      document.getElementById('gate-admin-id').value = '';
      document.getElementById('gate-admin-pass').value = '';
      document.getElementById('admin-gate-modal').classList.remove('hidden');
    }

    function closeAdminGateModal() {
      document.getElementById('admin-gate-modal').classList.add('hidden');
    }

    function verifyAdminModalLogin(e) {
      e.preventDefault();
      const uid = document.getElementById('gate-admin-id').value.trim();
      const pwd = document.getElementById('gate-admin-pass').value;

      if (uid === appState.admin.id && pwd === appState.admin.password) {
        closeAdminGateModal();
        currentUser = { role: 'Admin', id: appState.admin.id };
        activeSubKey = 'admin_apps';
        enterPortalShell();
        showToast('Admin verified. Opened Admin ID & Application Generator.', 'success');
      } else {
        showToast('Invalid Administrator credentials.', 'error');
      }
    }

    // Forgot Password Modal
    function openForgotModal() {
      document.getElementById('forgot-modal').classList.remove('hidden');
    }

    function closeForgotModal() {
      document.getElementById('forgot-modal').classList.add('hidden');
    }

    // Main Portal Login Handler
    function handleLogin(e) {
      e.preventDefault();
      const uid = document.getElementById('login-id').value.trim();
      const pwd = document.getElementById('login-pass').value;
      const captcha = document.getElementById('captcha-input').value.trim().toUpperCase();
      const role = document.getElementById('login-role').value;

      if (captcha !== currentCaptcha) {
        showToast('Invalid Verification Code. Please try again.', 'error');
        generateCaptcha();
        document.getElementById('captcha-input').value = '';
        return;
      }

      if (role === 'Admin') {
        if (uid === appState.admin.id && pwd === appState.admin.password) {
          currentUser = { role: 'Admin', id: appState.admin.id };
          activeSubKey = 'admin_apps';
          enterPortalShell();
          showToast('Logged in as University Administrator.', 'success');
          return;
        }
      } else if (role === 'Teacher') {
        const teacher = appState.teachers.find(t => t.id === uid && t.password === pwd);
        if (teacher) {
          currentUser = { role: 'Teacher', id: teacher.id };
          activeSubKey = 't_profile';
          enterPortalShell();
          showToast(`Logged in as ${teacher.name}.`, 'success');
          return;
        }
      } else if (role === 'Student') {
        const student = appState.students.find(s => s.id === uid && s.password === pwd);
        if (student) {
          currentUser = { role: 'Student', id: student.id };
          activeSubKey = 's_profile';
          enterPortalShell();
          showToast(`Logged in as ${student.name}.`, 'success');
          return;
        }
      }

      showToast(`Authentication failed for ${role}. Check User ID and Password.`, 'error');
      generateCaptcha();
      document.getElementById('captcha-input').value = '';
    }

    // Logout
    function logoutUser() {
      currentUser = null;
      activeSubKey = null;
      document.getElementById('portal-shell-view').classList.add('hidden');
      document.getElementById('public-portal-view').classList.remove('hidden');
      document.getElementById('login-form').reset();
      generateCaptcha();
      switchPublicTab('overview');
      showToast('You have securely logged out.', 'info');
    }

    // Reset Default Data
    function resetDemoData() {
      localStorage.removeItem(STORAGE_KEY);
      appState = getDefaultState();
      saveState();
      if (currentUser) {
        logoutUser();
      }
      showToast('All portal records reset to default state.', 'info');
    }

    // Enter Authenticated Shell
    function enterPortalShell() {
      document.getElementById('public-portal-view').classList.add('hidden');
      document.getElementById('portal-shell-view').classList.remove('hidden');

      let displayName = '';
      if (currentUser.role === 'Admin') {
        displayName = appState.admin.name;
      } else if (currentUser.role === 'Teacher') {
        const t = appState.teachers.find(x => x.id === currentUser.id);
        displayName = t ? `${t.name} (${t.id})` : currentUser.id;
      } else if (currentUser.role === 'Student') {
        const s = appState.students.find(x => x.id === currentUser.id);
        displayName = s ? `${s.name} (ID: ${s.id})` : currentUser.id;
      }

      document.getElementById('welcome-banner-text').textContent = `Welcome ${displayName} — University Academic Portal`;
      document.getElementById('role-badge').textContent = currentUser.role;

      const menu = buildRoleMenu();
      expandedModules = {};
      menu.forEach((_, idx) => {
        expandedModules[idx] = true;
      });

      renderSidebarMenu();
      renderWorkspace();
    }

    // Build Role-Specific Navigation Menu
    function buildRoleMenu() {
      if (!currentUser) return [];

      if (currentUser.role === 'Admin') {
        return [
          {
            title: '1. Student & ID Management',
            subs: [
              { key: 'admin_apps', label: `1A. Pending Student Applications (${appState.applications.length})` },
              { key: 'admin_students', label: '1B. Student Directory & Credentials' },
              { key: 'admin_add_student', label: '1C. Add New Student Directly' }
            ]
          },
          {
            title: '2. Faculty & Permissions',
            subs: [
              { key: 'admin_teachers', label: '2A. Teacher Directory & Permissions' },
              { key: 'admin_add_teacher', label: '2B. Add New Teacher' }
            ]
          },
          {
            title: '3. Examination & Marks',
            subs: [
              { key: 'admin_marks', label: '3A. Marks Entry & Evaluation Grid' },
              { key: 'admin_subjects', label: '3B. Manage Subjects' }
            ]
          },
          {
            title: '4. Attendance Management',
            subs: [
              { key: 'admin_att_table', label: '4A. Attendance Register' },
              { key: 'admin_att_defaulters', label: '4B. Low Attendance Report (<75%)' }
            ]
          },
          {
            title: '5. Routine, Assignments & Academic Calendar',
            subs: [
              { key: 'admin_routine', label: '5A. Weekly Class Routine' },
              { key: 'admin_assignments', label: '5B. Assignments & Study Materials' },
              { key: 'admin_calendar', label: '5C. Academic Calendar (Add / Edit)' }
            ]
          }
        ];
      }

      if (currentUser.role === 'Teacher') {
        const teacher = appState.teachers.find(t => t.id === currentUser.id);
        const p = teacher ? teacher.permissions : {};
        const menu = [];

        if (p.viewStudents) {
          menu.push({
            title: '1. Student Directory',
            subs: [{ key: 't_students', label: '1A. View Enrolled Students' }]
          });
        }

        const attMarksSubs = [];
        if (p.attendance) attMarksSubs.push({ key: 't_attendance', label: '2A. Update Attendance Register' });
        if (p.marks) attMarksSubs.push({ key: 't_marks', label: '2B. Update Examination Marks' });
        if (attMarksSubs.length > 0) {
          menu.push({
            title: '2. Attendance & Marks',
            subs: attMarksSubs
          });
        }

        if (p.assignments) {
          menu.push({
            title: '3. Assignment Portal',
            subs: [
              { key: 't_asg_create', label: '3A. Send New Assignment' },
              { key: 't_asg_list', label: '3B. Posted Assignments List' }
            ]
          });
        }

        const calAndMatSubs = [];
        if (p.routine) calAndMatSubs.push({ key: 't_routine', label: '4A. Update Class Routine' });
        if (p.materials) calAndMatSubs.push({ key: 't_materials', label: '4B. Share Study Materials' });
        if (p.calendar !== false) {
          calAndMatSubs.push({ key: 't_calendar', label: '4C. Update Academic Calendar' });
        }
        menu.push({
          title: '4. Routine, Materials & Academic Calendar',
          subs: calAndMatSubs
        });

        menu.push({
          title: '5. Faculty Profile',
          subs: [{ key: 't_profile', label: '5A. My Profile & Permissions' }]
        });

        return menu;
      }

      if (currentUser.role === 'Student') {
        return [
          {
            title: '1. My Profile & Security',
            subs: [{ key: 's_profile', label: '1A. Student Profile & Password' }]
          },
          {
            title: '2. Academics & Schedule',
            subs: [
              { key: 's_routine', label: '2A. Weekly Class Routine' },
              { key: 's_calendar', label: '2B. Academic Calendar (Read-Only)' },
              { key: 's_assignments', label: '2C. Assignments & Study Materials' }
            ]
          },
          {
            title: '3. Attendance & Examinations',
            subs: [
              { key: 's_attendance', label: '3A. Subject-Wise Attendance Report' },
              { key: 's_marks', label: '3B. Semester Marks & Result Sheet' },
              { key: 's_admit', label: '3C. Provisional Admit Card' }
            ]
          }
        ];
      }

      return [];
    }

    function toggleModuleExpand(idx) {
      expandedModules[idx] = !expandedModules[idx];
      renderSidebarMenu();
    }

    function selectSubItem(key) {
      activeSubKey = key;
      renderSidebarMenu();
      renderWorkspace();
    }

    function renderSidebarMenu() {
      const listEl = document.getElementById('module-sidebar-list');
      const menu = buildRoleMenu();
      listEl.innerHTML = menu.map((mod, idx) => {
        const isOpen = !!expandedModules[idx];
        const hasActiveChild = mod.subs.some(s => s.key === activeSubKey);
        return `
          <div>
            <button onclick="toggleModuleExpand(${idx})"
              class="erp-module-btn ${hasActiveChild ? 'active' : ''} w-full text-left px-3.5 py-2 text-[12px] font-bold flex items-center justify-between">
              <span>${mod.title}</span>
              <span class="font-mono text-[11px]">${isOpen ? '[-]' : '[+]'}</span>
            </button>
            ${isOpen ? `
              <div class="flex flex-col">
                ${mod.subs.map(sub => `
                  <button onclick="selectSubItem('${sub.key}')"
                    class="erp-sub-btn ${sub.key === activeSubKey ? 'active' : ''} w-full text-left pl-7 pr-3.5 py-2 text-[12px]">
                    ${sub.label}
                  </button>
                `).join('')}
              </div>
            ` : ''}
          </div>
        `;
      }).join('');
    }

    // =========================================================================
    // MAIN WORKSPACE ROUTER
    // =========================================================================
    function renderWorkspace() {
      const ws = document.getElementById('portal-main-workspace');
      if (!currentUser) return;

      switch (activeSubKey) {
        // ---------------- ADMIN MODULES ----------------
        case 'admin_apps':
          ws.innerHTML = renderAdminApplications();
          break;
        case 'admin_students':
          ws.innerHTML = renderAdminStudents();
          break;
        case 'admin_add_student':
          ws.innerHTML = renderAdminAddStudent();
          break;
        case 'admin_teachers':
          ws.innerHTML = renderAdminTeachers();
          break;
        case 'admin_add_teacher':
          ws.innerHTML = renderAdminAddTeacher();
          break;
        case 'admin_marks':
          ws.innerHTML = renderMarksGrid(true);
          break;
        case 'admin_subjects':
          ws.innerHTML = renderAdminSubjects();
          break;
        case 'admin_att_table':
          ws.innerHTML = renderAttendanceRegister(true);
          break;
        case 'admin_att_defaulters':
          ws.innerHTML = renderLowAttendanceReport();
          break;
        case 'admin_routine':
          ws.innerHTML = renderRoutineEditor(true);
          break;
        case 'admin_assignments':
          ws.innerHTML = renderAssignmentsAndMaterialsView(true);
          break;
        case 'admin_calendar':
          ws.innerHTML = renderAcademicCalendarManager();
          break;

        // ---------------- TEACHER MODULES ----------------
        case 't_students':
          ws.innerHTML = renderTeacherStudentsView();
          break;
        case 't_attendance':
          ws.innerHTML = renderAttendanceRegister(true);
          break;
        case 't_marks':
          ws.innerHTML = renderMarksGrid(true);
          break;
        case 't_asg_create':
          ws.innerHTML = renderTeacherCreateAssignment();
          break;
        case 't_asg_list':
          ws.innerHTML = renderAssignmentsAndMaterialsView(true);
          break;
        case 't_routine':
          ws.innerHTML = renderRoutineEditor(true);
          break;
        case 't_materials':
          ws.innerHTML = renderTeacherAddMaterial();
          break;
        case 't_calendar':
          ws.innerHTML = renderAcademicCalendarManager();
          break;
        case 't_profile':
          ws.innerHTML = renderTeacherProfile();
          break;

        // ---------------- STUDENT MODULES ----------------
        case 's_profile':
          ws.innerHTML = renderStudentProfile();
          break;
        case 's_routine':
          ws.innerHTML = renderRoutineEditor(false);
          break;
        case 's_calendar':
          ws.innerHTML = renderAcademicCalendar();
          break;
        case 's_assignments':
          ws.innerHTML = renderAssignmentsAndMaterialsView(false);
          break;
        case 's_attendance':
          ws.innerHTML = renderStudentAttendance();
          break;
        case 's_marks':
          ws.innerHTML = renderStudentMarks();
          break;
        case 's_admit':
          ws.innerHTML = renderStudentAdmitCard();
          break;

        default:
          ws.innerHTML = `<div class="text-[12px] text-[#444444]">Select a module item above to begin.</div>`;
      }
    }

    // =========================================================================
    // ADMIN: 1A. PENDING STUDENT APPLICATIONS & ID GENERATOR
    // =========================================================================
    function renderAdminApplications() {
      return `
        <div class="flex flex-col gap-4">
          <div class="border-b border-[#b8c4d0] pb-2.5">
            <h2 class="text-[15px] font-bold text-[#003366]">Pending Student ID Applications</h2>
            <p class="text-[12px] text-[#444444]">Review student applications and generate official Student ID &amp; Password credentials.</p>
          </div>

          ${appState.applications.length === 0 ? `
            <div class="bg-[#f8fafc] border border-[#c5cfd9] p-4 text-[12px] text-[#444444]">
              No pending student applications in queue.
            </div>
          ` : `
            <div class="overflow-x-auto">
              <table class="erp-grid w-full text-left border-collapse text-[12px]">
                <thead>
                  <tr>
                    <th class="p-2">App ID</th>
                    <th class="p-2">Applicant Name</th>
                    <th class="p-2">Course / Sem / Sec</th>
                    <th class="p-2">Roll</th>
                    <th class="p-2">Contact</th>
                    <th class="p-2">Assign Student ID</th>
                    <th class="p-2">Assign Password</th>
                    <th class="p-2 text-right">Actions</th>
                  </tr>
                </thead>
                <tbody>
                  ${appState.applications.map((app, idx) => {
                    const suggestedId = 'UEM' + new Date().getFullYear() + String(1000 + appState.students.length + idx + 1);
                    const suggestedPass = 'pass' + String(1000 + appState.students.length + idx + 1);
                    return `
                      <tr class="hover:bg-[#f8fafc]">
                        <td class="p-2 font-mono font-bold">${escHtml(app.appId)}</td>
                        <td class="p-2 font-bold">${escHtml(app.name)}</td>
                        <td class="p-2">${escHtml(app.course)} (Sem ${escHtml(app.semester)}, Sec ${escHtml(app.section)})</td>
                        <td class="p-2">${escHtml(app.rollNo)}</td>
                        <td class="p-2 text-[11px]">${escHtml(app.email)}<br/>${escHtml(app.phone)}</td>
                        <td class="p-2">
                          <input id="gen-sid-${idx}" type="text" value="${suggestedId}" class="w-36 px-2 py-1 font-mono" />
                        </td>
                        <td class="p-2">
                          <input id="gen-spass-${idx}" type="text" value="${suggestedPass}" class="w-28 px-2 py-1 font-mono" />
                        </td>
                        <td class="p-2 text-right whitespace-nowrap">
                          <button onclick="approveStudentApplication(${idx})" class="uni-btn text-[11px] font-bold px-2.5 py-1 mr-1">
                            Approve &amp; Create
                          </button>
                          <button onclick="rejectStudentApplication(${idx})" class="uni-btn-danger text-[11px] font-bold px-2 py-1">
                            Reject
                          </button>
                        </td>
                      </tr>
                    `;
                  }).join('')}
                </tbody>
              </table>
            </div>
          `}
        </div>
      `;
    }

    function approveStudentApplication(idx) {
      const app = appState.applications[idx];
      if (!app) return;
      const newId = document.getElementById(`gen-sid-${idx}`).value.trim();
      const newPass = document.getElementById(`gen-spass-${idx}`).value.trim();

      if (!newId || !newPass) {
        showToast('Student ID and Password cannot be empty.', 'error');
        return;
      }
      if (appState.students.some(s => s.id === newId)) {
        showToast('Student ID already exists. Choose a unique ID.', 'error');
        return;
      }

      const defaultMarks = {};
      const defaultAttendance = {};
      appState.subjects.forEach(sub => {
        defaultMarks[sub.code] = 0;
        defaultAttendance[sub.code] = { attended: 0, total: 40 };
      });

      appState.students.push({
        id: newId,
        password: newPass,
        name: app.name,
        course: app.course,
        semester: app.semester,
        section: app.section,
        rollNo: app.rollNo,
        email: app.email,
        phone: app.phone,
        marks: defaultMarks,
        attendance: defaultAttendance
      });

      appState.applications.splice(idx, 1);
      saveState();
      renderSidebarMenu();
      renderWorkspace();
      showToast(`Approved ${app.name}. Generated ID: ${newId} | Password: ${newPass}`, 'success');
    }

    function rejectStudentApplication(idx) {
      const app = appState.applications[idx];
      if (!app) return;
      appState.applications.splice(idx, 1);
      saveState();
      renderSidebarMenu();
      renderWorkspace();
      showToast(`Application ${app.appId} rejected and removed.`, 'info');
    }

    // =========================================================================
    // ADMIN: 1B. STUDENT DIRECTORY & CREDENTIALS
    // =========================================================================
    function renderAdminStudents() {
      return `
        <div class="flex flex-col gap-4">
          <div class="border-b border-[#b8c4d0] pb-2.5">
            <h2 class="text-[15px] font-bold text-[#003366]">Student Directory &amp; Credentials (Inline Editable)</h2>
            <p class="text-[12px] text-[#444444]">Edit student names, course details, roll numbers, or login passwords inline.</p>
          </div>
          <div class="overflow-x-auto">
            <table class="erp-grid w-full text-left border-collapse text-[12px]">
              <thead>
                <tr>
                  <th class="p-2">Student ID</th>
                  <th class="p-2">Full Name</th>
                  <th class="p-2">Course</th>
                  <th class="p-2">Sem</th>
                  <th class="p-2">Sec</th>
                  <th class="p-2">Roll</th>
                  <th class="p-2">Password</th>
                  <th class="p-2 text-right">Action</th>
                </tr>
              </thead>
              <tbody>
                ${appState.students.map((s, idx) => `
                  <tr class="hover:bg-[#f8fafc]">
                    <td class="p-2 font-mono font-bold text-[#003366]">${escHtml(s.id)}</td>
                    <td class="p-2">
                      <input type="text" value="${escHtml(s.name)}" onchange="inlineUpdateStudent(${idx}, 'name', this.value)" class="w-40 px-2 py-1 font-bold" />
                    </td>
                    <td class="p-2">
                      <input type="text" value="${escHtml(s.course)}" onchange="inlineUpdateStudent(${idx}, 'course', this.value)" class="w-40 px-2 py-1" />
                    </td>
                    <td class="p-2">
                      <input type="text" value="${escHtml(s.semester)}" onchange="inlineUpdateStudent(${idx}, 'semester', this.value)" class="w-12 px-2 py-1 text-center" />
                    </td>
                    <td class="p-2">
                      <input type="text" value="${escHtml(s.section)}" onchange="inlineUpdateStudent(${idx}, 'section', this.value)" class="w-12 px-2 py-1 text-center uppercase" />
                    </td>
                    <td class="p-2">
                      <input type="text" value="${escHtml(s.rollNo)}" onchange="inlineUpdateStudent(${idx}, 'rollNo', this.value)" class="w-14 px-2 py-1 text-center" />
                    </td>
                    <td class="p-2">
                      <input type="text" value="${escHtml(s.password)}" onchange="inlineUpdateStudent(${idx}, 'password', this.value)" class="w-24 px-2 py-1 font-mono" />
                    </td>
                    <td class="p-2 text-right">
                      <button onclick="deleteStudent(${idx})" class="uni-btn-danger text-[11px] font-bold px-2 py-0.5">Delete</button>
                    </td>
                  </tr>
                `).join('')}
              </tbody>
            </table>
          </div>
        </div>
      `;
    }

    function inlineUpdateStudent(idx, field, val) {
      const trimmed = val.trim();
      if (!trimmed) return;
      appState.students[idx][field] = field === 'name' || field === 'section' ? trimmed.toUpperCase() : trimmed;
      saveState();
      showToast('Student record updated.', 'success');
    }

    function deleteStudent(idx) {
      const removed = appState.students.splice(idx, 1);
      saveState();
      renderWorkspace();
      showToast(`Removed student ${removed[0]?.name || ''}.`, 'info');
    }

    // =========================================================================
    // ADMIN: 1C. ADD NEW STUDENT DIRECTLY
    // =========================================================================
    function renderAdminAddStudent() {
      return `
        <div class="flex flex-col gap-4">
          <div class="border-b border-[#b8c4d0] pb-2.5">
            <h2 class="text-[15px] font-bold text-[#003366]">Add New Student Directly</h2>
            <p class="text-[12px] text-[#444444]">Create an immediate student login profile with initialized subject attendance and marks.</p>
          </div>
          <form autocomplete="off" onsubmit="handleAdminAddStudent(event)" class="flex flex-col gap-3 bg-[#f8fafc] p-4 border border-[#c5cfd9] text-[12px]">
            <div class="grid grid-cols-1 sm:grid-cols-2 gap-3">
              <div>
                <label class="block font-bold mb-1">Student User ID *</label>
                <input id="new-stu-id" type="text" required class="w-full px-2.5 py-1.5 font-mono" />
              </div>
              <div>
                <label class="block font-bold mb-1">Login Password *</label>
                <input id="new-stu-pass" type="text" required class="w-full px-2.5 py-1.5 font-mono" />
              </div>
              <div>
                <label class="block font-bold mb-1">Full Name *</label>
                <input id="new-stu-name" type="text" required class="w-full px-2.5 py-1.5" />
              </div>
              <div>
                <label class="block font-bold mb-1">Course / Stream *</label>
                <input id="new-stu-course" type="text" value="B.Tech, C.S.E(I.O.T.)" required class="w-full px-2.5 py-1.5" />
              </div>
              <div>
                <label class="block font-bold mb-1">Semester *</label>
                <input id="new-stu-sem" type="text" value="5" required class="w-full px-2.5 py-1.5" />
              </div>
              <div>
                <label class="block font-bold mb-1">Section *</label>
                <input id="new-stu-sec" type="text" value="C" required class="w-full px-2.5 py-1.5 uppercase" />
              </div>
              <div>
                <label class="block font-bold mb-1">Class Roll No. *</label>
                <input id="new-stu-roll" type="text" required class="w-full px-2.5 py-1.5" />
              </div>
              <div>
                <label class="block font-bold mb-1">Email *</label>
                <input id="new-stu-email" type="email" required class="w-full px-2.5 py-1.5" />
              </div>
            </div>
            <div class="pt-1">
              <button type="submit" class="uni-btn font-bold px-4 py-1.5">Create Student Account</button>
            </div>
          </form>
        </div>
      `;
    }

    function handleAdminAddStudent(e) {
      e.preventDefault();
      const id = document.getElementById('new-stu-id').value.trim();
      const password = document.getElementById('new-stu-pass').value.trim();
      const name = document.getElementById('new-stu-name').value.trim().toUpperCase();
      const course = document.getElementById('new-stu-course').value.trim();
      const semester = document.getElementById('new-stu-sem').value.trim();
      const section = document.getElementById('new-stu-sec').value.trim().toUpperCase();
      const rollNo = document.getElementById('new-stu-roll').value.trim();
      const email = document.getElementById('new-stu-email').value.trim();

      if (appState.students.some(s => s.id === id)) {
        showToast('Student ID already exists.', 'error');
        return;
      }

      const marks = {};
      const attendance = {};
      appState.subjects.forEach(sub => {
        marks[sub.code] = 0;
        attendance[sub.code] = { attended: 0, total: 40 };
      });

      appState.students.push({
        id,
        password,
        name,
        course,
        semester,
        section,
        rollNo,
        email,
        phone: '+91 9000000000',
        marks,
        attendance
      });
      saveState();
      showToast(`Student ${name} (${id}) added.`, 'success');
      selectSubItem('admin_students');
    }

    // =========================================================================
    // ADMIN: 2A & 2B. FACULTY & PERMISSIONS
    // =========================================================================
    function renderAdminTeachers() {
      return `
        <div class="flex flex-col gap-4">
          <div class="border-b border-[#b8c4d0] pb-2.5">
            <h2 class="text-[15px] font-bold text-[#003366]">Teacher Directory &amp; Role Permissions</h2>
            <p class="text-[12px] text-[#444444]">Manage faculty credentials and control access permissions (including Academic Calendar editing).</p>
          </div>
          <div class="overflow-x-auto">
            <table class="erp-grid w-full text-left border-collapse text-[12px]">
              <thead>
                <tr>
                  <th class="p-2">Teacher ID</th>
                  <th class="p-2">Name</th>
                  <th class="p-2">Assigned Subject</th>
                  <th class="p-2">Password</th>
                  <th class="p-2">Permissions</th>
                  <th class="p-2 text-right">Action</th>
                </tr>
              </thead>
              <tbody>
                ${appState.teachers.map((t, idx) => `
                  <tr class="hover:bg-[#f8fafc]">
                    <td class="p-2 font-mono font-bold text-[#003366]">${escHtml(t.id)}</td>
                    <td class="p-2">
                      <input type="text" value="${escHtml(t.name)}" onchange="inlineUpdateTeacher(${idx}, 'name', this.value)" class="w-36 px-2 py-1 font-bold" />
                    </td>
                    <td class="p-2">
                      <input type="text" value="${escHtml(t.subject)}" onchange="inlineUpdateTeacher(${idx}, 'subject', this.value)" class="w-44 px-2 py-1" />
                    </td>
                    <td class="p-2">
                      <input type="text" value="${escHtml(t.password)}" onchange="inlineUpdateTeacher(${idx}, 'password', this.value)" class="w-24 px-2 py-1 font-mono" />
                    </td>
                    <td class="p-2">
                      <div class="flex flex-wrap gap-2 text-[11px]">
                        ${['attendance', 'marks', 'assignments', 'routine', 'materials', 'calendar', 'viewStudents'].map(perm => `
                          <label class="inline-flex items-center gap-1 cursor-pointer bg-[#f4f6f8] border border-[#c5cfd9] px-1.5 py-0.5">
                            <input type="checkbox" ${t.permissions[perm] ? 'checked' : ''} onchange="toggleTeacherPerm(${idx}, '${perm}', this.checked)" />
                            <span class="capitalize">${perm === 'calendar' ? 'Academic Calendar' : perm}</span>
                          </label>
                        `).join('')}
                      </div>
                    </td>
                    <td class="p-2 text-right">
                      <button onclick="deleteTeacher(${idx})" class="uni-btn-danger text-[11px] font-bold px-2 py-0.5">Delete</button>
                    </td>
                  </tr>
                `).join('')}
              </tbody>
            </table>
          </div>
        </div>
      `;
    }

    function inlineUpdateTeacher(idx, field, val) {
      const trimmed = val.trim();
      if (!trimmed) return;
      appState.teachers[idx][field] = trimmed;
      saveState();
      showToast('Faculty details updated.', 'success');
    }

    function toggleTeacherPerm(idx, perm, checked) {
      appState.teachers[idx].permissions[perm] = checked;
      saveState();
      showToast(`Updated ${perm} permission for ${appState.teachers[idx].name}.`, 'info');
    }

    function deleteTeacher(idx) {
      const rem = appState.teachers.splice(idx, 1);
      saveState();
      renderWorkspace();
      showToast(`Removed faculty ${rem[0]?.name || ''}.`, 'info');
    }

    function renderAdminAddTeacher() {
      return `
        <div class="flex flex-col gap-4">
          <div class="border-b border-[#b8c4d0] pb-2.5">
            <h2 class="text-[15px] font-bold text-[#003366]">Add New Faculty Member</h2>
            <p class="text-[12px] text-[#444444]">Create a new Teacher login account with full academic &amp; calendar privileges.</p>
          </div>
          <form autocomplete="off" onsubmit="handleAdminAddTeacher(event)" class="flex flex-col gap-3 bg-[#f8fafc] p-4 border border-[#c5cfd9] text-[12px]">
            <div class="grid grid-cols-1 sm:grid-cols-2 gap-3">
              <div>
                <label class="block font-bold mb-1">Teacher User ID *</label>
                <input id="new-t-id" type="text" required class="w-full px-2.5 py-1.5 font-mono" />
              </div>
              <div>
                <label class="block font-bold mb-1">Password *</label>
                <input id="new-t-pass" type="text" required class="w-full px-2.5 py-1.5 font-mono" />
              </div>
              <div>
                <label class="block font-bold mb-1">Faculty Name *</label>
                <input id="new-t-name" type="text" required class="w-full px-2.5 py-1.5" />
              </div>
              <div>
                <label class="block font-bold mb-1">Primary Subject *</label>
                <input id="new-t-sub" type="text" required class="w-full px-2.5 py-1.5" />
              </div>
            </div>
            <div class="pt-1">
              <button type="submit" class="uni-btn font-bold px-4 py-1.5">Create Faculty Account</button>
            </div>
          </form>
        </div>
      `;
    }

    function handleAdminAddTeacher(e) {
      e.preventDefault();
      const id = document.getElementById('new-t-id').value.trim();
      const password = document.getElementById('new-t-pass').value.trim();
      const name = document.getElementById('new-t-name').value.trim();
      const subject = document.getElementById('new-t-sub').value.trim();

      if (appState.teachers.some(t => t.id === id)) {
        showToast('Teacher ID already exists.', 'error');
        return;
      }

      appState.teachers.push({
        id,
        password,
        name,
        subject,
        permissions: {
          attendance: true,
          assignments: true,
          routine: true,
          marks: true,
          materials: true,
          viewStudents: true,
          calendar: true
        }
      });
      saveState();
      showToast(`Faculty ${name} (${id}) added.`, 'success');
      selectSubItem('admin_teachers');
    }

    // =========================================================================
    // ADMIN & TEACHER: MARKS GRID & SUBJECT MANAGEMENT
    // =========================================================================
    function renderMarksGrid(editable) {
      return `
        <div class="flex flex-col gap-4">
          <div class="border-b border-[#b8c4d0] pb-2.5">
            <h2 class="text-[15px] font-bold text-[#003366]">Semester Examination Marks &amp; Evaluation Grid</h2>
            <p class="text-[12px] text-[#444444]">Pass mark per subject is 40/100. If backlogs are &ge; 50% of total subjects, overall result is FAIL.</p>
          </div>
          <div class="overflow-x-auto">
            <table class="erp-grid w-full text-left border-collapse text-[12px]">
              <thead>
                <tr>
                  <th class="p-2">Student ID</th>
                  <th class="p-2">Name</th>
                  ${appState.subjects.map(sub => `<th class="p-2 text-center">${escHtml(sub.code)}<br/><span class="text-[10px] font-normal text-[#444444]">(Max ${sub.maxMarks})</span></th>`).join('')}
                  <th class="p-2 text-center">Backlogs</th>
                  <th class="p-2 text-center">Result</th>
                </tr>
              </thead>
              <tbody>
                ${appState.students.map((stu, sIdx) => {
                  let backlogs = 0;
                  appState.subjects.forEach(sub => {
                    const m = Number(stu.marks[sub.code] || 0);
                    if (m < sub.passMarks) backlogs++;
                  });
                  const isFail = appState.subjects.length > 0 && (backlogs / appState.subjects.length) >= 0.5;
                  return `
                    <tr class="hover:bg-[#f8fafc]">
                      <td class="p-2 font-mono font-bold">${escHtml(stu.id)}</td>
                      <td class="p-2 font-bold">${escHtml(stu.name)}</td>
                      ${appState.subjects.map(sub => {
                        const val = Number(stu.marks[sub.code] || 0);
                        const low = val < sub.passMarks;
                        return `
                          <td class="p-2 text-center ${low ? 'bg-[#fff5f5]' : ''}">
                            ${editable ? `
                              <input type="number" min="0" max="${sub.maxMarks}" value="${val}"
                                onchange="inlineUpdateMark(${sIdx}, '${sub.code}', this.value)"
                                class="w-16 px-1.5 py-1 text-center font-bold ${low ? 'text-[#990000]' : ''}" />
                            ` : `<span class="font-bold ${low ? 'text-[#990000]' : ''}">${val}</span>`}
                          </td>
                        `;
                      }).join('')}
                      <td class="p-2 text-center font-bold ${backlogs > 0 ? 'text-[#990000]' : 'text-[#1b4d2e]'}">${backlogs}</td>
                      <td class="p-2 text-center font-bold ${isFail ? 'text-[#990000] bg-[#fff5f5]' : 'text-[#1b4d2e] bg-[#f2fbf5]'}">
                        ${isFail ? 'FAIL' : 'PASS'}
                      </td>
                    </tr>
                  `;
                }).join('')}
              </tbody>
            </table>
          </div>
        </div>
      `;
    }

    function inlineUpdateMark(sIdx, subCode, val) {
      let num = Number(val);
      if (isNaN(num) || num < 0) num = 0;
      if (num > 100) num = 100;
      appState.students[sIdx].marks[subCode] = num;
      saveState();
      renderWorkspace();
      showToast(`Updated ${subCode} marks for ${appState.students[sIdx].name}.`, 'success');
    }

    function renderAdminSubjects() {
      return `
        <div class="flex flex-col gap-4">
          <div class="border-b border-[#b8c4d0] pb-2.5">
            <h2 class="text-[15px] font-bold text-[#003366]">Manage Semester Subjects</h2>
            <p class="text-[12px] text-[#444444]">Add or remove subjects across student attendance and marks registers.</p>
          </div>
          <form autocomplete="off" onsubmit="handleAddSubject(event)" class="flex flex-wrap items-end gap-3 bg-[#f8fafc] p-3.5 border border-[#c5cfd9] text-[12px]">
            <div>
              <label class="block font-bold mb-1">Subject Code *</label>
              <input id="sub-code" type="text" required placeholder="e.g. CS505" class="w-32 px-2.5 py-1.5 uppercase font-mono" />
            </div>
            <div class="flex-1 min-w-[200px]">
              <label class="block font-bold mb-1">Subject Title *</label>
              <input id="sub-name" type="text" required placeholder="e.g. Artificial Intelligence" class="w-full px-2.5 py-1.5" />
            </div>
            <button type="submit" class="uni-btn font-bold px-4 py-1.5">Add Subject</button>
          </form>

          <table class="erp-grid w-full text-left border-collapse text-[12px]">
            <thead>
              <tr>
                <th class="p-2">Code</th>
                <th class="p-2">Subject Title</th>
                <th class="p-2 text-center">Max Marks</th>
                <th class="p-2 text-center">Pass Marks</th>
                <th class="p-2 text-right">Action</th>
              </tr>
            </thead>
            <tbody>
              ${appState.subjects.map((sub, idx) => `
                <tr>
                  <td class="p-2 font-mono font-bold">${escHtml(sub.code)}</td>
                  <td class="p-2 font-bold">${escHtml(sub.name)}</td>
                  <td class="p-2 text-center">${sub.maxMarks}</td>
                  <td class="p-2 text-center">${sub.passMarks}</td>
                  <td class="p-2 text-right">
                    <button onclick="deleteSubject(${idx})" class="uni-btn-danger text-[11px] font-bold px-2 py-0.5">Delete</button>
                  </td>
                </tr>
              `).join('')}
            </tbody>
          </table>
        </div>
      `;
    }

    function handleAddSubject(e) {
      e.preventDefault();
      const code = document.getElementById('sub-code').value.trim().toUpperCase();
      const name = document.getElementById('sub-name').value.trim();
      if (appState.subjects.some(s => s.code === code)) {
        showToast('Subject code already exists.', 'error');
        return;
      }
      appState.subjects.push({ code, name, maxMarks: 100, passMarks: 40 });
      appState.students.forEach(stu => {
        stu.marks[code] = 0;
        stu.attendance[code] = { attended: 0, total: 40 };
      });
      saveState();
      renderWorkspace();
      showToast(`Subject ${code} added.`, 'success');
    }

    function deleteSubject(idx) {
      const sub = appState.subjects[idx];
      if (!sub) return;
      appState.subjects.splice(idx, 1);
      appState.students.forEach(stu => {
        delete stu.marks[sub.code];
        delete stu.attendance[sub.code];
      });
      saveState();
      renderWorkspace();
      showToast(`Subject ${sub.code} removed.`, 'info');
    }

    // =========================================================================
    // ADMIN & TEACHER: ATTENDANCE REGISTER & DEFAULTERS
    // =========================================================================
    function renderAttendanceRegister(editable) {
      return `
        <div class="flex flex-col gap-4">
          <div class="border-b border-[#b8c4d0] pb-2.5">
            <h2 class="text-[15px] font-bold text-[#003366]">Subject-Wise Attendance Register</h2>
            <p class="text-[12px] text-[#444444]">Update classes attended / total classes held. Minimum 75% attendance is mandatory.</p>
          </div>
          <div class="overflow-x-auto">
            <table class="erp-grid w-full text-left border-collapse text-[12px]">
              <thead>
                <tr>
                  <th class="p-2">Student ID</th>
                  <th class="p-2">Name</th>
                  ${appState.subjects.map(sub => `<th class="p-2 text-center">${escHtml(sub.code)}<br/><span class="text-[10px] font-normal">(Attended / Total)</span></th>`).join('')}
                </tr>
              </thead>
              <tbody>
                ${appState.students.map((stu, sIdx) => `
                  <tr class="hover:bg-[#f8fafc]">
                    <td class="p-2 font-mono font-bold">${escHtml(stu.id)}</td>
                    <td class="p-2 font-bold">${escHtml(stu.name)}</td>
                    ${appState.subjects.map(sub => {
                      const rec = stu.attendance[sub.code] || { attended: 0, total: 40 };
                      const pct = rec.total > 0 ? Math.round((rec.attended / rec.total) * 100) : 0;
                      const low = pct < 75;
                      return `
                        <td class="p-2 text-center ${low ? 'bg-[#fff5f5]' : ''}">
                          ${editable ? `
                            <div class="inline-flex items-center gap-1">
                              <input type="number" min="0" max="${rec.total}" value="${rec.attended}"
                                onchange="inlineUpdateAttendance(${sIdx}, '${sub.code}', 'attended', this.value)"
                                class="w-12 px-1 py-0.5 text-center" />
                              <span>/</span>
                              <input type="number" min="1" value="${rec.total}"
                                onchange="inlineUpdateAttendance(${sIdx}, '${sub.code}', 'total', this.value)"
                                class="w-12 px-1 py-0.5 text-center" />
                            </div>
                          ` : `${rec.attended}/${rec.total}`}
                          <div class="text-[11px] font-bold mt-0.5 ${low ? 'text-[#990000]' : 'text-[#1b4d2e]'}">${pct}%</div>
                        </td>
                      `;
                    }).join('')}
                  </tr>
                `).join('')}
              </tbody>
            </table>
          </div>
        </div>
      `;
    }

    function inlineUpdateAttendance(sIdx, subCode, field, val) {
      let num = Number(val);
      if (isNaN(num) || num < 0) num = 0;
      const rec = appState.students[sIdx].attendance[subCode] || { attended: 0, total: 40 };
      rec[field] = num;
      if (rec.attended > rec.total) rec.attended = rec.total;
      appState.students[sIdx].attendance[subCode] = rec;
      saveState();
      renderWorkspace();
      showToast(`Attendance updated for ${appState.students[sIdx].name} (${subCode}).`, 'success');
    }

    function renderLowAttendanceReport() {
      const defaulters = [];
      appState.students.forEach(stu => {
        appState.subjects.forEach(sub => {
          const rec = stu.attendance[sub.code] || { attended: 0, total: 40 };
          const pct = rec.total > 0 ? ((rec.attended / rec.total) * 100).toFixed(1) : '0.0';
          if (Number(pct) < 75) {
            defaulters.push({
              id: stu.id,
              name: stu.name,
              subject: `${sub.code} - ${sub.name}`,
              attended: rec.attended,
              total: rec.total,
              pct
            });
          }
        });
      });

      return `
        <div class="flex flex-col gap-4">
          <div class="border-b border-[#b8c4d0] pb-2.5">
            <h2 class="text-[15px] font-bold text-[#990000]">Low Attendance Defaulter Report (&lt; 75%)</h2>
            <p class="text-[12px] text-[#444444]">Students below the mandatory 75% subject attendance threshold.</p>
          </div>
          ${defaulters.length === 0 ? `
            <div class="bg-[#f2fbf5] border border-[#b5d8c0] p-4 text-[12px] text-[#1b4d2e] font-bold">
              All students currently meet the 75% attendance requirement across all subjects.
            </div>
          ` : `
            <table class="erp-grid w-full text-left border-collapse text-[12px]">
              <thead>
                <tr>
                  <th class="p-2">Student ID</th>
                  <th class="p-2">Student Name</th>
                  <th class="p-2">Subject</th>
                  <th class="p-2 text-center">Classes</th>
                  <th class="p-2 text-center">Percentage</th>
                </tr>
              </thead>
              <tbody>
                ${defaulters.map(d => `
                  <tr class="bg-[#fff5f5]">
                    <td class="p-2 font-mono font-bold">${escHtml(d.id)}</td>
                    <td class="p-2 font-bold">${escHtml(d.name)}</td>
                    <td class="p-2">${escHtml(d.subject)}</td>
                    <td class="p-2 text-center">${d.attended} / ${d.total}</td>
                    <td class="p-2 text-center font-bold text-[#990000]">${d.pct}%</td>
                  </tr>
                `).join('')}
              </tbody>
            </table>
          `}
        </div>
      `;
    }

    // =========================================================================
    // ROUTINE, ASSIGNMENTS, STUDY MATERIALS & ACADEMIC CALENDAR
    // =========================================================================
    function renderRoutineEditor(editable) {
      const days = ['Mon', 'Tue', 'Wed', 'Thu', 'Fri'];
      const periods = ['P1 (09:30)', 'P2 (10:25)', 'P3 (11:20)', 'P4 (12:15)', 'Lunch', 'P5 (02:00)', 'P6 (02:55)', 'P7 (03:50)'];

      return `
        <div class="flex flex-col gap-4">
          <div class="border-b border-[#b8c4d0] pb-2.5">
            <h2 class="text-[15px] font-bold text-[#003366]">Weekly Class Routine</h2>
            <p class="text-[12px] text-[#444444]">${editable ? 'Click any slot to update the class schedule.' : 'Official weekly timetable for Semester 5.'}</p>
          </div>
          <div class="overflow-x-auto">
            <table class="erp-grid w-full text-left border-collapse text-[12px]">
              <thead>
                <tr>
                  <th class="p-2">Day</th>
                  ${periods.map(p => `<th class="p-2 text-center">${p}</th>`).join('')}
                </tr>
              </thead>
              <tbody>
                ${days.map(day => `
                  <tr>
                    <td class="p-2 font-bold bg-[#eef2f6] text-[#003366]">${day}</td>
                    ${(appState.routine[day] || []).map((slot, idx) => `
                      <td class="p-1.5 text-center">
                        ${editable ? `
                          <input type="text" value="${escHtml(slot)}"
                            onchange="inlineUpdateRoutine('${day}', ${idx}, this.value)"
                            class="w-28 px-1.5 py-1 text-center text-[11px]" />
                        ` : `<span class="text-[11px] font-semibold">${escHtml(slot)}</span>`}
                      </td>
                    `).join('')}
                  </tr>
                `).join('')}
              </tbody>
            </table>
          </div>
        </div>
      `;
    }

    function inlineUpdateRoutine(day, idx, val) {
      appState.routine[day][idx] = val.trim();
      saveState();
      showToast(`Routine updated for ${day}.`, 'success');
    }

    function renderAssignmentsAndMaterialsView(canDelete) {
      return `
        <div class="flex flex-col gap-5">
          <div>
            <div class="border-b border-[#b8c4d0] pb-2 mb-3">
              <h2 class="text-[15px] font-bold text-[#003366]">Course Assignments</h2>
            </div>
            <div class="flex flex-col gap-3">
              ${appState.assignments.map((asg, idx) => `
                <div class="border border-[#c5cfd9] bg-[#f8fafc] p-3 text-[12px]">
                  <div class="flex items-start justify-between gap-2">
                    <div>
                      <div class="font-bold text-[13px] text-[#003366]">${escHtml(asg.title)}</div>
                      <div class="text-[11px] text-[#444444]">${escHtml(asg.subject)} &bull; Posted by ${escHtml(asg.teacher)}</div>
                    </div>
                    ${canDelete ? `<button onclick="deleteAssignment(${idx})" class="uni-btn-danger text-[11px] font-bold px-2 py-0.5">Delete</button>` : ''}
                  </div>
                  <p class="mt-2 text-[#222222]">${escHtml(asg.instructions)}</p>
                  <div class="mt-2 pt-2 border-t border-[#dce3ea] flex flex-wrap gap-4 text-[11px]">
                    <span><strong>Online Deadline:</strong> ${escHtml(asg.onlineDeadline)}</span>
                    <span><strong>Offline Submission:</strong> ${escHtml(asg.offlineDeadline)} (${escHtml(asg.offlineVenue)})</span>
                  </div>
                </div>
              `).join('')}
            </div>
          </div>

          <div>
            <div class="border-b border-[#b8c4d0] pb-2 mb-3">
              <h2 class="text-[15px] font-bold text-[#003366]">Study Materials &amp; Lecture Notes</h2>
            </div>
            <table class="erp-grid w-full text-left border-collapse text-[12px]">
              <thead>
                <tr>
                  <th class="p-2">Title</th>
                  <th class="p-2">Subject</th>
                  <th class="p-2">Uploaded By</th>
                  <th class="p-2">Type</th>
                  <th class="p-2 text-right">Action</th>
                </tr>
              </thead>
              <tbody>
                ${appState.materials.map((mat, idx) => `
                  <tr>
                    <td class="p-2 font-bold">${escHtml(mat.title)}</td>
                    <td class="p-2">${escHtml(mat.subject)}</td>
                    <td class="p-2">${escHtml(mat.uploadedBy)}</td>
                    <td class="p-2">${escHtml(mat.type)}</td>
                    <td class="p-2 text-right whitespace-nowrap">
                      <a href="${escHtml(mat.link)}" target="_blank" rel="noopener" class="text-[#003366] underline font-bold mr-2">Open Link</a>
                      ${canDelete ? `<button onclick="deleteMaterial(${idx})" class="uni-btn-danger text-[11px] font-bold px-2 py-0.5">Delete</button>` : ''}
                    </td>
                  </tr>
                `).join('')}
              </tbody>
            </table>
          </div>
        </div>
      `;
    }

    function deleteAssignment(idx) {
      appState.assignments.splice(idx, 1);
      saveState();
      renderWorkspace();
      showToast('Assignment deleted.', 'info');
    }

    function deleteMaterial(idx) {
      appState.materials.splice(idx, 1);
      saveState();
      renderWorkspace();
      showToast('Study material deleted.', 'info');
    }

    // =========================================================================
    // ADMIN & TEACHER EXCLUSIVE: ACADEMIC CALENDAR MANAGER
    // =========================================================================
    function renderAcademicCalendarManager() {
      if (currentUser.role !== 'Admin' && currentUser.role !== 'Teacher') {
        return renderAcademicCalendar();
      }
      return `
        <div class="flex flex-col gap-4">
          <div class="border-b border-[#b8c4d0] pb-2.5 flex flex-wrap items-center justify-between gap-2">
            <div>
              <h2 class="text-[15px] font-bold text-[#003366]">Manage Academic Calendar (2026–2027)</h2>
              <p class="text-[12px] text-[#444444]">Only Administrators and Teachers can publish, edit, or remove Academic Calendar entries. Changes appear immediately on the Student Portal.</p>
            </div>
            <span class="text-[11px] font-bold px-2.5 py-1 bg-[#e8eff7] text-[#003366] border border-[#b8c4d0]">
              Authorized Editor: ${escHtml(currentUser.role)}
            </span>
          </div>

          <form autocomplete="off" onsubmit="handleAddCalendarEvent(event)" class="flex flex-col gap-3 bg-[#f8fafc] p-4 border border-[#c5cfd9] text-[12px]">
            <div class="font-bold text-[#003366]">Add New Academic Calendar Event</div>
            <div class="grid grid-cols-1 sm:grid-cols-2 gap-3">
              <div class="flex flex-col gap-1">
                <label class="font-bold text-[#222222]">Academic Event Title *</label>
                <input id="cal-event-title" type="text" required placeholder="e.g. Convocation & Annual Tech Fest" autocomplete="off" class="w-full px-2.5 py-1.5" />
              </div>
              <div class="flex flex-col gap-1">
                <label class="font-bold text-[#222222]">Scheduled Dates *</label>
                <input id="cal-event-dates" type="text" required placeholder="e.g. February 22 – February 24, 2027" autocomplete="off" class="w-full px-2.5 py-1.5" />
              </div>
            </div>
            <div class="pt-1">
              <button type="submit" class="uni-btn font-bold px-4 py-1.5 w-full sm:w-auto">
                Publish to Academic Calendar
              </button>
            </div>
          </form>

          <div class="overflow-x-auto">
            <table class="erp-grid w-full text-left border-collapse text-[12px]">
              <thead>
                <tr>
                  <th class="p-2">Academic Event (Inline Editable)</th>
                  <th class="p-2">Scheduled Dates (Inline Editable)</th>
                  <th class="p-2">Published / Updated By</th>
                  <th class="p-2 text-right">Action</th>
                </tr>
              </thead>
              <tbody>
                ${appState.academicCalendar.length === 0 ? `
                  <tr>
                    <td colspan="4" class="p-4 text-center text-[#555555]">No academic calendar events published yet.</td>
                  </tr>
                ` : appState.academicCalendar.map((item, idx) => `
                  <tr class="hover:bg-[#f8fafc]">
                    <td class="p-2">
                      <input type="text" value="${escHtml(item.event)}"
                        onchange="inlineUpdateCalendar(${idx}, 'event', this.value)"
                        class="w-full font-bold px-2 py-1" />
                    </td>
                    <td class="p-2">
                      <input type="text" value="${escHtml(item.dates)}"
                        onchange="inlineUpdateCalendar(${idx}, 'dates', this.value)"
                        class="w-full px-2 py-1" />
                    </td>
                    <td class="p-2 text-[11px] text-[#444444]">${escHtml(item.updatedBy || 'Administration')}</td>
                    <td class="p-2 text-right">
                      <button onclick="deleteCalendarEvent(${idx})" class="uni-btn-danger text-[11px] font-bold px-2.5 py-0.5">
                        Delete
                      </button>
                    </td>
                  </tr>
                `).join('')}
              </tbody>
            </table>
          </div>
        </div>
      `;
    }

    function handleAddCalendarEvent(e) {
      e.preventDefault();
      if (currentUser.role !== 'Admin' && currentUser.role !== 'Teacher') {
        showToast('Access Denied: Only Admin and Teachers can modify the Academic Calendar.', 'error');
        return;
      }
      const eventTitle = document.getElementById('cal-event-title').value.trim();
      const eventDates = document.getElementById('cal-event-dates').value.trim();
      if (!eventTitle || !eventDates) return;

      let updaterName = 'Chief Administrator';
      if (currentUser.role === 'Teacher') {
        const t = appState.teachers.find(x => x.id === currentUser.id);
        updaterName = t ? t.name : 'Faculty';
      }

      appState.academicCalendar.push({
        id: 'CAL-' + Date.now().toString().slice(-4),
        event: eventTitle,
        dates: eventDates,
        updatedBy: updaterName
      });
      saveState();
      showToast('Academic Calendar updated and published.', 'success');
      renderWorkspace();
    }

    function inlineUpdateCalendar(idx, field, val) {
      if (currentUser.role !== 'Admin' && currentUser.role !== 'Teacher') return;
      const trimmed = val.trim();
      if (!trimmed) return;

      let updaterName = 'Chief Administrator';
      if (currentUser.role === 'Teacher') {
        const t = appState.teachers.find(x => x.id === currentUser.id);
        updaterName = t ? t.name : 'Faculty';
      }

      appState.academicCalendar[idx][field] = trimmed;
      appState.academicCalendar[idx].updatedBy = updaterName;
      saveState();
      showToast('Academic Calendar entry updated.', 'success');
      renderWorkspace();
    }

    function deleteCalendarEvent(idx) {
      if (currentUser.role !== 'Admin' && currentUser.role !== 'Teacher') return;
      appState.academicCalendar.splice(idx, 1);
      saveState();
      showToast('Academic Calendar entry removed.', 'info');
      renderWorkspace();
    }

    // =========================================================================
    // STUDENT READ-ONLY: ACADEMIC CALENDAR VIEW
    // =========================================================================
    function renderAcademicCalendar() {
      return `
        <div class="flex flex-col gap-3.5">
          <div class="border-b border-[#b8c4d0] pb-2.5 flex flex-wrap items-center justify-between gap-2">
            <div>
              <h2 class="text-[15px] font-bold text-[#003366]">Academic Calendar (2026–2027)</h2>
              <p class="text-[12px] text-[#444444]">Official academic schedule published by the Administration and Faculty (Read-Only).</p>
            </div>
            <span class="text-[11px] font-semibold px-2.5 py-0.5 bg-[#f4f6f8] text-[#444444] border border-[#b8c4d0]">
              Read-Only View
            </span>
          </div>
          <table class="erp-grid w-full text-left border-collapse text-[12px]">
            <thead>
              <tr>
                <th class="p-2">Academic Event</th>
                <th class="p-2">Scheduled Dates</th>
                <th class="p-2">Published By</th>
              </tr>
            </thead>
            <tbody>
              ${appState.academicCalendar.length === 0 ? `
                <tr>
                  <td colspan="3" class="p-4 text-center text-[#555555]">No academic calendar events available.</td>
                </tr>
              ` : appState.academicCalendar.map(item => `
                <tr class="hover:bg-[#f8fafc]">
                  <td class="p-2 font-bold">${escHtml(item.event)}</td>
                  <td class="p-2">${escHtml(item.dates)}</td>
                  <td class="p-2 text-[11px] text-[#444444]">${escHtml(item.updatedBy || 'Administration')}</td>
                </tr>
              `).join('')}
            </tbody>
          </table>
        </div>
      `;
    }

    // =========================================================================
    // TEACHER SPECIFIC VIEWS
    // =========================================================================
    function renderTeacherStudentsView() {
      return `
        <div class="flex flex-col gap-4">
          <div class="border-b border-[#b8c4d0] pb-2.5">
            <h2 class="text-[15px] font-bold text-[#003366]">Enrolled Student Directory</h2>
            <p class="text-[12px] text-[#444444]">View enrolled students for your department.</p>
          </div>
          <table class="erp-grid w-full text-left border-collapse text-[12px]">
            <thead>
              <tr>
                <th class="p-2">Student ID</th>
                <th class="p-2">Name</th>
                <th class="p-2">Course</th>
                <th class="p-2">Sem / Sec</th>
                <th class="p-2">Roll No.</th>
                <th class="p-2">Email</th>
              </tr>
            </thead>
            <tbody>
              ${appState.students.map(s => `
                <tr class="hover:bg-[#f8fafc]">
                  <td class="p-2 font-mono font-bold">${escHtml(s.id)}</td>
                  <td class="p-2 font-bold">${escHtml(s.name)}</td>
                  <td class="p-2">${escHtml(s.course)}</td>
                  <td class="p-2">Sem ${escHtml(s.semester)} / Sec ${escHtml(s.section)}</td>
                  <td class="p-2">${escHtml(s.rollNo)}</td>
                  <td class="p-2">${escHtml(s.email)}</td>
                </tr>
              `).join('')}
            </tbody>
          </table>
        </div>
      `;
    }

    function renderTeacherCreateAssignment() {
      const teacher = appState.teachers.find(t => t.id === currentUser.id);
      return `
        <div class="flex flex-col gap-4">
          <div class="border-b border-[#b8c4d0] pb-2.5">
            <h2 class="text-[15px] font-bold text-[#003366]">Send New Assignment</h2>
          </div>
          <form autocomplete="off" onsubmit="handleCreateAssignment(event)" class="flex flex-col gap-3 bg-[#f8fafc] p-4 border border-[#c5cfd9] text-[12px]">
            <div>
              <label class="block font-bold mb-1">Assignment Title *</label>
              <input id="asg-title" type="text" required class="w-full px-2.5 py-1.5" />
            </div>
            <div>
              <label class="block font-bold mb-1">Subject *</label>
              <input id="asg-subject" type="text" value="${escHtml(teacher ? teacher.subject : '')}" required class="w-full px-2.5 py-1.5" />
            </div>
            <div>
              <label class="block font-bold mb-1">Instructions *</label>
              <textarea id="asg-inst" rows="3" required class="w-full px-2.5 py-1.5"></textarea>
            </div>
            <div class="grid grid-cols-1 sm:grid-cols-3 gap-3">
              <div>
                <label class="block font-bold mb-1">Online Deadline *</label>
                <input id="asg-online-dl" type="date" required class="w-full px-2.5 py-1.5" />
              </div>
              <div>
                <label class="block font-bold mb-1">Offline Deadline *</label>
                <input id="asg-offline-dl" type="date" required class="w-full px-2.5 py-1.5" />
              </div>
              <div>
                <label class="block font-bold mb-1">Offline Venue *</label>
                <input id="asg-venue" type="text" value="Dept. Staff Room" required class="w-full px-2.5 py-1.5" />
              </div>
            </div>
            <div class="pt-1">
              <button type="submit" class="uni-btn font-bold px-4 py-1.5">Publish Assignment</button>
            </div>
          </form>
        </div>
      `;
    }

    function handleCreateAssignment(e) {
      e.preventDefault();
      const teacher = appState.teachers.find(t => t.id === currentUser.id);
      appState.assignments.unshift({
        id: 'ASG-' + Date.now().toString().slice(-3),
        title: document.getElementById('asg-title').value.trim(),
        subject: document.getElementById('asg-subject').value.trim(),
        teacher: teacher ? teacher.name : 'Faculty',
        instructions: document.getElementById('asg-inst').value.trim(),
        onlineDeadline: document.getElementById('asg-online-dl').value,
        classroomLink: 'https://classroom.google.com',
        offlineDeadline: document.getElementById('asg-offline-dl').value,
        offlineVenue: document.getElementById('asg-venue').value.trim()
      });
      saveState();
      showToast('Assignment published to Student Portal.', 'success');
      selectSubItem('t_asg_list');
    }

    function renderTeacherAddMaterial() {
      const teacher = appState.teachers.find(t => t.id === currentUser.id);
      return `
        <div class="flex flex-col gap-4">
          <div class="border-b border-[#b8c4d0] pb-2.5">
            <h2 class="text-[15px] font-bold text-[#003366]">Share Study Material</h2>
          </div>
          <form autocomplete="off" onsubmit="handleCreateMaterial(event)" class="flex flex-col gap-3 bg-[#f8fafc] p-4 border border-[#c5cfd9] text-[12px]">
            <div>
              <label class="block font-bold mb-1">Material Title *</label>
              <input id="mat-title" type="text" required class="w-full px-2.5 py-1.5" />
            </div>
            <div class="grid grid-cols-1 sm:grid-cols-3 gap-3">
              <div>
                <label class="block font-bold mb-1">Subject *</label>
                <input id="mat-sub" type="text" value="${escHtml(teacher ? teacher.subject : '')}" required class="w-full px-2.5 py-1.5" />
              </div>
              <div>
                <label class="block font-bold mb-1">Format Type *</label>
                <input id="mat-type" type="text" value="PDF Notes" required class="w-full px-2.5 py-1.5" />
              </div>
              <div>
                <label class="block font-bold mb-1">Resource URL *</label>
                <input id="mat-link" type="url" value="https://uem.edu.in/notes" required class="w-full px-2.5 py-1.5" />
              </div>
            </div>
            <div class="pt-1">
              <button type="submit" class="uni-btn font-bold px-4 py-1.5">Share Material</button>
            </div>
          </form>
        </div>
      `;
    }

    function handleCreateMaterial(e) {
      e.preventDefault();
      const teacher = appState.teachers.find(t => t.id === currentUser.id);
      appState.materials.unshift({
        id: 'MAT-' + Date.now().toString().slice(-3),
        title: document.getElementById('mat-title').value.trim(),
        subject: document.getElementById('mat-sub').value.trim(),
        uploadedBy: teacher ? teacher.name : 'Faculty',
        type: document.getElementById('mat-type').value.trim(),
        link: document.getElementById('mat-link').value.trim()
      });
      saveState();
      showToast('Study material shared.', 'success');
      selectSubItem('t_asg_list');
    }

    function renderTeacherProfile() {
      const teacher = appState.teachers.find(t => t.id === currentUser.id);
      if (!teacher) return '';
      return `
        <div class="flex flex-col gap-4">
          <div class="border-b border-[#b8c4d0] pb-2.5">
            <h2 class="text-[15px] font-bold text-[#003366]">Faculty Profile &amp; Assigned Privileges</h2>
          </div>
          <table class="erp-grid w-full text-left border-collapse text-[12px]">
            <tbody>
              <tr>
                <th class="p-2 w-48">Faculty ID</th>
                <td class="p-2 font-mono font-bold">${escHtml(teacher.id)}</td>
              </tr>
              <tr>
                <th class="p-2">Name</th>
                <td class="p-2 font-bold">${escHtml(teacher.name)}</td>
              </tr>
              <tr>
                <th class="p-2">Department / Subject</th>
                <td class="p-2">${escHtml(teacher.subject)}</td>
              </tr>
              <tr>
                <th class="p-2">Academic Calendar Access</th>
                <td class="p-2 font-bold text-[#1b4d2e]">${teacher.permissions.calendar !== false ? 'Authorized (Add / Edit / Delete)' : 'Restricted'}</td>
              </tr>
            </tbody>
          </table>
        </div>
      `;
    }

    // =========================================================================
    // STUDENT SPECIFIC VIEWS
    // =========================================================================
    function renderStudentProfile() {
      const stu = appState.students.find(s => s.id === currentUser.id);
      if (!stu) return '';
      return `
        <div class="flex flex-col gap-4">
          <div class="border-b border-[#b8c4d0] pb-2.5">
            <h2 class="text-[15px] font-bold text-[#003366]">Student Academic Profile</h2>
          </div>
          <table class="erp-grid w-full text-left border-collapse text-[12px]">
            <tbody>
              <tr>
                <th class="p-2 w-48">Enrollment / Student ID</th>
                <td class="p-2 font-mono font-bold text-[#003366]">${escHtml(stu.id)}</td>
              </tr>
              <tr>
                <th class="p-2">Student Name</th>
                <td class="p-2 font-bold">${escHtml(stu.name)}</td>
              </tr>
              <tr>
                <th class="p-2">Programme / Stream</th>
                <td class="p-2">${escHtml(stu.course)}</td>
              </tr>
              <tr>
                <th class="p-2">Semester &amp; Section</th>
                <td class="p-2">Semester ${escHtml(stu.semester)} &bull; Section ${escHtml(stu.section)}</td>
              </tr>
              <tr>
                <th class="p-2">Class Roll No.</th>
                <td class="p-2">${escHtml(stu.rollNo)}</td>
              </tr>
              <tr>
                <th class="p-2">Registered Email</th>
                <td class="p-2">${escHtml(stu.email)}</td>
              </tr>
            </tbody>
          </table>

          <form autocomplete="off" onsubmit="handleStudentChangePassword(event)" class="bg-[#f8fafc] border border-[#c5cfd9] p-3.5 flex flex-wrap items-end gap-3 text-[12px]">
            <div>
              <label class="block font-bold mb-1">Update Portal Password</label>
              <input id="stu-new-pass" type="text" required placeholder="Enter new password" class="w-56 px-2.5 py-1.5 font-mono" />
            </div>
            <button type="submit" class="uni-btn font-bold px-4 py-1.5">Save Password</button>
          </form>
        </div>
      `;
    }

    function handleStudentChangePassword(e) {
      e.preventDefault();
      const stu = appState.students.find(s => s.id === currentUser.id);
      const val = document.getElementById('stu-new-pass').value.trim();
      if (!stu || !val) return;
      stu.password = val;
      saveState();
      document.getElementById('stu-new-pass').value = '';
      showToast('Your portal password has been updated.', 'success');
    }

    function renderStudentAttendance() {
      const stu = appState.students.find(s => s.id === currentUser.id);
      if (!stu) return '';
      return `
        <div class="flex flex-col gap-4">
          <div class="border-b border-[#b8c4d0] pb-2.5">
            <h2 class="text-[15px] font-bold text-[#003366]">Subject-Wise Attendance Report</h2>
            <p class="text-[12px] text-[#444444]">Minimum 75% attendance is required per subject for semester exam eligibility.</p>
          </div>
          <table class="erp-grid w-full text-left border-collapse text-[12px]">
            <thead>
              <tr>
                <th class="p-2">Subject Code</th>
                <th class="p-2">Subject Name</th>
                <th class="p-2 text-center">Classes Attended</th>
                <th class="p-2 text-center">Total Classes</th>
                <th class="p-2 text-center">Percentage</th>
                <th class="p-2 text-center">Eligibility Status</th>
              </tr>
            </thead>
            <tbody>
              ${appState.subjects.map(sub => {
                const rec = stu.attendance[sub.code] || { attended: 0, total: 40 };
                const pct = rec.total > 0 ? ((rec.attended / rec.total) * 100).toFixed(1) : '0.0';
                const eligible = Number(pct) >= 75;
                return `
                  <tr class="${eligible ? '' : 'bg-[#fff5f5]'}">
                    <td class="p-2 font-mono font-bold">${escHtml(sub.code)}</td>
                    <td class="p-2 font-bold">${escHtml(sub.name)}</td>
                    <td class="p-2 text-center">${rec.attended}</td>
                    <td class="p-2 text-center">${rec.total}</td>
                    <td class="p-2 text-center font-bold ${eligible ? 'text-[#1b4d2e]' : 'text-[#990000]'}">${pct}%</td>
                    <td class="p-2 text-center font-bold ${eligible ? 'text-[#1b4d2e]' : 'text-[#990000]'}">
                      ${eligible ? 'ELIGIBLE' : 'SHORTAGE (<75%)'}
                    </td>
                  </tr>
                `;
              }).join('')}
            </tbody>
          </table>
        </div>
      `;
    }

    function renderStudentMarks() {
      const stu = appState.students.find(s => s.id === currentUser.id);
      if (!stu) return '';
      let backlogs = 0;
      let totalObtained = 0;
      let totalMax = 0;

      const rows = appState.subjects.map(sub => {
        const score = Number(stu.marks[sub.code] || 0);
        totalObtained += score;
        totalMax += sub.maxMarks;
        const pass = score >= sub.passMarks;
        if (!pass) backlogs++;
        return `
          <tr class="${pass ? '' : 'bg-[#fff5f5]'}">
            <td class="p-2 font-mono font-bold">${escHtml(sub.code)}</td>
            <td class="p-2 font-bold">${escHtml(sub.name)}</td>
            <td class="p-2 text-center">${sub.maxMarks}</td>
            <td class="p-2 text-center">${sub.passMarks}</td>
            <td class="p-2 text-center font-bold ${pass ? '' : 'text-[#990000]'}">${score}</td>
            <td class="p-2 text-center font-bold ${pass ? 'text-[#1b4d2e]' : 'text-[#990000]'}">${pass ? 'PASS' : 'BACKLOG'}</td>
          </tr>
        `;
      }).join('');

      const overallFail = appState.subjects.length > 0 && (backlogs / appState.subjects.length) >= 0.5;

      return `
        <div class="flex flex-col gap-4">
          <div class="border-b border-[#b8c4d0] pb-2.5">
            <h2 class="text-[15px] font-bold text-[#003366]">Semester Examination Marks &amp; Result Sheet</h2>
          </div>
          <table class="erp-grid w-full text-left border-collapse text-[12px]">
            <thead>
              <tr>
                <th class="p-2">Code</th>
                <th class="p-2">Subject</th>
                <th class="p-2 text-center">Full Marks</th>
                <th class="p-2 text-center">Pass Marks</th>
                <th class="p-2 text-center">Marks Obtained</th>
                <th class="p-2 text-center">Status</th>
              </tr>
            </thead>
            <tbody>
              ${rows}
              <tr class="bg-[#eef2f6] font-bold">
                <td colspan="2" class="p-2 text-right">Grand Total / Overall Result:</td>
                <td class="p-2 text-center">${totalMax}</td>
                <td class="p-2 text-center">&mdash;</td>
                <td class="p-2 text-center text-[#003366]">${totalObtained}</td>
                <td class="p-2 text-center ${overallFail ? 'text-[#990000]' : 'text-[#1b4d2e]'}">
                  ${overallFail ? 'FAIL' : 'PASS'} (Backlogs: ${backlogs})
                </td>
              </tr>
            </tbody>
          </table>
        </div>
      `;
    }

    function renderStudentAdmitCard() {
      const stu = appState.students.find(s => s.id === currentUser.id);
      if (!stu) return '';
      return `
        <div class="flex flex-col gap-4">
          <div class="border-2 border-[#003366] p-4 bg-white">
            <div class="border-b-2 border-[#003366] pb-2.5 mb-3 text-center">
              <div class="text-[14px] font-bold text-[#003366] uppercase">UNIVERSITY OF ENGINEERING &amp; MANAGEMENT, KOLKATA</div>
              <div class="text-[12px] font-bold text-[#222222] mt-0.5">PROVISIONAL SEMESTER EXAMINATION ADMIT CARD (2026–2027)</div>
            </div>
            <table class="erp-grid w-full text-left border-collapse text-[12px] mb-3">
              <tbody>
                <tr>
                  <th class="p-2 w-40">Candidate Name</th>
                  <td class="p-2 font-bold">${escHtml(stu.name)}</td>
                  <th class="p-2 w-36">Enrollment No.</th>
                  <td class="p-2 font-mono font-bold">${escHtml(stu.id)}</td>
                </tr>
                <tr>
                  <th class="p-2">Programme</th>
                  <td class="p-2">${escHtml(stu.course)}</td>
                  <th class="p-2">Sem / Sec / Roll</th>
                  <td class="p-2">Sem ${escHtml(stu.semester)} / Sec ${escHtml(stu.section)} / Roll ${escHtml(stu.rollNo)}</td>
                </tr>
              </tbody>
            </table>
            <table class="erp-grid w-full text-left border-collapse text-[12px]">
              <thead>
                <tr>
                  <th class="p-2">Paper Code</th>
                  <th class="p-2">Subject Title</th>
                  <th class="p-2 text-center">Attendance %</th>
                  <th class="p-2 text-center">Permitted</th>
                </tr>
              </thead>
              <tbody>
                ${appState.subjects.map(sub => {
                  const rec = stu.attendance[sub.code] || { attended: 0, total: 40 };
                  const pct = rec.total > 0 ? Math.round((rec.attended / rec.total) * 100) : 0;
                  const ok = pct >= 75;
                  return `
                    <tr>
                      <td class="p-2 font-mono font-bold">${escHtml(sub.code)}</td>
                      <td class="p-2">${escHtml(sub.name)}</td>
                      <td class="p-2 text-center">${pct}%</td>
                      <td class="p-2 text-center font-bold ${ok ? 'text-[#1b4d2e]' : 'text-[#990000]'}">${ok ? 'YES' : 'DETAINED'}</td>
                    </tr>
                  `;
                }).join('')}
              </tbody>
            </table>
          </div>
        </div>
      `;
    }

    // Initialize Application on Load
    window.addEventListener('DOMContentLoaded', () => {
      updateClock();
      setInterval(updateClock, 1000);
      generateCaptcha();
    });
