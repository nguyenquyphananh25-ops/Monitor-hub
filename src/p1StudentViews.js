/**
 * ULIS Class Monitor Hub - V2.0 Priority P1: Student Portal & Monitor Activity Hub
 * Shared localStorage data for real-time Monitor <-> Student end-to-end flow:
 * Monitor posts activity/poll -> Student views & registers/votes -> Monitor sees aggregated live list.
 * Strict Zero-Yellow Rule: Navy (#003B71), Royal Blue, Sky, Indigo, Emerald, Crimson, Slate.
 */

import { TASK_STATUS_MAP, offsetDateISO } from './p0Data.js';
import { escHtml } from './p0Views.js';

function getActiveClassId(state) {
  if (!state.currentUser) return '23E12';
  return state.currentUser.role === 'admin' ? '23E12' : state.currentUser.classId;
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
  return `${String(d.getHours()).padStart(2, '0')}:${String(d.getMinutes()).padStart(2, '0')} · ${String(d.getDate()).padStart(2, '0')}/${String(d.getMonth() + 1).padStart(2, '0')}`;
}

function getDaysDiff(isoDate) {
  if (!isoDate) return 999;
  const target = new Date(`${String(isoDate).slice(0, 10)}T12:00:00`);
  const now = new Date();
  now.setHours(12, 0, 0, 0);
  return Math.round((target.getTime() - now.getTime()) / (1000 * 3600 * 24));
}

function getDeadlinePill(isoDate, effStatus) {
  if (effStatus === 'done') {
    return `<span class="inline-flex items-center gap-1 text-[11px] font-medium text-emerald-700"><i class="fa-regular fa-calendar-check"></i>${formatViDate(isoDate)}</span>`;
  }
  const diff = getDaysDiff(isoDate);
  if (diff < 0) {
    return `<span class="inline-flex items-center gap-1 text-[11px] font-bold text-red-700 bg-red-50 border border-red-200 px-1.5 py-0.5 rounded"><i class="fa-solid fa-clock"></i>Trễ ${Math.abs(diff)} ngày</span>`;
  }
  if (diff <= 3) {
    return `<span class="inline-flex items-center gap-1 text-[11px] font-bold text-sky-700 bg-sky-50 border border-sky-200 px-1.5 py-0.5 rounded"><i class="fa-regular fa-clock"></i>Còn ${Math.max(0, diff)} ngày</span>`;
  }
  return `<span class="inline-flex items-center gap-1 text-[11px] font-medium text-slate-600"><i class="fa-regular fa-calendar"></i>${formatViDate(isoDate)}</span>`;
}

// -------------------------------------------------------------
// 1. STUDENT PORTAL (6 Sub-tabs) — Chế độ Sinh viên
// -------------------------------------------------------------
export function renderStudentPortalP1View(ctx) {
  const { Storage, state } = ctx;
  const classId = getActiveClassId(state);
  const students = Storage.getStudents(classId);
  const isMonitorPreview = Boolean(state.currentUser && state.currentUser.role !== 'student');
  const effectiveStudentId = isMonitorPreview
    ? (state.demoStudentId || Storage.getDemoStudentId(classId))
    : state.currentUser.studentId;
  const student = students.find(s => s.studentId === effectiveStudentId) || {
    studentId: effectiveStudentId,
    fullName: isMonitorPreview ? 'Sinh viên' : (state.currentUser.fullName || 'Sinh viên')
  };
  const activeTab = state.studentPortalTab || 'tasks';

  const tasks = Storage.getTasks(classId);
  const myTasks = tasks.filter(t => t.assigneeId === student.studentId || (t.collaboratorIds || []).includes(student.studentId));
  const notifications = Storage.getClassNotifications(classId);
  const unreadCount = notifications.filter(n => !(Array.isArray(n.readBy) && n.readBy.includes(student.studentId))).length;
  const polls = Storage.getPolls(classId);
  const openPollsCount = polls.filter(p => p.status === 'open').length;
  const activities = Storage.getActivities(classId);
  const myActivities = activities.filter(a => (a.registrations || []).some(r => r.studentId === student.studentId));
  const allRequests = Storage.getStudentRequests(classId);
  const myRequests = allRequests.filter(r => r.studentId === student.studentId);

  const tabs = [
    { id: 'tasks', label: 'Việc cần làm', icon: 'fa-list-check', badge: myTasks.filter(t => Storage.getEffectiveTaskStatus(t) !== 'done').length },
    { id: 'announcements', label: 'Thông báo lớp', icon: 'fa-bullhorn', badge: unreadCount },
    { id: 'polls', label: 'Khảo sát', icon: 'fa-square-poll-vertical', badge: openPollsCount },
    { id: 'activities', label: 'Đăng ký hoạt động', icon: 'fa-calendar-plus', badge: activities.length },
    { id: 'requests', label: 'Gửi yêu cầu', icon: 'fa-paper-plane', badge: myRequests.length },
    { id: 'profile', label: 'Hồ sơ cá nhân', icon: 'fa-id-card', badge: myActivities.length }
  ];

  let tabContent = '';
  if (activeTab === 'tasks') {
    tabContent = renderStudentTasksTab(Storage, myTasks, isMonitorPreview);
  } else if (activeTab === 'announcements') {
    tabContent = renderStudentAnnouncementsTab(Storage, notifications, student, classId);
  } else if (activeTab === 'polls') {
    tabContent = renderStudentPollsTab(polls, student);
  } else if (activeTab === 'activities') {
    tabContent = renderStudentActivitiesTab(activities, student);
  } else if (activeTab === 'requests') {
    tabContent = renderStudentRequestsTab(myRequests, student);
  } else {
    tabContent = renderStudentProfileTab(Storage, student, myTasks, myActivities, notifications, polls, myRequests);
  }

  return `
    <div class="max-w-7xl mx-auto space-y-5">
      ${isMonitorPreview ? `
        <!-- Monitor Preview Mode Banner -->
        <div class="bg-sky-50 border border-sky-200 rounded-xl px-4 py-2.5 flex flex-col sm:flex-row sm:items-center justify-between gap-2 shadow-2xs">
          <div class="flex items-center gap-2 text-xs text-sky-900">
            <span class="w-6 h-6 rounded-md bg-[#0284C7] text-white flex items-center justify-center shrink-0">
              <i class="fa-solid fa-eye text-[11px]"></i>
            </span>
            <span><strong>Đang xem trước giao diện Sinh viên</strong> — Bạn đang dùng quyền ${state.currentUser?.role === 'admin' ? 'Quản trị viên' : 'Lớp trưởng'} để kiểm tra hiển thị theo MSSV.</span>
          </div>
          <button type="button" onclick="window.p0SetRoleMode('monitor')" class="px-3 py-1.5 bg-[#003B71] hover:bg-blue-900 text-white text-xs font-bold rounded-lg shrink-0 inline-flex items-center gap-1.5 cursor-pointer self-start sm:self-auto">
            <i class="fa-solid fa-arrow-left text-[10px]"></i> ${state.currentUser?.role === 'admin' ? 'Quay lại Cổng Quản trị' : 'Quay lại Chế độ Lớp trưởng'}
          </button>
        </div>
      ` : ''}

      <!-- Student Header Banner -->
      <div class="bg-[#003B71] rounded-2xl p-5 text-white shadow-md flex flex-col lg:flex-row lg:items-center justify-between gap-4">
        <div class="space-y-1.5">
          <div class="inline-flex items-center gap-2 px-2.5 py-1 rounded-md bg-sky-500/25 border border-sky-300/40 text-sky-100 text-[11px] font-bold uppercase tracking-wider">
            <i class="fa-solid fa-graduation-cap"></i>
            Cổng thông tin Sinh viên · Lớp ${escHtml(classId)}
          </div>
          <h1 class="text-xl sm:text-2xl font-bold">Xin chào, ${escHtml(student.fullName)}</h1>
          <p class="text-xs text-blue-100 max-w-2xl">
            Theo dõi việc được giao, xác nhận thông báo, bình chọn khảo sát, đăng ký hoạt động lớp và gửi đề xuất trực tiếp đến Ban cán sự.
          </p>
        </div>

        ${isMonitorPreview ? `
          <div class="bg-blue-900/70 border border-blue-700 rounded-xl p-3 space-y-1.5 shrink-0 min-w-[260px]">
            <label class="text-[10px] font-bold uppercase tracking-wider text-blue-200 block">
              Chọn MSSV xem trước
            </label>
            <select onchange="window.p0ChangeDemoStudent(this.value)" class="w-full px-3 py-2 text-xs font-semibold text-slate-900 bg-white rounded-lg focus:outline-none cursor-pointer">
              ${students.map(s => `
                <option value="${escHtml(s.studentId)}" ${s.studentId === student.studentId ? 'selected' : ''}>
                  ${escHtml(s.studentId)} — ${escHtml(s.fullName)}
                </option>
              `).join('')}
            </select>
          </div>
        ` : `
          <div class="bg-blue-900/70 border border-blue-700 rounded-xl px-4 py-3 space-y-1 shrink-0 min-w-[220px]">
            <div class="text-[10px] font-bold uppercase tracking-wider text-blue-200">Hồ sơ tài khoản</div>
            <div class="text-sm font-bold text-white font-mono-num">MSSV: ${escHtml(student.studentId)}</div>
            <div class="text-[11px] text-sky-200 flex items-center gap-1.5">
              <i class="fa-solid fa-lock text-[10px]"></i> Quyền truy cập: Sinh viên
            </div>
          </div>
        `}
      </div>

      <!-- 6 Sub-tabs Bar -->
      <div class="bg-white rounded-xl border border-slate-200 p-1.5 shadow-xs overflow-x-auto">
        <div class="flex items-center gap-1 min-w-max">
          ${tabs.map(t => `
            <button type="button" onclick="window.p1SetStudentTab('${t.id}')" class="px-3.5 py-2 rounded-lg text-xs font-bold transition-all flex items-center gap-2 cursor-pointer ${activeTab === t.id ? 'bg-[#003B71] text-white shadow-xs' : 'text-slate-600 hover:text-slate-900 hover:bg-slate-100'}">
              <i class="fa-solid ${t.icon}"></i>
              <span>${escHtml(t.label)}</span>
              ${t.badge > 0 ? `<span class="px-1.5 py-0.5 text-[10px] rounded font-mono-num ${activeTab === t.id ? 'bg-white/20 text-white' : 'bg-sky-50 text-sky-700 border border-sky-200'}">${t.badge}</span>` : ''}
            </button>
          `).join('')}
        </div>
      </div>

      <!-- Active Tab Body -->
      ${tabContent}
    </div>
  `;
}

