/**
 * ULIS Class Monitor Hub - Version 3.0 Institutional Admin Portal Views
 * Completed Modules: Menu 1 (Dashboard), Menu 2 (Request Center),
 * Menu 3 (Routing & Escalation), Menu 4 (Official Announcements),
 * Menu 5 (Class & Student Monitoring).
 * Strict Helvetica + Zero-Yellow Palette (Navy, Royal Blue, Sky, Indigo, Emerald, Crimson, Slate).
 */

import {
  ADMIN_UNITS,
  ADMIN_UNIT_MAP,
  ADMIN_SIDEBAR_ITEMS,
  REQUEST_STATUSES,
  REQUEST_STATUS_MAP,
  REQUEST_PRIORITIES,
  REQUEST_PRIORITY_MAP,
  REQUEST_CATEGORIES,
  REQUEST_CATEGORY_MAP,
  getAdminUnitForUser,
  routeRequestByRule
} from './v3Data.js';
import { escHtml } from './p0Views.js';
import { offsetDateISO } from './p0Data.js';

function safeUrl(url) {
  const t = String(url || '').trim();
  return /^https?:\/\//i.test(t) ? t : '';
}

function formatViDate(iso) {
  if (!iso) return '—';
  const p = String(iso).slice(0, 10).split('-');
  return p.length === 3 ? `${p[2]}/${p[1]}/${p[0]}` : escHtml(iso);
}

function formatViDateTime(iso) {
  if (!iso) return '—';
  const d = new Date(iso);
  if (isNaN(d.getTime())) return '—';
  return `${String(d.getHours()).padStart(2, '0')}:${String(d.getMinutes()).padStart(2, '0')} · ${String(d.getDate()).padStart(2, '0')}/${String(d.getMonth() + 1).padStart(2, '0')}/${d.getFullYear()}`;
}

function toDatetimeLocalValue(iso) {
  if (!iso) return '';
  const d = new Date(iso);
  if (isNaN(d.getTime())) return '';
  const pad = (n) => String(n).padStart(2, '0');
  return `${d.getFullYear()}-${pad(d.getMonth() + 1)}-${pad(d.getDate())}T${pad(d.getHours())}:${pad(d.getMinutes())}`;
}

function getSlaBadge(Storage, req) {
  if (req.status === 'resolved') {
    return `<span class="px-2 py-0.5 text-[10px] font-bold rounded bg-emerald-50 text-emerald-700 border border-emerald-200 inline-flex items-center gap-1"><i class="fa-solid fa-circle-check"></i> Đúng hạn</span>`;
  }
  const diffHours = Math.round((new Date(req.slaDeadline).getTime() - Date.now()) / 3600000);
  if (Storage.isRequestOverdue(req)) {
    return `<span class="px-2 py-0.5 text-[10px] font-bold rounded bg-red-600 text-white inline-flex items-center gap-1"><i class="fa-solid fa-triangle-exclamation"></i> Quá hạn ${Math.abs(diffHours)}h</span>`;
  }
  if (Storage.isRequestDueSoon(req)) {
    return `<span class="px-2 py-0.5 text-[10px] font-bold rounded bg-red-50 text-red-700 border border-red-300 inline-flex items-center gap-1"><i class="fa-solid fa-clock"></i> Còn ${Math.max(0, diffHours)}h</span>`;
  }
  return `<span class="px-2 py-0.5 text-[10px] font-semibold rounded bg-slate-100 text-slate-600 border border-slate-200 inline-flex items-center gap-1"><i class="fa-regular fa-clock"></i> Còn ${diffHours}h</span>`;
}

function getScopedRequests(Storage, unit, scopeMode = 'unit') {
  const all = Storage.getInstitutionalRequests();
  if (!unit || unit.isSuperAdmin || scopeMode === 'all') return all;
  if (unit.id === 'cvht' && Array.isArray(unit.classScope)) {
    return all.filter(r => r.assignedUnitId === 'cvht' || unit.classScope.includes(r.classId));
  }
  if (unit.id === 'khoa_anh') {
    return all.filter(r => r.assignedUnitId === 'khoa_anh' || r.faculty === 'Khoa NN&VH Anh');
  }
  return all.filter(r => r.assignedUnitId === unit.id);
}

function getScopedClasses(Storage, unit) {
  const all = Storage.getManagedClassesOverview();
  if (!unit || unit.isSuperAdmin) return all;
  if (unit.id === 'cvht' && Array.isArray(unit.classScope)) {
    return all.filter(c => unit.classScope.includes(c.classId));
  }
  if (unit.id === 'khoa_anh') {
    return all.filter(c => c.faculty === 'Khoa NN&VH Anh');
  }
  return all;
}

function renderUnitBanner(unit, subtitle, rightHtml = '') {
  return `
    <div class="bg-[#003B71] rounded-2xl p-5 text-white shadow-md flex flex-col lg:flex-row lg:items-center justify-between gap-4">
      <div class="space-y-1.5">
        <div class="inline-flex items-center gap-2 px-2.5 py-1 rounded-md bg-white/15 border border-white/25 text-blue-100 text-[11px] font-bold uppercase tracking-wider">
          <i class="${unit.icon}"></i>
          <span>${escHtml(unit.shortName)} · ${escHtml(unit.scopeLabel)}</span>
        </div>
        <h1 class="text-xl sm:text-2xl font-bold tracking-tight">${escHtml(subtitle)}</h1>
        <p class="text-xs text-blue-100 max-w-2xl">${escHtml(unit.description)}</p>
      </div>
      ${rightHtml ? `<div class="shrink-0 flex flex-wrap items-center gap-2">${rightHtml}</div>` : ''}
    </div>
  `;
}

