import {
  INITIAL_USERS,
  INITIAL_FACULTY,
  INITIAL_STUDENTS_23E12,
  INITIAL_CUSTOM_COLUMNS_23E12,
  INITIAL_ATTENDANCE_DATA,
  INITIAL_CONGRESS_DATA,
  INITIAL_DRL_STUDENTS,
  DRL_CRITERIA_SCHEMA
} from './initialData.js';
import {
  TASK_STATUS_MAP,
  TASK_TEMPLATES,
  buildInitialTasks,
  buildInitialNotifications,
  buildInitialEvents,
  offsetDateISO
} from './p0Data.js';
import {
  SUPPORT_REQUEST_CATEGORIES,
  buildInitialPolls,
  buildInitialActivities,
  buildInitialStudentRequests,
  buildInitialSupportRequests,
  buildInitialLeadershipState
} from './p1Data.js';
import { buildInitialCommunityPosts } from './p2Data.js';
import {
  ADMIN_UNIT_MAP,
  INSTITUTIONAL_ADMIN_USERS,
  ROUTING_RULES,
  REQUEST_STATUS_MAP,
  MANAGED_CLASSES_CATALOG,
  routeRequestByRule,
  mapSupportCategoryToV3,
  buildInitialInstitutionalRequests,
  buildInitialOfficialAnnouncements
} from './v3Data.js';
import {
  buildInitialWorkflows,
  buildInitialInstSurveys,
  UNIT_PERF_BASELINES,
  buildInitialKnowledgeBase,
  buildInitialPermissionMatrix,
  buildInitialOrgUnits,
  buildInitialAuditLogs,
  buildInitialIntegrations
} from './v3Phase2Data.js';

const STORAGE_KEYS = {
  CURRENT_USER: 'ulis_current_user',
  USERS: 'ulis_users',
  FACULTY: 'ulis_faculty',
  CUSTOM_FACULTY: 'ulis_custom_faculty',
  STUDENTS: 'ulis_students_',
  CUSTOM_COLUMNS: 'ulis_custom_cols_',
  ATTENDANCE: 'ulis_attendance_',
  CONGRESS: 'ulis_congress_',
  DRL: 'ulis_drl_',
  GSHEET_URL: 'ulis_gsheet_',
  TASKS: 'ulis_tasks_',
  NOTIFICATIONS: 'ulis_notifications_',
  EVENTS: 'ulis_events_',
  ROLE_MODE: 'ulis_role_mode',
  DEMO_STUDENT_ID: 'ulis_demo_student_id',
  POLLS: 'ulis_polls_',
  ACTIVITIES: 'ulis_activities_',
  STUDENT_REQUESTS: 'ulis_student_requests_',
  SUPPORT_REQUESTS: 'ulis_support_requests_',
  LEADERSHIP: 'ulis_leadership_',
  COMMUNITY: 'ulis_community_',
  ASSISTANT: 'ulis_assistant_',
  INST_REQUESTS: 'ulis_inst_requests_v3',
  OFFICIAL_ANNS: 'ulis_official_anns_v3',
  ROUTING_RULES: 'ulis_routing_rules_v3',
  WORKFLOWS: 'ulis_workflows_v3',
  INST_SURVEYS: 'ulis_inst_surveys_v3',
  KNOWLEDGE_BASE: 'ulis_kb_v3',
  PERMISSIONS: 'ulis_permissions_v3',
  ORG_UNITS: 'ulis_orgs_v3',
  AUDIT_LOGS: 'ulis_audit_logs_v3',
  SYSTEM_BANNER: 'ulis_system_banner_v3',
  INTEGRATIONS: 'ulis_integrations_v3'
};