function renderStudentTasksTab(Storage, myTasks, isMonitorPreview = false) {
  return `
    <div class="bg-white rounded-xl border border-slate-200 shadow-xs overflow-hidden">
      <div class="px-5 py-3.5 border-b border-slate-100 flex items-center justify-between">
        <h2 class="text-sm font-bold text-slate-900">Việc cần làm được phân công cho bạn</h2>
        <span class="text-xs text-slate-500 font-mono-num">${myTasks.length} công việc</span>
      </div>
      <div class="divide-y divide-slate-100">
        ${myTasks.length === 0 ? `
          <div class="p-10 text-center text-xs text-slate-500">
            ${isMonitorPreview
              ? 'Sinh viên này chưa có công việc nào được phân công. Hãy chọn MSSV khác ở góc trên (ví dụ: 23040115, 23040120, 23040125).'
              : 'Hiện tại bạn chưa có công việc nào được Ban cán sự phân công.'}
          </div>
        ` : myTasks.map(t => {
          const eff = Storage.getEffectiveTaskStatus(t);
          const sm = TASK_STATUS_MAP[eff] || TASK_STATUS_MAP.todo;
          return `
            <div class="p-4 hover:bg-slate-50 transition-colors flex flex-col md:flex-row md:items-center justify-between gap-3">
              <div class="space-y-1.5 min-w-0">
                <div class="flex flex-wrap items-center gap-1.5">
                  <span class="px-2 py-0.5 text-[10px] font-bold rounded border ${sm.badgeClass}">${escHtml(sm.label)}</span>
                  ${getDeadlinePill(t.deadline, eff)}
                </div>
                <div class="text-sm font-bold text-slate-900">${escHtml(t.title)}</div>
                <p class="text-xs text-slate-600 line-clamp-2">${escHtml(t.description)}</p>
              </div>
              <div class="flex flex-wrap items-center gap-2 shrink-0">
                <button type="button" onclick="window.p0OpenTaskDrawer('${t.id}')" class="px-3 py-1.5 text-xs font-semibold text-[#1D4ED8] bg-blue-50 hover:bg-blue-100 border border-blue-200 rounded-lg cursor-pointer">
                  Chi tiết & Bình luận (${(t.comments || []).length})
                </button>
                ${eff !== 'done' && eff !== 'review' ? `
                  <button type="button" onclick="window.p0StudentSubmitTask('${t.id}')" class="px-3 py-1.5 text-xs font-bold text-white bg-[#0284C7] hover:bg-sky-700 rounded-lg cursor-pointer flex items-center gap-1.5">
                    <i class="fa-solid fa-check"></i> Đã hoàn thành
                  </button>
                ` : ''}
              </div>
            </div>
          `;
        }).join('')}
      </div>
    </div>
  `;
}