// -------------------------------------------------------------
// MENU 1: INSTITUTIONAL DASHBOARD
// -------------------------------------------------------------
export function renderAdminDashboardV3(ctx) {
  const { Storage, state } = ctx;
  const unit = getAdminUnitForUser(state.currentUser) || ADMIN_UNIT_MAP.super_admin;
  const scopeMode = unit.isSuperAdmin ? 'all' : (state.v3ScopeMode || 'unit');
  const requests = getScopedRequests(Storage, unit, scopeMode);
  const allRequests = Storage.getInstitutionalRequests();
  const classes = getScopedClasses(Storage, unit);
  const totalStudents = classes.reduce((s, c) => s + c.studentCount, 0);

  const pendingCount = requests.filter(r => r.status === 'pending').length;
  const activeCount = requests.filter(r => r.status === 'received' || r.status === 'in_progress').length;
  const resolvedCount = requests.filter(r => r.status === 'resolved').length;
  const urgentCount = requests.filter(r => r.status !== 'resolved' && (Storage.isRequestOverdue(r) || r.priority === 'high' || r.escalated)).length;
  const overdueCount = requests.filter(r => Storage.isRequestOverdue(r)).length;
  const highRiskClasses = classes.filter(c => c.riskLevel === 'high');

  // Issue category breakdown
  const catStats = REQUEST_CATEGORIES.map((c, idx) => {
    const count = allRequests.filter(r => r.categoryId === c.id).length;
    const colors = ['#059669', '#0284C7', '#1D4ED8', '#4F46E5', '#003B71', '#0369A1'];
    return { ...c, count, color: colors[idx % colors.length] };
  }).sort((a, b) => b.count - a.count);
  const maxCat = Math.max(1, ...catStats.map(c => c.count));

  // Breakdown by unit
  const unitStats = ADMIN_UNITS.filter(u => !u.isSuperAdmin).map(u => {
    const uReqs = allRequests.filter(r => r.assignedUnitId === u.id);
    return {
      ...u,
      total: uReqs.length,
      open: uReqs.filter(r => r.status !== 'resolved').length,
      overdue: uReqs.filter(r => Storage.isRequestOverdue(r)).length
    };
  });
  const maxUnit = Math.max(1, ...unitStats.map(u => u.total));

  // Breakdown by Faculty
  const facultyMap = {};
  classes.forEach(c => {
    if (!facultyMap[c.faculty]) facultyMap[c.faculty] = { students: 0, classes: 0, openReqs: 0 };
    facultyMap[c.faculty].students += c.studentCount;
    facultyMap[c.faculty].classes += 1;
    facultyMap[c.faculty].openReqs += c.openRequests;
  });
  const facultyRows = Object.entries(facultyMap).sort((a, b) => b[1].students - a[1].students);

  // Urgent / Escalated list
  const priorityQueue = [...requests]
    .filter(r => r.status !== 'resolved')
    .sort((a, b) => {
      const score = (x) => (Storage.isRequestOverdue(x) ? 10 : 0) + (x.escalated ? 6 : 0) + (x.priority === 'high' ? 3 : 0);
      return score(b) - score(a);
    })
    .slice(0, 5);

  return `
    <div class="max-w-7xl mx-auto space-y-5">
      ${renderUnitBanner(
        unit,
        'Bảng điều khiển quản trị nhà trường',
        `
          <button type="button" onclick="window.v3GoView('admin_requests')" class="px-3.5 py-2 bg-white text-[#003B71] hover:bg-blue-50 text-xs font-bold rounded-lg shadow-xs inline-flex items-center gap-1.5 cursor-pointer">
            <i class="fa-solid fa-inbox"></i> Xử lý yêu cầu (${pendingCount})
          </button>
          <button type="button" onclick="window.v3OpenAnnouncementModal()" class="px-3.5 py-2 bg-[#0284C7] hover:bg-sky-600 text-white text-xs font-bold rounded-lg border border-sky-400/50 inline-flex items-center gap-1.5 cursor-pointer">
            <i class="fa-solid fa-bullhorn"></i> Phát hành thông báo
          </button>
        `
      )}

      <!-- KPI Summary Cards -->
      <div class="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-4">
        <div class="bg-white rounded-xl border border-slate-200 p-4 shadow-xs">
          <div class="flex items-start justify-between">
            <div class="text-xs font-bold text-slate-500 uppercase tracking-wider">Quy mô quản lý</div>
            <span class="w-9 h-9 rounded-lg bg-blue-50 text-[#003B71] flex items-center justify-center"><i class="fa-solid fa-school"></i></span>
          </div>
          <div class="text-2xl font-black text-slate-900 mt-2 font-mono-num">${totalStudents} <span class="text-sm font-semibold text-slate-500">SV</span></div>
          <div class="text-xs text-slate-600 mt-1">${classes.length} lớp học · ${highRiskClasses.length > 0 ? `<span class="text-red-700 font-bold">${highRiskClasses.length} lớp cảnh báo đỏ</span>` : '<span class="text-emerald-700 font-semibold">Ổn định</span>'}</div>
        </div>

        <div onclick="window.v3FilterRequestsAndGo('pending')" class="bg-white rounded-xl border border-slate-200 hover:border-[#1D4ED8] p-4 shadow-xs cursor-pointer transition-colors">
          <div class="flex items-start justify-between">
            <div class="text-xs font-bold text-slate-500 uppercase tracking-wider">Yêu cầu chờ xử lý</div>
            <span class="w-9 h-9 rounded-lg bg-slate-100 text-slate-700 flex items-center justify-center"><i class="fa-solid fa-hourglass-start"></i></span>
          </div>
          <div class="text-2xl font-black text-slate-900 mt-2 font-mono-num">${pendingCount}</div>
          <div class="text-xs text-slate-500 mt-1">Chưa phân công tiếp nhận từ đầu mối</div>
        </div>

        <div onclick="window.v3FilterRequestsAndGo('in_progress')" class="bg-white rounded-xl border border-slate-200 hover:border-[#4F46E5] p-4 shadow-xs cursor-pointer transition-colors">
          <div class="flex items-start justify-between">
            <div class="text-xs font-bold text-slate-500 uppercase tracking-wider">Đang xử lý / Hoàn thành</div>
            <span class="w-9 h-9 rounded-lg bg-indigo-50 text-[#4F46E5] flex items-center justify-center"><i class="fa-solid fa-list-check"></i></span>
          </div>
          <div class="text-2xl font-black text-slate-900 mt-2 font-mono-num">${activeCount} <span class="text-sm font-semibold text-emerald-700">/ ${resolvedCount} xong</span></div>
          <div class="w-full h-1.5 bg-slate-100 rounded-full mt-2 overflow-hidden">
            <div class="h-full bg-[#059669] rounded-full" style="width:${requests.length > 0 ? Math.round((resolvedCount / requests.length) * 100) : 0}%"></div>
          </div>
        </div>

        <div onclick="window.v3GoView('admin_routing')" class="bg-white rounded-xl border border-red-200 hover:border-red-400 p-4 shadow-xs cursor-pointer transition-colors">
          <div class="flex items-start justify-between">
            <div class="text-xs font-bold text-red-700 uppercase tracking-wider">Quá hạn / Ưu tiên cao</div>
            <span class="w-9 h-9 rounded-lg bg-red-50 text-red-600 flex items-center justify-center"><i class="fa-solid fa-triangle-exclamation"></i></span>
          </div>
          <div class="text-2xl font-black text-red-700 mt-2 font-mono-num">${urgentCount}</div>
          <div class="text-xs text-red-600 mt-1 font-medium">${overdueCount} yêu cầu đã vượt hạn SLA</div>
        </div>
      </div>

      <!-- Charts Two-Column Row -->
      <div class="grid grid-cols-1 lg:grid-cols-12 gap-5">
        <div class="lg:col-span-6 bg-white rounded-xl border border-slate-200 p-5 shadow-xs space-y-4">
          <div class="flex items-center justify-between">
            <div>
              <h2 class="text-sm font-bold text-slate-900">Các vấn đề phát sinh phổ biến</h2>
              <p class="text-xs text-slate-500">Tổng hợp toàn trường theo lĩnh vực yêu cầu</p>
            </div>
            <span class="text-[11px] font-bold text-[#003B71] bg-blue-50 border border-blue-200 px-2 py-0.5 rounded font-mono-num">${allRequests.length} hồ sơ</span>
          </div>
          <div class="space-y-3">
            ${catStats.map(c => `
              <div class="space-y-1">
                <div class="flex items-center justify-between text-xs">
                  <span class="font-semibold text-slate-700 truncate">${escHtml(c.label)}</span>
                  <span class="font-bold font-mono-num text-slate-900">${c.count}</span>
                </div>
                <div class="h-2.5 bg-slate-100 rounded-full overflow-hidden">
                  <div class="h-full rounded-full transition-all" style="width:${Math.round((c.count / maxCat) * 100)}%; background-color:${c.color};"></div>
                </div>
              </div>
            `).join('')}
          </div>
        </div>

        <div class="lg:col-span-6 bg-white rounded-xl border border-slate-200 p-5 shadow-xs space-y-4">
          <div class="flex items-center justify-between">
            <div>
              <h2 class="text-sm font-bold text-slate-900">Phân bổ yêu cầu theo Đơn vị phụ trách</h2>
              <p class="text-xs text-slate-500">So sánh tổng lượng hồ sơ, đang mở & quá hạn SLA</p>
            </div>
          </div>
          <div class="space-y-3">
            ${unitStats.map(u => `
              <div class="space-y-1">
                <div class="flex items-center justify-between text-xs gap-2">
                  <span class="font-semibold text-slate-700 truncate flex items-center gap-1.5">
                    <span class="w-2 h-2 rounded-full" style="background-color:${u.accentColor};"></span>
                    ${escHtml(u.shortName)}
                  </span>
                  <div class="flex items-center gap-1.5 shrink-0 font-mono-num text-[11px]">
                    <span class="text-slate-600">${u.open} mở / ${u.total}</span>
                    ${u.overdue > 0 ? `<span class="px-1.5 py-0.5 rounded bg-red-100 text-red-700 font-bold text-[10px]">${u.overdue} trễ</span>` : ''}
                  </div>
                </div>
                <div class="h-2.5 bg-slate-100 rounded-full overflow-hidden">
                  <div class="h-full rounded-full transition-all" style="width:${Math.round((u.total / maxUnit) * 100)}%; background-color:${u.accentColor};"></div>
                </div>
              </div>
            `).join('')}
          </div>
        </div>
      </div>

      <!-- Bottom Row: Urgent Queue + Faculty Breakdown -->
      <div class="grid grid-cols-1 lg:grid-cols-12 gap-5">
        <div class="lg:col-span-7 bg-white rounded-xl border border-slate-200 shadow-xs overflow-hidden">
          <div class="px-5 py-3.5 border-b border-slate-100 flex items-center justify-between">
            <h2 class="text-sm font-bold text-slate-900">Hồ sơ cần ưu tiên xử lý ngay</h2>
            <button type="button" onclick="window.v3GoView('admin_requests')" class="text-xs font-bold text-[#1D4ED8] hover:underline cursor-pointer">Xem tất cả →</button>
          </div>
          <div class="divide-y divide-slate-100">
            ${priorityQueue.length === 0 ? `
              <div class="p-8 text-center text-xs text-slate-500">Không có hồ sơ tồn đọng trong phạm vi phụ trách.</div>
            ` : priorityQueue.map(r => {
              const targetUnit = ADMIN_UNIT_MAP[r.assignedUnitId];
              return `
                <div onclick="window.v3OpenRequestDetail('${r.id}')" class="p-4 hover:bg-slate-50 transition-colors cursor-pointer space-y-1.5">
                  <div class="flex flex-wrap items-center justify-between gap-2">
                    <div class="flex flex-wrap items-center gap-1.5">
                      <span class="font-mono-num text-[11px] font-bold text-[#003B71]">${escHtml(r.code)}</span>
                      <span class="px-1.5 py-0.5 text-[10px] font-bold rounded border ${targetUnit?.softBadgeClass || 'bg-slate-100 text-slate-700'}">${escHtml(targetUnit?.shortName || r.assignedUnitId)}</span>
                      ${r.escalated ? `<span class="px-1.5 py-0.5 text-[10px] font-bold rounded bg-red-600 text-white">Đã Escalate</span>` : ''}
                    </div>
                    ${getSlaBadge(Storage, r)}
                  </div>
                  <div class="text-xs font-bold text-slate-900">${escHtml(r.title)}</div>
                  <div class="text-[11px] text-slate-500">${escHtml(r.senderName)} · Lớp ${escHtml(r.classId)} · ${escHtml(r.faculty)}</div>
                </div>
              `;
            }).join('')}
          </div>
        </div>

        <div class="lg:col-span-5 bg-white rounded-xl border border-slate-200 shadow-xs overflow-hidden">
          <div class="px-5 py-3.5 border-b border-slate-100 flex items-center justify-between">
            <h2 class="text-sm font-bold text-slate-900">Thống kê theo Khoa / Khối lớp</h2>
            <button type="button" onclick="window.v3GoView('admin_monitoring')" class="text-xs font-bold text-[#1D4ED8] hover:underline cursor-pointer">Chi tiết →</button>
          </div>
          <div class="divide-y divide-slate-100">
            ${facultyRows.map(([fac, data]) => `
              <div class="px-5 py-3 flex items-center justify-between gap-3">
                <div class="min-w-0">
                  <div class="text-xs font-bold text-slate-900 truncate">${escHtml(fac)}</div>
                  <div class="text-[11px] text-slate-500 font-mono-num">${data.classes} lớp · ${data.students} sinh viên</div>
                </div>
                <span class="px-2 py-0.5 text-[10px] font-bold rounded border shrink-0 font-mono-num ${data.openReqs >= 2 ? 'bg-red-50 text-red-700 border-red-200' : 'bg-blue-50 text-[#003B71] border-blue-200'}">
                  ${data.openReqs} đang mở
                </span>
              </div>
            `).join('')}
          </div>
        </div>
      </div>
    </div>
  `;
}

