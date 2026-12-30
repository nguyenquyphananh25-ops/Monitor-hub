/**
 * ULIS Class Monitor Hub - V2.0 Priority P0 Views & Interactions
 * - Executive Dashboard (Trung tâm điều hành lớp trưởng)
 * - Task Management (Kanban + List/Table + Detail Drawer + Smart Templates)
 * - Student Portal P0 (Shared localStorage synced with Monitor Mode)
 * Strict Zero-Yellow Rule: Navy (#003B71), Royal Blue, Sky, Indigo, Emerald, Crimson, Slate.
 */

import {
  TASK_STATUSES,
  TASK_STATUS_MAP,
  TASK_CATEGORIES,
  TASK_CATEGORY_MAP,
  TASK_TEMPLATES,
  offsetDateISO
} from './p0Data.js';

export function escHtml(str) {
  if (str === null || str === undefined) return '';
  return String(str)
    .replace(/&/g, '&amp;')
    .replace(/</g, '&lt;')
    .replace(/>/g, '&gt;')
    .replace(/"/g, '&quot;')
    .replace(/'/g, '&#39;');
}

function safeUrl(url) {
  if (!url) return '';
  const trimmed = String(url).trim();
  if (/^https?:\/\//i.test(trimmed)) return trimmed;
  return '';
}

function formatViDate(isoDate) {
  if (!isoDate) return '—';
  const parts = String(isoDate).slice(0, 10).split('-');
  if (parts.length !== 3) return escHtml(isoDate);
  return `${parts[2]}/${parts[1]}/${parts[0]}`;
}

function formatViDateTime(isoTs) {
  if (!isoTs) return '';
  const d = new Date(isoTs);
  if (isNaN(d.getTime())) return '';
  const hh = String(d.getHours()).padStart(2, '0');
  const mm = String(d.getMinutes()).padStart(2, '0');
  const dd = String(d.getDate()).padStart(2, '0');
  const mo = String(d.getMonth() + 1).padStart(2, '0');
  return `${hh}:${mm} · ${dd}/${mo}`;
}

function getDaysDiff(isoDate) {
  if (!isoDate) return 999;
  const target = new Date(`${String(isoDate).slice(0, 10)}T12:00:00`);
  const now = new Date();
  now.setHours(12, 0, 0, 0);
  return Math.round((target.getTime() - now.getTime()) / (1000 * 3600 * 24));
}

function getDeadlineBadge(isoDate, effectiveStatus) {
  if (effectiveStatus === 'done') {
    return `<span class="inline-flex items-center gap-1 text-[11px] font-medium text-emerald-700"><i class="fa-regular fa-calendar-check"></i>${formatViDate(isoDate)}</span>`;
  }
  const diff = getDaysDiff(isoDate);
  if (diff < 0) {
    return `<span class="inline-flex items-center gap-1 text-[11px] font-bold text-red-700 bg-red-50 border border-red-200 px-1.5 py-0.5 rounded"><i class="fa-solid fa-clock"></i>Trễ ${Math.abs(diff)} ngày</span>`;
  }
  if (diff === 0) {
    return `<span class="inline-flex items-center gap-1 text-[11px] font-bold text-red-700 bg-red-50 border border-red-200 px-1.5 py-0.5 rounded"><i class="fa-solid fa-bolt"></i>Hôm nay</span>`;
  }
  if (diff <= 3) {
    return `<span class="inline-flex items-center gap-1 text-[11px] font-bold text-sky-700 bg-sky-50 border border-sky-200 px-1.5 py-0.5 rounded"><i class="fa-regular fa-clock"></i>Còn ${diff} ngày</span>`;
  }
  return `<span class="inline-flex items-center gap-1 text-[11px] font-medium text-slate-600"><i class="fa-regular fa-calendar"></i>${formatViDate(isoDate)}</span>`;
}

function getInitials(fullName) {
  if (!fullName) return 'SV';
  const parts = String(fullName).trim().split(/\s+/);
  if (parts.length === 1) return parts[0].charAt(0).toUpperCase();
  return (parts[parts.length - 2].charAt(0) + parts[parts.length - 1].charAt(0)).toUpperCase();
}

function getSourceMeta(source) {
  if (source === 'drl') return { label: 'Điểm rèn luyện', cls: 'bg-blue-50 text-blue-700 border-blue-200', icon: 'fa-award' };
  if (source === 'congress') return { label: 'Hồ sơ Chi hội', cls: 'bg-sky-50 text-sky-700 border-sky-200', icon: 'fa-landmark' };
  if (source === 'survey') return { label: 'Khảo sát lớp', cls: 'bg-indigo-50 text-indigo-700 border-indigo-200', icon: 'fa-square-poll-vertical' };
  if (source === 'attendance') return { label: 'Chuyên cần', cls: 'bg-red-50 text-red-700 border-red-200', icon: 'fa-clipboard-user' };
  if (source && source.startsWith('template:')) return { label: 'Mẫu định kỳ', cls: 'bg-emerald-50 text-emerald-700 border-emerald-200', icon: 'fa-layer-group' };
  return { label: 'Nhiệm vụ lớp', cls: 'bg-slate-100 text-slate-700 border-slate-300', icon: 'fa-list-check' };
}

function computeAttendanceAlerts(Storage, classId, students) {
  const store = Storage.getAttendanceStore(classId);
  const studentById = {};
  students.forEach(s => { studentById[s.id] = s; studentById[s.studentId] = s; });

  const alerts = [];
  (store.courses || []).forEach(course => {
    const records = course.records || {};
    const totalWeeks = course.totalWeeks || 15;
    const threshold = course.absenceThresholdPct || 20;

    Object.entries(records).forEach(([sid, arr]) => {
      if (!Array.isArray(arr)) return;
      const unexcused = arr.filter(x => x === 'U').length;
      const excused = arr.filter(x => x === 'A').length;
      const lates = arr.filter(x => x === 'L').length;
      const equivalentAbsent = unexcused + excused + lates * 0.5;
      const pct = Math.round((equivalentAbsent / totalWeeks) * 100);
      if (pct >= Math.max(10, threshold - 5)) {
        const st = studentById[sid] || { fullName: `SV ${sid}`, studentId: sid };
        alerts.push({
          studentName: st.fullName,
          studentId: st.studentId || sid,
          courseName: course.courseName || course.courseId || 'Học phần',
          unexcused,
          excused,
          lates,
          pct,
          isCritical: pct >= threshold
        });
      }
    });
  });

  alerts.sort((a, b) => b.pct - a.pct);
  return alerts;
}

function getActiveClassId(state) {
  if (!state.currentUser) return '23E12';
  return state.currentUser.role === 'admin' ? '23E12' : state.currentUser.classId;
}

function buildStudentMap(students) {
  const map = {};
  students.forEach(s => { map[s.studentId] = s; });
  return map;
}

// -------------------------------------------------------------
// 1. EXECUTIVE DASHBOARD V2 (Trung tâm điều hành lớp trưởng)
// -------------------------------------------------------------
export function renderDashboardV2View(ctx) {
  const { Storage, state } = ctx;
  const classId = getActiveClassId(state);
  const students = Storage.getStudents(classId);
  const customCols = Storage.getCustomColumns(classId);
  const rosterValidation = Storage.validateStudentRoster(students, customCols);
  const faculty = Storage.getFaculty(classId);
  const drlList = Storage.getDrl(classId);
  const tasks = Storage.getTasks(classId);
  const stats = Storage.computeTaskStats(classId);
  const notifications = Storage.getClassNotifications(classId);
  const events = Storage.getClassEvents(classId);
  const attendanceAlerts = computeAttendanceAlerts(Storage, classId, students);
  const studentMap = buildStudentMap(students);

  const criticalAttendance = attendanceAlerts.filter(a => a.isCritical);
  const drlIssues = drlList.filter(d => !Storage.validateDrlRecord(d).isValid).length;
  const totalAlerts = stats.overdue + criticalAttendance.length + rosterValidation.invalidCount;
  const unreadNotis = notifications.filter(n => !n.read).length;

  // Aggregated upcoming deadlines from Tasks + DRL + Congress + Surveys
  const aggregatedDeadlines = [];
  tasks.forEach(t => {
    const eff = Storage.getEffectiveTaskStatus(t);
    if (eff === 'done') return;
    const srcMeta = getSourceMeta(t.source);
    const assignee = studentMap[t.assigneeId];
    aggregatedDeadlines.push({
      id: t.id,
      title: t.title,
      deadline: t.deadline,
      effectiveStatus: eff,
      sourceLabel: srcMeta.label,
      sourceCls: srcMeta.cls,
      sourceIcon: srcMeta.icon,
      assigneeName: assignee ? assignee.fullName : 'Chưa phân công',
      type: 'task'
    });
  });

  // Add automatic module-level reminders if not already represented closely
  if (drlIssues > 0) {
    aggregatedDeadlines.push({
      id: 'auto_drl',
      title: `Hoàn tất rà soát ${drlIssues} phiếu Điểm rèn luyện có cảnh báo`,
      deadline: offsetDateISO(4),
      effectiveStatus: 'in_progress',
      sourceLabel: 'Điểm rèn luyện',
      sourceCls: 'bg-blue-50 text-blue-700 border-blue-200',
      sourceIcon: 'fa-award',
      assigneeName: 'Ban cán sự lớp',
      type: 'nav',
      targetView: 'drl'
    });
  }
  aggregatedDeadlines.sort((a, b) => (a.deadline || '9999-12-31').localeCompare(b.deadline || '9999-12-31'));
  const topDeadlines = aggregatedDeadlines.slice(0, 6);

  const upcomingEvents = [...events]
    .sort((a, b) => (a.date || '').localeCompare(b.date || ''))
    .slice(0, 4);

  const topFaculty = faculty.slice(0, 3);
  const advisor = faculty.find(f => (f.role || '').toLowerCase().includes('cố vấn')) || faculty[0];

  return `
    <div class="max-w-7xl mx-auto space-y-6">
      <!-- Executive Hero Banner -->
      <div class="bg-[#003B71] rounded-2xl p-5 sm:p-6 text-white shadow-md relative overflow-hidden">
        <div class="relative z-10 flex flex-col lg:flex-row lg:items-center justify-between gap-4">
          <div class="space-y-1.5">
            <div class="inline-flex items-center gap-2 text-[11px] font-bold uppercase tracking-wider text-blue-100 bg-blue-900/70 border border-blue-700/80 px-2.5 py-1 rounded-md">
              <i class="fa-solid fa-gauge-high text-sky-300"></i>
              Trung tâm điều hành · Lớp ${escHtml(classId)}
            </div>
            <h1 class="text-xl sm:text-2xl font-bold tracking-tight">
              Xin chào, ${escHtml(state.currentUser.fullName)}
            </h1>
            <p class="text-xs sm:text-sm text-blue-100 max-w-2xl leading-relaxed">
              Tổng hợp tiến độ phân công Ban cán sự, hạn nộp hồ sơ học vụ, thông báo từ Khoa/Giảng viên và cảnh báo chuyên cần theo thời gian thực.
            </p>
          </div>
          <div class="flex flex-wrap items-center gap-2.5 shrink-0">
            <button type="button" onclick="window.p0OpenTaskModal()" class="inline-flex items-center gap-2 px-4 py-2.5 bg-white hover:bg-blue-50 text-[#003B71] font-bold text-xs sm:text-sm rounded-xl shadow-sm transition-all cursor-pointer">
              <i class="fa-solid fa-plus"></i>
              Tạo công việc nhanh
            </button>
            <button type="button" onclick="window.p0GoToView('tasks')" class="inline-flex items-center gap-2 px-3.5 py-2.5 bg-blue-800/80 hover:bg-blue-700 text-white font-semibold text-xs sm:text-sm rounded-xl border border-blue-600 transition-all cursor-pointer">
              <i class="fa-solid fa-table-columns"></i>
              Bảng công việc
            </button>
          </div>
        </div>
        <div class="mt-4 pt-3.5 border-t border-blue-800/80 flex flex-wrap items-center gap-x-5 gap-y-2 text-xs text-blue-100 relative z-10">
          <span class="inline-flex items-center gap-1.5">
            <i class="fa-solid fa-users text-sky-300"></i> Sĩ số: <strong class="text-white font-mono-num">${students.length} SV</strong>
          </span>
          ${advisor ? `
            <span class="inline-flex items-center gap-1.5">
              <i class="fa-solid fa-chalkboard-user text-sky-300"></i> CVHT: <strong class="text-white">${escHtml(advisor.name)}</strong>
            </span>
          ` : ''}
          <span class="inline-flex items-center gap-1.5">
            <i class="fa-solid fa-pen-nib ${state.currentUser.signature ? 'text-emerald-300' : 'text-sky-200'}"></i>
            Chữ ký số: <strong class="text-white">${state.currentUser.signature ? 'Đã kích hoạt' : 'Chưa thiết lập'}</strong>
          </span>
          <span class="inline-flex items-center gap-1.5">
            <i class="fa-solid fa-envelope-open-text text-sky-300"></i>
            Thông báo chưa đọc: <strong class="text-white font-mono-num">${unreadNotis}</strong>
          </span>
        </div>
      </div>

      <!-- Top 4 KPI Summary Cards -->
      <div class="grid grid-cols-1 sm:grid-cols-2 xl:grid-cols-4 gap-4">
        <!-- KPI 1: Active Tasks -->
        <button type="button" onclick="window.p0FilterTasksAndGo('all')" class="text-left bg-white rounded-xl p-5 border border-slate-200 shadow-xs hover:border-indigo-300 hover:shadow-md transition-all cursor-pointer group">
          <div class="flex items-start justify-between gap-2">
            <div>
              <div class="text-xs font-semibold text-slate-500">Công việc đang thực hiện</div>
              <div class="text-3xl font-bold text-slate-900 mt-1.5 font-mono-num">${stats.activeCount}</div>
            </div>
            <div class="w-10 h-10 rounded-xl bg-indigo-50 text-indigo-600 border border-indigo-100 flex items-center justify-center shrink-0 group-hover:bg-indigo-600 group-hover:text-white transition-colors">
              <i class="fa-solid fa-list-check text-base"></i>
            </div>
          </div>
          <div class="mt-3 flex flex-wrap items-center gap-2 text-[11px] font-semibold">
            <span class="px-1.5 py-0.5 rounded bg-indigo-50 text-indigo-700 border border-indigo-200 font-mono-num">${stats.in_progress} đang làm</span>
            <span class="px-1.5 py-0.5 rounded bg-sky-50 text-sky-700 border border-sky-200 font-mono-num">${stats.review} chờ duyệt</span>
            <span class="px-1.5 py-0.5 rounded bg-slate-100 text-slate-600 border border-slate-200 font-mono-num">${stats.todo} chưa làm</span>
          </div>
        </button>

        <!-- KPI 2: Due Soon (3 days) -->
        <button type="button" onclick="window.p0FilterTasksAndGo('all')" class="text-left bg-white rounded-xl p-5 border border-slate-200 shadow-xs hover:border-sky-300 hover:shadow-md transition-all cursor-pointer group">
          <div class="flex items-start justify-between gap-2">
            <div>
              <div class="text-xs font-semibold text-slate-500">Sắp đến hạn (3 ngày tới)</div>
              <div class="text-3xl font-bold text-sky-700 mt-1.5 font-mono-num">${stats.dueSoonCount}</div>
            </div>
            <div class="w-10 h-10 rounded-xl bg-sky-50 text-sky-600 border border-sky-100 flex items-center justify-center shrink-0 group-hover:bg-sky-600 group-hover:text-white transition-colors">
              <i class="fa-solid fa-clock text-base"></i>
            </div>
          </div>
          <div class="mt-3 text-[11px] text-slate-600 font-medium flex items-center gap-1.5">
            <i class="fa-regular fa-calendar text-sky-600"></i>
            Tổng hợp từ ĐRL, Chi hội & Nhiệm vụ lớp
          </div>
        </button>

        <!-- KPI 3: Completion Rate -->
        <button type="button" onclick="window.p0FilterTasksAndGo('done')" class="text-left bg-white rounded-xl p-5 border border-slate-200 shadow-xs hover:border-emerald-300 hover:shadow-md transition-all cursor-pointer group">
          <div class="flex items-start justify-between gap-2">
            <div>
              <div class="text-xs font-semibold text-slate-500">Tỷ lệ hoàn thành của BCS</div>
              <div class="text-3xl font-bold text-emerald-700 mt-1.5 font-mono-num">${stats.completionRate}%</div>
            </div>
            <div class="w-10 h-10 rounded-xl bg-emerald-50 text-emerald-600 border border-emerald-100 flex items-center justify-center shrink-0 group-hover:bg-emerald-600 group-hover:text-white transition-colors">
              <i class="fa-solid fa-circle-check text-base"></i>
            </div>
          </div>
          <div class="mt-3 space-y-1.5">
            <div class="h-2 w-full bg-slate-100 rounded-full overflow-hidden">
              <div class="h-full bg-emerald-600 rounded-full transition-all" style="width: ${stats.completionRate}%;"></div>
            </div>
            <div class="text-[11px] text-slate-600 font-medium font-mono-num">
              ${stats.done}/${stats.total} đầu việc đã hoàn tất
            </div>
          </div>
        </button>

        <!-- KPI 4: Critical Alerts -->
        <div class="bg-white rounded-xl p-5 border ${totalAlerts > 0 ? 'border-red-200 bg-red-50/20' : 'border-slate-200'} shadow-xs">
          <div class="flex items-start justify-between gap-2">
            <div>
              <div class="text-xs font-semibold text-slate-600">Cảnh báo cần xử lý ngay</div>
              <div class="text-3xl font-bold ${totalAlerts > 0 ? 'text-red-600' : 'text-emerald-700'} mt-1.5 font-mono-num">${totalAlerts}</div>
            </div>
            <div class="w-10 h-10 rounded-xl ${totalAlerts > 0 ? 'bg-red-50 text-red-600 border-red-200' : 'bg-emerald-50 text-emerald-600 border-emerald-100'} border flex items-center justify-center shrink-0">
              <i class="fa-solid ${totalAlerts > 0 ? 'fa-triangle-exclamation' : 'fa-circle-check'} text-base"></i>
            </div>
          </div>
          <div class="mt-3 flex flex-wrap items-center gap-1.5 text-[11px] font-semibold">
            <button type="button" onclick="window.p0FilterTasksAndGo('overdue')" class="px-1.5 py-0.5 rounded cursor-pointer ${stats.overdue > 0 ? 'bg-red-100 text-red-700 border border-red-200' : 'bg-slate-100 text-slate-500 border border-slate-200'}">
              ${stats.overdue} quá hạn
            </button>
            <button type="button" onclick="window.p0GoToView('attendance')" class="px-1.5 py-0.5 rounded cursor-pointer ${criticalAttendance.length > 0 ? 'bg-red-100 text-red-700 border border-red-200' : 'bg-slate-100 text-slate-500 border border-slate-200'}">
              ${criticalAttendance.length} chuyên cần
            </button>
            <button type="button" onclick="window.p0GoToView('roster')" class="px-1.5 py-0.5 rounded cursor-pointer ${rosterValidation.invalidCount > 0 ? 'bg-red-100 text-red-700 border border-red-200' : 'bg-slate-100 text-slate-500 border border-slate-200'}">
              ${rosterValidation.invalidCount} dữ liệu lỗi
            </button>
          </div>
        </div>
      </div>

      <!-- Main Two-Column Executive Grid -->
      <div class="grid grid-cols-1 lg:grid-cols-12 gap-5">
        <!-- LEFT COLUMN (7 cols): Upcoming Deadlines + Activity Schedule -->
        <div class="lg:col-span-7 space-y-5">
          <!-- Deadline sắp tới -->
          <section class="bg-white rounded-xl border border-slate-200 shadow-xs overflow-hidden">
            <div class="px-5 py-3.5 border-b border-slate-100 flex items-center justify-between gap-3">
              <div class="flex items-center gap-2.5">
                <span class="w-8 h-8 rounded-lg bg-blue-50 text-[#003B71] flex items-center justify-center border border-blue-100">
                  <i class="fa-solid fa-calendar-day text-sm"></i>
                </span>
                <div>
                  <h2 class="text-sm font-bold text-slate-900">Deadline sắp tới</h2>
                  <p class="text-[11px] text-slate-500">Tổng hợp tự động từ ĐRL, Hồ sơ Chi hội, Khảo sát & Nhiệm vụ lớp</p>
                </div>
              </div>
              <button type="button" onclick="window.p0GoToView('tasks')" class="text-xs font-semibold text-[#1D4ED8] hover:text-[#003B71] cursor-pointer shrink-0">
                Xem tất cả →
              </button>
            </div>
            <div class="divide-y divide-slate-100">
              ${topDeadlines.length === 0 ? `
                <div class="p-8 text-center text-xs text-slate-500">
                  <i class="fa-solid fa-circle-check text-emerald-500 text-2xl mb-2 block"></i>
                  Tuyệt vời! Không có deadline nào đang chờ xử lý.
                </div>
              ` : topDeadlines.map(item => {
                const statusMeta = TASK_STATUS_MAP[item.effectiveStatus] || TASK_STATUS_MAP.todo;
                const clickAttr = item.type === 'task'
                  ? `window.p0OpenTaskDrawer('${item.id}')`
                  : `window.p0GoToView('${item.targetView}')`;
                return `
                  <div onclick="${clickAttr}" class="px-5 py-3.5 hover:bg-slate-50 transition-colors cursor-pointer flex flex-col sm:flex-row sm:items-center justify-between gap-2.5">
                    <div class="min-w-0 space-y-1">
                      <div class="flex flex-wrap items-center gap-1.5">
                        <span class="inline-flex items-center gap-1 px-1.5 py-0.5 text-[10px] font-bold rounded border ${item.sourceCls}">
                          <i class="fa-solid ${item.sourceIcon}"></i>${escHtml(item.sourceLabel)}
                        </span>
                        <span class="inline-flex items-center gap-1 px-1.5 py-0.5 text-[10px] font-bold rounded border ${statusMeta.badgeClass}">
                          ${escHtml(statusMeta.shortLabel)}
                        </span>
                      </div>
                      <div class="text-sm font-semibold text-slate-900 truncate">${escHtml(item.title)}</div>
                      <div class="text-[11px] text-slate-500 flex items-center gap-2">
                        <span><i class="fa-regular fa-user text-slate-400 mr-1"></i>${escHtml(item.assigneeName)}</span>
                      </div>
                    </div>
                    <div class="shrink-0 sm:text-right">
                      ${getDeadlineBadge(item.deadline, item.effectiveStatus)}
                      <div class="text-[10px] text-slate-400 mt-0.5 font-mono-num">${formatViDate(item.deadline)}</div>
                    </div>
                  </div>
                `;
              }).join('')}
            </div>
          </section>

          <!-- Lịch hoạt động sắp tới -->
          <section class="bg-white rounded-xl border border-slate-200 shadow-xs overflow-hidden">
            <div class="px-5 py-3.5 border-b border-slate-100 flex items-center justify-between gap-3">
              <div class="flex items-center gap-2.5">
                <span class="w-8 h-8 rounded-lg bg-indigo-50 text-indigo-700 flex items-center justify-center border border-indigo-100">
                  <i class="fa-solid fa-calendar-days text-sm"></i>
                </span>
                <div>
                  <h2 class="text-sm font-bold text-slate-900">Lịch hoạt động sắp tới</h2>
                  <p class="text-[11px] text-slate-500">Các buổi họp Ban cán sự, sinh hoạt lớp và sự kiện trọng tâm</p>
                </div>
              </div>
              <button type="button" onclick="window.p0OpenTemplateModal()" class="text-xs font-semibold text-indigo-700 hover:text-indigo-900 cursor-pointer shrink-0">
                + Tạo từ mẫu
              </button>
            </div>
            <div class="p-4 grid grid-cols-1 sm:grid-cols-2 gap-3">
              ${upcomingEvents.map(ev => {
                const parts = String(ev.date || '').split('-');
                const day = parts[2] || '--';
                const month = parts[1] ? `Th${parts[1]}` : '--';
                return `
                  <div class="p-3.5 rounded-xl border border-slate-200 bg-slate-50/70 hover:bg-white hover:border-blue-300 transition-all flex gap-3">
                    <div class="w-12 h-12 rounded-lg bg-[#003B71] text-white flex flex-col items-center justify-center shrink-0">
                      <span class="text-[10px] font-medium uppercase leading-none text-blue-200">${month}</span>
                      <span class="text-base font-bold font-mono-num leading-tight">${day}</span>
                    </div>
                    <div class="min-w-0 space-y-1">
                      <span class="inline-block px-1.5 py-0.5 text-[10px] font-bold rounded border ${ev.badgeClass}">${escHtml(ev.type)}</span>
                      <div class="text-xs font-bold text-slate-900 leading-snug">${escHtml(ev.title)}</div>
                      <div class="text-[11px] text-slate-500 flex items-center gap-1 truncate">
                        <i class="fa-regular fa-clock text-[10px]"></i> ${escHtml(ev.time)}
                      </div>
                      <div class="text-[11px] text-slate-500 flex items-center gap-1 truncate">
                        <i class="fa-solid fa-location-dot text-[10px]"></i> ${escHtml(ev.location)}
                      </div>
                    </div>
                  </div>
                `;
              }).join('')}
            </div>
          </section>
        </div>

        <!-- RIGHT COLUMN (5 cols): Announcements + Attendance Status -->
        <div class="lg:col-span-5 space-y-5">
          <!-- Thông báo mới từ Giảng viên / Khoa / Nhà trường -->
          <section class="bg-white rounded-xl border border-slate-200 shadow-xs overflow-hidden">
            <div class="px-5 py-3.5 border-b border-slate-100 flex items-center justify-between gap-2">
              <div class="flex items-center gap-2.5">
                <span class="w-8 h-8 rounded-lg bg-sky-50 text-sky-700 flex items-center justify-center border border-sky-100">
                  <i class="fa-solid fa-bullhorn text-sm"></i>
                </span>
                <div>
                  <h2 class="text-sm font-bold text-slate-900">Thông báo mới</h2>
                  <p class="text-[11px] text-slate-500">Từ Giảng viên / Khoa / Nhà trường</p>
                </div>
              </div>
              ${unreadNotis > 0 ? `<span class="px-2 py-0.5 text-[11px] font-bold rounded bg-sky-100 text-sky-800 border border-sky-200 font-mono-num">${unreadNotis} mới</span>` : ''}
            </div>
            <div class="divide-y divide-slate-100 max-h-[340px] overflow-y-auto">
              ${notifications.map(n => `
                <div class="p-4 ${!n.read ? 'bg-sky-50/35' : 'bg-white'} hover:bg-slate-50 transition-colors space-y-1.5">
                  <div class="flex items-center justify-between gap-2">
                    <div class="flex items-center gap-1.5">
                      <span class="px-1.5 py-0.5 text-[10px] font-bold rounded border ${n.sourceBadgeClass}">${escHtml(n.source)}</span>
                      ${!n.read ? `<span class="w-2 h-2 rounded-full bg-sky-600" title="Chưa đọc"></span>` : ''}
                    </div>
                    <span class="text-[10px] text-slate-400 font-mono-num">${formatViDateTime(n.createdAt)}</span>
                  </div>
                  <div class="text-xs font-bold text-slate-900 leading-snug">${escHtml(n.title)}</div>
                  <p class="text-[11px] text-slate-600 leading-relaxed">${escHtml(n.summary)}</p>
                  <div class="flex items-center justify-between gap-2 pt-1">
                    <span class="text-[10px] font-medium text-slate-500 truncate">${escHtml(n.sender)}</span>
                    <div class="flex items-center gap-1.5 shrink-0">
                      ${!n.read ? `
                        <button type="button" onclick="window.p0MarkNotiRead('${n.id}')" class="px-2 py-1 text-[10px] font-semibold text-slate-700 bg-white hover:bg-slate-100 border border-slate-200 rounded cursor-pointer">
                          Đã đọc
                        </button>
                      ` : ''}
                      <button type="button" onclick="window.p0CreateTaskFromNoti('${n.id}')" class="px-2 py-1 text-[10px] font-bold text-[#1D4ED8] bg-blue-50 hover:bg-blue-100 border border-blue-200 rounded cursor-pointer">
                        + Giao việc
                      </button>
                    </div>
                  </div>
                </div>
              `).join('')}
            </div>
          </section>

          <!-- Tình trạng chuyên cần cần lưu ý -->
          <section class="bg-white rounded-xl border border-slate-200 shadow-xs overflow-hidden">
            <div class="px-5 py-3.5 border-b border-slate-100 flex items-center justify-between gap-2">
              <div class="flex items-center gap-2.5">
                <span class="w-8 h-8 rounded-lg ${criticalAttendance.length > 0 ? 'bg-red-50 text-red-600 border-red-200' : 'bg-emerald-50 text-emerald-600 border-emerald-100'} flex items-center justify-center border">
                  <i class="fa-solid fa-clipboard-user text-sm"></i>
                </span>
                <div>
                  <h2 class="text-sm font-bold text-slate-900">Chuyên cần cần lưu ý</h2>
                  <p class="text-[11px] text-slate-500">Liên kết trực tiếp từ Sổ điểm danh các môn</p>
                </div>
              </div>
              <button type="button" onclick="window.p0GoToView('attendance')" class="text-xs font-semibold text-[#1D4ED8] hover:text-[#003B71] cursor-pointer shrink-0">
                Mở sổ →
              </button>
            </div>
            <div class="p-4 space-y-2.5">
              ${attendanceAlerts.length === 0 ? `
                <div class="py-5 text-center text-xs text-emerald-700 bg-emerald-50/60 border border-emerald-200 rounded-xl font-medium">
                  <i class="fa-solid fa-circle-check mr-1.5"></i>
                  Chưa có sinh viên nào chạm ngưỡng cảnh báo vắng học.
                </div>
              ` : attendanceAlerts.slice(0, 5).map(a => `
                <div class="p-3 rounded-xl border ${a.isCritical ? 'bg-red-50/60 border-red-200' : 'bg-slate-50 border-slate-200'} flex items-center justify-between gap-3">
                  <div class="min-w-0">
                    <div class="text-xs font-bold text-slate-900 truncate">${escHtml(a.studentName)} <span class="font-mono-num font-medium text-slate-500">(${escHtml(a.studentId)})</span></div>
                    <div class="text-[11px] text-slate-600 truncate mt-0.5">${escHtml(a.courseName)}</div>
                    <div class="text-[10px] text-slate-500 mt-0.5 font-mono-num">
                      KP: ${a.unexcused} · CP: ${a.excused} · Muộn: ${a.lates}
                    </div>
                  </div>
                  <span class="px-2 py-1 rounded-lg text-[11px] font-bold font-mono-num shrink-0 border ${a.isCritical ? 'bg-red-100 text-red-700 border-red-300' : 'bg-sky-50 text-sky-700 border-sky-200'}">
                    ${a.pct}% vắng
                  </span>
                </div>
              `).join('')}
            </div>
          </section>

          <!-- Liên hệ nhanh Giảng viên -->
          <section class="bg-white rounded-xl border border-slate-200 shadow-xs p-4 space-y-3">
            <div class="flex items-center justify-between">
              <h3 class="text-xs font-bold uppercase tracking-wider text-slate-500">Liên hệ nhanh Giảng viên</h3>
              <button type="button" onclick="window.p0GoToView('faculty')" class="text-[11px] font-semibold text-[#1D4ED8] hover:text-[#003B71] cursor-pointer">
                Danh bạ (${faculty.length}) →
              </button>
            </div>
            <div class="space-y-2">
              ${topFaculty.map(f => `
                <div class="flex items-center justify-between gap-2 p-2.5 rounded-lg bg-slate-50 border border-slate-100">
                  <div class="min-w-0">
                    <div class="text-xs font-bold text-slate-900 truncate">${escHtml(f.name)}</div>
                    <div class="text-[11px] text-slate-500 truncate">${escHtml(f.subject || f.role || f.department || '')}</div>
                  </div>
                  ${f.email ? `
                    <button type="button" onclick="window.p0CopyText('${escHtml(f.email)}', 'Đã sao chép email giảng viên')" class="px-2 py-1 text-[10px] font-semibold bg-white hover:bg-blue-50 text-[#003B71] border border-slate-200 rounded shrink-0 cursor-pointer">
                      <i class="fa-regular fa-copy mr-1"></i>Email
                    </button>
                  ` : ''}
                </div>
              `).join('')}
            </div>
          </section>
        </div>
      </div>
    </div>
  `;
}

// -------------------------------------------------------------
// 2. TASK MANAGEMENT (Kanban + List/Table + Smart Templates)
// -------------------------------------------------------------
function filterTasksList(Storage, state, classId) {
  const tasks = Storage.getTasks(classId);
  const f = state.taskFilters || { search: '', status: 'all', category: 'all', assignee: 'all' };
  const q = (f.search || '').trim().toLowerCase();

  return tasks.filter(t => {
    const eff = Storage.getEffectiveTaskStatus(t);
    if (f.status && f.status !== 'all' && eff !== f.status) return false;
    if (f.category && f.category !== 'all' && t.category !== f.category) return false;
    if (f.assignee && f.assignee !== 'all') {
      const isMain = t.assigneeId === f.assignee;
      const isCollab = (t.collaboratorIds || []).includes(f.assignee);
      if (!isMain && !isCollab) return false;
    }
    if (q) {
      const hay = `${t.title} ${t.description} ${t.attachmentName || ''}`.toLowerCase();
      if (!hay.includes(q)) return false;
    }
    return true;
  });
}

export function renderTasksView(ctx) {
  const { Storage, state } = ctx;
  const classId = getActiveClassId(state);
  const students = Storage.getStudents(classId);
  const studentMap = buildStudentMap(students);
  const stats = Storage.computeTaskStats(classId);
  const filteredTasks = filterTasksList(Storage, state, classId);
  const viewMode = state.taskViewMode || 'kanban';
  const f = state.taskFilters || { search: '', status: 'all', category: 'all', assignee: 'all' };

  return `
    <div class="max-w-7xl mx-auto space-y-5">
      <!-- Page Header -->
      <div class="bg-white rounded-2xl border border-slate-200 p-5 shadow-xs flex flex-col lg:flex-row lg:items-center justify-between gap-4">
        <div class="space-y-1">
          <div class="flex items-center gap-2">
            <span class="px-2 py-0.5 text-[10px] font-bold uppercase tracking-wider rounded bg-blue-50 text-[#003B71] border border-blue-200">
              Lớp ${escHtml(classId)}
            </span>
            <span class="text-xs text-slate-500 font-medium font-mono-num">
              Hoàn thành ${stats.done}/${stats.total} (${stats.completionRate}%)
            </span>
          </div>
          <h1 class="text-xl font-bold text-slate-900">Quản lý & Phân công công việc</h1>
          <p class="text-xs text-slate-600">
            Giao việc cho Lớp phó, Tổ trưởng, sinh viên; theo dõi tiến độ Kanban, trao đổi bình luận và khởi tạo nhanh từ mẫu định kỳ.
          </p>
        </div>

        <div class="flex flex-wrap items-center gap-2.5 shrink-0">
          <!-- Smart Periodic Templates Dropdown -->
          <div class="relative" id="tpl-dropdown-wrapper">
            <button type="button" onclick="window.p0ToggleTemplateMenu(event)" class="inline-flex items-center gap-2 px-3.5 py-2 bg-slate-50 hover:bg-blue-50 text-[#003B71] border border-slate-300 hover:border-blue-300 font-bold text-xs rounded-xl transition-colors cursor-pointer">
              <i class="fa-solid fa-layer-group"></i>
              + Tạo từ mẫu
              <i class="fa-solid fa-chevron-down text-[10px]"></i>
            </button>
            <div id="tpl-dropdown-menu" class="hidden absolute right-0 mt-2 w-80 bg-white rounded-xl shadow-xl border border-slate-200 z-40 overflow-hidden">
              <div class="px-3.5 py-2.5 bg-slate-50 border-b border-slate-200 text-[11px] font-bold text-slate-700 uppercase tracking-wider">
                Mẫu công việc định kỳ
              </div>
              <div class="p-1.5 space-y-1">
                ${Object.values(TASK_TEMPLATES).map(tpl => `
                  <button type="button" onclick="window.p0ApplyTemplate('${tpl.id}')" class="w-full text-left p-2.5 rounded-lg hover:bg-blue-50 transition-colors flex items-start gap-2.5 cursor-pointer">
                    <span class="w-8 h-8 rounded-lg bg-[#003B71] text-white flex items-center justify-center shrink-0 mt-0.5">
                      <i class="fa-solid ${tpl.icon} text-xs"></i>
                    </span>
                    <div class="min-w-0">
                      <div class="text-xs font-bold text-slate-900">${escHtml(tpl.title)}</div>
                      <div class="text-[11px] text-slate-500 leading-snug mt-0.5">${escHtml(tpl.subtitle)}</div>
                    </div>
                  </button>
                `).join('')}
              </div>
            </div>
          </div>

          <button type="button" onclick="window.p0OpenTaskModal()" class="inline-flex items-center gap-2 px-4 py-2 bg-[#003B71] hover:bg-blue-900 text-white font-bold text-xs rounded-xl shadow-sm transition-colors cursor-pointer">
            <i class="fa-solid fa-plus"></i>
            Tạo công việc mới
          </button>
        </div>
      </div>

      <!-- Status Summary Chips + View Toggle + Filters -->
      <div class="bg-white rounded-xl border border-slate-200 p-4 shadow-xs space-y-3">
        <div class="flex flex-col md:flex-row md:items-center justify-between gap-3">
          <!-- Quick Status Filter Chips -->
          <div class="flex flex-wrap items-center gap-1.5">
            <button type="button" onclick="window.p0SetTaskFilter('status', 'all')" class="px-2.5 py-1.5 rounded-lg text-xs font-semibold border transition-colors cursor-pointer ${f.status === 'all' ? 'bg-[#003B71] text-white border-[#003B71]' : 'bg-white text-slate-600 border-slate-200 hover:bg-slate-50'}">
              Tất cả <span class="font-mono-num ml-1 opacity-80">${stats.total}</span>
            </button>
            ${TASK_STATUSES.map(st => `
              <button type="button" onclick="window.p0SetTaskFilter('status', '${st.id}')" class="px-2.5 py-1.5 rounded-lg text-xs font-semibold border transition-colors cursor-pointer flex items-center gap-1.5 ${f.status === st.id ? 'bg-[#003B71] text-white border-[#003B71]' : `${st.badgeClass} hover:opacity-90`}">
                <span class="w-1.5 h-1.5 rounded-full ${f.status === st.id ? 'bg-white' : st.dotClass}"></span>
                ${escHtml(st.label)}
                <span class="font-mono-num opacity-80">${stats[st.id] || 0}</span>
              </button>
            `).join('')}
          </div>

          <!-- Kanban / List Switcher -->
          <div class="inline-flex items-center p-1 bg-slate-100 rounded-lg border border-slate-200 text-xs font-bold shrink-0 self-start md:self-auto">
            <button type="button" onclick="window.p0SetTaskViewMode('kanban')" class="px-3 py-1.5 rounded-md transition-all flex items-center gap-1.5 cursor-pointer ${viewMode === 'kanban' ? 'bg-white text-[#003B71] shadow-xs' : 'text-slate-600 hover:text-slate-900'}">
              <i class="fa-solid fa-table-columns"></i> Kanban
            </button>
            <button type="button" onclick="window.p0SetTaskViewMode('list')" class="px-3 py-1.5 rounded-md transition-all flex items-center gap-1.5 cursor-pointer ${viewMode === 'list' ? 'bg-white text-[#003B71] shadow-xs' : 'text-slate-600 hover:text-slate-900'}">
              <i class="fa-solid fa-table-list"></i> Danh sách
            </button>
          </div>
        </div>

        <!-- Search & Dropdown Filters -->
        <div class="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-2.5 pt-2 border-t border-slate-100">
          <div class="relative lg:col-span-2">
            <i class="fa-solid fa-magnifying-glass absolute left-3 top-1/2 -translate-y-1/2 text-slate-400 text-xs"></i>
            <input type="text" value="${escHtml(f.search || '')}" oninput="window.p0SetTaskSearch(this.value)" placeholder="Tìm tên công việc, mô tả, tài liệu..." class="w-full pl-8 pr-3 py-2 text-xs bg-slate-50 border border-slate-200 rounded-lg focus:outline-none focus:border-[#1D4ED8] focus:bg-white">
          </div>
          <select onchange="window.p0SetTaskFilter('category', this.value)" class="px-3 py-2 text-xs bg-slate-50 border border-slate-200 rounded-lg focus:outline-none focus:border-[#1D4ED8] text-slate-700 font-medium">
            <option value="all" ${f.category === 'all' ? 'selected' : ''}>Tất cả loại công việc</option>
            ${TASK_CATEGORIES.map(c => `<option value="${c.id}" ${f.category === c.id ? 'selected' : ''}>${escHtml(c.label)}</option>`).join('')}
          </select>
          <select onchange="window.p0SetTaskFilter('assignee', this.value)" class="px-3 py-2 text-xs bg-slate-50 border border-slate-200 rounded-lg focus:outline-none focus:border-[#1D4ED8] text-slate-700 font-medium">
            <option value="all" ${f.assignee === 'all' ? 'selected' : ''}>Tất cả người phụ trách</option>
            ${students.map(s => `<option value="${escHtml(s.studentId)}" ${f.assignee === s.studentId ? 'selected' : ''}>${escHtml(s.fullName)} (${escHtml(s.studentId)})</option>`).join('')}
          </select>
        </div>
      </div>

      <!-- Content Area: Kanban or List/Table -->
      ${viewMode === 'kanban'
        ? renderKanbanBoard(Storage, filteredTasks, studentMap)
        : renderTasksTable(Storage, filteredTasks, studentMap)
      }
    </div>
  `;
}

function renderKanbanBoard(Storage, tasks, studentMap) {
  return `
    <div class="grid grid-cols-1 md:grid-cols-2 xl:grid-cols-5 gap-3.5 items-start">
      ${TASK_STATUSES.map(status => {
        const colTasks = tasks.filter(t => Storage.getEffectiveTaskStatus(t) === status.id);
        return `
          <div class="bg-slate-100/80 rounded-xl border border-slate-200 flex flex-col min-h-[260px]"
               ondragover="event.preventDefault(); this.classList.add('ring-2', '${status.ringClass}')"
               ondragleave="this.classList.remove('ring-2', '${status.ringClass}')"
               ondrop="window.p0HandleDropTask(event, '${status.id}'); this.classList.remove('ring-2', '${status.ringClass}')">
            <div class="px-3 py-2.5 rounded-t-xl border-b flex items-center justify-between gap-2 ${status.headerClass}">
              <div class="flex items-center gap-1.5 min-w-0">
                <span class="w-2 h-2 rounded-full ${status.dotClass} shrink-0"></span>
                <span class="text-xs font-bold truncate">${escHtml(status.label)}</span>
              </div>
              <span class="px-1.5 py-0.5 rounded bg-white/80 text-[10px] font-bold font-mono-num border border-slate-200/80">${colTasks.length}</span>
            </div>
            <div class="p-2.5 space-y-2.5 flex-1">
              ${colTasks.length === 0 ? `
                <div class="py-8 px-2 text-center text-[11px] text-slate-400 border border-dashed border-slate-300 rounded-lg bg-white/50">
                  Kéo thẻ công việc vào đây
                </div>
              ` : colTasks.map(task => renderKanbanCard(task, status, studentMap)).join('')}
            </div>
          </div>
        `;
      }).join('')}
    </div>
  `;
}

function renderKanbanCard(task, status, studentMap) {
  const cat = TASK_CATEGORY_MAP[task.category] || TASK_CATEGORIES[0];
  const assignee = studentMap[task.assigneeId];
  const collabCount = (task.collaboratorIds || []).length;
  const commentCount = (task.comments || []).length;

  return `
    <div draggable="true"
         ondragstart="window.p0HandleDragStart(event, '${task.id}')"
         onclick="window.p0OpenTaskDrawer('${task.id}')"
         class="bg-white rounded-xl border border-slate-200 p-3 shadow-xs hover:shadow-md hover:border-[#1D4ED8]/50 transition-all cursor-pointer space-y-2.5 group">
      <div class="flex items-center justify-between gap-1.5">
        <span class="inline-flex items-center gap-1 px-1.5 py-0.5 text-[10px] font-bold rounded border ${cat.badgeClass}">
          ${escHtml(cat.label)}
        </span>
        ${task.attachmentName || task.attachment ? `<i class="fa-solid fa-paperclip text-[10px] text-slate-400" title="Có tài liệu đính kèm"></i>` : ''}
      </div>

      <div class="text-xs font-bold text-slate-900 leading-snug group-hover:text-[#003B71] line-clamp-2">
        ${escHtml(task.title)}
      </div>

      <div class="flex items-center justify-between gap-2">
        ${getDeadlineBadge(task.deadline, status.id)}
        ${commentCount > 0 ? `<span class="text-[10px] font-semibold text-slate-500 flex items-center gap-1 font-mono-num"><i class="fa-regular fa-comment-dots"></i>${commentCount}</span>` : ''}
      </div>

      <div class="pt-2 border-t border-slate-100 flex items-center justify-between gap-2">
        <div class="flex items-center gap-1.5 min-w-0">
          <span class="w-6 h-6 rounded-full bg-[#003B71] text-white text-[10px] font-bold flex items-center justify-center shrink-0">
            ${getInitials(assignee ? assignee.fullName : '')}
          </span>
          <span class="text-[11px] font-medium text-slate-700 truncate">${escHtml(assignee ? assignee.fullName : 'Chưa giao')}</span>
        </div>
        ${collabCount > 0 ? `<span class="text-[10px] font-bold px-1.5 py-0.5 rounded bg-slate-100 text-slate-600 border border-slate-200 font-mono-num shrink-0">+${collabCount}</span>` : ''}
      </div>
    </div>
  `;
}

function renderTasksTable(Storage, tasks, studentMap) {
  return `
    <div class="bg-white rounded-xl border border-slate-200 shadow-xs overflow-hidden">
      <div class="overflow-x-auto">
        <table class="w-full text-left border-collapse">
          <thead>
            <tr class="bg-slate-50 border-b border-slate-200 text-[11px] font-bold text-slate-600 uppercase tracking-wider">
              <th class="py-3 px-4 min-w-[260px]">Công việc</th>
              <th class="py-3 px-3">Loại</th>
              <th class="py-3 px-3">Người phụ trách</th>
              <th class="py-3 px-3">Hạn chót</th>
              <th class="py-3 px-3">Trạng thái</th>
              <th class="py-3 px-3 text-right">Thao tác</th>
            </tr>
          </thead>
          <tbody class="divide-y divide-slate-100 text-xs">
            ${tasks.length === 0 ? `
              <tr>
                <td colspan="6" class="py-12 text-center text-slate-500">
                  Không tìm thấy công việc phù hợp với bộ lọc hiện tại.
                </td>
              </tr>
            ` : tasks.map(t => {
              const eff = Storage.getEffectiveTaskStatus(t);
              const statusMeta = TASK_STATUS_MAP[eff] || TASK_STATUS_MAP.todo;
              const cat = TASK_CATEGORY_MAP[t.category] || TASK_CATEGORIES[0];
              const assignee = studentMap[t.assigneeId];
              const collabCount = (t.collaboratorIds || []).length;
              return `
                <tr class="hover:bg-slate-50 transition-colors">
                  <td class="py-3 px-4">
                    <button type="button" onclick="window.p0OpenTaskDrawer('${t.id}')" class="text-left group cursor-pointer">
                      <div class="font-bold text-slate-900 group-hover:text-[#1D4ED8] leading-snug">${escHtml(t.title)}</div>
                      <div class="text-[11px] text-slate-500 mt-0.5 flex items-center gap-2.5">
                        ${t.attachmentName ? `<span class="truncate max-w-[180px]"><i class="fa-solid fa-paperclip mr-1"></i>${escHtml(t.attachmentName)}</span>` : ''}
                        <span class="font-mono-num"><i class="fa-regular fa-comment-dots mr-1"></i>${(t.comments || []).length} bình luận</span>
                      </div>
                    </button>
                  </td>
                  <td class="py-3 px-3 whitespace-nowrap">
                    <span class="inline-flex items-center px-2 py-0.5 rounded border text-[11px] font-semibold ${cat.badgeClass}">${escHtml(cat.label)}</span>
                  </td>
                  <td class="py-3 px-3 whitespace-nowrap">
                    <div class="flex items-center gap-2">
                      <span class="w-6 h-6 rounded-full bg-[#003B71] text-white text-[10px] font-bold flex items-center justify-center shrink-0">
                        ${getInitials(assignee ? assignee.fullName : '')}
                      </span>
                      <div>
                        <div class="font-semibold text-slate-800">${escHtml(assignee ? assignee.fullName : 'Chưa giao')}</div>
                        ${collabCount > 0 ? `<div class="text-[10px] text-slate-500">+${collabCount} người phối hợp</div>` : ''}
                      </div>
                    </div>
                  </td>
                  <td class="py-3 px-3 whitespace-nowrap">
                    ${getDeadlineBadge(t.deadline, eff)}
                    <div class="text-[10px] text-slate-400 font-mono-num mt-0.5">${formatViDate(t.deadline)}</div>
                  </td>
                  <td class="py-3 px-3 whitespace-nowrap">
                    <select onchange="window.p0UpdateTaskStatus('${t.id}', this.value)" class="px-2 py-1 text-[11px] font-bold rounded-lg border cursor-pointer focus:outline-none ${statusMeta.badgeClass}">
                      ${TASK_STATUSES.map(s => `<option value="${s.id}" ${eff === s.id ? 'selected' : ''}>${escHtml(s.label)}</option>`).join('')}
                    </select>
                  </td>
                  <td class="py-3 px-3 text-right whitespace-nowrap">
                    <div class="inline-flex items-center gap-1">
                      <button type="button" onclick="window.p0OpenTaskDrawer('${t.id}')" class="p-1.5 text-slate-500 hover:text-[#003B71] hover:bg-blue-50 rounded cursor-pointer" title="Xem chi tiết & bình luận">
                        <i class="fa-solid fa-eye"></i>
                      </button>
                      <button type="button" onclick="window.p0OpenTaskModal('${t.id}')" class="p-1.5 text-slate-500 hover:text-indigo-700 hover:bg-indigo-50 rounded cursor-pointer" title="Chỉnh sửa">
                        <i class="fa-solid fa-pen-to-square"></i>
                      </button>
                      <button type="button" onclick="window.p0ConfirmDeleteTask('${t.id}')" class="p-1.5 text-slate-500 hover:text-red-600 hover:bg-red-50 rounded cursor-pointer" title="Xóa công việc">
                        <i class="fa-solid fa-trash-can"></i>
                      </button>
                    </div>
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

// -------------------------------------------------------------
// 3. TASK DETAIL DRAWER (Comments + Activity History)
// -------------------------------------------------------------
export function renderTaskDetailDrawer(ctx) {
  const { Storage, state } = ctx;
  if (!state.activeTaskId) return '';
  const classId = getActiveClassId(state);
  const task = Storage.getTasks(classId).find(t => t.id === state.activeTaskId);
  if (!task) return '';

  const students = Storage.getStudents(classId);
  const studentMap = buildStudentMap(students);
  const eff = Storage.getEffectiveTaskStatus(task);
  const statusMeta = TASK_STATUS_MAP[eff] || TASK_STATUS_MAP.todo;
  const cat = TASK_CATEGORY_MAP[task.category] || TASK_CATEGORIES[0];
  const assignee = studentMap[task.assigneeId];
  const collaborators = (task.collaboratorIds || []).map(id => studentMap[id]).filter(Boolean);
  const linkUrl = safeUrl(task.attachment);
  const isStudentMode = state.roleMode === 'student';
  const comments = task.comments || [];
  const history = [...(task.history || [])].reverse();

  return `
    <div id="task-detail-drawer" class="fixed inset-0 z-50 flex justify-end bg-slate-900/40 backdrop-blur-[1px]" onclick="if(event.target === this) window.p0CloseTaskDrawer()">
      <div class="w-full max-w-xl bg-white h-full shadow-2xl border-l border-slate-200 flex flex-col overflow-hidden">
        <!-- Drawer Header -->
        <div class="px-5 py-4 bg-[#003B71] text-white flex items-start justify-between gap-3 shrink-0">
          <div class="space-y-1.5 min-w-0">
            <div class="flex flex-wrap items-center gap-1.5">
              <span class="px-2 py-0.5 text-[10px] font-bold rounded bg-white/15 border border-white/25 text-white">${escHtml(cat.label)}</span>
              <span class="px-2 py-0.5 text-[10px] font-bold rounded bg-white text-slate-900">${escHtml(statusMeta.label)}</span>
            </div>
            <h2 class="text-base font-bold leading-snug">${escHtml(task.title)}</h2>
          </div>
          <button type="button" onclick="window.p0CloseTaskDrawer()" class="w-8 h-8 rounded-lg bg-white/10 hover:bg-white/20 flex items-center justify-center shrink-0 cursor-pointer">
            <i class="fa-solid fa-xmark"></i>
          </button>
        </div>

        <!-- Drawer Scrollable Body -->
        <div class="flex-1 overflow-y-auto p-5 space-y-5">
          <!-- Status Workflow Actions -->
          <div class="space-y-2">
            <div class="text-[11px] font-bold uppercase tracking-wider text-slate-500">
              ${isStudentMode ? 'Thao tác sinh viên' : 'Chuyển trạng thái nhanh'}
            </div>
            ${isStudentMode ? `
              <div class="flex flex-wrap gap-2">
                ${eff !== 'done' && eff !== 'review' ? `
                  <button type="button" onclick="window.p0StudentSubmitTask('${task.id}')" class="px-3.5 py-2 bg-[#0284C7] hover:bg-sky-700 text-white font-bold text-xs rounded-lg flex items-center gap-2 cursor-pointer">
                    <i class="fa-solid fa-paper-plane"></i> Gửi xác nhận hoàn thành
                  </button>
                ` : eff === 'review' ? `
                  <span class="px-3 py-2 bg-sky-50 text-sky-800 border border-sky-200 rounded-lg text-xs font-bold flex items-center gap-1.5">
                    <i class="fa-solid fa-clock"></i> Đã gửi báo cáo — đang chờ Lớp trưởng xác nhận
                  </span>
                ` : `
                  <span class="px-3 py-2 bg-emerald-50 text-emerald-800 border border-emerald-200 rounded-lg text-xs font-bold flex items-center gap-1.5">
                    <i class="fa-solid fa-circle-check"></i> Công việc đã được xác nhận hoàn thành
                  </span>
                `}
              </div>
            ` : `
              <div class="flex flex-wrap gap-1.5">
                ${TASK_STATUSES.map(st => `
                  <button type="button" onclick="window.p0UpdateTaskStatus('${task.id}', '${st.id}')" class="px-2.5 py-1.5 text-[11px] font-bold rounded-lg border transition-all cursor-pointer flex items-center gap-1.5 ${eff === st.id ? 'bg-[#003B71] text-white border-[#003B71] shadow-xs' : `${st.badgeClass} hover:opacity-85`}">
                    <span class="w-1.5 h-1.5 rounded-full ${eff === st.id ? 'bg-white' : st.dotClass}"></span>
                    ${escHtml(st.label)}
                  </button>
                `).join('')}
              </div>
            `}
          </div>

          <!-- Metadata Box -->
          <div class="bg-slate-50 rounded-xl border border-slate-200 p-4 grid grid-cols-1 sm:grid-cols-2 gap-3.5 text-xs">
            <div>
              <div class="text-[11px] text-slate-500 font-medium">Người phụ trách chính</div>
              <div class="font-bold text-slate-900 mt-0.5 flex items-center gap-1.5">
                <span class="w-5 h-5 rounded-full bg-[#003B71] text-white text-[9px] font-bold flex items-center justify-center">
                  ${getInitials(assignee ? assignee.fullName : '')}
                </span>
                ${escHtml(assignee ? `${assignee.fullName} (${assignee.studentId})` : 'Chưa phân công')}
              </div>
            </div>
            <div>
              <div class="text-[11px] text-slate-500 font-medium">Hạn hoàn thành</div>
              <div class="mt-0.5 flex items-center gap-2">
                <span class="font-bold font-mono-num text-slate-900">${formatViDate(task.deadline)}</span>
                ${getDeadlineBadge(task.deadline, eff)}
              </div>
            </div>
            <div class="sm:col-span-2">
              <div class="text-[11px] text-slate-500 font-medium">Người phối hợp (${collaborators.length})</div>
              <div class="flex flex-wrap gap-1.5 mt-1">
                ${collaborators.length === 0 ? `<span class="text-slate-400">Không có</span>` : collaborators.map(c => `
                  <span class="px-2 py-0.5 bg-white border border-slate-200 rounded text-[11px] font-medium text-slate-700">
                    ${escHtml(c.fullName)}
                  </span>
                `).join('')}
              </div>
            </div>
            ${(task.attachmentName || task.attachment) ? `
              <div class="sm:col-span-2 pt-2 border-t border-slate-200">
                <div class="text-[11px] text-slate-500 font-medium mb-1">Tài liệu đính kèm</div>
                <div class="flex items-center justify-between gap-2 bg-white border border-slate-200 rounded-lg px-3 py-2">
                  <span class="text-xs font-semibold text-slate-800 truncate flex items-center gap-2">
                    <i class="fa-solid fa-paperclip text-[#1D4ED8]"></i>
                    ${escHtml(task.attachmentName || task.attachment)}
                  </span>
                  ${linkUrl ? `
                    <a href="${escHtml(linkUrl)}" target="_blank" rel="noopener noreferrer" class="text-[11px] font-bold text-[#1D4ED8] hover:underline shrink-0">
                      Mở liên kết →
                    </a>
                  ` : ''}
                </div>
              </div>
            ` : ''}
          </div>

          <!-- Description -->
          <div class="space-y-1.5">
            <div class="text-[11px] font-bold uppercase tracking-wider text-slate-500">Mô tả yêu cầu</div>
            <div class="p-3.5 rounded-xl bg-white border border-slate-200 text-xs text-slate-700 leading-relaxed whitespace-pre-line">
              ${escHtml(task.description || 'Chưa có mô tả chi tiết cho công việc này.')}
            </div>
          </div>

          <!-- Comments Section -->
          <div class="space-y-3 pt-2 border-t border-slate-200">
            <div class="flex items-center justify-between">
              <div class="text-xs font-bold text-slate-900 flex items-center gap-1.5">
                <i class="fa-regular fa-comments text-[#1D4ED8]"></i>
                Bình luận (${comments.length})
              </div>
            </div>

            <div class="space-y-2.5">
              ${comments.length === 0 ? `
                <div class="p-4 text-center text-xs text-slate-400 bg-slate-50 rounded-xl border border-dashed border-slate-200">
                  Chưa có bình luận nào. Hãy để lại trao đổi hoặc cập nhật tiến độ bên dưới.
                </div>
              ` : comments.map(c => `
                <div class="p-3 rounded-xl border ${c.role === 'monitor' ? 'bg-blue-50/50 border-blue-200' : 'bg-slate-50 border-slate-200'} space-y-1">
                  <div class="flex items-center justify-between gap-2">
                    <span class="text-xs font-bold text-slate-900">${escHtml(c.authorName)}</span>
                    <span class="text-[10px] text-slate-400 font-mono-num">${formatViDateTime(c.createdAt)}</span>
                  </div>
                  <p class="text-xs text-slate-700 leading-relaxed whitespace-pre-line">${escHtml(c.text)}</p>
                </div>
              `).join('')}
            </div>

            <form onsubmit="window.p0SubmitComment(event, '${task.id}')" class="flex gap-2">
              <input id="p0-comment-input" type="text" placeholder="Nhập bình luận hoặc cập nhật tiến độ..." class="flex-1 px-3 py-2 text-xs bg-white border border-slate-300 rounded-lg focus:outline-none focus:border-[#1D4ED8]" required>
              <button type="submit" class="px-3.5 py-2 bg-[#003B71] hover:bg-blue-900 text-white font-bold text-xs rounded-lg shrink-0 cursor-pointer">
                Gửi
              </button>
            </form>
          </div>

          <!-- Activity History -->
          <div class="space-y-2.5 pt-2 border-t border-slate-200">
            <div class="text-xs font-bold text-slate-900 flex items-center gap-1.5">
              <i class="fa-solid fa-clock-rotate-left text-slate-500"></i>
              Lịch sử cập nhật (${history.length})
            </div>
            <div class="space-y-2 pl-3 border-l-2 border-slate-200">
              ${history.map(h => `
                <div class="relative pl-3 text-[11px]">
                  <span class="w-2 h-2 rounded-full bg-[#1D4ED8] absolute -left-[17px] top-1 ring-2 ring-white"></span>
                  <div class="text-slate-800"><strong class="font-bold">${escHtml(h.actor)}</strong> — ${escHtml(h.action)}</div>
                  <div class="text-[10px] text-slate-400 font-mono-num">${formatViDateTime(h.at)}</div>
                </div>
              `).join('')}
            </div>
          </div>
        </div>

        ${!isStudentMode ? `
          <div class="px-5 py-3 bg-slate-50 border-t border-slate-200 flex items-center justify-between gap-2 shrink-0">
            <button type="button" onclick="window.p0ConfirmDeleteTask('${task.id}')" class="px-3 py-1.5 text-xs font-bold text-red-600 hover:bg-red-50 rounded-lg border border-red-200 cursor-pointer">
              <i class="fa-solid fa-trash-can mr-1"></i> Xóa
            </button>
            <button type="button" onclick="window.p0OpenTaskModal('${task.id}')" class="px-3.5 py-1.5 text-xs font-bold text-white bg-[#1D4ED8] hover:bg-blue-800 rounded-lg cursor-pointer">
              <i class="fa-solid fa-pen-to-square mr-1"></i> Chỉnh sửa công việc
            </button>
          </div>
        ` : ''}
      </div>
    </div>
  `;
}

// -------------------------------------------------------------
// 4. STUDENT PORTAL P0 VIEW (Chế độ Sinh viên)
// -------------------------------------------------------------
export function renderStudentP0View(ctx) {
  const { Storage, state } = ctx;
  const classId = getActiveClassId(state);
  const students = Storage.getStudents(classId);
  const demoStudentId = state.demoStudentId || Storage.getDemoStudentId(classId);
  const currentStudent = students.find(s => s.studentId === demoStudentId) || students[0] || { studentId: demoStudentId, fullName: 'Sinh viên' };
  const allTasks = Storage.getTasks(classId);
  const notifications = Storage.getClassNotifications(classId);

  const myTasks = allTasks.filter(t => t.assigneeId === currentStudent.studentId || (t.collaboratorIds || []).includes(currentStudent.studentId));
  const pendingCount = myTasks.filter(t => Storage.getEffectiveTaskStatus(t) !== 'done').length;
  const reviewCount = myTasks.filter(t => Storage.getEffectiveTaskStatus(t) === 'review').length;
  const doneCount = myTasks.filter(t => Storage.getEffectiveTaskStatus(t) === 'done').length;

  return `
    <div class="max-w-6xl mx-auto space-y-5">
      <!-- Student Portal Banner -->
      <div class="bg-[#003B71] rounded-2xl p-5 text-white shadow-md flex flex-col lg:flex-row lg:items-center justify-between gap-4">
        <div class="space-y-1.5">
          <div class="inline-flex items-center gap-2 px-2.5 py-1 rounded-md bg-sky-500/25 border border-sky-300/40 text-sky-100 text-[11px] font-bold uppercase tracking-wider">
            <i class="fa-solid fa-graduation-cap"></i>
            Chế độ Sinh viên · Student Portal (Dữ liệu dùng chung)
          </div>
          <h1 class="text-xl font-bold">Xin chào, ${escHtml(currentStudent.fullName)}</h1>
          <p class="text-xs text-blue-100 max-w-2xl">
            Xem các công việc lớp được giao, thông báo mới từ Lớp trưởng và gửi xác nhận hoàn thành đồng bộ trực tiếp về bảng điều hành của Lớp trưởng.
          </p>
        </div>

        <div class="bg-blue-900/70 border border-blue-700 rounded-xl p-3 space-y-1.5 shrink-0 min-w-[260px]">
          <label class="text-[10px] font-bold uppercase tracking-wider text-blue-200 block">
            Chọn MSSV trải nghiệm (Demo)
          </label>
          <select onchange="window.p0ChangeDemoStudent(this.value)" class="w-full px-3 py-2 text-xs font-semibold text-slate-900 bg-white rounded-lg focus:outline-none cursor-pointer">
            ${students.map(s => `
              <option value="${escHtml(s.studentId)}" ${s.studentId === currentStudent.studentId ? 'selected' : ''}>
                ${escHtml(s.studentId)} — ${escHtml(s.fullName)}
              </option>
            `).join('')}
          </select>
        </div>
      </div>

      <!-- Mini Stats -->
      <div class="grid grid-cols-1 sm:grid-cols-3 gap-4">
        <div class="bg-white rounded-xl border border-slate-200 p-4 shadow-xs flex items-center justify-between">
          <div>
            <div class="text-xs font-semibold text-slate-500">Việc cần làm của tôi</div>
            <div class="text-2xl font-bold text-indigo-700 font-mono-num mt-1">${pendingCount}</div>
          </div>
          <span class="w-10 h-10 rounded-xl bg-indigo-50 text-indigo-600 flex items-center justify-center border border-indigo-100"><i class="fa-solid fa-list-check"></i></span>
        </div>
        <div class="bg-white rounded-xl border border-slate-200 p-4 shadow-xs flex items-center justify-between">
          <div>
            <div class="text-xs font-semibold text-slate-500">Đang chờ Lớp trưởng duyệt</div>
            <div class="text-2xl font-bold text-sky-700 font-mono-num mt-1">${reviewCount}</div>
          </div>
          <span class="w-10 h-10 rounded-xl bg-sky-50 text-sky-600 flex items-center justify-center border border-sky-100"><i class="fa-solid fa-clipboard-check"></i></span>
        </div>
        <div class="bg-white rounded-xl border border-slate-200 p-4 shadow-xs flex items-center justify-between">
          <div>
            <div class="text-xs font-semibold text-slate-500">Đã hoàn thành</div>
            <div class="text-2xl font-bold text-emerald-700 font-mono-num mt-1">${doneCount}</div>
          </div>
          <span class="w-10 h-10 rounded-xl bg-emerald-50 text-emerald-600 flex items-center justify-center border border-emerald-100"><i class="fa-solid fa-circle-check"></i></span>
        </div>
      </div>

      <!-- Two-Column Student Content -->
      <div class="grid grid-cols-1 lg:grid-cols-12 gap-5">
        <div class="lg:col-span-7 bg-white rounded-xl border border-slate-200 shadow-xs overflow-hidden">
          <div class="px-5 py-3.5 border-b border-slate-100 flex items-center justify-between">
            <h2 class="text-sm font-bold text-slate-900 flex items-center gap-2">
              <i class="fa-solid fa-thumbtack text-[#1D4ED8]"></i>
              Công việc được phân công cho bạn
            </h2>
            <span class="text-[11px] font-mono-num text-slate-500">${myTasks.length} nhiệm vụ</span>
          </div>
          <div class="divide-y divide-slate-100">
            ${myTasks.length === 0 ? `
              <div class="p-8 text-center text-xs text-slate-500">
                Hiện tại bạn chưa có công việc nào được giao. Hãy thử chọn một MSSV khác ở khung bên trên (ví dụ: 23040115 hoặc 23040120).
              </div>
            ` : myTasks.map(t => {
              const eff = Storage.getEffectiveTaskStatus(t);
              const statusMeta = TASK_STATUS_MAP[eff] || TASK_STATUS_MAP.todo;
              const isMain = t.assigneeId === currentStudent.studentId;
              return `
                <div class="p-4 hover:bg-slate-50 transition-colors space-y-2">
                  <div class="flex flex-wrap items-center justify-between gap-2">
                    <div class="flex items-center gap-1.5">
                      <span class="px-2 py-0.5 text-[10px] font-bold rounded border ${statusMeta.badgeClass}">${escHtml(statusMeta.label)}</span>
                      <span class="px-2 py-0.5 text-[10px] font-semibold rounded bg-slate-100 text-slate-600 border border-slate-200">
                        ${isMain ? 'Phụ trách chính' : 'Phối hợp'}
                      </span>
                    </div>
                    ${getDeadlineBadge(t.deadline, eff)}
                  </div>
                  <div class="text-sm font-bold text-slate-900">${escHtml(t.title)}</div>
                  <p class="text-xs text-slate-600 line-clamp-2">${escHtml(t.description)}</p>
                  <div class="flex flex-wrap items-center justify-between gap-2 pt-1">
                    <button type="button" onclick="window.p0OpenTaskDrawer('${t.id}')" class="text-xs font-semibold text-[#1D4ED8] hover:underline cursor-pointer">
                      Xem chi tiết & Bình luận (${(t.comments || []).length})
                    </button>
                    ${eff !== 'done' && eff !== 'review' ? `
                      <button type="button" onclick="window.p0StudentSubmitTask('${t.id}')" class="px-3 py-1.5 bg-[#0284C7] hover:bg-sky-700 text-white text-xs font-bold rounded-lg cursor-pointer flex items-center gap-1.5">
                        <i class="fa-solid fa-paper-plane"></i> Gửi xác nhận hoàn thành
                      </button>
                    ` : ''}
                  </div>
                </div>
              `;
            }).join('')}
          </div>
        </div>

        <div class="lg:col-span-5 space-y-4">
          <div class="bg-white rounded-xl border border-slate-200 shadow-xs overflow-hidden">
            <div class="px-5 py-3.5 border-b border-slate-100">
              <h2 class="text-sm font-bold text-slate-900 flex items-center gap-2">
                <i class="fa-solid fa-bullhorn text-sky-600"></i>
                Thông báo lớp & Nhà trường
              </h2>
            </div>
            <div class="divide-y divide-slate-100">
              ${notifications.map(n => `
                <div class="p-4 space-y-1.5 ${!n.read ? 'bg-sky-50/40' : ''}">
                  <div class="flex items-center justify-between gap-2">
                    <span class="px-1.5 py-0.5 text-[10px] font-bold rounded border ${n.sourceBadgeClass}">${escHtml(n.source)}</span>
                    <span class="text-[10px] text-slate-400 font-mono-num">${formatViDateTime(n.createdAt)}</span>
                  </div>
                  <div class="text-xs font-bold text-slate-900">${escHtml(n.title)}</div>
                  <p class="text-[11px] text-slate-600 leading-relaxed">${escHtml(n.summary)}</p>
                  <div class="pt-1 flex justify-end">
                    ${n.read
                      ? `<span class="text-[10px] font-bold text-emerald-700"><i class="fa-solid fa-check mr-1"></i>Đã xác nhận đọc</span>`
                      : `<button type="button" onclick="window.p0MarkNotiRead('${n.id}')" class="px-2.5 py-1 text-[11px] font-bold bg-white hover:bg-sky-50 text-sky-700 border border-sky-200 rounded cursor-pointer">Xác nhận đã đọc</button>`
                    }
                  </div>
                </div>
              `).join('')}
            </div>
          </div>

          <div class="bg-slate-50 border border-slate-200 rounded-xl p-4 text-xs text-slate-600 space-y-1.5">
            <div class="font-bold text-slate-800 flex items-center gap-1.5">
              <i class="fa-solid fa-circle-info text-[#1D4ED8]"></i>
              Phiên bản P0 đang hoạt động
            </div>
            <p class="leading-relaxed">
              Mọi xác nhận và bình luận ở đây đều đồng bộ tức thời với <strong>Chế độ Lớp trưởng</strong>. Các phân hệ mở rộng (Khảo sát, Đăng ký hoạt động, Gửi yêu cầu, Hồ sơ cá nhân) thuộc đợt triển khai P1 tiếp theo.
            </p>
          </div>
        </div>
      </div>
    </div>
  `;
}

// -------------------------------------------------------------
// 5. MODALS & GLOBAL EVENT HANDLERS
// -------------------------------------------------------------
export function openTaskFormModal(ctx, taskId = null, prefill = null) {
  const { Storage, state, showToast, renderApp } = ctx;
  const classId = getActiveClassId(state);
  const students = Storage.getStudents(classId);
  const existing = taskId ? Storage.getTasks(classId).find(t => t.id === taskId) : null;
  const isEdit = Boolean(existing);

  const initTitle = existing ? existing.title : (prefill?.title || '');
  const initDesc = existing ? existing.description : (prefill?.description || '');
  const initCat = existing ? existing.category : (prefill?.category || 'hanh_chinh');
  const initStatus = existing ? existing.status : (prefill?.status || 'todo');
  const initAssignee = existing ? existing.assigneeId : (prefill?.assigneeId || (students[0]?.studentId || ''));
  const initCollabs = existing ? (existing.collaboratorIds || []) : [];
  const initDeadline = existing ? existing.deadline : (prefill?.deadline || offsetDateISO(5));
  const initAttachName = existing ? (existing.attachmentName || '') : (prefill?.attachmentName || '');
  const initAttachUrl = existing ? (existing.attachment || '') : (prefill?.attachment || '');

  const prevModal = document.getElementById('p0-task-form-modal');
  if (prevModal) prevModal.remove();

  const wrapper = document.createElement('div');
  wrapper.id = 'p0-task-form-modal';
  wrapper.className = 'fixed inset-0 z-50 modal-backdrop flex items-center justify-center p-3 sm:p-4';
  wrapper.onclick = (e) => { if (e.target === wrapper) wrapper.remove(); };

  wrapper.innerHTML = `
    <div class="bg-white rounded-2xl shadow-2xl border border-slate-200 max-w-2xl w-full max-h-[90vh] flex flex-col overflow-hidden">
      <div class="px-5 py-3.5 bg-[#003B71] text-white flex items-center justify-between shrink-0">
        <div class="flex items-center gap-2">
          <i class="fa-solid ${isEdit ? 'fa-pen-to-square' : 'fa-plus-circle'} text-sky-300"></i>
          <h3 class="font-bold text-sm">${isEdit ? 'Chỉnh sửa công việc' : 'Tạo & phân công công việc mới'}</h3>
        </div>
        <button type="button" onclick="document.getElementById('p0-task-form-modal').remove()" class="w-7 h-7 rounded-lg hover:bg-white/15 flex items-center justify-center cursor-pointer">
          <i class="fa-solid fa-xmark"></i>
        </button>
      </div>

      <form id="p0-task-form" class="p-5 overflow-y-auto space-y-4 text-xs flex-1">
        <div class="space-y-1">
          <label class="font-bold text-slate-700">Tên công việc <span class="text-red-600">*</span></label>
          <input name="title" type="text" required value="${escHtml(initTitle)}" placeholder="VD: Tổng hợp minh chứng ĐRL Tổ 1..." class="w-full px-3 py-2 border border-slate-300 rounded-lg focus:outline-none focus:border-[#1D4ED8]">
        </div>

        <div class="space-y-1">
          <label class="font-bold text-slate-700">Mô tả yêu cầu</label>
          <textarea name="description" rows="3" placeholder="Ghi rõ yêu cầu đầu ra, lưu ý biểu mẫu hoặc cách nộp..." class="w-full px-3 py-2 border border-slate-300 rounded-lg focus:outline-none focus:border-[#1D4ED8]">${escHtml(initDesc)}</textarea>
        </div>

        <div class="grid grid-cols-1 sm:grid-cols-3 gap-3">
          <div class="space-y-1">
            <label class="font-bold text-slate-700">Loại công việc</label>
            <select name="category" class="w-full px-3 py-2 border border-slate-300 rounded-lg bg-white focus:outline-none focus:border-[#1D4ED8]">
              ${TASK_CATEGORIES.map(c => `<option value="${c.id}" ${initCat === c.id ? 'selected' : ''}>${escHtml(c.label)}</option>`).join('')}
            </select>
          </div>
          <div class="space-y-1">
            <label class="font-bold text-slate-700">Trạng thái</label>
            <select name="status" class="w-full px-3 py-2 border border-slate-300 rounded-lg bg-white focus:outline-none focus:border-[#1D4ED8]">
              ${TASK_STATUSES.map(s => `<option value="${s.id}" ${initStatus === s.id ? 'selected' : ''}>${escHtml(s.label)}</option>`).join('')}
            </select>
          </div>
          <div class="space-y-1">
            <label class="font-bold text-slate-700">Hạn hoàn thành <span class="text-red-600">*</span></label>
            <input name="deadline" type="date" required value="${escHtml(initDeadline)}" class="w-full px-3 py-2 border border-slate-300 rounded-lg font-mono-num focus:outline-none focus:border-[#1D4ED8]">
          </div>
        </div>

        <div class="space-y-1">
          <label class="font-bold text-slate-700">Người phụ trách chính (chọn 1 từ danh sách lớp)</label>
          <select name="assigneeId" class="w-full px-3 py-2 border border-slate-300 rounded-lg bg-white focus:outline-none focus:border-[#1D4ED8]">
            <option value="">-- Chưa phân công --</option>
            ${students.map(s => `<option value="${escHtml(s.studentId)}" ${initAssignee === s.studentId ? 'selected' : ''}>${escHtml(s.fullName)} (${escHtml(s.studentId)})</option>`).join('')}
          </select>
        </div>

        <div class="space-y-1.5">
          <label class="font-bold text-slate-700">Người phối hợp (có thể chọn nhiều sinh viên)</label>
          <div class="max-h-32 overflow-y-auto border border-slate-200 rounded-lg p-2.5 bg-slate-50 grid grid-cols-1 sm:grid-cols-2 gap-1.5">
            ${students.map(s => `
              <label class="flex items-center gap-2 px-2 py-1 rounded hover:bg-white cursor-pointer">
                <input type="checkbox" name="collaborators" value="${escHtml(s.studentId)}" ${initCollabs.includes(s.studentId) ? 'checked' : ''} class="rounded border-slate-300 text-[#003B71]">
                <span class="truncate text-slate-700">${escHtml(s.fullName)} <span class="text-slate-400 font-mono-num text-[10px]">${escHtml(s.studentId)}</span></span>
              </label>
            `).join('')}
          </div>
        </div>

        <div class="grid grid-cols-1 sm:grid-cols-2 gap-3">
          <div class="space-y-1">
            <label class="font-bold text-slate-700">Tên tài liệu đính kèm</label>
            <input name="attachmentName" type="text" value="${escHtml(initAttachName)}" placeholder="VD: Mau_tong_hop_DRL.xlsx" class="w-full px-3 py-2 border border-slate-300 rounded-lg focus:outline-none focus:border-[#1D4ED8]">
          </div>
          <div class="space-y-1">
            <label class="font-bold text-slate-700">Đường dẫn tài liệu (URL)</label>
            <input name="attachment" type="url" value="${escHtml(initAttachUrl)}" placeholder="https://drive.google.com/..." class="w-full px-3 py-2 border border-slate-300 rounded-lg focus:outline-none focus:border-[#1D4ED8]">
          </div>
        </div>

        <div class="pt-3 border-t border-slate-200 flex items-center justify-end gap-2">
          <button type="button" onclick="document.getElementById('p0-task-form-modal').remove()" class="px-4 py-2 text-slate-700 bg-slate-100 hover:bg-slate-200 rounded-lg font-bold cursor-pointer">
            Hủy
          </button>
          <button type="submit" class="px-4 py-2 bg-[#003B71] hover:bg-blue-900 text-white rounded-lg font-bold shadow-sm cursor-pointer">
            ${isEdit ? 'Lưu thay đổi' : 'Tạo công việc'}
          </button>
        </div>
      </form>
    </div>
  `;

  document.body.appendChild(wrapper);

  const form = wrapper.querySelector('#p0-task-form');
  form.onsubmit = (e) => {
    e.preventDefault();
    const fd = new FormData(form);
    const title = String(fd.get('title') || '').trim();
    if (!title) return;

    const assigneeId = String(fd.get('assigneeId') || '');
    const collaboratorIds = fd.getAll('collaborators').map(String).filter(id => id !== assigneeId);
    const payload = {
      title,
      description: String(fd.get('description') || '').trim(),
      category: String(fd.get('category') || 'hanh_chinh'),
      status: String(fd.get('status') || 'todo'),
      deadline: String(fd.get('deadline') || offsetDateISO(5)),
      assigneeId,
      collaboratorIds,
      attachmentName: String(fd.get('attachmentName') || '').trim(),
      attachment: String(fd.get('attachment') || '').trim(),
      source: existing ? existing.source : (prefill?.source || 'manual')
    };

    const actor = state.currentUser ? state.currentUser.fullName : 'Lớp trưởng';
    if (isEdit) {
      Storage.updateTask(classId, existing.id, payload, actor);
      showToast('Đã cập nhật công việc thành công', 'success');
    } else {
      Storage.addTask(classId, payload, actor);
      showToast('Đã tạo và phân công công việc mới', 'success');
    }

    wrapper.remove();
    renderApp();
  };
}

export function openTemplateModal(ctx) {
  const prev = document.getElementById('p0-template-modal');
  if (prev) prev.remove();

  const wrapper = document.createElement('div');
  wrapper.id = 'p0-template-modal';
  wrapper.className = 'fixed inset-0 z-50 modal-backdrop flex items-center justify-center p-4';
  wrapper.onclick = (e) => { if (e.target === wrapper) wrapper.remove(); };

  wrapper.innerHTML = `
    <div class="bg-white rounded-2xl shadow-2xl border border-slate-200 max-w-lg w-full overflow-hidden">
      <div class="px-5 py-3.5 bg-[#003B71] text-white flex items-center justify-between">
        <div class="font-bold text-sm flex items-center gap-2">
          <i class="fa-solid fa-layer-group text-sky-300"></i>
          Chọn mẫu công việc định kỳ
        </div>
        <button type="button" onclick="document.getElementById('p0-template-modal').remove()" class="w-7 h-7 rounded-lg hover:bg-white/15 flex items-center justify-center cursor-pointer">
          <i class="fa-solid fa-xmark"></i>
        </button>
      </div>
      <div class="p-4 space-y-2.5">
        ${Object.values(TASK_TEMPLATES).map(tpl => `
          <button type="button" onclick="document.getElementById('p0-template-modal').remove(); window.p0ApplyTemplate('${tpl.id}')" class="w-full text-left p-4 rounded-xl border border-slate-200 hover:border-[#1D4ED8] hover:bg-blue-50/50 transition-all flex items-start gap-3 cursor-pointer">
            <span class="w-10 h-10 rounded-xl bg-[#003B71] text-white flex items-center justify-center shrink-0">
              <i class="fa-solid ${tpl.icon}"></i>
            </span>
            <div>
              <div class="text-sm font-bold text-slate-900">${escHtml(tpl.title)}</div>
              <div class="text-xs text-slate-600 mt-0.5 leading-relaxed">${escHtml(tpl.subtitle)}</div>
            </div>
          </button>
        `).join('')}
      </div>
    </div>
  `;
  document.body.appendChild(wrapper);
}

let draggedTaskId = null;

export function registerP0Globals(ctx) {
  const { Storage, state, showToast, showConfirm, renderApp } = ctx;
  const isStudentAccount = () => Boolean(state.currentUser && state.currentUser.role === 'student');
  const STUDENT_SAFE_VIEWS = ['student_portal', 'community', 'ulis_connection'];
  const blockStudent = (msg = 'Chức năng này chỉ dành cho Lớp trưởng / Quản trị viên') => {
    if (isStudentAccount()) {
      showToast(msg, 'crimson');
      return true;
    }
    return false;
  };

  window.p0GoToView = (viewId) => {
    if (isStudentAccount() && !STUDENT_SAFE_VIEWS.includes(viewId)) {
      showToast('Tài khoản Sinh viên chỉ được phép xem ở Chế độ Sinh viên', 'crimson');
      return;
    }
    if (!isStudentAccount() && state.roleMode === 'student') {
      Storage.setRoleMode('monitor', state.currentUser);
      state.roleMode = 'monitor';
    }
    state.currentView = viewId;
    renderApp();
  };

  window.p0FilterTasksAndGo = (status) => {
    if (blockStudent('Tài khoản Sinh viên không có quyền truy cập bảng quản lý công việc Lớp trưởng')) return;
    if (state.roleMode === 'student') {
      Storage.setRoleMode('monitor', state.currentUser);
      state.roleMode = 'monitor';
    }
    state.taskFilters = { ...(state.taskFilters || {}), status };
    state.currentView = 'tasks';
    renderApp();
  };

  window.p0SetRoleMode = (mode) => {
    if (isStudentAccount() && mode !== 'student') {
      showToast('Tài khoản Sinh viên chỉ được phép xem ở Chế độ Sinh viên', 'crimson');
      return;
    }
    const next = Storage.setRoleMode(mode, state.currentUser);
    state.roleMode = next;
    state.activeTaskId = null;
    if (next === 'student') {
      state.demoStudentId = isStudentAccount()
        ? state.currentUser.studentId
        : Storage.getDemoStudentId(getActiveClassId(state));
      state.currentView = 'student_portal';
      showToast(
        isStudentAccount()
          ? 'Đang ở Chế độ Sinh viên'
          : 'Đang xem trước giao diện Sinh viên (dữ liệu dùng chung)',
        'info'
      );
    } else {
      if (state.currentView === 'student_portal') {
        state.currentView = state.currentUser?.role === 'admin' ? 'admin_dashboard' : 'dashboard';
      }
      showToast(
        state.currentUser?.role === 'admin'
          ? 'Đã quay lại Cổng quản trị nhà trường'
          : 'Đã quay lại Chế độ Lớp trưởng',
        'success'
      );
    }
    renderApp();
  };

  window.p0ChangeDemoStudent = (mssv) => {
    if (blockStudent('Tài khoản Sinh viên được gắn cố định với MSSV của bạn')) return;
    Storage.setDemoStudentId(mssv);
    state.demoStudentId = mssv;
    renderApp();
  };

  window.p0OpenTaskModal = (taskId = null, prefill = null) => {
    if (blockStudent()) return;
    openTaskFormModal(ctx, taskId, prefill);
  };
  window.p0OpenTemplateModal = () => {
    if (blockStudent()) return;
    openTemplateModal(ctx);
  };

  window.p0ToggleTemplateMenu = (evt) => {
    if (evt) evt.stopPropagation();
    const menu = document.getElementById('tpl-dropdown-menu');
    if (menu) menu.classList.toggle('hidden');
  };

  document.addEventListener('click', (e) => {
    const wrap = document.getElementById('tpl-dropdown-wrapper');
    const menu = document.getElementById('tpl-dropdown-menu');
    if (menu && wrap && !wrap.contains(e.target)) {
      menu.classList.add('hidden');
    }
  });

  window.p0ApplyTemplate = (templateId) => {
    if (blockStudent()) return;
    const tpl = TASK_TEMPLATES[templateId];
    if (!tpl) return;
    const classId = getActiveClassId(state);
    const actor = state.currentUser ? state.currentUser.fullName : 'Lớp trưởng';
    const created = Storage.generateTasksFromTemplate(classId, templateId, actor);
    state.currentView = 'tasks';
    state.taskFilters = { search: '', status: 'all', category: 'all', assignee: 'all' };
    showToast(`Đã tạo tự động ${created.length} công việc từ mẫu "${tpl.title}"`, 'success');
    renderApp();
  };

  window.p0SetTaskViewMode = (mode) => {
    state.taskViewMode = mode;
    renderApp();
  };

  window.p0SetTaskFilter = (key, value) => {
    state.taskFilters = { ...(state.taskFilters || {}), [key]: value };
    renderApp();
  };

  window.p0SetTaskSearch = (value) => {
    state.taskFilters = { ...(state.taskFilters || {}), search: value };
    const input = document.querySelector('input[oninput*="p0SetTaskSearch"]');
    const pos = input ? input.selectionStart : value.length;
    renderApp();
    requestAnimationFrame(() => {
      const next = document.querySelector('input[oninput*="p0SetTaskSearch"]');
      if (next) {
        next.focus();
        try { next.setSelectionRange(pos, pos); } catch {}
      }
    });
  };

  window.p0OpenTaskDrawer = (taskId) => {
    state.activeTaskId = taskId;
    renderApp();
  };

  window.p0CloseTaskDrawer = () => {
    state.activeTaskId = null;
    renderApp();
  };

  window.p0UpdateTaskStatus = (taskId, newStatus) => {
    if (blockStudent('Sinh viên chỉ có thể gửi xác nhận hoàn thành công việc')) return;
    const classId = getActiveClassId(state);
    const actor = state.currentUser ? state.currentUser.fullName : 'Lớp trưởng';
    Storage.updateTask(classId, taskId, { status: newStatus }, actor);
    const st = TASK_STATUS_MAP[newStatus];
    showToast(`Đã chuyển sang "${st ? st.label : newStatus}"`, 'success');
    renderApp();
  };

  window.p0StudentSubmitTask = (taskId) => {
    const classId = getActiveClassId(state);
    const students = Storage.getStudents(classId);
    const st = students.find(s => s.studentId === (state.demoStudentId || Storage.getDemoStudentId(classId)));
    const actor = st ? st.fullName : 'Sinh viên';
    Storage.updateTask(classId, taskId, { status: 'review' }, actor, 'Gửi xác nhận hoàn thành (chờ Lớp trưởng duyệt)');
    showToast('Đã gửi xác nhận hoàn thành tới Lớp trưởng', 'success');
    renderApp();
  };

  window.p0SubmitComment = (evt, taskId) => {
    evt.preventDefault();
    const input = document.getElementById('p0-comment-input');
    if (!input) return;
    const text = input.value.trim();
    if (!text) return;
    const classId = getActiveClassId(state);
    const isStudent = state.roleMode === 'student';
    const students = Storage.getStudents(classId);
    const st = students.find(s => s.studentId === (state.demoStudentId || Storage.getDemoStudentId(classId)));

    Storage.addTaskComment(classId, taskId, {
      authorName: isStudent && st ? st.fullName : `${state.currentUser?.fullName || 'Lớp trưởng'} (Lớp trưởng)`,
      authorId: isStudent && st ? st.studentId : (state.currentUser?.studentId || ''),
      role: isStudent ? 'student' : 'monitor',
      text
    });
    showToast('Đã thêm bình luận', 'success');
    renderApp();
  };

  window.p0ConfirmDeleteTask = (taskId) => {
    if (blockStudent()) return;
    const classId = getActiveClassId(state);
    const task = Storage.getTasks(classId).find(t => t.id === taskId);
    if (!task) return;
    showConfirm({
      title: 'Xóa công việc',
      subtitle: 'Hành động này không thể hoàn tác',
      message: `Bạn có chắc chắn muốn xóa công việc <strong>"${escHtml(task.title)}"</strong>?`,
      confirmText: 'Xóa ngay',
      confirmClass: 'bg-red-600 hover:bg-red-700',
      onConfirm: () => {
        Storage.deleteTask(classId, taskId);
        if (state.activeTaskId === taskId) state.activeTaskId = null;
        showToast('Đã xóa công việc', 'info');
        renderApp();
      }
    });
  };

  window.p0HandleDragStart = (evt, taskId) => {
    draggedTaskId = taskId;
    if (evt.dataTransfer) {
      evt.dataTransfer.setData('text/plain', taskId);
      evt.dataTransfer.effectAllowed = 'move';
    }
  };

  window.p0HandleDropTask = (evt, targetStatus) => {
    evt.preventDefault();
    const taskId = (evt.dataTransfer && evt.dataTransfer.getData('text/plain')) || draggedTaskId;
    draggedTaskId = null;
    if (!taskId) return;
    window.p0UpdateTaskStatus(taskId, targetStatus);
  };

  window.p0MarkNotiRead = (notiId) => {
    Storage.markNotificationRead(getActiveClassId(state), notiId);
    showToast('Đã đánh dấu đã đọc thông báo', 'info');
    renderApp();
  };

  window.p0CreateTaskFromNoti = (notiId) => {
    if (blockStudent()) return;
    const classId = getActiveClassId(state);
    const noti = Storage.getClassNotifications(classId).find(n => n.id === notiId);
    if (!noti) return;
    openTaskFormModal(ctx, null, {
      title: noti.title,
      description: `${noti.summary}\n\nNguồn: ${noti.sender}`,
      category: noti.source === 'Khoa' ? 'hanh_chinh' : 'hoc_tap',
      deadline: noti.deadline || offsetDateISO(5),
      source: 'manual'
    });
  };

  window.p0CopyText = (text, message) => {
    if (navigator.clipboard && navigator.clipboard.writeText) {
      navigator.clipboard.writeText(text).then(() => showToast(message || 'Đã sao chép', 'success'));
    } else {
      showToast(text, 'info');
    }
  };

  window.p0ShowRoadmapNotice = (title, phase) => {
    showToast(`<strong>${escHtml(title)}</strong> thuộc đợt nâng cấp ${escHtml(phase)} tiếp theo.`, 'info');
  };
}