function renderStudentAnnouncementsTab(Storage, notifications, student, classId = '23E12') {
  const officialAnns = Storage.getAnnouncementsForTarget({ classId, faculty: 'Khoa NN&VH Anh', cohort: 'QH2023' });
  return `
    <div class="space-y-4">
      ${officialAnns.length > 0 ? `
        <div class="bg-white rounded-xl border border-[#003B71]/25 shadow-xs overflow-hidden">
          <div class="px-5 py-3 bg-[#003B71] text-white flex items-center justify-between">
            <h2 class="text-xs font-bold uppercase tracking-wider flex items-center gap-2">
              <i class="fa-solid fa-bullhorn"></i> Thông báo chính thức từ Nhà trường
            </h2>
            <span class="text-[11px] font-mono-num text-blue-100">${officialAnns.length} thông báo</span>
          </div>
          <div class="divide-y divide-slate-100">
            ${officialAnns.map(a => {
              const viewed = Array.isArray(a.viewedBy) && a.viewedBy.includes(student.studentId);
              return `
                <div class="p-4 space-y-2 ${!viewed ? 'bg-blue-50/40' : 'bg-white'}">
                  <div class="flex flex-wrap items-center justify-between gap-2">
                    <div class="flex flex-wrap items-center gap-1.5">
                      <span class="px-2 py-0.5 text-[10px] font-bold rounded bg-[#003B71] text-white">${escHtml(a.unitName)}</span>
                      <span class="px-2 py-0.5 text-[10px] font-semibold rounded bg-sky-50 text-sky-800 border border-sky-200">${escHtml(a.category)}</span>
                      ${!viewed ? `<span class="px-1.5 py-0.5 text-[10px] font-bold rounded bg-indigo-600 text-white">Chính thức</span>` : ''}
                    </div>
                    <span class="text-[11px] text-slate-400 font-mono-num">${formatViDate(a.startDate)} → ${formatViDate(a.endDate)}</span>
                  </div>
                  <div class="text-sm font-bold text-slate-900">${escHtml(a.title)}</div>
                  <p class="text-xs text-slate-600 leading-relaxed">${escHtml(a.content)}</p>
                  <div class="flex flex-wrap items-center justify-between gap-2 pt-1">
                    <span class="text-[11px] text-slate-500 font-mono-num"><i class="fa-regular fa-eye mr-1"></i>${a.views || 0} lượt xem</span>
                    ${viewed
                      ? `<span class="text-xs font-bold text-emerald-700 inline-flex items-center gap-1"><i class="fa-solid fa-circle-check"></i> Đã xem</span>`
                      : `<button type="button" onclick="window.v3MarkOfficialAnnRead('${a.id}')" class="px-3 py-1.5 text-xs font-bold bg-[#003B71] hover:bg-blue-900 text-white rounded-lg cursor-pointer">Xác nhận đã xem</button>`
                    }
                  </div>
                </div>
              `;
            }).join('')}
          </div>
        </div>
      ` : ''}

      <div class="bg-white rounded-xl border border-slate-200 shadow-xs overflow-hidden">
        <div class="px-5 py-3.5 border-b border-slate-100 flex items-center justify-between">
          <h2 class="text-sm font-bold text-slate-900">Thông báo từ Lớp trưởng, Giảng viên & Hoạt động lớp</h2>
          <span class="text-xs text-slate-500 font-mono-num">${notifications.length} thông báo</span>
        </div>
        <div class="divide-y divide-slate-100">
          ${notifications.map(n => {
          const isRead = Array.isArray(n.readBy) && n.readBy.includes(student.studentId);
          return `
            <div class="p-4 space-y-2 ${!isRead ? 'bg-sky-50/40' : 'bg-white'}">
              <div class="flex flex-wrap items-center justify-between gap-2">
                <div class="flex items-center gap-2">
                  <span class="px-2 py-0.5 text-[10px] font-bold rounded border ${n.sourceBadgeClass}">${escHtml(n.source)}</span>
                  ${!isRead ? `<span class="px-1.5 py-0.5 text-[10px] font-bold rounded bg-sky-600 text-white">Mới</span>` : ''}
                </div>
                <span class="text-[11px] text-slate-400 font-mono-num">${formatViDateTime(n.createdAt)}</span>
              </div>
              <div class="text-sm font-bold text-slate-900">${escHtml(n.title)}</div>
              <p class="text-xs text-slate-600 leading-relaxed">${escHtml(n.summary)}</p>
              <div class="flex flex-wrap items-center justify-between gap-2 pt-1">
                <span class="text-[11px] text-slate-500 font-medium">${escHtml(n.sender)}</span>
                <div class="flex items-center gap-2">
                  ${n.linkedActivityId ? `
                    <button type="button" onclick="window.p1SetStudentTab('activities')" class="px-2.5 py-1.5 text-xs font-bold text-emerald-700 bg-emerald-50 hover:bg-emerald-100 border border-emerald-200 rounded-lg cursor-pointer">
                      <i class="fa-solid fa-calendar-plus mr-1"></i> Mở đăng ký
                    </button>
                  ` : ''}
                  ${isRead
                    ? `<span class="inline-flex items-center gap-1 text-xs font-bold text-emerald-700"><i class="fa-solid fa-circle-check"></i> Đã xác nhận đọc</span>`
                    : `<button type="button" onclick="window.p1StudentAckNoti('${n.id}')" class="px-3 py-1.5 text-xs font-bold bg-[#003B71] hover:bg-blue-900 text-white rounded-lg cursor-pointer">Xác nhận đã đọc / Đã hoàn thành</button>`
                  }
                </div>
              </div>
            </div>
          `;
        }).join('')}
      </div>
    </div>
    </div>
  `;
}