// -------------------------------------------------------------
// MENU 2: REQUEST CENTER (Two-way with Student Portal)
// -------------------------------------------------------------
export function renderAdminRequestsV3(ctx) {
  const { Storage, state } = ctx;
  const unit = getAdminUnitForUser(state.currentUser) || ADMIN_UNIT_MAP.super_admin;
  const scopeMode = unit.isSuperAdmin ? 'all' : (state.v3ScopeMode || 'unit');
  const statusFilter = state.v3ReqStatus || 'all';
  const priorityFilter = state.v3ReqPriority || 'all';
  const catFilter = state.v3ReqCat || 'all';
  const search = (state.v3ReqSearch || '').trim().toLowerCase();

  let list = getScopedRequests(Storage, unit, scopeMode);
  if (statusFilter !== 'all') list = list.filter(r => r.status === statusFilter);
  if (priorityFilter !== 'all') list = list.filter(r => r.priority === priorityFilter);
  if (catFilter !== 'all') list = list.filter(r => r.categoryId === catFilter);
  if (search) {
    list = list.filter(r =>
      `${r.code} ${r.title} ${r.senderName} ${r.classId} ${r.description}`.toLowerCase().includes(search)
    );
  }

  const allScoped = getScopedRequests(Storage, unit, scopeMode);
  const activeReq = allScoped.find(r => r.id === state.v3ActiveReqId) || list[0] || null;

  return `
    <div class="max-w-7xl mx-auto space-y-5">
      ${renderUnitBanner(
        unit,
        'Trung tâm tiếp nhận yêu cầu sinh viên',
        `
          ${!unit.isSuperAdmin ? `
            <div class="inline-flex bg-blue-950/70 p-0.5 rounded-lg border border-blue-700 text-[11px] font-bold">
              <button type="button" onclick="window.v3SetScopeMode('unit')" class="px-2.5 py-1 rounded-md cursor-pointer ${scopeMode === 'unit' ? 'bg-white text-[#003B71]' : 'text-blue-200'}">Đơn vị của tôi</button>
              <button type="button" onclick="window.v3SetScopeMode('all')" class="px-2.5 py-1 rounded-md cursor-pointer ${scopeMode === 'all' ? 'bg-white text-[#003B71]' : 'text-blue-200'}">Toàn trường</button>
            </div>
          ` : ''}
          <span class="px-2.5 py-1.5 rounded-lg bg-emerald-600/90 text-white text-[11px] font-bold inline-flex items-center gap-1.5">
            <i class="fa-solid fa-rotate"></i> Đồng bộ 2 chiều SV
          </span>
        `
      )}

      <!-- Filter Bar -->
      <div class="bg-white rounded-xl border border-slate-200 p-3.5 shadow-xs flex flex-wrap items-center gap-2.5 text-xs">
        <div class="relative flex-1 min-w-[210px]">
          <i class="fa-solid fa-magnifying-glass text-slate-400 absolute left-3 top-2.5"></i>
          <input type="text" value="${escHtml(state.v3ReqSearch || '')}" oninput="window.v3SetReqSearch(this.value)" placeholder="Tìm mã REQ-2026-..., tiêu đề, tên SV, lớp..." class="w-full pl-8 pr-3 py-2 border border-slate-300 rounded-lg focus:outline-none focus:border-[#1D4ED8]">
        </div>
        <select onchange="window.v3SetReqFilter('v3ReqStatus', this.value)" class="px-3 py-2 border border-slate-300 rounded-lg bg-white font-semibold cursor-pointer">
          <option value="all" ${statusFilter === 'all' ? 'selected' : ''}>Tất cả trạng thái</option>
          ${REQUEST_STATUSES.map(s => `<option value="${s.id}" ${statusFilter === s.id ? 'selected' : ''}>${escHtml(s.label)}</option>`).join('')}
        </select>
        <select onchange="window.v3SetReqFilter('v3ReqPriority', this.value)" class="px-3 py-2 border border-slate-300 rounded-lg bg-white font-semibold cursor-pointer">
          <option value="all" ${priorityFilter === 'all' ? 'selected' : ''}>Mọi mức ưu tiên</option>
          ${REQUEST_PRIORITIES.map(p => `<option value="${p.id}" ${priorityFilter === p.id ? 'selected' : ''}>${escHtml(p.label)}</option>`).join('')}
        </select>
        <select onchange="window.v3SetReqFilter('v3ReqCat', this.value)" class="px-3 py-2 border border-slate-300 rounded-lg bg-white font-semibold cursor-pointer">
          <option value="all" ${catFilter === 'all' ? 'selected' : ''}>Mọi lĩnh vực</option>
          ${REQUEST_CATEGORIES.map(c => `<option value="${c.id}" ${catFilter === c.id ? 'selected' : ''}>${escHtml(c.label)}</option>`).join('')}
        </select>
      </div>

      <!-- Two-Pane Ticket Inbox -->
      <div class="grid grid-cols-1 lg:grid-cols-12 gap-5 items-start">
        <!-- Left Ticket List -->
        <div class="lg:col-span-5 bg-white rounded-xl border border-slate-200 shadow-xs overflow-hidden max-h-[680px] flex flex-col">
          <div class="px-4 py-3 border-b border-slate-100 flex items-center justify-between bg-slate-50">
            <span class="text-xs font-bold text-slate-800">Danh sách yêu cầu (${list.length})</span>
            <span class="text-[11px] text-slate-500">Mới nhất ở trên</span>
          </div>
          <div class="divide-y divide-slate-100 overflow-y-auto flex-1">
            ${list.length === 0 ? `
              <div class="p-8 text-center text-xs text-slate-500">Không có yêu cầu nào khớp bộ lọc.</div>
            ` : list.map(r => {
              const sm = REQUEST_STATUS_MAP[r.status] || REQUEST_STATUS_MAP.pending;
              const pm = REQUEST_PRIORITY_MAP[r.priority] || REQUEST_PRIORITY_MAP.medium;
              const isSelected = activeReq && activeReq.id === r.id;
              return `
                <button type="button" onclick="window.v3SelectRequest('${r.id}')" class="w-full text-left p-3.5 transition-colors cursor-pointer space-y-1.5 ${isSelected ? 'bg-blue-50/80 border-l-4 border-[#003B71]' : 'hover:bg-slate-50 border-l-4 border-transparent'}">
                  <div class="flex flex-wrap items-center justify-between gap-1.5">
                    <span class="font-mono-num text-[11px] font-bold text-[#003B71]">${escHtml(r.code)}</span>
                    <div class="flex items-center gap-1">
                      ${r.escalated ? `<span class="px-1.5 py-0.5 text-[9px] font-bold rounded bg-red-600 text-white">Escalate</span>` : ''}
                      <span class="px-1.5 py-0.5 text-[10px] font-bold rounded border ${sm.badgeClass}">${escHtml(sm.label)}</span>
                    </div>
                  </div>
                  <div class="text-xs font-bold text-slate-900 line-clamp-2">${escHtml(r.title)}</div>
                  <div class="flex flex-wrap items-center justify-between gap-2 text-[11px] text-slate-500">
                    <span class="truncate">${escHtml(r.senderName)} · ${escHtml(r.classId)}</span>
                    <span class="px-1.5 py-0.5 text-[10px] font-semibold rounded border ${pm.badgeClass}">${escHtml(pm.label)}</span>
                  </div>
                  <div class="flex items-center justify-between pt-0.5">
                    <span class="text-[10px] text-slate-400 font-mono-num">${formatViDateTime(r.createdAt)}</span>
                    ${getSlaBadge(Storage, r)}
                  </div>
                </button>
              `;
            }).join('')}
          </div>
        </div>

        <!-- Right Ticket Detail, Live Chat & Timeline -->
        <div class="lg:col-span-7 bg-white rounded-xl border border-slate-200 shadow-xs overflow-hidden">
          ${!activeReq ? `
            <div class="p-12 text-center text-xs text-slate-500">Chọn một yêu cầu ở cột bên trái để xem chi tiết và trao đổi trực tiếp.</div>
          ` : (() => {
            const targetUnit = ADMIN_UNIT_MAP[activeReq.assignedUnitId];
            const cat = REQUEST_CATEGORY_MAP[activeReq.categoryId];
            const attachUrl = safeUrl(activeReq.attachmentUrl);
            return `
              <div class="p-5 border-b border-slate-100 space-y-3 bg-slate-50/70">
                <div class="flex flex-wrap items-center justify-between gap-2">
                  <div class="flex flex-wrap items-center gap-1.5">
                    <span class="font-mono-num text-xs font-black text-white bg-[#003B71] px-2.5 py-1 rounded-md">${escHtml(activeReq.code)}</span>
                    <span class="px-2 py-0.5 text-[10px] font-bold rounded border ${targetUnit?.softBadgeClass || 'bg-slate-100 text-slate-700'}">${escHtml(targetUnit?.shortName || activeReq.assignedUnitId)}</span>
                    ${activeReq.escalated ? `<span class="px-2 py-0.5 text-[10px] font-bold rounded bg-red-600 text-white"><i class="fa-solid fa-bolt mr-1"></i>Đã chuyển cấp</span>` : ''}
                  </div>
                  ${getSlaBadge(Storage, activeReq)}
                </div>
                <h2 class="text-base font-bold text-slate-900 leading-snug">${escHtml(activeReq.title)}</h2>
                <div class="text-xs text-slate-600 leading-relaxed bg-white border border-slate-200 rounded-lg p-3">${escHtml(activeReq.description)}</div>
                <div class="flex flex-wrap items-center gap-x-4 gap-y-1 text-[11px] text-slate-600">
                  <span><strong>Người gửi:</strong> ${escHtml(activeReq.senderName)} (${escHtml(activeReq.senderRole)}${activeReq.senderId ? ` · ${escHtml(activeReq.senderId)}` : ''})</span>
                  <span><strong>Lớp:</strong> ${escHtml(activeReq.classId)} · ${escHtml(activeReq.faculty)}</span>
                  <span><strong>Lĩnh vực:</strong> ${escHtml(cat?.label || 'Khác')}</span>
                </div>
                ${(activeReq.attachmentName || attachUrl) ? `
                  <div class="flex items-center justify-between gap-2 bg-blue-50/70 border border-blue-200 rounded-lg px-3 py-2 text-xs">
                    <span class="font-semibold text-[#003B71] truncate"><i class="fa-solid fa-paperclip mr-1.5"></i>Minh chứng: ${escHtml(activeReq.attachmentName || 'Tệp đính kèm')}</span>
                    ${attachUrl ? `<a href="${escHtml(attachUrl)}" target="_blank" rel="noopener noreferrer" class="font-bold text-[#1D4ED8] hover:underline shrink-0">Mở tài liệu →</a>` : `<span class="text-[11px] text-slate-500">Đã lưu cục bộ</span>`}
                  </div>
                ` : ''}

                <!-- Workflow Actions -->
                <div class="flex flex-wrap items-center justify-between gap-2 pt-2 border-t border-slate-200">
                  <div class="flex flex-wrap gap-1.5">
                    ${REQUEST_STATUSES.map(st => `
                      <button type="button" onclick="window.v3UpdateReqStatus('${activeReq.id}', '${st.id}')" class="px-2.5 py-1.5 text-[11px] font-bold rounded-lg border cursor-pointer transition-all ${activeReq.status === st.id ? 'bg-[#003B71] text-white border-[#003B71]' : 'bg-white text-slate-700 border-slate-300 hover:bg-slate-100'}">
                        ${escHtml(st.label)}
                      </button>
                    `).join('')}
                  </div>
                  <div class="flex items-center gap-1.5">
                    <button type="button" onclick="window.v3OpenForwardModal('${activeReq.id}')" class="px-2.5 py-1.5 text-[11px] font-bold rounded-lg bg-white border border-[#1D4ED8] text-[#1D4ED8] hover:bg-blue-50 cursor-pointer">
                      <i class="fa-solid fa-share mr-1"></i>Chuyển tiếp
                    </button>
                    <button type="button" onclick="window.v3EscalateRequest('${activeReq.id}')" class="px-2.5 py-1.5 text-[11px] font-bold rounded-lg bg-red-600 hover:bg-red-700 text-white cursor-pointer">
                      <i class="fa-solid fa-arrow-up-right-dots mr-1"></i>Escalate
                    </button>
                  </div>
                </div>
              </div>

              <!-- Live Chat Thread -->
              <div class="p-5 space-y-3 border-b border-slate-100">
                <div class="text-xs font-bold text-slate-800 uppercase tracking-wider flex items-center justify-between">
                  <span><i class="fa-solid fa-comments text-[#1D4ED8] mr-1.5"></i>Trao đổi trực tiếp (${(activeReq.messages || []).length})</span>
                  <span class="text-[10px] font-normal normal-case text-emerald-700">Phản hồi đồng bộ về cổng Sinh viên</span>
                </div>
                <div class="space-y-2.5 max-h-60 overflow-y-auto pr-1">
                  ${(activeReq.messages || []).length === 0 ? `
                    <div class="text-xs text-slate-400 italic py-3">Chưa có tin nhắn trao đổi. Hãy gửi phản hồi đầu tiên cho người gửi.</div>
                  ` : (activeReq.messages || []).map(m => `
                    <div class="flex ${m.isStaff ? 'justify-end' : 'justify-start'}">
                      <div class="max-w-[85%] rounded-xl px-3.5 py-2.5 text-xs ${m.isStaff ? 'bg-[#003B71] text-white' : 'bg-slate-100 text-slate-800 border border-slate-200'}">
                        <div class="text-[10px] font-bold mb-1 ${m.isStaff ? 'text-blue-200' : 'text-slate-500'}">${escHtml(m.senderName)} · ${escHtml(m.senderRole)} · ${formatViDateTime(m.at)}</div>
                        <div class="leading-relaxed whitespace-pre-line">${escHtml(m.text)}</div>
                      </div>
                    </div>
                  `).join('')}
                </div>
                <form onsubmit="window.v3SendReqMessage(event, '${activeReq.id}')" class="flex gap-2 pt-1">
                  <input name="replyText" required placeholder="Nhập phản hồi chính thức gửi tới người gửi..." class="flex-1 px-3 py-2 text-xs border border-slate-300 rounded-lg focus:outline-none focus:border-[#1D4ED8]">
                  <button type="submit" class="px-4 py-2 bg-[#003B71] hover:bg-blue-900 text-white text-xs font-bold rounded-lg shrink-0 cursor-pointer">
                    <i class="fa-solid fa-paper-plane mr-1"></i>Gửi
                  </button>
                </form>
              </div>

              <!-- Processing Timeline Log -->
              <div class="p-5 space-y-2.5 bg-slate-50/50">
                <div class="text-xs font-bold text-slate-800 uppercase tracking-wider">
                  <i class="fa-solid fa-timeline text-[#4F46E5] mr-1.5"></i>Lịch sử xử lý (${(activeReq.timeline || []).length})
                </div>
                <div class="space-y-2">
                  ${[...(activeReq.timeline || [])].reverse().map(tl => `
                    <div class="flex items-start gap-2.5 text-xs">
                      <span class="w-2 h-2 rounded-full bg-[#1D4ED8] mt-1.5 shrink-0"></span>
                      <div class="min-w-0">
                        <div class="text-slate-800 font-medium">${escHtml(tl.action)}</div>
                        <div class="text-[10px] text-slate-500">${escHtml(tl.actor)} · ${formatViDateTime(tl.at)}</div>
                      </div>
                    </div>
                  `).join('')}
                </div>
              </div>
            `;
          })()}
        </div>
      </div>
    </div>
  `;
}