export const Storage = {
  init() {
    const DB_VERSION = 'v3_roster_pob_only';
    const isNewVersion = localStorage.getItem('ulis_db_version') !== DB_VERSION;

    if (isNewVersion || !localStorage.getItem(STORAGE_KEYS.USERS)) {
      localStorage.setItem(STORAGE_KEYS.USERS, JSON.stringify(INITIAL_USERS));
      localStorage.setItem(STORAGE_KEYS.FACULTY, JSON.stringify(INITIAL_FACULTY));
      localStorage.setItem(STORAGE_KEYS.STUDENTS + '23E12', JSON.stringify(INITIAL_STUDENTS_23E12));
      localStorage.setItem(STORAGE_KEYS.CUSTOM_COLUMNS + '23E12', JSON.stringify(INITIAL_CUSTOM_COLUMNS_23E12));
      localStorage.setItem(STORAGE_KEYS.ATTENDANCE + '23E12', JSON.stringify({
        activeCourseId: 'course-default-1',
        courses: [{
          id: 'course-default-1',
          courseId: INITIAL_ATTENDANCE_DATA.courseId,
          courseName: INITIAL_ATTENDANCE_DATA.courseName,
          totalWeeks: INITIAL_ATTENDANCE_DATA.totalWeeks,
          absenceThresholdPct: INITIAL_ATTENDANCE_DATA.absenceThresholdPct,
          records: JSON.parse(JSON.stringify(INITIAL_ATTENDANCE_DATA.records))
        }]
      }));
      localStorage.setItem(STORAGE_KEYS.CONGRESS + '23E12', JSON.stringify(INITIAL_CONGRESS_DATA));
      localStorage.setItem(STORAGE_KEYS.DRL + '23E12', JSON.stringify(INITIAL_DRL_STUDENTS));
      localStorage.setItem('ulis_db_version', DB_VERSION);
    }

    // Do not force auto-login so the modern Login & MFA component is shown on initial visit
  },

  getCurrentUser() {
    const data = localStorage.getItem(STORAGE_KEYS.CURRENT_USER);
    return data ? JSON.parse(data) : null;
  },

  setCurrentUser(user) {
    if (user) {
      localStorage.setItem(STORAGE_KEYS.CURRENT_USER, JSON.stringify(user));
    } else {
      localStorage.removeItem(STORAGE_KEYS.CURRENT_USER);
    }
  },

  getUsers() {
    const users = JSON.parse(localStorage.getItem(STORAGE_KEYS.USERS) || '[]');
    let changed = false;
    INITIAL_USERS.forEach(initUser => {
      if (initUser.role === 'student' && !users.some(u => u.username === initUser.username)) {
        users.push(initUser);
        changed = true;
      }
    });
    INSTITUTIONAL_ADMIN_USERS.forEach(adminUser => {
      if (!users.some(u => u.username === adminUser.username)) {
        users.push(adminUser);
        changed = true;
      }
    });
    // Ensure existing admin_cthssv carries its scoped unitId
    const cthssvIdx = users.findIndex(u => u.username === 'admin_cthssv');
    if (cthssvIdx !== -1 && !users[cthssvIdx].adminUnitId) {
      users[cthssvIdx] = { ...users[cthssvIdx], adminUnitId: 'ctcthssv' };
      changed = true;
    }
    if (changed) {
      localStorage.setItem(STORAGE_KEYS.USERS, JSON.stringify(users));
    }
    return users;
  },

  updateUser(updatedUser) {
    const users = this.getUsers().map(u => u.username === updatedUser.username ? updatedUser : u);
    localStorage.setItem(STORAGE_KEYS.USERS, JSON.stringify(users));
    const curr = this.getCurrentUser();
    if (curr && curr.username === updatedUser.username) {
      this.setCurrentUser(updatedUser);
    }
  },

  registerUser(userData) {
    const users = this.getUsers();
    if (users.some(u => u.username === userData.username)) {
      throw new Error('Tên tài khoản đã tồn tại trên hệ thống!');
    }
    const newUser = {
      ...userData,
      status: 'pending',
      role: 'monitor',
      activationCode: 'ULIS-' + Math.floor(1000 + Math.random() * 9000),
      signature: null
    };
    users.push(newUser);
    localStorage.setItem(STORAGE_KEYS.USERS, JSON.stringify(users));
    return newUser;
  },

  // Faculty methods
  getFaculty(classId) {
    const key = STORAGE_KEYS.CUSTOM_FACULTY + (classId || 'default');
    const existing = localStorage.getItem(key);
    const standard = JSON.parse(localStorage.getItem(STORAGE_KEYS.FACULTY) || '[]');
    if (!existing) {
      localStorage.setItem(key, JSON.stringify(standard));
      return standard;
    }
    const list = JSON.parse(existing);
    // If standard items were never merged into this class's storage
    const hasStandard = list.some(f => (f.id && f.id.startsWith('fac-1')) || !f.isCustom);
    if (!hasStandard && standard.length > 0 && list.length === 0) {
      localStorage.setItem(key, JSON.stringify(standard));
      return standard;
    }
    return list;
  },

  setFaculty(classId, list) {
    const key = STORAGE_KEYS.CUSTOM_FACULTY + (classId || 'default');
    localStorage.setItem(key, JSON.stringify(list));
    return list;
  },

  addCustomFaculty(classId, facultyData) {
    const facultyList = this.getFaculty(classId);
    const newFaculty = {
      ...facultyData,
      id: 'fac-custom-' + Date.now(),
      isCustom: true
    };
    facultyList.push(newFaculty);
    const key = STORAGE_KEYS.CUSTOM_FACULTY + (classId || 'default');
    localStorage.setItem(key, JSON.stringify(facultyList));
    return newFaculty;
  },

  updateFaculty(classId, facultyId, updatedData) {
    const facultyList = this.getFaculty(classId);
    const idx = facultyList.findIndex(f => f.id === facultyId);
    if (idx !== -1) {
      facultyList[idx] = {
        ...facultyList[idx],
        ...updatedData
      };
      const key = STORAGE_KEYS.CUSTOM_FACULTY + (classId || 'default');
      localStorage.setItem(key, JSON.stringify(facultyList));
      return facultyList[idx];
    }
    return null;
  },

  deleteFaculty(classId, facultyId) {
    let facultyList = this.getFaculty(classId);
    facultyList = facultyList.filter(f => f.id !== facultyId);
    const key = STORAGE_KEYS.CUSTOM_FACULTY + (classId || 'default');
    localStorage.setItem(key, JSON.stringify(facultyList));
    return facultyList;
  },

  deleteCustomFaculty(classId, facultyId) {
    return this.deleteFaculty(classId, facultyId);
  },

  // Students & Class Roster methods
  getStudents(classId) {
    const raw = JSON.parse(localStorage.getItem(STORAGE_KEYS.STUDENTS + classId) || '[]');
    return raw.map(s => ({ ...s, pob: s.pob || '' }));
  },

  setStudents(classId, students) {
    // Re-index order 1 to N
    const reordered = students.map((s, idx) => ({ ...s, order: idx + 1 }));
    localStorage.setItem(STORAGE_KEYS.STUDENTS + classId, JSON.stringify(reordered));
    return reordered;
  },

  addStudent(classId, student) {
    const students = this.getStudents(classId);
    const newStudent = {
      ...student,
      id: 'st-' + Date.now(),
      order: students.length + 1,
      classId,
      customFields: student.customFields || {}
    };
    students.push(newStudent);
    this.setStudents(classId, students);
    return newStudent;
  },

  updateStudent(classId, updatedStudent) {
    const students = this.getStudents(classId).map(s => s.id === updatedStudent.id ? updatedStudent : s);
    return this.setStudents(classId, students);
  },

  deleteStudent(classId, studentId) {
    const students = this.getStudents(classId).filter(s => s.id !== studentId);
    return this.setStudents(classId, students);
  },

  // Custom Columns
  getCustomColumns(classId) {
    return JSON.parse(localStorage.getItem(STORAGE_KEYS.CUSTOM_COLUMNS + classId) || '[]');
  },

  addCustomColumn(classId, col) {
    const cols = this.getCustomColumns(classId);
    if (cols.some(c => c.key === col.key)) {
      throw new Error('Mã trường thông tin đã tồn tại!');
    }
    cols.push(col);
    localStorage.setItem(STORAGE_KEYS.CUSTOM_COLUMNS + classId, JSON.stringify(cols));
    return cols;
  },

  deleteCustomColumn(classId, colKey) {
    const cols = this.getCustomColumns(classId).filter(c => c.key !== colKey);
    localStorage.setItem(STORAGE_KEYS.CUSTOM_COLUMNS + classId, JSON.stringify(cols));
    // Also clean up student custom fields
    const students = this.getStudents(classId).map(s => {
      const customFields = { ...s.customFields };
      delete customFields[colKey];
      return { ...s, customFields };
    });
    this.setStudents(classId, students);
    return cols;
  },

  restoreCustomColumn(classId, col, studentValues = {}, insertIndex = -1) {
    const cols = this.getCustomColumns(classId).filter(c => c.key !== col.key);
    if (insertIndex >= 0 && insertIndex <= cols.length) {
      cols.splice(insertIndex, 0, col);
    } else {
      cols.push(col);
    }
    localStorage.setItem(STORAGE_KEYS.CUSTOM_COLUMNS + classId, JSON.stringify(cols));

    // Restore student values if any were backed up
    if (studentValues && Object.keys(studentValues).length > 0) {
      const students = this.getStudents(classId).map(s => {
        const customFields = { ...(s.customFields || {}) };
        if (studentValues[s.id] !== undefined) {
          customFields[col.key] = studentValues[s.id];
        }
        return { ...s, customFields };
      });
      this.setStudents(classId, students);
    }
    return cols;
  },

  // Google Sheet Class Survey URL
  getGSheetUrl(classId) {
    return localStorage.getItem(STORAGE_KEYS.GSHEET_URL + classId) || '';
  },

  setGSheetUrl(classId, url) {
    localStorage.setItem(STORAGE_KEYS.GSHEET_URL + classId, url.trim());
    return url.trim();
  },

  // Rule-Based Validation Engine for Class Roster
  validateStudentRoster(students, customCols = []) {
    const errors = [];
    const studentErrorsMap = {}; // student.id -> array of issues
    const mssvCounts = {};

    const normalizeText = (str) => String(str || '')
      .toLowerCase()
      .normalize('NFD')
      .replace(/[\u0300-\u036f]/g, '')
      .replace(/đ/g, 'd')
      .replace(/[^a-z0-9]/g, ' ')
      .replace(/\s+/g, ' ')
      .trim();

    const isPhoneCol = (label) => {
      const norm = normalizeText(label);
      return /\b(sdt|so dien thoai|dien thoai|phone|zalo|mobile|di dong|hotline)\b/.test(norm);
    };

    const isEmailCol = (label) => {
      const norm = normalizeText(label);
      return /\b(email|e mail|mail|thu dien tu)\b/.test(norm);
    };

    const isRequiredCustomCol = (label) => {
      const raw = String(label || '');
      const norm = normalizeText(raw);
      return raw.includes('*') || norm.includes('bat buoc');
    };

    const isValidVnPhone = (val) => {
      const cleaned = String(val || '').trim().replace(/[\s.\-()]/g, '');
      if (!cleaned) return true;
      // Only allow optional leading + and digits
      if (!/^\+?\d+$/.test(cleaned)) return false;
      let normalized = cleaned;
      if (normalized.startsWith('+84')) {
        normalized = '0' + normalized.slice(3);
      } else if (normalized.startsWith('84') && normalized.length >= 11) {
        normalized = '0' + normalized.slice(2);
      }
      // Vietnamese mobile (03, 05, 07, 08, 09 + 8 digits = 10 digits) or landline (02 + 8-9 digits)
      return /^0(3|5|7|8|9)\d{8}$/.test(normalized) || /^02\d{8,9}$/.test(normalized);
    };

    const isValidEmail = (val) => {
      const s = String(val || '').trim();
      if (!s) return true;
      if (s.includes('..') || /\s/.test(s)) return false;
      return /^[^\s@]+@[^\s@]+\.[^\s@]{2,}$/.test(s);
    };

    const isValidDob = (val) => {
      const s = String(val || '').trim();
      if (!s) return true;
      let y, m, d;
      const iso = s.match(/^(\d{4})[-/.](\d{1,2})[-/.](\d{1,2})$/);
      const dmy = s.match(/^(\d{1,2})[-/.](\d{1,2})[-/.](\d{4})$/);
      if (iso) {
        y = parseInt(iso[1], 10);
        m = parseInt(iso[2], 10);
        d = parseInt(iso[3], 10);
      } else if (dmy) {
        d = parseInt(dmy[1], 10);
        m = parseInt(dmy[2], 10);
        y = parseInt(dmy[3], 10);
      } else {
        return false;
      }
      if (y < 1990 || y > 2012 || m < 1 || m > 12 || d < 1 || d > 31) return false;
      const dt = new Date(y, m - 1, d);
      return dt.getFullYear() === y && dt.getMonth() === m - 1 && dt.getDate() === d;
    };

    (students || []).forEach(s => {
      const normId = String(s.studentId || '').trim().toLowerCase();
      if (normId) {
        mssvCounts[normId] = (mssvCounts[normId] || 0) + 1;
      }
    });

    (students || []).forEach(s => {
      const issues = [];
      const rawMssv = String(s.studentId || '').trim();
      const normMssv = rawMssv.toLowerCase();

      // 1. Missing required fields (Họ và tên, MSSV, Ngày sinh, Nơi sinh)
      if (!s.fullName || String(s.fullName).trim() === '') {
        issues.push({ field: 'fullName', type: 'missing', subtype: 'required', label: 'Thiếu Họ tên', message: 'Thiếu Họ và tên (trường bắt buộc)' });
      }
      if (!rawMssv) {
        issues.push({ field: 'studentId', type: 'missing', subtype: 'required', label: 'Thiếu MSSV', message: 'Thiếu MSSV (trường bắt buộc)' });
      }
      if (!s.dob || String(s.dob).trim() === '') {
        issues.push({ field: 'dob', type: 'missing', subtype: 'required', label: 'Thiếu Ngày sinh', message: 'Thiếu Ngày sinh (trường bắt buộc)' });
      }
      if (!s.pob || String(s.pob).trim() === '') {
        issues.push({ field: 'pob', type: 'missing', subtype: 'required', label: 'Thiếu Nơi sinh', message: 'Thiếu Nơi sinh (trường bắt buộc)' });
      }

      // 2. Duplicate MSSV
      if (normMssv && mssvCounts[normMssv] > 1) {
        issues.push({
          field: 'studentId',
          type: 'duplicate',
          subtype: 'duplicate_mssv',
          label: 'Trùng MSSV',
          message: `Trùng MSSV (${rawMssv}) — xuất hiện ${mssvCounts[normMssv]} lần trong danh sách`
        });
      }

      // 3. Format validations
      if (s.dob && String(s.dob).trim() !== '' && !isValidDob(s.dob)) {
        issues.push({
          field: 'dob',
          type: 'format',
          subtype: 'dob',
          label: 'Sai Ngày sinh',
          message: `Ngày sinh "${s.dob}" không hợp lệ (năm sinh 1990–2012)`
        });
      }

      if (s.phone && String(s.phone).trim() !== '' && !isValidVnPhone(s.phone)) {
        issues.push({
          field: 'phone',
          type: 'format',
          subtype: 'phone',
          label: 'Sai định dạng SĐT',
          message: `Số điện thoại "${s.phone}" không hợp lệ (cần 10 số VN bắt đầu bằng 03/05/07/08/09 hoặc +84...)`
        });
      }

      if (s.email && String(s.email).trim() !== '' && !isValidEmail(s.email)) {
        issues.push({
          field: 'email',
          type: 'format',
          subtype: 'email',
          label: 'Sai định dạng Email',
          message: `Email "${s.email}" không đúng định dạng (ví dụ: ten@vnu.edu.vn)`
        });
      }

      // 4. Custom columns check (required columns marked with * / bắt buộc, plus phone/email format columns)
      (customCols || []).forEach(col => {
        if (col.type === 'checkbox') return;
        const val = s.customFields ? s.customFields[col.key] : '';
        const strVal = (val !== undefined && val !== null) ? String(val).trim() : '';

        if (isRequiredCustomCol(col.label) && !strVal) {
          issues.push({
            field: col.key,
            colLabel: col.label,
            type: 'missing',
            subtype: 'required',
            label: `Thiếu ${col.label}`,
            message: `Thiếu "${col.label}" (trường bắt buộc)`
          });
        }

        if (strVal) {
          if (isPhoneCol(col.label) && !isValidVnPhone(strVal)) {
            issues.push({
              field: col.key,
              colLabel: col.label,
              type: 'format',
              subtype: 'phone',
              label: `Sai SĐT (${col.label})`,
              message: `Cột "${col.label}": SĐT "${strVal}" không hợp lệ (cần 10 số VN hoặc +84...)`
            });
          } else if (isEmailCol(col.label) && !isValidEmail(strVal)) {
            issues.push({
              field: col.key,
              colLabel: col.label,
              type: 'format',
              subtype: 'email',
              label: `Sai Email (${col.label})`,
              message: `Cột "${col.label}": Email "${strVal}" không đúng định dạng`
            });
          }
        }
      });

      if (issues.length > 0) {
        studentErrorsMap[s.id] = issues;
        issues.forEach(iss => {
          errors.push({
            id: s.id,
            order: s.order,
            studentId: rawMssv || `#${s.order}`,
            studentName: s.fullName || 'Chưa nhập tên',
            ...iss
          });
        });
      }
    });

    const summary = {
      totalStudents: (students || []).length,
      invalidCount: Object.keys(studentErrorsMap).length,
      missingFields: errors.filter(e => e.type === 'missing').length,
      duplicates: errors.filter(e => e.type === 'duplicate').length,
      formatErrors: errors.filter(e => e.type === 'format').length,
      phoneErrors: errors.filter(e => e.subtype === 'phone').length,
      emailErrors: errors.filter(e => e.subtype === 'email').length,
      dobErrors: errors.filter(e => e.subtype === 'dob').length,
      allErrors: errors,
      studentErrorsMap
    };

    return summary;
  },

  // Attendance (Multi-Subject Tabs)
  getAttendanceStore(classId) {
    const raw = localStorage.getItem(STORAGE_KEYS.ATTENDANCE + classId);
    if (!raw) {
      const defaultStore = {
        activeCourseId: 'course-default-1',
        courses: [{
          id: 'course-default-1',
          courseId: INITIAL_ATTENDANCE_DATA.courseId,
          courseName: INITIAL_ATTENDANCE_DATA.courseName,
          totalWeeks: INITIAL_ATTENDANCE_DATA.totalWeeks || 15,
          absenceThresholdPct: INITIAL_ATTENDANCE_DATA.absenceThresholdPct || 20,
          records: JSON.parse(JSON.stringify(INITIAL_ATTENDANCE_DATA.records || {}))
        }]
      };
      localStorage.setItem(STORAGE_KEYS.ATTENDANCE + classId, JSON.stringify(defaultStore));
      return defaultStore;
    }

    const parsed = JSON.parse(raw);
    // Migrate legacy single-course attendance format automatically
    if (!Array.isArray(parsed.courses)) {
      const migratedStore = {
        activeCourseId: 'course-default-1',
        courses: [{
          id: 'course-default-1',
          courseId: parsed.courseId || 'SUBJ-01',
          courseName: parsed.courseName || 'Kỹ năng Viết 3 (ENG2012)',
          totalWeeks: parsed.totalWeeks || 15,
          absenceThresholdPct: parsed.absenceThresholdPct || 20,
          records: parsed.records || {}
        }]
      };
      localStorage.setItem(STORAGE_KEYS.ATTENDANCE + classId, JSON.stringify(migratedStore));
      return migratedStore;
    }

    if (parsed.courses.length === 0) {
      parsed.courses.push({
        id: 'course-' + Date.now(),
        courseId: 'SUBJ-01',
        courseName: 'Môn học 1',
        totalWeeks: 15,
        absenceThresholdPct: 20,
        records: {}
      });
    }

    if (!parsed.activeCourseId || !parsed.courses.some(c => c.id === parsed.activeCourseId)) {
      parsed.activeCourseId = parsed.courses[0].id;
    }

    return parsed;
  },

  saveAttendanceStore(classId, store) {
    localStorage.setItem(STORAGE_KEYS.ATTENDANCE + classId, JSON.stringify(store));
  },

  getAttendance(classId) {
    const store = this.getAttendanceStore(classId);
    return store.courses.find(c => c.id === store.activeCourseId) || store.courses[0];
  },

  saveAttendance(classId, data) {
    const store = this.getAttendanceStore(classId);
    const targetId = data.id || store.activeCourseId;
    const idx = store.courses.findIndex(c => c.id === targetId);
    if (idx !== -1) {
      store.courses[idx] = { ...store.courses[idx], ...data };
    } else {
      store.courses.push({ ...data, id: targetId });
      store.activeCourseId = targetId;
    }
    this.saveAttendanceStore(classId, store);
  },

  setActiveAttendanceCourse(classId, courseId) {
    const store = this.getAttendanceStore(classId);
    if (store.courses.some(c => c.id === courseId)) {
      store.activeCourseId = courseId;
      this.saveAttendanceStore(classId, store);
    }
    return store;
  },

  addAttendanceCourse(classId, { courseName, totalWeeks = 15, absenceThresholdPct = 20 }) {
    const store = this.getAttendanceStore(classId);
    const newId = 'course-' + Date.now() + '-' + Math.floor(Math.random() * 1000);
    const newCourse = {
      id: newId,
      courseId: newId,
      courseName: courseName.trim() || `Môn học ${store.courses.length + 1}`,
      totalWeeks: Number(totalWeeks) || 15,
      absenceThresholdPct: Number(absenceThresholdPct) || 20,
      records: {}
    };
    store.courses.push(newCourse);
    store.activeCourseId = newId;
    this.saveAttendanceStore(classId, store);
    return newCourse;
  },

  renameAttendanceCourse(classId, courseId, newName) {
    const store = this.getAttendanceStore(classId);
    const course = store.courses.find(c => c.id === courseId);
    if (course && newName.trim()) {
      course.courseName = newName.trim();
      this.saveAttendanceStore(classId, store);
      return true;
    }
    return false;
  },

  deleteAttendanceCourse(classId, courseId) {
    const store = this.getAttendanceStore(classId);
    if (store.courses.length <= 1) return false;
    store.courses = store.courses.filter(c => c.id !== courseId);
    if (store.activeCourseId === courseId) {
      store.activeCourseId = store.courses[0].id;
    }
    this.saveAttendanceStore(classId, store);
    return true;
  },

  // Congress Dossier
  getCongress(classId) {
    const data = localStorage.getItem(STORAGE_KEYS.CONGRESS + classId);
    return data ? JSON.parse(data) : { ...INITIAL_CONGRESS_DATA };
  },

  saveCongress(classId, data) {
    localStorage.setItem(STORAGE_KEYS.CONGRESS + classId, JSON.stringify(data));
  },

  // DRL
  getDrlSchema() {
    return DRL_CRITERIA_SCHEMA;
  },

  calculateDrlTotals(details = {}) {
    const num = (k) => Number(details[k]) || 0;
    const c1_5 = Math.min(8, Math.max(0, num('c1_5_kqht') + num('c1_5_nckh')));
    const tc1 = Math.min(20, Math.max(0, num('c1_1') + num('c1_2') + num('c1_3') + num('c1_4') + c1_5));

    const tc2Raw = num('c2_1') + num('c2_2') + num('c2_vp_thi') + num('c2_kl');
    const tc2 = Math.min(25, Math.max(0, tc2Raw));

    const c3_1_net = Math.min(10, Math.max(0, num('c3_1') + num('c3_1_shcd') + num('c3_1_khong_tg')));
    const tc3 = Math.min(20, Math.max(0, c3_1_net + num('c3_2') + num('c3_3')));

    const tc4 = Math.min(25, Math.max(0, num('c4_1') + num('c4_2') + num('c4_3')));
    const tc5 = Math.min(10, Math.max(0, num('c5_1') + num('c5_2') + num('c5_3') + num('c5_4')));
    const total = tc1 + tc2 + tc3 + tc4 + tc5;

    return { c1_5, c3_1_net, tc1, tc2, tc3, tc4, tc5, total };
  },

  normalizeDrlRecord(rec) {
    if (!rec) return rec;
    const initMatch = INITIAL_DRL_STUDENTS.find(item => item.id === rec.id);
    if (rec.selfDetails && rec.monitorDetails) {
      const selfTotals = this.calculateDrlTotals(rec.selfDetails);
      const monTotals = this.calculateDrlTotals(rec.monitorDetails);
      return {
        ...rec,
        selfScores: { tc1: selfTotals.tc1, tc2: selfTotals.tc2, tc3: selfTotals.tc3, tc4: selfTotals.tc4, tc5: selfTotals.tc5 },
        monitorScores: { tc1: monTotals.tc1, tc2: monTotals.tc2, tc3: monTotals.tc3, tc4: monTotals.tc4, tc5: monTotals.tc5 }
      };
    }

    // Upgrade legacy flat-criteria record seamlessly
    if (initMatch) {
      return JSON.parse(JSON.stringify(initMatch));
    }

    const s = rec.selfScores || {};
    const m = rec.monitorScores || {};
    const buildDetailsFromFlat = (scores) => ({
      c1_1: scores.tc1 !== null && scores.tc1 !== undefined ? Math.min(3, Number(scores.tc1) || 0) : null,
      c1_2: scores.tc1 !== null && scores.tc1 !== undefined ? Math.min(3, Math.max(0, (Number(scores.tc1) || 0) - 3)) : null,
      c1_3: scores.tc1 !== null && scores.tc1 !== undefined ? Math.min(3, Math.max(0, (Number(scores.tc1) || 0) - 6)) : null,
      c1_4: scores.tc1 !== null && scores.tc1 !== undefined ? Math.min(3, Math.max(0, (Number(scores.tc1) || 0) - 9)) : null,
      c1_5_kqht: scores.tc1 !== null && scores.tc1 !== undefined ? Math.min(4, Math.max(0, (Number(scores.tc1) || 0) - 12)) : 0,
      c1_5_nckh: scores.tc1 !== null && scores.tc1 !== undefined ? Math.min(4, Math.max(0, (Number(scores.tc1) || 0) - 16)) : 0,
      c2_1: scores.tc2 !== null && scores.tc2 !== undefined ? Math.min(15, Number(scores.tc2) || 0) : null,
      c2_2: scores.tc2 !== null && scores.tc2 !== undefined ? Math.min(10, Math.max(0, (Number(scores.tc2) || 0) - 15)) : null,
      c2_vp_thi: 0,
      c2_kl: 0,
      c3_1: scores.tc3 !== null && scores.tc3 !== undefined ? Math.min(10, Number(scores.tc3) || 0) : null,
      c3_1_shcd: 0,
      c3_1_khong_tg: 0,
      c3_2: scores.tc3 !== null && scores.tc3 !== undefined ? Math.min(5, Math.max(0, (Number(scores.tc3) || 0) - 10)) : null,
      c3_3: scores.tc3 !== null && scores.tc3 !== undefined ? Math.min(5, Math.max(0, (Number(scores.tc3) || 0) - 15)) : null,
      c4_1: scores.tc4 !== null && scores.tc4 !== undefined ? Math.min(10, Number(scores.tc4) || 0) : null,
      c4_2: scores.tc4 !== null && scores.tc4 !== undefined ? Math.min(10, Math.max(0, (Number(scores.tc4) || 0) - 10)) : null,
      c4_3: scores.tc4 !== null && scores.tc4 !== undefined ? Math.min(5, Math.max(0, (Number(scores.tc4) || 0) - 20)) : null,
      c5_1: scores.tc5 !== null && scores.tc5 !== undefined ? Math.min(3, Number(scores.tc5) || 0) : null,
      c5_2: scores.tc5 !== null && scores.tc5 !== undefined ? Math.min(2, Math.max(0, (Number(scores.tc5) || 0) - 3)) : null,
      c5_3: scores.tc5 !== null && scores.tc5 !== undefined ? Math.min(2, Math.max(0, (Number(scores.tc5) || 0) - 5)) : null,
      c5_4: scores.tc5 !== null && scores.tc5 !== undefined ? Math.min(3, Math.max(0, (Number(scores.tc5) || 0) - 7)) : null
    });

    const selfDetails = buildDetailsFromFlat(s);
    const monitorDetails = buildDetailsFromFlat(m);
    return {
      ...rec,
      selfDetails,
      monitorDetails
    };
  },

  getDrl(classId) {
    const data = localStorage.getItem(STORAGE_KEYS.DRL + classId);
    const rawList = data ? JSON.parse(data) : JSON.parse(JSON.stringify(INITIAL_DRL_STUDENTS));
    const normalized = rawList.map(r => this.normalizeDrlRecord(r));
    if (data && rawList.some(r => !r.selfDetails || !r.monitorDetails)) {
      localStorage.setItem(STORAGE_KEYS.DRL + classId, JSON.stringify(normalized));
    }
    return normalized;
  },

  saveDrl(classId, list) {
    localStorage.setItem(STORAGE_KEYS.DRL + classId, JSON.stringify(list));
  },

  // DRL Anomaly Detection Engine
  validateDrlRecord(record) {
    const anomalies = [];
    if (!record) return { isValid: false, anomalies: [], calculatedSum: 0 };

    if (!record.studentId || !record.name || !record.dob) {
      anomalies.push({ type: 'missing_info', message: 'Thiếu thông tin cá nhân (MSSV, Họ tên hoặc Ngày sinh)' });
    }

    const details = record.selfDetails || {};
    const requiredSubKeys = [
      { key: 'c1_1', code: '1.1' },
      { key: 'c1_2', code: '1.2' },
      { key: 'c1_3', code: '1.3' },
      { key: 'c1_4', code: '1.4' },
      { key: 'c2_1', code: '2.1' },
      { key: 'c2_2', code: '2.2' },
      { key: 'c3_1', code: '3.1' },
      { key: 'c3_2', code: '3.2' },
      { key: 'c3_3', code: '3.3' },
      { key: 'c4_1', code: '4.1' },
      { key: 'c4_2', code: '4.2' },
      { key: 'c4_3', code: '4.3' },
      { key: 'c5_1', code: '5.1' },
      { key: 'c5_2', code: '5.2' },
      { key: 'c5_3', code: '5.3' },
      { key: 'c5_4', code: '5.4' }
    ];

    const missingCodes = requiredSubKeys
      .filter(item => details[item.key] === null || details[item.key] === undefined || details[item.key] === '')
      .map(item => item.code);

    if (missingCodes.length > 0) {
      anomalies.push({
        type: 'unassessed_criteria',
        message: `Sinh viên chưa tự chấm điểm các tiêu chí: ${missingCodes.join(', ')}`
      });
    }

    const totals = this.calculateDrlTotals(details);
    const calculatedSum = totals.total;
    if (record.selfReportedTotal !== undefined && record.selfReportedTotal !== null && Number(record.selfReportedTotal) !== calculatedSum) {
      anomalies.push({
        type: 'sum_mismatch',
        message: `Lỗi cộng sai tổng điểm! Tự khai ${record.selfReportedTotal}đ, thực tế tổng các tiêu chí là ${calculatedSum}đ`
      });
    }

    if (!record.studentSigned) {
      anomalies.push({ type: 'unsigned', message: 'Sinh viên chưa ký tên xác nhận vào phiếu' });
    }

    return {
      isValid: anomalies.length === 0,
      anomalies,
      calculatedSum
    };
  },

  // -------------------------------------------------------------
  // V2.0 PRIORITY P0: ROLE SWITCHER, TASKS, NOTIFICATIONS, EVENTS
  // -------------------------------------------------------------
  /**
   * @param {any} [user]
   */
  getRoleMode(user = null) {
    const activeUser = user || this.getCurrentUser();
    if (activeUser && activeUser.role === 'student') {
      return 'student';
    }
    const mode = localStorage.getItem(STORAGE_KEYS.ROLE_MODE);
    return mode === 'student' ? 'student' : 'monitor';
  },

  /**
   * @param {string} mode
   * @param {any} [user]
   */
  setRoleMode(mode, user = null) {
    const activeUser = user || this.getCurrentUser();
    if (activeUser && activeUser.role === 'student') {
      localStorage.setItem(STORAGE_KEYS.ROLE_MODE, 'student');
      return 'student';
    }
    const normalized = mode === 'student' ? 'student' : 'monitor';
    localStorage.setItem(STORAGE_KEYS.ROLE_MODE, normalized);
    return normalized;
  },

  getDemoStudentId(classId = '23E12') {
    const saved = localStorage.getItem(STORAGE_KEYS.DEMO_STUDENT_ID);
    const students = this.getStudents(classId);
    if (saved && students.some(s => s.studentId === saved)) return saved;
    const preferred = students.find(s => s.studentId === '23040120') || students.find(s => s.studentId !== '23040112') || students[0];
    const fallback = preferred ? preferred.studentId : '23040115';
    localStorage.setItem(STORAGE_KEYS.DEMO_STUDENT_ID, fallback);
    return fallback;
  },

  setDemoStudentId(studentId) {
    if (studentId) {
      localStorage.setItem(STORAGE_KEYS.DEMO_STUDENT_ID, studentId);
    }
  },

  getTodayISO() {
    return offsetDateISO(0);
  },

  getEffectiveTaskStatus(task) {
    if (!task) return 'todo';
    if (task.status === 'done') return 'done';
    if (task.status === 'overdue') return 'overdue';
    if (task.deadline && task.deadline < this.getTodayISO() && task.status !== 'review') {
      return 'overdue';
    }
    return task.status || 'todo';
  },

  getTasks(classId) {
    const key = STORAGE_KEYS.TASKS + (classId || '23E12');
    const raw = localStorage.getItem(key);
    if (!raw) {
      const seed = buildInitialTasks(classId || '23E12');
      localStorage.setItem(key, JSON.stringify(seed));
      return seed;
    }
    try {
      const parsed = JSON.parse(raw);
      return Array.isArray(parsed) ? parsed : [];
    } catch {
      const seed = buildInitialTasks(classId || '23E12');
      localStorage.setItem(key, JSON.stringify(seed));
      return seed;
    }
  },

  saveTasks(classId, tasks) {
    const key = STORAGE_KEYS.TASKS + (classId || '23E12');
    localStorage.setItem(key, JSON.stringify(tasks));
  },

  addTask(classId, payload, actorName = 'Lớp trưởng') {
    const tasks = this.getTasks(classId);
    const nowIso = new Date().toISOString();
    const newTask = {
      id: `tsk_${Date.now()}_${Math.random().toString(36).slice(2, 6)}`,
      title: (payload.title || '').trim(),
      description: (payload.description || '').trim(),
      category: payload.category || 'hanh_chinh',
      status: payload.status || 'todo',
      assigneeId: payload.assigneeId || '',
      collaboratorIds: Array.isArray(payload.collaboratorIds) ? payload.collaboratorIds.filter(Boolean) : [],
      deadline: payload.deadline || offsetDateISO(7),
      attachment: (payload.attachment || '').trim(),
      attachmentName: (payload.attachmentName || '').trim(),
      source: payload.source || 'manual',
      createdAt: nowIso,
      updatedAt: nowIso,
      comments: [],
      history: [
        {
          id: `his_${Date.now()}`,
          actor: actorName,
          action: 'Tạo công việc mới',
          at: nowIso
        }
      ]
    };
    tasks.unshift(newTask);
    this.saveTasks(classId, tasks);
    return newTask;
  },

  updateTask(classId, taskId, updates, actorName = 'Lớp trưởng', customAction = '') {
    const tasks = this.getTasks(classId);
    const idx = tasks.findIndex(t => t.id === taskId);
    if (idx === -1) return null;

    const current = tasks[idx];
    const nowIso = new Date().toISOString();
    const logs = [];

    if (customAction) {
      logs.push(customAction);
    } else {
      if (updates.status && updates.status !== current.status) {
        const oldLabel = (TASK_STATUS_MAP[current.status] || {}).label || current.status;
        const newLabel = (TASK_STATUS_MAP[updates.status] || {}).label || updates.status;
        logs.push(`Đổi trạng thái: ${oldLabel} → ${newLabel}`);
      }
      if (updates.assigneeId !== undefined && updates.assigneeId !== current.assigneeId) {
        const students = this.getStudents(classId);
        const st = students.find(s => s.studentId === updates.assigneeId);
        logs.push(`Chuyển người phụ trách sang ${st ? st.fullName : (updates.assigneeId || 'Chưa phân công')}`);
      }
      if (updates.deadline !== undefined && updates.deadline !== current.deadline) {
        logs.push(`Cập nhật hạn hoàn thành thành ${updates.deadline}`);
      }
      if (
        (updates.title !== undefined && updates.title !== current.title) ||
        (updates.description !== undefined && updates.description !== current.description)
      ) {
        logs.push('Chỉnh sửa nội dung công việc');
      }
    }

    const updated = {
      ...current,
      ...updates,
      updatedAt: nowIso,
      history: [
        ...(Array.isArray(current.history) ? current.history : []),
        ...logs.map((action, i) => ({
          id: `his_${Date.now()}_${i}`,
          actor: actorName,
          action,
          at: nowIso
        }))
      ]
    };

    tasks[idx] = updated;
    this.saveTasks(classId, tasks);
    return updated;
  },

  deleteTask(classId, taskId) {
    const tasks = this.getTasks(classId);
    const filtered = tasks.filter(t => t.id !== taskId);
    this.saveTasks(classId, filtered);
    return filtered.length !== tasks.length;
  },

  addTaskComment(classId, taskId, { authorName, authorId, role, text }) {
    const cleanText = (text || '').trim();
    if (!cleanText) return null;
    const tasks = this.getTasks(classId);
    const idx = tasks.findIndex(t => t.id === taskId);
    if (idx === -1) return null;

    const nowIso = new Date().toISOString();
    const comment = {
      id: `cmt_${Date.now()}_${Math.random().toString(36).slice(2, 5)}`,
      authorName: authorName || 'Người dùng',
      authorId: authorId || '',
      role: role || 'monitor',
      text: cleanText,
      createdAt: nowIso
    };

    tasks[idx] = {
      ...tasks[idx],
      updatedAt: nowIso,
      comments: [...(tasks[idx].comments || []), comment],
      history: [
        ...(tasks[idx].history || []),
        {
          id: `his_${Date.now()}`,
          actor: authorName || 'Người dùng',
          action: 'Thêm bình luận mới',
          at: nowIso
        }
      ]
    };

    this.saveTasks(classId, tasks);
    return comment;
  },

  generateTasksFromTemplate(classId, templateId, actorName = 'Lớp trưởng') {
    const template = TASK_TEMPLATES[templateId];
    if (!template) return [];
    const students = this.getStudents(classId);
    const tasks = this.getTasks(classId);
    const nowIso = new Date().toISOString();
    const created = [];

    template.items.forEach((item, index) => {
      const assignee = students.length > 0 ? students[index % students.length] : null;
      const collab = students.length > 2 ? students[(index + 2) % students.length] : null;
      const task = {
        id: `tsk_tpl_${templateId}_${Date.now()}_${index}`,
        title: item.title,
        description: `${item.description}\n\n(Vai trò gợi ý: ${item.roleHint})`,
        category: item.category || template.category,
        status: index === 0 ? 'in_progress' : 'todo',
        assigneeId: assignee ? assignee.studentId : '',
        collaboratorIds: collab && (!assignee || collab.studentId !== assignee.studentId) ? [collab.studentId] : [],
        deadline: offsetDateISO(item.offsetDays),
        attachment: '',
        attachmentName: item.attachment || '',
        source: `template:${templateId}`,
        createdAt: nowIso,
        updatedAt: nowIso,
        comments: [],
        history: [
          {
            id: `his_${Date.now()}_${index}`,
            actor: actorName,
            action: `Khởi tạo tự động từ mẫu "${template.title}"`,
            at: nowIso
          }
        ]
      };
      created.push(task);
    });

    this.saveTasks(classId, [...created, ...tasks]);
    return created;
  },

  computeTaskStats(classId) {
    const tasks = this.getTasks(classId);
    const today = this.getTodayISO();
    const soonLimit = offsetDateISO(3);

    const counts = { total: tasks.length, todo: 0, in_progress: 0, review: 0, done: 0, overdue: 0 };
    let activeCount = 0;
    let dueSoonCount = 0;

    tasks.forEach(t => {
      const eff = this.getEffectiveTaskStatus(t);
      if (counts[eff] !== undefined) counts[eff]++;
      if (eff !== 'done') {
        activeCount++;
        if (t.deadline && t.deadline >= today && t.deadline <= soonLimit) {
          dueSoonCount++;
        }
      }
    });

    const completionRate = tasks.length > 0 ? Math.round((counts.done / tasks.length) * 100) : 0;
    return {
      ...counts,
      activeCount,
      dueSoonCount,
      completionRate
    };
  },

  getClassNotifications(classId) {
    const key = STORAGE_KEYS.NOTIFICATIONS + (classId || '23E12');
    const raw = localStorage.getItem(key);
    if (!raw) {
      const seed = buildInitialNotifications(classId || '23E12');
      localStorage.setItem(key, JSON.stringify(seed));
      return seed;
    }
    try {
      const parsed = JSON.parse(raw);
      return Array.isArray(parsed) ? parsed : [];
    } catch {
      const seed = buildInitialNotifications(classId || '23E12');
      localStorage.setItem(key, JSON.stringify(seed));
      return seed;
    }
  },

  saveClassNotifications(classId, list) {
    localStorage.setItem(STORAGE_KEYS.NOTIFICATIONS + (classId || '23E12'), JSON.stringify(list));
  },

  markNotificationRead(classId, notiId, studentId = null) {
    const list = this.getClassNotifications(classId);
    const updated = list.map(n => {
      if (n.id !== notiId) return n;
      const readBy = Array.isArray(n.readBy) ? [...n.readBy] : [];
      if (studentId && !readBy.includes(studentId)) {
        readBy.push(studentId);
      }
      return { ...n, read: studentId ? n.read : true, readBy };
    });
    this.saveClassNotifications(classId, updated);
    return updated;
  },

  addClassNotification(classId, payload) {
    const list = this.getClassNotifications(classId);
    const item = {
      id: `noti_${Date.now()}_${Math.random().toString(36).slice(2, 5)}`,
      source: payload.source || 'Lớp trưởng',
      sourceBadgeClass: payload.sourceBadgeClass || 'bg-blue-50 text-blue-800 border-blue-200',
      title: (payload.title || '').trim(),
      summary: (payload.summary || '').trim(),
      deadline: payload.deadline || '',
      createdAt: new Date().toISOString(),
      priority: payload.priority || 'normal',
      read: false,
      readBy: [],
      linkedActivityId: payload.linkedActivityId || '',
      sender: payload.sender || 'Ban cán sự lớp'
    };
    list.unshift(item);
    this.saveClassNotifications(classId, list);
    return item;
  },

  getClassEvents(classId) {
    const key = STORAGE_KEYS.EVENTS + (classId || '23E12');
    const raw = localStorage.getItem(key);
    if (!raw) {
      const seed = buildInitialEvents(classId || '23E12');
      localStorage.setItem(key, JSON.stringify(seed));
      return seed;
    }
    try {
      const parsed = JSON.parse(raw);
      return Array.isArray(parsed) ? parsed : [];
    } catch {
      const seed = buildInitialEvents(classId || '23E12');
      localStorage.setItem(key, JSON.stringify(seed));
      return seed;
    }
  },

  // -------------------------------------------------------------
  // V2.0 PRIORITY P1: STUDENT PORTAL (Polls, Activities, Requests)
  // -------------------------------------------------------------
  getPolls(classId) {
    const key = STORAGE_KEYS.POLLS + (classId || '23E12');
    const raw = localStorage.getItem(key);
    if (!raw) {
      const seed = buildInitialPolls(classId || '23E12');
      localStorage.setItem(key, JSON.stringify(seed));
      return seed;
    }
    try {
      const parsed = JSON.parse(raw);
      return Array.isArray(parsed) ? parsed : [];
    } catch {
      const seed = buildInitialPolls(classId || '23E12');
      localStorage.setItem(key, JSON.stringify(seed));
      return seed;
    }
  },

  savePolls(classId, polls) {
    localStorage.setItem(STORAGE_KEYS.POLLS + (classId || '23E12'), JSON.stringify(polls));
  },

  addPoll(classId, payload, authorName = 'Lớp trưởng') {
    const polls = this.getPolls(classId);
    const options = (payload.options || [])
      .map(s => String(s || '').trim())
      .filter(Boolean)
      .map((label, idx) => ({ id: `opt_${Date.now()}_${idx}`, label, votes: [] }));
    if (!payload.title || options.length < 2) return null;

    const newPoll = {
      id: `poll_${Date.now()}_${Math.random().toString(36).slice(2, 5)}`,
      title: payload.title.trim(),
      description: (payload.description || '').trim(),
      deadline: payload.deadline || offsetDateISO(7),
      status: 'open',
      createdBy: authorName,
      createdAt: new Date().toISOString(),
      options,
      feedback: []
    };
    polls.unshift(newPoll);
    this.savePolls(classId, polls);

    this.addClassNotification(classId, {
      source: 'Khảo sát',
      sourceBadgeClass: 'bg-indigo-50 text-indigo-800 border-indigo-200',
      title: `[Khảo sát mới] ${newPoll.title}`,
      summary: `${newPoll.description || 'Mời cả lớp vào mục Khảo sát để bình chọn.'} Hạn: ${newPoll.deadline}`,
      deadline: newPoll.deadline,
      sender: authorName
    });
    return newPoll;
  },

  votePoll(classId, pollId, optionId, studentId) {
    const polls = this.getPolls(classId);
    const idx = polls.findIndex(p => p.id === pollId);
    if (idx === -1) return null;
    const poll = polls[idx];
    const updatedOptions = (poll.options || []).map(opt => {
      const cleaned = (opt.votes || []).filter(id => id !== studentId);
      if (opt.id === optionId) cleaned.push(studentId);
      return { ...opt, votes: cleaned };
    });
    polls[idx] = { ...poll, options: updatedOptions };
    this.savePolls(classId, polls);
    return polls[idx];
  },

  addPollFeedback(classId, pollId, { studentId, studentName, text }) {
    const clean = (text || '').trim();
    if (!clean) return null;
    const polls = this.getPolls(classId);
    const idx = polls.findIndex(p => p.id === pollId);
    if (idx === -1) return null;
    const fb = { studentId, studentName, text: clean, at: new Date().toISOString() };
    polls[idx] = { ...polls[idx], feedback: [...(polls[idx].feedback || []), fb] };
    this.savePolls(classId, polls);
    return fb;
  },

  togglePollStatus(classId, pollId) {
    const polls = this.getPolls(classId);
    const idx = polls.findIndex(p => p.id === pollId);
    if (idx === -1) return null;
    polls[idx] = { ...polls[idx], status: polls[idx].status === 'open' ? 'closed' : 'open' };
    this.savePolls(classId, polls);
    return polls[idx];
  },

  getActivities(classId) {
    const key = STORAGE_KEYS.ACTIVITIES + (classId || '23E12');
    const raw = localStorage.getItem(key);
    if (!raw) {
      const seed = buildInitialActivities(classId || '23E12');
      localStorage.setItem(key, JSON.stringify(seed));
      return seed;
    }
    try {
      const parsed = JSON.parse(raw);
      return Array.isArray(parsed) ? parsed : [];
    } catch {
      const seed = buildInitialActivities(classId || '23E12');
      localStorage.setItem(key, JSON.stringify(seed));
      return seed;
    }
  },

  saveActivities(classId, list) {
    localStorage.setItem(STORAGE_KEYS.ACTIVITIES + (classId || '23E12'), JSON.stringify(list));
  },

  addActivity(classId, payload, authorName = 'Lớp trưởng') {
    const list = this.getActivities(classId);
    const catColors = {
      'Tình nguyện': 'bg-sky-50 text-sky-700 border-sky-200',
      'Đoàn – Hội': 'bg-indigo-50 text-indigo-700 border-indigo-200',
      'Học tập': 'bg-blue-50 text-blue-700 border-blue-200',
      'Hoạt động lớp': 'bg-emerald-50 text-emerald-700 border-emerald-200'
    };
    const category = payload.category || 'Hoạt động lớp';
    const act = {
      id: `act_${Date.now()}_${Math.random().toString(36).slice(2, 5)}`,
      title: (payload.title || '').trim(),
      category,
      categoryBadge: catColors[category] || 'bg-slate-100 text-slate-700 border-slate-300',
      description: (payload.description || '').trim(),
      date: payload.date || offsetDateISO(7),
      time: (payload.time || '08:00 – 11:00').trim(),
      location: (payload.location || 'Cơ sở ULIS').trim(),
      maxSlots: Math.max(1, Number(payload.maxSlots) || 30),
      pointsNote: (payload.pointsNote || 'Cộng điểm rèn luyện theo quy định').trim(),
      status: 'open',
      createdBy: authorName,
      createdAt: new Date().toISOString(),
      registrations: []
    };
    list.unshift(act);
    this.saveActivities(classId, list);

    // CRITICAL END-TO-END FLOW: Auto-publish an announcement synced to Student Portal!
    this.addClassNotification(classId, {
      source: 'Hoạt động lớp',
      sourceBadgeClass: 'bg-emerald-50 text-emerald-800 border-emerald-200',
      title: `[Mở đăng ký] ${act.title}`,
      summary: `${act.description} · Thời gian: ${act.date} (${act.time}) · Địa điểm: ${act.location}. Mời các bạn vào mục Đăng ký hoạt động trên Student Portal!`,
      deadline: act.date,
      linkedActivityId: act.id,
      sender: authorName
    });
    return act;
  },

  toggleActivityRegistration(classId, activityId, { studentId, studentName, note = '' }) {
    const list = this.getActivities(classId);
    const idx = list.findIndex(a => a.id === activityId);
    if (idx === -1) return null;

    const act = list[idx];
    const regs = Array.isArray(act.registrations) ? [...act.registrations] : [];
    const existingIdx = regs.findIndex(r => r.studentId === studentId);
    let action = 'registered';

    if (existingIdx !== -1) {
      regs.splice(existingIdx, 1);
      action = 'cancelled';
    } else {
      if (regs.length >= (act.maxSlots || 999)) {
        return { error: 'full', activity: act };
      }
      regs.push({
        studentId,
        studentName: studentName || studentId,
        note: String(note || '').trim(),
        registeredAt: new Date().toISOString()
      });
      action = 'registered';
    }

    list[idx] = { ...act, registrations: regs };
    this.saveActivities(classId, list);
    return { action, activity: list[idx] };
  },

  deleteActivity(classId, activityId) {
    const list = this.getActivities(classId).filter(a => a.id !== activityId);
    this.saveActivities(classId, list);
    return list;
  },

  getStudentRequests(classId) {
    const key = STORAGE_KEYS.STUDENT_REQUESTS + (classId || '23E12');
    const raw = localStorage.getItem(key);
    if (!raw) {
      const seed = buildInitialStudentRequests(classId || '23E12');
      localStorage.setItem(key, JSON.stringify(seed));
      return seed;
    }
    try {
      const parsed = JSON.parse(raw);
      return Array.isArray(parsed) ? parsed : [];
    } catch {
      const seed = buildInitialStudentRequests(classId || '23E12');
      localStorage.setItem(key, JSON.stringify(seed));
      return seed;
    }
  },

  saveStudentRequests(classId, list) {
    localStorage.setItem(STORAGE_KEYS.STUDENT_REQUESTS + (classId || '23E12'), JSON.stringify(list));
  },

  addStudentRequest(classId, payload) {
    const list = this.getStudentRequests(classId);
    const nowIso = new Date().toISOString();
    const item = {
      id: `sreq_${Date.now()}_${Math.random().toString(36).slice(2, 5)}`,
      studentId: payload.studentId || '',
      studentName: payload.studentName || 'Sinh viên',
      type: payload.type || 'Thắc mắc chung',
      title: (payload.title || '').trim(),
      content: (payload.content || '').trim(),
      status: 'pending',
      monitorReply: '',
      createdAt: nowIso,
      updatedAt: nowIso
    };
    list.unshift(item);
    this.saveStudentRequests(classId, list);
    // Two-way sync into Institutional Request Center (V3.0)
    try {
      const inst = this.addInstitutionalRequest({
        sourceType: 'student_portal',
        linkedStudentReqId: item.id,
        senderId: item.studentId,
        senderName: item.studentName,
        senderRole: 'Sinh viên',
        classId: classId || '23E12',
        faculty: 'Khoa NN&VH Anh',
        cohort: 'QH2023',
        title: item.title,
        description: item.content,
        attachmentName: payload.attachmentName || '',
        attachmentUrl: payload.attachmentUrl || ''
      });
      item.trackingCode = inst.code;
      item.assignedUnitId = inst.assignedUnitId;
      this.saveStudentRequests(classId, list);
    } catch {}
    return item;
  },

  replyStudentRequest(classId, reqId, replyText, status = 'resolved') {
    const list = this.getStudentRequests(classId);
    const idx = list.findIndex(r => r.id === reqId);
    if (idx === -1) return null;
    list[idx] = {
      ...list[idx],
      monitorReply: String(replyText || '').trim(),
      status,
      updatedAt: new Date().toISOString()
    };
    this.saveStudentRequests(classId, list);
    return list[idx];
  },

  // -------------------------------------------------------------
  // V2.0 PRIORITY P1: ULIS CONNECTION SUPPORT REQUESTS
  // -------------------------------------------------------------
  getSupportRequests(classId) {
    const key = STORAGE_KEYS.SUPPORT_REQUESTS + (classId || '23E12');
    const raw = localStorage.getItem(key);
    if (!raw) {
      const seed = buildInitialSupportRequests(classId || '23E12');
      localStorage.setItem(key, JSON.stringify(seed));
      return seed;
    }
    try {
      const parsed = JSON.parse(raw);
      return Array.isArray(parsed) ? parsed : [];
    } catch {
      const seed = buildInitialSupportRequests(classId || '23E12');
      localStorage.setItem(key, JSON.stringify(seed));
      return seed;
    }
  },

  saveSupportRequests(classId, list) {
    localStorage.setItem(STORAGE_KEYS.SUPPORT_REQUESTS + (classId || '23E12'), JSON.stringify(list));
  },

  addSupportRequest(classId, payload) {
    const list = this.getSupportRequests(classId);
    const cat = SUPPORT_REQUEST_CATEGORIES.find(c => c.id === payload.categoryId) || SUPPORT_REQUEST_CATEGORIES[0];
    const nowIso = new Date().toISOString();
    const req = {
      id: `supreq_${Date.now()}_${Math.random().toString(36).slice(2, 5)}`,
      requesterName: payload.requesterName || 'Lớp trưởng',
      categoryId: cat.id,
      suggestedUnit: cat.suggestedUnit,
      title: (payload.title || '').trim(),
      description: (payload.description || '').trim(),
      status: 'sent',
      responseNote: '',
      createdAt: nowIso,
      updatedAt: nowIso
    };
    list.unshift(req);
    this.saveSupportRequests(classId, list);
    // Two-way sync into Institutional Request Center (V3.0)
    try {
      const inst = this.addInstitutionalRequest({
        sourceType: 'ulis_connection',
        linkedSupportReqId: req.id,
        senderId: payload.requesterId || '',
        senderName: req.requesterName,
        senderRole: payload.requesterRole || 'Lớp trưởng',
        classId: classId || '23E12',
        faculty: 'Khoa NN&VH Anh',
        cohort: 'QH2023',
        categoryId: mapSupportCategoryToV3(req.categoryId),
        title: req.title,
        description: req.description
      });
      req.trackingCode = inst.code;
      this.saveSupportRequests(classId, list);
    } catch {}
    return req;
  },

  updateSupportRequest(classId, reqId, updates) {
    const list = this.getSupportRequests(classId);
    const idx = list.findIndex(r => r.id === reqId);
    if (idx === -1) return null;
    list[idx] = { ...list[idx], ...updates, updatedAt: new Date().toISOString() };
    this.saveSupportRequests(classId, list);
    return list[idx];
  },

  // -------------------------------------------------------------
  // V2.0 PRIORITY P1: LEADERSHIP DEVELOPMENT STATE
  // -------------------------------------------------------------
  getLeadershipState(classId) {
    const key = STORAGE_KEYS.LEADERSHIP + (classId || '23E12');
    const raw = localStorage.getItem(key);
    if (!raw) {
      const seed = buildInitialLeadershipState(classId || '23E12');
      localStorage.setItem(key, JSON.stringify(seed));
      return seed;
    }
    try {
      const parsed = JSON.parse(raw);
      return parsed && typeof parsed === 'object' ? parsed : buildInitialLeadershipState(classId || '23E12');
    } catch {
      const seed = buildInitialLeadershipState(classId || '23E12');
      localStorage.setItem(key, JSON.stringify(seed));
      return seed;
    }
  },

  saveLeadershipState(classId, data) {
    localStorage.setItem(STORAGE_KEYS.LEADERSHIP + (classId || '23E12'), JSON.stringify(data));
  },

  // -------------------------------------------------------------
  // V2.0 PRIORITY P2: CLASS COMMUNITY & SMART ASSISTANT HISTORY
  // -------------------------------------------------------------
  getCommunityPosts(classId) {
    const key = STORAGE_KEYS.COMMUNITY + (classId || '23E12');
    const raw = localStorage.getItem(key);
    if (!raw) {
      const seed = buildInitialCommunityPosts(classId || '23E12');
      localStorage.setItem(key, JSON.stringify(seed));
      return seed;
    }
    try {
      const parsed = JSON.parse(raw);
      return Array.isArray(parsed) ? parsed : [];
    } catch {
      const seed = buildInitialCommunityPosts(classId || '23E12');
      localStorage.setItem(key, JSON.stringify(seed));
      return seed;
    }
  },

  saveCommunityPosts(classId, posts) {
    localStorage.setItem(STORAGE_KEYS.COMMUNITY + (classId || '23E12'), JSON.stringify(posts));
  },

  addCommunityPost(classId, payload) {
    const posts = this.getCommunityPosts(classId);
    const item = {
      id: `post_${Date.now()}_${Math.random().toString(36).slice(2, 5)}`,
      category: payload.category || 'experience',
      pinned: Boolean(payload.pinned),
      authorId: payload.authorId || '',
      authorName: payload.authorName || 'Thành viên lớp',
      authorRole: payload.authorRole || 'Sinh viên',
      title: (payload.title || '').trim(),
      content: (payload.content || '').trim(),
      attachmentName: (payload.attachmentName || '').trim(),
      attachmentUrl: (payload.attachmentUrl || '').trim(),
      likes: [],
      comments: [],
      createdAt: new Date().toISOString()
    };
    posts.unshift(item);
    this.saveCommunityPosts(classId, posts);
    return item;
  },

  toggleCommunityLike(classId, postId, userId) {
    const posts = this.getCommunityPosts(classId);
    const updated = posts.map(p => {
      if (p.id !== postId) return p;
      const likes = Array.isArray(p.likes) ? [...p.likes] : [];
      const idx = likes.indexOf(userId);
      if (idx === -1) likes.push(userId); else likes.splice(idx, 1);
      return { ...p, likes };
    });
    this.saveCommunityPosts(classId, updated);
    return updated;
  },

  toggleCommunityPin(classId, postId) {
    const posts = this.getCommunityPosts(classId).map(p =>
      p.id === postId ? { ...p, pinned: !p.pinned } : p
    );
    this.saveCommunityPosts(classId, posts);
    return posts;
  },

  addCommunityComment(classId, postId, { authorId, authorName, text }) {
    const clean = (text || '').trim();
    if (!clean) return null;
    const posts = this.getCommunityPosts(classId);
    const idx = posts.findIndex(p => p.id === postId);
    if (idx === -1) return null;
    const cmt = {
      id: `pcmt_${Date.now()}_${Math.random().toString(36).slice(2, 5)}`,
      authorId: authorId || '',
      authorName: authorName || 'Thành viên lớp',
      text: clean,
      at: new Date().toISOString()
    };
    posts[idx] = { ...posts[idx], comments: [...(posts[idx].comments || []), cmt] };
    this.saveCommunityPosts(classId, posts);
    return cmt;
  },

  deleteCommunityPost(classId, postId) {
    const posts = this.getCommunityPosts(classId).filter(p => p.id !== postId);
    this.saveCommunityPosts(classId, posts);
    return posts;
  },

  getAssistantMessages(classId) {
    const key = STORAGE_KEYS.ASSISTANT + (classId || '23E12');
    const raw = localStorage.getItem(key);
    if (!raw) return [];
    try {
      const parsed = JSON.parse(raw);
      return Array.isArray(parsed) ? parsed : [];
    } catch {
      return [];
    }
  },

  saveAssistantMessages(classId, messages) {
    localStorage.setItem(STORAGE_KEYS.ASSISTANT + (classId || '23E12'), JSON.stringify(messages));
  },

  // -------------------------------------------------------------
  // V3.0 INSTITUTIONAL ADMIN PORTAL (MENU 1–5)
  // -------------------------------------------------------------
  getRoutingRules() {
    const raw = localStorage.getItem(STORAGE_KEYS.ROUTING_RULES);
    if (!raw) {
      localStorage.setItem(STORAGE_KEYS.ROUTING_RULES, JSON.stringify(ROUTING_RULES));
      return ROUTING_RULES;
    }
    try {
      const parsed = JSON.parse(raw);
      return Array.isArray(parsed) && parsed.length > 0 ? parsed : ROUTING_RULES;
    } catch {
      return ROUTING_RULES;
    }
  },

  saveRoutingRules(rules) {
    localStorage.setItem(STORAGE_KEYS.ROUTING_RULES, JSON.stringify(rules));
  },

  getInstitutionalRequests() {
    const raw = localStorage.getItem(STORAGE_KEYS.INST_REQUESTS);
    if (!raw) {
      const seed = buildInitialInstitutionalRequests();
      localStorage.setItem(STORAGE_KEYS.INST_REQUESTS, JSON.stringify(seed));
      return seed;
    }
    try {
      const parsed = JSON.parse(raw);
      return Array.isArray(parsed) ? parsed : [];
    } catch {
      const seed = buildInitialInstitutionalRequests();
      localStorage.setItem(STORAGE_KEYS.INST_REQUESTS, JSON.stringify(seed));
      return seed;
    }
  },

  saveInstitutionalRequests(list) {
    localStorage.setItem(STORAGE_KEYS.INST_REQUESTS, JSON.stringify(list));
  },

  isRequestOverdue(req) {
    if (!req || req.status === 'resolved' || !req.slaDeadline) return false;
    return new Date(req.slaDeadline).getTime() < Date.now();
  },

  isRequestDueSoon(req) {
    if (!req || req.status === 'resolved' || !req.slaDeadline) return false;
    const diffMs = new Date(req.slaDeadline).getTime() - Date.now();
    return diffMs >= 0 && diffMs <= 24 * 3600 * 1000;
  },

  addInstitutionalRequest(payload) {
    const list = this.getInstitutionalRequests();
    const rules = this.getRoutingRules();
    const routed = routeRequestByRule({
      title: payload.title || '',
      description: payload.description || '',
      categoryId: payload.categoryId || ''
    }, rules);
    const maxNum = list.reduce((acc, item) => {
      const m = String(item.code || '').match(/(\d+)$/);
      return m ? Math.max(acc, parseInt(m[1], 10)) : acc;
    }, 0);
    const nextCode = `REQ-2026-${String(maxNum + 1).padStart(3, '0')}`;
    const nowIso = new Date().toISOString();
    const assignedUnitId = payload.assignedUnitId || routed.unitId;
    const unitName = ADMIN_UNIT_MAP[assignedUnitId]?.shortName || 'Phòng CTCTHSSV';
    const slaHours = Number(payload.slaHours || routed.slaHours || 48);
    const slaDeadline = payload.slaDeadline || new Date(Date.now() + slaHours * 3600 * 1000).toISOString();

    const item = {
      id: `ireq_${Date.now()}_${Math.random().toString(36).slice(2, 5)}`,
      code: nextCode,
      sourceType: payload.sourceType || 'student_portal',
      linkedStudentReqId: payload.linkedStudentReqId || '',
      linkedSupportReqId: payload.linkedSupportReqId || '',
      senderId: payload.senderId || '',
      senderName: payload.senderName || 'Sinh viên',
      senderRole: payload.senderRole || 'Sinh viên',
      classId: payload.classId || '23E12',
      faculty: payload.faculty || 'Khoa NN&VH Anh',
      cohort: payload.cohort || 'QH2023',
      categoryId: payload.categoryId || routed.categoryId,
      assignedUnitId,
      priority: payload.priority || 'medium',
      status: 'pending',
      escalated: false,
      title: (payload.title || '').trim(),
      description: (payload.description || '').trim(),
      attachmentName: (payload.attachmentName || '').trim(),
      attachmentUrl: (payload.attachmentUrl || '').trim(),
      slaDeadline,
      matchedRule: routed.matchedRule,
      createdAt: nowIso,
      updatedAt: nowIso,
      messages: payload.description ? [
        {
          id: `msg_${Date.now()}`,
          senderName: payload.senderName || 'Sinh viên',
          senderRole: payload.senderRole || 'Sinh viên',
          isStaff: false,
          text: (payload.description || '').trim(),
          at: nowIso
        }
      ] : [],
      timeline: [
        {
          id: `tl_${Date.now()}`,
          actor: 'Hệ thống phân luồng',
          action: `Tạo mã ${nextCode} & phân luồng về ${unitName} (SLA ${slaHours}h)`,
          at: nowIso
        }
      ]
    };

    list.unshift(item);
    this.saveInstitutionalRequests(list);
    return item;
  },

  _syncRequestBackToSource(req, latestReplyText = null) {
    if (!req) return;
    const classId = req.classId || '23E12';
    if (req.linkedStudentReqId) {
      const sStatus = req.status === 'resolved' ? 'resolved' : 'pending';
      const sList = this.getStudentRequests(classId);
      const idx = sList.findIndex(x => x.id === req.linkedStudentReqId);
      if (idx !== -1) {
        sList[idx] = {
          ...sList[idx],
          status: sStatus,
          monitorReply: latestReplyText !== null ? latestReplyText : sList[idx].monitorReply,
          updatedAt: new Date().toISOString()
        };
        this.saveStudentRequests(classId, sList);
      }
    }
    if (req.linkedSupportReqId) {
      const supMap = { pending: 'sent', received: 'received', in_progress: 'processing', resolved: 'done' };
      const updates = { status: supMap[req.status] || 'processing' };
      if (latestReplyText !== null) updates.responseNote = latestReplyText;
      this.updateSupportRequest(classId, req.linkedSupportReqId, updates);
    }
  },

  updateInstitutionalRequestStatus(reqId, status, actorName = 'Cán bộ', actorRole = 'Đơn vị xử lý') {
    const list = this.getInstitutionalRequests();
    const idx = list.findIndex(r => r.id === reqId);
    if (idx === -1) return null;
    const nowIso = new Date().toISOString();
    const label = REQUEST_STATUS_MAP[status]?.label || status;
    list[idx] = {
      ...list[idx],
      status,
      updatedAt: nowIso,
      timeline: [
        ...(list[idx].timeline || []),
        { id: `tl_${Date.now()}`, actor: `${actorName} (${actorRole})`, action: `Chuyển trạng thái sang "${label}"`, at: nowIso }
      ]
    };
    this.saveInstitutionalRequests(list);
    this._syncRequestBackToSource(list[idx]);
    return list[idx];
  },

  addInstitutionalRequestMessage(reqId, { senderName, senderRole, isStaff, text }) {
    const clean = (text || '').trim();
    if (!clean) return null;
    const list = this.getInstitutionalRequests();
    const idx = list.findIndex(r => r.id === reqId);
    if (idx === -1) return null;
    const nowIso = new Date().toISOString();
    const msg = {
      id: `msg_${Date.now()}_${Math.random().toString(36).slice(2, 5)}`,
      senderName: senderName || 'Cán bộ phụ trách',
      senderRole: senderRole || 'Đơn vị xử lý',
      isStaff: Boolean(isStaff),
      text: clean,
      at: nowIso
    };
    const nextStatus = (isStaff && list[idx].status === 'pending') ? 'received' : list[idx].status;
    list[idx] = {
      ...list[idx],
      status: nextStatus,
      updatedAt: nowIso,
      messages: [...(list[idx].messages || []), msg],
      timeline: [
        ...(list[idx].timeline || []),
        { id: `tl_${Date.now()}`, actor: `${msg.senderName} (${msg.senderRole})`, action: isStaff ? 'Gửi phản hồi trực tiếp cho người gửi' : 'Người gửi bổ sung trao đổi', at: nowIso }
      ]
    };
    this.saveInstitutionalRequests(list);
    if (isStaff) {
      this._syncRequestBackToSource(list[idx], clean);
    }
    return list[idx];
  },

  forwardInstitutionalRequest(reqId, targetUnitId, reason = '', actorName = 'Cán bộ', actorRole = 'Đơn vị xử lý') {
    const list = this.getInstitutionalRequests();
    const idx = list.findIndex(r => r.id === reqId);
    if (idx === -1) return null;
    const oldName = ADMIN_UNIT_MAP[list[idx].assignedUnitId]?.shortName || list[idx].assignedUnitId;
    const newName = ADMIN_UNIT_MAP[targetUnitId]?.shortName || targetUnitId;
    const nowIso = new Date().toISOString();
    const cleanReason = (reason || '').trim();
    list[idx] = {
      ...list[idx],
      assignedUnitId: targetUnitId,
      status: list[idx].status === 'resolved' ? 'resolved' : 'pending',
      updatedAt: nowIso,
      timeline: [
        ...(list[idx].timeline || []),
        {
          id: `tl_${Date.now()}`,
          actor: `${actorName} (${actorRole})`,
          action: `Chuyển tiếp từ ${oldName} → ${newName}${cleanReason ? ` · Lý do: ${cleanReason}` : ''}`,
          at: nowIso
        }
      ]
    };
    this.saveInstitutionalRequests(list);
    return list[idx];
  },

  updateInstitutionalRequestSla(reqId, slaIso, actorName = 'Cán bộ', actorRole = 'Đơn vị xử lý') {
    const list = this.getInstitutionalRequests();
    const idx = list.findIndex(r => r.id === reqId);
    if (idx === -1 || !slaIso) return null;
    const nowIso = new Date().toISOString();
    list[idx] = {
      ...list[idx],
      slaDeadline: new Date(slaIso).toISOString(),
      updatedAt: nowIso,
      timeline: [
        ...(list[idx].timeline || []),
        {
          id: `tl_${Date.now()}`,
          actor: `${actorName} (${actorRole})`,
          action: `Cập nhật hạn xử lý SLA mới: ${new Date(slaIso).toLocaleString('vi-VN')}`,
          at: nowIso
        }
      ]
    };
    this.saveInstitutionalRequests(list);
    return list[idx];
  },

  escalateInstitutionalRequest(reqId, reason = '', actorName = 'Cán bộ', actorRole = 'Đơn vị xử lý') {
    const list = this.getInstitutionalRequests();
    const idx = list.findIndex(r => r.id === reqId);
    if (idx === -1) return null;
    const nowIso = new Date().toISOString();
    const cleanReason = (reason || 'Cần Ban Giám hiệu / Super Admin hỗ trợ chỉ đạo xử lý sớm').trim();
    list[idx] = {
      ...list[idx],
      escalated: true,
      priority: 'high',
      updatedAt: nowIso,
      timeline: [
        ...(list[idx].timeline || []),
        {
          id: `tl_${Date.now()}`,
          actor: `${actorName} (${actorRole})`,
          action: `Chuyển cấp xử lý (ESCALATE) — ${cleanReason}`,
          at: nowIso
        }
      ]
    };
    this.saveInstitutionalRequests(list);
    return list[idx];
  },

  // Official Announcements (Menu 4)
  getOfficialAnnouncements() {
    const raw = localStorage.getItem(STORAGE_KEYS.OFFICIAL_ANNS);
    if (!raw) {
      const seed = buildInitialOfficialAnnouncements();
      localStorage.setItem(STORAGE_KEYS.OFFICIAL_ANNS, JSON.stringify(seed));
      return seed;
    }
    try {
      const parsed = JSON.parse(raw);
      return Array.isArray(parsed) ? parsed : [];
    } catch {
      const seed = buildInitialOfficialAnnouncements();
      localStorage.setItem(STORAGE_KEYS.OFFICIAL_ANNS, JSON.stringify(seed));
      return seed;
    }
  },

  saveOfficialAnnouncements(list) {
    localStorage.setItem(STORAGE_KEYS.OFFICIAL_ANNS, JSON.stringify(list));
  },

  addOfficialAnnouncement(payload) {
    const list = this.getOfficialAnnouncements();
    const item = {
      id: `oann_${Date.now()}_${Math.random().toString(36).slice(2, 5)}`,
      title: (payload.title || '').trim(),
      category: payload.category || 'Thông báo chung',
      unitId: payload.unitId || 'ctcthssv',
      unitName: payload.unitName || ADMIN_UNIT_MAP[payload.unitId]?.shortName || 'Phòng CTCTHSSV',
      targetScope: payload.targetScope || 'all',
      targetValue: (payload.targetValue || (payload.targetScope === 'all' ? 'Toàn trường' : '')).trim(),
      content: (payload.content || '').trim(),
      attachmentName: (payload.attachmentName || '').trim(),
      attachmentUrl: (payload.attachmentUrl || '').trim(),
      startDate: payload.startDate || offsetDateISO(0),
      endDate: payload.endDate || offsetDateISO(14),
      status: payload.status || 'published',
      views: 0,
      viewedBy: [],
      createdAt: new Date().toISOString()
    };
    list.unshift(item);
    this.saveOfficialAnnouncements(list);
    return item;
  },

  updateOfficialAnnouncement(id, updates) {
    const list = this.getOfficialAnnouncements();
    const idx = list.findIndex(a => a.id === id);
    if (idx === -1) return null;
    list[idx] = { ...list[idx], ...updates };
    this.saveOfficialAnnouncements(list);
    return list[idx];
  },

  deleteOfficialAnnouncement(id) {
    const list = this.getOfficialAnnouncements().filter(a => a.id !== id);
    this.saveOfficialAnnouncements(list);
    return list;
  },

  recordAnnouncementView(id, viewerId = '') {
    const list = this.getOfficialAnnouncements();
    const idx = list.findIndex(a => a.id === id);
    if (idx === -1) return null;
    const viewedBy = Array.isArray(list[idx].viewedBy) ? [...list[idx].viewedBy] : [];
    if (viewerId && viewedBy.includes(viewerId)) {
      return list[idx];
    }
    if (viewerId) viewedBy.push(viewerId);
    list[idx] = { ...list[idx], views: (list[idx].views || 0) + 1, viewedBy };
    this.saveOfficialAnnouncements(list);
    return list[idx];
  },

  getAnnouncementsForTarget({ classId = '23E12', faculty = 'Khoa NN&VH Anh', cohort = 'QH2023' } = {}) {
    const today = this.getTodayISO();
    return this.getOfficialAnnouncements().filter(a => {
      if (a.status !== 'published') return false;
      if (a.startDate && today < a.startDate) return false;
      if (a.endDate && today > a.endDate) return false;
      if (a.targetScope === 'all') return true;
      if (a.targetScope === 'class') return String(a.targetValue).toUpperCase() === String(classId).toUpperCase();
      if (a.targetScope === 'cohort') return String(a.targetValue).toUpperCase() === String(cohort).toUpperCase();
      if (a.targetScope === 'faculty') return String(a.targetValue).toLowerCase().includes(String(faculty).toLowerCase().replace(/^khoa\s+/i, ''));
      return true;
    });
  },

  // Class & Student Monitoring Overview (Menu 5)
  getManagedClassesOverview() {
    const allRequests = this.getInstitutionalRequests();
    return MANAGED_CLASSES_CATALOG.map(cls => {
      const clsReqs = allRequests.filter(r => r.classId === cls.classId);
      const openReqs = clsReqs.filter(r => r.status !== 'resolved');
      const overdueReqs = openReqs.filter(r => this.isRequestOverdue(r));
      const escalatedReqs = openReqs.filter(r => r.escalated);

      let studentCount = cls.baseStudentCount;
      let taskDonePct = cls.baseTaskDonePct;
      let activityRate = cls.baseActivityRate;
      let attendanceRisk = cls.baseAttendanceRisk;

      if (cls.classId === '23E12') {
        const liveStudents = this.getStudents('23E12');
        if (liveStudents.length > 0) studentCount = liveStudents.length;
        const taskStats = this.computeTaskStats('23E12');
        if (taskStats.total > 0) taskDonePct = taskStats.completionRate;
        const acts = this.getActivities('23E12');
        if (acts.length > 0) {
          const totalRegs = acts.reduce((acc, a) => acc + ((a.registrations || []).length), 0);
          activityRate = Math.min(100, Math.round((totalRegs / (Math.max(1, studentCount) * acts.length)) * 100) + 45);
        }
        try {
          const store = this.getAttendanceStore('23E12');
          let risk = 0;
          (store.courses || []).forEach(c => {
            const totalW = c.totalWeeks || 15;
            const thresh = c.absenceThresholdPct || 20;
            Object.values(c.records || {}).forEach(arr => {
              const abs = arr.filter(x => x === 'U').length + arr.filter(x => x === 'A').length + arr.filter(x => x === 'L').length * 0.5;
              if (Math.round((abs / totalW) * 100) >= thresh) risk++;
            });
          });
          attendanceRisk = risk;
        } catch {}
      }

      const riskScore = (openReqs.length * 1.5) + (overdueReqs.length * 3) + (escalatedReqs.length * 3) + attendanceRisk;
      const riskLevel = (overdueReqs.length > 0 || escalatedReqs.length > 0 || riskScore >= 6)
        ? 'high'
        : (openReqs.length >= 2 || attendanceRisk >= 2 || riskScore >= 3)
          ? 'medium'
          : 'low';

      return {
        ...cls,
        studentCount,
        taskDonePct,
        activityRate,
        attendanceRisk,
        openRequests: openReqs.length,
        overdueRequests: overdueReqs.length,
        escalatedRequests: escalatedReqs.length,
        totalRequests: clsReqs.length,
        riskScore: Math.round(riskScore * 10) / 10,
        riskLevel
      };
    });
  },

  // -------------------------------------------------------------
  // V3.0 PHASE 2 (MENU 6–10): WORKFLOWS, ANALYTICS, KB, ORGS, SETTINGS
  // -------------------------------------------------------------
  getAuditLogs() {
    const raw = localStorage.getItem(STORAGE_KEYS.AUDIT_LOGS);
    if (!raw) {
      const seed = buildInitialAuditLogs();
      localStorage.setItem(STORAGE_KEYS.AUDIT_LOGS, JSON.stringify(seed));
      return seed;
    }
    try {
      const parsed = JSON.parse(raw);
      return Array.isArray(parsed) ? parsed : [];
    } catch {
      return buildInitialAuditLogs();
    }
  },

  logAudit(actor, role, action, target, details = '') {
    const logs = this.getAuditLogs();
    logs.unshift({
      id: `aud_${Date.now()}_${Math.random().toString(36).slice(2, 5)}`,
      actor: actor || 'Hệ thống',
      role: role || 'Quản trị',
      action: action || 'Thao tác',
      target: target || '—',
      details: String(details || '').slice(0, 240),
      at: new Date().toISOString()
    });
    localStorage.setItem(STORAGE_KEYS.AUDIT_LOGS, JSON.stringify(logs.slice(0, 150)));
  },

  // Menu 6: Administrative Workflows
  getWorkflows() {
    const raw = localStorage.getItem(STORAGE_KEYS.WORKFLOWS);
    if (!raw) {
      const seed = buildInitialWorkflows();
      localStorage.setItem(STORAGE_KEYS.WORKFLOWS, JSON.stringify(seed));
      return seed;
    }
    try {
      const parsed = JSON.parse(raw);
      return Array.isArray(parsed) ? parsed : [];
    } catch {
      return buildInitialWorkflows();
    }
  },

  saveWorkflows(list) {
    localStorage.setItem(STORAGE_KEYS.WORKFLOWS, JSON.stringify(list));
  },

  // Menu 7: Institutional Surveys & Unit Performance
  getInstSurveys() {
    const raw = localStorage.getItem(STORAGE_KEYS.INST_SURVEYS);
    if (!raw) {
      const seed = buildInitialInstSurveys();
      localStorage.setItem(STORAGE_KEYS.INST_SURVEYS, JSON.stringify(seed));
      return seed;
    }
    try {
      const parsed = JSON.parse(raw);
      return Array.isArray(parsed) ? parsed : [];
    } catch {
      return buildInitialInstSurveys();
    }
  },

  saveInstSurveys(list) {
    localStorage.setItem(STORAGE_KEYS.INST_SURVEYS, JSON.stringify(list));
  },

  getUnitPerformanceStats() {
    const allReqs = this.getInstitutionalRequests();
    const unitIds = ['ctcthssv', 'dao_tao', 'tai_chinh', 'doan_hoi', 'khoa_anh', 'cvht'];
    return unitIds.map(id => {
      const base = UNIT_PERF_BASELINES[id] || { baseAvgHours: 24, baseSatisfaction: 4.3, baseForwardRate: 10, baseResolvedExtra: 15 };
      const uReqs = allReqs.filter(r => r.assignedUnitId === id);
      const liveResolved = uReqs.filter(r => r.status === 'resolved').length;
      const liveOverdue = uReqs.filter(r => this.isRequestOverdue(r)).length;
      const total = uReqs.length + base.baseResolvedExtra;
      const resolved = liveResolved + base.baseResolvedExtra;
      const successRate = total > 0 ? Math.min(100, Math.round((resolved / total) * 100)) : 100;
      const forwardedCount = allReqs.filter(r => (r.timeline || []).some(t => String(t.action || '').includes('Chuyển tiếp từ') && String(t.action || '').includes(ADMIN_UNIT_MAP[id]?.shortName || '___'))).length;
      const forwardRate = Math.min(40, base.baseForwardRate + forwardedCount * 2);
      return {
        unitId: id,
        unitName: ADMIN_UNIT_MAP[id]?.shortName || id,
        accentColor: ADMIN_UNIT_MAP[id]?.accentColor || '#003B71',
        total,
        open: uReqs.filter(r => r.status !== 'resolved').length,
        resolved,
        successRate,
        avgHours: base.baseAvgHours,
        overdue: liveOverdue,
        forwardRate,
        satisfaction: base.baseSatisfaction
      };
    });
  },

  // Menu 8: Knowledge Base & Smart Assistant Integration
  getKnowledgeBase() {
    const raw = localStorage.getItem(STORAGE_KEYS.KNOWLEDGE_BASE);
    if (!raw) {
      const seed = buildInitialKnowledgeBase();
      localStorage.setItem(STORAGE_KEYS.KNOWLEDGE_BASE, JSON.stringify(seed));
      return seed;
    }
    try {
      const parsed = JSON.parse(raw);
      return Array.isArray(parsed) ? parsed : [];
    } catch {
      return buildInitialKnowledgeBase();
    }
  },

  saveKnowledgeBase(list) {
    localStorage.setItem(STORAGE_KEYS.KNOWLEDGE_BASE, JSON.stringify(list));
  },

  getKnowledgeBaseSummaryForAI() {
    const items = this.getKnowledgeBase().filter(k => k.active);
    if (items.length === 0) return '';
    return items.slice(0, 12).map((k, idx) =>
      `[${idx + 1}] (${k.category} · ${k.unitName}) ${k.title}\nHỏi: ${k.question}\nĐáp: ${k.answer}${k.formLink ? `\nBiểu mẫu: ${k.formLink}` : ''}`
    ).join('\n\n');
  },

  // Menu 9: Permissions & Organizations
  getPermissionMatrix() {
    const raw = localStorage.getItem(STORAGE_KEYS.PERMISSIONS);
    if (!raw) {
      const seed = buildInitialPermissionMatrix();
      localStorage.setItem(STORAGE_KEYS.PERMISSIONS, JSON.stringify(seed));
      return seed;
    }
    try {
      const parsed = JSON.parse(raw);
      return parsed && typeof parsed === 'object' ? parsed : buildInitialPermissionMatrix();
    } catch {
      return buildInitialPermissionMatrix();
    }
  },

  savePermissionMatrix(matrix) {
    localStorage.setItem(STORAGE_KEYS.PERMISSIONS, JSON.stringify(matrix));
  },

  getOrgUnits() {
    const raw = localStorage.getItem(STORAGE_KEYS.ORG_UNITS);
    if (!raw) {
      const seed = buildInitialOrgUnits();
      localStorage.setItem(STORAGE_KEYS.ORG_UNITS, JSON.stringify(seed));
      return seed;
    }
    try {
      const parsed = JSON.parse(raw);
      return Array.isArray(parsed) ? parsed : [];
    } catch {
      return buildInitialOrgUnits();
    }
  },

  saveOrgUnits(list) {
    localStorage.setItem(STORAGE_KEYS.ORG_UNITS, JSON.stringify(list));
  },

  // Menu 10: System Notification & Integrations
  getSystemBanner() {
    const raw = localStorage.getItem(STORAGE_KEYS.SYSTEM_BANNER);
    if (!raw) return { active: false, message: '', severity: 'info', updatedAt: '' };
    try {
      return JSON.parse(raw);
    } catch {
      return { active: false, message: '', severity: 'info', updatedAt: '' };
    }
  },

  saveSystemBanner(banner) {
    localStorage.setItem(STORAGE_KEYS.SYSTEM_BANNER, JSON.stringify({
      ...banner,
      updatedAt: new Date().toISOString()
    }));
  },

  getIntegrations() {
    const raw = localStorage.getItem(STORAGE_KEYS.INTEGRATIONS);
    if (!raw) {
      const seed = buildInitialIntegrations();
      localStorage.setItem(STORAGE_KEYS.INTEGRATIONS, JSON.stringify(seed));
      return seed;
    }
    try {
      const parsed = JSON.parse(raw);
      return Array.isArray(parsed) ? parsed : [];
    } catch {
      return buildInitialIntegrations();
    }
  },

  saveIntegrations(list) {
    localStorage.setItem(STORAGE_KEYS.INTEGRATIONS, JSON.stringify(list));
  },

  exportFullBackupJson() {
    const snapshot = {};
    for (let i = 0; i < localStorage.length; i++) {
      const key = localStorage.key(i);
      if (key && key.startsWith('ulis_')) {
        snapshot[key] = localStorage.getItem(key);
      }
    }
    return JSON.stringify({ exportedAt: new Date().toISOString(), app: 'ULIS Class Monitor Hub V3.0', data: snapshot }, null, 2);
  },

  resetV3DemoData() {
    localStorage.setItem(STORAGE_KEYS.INST_REQUESTS, JSON.stringify(buildInitialInstitutionalRequests()));
    localStorage.setItem(STORAGE_KEYS.OFFICIAL_ANNS, JSON.stringify(buildInitialOfficialAnnouncements()));
    localStorage.setItem(STORAGE_KEYS.ROUTING_RULES, JSON.stringify(ROUTING_RULES));
    localStorage.setItem(STORAGE_KEYS.WORKFLOWS, JSON.stringify(buildInitialWorkflows()));
    localStorage.setItem(STORAGE_KEYS.INST_SURVEYS, JSON.stringify(buildInitialInstSurveys()));
    localStorage.setItem(STORAGE_KEYS.KNOWLEDGE_BASE, JSON.stringify(buildInitialKnowledgeBase()));
    localStorage.setItem(STORAGE_KEYS.PERMISSIONS, JSON.stringify(buildInitialPermissionMatrix()));
    localStorage.setItem(STORAGE_KEYS.ORG_UNITS, JSON.stringify(buildInitialOrgUnits()));
    localStorage.setItem(STORAGE_KEYS.AUDIT_LOGS, JSON.stringify(buildInitialAuditLogs()));
    localStorage.setItem(STORAGE_KEYS.INTEGRATIONS, JSON.stringify(buildInitialIntegrations()));
    localStorage.removeItem(STORAGE_KEYS.SYSTEM_BANNER);
  }
};