function renderStudentPollsTab(polls, student) {
  return `
    <div class="grid grid-cols-1 lg:grid-cols-2 gap-4">
      ${polls.map(poll => {
        const totalVotes = (poll.options || []).reduce((sum, o) => sum + (o.votes || []).length, 0);
        const myChoice = (poll.options || []).find(o => (o.votes || []).includes(student.studentId));
        const isClosed = poll.status === 'closed';
        return `
          <div class="bg-white rounded-xl border border-slate-200 shadow-xs p-5 flex flex-col justify-between space-y-4">
            <div class="space-y-2">
              <div class="flex items-center justify-between gap-2">
                <span class="px-2 py-0.5 text-[10px] font-bold rounded border ${isClosed ? 'bg-slate-100 text-slate-600 border-slate-300' : 'bg-emerald-50 text-emerald-700 border-emerald-200'}">
                  ${isClosed ? 'Đã đóng bình chọn' : 'Đang mở'}
                </span>
                <span class="text-[11px] text-slate-500 font-mono-num">Hạn: ${formatViDate(poll.deadline)}</span>
              </div>
              <h3 class="text-sm font-bold text-slate-900">${escHtml(poll.title)}</h3>
              <p class="text-xs text-slate-600">${escHtml(poll.description)}</p>
            </div>

            <div class="space-y-2">
              ${(poll.options || []).map(opt => {
                const count = (opt.votes || []).length;
                const pct = totalVotes > 0 ? Math.round((count / totalVotes) * 100) : 0;
                const selected = myChoice && myChoice.id === opt.id;
                return `
                  <button type="button" ${isClosed ? 'disabled' : `onclick="window.p1VotePoll('${poll.id}', '${opt.id}')"`} class="w-full text-left p-3 rounded-xl border transition-all relative overflow-hidden ${selected ? 'border-[#1D4ED8] bg-blue-50/50' : 'border-slate-200 hover:border-blue-300 bg-white'} ${isClosed ? 'opacity-80 cursor-default' : 'cursor-pointer'}">
                    <div class="absolute inset-y-0 left-0 ${selected ? 'bg-blue-100/70' : 'bg-slate-100/80'} transition-all" style="width: ${pct}%;"></div>
                    <div class="relative flex items-center justify-between gap-2 text-xs">
                      <span class="font-semibold text-slate-900 flex items-center gap-2">
                        <i class="fa-solid ${selected ? 'fa-circle-check text-[#1D4ED8]' : 'fa-regular fa-circle text-slate-400'}"></i>
                        ${escHtml(opt.label)}
                      </span>
                      <span class="font-mono-num font-bold text-slate-700 shrink-0">${count} (${pct}%)</span>
                    </div>
                  </button>
                `;
              }).join('')}
            </div>

            <div class="pt-3 border-t border-slate-100 space-y-2">
              <div class="text-[11px] text-slate-500 font-medium font-mono-num">
                Tổng lượt bình chọn: <strong>${totalVotes}</strong> · ${myChoice ? 'Bạn đã bình chọn (nhấn lựa chọn khác để đổi ý).' : 'Bạn chưa bình chọn.'}
              </div>
              <form onsubmit="window.p1SubmitPollFeedback(event, '${poll.id}')" class="flex gap-2">
                <input type="text" name="feedbackText" placeholder="Gửi thêm ý kiến đóng góp..." class="flex-1 px-3 py-1.5 text-xs bg-slate-50 border border-slate-200 rounded-lg focus:outline-none focus:border-[#1D4ED8]">
                <button type="submit" class="px-3 py-1.5 text-xs font-bold bg-[#003B71] hover:bg-blue-900 text-white rounded-lg cursor-pointer">Gửi</button>
              </form>
              ${(poll.feedback || []).length > 0 ? `
                <div class="space-y-1 pt-1">
                  ${poll.feedback.slice(-2).map(fb => `
                    <div class="text-[11px] bg-slate-50 border border-slate-100 rounded-lg px-2.5 py-1.5 text-slate-700">
                      <strong>${escHtml(fb.studentName)}:</strong> ${escHtml(fb.text)}
                    </div>
                  `).join('')}
                </div>
              ` : ''}
            </div>
          </div>
        `;
      }).join('')}
    </div>
  `;
}

function renderStudentActivitiesTab(activities, student) {
  return `
    <div class="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-4">
      ${activities.map(act => {
        const regs = act.registrations || [];
        const isJoined = regs.some(r => r.studentId === student.studentId);
        const pct = Math.min(100, Math.round((regs.length / Math.max(1, act.maxSlots)) * 100));
        const isFull = regs.length >= act.maxSlots && !isJoined;
        return `
          <div class="bg-white rounded-xl border ${isJoined ? 'border-emerald-300 ring-1 ring-emerald-100' : 'border-slate-200'} shadow-xs p-5 flex flex-col justify-between space-y-4">
            <div class="space-y-2.5">
              <div class="flex items-center justify-between gap-2">
                <span class="px-2 py-0.5 text-[10px] font-bold rounded border ${act.categoryBadge}">${escHtml(act.category)}</span>
                <span class="text-[10px] font-bold text-indigo-700 bg-indigo-50 border border-indigo-200 px-1.5 py-0.5 rounded">${escHtml(act.pointsNote)}</span>
              </div>
              <h3 class="text-sm font-bold text-slate-900 leading-snug">${escHtml(act.title)}</h3>
              <p class="text-xs text-slate-600 leading-relaxed">${escHtml(act.description)}</p>
              <div class="space-y-1 text-[11px] text-slate-600 pt-1">
                <div><i class="fa-regular fa-calendar w-4 text-[#1D4ED8]"></i> ${formatViDate(act.date)} · ${escHtml(act.time)}</div>
                <div><i class="fa-solid fa-location-dot w-4 text-[#1D4ED8]"></i> ${escHtml(act.location)}</div>
              </div>
            </div>

            <div class="space-y-3 pt-3 border-t border-slate-100">
              <div class="space-y-1">
                <div class="flex items-center justify-between text-[11px] font-semibold">
                  <span class="text-slate-500">Số lượng đã đăng ký</span>
                  <span class="font-mono-num text-slate-900">${regs.length}/${act.maxSlots}</span>
                </div>
                <div class="h-1.5 w-full bg-slate-100 rounded-full overflow-hidden">
                  <div class="h-full ${isJoined ? 'bg-emerald-600' : 'bg-[#1D4ED8]'} rounded-full transition-all" style="width: ${pct}%;"></div>
                </div>
              </div>

              ${isJoined ? `
                <div class="flex items-center gap-2">
                  <span class="flex-1 text-center py-2 text-xs font-bold text-emerald-800 bg-emerald-50 border border-emerald-200 rounded-lg">
                    <i class="fa-solid fa-circle-check mr-1"></i> Đã đăng ký
                  </span>
                  <button type="button" onclick="window.p1ToggleActivityReg('${act.id}')" class="px-3 py-2 text-xs font-bold text-red-600 bg-white hover:bg-red-50 border border-red-200 rounded-lg cursor-pointer">
                    Hủy
                  </button>
                </div>
              ` : `
                <button type="button" ${isFull ? 'disabled' : `onclick="window.p1ToggleActivityReg('${act.id}')"`} class="w-full py-2 text-xs font-bold rounded-lg transition-colors ${isFull ? 'bg-slate-100 text-slate-400 cursor-not-allowed' : 'bg-[#003B71] hover:bg-blue-900 text-white cursor-pointer'}">
                  ${isFull ? 'Đã đủ số lượng' : '<i class="fa-solid fa-user-plus mr-1.5"></i>Đăng ký tham gia'}
                </button>
              `}
            </div>
          </div>
        `;
      }).join('')}
    </div>
  `;
}