// -------------------------------------------------------------
// MENU 3: SMART ROUTING & ESCALATION
// -------------------------------------------------------------
export function renderAdminRoutingV3(ctx) {
  const { Storage, state } = ctx;
  const unit = getAdminUnitForUser(state.currentUser) || ADMIN_UNIT_MAP.super_admin;
  const rules = Storage.getRoutingRules();
  const requests = Storage.getInstitutionalRequests().filter(r => r.status !== 'resolved');
  const overdue = requests.filter(r => Storage.isRequestOverdue(r));
  const dueSoon = requests.filter(r => Storage.isRequestDueSoon(r));
  const escalated = requests.filter(r => r.escalated);

  const testResult = state.v3RouteTestText
    ? routeRequestByRule({ title: state.v3RouteTestText, categoryId: state.v3RouteTestCat || '' }, rules)
    : null;
  const testUnit = testResult ? ADMIN_UNIT_MAP[testResult.unitId] : null;

  return `
    <div class="max-w-7xl mx-auto space-y-5">
      ${renderUnitBanner(
        unit,
        'Phân luồng tự động & chuyển cấp xử lý (SLA)',
        `
          <span class="px-3 py-1.5 rounded-lg bg-red-600 text-white text-xs font-bold font-mono-num">${overdue.length} Quá hạn</span>
          <span class="px-3 py-1.5 rounded-lg bg-white/15 border border-white/30 text-white text-xs font-bold font-mono-num">${escalated.length} Escalated</span>
        `
      )}

      <!-- Interactive Rule Tester + Rules Table -->
      <div class="grid grid-cols-1 lg:grid-cols-12 gap-5">
        <div class="lg:col-span-5 bg-white rounded-xl border border-slate-200 p-5 shadow-xs space-y-3">
          <h2 class="text-sm font-bold text-slate-900">Kiểm thử bộ máy phân luồng tự động</h2>
          <p class="text-xs text-slate-500">Nhập thử nội dung yêu cầu của sinh viên để xem đơn vị tiếp nhận tự động và SLA đề xuất.</p>
          <form onsubmit="window.v3TestRouting(event)" class="space-y-2.5 text-xs">
            <input name="sampleText" value="${escHtml(state.v3RouteTestText || '')}" placeholder="VD: Em đã đóng học phí nhưng chưa cập nhật biên lai..." class="w-full px-3 py-2 border border-slate-300 rounded-lg focus:outline-none focus:border-[#1D4ED8]">
            <select name="sampleCat" class="w-full px-3 py-2 border border-slate-300 rounded-lg bg-white">
              <option value="">Tự nhận diện theo từ khóa</option>
              ${REQUEST_CATEGORIES.map(c => `<option value="${c.id}" ${state.v3RouteTestCat === c.id ? 'selected' : ''}>${escHtml(c.label)}</option>`).join('')}
            </select>
            <button type="submit" class="w-full py-2 bg-[#003B71] hover:bg-blue-900 text-white font-bold rounded-lg cursor-pointer">
              <i class="fa-solid fa-route mr-1.5"></i>Chạy phân luồng thử
            </button>
          </form>
          ${testResult ? `
            <div class="p-3.5 rounded-xl bg-blue-50 border border-blue-200 space-y-1.5 text-xs">
              <div class="text-[10px] font-bold uppercase tracking-wider text-blue-700">Kết quả phân luồng</div>
              <div class="text-sm font-bold text-[#003B71] flex items-center gap-2">
                <i class="${testUnit?.icon || 'fa-solid fa-building'}"></i>
                ${escHtml(testUnit?.label || testResult.unitId)}
              </div>
              <div class="text-slate-700">${escHtml(testResult.reason)}</div>
              <div class="text-[11px] font-bold text-indigo-700 font-mono-num">Hạn xử lý SLA mặc định: ${testResult.slaHours} giờ</div>
            </div>
          ` : ''}
        </div>

        <div class="lg:col-span-7 bg-white rounded-xl border border-slate-200 shadow-xs overflow-hidden">
          <div class="px-5 py-3.5 border-b border-slate-100 flex items-center justify-between">
            <h2 class="text-sm font-bold text-slate-900">Quy tắc phân luồng đang hoạt động (${rules.length})</h2>
          </div>
          <div class="divide-y divide-slate-100">
            ${rules.map(r => {
              const u = ADMIN_UNIT_MAP[r.targetUnitId];
              return `
                <div class="px-5 py-3 flex flex-col sm:flex-row sm:items-center justify-between gap-2 text-xs">
                  <div class="min-w-0 space-y-1">
                    <div class="font-bold text-slate-900">${escHtml(r.name)}</div>
                    <div class="text-[11px] text-slate-500 truncate">Từ khóa: ${escHtml(r.keywords.slice(0, 5).join(', '))}</div>
                  </div>
                  <div class="flex items-center gap-2 shrink-0">
                    <span class="px-2 py-0.5 text-[10px] font-bold rounded border ${u?.softBadgeClass || 'bg-slate-100 text-slate-700'}">→ ${escHtml(u?.shortName || r.targetUnitId)}</span>
                    <span class="px-2 py-0.5 text-[10px] font-bold rounded bg-slate-100 text-slate-700 border border-slate-200 font-mono-num">SLA ${r.slaHours}h</span>
                  </div>
                </div>
              `;
            }).join('')}
          </div>
        </div>
      </div>

      <!-- SLA & Escalation Queue Table -->
      <div class="bg-white rounded-xl border border-slate-200 shadow-xs overflow-hidden">
        <div class="px-5 py-3.5 border-b border-slate-100 flex flex-wrap items-center justify-between gap-2">
          <div>
            <h2 class="text-sm font-bold text-slate-900">Bảng điều phối SLA, Chuyển tiếp & Escalate (${requests.length} đang mở)</h2>
            <p class="text-xs text-slate-500">Cảnh báo đỏ với hồ sơ sắp quá hạn (≤24h) hoặc đã quá hạn. Chuyển tiếp khi gửi nhầm đơn vị.</p>
          </div>
          <div class="flex items-center gap-2 text-[11px] font-bold">
            <span class="px-2 py-1 rounded bg-red-50 text-red-700 border border-red-200">Quá hạn: ${overdue.length}</span>
            <span class="px-2 py-1 rounded bg-sky-50 text-sky-800 border border-sky-200">Sắp hạn: ${dueSoon.length}</span>
          </div>
        </div>
        <div class="overflow-x-auto">
          <table class="w-full text-xs">
            <thead class="bg-slate-50 border-b border-slate-200 text-slate-600 uppercase text-[10px]">
              <tr>
                <th class="px-4 py-3 text-left">Mã & Yêu cầu</th>
                <th class="px-4 py-3 text-left">Đơn vị phụ trách</th>
                <th class="px-4 py-3 text-left">Hạn xử lý (SLA)</th>
                <th class="px-4 py-3 text-left">Cảnh báo</th>
                <th class="px-4 py-3 text-right">Thao tác điều phối</th>
              </tr>
            </thead>
            <tbody class="divide-y divide-slate-100">
              ${requests.map(r => {
                const u = ADMIN_UNIT_MAP[r.assignedUnitId];
                const isOver = Storage.isRequestOverdue(r);
                return `
                  <tr class="${isOver ? 'bg-red-50/40' : 'hover:bg-slate-50'}">
                    <td class="px-4 py-3 max-w-xs">
                      <button type="button" onclick="window.v3OpenRequestDetail('${r.id}')" class="text-left cursor-pointer hover:underline">
                        <div class="font-mono-num font-bold text-[#003B71]">${escHtml(r.code)}</div>
                        <div class="font-semibold text-slate-900 line-clamp-1">${escHtml(r.title)}</div>
                        <div class="text-[10px] text-slate-500">${escHtml(r.senderName)} · Lớp ${escHtml(r.classId)}</div>
                      </button>
                    </td>
                    <td class="px-4 py-3">
                      <span class="px-2 py-0.5 text-[10px] font-bold rounded border ${u?.softBadgeClass || 'bg-slate-100 text-slate-700'}">${escHtml(u?.shortName || r.assignedUnitId)}</span>
                      ${r.escalated ? `<div class="mt-1"><span class="px-1.5 py-0.5 text-[9px] font-bold rounded bg-red-600 text-white">ESCALATED</span></div>` : ''}
                    </td>
                    <td class="px-4 py-3">
                      <input type="datetime-local" value="${toDatetimeLocalValue(r.slaDeadline)}" onchange="window.v3UpdateSla('${r.id}', this.value)" class="px-2 py-1 text-[11px] font-mono-num border border-slate-300 rounded-lg bg-white">
                    </td>
                    <td class="px-4 py-3">${getSlaBadge(Storage, r)}</td>
                    <td class="px-4 py-3 text-right whitespace-nowrap">
                      <button type="button" onclick="window.v3OpenForwardModal('${r.id}')" class="px-2.5 py-1.5 text-[11px] font-bold rounded-lg bg-white border border-[#1D4ED8] text-[#1D4ED8] hover:bg-blue-50 cursor-pointer mr-1">
                        Chuyển tiếp
                      </button>
                      <button type="button" onclick="window.v3EscalateRequest('${r.id}')" class="px-2.5 py-1.5 text-[11px] font-bold rounded-lg bg-red-600 hover:bg-red-700 text-white cursor-pointer">
                        Escalate
                      </button>
                    </td>
                  </tr>
                `;
              }).join('')}
            </tbody>
          </table>
        </div>
      </div>
    </div>
  `;
}

// -------------------------------------------------------------
// MENU 4: OFFICIAL ANNOUNCEMENT MANAGEMENT
// -------------------------------------------------------------
export function renderAdminAnnouncementsV3(ctx) {
  const { Storage, state } = ctx;
  const unit = getAdminUnitForUser(state.currentUser) || ADMIN_UNIT_MAP.super_admin;
  const allAnns = Storage.getOfficialAnnouncements();
  const visibleAnns = unit.isSuperAdmin
    ? allAnns
    : allAnns.filter(a => a.unitId === unit.id || a.targetScope === 'all');

  const totalViews = visibleAnns.reduce((s, a) => s + (a.views || 0), 0);
  const publishedCount = visibleAnns.filter(a => a.status === 'published').length;
  const today = Storage.getTodayISO();

  return `
    <div class="max-w-7xl mx-auto space-y-5">
      ${renderUnitBanner(
        unit,
        'Quản lý thông báo chính thức',
        `
          <button type="button" onclick="window.v3OpenAnnouncementModal()" class="px-4 py-2 bg-white text-[#003B71] hover:bg-blue-50 text-xs font-bold rounded-lg shadow-xs inline-flex items-center gap-1.5 cursor-pointer">
            <i class="fa-solid fa-plus"></i> Tạo thông báo mới
          </button>
        `
      )}

      <div class="grid grid-cols-1 sm:grid-cols-3 gap-4">
        <div class="bg-white rounded-xl border border-slate-200 p-4 shadow-xs">
          <div class="text-xs font-bold text-slate-500 uppercase">Tổng thông báo</div>
          <div class="text-2xl font-black text-slate-900 mt-1 font-mono-num">${visibleAnns.length}</div>
        </div>
        <div class="bg-white rounded-xl border border-slate-200 p-4 shadow-xs">
          <div class="text-xs font-bold text-slate-500 uppercase">Đang phát hành</div>
          <div class="text-2xl font-black text-emerald-700 mt-1 font-mono-num">${publishedCount}</div>
        </div>
        <div class="bg-white rounded-xl border border-slate-200 p-4 shadow-xs">
          <div class="text-xs font-bold text-slate-500 uppercase">Tổng lượt đã xem</div>
          <div class="text-2xl font-black text-[#1D4ED8] mt-1 font-mono-num">${totalViews}</div>
        </div>
      </div>

      <div class="bg-sky-50 border border-sky-200 rounded-xl px-4 py-2.5 text-xs text-sky-900 flex items-center gap-2">
        <i class="fa-solid fa-rotate text-sky-600"></i>
        <span>Các thông báo ở trạng thái <strong>Đang hiển thị</strong> được tự động đồng bộ tới <strong>Cổng thông tin Sinh viên</strong> và <strong>Trung tâm thông báo ULIS Connection</strong>.</span>
      </div>

      <div class="grid grid-cols-1 lg:grid-cols-2 gap-4">
        ${visibleAnns.map(a => {
          const isExpired = a.endDate && today > a.endDate;
          const statusLabel = a.status === 'draft' ? 'Bản nháp' : (isExpired ? 'Hết hạn' : 'Đang hiển thị');
          const statusClass = a.status === 'draft'
            ? 'bg-slate-100 text-slate-600 border-slate-300'
            : (isExpired ? 'bg-red-50 text-red-700 border-red-200' : 'bg-emerald-50 text-emerald-700 border-emerald-200');
          const scopeLabelMap = { all: 'Toàn trường', faculty: 'Khoa', cohort: 'Khóa', class: 'Lớp' };
          const url = safeUrl(a.attachmentUrl);
          return `
            <div class="bg-white rounded-xl border border-slate-200 p-5 shadow-xs flex flex-col justify-between space-y-3">
              <div class="space-y-2">
                <div class="flex flex-wrap items-center justify-between gap-2">
                  <div class="flex flex-wrap items-center gap-1.5">
                    <span class="px-2 py-0.5 text-[10px] font-bold rounded border ${statusClass}">${statusLabel}</span>
                    <span class="px-2 py-0.5 text-[10px] font-bold rounded bg-blue-50 text-[#003B71] border border-blue-200">${escHtml(scopeLabelMap[a.targetScope] || 'Đối tượng')}: ${escHtml(a.targetValue || 'Toàn trường')}</span>
                    <span class="px-2 py-0.5 text-[10px] font-semibold rounded bg-slate-100 text-slate-600">${escHtml(a.category)}</span>
                  </div>
                  <span class="text-[11px] font-bold text-[#1D4ED8] font-mono-num"><i class="fa-regular fa-eye mr-1"></i>${a.views || 0}</span>
                </div>
                <h3 class="text-sm font-bold text-slate-900 leading-snug">${escHtml(a.title)}</h3>
                <p class="text-xs text-slate-600 leading-relaxed line-clamp-3">${escHtml(a.content)}</p>
                <div class="flex flex-wrap items-center gap-x-3 gap-y-1 text-[11px] text-slate-500 font-mono-num">
                  <span>Đơn vị: <strong class="text-slate-700">${escHtml(a.unitName)}</strong></span>
                  <span>Hiển thị: ${formatViDate(a.startDate)} → ${formatViDate(a.endDate)}</span>
                </div>
                ${(a.attachmentName || url) ? `
                  <div class="text-[11px] text-[#1D4ED8] flex items-center gap-1.5">
                    <i class="fa-solid fa-paperclip"></i>
                    ${url ? `<a href="${escHtml(url)}" target="_blank" rel="noopener noreferrer" class="hover:underline font-semibold">${escHtml(a.attachmentName || url)}</a>` : escHtml(a.attachmentName)}
                  </div>
                ` : ''}
              </div>
              <div class="pt-3 border-t border-slate-100 flex items-center justify-end gap-2">
                <button type="button" onclick="window.v3ToggleAnnStatus('${a.id}')" class="px-2.5 py-1.5 text-[11px] font-bold rounded-lg bg-slate-100 hover:bg-slate-200 text-slate-700 cursor-pointer">
                  ${a.status === 'published' ? 'Chuyển nháp' : 'Phát hành ngay'}
                </button>
                <button type="button" onclick="window.v3OpenAnnouncementModal('${a.id}')" class="px-2.5 py-1.5 text-[11px] font-bold rounded-lg bg-blue-50 hover:bg-blue-100 text-[#003B71] cursor-pointer">
                  Sửa
                </button>
                <button type="button" onclick="window.v3DeleteAnnouncement('${a.id}')" class="px-2.5 py-1.5 text-[11px] font-bold rounded-lg bg-red-50 hover:bg-red-100 text-red-700 cursor-pointer">
                  Xóa
                </button>
              </div>
            </div>
          `;
        }).join('')}
      </div>
    </div>
  `;
}