function renderStudentRequestsTab(myRequests, student) {
  return `
    <div class="grid grid-cols-1 lg:grid-cols-12 gap-5">
      <div class="lg:col-span-5 bg-white rounded-xl border border-slate-200 shadow-xs p-5 space-y-4">
        <div>
          <h2 class="text-sm font-bold text-slate-900">Gửi câu hỏi / đề xuất đến Ban cán sự</h2>
          <p class="text-xs text-slate-500 mt-0.5">Gửi dưới tên <strong>${escHtml(student.fullName)} (${escHtml(student.studentId)})</strong></p>
        </div>
        <form onsubmit="window.p1SubmitStudentRequest(event)" class="space-y-3 text-xs">
          <div class="space-y-1">
            <label class="font-bold text-slate-700">Phân loại</label>
            <select name="type" class="w-full px-3 py-2 border border-slate-300 rounded-lg bg-white">
              <option value="Thắc mắc ĐRL">Thắc mắc ĐRL</option>
              <option value="Đề xuất lớp">Đề xuất lớp</option>
              <option value="Học tập / Điểm danh">Học tập / Điểm danh</option>
              <option value="Hoạt động Đoàn – Hội">Hoạt động Đoàn – Hội</option>
              <option value="Khác">Khác</option>
            </select>
          </div>
          <div class="space-y-1">
            <label class="font-bold text-slate-700">Tiêu đề <span class="text-red-600">*</span></label>
            <input type="text" name="title" required placeholder="VD: Hỏi về minh chứng hoạt động..." class="w-full px-3 py-2 border border-slate-300 rounded-lg">
          </div>
          <div class="space-y-1">
            <label class="font-bold text-slate-700">Nội dung chi tiết <span class="text-red-600">*</span></label>
            <textarea name="content" rows="4" required placeholder="Trình bày cụ thể vấn đề hoặc đề xuất của bạn..." class="w-full px-3 py-2 border border-slate-300 rounded-lg"></textarea>
          </div>
          <button type="submit" class="w-full py-2.5 bg-[#003B71] hover:bg-blue-900 text-white font-bold rounded-lg cursor-pointer">
            <i class="fa-solid fa-paper-plane mr-1.5"></i> Gửi yêu cầu cho Lớp trưởng
          </button>
        </form>
      </div>

      <div class="lg:col-span-7 bg-white rounded-xl border border-slate-200 shadow-xs overflow-hidden">
        <div class="px-5 py-3.5 border-b border-slate-100 flex items-center justify-between">
          <h2 class="text-sm font-bold text-slate-900">Lịch sử yêu cầu của bạn</h2>
          <span class="text-xs text-slate-500 font-mono-num">${myRequests.length} mục</span>
        </div>
        <div class="divide-y divide-slate-100">
          ${myRequests.length === 0 ? `
            <div class="p-8 text-center text-xs text-slate-500">Bạn chưa gửi yêu cầu nào.</div>
          ` : myRequests.map(r => `
            <div class="p-4 space-y-2">
              <div class="flex flex-wrap items-center justify-between gap-2">
                <div class="flex flex-wrap items-center gap-1.5">
                  ${r.trackingCode ? `<span class="px-2 py-0.5 text-[10px] font-bold rounded bg-[#003B71] text-white font-mono-num">${escHtml(r.trackingCode)}</span>` : ''}
                  <span class="px-2 py-0.5 text-[10px] font-bold rounded bg-slate-100 text-slate-700 border border-slate-200">${escHtml(r.type)}</span>
                  <span class="px-2 py-0.5 text-[10px] font-bold rounded border ${r.status === 'resolved' ? 'bg-emerald-50 text-emerald-700 border-emerald-200' : 'bg-sky-50 text-sky-700 border-sky-200'}">
                    ${r.status === 'resolved' ? 'Đã phản hồi' : 'Đang chờ xử lý'}
                  </span>
                </div>
                <span class="text-[10px] text-slate-400 font-mono-num">${formatViDateTime(r.createdAt)}</span>
              </div>
              <div class="text-sm font-bold text-slate-900">${escHtml(r.title)}</div>
              <p class="text-xs text-slate-600 leading-relaxed">${escHtml(r.content)}</p>
              ${r.monitorReply ? `
                <div class="p-3 rounded-lg bg-blue-50/70 border border-blue-200 text-xs text-slate-800">
                  <div class="font-bold text-[#003B71] mb-0.5"><i class="fa-solid fa-reply mr-1"></i>Phản hồi từ Ban cán sự:</div>
                  <div>${escHtml(r.monitorReply)}</div>
                </div>
              ` : ''}
            </div>
          `).join('')}
        </div>
      </div>
    </div>
  `;
}

function renderStudentProfileTab(Storage, student, myTasks, myActivities, notifications, polls, myRequests) {
  const doneTasks = myTasks.filter(t => Storage.getEffectiveTaskStatus(t) === 'done');
  const ackNotis = notifications.filter(n => Array.isArray(n.readBy) && n.readBy.includes(student.studentId));
  const votedPolls = polls.filter(p => (p.options || []).some(o => (o.votes || []).includes(student.studentId)));

  return `
    <div class="space-y-5">
      <div class="grid grid-cols-2 lg:grid-cols-4 gap-4">
        <div class="bg-white rounded-xl border border-slate-200 p-4 shadow-xs">
          <div class="text-xs text-slate-500 font-semibold">Hoạt động đã đăng ký</div>
          <div class="text-2xl font-bold text-[#003B71] font-mono-num mt-1">${myActivities.length}</div>
        </div>
        <div class="bg-white rounded-xl border border-slate-200 p-4 shadow-xs">
          <div class="text-xs text-slate-500 font-semibold">Nhiệm vụ đã hoàn thành</div>
          <div class="text-2xl font-bold text-emerald-700 font-mono-num mt-1">${doneTasks.length}/${myTasks.length}</div>
        </div>
        <div class="bg-white rounded-xl border border-slate-200 p-4 shadow-xs">
          <div class="text-xs text-slate-500 font-semibold">Khảo sát đã tham gia</div>
          <div class="text-2xl font-bold text-indigo-700 font-mono-num mt-1">${votedPolls.length}/${polls.length}</div>
        </div>
        <div class="bg-white rounded-xl border border-slate-200 p-4 shadow-xs">
          <div class="text-xs text-slate-500 font-semibold">Thông báo đã xác nhận</div>
          <div class="text-2xl font-bold text-sky-700 font-mono-num mt-1">${ackNotis.length}/${notifications.length}</div>
        </div>
      </div>

      <div class="grid grid-cols-1 lg:grid-cols-2 gap-5">
        <div class="bg-white rounded-xl border border-slate-200 shadow-xs p-5 space-y-3">
          <h3 class="text-sm font-bold text-slate-900">Nhật ký hoạt động đã tham gia</h3>
          ${myActivities.length === 0 ? `<div class="text-xs text-slate-500 py-4">Chưa có hoạt động nào được đăng ký.</div>` : `
            <div class="space-y-2">
              ${myActivities.map(a => `
                <div class="p-3 rounded-lg bg-slate-50 border border-slate-200 flex items-center justify-between gap-2 text-xs">
                  <div>
                    <div class="font-bold text-slate-900">${escHtml(a.title)}</div>
                    <div class="text-[11px] text-slate-500">${formatViDate(a.date)} · ${escHtml(a.location)}</div>
                  </div>
                  <span class="px-2 py-0.5 text-[10px] font-bold rounded bg-emerald-50 text-emerald-700 border border-emerald-200 shrink-0">${escHtml(a.pointsNote)}</span>
                </div>
              `).join('')}
            </div>
          `}
        </div>

        <div class="bg-white rounded-xl border border-slate-200 shadow-xs p-5 space-y-3">
          <h3 class="text-sm font-bold text-slate-900">Thông tin đóng góp cá nhân</h3>
          <div class="text-xs space-y-2 text-slate-700">
            <div class="flex justify-between py-2 border-b border-slate-100"><span class="text-slate-500">Họ và tên</span><strong>${escHtml(student.fullName)}</strong></div>
            <div class="flex justify-between py-2 border-b border-slate-100"><span class="text-slate-500">MSSV</span><strong class="font-mono-num">${escHtml(student.studentId)}</strong></div>
            <div class="flex justify-between py-2 border-b border-slate-100"><span class="text-slate-500">Ngày sinh</span><strong class="font-mono-num">${escHtml(student.dob || 'Chưa cập nhật')}</strong></div>
            <div class="flex justify-between py-2 border-b border-slate-100"><span class="text-slate-500">Số yêu cầu đã gửi BCS</span><strong class="font-mono-num">${myRequests.length}</strong></div>
          </div>
        </div>
      </div>
    </div>
  `;
}