// -------------------------------------------------------------
// MENU 5: CLASS & STUDENT MONITORING + RISK RADAR
// -------------------------------------------------------------
export function renderAdminMonitoringV3(ctx) {
  const { Storage, state } = ctx;
  const unit = getAdminUnitForUser(state.currentUser) || ADMIN_UNIT_MAP.super_admin;
  const classes = getScopedClasses(Storage, unit);
  const riskClasses = classes.filter(c => c.riskLevel === 'high').sort((a, b) => b.riskScore - a.riskScore);
  const selected = classes.find(c => c.classId === state.v3SelectedClassId) || null;
  const allReqs = Storage.getInstitutionalRequests();

  return `
    <div class="max-w-7xl mx-auto space-y-5">
      ${renderUnitBanner(
        unit,
        'Theo dõi tình hình lớp & sinh viên (Risk Radar)',
        `
          <span class="px-3 py-1.5 rounded-lg bg-white/15 border border-white/25 text-white text-xs font-bold font-mono-num">${classes.length} lớp quản lý</span>
          <span class="px-3 py-1.5 rounded-lg bg-red-600 text-white text-xs font-bold font-mono-num">${riskClasses.length} lớp cảnh báo đỏ</span>
        `
      )}

      <!-- Risk Radar Strip -->
      ${riskClasses.length > 0 ? `
        <div class="bg-red-50 border border-red-200 rounded-xl p-4 space-y-3">
          <div class="flex items-center gap-2 text-xs font-bold text-red-800 uppercase tracking-wider">
            <i class="fa-solid fa-bullseye text-red-600"></i>
            Risk Radar — Các lớp có nhiều yêu cầu tồn đọng hoặc cảnh báo chuyên cần
          </div>
          <div class="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-3">
            ${riskClasses.map(c => `
              <div onclick="window.v3SelectClass('${c.classId}')" class="bg-white rounded-xl border border-red-300 p-3.5 shadow-2xs cursor-pointer hover:border-red-500 transition-colors space-y-1.5">
                <div class="flex items-center justify-between">
                  <span class="text-sm font-black text-slate-900">Lớp ${escHtml(c.classId)}</span>
                  <span class="px-2 py-0.5 text-[10px] font-bold rounded bg-red-600 text-white">Điểm rủi ro ${c.riskScore}</span>
                </div>
                <div class="text-[11px] text-slate-600">${escHtml(c.faculty)} · LT: ${escHtml(c.monitorName)}</div>
                <div class="flex flex-wrap gap-1.5 pt-1 text-[10px] font-bold">
                  ${c.openRequests > 0 ? `<span class="px-1.5 py-0.5 rounded bg-red-50 text-red-700 border border-red-200">${c.openRequests} YC mở</span>` : ''}
                  ${c.overdueRequests > 0 ? `<span class="px-1.5 py-0.5 rounded bg-red-600 text-white">${c.overdueRequests} trễ SLA</span>` : ''}
                  ${c.attendanceRisk > 0 ? `<span class="px-1.5 py-0.5 rounded bg-indigo-50 text-indigo-700 border border-indigo-200">${c.attendanceRisk} nguy cơ CC</span>` : ''}
                </div>
              </div>
            `).join('')}
          </div>
        </div>
      ` : `
        <div class="bg-emerald-50 border border-emerald-200 rounded-xl p-4 text-xs text-emerald-900 font-semibold">
          <i class="fa-solid fa-circle-check text-emerald-600 mr-1.5"></i>Tất cả các lớp trong phạm vi quản lý đều đang ở mức ổn định.
        </div>
      `}

      <!-- Overview Table -->
      <div class="bg-white rounded-xl border border-slate-200 shadow-xs overflow-hidden">
        <div class="px-5 py-3.5 border-b border-slate-100 flex items-center justify-between">
          <h2 class="text-sm font-bold text-slate-900">Danh sách lớp học đang theo dõi</h2>
          <span class="text-[11px] text-slate-500">Nhấn vào lớp để xem chi tiết báo cáo & yêu cầu</span>
        </div>
        <div class="overflow-x-auto">
          <table class="w-full text-xs">
            <thead class="bg-slate-50 border-b border-slate-200 text-slate-600 uppercase text-[10px]">
              <tr>
                <th class="px-4 py-3 text-left">Lớp / Khoa</th>
                <th class="px-4 py-3 text-left">Lớp trưởng & CVHT</th>
                <th class="px-4 py-3 text-center">Sĩ số</th>
                <th class="px-4 py-3 text-center">Nhiệm vụ lớp</th>
                <th class="px-4 py-3 text-center">Tham gia HĐ</th>
                <th class="px-4 py-3 text-center">YC mở</th>
                <th class="px-4 py-3 text-center">Risk Radar</th>
                <th class="px-4 py-3 text-right">Thao tác</th>
              </tr>
            </thead>
            <tbody class="divide-y divide-slate-100">
              ${classes.map(c => {
                const riskBadge = c.riskLevel === 'high'
                  ? `<span class="px-2 py-0.5 text-[10px] font-bold rounded bg-red-600 text-white">Cảnh báo cao</span>`
                  : c.riskLevel === 'medium'
                    ? `<span class="px-2 py-0.5 text-[10px] font-bold rounded bg-indigo-50 text-indigo-700 border border-indigo-200">Cần theo dõi</span>`
                    : `<span class="px-2 py-0.5 text-[10px] font-bold rounded bg-emerald-50 text-emerald-700 border border-emerald-200">Ổn định</span>`;
                return `
                  <tr class="hover:bg-slate-50 ${selected?.classId === c.classId ? 'bg-blue-50/60' : ''}">
                    <td class="px-4 py-3">
                      <div class="font-bold text-[#003B71]">${escHtml(c.classId)} ${c.classId === '23E12' ? `<span class="ml-1 px-1.5 py-0.5 text-[9px] rounded bg-sky-50 text-sky-700 border border-sky-200">Dữ liệu trực tiếp</span>` : ''}</div>
                      <div class="text-[11px] text-slate-500">${escHtml(c.faculty)} · ${escHtml(c.cohort)}</div>
                    </td>
                    <td class="px-4 py-3">
                      <div class="font-semibold text-slate-900">LT: ${escHtml(c.monitorName)}</div>
                      <div class="text-[11px] text-slate-500">CVHT: ${escHtml(c.advisorName)}</div>
                    </td>
                    <td class="px-4 py-3 text-center font-mono-num font-bold text-slate-800">${c.studentCount}</td>
                    <td class="px-4 py-3 text-center">
                      <div class="font-mono-num font-bold text-[#003B71]">${c.taskDonePct}%</div>
                      <div class="w-16 h-1.5 bg-slate-100 rounded-full mx-auto mt-1 overflow-hidden">
                        <div class="h-full bg-[#1D4ED8] rounded-full" style="width:${c.taskDonePct}%"></div>
                      </div>
                    </td>
                    <td class="px-4 py-3 text-center font-mono-num font-bold text-emerald-700">${c.activityRate}%</td>
                    <td class="px-4 py-3 text-center font-mono-num">
                      <span class="px-2 py-0.5 rounded font-bold ${c.openRequests > 0 ? 'bg-red-50 text-red-700 border border-red-200' : 'bg-slate-100 text-slate-500'}">${c.openRequests}</span>
                    </td>
                    <td class="px-4 py-3 text-center">${riskBadge}</td>
                    <td class="px-4 py-3 text-right">
                      <button type="button" onclick="window.v3SelectClass('${c.classId}')" class="px-2.5 py-1.5 text-[11px] font-bold rounded-lg bg-[#003B71] hover:bg-blue-900 text-white cursor-pointer">
                        Xem hồ sơ
                      </button>
                    </td>
                  </tr>
                `;
              }).join('')}
            </tbody>
          </table>
        </div>
      </div>

      <!-- Class Detail Panel -->
      ${selected ? (() => {
        const clsReqs = allReqs.filter(r => r.classId === selected.classId);
        return `
          <div class="bg-white rounded-xl border border-[#003B71]/30 p-5 shadow-sm space-y-4">
            <div class="flex flex-wrap items-start justify-between gap-3">
              <div>
                <div class="text-[11px] font-bold uppercase tracking-wider text-[#1D4ED8]">Chi tiết theo dõi lớp</div>
                <h3 class="text-lg font-bold text-slate-900">Lớp ${escHtml(selected.classId)} — ${escHtml(selected.faculty)} (${escHtml(selected.cohort)})</h3>
                <p class="text-xs text-slate-600 mt-0.5">Báo cáo gần nhất từ Lớp trưởng: <em>"${escHtml(selected.latestReport)}"</em></p>
              </div>
              <div class="flex items-center gap-2">
                <button type="button" onclick="window.v3OpenAnnouncementForClass('${selected.classId}')" class="px-3 py-1.5 bg-[#0284C7] hover:bg-sky-700 text-white text-xs font-bold rounded-lg cursor-pointer">
                  <i class="fa-solid fa-bullhorn mr-1"></i>Gửi thông báo tới lớp
                </button>
                <button type="button" onclick="window.v3SelectClass('')" class="px-2.5 py-1.5 bg-slate-100 hover:bg-slate-200 text-slate-600 text-xs font-bold rounded-lg cursor-pointer">Đóng</button>
              </div>
            </div>
            <div class="grid grid-cols-1 sm:grid-cols-4 gap-3 text-xs">
              <div class="p-3 rounded-lg bg-slate-50 border border-slate-200"><div class="text-slate-500">Sĩ số</div><div class="text-lg font-black font-mono-num text-slate-900">${selected.studentCount} SV</div></div>
              <div class="p-3 rounded-lg bg-slate-50 border border-slate-200"><div class="text-slate-500">Hoàn thành nhiệm vụ</div><div class="text-lg font-black font-mono-num text-[#003B71]">${selected.taskDonePct}%</div></div>
              <div class="p-3 rounded-lg bg-slate-50 border border-slate-200"><div class="text-slate-500">Tham gia hoạt động</div><div class="text-lg font-black font-mono-num text-emerald-700">${selected.activityRate}%</div></div>
              <div class="p-3 rounded-lg bg-red-50 border border-red-200"><div class="text-red-700">Cảnh báo chuyên cần</div><div class="text-lg font-black font-mono-num text-red-700">${selected.attendanceRisk} trường hợp</div></div>
            </div>
            <div class="space-y-2">
              <div class="text-xs font-bold text-slate-800">Yêu cầu hỗ trợ từ lớp ${escHtml(selected.classId)} (${clsReqs.length})</div>
              ${clsReqs.length === 0 ? `<div class="text-xs text-slate-500">Chưa có yêu cầu hỗ trợ nào từ lớp này.</div>` : `
                <div class="divide-y divide-slate-100 border border-slate-200 rounded-lg overflow-hidden">
                  ${clsReqs.map(r => `
                    <div onclick="window.v3OpenRequestDetail('${r.id}')" class="px-4 py-2.5 flex flex-wrap items-center justify-between gap-2 hover:bg-slate-50 cursor-pointer text-xs">
                      <div class="min-w-0">
                        <span class="font-mono-num font-bold text-[#003B71] mr-2">${escHtml(r.code)}</span>
                        <span class="font-semibold text-slate-800">${escHtml(r.title)}</span>
                      </div>
                      ${getSlaBadge(Storage, r)}
                    </div>
                  `).join('')}
                </div>
              `}
            </div>
          </div>
        `;
      })() : ''}
    </div>
  `;
}