// -------------------------------------------------------------
// 2. MONITOR-SIDE STUDENT HUB (Post Activities, Live Regs, Polls, Replies)
// -------------------------------------------------------------
export function renderMonitorStudentHubView(ctx) {
  const { Storage, state } = ctx;
  const classId = getActiveClassId(state);
  const activities = Storage.getActivities(classId);
  const polls = Storage.getPolls(classId);
  const requests = Storage.getStudentRequests(classId);
  const activeTab = state.monitorHubTab || 'activities';
  const pendingReqCount = requests.filter(r => r.status !== 'resolved').length;
  const totalRegs = activities.reduce((s, a) => s + (a.registrations || []).length, 0);

  return `
    <div class="max-w-7xl mx-auto space-y-5">
      <div class="bg-white rounded-2xl border border-slate-200 p-5 shadow-xs flex flex-col lg:flex-row lg:items-center justify-between gap-4">
        <div class="space-y-1">
          <div class="inline-flex items-center gap-1.5 px-2 py-0.5 text-[10px] font-bold uppercase tracking-wider rounded bg-sky-50 text-sky-700 border border-sky-200">
            Đồng bộ trực tiếp với Chế độ Sinh viên
          </div>
          <h1 class="text-xl font-bold text-slate-900">Hoạt động, Khảo sát & Phản hồi Sinh viên</h1>
          <p class="text-xs text-slate-600">
            Đăng thông báo hoạt động để sinh viên đăng ký trên Student Portal, theo dõi sĩ số đăng ký thời gian thực và phản hồi yêu cầu lớp.
          </p>
        </div>
        <div class="flex flex-wrap gap-2 shrink-0">
          <button type="button" onclick="window.p0SetRoleMode('student')" class="px-3.5 py-2 text-xs font-bold text-sky-700 bg-sky-50 hover:bg-sky-100 border border-sky-200 rounded-xl cursor-pointer">
            <i class="fa-solid fa-graduation-cap mr-1"></i> Mở Student Portal
          </button>
          <button type="button" onclick="window.p1OpenNewActivityModal()" class="px-3.5 py-2 text-xs font-bold text-white bg-[#003B71] hover:bg-blue-900 rounded-xl cursor-pointer">
            + Đăng hoạt động mới
          </button>
          <button type="button" onclick="window.p1OpenNewPollModal()" class="px-3.5 py-2 text-xs font-bold text-[#1D4ED8] bg-blue-50 hover:bg-blue-100 border border-blue-200 rounded-xl cursor-pointer">
            + Tạo khảo sát
          </button>
        </div>
      </div>

      <div class="grid grid-cols-1 sm:grid-cols-3 gap-4">
        <div class="bg-white rounded-xl border border-slate-200 p-4 shadow-xs flex items-center justify-between">
          <div><div class="text-xs text-slate-500 font-semibold">Tổng lượt đăng ký hoạt động</div><div class="text-2xl font-bold text-[#003B71] font-mono-num mt-1">${totalRegs}</div></div>
          <span class="w-10 h-10 rounded-xl bg-blue-50 text-[#003B71] flex items-center justify-center"><i class="fa-solid fa-users"></i></span>
        </div>
        <div class="bg-white rounded-xl border border-slate-200 p-4 shadow-xs flex items-center justify-between">
          <div><div class="text-xs text-slate-500 font-semibold">Khảo sát đang mở</div><div class="text-2xl font-bold text-indigo-700 font-mono-num mt-1">${polls.filter(p => p.status === 'open').length}</div></div>
          <span class="w-10 h-10 rounded-xl bg-indigo-50 text-indigo-600 flex items-center justify-center"><i class="fa-solid fa-square-poll-vertical"></i></span>
        </div>
        <div class="bg-white rounded-xl border border-slate-200 p-4 shadow-xs flex items-center justify-between">
          <div><div class="text-xs text-slate-500 font-semibold">Yêu cầu SV chờ phản hồi</div><div class="text-2xl font-bold ${pendingReqCount > 0 ? 'text-sky-700' : 'text-emerald-700'} font-mono-num mt-1">${pendingReqCount}</div></div>
          <span class="w-10 h-10 rounded-xl bg-sky-50 text-sky-600 flex items-center justify-center"><i class="fa-solid fa-inbox"></i></span>
        </div>
      </div>

      <div class="bg-white rounded-xl border border-slate-200 p-1.5 shadow-xs inline-flex flex-wrap gap-1">
        <button type="button" onclick="window.p1SetMonitorHubTab('activities')" class="px-3.5 py-2 rounded-lg text-xs font-bold cursor-pointer ${activeTab === 'activities' ? 'bg-[#003B71] text-white' : 'text-slate-600 hover:bg-slate-100'}">Danh sách hoạt động & Sĩ số đăng ký (${activities.length})</button>
        <button type="button" onclick="window.p1SetMonitorHubTab('polls')" class="px-3.5 py-2 rounded-lg text-xs font-bold cursor-pointer ${activeTab === 'polls' ? 'bg-[#003B71] text-white' : 'text-slate-600 hover:bg-slate-100'}">Kết quả khảo sát (${polls.length})</button>
        <button type="button" onclick="window.p1SetMonitorHubTab('requests')" class="px-3.5 py-2 rounded-lg text-xs font-bold cursor-pointer ${activeTab === 'requests' ? 'bg-[#003B71] text-white' : 'text-slate-600 hover:bg-slate-100'}">Yêu cầu từ Sinh viên (${pendingReqCount} mới)</button>
      </div>

      ${activeTab === 'activities' ? `
        <div class="space-y-4">
          ${activities.map(act => {
            const regs = act.registrations || [];
            return `
              <div class="bg-white rounded-xl border border-slate-200 shadow-xs overflow-hidden">
                <div class="p-4 border-b border-slate-100 flex flex-col sm:flex-row sm:items-center justify-between gap-3">
                  <div class="space-y-1">
                    <div class="flex flex-wrap items-center gap-2">
                      <span class="px-2 py-0.5 text-[10px] font-bold rounded border ${act.categoryBadge}">${escHtml(act.category)}</span>
                      <span class="text-xs text-slate-500 font-mono-num">${formatViDate(act.date)} · ${escHtml(act.time)} · ${escHtml(act.location)}</span>
                    </div>
                    <h3 class="text-sm font-bold text-slate-900">${escHtml(act.title)}</h3>
                  </div>
                  <div class="flex items-center gap-2.5 shrink-0">
                    <span class="px-3 py-1.5 rounded-lg bg-emerald-50 text-emerald-800 border border-emerald-200 text-xs font-bold font-mono-num">
                      <i class="fa-solid fa-users mr-1"></i> ${regs.length}/${act.maxSlots} đã đăng ký
                    </span>
                    <button type="button" onclick="window.p1DeleteActivity('${act.id}')" class="p-2 text-slate-400 hover:text-red-600 hover:bg-red-50 rounded-lg cursor-pointer" title="Xóa hoạt động">
                      <i class="fa-solid fa-trash-can"></i>
                    </button>
                  </div>
                </div>
                <div class="p-4 bg-slate-50/60">
                  <div class="text-[11px] font-bold text-slate-600 uppercase tracking-wider mb-2">Danh sách sinh viên đã đăng ký (tổng hợp tự động)</div>
                  ${regs.length === 0 ? `<div class="text-xs text-slate-500">Chưa có sinh viên đăng ký. Chuyển sang Chế độ Sinh viên để thử bấm "Đăng ký tham gia".</div>` : `
                    <div class="flex flex-wrap gap-2">
                      ${regs.map(r => `
                        <span class="inline-flex items-center gap-1.5 px-2.5 py-1 rounded-lg bg-white border border-slate-200 text-xs">
                          <i class="fa-solid fa-circle-check text-emerald-600 text-[10px]"></i>
                          <strong class="text-slate-900">${escHtml(r.studentName)}</strong>
                          <span class="font-mono-num text-slate-500 text-[11px]">${escHtml(r.studentId)}</span>
                        </span>
                      `).join('')}
                    </div>
                  `}
                </div>
              </div>
            `;
          }).join('')}
        </div>
      ` : activeTab === 'polls' ? `
        <div class="grid grid-cols-1 lg:grid-cols-2 gap-4">
          ${polls.map(poll => {
            const total = (poll.options || []).reduce((s, o) => s + (o.votes || []).length, 0);
            return `
              <div class="bg-white rounded-xl border border-slate-200 p-5 shadow-xs space-y-3">
                <div class="flex items-center justify-between gap-2">
                  <span class="px-2 py-0.5 text-[10px] font-bold rounded border ${poll.status === 'open' ? 'bg-emerald-50 text-emerald-700 border-emerald-200' : 'bg-slate-100 text-slate-600 border-slate-300'}">${poll.status === 'open' ? 'Đang mở' : 'Đã đóng'}</span>
                  <button type="button" onclick="window.p1TogglePollStatus('${poll.id}')" class="text-xs font-bold text-[#1D4ED8] hover:underline cursor-pointer">${poll.status === 'open' ? 'Đóng khảo sát' : 'Mở lại'}</button>
                </div>
                <h3 class="text-sm font-bold text-slate-900">${escHtml(poll.title)}</h3>
                <div class="space-y-2">
                  ${(poll.options || []).map(o => {
                    const c = (o.votes || []).length;
                    const p = total > 0 ? Math.round((c / total) * 100) : 0;
                    return `
                      <div class="space-y-1 text-xs">
                        <div class="flex justify-between"><span>${escHtml(o.label)}</span><strong class="font-mono-num">${c} phiếu (${p}%)</strong></div>
                        <div class="h-2 bg-slate-100 rounded-full overflow-hidden"><div class="h-full bg-[#1D4ED8] rounded-full" style="width:${p}%"></div></div>
                      </div>
                    `;
                  }).join('')}
                </div>
                <div class="text-[11px] text-slate-500 pt-2 border-t border-slate-100 font-mono-num">Tổng: ${total} lượt bình chọn · ${(poll.feedback || []).length} góp ý</div>
              </div>
            `;
          }).join('')}
        </div>
      ` : `
        <div class="space-y-3">
          ${requests.map(r => `
            <div class="bg-white rounded-xl border border-slate-200 p-4 shadow-xs space-y-2.5">
              <div class="flex flex-wrap items-center justify-between gap-2">
                <div class="flex items-center gap-2">
                  <span class="px-2 py-0.5 text-[10px] font-bold rounded bg-slate-100 text-slate-700 border border-slate-200">${escHtml(r.type)}</span>
                  <span class="text-xs font-bold text-slate-900">${escHtml(r.studentName)} <span class="font-mono-num font-normal text-slate-500">(${escHtml(r.studentId)})</span></span>
                </div>
                <span class="px-2 py-0.5 text-[10px] font-bold rounded border ${r.status === 'resolved' ? 'bg-emerald-50 text-emerald-700 border-emerald-200' : 'bg-sky-50 text-sky-700 border-sky-200'}">${r.status === 'resolved' ? 'Đã phản hồi' : 'Chờ xử lý'}</span>
              </div>
              <div class="text-sm font-bold text-slate-900">${escHtml(r.title)}</div>
              <p class="text-xs text-slate-600">${escHtml(r.content)}</p>
              <form onsubmit="window.p1ReplyStudentRequest(event, '${r.id}')" class="flex gap-2 pt-2 border-t border-slate-100">
                <input type="text" name="reply" value="${escHtml(r.monitorReply || '')}" placeholder="Nhập phản hồi của Lớp trưởng / Ban cán sự..." required class="flex-1 px-3 py-1.5 text-xs bg-slate-50 border border-slate-200 rounded-lg focus:outline-none focus:border-[#1D4ED8]">
                <button type="submit" class="px-3.5 py-1.5 text-xs font-bold bg-[#003B71] hover:bg-blue-900 text-white rounded-lg cursor-pointer shrink-0">Lưu phản hồi</button>
              </form>
            </div>
          `).join('')}
        </div>
      `}
    </div>
  `;
}