// -------------------------------------------------------------
// MENU 6–10 CLEAN STATUS PANEL (Next Batch)
// -------------------------------------------------------------
export function renderAdminNextPhaseCard(ctx, menuId) {
  const { state } = ctx;
  const item = ADMIN_SIDEBAR_ITEMS.find(i => i.id === menuId) || ADMIN_SIDEBAR_ITEMS[5];
  const unit = getAdminUnitForUser(state.currentUser) || ADMIN_UNIT_MAP.super_admin;
  const descMap = {
    admin_workflows: 'Cấu hình quy trình xử lý từng bước theo loại yêu cầu, phân công người phụ trách và theo dõi lịch sử phê duyệt.',
    admin_analytics: 'Tổng hợp khảo sát toàn trường, mức độ hài lòng của sinh viên và bảng hiệu suất xử lý của 7 đơn vị.',
    admin_kb: 'Quản trị kho tri thức, FAQ, quy định chính thức và liên kết dữ liệu trực tiếp vào Trợ lý thông minh AI.',
    admin_orgs: 'Quản lý người dùng, ma trận phân quyền RBAC 9 nhóm vai trò và cây cơ cấu Khoa / Phòng ban.',
    admin_settings: 'Cấu hình quy tắc phân luồng, SLA, thông báo hệ thống, Audit Log, sao lưu dữ liệu và tích hợp.'
  };

  return `
    <div class="max-w-4xl mx-auto space-y-5">
      ${renderUnitBanner(unit, `${item.num}. ${item.label}`)}
      <div class="bg-white rounded-2xl border border-slate-200 p-8 text-center shadow-xs space-y-4">
        <div class="w-14 h-14 rounded-2xl bg-blue-50 text-[#003B71] border border-blue-200 flex items-center justify-center text-2xl mx-auto">
          <i class="${item.icon}"></i>
        </div>
        <div class="space-y-1.5 max-w-lg mx-auto">
          <span class="px-2.5 py-0.5 text-[10px] font-bold uppercase tracking-wider rounded bg-indigo-50 text-[#4F46E5] border border-indigo-200">Lộ trình V3.0 · Đợt 2</span>
          <h2 class="text-lg font-bold text-slate-900 mt-2">${escHtml(item.label)}</h2>
          <p class="text-xs text-slate-600 leading-relaxed">${escHtml(descMap[menuId] || '')}</p>
        </div>
        <div class="flex flex-wrap items-center justify-center gap-2 pt-2">
          ${menuId === 'admin_orgs' ? `
            <button type="button" onclick="window.v3GoView('admin')" class="px-4 py-2 bg-[#003B71] hover:bg-blue-900 text-white text-xs font-bold rounded-lg cursor-pointer">
              <i class="fa-solid fa-user-check mr-1.5"></i>Mở Xác minh & Phân quyền Cán bộ Lớp (hiện có)
            </button>
          ` : ''}
          <button type="button" onclick="window.v3GoView('admin_dashboard')" class="px-4 py-2 bg-slate-100 hover:bg-slate-200 text-slate-800 text-xs font-bold rounded-lg cursor-pointer">
            Quay về Institutional Dashboard
          </button>
        </div>
      </div>
    </div>
  `;
}

// -------------------------------------------------------------
// MODALS (Forward Request & Create/Edit Official Announcement)
// -------------------------------------------------------------
function openForwardModal(ctx, reqId) {
  const { Storage, state, showToast, renderApp } = ctx;
  const req = Storage.getInstitutionalRequests().find(r => r.id === reqId);
  if (!req) return;
  document.getElementById('v3-forward-modal')?.remove();

  const wrap = document.createElement('div');
  wrap.id = 'v3-forward-modal';
  wrap.className = 'fixed inset-0 z-50 modal-backdrop flex items-center justify-center p-4';
  wrap.onclick = (e) => { if (e.target === wrap) wrap.remove(); };
  wrap.innerHTML = `
    <div class="bg-white rounded-2xl shadow-2xl border border-slate-200 max-w-md w-full overflow-hidden">
      <div class="px-5 py-3.5 bg-[#003B71] text-white flex items-center justify-between">
        <div class="font-bold text-sm">Chuyển tiếp yêu cầu ${escHtml(req.code)}</div>
        <button type="button" onclick="document.getElementById('v3-forward-modal').remove()" class="cursor-pointer"><i class="fa-solid fa-xmark"></i></button>
      </div>
      <form id="v3-forward-form" class="p-5 space-y-3 text-xs">
        <div class="p-2.5 rounded-lg bg-slate-50 border border-slate-200 text-slate-700 font-semibold">${escHtml(req.title)}</div>
        <div>
          <label class="font-bold text-slate-700 block mb-1">Chuyển đến đơn vị *</label>
          <select name="targetUnitId" class="w-full px-3 py-2 border border-slate-300 rounded-lg bg-white">
            ${ADMIN_UNITS.filter(u => !u.isSuperAdmin && u.id !== req.assignedUnitId).map(u => `<option value="${u.id}">${escHtml(u.label)}</option>`).join('')}
          </select>
        </div>
        <div>
          <label class="font-bold text-slate-700 block mb-1">Lý do chuyển tiếp</label>
          <textarea name="reason" rows="3" placeholder="VD: Nội dung liên quan đến đối soát biên lai học phí..." class="w-full px-3 py-2 border border-slate-300 rounded-lg"></textarea>
        </div>
        <div class="pt-2 flex justify-end gap-2 border-t border-slate-100">
          <button type="button" onclick="document.getElementById('v3-forward-modal').remove()" class="px-4 py-2 bg-slate-100 rounded-lg font-bold cursor-pointer">Hủy</button>
          <button type="submit" class="px-4 py-2 bg-[#003B71] text-white rounded-lg font-bold cursor-pointer">Xác nhận chuyển tiếp</button>
        </div>
      </form>
    </div>
  `;
  document.body.appendChild(wrap);
  wrap.querySelector('#v3-forward-form').onsubmit = (e) => {
    e.preventDefault();
    const fd = new FormData(e.target);
    const targetUnitId = String(fd.get('targetUnitId') || 'ctcthssv');
    const reason = String(fd.get('reason') || '');
    const unit = getAdminUnitForUser(state.currentUser);
    Storage.forwardInstitutionalRequest(reqId, targetUnitId, reason, state.currentUser?.fullName || 'Cán bộ', unit?.shortName || 'Admin');
    wrap.remove();
    showToast(`Đã chuyển tiếp yêu cầu sang ${ADMIN_UNIT_MAP[targetUnitId]?.shortName || targetUnitId}`, 'success');
    renderApp();
  };
}

function openAnnouncementModal(ctx, annId = null, prefillClass = '') {
  const { Storage, state, showToast, renderApp } = ctx;
  const existing = annId ? Storage.getOfficialAnnouncements().find(a => a.id === annId) : null;
  const unit = getAdminUnitForUser(state.currentUser) || ADMIN_UNIT_MAP.super_admin;
  document.getElementById('v3-ann-modal')?.remove();

  const initScope = existing ? existing.targetScope : (prefillClass ? 'class' : 'all');
  const initTarget = existing ? existing.targetValue : (prefillClass || 'Toàn trường');

  const wrap = document.createElement('div');
  wrap.id = 'v3-ann-modal';
  wrap.className = 'fixed inset-0 z-50 modal-backdrop flex items-center justify-center p-4';
  wrap.onclick = (e) => { if (e.target === wrap) wrap.remove(); };
  wrap.innerHTML = `
    <div class="bg-white rounded-2xl shadow-2xl border border-slate-200 max-w-xl w-full overflow-hidden max-h-[90vh] flex flex-col">
      <div class="px-5 py-3.5 bg-[#003B71] text-white flex items-center justify-between shrink-0">
        <div class="font-bold text-sm">${existing ? 'Chỉnh sửa thông báo chính thức' : 'Phát hành thông báo chính thức'}</div>
        <button type="button" onclick="document.getElementById('v3-ann-modal').remove()" class="cursor-pointer"><i class="fa-solid fa-xmark"></i></button>
      </div>
      <form id="v3-ann-form" class="p-5 space-y-3 text-xs overflow-y-auto">
        <div>
          <label class="font-bold text-slate-700 block mb-1">Tiêu đề thông báo *</label>
          <input name="title" required value="${escHtml(existing?.title || '')}" placeholder="VD: Thông báo kế hoạch xét học bổng khuyến khích học tập..." class="w-full px-3 py-2 border border-slate-300 rounded-lg">
        </div>
        <div class="grid grid-cols-1 sm:grid-cols-2 gap-3">
          <div>
            <label class="font-bold text-slate-700 block mb-1">Chủ đề / Phân loại</label>
            <select name="category" class="w-full px-3 py-2 border border-slate-300 rounded-lg bg-white">
              ${['Học vụ & ĐRL', 'Đào tạo', 'Tài chính', 'Đoàn – Hội', 'Học bổng', 'Khoa / Cố vấn', 'Thông báo chung'].map(c => `<option value="${c}" ${existing?.category === c ? 'selected' : ''}>${c}</option>`).join('')}
            </select>
          </div>
          <div>
            <label class="font-bold text-slate-700 block mb-1">Trạng thái</label>
            <select name="status" class="w-full px-3 py-2 border border-slate-300 rounded-lg bg-white">
              <option value="published" ${(!existing || existing.status === 'published') ? 'selected' : ''}>Phát hành ngay</option>
              <option value="draft" ${existing?.status === 'draft' ? 'selected' : ''}>Lưu bản nháp</option>
            </select>
          </div>
        </div>
        <div class="grid grid-cols-1 sm:grid-cols-2 gap-3">
          <div>
            <label class="font-bold text-slate-700 block mb-1">Phạm vi nhận thông báo</label>
            <select name="targetScope" class="w-full px-3 py-2 border border-slate-300 rounded-lg bg-white">
              <option value="all" ${initScope === 'all' ? 'selected' : ''}>Toàn trường</option>
              <option value="faculty" ${initScope === 'faculty' ? 'selected' : ''}>Theo Khoa</option>
              <option value="cohort" ${initScope === 'cohort' ? 'selected' : ''}>Theo Khóa (VD: QH2023)</option>
              <option value="class" ${initScope === 'class' ? 'selected' : ''}>Lớp cụ thể (VD: 23E12)</option>
            </select>
          </div>
          <div>
            <label class="font-bold text-slate-700 block mb-1">Đối tượng cụ thể</label>
            <input name="targetValue" value="${escHtml(initTarget)}" placeholder="Toàn trường / Khoa NN&VH Anh / 23E12" class="w-full px-3 py-2 border border-slate-300 rounded-lg">
          </div>
        </div>
        <div>
          <label class="font-bold text-slate-700 block mb-1">Nội dung chi tiết *</label>
          <textarea name="content" rows="4" required placeholder="Nhập nội dung chính thức gửi tới sinh viên và cán bộ lớp..." class="w-full px-3 py-2 border border-slate-300 rounded-lg">${escHtml(existing?.content || '')}</textarea>
        </div>
        <div class="grid grid-cols-1 sm:grid-cols-2 gap-3">
          <div>
            <label class="font-bold text-slate-700 block mb-1">Từ ngày</label>
            <input name="startDate" type="date" value="${escHtml(existing?.startDate || offsetDateISO(0))}" class="w-full px-3 py-2 border border-slate-300 rounded-lg font-mono-num">
          </div>
          <div>
            <label class="font-bold text-slate-700 block mb-1">Đến ngày</label>
            <input name="endDate" type="date" value="${escHtml(existing?.endDate || offsetDateISO(14))}" class="w-full px-3 py-2 border border-slate-300 rounded-lg font-mono-num">
          </div>
        </div>
        <div class="grid grid-cols-1 sm:grid-cols-2 gap-3">
          <div>
            <label class="font-bold text-slate-700 block mb-1">Tên tài liệu đính kèm</label>
            <input name="attachmentName" value="${escHtml(existing?.attachmentName || '')}" placeholder="VD: Ke_hoach_hoc_bong.pdf" class="w-full px-3 py-2 border border-slate-300 rounded-lg">
          </div>
          <div>
            <label class="font-bold text-slate-700 block mb-1">Đường dẫn (URL)</label>
            <input name="attachmentUrl" type="url" value="${escHtml(existing?.attachmentUrl || '')}" placeholder="https://ulis.vnu.edu.vn/..." class="w-full px-3 py-2 border border-slate-300 rounded-lg">
          </div>
        </div>
        <div class="pt-3 flex justify-end gap-2 border-t border-slate-100">
          <button type="button" onclick="document.getElementById('v3-ann-modal').remove()" class="px-4 py-2 bg-slate-100 rounded-lg font-bold cursor-pointer">Hủy</button>
          <button type="submit" class="px-4 py-2 bg-[#003B71] text-white rounded-lg font-bold cursor-pointer">${existing ? 'Lưu thay đổi' : 'Phát hành thông báo'}</button>
        </div>
      </form>
    </div>
  `;
  document.body.appendChild(wrap);
  wrap.querySelector('#v3-ann-form').onsubmit = (e) => {
    e.preventDefault();
    const fd = new FormData(e.target);
    const scope = String(fd.get('targetScope') || 'all');
    const payload = {
      title: String(fd.get('title') || ''),
      category: String(fd.get('category') || 'Thông báo chung'),
      status: String(fd.get('status') || 'published'),
      targetScope: scope,
      targetValue: scope === 'all' ? 'Toàn trường' : String(fd.get('targetValue') || '').trim(),
      content: String(fd.get('content') || ''),
      startDate: String(fd.get('startDate') || offsetDateISO(0)),
      endDate: String(fd.get('endDate') || offsetDateISO(14)),
      attachmentName: String(fd.get('attachmentName') || ''),
      attachmentUrl: String(fd.get('attachmentUrl') || ''),
      unitId: existing ? existing.unitId : unit.id,
      unitName: existing ? existing.unitName : unit.shortName
    };
    if (existing) {
      Storage.updateOfficialAnnouncement(existing.id, payload);
      showToast('Đã cập nhật thông báo chính thức', 'success');
    } else {
      Storage.addOfficialAnnouncement(payload);
      showToast(payload.status === 'published' ? 'Đã phát hành thông báo & đồng bộ tới Sinh viên!' : 'Đã lưu bản nháp thông báo', 'success');
    }
    wrap.remove();
    renderApp();
  };
}

// -------------------------------------------------------------
// REGISTER GLOBAL V3 HANDLERS
// -------------------------------------------------------------
export function registerV3Globals(ctx) {
  const { Storage, state, showToast, showConfirm, renderApp } = ctx;
  const isStudentAccount = () => Boolean(state.currentUser && state.currentUser.role === 'student');
  const guardAdmin = () => {
    if (isStudentAccount()) {
      showToast('Tài khoản Sinh viên không có quyền truy cập khu vực quản trị', 'crimson');
      return true;
    }
    return false;
  };

  window.v3SwitchPersona = (username) => {
    if (guardAdmin()) return;
    const users = Storage.getUsers();
    const target = users.find(u => u.username === username);
    if (!target) return;
    Storage.setCurrentUser(target);
    state.currentUser = target;
    state.activeTaskId = null;
    if (target.role === 'admin') {
      state.roleMode = 'monitor';
      Storage.setRoleMode('monitor', target);
      state.v3ActiveReqId = null;
      const unit = getAdminUnitForUser(target);
      state.currentView = 'admin_dashboard';
      showToast(`Đã chuyển sang: ${unit ? unit.shortName : target.fullName}`, 'success');
    } else {
      state.roleMode = 'monitor';
      Storage.setRoleMode('monitor', target);
      state.currentView = 'dashboard';
      showToast(`Đã chuyển sang Lớp trưởng: ${target.fullName} (${target.classId})`, 'success');
    }
    renderApp();
  };

  window.v3GoView = (viewId) => {
    if (guardAdmin()) return;
    state.currentView = viewId;
    renderApp();
  };

  window.v3FilterRequestsAndGo = (status) => {
    if (guardAdmin()) return;
    state.v3ReqStatus = status;
    state.currentView = 'admin_requests';
    renderApp();
  };

  window.v3SetScopeMode = (mode) => {
    state.v3ScopeMode = mode;
    renderApp();
  };

  window.v3SetReqFilter = (key, val) => {
    state[key] = val;
    renderApp();
  };

  window.v3SetReqSearch = (val) => {
    state.v3ReqSearch = val;
    const input = document.querySelector('input[oninput*="v3SetReqSearch"]');
    const pos = input ? input.selectionStart : val.length;
    renderApp();
    requestAnimationFrame(() => {
      const next = document.querySelector('input[oninput*="v3SetReqSearch"]');
      if (next) {
        next.focus();
        try { next.setSelectionRange(pos, pos); } catch {}
      }
    });
  };

  window.v3SelectRequest = (reqId) => {
    state.v3ActiveReqId = reqId;
    renderApp();
  };

  window.v3OpenRequestDetail = (reqId) => {
    if (guardAdmin()) return;
    state.v3ActiveReqId = reqId;
    state.currentView = 'admin_requests';
    renderApp();
  };

  window.v3UpdateReqStatus = (reqId, status) => {
    if (guardAdmin()) return;
    const unit = getAdminUnitForUser(state.currentUser);
    Storage.updateInstitutionalRequestStatus(reqId, status, state.currentUser?.fullName || 'Cán bộ', unit?.shortName || 'Admin');
    showToast(`Đã cập nhật trạng thái: ${REQUEST_STATUS_MAP[status]?.label || status}`, 'success');
    renderApp();
  };

  window.v3SendReqMessage = (evt, reqId) => {
    evt.preventDefault();
    if (guardAdmin()) return;
    const text = String(new FormData(evt.target).get('replyText') || '').trim();
    if (!text) return;
    const unit = getAdminUnitForUser(state.currentUser);
    Storage.addInstitutionalRequestMessage(reqId, {
      senderName: state.currentUser?.fullName || 'Cán bộ',
      senderRole: unit?.shortName || 'Đơn vị xử lý',
      isStaff: true,
      text
    });
    showToast('Đã gửi phản hồi trực tiếp & đồng bộ về Sinh viên!', 'success');
    renderApp();
  };

  window.v3OpenForwardModal = (reqId) => {
    if (guardAdmin()) return;
    openForwardModal(ctx, reqId);
  };

  window.v3UpdateSla = (reqId, dtLocalVal) => {
    if (guardAdmin() || !dtLocalVal) return;
    const unit = getAdminUnitForUser(state.currentUser);
    Storage.updateInstitutionalRequestSla(reqId, dtLocalVal, state.currentUser?.fullName || 'Cán bộ', unit?.shortName || 'Admin');
    showToast('Đã cập nhật hạn xử lý SLA', 'success');
    renderApp();
  };

  window.v3EscalateRequest = (reqId) => {
    if (guardAdmin()) return;
    const unit = getAdminUnitForUser(state.currentUser);
    showConfirm({
      title: 'Chuyển cấp xử lý (Escalate)',
      subtitle: 'Hồ sơ sẽ được gắn ưu tiên cao và cảnh báo tới Ban Giám hiệu / Super Admin',
      message: 'Xác nhận chuyển cấp xử lý cho yêu cầu này?',
      confirmText: 'Xác nhận Escalate',
      confirmClass: 'bg-red-600 hover:bg-red-700',
      onConfirm: () => {
        Storage.escalateInstitutionalRequest(reqId, 'Yêu cầu gấp hoặc sắp quá hạn SLA cần chỉ đạo phối hợp liên đơn vị', state.currentUser?.fullName || 'Cán bộ', unit?.shortName || 'Admin');
        showToast('Đã chuyển cấp xử lý (Escalate) thành công', 'info');
        renderApp();
      }
    });
  };

  window.v3TestRouting = (evt) => {
    evt.preventDefault();
    const fd = new FormData(evt.target);
    state.v3RouteTestText = String(fd.get('sampleText') || '').trim();
    state.v3RouteTestCat = String(fd.get('sampleCat') || '');
    renderApp();
  };

  window.v3OpenAnnouncementModal = (annId = null) => {
    if (guardAdmin()) return;
    openAnnouncementModal(ctx, annId);
  };

  window.v3OpenAnnouncementForClass = (classId) => {
    if (guardAdmin()) return;
    openAnnouncementModal(ctx, null, classId);
  };

  window.v3ToggleAnnStatus = (annId) => {
    if (guardAdmin()) return;
    const ann = Storage.getOfficialAnnouncements().find(a => a.id === annId);
    if (!ann) return;
    const next = ann.status === 'published' ? 'draft' : 'published';
    Storage.updateOfficialAnnouncement(annId, { status: next });
    showToast(next === 'published' ? 'Đã phát hành thông báo' : 'Đã chuyển sang bản nháp', 'info');
    renderApp();
  };

  window.v3DeleteAnnouncement = (annId) => {
    if (guardAdmin()) return;
    showConfirm({
      title: 'Xóa thông báo chính thức',
      message: 'Bạn có chắc chắn muốn xóa thông báo này?',
      confirmText: 'Xóa ngay',
      confirmClass: 'bg-red-600 hover:bg-red-700',
      onConfirm: () => {
        Storage.deleteOfficialAnnouncement(annId);
        showToast('Đã xóa thông báo', 'info');
        renderApp();
      }
    });
  };

  window.v3SelectClass = (classId) => {
    state.v3SelectedClassId = classId;
    renderApp();
  };

  window.v3MarkOfficialAnnRead = (annId) => {
    const viewerId = state.currentUser?.role === 'student'
      ? state.currentUser.studentId
      : (state.demoStudentId || state.currentUser?.studentId || '');
    Storage.recordAnnouncementView(annId, viewerId);
    showToast('Đã ghi nhận lượt xem thông báo chính thức', 'success');
    renderApp();
  };
}