// -------------------------------------------------------------
// MODALS FOR MONITOR: NEW ACTIVITY & NEW POLL
// -------------------------------------------------------------
export function openNewActivityModal(ctx) {
  const { Storage, state, showToast, renderApp } = ctx;
  const classId = getActiveClassId(state);
  document.getElementById('p1-activity-modal')?.remove();

  const wrap = document.createElement('div');
  wrap.id = 'p1-activity-modal';
  wrap.className = 'fixed inset-0 z-50 modal-backdrop flex items-center justify-center p-4';
  wrap.onclick = (e) => { if (e.target === wrap) wrap.remove(); };
  wrap.innerHTML = `
    <div class="bg-white rounded-2xl shadow-2xl border border-slate-200 max-w-lg w-full overflow-hidden">
      <div class="px-5 py-3.5 bg-[#003B71] text-white flex items-center justify-between">
        <div class="font-bold text-sm">Đăng hoạt động mới (Tự đồng bộ Student Portal)</div>
        <button type="button" onclick="document.getElementById('p1-activity-modal').remove()" class="cursor-pointer"><i class="fa-solid fa-xmark"></i></button>
      </div>
      <form id="p1-activity-form" class="p-5 space-y-3 text-xs">
        <div><label class="font-bold text-slate-700 block mb-1">Tên hoạt động *</label><input name="title" required placeholder="VD: Buổi dọn vệ sinh sảnh B2 & trồng cây xanh" class="w-full px-3 py-2 border border-slate-300 rounded-lg"></div>
        <div><label class="font-bold text-slate-700 block mb-1">Mô tả chi tiết *</label><textarea name="description" rows="2" required placeholder="Mục tiêu, trang phục, yêu cầu chuẩn bị..." class="w-full px-3 py-2 border border-slate-300 rounded-lg"></textarea></div>
        <div class="grid grid-cols-2 gap-3">
          <div><label class="font-bold text-slate-700 block mb-1">Loại hoạt động</label>
            <select name="category" class="w-full px-3 py-2 border border-slate-300 rounded-lg bg-white">
              <option>Hoạt động lớp</option><option>Tình nguyện</option><option>Đoàn – Hội</option><option>Học tập</option>
            </select>
          </div>
          <div><label class="font-bold text-slate-700 block mb-1">Chỉ tiêu (SV)</label><input name="maxSlots" type="number" min="1" value="25" class="w-full px-3 py-2 border border-slate-300 rounded-lg font-mono-num"></div>
        </div>
        <div class="grid grid-cols-2 gap-3">
          <div><label class="font-bold text-slate-700 block mb-1">Ngày tổ chức</label><input name="date" type="date" value="${offsetDateISO(7)}" class="w-full px-3 py-2 border border-slate-300 rounded-lg font-mono-num"></div>
          <div><label class="font-bold text-slate-700 block mb-1">Khung giờ</label><input name="time" value="08:00 – 10:30" class="w-full px-3 py-2 border border-slate-300 rounded-lg"></div>
        </div>
        <div class="grid grid-cols-2 gap-3">
          <div><label class="font-bold text-slate-700 block mb-1">Địa điểm</label><input name="location" value="Sảnh nhà B2 - ĐHNN" class="w-full px-3 py-2 border border-slate-300 rounded-lg"></div>
          <div><label class="font-bold text-slate-700 block mb-1">Quyền lợi / ĐRL</label><input name="pointsNote" value="+3đ rèn luyện mục 4" class="w-full px-3 py-2 border border-slate-300 rounded-lg"></div>
        </div>
        <div class="pt-3 flex justify-end gap-2 border-t border-slate-100">
          <button type="button" onclick="document.getElementById('p1-activity-modal').remove()" class="px-4 py-2 bg-slate-100 rounded-lg font-bold cursor-pointer">Hủy</button>
          <button type="submit" class="px-4 py-2 bg-[#003B71] text-white rounded-lg font-bold cursor-pointer">Đăng & Mở đăng ký</button>
        </div>
      </form>
    </div>
  `;
  document.body.appendChild(wrap);
  wrap.querySelector('#p1-activity-form').onsubmit = (e) => {
    e.preventDefault();
    const fd = new FormData(e.target);
    Storage.addActivity(classId, {
      title: String(fd.get('title') || ''),
      description: String(fd.get('description') || ''),
      category: String(fd.get('category') || 'Hoạt động lớp'),
      maxSlots: Number(fd.get('maxSlots') || 25),
      date: String(fd.get('date') || offsetDateISO(7)),
      time: String(fd.get('time') || ''),
      location: String(fd.get('location') || ''),
      pointsNote: String(fd.get('pointsNote') || '')
    }, state.currentUser?.fullName || 'Lớp trưởng');
    wrap.remove();
    showToast('Đã đăng hoạt động & phát thông báo lên Student Portal!', 'success');
    renderApp();
  };
}

export function openNewPollModal(ctx) {
  const { Storage, state, showToast, renderApp } = ctx;
  const classId = getActiveClassId(state);
  document.getElementById('p1-poll-modal')?.remove();

  const wrap = document.createElement('div');
  wrap.id = 'p1-poll-modal';
  wrap.className = 'fixed inset-0 z-50 modal-backdrop flex items-center justify-center p-4';
  wrap.onclick = (e) => { if (e.target === wrap) wrap.remove(); };
  wrap.innerHTML = `
    <div class="bg-white rounded-2xl shadow-2xl border border-slate-200 max-w-lg w-full overflow-hidden">
      <div class="px-5 py-3.5 bg-[#003B71] text-white flex items-center justify-between">
        <div class="font-bold text-sm">Tạo khảo sát / bình chọn mới</div>
        <button type="button" onclick="document.getElementById('p1-poll-modal').remove()" class="cursor-pointer"><i class="fa-solid fa-xmark"></i></button>
      </div>
      <form id="p1-poll-form" class="p-5 space-y-3 text-xs">
        <div><label class="font-bold text-slate-700 block mb-1">Câu hỏi khảo sát *</label><input name="title" required placeholder="VD: Biểu quyết lịch ôn tập nhóm trước thi cuối kỳ" class="w-full px-3 py-2 border border-slate-300 rounded-lg"></div>
        <div><label class="font-bold text-slate-700 block mb-1">Mô tả ngắn</label><input name="description" placeholder="Giải thích thêm bối cảnh bình chọn..." class="w-full px-3 py-2 border border-slate-300 rounded-lg"></div>
        <div><label class="font-bold text-slate-700 block mb-1">Các phương án (mỗi dòng 1 lựa chọn, ít nhất 2 dòng) *</label><textarea name="options" rows="4" required placeholder="Thứ 4 (19:30)\nThứ 6 (20:00)\nSáng Chủ nhật (09:00)" class="w-full px-3 py-2 border border-slate-300 rounded-lg"></textarea></div>
        <div><label class="font-bold text-slate-700 block mb-1">Hạn bình chọn</label><input name="deadline" type="date" value="${offsetDateISO(5)}" class="w-full px-3 py-2 border border-slate-300 rounded-lg font-mono-num"></div>
        <div class="pt-3 flex justify-end gap-2 border-t border-slate-100">
          <button type="button" onclick="document.getElementById('p1-poll-modal').remove()" class="px-4 py-2 bg-slate-100 rounded-lg font-bold cursor-pointer">Hủy</button>
          <button type="submit" class="px-4 py-2 bg-[#003B71] text-white rounded-lg font-bold cursor-pointer">Phát hành khảo sát</button>
        </div>
      </form>
    </div>
  `;
  document.body.appendChild(wrap);
  wrap.querySelector('#p1-poll-form').onsubmit = (e) => {
    e.preventDefault();
    const fd = new FormData(e.target);
    const options = String(fd.get('options') || '').split('\n').map(s => s.trim()).filter(Boolean);
    if (options.length < 2) {
      showToast('Vui lòng nhập ít nhất 2 phương án bình chọn', 'crimson');
      return;
    }
    Storage.addPoll(classId, {
      title: String(fd.get('title') || ''),
      description: String(fd.get('description') || ''),
      deadline: String(fd.get('deadline') || offsetDateISO(5)),
      options
    }, state.currentUser?.fullName || 'Lớp trưởng');
    wrap.remove();
    showToast('Đã phát hành khảo sát lên Student Portal!', 'success');
    renderApp();
  };
}
