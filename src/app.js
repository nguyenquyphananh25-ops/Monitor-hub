import { Storage } from './storage.js';
import {
  renderDashboardV2View,
  renderTasksView,
  renderTaskDetailDrawer,
  registerP0Globals,
  escHtml
} from './p0Views.js';
import {
  renderStudentPortalP1View,
  renderMonitorStudentHubView
} from './p1StudentViews.js';
import {
  renderUlisConnectionView,
  renderLeadershipView,
  registerP1Globals
} from './p1HubViews.js';
import {
  renderCommunityView,
  renderSmartAssistantView,
  registerP2Globals
} from './p2Views.js';
import {
  ADMIN_UNITS,
  ADMIN_SIDEBAR_ITEMS,
  getAdminUnitForUser
} from './v3Data.js';
import {
  renderAdminDashboardV3,
  renderAdminRequestsV3,
  renderAdminRoutingV3,
  renderAdminAnnouncementsV3,
  renderAdminMonitoringV3,
  registerV3Globals
} from './v3Views.js';
import {
  renderAdminWorkflowsV3,
  renderAdminAnalyticsV3,
  renderAdminKbV3,
  renderAdminOrgsV3,
  renderAdminSettingsV3,
  registerV3Phase2Globals
} from './v3Phase2Views.js';

const DEFAULT_SIDEBAR_WIDTH = 256;
const MIN_SIDEBAR_WIDTH = 180;
const MAX_SIDEBAR_WIDTH = 460;

function loadSavedSidebarWidth() {
  const saved = parseInt(localStorage.getItem('ulis_sidebar_width') || '', 10);
  if (!isNaN(saved) && saved >= MIN_SIDEBAR_WIDTH && saved <= MAX_SIDEBAR_WIDTH) {
    return saved;
  }
  return DEFAULT_SIDEBAR_WIDTH;
}

// Application State
const state = {
  currentView: 'dashboard',
  sidebarOpen: localStorage.getItem('ulis_sidebar_open') !== 'false',
  sidebarWidth: loadSavedSidebarWidth(),
  currentUser: null,
  // MFA Authentication State
  mfaSession: null, // { user, code, backupCode, attemptsLeft, method, resendCooldown, error, locked }
  mfaTimer: null,
  // Roster view state
  rosterFilter: 'all', // 'all' or 'errors'
  rosterSearch: '',
  rosterUndoStack: [], // LIFO stack for undoing student add/delete/import
  // Faculty view state
  facultySearch: '',
  facultyDept: 'all',
  facultyUndoStack: [], // LIFO stack for undoing faculty add/edit/delete
  // Attendance view state
  attendanceThreshold: 20,
  // DRL view state
  drlCurrentIndex: 0,
  // Document state
  congressDocIndex: 0,
  // Signature view state
  signatureIncludeName: localStorage.getItem('ulis_sig_include_name') !== 'false',
  signatureNameFont: localStorage.getItem('ulis_sig_name_font') || 'Caveat',
  signatureInkColor: '#003B71',
  signaturePenWidth: 2.5,
  signatureMode: 'draw',
  signatureSelectedTemplate: 1,
  signatureIsEditing: false,
  // V2.0 Priority P0 state
  roleMode: 'monitor',
  demoStudentId: '23040120',
  taskViewMode: 'kanban',
  taskFilters: { search: '', status: 'all', category: 'all', assignee: 'all' },
  activeTaskId: null,
  // V2.0 Priority P1 state
  studentPortalTab: 'tasks',
  monitorHubTab: 'activities',
  ulisConnTab: 'links',
  ulisAnnCategory: 'Tất cả',
  ulisSupportFilter: 'Tất cả',
  ulisReqCat: 'hoc_vu',
  leadershipTab: 'toolkit',
  leadershipTool: 'goals',
  leadershipCommId: 'comm_announce',
  // V2.0 Priority P2 state
  communityCategory: 'all',
  communitySubTab: 'feed',
  communitySearch: '',
  assistantMode: 'announce',
  assistantDraft: '',
  assistantLoading: false,
  // V3.0 Institutional Admin state
  v3ScopeMode: 'unit',
  v3ReqStatus: 'all',
  v3ReqPriority: 'all',
  v3ReqCat: 'all',
  v3ReqSearch: '',
  v3ActiveReqId: null,
  v3RouteTestText: '',
  v3RouteTestCat: '',
  v3SelectedClassId: '',
  // V3.0 Phase 2 state (Menu 6–10)
  v3ActiveWfId: '',
  v3AnalyticsTab: 'surveys',
  v3KbSearch: '',
  v3OrgsTab: 'users',
  v3SettingsTab: 'routing'
};

// Vietnamese Handwriting Fonts Collection
const VIETNAMESE_HANDWRITING_FONTS = [
  { id: 'Caveat', name: 'Caveat', desc: 'Thanh lịch & Tự nhiên', family: "'Caveat', cursive, sans-serif", cssClass: 'font-handwriting-caveat' },
  { id: 'Dancing Script', name: 'Dancing Script', desc: 'Mềm mại & Nghệ thuật', family: "'Dancing Script', cursive, sans-serif", cssClass: 'font-handwriting-dancing' },
  { id: 'Patrick Hand', name: 'Patrick Hand', desc: 'Gọn gàng & Rõ nét', family: "'Patrick Hand', cursive, sans-serif", cssClass: 'font-handwriting-patrick' },
  { id: 'Playpen Sans', name: 'Playpen Sans', desc: 'Hiện đại & Ngay ngắn', family: "'Playpen Sans', cursive, sans-serif", cssClass: 'font-handwriting-playpen' },
  { id: 'Mali', name: 'Mali', desc: 'Tròn trịa & Trang nhã', family: "'Mali', cursive, sans-serif", cssClass: 'font-handwriting-mali' },
  { id: 'Sriracha', name: 'Sriracha', desc: 'Bút mực & Liền mạch', family: "'Sriracha', cursive, sans-serif", cssClass: 'font-handwriting-sriracha' }
];

// Mask email for display in security / MFA notices (e.g., 23040***@vnu.edu.vn)
function maskEmail(email) {
  if (!email || !email.includes('@')) return email || '';
  const parts = email.split('@');
  const local = parts[0];
  const domain = parts[1];
  if (local.length <= 4) return local + '***@' + domain;
  return local.slice(0, 4) + '***@' + domain;
}

// UI Notification System (Toast) with Undo action support
function showToast(message, type = 'info', action = null) {
  const container = document.getElementById('toast-container');
  if (!container) return;

  const toast = document.createElement('div');
  const iconMap = {
    info: '<i class="fa-solid fa-circle-info text-blue-600"></i>',
    success: '<i class="fa-solid fa-circle-check text-emerald-600"></i>',
    crimson: '<i class="fa-solid fa-circle-exclamation text-red-600"></i>'
  };

  const actionHtml = action ? `
    <button type="button" id="toast-action-btn" class="px-2.5 py-1 text-xs font-bold text-blue-700 bg-blue-50 hover:bg-blue-100 rounded-lg border border-blue-200 transition-colors shrink-0 flex items-center gap-1 shadow-xs cursor-pointer">
      <i class="fa-solid fa-rotate-left text-[11px]"></i> ${action.label || 'Hoàn tác'}
    </button>
  ` : '';

  toast.className = `p-3.5 sm:p-4 rounded-xl shadow-lg border text-sm flex items-center gap-3 pointer-events-auto toast-enter bg-white transition-all duration-300 ${type === 'success' ? 'border-emerald-200' : type === 'crimson' ? 'border-red-200' : 'border-blue-200'}`;
  toast.innerHTML = `
    <div class="text-base shrink-0">${iconMap[type] || iconMap.info}</div>
    <div class="flex-1 font-medium text-slate-800 leading-snug text-xs sm:text-sm">${message}</div>
    ${actionHtml}
    <button class="text-slate-400 hover:text-slate-600 text-xs shrink-0 ml-1" onclick="this.closest('.toast-enter, .toast-show').remove()">
      <i class="fa-solid fa-xmark"></i>
    </button>
  `;

  if (action && typeof action.onClick === 'function') {
    const btn = toast.querySelector('#toast-action-btn');
    if (btn) {
      btn.onclick = (e) => {
        e.stopPropagation();
        toast.remove();
        action.onClick();
      };
    }
  }

  container.appendChild(toast);
  requestAnimationFrame(() => {
    toast.classList.remove('toast-enter');
    toast.classList.add('toast-show');
  });

  setTimeout(() => {
    if (toast.parentElement) {
      toast.classList.remove('toast-show');
      toast.classList.add('toast-enter');
      setTimeout(() => toast.remove(), 250);
    }
  }, action ? 7000 : 4000);
}

// Global Confirmation Modal System
function showConfirm({ title, subtitle, message, confirmText = 'Đồng ý', confirmClass = 'bg-blue-600 hover:bg-blue-700', onConfirm }) {
  const modal = document.getElementById('confirm-modal');
  const titleEl = document.getElementById('confirm-title');
  const subtitleEl = document.getElementById('confirm-subtitle');
  const msgEl = document.getElementById('confirm-message');
  const acceptBtn = document.getElementById('confirm-accept-btn');
  const cancelBtn = document.getElementById('confirm-cancel-btn');

  titleEl.textContent = title;
  subtitleEl.textContent = subtitle || 'Vui lòng kiểm tra kỹ trước khi tiếp tục';
  msgEl.innerHTML = message;
  acceptBtn.textContent = confirmText;
  acceptBtn.className = `px-4 py-2 text-xs font-semibold text-white rounded-lg shadow-sm transition-colors ${confirmClass}`;

  modal.classList.remove('hidden');

  const cleanup = () => {
    modal.classList.add('hidden');
    acceptBtn.onclick = null;
    cancelBtn.onclick = null;
  };

  acceptBtn.onclick = () => {
    cleanup();
    if (onConfirm) onConfirm();
  };
  cancelBtn.onclick = cleanup;
}

const STUDENT_ALLOWED_VIEWS = ['student_portal', 'community', 'ulis_connection'];
const ADMIN_VIEWS = ADMIN_SIDEBAR_ITEMS.map(i => i.id).concat(['admin']);

// App Initialization
function initApp() {
  Storage.init();
  state.currentUser = Storage.getCurrentUser();
  const isStudentAccount = state.currentUser && state.currentUser.role === 'student';
  const isAdminAccount = state.currentUser && state.currentUser.role === 'admin';
  state.roleMode = isStudentAccount ? 'student' : Storage.getRoleMode(state.currentUser);
  const classId = state.currentUser && state.currentUser.role !== 'admin' ? state.currentUser.classId : '23E12';
  state.demoStudentId = isStudentAccount
    ? state.currentUser.studentId
    : Storage.getDemoStudentId(classId);
  if (isStudentAccount && !STUDENT_ALLOWED_VIEWS.includes(state.currentView)) {
    state.currentView = 'student_portal';
  }
  if (isAdminAccount && !ADMIN_VIEWS.includes(state.currentView)) {
    state.currentView = 'admin_dashboard';
  }
  registerP0Globals({ Storage, state, showToast, showConfirm, renderApp });
  registerP1Globals({ Storage, state, showToast, showConfirm, renderApp });
  registerP2Globals({ Storage, state, showToast, showConfirm, renderApp });
  registerV3Globals({ Storage, state, showToast, showConfirm, renderApp });
  registerV3Phase2Globals({ Storage, state, showToast, showConfirm, renderApp });
  renderApp();
}

// Main App Render
function renderApp() {
  window.renderApp = renderApp;
  window.state = state;
  const appContainer = document.getElementById('app');
  const rootContainer = document.getElementById('root');

  if (!state.currentUser) {
    if (rootContainer) rootContainer.classList.remove('hidden');
    if (appContainer) {
      appContainer.innerHTML = '';
      appContainer.classList.add('hidden');
    }
    return;
  }

  const isStudentAccount = state.currentUser.role === 'student';
  const isAdminAccount = state.currentUser.role === 'admin';
  const activeAdminUnit = isAdminAccount ? getAdminUnitForUser(state.currentUser) : null;
  if (isStudentAccount) {
    state.roleMode = 'student';
    state.demoStudentId = state.currentUser.studentId;
    if (!STUDENT_ALLOWED_VIEWS.includes(state.currentView)) {
      state.currentView = 'student_portal';
    }
  }
  if (isAdminAccount && state.roleMode !== 'student' && !ADMIN_VIEWS.includes(state.currentView)) {
    state.currentView = 'admin_dashboard';
  }

  // If pending verification and not admin
  if (state.currentUser.role === 'monitor' && state.currentUser.status === 'pending') {
    if (appContainer) appContainer.classList.remove('hidden');
    renderPendingVerificationView(appContainer);
    return;
  }

  if (appContainer) appContainer.classList.remove('hidden');

  const isPreviewingStudent = !isStudentAccount && state.roleMode === 'student';
  const studentTabItems = [
    { id: 'tasks', icon: 'fa-solid fa-list-check', label: 'Việc cần làm' },
    { id: 'announcements', icon: 'fa-solid fa-bullhorn', label: 'Thông báo lớp' },
    { id: 'polls', icon: 'fa-solid fa-square-poll-vertical', label: 'Khảo sát' },
    { id: 'activities', icon: 'fa-solid fa-calendar-plus', label: 'Đăng ký hoạt động' },
    { id: 'requests', icon: 'fa-solid fa-paper-plane', label: 'Gửi yêu cầu' },
    { id: 'profile', icon: 'fa-solid fa-id-card', label: 'Hồ sơ cá nhân' }
  ];

  // Full dashboard layout
  appContainer.innerHTML = `
    <!-- Top Header -->
    <header class="bg-[#003B71] text-white border-b border-blue-900 sticky top-0 z-30 shadow-md">
      <div class="px-4 lg:px-6 h-16 flex items-center justify-between gap-4">
        
        <!-- Left: Brand -->
        <div class="flex items-center gap-3 shrink-0">
          <button id="sidebar-toggle-btn" class="p-2 text-blue-200 hover:text-white hover:bg-blue-800 rounded-lg transition-colors">
            <i class="fa-solid fa-bars text-lg"></i>
          </button>
          <div class="flex items-center gap-3">
            <div class="w-10 h-10 rounded-lg bg-white flex items-center justify-center font-black text-[#003B71] text-lg shadow-sm border border-blue-100">
              U
            </div>
            <div>
              <div class="font-bold text-base leading-tight tracking-tight flex items-center gap-2">
                ULIS Class Monitor Hub
                <span class="text-[10px] font-semibold tracking-wider uppercase px-2 py-0.5 rounded bg-blue-800 text-blue-100 border border-blue-700">${isAdminAccount ? 'V3.0 Institutional' : 'ĐHQGHN'}</span>
              </div>
              <div class="text-xs text-blue-200 font-normal">${isStudentAccount ? 'Cổng thông tin Sinh viên' : isAdminAccount ? `${activeAdminUnit?.label || 'Cổng quản trị nhà trường'}` : 'Nền tảng số tự động hóa hành chính Lớp trưởng'}</div>
            </div>
          </div>
        </div>


        <!-- Right: Multi-Role Switcher, Profile & Actions -->
        <div class="flex items-center gap-2 sm:gap-2.5 shrink-0">
          ${isStudentAccount ? `
            <!-- Static Student Role Badge (locked to student mode) -->
            <div class="inline-flex items-center gap-1.5 px-3 py-1.5 rounded-lg bg-sky-600/90 border border-sky-400/70 text-[11px] font-bold text-white shadow-xs">
              <i class="fa-solid fa-graduation-cap text-[11px]"></i>
              <span class="hidden sm:inline">Chế độ Sinh viên</span>
              <span class="sm:hidden">Sinh viên</span>
            </div>
          ` : `
            <!-- V3.0 Multi-Role & 7 Admin Units Switcher -->
            <div class="hidden lg:flex items-center gap-1.5">
              <label for="v3-persona-select" class="text-[10px] font-bold uppercase tracking-wider text-blue-200 hidden xl:inline">Vai trò:</label>
              <select id="v3-persona-select" onchange="window.v3SwitchPersona(this.value)" class="px-2.5 py-1.5 rounded-lg bg-blue-950/90 border border-blue-600 text-[11px] font-bold text-white focus:outline-none cursor-pointer max-w-[215px]">
                <optgroup label="Người dùng lớp học">
                  <option value="loptruong_23e12" ${!isAdminAccount ? 'selected' : ''}>Lớp trưởng (Nguyễn Thu Hà · 23E12)</option>
                </optgroup>
                <optgroup label="7 nhóm Quản trị Nhà trường">
                  ${ADMIN_UNITS.map((u, i) => `
                    <option value="${u.username}" ${isAdminAccount && activeAdminUnit?.id === u.id ? 'selected' : ''}>
                      ${i + 1}. ${u.shortName}
                    </option>
                  `).join('')}
                </optgroup>
              </select>
            </div>

            <!-- Monitor / Student Preview Toggle -->
            <div class="hidden md:inline-flex items-center p-0.5 rounded-lg bg-blue-950/70 border border-blue-700/80 text-[11px] font-bold" role="group" aria-label="Xem trước giao diện Sinh viên">
              <button type="button" onclick="window.p0SetRoleMode('monitor')" class="px-2.5 py-1 rounded-md transition-all flex items-center gap-1 cursor-pointer ${!isPreviewingStudent ? 'bg-white text-[#003B71] shadow-xs' : 'text-blue-200 hover:text-white'}">
                <i class="fa-solid ${isAdminAccount ? 'fa-building-shield' : 'fa-user-tie'} text-[10px]"></i>
                <span>${isAdminAccount ? 'Quản trị' : 'Lớp trưởng'}</span>
              </button>
              <button type="button" onclick="window.p0SetRoleMode('student')" class="px-2.5 py-1 rounded-md transition-all flex items-center gap-1 cursor-pointer ${isPreviewingStudent ? 'bg-sky-500 text-white shadow-xs' : 'text-blue-200 hover:text-white'}">
                <i class="fa-solid fa-eye text-[10px]"></i>
                <span>Xem trước SV</span>
              </button>
            </div>

            <!-- Compact Role Switch for Mobile -->
            <button type="button" onclick="window.p0SetRoleMode('${isPreviewingStudent ? 'monitor' : 'student'}')" class="md:hidden inline-flex items-center gap-1 px-2 py-1.5 text-[11px] font-bold rounded-lg bg-sky-600 hover:bg-sky-500 text-white border border-sky-400 cursor-pointer" title="Chuyển chế độ / Xem trước Sinh viên">
              <i class="fa-solid ${isPreviewingStudent ? 'fa-user-tie' : 'fa-eye'}"></i>
              <span>${isPreviewingStudent ? 'Quản lý' : 'Xem SV'}</span>
            </button>
          `}

          <!-- User Card -->
          <div class="flex items-center gap-3 pl-2 border-l border-blue-800">
            <div class="text-right hidden sm:block">
              <div class="text-xs font-bold text-white flex items-center justify-end gap-1.5">
                ${state.currentUser.fullName}
                <i class="fa-solid fa-circle-check text-emerald-400 text-[11px]" title="Tài khoản đã xác minh"></i>
              </div>
              <div class="text-[11px] text-blue-200 font-mono-num">
                ${state.currentUser.studentId} · ${isAdminAccount ? (activeAdminUnit?.shortName || 'Quản trị viên') : isStudentAccount ? `Sinh viên · ${state.currentUser.classId}` : `Lớp trưởng · ${state.currentUser.classId}`}
              </div>
            </div>
            <div class="w-9 h-9 rounded-full bg-blue-700 text-white font-bold text-sm flex items-center justify-center border-2 border-blue-300 shadow-inner">
              ${state.currentUser.fullName.charAt(0)}
            </div>
            <button id="logout-btn" class="p-2 text-blue-200 hover:text-white hover:bg-blue-800 rounded-lg transition-colors cursor-pointer" title="Đăng xuất">
              <i class="fa-solid fa-right-from-bracket"></i>
            </button>
          </div>
        </div>
      </div>
    </header>

    <!-- Main Workspace Container -->
    <div class="flex-1 flex overflow-hidden">
      <!-- Collapsible & Resizable Sidebar -->
      <aside id="app-sidebar" style="width: ${state.sidebarOpen ? state.sidebarWidth : 80}px;" class="bg-white border-r border-slate-200 transition-[width] duration-200 flex flex-col shrink-0 select-none z-20 overflow-hidden max-w-[75vw]">
        <div class="p-3 flex-1 flex flex-col gap-0.5 overflow-y-auto overflow-x-hidden">
          ${isStudentAccount ? `
            <!-- Student-Only Navigation -->
            <div class="px-3 pt-1 pb-1.5 text-[10px] font-bold uppercase tracking-wider text-slate-400 truncate ${!state.sidebarOpen ? 'text-center' : ''}">
              ${state.sidebarOpen ? 'Cổng thông tin Sinh viên' : '•'}
            </div>
            ${studentTabItems.map(item => {
              const isTabActive = state.currentView === 'student_portal' && (state.studentPortalTab || 'tasks') === item.id;
              return `
                <button type="button" onclick="window.p1SetStudentTabAndView('${item.id}')" class="w-full flex items-center gap-3 px-3 py-2 rounded-lg text-sm font-medium transition-all cursor-pointer ${
                  isTabActive
                    ? 'bg-[#0284C7] text-white shadow-sm'
                    : 'text-slate-600 hover:text-slate-900 hover:bg-slate-100'
                }">
                  <i class="${item.icon} w-5 text-center text-base ${isTabActive ? 'text-white' : 'text-sky-600'}"></i>
                  ${state.sidebarOpen ? `<span class="flex-1 text-left truncate">${item.label}</span>` : ''}
                </button>
              `;
            }).join('')}

            <div class="mt-3 pt-3 border-t border-slate-100 px-3 pb-1.5 text-[10px] font-bold uppercase tracking-wider text-slate-400 truncate ${!state.sidebarOpen ? 'text-center' : ''}">
              ${state.sidebarOpen ? 'Kết nối & Cộng đồng' : '•'}
            </div>
            ${renderNavItem('community', 'fa-solid fa-comments', 'Cộng đồng lớp', 'Cộng đồng')}
            ${renderNavItem('ulis_connection', 'fa-solid fa-globe', 'Kết nối ULIS', 'Kết nối ULIS')}
          ` : isAdminAccount ? `
            <!-- V3.0 Institutional Admin Sidebar (Exact 10-Item Structure) -->
            <div class="px-3 pt-1 pb-1.5 text-[10px] font-bold uppercase tracking-wider text-slate-400 truncate ${!state.sidebarOpen ? 'text-center' : ''}">
              ${state.sidebarOpen ? `Quản trị · ${activeAdminUnit?.shortName || 'Đơn vị'}` : '•'}
            </div>
            ${ADMIN_SIDEBAR_ITEMS.filter(item => !item.superAdminOnly || activeAdminUnit?.isSuperAdmin).map(item => {
              const badge = getAdminSidebarBadge(item.id, activeAdminUnit);
              const isActive = !isPreviewingStudent && (state.currentView === item.id || (item.id === 'admin_orgs' && state.currentView === 'admin'));
              return `
                <button type="button" data-view="${item.id}" class="nav-item-btn w-full flex items-center gap-2.5 px-3 py-2 rounded-lg text-[13px] font-medium transition-all cursor-pointer ${
                  isActive
                    ? 'bg-[#003B71] text-white shadow-sm'
                    : 'text-slate-600 hover:text-slate-900 hover:bg-slate-100'
                }">
                  <i class="${item.icon} w-4 text-center text-sm ${isActive ? 'text-white' : 'text-slate-500'}"></i>
                  ${state.sidebarOpen ? `
                    <span class="flex-1 text-left truncate">${item.num}. ${item.label}</span>
                    ${badge}
                  ` : ''}
                </button>
              `;
            }).join('')}

            <div class="mt-3 pt-3 border-t border-slate-100 px-3 pb-1.5 text-[10px] font-bold uppercase tracking-wider text-slate-400 truncate ${!state.sidebarOpen ? 'text-center' : ''}">
              ${state.sidebarOpen ? 'Kiểm thử nhanh' : '•'}
            </div>
            <button type="button" onclick="window.p0SetRoleMode('student')" class="w-full flex items-center gap-2.5 px-3 py-2 rounded-lg text-[13px] font-medium transition-all cursor-pointer ${isPreviewingStudent ? 'bg-sky-600 text-white shadow-sm' : 'text-slate-600 hover:text-slate-900 hover:bg-slate-100'}">
              <i class="fa-solid fa-eye w-4 text-center text-sm ${isPreviewingStudent ? 'text-white' : 'text-sky-600'}"></i>
              ${state.sidebarOpen ? `<span class="flex-1 text-left truncate">Xem trước Cổng SV</span>` : ''}
            </button>
            <button type="button" onclick="window.v3SwitchPersona('loptruong_23e12')" class="w-full flex items-center gap-2.5 px-3 py-2 rounded-lg text-[13px] font-medium text-slate-600 hover:text-slate-900 hover:bg-slate-100 transition-all cursor-pointer">
              <i class="fa-solid fa-user-tie w-4 text-center text-sm text-[#1D4ED8]"></i>
              ${state.sidebarOpen ? `<span class="flex-1 text-left truncate">Về Chế độ Lớp trưởng</span>` : ''}
            </button>
          ` : `
            <!-- Group 1: Điều hành chung -->
            <div class="px-3 pt-1 pb-1.5 text-[10px] font-bold uppercase tracking-wider text-slate-400 truncate ${!state.sidebarOpen ? 'text-center' : ''}">
              ${state.sidebarOpen ? 'Điều hành chung' : '•'}
            </div>
            ${renderNavItem('dashboard', 'fa-solid fa-gauge-high', 'Tổng quan điều hành', 'Tổng quan')}
            ${renderNavItem('tasks', 'fa-solid fa-list-check', 'Quản lý công việc', 'Công việc', getTasksBadge())}

            <!-- Group 2: Nghiệp vụ hành chính -->
            <div class="mt-3 pt-3 border-t border-slate-100 px-3 pb-1.5 text-[10px] font-bold uppercase tracking-wider text-slate-400 truncate ${!state.sidebarOpen ? 'text-center' : ''}">
              ${state.sidebarOpen ? 'Nghiệp vụ hành chính' : '•'}
            </div>
            ${renderNavItem('roster', 'fa-solid fa-users-line', 'Danh sách lớp', 'Danh sách', getRosterBadge())}
            ${renderNavItem('attendance', 'fa-solid fa-clipboard-check', 'Theo dõi Chuyên cần', 'Chuyên cần', getAttendanceWarningBadge())}
            ${renderNavItem('drl', 'fa-solid fa-award', 'Chấm Điểm Rèn Luyện', 'Điểm ĐRL', getDrlBadge())}
            ${renderNavItem('documents', 'fa-solid fa-file-signature', 'Hồ sơ Đại hội Chi hội', 'Đại hội')}
            ${renderNavItem('signature', 'fa-solid fa-pen-nib', 'Chữ ký số', 'Chữ ký')}
            ${renderNavItem('faculty', 'fa-solid fa-address-book', 'Danh bạ Giảng viên', 'Giảng viên')}

            <!-- Group 3: Kết nối & Cộng đồng -->
            <div class="mt-3 pt-3 border-t border-slate-100 px-3 pb-1.5 text-[10px] font-bold uppercase tracking-wider text-slate-400 truncate ${!state.sidebarOpen ? 'text-center' : ''}">
              ${state.sidebarOpen ? 'Kết nối & Cộng đồng' : '•'}
            </div>
            ${renderNavItem('student_hub', 'fa-solid fa-calendar-plus', 'Hoạt động & Khảo sát SV', 'Hoạt động SV', getStudentRequestsBadge())}
            <button type="button" onclick="window.p0SetRoleMode('student')" class="w-full flex items-center gap-3 px-3 py-2 rounded-lg text-sm font-medium transition-all cursor-pointer ${isPreviewingStudent ? 'bg-sky-600 text-white shadow-sm' : 'text-slate-600 hover:text-slate-900 hover:bg-slate-100'}">
              <i class="fa-solid fa-eye w-5 text-center text-base ${isPreviewingStudent ? 'text-white' : 'text-sky-600'}"></i>
              ${state.sidebarOpen ? `
                <span class="flex-1 text-left truncate">Xem trước Cổng SV</span>
              ` : ''}
            </button>
            ${renderNavItem('ulis_connection', 'fa-solid fa-globe', 'Kết nối ULIS', 'Kết nối ULIS')}
            ${renderNavItem('community', 'fa-solid fa-comments', 'Cộng đồng lớp', 'Cộng đồng')}

            <!-- Group 4: Phát triển & AI -->
            <div class="mt-3 pt-3 border-t border-slate-100 px-3 pb-1.5 text-[10px] font-bold uppercase tracking-wider text-slate-400 truncate ${!state.sidebarOpen ? 'text-center' : ''}">
              ${state.sidebarOpen ? 'Phát triển & AI' : '•'}
            </div>
            ${renderNavItem('leadership', 'fa-solid fa-compass', 'Phát triển lãnh đạo', 'Lãnh đạo')}
            ${renderNavItem('assistant', 'fa-solid fa-wand-magic-sparkles', 'Trợ lý thông minh', 'Trợ lý AI')}
          `}
        </div>

        <!-- Sidebar Footer Status -->
        <div class="p-3 border-t border-slate-100 text-xs text-slate-500 bg-slate-50">
          ${state.sidebarOpen ? `
            <div class="flex items-center justify-between text-[11px] gap-1">
              <span class="text-slate-600 font-medium truncate">Bảo mật RBAC</span>
              <span class="text-emerald-700 font-semibold flex items-center gap-1 shrink-0">
                <i class="fa-solid fa-lock text-[10px]"></i> Đã kích hoạt
              </span>
            </div>
            <div class="text-[10px] text-slate-400 mt-0.5 truncate">Dữ liệu lưu trữ cục bộ dùng chung</div>
          ` : `
            <div class="text-center text-emerald-700" title="Bảo mật RBAC đang hoạt động">
              <i class="fa-solid fa-lock text-xs"></i>
            </div>
          `}
        </div>
      </aside>

      <!-- Drag-to-Resize Handle -->
      <div id="sidebar-resizer" role="separator" aria-orientation="vertical" aria-label="Kéo để điều chỉnh độ rộng thanh chức năng" title="Kéo trái/phải để điều chỉnh độ rộng (Nháy đúp để đặt lại mặc định)" class="w-2 -ml-1 -mr-1 cursor-col-resize shrink-0 z-30 relative group flex items-center justify-center select-none touch-none">
        <div class="w-0.5 h-full bg-transparent group-hover:bg-[#003B71]/40 transition-colors"></div>
        <div class="absolute top-1/2 -translate-y-1/2 w-1 h-10 rounded-full bg-slate-300/80 group-hover:bg-[#003B71] group-hover:h-14 transition-all shadow-2xs"></div>
      </div>

      <!-- Center Main Content Viewport -->
      <main class="flex-1 min-w-0 overflow-y-auto bg-slate-50 p-4 lg:p-6" id="main-viewport">
        ${renderSystemBannerIfActive()}
        ${renderCurrentViewContent()}
      </main>
    </div>

    ${renderTaskDetailDrawer({ Storage, state })}
  `;

  attachGlobalEvents();
  attachViewSpecificEvents();
}

function renderNavItem(viewId, icon, label, shortLabel, badgeHtml = '') {
  const isStudentAccount = state.currentUser && state.currentUser.role === 'student';
  const isActive = isStudentAccount ? state.currentView === viewId : (state.roleMode !== 'student' && state.currentView === viewId);
  return `
    <button data-view="${viewId}" class="nav-item-btn w-full flex items-center gap-3 px-3 py-2 rounded-lg text-sm font-medium transition-all cursor-pointer ${
      isActive 
        ? 'bg-[#003B71] text-white shadow-sm' 
        : 'text-slate-600 hover:text-slate-900 hover:bg-slate-100'
    }">
      <i class="${icon} w-5 text-center text-base ${isActive ? 'text-white' : 'text-slate-500'}"></i>
      ${state.sidebarOpen ? `
        <span class="flex-1 text-left truncate">${label}</span>
        ${badgeHtml}
      ` : ''}
    </button>
  `;
}

function getTasksBadge() {
  if (!state.currentUser) return '';
  const classId = state.currentUser.role === 'admin' ? '23E12' : state.currentUser.classId;
  const stats = Storage.computeTaskStats(classId);
  if (stats.overdue > 0) {
    return `<span class="px-1.5 py-0.5 text-[10px] font-bold rounded bg-red-100 text-red-700 border border-red-200 font-mono-num">${stats.overdue} trễ</span>`;
  }
  if (stats.activeCount > 0) {
    return `<span class="px-1.5 py-0.5 text-[10px] font-bold rounded bg-indigo-50 text-indigo-700 border border-indigo-200 font-mono-num">${stats.activeCount}</span>`;
  }
  return '';
}

function getStudentRequestsBadge() {
  if (!state.currentUser) return '';
  const classId = state.currentUser.role === 'admin' ? '23E12' : state.currentUser.classId;
  const pending = Storage.getStudentRequests(classId).filter(r => r.status !== 'resolved').length;
  if (pending > 0) {
    return `<span class="px-1.5 py-0.5 text-[10px] font-bold rounded bg-sky-100 text-sky-800 border border-sky-200 font-mono-num">${pending}</span>`;
  }
  return '';
}

function getRosterBadge() {
  if (!state.currentUser) return '';
  const classId = state.currentUser.role === 'admin' ? '23E12' : state.currentUser.classId;
  const students = Storage.getStudents(classId);
  const customCols = Storage.getCustomColumns(classId);
  const validation = Storage.validateStudentRoster(students, customCols);
  if (validation.invalidCount > 0) {
    return `<span class="px-1.5 py-0.5 text-[10px] font-bold rounded bg-red-100 text-red-700 border border-red-200">${validation.invalidCount} lỗi</span>`;
  }
  return '';
}

function getAttendanceWarningBadge() {
  const classId = state.currentUser.role === 'admin' ? '23E12' : state.currentUser.classId;
  const store = Storage.getAttendanceStore(classId);
  let riskCount = 0;
  store.courses.forEach(att => {
    const records = att.records || {};
    const totalWeeks = att.totalWeeks || 15;
    const threshold = att.absenceThresholdPct || 20;
    Object.values(records).forEach(arr => {
      const unexcused = arr.filter(x => x === 'U').length;
      const excused = arr.filter(x => x === 'A').length;
      const lates = arr.filter(x => x === 'L').length;
      const totalAbsent = unexcused + excused + (lates * 0.5);
      if (Math.round((totalAbsent / totalWeeks) * 100) >= threshold) {
        riskCount++;
      }
    });
  });
  if (riskCount > 0) {
    return `<span class="px-1.5 py-0.5 text-[10px] font-bold rounded bg-red-100 text-red-700 border border-red-200">${riskCount} nguy cơ</span>`;
  }
  return '';
}

function getDrlBadge() {
  const classId = state.currentUser.role === 'admin' ? '23E12' : state.currentUser.classId;
  const drlList = Storage.getDrl(classId);
  let issueCount = 0;
  drlList.forEach(item => {
    const check = Storage.validateDrlRecord(item);
    if (!check.isValid) issueCount++;
  });
  if (issueCount > 0) {
    return `<span class="px-1.5 py-0.5 text-[10px] font-bold rounded bg-red-100 text-red-700 border border-red-200">${issueCount} cần rà</span>`;
  }
  return '';
}

function getPendingMonitorsBadge() {
  const pending = Storage.getUsers().filter(u => u.status === 'pending');
  if (pending.length > 0) {
    return `<span class="px-1.5 py-0.5 text-[10px] font-bold rounded bg-blue-100 text-blue-700 border border-blue-200">${pending.length}</span>`;
  }
  return '';
}

function getAdminSidebarBadge(itemId, unit) {
  const all = Storage.getInstitutionalRequests();
  const scoped = (!unit || unit.isSuperAdmin)
    ? all
    : (unit.id === 'cvht' && Array.isArray(unit.classScope))
      ? all.filter(r => r.assignedUnitId === 'cvht' || unit.classScope.includes(r.classId))
      : (unit.id === 'khoa_anh')
        ? all.filter(r => r.assignedUnitId === 'khoa_anh' || r.faculty === 'Khoa NN&VH Anh')
        : all.filter(r => r.assignedUnitId === unit.id);

  if (itemId === 'admin_requests') {
    const pending = scoped.filter(r => r.status === 'pending').length;
    if (pending > 0) return `<span class="px-1.5 py-0.5 text-[10px] font-bold rounded bg-sky-100 text-sky-800 border border-sky-200 font-mono-num">${pending}</span>`;
  }
  if (itemId === 'admin_routing') {
    const overdue = all.filter(r => Storage.isRequestOverdue(r)).length;
    if (overdue > 0) return `<span class="px-1.5 py-0.5 text-[10px] font-bold rounded bg-red-100 text-red-700 border border-red-200 font-mono-num">${overdue} trễ</span>`;
  }
  if (itemId === 'admin_monitoring') {
    const highRisk = Storage.getManagedClassesOverview().filter(c => c.riskLevel === 'high').length;
    if (highRisk > 0) return `<span class="px-1.5 py-0.5 text-[10px] font-bold rounded bg-red-100 text-red-700 border border-red-200 font-mono-num">${highRisk}</span>`;
  }
  if (itemId === 'admin_workflows') {
    const activeWfCount = Storage.getWorkflows().filter(w => w.status !== 'completed').length;
    if (activeWfCount > 0) return `<span class="px-1.5 py-0.5 text-[10px] font-bold rounded bg-indigo-50 text-indigo-700 border border-indigo-200 font-mono-num">${activeWfCount}</span>`;
  }
  if (itemId === 'admin_kb') {
    const activeKbCount = Storage.getKnowledgeBase().filter(k => k.status === 'active').length;
    if (activeKbCount > 0) return `<span class="px-1.5 py-0.5 text-[10px] font-bold rounded bg-emerald-50 text-emerald-700 border border-emerald-200 font-mono-num">${activeKbCount}</span>`;
  }
  return '';
}

function renderSystemBannerIfActive() {
  const banner = Storage.getSystemBanner();
  if (!banner || !banner.active || !String(banner.message || '').trim()) return '';
  const isCritical = banner.severity === 'critical';
  const wrapCls = isCritical
    ? 'bg-red-50 border-red-200 text-red-900'
    : 'bg-blue-50 border-blue-200 text-[#003B71]';
  const iconCls = isCritical
    ? 'fa-solid fa-triangle-exclamation text-red-600'
    : 'fa-solid fa-bullhorn text-[#1D4ED8]';
  const label = isCritical ? 'Cảnh báo bảo trì hệ thống' : 'Thông báo hệ thống';
  return `
    <div class="mb-4 px-4 py-3 rounded-xl border ${wrapCls} flex items-start gap-3 shadow-xs">
      <i class="${iconCls} mt-0.5 shrink-0"></i>
      <div class="text-xs leading-relaxed flex-1">
        <span class="font-bold mr-1.5">${label}:</span>${escHtml(banner.message)}
      </div>
    </div>
  `;
}

// Router for Views
function renderCurrentViewContent() {
  const isStudentAccount = state.currentUser && state.currentUser.role === 'student';
  if (isStudentAccount) {
    if (state.currentView === 'community') {
      return renderCommunityView({ Storage, state });
    }
    if (state.currentView === 'ulis_connection') {
      return renderUlisConnectionView({ Storage, state });
    }
    return renderStudentPortalP1View({ Storage, state });
  }
  if (state.roleMode === 'student') {
    return renderStudentPortalP1View({ Storage, state });
  }
  switch (state.currentView) {
    case 'admin_dashboard':
      return renderAdminDashboardV3({ Storage, state });
    case 'admin_requests':
      return renderAdminRequestsV3({ Storage, state });
    case 'admin_routing':
      return renderAdminRoutingV3({ Storage, state });
    case 'admin_announcements':
      return renderAdminAnnouncementsV3({ Storage, state });
    case 'admin_monitoring':
      return renderAdminMonitoringV3({ Storage, state });
    case 'admin_workflows':
      return renderAdminWorkflowsV3({ Storage, state });
    case 'admin_analytics':
      return renderAdminAnalyticsV3({ Storage, state });
    case 'admin_kb':
      return renderAdminKbV3({ Storage, state });
    case 'admin_orgs':
      return renderAdminOrgsV3({ Storage, state });
    case 'admin_settings':
      return renderAdminSettingsV3({ Storage, state });
    case 'dashboard':
      return renderDashboardV2View({ Storage, state });
    case 'tasks':
      return renderTasksView({ Storage, state });
    case 'student_hub':
      return renderMonitorStudentHubView({ Storage, state });
    case 'ulis_connection':
      return renderUlisConnectionView({ Storage, state });
    case 'community':
      return renderCommunityView({ Storage, state });
    case 'leadership':
      return renderLeadershipView({ Storage, state });
    case 'assistant':
      return renderSmartAssistantView({ Storage, state });
    case 'roster':
      return renderRosterView();
    case 'attendance':
      return renderAttendanceView();
    case 'drl':
      return renderDrlView();
    case 'documents':
      return renderDocumentsView();
    case 'signature':
      return renderSignatureView();
    case 'faculty':
      return renderFacultyView();
    case 'admin':
      return renderAdminView();
    default:
      return renderDashboardV2View({ Storage, state });
  }
}

// Global Event Attachments
function attachGlobalEvents() {
  const toggleBtn = document.getElementById('sidebar-toggle-btn');
  if (toggleBtn) {
    toggleBtn.onclick = () => {
      state.sidebarOpen = !state.sidebarOpen;
      localStorage.setItem('ulis_sidebar_open', String(state.sidebarOpen));
      renderApp();
    };
  }

  const resizer = document.getElementById('sidebar-resizer');
  const sidebarEl = document.getElementById('app-sidebar');
  if (resizer && sidebarEl) {
    resizer.ondblclick = () => {
      state.sidebarOpen = true;
      state.sidebarWidth = DEFAULT_SIDEBAR_WIDTH;
      localStorage.setItem('ulis_sidebar_open', 'true');
      localStorage.setItem('ulis_sidebar_width', String(DEFAULT_SIDEBAR_WIDTH));
      renderApp();
      showToast('Đã đặt lại độ rộng thanh chức năng về mặc định (256px)', 'info');
    };

    resizer.onpointerdown = (e) => {
      if (e.button !== 0 && e.pointerType === 'mouse') return;
      e.preventDefault();

      const startX = e.clientX;
      const startOpen = state.sidebarOpen;
      const startWidth = startOpen ? state.sidebarWidth : 80;
      let latestWidth = startWidth;
      let shouldCollapse = !startOpen;

      sidebarEl.classList.remove('transition-[width]', 'duration-200');
      document.body.classList.add('cursor-col-resize', 'select-none');

      // Floating width indicator badge while dragging
      const widthBadge = document.createElement('div');
      widthBadge.className = 'fixed z-50 px-2 py-0.5 rounded bg-[#003B71] text-white text-[11px] font-mono-num font-bold shadow-md pointer-events-none';
      widthBadge.style.left = `${Math.max(12, startWidth + 10)}px`;
      widthBadge.style.top = `${Math.max(70, Math.min(window.innerHeight - 40, e.clientY - 12))}px`;
      widthBadge.textContent = startOpen ? `${startWidth}px` : 'Thu gọn (80px)';
      document.body.appendChild(widthBadge);

      const onPointerMove = (moveEvt) => {
        const deltaX = moveEvt.clientX - startX;
        const rawWidth = startWidth + deltaX;

        if (rawWidth < 120) {
          shouldCollapse = true;
          latestWidth = 80;
          sidebarEl.style.width = '80px';
          widthBadge.textContent = 'Thu gọn (80px)';
          widthBadge.style.left = '90px';
        } else {
          shouldCollapse = false;
          const maxAllowed = Math.max(MIN_SIDEBAR_WIDTH, Math.min(MAX_SIDEBAR_WIDTH, Math.floor(window.innerWidth * 0.6)));
          const clamped = Math.max(MIN_SIDEBAR_WIDTH, Math.min(maxAllowed, Math.round(rawWidth)));
          latestWidth = clamped;
          sidebarEl.style.width = `${clamped}px`;
          widthBadge.textContent = `${clamped}px`;
          widthBadge.style.left = `${clamped + 10}px`;
        }
        widthBadge.style.top = `${Math.max(70, Math.min(window.innerHeight - 40, moveEvt.clientY - 12))}px`;
      };

      const finishResize = () => {
        window.removeEventListener('pointermove', onPointerMove);
        window.removeEventListener('pointerup', finishResize);
        window.removeEventListener('pointercancel', finishResize);
        document.body.classList.remove('cursor-col-resize', 'select-none');
        widthBadge.remove();

        if (shouldCollapse) {
          state.sidebarOpen = false;
          localStorage.setItem('ulis_sidebar_open', 'false');
        } else {
          state.sidebarOpen = true;
          state.sidebarWidth = Math.max(MIN_SIDEBAR_WIDTH, Math.min(MAX_SIDEBAR_WIDTH, latestWidth));
          localStorage.setItem('ulis_sidebar_open', 'true');
          localStorage.setItem('ulis_sidebar_width', String(state.sidebarWidth));
        }
        renderApp();
      };

      window.addEventListener('pointermove', onPointerMove);
      window.addEventListener('pointerup', finishResize);
      window.addEventListener('pointercancel', finishResize);
    };
  }

  const logoutBtn = document.getElementById('logout-btn');
  if (logoutBtn) {
    logoutBtn.onclick = () => {
      showConfirm({
        title: 'Đăng xuất tài khoản',
        message: 'Bạn có chắc chắn muốn đăng xuất khỏi hệ thống ULIS Class Monitor Hub?',
        confirmText: 'Đăng xuất ngay',
        confirmClass: 'bg-red-600 hover:bg-red-700',
        onConfirm: () => {
          Storage.setCurrentUser(null);
          state.currentUser = null;
          showToast('Đã đăng xuất thành công', 'info');
          window.dispatchEvent(new CustomEvent('ulis:auth-change'));
          renderApp();
        }
      });
    };
  }


  const switchBtn = document.getElementById('quick-switch-btn');
  if (switchBtn) {
    switchBtn.onclick = () => {
      if (state.currentUser.role === 'student') {
        showToast('Tài khoản Sinh viên không thể chuyển sang vai trò Lớp trưởng hoặc Quản trị viên', 'crimson');
        return;
      }
      if (state.currentUser.role === 'admin') {
        const monitorUser = Storage.getUsers().find(u => u.username === 'loptruong_23e12');
        Storage.setCurrentUser(monitorUser);
        state.currentUser = monitorUser;
        state.roleMode = 'monitor';
        Storage.setRoleMode('monitor', monitorUser);
        showToast('Đã chuyển sang tài khoản Lớp trưởng Nguyễn Thu Hà (Lớp 23E12)', 'success');
      } else {
        const adminUser = Storage.getUsers().find(u => u.username === 'admin_cthssv');
        Storage.setCurrentUser(adminUser);
        state.currentUser = adminUser;
        state.roleMode = 'monitor';
        Storage.setRoleMode('monitor', adminUser);
        showToast('Đã chuyển sang tài khoản Quản trị viên Phòng CT&CTHSSV', 'success');
      }
      renderApp();
    };
  }

  // Navigation Items
  document.querySelectorAll('.nav-item-btn').forEach(btn => {
    btn.onclick = () => {
      const targetView = btn.dataset.view;
      if (!targetView) return;
      const isStudentAccount = state.currentUser && state.currentUser.role === 'student';
      if (isStudentAccount) {
        if (!STUDENT_ALLOWED_VIEWS.includes(targetView)) {
          showToast('Tài khoản Sinh viên chỉ được phép truy cập khu vực dành cho Sinh viên', 'crimson');
          return;
        }
        state.roleMode = 'student';
        state.currentView = targetView;
        renderApp();
        return;
      }
      if (state.roleMode === 'student') {
        Storage.setRoleMode('monitor', state.currentUser);
        state.roleMode = 'monitor';
      }
      state.currentView = targetView;
      renderApp();
    };
  });
}

// -------------------------------------------------------------
// MODULE 7.1: AUTHENTICATION, REGISTRATION & PENDING VIEW
// -------------------------------------------------------------
function renderAuthView(container) {
  container.innerHTML = `
    <div class="min-h-screen bg-slate-100 flex flex-col justify-center items-center p-4">
      <div class="max-w-xl w-full bg-white rounded-2xl shadow-xl border border-slate-200 overflow-hidden">
        
        <!-- Header Banner -->
        <div class="bg-[#003B71] text-white p-6 sm:p-8 text-center relative">
          <div class="inline-flex w-16 h-16 rounded-xl bg-white text-[#003B71] font-black text-2xl items-center justify-center shadow-lg border border-blue-100 mb-3">
            ULIS
          </div>
          <h1 class="text-xl sm:text-2xl font-bold tracking-tight">ULIS Class Monitor Hub</h1>
          <p class="text-xs sm:text-sm text-blue-200 mt-1 max-w-md mx-auto">
            Hệ sinh thái số hóa & tự động hóa nghiệp vụ hành chính dành cho Cán bộ Lớp Trường Đại học Ngoại ngữ – ĐHQGHN
          </p>
        </div>

        <!-- Quick Demo Login Strip -->
        <div class="bg-blue-50/70 border-b border-blue-100 p-4">
          <div class="text-xs font-bold text-blue-900 mb-2 flex items-center gap-1.5">
            <i class="fa-solid fa-bolt text-blue-600"></i> Đăng nhập nhanh kiểm thử ngay (1-Click Test):
          </div>
          <div class="grid grid-cols-1 sm:grid-cols-2 gap-2">
            <button id="quick-demo-monitor" class="px-3 py-2 text-xs font-semibold rounded-lg bg-blue-600 hover:bg-blue-700 text-white transition-all shadow-sm flex items-center justify-center gap-2">
              <i class="fa-solid fa-user-check"></i>
              <span>Lớp trưởng (Nguyễn Thu Hà - 23E12)</span>
            </button>
            <button id="quick-demo-admin" class="px-3 py-2 text-xs font-semibold rounded-lg bg-white hover:bg-blue-100 text-blue-800 border border-blue-300 transition-all flex items-center justify-center gap-2">
              <i class="fa-solid fa-user-shield text-blue-700"></i>
              <span>Quản trị viên (P.CT&CTHSSV)</span>
            </button>
          </div>
        </div>

        <!-- Tab Selector: Login vs Register -->
        <div class="p-6 sm:p-8">
          <div class="flex border-b border-slate-200 mb-6">
            <button id="tab-login-btn" class="flex-1 pb-3 text-sm font-bold border-b-2 border-[#003B71] text-[#003B71]">
              Đăng nhập tài khoản
            </button>
            <button id="tab-register-btn" class="flex-1 pb-3 text-sm font-semibold border-b-2 border-transparent text-slate-500 hover:text-slate-800">
              Đăng ký Cán bộ Lớp mới
            </button>
          </div>

          <!-- Login Form -->
          <div id="auth-login-panel">
            <form id="login-form" class="space-y-4">
              <div>
                <label class="block text-xs font-bold text-slate-700 uppercase mb-1">Tên tài khoản</label>
                <div class="relative">
                  <i class="fa-solid fa-user absolute left-3 top-3 text-slate-400 text-sm"></i>
                  <input type="text" id="login-username" required value="loptruong_23e12" class="w-full pl-9 pr-3 py-2.5 text-sm bg-slate-50 border border-slate-300 rounded-lg focus:outline-none focus:border-blue-600 focus:bg-white transition-colors" placeholder="Nhập tên đăng nhập">
                </div>
              </div>

              <div>
                <label class="block text-xs font-bold text-slate-700 uppercase mb-1">Mật khẩu</label>
                <div class="relative">
                  <i class="fa-solid fa-lock absolute left-3 top-3 text-slate-400 text-sm"></i>
                  <input type="password" id="login-password" required value="ulis" class="w-full pl-9 pr-3 py-2.5 text-sm bg-slate-50 border border-slate-300 rounded-lg focus:outline-none focus:border-blue-600 focus:bg-white transition-colors" placeholder="••••••••">
                </div>
              </div>

              <div id="login-error-banner" class="hidden p-3 bg-red-50 border border-red-200 rounded-lg text-xs text-red-700"></div>

              <button type="submit" class="w-full py-2.5 px-4 bg-[#003B71] hover:bg-blue-800 text-white font-bold text-sm rounded-lg shadow-md transition-colors mt-2 cursor-pointer flex items-center justify-center gap-2">
                <span>Đăng nhập vào Hệ thống</span>
                <i class="fa-solid fa-arrow-right text-xs"></i>
              </button>
            </form>
          </div>

          <!-- Register Form -->
          <div id="auth-register-panel" class="hidden">
            <form id="register-form" class="space-y-3">
              <div class="grid grid-cols-1 sm:grid-cols-2 gap-3">
                <div>
                  <label class="block text-[11px] font-bold text-slate-700 uppercase mb-1">Họ và tên *</label>
                  <input type="text" id="reg-name" required placeholder="Nguyễn Văn A" class="w-full px-3 py-2 text-xs bg-slate-50 border border-slate-300 rounded-lg focus:outline-none focus:border-blue-600">
                </div>
                <div>
                  <label class="block text-[11px] font-bold text-slate-700 uppercase mb-1">Mã sinh viên (MSSV) *</label>
                  <input type="text" id="reg-mssv" required placeholder="23040xxx" class="w-full px-3 py-2 text-xs bg-slate-50 border border-slate-300 rounded-lg focus:outline-none focus:border-blue-600">
                </div>
              </div>

              <div class="grid grid-cols-1 sm:grid-cols-2 gap-3">
                <div>
                  <label class="block text-[11px] font-bold text-slate-700 uppercase mb-1">Ngày sinh *</label>
                  <input type="date" id="reg-dob" required class="w-full px-3 py-2 text-xs bg-slate-50 border border-slate-300 rounded-lg focus:outline-none focus:border-blue-600">
                </div>
                <div>
                  <label class="block text-[11px] font-bold text-slate-700 uppercase mb-1">Chi đoàn / Lớp *</label>
                  <input type="text" id="reg-class" required placeholder="Ví dụ: 23E12, 23G4" class="w-full px-3 py-2 text-xs bg-slate-50 border border-slate-300 rounded-lg focus:outline-none focus:border-blue-600">
                </div>
              </div>

              <div>
                <label class="block text-[11px] font-bold text-slate-700 uppercase mb-1">Khoa / Bộ môn trực thuộc *</label>
                <select id="reg-faculty" class="w-full px-3 py-2 text-xs bg-slate-50 border border-slate-300 rounded-lg focus:outline-none focus:border-blue-600">
                  <option value="Khoa Ngôn ngữ và Văn hóa Anh">Khoa Ngôn ngữ và Văn hóa Anh</option>
                  <option value="Khoa NN&VH Đức">Khoa Ngôn ngữ & Văn hóa Đức</option>
                  <option value="Khoa NN&VH Nhật Bản">Khoa Ngôn ngữ & Văn hóa Nhật Bản</option>
                  <option value="Khoa NN&VH Hàn Quốc">Khoa Ngôn ngữ & Văn hóa Hàn Quốc</option>
                  <option value="Khoa NN&VH Trung Quốc">Khoa Ngôn ngữ & Văn hóa Trung Quốc</option>
                  <option value="Khoa NN&VH Pháp">Khoa Ngôn ngữ & Văn hóa Pháp</option>
                </select>
              </div>

              <div class="grid grid-cols-1 sm:grid-cols-2 gap-3">
                <div>
                  <label class="block text-[11px] font-bold text-slate-700 uppercase mb-1">Số điện thoại *</label>
                  <input type="tel" id="reg-phone" required placeholder="0912xxxxxx" class="w-full px-3 py-2 text-xs bg-slate-50 border border-slate-300 rounded-lg focus:outline-none focus:border-blue-600">
                </div>
                <div>
                  <label class="block text-[11px] font-bold text-slate-700 uppercase mb-1">Email (@vnu.edu.vn) *</label>
                  <input type="email" id="reg-email" required placeholder="mssv@vnu.edu.vn" class="w-full px-3 py-2 text-xs bg-slate-50 border border-slate-300 rounded-lg focus:outline-none focus:border-blue-600">
                </div>
              </div>

              <div class="grid grid-cols-1 sm:grid-cols-3 gap-3 pt-1">
                <div>
                  <label class="block text-[11px] font-bold text-slate-700 uppercase mb-1">Tên đăng nhập *</label>
                  <input type="text" id="reg-username" required placeholder="loptruong_..." class="w-full px-3 py-2 text-xs bg-slate-50 border border-slate-300 rounded-lg focus:outline-none focus:border-blue-600">
                </div>
                <div>
                  <label class="block text-[11px] font-bold text-slate-700 uppercase mb-1">Mật khẩu *</label>
                  <input type="password" id="reg-pw" required placeholder="••••••" class="w-full px-3 py-2 text-xs bg-slate-50 border border-slate-300 rounded-lg focus:outline-none focus:border-blue-600">
                </div>
                <div>
                  <label class="block text-[11px] font-bold text-slate-700 uppercase mb-1">Xác nhận MK *</label>
                  <input type="password" id="reg-pw-confirm" required placeholder="••••••" class="w-full px-3 py-2 text-xs bg-slate-50 border border-slate-300 rounded-lg focus:outline-none focus:border-blue-600">
                </div>
              </div>

              <div class="p-2.5 rounded-lg bg-blue-50 border border-blue-200 text-[11px] text-blue-900 leading-tight">
                <i class="fa-solid fa-shield-halved text-blue-600 mr-1"></i>
                Lưu ý: Tài khoản đăng ký mới sẽ ở trạng thái <strong>"Chờ xác minh"</strong> và chưa thể truy cập dữ liệu lớp cho đến khi Quản trị viên/CVHT đối chiếu chức danh Cán bộ lớp.
              </div>

              <button type="submit" class="w-full py-2.5 px-4 bg-emerald-600 hover:bg-emerald-700 text-white font-bold text-xs rounded-lg shadow-md transition-colors cursor-pointer">
                Hoàn tất Đăng ký & Xác thực 2 bước
              </button>
            </form>
          </div>
        </div>

      </div>
    </div>
  `;

  // Attach login/register handlers
  document.getElementById('quick-demo-monitor').onclick = () => {
    const user = Storage.getUsers().find(u => u.username === 'loptruong_23e12');
    if (user) {
      const uInp = document.getElementById('login-username');
      const pInp = document.getElementById('login-password');
      if (uInp) uInp.value = user.username;
      if (pInp) pInp.value = user.password;
      startMfaFlow(user);
    }
  };

  document.getElementById('quick-demo-admin').onclick = () => {
    const user = Storage.getUsers().find(u => u.username === 'admin_cthssv');
    if (user) {
      const uInp = document.getElementById('login-username');
      const pInp = document.getElementById('login-password');
      if (uInp) uInp.value = user.username;
      if (pInp) pInp.value = user.password;
      startMfaFlow(user);
    }
  };

  const loginTab = document.getElementById('tab-login-btn');
  const regTab = document.getElementById('tab-register-btn');
  const loginPanel = document.getElementById('auth-login-panel');
  const regPanel = document.getElementById('auth-register-panel');

  loginTab.onclick = () => {
    loginTab.className = 'flex-1 pb-3 text-sm font-bold border-b-2 border-[#003B71] text-[#003B71]';
    regTab.className = 'flex-1 pb-3 text-sm font-semibold border-b-2 border-transparent text-slate-500 hover:text-slate-800';
    loginPanel.classList.remove('hidden');
    regPanel.classList.add('hidden');
  };

  regTab.onclick = () => {
    regTab.className = 'flex-1 pb-3 text-sm font-bold border-b-2 border-[#003B71] text-[#003B71]';
    loginTab.className = 'flex-1 pb-3 text-sm font-semibold border-b-2 border-transparent text-slate-500 hover:text-slate-800';
    regPanel.classList.remove('hidden');
    loginPanel.classList.add('hidden');
  };

  // Form submit handlers
  document.getElementById('login-form').onsubmit = (e) => {
    e.preventDefault();
    const uname = document.getElementById('login-username').value.trim();
    const pw = document.getElementById('login-password').value.trim();
    const users = Storage.getUsers();
    const found = users.find(u => u.username === uname && u.password === pw);

    if (found) {
      // Transition to secondary verification (MFA) step
      startMfaFlow(found);
    } else {
      showToast('Tên đăng nhập hoặc mật khẩu không chính xác', 'crimson');
      const errBanner = document.getElementById('login-error-banner');
      if (errBanner) {
        errBanner.classList.remove('hidden');
        errBanner.innerHTML = '<i class="fa-solid fa-circle-exclamation text-red-600 mr-1.5"></i> <strong>Đăng nhập không thành công:</strong> Tên tài khoản hoặc mật khẩu không đúng. Mật khẩu mẫu là: <code>ulis</code>.';
      }
    }
  };

  document.getElementById('register-form').onsubmit = (e) => {
    e.preventDefault();
    const pw = document.getElementById('reg-pw').value;
    const confirm = document.getElementById('reg-pw-confirm').value;
    if (pw !== confirm) {
      showToast('Mật khẩu xác nhận không khớp', 'crimson');
      return;
    }
    try {
      const newUser = Storage.registerUser({
        fullName: document.getElementById('reg-name').value.trim(),
        studentId: document.getElementById('reg-mssv').value.trim(),
        dob: document.getElementById('reg-dob').value,
        classId: document.getElementById('reg-class').value.trim().toUpperCase(),
        faculty: document.getElementById('reg-faculty').value,
        phone: document.getElementById('reg-phone').value.trim(),
        email: document.getElementById('reg-email').value.trim(),
        username: document.getElementById('reg-username').value.trim(),
        password: pw
      });
      showToast('Đăng ký tài khoản thành công! Vui lòng xác thực tài khoản.', 'info');
      startMfaFlow(newUser);
    } catch (err) {
      showToast(err.message, 'crimson');
    }
  };
}

// -------------------------------------------------------------
// MODULE 7.2: ACCOUNT VERIFICATION SYSTEM
// -------------------------------------------------------------
function startMfaFlow(user) {
  if (state.mfaTimer) {
    clearInterval(state.mfaTimer);
    state.mfaTimer = null;
  }

  // Generate realistic 6-digit OTP verification code
  const code = String(Math.floor(100000 + Math.random() * 900000));
  // Default backup code or assigned activation code
  const backupCode = user.activationCode || 'ULIS-8821-SAFE';

  state.mfaSession = {
    user,
    code,
    backupCode,
    attemptsLeft: 3,
    method: 'email', // 'email' | 'backup'
    resendCooldown: 60,
    error: null,
    locked: false
  };

  // 60-second cooldown ticker for resending code
  state.mfaTimer = setInterval(() => {
    if (state.mfaSession && state.mfaSession.resendCooldown > 0) {
      state.mfaSession.resendCooldown--;
      const cdSpan = document.getElementById('mfa-resend-cd');
      if (cdSpan) cdSpan.textContent = `(${state.mfaSession.resendCooldown}s)`;
      if (state.mfaSession.resendCooldown === 0) {
        const resendBtn = document.getElementById('mfa-resend-btn');
        if (resendBtn) {
          resendBtn.disabled = false;
          resendBtn.className = 'text-blue-600 hover:underline font-bold cursor-pointer';
          resendBtn.innerHTML = '<i class="fa-solid fa-rotate-right mr-1"></i> Gửi lại mã mới';
        }
      }
    }
  }, 1000);

  showToast(`Mã xác thực tài khoản gửi tới ${maskEmail(user.email)} là: ${code}`, 'info');
  renderApp();
}

function cancelMfaFlow() {
  if (state.mfaTimer) {
    clearInterval(state.mfaTimer);
    state.mfaTimer = null;
  }
  state.mfaSession = null;
  renderApp();
}

function resendMfaCode() {
  if (!state.mfaSession || state.mfaSession.resendCooldown > 0) return;

  const newCode = String(Math.floor(100000 + Math.random() * 900000));
  state.mfaSession.code = newCode;
  state.mfaSession.resendCooldown = 60;
  state.mfaSession.attemptsLeft = 3;
  state.mfaSession.error = null;
  state.mfaSession.locked = false;

  showToast(`Đã gửi mã xác thực mới tới ${maskEmail(state.mfaSession.user.email)}: ${newCode}`, 'info');
  renderMfaVerificationView(document.getElementById('app'));
}

function submitMfaVerification() {
  const session = state.mfaSession;
  if (!session || session.locked) return;

  let enteredCode = '';
  if (session.method === 'email') {
    const digitInputs = document.querySelectorAll('.mfa-digit-input');
    digitInputs.forEach(inp => enteredCode += inp.value.trim());
    if (enteredCode.length < 6) {
      showMfaInlineError('Vui lòng nhập đầy đủ 6 chữ số mã xác thực!');
      const emptyIdx = Array.from(digitInputs).findIndex(i => !i.value);
      if (emptyIdx >= 0 && digitInputs[emptyIdx]) digitInputs[emptyIdx].focus();
      return;
    }
  } else {
    const backupInput = document.getElementById('mfa-backup-input');
    enteredCode = backupInput ? backupInput.value.trim() : '';
    if (!enteredCode) {
      showMfaInlineError('Vui lòng nhập mã an toàn dự phòng!');
      if (backupInput) backupInput.focus();
      return;
    }
  }

  // Check validity
  const isMatch = session.method === 'email'
    ? (enteredCode === session.code)
    : (enteredCode.toUpperCase() === session.backupCode.toUpperCase());

  if (isMatch) {
    handleMfaSuccess();
  } else {
    handleMfaFailure();
  }
}

function showMfaInlineError(msg) {
  const errContainer = document.getElementById('mfa-error-container');
  const errText = document.getElementById('mfa-error-text');
  if (errContainer && errText) {
    errText.innerHTML = msg;
    errContainer.classList.remove('hidden');
  }
}

function handleMfaSuccess() {
  const session = state.mfaSession;
  if (!session) return;

  // Visual success feedback
  const verifyBtn = document.getElementById('mfa-verify-btn');
  if (verifyBtn) {
    verifyBtn.className = 'w-full py-2.5 px-4 bg-emerald-600 text-white font-bold text-sm rounded-lg shadow-md flex items-center justify-center gap-2 cursor-wait';
    verifyBtn.innerHTML = '<i class="fa-solid fa-circle-check text-base"></i><span>Xác thực thành công! Đang vào hệ thống...</span>';
  }
  document.querySelectorAll('.mfa-digit-input').forEach(inp => {
    inp.classList.remove('border-slate-300', 'border-red-400', 'bg-red-50');
    inp.classList.add('border-emerald-500', 'bg-emerald-50', 'text-emerald-800');
  });

  if (state.mfaTimer) {
    clearInterval(state.mfaTimer);
    state.mfaTimer = null;
  }

  const verifiedUser = session.user;
  state.mfaSession = null;
  Storage.setCurrentUser(verifiedUser);
  state.currentUser = verifiedUser;

  showToast(`Đăng nhập thành công! Xin chào ${verifiedUser.fullName}!`, 'success');

  setTimeout(() => {
    renderApp();
  }, 450);
}

function handleMfaFailure() {
  const session = state.mfaSession;
  if (!session) return;

  session.attemptsLeft--;

  if (session.attemptsLeft <= 0) {
    session.locked = true;
    session.error = 'Bạn đã nhập sai mã xác thực quá 3 lần liên tiếp.';
    if (state.mfaTimer) {
      clearInterval(state.mfaTimer);
      state.mfaTimer = null;
    }
    showToast('Đã vượt quá 3 lần thử. Phiên xác thực bị hủy!', 'crimson');
    renderMfaVerificationView(document.getElementById('app'));
    return;
  }

  // Still has attempts left
  session.error = `Mã xác thực không chính xác! Bạn còn lại ${session.attemptsLeft} lần thử trước khi phiên bị khóa.`;
  showToast(`Mã xác thực không đúng! Còn lại ${session.attemptsLeft} lần thử.`, 'crimson');

  // Trigger shake animation
  const digitsGroup = document.getElementById('mfa-digits-group');
  if (digitsGroup) {
    digitsGroup.classList.remove('shake-anim');
    void digitsGroup.offsetWidth; // trigger reflow
    digitsGroup.classList.add('shake-anim');
  }

  const digitInputs = document.querySelectorAll('.mfa-digit-input');
  digitInputs.forEach(inp => {
    inp.classList.remove('border-slate-300');
    inp.classList.add('border-red-400', 'bg-red-50');
    inp.value = '';
  });
  if (digitInputs[0]) digitInputs[0].focus();

  const backupInput = document.getElementById('mfa-backup-input');
  if (backupInput) {
    backupInput.classList.remove('border-slate-300');
    backupInput.classList.add('border-red-400', 'bg-red-50');
  }

  const errContainer = document.getElementById('mfa-error-container');
  const errText = document.getElementById('mfa-error-text');
  if (errContainer && errText) {
    errText.innerHTML = `<strong>Mã xác thực không chính xác!</strong> Bạn còn lại <strong>${session.attemptsLeft} lần thử</strong> trước khi phiên bị khóa. Vui lòng kiểm tra lại hòm thư hoặc bấm "Gửi lại mã mới".`;
    errContainer.classList.remove('hidden');
  }
}

function renderMfaVerificationView(container) {
  const session = state.mfaSession;
  if (!session) {
    renderAuthView(container);
    return;
  }

  const user = session.user;

  container.innerHTML = `
    <div class="min-h-screen bg-slate-100 flex flex-col justify-center items-center p-4">
      <div class="max-w-lg w-full bg-white rounded-2xl shadow-xl border border-slate-200 overflow-hidden">
        
        <!-- Header Banner -->
        <div class="bg-[#003B71] text-white p-6 text-center relative">
          <div class="inline-flex w-12 h-12 rounded-xl bg-white text-[#003B71] font-black text-xl items-center justify-center shadow-md mb-2">
            <i class="fa-solid fa-shield-halved text-blue-800 text-xl"></i>
          </div>
          <h1 class="text-xl font-bold tracking-tight">Xác Thực Tài Khoản</h1>
          <p class="text-xs text-blue-200 mt-1 max-w-sm mx-auto">
            Xác minh danh tính Cán bộ Lớp & Quản trị viên ULIS
          </p>

          <!-- Step Indicator -->
          <div class="flex items-center justify-center gap-2 mt-4 text-xs">
            <span class="inline-flex items-center gap-1.5 px-3 py-1 rounded-full bg-blue-900/80 text-blue-200 border border-blue-400/30 font-medium">
              <i class="fa-solid fa-circle-check text-emerald-400 text-xs"></i> 1. Mật khẩu
            </span>
            <i class="fa-solid fa-chevron-right text-blue-300 text-[10px]"></i>
            <span class="inline-flex items-center gap-1.5 px-3 py-1 rounded-full bg-white text-[#003B71] font-bold shadow-xs">
              <i class="fa-solid fa-key text-blue-700 text-xs"></i> 2. Mã xác thực
            </span>
          </div>
        </div>

        <div class="p-6 sm:p-7 space-y-4">
          <!-- Target User Badge -->
          <div class="flex items-center gap-3 p-3 bg-slate-50 border border-slate-200 rounded-xl">
            <div class="w-10 h-10 rounded-full bg-blue-700 text-white font-bold text-sm flex items-center justify-center shrink-0">
              ${user.fullName ? user.fullName.charAt(0) : 'U'}
            </div>
            <div class="flex-1 min-w-0">
              <div class="text-xs font-bold text-slate-900 truncate flex items-center gap-1.5">
                ${user.fullName}
                <span class="text-[10px] font-semibold px-2 py-0.5 rounded bg-blue-100 text-blue-800">${user.role === 'admin' ? 'Quản trị viên' : user.classId}</span>
              </div>
              <div class="text-[11px] text-slate-500 flex items-center gap-1">
                <i class="fa-regular fa-envelope text-slate-400"></i>
                <span>Gửi tới: <strong class="text-slate-700 font-mono">${maskEmail(user.email)}</strong></span>
              </div>
            </div>
          </div>

          <!-- Simulated Edu Mail Preview Banner (Delightful for testing!) -->
          <div class="bg-blue-50/80 border border-blue-200 rounded-xl p-3 text-xs space-y-2">
            <div class="flex items-center justify-between">
              <span class="font-bold text-[#003B71] flex items-center gap-1.5">
                <i class="fa-solid fa-inbox text-blue-600"></i> Hòm thư sinh viên ULIS VNU (@vnu.edu.vn)
              </span>
              <span class="px-2 py-0.5 rounded-full text-[10px] font-bold bg-white text-blue-800 border border-blue-200">Đã gửi mã</span>
            </div>
            <p class="text-[11px] text-slate-600 leading-snug">
              Mã xác thực 6 chữ số vừa được hệ thống tự động gửi tới hòm thư của bạn:
            </p>
            <div class="bg-white border border-blue-200 rounded-lg p-2.5 flex items-center justify-between gap-2">
              <div>
                <div class="text-[10px] text-slate-400 uppercase font-semibold">Mã OTP hiện tại:</div>
                <div id="mfa-current-code-display" class="font-mono text-lg font-black tracking-widest text-[#003B71]">${session.code}</div>
              </div>
              <div class="flex items-center gap-1.5 shrink-0">
                <button type="button" id="mfa-fill-correct-btn" class="px-2.5 py-1 text-xs font-bold bg-[#003B71] hover:bg-blue-800 text-white rounded-lg shadow-2xs transition-colors flex items-center gap-1 cursor-pointer" title="Tự động điền mã chính xác">
                  <i class="fa-solid fa-wand-magic-sparkles text-[10px]"></i> Điền nhanh
                </button>
                <button type="button" id="mfa-fill-wrong-btn" class="px-2 py-1 text-xs font-semibold bg-white hover:bg-red-50 text-red-700 border border-red-200 rounded-lg transition-colors flex items-center gap-1 cursor-pointer" title="Thử nhập mã sai để kiểm tra xử lý lỗi">
                  <i class="fa-solid fa-bug text-[10px]"></i> Thử mã sai
                </button>
              </div>
            </div>
          </div>

          <!-- Verification Method Tabs -->
          <div class="flex border-b border-slate-200 text-xs font-bold pt-1">
            <button type="button" id="mfa-method-email-btn" class="flex-1 pb-2.5 border-b-2 ${session.method === 'email' ? 'border-[#003B71] text-[#003B71]' : 'border-transparent text-slate-400 hover:text-slate-700 cursor-pointer'}">
              <i class="fa-regular fa-envelope mr-1"></i> Mã OTP Email (@vnu.edu.vn)
            </button>
            <button type="button" id="mfa-method-backup-btn" class="flex-1 pb-2.5 border-b-2 ${session.method === 'backup' ? 'border-[#003B71] text-[#003B71]' : 'border-transparent text-slate-400 hover:text-slate-700 cursor-pointer'}">
              <i class="fa-solid fa-key mr-1"></i> Mã dự phòng (Backup Code)
            </button>
          </div>

          <!-- Method 1: Email 6-digit OTP -->
          <div id="mfa-email-panel" class="${session.method === 'email' ? '' : 'hidden'} space-y-3">
            <div>
              <label class="block text-xs font-bold text-slate-700 mb-2 text-center">
                Nhập 6 chữ số mã xác thực được cấp:
              </label>
              <div id="mfa-digits-group" class="flex items-center justify-center gap-2 sm:gap-2.5">
                <input type="text" maxlength="1" inputmode="numeric" class="mfa-digit-input w-10 h-12 sm:w-12 sm:h-14 text-center text-xl font-bold font-mono rounded-xl border-2 border-slate-300 focus:border-[#003B71] focus:ring-2 focus:ring-blue-100 bg-slate-50 focus:bg-white outline-none transition-all shadow-xs" data-idx="0" autofocus>
                <input type="text" maxlength="1" inputmode="numeric" class="mfa-digit-input w-10 h-12 sm:w-12 sm:h-14 text-center text-xl font-bold font-mono rounded-xl border-2 border-slate-300 focus:border-[#003B71] focus:ring-2 focus:ring-blue-100 bg-slate-50 focus:bg-white outline-none transition-all shadow-xs" data-idx="1">
                <input type="text" maxlength="1" inputmode="numeric" class="mfa-digit-input w-10 h-12 sm:w-12 sm:h-14 text-center text-xl font-bold font-mono rounded-xl border-2 border-slate-300 focus:border-[#003B71] focus:ring-2 focus:ring-blue-100 bg-slate-50 focus:bg-white outline-none transition-all shadow-xs" data-idx="2">
                <span class="text-slate-300 font-bold text-lg select-none">-</span>
                <input type="text" maxlength="1" inputmode="numeric" class="mfa-digit-input w-10 h-12 sm:w-12 sm:h-14 text-center text-xl font-bold font-mono rounded-xl border-2 border-slate-300 focus:border-[#003B71] focus:ring-2 focus:ring-blue-100 bg-slate-50 focus:bg-white outline-none transition-all shadow-xs" data-idx="3">
                <input type="text" maxlength="1" inputmode="numeric" class="mfa-digit-input w-10 h-12 sm:w-12 sm:h-14 text-center text-xl font-bold font-mono rounded-xl border-2 border-slate-300 focus:border-[#003B71] focus:ring-2 focus:ring-blue-100 bg-slate-50 focus:bg-white outline-none transition-all shadow-xs" data-idx="4">
                <input type="text" maxlength="1" inputmode="numeric" class="mfa-digit-input w-10 h-12 sm:w-12 sm:h-14 text-center text-xl font-bold font-mono rounded-xl border-2 border-slate-300 focus:border-[#003B71] focus:ring-2 focus:ring-blue-100 bg-slate-50 focus:bg-white outline-none transition-all shadow-xs" data-idx="5">
              </div>
            </div>

            <!-- Resend Code Strip -->
            <div class="text-center text-xs text-slate-500">
              Chưa nhận được mã? 
              <button type="button" id="mfa-resend-btn" class="${session.resendCooldown > 0 ? 'text-slate-400 opacity-60 cursor-not-allowed' : 'text-blue-600 hover:underline font-bold cursor-pointer'}" ${session.resendCooldown > 0 ? 'disabled' : ''}>
                <i class="fa-solid fa-rotate-right mr-1"></i> Gửi lại mã <span id="mfa-resend-cd">${session.resendCooldown > 0 ? `(${session.resendCooldown}s)` : ''}</span>
              </button>
            </div>
          </div>

          <!-- Method 2: Backup Code -->
          <div id="mfa-backup-panel" class="${session.method === 'backup' ? '' : 'hidden'} space-y-3">
            <label class="block text-xs font-bold text-slate-700">Nhập mã an toàn dự phòng (Backup Code):</label>
            <div class="relative">
              <i class="fa-solid fa-shield-halved absolute left-3 top-3 text-slate-400 text-sm"></i>
              <input type="text" id="mfa-backup-input" placeholder="Ví dụ: ${session.backupCode}" class="w-full pl-9 pr-3 py-2.5 text-sm font-mono uppercase bg-slate-50 border border-slate-300 rounded-lg focus:outline-none focus:border-blue-600 focus:bg-white transition-colors">
            </div>
            <div class="text-[11px] text-slate-500 flex items-center justify-between">
              <span>Mã mẫu kiểm thử: <strong class="font-mono text-slate-700">${session.backupCode}</strong></span>
              <button type="button" id="mfa-fill-backup-btn" class="text-blue-600 hover:underline font-bold text-[11px] cursor-pointer">Điền mã này</button>
            </div>
          </div>

          <!-- Error / Status Banner -->
          <div id="mfa-error-container" class="${session.error ? '' : 'hidden'}">
            <div class="p-3 bg-red-50 border border-red-200 rounded-xl text-xs text-red-800 flex items-start gap-2.5">
              <i class="fa-solid fa-circle-exclamation text-red-600 text-base shrink-0 mt-0.5"></i>
              <div id="mfa-error-text">
                ${session.error || ''}
              </div>
            </div>
          </div>

          <!-- Lock Out Banner (If attempts exceeded) -->
          <div id="mfa-locked-container" class="${session.locked ? '' : 'hidden'} p-4 bg-red-50 border border-red-200 rounded-xl text-center space-y-2.5">
            <i class="fa-solid fa-lock text-red-600 text-2xl"></i>
            <div class="font-bold text-red-900 text-sm">Phiên xác thực đã bị khóa</div>
            <p class="text-xs text-red-700">
              Bạn đã nhập sai mã xác thực quá 3 lần liên tiếp. Để bảo vệ an toàn cho tài khoản sinh viên, vui lòng đăng nhập lại từ đầu.
            </p>
            <button type="button" id="mfa-restart-btn" class="mt-2 px-4 py-2 bg-slate-900 hover:bg-black text-white font-bold text-xs rounded-lg transition-colors cursor-pointer shadow-sm">
              <i class="fa-solid fa-arrow-left mr-1"></i> Quay lại Đăng nhập
            </button>
          </div>

          <!-- Action Buttons -->
          <div id="mfa-actions-container" class="${session.locked ? 'hidden' : 'space-y-3 pt-2'}">
            <button type="button" id="mfa-verify-btn" class="w-full py-2.5 px-4 bg-[#003B71] hover:bg-blue-800 text-white font-bold text-sm rounded-lg shadow-md transition-colors flex items-center justify-center gap-2 cursor-pointer">
              <i class="fa-solid fa-arrow-right-to-bracket"></i>
              <span>Xác thực & Đăng nhập</span>
            </button>

            <button type="button" id="mfa-cancel-btn" class="w-full py-2 text-xs text-slate-500 hover:text-slate-800 font-semibold transition-colors flex items-center justify-center gap-1.5 cursor-pointer">
              <i class="fa-solid fa-arrow-left text-[11px]"></i>
              <span>Quay lại trang Đăng nhập</span>
            </button>
          </div>

        </div>
      </div>
    </div>
  `;

  // Attach event handlers for MFA view
  const emailTab = document.getElementById('mfa-method-email-btn');
  const backupTab = document.getElementById('mfa-method-backup-btn');
  const emailPanel = document.getElementById('mfa-email-panel');
  const backupPanel = document.getElementById('mfa-backup-panel');

  if (emailTab && backupTab && emailPanel && backupPanel) {
    emailTab.onclick = () => {
      session.method = 'email';
      emailTab.className = 'flex-1 pb-2.5 border-b-2 border-[#003B71] text-[#003B71] cursor-pointer';
      backupTab.className = 'flex-1 pb-2.5 border-b-2 border-transparent text-slate-400 hover:text-slate-700 cursor-pointer';
      emailPanel.classList.remove('hidden');
      backupPanel.classList.add('hidden');
      const firstInp = document.querySelector('.mfa-digit-input[data-idx="0"]');
      if (firstInp) firstInp.focus();
    };

    backupTab.onclick = () => {
      session.method = 'backup';
      backupTab.className = 'flex-1 pb-2.5 border-b-2 border-[#003B71] text-[#003B71] cursor-pointer';
      emailTab.className = 'flex-1 pb-2.5 border-b-2 border-transparent text-slate-400 hover:text-slate-700 cursor-pointer';
      backupPanel.classList.remove('hidden');
      emailPanel.classList.add('hidden');
      const backupInp = document.getElementById('mfa-backup-input');
      if (backupInp) backupInp.focus();
    };
  }

  // Digit Inputs handlers
  const digitInputs = document.querySelectorAll('.mfa-digit-input');
  digitInputs.forEach((inp, idx) => {
    inp.oninput = (e) => {
      const val = e.target.value.replace(/[^0-9]/g, '');
      e.target.value = val.slice(0, 1);
      e.target.classList.remove('border-red-400', 'bg-red-50');

      if (val.length >= 1 && idx < 5) {
        const next = document.querySelector(`.mfa-digit-input[data-idx="${idx + 1}"]`);
        if (next) next.focus();
      }
    };

    inp.onkeydown = (e) => {
      if (e.key === 'Backspace') {
        if (!e.target.value && idx > 0) {
          const prev = document.querySelector(`.mfa-digit-input[data-idx="${idx - 1}"]`);
          if (prev) {
            prev.focus();
            prev.value = '';
          }
        }
      } else if (e.key === 'ArrowLeft' && idx > 0) {
        const prev = document.querySelector(`.mfa-digit-input[data-idx="${idx - 1}"]`);
        if (prev) prev.focus();
      } else if (e.key === 'ArrowRight' && idx < 5) {
        const next = document.querySelector(`.mfa-digit-input[data-idx="${idx + 1}"]`);
        if (next) next.focus();
      } else if (e.key === 'Enter') {
        submitMfaVerification();
      }
    };

    inp.onpaste = (e) => {
      e.preventDefault();
      const pasteData = (e.clipboardData || window.clipboardData).getData('text') || '';
      const digits = pasteData.replace(/[^0-9]/g, '').slice(0, 6);
      if (digits) {
        digits.split('').forEach((d, i) => {
          if (digitInputs[i]) {
            digitInputs[i].value = d;
            digitInputs[i].classList.remove('border-red-400', 'bg-red-50');
          }
        });
        if (digits.length === 6) {
          const verifyBtn = document.getElementById('mfa-verify-btn');
          if (verifyBtn) verifyBtn.focus();
        } else if (digitInputs[digits.length]) {
          digitInputs[digits.length].focus();
        }
      }
    };
  });

  // Quick fill correct code
  const fillCorrectBtn = document.getElementById('mfa-fill-correct-btn');
  if (fillCorrectBtn) {
    fillCorrectBtn.onclick = () => {
      if (session.method !== 'email') {
        emailTab.click();
      }
      const codeDigits = session.code.split('');
      digitInputs.forEach((inp, i) => {
        inp.value = codeDigits[i] || '';
        inp.classList.remove('border-red-400', 'bg-red-50');
      });
      const errContainer = document.getElementById('mfa-error-container');
      if (errContainer) errContainer.classList.add('hidden');
      showToast('Đã điền mã xác thực chính xác! Bấm "Xác thực & Đăng nhập" để tiếp tục.', 'info');
      const verifyBtn = document.getElementById('mfa-verify-btn');
      if (verifyBtn) verifyBtn.focus();
    };
  }

  // Quick test wrong code
  const fillWrongBtn = document.getElementById('mfa-fill-wrong-btn');
  if (fillWrongBtn) {
    fillWrongBtn.onclick = () => {
      if (session.method !== 'email') {
        emailTab.click();
      }
      const wrongDigits = ['0', '0', '0', '0', '0', '0'];
      digitInputs.forEach((inp, i) => {
        inp.value = wrongDigits[i];
      });
      submitMfaVerification();
    };
  }

  // Backup fill
  const fillBackupBtn = document.getElementById('mfa-fill-backup-btn');
  if (fillBackupBtn) {
    fillBackupBtn.onclick = () => {
      const backupInp = document.getElementById('mfa-backup-input');
      if (backupInp) {
        backupInp.value = session.backupCode;
        backupInp.classList.remove('border-red-400', 'bg-red-50');
      }
      const verifyBtn = document.getElementById('mfa-verify-btn');
      if (verifyBtn) verifyBtn.focus();
    };
  }

  // Resend code
  const resendBtn = document.getElementById('mfa-resend-btn');
  if (resendBtn) {
    resendBtn.onclick = resendMfaCode;
  }

  // Verify button
  const verifyBtn = document.getElementById('mfa-verify-btn');
  if (verifyBtn) {
    verifyBtn.onclick = submitMfaVerification;
  }

  // Backup input enter key
  const backupInput = document.getElementById('mfa-backup-input');
  if (backupInput) {
    backupInput.onkeydown = (e) => {
      if (e.key === 'Enter') submitMfaVerification();
    };
  }

  // Cancel button
  const cancelBtn = document.getElementById('mfa-cancel-btn');
  if (cancelBtn) {
    cancelBtn.onclick = cancelMfaFlow;
  }

  // Restart button (when locked)
  const restartBtn = document.getElementById('mfa-restart-btn');
  if (restartBtn) {
    restartBtn.onclick = cancelMfaFlow;
  }

  // Auto focus first input
  if (session.method === 'email' && !session.locked) {
    const firstInp = document.querySelector('.mfa-digit-input[data-idx="0"]');
    if (firstInp) setTimeout(() => firstInp.focus(), 50);
  }
}


function renderPendingVerificationView(container) {
  container.innerHTML = `
    <div class="min-h-screen bg-slate-100 flex flex-col justify-center items-center p-4">
      <div class="max-w-md w-full bg-white rounded-2xl shadow-xl border border-slate-200 p-6 sm:p-8 text-center">
        <div class="w-16 h-16 rounded-full bg-blue-100 text-blue-700 flex items-center justify-center text-2xl mx-auto mb-4 border border-blue-200">
          <i class="fa-solid fa-hourglass-half"></i>
        </div>
        <h2 class="text-xl font-bold text-slate-900">Tài khoản đang chờ xác minh</h2>
        <p class="text-xs text-slate-600 mt-2 leading-relaxed">
          Chào <strong>${state.currentUser.fullName}</strong> (${state.currentUser.studentId}). Nhằm bảo mật dữ liệu sinh viên, hệ thống đang đối chiếu hồ sơ Cán bộ Lớp <strong>${state.currentUser.classId}</strong> với Nhà trường.
        </p>

        <!-- Simulated Activation Code Input -->
        <div class="mt-6 p-4 rounded-xl bg-slate-50 border border-slate-200 text-left">
          <label class="block text-xs font-bold text-slate-700 uppercase mb-1">
            Nhập mã kích hoạt nhanh (Giả lập qua Email):
          </label>
          <div class="flex gap-2">
            <input type="text" id="activation-code-input" placeholder="Ví dụ: ${state.currentUser.activationCode || 'ULIS-8821'}" class="flex-1 px-3 py-2 text-xs font-mono border border-slate-300 rounded-lg focus:outline-none focus:border-blue-600">
            <button id="activate-now-btn" class="px-3 py-2 bg-blue-600 hover:bg-blue-700 text-white font-bold text-xs rounded-lg transition-colors shrink-0">
              Kích hoạt
            </button>
          </div>
          <div class="text-[11px] text-slate-500 mt-1.5 flex items-center gap-1">
            <i class="fa-solid fa-key text-blue-600"></i> Mã demo của bạn: <strong>${state.currentUser.activationCode || 'ULIS-8821'}</strong>
          </div>
        </div>

        <div class="mt-6 flex flex-col gap-2">
          <button id="pending-switch-admin" class="w-full py-2.5 text-xs font-bold bg-[#003B71] hover:bg-blue-800 text-white rounded-lg transition-colors flex items-center justify-center gap-2">
            <i class="fa-solid fa-user-shield"></i> Chuyển sang Admin để duyệt ngay
          </button>
          <button id="pending-logout" class="w-full py-2 text-xs font-semibold text-slate-600 hover:text-slate-900 border border-slate-200 rounded-lg bg-white hover:bg-slate-50 transition-colors">
            Đăng xuất
          </button>
        </div>
      </div>
    </div>
  `;

  document.getElementById('activate-now-btn').onclick = () => {
    const input = document.getElementById('activation-code-input').value.trim();
    if (input === state.currentUser.activationCode || input === 'ULIS-8821') {
      state.currentUser.status = 'verified';
      Storage.updateUser(state.currentUser);
      showToast('Kích hoạt thành công! Quyền truy cập Lớp trưởng đã mở.', 'success');
      renderApp();
    } else {
      showToast('Mã kích hoạt không hợp lệ!', 'crimson');
    }
  };

  document.getElementById('pending-switch-admin').onclick = () => {
    const admin = Storage.getUsers().find(u => u.username === 'admin_cthssv');
    Storage.setCurrentUser(admin);
    state.currentUser = admin;
    state.currentView = 'admin';
    showToast('Đã vào bảng Quản trị viên để phê duyệt tài khoản', 'info');
    renderApp();
  };

  document.getElementById('pending-logout').onclick = () => {
    Storage.setCurrentUser(null);
    state.currentUser = null;
    renderApp();
  };
}

// -------------------------------------------------------------
// MODULE: DASHBOARD OVERVIEW
// -------------------------------------------------------------
function renderDashboardView() {
  const classId = state.currentUser.role === 'admin' ? '23E12' : state.currentUser.classId;
  const students = Storage.getStudents(classId);
  const attStore = Storage.getAttendanceStore(classId);
  const attendance = Storage.getAttendance(classId);
  const drlList = Storage.getDrl(classId);
  const validDrlCount = drlList.filter(d => Storage.validateDrlRecord(d).isValid).length;

  return `
    <div class="space-y-6">
      <!-- Welcome Hero Banner -->
      <div class="bg-[#003B71] rounded-2xl text-white p-6 sm:p-8 shadow-md relative overflow-hidden border border-blue-900">
        <div class="relative z-10 max-w-3xl">
          <div class="inline-flex items-center gap-2 px-3 py-1 rounded-full bg-white/10 backdrop-blur border border-white/20 text-xs font-medium text-blue-100 mb-3">
            <i class="fa-solid fa-shield-check text-emerald-400"></i>
            Hệ thống Cán bộ Lớp ULIS · Học kỳ I, Năm học 2026 - 2027
          </div>
          <h1 class="text-2xl sm:text-3xl font-black tracking-tight leading-tight">
            Xin chào, ${state.currentUser.fullName}!
          </h1>

          <div class="mt-4 flex flex-wrap gap-2.5">
            <button onclick="state.currentView='roster'; renderApp();" class="px-4 py-2 bg-white text-[#003B71] hover:bg-blue-50 font-bold text-xs rounded-lg shadow-sm transition-all flex items-center gap-2 cursor-pointer">
              <i class="fa-solid fa-list-check"></i> Xem danh sách lớp
            </button>
            <button onclick="state.currentView='attendance'; renderApp();" class="px-4 py-2 bg-blue-800/80 hover:bg-blue-700 text-white font-semibold text-xs rounded-lg border border-blue-400/40 transition-all flex items-center gap-2 cursor-pointer">
              <i class="fa-solid fa-calendar-check"></i> Sổ điểm danh chuyên cần
            </button>
            <button onclick="state.currentView='documents'; renderApp();" class="px-4 py-2 bg-blue-800/80 hover:bg-blue-700 text-white font-semibold text-xs rounded-lg border border-blue-400/40 transition-all flex items-center gap-2 cursor-pointer">
              <i class="fa-solid fa-file-export"></i> Hồ sơ Đại hội Chi hội
            </button>
          </div>
        </div>
      </div>

      <!-- Quick Metrics Strip -->
      <div class="grid grid-cols-1 sm:grid-cols-3 gap-4">
        
        <!-- Metric 1: Roster -->
        <div class="bg-white p-5 rounded-xl border border-slate-200 shadow-sm flex items-center justify-between">
          <div>
            <div class="text-xs font-semibold text-slate-500 uppercase tracking-wider">Sĩ số lớp ${classId}</div>
            <div class="text-2xl font-black text-slate-900 mt-1 font-mono-num">${students.length} <span class="text-xs font-normal text-slate-500">sinh viên</span></div>
            <div class="text-xs mt-1.5 text-emerald-700 font-semibold flex items-center gap-1">
              <i class="fa-solid fa-circle-check text-xs"></i>
              Dữ liệu danh sách lớp chính thức
            </div>
          </div>
          <div class="w-12 h-12 rounded-xl bg-blue-50 text-blue-600 flex items-center justify-center text-xl shrink-0">
            <i class="fa-solid fa-users"></i>
          </div>
        </div>

        <!-- Metric 2: Attendance Alert -->
        <div class="bg-white p-5 rounded-xl border border-slate-200 shadow-sm flex items-center justify-between">
          <div>
            <div class="text-xs font-semibold text-slate-500 uppercase tracking-wider">Chuyên cần học phần</div>
            <div class="text-2xl font-black text-slate-900 mt-1 font-mono-num">${attStore.courses.length} <span class="text-xs font-normal text-slate-500">môn đang theo dõi</span></div>
            <div class="text-xs text-slate-600 mt-1.5 flex items-center gap-1">
              <i class="fa-solid fa-bell text-red-600 text-xs"></i>
              Ngưỡng vắng tối đa: <strong class="font-mono-num">${attendance.absenceThresholdPct}%</strong>
            </div>
          </div>
          <div class="w-12 h-12 rounded-xl bg-red-50 text-red-600 flex items-center justify-center text-xl shrink-0">
            <i class="fa-solid fa-user-clock"></i>
          </div>
        </div>

        <!-- Metric 3: Digital Signature -->
        <div class="bg-white p-5 rounded-xl border border-slate-200 shadow-sm flex items-center justify-between">
          <div>
            <div class="text-xs font-semibold text-slate-500 uppercase tracking-wider">Chữ ký số lớp trưởng</div>
            <div class="text-lg font-bold text-slate-900 mt-1">
              ${state.currentUser.signature ? 'Đã lưu chữ ký' : 'Chưa thiết lập'}
            </div>
            <div class="text-xs text-slate-500 mt-1.5">
              ${state.currentUser.signature ? 'Sẵn sàng chèn biểu mẫu' : 'Cần thiết lập tại Chữ ký số'}
            </div>
          </div>
          <div class="w-12 h-12 rounded-xl bg-slate-100 text-slate-700 flex items-center justify-center text-xl shrink-0">
            <i class="fa-solid fa-signature"></i>
          </div>
        </div>

      </div>

      <!-- Quick Action Cards & Status Overview -->
      <div class="grid grid-cols-1 lg:grid-cols-3 gap-6">
        
        <!-- Left: Class Management & Summary Callout -->
        <div class="lg:col-span-2 bg-white rounded-xl border border-slate-200 shadow-sm p-5 space-y-4">
          <div class="flex items-center justify-between border-b border-slate-100 pb-3">
            <div>
              <h3 class="font-bold text-slate-900 text-sm flex items-center gap-2">
                <i class="fa-solid fa-graduation-cap text-blue-600"></i>
                Hồ Sơ Quản Lý Lớp Học - ${classId}
              </h3>
            </div>
            <button onclick="state.currentView='roster'; renderApp();" class="px-3 py-1.5 bg-blue-50 hover:bg-blue-100 text-blue-700 font-bold text-xs rounded-lg transition-colors">
              Xem danh sách lớp
            </button>
          </div>

          <div class="grid grid-cols-2 sm:grid-cols-4 gap-3">
            <div class="p-3 rounded-lg bg-slate-50 border border-slate-200">
              <div class="text-[11px] font-semibold text-slate-500 uppercase">Sĩ số sinh viên</div>
              <div class="text-xl font-bold font-mono-num text-slate-900 mt-1">${students.length}</div>
            </div>
            <div class="p-3 rounded-lg bg-slate-50 border border-slate-200">
              <div class="text-[11px] font-semibold text-slate-500 uppercase">Trường tùy biến</div>
              <div class="text-xl font-bold font-mono-num text-blue-700 mt-1">${Storage.getCustomColumns(classId).length}</div>
            </div>
            <div class="p-3 rounded-lg bg-slate-50 border border-slate-200">
              <div class="text-[11px] font-semibold text-slate-500 uppercase">Môn học điểm danh</div>
              <div class="text-xl font-bold font-mono-num text-slate-900 mt-1">${attStore.courses.length} môn</div>
            </div>
            <div class="p-3 rounded-lg bg-slate-50 border border-slate-200">
              <div class="text-[11px] font-semibold text-slate-500 uppercase">Hồ sơ ĐRL hợp lệ</div>
              <div class="text-xl font-bold font-mono-num text-emerald-700 mt-1">${validDrlCount}/${drlList.length}</div>
            </div>
          </div>

          <div class="bg-blue-50/60 rounded-lg p-3 text-xs text-blue-900 flex items-start gap-2 border border-blue-100">
            <i class="fa-solid fa-circle-info text-blue-600 mt-0.5 shrink-0"></i>
            <div>
              <strong>Ghi chú Cán bộ lớp:</strong> Toàn bộ dữ liệu danh sách lớp, sổ chuyên cần và biểu mẫu hành chính được đồng bộ và lưu trữ an toàn trong phạm vi tài khoản Lớp trưởng ${classId}.
            </div>
          </div>
        </div>

        <!-- Right: Faculty Quick Directory Preview -->
        <div class="bg-white rounded-xl border border-slate-200 shadow-sm p-5 space-y-4">
          <div class="flex items-center justify-between border-b border-slate-100 pb-3">
            <div>
              <h3 class="font-bold text-slate-900 text-sm">Liên hệ Giảng viên</h3>
            </div>
            <button onclick="state.currentView='faculty'; renderApp();" class="text-xs font-bold text-blue-600 hover:text-blue-800">
              Xem tất cả <i class="fa-solid fa-arrow-right text-[10px]"></i>
            </button>
          </div>

          <div class="space-y-3">
            ${Storage.getFaculty(classId).slice(0, 3).map(fac => `
              <div class="p-3 rounded-lg bg-slate-50 border border-slate-100 flex items-center justify-between">
                <div class="truncate pr-2">
                  <div class="font-bold text-xs text-slate-800 truncate">${fac.name}</div>
                  <div class="text-[11px] text-slate-500 truncate">${fac.subject}</div>
                </div>
                <button class="px-2 py-1 text-[11px] font-semibold bg-white hover:bg-blue-50 text-blue-700 border border-slate-200 rounded transition-colors shrink-0" onclick="copyContactBlock('${fac.name}', '${fac.subject}', '${fac.email}', '${fac.phone}')">
                  <i class="fa-solid fa-copy"></i>
                </button>
              </div>
            `).join('')}
          </div>
        </div>

      </div>
    </div>
  `;
}

// -------------------------------------------------------------
// MODULE 7.2: FACULTY DIRECTORY (Danh bạ Giảng viên)
// -------------------------------------------------------------
function renderFacultyView() {
  const classId = state.currentUser.role === 'admin' ? '23E12' : state.currentUser.classId;
  const allFaculty = Storage.getFaculty(classId);

  const filtered = allFaculty.filter(f => {
    const term = (state.facultySearch || '').toLowerCase().trim();
    return !term || 
      f.name.toLowerCase().includes(term) ||
      f.subject.toLowerCase().includes(term) ||
      f.department.toLowerCase().includes(term);
  });

  return `
    <div class="space-y-5">
      <!-- Top Title & Action Bar -->
      <div class="flex flex-col sm:flex-row sm:items-center justify-between gap-3 bg-white p-5 rounded-xl border border-slate-200 shadow-sm">
        <div>
          <h2 class="text-lg font-bold text-slate-900 flex items-center gap-2">
            <i class="fa-solid fa-address-book text-blue-600"></i>
            Danh Bạ Giảng Viên
          </h2>
        </div>

        <div class="flex items-center gap-2">
          ${state.facultyUndoStack && state.facultyUndoStack.length > 0 ? `
            <button onclick="undoLastFacultyAction()" title="Hoàn tác: ${state.facultyUndoStack[state.facultyUndoStack.length - 1].description} (Phím tắt: Ctrl+Z)" class="px-3 py-2 bg-blue-50 hover:bg-blue-100 text-blue-700 font-bold text-xs border border-blue-300 rounded-lg shadow-sm transition-colors flex items-center gap-1.5 cursor-pointer">
              <i class="fa-solid fa-rotate-left"></i> Hoàn tác (${state.facultyUndoStack.length})
            </button>
          ` : `
            <button disabled title="Chưa có thao tác nào để hoàn tác" class="px-3 py-2 bg-slate-50 text-slate-400 font-medium text-xs border border-slate-200 rounded-lg cursor-not-allowed flex items-center gap-1.5 opacity-60">
              <i class="fa-solid fa-rotate-left"></i> Hoàn tác
            </button>
          `}

          <button id="add-faculty-btn" class="px-4 py-2 bg-blue-600 hover:bg-blue-700 text-white font-bold text-xs rounded-lg shadow-sm transition-colors flex items-center gap-2 shrink-0 cursor-pointer">
            <i class="fa-solid fa-plus"></i> Thêm liên lạc giảng viên
          </button>
        </div>
      </div>

      <!-- Filters & Search Toolbar -->
      <div class="bg-white p-4 rounded-xl border border-slate-200 shadow-sm">
        <div class="relative w-full">
          <i class="fa-solid fa-magnifying-glass absolute left-3 top-2.5 text-slate-400 text-xs"></i>
          <input type="text" id="faculty-search-input" value="${state.facultySearch}" placeholder="Tìm theo tên giảng viên, môn học, bộ môn..." class="w-full pl-8 pr-3 py-2 text-xs bg-slate-50 border border-slate-200 rounded-lg focus:outline-none focus:border-blue-600 focus:bg-white transition-colors">
        </div>
      </div>

      <!-- Faculty Grid Cards -->
      <div class="grid grid-cols-1 md:grid-cols-2 xl:grid-cols-3 gap-4">
        ${filtered.map(fac => `
          <div class="bg-white rounded-xl border border-slate-200 shadow-sm p-5 flex flex-col justify-between hover:border-blue-300 transition-all">
            <div>
              <div class="flex items-start justify-between gap-2">
                <div>
                  <span class="text-[10px] font-bold uppercase tracking-wider text-blue-700 bg-blue-50 px-2 py-0.5 rounded border border-blue-100">
                    ${fac.department}
                  </span>
                  <h3 class="font-bold text-slate-900 text-sm mt-2">${fac.name}</h3>
                  <div class="text-xs text-slate-500 font-medium">${fac.title || 'Giảng viên'}</div>
                </div>

                <div class="flex items-center gap-1.5 shrink-0">
                  <button class="px-2.5 py-1 text-xs text-slate-700 hover:text-blue-700 hover:bg-blue-50 border border-slate-200 hover:border-blue-300 rounded-lg transition-colors flex items-center gap-1 cursor-pointer font-semibold shadow-2xs" onclick="openEditFacultyModal('${fac.id}')" title="Chỉnh sửa thông tin giảng viên">
                    <i class="fa-solid fa-pen-to-square text-[11px] text-blue-600"></i> Sửa
                  </button>
                  <button class="px-2.5 py-1 text-xs text-slate-700 hover:text-red-700 hover:bg-red-50 border border-slate-200 hover:border-red-300 rounded-lg transition-colors flex items-center gap-1 cursor-pointer font-semibold shadow-2xs" onclick="deleteFaculty('${fac.id}')" title="Xóa giảng viên khỏi danh bạ">
                    <i class="fa-solid fa-trash-can text-[11px] text-red-600"></i> Xóa
                  </button>
                </div>
              </div>

              <div class="mt-3 pt-3 border-t border-slate-100 space-y-2 text-xs">
                <div>
                  <span class="text-slate-400 text-[11px] block">Môn học phụ trách:</span>
                  <span class="font-semibold text-slate-800">${fac.subject}</span>
                </div>

                <div class="flex items-center justify-between p-2 rounded-lg bg-slate-50 border border-slate-100">
                  <span class="text-slate-600 truncate mr-2 font-mono-num text-[11px]">${fac.email}</span>
                  <button class="text-blue-600 hover:text-blue-800 font-semibold text-xs px-2 py-1 bg-white rounded border border-slate-200 transition-colors shrink-0" onclick="copyText('${fac.email}', 'Đã sao chép Email!')">
                    <i class="fa-solid fa-copy"></i>
                  </button>
                </div>

                <div class="flex items-center justify-between p-2 rounded-lg bg-slate-50 border border-slate-100">
                  <span class="text-slate-600 font-mono-num text-[11px]">${fac.phone}</span>
                  <button class="text-blue-600 hover:text-blue-800 font-semibold text-xs px-2 py-1 bg-white rounded border border-slate-200 transition-colors shrink-0" onclick="copyText('${fac.phone}', 'Đã sao chép Số điện thoại Zalo!')">
                    <i class="fa-solid fa-copy"></i>
                  </button>
                </div>
              </div>
            </div>

            <div class="mt-4 pt-3 border-t border-slate-100 flex items-center justify-between">
              <span class="text-[10px] text-slate-400 italic">
                <i class="fa-solid fa-check text-emerald-600"></i> ${fac.note || 'Đã có sự đồng ý của GV'}
              </span>
              <button class="px-2.5 py-1.5 text-xs font-bold text-white bg-blue-600 hover:bg-blue-700 rounded-lg shadow-sm transition-colors flex items-center gap-1.5" onclick="copyContactBlock('${fac.name}', '${fac.subject}', '${fac.email}', '${fac.phone}')">
                <i class="fa-solid fa-message text-[11px]"></i> Sao chép khối liên lạc
              </button>
            </div>
          </div>
        `).join('')}
      </div>
    </div>
  `;
}

// -------------------------------------------------------------
// MODULE 7.3: CLASS ROSTER & RULE-BASED DATA ENGINE
// -------------------------------------------------------------
function escRosterHtml(str) {
  return String(str ?? '')
    .replace(/&/g, '&amp;')
    .replace(/</g, '&lt;')
    .replace(/>/g, '&gt;')
    .replace(/"/g, '&quot;')
    .replace(/'/g, '&#39;');
}

function renderRosterView() {
  const classId = state.currentUser.role === 'admin' ? '23E12' : state.currentUser.classId;
  const students = Storage.getStudents(classId);
  const customCols = Storage.getCustomColumns(classId);
  const savedGSheetUrl = Storage.getGSheetUrl(classId);
  const validation = Storage.validateStudentRoster(students, customCols);

  if (validation.invalidCount === 0 && state.rosterFilter === 'errors') {
    state.rosterFilter = 'all';
  }

  const hasAnyContact = students.some(s => (s.phone && String(s.phone).trim() !== '') || (s.email && String(s.email).trim() !== ''));

  const displayedStudents = students.filter(s => {
    const term = state.rosterSearch.toLowerCase().trim();
    const matchesSearch = !term ||
      (s.fullName && s.fullName.toLowerCase().includes(term)) ||
      (s.studentId && s.studentId.toLowerCase().includes(term)) ||
      (s.dob && s.dob.toLowerCase().includes(term)) ||
      (s.pob && s.pob.toLowerCase().includes(term)) ||
      (s.phone && s.phone.toLowerCase().includes(term)) ||
      (s.email && s.email.toLowerCase().includes(term)) ||
      (s.customFields && Object.values(s.customFields).some(v => typeof v === 'string' && v.toLowerCase().includes(term)));

    if (!matchesSearch) return false;
    if (state.rosterFilter === 'errors') {
      return !!(validation.studentErrorsMap[s.id] && validation.studentErrorsMap[s.id].length > 0);
    }
    return true;
  });

  const formatInvalidCount = validation.phoneErrors + validation.emailErrors + validation.dobErrors;

  return `
    <div class="space-y-5">
      <!-- Top Title & Actions Bar -->
      <div class="flex flex-col lg:flex-row lg:items-center justify-between gap-3 bg-white p-5 rounded-xl border border-slate-200 shadow-sm">
        <div>
          <h2 class="text-lg font-bold text-slate-900 flex items-center gap-2">
            <i class="fa-solid fa-users-line text-blue-600"></i>
            Danh Sách Sinh Viên Lớp ${classId}
          </h2>
        </div>

        <div class="flex flex-wrap items-center gap-2">
          ${state.rosterUndoStack && state.rosterUndoStack.length > 0 ? `
            <button onclick="undoLastRosterAction()" title="Hoàn tác: ${escRosterHtml(state.rosterUndoStack[state.rosterUndoStack.length - 1].description)} (Phím tắt: Ctrl+Z)" class="px-3 py-2 bg-blue-50 hover:bg-blue-100 text-blue-700 font-bold text-xs border border-blue-300 rounded-lg shadow-sm transition-colors flex items-center gap-1.5 cursor-pointer">
              <i class="fa-solid fa-rotate-left"></i> Hoàn tác (${state.rosterUndoStack.length})
            </button>
          ` : `
            <button disabled title="Chưa có thao tác nào để hoàn tác" class="px-3 py-2 bg-slate-50 text-slate-400 font-medium text-xs border border-slate-200 rounded-lg cursor-not-allowed flex items-center gap-1.5 opacity-60">
              <i class="fa-solid fa-rotate-left"></i> Hoàn tác
            </button>
          `}
          <button id="import-btn" class="px-3 py-2 bg-white hover:bg-slate-50 text-slate-700 font-semibold text-xs border border-slate-300 rounded-lg shadow-sm transition-colors flex items-center gap-1.5 cursor-pointer" title="Import từ file Excel (.xlsx) hoặc dán link Google Sheet">
            <i class="fa-solid fa-file-excel text-emerald-600"></i> Import file Excel / Dán link Google Sheet
          </button>
          ${savedGSheetUrl ? `
            <button onclick="quickSyncSavedGSheet()" class="px-3 py-2 bg-emerald-50 hover:bg-emerald-100 text-emerald-800 font-bold text-xs border border-emerald-300 rounded-lg shadow-sm transition-colors flex items-center gap-1.5 cursor-pointer" title="Cập nhật nhanh từ Google Sheet đã lưu">
              <i class="fa-solid fa-arrows-rotate text-emerald-600"></i> Cập nhật từ Google Sheet đã lưu
            </button>
          ` : ''}
          <button id="add-col-btn" onclick="openAddColumnModal()" class="px-3 py-2 bg-white hover:bg-slate-50 text-slate-700 font-semibold text-xs border border-slate-300 rounded-lg shadow-sm transition-colors flex items-center gap-1.5 cursor-pointer" title="Thêm trường thông tin mới vào danh sách lớp">
            <i class="fa-solid fa-table-columns text-blue-600"></i> Thêm trường thông tin
          </button>
          <button id="add-student-btn" class="px-3 py-2 bg-blue-600 hover:bg-blue-700 text-white font-bold text-xs rounded-lg shadow-sm transition-colors flex items-center gap-1.5 cursor-pointer">
            <i class="fa-solid fa-user-plus"></i> Thêm sinh viên
          </button>
          <button id="export-excel-btn" class="px-3 py-2 bg-emerald-600 hover:bg-emerald-700 text-white font-bold text-xs rounded-lg shadow-sm transition-colors flex items-center gap-1.5 cursor-pointer">
            <i class="fa-solid fa-file-excel"></i> Xuất Excel (.xlsx)
          </button>
        </div>
      </div>

      <!-- Linked Google Sheet Status Bar (if saved) -->
      ${savedGSheetUrl ? `
        <div class="px-4 py-2.5 bg-blue-50/70 border border-blue-200 rounded-xl flex flex-col sm:flex-row sm:items-center justify-between gap-2 text-xs">
          <div class="flex items-center gap-2 text-blue-900 truncate">
            <i class="fa-solid fa-link text-blue-600 shrink-0"></i>
            <span class="font-bold shrink-0">Google Sheet lớp liên kết:</span>
            <a href="${escRosterHtml(savedGSheetUrl)}" target="_blank" class="truncate text-blue-700 underline font-mono text-[11px] hover:text-blue-900">${escRosterHtml(savedGSheetUrl)}</a>
          </div>
          <div class="flex items-center gap-2 shrink-0">
            <button type="button" onclick="quickSyncSavedGSheet()" class="px-3 py-1 bg-blue-600 hover:bg-blue-700 text-white font-bold rounded-lg text-xs transition-colors flex items-center gap-1 cursor-pointer shadow-xs">
              <i class="fa-solid fa-arrows-rotate text-[11px]"></i> Cập nhật ngay
            </button>
            <button type="button" onclick="Storage.setGSheetUrl('${classId}', ''); renderApp(); showToast('Đã hủy liên kết Google Sheet của lớp', 'info');" class="text-slate-400 hover:text-red-600 text-xs p-1" title="Hủy liên kết">
              <i class="fa-solid fa-xmark"></i>
            </button>
          </div>
        </div>
      ` : ''}

      <!-- Data Validation & Error Detection Banner -->
      ${validation.invalidCount > 0 ? `
        <div class="bg-red-50/90 border border-red-200 rounded-xl p-4 shadow-sm space-y-3">
          <div class="flex flex-col lg:flex-row lg:items-center justify-between gap-3">
            <div class="flex items-start gap-3">
              <div class="w-9 h-9 rounded-lg bg-red-100 border border-red-200 text-red-700 flex items-center justify-center shrink-0 mt-0.5">
                <i class="fa-solid fa-triangle-exclamation text-base"></i>
              </div>
              <div>
                <div class="text-sm font-bold text-red-950 flex flex-wrap items-center gap-2">
                  Phát hiện ${validation.invalidCount} sinh viên có dữ liệu lỗi
                  <span class="text-[11px] font-semibold px-2 py-0.5 bg-red-100 text-red-800 border border-red-200 rounded-md font-mono-num">${validation.allErrors.length} lỗi</span>
                </div>
                <p class="text-xs text-red-800/90 mt-0.5">
                  Hệ thống tự động rà soát: trùng MSSV, thiếu trường bắt buộc (Họ tên, MSSV, Ngày sinh, Nơi sinh) và sai định dạng Số điện thoại / Email / Ngày sinh.
                </p>
              </div>
            </div>

            <div class="flex flex-wrap items-center gap-2 shrink-0">
              <button type="button" onclick="toggleRosterErrorFilter()" class="px-3 py-1.5 text-xs font-bold rounded-lg transition-colors flex items-center gap-1.5 cursor-pointer ${state.rosterFilter === 'errors' ? 'bg-red-700 text-white hover:bg-red-800 shadow-xs' : 'bg-white text-red-700 border border-red-300 hover:bg-red-100'}">
                <i class="fa-solid ${state.rosterFilter === 'errors' ? 'fa-list' : 'fa-filter'}"></i>
                ${state.rosterFilter === 'errors' ? 'Đang lọc dòng lỗi • Hiện tất cả' : `Chỉ hiện dòng lỗi (${validation.invalidCount})`}
              </button>
              <button type="button" onclick="openRosterErrorsModal()" class="px-3 py-1.5 bg-[#003B71] hover:bg-blue-900 text-white text-xs font-bold rounded-lg shadow-xs transition-colors flex items-center gap-1.5 cursor-pointer">
                <i class="fa-solid fa-clipboard-check"></i> Rà soát & sửa lỗi (${validation.allErrors.length})
              </button>
            </div>
          </div>

          <div class="flex flex-wrap items-center gap-2 pt-1 border-t border-red-200/70 text-[11px]">
            <span class="px-2.5 py-1 rounded-md font-semibold flex items-center gap-1.5 ${validation.duplicates > 0 ? 'bg-red-100 text-red-900 border border-red-300' : 'bg-white/70 text-slate-500 border border-slate-200'}">
              <i class="fa-solid fa-clone ${validation.duplicates > 0 ? 'text-red-600' : 'text-slate-400'}"></i>
              Trùng MSSV: <strong class="font-mono-num">${validation.duplicates}</strong>
            </span>
            <span class="px-2.5 py-1 rounded-md font-semibold flex items-center gap-1.5 ${validation.missingFields > 0 ? 'bg-slate-200 text-slate-900 border border-slate-400' : 'bg-white/70 text-slate-500 border border-slate-200'}">
              <i class="fa-solid fa-circle-minus ${validation.missingFields > 0 ? 'text-slate-700' : 'text-slate-400'}"></i>
              Thiếu trường bắt buộc: <strong class="font-mono-num">${validation.missingFields}</strong>
            </span>
            <span class="px-2.5 py-1 rounded-md font-semibold flex items-center gap-1.5 ${validation.phoneErrors > 0 ? 'bg-red-50 text-red-800 border border-red-300' : 'bg-white/70 text-slate-500 border border-slate-200'}">
              <i class="fa-solid fa-phone-slash ${validation.phoneErrors > 0 ? 'text-red-600' : 'text-slate-400'}"></i>
              Sai định dạng SĐT: <strong class="font-mono-num">${validation.phoneErrors}</strong>
            </span>
            <span class="px-2.5 py-1 rounded-md font-semibold flex items-center gap-1.5 ${validation.emailErrors > 0 ? 'bg-red-50 text-red-800 border border-red-300' : 'bg-white/70 text-slate-500 border border-slate-200'}">
              <i class="fa-solid fa-envelope-circle-check ${validation.emailErrors > 0 ? 'text-red-600' : 'text-slate-400'}"></i>
              Sai định dạng Email: <strong class="font-mono-num">${validation.emailErrors}</strong>
            </span>
            ${validation.dobErrors > 0 ? `
              <span class="px-2.5 py-1 rounded-md font-semibold flex items-center gap-1.5 bg-red-50 text-red-800 border border-red-300">
                <i class="fa-solid fa-calendar-xmark text-red-600"></i>
                Sai Ngày sinh: <strong class="font-mono-num">${validation.dobErrors}</strong>
              </span>
            ` : ''}
          </div>
        </div>
      ` : `
        <div class="bg-emerald-50/80 border border-emerald-200 rounded-xl px-4 py-2.5 flex flex-col sm:flex-row sm:items-center justify-between gap-2 text-xs">
          <div class="flex items-center gap-2 text-emerald-900">
            <i class="fa-solid fa-shield-check text-emerald-600 text-sm shrink-0"></i>
            <span>
              <strong>Phát hiện dữ liệu lỗi:</strong> Không có lỗi (${students.length} sinh viên đều đủ trường bắt buộc, không trùng MSSV, đúng định dạng SĐT/Email).
            </span>
          </div>
          <button type="button" onclick="runRosterErrorScan()" class="px-2.5 py-1 bg-white hover:bg-emerald-100 text-emerald-800 border border-emerald-300 font-semibold rounded-md text-[11px] flex items-center gap-1.5 transition-colors cursor-pointer shrink-0 self-start sm:self-auto">
            <i class="fa-solid fa-magnifying-glass-chart"></i> Quét lại dữ liệu
          </button>
        </div>
      `}

      <!-- Search & Quick Action Filter -->
      <div class="bg-white p-3 rounded-xl border border-slate-200 shadow-sm flex flex-wrap items-center gap-3">
        <div class="relative flex-1 min-w-[220px]">
          <i class="fa-solid fa-magnifying-glass absolute left-3 top-2.5 text-slate-400 text-xs"></i>
          <input type="text" id="roster-search-input" value="${escRosterHtml(state.rosterSearch)}" placeholder="Tìm nhanh theo Họ tên, MSSV, Ngày sinh, Nơi sinh, SĐT, Email..." class="w-full pl-8 pr-3 py-1.5 text-xs bg-slate-50 border border-slate-200 rounded-lg focus:outline-none focus:border-blue-600 focus:bg-white">
        </div>
        ${validation.invalidCount > 0 ? `
          <div class="flex items-center gap-1 bg-slate-100 p-1 rounded-lg text-[11px]">
            <button type="button" onclick="setRosterFilterMode('all')" class="px-2.5 py-1 rounded-md font-semibold transition-colors cursor-pointer ${state.rosterFilter === 'all' ? 'bg-white text-slate-900 shadow-2xs' : 'text-slate-600 hover:text-slate-900'}">
              Tất cả (${students.length})
            </button>
            <button type="button" onclick="setRosterFilterMode('errors')" class="px-2.5 py-1 rounded-md font-bold transition-colors cursor-pointer flex items-center gap-1 ${state.rosterFilter === 'errors' ? 'bg-red-600 text-white shadow-2xs' : 'text-red-700 hover:bg-red-50'}">
              <i class="fa-solid fa-triangle-exclamation text-[10px]"></i> Dòng lỗi (${validation.invalidCount})
            </button>
          </div>
        ` : ''}
        <div class="text-xs text-slate-500 font-mono-num shrink-0 pr-1">
          Hiển thị: <strong>${displayedStudents.length}</strong> / ${students.length} sinh viên
        </div>
      </div>

      <!-- Main Data Table -->
      <div class="bg-white rounded-xl border border-slate-200 shadow-sm overflow-hidden">
        <div class="overflow-x-auto">
          <table class="w-full text-left text-xs border-collapse">
            <thead class="bg-slate-50 border-b border-slate-200 text-slate-600 uppercase font-bold text-[11px] tracking-wider select-none">
              <tr>
                <th class="py-3 px-3 w-12 text-center">STT</th>
                <th class="py-3 px-3">Họ và tên</th>
                <th class="py-3 px-3">MSSV</th>
                <th class="py-3 px-3">Ngày sinh</th>
                <th class="py-3 px-3">Nơi sinh</th>
                ${hasAnyContact ? `<th class="py-3 px-3 min-w-[170px]">Liên hệ (SĐT / Email)</th>` : ''}
                
                <!-- Dynamic Custom Columns -->
                ${customCols.map(col => `
                  <th class="py-3 px-3 bg-blue-50/60 border-l border-blue-200 min-w-[145px]">
                    <div class="flex items-center justify-between gap-1.5">
                      <div class="flex items-center gap-1 min-w-0">
                        <span class="text-blue-900 font-bold truncate" title="${escRosterHtml(col.label)}">${escRosterHtml(col.label)}</span>
                        <span class="text-[9px] px-1 py-0.5 bg-blue-100 text-blue-800 rounded font-normal shrink-0">
                          ${col.type === 'checkbox' ? 'Hộp kiểm' : (col.type === 'number' ? 'Số' : 'Chữ')}
                        </span>
                      </div>
                      <button class="text-slate-400 hover:text-red-600 p-1 text-xs rounded hover:bg-red-50 transition-colors shrink-0 cursor-pointer" onclick="deleteCustomColumn('${col.key}', '${escRosterHtml(col.label)}')" title="Xóa cột ${escRosterHtml(col.label)} (Hoàn tác được bằng Ctrl+Z)">
                        <i class="fa-solid fa-trash-can text-[11px]"></i>
                      </button>
                    </div>
                  </th>
                `).join('')}

                <!-- Quick Add Column in Header -->
                <th class="py-2.5 px-2 text-center w-28 bg-slate-100/70 border-l border-slate-200">
                  <button type="button" onclick="openAddColumnModal()" class="py-1 px-2.5 text-[10px] font-bold text-blue-700 bg-white hover:bg-blue-50 border border-blue-300 rounded shadow-2xs transition-colors inline-flex items-center gap-1 cursor-pointer" title="Thêm trường thông tin mới">
                    <i class="fa-solid fa-plus text-[9px]"></i> Thêm cột
                  </button>
                </th>

                <th class="py-3 px-3 text-center w-20">Thao tác</th>
              </tr>
            </thead>
            <tbody class="divide-y divide-slate-100">
              ${displayedStudents.length === 0 ? `
                <tr>
                  <td colspan="${(hasAnyContact ? 8 : 7) + customCols.length}" class="py-8 text-center text-slate-400">
                    <i class="fa-solid fa-inbox text-3xl mb-2 block"></i>
                    Không tìm thấy sinh viên nào phù hợp bộ lọc
                  </td>
                </tr>
              ` : displayedStudents.map((st) => {
                const rowIssues = validation.studentErrorsMap[st.id] || [];
                const hasRowError = rowIssues.length > 0;
                const getFieldIssues = (field) => rowIssues.filter(iss => iss.field === field);

                const nameIssues = getFieldIssues('fullName');
                const mssvIssues = getFieldIssues('studentId');
                const dobIssues = getFieldIssues('dob');
                const pobIssues = getFieldIssues('pob');
                const phoneIssues = getFieldIssues('phone');
                const emailIssues = getFieldIssues('email');

                return `
                  <tr class="${hasRowError ? 'bg-red-50/45 hover:bg-red-50/75' : 'hover:bg-slate-50'} transition-colors">
                    <td class="py-2.5 px-3 text-center font-mono-num font-semibold ${hasRowError ? 'text-red-700 border-l-4 border-red-500' : 'text-slate-500'}">
                      <div class="flex flex-col items-center gap-0.5">
                        <span>${st.order}</span>
                        ${hasRowError ? `<span class="text-[9px] font-bold px-1 py-0.2 bg-red-100 text-red-700 rounded border border-red-200" title="${escRosterHtml(rowIssues.map(i => i.message).join(' | '))}">${rowIssues.length} lỗi</span>` : ''}
                      </div>
                    </td>
                    
                    <!-- Full Name -->
                    <td class="py-2.5 px-3 ${nameIssues.length ? 'bg-red-50/90' : ''}">
                      <div class="font-bold ${nameIssues.length ? 'text-red-700 italic' : 'text-slate-900'}">
                        ${st.fullName && st.fullName.trim() ? escRosterHtml(st.fullName) : '<span class="text-red-600 font-semibold">[Thiếu Họ và tên]</span>'}
                      </div>
                      ${nameIssues.map(i => `<div class="text-[10px] text-red-600 font-semibold mt-0.5"><i class="fa-solid fa-circle-exclamation"></i> ${escRosterHtml(i.label)}</div>`).join('')}
                    </td>

                    <!-- MSSV -->
                    <td class="py-2.5 px-3 font-mono-num ${mssvIssues.length ? 'bg-red-50/90 text-red-800 font-bold' : 'text-slate-800'}">
                      <div>${st.studentId && st.studentId.trim() ? escRosterHtml(st.studentId) : '<span class="text-red-600 font-semibold">[Thiếu MSSV]</span>'}</div>
                      ${mssvIssues.map(i => `<div class="text-[10px] text-red-600 font-sans font-semibold mt-0.5"><i class="fa-solid fa-circle-exclamation"></i> ${escRosterHtml(i.label)}</div>`).join('')}
                    </td>

                    <!-- DOB -->
                    <td class="py-2.5 px-3 font-mono-num ${dobIssues.length ? 'bg-red-50/90 text-red-800' : 'text-slate-700'}">
                      <div>${st.dob && st.dob.trim() ? escRosterHtml(st.dob) : '<span class="text-red-700 font-sans font-semibold">[Thiếu Ngày sinh]</span>'}</div>
                      ${dobIssues.map(i => `<div class="text-[10px] text-red-600 font-sans font-semibold mt-0.5"><i class="fa-solid fa-circle-exclamation"></i> ${escRosterHtml(i.label)}</div>`).join('')}
                    </td>

                    <!-- POB (Nơi sinh) -->
                    <td class="py-2.5 px-3 ${pobIssues.length ? 'bg-red-50/90 text-red-800' : 'text-slate-700'}">
                      <div>${st.pob && st.pob.trim() ? escRosterHtml(st.pob) : '<span class="text-red-700 font-semibold">[Thiếu Nơi sinh]</span>'}</div>
                      ${pobIssues.map(i => `<div class="text-[10px] text-red-600 font-semibold mt-0.5"><i class="fa-solid fa-circle-exclamation"></i> ${escRosterHtml(i.label)}</div>`).join('')}
                    </td>

                    <!-- Direct Contact Info (if any student has phone/email) -->
                    ${hasAnyContact ? `
                      <td class="py-2.5 px-3 ${(phoneIssues.length || emailIssues.length) ? 'bg-red-50/90' : ''}">
                        <div class="space-y-1 text-[11px]">
                          ${st.phone ? `
                            <div class="flex items-center gap-1.5 font-mono-num ${phoneIssues.length ? 'text-red-700 font-bold' : 'text-slate-700'}">
                              <i class="fa-solid fa-phone text-[10px] ${phoneIssues.length ? 'text-red-600' : 'text-slate-400'}"></i>
                              <span>${escRosterHtml(st.phone)}</span>
                            </div>
                          ` : ''}
                          ${phoneIssues.map(i => `<div class="text-[10px] text-red-600 font-semibold"><i class="fa-solid fa-circle-exclamation"></i> ${escRosterHtml(i.label)}</div>`).join('')}
                          ${st.email ? `
                            <div class="flex items-center gap-1.5 ${emailIssues.length ? 'text-red-700 font-bold' : 'text-slate-700'}">
                              <i class="fa-solid fa-envelope text-[10px] ${emailIssues.length ? 'text-red-600' : 'text-slate-400'}"></i>
                              <span class="truncate max-w-[180px]" title="${escRosterHtml(st.email)}">${escRosterHtml(st.email)}</span>
                            </div>
                          ` : ''}
                          ${emailIssues.map(i => `<div class="text-[10px] text-red-600 font-semibold"><i class="fa-solid fa-circle-exclamation"></i> ${escRosterHtml(i.label)}</div>`).join('')}
                          ${!st.phone && !st.email ? '<span class="text-slate-300">—</span>' : ''}
                        </div>
                      </td>
                    ` : ''}

                    <!-- Custom Fields (Interactive) -->
                    ${customCols.map(col => {
                      const val = st.customFields ? st.customFields[col.key] : '';
                      const colIssues = getFieldIssues(col.key);
                      const hasColErr = colIssues.length > 0;
                      return `
                        <td class="py-2.5 px-3 ${hasColErr ? 'bg-red-50/90 border-l border-red-200' : 'bg-blue-50/20 border-l border-blue-50'} text-center">
                          ${col.type === 'checkbox' ? `
                            <input type="checkbox" ${val ? 'checked' : ''} onchange="toggleCustomField('${st.id}', '${col.key}', this.checked)" class="w-4 h-4 text-blue-600 rounded border-slate-300 focus:ring-blue-500 cursor-pointer">
                          ` : `
                            <input type="${col.type === 'number' ? 'number' : 'text'}" value="${escRosterHtml(val || '')}" onchange="updateCustomFieldText('${st.id}', '${col.key}', this.value)" class="w-full px-2 py-1 text-xs border rounded focus:outline-none ${hasColErr ? 'border-red-400 bg-red-50 text-red-800 focus:border-red-600 font-semibold' : 'border-slate-200 bg-white focus:border-blue-600'}">
                            ${colIssues.map(i => `<div class="text-[10px] text-red-600 font-semibold text-left mt-0.5"><i class="fa-solid fa-circle-exclamation"></i> ${escRosterHtml(i.label)}</div>`).join('')}
                          `}
                        </td>
                      `;
                    }).join('')}

                    <!-- Empty cell matching the + Thêm cột header -->
                    <td class="py-2.5 px-2 bg-slate-50/20 border-l border-slate-100 text-center text-slate-300 text-xs">
                      <span class="text-slate-200">•</span>
                    </td>

                    <!-- Actions -->
                    <td class="py-2.5 px-3 text-center">
                      <div class="flex items-center justify-center gap-1">
                        <button class="p-1 ${hasRowError ? 'text-red-600 hover:text-red-800 bg-red-100/80' : 'text-slate-500 hover:text-blue-600'} rounded transition-colors cursor-pointer" onclick="openEditStudentModal('${st.id}')" title="${hasRowError ? 'Sửa dữ liệu lỗi' : 'Sửa thông tin'}">
                          <i class="fa-solid fa-pen-to-square"></i>
                        </button>
                        <button class="p-1 text-slate-500 hover:text-red-600 rounded transition-colors cursor-pointer" onclick="confirmDeleteStudent('${st.id}', '${escRosterHtml(st.fullName || st.studentId || 'sinh viên này')}')" title="Xóa sinh viên">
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
    </div>
  `;
}

// -------------------------------------------------------------
// -------------------------------------------------------------
// MODULE 7.4: DIGITAL SIGNATURE (Chữ ký số & Ký tay điện tử)
// -------------------------------------------------------------
function renderSignatureView() {
  const inkColor = state.signatureInkColor || '#003B71';
  const includeName = state.signatureIncludeName !== false;
  const isEditing = state.signatureIsEditing;
  const mode = state.signatureMode || 'draw';
  const currentFontId = state.signatureNameFont || 'Caveat';
  const currentFontObj = VIETNAMESE_HANDWRITING_FONTS.find(f => f.id === currentFontId) || VIETNAMESE_HANDWRITING_FONTS[0];

  return `
    <div class="max-w-4xl mx-auto space-y-6">
      <!-- Title -->
      <div class="bg-white p-5 rounded-xl border border-slate-200 shadow-sm flex flex-col sm:flex-row sm:items-center justify-between gap-3">
        <div>
          <h2 class="text-lg font-bold text-slate-900 flex items-center gap-2">
            <i class="fa-solid fa-signature text-[#003B71]"></i>
            Chữ ký số
          </h2>
          <p class="text-xs text-slate-500 mt-0.5">Quản lý chữ ký số mặc định, mẫu chữ ký nghệ thuật và ký tay điện tử dành cho Lớp trưởng</p>
        </div>
        <div class="text-xs font-semibold text-[#003B71] bg-blue-50 px-3.5 py-1.5 rounded-lg border border-blue-200 self-start sm:self-auto flex items-center gap-1.5">
          <i class="fa-solid fa-user-check text-[#003B71]"></i>
          Lớp trưởng: <strong>${state.currentUser.fullName}</strong>
        </div>
      </div>

      <!-- Legal Disclaimer Banner -->
      <div class="p-4 rounded-xl bg-blue-50 border border-blue-200 text-blue-900 text-xs flex items-start gap-3 shadow-xs">
        <i class="fa-solid fa-scale-balanced text-base text-[#003B71] mt-0.5 shrink-0"></i>
        <div class="leading-relaxed">
          <span class="font-bold text-[#003B71]">Lưu ý pháp lý:</span> Hình ảnh chữ ký chỉ hỗ trợ hoàn thiện các biểu mẫu hành chính nội bộ, không thay thế chữ ký điện tử theo quy định pháp luật. Mọi thao tác chèn chữ ký đều cần lớp trưởng chủ động xác nhận.
        </div>
      </div>

      <!-- Main Layout Grid -->
      <div class="grid grid-cols-1 lg:grid-cols-3 gap-6">
        
        <!-- Canvas & Signature Studio Customizer -->
        <div id="signature-editor-section" class="lg:col-span-2 bg-white rounded-xl border ${isEditing ? 'border-[#003B71] ring-2 ring-blue-100 shadow-md' : 'border-slate-200 shadow-sm'} p-5 space-y-4 transition-all">
          
          <!-- In-Edit Alert Banner -->
          ${isEditing ? `
            <div class="p-3 bg-sky-50 border border-sky-200 rounded-lg flex items-center justify-between gap-2 text-xs text-sky-900">
              <div class="flex items-center gap-2">
                <i class="fa-solid fa-pen-to-square text-sky-600 text-sm shrink-0"></i>
                <span><strong>Đang chỉnh sửa chữ ký mặc định:</strong> Bạn có thể đổi màu mực, đổi kiểu chữ ký nghệ thuật khác hoặc vẽ lại nét ký mới.</span>
              </div>
              <button type="button" id="cancel-edit-sig-btn" class="px-2.5 py-1 bg-white hover:bg-sky-100 text-sky-800 font-semibold rounded border border-sky-300 transition-colors shrink-0 cursor-pointer">
                Thoát sửa
              </button>
            </div>
          ` : ''}

          <div class="flex flex-col sm:flex-row sm:items-center justify-between gap-3 border-b border-slate-100 pb-3">
            <!-- Mode Switcher -->
            <div class="flex items-center gap-1 p-1 bg-slate-100 rounded-lg text-xs font-semibold">
              <button type="button" id="mode-draw-btn" class="px-3 py-1.5 rounded-md transition-all flex items-center gap-1.5 cursor-pointer ${mode === 'draw' ? 'bg-white text-[#003B71] shadow-xs' : 'text-slate-600 hover:text-slate-900'}">
                <i class="fa-solid fa-pencil"></i> Ký tay tự do
              </button>
              <button type="button" id="mode-template-btn" class="px-3 py-1.5 rounded-md transition-all flex items-center gap-1.5 cursor-pointer ${mode === 'template' ? 'bg-white text-[#003B71] shadow-xs' : 'text-slate-600 hover:text-slate-900'}">
                <i class="fa-solid fa-wand-magic-sparkles"></i> Mẫu chữ ký nghệ thuật
              </button>
            </div>
            
            <!-- Controls: Ink Color & Width -->
            <div class="flex items-center gap-3">
              <!-- Color Selector -->
              <div class="flex items-center gap-1.5 text-xs text-slate-600">
                <span class="font-medium text-slate-700">Màu mực:</span>
                <button type="button" id="ink-navy-btn" class="w-6 h-6 rounded-full bg-[#003B71] border-2 border-white transition-all cursor-pointer ${inkColor === '#003B71' ? 'ring-2 ring-blue-600 scale-110 shadow-xs' : 'ring-1 ring-slate-300 opacity-80 hover:opacity-100'}" title="Xanh ULIS Navy (#003B71)"></button>
                <button type="button" id="ink-royal-btn" class="w-6 h-6 rounded-full bg-[#1D4ED8] border-2 border-white transition-all cursor-pointer ${inkColor === '#1D4ED8' ? 'ring-2 ring-blue-600 scale-110 shadow-xs' : 'ring-1 ring-slate-300 opacity-80 hover:opacity-100'}" title="Xanh hành chính (#1D4ED8)"></button>
                <button type="button" id="ink-black-btn" class="w-6 h-6 rounded-full bg-[#0F172A] border-2 border-white transition-all cursor-pointer ${inkColor === '#0F172A' ? 'ring-2 ring-blue-600 scale-110 shadow-xs' : 'ring-1 ring-slate-300 opacity-80 hover:opacity-100'}" title="Đen công vụ (#0F172A)"></button>
              </div>

              <!-- Stroke Width -->
              <div class="flex items-center gap-1.5 text-xs text-slate-600 border-l border-slate-200 pl-3 ${mode === 'template' ? 'opacity-40 pointer-events-none' : ''}">
                <span class="font-medium text-slate-700">Nét:</span>
                <select id="pen-width-select" class="px-2 py-1 text-xs border border-slate-200 rounded focus:outline-none bg-slate-50 cursor-pointer">
                  <option value="1.5" ${state.signaturePenWidth === 1.5 ? 'selected' : ''}>Mảnh (1.5px)</option>
                  <option value="2.5" ${state.signaturePenWidth === 2.5 || !state.signaturePenWidth ? 'selected' : ''}>Vừa (2.5px)</option>
                  <option value="4" ${state.signaturePenWidth === 4 ? 'selected' : ''}>Đậm (4px)</option>
                </select>
              </div>
            </div>
          </div>

          <!-- Template Selection Grid (when mode === 'template') -->
          ${mode === 'template' ? `
            <div class="space-y-2">
              <div class="flex items-center justify-between text-xs text-slate-600">
                <span class="font-bold text-slate-800">Chọn 1 trong 4 kiểu mẫu chữ ký nghệ thuật:</span>
                <span class="text-[11px] text-slate-500">Tạo tự động từ họ tên lớp trưởng</span>
              </div>
              <div class="grid grid-cols-2 sm:grid-cols-4 gap-2.5">
                ${[
                  { id: 1, title: 'Thư pháp thanh lịch', desc: 'Calligraphy' },
                  { id: 2, title: 'Doanh nhân tối giản', desc: 'Executive' },
                  { id: 3, title: 'Phóng khoáng tự do', desc: 'Fluid Art' },
                  { id: 4, title: 'Chữ nghiêng cổ điển', desc: 'Classic' }
                ].map(tmpl => `
                  <button type="button" class="sig-template-card p-3 rounded-xl border text-left transition-all cursor-pointer ${state.signatureSelectedTemplate === tmpl.id ? 'border-[#003B71] bg-blue-50/70 ring-2 ring-blue-200 shadow-xs' : 'border-slate-200 bg-slate-50/50 hover:bg-slate-100/70'}" data-template-id="${tmpl.id}">
                    <div class="text-[11px] font-bold text-slate-800 flex items-center justify-between">
                      <span>Mẫu ${tmpl.id}</span>
                      ${state.signatureSelectedTemplate === tmpl.id ? '<i class="fa-solid fa-circle-check text-[#003B71]"></i>' : ''}
                    </div>
                    <div class="text-[10px] text-slate-500 mt-0.5">${tmpl.title}</div>
                    <div class="mt-2 text-center py-2 bg-white rounded-lg border border-slate-200/80 font-handwriting text-xl font-bold truncate px-1" style="color: ${inkColor};">
                      ${state.currentUser.fullName.split(' ').slice(-1)[0]}
                    </div>
                  </button>
                `).join('')}
              </div>
            </div>
          ` : ''}

          <!-- Canvas Element Area with Live Handwriting Name -->
          <div class="border-2 border-dashed border-slate-300 rounded-xl p-3 bg-slate-50/60 flex flex-col items-center justify-center relative">
            <canvas id="signature-canvas" width="550" height="220" class="w-full bg-white rounded-lg shadow-inner cursor-crosshair touch-none border border-slate-200"></canvas>
            
            <!-- Live Handwriting Name directly underneath signature -->
            <div id="canvas-handwriting-name" class="w-full text-center mt-2.5 transition-all select-none" style="display: ${includeName ? 'block' : 'none'};">
              <div class="text-[11px] uppercase tracking-wider text-slate-400 font-semibold mb-0.5">(Ký và ghi rõ họ tên)</div>
              <div id="canvas-handwriting-text" class="text-2xl sm:text-3xl font-bold tracking-wide transition-all" style="color: ${inkColor}; font-family: ${currentFontObj.family};">
                ${state.currentUser.fullName}
              </div>
            </div>

            <div class="text-[11px] text-slate-400 mt-2 select-none flex items-center gap-1.5">
              <i class="fa-solid fa-arrow-pointer text-[10px]"></i>
              ${mode === 'draw' ? 'Dùng chuột hoặc màn hình cảm ứng để ký vào khung trắng ở trên' : 'Mẫu chữ ký nghệ thuật đã hiển thị lên bàn vẽ, bạn có thể chỉnh sửa nét ký tự do'}
            </div>
          </div>

          <!-- Checkbox: Include Full Name Handwriting Underneath -->
          <label class="flex items-start gap-2.5 p-3 rounded-lg border border-slate-200 bg-slate-50 hover:bg-blue-50/60 cursor-pointer select-none transition-colors">
            <input type="checkbox" id="include-name-checkbox" class="mt-0.5 rounded text-[#003B71] focus:ring-[#003B71] w-4 h-4 cursor-pointer" ${includeName ? 'checked' : ''}>
            <div class="flex-1">
              <div class="text-xs font-bold text-slate-800">
                Tự động thêm Họ và tên của lớp trưởng ngay dưới chữ ký
              </div>
              <div class="text-[11px] text-slate-500 mt-0.5 leading-relaxed">
                Tự động đính kèm họ và tên (<strong>${state.currentUser.fullName}</strong>) với phông chữ viết tay hành chính rõ ràng, gọn gàng ngay dưới chữ ký. Nếu không thích, lớp trưởng có thể bỏ tích chọn để chỉ tải hoặc sử dụng mỗi phần chữ ký phía trên.
              </div>
            </div>
          </label>

          <!-- Handwriting Font Selector for Vietnamese Names -->
          <div id="name-font-selector-box" class="p-3.5 bg-slate-50/90 rounded-xl border border-slate-200 space-y-2.5 transition-all" style="display: ${includeName ? 'block' : 'none'};">
            <div class="flex flex-col sm:flex-row sm:items-center justify-between gap-2 border-b border-slate-200/60 pb-2">
              <div class="text-xs font-bold text-slate-800 flex items-center gap-1.5">
                <i class="fa-solid fa-font text-[#003B71]"></i>
                <span>Chọn phông chữ viết tay tiếng Việt cho Họ & Tên:</span>
              </div>
              <span class="text-[11px] font-semibold text-[#003B71] bg-blue-50 px-2.5 py-0.5 rounded border border-blue-200 self-start sm:self-auto flex items-center gap-1">
                Phông hiện tại: <strong id="current-font-label">${currentFontObj.name}</strong>
              </span>
            </div>

            <div class="grid grid-cols-2 sm:grid-cols-3 gap-2">
              ${VIETNAMESE_HANDWRITING_FONTS.map(f => {
                const isSelected = currentFontId === f.id;
                return `
                  <button type="button" class="name-font-card p-2.5 rounded-lg border text-left transition-all cursor-pointer ${isSelected ? 'border-[#003B71] bg-white ring-2 ring-blue-200 shadow-xs' : 'border-slate-200 bg-white/70 hover:bg-white hover:border-slate-300'}" data-font-id="${f.id}" data-font-family="${f.family}">
                    <div class="flex items-center justify-between text-[11px]">
                      <span class="font-bold text-slate-800 truncate">${f.name}</span>
                      ${isSelected ? '<i class="fa-solid fa-circle-check text-[#003B71] text-xs"></i>' : ''}
                    </div>
                    <div class="text-[10px] text-slate-500 truncate">${f.desc}</div>
                    <div class="name-font-card-preview mt-1 text-base sm:text-lg font-bold truncate ${f.cssClass}" style="color: ${inkColor}; font-family: ${f.family};">
                      ${state.currentUser.fullName}
                    </div>
                  </button>
                `;
              }).join('')}
            </div>
          </div>

          <!-- Action Buttons -->
          <div class="flex flex-wrap items-center justify-between gap-2 pt-2 border-t border-slate-100">
            <button type="button" id="clear-sig-btn" class="px-3 py-2 text-xs font-semibold text-slate-600 hover:text-red-600 bg-slate-100 hover:bg-slate-200 rounded-lg transition-colors flex items-center gap-1.5 cursor-pointer">
              <i class="fa-solid fa-eraser"></i> Xóa làm lại
            </button>

            <div class="flex items-center gap-2">
              <button type="button" id="download-sig-btn" class="px-3.5 py-2 text-xs font-semibold text-[#003B71] bg-blue-50 hover:bg-blue-100 border border-blue-200 rounded-lg transition-colors flex items-center gap-1.5 cursor-pointer">
                <i class="fa-solid fa-download"></i> Tải ảnh PNG trong suốt
              </button>
              <button type="button" id="save-sig-btn" class="px-4 py-2 text-xs font-bold text-white bg-[#003B71] hover:bg-[#00254A] rounded-lg shadow-sm transition-colors flex items-center gap-1.5 cursor-pointer">
                <i class="fa-solid fa-floppy-disk"></i> ${isEditing ? 'Cập nhật chữ ký mặc định' : 'Lưu làm chữ ký mặc định'}
              </button>
            </div>
          </div>
        </div>

        <!-- Saved Signature Profile Card -->
        <div class="bg-white rounded-xl border border-slate-200 shadow-sm p-5 space-y-4 flex flex-col justify-between">
          <div class="space-y-4">
            <div class="flex items-center justify-between border-b border-slate-100 pb-2">
              <h3 class="font-bold text-slate-900 text-sm flex items-center gap-2">
                <i class="fa-solid fa-stamp text-[#003B71]"></i>
                Chữ ký mặc định trong hồ sơ
              </h3>
              ${state.currentUser.signature ? `
                <span class="inline-flex items-center gap-1 text-[11px] font-bold text-emerald-700 bg-emerald-50 px-2 py-0.5 rounded border border-emerald-200">
                  <i class="fa-solid fa-circle-check"></i> Đang hoạt động
                </span>
              ` : `
                <span class="inline-flex items-center gap-1 text-[11px] font-bold text-slate-700 bg-slate-100 px-2 py-0.5 rounded border border-slate-300">
                  <i class="fa-solid fa-circle-exclamation"></i> Chưa thiết lập
                </span>
              `}
            </div>

            <!-- Preview Container -->
            <div id="saved-sig-preview-container" class="min-h-[170px] rounded-lg border border-slate-200 bg-slate-50 flex flex-col items-center justify-center p-4 relative overflow-hidden">
              ${state.currentUser.signature ? `
                <div class="p-3 bg-white/90 rounded-lg border border-slate-200 shadow-xs max-w-full flex flex-col items-center justify-center">
                  <img src="${state.currentUser.signature}" class="max-h-28 object-contain filter drop-shadow select-none" alt="Chữ ký lớp trưởng">
                </div>
                <div class="text-[11px] font-semibold text-emerald-700 mt-2.5 flex items-center gap-1 text-center">
                  <i class="fa-solid fa-check"></i> Đã kích hoạt cho tài khoản & sẵn sàng chèn biểu mẫu
                </div>
              ` : `
                <i class="fa-solid fa-pen-fancy text-slate-300 text-4xl mb-2"></i>
                <div class="text-xs font-semibold text-slate-600 text-center">Chưa có chữ ký mặc định được lưu</div>
                <div class="text-[11px] text-slate-400 text-center mt-1 max-w-xs">Hãy tạo chữ ký hoặc chọn mẫu chữ ký bên cạnh để lưu làm chữ ký mặc định</div>
              `}
            </div>

            <!-- Management Actions for Default Signature: Edit & Delete -->
            ${state.currentUser.signature ? `
              <div class="space-y-2 pt-1 border-t border-slate-100">
                <button type="button" id="edit-default-sig-btn" class="w-full px-3 py-2 text-xs font-bold text-[#003B71] bg-blue-50 hover:bg-blue-100 border border-blue-200 rounded-lg transition-colors flex items-center justify-center gap-1.5 cursor-pointer">
                  <i class="fa-solid fa-pen-to-square"></i> Chỉnh sửa chữ ký mặc định
                </button>
                <button type="button" id="delete-default-sig-btn" class="w-full px-3 py-2 text-xs font-bold text-red-700 bg-red-50 hover:bg-red-100 border border-red-200 rounded-lg transition-colors flex items-center justify-center gap-1.5 cursor-pointer" title="Xóa hoàn toàn chữ ký mặc định khỏi hệ thống">
                  <i class="fa-solid fa-trash-can"></i> Xóa chữ ký mặc định
                </button>
              </div>
            ` : ''}
          </div>

          <div class="text-xs text-slate-500 space-y-1.5 pt-3 border-t border-slate-100">
            <div class="flex justify-between">
              <span>Định dạng xuất:</span>
              <strong class="text-slate-800">PNG Transparent (Nền trong suốt)</strong>
            </div>
            <div class="flex justify-between">
              <span>Bảo vệ quyền:</span>
              <strong class="text-emerald-700">Xác nhận trước khi chèn</strong>
            </div>
            <div class="flex justify-between">
              <span>Phông chữ họ tên:</span>
              <strong id="saved-card-font-name" class="text-[#003B71]">${currentFontObj.name}</strong>
            </div>
          </div>
        </div>

      </div>
    </div>
  `;
}

// -------------------------------------------------------------
// MODULE 7.5: CONGRESS DOSSIER (Hồ sơ Đại hội Chi hội)
// -------------------------------------------------------------
function renderDocumentsView() {
  return `
    <div class="space-y-6">
      <!-- Header -->
      <div class="bg-white p-5 rounded-xl border border-slate-200 shadow-sm flex flex-col sm:flex-row sm:items-center justify-between gap-4">
        <div>
          <h2 class="text-lg font-bold text-slate-900 flex items-center gap-2">
            <i class="fa-solid fa-file-signature text-blue-600"></i>
            Hồ sơ Đại hội Chi hội
          </h2>
          <p class="text-xs text-slate-500 mt-0.5">Bộ Hồ Sơ Đại Hội Chi Hội (6 Văn Bản chuẩn hành chính)</p>
        </div>

        <div class="inline-flex items-center gap-2 px-3 py-1.5 text-xs font-bold rounded-lg bg-[#003B71] text-white shadow-sm self-start sm:self-auto">
          <i class="fa-solid fa-folder-open"></i> Bộ Hồ Sơ Đại Hội Chi Hội (6 VB)
        </div>
      </div>

      <!-- Document Content Area -->
      ${renderCongressDossierDoc()}
    </div>
  `;
}

const CONGRESS_DOC_TITLES = [
  '1. Diễn văn khai mạc Đại hội Chi hội',
  '2. Báo cáo kiểm tra tư cách đại biểu',
  '3. Báo cáo tổng kết công tác nhiệm kỳ trước',
  '4. Báo cáo kiểm điểm Ban Chấp hành',
  '5. Biên bản Đại hội Chi hội & Kiểm phiếu',
  '6. Diễn văn bế mạc Đại hội Chi hội'
];

function renderCongressDossierDoc() {
  const classId = state.currentUser.role === 'admin' ? '23E12' : state.currentUser.classId;
  const congress = Storage.getCongress(classId);

  const docTitles = CONGRESS_DOC_TITLES;

  // Validation before export
  const isPresentValid = Number(congress.presentDelegates) <= Number(congress.totalDelegates);
  const candidatesArr = congress.candidates.split(',').map(s => s.trim()).filter(Boolean);
  const isCandidatesValid = candidatesArr.length >= Number(congress.seatsToElect);

  const hasCongressErrors = !isPresentValid || !isCandidatesValid || !congress.branchName;

  return `
    <div class="grid grid-cols-1 xl:grid-cols-12 gap-6">
      
      <!-- Left: Single-Input Autofill Form (5 cols) -->
      <div class="xl:col-span-5 bg-white rounded-xl border border-slate-200 shadow-sm p-5 space-y-4">
        <div>
          <h3 class="font-bold text-slate-900 text-sm flex items-center gap-2">
            <i class="fa-solid fa-wand-magic-sparkles text-blue-600"></i>
            Tái Sử Dụng Dữ Liệu - Nhập Một Lần (Autofill)
          </h3>
        </div>

        <!-- Pre-Export Error Checking Alert -->
        ${hasCongressErrors ? `
          <div class="p-3 rounded-lg bg-red-50 border border-red-200 text-red-900 text-xs space-y-1">
            <div class="font-bold flex items-center gap-1.5">
              <i class="fa-solid fa-triangle-exclamation text-red-600"></i> Phát hiện sai lệch thông tin hồ sơ:
            </div>
            ${!isPresentValid ? '<div>• Số đại biểu có mặt không thể lớn hơn số triệu tập</div>' : ''}
            ${!isCandidatesValid ? '<div>• Số ứng cử viên phải lớn hơn hoặc bằng số lượng cần bầu</div>' : ''}
          </div>
        ` : `
          <div class="p-2.5 rounded-lg bg-emerald-50 border border-emerald-200 text-emerald-900 text-xs flex items-center gap-2">
            <i class="fa-solid fa-circle-check text-emerald-600"></i>
            <span>Dữ liệu đại hội đã được chuẩn hóa & sẵn sàng xuất trọn bộ.</span>
          </div>
        `}

        <form id="congress-form" class="space-y-3 text-xs">
          <div class="grid grid-cols-2 gap-3">
            <div>
              <label class="block font-bold text-slate-700 mb-1">Tên Chi hội</label>
              <input type="text" id="cg-branch" value="${congress.branchName}" class="w-full px-2.5 py-1.5 border border-slate-300 rounded-lg focus:outline-none focus:border-blue-600">
            </div>
            <div>
              <label class="block font-bold text-slate-700 mb-1">Nhiệm kỳ</label>
              <input type="text" id="cg-tenure" value="${congress.tenure}" class="w-full px-2.5 py-1.5 border border-slate-300 rounded-lg focus:outline-none focus:border-blue-600">
            </div>
          </div>

          <div>
            <label class="block font-bold text-slate-700 mb-1">Liên chi Hội trực thuộc</label>
            <input type="text" id="cg-assoc" value="${congress.associationName}" class="w-full px-2.5 py-1.5 border border-slate-300 rounded-lg focus:outline-none focus:border-blue-600">
          </div>

          <div class="grid grid-cols-2 gap-3">
            <div>
              <label class="block font-bold text-slate-700 mb-1">Thời gian tổ chức</label>
              <input type="text" id="cg-time" value="${congress.dateTime}" class="w-full px-2.5 py-1.5 border border-slate-300 rounded-lg focus:outline-none focus:border-blue-600">
            </div>
            <div>
              <label class="block font-bold text-slate-700 mb-1">Địa điểm</label>
              <input type="text" id="cg-location" value="${congress.location}" class="w-full px-2.5 py-1.5 border border-slate-300 rounded-lg focus:outline-none focus:border-blue-600">
            </div>
          </div>

          <div class="grid grid-cols-3 gap-2">
            <div>
              <label class="block font-bold text-slate-700 mb-1">ĐB Triệu tập</label>
              <input type="number" id="cg-total-del" value="${congress.totalDelegates}" class="w-full px-2 py-1.5 border border-slate-300 rounded-lg focus:outline-none focus:border-blue-600 text-center font-mono-num font-bold">
            </div>
            <div>
              <label class="block font-bold text-slate-700 mb-1">ĐB Có mặt</label>
              <input type="number" id="cg-present-del" value="${congress.presentDelegates}" class="w-full px-2 py-1.5 border border-slate-300 rounded-lg focus:outline-none focus:border-blue-600 text-center font-mono-num font-bold">
            </div>
            <div>
              <label class="block font-bold text-slate-700 mb-1">Số lượng bầu</label>
              <input type="number" id="cg-seats" value="${congress.seatsToElect}" class="w-full px-2 py-1.5 border border-slate-300 rounded-lg focus:outline-none focus:border-blue-600 text-center font-mono-num font-bold">
            </div>
          </div>

          <div>
            <label class="block font-bold text-slate-700 mb-1">Đoàn Chủ tịch Đại hội (3 đ/c)</label>
            <input type="text" id="cg-presidium" value="${congress.presidium}" class="w-full px-2.5 py-1.5 border border-slate-300 rounded-lg focus:outline-none focus:border-blue-600">
          </div>

          <div>
            <label class="block font-bold text-slate-700 mb-1">Đoàn Thư ký Đại hội (2 đ/c)</label>
            <input type="text" id="cg-secretariat" value="${congress.secretariat}" class="w-full px-2.5 py-1.5 border border-slate-300 rounded-lg focus:outline-none focus:border-blue-600">
          </div>

          <div>
            <label class="block font-bold text-slate-700 mb-1">Ban Kiểm phiếu (Trưởng ban & Ủy viên)</label>
            <input type="text" id="cg-vote-comm" value="${congress.voteCountingCommittee}" class="w-full px-2.5 py-1.5 border border-slate-300 rounded-lg focus:outline-none focus:border-blue-600">
          </div>

          <div>
            <label class="block font-bold text-slate-700 mb-1">Danh sách Ứng cử viên BCH</label>
            <textarea id="cg-candidates" rows="2" class="w-full px-2.5 py-1.5 border border-slate-300 rounded-lg focus:outline-none focus:border-blue-600">${congress.candidates}</textarea>
          </div>

          <button type="submit" class="w-full py-2 bg-blue-600 hover:bg-blue-700 text-white font-bold rounded-lg transition-colors shadow-sm">
            Cập nhật & Đồng bộ sang 6 văn bản
          </button>
        </form>
      </div>

      <!-- Right: Document Preview & Batch Export (7 cols) -->
      <div class="xl:col-span-7 space-y-4">
        
        <!-- Document Selector Pills & Export Action -->
        <div class="bg-white rounded-xl border border-slate-200 shadow-sm p-4 flex flex-col sm:flex-row sm:items-center justify-between gap-3">
          <div class="flex items-center gap-1 overflow-x-auto py-1 max-w-full">
            ${docTitles.map((t, idx) => `
              <button onclick="state.congressDocIndex = ${idx}; renderApp();" class="px-2.5 py-1 text-xs font-semibold rounded-md whitespace-nowrap transition-colors ${state.congressDocIndex === idx ? 'bg-[#003B71] text-white shadow-sm' : 'bg-slate-100 text-slate-700 hover:bg-slate-200'}">
                VB ${idx + 1}
              </button>
            `).join('')}
          </div>

          <button id="export-congress-bundle-btn" class="px-3.5 py-2 bg-emerald-600 hover:bg-emerald-700 text-white font-bold text-xs rounded-lg shadow-sm transition-colors flex items-center gap-1.5 shrink-0">
            <i class="fa-solid fa-download"></i> Tải Trọn Bộ 6 Văn Bản
          </button>
        </div>

        <!-- Document Preview Body -->
        <div id="congress-doc-paper" class="bg-white rounded-xl border border-slate-300 shadow-md p-6 doc-preview text-slate-900 text-[11.5px] leading-relaxed">
          ${renderSpecificCongressDoc(congress, state.congressDocIndex)}
        </div>

      </div>

    </div>
  `;
}

function renderSpecificCongressDoc(cg, index) {
  // Common Header
  const headerHtml = `
    <div class="grid grid-cols-2 text-center pb-3 border-b border-slate-300 mb-4">
      <div>
        <div class="uppercase font-bold text-[10px]">HỘI SINH VIÊN VIỆT NAM TP. HÀ NỘI</div>
        <div class="uppercase font-bold text-[10px]">${cg.associationName.toUpperCase()}</div>
        <div class="font-bold text-[10px] mt-0.5">${cg.branchName.toUpperCase()}</div>
      </div>
      <div>
        <div class="uppercase font-bold text-[10px]">CỘNG HÒA XÃ HỘI CHỦ NGHĨA VIỆT NAM</div>
        <div class="font-bold text-[10px]">Độc lập – Tự do – Hạnh phúc</div>
        <div class="text-[9px] italic mt-0.5">Hà Nội, ${cg.dateTime}</div>
      </div>
    </div>
  `;

  if (index === 0) {
    return `
      ${headerHtml}
      <div class="text-center my-3">
        <h2 class="text-sm font-bold uppercase tracking-tight">DIỄN VĂN KHAI MẠC</h2>
        <div class="font-bold text-xs uppercase">ĐẠI HỘI CHI HỘI ${cg.branchName.toUpperCase()}</div>
        <div class="text-[10px] italic">Nhiệm kỳ ${cg.tenure}</div>
      </div>

      <div class="space-y-2 mt-4 text-justify">
        <p><em>Kính thưa các quý vị đại biểu, các vị khách quý!</em></p>
        <p><em>Thưa toàn thể Đại hội!</em></p>
        <p>Hôm nay, trong không khí thi đua sôi nổi của tuổi trẻ Trường Đại học Ngoại ngữ – ĐHQGHN, được sự đồng ý của Ban Thư ký Hội Sinh viên Trường và Ban Chấp hành ${cg.associationName}, Chi hội <strong>${cg.branchName}</strong> long trọng tổ chức Đại hội Chi hội nhiệm kỳ <strong>${cg.tenure}</strong> tại <strong>${cg.location}</strong>.</p>
        <p>Đại hội chúng ta có nhiệm vụ đánh giá toàn diện kết quả công tác Hội và phong trào sinh viên nhiệm kỳ qua, kiểm điểm sự lãnh đạo của Ban Chấp hành Chi hội, đồng thời thảo luận và quyết định mục tiêu, phương hướng cho nhiệm kỳ mới; bầu ra Ban Chấp hành mới đủ năng lực và phẩm chất để dẫn dắt tập thể.</p>
        <p>Với tinh thần <strong>"Bản lĩnh – Sáng tạo – Hội nhập – Phát triển"</strong>, tôi xin trân trọng tuyên bố Khai mạc Đại hội Chi hội ${cg.branchName} nhiệm kỳ ${cg.tenure}!</p>
      </div>

      <div class="grid grid-cols-2 text-center mt-6 pt-2">
        <div></div>
        <div>
          <div class="font-bold text-[10px]">THAY MẶT ĐOÀN CHỦ TỊCH</div>
          <div class="text-[9px] italic">(Ký và ghi rõ họ tên)</div>
          <div class="h-12 flex items-center justify-center">
            ${state.currentUser.signature ? `<img src="${state.currentUser.signature}" class="max-h-10" alt="Chữ ký">` : ''}
          </div>
          <div class="font-bold text-[10px]">${cg.presidium.split(',')[0] || 'Chủ tọa'}</div>
        </div>
      </div>
    `;
  } else if (index === 1) {
    return `
      ${headerHtml}
      <div class="text-center my-3">
        <h2 class="text-sm font-bold uppercase tracking-tight">BÁO CÁO KIỂM TRA TƯ CÁCH ĐẠI BIỂU</h2>
        <div class="font-bold text-xs uppercase">ĐẠI HỘI CHI HỘI ${cg.branchName.toUpperCase()}</div>
        <div class="text-[10px] italic">Nhiệm kỳ ${cg.tenure}</div>
      </div>

      <div class="space-y-2 mt-4">
        <p>Ban Kiểm tra tư cách đại biểu xin báo cáo trước Đại hội tình hình đại biểu tham dự như sau:</p>
        <p>1. Tổng số đại biểu triệu tập: <strong>${cg.totalDelegates}</strong> đồng chí.</p>
        <p>2. Tổng số đại biểu có mặt tham dự: <strong>${cg.presentDelegates}</strong> đồng chí (Đạt tỷ lệ: <strong>${Math.round((cg.presentDelegates / cg.totalDelegates) * 100)}%</strong>).</p>
        <p>3. Đại biểu vắng mặt: <strong>${cg.totalDelegates - cg.presentDelegates}</strong> đồng chí.</p>
        <p>4. Tình hình tư cách đại biểu: 100% đại biểu có mặt đều là hội viên chính thức đang học tập và sinh hoạt tại Chi hội ${cg.branchName}, có đầy đủ tư cách tham gia Đại hội theo quy định của Điều lệ Hội Sinh viên Việt Nam.</p>
        <p>Căn cứ quy định, Đại hội Chi hội ${cg.branchName} nhiệm kỳ ${cg.tenure} hoàn toàn đủ điều kiện tiến hành hợp lệ.</p>
      </div>
    `;
  } else if (index === 4) {
    return `
      ${headerHtml}
      <div class="text-center my-3">
        <h2 class="text-sm font-bold uppercase tracking-tight">BIÊN BẢN ĐẠI HỘI CHI HỘI & KIỂM PHIẾU BẦU CỬ</h2>
        <div class="font-bold text-xs uppercase">ĐẠI HỘI CHI HỘI ${cg.branchName.toUpperCase()}</div>
        <div class="text-[10px] italic">Nhiệm kỳ ${cg.tenure}</div>
      </div>

      <div class="space-y-2 mt-4 text-[10.5px]">
        <p>Vào hồi ${cg.dateTime}, tại ${cg.location}, Đại hội đã tiến hành bầu cử Ban Chấp hành Chi hội nhiệm kỳ mới:</p>
        <p>• Đoàn Chủ tịch: <strong>${cg.presidium}</strong></p>
        <p>• Đoàn Thư ký: <strong>${cg.secretariat}</strong></p>
        <p>• Ban Kiểm phiếu: <strong>${cg.voteCountingCommittee}</strong></p>
        <p>• Số lượng đại biểu phát phiếu: <strong>${cg.presentDelegates}</strong> phiếu | Thu về: <strong>${cg.presentDelegates}</strong> phiếu hợp lệ.</p>
        <p>• Số lượng BCH được Đại hội biểu quyết cần bầu: <strong>${cg.seatsToElect}</strong> đồng chí.</p>
        <p>• Danh sách bầu cử gồm <strong>${cg.candidates.split(',').length}</strong> đồng chí: ${cg.candidates}.</p>
      </div>

      <div class="grid grid-cols-2 text-center mt-6 pt-2">
        <div>
          <div class="font-bold text-[10px]">TRƯỞNG BAN KIỂM PHIẾU</div>
          <div class="text-[9px] italic">(Ký và ghi rõ họ tên)</div>
          <div class="h-12 flex items-center justify-center">
            <span class="text-slate-400 italic text-[9px]">(Ký tên)</span>
          </div>
          <div class="font-bold text-[10px]">${cg.voteCountingCommittee.split('(')[0] || 'Trưởng ban'}</div>
        </div>
        <div>
          <div class="font-bold text-[10px]">THAY MẶT ĐOÀN THƯ KÝ</div>
          <div class="text-[9px] italic">(Ký và ghi rõ họ tên)</div>
          <div class="h-12 flex items-center justify-center">
            <span class="text-slate-400 italic text-[9px]">(Ký tên)</span>
          </div>
          <div class="font-bold text-[10px]">${cg.secretariat.split(',')[0]}</div>
        </div>
      </div>
    `;
  } else {
    const docHeading = (CONGRESS_DOC_TITLES[index] || 'Văn bản Đại hội Chi hội').replace(/^\d+\.\s*/, '');
    return `
      ${headerHtml}
      <div class="text-center my-3">
        <h2 class="text-sm font-bold uppercase tracking-tight">${docHeading.toUpperCase()}</h2>
        <div class="font-bold text-xs uppercase">ĐẠI HỘI CHI HỘI ${cg.branchName.toUpperCase()}</div>
        <div class="text-[10px] italic">Nhiệm kỳ ${cg.tenure}</div>
      </div>

      <div class="space-y-3 mt-4 text-justify">
        <p>Kính thưa toàn thể Đại hội, thực hiện phương hướng hoạt động công tác Hội và phong trào sinh viên của ${cg.associationName}, Chi hội <strong>${cg.branchName}</strong> đã nỗ lực phát huy sức trẻ, tinh thần đoàn kết và đạt được nhiều thành tích xuất sắc trong học tập, nghiên cứu khoa học cũng như hoạt động tình nguyện.</p>
        <p>Văn bản này đã được đồng bộ tự động đầy đủ các thông số về thời gian (${cg.dateTime}), địa điểm (${cg.location}), số lượng đại biểu (${cg.presentDelegates}/${cg.totalDelegates}) và danh sách nhân sự chủ chốt.</p>
      </div>
    `;
  }
}

// -------------------------------------------------------------
// MODULE 7.6: ATTENDANCE TRACKER (Sổ Chuyên Cần & Cấm Thi)
// -------------------------------------------------------------
function renderAttendanceView() {
  const classId = state.currentUser.role === 'admin' ? '23E12' : state.currentUser.classId;
  const store = Storage.getAttendanceStore(classId);
  const attendance = Storage.getAttendance(classId);
  const students = Storage.getStudents(classId);
  const totalWeeks = attendance.totalWeeks || 15;
  const thresholdPct = attendance.absenceThresholdPct || 20;

  // Helper to count at-risk students per subject tab
  const countRiskInCourse = (course) => {
    const cWeeks = course.totalWeeks || 15;
    const cThresh = course.absenceThresholdPct || 20;
    let count = 0;
    students.forEach(st => {
      const rec = (course.records && course.records[st.studentId]) || Array(cWeeks).fill('P');
      const unexcused = rec.filter(x => x === 'U').length;
      const excused = rec.filter(x => x === 'A').length;
      const lates = rec.filter(x => x === 'L').length;
      const pct = Math.round(((unexcused + excused + lates * 0.5) / cWeeks) * 100);
      if (pct >= cThresh) count++;
    });
    return count;
  };

  const escapeAttr = (str) => String(str || '').replace(/&/g, '&amp;').replace(/"/g, '&quot;').replace(/</g, '&lt;').replace(/>/g, '&gt;');

  return `
    <div class="space-y-5">
      <!-- Title & Export Actions -->
      <div class="flex flex-col lg:flex-row lg:items-center justify-between gap-3 bg-white p-5 rounded-xl border border-slate-200 shadow-sm">
        <div>
          <h2 class="text-lg font-bold text-slate-900 flex items-center gap-2">
            <i class="fa-solid fa-clipboard-check text-blue-600"></i>
            Sổ Theo Dõi Chuyên Cần & Cảnh Báo Nguy Cơ Cấm Thi
          </h2>
          <p class="text-xs text-slate-500 mt-0.5">Tạo tab theo dõi chuyên cần riêng cho từng môn học và xuất file Excel theo môn</p>
        </div>

        <div class="flex flex-wrap items-center gap-2.5">
          <!-- Threshold Config -->
          <div class="flex items-center gap-2 px-3 py-1.5 bg-slate-50 border border-slate-300 rounded-lg text-xs">
            <span class="text-slate-600 font-medium">Ngưỡng cấm thi:</span>
            <input type="number" id="threshold-input" min="5" max="50" step="5" value="${thresholdPct}" onchange="updateAbsenceThreshold(this.value)" class="w-12 px-1 text-center font-bold text-slate-900 bg-white border border-slate-200 rounded">
            <span class="font-bold text-slate-700">%</span>
          </div>

          <button id="export-att-excel-btn" class="px-3.5 py-2 bg-emerald-600 hover:bg-emerald-700 text-white font-bold text-xs rounded-lg shadow-sm transition-colors flex items-center gap-1.5 cursor-pointer">
            <i class="fa-solid fa-file-excel"></i> Xuất Excel môn này (.xlsx)
          </button>

          ${store.courses.length > 1 ? `
            <button id="export-all-att-excel-btn" class="px-3.5 py-2 bg-[#003B71] hover:bg-[#00254A] text-white font-bold text-xs rounded-lg shadow-sm transition-colors flex items-center gap-1.5 cursor-pointer" title="Xuất tất cả ${store.courses.length} môn học thành các sheet riêng trong 1 file Excel">
              <i class="fa-solid fa-layer-group"></i> Xuất tất cả (${store.courses.length} môn)
            </button>
          ` : ''}
        </div>
      </div>

      <!-- Subject Tabs Bar -->
      <div class="bg-white p-3.5 rounded-xl border border-slate-200 shadow-sm space-y-3">
        <div class="flex flex-wrap items-center justify-between gap-2">
          <div class="text-xs font-bold text-slate-700 flex items-center gap-1.5">
            <i class="fa-solid fa-book-open text-[#003B71]"></i>
            <span>Danh sách môn học điểm danh (${store.courses.length}):</span>
          </div>
          <button type="button" onclick="openAddCourseModal()" class="px-3 py-1.5 bg-blue-50 hover:bg-blue-100 text-[#003B71] font-bold text-xs rounded-lg border border-blue-200 transition-colors flex items-center gap-1.5 cursor-pointer">
            <i class="fa-solid fa-plus"></i> Thêm môn học mới
          </button>
        </div>

        <!-- Tabs List -->
        <div class="flex items-center gap-2 overflow-x-auto pb-1">
          ${store.courses.map(course => {
            const isActive = course.id === attendance.id;
            const riskCount = countRiskInCourse(course);
            return `
              <div class="group inline-flex items-center rounded-lg border transition-all shrink-0 ${isActive ? 'bg-[#003B71] text-white border-[#003B71] shadow-sm' : 'bg-slate-50 text-slate-700 border-slate-200 hover:bg-slate-100'}">
                <button type="button" onclick="switchAttendanceCourse('${course.id}')" class="px-3 py-2 text-xs font-bold flex items-center gap-2 cursor-pointer">
                  <span class="max-w-[200px] truncate">${escapeAttr(course.courseName)}</span>
                  ${riskCount > 0 ? `
                    <span class="px-1.5 py-0.5 text-[10px] rounded font-mono-num font-bold ${isActive ? 'bg-red-500 text-white' : 'bg-red-100 text-red-700'}">${riskCount}</span>
                  ` : ''}
                </button>
                <div class="flex items-center pr-1.5 gap-0.5">
                  <button type="button" onclick="openRenameCourseModal('${course.id}')" title="Sửa tên môn học" class="p-1 rounded transition-colors cursor-pointer ${isActive ? 'text-blue-200 hover:text-white hover:bg-white/10' : 'text-slate-400 hover:text-blue-700 hover:bg-blue-50'}">
                    <i class="fa-solid fa-pen text-[10px]"></i>
                  </button>
                  ${store.courses.length > 1 ? `
                    <button type="button" onclick="confirmDeleteAttendanceCourse('${course.id}')" title="Xóa tab môn học này" class="p-1 rounded transition-colors cursor-pointer ${isActive ? 'text-blue-200 hover:text-red-200 hover:bg-white/10' : 'text-slate-400 hover:text-red-600 hover:bg-red-50'}">
                      <i class="fa-solid fa-xmark text-xs"></i>
                    </button>
                  ` : ''}
                </div>
              </div>
            `;
          }).join('')}
        </div>

        <!-- Inline Quick Edit Subject Name for Active Tab -->
        <div class="pt-2.5 border-t border-slate-100 flex flex-col sm:flex-row sm:items-center justify-between gap-2.5 text-xs">
          <div class="flex flex-1 items-center gap-2">
            <label for="active-course-name-input" class="font-bold text-slate-700 shrink-0">Tên môn học đang mở:</label>
            <input type="text" id="active-course-name-input" value="${escapeAttr(attendance.courseName)}" onchange="renameActiveCourse(this.value)" placeholder="Nhập tên môn học (VD: Nghe - Nói 3, Ngữ âm học...)" class="flex-1 max-w-md px-3 py-1.5 border border-slate-300 rounded-lg font-semibold text-slate-900 bg-white focus:outline-none focus:border-[#003B71] focus:ring-1 focus:ring-[#003B71]">
          </div>
          <div class="text-[11px] text-slate-500">
            Nhập tên môn rồi nhấn <strong>Enter</strong> hoặc click ra ngoài để lưu tên tab
          </div>
        </div>
      </div>

      <!-- Statutory Disclaimer Banner -->
      <div class="p-4 rounded-xl bg-blue-50 border border-blue-200 text-blue-950 text-xs flex items-start gap-3">
        <i class="fa-solid fa-triangle-exclamation text-base text-blue-700 mt-0.5 shrink-0"></i>
        <div class="leading-relaxed">
          <strong>Lưu ý quy chế đào tạo:</strong> Dữ liệu mang tính hỗ trợ lớp trưởng theo dõi chuyên cần và nhắc nhở sinh viên; <em>kết luận chính thức về điều kiện dự thi kết thúc học phần thuộc thẩm quyền của giảng viên học phần và Nhà trường</em> theo quy định đào tạo ĐHQGHN.
        </div>
      </div>

      <!-- Quick Legend & Week Quick Filler -->
      <div class="bg-white p-3 rounded-xl border border-slate-200 shadow-sm flex flex-wrap items-center justify-between gap-3 text-xs">
        <div class="flex items-center gap-3">
          <span class="font-bold text-slate-700">Ký hiệu:</span>
          <span class="inline-flex items-center gap-1"><span class="w-3 h-3 rounded-full bg-emerald-600"></span> <strong>P</strong> (Có mặt)</span>
          <span class="inline-flex items-center gap-1"><span class="w-3 h-3 rounded-full bg-blue-600"></span> <strong>A</strong> (Vắng có phép)</span>
          <span class="inline-flex items-center gap-1"><span class="w-3 h-3 rounded-full bg-red-600"></span> <strong>U</strong> (Vắng không phép)</span>
          <span class="inline-flex items-center gap-1"><span class="w-3 h-3 rounded-full bg-sky-500"></span> <strong>L</strong> (Đi muộn)</span>
        </div>
        <div class="text-[11px] text-slate-500">
          * Nhấp vào ô bất kỳ để xoay vòng trạng thái (P → A → U → L)
        </div>
      </div>

      <!-- 15-Week Attendance Matrix -->
      <div class="bg-white rounded-xl border border-slate-200 shadow-sm overflow-hidden">
        <div class="overflow-x-auto">
          <table class="w-full text-left text-xs border-collapse">
            <thead class="bg-slate-50 border-b border-slate-200 text-slate-600 uppercase font-bold text-[10px] tracking-wider select-none">
              <tr>
                <th class="py-3 px-2 text-center w-8">STT</th>
                <th class="py-3 px-3 min-w-[150px]">Họ và tên</th>
                <th class="py-3 px-2 min-w-[80px]">MSSV</th>

                <!-- Weeks 1 to 15 -->
                ${Array.from({ length: totalWeeks }, (_, i) => `
                  <th class="py-3 px-1 text-center w-8 border-l border-slate-200">
                    <div class="text-[9px]">T${i + 1}</div>
                  </th>
                `).join('')}

                <th class="py-3 px-2 text-center border-l border-slate-200 w-16">Vắng</th>
                <th class="py-3 px-2 text-center w-16">Tỷ lệ %</th>
                <th class="py-3 px-3 text-center min-w-[130px]">Trạng thái</th>
              </tr>
            </thead>
            <tbody class="divide-y divide-slate-100">
              ${students.map((st, sIdx) => {
                const rec = attendance.records[st.studentId] || Array(totalWeeks).fill('P');
                const unexcused = rec.filter(x => x === 'U').length;
                const excused = rec.filter(x => x === 'A').length;
                const lates = rec.filter(x => x === 'L').length;
                
                // Absence calc: Excused + Unexcused + 0.5 * Late
                const totalAbsentSessions = unexcused + excused + (lates * 0.5);
                const absencePct = Math.round((totalAbsentSessions / totalWeeks) * 100);
                const isDanger = absencePct >= thresholdPct;

                return `
                  <tr class="hover:bg-slate-50 transition-colors ${isDanger ? 'bg-red-50/30' : ''}">
                    <td class="py-2.5 px-2 text-center font-mono-num text-slate-500">${sIdx + 1}</td>
                    <td class="py-2.5 px-3 font-bold text-slate-900">${st.fullName}</td>
                    <td class="py-2.5 px-2 font-mono-num text-slate-600">${st.studentId}</td>

                    <!-- Week Statuses -->
                    ${rec.map((val, wIdx) => {
                      const colorMap = {
                        P: 'bg-emerald-50 text-emerald-800 border-emerald-200 hover:bg-emerald-100',
                        A: 'bg-blue-50 text-blue-800 border-blue-200 hover:bg-blue-100',
                        U: 'bg-red-50 text-red-700 border-red-300 font-bold hover:bg-red-100',
                        L: 'bg-sky-50 text-sky-800 border-sky-200 hover:bg-sky-100'
                      };
                      return `
                        <td class="py-2 px-1 text-center border-l border-slate-100">
                          <button onclick="cycleAttendanceStatus('${st.studentId}', ${wIdx})" class="w-6 h-6 rounded border font-mono-num font-bold text-[10px] transition-all ${colorMap[val] || colorMap.P}">
                            ${val}
                          </button>
                        </td>
                      `;
                    }).join('')}

                    <!-- Stats -->
                    <td class="py-2.5 px-2 text-center font-mono-num font-bold border-l border-slate-100 ${isDanger ? 'text-red-600' : 'text-slate-800'}">
                      ${totalAbsentSessions}
                    </td>
                    <td class="py-2.5 px-2 text-center font-mono-num font-bold ${isDanger ? 'text-red-600' : 'text-slate-700'}">
                      ${absencePct}%
                    </td>

                    <!-- Warning Indicator -->
                    <td class="py-2.5 px-3 text-center">
                      ${isDanger ? `
                        <span class="inline-flex items-center gap-1 px-2 py-0.5 rounded text-[10px] font-bold bg-red-100 text-red-700 border border-red-200">
                          <i class="fa-solid fa-triangle-exclamation"></i> NGUY CƠ CẤM THI
                        </span>
                      ` : `
                        <span class="inline-flex items-center gap-1 px-2 py-0.5 rounded text-[10px] font-medium bg-emerald-50 text-emerald-700">
                          <i class="fa-solid fa-check"></i> Đủ điều kiện
                        </span>
                      `}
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
// MODULE 7.7: DRL EVALUATION & ANOMALY DETECTION ENGINE
// -------------------------------------------------------------
function getDrlRankLabel(score) {
  const s = Number(score) || 0;
  if (s >= 90) return { label: 'Xuất sắc', cls: 'bg-emerald-100 text-emerald-800 border-emerald-200' };
  if (s >= 80) return { label: 'Tốt', cls: 'bg-blue-100 text-blue-800 border-blue-200' };
  if (s >= 65) return { label: 'Khá', cls: 'bg-sky-100 text-sky-800 border-sky-200' };
  if (s >= 50) return { label: 'Trung bình', cls: 'bg-slate-100 text-slate-700 border-slate-300' };
  return { label: 'Yếu', cls: 'bg-red-100 text-red-800 border-red-200' };
}

function renderDrlSelfReadOnlyBadge(val, suffix = 'đ') {
  if (val === null || val === undefined || val === '') {
    return `<span class="inline-block min-w-[3.25rem] py-1 px-2 text-center font-mono-num font-bold text-[11px] bg-red-100 text-red-700 rounded border border-red-300">Bỏ sót</span>`;
  }
  return `<span class="inline-block min-w-[3.25rem] py-1 px-2 text-center font-mono-num font-bold text-xs bg-slate-100 text-slate-700 rounded border border-slate-300">${val}${suffix}</span>`;
}

function renderDrlView() {
  const classId = state.currentUser.role === 'admin' ? '23E12' : state.currentUser.classId;
  const drlList = Storage.getDrl(classId);
  const currentRecord = drlList[state.drlCurrentIndex] || drlList[0];
  const validation = Storage.validateDrlRecord(currentRecord);
  const schema = Storage.getDrlSchema();

  const selfDetails = currentRecord.selfDetails || {};
  const monDetails = currentRecord.monitorDetails || {};
  const selfTotals = Storage.calculateDrlTotals(selfDetails);
  const monTotals = Storage.calculateDrlTotals(monDetails);
  const rank = getDrlRankLabel(monTotals.total);

  return `
    <div class="space-y-5">
      <!-- Title & Export Bar -->
      <div class="flex flex-col lg:flex-row lg:items-center justify-between gap-3 bg-white p-5 rounded-xl border border-slate-200 shadow-sm">
        <div>
          <h2 class="text-lg font-bold text-slate-900 flex items-center gap-2">
            <i class="fa-solid fa-award text-blue-600"></i>
            Chấm Điểm Rèn Luyện (ĐRL)
          </h2>
          <p class="text-xs text-slate-500 mt-0.5">Phiếu đánh giá kết quả rèn luyện của sinh viên theo mẫu chuẩn (tổng 100 điểm)</p>
        </div>

        <div class="flex items-center gap-2">
          <button id="export-drl-summary-btn" class="px-3.5 py-2 bg-emerald-600 hover:bg-emerald-700 text-white font-bold text-xs rounded-lg shadow-sm transition-colors flex items-center gap-1.5 cursor-pointer">
            <i class="fa-solid fa-file-excel"></i> Xuất Bảng Tổng Hợp ĐRL (.xlsx)
          </button>
        </div>
      </div>

      <!-- Drive Folder URL & Sequential Navigator -->
      <div class="bg-white p-4 rounded-xl border border-slate-200 shadow-sm flex flex-col md:flex-row items-center justify-between gap-4">
        <div class="flex items-center gap-2 w-full md:w-auto flex-1">
          <i class="fa-brands fa-google-drive text-blue-600 text-lg"></i>
          <span class="text-xs font-bold text-slate-700 shrink-0">Folder Minh chứng:</span>
          <input type="text" readonly value="https://drive.google.com/drive/folders/ulis-23e12-drl-ky2-2026" class="flex-1 px-2.5 py-1 text-xs bg-slate-50 border border-slate-200 rounded font-mono-num text-slate-600">
        </div>

        <!-- Student Selector & Prev/Next -->
        <div class="flex items-center gap-2 shrink-0">
          <button onclick="navigateDrl(-1)" class="p-1.5 text-slate-600 hover:text-slate-900 bg-slate-100 hover:bg-slate-200 rounded transition-colors cursor-pointer" title="Sinh viên trước">
            <i class="fa-solid fa-chevron-left"></i>
          </button>
          
          <select id="drl-student-select" onchange="state.drlCurrentIndex = Number(this.value); renderApp();" class="px-3 py-1.5 text-xs font-bold text-slate-800 bg-slate-50 border border-slate-300 rounded-lg focus:outline-none focus:border-blue-600 cursor-pointer">
            ${drlList.map((st, idx) => `
              <option value="${idx}" ${state.drlCurrentIndex === idx ? 'selected' : ''}>
                ${idx + 1}. ${st.name} (${st.studentId})
              </option>
            `).join('')}
          </select>

          <button onclick="navigateDrl(1)" class="p-1.5 text-slate-600 hover:text-slate-900 bg-slate-100 hover:bg-slate-200 rounded transition-colors cursor-pointer" title="Sinh viên kế tiếp">
            <i class="fa-solid fa-chevron-right"></i>
          </button>
        </div>
      </div>

      <!-- Rule-Based Anomaly Detection Bar for this student -->
      <div class="p-4 rounded-xl border ${validation.isValid ? 'bg-emerald-50/30 border-emerald-200' : 'bg-red-50/40 border-red-200'} shadow-sm">
        <div class="flex items-start gap-3">
          <div class="w-8 h-8 rounded-lg ${validation.isValid ? 'bg-emerald-100 text-emerald-600' : 'bg-red-100 text-red-600'} flex items-center justify-center shrink-0 mt-0.5">
            <i class="fa-solid ${validation.isValid ? 'fa-circle-check' : 'fa-triangle-exclamation'}"></i>
          </div>
          <div class="space-y-1">
            <div class="font-bold text-sm text-slate-900 flex flex-wrap items-center gap-2">
              Trợ lý Rà soát Phiếu: <strong>${currentRecord.name}</strong>
              <span class="px-2 py-0.5 text-[10px] font-bold rounded ${validation.isValid ? 'bg-emerald-100 text-emerald-700' : 'bg-red-100 text-red-700'}">
                ${validation.isValid ? 'Không có sai lệch' : `${validation.anomalies.length} vấn đề cần lưu ý`}
              </span>
            </div>
            ${validation.anomalies.map(a => `
              <div class="text-xs text-red-700 font-medium flex items-center gap-1.5">
                <i class="fa-solid fa-xmark text-red-600"></i> ${a.message}
              </div>
            `).join('')}
          </div>
        </div>
      </div>

      <!-- Official Evaluation Sheet Container -->
      <div class="bg-white rounded-xl border border-slate-200 shadow-sm p-5 space-y-4">
        <!-- Sheet Header & Summary Scores -->
        <div class="flex flex-col lg:flex-row lg:items-center justify-between gap-4 border-b border-slate-200 pb-4">
          <div class="space-y-1.5">
            <div class="text-sm font-extrabold text-[#003B71] uppercase tracking-wide">
              Phiếu đánh giá kết quả rèn luyện của sinh viên HK2 năm học 2025-2026
            </div>
            <div class="flex flex-wrap items-center gap-x-5 gap-y-1 text-xs text-slate-700">
              <span>Họ và tên: <strong class="text-slate-900">${currentRecord.name}</strong></span>
              <span>MSSV: <strong class="font-mono-num text-slate-900">${currentRecord.studentId}</strong></span>
              <span>Ngày sinh: <strong class="font-mono-num text-slate-900">${currentRecord.dob || '---'}</strong></span>
              <span>Lớp: <strong class="text-slate-900">${currentRecord.classId || classId}</strong></span>
            </div>
          </div>

          <div class="flex flex-wrap items-center gap-4 shrink-0">
            <div class="text-right">
              <span class="text-[11px] text-slate-400 block">SV tự khai / Thực tính:</span>
              <strong class="text-slate-700 font-mono-num text-sm">${currentRecord.selfReportedTotal}đ / ${selfTotals.total}đ</strong>
            </div>
            <div class="text-right border-l border-slate-200 pl-4">
              <span class="text-[11px] text-blue-700 block font-bold">Lớp đánh giá:</span>
              <div class="flex items-center gap-2">
                <strong class="text-[#003B71] font-mono-num text-xl font-black" id="monitor-total-score">${monTotals.total}đ</strong>
                <span id="drl-monitor-grade-badge" class="px-2 py-0.5 text-[10px] font-bold rounded border ${rank.cls}">${rank.label}</span>
              </div>
            </div>
          </div>
        </div>

        <!-- Quick Copy Action -->
        <div class="flex flex-wrap items-center justify-between gap-2 text-xs">
          <span class="text-slate-500">
            <i class="fa-solid fa-lock text-slate-400 mr-1"></i> Cột <strong>SV tự đánh giá</strong> được khóa chỉ đọc; Lớp trưởng điều chỉnh trực tiếp ở cột <strong>Lớp đánh giá</strong>.
          </span>
          <button type="button" onclick="copySelfToMonitorDrl()" class="px-3 py-1.5 bg-slate-100 hover:bg-blue-50 text-slate-700 hover:text-blue-700 border border-slate-200 hover:border-blue-300 font-semibold rounded-lg text-xs transition-colors flex items-center gap-1.5 cursor-pointer">
            <i class="fa-solid fa-copy"></i> Sao chép điểm SV tự chấm sang Lớp đánh giá
          </button>
        </div>

        <!-- Detailed Official Criteria Table -->
        <div class="overflow-x-auto border border-slate-300 rounded-xl">
          <table class="w-full text-left text-xs border-collapse">
            <thead class="bg-[#003B71] text-white text-[11px] uppercase tracking-wider">
              <tr>
                <th class="py-3 px-3 w-14 text-center border-r border-blue-800">Mục</th>
                <th class="py-3 px-3 border-r border-blue-800">Nội dung đánh giá</th>
                <th class="py-3 px-3 w-24 text-center border-r border-blue-800">Điểm tối đa</th>
                <th class="py-3 px-3 w-28 text-center border-r border-blue-800">SV tự đánh giá</th>
                <th class="py-3 px-3 w-44 text-center">Lớp đánh giá</th>
              </tr>
            </thead>
            <tbody class="divide-y divide-slate-200">
              ${schema.map(sec => renderDrlSectionRows(sec, selfDetails, monDetails, selfTotals, monTotals)).join('')}

              <!-- Grand Total Row -->
              <tr class="bg-blue-50 border-t-2 border-[#003B71] font-bold">
                <td class="py-3 px-3 text-center text-[#003B71]" colspan="2">
                  <span class="uppercase tracking-wide text-sm">Tổng</span>
                </td>
                <td class="py-3 px-3 text-center font-mono-num text-sm text-slate-900 border-l border-slate-200">100đ</td>
                <td class="py-3 px-3 text-center font-mono-num text-sm text-slate-800 border-l border-slate-200">${selfTotals.total}đ</td>
                <td class="py-3 px-3 text-center font-mono-num text-base font-black text-[#003B71] border-l border-slate-200" id="drl-table-monitor-total">${monTotals.total}đ</td>
              </tr>
            </tbody>
          </table>
        </div>

        <!-- Signature Verification & Footer Actions -->
        <div class="pt-2 flex flex-wrap items-center justify-between gap-3">
          <div class="flex flex-wrap items-center gap-2">
            <button onclick="injectDrlSignature('${currentRecord.id}')" class="px-3.5 py-2 text-xs font-bold text-blue-700 bg-blue-50 hover:bg-blue-100 border border-blue-200 rounded-lg transition-colors flex items-center gap-1.5 cursor-pointer">
              <i class="fa-solid fa-signature"></i>
              ${currentRecord.monitorSigned ? 'Đã ký xác nhận (Ký lại)' : 'Chèn chữ ký Lớp trưởng'}
            </button>
            <a href="${currentRecord.evidenceLink}" target="_blank" class="px-3.5 py-2 text-xs font-semibold text-slate-700 bg-slate-100 hover:bg-slate-200 rounded-lg transition-colors flex items-center gap-1.5">
              <i class="fa-solid fa-arrow-up-right-from-square"></i> Xem minh chứng Drive
            </a>
            <span class="text-[11px] px-2.5 py-1 rounded border ${currentRecord.studentSigned ? 'bg-emerald-50 text-emerald-700 border-emerald-200' : 'bg-red-50 text-red-700 border-red-200'} font-semibold">
              SV ký: ${currentRecord.studentSigned ? 'Đã ký' : 'Chưa ký'}
            </span>
            <span class="text-[11px] px-2.5 py-1 rounded border ${currentRecord.monitorSigned ? 'bg-emerald-50 text-emerald-700 border-emerald-200' : 'bg-slate-100 text-slate-600 border-slate-200'} font-semibold">
              Lớp trưởng ký: ${currentRecord.monitorSigned ? 'Đã ký' : 'Chưa ký'}
            </span>
          </div>

          <button onclick="saveCurrentDrlRecord('${currentRecord.id}')" class="px-5 py-2 bg-blue-600 hover:bg-blue-700 text-white font-bold text-xs rounded-lg shadow-sm transition-colors flex items-center gap-1.5 cursor-pointer">
            <i class="fa-solid fa-floppy-disk"></i> Lưu kết quả rà soát sinh viên này
          </button>
        </div>
      </div>
    </div>
  `;
}

function renderDrlSectionRows(sec, selfDetails, monDetails, selfTotals, monTotals) {
  const secSelfVal = selfTotals[sec.id] ?? 0;
  const secMonVal = monTotals[sec.id] ?? 0;

  let html = `
    <!-- Section Header Row (${sec.code}) -->
    <tr class="bg-slate-100/90 font-bold text-slate-900">
      <td class="py-2.5 px-3 text-center font-mono-num border-r border-slate-200">${sec.code}</td>
      <td class="py-2.5 px-3 border-r border-slate-200">${sec.title}</td>
      <td class="py-2.5 px-3 text-center font-mono-num border-r border-slate-200">${sec.max}đ</td>
      <td class="py-2.5 px-3 text-center font-mono-num text-slate-700 border-r border-slate-200">${secSelfVal}đ</td>
      <td class="py-2.5 px-3 text-center font-mono-num text-[#003B71]" id="drl-section-total-${sec.id}">${secMonVal}đ</td>
    </tr>
  `;

  (sec.items || []).forEach(item => {
    if (item.type === 'composite') {
      html += `
        <tr class="bg-white hover:bg-slate-50/70">
          <td class="py-2.5 px-3 text-center font-mono-num font-semibold text-slate-700 border-r border-slate-200">${item.code}</td>
          <td class="py-2.5 px-3 font-semibold text-slate-800 border-r border-slate-200">${item.title}</td>
          <td class="py-2.5 px-3 text-center font-mono-num font-bold text-slate-800 border-r border-slate-200">${item.max}đ</td>
          <td class="py-2.5 px-3 text-center font-mono-num font-semibold text-slate-700 border-r border-slate-200">${selfTotals.c1_5}đ</td>
          <td class="py-2.5 px-3 text-center font-mono-num font-bold text-[#003B71]" id="drl-item-total-${item.id}">${monTotals.c1_5}đ</td>
        </tr>
      `;

      (item.subControls || []).forEach(sub => {
        const sVal = Number(selfDetails[sub.id]) || 0;
        const mVal = Number(monDetails[sub.id]) || 0;
        const maxHint = sub.options.filter(o => o.value > 0).map(o => `${o.value}đ`).join(' / ');
        const detailLines = sub.options.filter(o => o.value > 0).map(o => `<span class="inline-block mr-3">${o.label}</span>`).join('');
        html += `
          <tr class="bg-slate-50/40 hover:bg-slate-50">
            <td class="py-2 px-3 border-r border-slate-200"></td>
            <td class="py-2 px-3 pl-6 text-slate-700 border-r border-slate-200">
              <div class="font-medium text-slate-800">${sub.label}</div>
              <div class="text-[11px] text-slate-500 italic mt-0.5">${detailLines}</div>
            </td>
            <td class="py-2 px-3 text-center font-mono-num italic text-[11px] text-slate-600 border-r border-slate-200">${maxHint}</td>
            <td class="py-2 px-3 text-center border-r border-slate-200">
              ${renderDrlSelfReadOnlyBadge(sVal)}
            </td>
            <td class="py-2 px-3 text-center">
              <select onchange="updateDrlMonitorDetail('${sub.id}', this.value, ${sub.max}, 0)" class="w-full py-1 px-2 text-xs font-semibold text-blue-900 bg-white border border-blue-300 rounded focus:outline-none focus:border-blue-600 cursor-pointer">
                ${sub.options.map(opt => `<option value="${opt.value}" ${mVal === opt.value ? 'selected' : ''}>${opt.label}</option>`).join('')}
              </select>
            </td>
          </tr>
        `;
      });
    } else {
      const sVal = selfDetails[item.id];
      const mVal = (monDetails[item.id] !== null && monDetails[item.id] !== undefined) ? monDetails[item.id] : 0;
      html += `
        <tr class="bg-white hover:bg-slate-50/70">
          <td class="py-2.5 px-3 text-center font-mono-num font-semibold text-slate-700 border-r border-slate-200 align-top">${item.code}</td>
          <td class="py-2.5 px-3 text-slate-800 border-r border-slate-200 align-top">${item.title}</td>
          <td class="py-2.5 px-3 text-center font-mono-num font-semibold text-slate-700 border-r border-slate-200 align-top">${item.max}đ</td>
          <td class="py-2.5 px-3 text-center border-r border-slate-200 align-top">
            ${renderDrlSelfReadOnlyBadge(sVal)}
          </td>
          <td class="py-2.5 px-3 text-center align-top">
            <div class="inline-flex items-center gap-1">
              <input type="number" min="0" max="${item.max}" step="1" value="${mVal}" onchange="updateDrlMonitorDetail('${item.id}', this.value, ${item.max}, 0, this)" class="w-16 py-1 px-2 text-center font-mono-num font-bold text-blue-900 bg-white border border-blue-400 rounded focus:outline-none focus:ring-1 focus:ring-blue-600">
              <span class="text-[11px] text-slate-500">đ</span>
            </div>
          </td>
        </tr>
      `;

      // Item-level deductions (e.g., 3.1 deductions)
      if (item.deductions && item.deductions.length > 0) {
        html += renderDrlDeductionRows(item.deductions, selfDetails, monDetails);
      }
    }
  });

  // Section-level deductions (e.g., Section 2 deductions)
  if (sec.deductions && sec.deductions.length > 0) {
    html += renderDrlDeductionRows(sec.deductions, selfDetails, monDetails);
  }

  return html;
}

function renderDrlDeductionRows(deductions, selfDetails, monDetails) {
  return deductions.map(ded => {
    if (ded.type === 'toggle') {
      const sVal = Number(selfDetails[ded.id]) || 0;
      const mVal = Number(monDetails[ded.id]) || 0;
      const isChecked = mVal === ded.points;
      return `
        <tr class="bg-rose-50/30 hover:bg-rose-50/50">
          <td class="py-2 px-3 border-r border-slate-200"></td>
          <td class="py-2 px-3 pl-6 text-slate-700 italic border-r border-slate-200">${ded.label}</td>
          <td class="py-2 px-3 text-center font-mono-num font-semibold text-red-700 italic border-r border-slate-200">${ded.points}đ</td>
          <td class="py-2 px-3 text-center border-r border-slate-200">
            ${renderDrlSelfReadOnlyBadge(sVal)}
          </td>
          <td class="py-2 px-3 text-center">
            <label class="inline-flex items-center gap-1.5 text-[11px] font-semibold cursor-pointer select-none ${isChecked ? 'text-red-700' : 'text-slate-600'}">
              <input type="checkbox" ${isChecked ? 'checked' : ''} onchange="updateDrlMonitorDetail('${ded.id}', this.checked ? ${ded.points} : 0, 0, ${ded.points})" class="w-4 h-4 text-red-600 rounded border-slate-300 focus:ring-red-500 cursor-pointer">
              <span>${isChecked ? `${ded.points}đ` : '0đ'}</span>
            </label>
          </td>
        </tr>
      `;
    }

    const sVal = Number(selfDetails[ded.id]) || 0;
    const mVal = Number(monDetails[ded.id]) || 0;
    const maxDedHint = ded.options.filter(o => o.value < 0).map(o => `${o.value}đ`).join(' / ');
    const optDetails = ded.options.filter(o => o.value < 0).map(o => `<span class="inline-block mr-3">${o.label}</span>`).join('');
    return `
      <tr class="bg-rose-50/30 hover:bg-rose-50/50">
        <td class="py-2 px-3 border-r border-slate-200"></td>
        <td class="py-2 px-3 pl-6 text-slate-700 italic border-r border-slate-200">
          <div>${ded.label}</div>
          <div class="text-[11px] text-slate-500 mt-0.5">${optDetails}</div>
        </td>
        <td class="py-2 px-3 text-center font-mono-num font-semibold text-red-700 italic text-[11px] border-r border-slate-200">${maxDedHint}</td>
        <td class="py-2 px-3 text-center border-r border-slate-200">
          ${renderDrlSelfReadOnlyBadge(sVal)}
        </td>
        <td class="py-2 px-3 text-center">
          <select onchange="updateDrlMonitorDetail('${ded.id}', this.value, 0, -25)" class="w-full py-1 px-2 text-xs font-semibold ${mVal < 0 ? 'text-red-700 border-red-300 bg-red-50' : 'text-slate-700 border-slate-300 bg-white'} border rounded focus:outline-none focus:border-blue-600 cursor-pointer">
            ${ded.options.map(opt => `<option value="${opt.value}" ${mVal === opt.value ? 'selected' : ''}>${opt.label}</option>`).join('')}
          </select>
        </td>
      </tr>
    `;
  }).join('');
}

// -------------------------------------------------------------
// MODULE 7.8: ADMIN VERIFICATION & RBAC CENTER
// -------------------------------------------------------------
function renderAdminView() {
  const users = Storage.getUsers();
  const pending = users.filter(u => u.status === 'pending');
  const verified = users.filter(u => u.status === 'verified');

  return `
    <div class="space-y-6">
      <!-- Title -->
      <div class="bg-white p-5 rounded-xl border border-slate-200 shadow-sm flex items-center justify-between">
        <div>
          <h2 class="text-lg font-bold text-slate-900 flex items-center gap-2">
            <i class="fa-solid fa-shield-halved text-blue-600"></i>
            Trung Tâm Phê Duyệt Cán Bộ Lớp & Phân Quyền (RBAC)
          </h2>
        </div>
        <span class="px-3 py-1 bg-blue-100 text-blue-800 font-bold text-xs rounded-lg border border-blue-200">
          Chế độ Quản trị cấp cao
        </span>
      </div>

      <!-- Pending Monitors List -->
      <div class="bg-white rounded-xl border border-slate-200 shadow-sm p-5 space-y-4">
        <div class="flex items-center justify-between border-b border-slate-100 pb-3">
          <h3 class="font-bold text-slate-900 text-sm flex items-center gap-2">
            <i class="fa-solid fa-clock text-blue-600"></i>
            Yêu Cầu Xác Minh Chức Danh Lớp Trưởng Chờ Duyệt (${pending.length})
          </h3>
        </div>

        ${pending.length === 0 ? `
          <div class="py-8 text-center text-slate-400 text-xs">
            <i class="fa-solid fa-circle-check text-emerald-600 text-2xl mb-1 block"></i>
            Hiện không có yêu cầu nào đang chờ xử lý
          </div>
        ` : `
          <div class="space-y-3">
            ${pending.map(u => `
              <div class="p-4 rounded-xl bg-slate-50 border border-slate-200 flex flex-col sm:flex-row sm:items-center justify-between gap-4">
                <div class="space-y-1">
                  <div class="font-bold text-sm text-slate-900 flex items-center gap-2">
                    ${u.fullName}
                    <span class="px-2 py-0.5 text-[10px] font-bold rounded bg-blue-100 text-blue-700">Lớp: ${u.classId}</span>
                  </div>
                  <div class="text-xs text-slate-600">
                    MSSV: <strong>${u.studentId}</strong> · Khoa: <strong>${u.faculty}</strong>
                  </div>
                  <div class="text-xs text-slate-500 font-mono-num">
                    Email: ${u.email} · SĐT: ${u.phone} · Mã OTP: <strong>${u.activationCode || 'ULIS-8821'}</strong>
                  </div>
                </div>

                <div class="flex items-center gap-2 shrink-0">
                  <button onclick="approveMonitor('${u.username}')" class="px-4 py-2 bg-emerald-600 hover:bg-emerald-700 text-white font-bold text-xs rounded-lg shadow-sm transition-colors flex items-center gap-1.5">
                    <i class="fa-solid fa-check"></i> Duyệt & Kích hoạt ngay
                  </button>
                </div>
              </div>
            `).join('')}
          </div>
        `}
      </div>

      <!-- Verified Accounts -->
      <div class="bg-white rounded-xl border border-slate-200 shadow-sm p-5 space-y-4">
        <h3 class="font-bold text-slate-900 text-sm border-b border-slate-100 pb-3">
          Tài Khoản Cán Bộ Lớp Đã Kích Hoạt (${verified.length})
        </h3>

        <div class="space-y-2">
          ${verified.map(u => `
            <div class="p-3 rounded-lg bg-slate-50 border border-slate-100 flex items-center justify-between text-xs">
              <div>
                <span class="font-bold text-slate-800">${u.fullName}</span> (${u.username}) · Lớp: <strong>${u.classId}</strong>
              </div>
              <span class="text-emerald-700 font-semibold flex items-center gap-1">
                <i class="fa-solid fa-shield-check"></i> Đã cấp quyền đầy đủ
              </span>
            </div>
          `).join('')}
        </div>
      </div>
    </div>
  `;
}

// -------------------------------------------------------------
// EVENT HANDLERS & HELPER FUNCTIONS
// -------------------------------------------------------------
function attachViewSpecificEvents() {
  // Signature Canvas Setup
  if (state.currentView === 'signature') {
    setupSignatureCanvas();
  }

  // Roster View Events
  if (state.currentView === 'roster') {
    const searchInput = document.getElementById('roster-search-input');
    if (searchInput) {
      searchInput.oninput = (e) => {
        state.rosterSearch = e.target.value;
        renderApp();
      };
    }

    const addStudentBtn = document.getElementById('add-student-btn');
    if (addStudentBtn) addStudentBtn.onclick = openAddStudentModal;

    const addColBtn = document.getElementById('add-col-btn');
    if (addColBtn) addColBtn.onclick = openAddColumnModal;

    const importBtn = document.getElementById('import-btn');
    if (importBtn) importBtn.onclick = openImportModal;

    const exportExcelBtn = document.getElementById('export-excel-btn');
    if (exportExcelBtn) exportExcelBtn.onclick = exportRosterToExcel;
  }

  // Faculty Events
  if (state.currentView === 'faculty') {
    const searchInput = document.getElementById('faculty-search-input');
    if (searchInput) {
      searchInput.oninput = (e) => {
        state.facultySearch = e.target.value;
        renderApp();
      };
    }
    const addFacBtn = document.getElementById('add-faculty-btn');
    if (addFacBtn) addFacBtn.onclick = openAddFacultyModal;
  }

  // Documents Events
  if (state.currentView === 'documents') {
    const cgForm = document.getElementById('congress-form');
    if (cgForm) {
      cgForm.onsubmit = (e) => {
        e.preventDefault();
        saveCongressData();
      };
    }

    const exportBundleBtn = document.getElementById('export-congress-bundle-btn');
    if (exportBundleBtn) exportBundleBtn.onclick = exportCongressBundle;
  }

  // Attendance Events
  if (state.currentView === 'attendance') {
    const exportAttBtn = document.getElementById('export-att-excel-btn');
    if (exportAttBtn) exportAttBtn.onclick = () => exportAttendanceToExcel();

    const exportAllAttBtn = document.getElementById('export-all-att-excel-btn');
    if (exportAllAttBtn) exportAllAttBtn.onclick = exportAllAttendanceToExcel;
  }

  // DRL Events
  if (state.currentView === 'drl') {
    const exportDrlBtn = document.getElementById('export-drl-summary-btn');
    if (exportDrlBtn) exportDrlBtn.onclick = exportDrlSummaryToExcel;
  }
}

// Global window assignments for onclick in HTML string templates
window.copyText = (text, message = 'Đã sao chép vào bộ nhớ đệm!') => {
  navigator.clipboard.writeText(text).then(() => {
    showToast(message, 'success');
  }).catch(() => {
    showToast('Lỗi khi sao chép!', 'crimson');
  });
};

window.copyContactBlock = (name, subject, email, phone) => {
  const block = `📚 [THÔNG TIN GIẢNG VIÊN - ULIS]\n• Giảng viên: ${name}\n• Môn học phụ trách: ${subject}\n• Email liên hệ: ${email}\n• SĐT / Zalo: ${phone}\n(Thông tin đã có sự đồng ý của GV)`;
  window.copyText(block, 'Đã sao chép khối liên lạc đầy đủ cho lớp!');
};

window.switchAttendanceCourse = (courseId) => {
  const classId = state.currentUser.role === 'admin' ? '23E12' : state.currentUser.classId;
  Storage.setActiveAttendanceCourse(classId, courseId);
  renderApp();
};

window.renameActiveCourse = (newName) => {
  const trimmed = (newName || '').trim();
  if (!trimmed) {
    showToast('Tên môn học không được để trống!', 'crimson');
    renderApp();
    return;
  }
  const classId = state.currentUser.role === 'admin' ? '23E12' : state.currentUser.classId;
  const activeCourse = Storage.getAttendance(classId);
  if (activeCourse.courseName !== trimmed) {
    Storage.renameAttendanceCourse(classId, activeCourse.id, trimmed);
    showToast(`Đã cập nhật tên môn học thành "${trimmed}"`, 'success');
    renderApp();
  }
};

window.openAddCourseModal = () => {
  const modalHtml = `
    <div id="add-course-modal" class="fixed inset-0 z-50 modal-backdrop flex items-center justify-center p-4">
      <div class="bg-white rounded-xl shadow-2xl max-w-md w-full border border-slate-200 overflow-hidden">
        <div class="p-4 bg-[#003B71] text-white flex justify-between items-center">
          <h3 class="font-bold text-sm flex items-center gap-2">
            <i class="fa-solid fa-book-medical"></i> Thêm Tab Môn Học Điểm Danh Mới
          </h3>
          <button type="button" onclick="document.getElementById('add-course-modal').remove()" class="text-blue-200 hover:text-white cursor-pointer">
            <i class="fa-solid fa-xmark"></i>
          </button>
        </div>
        <form id="new-course-form" class="p-5 space-y-4 text-xs">
          <div>
            <label class="block font-bold text-slate-700 mb-1">Tên môn học *</label>
            <input type="text" id="new-course-name" required placeholder="VD: Kỹ năng Nghe - Nói 3 (ENG2014)" class="w-full px-3 py-2 border border-slate-300 rounded-lg focus:outline-none focus:border-[#003B71]">
          </div>
          <div class="grid grid-cols-2 gap-3">
            <div>
              <label class="block font-bold text-slate-700 mb-1">Số tuần học</label>
              <input type="number" id="new-course-weeks" min="5" max="20" value="15" class="w-full px-3 py-2 border border-slate-300 rounded-lg focus:outline-none focus:border-[#003B71] font-mono-num">
            </div>
            <div>
              <label class="block font-bold text-slate-700 mb-1">Ngưỡng cấm thi (%)</label>
              <input type="number" id="new-course-threshold" min="5" max="50" step="5" value="20" class="w-full px-3 py-2 border border-slate-300 rounded-lg focus:outline-none focus:border-[#003B71] font-mono-num">
            </div>
          </div>
          <div class="flex justify-end gap-2 pt-2 border-t border-slate-100">
            <button type="button" onclick="document.getElementById('add-course-modal').remove()" class="px-4 py-2 text-slate-600 bg-slate-100 hover:bg-slate-200 rounded-lg font-semibold cursor-pointer">Hủy</button>
            <button type="submit" class="px-4 py-2 bg-[#003B71] hover:bg-[#00254A] text-white font-bold rounded-lg shadow-sm cursor-pointer">Tạo tab môn học</button>
          </div>
        </form>
      </div>
    </div>
  `;
  document.body.insertAdjacentHTML('beforeend', modalHtml);
  setTimeout(() => document.getElementById('new-course-name')?.focus(), 50);

  document.getElementById('new-course-form').onsubmit = (e) => {
    e.preventDefault();
    const classId = state.currentUser.role === 'admin' ? '23E12' : state.currentUser.classId;
    const courseName = document.getElementById('new-course-name').value.trim();
    const totalWeeks = Number(document.getElementById('new-course-weeks').value) || 15;
    const absenceThresholdPct = Number(document.getElementById('new-course-threshold').value) || 20;
    if (!courseName) return;

    Storage.addAttendanceCourse(classId, { courseName, totalWeeks, absenceThresholdPct });
    document.getElementById('add-course-modal').remove();
    showToast(`Đã tạo tab điểm danh cho môn "${courseName}"!`, 'success');
    renderApp();
  };
};

window.openRenameCourseModal = (courseId) => {
  const classId = state.currentUser.role === 'admin' ? '23E12' : state.currentUser.classId;
  const store = Storage.getAttendanceStore(classId);
  const course = store.courses.find(c => c.id === courseId);
  if (!course) return;

  const safeVal = String(course.courseName || '').replace(/&/g, '&amp;').replace(/"/g, '&quot;').replace(/</g, '&lt;').replace(/>/g, '&gt;');
  const modalHtml = `
    <div id="rename-course-modal" class="fixed inset-0 z-50 modal-backdrop flex items-center justify-center p-4">
      <div class="bg-white rounded-xl shadow-2xl max-w-md w-full border border-slate-200 overflow-hidden">
        <div class="p-4 bg-[#003B71] text-white flex justify-between items-center">
          <h3 class="font-bold text-sm flex items-center gap-2">
            <i class="fa-solid fa-pen"></i> Đổi Tên Môn Học Điểm Danh
          </h3>
          <button type="button" onclick="document.getElementById('rename-course-modal').remove()" class="text-blue-200 hover:text-white cursor-pointer">
            <i class="fa-solid fa-xmark"></i>
          </button>
        </div>
        <form id="rename-course-form" class="p-5 space-y-4 text-xs">
          <div>
            <label class="block font-bold text-slate-700 mb-1">Tên môn học *</label>
            <input type="text" id="rename-course-input" required value="${safeVal}" class="w-full px-3 py-2 border border-slate-300 rounded-lg focus:outline-none focus:border-[#003B71]">
          </div>
          <div class="flex justify-end gap-2 pt-2 border-t border-slate-100">
            <button type="button" onclick="document.getElementById('rename-course-modal').remove()" class="px-4 py-2 text-slate-600 bg-slate-100 hover:bg-slate-200 rounded-lg font-semibold cursor-pointer">Hủy</button>
            <button type="submit" class="px-4 py-2 bg-[#003B71] hover:bg-[#00254A] text-white font-bold rounded-lg shadow-sm cursor-pointer">Lưu tên mới</button>
          </div>
        </form>
      </div>
    </div>
  `;
  document.body.insertAdjacentHTML('beforeend', modalHtml);
  setTimeout(() => document.getElementById('rename-course-input')?.focus(), 50);

  document.getElementById('rename-course-form').onsubmit = (e) => {
    e.preventDefault();
    const newName = document.getElementById('rename-course-input').value.trim();
    if (!newName) return;
    Storage.renameAttendanceCourse(classId, courseId, newName);
    document.getElementById('rename-course-modal').remove();
    showToast(`Đã đổi tên môn học thành "${newName}"!`, 'success');
    renderApp();
  };
};

window.confirmDeleteAttendanceCourse = (courseId) => {
  const classId = state.currentUser.role === 'admin' ? '23E12' : state.currentUser.classId;
  const store = Storage.getAttendanceStore(classId);
  if (store.courses.length <= 1) {
    showToast('Cần giữ lại ít nhất 1 môn học để theo dõi chuyên cần!', 'crimson');
    return;
  }
  const course = store.courses.find(c => c.id === courseId);
  if (!course) return;

  showConfirm({
    title: 'Xóa tab điểm danh môn học',
    message: `Bạn có chắc chắn muốn xóa môn <strong>${course.courseName}</strong> và toàn bộ dữ liệu điểm danh của môn này không?`,
    confirmText: 'Xóa môn học',
    confirmClass: 'bg-red-600 hover:bg-red-700',
    onConfirm: () => {
      Storage.deleteAttendanceCourse(classId, courseId);
      showToast(`Đã xóa tab môn học "${course.courseName}"`, 'info');
      renderApp();
    }
  });
};

window.cycleAttendanceStatus = (studentId, weekIndex) => {
  const classId = state.currentUser.role === 'admin' ? '23E12' : state.currentUser.classId;
  const att = Storage.getAttendance(classId);
  if (!att.records[studentId]) {
    att.records[studentId] = Array(att.totalWeeks || 15).fill('P');
  }
  const current = att.records[studentId][weekIndex];
  const cycle = { P: 'A', A: 'U', U: 'L', L: 'P' };
  att.records[studentId][weekIndex] = cycle[current] || 'P';
  Storage.saveAttendance(classId, att);
  renderApp();
};

window.updateAbsenceThreshold = (val) => {
  const classId = state.currentUser.role === 'admin' ? '23E12' : state.currentUser.classId;
  const att = Storage.getAttendance(classId);
  att.absenceThresholdPct = Number(val) || 20;
  Storage.saveAttendance(classId, att);
  showToast(`Đã cập nhật ngưỡng cảnh báo cấm thi môn "${att.courseName}": ${val}%`, 'info');
  renderApp();
};

window.toggleCustomField = (studentId, key, checked) => {
  const classId = state.currentUser.role === 'admin' ? '23E12' : state.currentUser.classId;
  const students = Storage.getStudents(classId);
  const target = students.find(s => s.id === studentId);
  if (target) {
    target.customFields = target.customFields || {};
    target.customFields[key] = checked;
    Storage.setStudents(classId, students);
  }
};

window.updateCustomFieldText = (studentId, key, val) => {
  const classId = state.currentUser.role === 'admin' ? '23E12' : state.currentUser.classId;
  const students = Storage.getStudents(classId);
  const target = students.find(s => s.id === studentId);
  if (target) {
    target.customFields = target.customFields || {};
    target.customFields[key] = val;
    Storage.setStudents(classId, students);
    renderApp();
  }
};

window.deleteCustomColumn = (key, label) => {
  const classId = state.currentUser.role === 'admin' ? '23E12' : state.currentUser.classId;
  const currentCols = Storage.getCustomColumns(classId);
  const colIndex = currentCols.findIndex(c => c.key === key);
  const colObj = currentCols[colIndex];
  const students = Storage.getStudents(classId);

  // Backup current values of all students for this column
  const studentValues = {};
  students.forEach(s => {
    if (s.customFields && s.customFields[key] !== undefined) {
      studentValues[s.id] = s.customFields[key];
    }
  });

  const displayLabel = label || (colObj ? colObj.label : 'cột này');

  showConfirm({
    title: 'Xóa trường thông tin',
    message: `Bạn có chắc chắn muốn xóa cột <strong>"${displayLabel}"</strong>? Dữ liệu của các sinh viên trong cột này sẽ bị loại bỏ.<br><br><span class="text-xs text-blue-700 font-semibold"><i class="fa-solid fa-circle-info"></i> Bạn có thể hoàn tác lại thao tác này bằng nút "Hoàn tác" hoặc phím tắt Ctrl+Z bất cứ lúc nào.</span>`,
    confirmText: 'Xóa cột ngay',
    confirmClass: 'bg-red-600 hover:bg-red-700',
    onConfirm: () => {
      if (colObj) {
        state.rosterUndoStack.push({
          type: 'DELETE_COLUMN',
          column: { ...colObj },
          index: colIndex,
          studentValues: studentValues,
          description: `Xóa trường "${displayLabel}"`
        });
      }
      Storage.deleteCustomColumn(classId, key);
      showToast(`Đã xóa cột <strong>"${displayLabel}"</strong>`, 'info', {
        label: 'Hoàn tác',
        onClick: () => window.undoLastRosterAction()
      });
      const modal = document.getElementById('add-col-modal');
      if (modal) modal.remove();
      renderApp();
    }
  });
};

// Undo Last Roster Action (Add/Delete/Import for students and custom columns)
window.undoLastRosterAction = () => {
  if (!state.rosterUndoStack || state.rosterUndoStack.length === 0) {
    showToast('Chưa có thao tác nào trong hàng đợi hoàn tác', 'info');
    return;
  }

  const action = state.rosterUndoStack.pop();
  const classId = state.currentUser.role === 'admin' ? '23E12' : state.currentUser.classId;

  if (action.type === 'DELETE') {
    const students = Storage.getStudents(classId);
    const insertIdx = (typeof action.index === 'number' && action.index >= 0 && action.index <= students.length)
      ? action.index
      : students.length;
    students.splice(insertIdx, 0, action.student);
    Storage.setStudents(classId, students);
    showToast(`Đã hoàn tác: Khôi phục sinh viên <strong>${action.student.fullName}</strong> (${action.student.studentId})!`, 'success');
  } else if (action.type === 'ADD') {
    const students = Storage.getStudents(classId).filter(s => s.id !== action.studentId);
    Storage.setStudents(classId, students);
    showToast(`Đã hoàn tác: Đã xóa sinh viên <strong>${action.studentName}</strong> vừa thêm!`, 'info');
  } else if (action.type === 'IMPORT') {
    const idSet = new Set(action.studentIds);
    const students = Storage.getStudents(classId).filter(s => !idSet.has(s.id));
    Storage.setStudents(classId, students);
    showToast(`Đã hoàn tác: Đã hủy import ${action.count} sinh viên!`, 'info');
  } else if (action.type === 'SYNC_GSHEET') {
    Storage.setStudents(classId, action.backupStudents);
    showToast('Đã hoàn tác: Khôi phục danh sách sinh viên trước khi đồng bộ Google Sheet!', 'info');
  } else if (action.type === 'ADD_COLUMN') {
    Storage.deleteCustomColumn(classId, action.colKey);
    showToast(`Đã hoàn tác: Đã xóa trường thông tin <strong>"${action.colLabel}"</strong> vừa thêm!`, 'info');
  } else if (action.type === 'DELETE_COLUMN') {
    Storage.restoreCustomColumn(classId, action.column, action.studentValues, action.index);
    showToast(`Đã hoàn tác: Khôi phục trường thông tin <strong>"${action.column.label}"</strong> và toàn bộ dữ liệu thành công!`, 'success');
  }

  renderApp();
};

window.confirmDeleteStudent = (studentId, name) => {
  const classId = state.currentUser.role === 'admin' ? '23E12' : state.currentUser.classId;
  const currentStudents = Storage.getStudents(classId);
  const studentIndex = currentStudents.findIndex(s => s.id === studentId);
  const studentToDelete = currentStudents[studentIndex];

  showConfirm({
    title: 'Xóa sinh viên khỏi danh sách',
    message: `Bạn có chắc chắn muốn xóa sinh viên <strong>${name}</strong>? Thứ tự STT danh sách lớp sẽ tự động cập nhật lại.`,
    confirmText: 'Xóa sinh viên',
    confirmClass: 'bg-red-600 hover:bg-red-700',
    onConfirm: () => {
      if (studentToDelete) {
        state.rosterUndoStack.push({
          type: 'DELETE',
          student: JSON.parse(JSON.stringify(studentToDelete)),
          index: studentIndex,
          description: `Xóa sinh viên ${studentToDelete.fullName}`
        });
      }
      Storage.deleteStudent(classId, studentId);
      showToast(`Đã xóa sinh viên <strong>${name}</strong>`, 'info', {
        label: 'Hoàn tác',
        onClick: () => window.undoLastRosterAction()
      });
      renderApp();
    }
  });
};

window.deleteFaculty = (facId) => {
  const classId = state.currentUser.role === 'admin' ? '23E12' : state.currentUser.classId;
  const facultyList = Storage.getFaculty(classId);
  const facIndex = facultyList.findIndex(f => f.id === facId);
  const fac = facIndex !== -1 ? facultyList[facIndex] : null;
  const facName = fac ? fac.name : 'giảng viên này';

  showConfirm({
    title: 'Xóa thông tin giảng viên',
    message: `Bạn có chắc chắn muốn xóa giảng viên <strong>${facName}</strong> khỏi danh bạ?`,
    confirmText: 'Xóa ngay',
    confirmClass: 'bg-red-600 hover:bg-red-700',
    onConfirm: () => {
      if (fac) {
        state.facultyUndoStack.push({
          type: 'DELETE',
          faculty: JSON.parse(JSON.stringify(fac)),
          index: facIndex,
          description: `Khôi phục giảng viên ${facName}`
        });
      }
      Storage.deleteFaculty(classId, facId);
      showToast(`Đã xóa thông tin giảng viên <strong>${facName}</strong> khỏi danh bạ!`, 'info', {
        label: 'Hoàn tác',
        onClick: () => window.undoLastFacultyAction()
      });
      renderApp();
    }
  });
};

// Undo Last Faculty Action (Add/Edit/Delete for faculty directory)
window.undoLastFacultyAction = () => {
  if (!state.facultyUndoStack || state.facultyUndoStack.length === 0) {
    showToast('Chưa có thao tác nào trong hàng đợi hoàn tác', 'info');
    return;
  }

  const action = state.facultyUndoStack.pop();
  const classId = state.currentUser.role === 'admin' ? '23E12' : state.currentUser.classId;

  if (action.type === 'DELETE') {
    const facultyList = Storage.getFaculty(classId);
    const insertIdx = (typeof action.index === 'number' && action.index >= 0 && action.index <= facultyList.length)
      ? action.index
      : facultyList.length;
    facultyList.splice(insertIdx, 0, action.faculty);
    Storage.setFaculty(classId, facultyList);
    showToast(`Đã hoàn tác: Khôi phục giảng viên <strong>${action.faculty.name}</strong> vào danh bạ!`, 'success');
  } else if (action.type === 'EDIT') {
    Storage.updateFaculty(classId, action.facultyId, action.previousData);
    showToast(`Đã hoàn tác: Khôi phục thông tin trước khi sửa của <strong>${action.previousData.name}</strong>!`, 'success');
  } else if (action.type === 'ADD') {
    Storage.deleteFaculty(classId, action.facultyId);
    showToast(`Đã hoàn tác: Đã xóa liên lạc <strong>${action.facultyName}</strong> vừa thêm!`, 'info');
  }

  renderApp();
};

window.approveMonitor = (username) => {
  const users = Storage.getUsers();
  const user = users.find(u => u.username === username);
  if (user) {
    user.status = 'verified';
    Storage.updateUser(user);
    showToast(`Đã phê duyệt tài khoản ${user.fullName} (${user.classId}) thành công!`, 'success');
    renderApp();
  }
};


window.navigateDrl = (dir) => {
  const classId = state.currentUser.role === 'admin' ? '23E12' : state.currentUser.classId;
  const list = Storage.getDrl(classId);
  let next = state.drlCurrentIndex + dir;
  if (next < 0) next = list.length - 1;
  if (next >= list.length) next = 0;
  state.drlCurrentIndex = next;
  renderApp();
};

window.updateDrlMonitorDetail = (key, val, maxVal = 25, minVal = 0, inputEl = null) => {
  const classId = state.currentUser.role === 'admin' ? '23E12' : state.currentUser.classId;
  const list = Storage.getDrl(classId);
  const cur = list[state.drlCurrentIndex];
  if (!cur) return;

  let numVal = Number(val);
  if (isNaN(numVal)) numVal = 0;
  if (numVal > maxVal) numVal = maxVal;
  if (numVal < minVal) numVal = minVal;
  if (inputEl) inputEl.value = String(numVal);

  cur.monitorDetails = cur.monitorDetails || {};
  cur.monitorDetails[key] = numVal;

  const totals = Storage.calculateDrlTotals(cur.monitorDetails);
  cur.monitorScores = {
    tc1: totals.tc1,
    tc2: totals.tc2,
    tc3: totals.tc3,
    tc4: totals.tc4,
    tc5: totals.tc5
  };
  Storage.saveDrl(classId, list);

  // Re-render for checkbox/select controls so labels and colors reflect instantly, or update numbers smoothly
  const totalEl = document.getElementById('monitor-total-score');
  const tableTotalEl = document.getElementById('drl-table-monitor-total');
  const c15El = document.getElementById('drl-item-total-c1_5');
  const rankBadge = document.getElementById('drl-monitor-grade-badge');

  if (totalEl) totalEl.textContent = totals.total + 'đ';
  if (tableTotalEl) tableTotalEl.textContent = totals.total + 'đ';
  if (c15El) c15El.textContent = totals.c1_5 + 'đ';
  ['tc1', 'tc2', 'tc3', 'tc4', 'tc5'].forEach(secId => {
    const el = document.getElementById(`drl-section-total-${secId}`);
    if (el) el.textContent = totals[secId] + 'đ';
  });
  if (rankBadge) {
    const rank = getDrlRankLabel(totals.total);
    rankBadge.className = `px-2 py-0.5 text-[10px] font-bold rounded border ${rank.cls}`;
    rankBadge.textContent = rank.label;
  }

  // Refresh if toggle/select changed so styling & labels match cleanly
  if (key === 'c2_vp_thi' || key === 'c2_kl' || key === 'c3_1_shcd' || key === 'c3_1_khong_tg') {
    renderApp();
  }
};

window.copySelfToMonitorDrl = () => {
  const classId = state.currentUser.role === 'admin' ? '23E12' : state.currentUser.classId;
  const list = Storage.getDrl(classId);
  const cur = list[state.drlCurrentIndex];
  if (!cur) return;

  const s = cur.selfDetails || {};
  const copied = {};
  Object.keys(s).forEach(k => {
    copied[k] = (s[k] === null || s[k] === undefined || s[k] === '') ? 0 : Number(s[k]) || 0;
  });
  cur.monitorDetails = copied;
  const totals = Storage.calculateDrlTotals(copied);
  cur.monitorScores = {
    tc1: totals.tc1,
    tc2: totals.tc2,
    tc3: totals.tc3,
    tc4: totals.tc4,
    tc5: totals.tc5
  };
  Storage.saveDrl(classId, list);
  showToast(`Đã sao chép điểm tự đánh giá sang cột Lớp đánh giá cho ${cur.name}`, 'success');
  renderApp();
};

window.saveCurrentDrlRecord = (recordId) => {
  const classId = state.currentUser.role === 'admin' ? '23E12' : state.currentUser.classId;
  const list = Storage.getDrl(classId);
  const cur = list[state.drlCurrentIndex];
  if (cur) {
    const totals = Storage.calculateDrlTotals(cur.monitorDetails || {});
    cur.monitorScores = {
      tc1: totals.tc1,
      tc2: totals.tc2,
      tc3: totals.tc3,
      tc4: totals.tc4,
      tc5: totals.tc5
    };
    Storage.saveDrl(classId, list);
    showToast(`Đã lưu kết quả ĐRL (${totals.total}đ) của sinh viên ${cur.name}!`, 'success');
  }
};

window.injectDrlSignature = (recordId) => {
  if (!state.currentUser.signature) {
    showToast('Bạn chưa thiết lập chữ ký mặc định! Vui lòng vào mục "Chữ ký số" để thiết lập.', 'crimson');
    return;
  }
  showConfirm({
    title: 'Xác nhận chèn chữ ký Lớp trưởng',
    message: 'Bạn có chắc chắn muốn chèn hình ảnh chữ ký của bạn vào Phiếu đánh giá rèn luyện này? Hành động này xác thực trách nhiệm rà soát của Cán bộ lớp.',
    confirmText: 'Chèn chữ ký ngay',
    confirmClass: 'bg-blue-600 hover:bg-blue-700',
    onConfirm: () => {
      const classId = state.currentUser.role === 'admin' ? '23E12' : state.currentUser.classId;
      const list = Storage.getDrl(classId);
      const cur = list[state.drlCurrentIndex];
      if (cur) {
        cur.monitorSigned = true;
        Storage.saveDrl(classId, list);
        showToast('Đã chèn chữ ký xác nhận của Lớp trưởng!', 'success');
        renderApp();
      }
    }
  });
};

// Signature Pad & Studio Logic
let signaturePadInstance = null;

// Helper: Draw artistic template signature onto canvas
function drawTemplateSignature(canvas, styleIndex, fullName, inkColor) {
  const ctx = canvas.getContext('2d');
  if (!ctx) return;
  const w = canvas.offsetWidth || 550;
  const h = canvas.offsetHeight || 220;

  ctx.save();
  ctx.clearRect(0, 0, w, h);

  const parts = fullName.trim().split(/\s+/);
  const firstName = parts[parts.length - 1] || 'LopTruong';
  const firstInitial = (parts[0] || 'U')[0].toUpperCase();
  const midInitials = parts.slice(0, -1).map(p => p[0].toUpperCase()).join('.');

  ctx.strokeStyle = inkColor;
  ctx.fillStyle = inkColor;
  ctx.lineCap = 'round';
  ctx.lineJoin = 'round';

  const centerY = h * 0.46;
  const centerX = w * 0.5;

  if (styleIndex === 1) {
    // Style 1: Thư pháp thanh lịch (Calligraphy with elegant flourish)
    ctx.font = 'italic 700 58px "Caveat", cursive, sans-serif';
    ctx.textAlign = 'center';
    ctx.textBaseline = 'middle';
    ctx.fillText(`${firstInitial}. ${firstName}`, centerX, centerY - 10);

    ctx.lineWidth = 3.2;
    ctx.beginPath();
    ctx.moveTo(centerX - 120, centerY + 28);
    ctx.bezierCurveTo(centerX - 40, centerY + 50, centerX + 60, centerY + 10, centerX + 140, centerY + 30);
    ctx.bezierCurveTo(centerX + 160, centerY + 35, centerX + 180, centerY + 20, centerX + 150, centerY + 15);
    ctx.stroke();

    ctx.beginPath();
    ctx.arc(centerX + 165, centerY + 26, 2.5, 0, Math.PI * 2);
    ctx.fill();

  } else if (styleIndex === 2) {
    // Style 2: Doanh nhân tối giản (Executive & Sharp underline)
    ctx.font = '600 54px "Caveat", cursive, sans-serif';
    ctx.textAlign = 'center';
    ctx.textBaseline = 'middle';
    ctx.fillText(fullName, centerX, centerY - 15);

    ctx.lineWidth = 2.5;
    ctx.beginPath();
    ctx.moveTo(centerX - 130, centerY + 24);
    ctx.lineTo(centerX + 130, centerY + 24);
    ctx.stroke();

    ctx.lineWidth = 1.2;
    ctx.beginPath();
    ctx.moveTo(centerX - 90, centerY + 31);
    ctx.lineTo(centerX + 110, centerY + 31);
    ctx.stroke();

  } else if (styleIndex === 3) {
    // Style 3: Phóng khoáng tự do (Fluid Art with wide loops)
    ctx.font = 'italic 700 64px "Caveat", cursive, sans-serif';
    ctx.textAlign = 'center';
    ctx.textBaseline = 'middle';
    ctx.fillText(`${midInitials} ${firstName}`, centerX, centerY - 10);

    ctx.lineWidth = 3.5;
    ctx.beginPath();
    ctx.moveTo(centerX - 120, centerY + 20);
    ctx.quadraticCurveTo(centerX, centerY + 52, centerX + 120, centerY + 15);
    ctx.bezierCurveTo(centerX + 145, centerY + 5, centerX + 130, centerY - 25, centerX + 105, centerY - 15);
    ctx.stroke();

  } else {
    // Style 4: Chữ nghiêng cổ điển (Classic cursive italic)
    ctx.font = 'italic 600 56px "Caveat", cursive, sans-serif';
    ctx.textAlign = 'center';
    ctx.textBaseline = 'middle';
    ctx.fillText(firstName, centerX + 20, centerY - 12);

    ctx.font = 'italic 700 70px "Caveat", cursive, sans-serif';
    ctx.fillText(firstInitial, centerX - 100, centerY - 15);

    ctx.lineWidth = 2.8;
    ctx.beginPath();
    ctx.moveTo(centerX - 120, centerY + 26);
    ctx.bezierCurveTo(centerX - 20, centerY + 36, centerX + 50, centerY + 22, centerX + 120, centerY + 28);
    ctx.stroke();
  }

  ctx.restore();
}

// Helper: Export transparent PNG signature with optional neat handwriting full name
async function getExportableSignatureDataUrl(canvas, fullName, includeName, inkColor, fontName) {
  if (document.fonts && document.fonts.ready) {
    try {
      await document.fonts.ready;
    } catch {}
  }

  if (!includeName || !fullName) {
    return canvas.toDataURL('image/png');
  }

  const compCanvas = document.createElement('canvas');
  const scaleRatio = canvas.width / (canvas.offsetWidth || 550);
  const extraHeight = Math.round(75 * scaleRatio);
  compCanvas.width = canvas.width;
  compCanvas.height = canvas.height + extraHeight;

  const compCtx = compCanvas.getContext('2d');
  if (!compCtx) return canvas.toDataURL('image/png');

  compCtx.clearRect(0, 0, compCanvas.width, compCanvas.height);
  compCtx.drawImage(canvas, 0, 0);

  const selectedFont = fontName || state.signatureNameFont || 'Caveat';
  const fontSize = Math.round(36 * scaleRatio);
  compCtx.font = `600 ${fontSize}px "${selectedFont}", cursive, sans-serif`;
  compCtx.fillStyle = inkColor || '#003B71';
  compCtx.textAlign = 'center';
  compCtx.textBaseline = 'middle';
  compCtx.fillText(fullName, compCanvas.width / 2, canvas.height + Math.round(35 * scaleRatio));

  return compCanvas.toDataURL('image/png');
}

function setupSignatureCanvas() {
  const canvas = document.getElementById('signature-canvas');
  if (!canvas) return;

  const ratio = Math.max(window.devicePixelRatio || 1, 1);
  const displayWidth = canvas.offsetWidth || 550;
  const displayHeight = canvas.offsetHeight || 220;
  canvas.width = displayWidth * ratio;
  canvas.height = displayHeight * ratio;
  const ctx = canvas.getContext('2d');
  ctx.scale(ratio, ratio);

  const currentInk = state.signatureInkColor || '#003B71';
  const currentWidth = state.signaturePenWidth || 2.5;

  signaturePadInstance = new SignaturePad(canvas, {
    minWidth: currentWidth * 0.7,
    maxWidth: currentWidth * 1.3,
    penColor: currentInk
  });

  // If in template mode, render selected template immediately
  if (state.signatureMode === 'template') {
    drawTemplateSignature(canvas, state.signatureSelectedTemplate || 1, state.currentUser.fullName, currentInk);
  }

  // Clear button
  const clearBtn = document.getElementById('clear-sig-btn');
  if (clearBtn) {
    clearBtn.onclick = () => {
      signaturePadInstance.clear();
      if (state.signatureMode === 'template') {
        const c = canvas.getContext('2d');
        c.clearRect(0, 0, canvas.offsetWidth, canvas.offsetHeight);
      }
    };
  }

  // Mode buttons: Freehand vs Template
  const modeDrawBtn = document.getElementById('mode-draw-btn');
  const modeTemplateBtn = document.getElementById('mode-template-btn');
  if (modeDrawBtn) {
    modeDrawBtn.onclick = () => {
      state.signatureMode = 'draw';
      renderApp();
    };
  }
  if (modeTemplateBtn) {
    modeTemplateBtn.onclick = () => {
      state.signatureMode = 'template';
      renderApp();
    };
  }

  // Template cards
  document.querySelectorAll('.sig-template-card').forEach(card => {
    card.onclick = () => {
      const id = Number(card.getAttribute('data-template-id')) || 1;
      state.signatureSelectedTemplate = id;
      drawTemplateSignature(canvas, id, state.currentUser.fullName, state.signatureInkColor || '#003B71');
      document.querySelectorAll('.sig-template-card').forEach(c => {
        c.classList.remove('border-[#003B71]', 'bg-blue-50/70', 'ring-2', 'ring-blue-200', 'shadow-xs');
        c.classList.add('border-slate-200', 'bg-slate-50/50');
      });
      card.classList.add('border-[#003B71]', 'bg-blue-50/70', 'ring-2', 'ring-blue-200', 'shadow-xs');
      card.classList.remove('border-slate-200', 'bg-slate-50/50');
    };
  });

  // Handwriting Font selector cards
  document.querySelectorAll('.name-font-card').forEach(card => {
    card.onclick = () => {
      const fontId = card.getAttribute('data-font-id');
      const fontFamily = card.getAttribute('data-font-family');
      state.signatureNameFont = fontId;
      localStorage.setItem('ulis_sig_name_font', fontId);

      // Update text in live preview under canvas
      const nameTextEl = document.getElementById('canvas-handwriting-text');
      if (nameTextEl) {
        nameTextEl.style.fontFamily = fontFamily;
      }

      // Update badge label
      const currentLabel = document.getElementById('current-font-label');
      if (currentLabel) currentLabel.textContent = fontId;

      const savedCardFontName = document.getElementById('saved-card-font-name');
      if (savedCardFontName) savedCardFontName.textContent = fontId;

      // Update active cards styling
      document.querySelectorAll('.name-font-card').forEach(c => {
        c.classList.remove('border-[#003B71]', 'ring-2', 'ring-blue-200', 'shadow-xs');
        c.classList.add('border-slate-200', 'bg-white/70');
        const checkIcon = c.querySelector('.fa-circle-check');
        if (checkIcon) checkIcon.remove();
      });

      card.classList.add('border-[#003B71]', 'ring-2', 'ring-blue-200', 'shadow-xs');
      card.classList.remove('border-slate-200', 'bg-white/70');

      const titleRow = card.querySelector('div:first-child');
      if (titleRow && !titleRow.querySelector('.fa-circle-check')) {
        const check = document.createElement('i');
        check.className = 'fa-solid fa-circle-check text-[#003B71] text-xs';
        titleRow.appendChild(check);
      }
    };
  });

  // Ink color buttons
  const inkNavy = document.getElementById('ink-navy-btn');
  const inkRoyal = document.getElementById('ink-royal-btn');
  const inkBlack = document.getElementById('ink-black-btn');

  const updateInkColor = (color) => {
    state.signatureInkColor = color;
    signaturePadInstance.penColor = color;
    const nameEl = document.getElementById('canvas-handwriting-text');
    if (nameEl) nameEl.style.color = color;
    document.querySelectorAll('.name-font-card-preview').forEach(el => {
      el.style.color = color;
    });
    if (state.signatureMode === 'template') {
      drawTemplateSignature(canvas, state.signatureSelectedTemplate || 1, state.currentUser.fullName, color);
    }
    // Update button rings
    [
      { el: inkNavy, col: '#003B71' },
      { el: inkRoyal, col: '#1D4ED8' },
      { el: inkBlack, col: '#0F172A' }
    ].forEach(item => {
      if (!item.el) return;
      if (item.col === color) {
        item.el.classList.add('ring-2', 'ring-blue-600', 'scale-110', 'shadow-xs');
        item.el.classList.remove('ring-1', 'ring-slate-300', 'opacity-80');
      } else {
        item.el.classList.remove('ring-2', 'ring-blue-600', 'scale-110', 'shadow-xs');
        item.el.classList.add('ring-1', 'ring-slate-300', 'opacity-80');
      }
    });
  };

  if (inkNavy) inkNavy.onclick = () => updateInkColor('#003B71');
  if (inkRoyal) inkRoyal.onclick = () => updateInkColor('#1D4ED8');
  if (inkBlack) inkBlack.onclick = () => updateInkColor('#0F172A');

  // Pen width dropdown
  const penWidth = document.getElementById('pen-width-select');
  if (penWidth) {
    penWidth.onchange = (e) => {
      const val = Number(e.target.value) || 2.5;
      state.signaturePenWidth = val;
      signaturePadInstance.minWidth = val * 0.7;
      signaturePadInstance.maxWidth = val * 1.3;
    };
  }

  // Include Name checkbox
  const includeNameCheckbox = document.getElementById('include-name-checkbox');
  if (includeNameCheckbox) {
    includeNameCheckbox.onchange = (e) => {
      state.signatureIncludeName = e.target.checked;
      localStorage.setItem('ulis_sig_include_name', e.target.checked ? 'true' : 'false');
      const nameContainer = document.getElementById('canvas-handwriting-name');
      if (nameContainer) {
        nameContainer.style.display = e.target.checked ? 'block' : 'none';
      }
      const fontBox = document.getElementById('name-font-selector-box');
      if (fontBox) {
        fontBox.style.display = e.target.checked ? 'block' : 'none';
      }
    };
  }

  // Save Signature button
  const saveBtn = document.getElementById('save-sig-btn');
  if (saveBtn) {
    saveBtn.onclick = async () => {
      const isDrawingEmpty = state.signatureMode === 'draw' && signaturePadInstance.isEmpty();
      if (isDrawingEmpty) {
        showToast('Vui lòng ký hoặc chọn mẫu chữ ký trước khi lưu!', 'crimson');
        return;
      }

      saveBtn.disabled = true;
      saveBtn.innerHTML = '<i class="fa-solid fa-spinner fa-spin"></i> Đang lưu...';

      const dataUrl = await getExportableSignatureDataUrl(
        canvas,
        state.currentUser.fullName,
        state.signatureIncludeName !== false,
        state.signatureInkColor || '#003B71',
        state.signatureNameFont || 'Caveat'
      );

      state.currentUser.signature = dataUrl;
      const wasEditing = state.signatureIsEditing;
      state.signatureIsEditing = false;
      Storage.updateUser(state.currentUser);

      showToast(
        wasEditing ? 'Đã cập nhật chữ ký mặc định thành công!' : 'Đã lưu chữ ký mặc định vào tài khoản!',
        'success'
      );
      renderApp();
    };
  }

  // Download Signature button
  const downloadBtn = document.getElementById('download-sig-btn');
  if (downloadBtn) {
    downloadBtn.onclick = async () => {
      const isDrawingEmpty = state.signatureMode === 'draw' && signaturePadInstance.isEmpty();
      if (isDrawingEmpty) {
        showToast('Vui lòng ký hoặc chọn mẫu chữ ký trước khi tải ảnh!', 'crimson');
        return;
      }

      downloadBtn.disabled = true;
      downloadBtn.innerHTML = '<i class="fa-solid fa-spinner fa-spin"></i> Đang xuất PNG...';

      const dataUrl = await getExportableSignatureDataUrl(
        canvas,
        state.currentUser.fullName,
        state.signatureIncludeName !== false,
        state.signatureInkColor || '#003B71',
        state.signatureNameFont || 'Caveat'
      );

      const a = document.createElement('a');
      a.href = dataUrl;
      a.download = `chu_ky_${state.currentUser.studentId || 'loptruong'}.png`;
      a.click();

      downloadBtn.disabled = false;
      downloadBtn.innerHTML = '<i class="fa-solid fa-download"></i> Tải ảnh PNG trong suốt';
      showToast('Đã tải hình ảnh chữ ký PNG trong suốt (nền trong suốt)', 'success');
    };
  }

  // Edit Default Signature button
  const editDefaultSigBtn = document.getElementById('edit-default-sig-btn');
  if (editDefaultSigBtn) {
    editDefaultSigBtn.onclick = () => {
      state.signatureIsEditing = true;
      renderApp();
      const editorSection = document.getElementById('signature-editor-section');
      if (editorSection) {
        editorSection.scrollIntoView({ behavior: 'smooth', block: 'start' });
      }
      showToast('Đã mở chế độ chỉnh sửa chữ ký mặc định.', 'info');
    };
  }

  // Cancel edit button
  const cancelEditSigBtn = document.getElementById('cancel-edit-sig-btn');
  if (cancelEditSigBtn) {
    cancelEditSigBtn.onclick = () => {
      state.signatureIsEditing = false;
      renderApp();
    };
  }

  // Delete Default Signature button
  const deleteDefaultSigBtn = document.getElementById('delete-default-sig-btn');
  if (deleteDefaultSigBtn) {
    deleteDefaultSigBtn.onclick = () => {
      showConfirm({
        title: 'Xóa hoàn toàn chữ ký mặc định',
        subtitle: 'Thao tác sẽ xóa vĩnh viễn trên hệ thống',
        message: 'Bạn có chắc chắn muốn xóa hoàn toàn chữ ký mặc định khỏi hệ thống? Sau khi xóa, các biểu mẫu hành chính sẽ không thể tự động chèn chữ ký của bạn cho đến khi bạn tạo mới.',
        confirmText: 'Xóa chữ ký',
        confirmClass: 'bg-red-600 hover:bg-red-700',
        onConfirm: () => {
          state.currentUser.signature = null;
          state.signatureIsEditing = false;
          Storage.updateUser(state.currentUser);
          showToast('Đã xóa hoàn toàn chữ ký mặc định khỏi hệ thống!', 'success');
          renderApp();
        }
      });
    };
  }
}


// Roster Error Detection Helpers & Modals
window.toggleRosterErrorFilter = () => {
  state.rosterFilter = state.rosterFilter === 'errors' ? 'all' : 'errors';
  renderApp();
};

window.setRosterFilterMode = (mode) => {
  state.rosterFilter = mode === 'errors' ? 'errors' : 'all';
  renderApp();
};

window.runRosterErrorScan = () => {
  const classId = state.currentUser.role === 'admin' ? '23E12' : state.currentUser.classId;
  const students = Storage.getStudents(classId);
  const customCols = Storage.getCustomColumns(classId);
  const validation = Storage.validateStudentRoster(students, customCols);
  if (validation.invalidCount > 0) {
    showToast(`Phát hiện <strong>${validation.invalidCount} sinh viên</strong> có tổng cộng <strong>${validation.allErrors.length} lỗi</strong> (Trùng MSSV: ${validation.duplicates}, Thiếu trường: ${validation.missingFields}, Sai định dạng: ${validation.formatErrors}).`, 'crimson');
  } else {
    showToast(`Đã rà soát ${students.length} sinh viên: 100% dữ liệu hợp lệ!`, 'success');
  }
  renderApp();
};

window.openRosterErrorsModal = () => {
  const classId = state.currentUser.role === 'admin' ? '23E12' : state.currentUser.classId;
  const students = Storage.getStudents(classId);
  const customCols = Storage.getCustomColumns(classId);
  const validation = Storage.validateStudentRoster(students, customCols);

  const existing = document.getElementById('roster-errors-modal');
  if (existing) existing.remove();

  const errorStudents = students.filter(s => validation.studentErrorsMap[s.id]?.length);

  const modalHtml = `
    <div id="roster-errors-modal" class="fixed inset-0 z-50 modal-backdrop flex items-center justify-center p-3 sm:p-4" onclick="if(event.target === this) document.getElementById('roster-errors-modal').remove()">
      <div class="bg-white rounded-2xl shadow-2xl max-w-2xl w-full max-h-[88vh] flex flex-col border border-slate-200 overflow-hidden">
        <div class="px-4 py-3 bg-[#003B71] text-white flex justify-between items-center shrink-0">
          <div class="flex items-center gap-2">
            <i class="fa-solid fa-triangle-exclamation text-sky-300 text-sm"></i>
            <h3 class="font-bold text-xs sm:text-sm">Chi Tiết Dữ Liệu Lỗi — Lớp ${classId} (${validation.invalidCount} sinh viên)</h3>
          </div>
          <button type="button" onclick="document.getElementById('roster-errors-modal').remove()" class="w-7 h-7 rounded-lg flex items-center justify-center text-blue-200 hover:text-white hover:bg-white/15 transition-colors cursor-pointer text-sm">
            <i class="fa-solid fa-xmark"></i>
          </button>
        </div>

        <div class="p-4 bg-slate-50 border-b border-slate-200 flex flex-wrap gap-2 text-[11px] shrink-0">
          <span class="px-2.5 py-1 rounded-md bg-red-100 text-red-900 border border-red-200 font-semibold">Trùng MSSV: <strong class="font-mono-num">${validation.duplicates}</strong></span>
          <span class="px-2.5 py-1 rounded-md bg-slate-200 text-slate-900 border border-slate-300 font-semibold">Thiếu trường bắt buộc: <strong class="font-mono-num">${validation.missingFields}</strong></span>
          <span class="px-2.5 py-1 rounded-md bg-indigo-50 text-indigo-900 border border-indigo-200 font-semibold">Sai SĐT: <strong class="font-mono-num">${validation.phoneErrors}</strong></span>
          <span class="px-2.5 py-1 rounded-md bg-indigo-50 text-indigo-900 border border-indigo-200 font-semibold">Sai Email: <strong class="font-mono-num">${validation.emailErrors}</strong></span>
          <span class="px-2.5 py-1 rounded-md bg-indigo-50 text-indigo-900 border border-indigo-200 font-semibold">Sai Ngày sinh: <strong class="font-mono-num">${validation.dobErrors}</strong></span>
        </div>

        <div class="p-4 overflow-y-auto flex-1 space-y-2.5 text-xs">
          ${errorStudents.length === 0 ? `
            <div class="py-10 text-center text-emerald-700 font-semibold">
              <i class="fa-solid fa-circle-check text-3xl mb-2 block text-emerald-500"></i>
              Tất cả dữ liệu đã được xử lý chuẩn xác!
            </div>
          ` : errorStudents.map(st => {
            const issues = validation.studentErrorsMap[st.id] || [];
            return `
              <div class="p-3 rounded-xl border border-red-200 bg-red-50/40 flex flex-col sm:flex-row sm:items-center justify-between gap-3">
                <div class="space-y-1.5 min-w-0">
                  <div class="flex items-center gap-2 flex-wrap">
                    <span class="px-1.5 py-0.5 rounded bg-slate-200 text-slate-700 font-mono-num font-bold text-[10px]">STT ${st.order}</span>
                    <span class="font-bold text-slate-900">${escRosterHtml(st.fullName || '[Chưa nhập Họ và tên]')}</span>
                    <span class="font-mono-num text-slate-600 text-[11px]">MSSV: ${escRosterHtml(st.studentId || '[Trống]')}</span>
                  </div>
                  <ul class="space-y-1 text-[11px]">
                    ${issues.map(iss => `
                      <li class="flex items-start gap-1.5 ${iss.type === 'duplicate' ? 'text-red-700' : (iss.type === 'missing' ? 'text-slate-700' : 'text-indigo-800')} font-medium">
                        <i class="fa-solid ${iss.type === 'duplicate' ? 'fa-clone' : (iss.type === 'missing' ? 'fa-circle-minus' : 'fa-circle-exclamation')} mt-0.5 shrink-0"></i>
                        <span>${escRosterHtml(iss.message)}</span>
                      </li>
                    `).join('')}
                  </ul>
                </div>
                <button type="button" onclick="document.getElementById('roster-errors-modal').remove(); openEditStudentModal('${st.id}')" class="px-3 py-1.5 bg-[#003B71] hover:bg-blue-900 text-white font-bold rounded-lg text-xs shrink-0 flex items-center gap-1.5 cursor-pointer self-start sm:self-center shadow-2xs">
                  <i class="fa-solid fa-pen-to-square"></i> Sửa ngay
                </button>
              </div>
            `;
          }).join('')}
        </div>

        <div class="px-4 py-3 bg-white border-t border-slate-200 flex justify-between items-center shrink-0">
          <button type="button" onclick="document.getElementById('roster-errors-modal').remove(); state.rosterFilter = 'errors'; renderApp();" class="px-3 py-1.5 bg-red-50 hover:bg-red-100 text-red-700 border border-red-200 font-bold rounded-lg text-xs cursor-pointer">
            Lọc các dòng lỗi trên bảng
          </button>
          <button type="button" onclick="document.getElementById('roster-errors-modal').remove()" class="px-4 py-1.5 bg-slate-100 hover:bg-slate-200 text-slate-700 font-bold rounded-lg text-xs cursor-pointer">
            Đóng
          </button>
        </div>
      </div>
    </div>
  `;

  document.body.insertAdjacentHTML('beforeend', modalHtml);
};

function toDateInputValue(dobStr) {
  if (!dobStr) return '';
  const s = String(dobStr).trim();
  if (/^\d{4}-\d{2}-\d{2}$/.test(s)) return s;
  const dmy = s.match(/^(\d{1,2})[-/.](\d{1,2})[-/.](\d{4})$/);
  if (dmy) {
    return `${dmy[3]}-${String(dmy[2]).padStart(2, '0')}-${String(dmy[1]).padStart(2, '0')}`;
  }
  return '';
}

// Modals: Add Student, Edit Student, Add Column, Import, Vote Simulator, Add Faculty
function openAddStudentModal() {
  const modalHtml = `
    <div id="add-student-modal" class="fixed inset-0 z-50 modal-backdrop flex items-center justify-center p-4" onclick="if(event.target === this) document.getElementById('add-student-modal').remove()">
      <div class="bg-white rounded-xl shadow-2xl max-w-lg w-full border border-slate-200 overflow-hidden">
        <div class="p-4 bg-[#003B71] text-white flex justify-between items-center">
          <h3 class="font-bold text-sm">Thêm Sinh Viên Mới</h3>
          <button type="button" onclick="document.getElementById('add-student-modal').remove()" class="text-blue-200 hover:text-white cursor-pointer">
            <i class="fa-solid fa-xmark"></i>
          </button>
        </div>
        <form id="new-student-form" class="p-5 space-y-3 text-xs" novalidate>
          <div>
            <label class="block font-bold text-slate-700 mb-1">Họ và tên <span class="text-red-600">*</span></label>
            <input type="text" id="m-name" placeholder="Ví dụ: Nguyễn Văn A" class="w-full px-3 py-2 border border-slate-300 rounded-lg focus:outline-none focus:border-blue-600">
          </div>
          <div>
            <label class="block font-bold text-slate-700 mb-1">MSSV <span class="text-red-600">*</span></label>
            <input type="text" id="m-mssv" placeholder="Ví dụ: 23040123" class="w-full px-3 py-2 border border-slate-300 rounded-lg focus:outline-none focus:border-blue-600">
          </div>
          <div class="grid grid-cols-2 gap-3">
            <div>
              <label class="block font-bold text-slate-700 mb-1">Ngày sinh <span class="text-red-600">*</span></label>
              <input type="date" id="m-dob" class="w-full px-3 py-2 border border-slate-300 rounded-lg focus:outline-none focus:border-blue-600">
            </div>
            <div>
              <label class="block font-bold text-slate-700 mb-1">Nơi sinh <span class="text-red-600">*</span></label>
              <input type="text" id="m-pob" placeholder="Ví dụ: Hà Nội, Nam Định..." class="w-full px-3 py-2 border border-slate-300 rounded-lg focus:outline-none focus:border-blue-600">
            </div>
          </div>
          <div class="grid grid-cols-2 gap-3">
            <div>
              <label class="block font-bold text-slate-700 mb-1">Số điện thoại</label>
              <input type="text" id="m-phone" placeholder="Ví dụ: 0912345678" class="w-full px-3 py-2 border border-slate-300 rounded-lg focus:outline-none focus:border-blue-600">
            </div>
            <div>
              <label class="block font-bold text-slate-700 mb-1">Email</label>
              <input type="text" id="m-email" placeholder="Ví dụ: 23040123@vnu.edu.vn" class="w-full px-3 py-2 border border-slate-300 rounded-lg focus:outline-none focus:border-blue-600">
            </div>
          </div>
          <div class="p-2.5 bg-slate-50 border border-slate-200 rounded-lg text-[11px] text-slate-600 flex items-start gap-2">
            <i class="fa-solid fa-shield-halved text-blue-600 mt-0.5 shrink-0"></i>
            <span>Hệ thống sẽ tự động phát hiện nếu bị <strong>trùng MSSV</strong>, <strong>thiếu trường bắt buộc (*)</strong> hoặc <strong>sai định dạng SĐT / Email</strong>.</span>
          </div>
          <div class="pt-3 flex justify-end gap-2 border-t border-slate-100">
            <button type="button" onclick="document.getElementById('add-student-modal').remove()" class="px-3 py-2 text-slate-600 hover:bg-slate-100 rounded-lg font-semibold cursor-pointer">Hủy</button>
            <button type="submit" class="px-4 py-2 bg-blue-600 hover:bg-blue-700 text-white font-bold rounded-lg shadow-sm cursor-pointer">Lưu sinh viên</button>
          </div>
        </form>
      </div>
    </div>
  `;
  document.body.insertAdjacentHTML('beforeend', modalHtml);

  document.getElementById('new-student-form').onsubmit = (e) => {
    e.preventDefault();
    const classId = state.currentUser.role === 'admin' ? '23E12' : state.currentUser.classId;
    const fullName = document.getElementById('m-name').value.trim();
    const studentId = document.getElementById('m-mssv').value.trim();
    const dob = document.getElementById('m-dob').value;
    const pob = document.getElementById('m-pob').value.trim();
    const phone = document.getElementById('m-phone').value.trim();
    const email = document.getElementById('m-email').value.trim();

    if (!fullName && !studentId && !dob && !pob && !phone && !email) {
      showToast('Vui lòng nhập ít nhất Họ và tên hoặc MSSV!', 'crimson');
      return;
    }

    const newStudent = Storage.addStudent(classId, {
      fullName,
      studentId,
      dob,
      pob,
      phone,
      email
    });

    state.rosterUndoStack.push({
      type: 'ADD',
      studentId: newStudent.id,
      studentName: newStudent.fullName || newStudent.studentId || 'Sinh viên mới',
      description: `Thêm sinh viên ${newStudent.fullName || newStudent.studentId}`
    });

    document.getElementById('add-student-modal').remove();

    const validation = Storage.validateStudentRoster(Storage.getStudents(classId), Storage.getCustomColumns(classId));
    const rowIssues = validation.studentErrorsMap[newStudent.id] || [];
    if (rowIssues.length > 0) {
      showToast(`Đã lưu sinh viên, nhưng phát hiện lỗi: <strong>${escRosterHtml(rowIssues.map(i => i.label).join(', '))}</strong>!`, 'crimson', {
        label: 'Hoàn tác',
        onClick: () => window.undoLastRosterAction()
      });
    } else {
      showToast(`Đã thêm sinh viên <strong>${escRosterHtml(newStudent.fullName)}</strong> thành công!`, 'success', {
        label: 'Hoàn tác',
        onClick: () => window.undoLastRosterAction()
      });
    }
    renderApp();
  };
}

window.openEditStudentModal = (studentId) => {
  const classId = state.currentUser.role === 'admin' ? '23E12' : state.currentUser.classId;
  const students = Storage.getStudents(classId);
  const customCols = Storage.getCustomColumns(classId);
  const student = students.find(s => s.id === studentId);
  if (!student) return;

  const validation = Storage.validateStudentRoster(students, customCols);
  const currentIssues = validation.studentErrorsMap[student.id] || [];
  const dobInputVal = toDateInputValue(student.dob);

  const modalHtml = `
    <div id="edit-student-modal" class="fixed inset-0 z-50 modal-backdrop flex items-center justify-center p-4" onclick="if(event.target === this) document.getElementById('edit-student-modal').remove()">
      <div class="bg-white rounded-xl shadow-2xl max-w-lg w-full border border-slate-200 overflow-hidden">
        <div class="p-4 bg-[#003B71] text-white flex justify-between items-center">
          <h3 class="font-bold text-sm">Chỉnh Sửa Hồ Sơ Sinh Viên</h3>
          <button type="button" onclick="document.getElementById('edit-student-modal').remove()" class="text-blue-200 hover:text-white cursor-pointer">
            <i class="fa-solid fa-xmark"></i>
          </button>
        </div>
        <form id="edit-student-form" class="p-5 space-y-3 text-xs" novalidate>
          ${currentIssues.length > 0 ? `
            <div class="p-2.5 bg-red-50 border border-red-200 rounded-lg text-[11px] text-red-800 space-y-1">
              <div class="font-bold flex items-center gap-1.5 text-red-900">
                <i class="fa-solid fa-triangle-exclamation text-red-600"></i> Các lỗi đang phát hiện ở sinh viên này:
              </div>
              <ul class="list-disc pl-4 space-y-0.5">
                ${currentIssues.map(iss => `<li>${escRosterHtml(iss.message)}</li>`).join('')}
              </ul>
            </div>
          ` : ''}
          <div>
            <label class="block font-bold text-slate-700 mb-1">Họ và tên <span class="text-red-600">*</span></label>
            <input type="text" id="ed-name" value="${escRosterHtml(student.fullName || '')}" class="w-full px-3 py-2 border border-slate-300 rounded-lg focus:outline-none focus:border-blue-600">
          </div>
          <div>
            <label class="block font-bold text-slate-700 mb-1">MSSV <span class="text-red-600">*</span></label>
            <input type="text" id="ed-mssv" value="${escRosterHtml(student.studentId || '')}" class="w-full px-3 py-2 border border-slate-300 rounded-lg focus:outline-none focus:border-blue-600">
          </div>
          <div class="grid grid-cols-2 gap-3">
            <div>
              <label class="block font-bold text-slate-700 mb-1">Ngày sinh <span class="text-red-600">*</span></label>
              <input type="date" id="ed-dob" value="${dobInputVal}" class="w-full px-3 py-2 border border-slate-300 rounded-lg focus:outline-none focus:border-blue-600">
              ${!dobInputVal && student.dob ? `<div class="text-[10px] text-red-600 mt-0.5">Giá trị hiện tại không hợp lệ: "${escRosterHtml(student.dob)}"</div>` : ''}
            </div>
            <div>
              <label class="block font-bold text-slate-700 mb-1">Nơi sinh <span class="text-red-600">*</span></label>
              <input type="text" id="ed-pob" value="${escRosterHtml(student.pob || '')}" placeholder="Ví dụ: Hà Nội, Nam Định..." class="w-full px-3 py-2 border border-slate-300 rounded-lg focus:outline-none focus:border-blue-600">
            </div>
          </div>
          <div class="grid grid-cols-2 gap-3">
            <div>
              <label class="block font-bold text-slate-700 mb-1">Số điện thoại</label>
              <input type="text" id="ed-phone" value="${escRosterHtml(student.phone || '')}" placeholder="Ví dụ: 0912345678" class="w-full px-3 py-2 border border-slate-300 rounded-lg focus:outline-none focus:border-blue-600">
            </div>
            <div>
              <label class="block font-bold text-slate-700 mb-1">Email</label>
              <input type="text" id="ed-email" value="${escRosterHtml(student.email || '')}" placeholder="Ví dụ: 23040123@vnu.edu.vn" class="w-full px-3 py-2 border border-slate-300 rounded-lg focus:outline-none focus:border-blue-600">
            </div>
          </div>
          <div class="pt-3 flex justify-end gap-2 border-t border-slate-100">
            <button type="button" onclick="document.getElementById('edit-student-modal').remove()" class="px-3 py-2 text-slate-600 hover:bg-slate-100 rounded-lg font-semibold cursor-pointer">Hủy</button>
            <button type="submit" class="px-4 py-2 bg-blue-600 hover:bg-blue-700 text-white font-bold rounded-lg shadow-sm cursor-pointer">Cập nhật</button>
          </div>
        </form>
      </div>
    </div>
  `;
  document.body.insertAdjacentHTML('beforeend', modalHtml);

  document.getElementById('edit-student-form').onsubmit = (e) => {
    e.preventDefault();
    student.fullName = document.getElementById('ed-name').value.trim();
    student.studentId = document.getElementById('ed-mssv').value.trim();
    student.dob = document.getElementById('ed-dob').value;
    student.pob = document.getElementById('ed-pob').value.trim();
    student.phone = document.getElementById('ed-phone').value.trim();
    student.email = document.getElementById('ed-email').value.trim();

    Storage.updateStudent(classId, student);
    document.getElementById('edit-student-modal').remove();

    const updatedValidation = Storage.validateStudentRoster(Storage.getStudents(classId), Storage.getCustomColumns(classId));
    const remainingIssues = updatedValidation.studentErrorsMap[student.id] || [];
    if (remainingIssues.length > 0) {
      showToast(`Đã cập nhật, nhưng vẫn còn lỗi: <strong>${escRosterHtml(remainingIssues.map(i => i.label).join(', '))}</strong>`, 'crimson');
    } else {
      showToast('Đã cập nhật hồ sơ sinh viên chuẩn xác!', 'success');
    }
    renderApp();
  };
};

function openAddColumnModal() {
  const classId = state.currentUser.role === 'admin' ? '23E12' : state.currentUser.classId;
  const customCols = Storage.getCustomColumns(classId);

  const modalHtml = `
    <div id="add-col-modal" class="fixed inset-0 z-50 modal-backdrop flex items-center justify-center p-3 sm:p-4" onclick="if(event.target === this) document.getElementById('add-col-modal').remove()">
      <div class="bg-white rounded-2xl shadow-2xl max-w-md w-full max-h-[90vh] flex flex-col border border-slate-200 overflow-hidden">
        <!-- Header -->
        <div class="px-4 py-3 bg-[#003B71] text-white flex justify-between items-center shrink-0">
          <div class="flex items-center gap-2">
            <i class="fa-solid fa-table-columns text-blue-200 text-sm"></i>
            <h3 class="font-bold text-xs sm:text-sm">Thêm Trường Thông Tin</h3>
          </div>
          <button type="button" onclick="document.getElementById('add-col-modal').remove()" title="Đóng (Esc)" class="w-7 h-7 rounded-lg flex items-center justify-center text-blue-200 hover:text-white hover:bg-white/15 transition-colors cursor-pointer text-sm">
            <i class="fa-solid fa-xmark"></i>
          </button>
        </div>

        <!-- Scrollable Body -->
        <div class="p-4 sm:p-5 space-y-4 text-xs overflow-y-auto">
          <!-- Add Form Section -->
          <form id="new-col-form" class="p-3.5 bg-slate-50 border border-slate-200 rounded-xl space-y-3">
            <div class="font-bold text-slate-900 flex items-center gap-1.5 text-xs">
              <i class="fa-solid fa-plus-circle text-blue-600"></i> Tạo trường thông tin mới
            </div>
            <div>
              <label class="block font-semibold text-slate-700 mb-1">Tên cột hiển thị *</label>
              <input type="text" id="col-label" required placeholder="Ví dụ: Đóng quỹ lớp, Thi B2, Nộp ảnh thẻ..." class="w-full px-3 py-2 bg-white border border-slate-300 rounded-lg focus:outline-none focus:border-blue-600 text-xs">
            </div>
            <div>
              <label class="block font-semibold text-slate-700 mb-1">Kiểu dữ liệu *</label>
              <select id="col-type" class="w-full px-3 py-2 bg-white border border-slate-300 rounded-lg focus:outline-none focus:border-blue-600 text-xs cursor-pointer">
                <option value="checkbox">Hộp kiểm (Checkbox Có/Không - Điểm danh, đóng tiền, nộp bài)</option>
                <option value="text">Văn bản tự do (Ghi chú, nhiệm vụ, địa chỉ...)</option>
                <option value="number">Số / Số tiền (Điểm số, tiền quỹ đã đóng...)</option>
              </select>
            </div>
            <div class="pt-1 flex justify-end">
              <button type="submit" class="px-4 py-2 bg-blue-600 hover:bg-blue-700 text-white font-bold rounded-lg shadow-sm transition-colors flex items-center gap-1.5 cursor-pointer">
                <i class="fa-solid fa-plus"></i> Thêm trường thông tin
              </button>
            </div>
          </form>

          <!-- Existing Custom Columns Section -->
          <div class="space-y-2">
            <div class="flex items-center justify-between font-bold text-slate-900 text-xs">
              <span class="flex items-center gap-1.5">
                <i class="fa-solid fa-list-check text-slate-500"></i> Các trường thông tin hiện có (${customCols.length})
              </span>
            </div>

            ${customCols.length === 0 ? `
              <div class="p-3 bg-slate-50 border border-dashed border-slate-200 rounded-xl text-center text-slate-400 text-xs">
                Chưa có trường thông tin tùy chỉnh nào. Bạn có thể tạo cột mới ở form bên trên.
              </div>
            ` : `
              <div class="divide-y divide-slate-100 border border-slate-200 rounded-xl overflow-hidden bg-white max-h-52 overflow-y-auto">
                ${customCols.map(col => `
                  <div class="p-2.5 flex items-center justify-between gap-2 hover:bg-slate-50 transition-colors">
                    <div class="flex items-center gap-2 min-w-0">
                      <div class="w-6 h-6 rounded-md bg-blue-50 text-blue-700 flex items-center justify-center shrink-0 text-xs">
                        <i class="fa-solid ${col.type === 'checkbox' ? 'fa-square-check' : (col.type === 'number' ? 'fa-hashtag' : 'fa-font')}"></i>
                      </div>
                      <div class="min-w-0">
                        <div class="font-bold text-slate-800 text-xs truncate">${col.label}</div>
                        <div class="text-[10px] text-slate-500">
                          ${col.type === 'checkbox' ? 'Hộp kiểm Có/Không' : (col.type === 'number' ? 'Số / Số tiền' : 'Văn bản')}
                        </div>
                      </div>
                    </div>
                    <button type="button" onclick="deleteCustomColumn('${col.key}', '${col.label}')" class="px-2 py-1 text-red-600 hover:bg-red-50 font-semibold rounded text-[11px] transition-colors flex items-center gap-1 cursor-pointer shrink-0" title="Xóa cột này (Hoàn tác được)">
                      <i class="fa-solid fa-trash-can text-[10px]"></i> Xóa cột
                    </button>
                  </div>
                `).join('')}
              </div>
            `}
          </div>

          <!-- Undo Hint -->
          <div class="p-3 bg-blue-50 border border-blue-200 rounded-xl text-[11px] text-blue-900 flex items-start gap-2">
            <i class="fa-solid fa-rotate-left text-blue-600 mt-0.5 shrink-0"></i>
            <div>
              <strong>Hỗ trợ Hoàn tác (Undo):</strong> Mọi thao tác <em>Thêm</em> hoặc <em>Xóa cột</em> đều có thể hoàn tác ngay lập tức bằng nút <strong>Hoàn tác</strong> trên thanh công cụ hoặc phím tắt <strong>Ctrl+Z</strong>.
            </div>
          </div>
        </div>
      </div>
    </div>
  `;
  document.body.insertAdjacentHTML('beforeend', modalHtml);

  document.getElementById('new-col-form').onsubmit = (e) => {
    e.preventDefault();
    const label = document.getElementById('col-label').value.trim();
    const type = document.getElementById('col-type').value;
    const key = 'custom_' + Date.now();

    try {
      Storage.addCustomColumn(classId, { key, label, type });
      state.rosterUndoStack.push({
        type: 'ADD_COLUMN',
        colKey: key,
        colLabel: label,
        description: `Thêm trường thông tin "${label}"`
      });
      document.getElementById('add-col-modal').remove();
      showToast(`Đã thêm trường <strong>"${label}"</strong>!`, 'success', {
        label: 'Hoàn tác',
        onClick: () => window.undoLastRosterAction()
      });
      renderApp();
    } catch (err) {
      showToast(err.message, 'crimson');
    }
  };
}
window.openAddColumnModal = openAddColumnModal;

// Normalization & Date Helpers for Class Roster
function normalizeVi(str) {
  if (!str) return '';
  return String(str)
    .toLowerCase()
    .normalize('NFD')
    .replace(/[\u0300-\u036f]/g, '')
    .replace(/đ/g, 'd')
    .replace(/[^a-z0-9]/g, ' ')
    .replace(/\s+/g, ' ')
    .trim();
}

function formatDob(val) {
  if (val === null || val === undefined || val === '') return '';
  if (typeof val === 'number') {
    // Excel date serial number (typically between 10000 and 60000)
    if (val > 10000 && val < 60000) {
      const date = new Date(Math.round((val - 25569) * 86400 * 1000));
      if (!isNaN(date.getTime())) {
        const d = String(date.getUTCDate()).padStart(2, '0');
        const m = String(date.getUTCMonth() + 1).padStart(2, '0');
        const y = date.getUTCFullYear();
        return `${d}/${m}/${y}`;
      }
    }
    return String(val);
  }
  const str = String(val).trim();
  const isoMatch = str.match(/^(\d{4})[-/.](\d{1,2})[-/.](\d{1,2})/);
  if (isoMatch) {
    return `${String(isoMatch[3]).padStart(2, '0')}/${String(isoMatch[2]).padStart(2, '0')}/${isoMatch[1]}`;
  }
  const dmyMatch = str.match(/^(\d{1,2})[-/.](\d{1,2})[-/.](\d{4})/);
  if (dmyMatch) {
    return `${String(dmyMatch[1]).padStart(2, '0')}/${String(dmyMatch[2]).padStart(2, '0')}/${dmyMatch[3]}`;
  }
  return str;
}

function extractGSheetInfo(url) {
  if (!url) return null;
  const match = url.match(/\/spreadsheets\/d\/([a-zA-Z0-9-_]+)/);
  if (!match) return null;
  const sheetId = match[1];
  let gid = '';
  const gidMatch = url.match(/[?&#]gid=([0-9]+)/);
  if (gidMatch) gid = gidMatch[1];
  return { sheetId, gid };
}

async function fetchGSheetCsv(sheetUrl) {
  const info = extractGSheetInfo(sheetUrl);
  if (!info) {
    throw new Error('Đường link Google Sheet không hợp lệ. Vui lòng dán đúng đường dẫn dạng: https://docs.google.com/spreadsheets/d/...');
  }

  // 1. Try server proxy endpoint
  try {
    const proxyUrl = `/api/fetch-gsheet?url=${encodeURIComponent(sheetUrl)}`;
    const res = await fetch(proxyUrl);
    if (res.ok) {
      const text = await res.text();
      if (text && text.trim().length > 0) return text;
    } else {
      const errData = await res.json().catch(() => null);
      if (errData && errData.error) throw new Error(errData.error);
    }
  } catch (proxyErr) {
    console.warn('Proxy fetch warning, trying direct Google Sheet fallback:', proxyErr);
  }

  // 2. Direct client-side fetch fallback
  const exportUrl = `https://docs.google.com/spreadsheets/d/${info.sheetId}/export?format=csv${info.gid ? `&gid=${info.gid}` : ''}`;
  try {
    const directRes = await fetch(exportUrl);
    if (directRes.ok) {
      return await directRes.text();
    }
  } catch (e) {
    // Both failed
  }

  throw new Error('Không thể tải Google Sheet. Vui lòng mở Google Sheet > bấm nút "Chia sẻ" (Share) ở góc trên bên phải > chọn "Bất kỳ ai có đường liên kết đều có thể xem/chỉnh sửa"');
}

// Smart Parser: Auto detects header row, extracts personal fields (STT, Họ tên, MSSV, Ngày sinh), and custom fields
function smartDetectAndParseRoster(rawRows) {
  if (!rawRows || rawRows.length === 0) {
    throw new Error('Dữ liệu bảng tính trống!');
  }

  const cleanRows = rawRows.filter(r => Array.isArray(r) && r.some(c => c !== null && c !== undefined && String(c).trim() !== ''));
  if (cleanRows.length === 0) {
    throw new Error('Không tìm thấy dữ liệu hợp lệ trong bảng tính!');
  }

  // 1. Find Header Row among first 10 rows
  let headerIndex = -1;
  let maxScore = 0;
  const maxScan = Math.min(cleanRows.length, 10);

  for (let i = 0; i < maxScan; i++) {
    const row = cleanRows[i];
    let score = 0;
    row.forEach(cell => {
      const norm = normalizeVi(cell);
      if (norm.includes('ho va ten') || norm.includes('ho ten') || norm === 'ten' || norm.includes('full name') || norm.includes('sinh vien')) score += 3;
      if (norm.includes('mssv') || norm.includes('ma sv') || norm.includes('ma sinh vien') || norm.includes('student id')) score += 3;
      if (norm.includes('ngay sinh') || norm.includes('ngay thang nam sinh') || norm === 'dob' || norm.includes('sinh ngay')) score += 3;
      if (norm.includes('dien thoai') || norm.includes('sdt') || norm.includes('phone')) score += 2;
      if (norm.includes('email') || norm.includes('thu dien tu') || norm.includes('mail')) score += 2;
      if (norm === 'stt' || norm.includes('thu tu')) score += 1;
    });
    if (score > maxScore) {
      maxScore = score;
      headerIndex = i;
    }
  }

  if (maxScore < 3) {
    headerIndex = 0;
  }

  const rawHeaders = cleanRows[headerIndex].map(h => String(h || '').trim());
  const dataRows = cleanRows.slice(headerIndex + 1);

  let colName = -1;
  let colHoDem = -1;
  let colTen = -1;
  let colMssv = -1;
  let colDob = -1;
  let colPob = -1;
  let colStt = -1;

  rawHeaders.forEach((h, idx) => {
    const norm = normalizeVi(h);
    if (colName === -1 && (norm.includes('ho va ten') || norm.includes('ho ten') || norm.includes('full name') || norm.includes('ten sv') || norm.includes('ho ten sv'))) {
      colName = idx;
    } else if (norm.includes('ho dem') || norm.includes('ho va ten dem')) {
      colHoDem = idx;
    } else if (norm === 'ten' || norm === 'ten sinh vien') {
      colTen = idx;
    }

    if (colMssv === -1 && (norm.includes('mssv') || norm.includes('ma sv') || norm.includes('ma sinh vien') || norm.includes('ma so sinh vien') || norm.includes('student id'))) {
      colMssv = idx;
    }

    if (colDob === -1 && (norm.includes('ngay sinh') || norm.includes('ngay thang nam sinh') || norm === 'dob' || norm.includes('birthdate') || norm.includes('sinh ngay'))) {
      colDob = idx;
    }

    if (colPob === -1 && (norm.includes('noi sinh') || norm.includes('que quan') || norm.includes('tinh') || norm.includes('thanh pho') || norm.includes('pob') || norm.includes('place of birth') || norm.includes('nguyen quan'))) {
      colPob = idx;
    }

    if (colStt === -1 && (norm === 'stt' || norm.includes('thu tu') || norm === 'no')) {
      colStt = idx;
    }
  });

  // Fallback heuristics: check column contents
  if ((colMssv === -1 || colName === -1 || colDob === -1) && dataRows.length > 0) {
    const sample = dataRows.slice(0, 5);
    const numCols = rawHeaders.length;

    for (let c = 0; c < numCols; c++) {
      if (c === colStt) continue;
      const values = sample.map(r => String(r[c] || '').trim()).filter(Boolean);
      if (colMssv === -1 && values.some(v => /^\d{7,10}$/.test(v) || /^(2[0-9]{7})$/.test(v))) {
        colMssv = c;
      } else if (colDob === -1 && values.some(v => /^\d{1,2}[/-]\d{1,2}[/-]\d{4}$/.test(v) || /^\d{4}[/-]\d{1,2}[/-]\d{1,2}$/.test(v))) {
        colDob = c;
      } else if (colName === -1 && colHoDem === -1 && values.some(v => v.split(' ').length >= 2 && !/\d/.test(v))) {
        colName = c;
      }
    }
  }

  // Any other columns with headers are custom columns!
  const customCols = [];
  rawHeaders.forEach((h, idx) => {
    if (!h) return;
    if (idx === colStt || idx === colName || idx === colHoDem || idx === colTen || idx === colMssv || idx === colDob || idx === colPob) {
      return;
    }
    customCols.push({ index: idx, label: h });
  });

  // Extract records
  const parsedStudents = [];
  dataRows.forEach(r => {
    if (!r || r.length === 0) return;
    
    let fullName = '';
    if (colName !== -1 && r[colName]) {
      fullName = String(r[colName]).trim();
    } else if (colHoDem !== -1 || colTen !== -1) {
      const hoDem = colHoDem !== -1 ? String(r[colHoDem] || '').trim() : '';
      const ten = colTen !== -1 ? String(r[colTen] || '').trim() : '';
      fullName = `${hoDem} ${ten}`.trim();
    }

    let studentId = colMssv !== -1 && r[colMssv] ? String(r[colMssv]).replace(/[^a-zA-Z0-9]/g, '').trim() : '';
    let dob = colDob !== -1 && r[colDob] !== undefined ? formatDob(r[colDob]) : '';
    let pob = colPob !== -1 && r[colPob] ? String(r[colPob]).trim() : '';

    if (!fullName && !studentId) return;
    if (fullName.toLowerCase().includes('họ và tên') || studentId.toLowerCase().includes('mssv') || fullName.toLowerCase().includes('danh sách') || fullName.toLowerCase().includes('sinh viên')) return;

    const customFields = {};
    customCols.forEach(col => {
      const val = r[col.index];
      customFields[col.label] = (val !== null && val !== undefined) ? String(val).trim() : '';
    });

    parsedStudents.push({
      order: parsedStudents.length + 1, // Tự động đánh số thứ tự từ 1 đến N
      fullName,
      studentId,
      dob,
      pob,
      customFields
    });
  });

  return {
    rawHeaders,
    customColumns: customCols,
    parsedStudents
  };
}

// Mode 1: Sync Custom Fields from student-filled Google Sheet / Excel
function syncCustomFieldsFromSheet(classId, parsedData, sheetUrl) {
  const currentStudents = Storage.getStudents(classId);
  const existingCustomCols = Storage.getCustomColumns(classId);
  const backupStudents = JSON.parse(JSON.stringify(currentStudents));

  if (currentStudents.length === 0) {
    throw new Error('Danh sách lớp hiện chưa có sinh viên nào. Vui lòng chọn chế độ "Nạp mới toàn bộ danh sách lớp"!');
  }

  // 1. Ensure custom columns from sheet exist in class custom columns
  const colKeyMapping = {};
  const newColsAdded = [];

  parsedData.customColumns.forEach(sheetCol => {
    const existing = existingCustomCols.find(c => normalizeVi(c.label) === normalizeVi(sheetCol.label));
    if (existing) {
      colKeyMapping[sheetCol.label] = existing.key;
    } else {
      const newKey = 'custom_' + Date.now() + Math.random().toString(36).substr(2, 4);
      Storage.addCustomColumn(classId, {
        key: newKey,
        label: sheetCol.label,
        type: 'text'
      });
      existingCustomCols.push({ key: newKey, label: sheetCol.label, type: 'text' });
      colKeyMapping[sheetCol.label] = newKey;
      newColsAdded.push(sheetCol.label);
    }
  });

  // 2. Match students by MSSV or Full Name
  let matchedCount = 0;
  let updatedFieldsCount = 0;

  parsedData.parsedStudents.forEach(row => {
    let target = null;
    if (row.studentId) {
      target = currentStudents.find(s => s.studentId && s.studentId.trim().toLowerCase() === row.studentId.toLowerCase());
    }
    if (!target && row.fullName) {
      target = currentStudents.find(s => normalizeVi(s.fullName) === normalizeVi(row.fullName));
    }

    if (target) {
      matchedCount++;
      target.customFields = target.customFields || {};

      parsedData.customColumns.forEach(sheetCol => {
        const val = row.customFields[sheetCol.label];
        const key = colKeyMapping[sheetCol.label];
        if (key && val !== undefined && val !== '') {
          const colDef = existingCustomCols.find(c => c.key === key);
          if (colDef && colDef.type === 'checkbox') {
            const vStr = String(val).trim().toLowerCase();
            target.customFields[key] = (val === true || vStr === 'true' || vStr === '1' || vStr === '☑' || vStr === 'x' || vStr === 'v' || vStr === 'đã hoàn thành' || vStr === 'da hoan thanh');
          } else {
            target.customFields[key] = val;
          }
          updatedFieldsCount++;
        }
      });

      if (!target.dob && row.dob) target.dob = row.dob;
      if (!target.phone && row.phone) target.phone = row.phone;
      if ((!target.email || target.email.includes('@vnu.edu.vn') === false) && row.email) {
        target.email = row.email;
      }
    }
  });

  Storage.setStudents(classId, currentStudents);

  if (sheetUrl) {
    Storage.setGSheetUrl(classId, sheetUrl);
  }

  state.rosterUndoStack.push({
    type: 'SYNC_GSHEET',
    backupStudents,
    description: `Cập nhật thông tin ${matchedCount} sinh viên từ Google Sheet`
  });

  const syncValidation = Storage.validateStudentRoster(Storage.getStudents(classId), Storage.getCustomColumns(classId));
  const updatedColNames = parsedData.customColumns.map(c => c.label).join(', ');
  const errNote = syncValidation.invalidCount > 0 ? ` — Phát hiện <strong>${syncValidation.invalidCount} sinh viên</strong> có dữ liệu lỗi!` : '';
  const message = `Đã cập nhật thành công dữ liệu cho <strong>${matchedCount} sinh viên</strong>! ${updatedColNames ? `(Trường: ${updatedColNames})` : ''}${errNote}`;
  showToast(message, syncValidation.invalidCount > 0 ? 'crimson' : 'success', {
    label: 'Hoàn tác',
    onClick: () => window.undoLastRosterAction()
  });

  renderApp();
}

// Mode 2: Full Roster Import (with automatic STT, personal fields filtering)
function importFullRoster(classId, parsedData, sheetUrl) {
  const currentStudents = Storage.getStudents(classId);
  const backupStudents = JSON.parse(JSON.stringify(currentStudents));
  const existingCustomCols = Storage.getCustomColumns(classId);

  const colKeyMapping = {};
  parsedData.customColumns.forEach(sheetCol => {
    const existing = existingCustomCols.find(c => normalizeVi(c.label) === normalizeVi(sheetCol.label));
    if (existing) {
      colKeyMapping[sheetCol.label] = existing.key;
    } else {
      const newKey = 'custom_' + Date.now() + Math.random().toString(36).substr(2, 4);
      Storage.addCustomColumn(classId, {
        key: newKey,
        label: sheetCol.label,
        type: 'text'
      });
      existingCustomCols.push({ key: newKey, label: sheetCol.label, type: 'text' });
      colKeyMapping[sheetCol.label] = newKey;
    }
  });

  const newStudents = parsedData.parsedStudents.map((st, idx) => {
    const studentCustom = {};
    parsedData.customColumns.forEach(col => {
      const k = colKeyMapping[col.label];
      if (k && st.customFields[col.label] !== undefined) {
        const colDef = existingCustomCols.find(c => c.key === k);
        const rawVal = st.customFields[col.label];
        if (colDef && colDef.type === 'checkbox') {
          const vStr = String(rawVal).trim().toLowerCase();
          studentCustom[k] = (rawVal === true || vStr === 'true' || vStr === '1' || vStr === '☑' || vStr === 'x' || vStr === 'v' || vStr === 'đã hoàn thành' || vStr === 'da hoan thanh');
        } else {
          studentCustom[k] = rawVal;
        }
      }
    });

    return {
      id: 'st-' + Date.now() + Math.random().toString(36).substr(2, 4),
      order: idx + 1, // Tự động đánh số thứ tự 1 đến N
      fullName: st.fullName,
      studentId: st.studentId,
      dob: st.dob,
      pob: st.pob || '',
      classId,
      customFields: studentCustom
    };
  });

  Storage.setStudents(classId, newStudents);

  if (sheetUrl) {
    Storage.setGSheetUrl(classId, sheetUrl);
  }

  state.rosterUndoStack.push({
    type: 'SYNC_GSHEET',
    backupStudents,
    description: `Nạp mới ${newStudents.length} sinh viên`
  });

  const importValidation = Storage.validateStudentRoster(Storage.getStudents(classId), Storage.getCustomColumns(classId));
  const importErrNote = importValidation.invalidCount > 0 ? ` Phát hiện <strong>${importValidation.invalidCount} sinh viên</strong> có dữ liệu lỗi, vui lòng rà soát!` : '';
  showToast(`Đã nạp mới thành công <strong>${newStudents.length} sinh viên</strong> (đã tự đánh STT, lọc Họ và tên, MSSV, Ngày sinh, Nơi sinh)!${importErrNote}`, importValidation.invalidCount > 0 ? 'crimson' : 'success', {
    label: 'Hoàn tác',
    onClick: () => window.undoLastRosterAction()
  });

  renderApp();
}

// Modal: Import File Excel / Dán Link Google Sheet
function openImportModal() {
  const classId = state.currentUser.role === 'admin' ? '23E12' : state.currentUser.classId;
  const savedUrl = Storage.getGSheetUrl(classId);

  const existing = document.getElementById('import-modal');
  if (existing) existing.remove();

  const modalHtml = `
    <div id="import-modal" class="fixed inset-0 z-50 modal-backdrop flex items-center justify-center p-3 sm:p-4" onclick="if(event.target === this) closeImportModal()">
      <div class="bg-white rounded-2xl shadow-2xl max-w-lg w-full max-h-[88vh] flex flex-col border border-slate-200 overflow-hidden">
        <!-- Header -->
        <div class="px-4 py-3 bg-[#003B71] text-white flex justify-between items-center shrink-0">
          <div class="flex items-center gap-2">
            <i class="fa-solid fa-file-excel text-emerald-300 text-sm"></i>
            <h3 class="font-bold text-xs sm:text-sm">Import File Excel / Dán Link Google Sheet</h3>
          </div>
          <button type="button" onclick="closeImportModal()" title="Đóng và quay lại Danh sách lớp (Esc)" class="w-7 h-7 rounded-lg flex items-center justify-center text-blue-200 hover:text-white hover:bg-white/15 transition-colors cursor-pointer text-sm">
            <i class="fa-solid fa-xmark"></i>
          </button>
        </div>

        <!-- Scrollable Body -->
        <div class="p-4 sm:p-5 space-y-3.5 text-xs overflow-y-auto">
          <!-- Template Download & Collaboration Box -->
          <div class="p-3 bg-blue-50/80 border border-blue-200 rounded-xl space-y-2">
            <div class="flex items-center justify-between gap-2">
              <div class="font-bold text-blue-950 flex items-center gap-1.5 text-xs">
                <i class="fa-solid fa-file-circle-check text-blue-600"></i> Chưa có sẵn file danh sách lớp?
              </div>
              <span class="text-[10px] text-blue-700 bg-blue-100 px-2 py-0.5 rounded-full font-bold">4 Trường cố định</span>
            </div>
            <p class="text-[11px] text-slate-600 leading-relaxed">
              Bạn có thể tải file template Excel mẫu hoặc mở Google Sheet mới có sẵn 4 trường thông tin cố định (<strong>STT, Họ và tên, MSSV, Ngày sinh, Nơi sinh</strong>) để điền:
            </p>
            <div class="flex flex-wrap items-center gap-2 pt-0.5">
              <button type="button" onclick="downloadRosterTemplateExcel()" class="px-3 py-1.5 bg-emerald-600 hover:bg-emerald-700 text-white font-bold rounded-lg text-xs flex items-center gap-1.5 shadow-2xs transition-colors cursor-pointer" title="Tải file Excel mẫu (.xlsx) định dạng giống y nguyên mẫu quy định">
                <i class="fa-solid fa-download"></i> Tải Template Excel (.xlsx)
              </button>
              <a href="/template-google-sheet.html" target="_blank" class="px-3 py-1.5 bg-emerald-50 hover:bg-emerald-100 text-emerald-800 border border-emerald-300 font-bold rounded-lg text-xs flex items-center gap-1.5 shadow-2xs transition-colors cursor-pointer" title="Mở Google Sheet mẫu đã có sẵn định dạng chuẩn ULIS trong tab mới">
                <i class="fa-solid fa-table-cells text-emerald-600"></i> Mở Google Sheet mẫu
              </a>
              <button type="button" onclick="openGoogleSheetTemplateModal()" class="px-3 py-1.5 bg-white hover:bg-blue-50 text-blue-700 border border-blue-300 font-bold rounded-lg text-xs flex items-center gap-1.5 shadow-2xs transition-colors cursor-pointer" title="Xem & chỉnh sửa trực tiếp mẫu Google Sheet ngay trên trang">
                <i class="fa-solid fa-eye text-blue-600"></i> Xem trước Google Sheet mẫu
              </button>
              <button type="button" onclick="copyGoogleSheetTemplateHeader()" class="px-3 py-1.5 bg-white hover:bg-slate-50 text-slate-700 border border-slate-300 font-semibold rounded-lg text-xs flex items-center gap-1.5 shadow-2xs transition-colors cursor-pointer" title="Sao chép toàn bộ bảng dữ liệu mẫu">
                <i class="fa-solid fa-copy text-slate-500"></i> Sao chép bảng mẫu
              </button>
            </div>
          </div>

          <!-- Mode Tabs -->
          <div class="flex border-b border-slate-200">
            <button type="button" id="tab-btn-gsheet" onclick="switchImportTab('gsheet')" class="px-3 py-2 font-bold border-b-2 border-blue-600 text-blue-700 flex items-center gap-1.5 transition-colors cursor-pointer text-xs">
              <i class="fa-solid fa-link text-blue-600"></i> Dán Link Google Sheet
            </button>
            <button type="button" id="tab-btn-file" onclick="switchImportTab('file')" class="px-3 py-2 font-bold border-b-2 border-transparent text-slate-500 hover:text-slate-800 flex items-center gap-1.5 transition-colors cursor-pointer text-xs">
              <i class="fa-solid fa-file-excel text-emerald-600"></i> Import file Excel
            </button>
            <button type="button" id="tab-btn-paste" onclick="switchImportTab('paste')" class="px-3 py-2 font-bold border-b-2 border-transparent text-slate-500 hover:text-slate-800 flex items-center gap-1.5 transition-colors cursor-pointer text-xs">
              <i class="fa-solid fa-paste text-slate-600"></i> Dán bảng
            </button>
          </div>

          <!-- Section 1: Google Sheet Link Tab -->
          <div id="import-tab-gsheet" class="space-y-3">
            <div>
              <label class="block font-bold text-slate-800 mb-1">Đường link Google Sheet của lớp:</label>
              <input type="url" id="import-gsheet-url" value="${savedUrl || ''}" placeholder="https://docs.google.com/spreadsheets/d/.../edit" class="w-full px-3 py-1.5 text-xs border border-slate-300 rounded-lg focus:outline-none focus:border-blue-600 font-mono text-slate-800">
            </div>

            <div class="p-3 bg-blue-50/80 border border-blue-200 rounded-xl space-y-1">
              <div class="font-bold text-blue-950 flex items-center gap-1.5 text-xs">
                <i class="fa-solid fa-circle-info text-blue-600"></i> Hướng dẫn liên kết Google Sheet:
              </div>
              <p class="text-slate-600 text-[11px] leading-relaxed">
                Mở Google Sheet > Bấm <strong>Chia sẻ (Share)</strong> > Chọn <strong>"Bất kỳ ai có đường liên kết"</strong> (hoặc cấp quyền Người chỉnh sửa) > Dán link vào ô trên.
              </p>
            </div>

            <div class="flex items-center gap-2">
              <input type="checkbox" id="save-gsheet-chk" checked class="rounded border-slate-300 text-blue-600 focus:ring-blue-500">
              <label for="save-gsheet-chk" class="text-slate-700 font-medium text-[11px] cursor-pointer">Ghi nhớ link cho lớp ${classId} để đồng bộ nhanh 1 click</label>
            </div>
          </div>

          <!-- Section 2: File Upload Tab -->
          <div id="import-tab-file" class="hidden space-y-3">
            <div class="p-5 border-2 border-dashed border-slate-300 rounded-xl bg-slate-50 text-center space-y-1.5">
              <i class="fa-solid fa-file-excel text-emerald-600 text-2xl"></i>
              <div class="font-bold text-slate-800 text-xs">Chọn file bảng tính (.xlsx, .xls, .csv)</div>
              <p class="text-slate-500 text-[11px]">Tải lên file Excel danh sách lớp từ máy tính</p>
              <input type="file" id="import-file-input" accept=".xlsx,.xls,.csv" class="text-xs text-slate-500 file:mr-2 file:py-1 file:px-2.5 file:rounded-lg file:border-0 file:text-xs file:font-semibold file:bg-blue-50 file:text-blue-700 hover:file:bg-blue-100 cursor-pointer pt-1.5">
            </div>
          </div>

          <!-- Section 3: Paste Tab -->
          <div id="import-tab-paste" class="hidden space-y-2">
            <label class="block font-bold text-slate-800">Dán trực tiếp các dòng từ Google Sheet / Excel (Ctrl+V):</label>
            <textarea id="import-paste-input" rows="4" placeholder="Sao chép các dòng trong Google Sheet và dán vào đây..." class="w-full p-2 border border-slate-300 rounded-lg font-mono-num text-[11px] focus:outline-none focus:border-blue-600"></textarea>
          </div>

          <!-- Action Mode Selection -->
          <div class="p-3 bg-slate-50 border border-slate-200 rounded-xl space-y-2">
            <div class="font-bold text-slate-900 text-xs">Mục đích thao tác:</div>
            <div class="space-y-1.5">
              <label class="flex items-start gap-2 p-2 bg-white rounded-lg border border-slate-200 cursor-pointer hover:border-blue-300 transition-colors">
                <input type="radio" name="import-mode" value="sync" checked class="mt-0.5 text-blue-600 focus:ring-blue-500">
                <div>
                  <div class="font-bold text-slate-900 text-xs">Tự động cập nhật thêm trường thông tin cá nhân</div>
                  <div class="text-slate-500 text-[11px] mt-0.5 leading-tight">Đối chiếu theo MSSV / Họ tên, điền các giá trị vào các cột trường thông tin (Số CCCD, Nơi sinh, Số tài khoản, v.v.) và tự động tạo cột mới nếu có.</div>
                </div>
              </label>

              <label class="flex items-start gap-2 p-2 bg-white rounded-lg border border-slate-200 cursor-pointer hover:border-blue-300 transition-colors">
                <input type="radio" name="import-mode" value="init" class="mt-0.5 text-blue-600 focus:ring-blue-500">
                <div>
                  <div class="font-bold text-slate-900 text-xs">Nạp mới danh sách sinh viên lớp</div>
                  <div class="text-slate-500 text-[11px] mt-0.5 leading-tight">Tự đánh STT từ 1 đến N, lọc ra Họ và tên, MSSV, Ngày sinh, Nơi sinh để khởi tạo danh sách lớp.</div>
                </div>
              </label>
            </div>
          </div>

          <!-- Modal Footer -->
          <div class="pt-3 flex justify-end gap-2 border-t border-slate-100 shrink-0">
            <button type="button" onclick="closeImportModal()" class="px-3.5 py-1.5 text-slate-600 hover:bg-slate-100 rounded-lg font-semibold cursor-pointer text-xs">Đóng</button>
            <button type="button" id="do-import-btn" onclick="executeSmartImport()" class="px-4 py-1.5 bg-blue-600 hover:bg-blue-700 text-white font-bold rounded-lg shadow-sm transition-colors flex items-center gap-1.5 cursor-pointer text-xs">
              <i class="fa-solid fa-arrows-rotate"></i> Bắt đầu xử lý
            </button>
          </div>
        </div>
      </div>
    </div>
  `;
  document.body.insertAdjacentHTML('beforeend', modalHtml);
}

window.closeImportModal = () => {
  const modal = document.getElementById('import-modal');
  if (modal) modal.remove();
};

window.openImportModal = openImportModal;

window.downloadRosterTemplateExcel = async () => {
  try {
    const res = await fetch('/Template_DanhSachLop_ULIS.xlsx');
    if (res.ok) {
      const blob = await res.blob();
      const url = window.URL.createObjectURL(blob);
      const a = document.createElement('a');
      a.href = url;
      a.download = 'Template_DanhSachLop_ULIS.xlsx';
      document.body.appendChild(a);
      a.click();
      a.remove();
      window.URL.revokeObjectURL(url);
      showToast('Đã tải xuống file Template Excel chuẩn 100% định dạng (Times New Roman, màu nền #A4C2F4/#C9DAF8, kích thước cột/hàng, đường viền theo file mẫu)!', 'success');
      return;
    }
  } catch (e) {
    console.warn('Fetch static template failed, falling back to dynamic generation:', e);
  }

  // Fallback direct navigation
  window.location.href = '/Template_DanhSachLop_ULIS.xlsx';
};

window.copyGoogleSheetTemplateHeader = () => {
  let tsv = 'ĐẠI HỌC QUỐC GIA HÀ NỘI\t\tDANH SÁCH LỚP ......\t\t\n';
  tsv += 'TRƯỜNG ĐẠI HỌC NGOẠI NGỮ\t\tHỌC KỲ ..... NĂM HỌC: ...... - .......\t\t\n';
  tsv += '\t\tLớp ………… Khoá ………… Khoa: …………\t\t\n';
  tsv += '\n'; // Row 4 để trống
  tsv += 'STT\tMSSV\tHỌ VÀ TÊN\tNGÀY SINH\tNƠI SINH\n';
  tsv += '1\t23040112\tNguyễn Thu Hà\t12/04/2005\tHà Nội\n';
  tsv += '2\t23040115\tLê Quang Minh\t18/02/2005\tHải Phòng\n';
  tsv += '3\t23040120\tTrần Bảo Ngọc\t29/07/2005\tNam Định\n';
  tsv += '4\t23040125\tPhạm Thị Mai Trang\t14/01/2005\tNghệ An\n';
  tsv += '5\t23040131\tĐỗ Hoàng Nam\t05/09/2005\tQuảng Ninh\n';
  for (let i = 6; i <= 30; i++) {
    tsv += `${i}\t\t\t\t\n`;
  }
  tsv += 'Danh sách này có ....... sinh viên\t\t\t\t';

  navigator.clipboard.writeText(tsv).then(() => {
    showToast('Đã sao chép toàn bộ bảng Google Sheet mẫu định dạng chuẩn ULIS! Bạn có thể dán (Ctrl+V) ngay vào Google Sheet hoặc Excel.', 'success');
  }).catch(() => {
    showToast('Vui lòng cấp quyền sao chép bộ nhớ tạm', 'info');
  });
};

window.openGoogleSheetTemplateModal = () => {
  const existing = document.getElementById('gsheet-template-modal');
  if (existing) existing.remove();

  let studentRowsHtml = '';
  const sampleStudents = [
    { stt: 1, mssv: '23040112', name: 'Nguyễn Thu Hà', dob: '12/04/2005', pob: 'Hà Nội' },
    { stt: 2, mssv: '23040115', name: 'Lê Quang Minh', dob: '18/02/2005', pob: 'Hải Phòng' },
    { stt: 3, mssv: '23040120', name: 'Trần Bảo Ngọc', dob: '29/07/2005', pob: 'Nam Định' },
    { stt: 4, mssv: '23040125', name: 'Phạm Thị Mai Trang', dob: '14/01/2005', pob: 'Nghệ An' },
    { stt: 5, mssv: '23040131', name: 'Đỗ Hoàng Nam', dob: '05/09/2005', pob: 'Quảng Ninh' }
  ];

  sampleStudents.forEach((s, idx) => {
    const rowNum = 6 + s.stt;
    studentRowsHtml += `
      <tr style="height: 30px;" class="hover:bg-blue-50/30">
        <td class="p-1.5 text-center font-mono-num text-slate-800 border border-black text-xs font-serif">${s.stt}</td>
        <td class="p-1.5 text-center font-mono-num text-slate-800 border border-black text-xs font-serif">${s.mssv}</td>
        <td class="p-1.5 text-left text-slate-900 border border-black text-xs font-serif">${s.name}</td>
        <td class="p-1.5 text-center font-mono-num text-slate-800 border border-black text-xs font-serif">${s.dob}</td>
        <td class="p-1.5 text-left text-slate-800 border border-black text-xs font-serif">${s.pob}</td>
      </tr>
    `;
  });

  for (let i = 6; i <= 30; i++) {
    const rowNum = 6 + i;
    studentRowsHtml += `
      <tr style="height: 30px;" class="hover:bg-slate-50">
        <td class="p-1.5 text-center font-mono-num text-slate-500 border border-black text-xs font-serif">${i}</td>
        <td class="p-1.5 text-center border border-black text-xs"></td>
        <td class="p-1.5 text-left border border-black text-xs"></td>
        <td class="p-1.5 text-center border border-black text-xs"></td>
        <td class="p-1.5 text-left border border-black text-xs"></td>
      </tr>
    `;
  }

  const modalHtml = `
    <div id="gsheet-template-modal" class="fixed inset-0 z-50 modal-backdrop flex items-center justify-center p-3 sm:p-5" onclick="if(event.target === this) closeGoogleSheetTemplateModal()">
      <div class="bg-white rounded-2xl shadow-2xl max-w-4xl w-full max-h-[92vh] flex flex-col border border-slate-200 overflow-hidden font-sans">
        <!-- Google Sheets Header Bar -->
        <div class="px-4 py-2.5 bg-white border-b border-slate-200 flex items-center justify-between gap-3 shrink-0">
          <div class="flex items-center gap-2.5">
            <svg class="w-7 h-7 shrink-0" viewBox="0 0 48 48">
              <path fill="#0F9D58" d="M29,4H11C9.3,4,8,5.3,8,7v34c0,1.7,1.3,3,3,3h26c1.7,0,3-1.3,3-3V15L29,4z"/>
              <path fill="#0B8043" d="M28,4v12h12L28,4z"/>
              <path fill="#FFFFFF" d="M14 20h20v3H14zm0 5h20v3H14zm0 5h20v3H14zm0 5h12v3H14z"/>
            </svg>
            <div>
              <div class="flex items-center gap-2">
                <span class="font-bold text-slate-900 text-sm">Template_DanhSachLop_ULIS</span>
                <span class="text-[11px] font-bold text-emerald-700 bg-emerald-50 px-2 py-0.5 rounded border border-emerald-200">
                  <i class="fa-solid fa-circle-check"></i> Chuẩn 100% định dạng file mẫu
                </span>
              </div>
              <div class="text-[11px] text-slate-500">Times New Roman · Nền #A4C2F4 & #C9DAF8 · Rows 1-37 · Cột A-E đúng chuẩn kích thước</div>
            </div>
          </div>
          <div class="flex items-center gap-2">
            <a href="/template-google-sheet.html" target="_blank" class="px-3 py-1.5 bg-emerald-600 hover:bg-emerald-700 text-white font-bold rounded-lg text-xs flex items-center gap-1.5 shadow-2xs transition-colors cursor-pointer" title="Mở trang Google Sheet đầy đủ trong tab mới">
              <i class="fa-solid fa-arrow-up-right-from-square"></i> Mở trong Tab mới
            </a>
            <button type="button" onclick="closeGoogleSheetTemplateModal()" class="w-8 h-8 rounded-lg flex items-center justify-center text-slate-400 hover:text-slate-700 hover:bg-slate-100 transition-colors cursor-pointer text-base">
              <i class="fa-solid fa-xmark"></i>
            </button>
          </div>
        </div>

        <!-- Toolbar -->
        <div class="px-4 py-2 bg-slate-50 border-b border-slate-200 flex flex-wrap items-center justify-between gap-2 shrink-0">
          <div class="flex items-center gap-2 text-xs">
            <span class="font-semibold text-slate-600">Thao tác:</span>
            <button type="button" onclick="downloadRosterTemplateExcel()" class="px-2.5 py-1 bg-emerald-600 hover:bg-emerald-700 text-white font-bold rounded text-xs flex items-center gap-1 cursor-pointer shadow-2xs">
              <i class="fa-solid fa-file-excel"></i> Tải file Excel (.xlsx) chuẩn
            </button>
            <button type="button" onclick="copyGoogleSheetTemplateHeader()" class="px-2.5 py-1 bg-white hover:bg-blue-50 text-blue-700 border border-blue-300 font-bold rounded text-xs flex items-center gap-1 cursor-pointer">
              <i class="fa-solid fa-copy"></i> Sao chép bảng
            </button>
          </div>
          <div class="text-[11px] text-slate-500 font-mono">
            Sheet: <strong>DanhSachLop</strong> | Font: <strong>Times New Roman</strong>
          </div>
        </div>

        <!-- Preview Spreadsheet Table -->
        <div class="p-4 overflow-y-auto flex-1 bg-slate-100">
          <div class="bg-white shadow-sm border border-slate-300 rounded overflow-hidden">
            <table class="w-full border-collapse text-left font-serif">
              <!-- Row 1: Height 27pt (36px). Merge A1:B1, C1:E1. Bg: #A4C2F4 -->
              <tr style="background-color: #A4C2F4; height: 36px;">
                <td colspan="2" class="p-2 border border-slate-300 text-center text-xs text-slate-900">
                  ĐẠI HỌC QUỐC GIA HÀ NỘI
                </td>
                <td colspan="3" class="p-2 border border-slate-300 font-bold text-center text-sm text-slate-900">
                  DANH SÁCH LỚP ......
                </td>
              </tr>
              <!-- Row 2: Height 27pt (36px). Merge A2:B2, C2:E2. Bg: #A4C2F4 -->
              <tr style="background-color: #A4C2F4; height: 36px;">
                <td colspan="2" class="p-1.5 border border-slate-300 font-bold text-center text-xs text-slate-900">
                  TRƯỜNG ĐẠI HỌC NGOẠI NGỮ
                </td>
                <td colspan="3" class="p-1.5 border border-slate-300 text-center text-xs text-slate-800">
                  HỌC KỲ ..... NĂM HỌC: ...... - .......
                </td>
              </tr>
              <!-- Row 3: Height 21pt. Merge C3:E3. Nền trắng -->
              <tr style="height: 28px;" class="bg-white">
                <td class="border-transparent"></td>
                <td class="border-transparent"></td>
                <td colspan="3" class="p-1.5 text-left font-bold text-xs text-slate-800 border-transparent">
                  Lớp ………… Khoá ………… Khoa: …………
                </td>
              </tr>
              <!-- Row 4: Height 14.25pt. Để trống - Không nền, không viền -->
              <tr style="height: 19px;" class="bg-white">
                <td colspan="5" class="border-transparent"></td>
              </tr>
              <!-- Rows 5–6: Tiêu đề bảng gộp dọc. Bg: #C9DAF8. All borders thin black -->
              <tr style="background-color: #C9DAF8; height: 32px;">
                <th class="p-2 border border-black font-bold text-center text-xs text-slate-900 w-12">STT</th>
                <th class="p-2 border border-black font-bold text-center text-xs text-slate-900 w-28">MSSV</th>
                <th class="p-2 border border-black font-bold text-center text-xs text-slate-900">HỌ VÀ TÊN</th>
                <th class="p-2 border border-black font-bold text-center text-xs text-slate-900 w-28">NGÀY SINH</th>
                <th class="p-2 border border-black font-bold text-center text-xs text-slate-900 w-32">NƠI SINH</th>
              </tr>
              <!-- Rows 7 to 36: Dữ liệu sinh viên (30 dòng) -->
              ${studentRowsHtml}
              <!-- Row 37: Dòng tổng kết. Gộp A37:C37. Không viền. In nghiêng -->
              <tr style="height: 22px;" class="bg-white">
                <td colspan="3" class="p-2 italic text-xs text-slate-700 border-transparent">
                  Danh sách này có ....... sinh viên
                </td>
                <td class="border-transparent"></td>
                <td class="border-transparent"></td>
              </tr>
            </table>
          </div>
        </div>

        <!-- Modal Footer -->
        <div class="px-4 py-2.5 bg-white border-t border-slate-200 flex justify-end gap-2 shrink-0">
          <button type="button" onclick="closeGoogleSheetTemplateModal()" class="px-3.5 py-1.5 text-slate-600 hover:bg-slate-100 rounded-lg font-semibold cursor-pointer text-xs">
            Đóng
          </button>
          <a href="/template-google-sheet.html" target="_blank" class="px-3.5 py-1.5 bg-white hover:bg-emerald-50 text-emerald-800 border border-emerald-300 font-bold rounded-lg text-xs flex items-center gap-1.5 shadow-2xs transition-colors cursor-pointer" title="Mở trang Google Sheet đầy đủ trong tab mới">
            <i class="fa-solid fa-arrow-up-right-from-square"></i> Mở Google Sheet mẫu
          </a>
          <button type="button" onclick="downloadRosterTemplateExcel()" class="px-4 py-1.5 bg-emerald-600 hover:bg-emerald-700 text-white font-bold rounded-lg shadow-sm transition-colors flex items-center gap-1.5 cursor-pointer text-xs">
            <i class="fa-solid fa-download"></i> Tải file Excel chuẩn (.xlsx)
          </button>
        </div>
      </div>
    </div>
  `;
  document.body.insertAdjacentHTML('beforeend', modalHtml);
};

window.closeGoogleSheetTemplateModal = () => {
  const modal = document.getElementById('gsheet-template-modal');
  if (modal) modal.remove();
};

window.switchImportTab = (tab) => {
  ['gsheet', 'file', 'paste'].forEach(t => {
    const el = document.getElementById(`import-tab-${t}`);
    const btn = document.getElementById(`tab-btn-${t}`);
    if (el && btn) {
      if (t === tab) {
        el.classList.remove('hidden');
        btn.className = 'px-3 py-2 font-bold border-b-2 border-blue-600 text-blue-700 flex items-center gap-1.5 transition-colors cursor-pointer text-xs';
      } else {
        el.classList.add('hidden');
        btn.className = 'px-3 py-2 font-bold border-b-2 border-transparent text-slate-500 hover:text-slate-800 flex items-center gap-1.5 transition-colors cursor-pointer text-xs';
      }
    }
  });
};

window.executeSmartImport = async () => {
  const classId = state.currentUser.role === 'admin' ? '23E12' : state.currentUser.classId;
  const isGSheet = !document.getElementById('import-tab-gsheet').classList.contains('hidden');
  const isFile = !document.getElementById('import-tab-file').classList.contains('hidden');
  const isPaste = !document.getElementById('import-tab-paste').classList.contains('hidden');
  const mode = document.querySelector('input[name="import-mode"]:checked')?.value || 'sync';
  const saveUrl = document.getElementById('save-gsheet-chk')?.checked;

  const btn = document.getElementById('do-import-btn');
  const origText = btn ? btn.innerHTML : '';
  if (btn) {
    btn.disabled = true;
    btn.innerHTML = '<i class="fa-solid fa-spinner fa-spin"></i> Đang xử lý...';
  }

  try {
    let rawRows = null;
    let sheetUrl = '';

    if (isGSheet) {
      const urlInput = document.getElementById('import-gsheet-url');
      sheetUrl = urlInput ? urlInput.value.trim() : '';
      if (!sheetUrl) {
        throw new Error('Vui lòng dán đường link Google Sheet của lớp!');
      }
      const csvText = await fetchGSheetCsv(sheetUrl);
      const parsedCsv = Papa.parse(csvText, { skipEmptyLines: true }).data;
      rawRows = parsedCsv;
    } else if (isFile) {
      const fileInput = document.getElementById('import-file-input');
      if (!fileInput.files || !fileInput.files[0]) {
        throw new Error('Vui lòng chọn file Excel hoặc CSV từ máy tính!');
      }
      const file = fileInput.files[0];
      const buffer = await file.arrayBuffer();
      const workbook = XLSX.read(new Uint8Array(buffer), { type: 'array' });
      const firstSheet = workbook.Sheets[workbook.SheetNames[0]];
      rawRows = XLSX.utils.sheet_to_json(firstSheet, { header: 1 });
    } else if (isPaste) {
      const pasteInput = document.getElementById('import-paste-input');
      const text = pasteInput ? pasteInput.value.trim() : '';
      if (!text) {
        throw new Error('Vui lòng dán dữ liệu bảng tính vào ô!');
      }
      const parsedCsv = Papa.parse(text, { skipEmptyLines: true }).data;
      rawRows = parsedCsv;
    }

    if (!rawRows || rawRows.length === 0) {
      throw new Error('Không đọc được dữ liệu bảng tính!');
    }

    const parsedData = smartDetectAndParseRoster(rawRows);
    if (!parsedData.parsedStudents || parsedData.parsedStudents.length === 0) {
      throw new Error('Không tìm thấy bản ghi sinh viên nào trong bảng tính!');
    }

    const modal = document.getElementById('import-modal');
    if (modal) modal.remove();

    if (mode === 'sync') {
      syncCustomFieldsFromSheet(classId, parsedData, saveUrl ? sheetUrl : null);
    } else {
      importFullRoster(classId, parsedData, saveUrl ? sheetUrl : null);
    }
  } catch (err) {
    showToast(err.message, 'crimson');
    if (btn) {
      btn.disabled = false;
      btn.innerHTML = origText;
    }
  }
};

// Modal: Export Blank Template for Google Sheet Collaboration
window.openExportGSheetModal = () => {
  const classId = state.currentUser.role === 'admin' ? '23E12' : state.currentUser.classId;
  const customCols = Storage.getCustomColumns(classId);
  const savedUrl = Storage.getGSheetUrl(classId);

  const modalHtml = `
    <div id="export-gsheet-modal" class="fixed inset-0 z-50 modal-backdrop flex items-center justify-center p-3 sm:p-4" onclick="if(event.target === this) document.getElementById('export-gsheet-modal').remove()">
      <div class="bg-white rounded-2xl shadow-2xl max-w-lg w-full max-h-[88vh] flex flex-col border border-slate-200 overflow-hidden">
        <!-- Header -->
        <div class="px-4 py-3 bg-[#003B71] text-white flex justify-between items-center shrink-0">
          <div class="flex items-center gap-2">
            <i class="fa-solid fa-share-nodes text-blue-200 text-sm"></i>
            <h3 class="font-bold text-xs sm:text-sm">Xuất Biểu Mẫu Google Sheet Cho Lớp Tự Điền</h3>
          </div>
          <button type="button" onclick="document.getElementById('export-gsheet-modal').remove()" title="Đóng và quay lại Danh sách lớp (Esc)" class="w-7 h-7 rounded-lg flex items-center justify-center text-blue-200 hover:text-white hover:bg-white/15 transition-colors cursor-pointer text-sm">
            <i class="fa-solid fa-xmark"></i>
          </button>
        </div>

        <!-- Scrollable Body -->
        <div class="p-4 sm:p-5 space-y-3.5 text-xs text-slate-700 overflow-y-auto">
          <div class="p-3 bg-blue-50 border border-blue-200 rounded-xl leading-relaxed">
            <div class="font-bold text-blue-950 mb-1 flex items-center gap-1.5 text-xs">
              <i class="fa-solid fa-circle-check text-blue-600"></i> Cơ chế tạo biểu mẫu khảo sát thông tin:
            </div>
            File bảng tính được tạo sẽ <strong>giữ nguyên các thông tin cá nhân đã có</strong> (STT, MSSV, Họ và tên, Ngày sinh, Nơi sinh) và <strong>để trống các cột trường thông tin vừa được tạo mới</strong> để các thành viên trong lớp tự điền thông tin của mình.
          </div>

          <div class="space-y-1.5">
            <div class="font-bold text-slate-800 text-xs">Các cột thông tin trong biểu mẫu:</div>
            <div class="grid grid-cols-1 sm:grid-cols-2 gap-2">
              <div class="p-2.5 bg-slate-50 border border-slate-200 rounded-lg">
                <span class="font-semibold text-slate-600 block mb-0.5 text-[11px]">Thông tin cá nhân (Cố định):</span>
                <span class="text-slate-900 font-medium text-xs">STT, MSSV, Họ và tên, Ngày sinh, Nơi sinh</span>
              </div>
              <div class="p-2.5 bg-blue-50/50 border border-blue-200 rounded-lg">
                <span class="font-semibold text-blue-800 block mb-0.5 text-[11px]">Cột trường thông tin chờ điền:</span>
                <span class="text-blue-900 font-bold text-xs">
                  ${customCols.length > 0 ? customCols.map(c => c.label).join(', ') : '<em>Chưa thêm cột tùy biến (bấm "Thêm trường thông tin" trước khi xuất)</em>'}
                </span>
              </div>
            </div>
          </div>

          <div class="p-3.5 bg-slate-50 border border-slate-200 rounded-xl space-y-2.5">
            <div class="font-bold text-slate-900 flex items-center gap-1.5 text-xs">
              <i class="fa-solid fa-list-ol text-blue-600"></i> 3 Bước chia sẻ và thu thập thông tin:
            </div>
            <ol class="space-y-2 list-decimal list-inside text-slate-600 leading-normal pl-0.5 text-[11px]">
              <li>
                <strong>Tải file Excel mẫu:</strong>
                <button type="button" onclick="downloadBlankGSheetTemplate()" class="ml-1.5 inline-flex items-center gap-1 px-2.5 py-1 bg-emerald-600 hover:bg-emerald-700 text-white font-bold rounded shadow-xs transition-colors cursor-pointer text-xs">
                  <i class="fa-solid fa-download"></i> Tải file (.xlsx)
                </button>
              </li>
              <li>
                <strong>Mở hoặc tải lên Google Sheet:</strong>
                <a href="/template-google-sheet.html" target="_blank" class="text-emerald-700 font-bold underline hover:text-emerald-900 inline-flex items-center gap-1">
                  Mở Google Sheet mẫu chuẩn <i class="fa-solid fa-arrow-up-right-from-square text-[9px]"></i>
                </a>
                > Bấm <em>Tệp > Mở > Tải lên</em> file vừa tải > <em>Chia sẻ</em> chọn <em>"Bất kỳ ai có liên kết - Người chỉnh sửa"</em> > Gửi link vào Zalo lớp.
              </li>
              <li>
                <strong>Lưu link để đồng bộ tự động:</strong> Dán link Google Sheet vừa tạo vào ô bên dưới để cập nhật nhanh 1 click!
              </li>
            </ol>
          </div>

          <div class="space-y-1.5 pt-1 border-t border-slate-100">
            <label class="block font-bold text-slate-800 text-xs">Liên kết Google Sheet của lớp:</label>
            <div class="flex gap-2">
              <input type="url" id="save-gsheet-input" value="${savedUrl || ''}" placeholder="https://docs.google.com/spreadsheets/d/.../edit" class="flex-1 px-3 py-1.5 text-xs border border-slate-300 rounded-lg focus:outline-none focus:border-blue-600 font-mono text-slate-800">
              <button type="button" onclick="saveClassGSheetLink()" class="px-3.5 py-1.5 bg-blue-600 hover:bg-blue-700 text-white font-bold rounded-lg shadow-sm transition-colors shrink-0 cursor-pointer text-xs">
                Lưu link
              </button>
            </div>
          </div>

          <div class="pt-3 flex justify-end gap-2 border-t border-slate-100 shrink-0">
            <button type="button" onclick="document.getElementById('export-gsheet-modal').remove()" class="px-3.5 py-1.5 text-slate-600 hover:bg-slate-100 rounded-lg font-semibold cursor-pointer text-xs">Đóng</button>
          </div>
        </div>
      </div>
    </div>
  `;
  document.body.insertAdjacentHTML('beforeend', modalHtml);
};

window.downloadBlankGSheetTemplate = () => {
  window.downloadRosterTemplateExcel();
};

window.saveClassGSheetLink = () => {
  const classId = state.currentUser.role === 'admin' ? '23E12' : state.currentUser.classId;
  const input = document.getElementById('save-gsheet-input');
  if (!input) return;
  const url = input.value.trim();
  Storage.setGSheetUrl(classId, url);
  showToast('Đã lưu link Google Sheet thành công!', 'success');
  renderApp();
};

window.quickSyncSavedGSheet = async () => {
  const classId = state.currentUser.role === 'admin' ? '23E12' : state.currentUser.classId;
  const savedUrl = Storage.getGSheetUrl(classId);
  if (!savedUrl) {
    showToast('Chưa có link Google Sheet nào được lưu cho lớp', 'info');
    openImportModal();
    return;
  }

  showToast('Đang kết nối và tải dữ liệu từ Google Sheet của lớp...', 'info');
  try {
    const csvText = await fetchGSheetCsv(savedUrl);
    const parsedCsv = Papa.parse(csvText, { skipEmptyLines: true }).data;
    const parsedData = smartDetectAndParseRoster(parsedCsv);
    syncCustomFieldsFromSheet(classId, parsedData, savedUrl);
  } catch (err) {
    showToast('Lỗi đồng bộ Google Sheet: ' + err.message, 'crimson');
  }
};

function openAddFacultyModal() {
  const modalHtml = `
    <div id="add-fac-modal" class="fixed inset-0 z-50 modal-backdrop flex items-center justify-center p-4">
      <div class="bg-white rounded-xl shadow-2xl max-w-lg w-full border border-slate-200 overflow-hidden">
        <div class="p-4 bg-[#003B71] text-white flex justify-between items-center">
          <h3 class="font-bold text-sm flex items-center gap-2">
            <i class="fa-solid fa-user-plus text-xs"></i>
            Thêm Liên Lạc Giảng Viên
          </h3>
          <button onclick="document.getElementById('add-fac-modal').remove()" class="text-blue-200 hover:text-white cursor-pointer">
            <i class="fa-solid fa-xmark"></i>
          </button>
        </div>
        <form id="new-fac-form" class="p-5 space-y-3.5 text-xs">
          <div>
            <label class="block font-bold text-slate-700 mb-1">
              Họ và tên giảng viên <span class="text-red-500">*</span>
            </label>
            <input type="text" id="fc-name" required placeholder="Ví dụ: Nguyễn Văn A" class="w-full px-3 py-2 border border-slate-300 rounded-lg focus:outline-none focus:border-blue-600 bg-slate-50 focus:bg-white transition-colors">
          </div>

          <div>
            <label class="block font-bold text-slate-700 mb-1">
              Học hàm/Học vị
            </label>
            <input type="text" id="fc-title" placeholder="Ví dụ: GS.TS, PGS.TS, TS, ThS... (để trống sẽ tự động dùng 'Giảng viên')" class="w-full px-3 py-2 border border-slate-300 rounded-lg focus:outline-none focus:border-blue-600 bg-slate-50 focus:bg-white transition-colors">
          </div>

          <div>
            <label class="block font-bold text-slate-700 mb-1">
              Khoa <span class="text-red-500">*</span>
            </label>
            <select id="fc-dept" required class="w-full px-3 py-2 border border-slate-300 rounded-lg focus:outline-none focus:border-blue-600 bg-slate-50 focus:bg-white transition-colors cursor-pointer">
              <option value="" disabled selected>-- Chọn Khoa trực thuộc --</option>
              <option value="Khoa Ngôn ngữ và Văn hóa Anh">Khoa Ngôn ngữ và Văn hóa Anh</option>
              <option value="Khoa Ngôn ngữ và Văn hóa Trung Quốc">Khoa Ngôn ngữ và Văn hóa Trung Quốc</option>
              <option value="Khoa Ngôn ngữ và Văn hóa Pháp">Khoa Ngôn ngữ và Văn hóa Pháp</option>
              <option value="Khoa Ngôn ngữ và Văn hóa Đức">Khoa Ngôn ngữ và Văn hóa Đức</option>
              <option value="Khoa Ngôn ngữ và Văn hóa Nga">Khoa Ngôn ngữ và Văn hóa Nga</option>
              <option value="Khoa Ngôn ngữ và Văn hóa Nhật Bản">Khoa Ngôn ngữ và Văn hóa Nhật Bản</option>
              <option value="Khoa Ngôn ngữ và Văn hóa Hàn Quốc">Khoa Ngôn ngữ và Văn hóa Hàn Quốc</option>
              <option value="Khoa Ngôn ngữ Việt Nam và Văn hóa Các nước Đông Nam Á">Khoa Ngôn ngữ Việt Nam và Văn hóa Các nước Đông Nam Á</option>
              <option value="Khoa Ngôn ngữ và Văn hóa Ả Rập">Khoa Ngôn ngữ và Văn hóa Ả Rập</option>
              <option value="Khoa Tâm lý - Giáo dục Khai phóng">Khoa Tâm lý - Giáo dục Khai phóng</option>
              <option value="Khoa Giáo dục Quốc tế">Khoa Giáo dục Quốc tế</option>
            </select>
          </div>

          <div>
            <label class="block font-bold text-slate-700 mb-1">
              Môn học phụ trách
            </label>
            <input type="text" id="fc-subj" placeholder="Ví dụ: Kỹ năng Nghe 3, Tiếng Anh chuyên ngành..." class="w-full px-3 py-2 border border-slate-300 rounded-lg focus:outline-none focus:border-blue-600 bg-slate-50 focus:bg-white transition-colors">
          </div>

          <div class="grid grid-cols-1 sm:grid-cols-2 gap-3">
            <div>
              <label class="block font-bold text-slate-700 mb-1">
                Số điện thoại (Zalo) <span class="text-red-500">*</span>
              </label>
              <input type="tel" id="fc-phone" required placeholder="0912xxxxxx" class="w-full px-3 py-2 border border-slate-300 rounded-lg focus:outline-none focus:border-blue-600 bg-slate-50 focus:bg-white transition-colors">
            </div>
            <div>
              <label class="block font-bold text-slate-700 mb-1">
                Email <span class="text-red-500">*</span>
              </label>
              <input type="email" id="fc-email" required placeholder="tengv@domain.com" class="w-full px-3 py-2 border border-slate-300 rounded-lg focus:outline-none focus:border-blue-600 bg-slate-50 focus:bg-white transition-colors">
            </div>
          </div>

          <div class="pt-3 flex justify-end gap-2 border-t border-slate-100">
            <button type="button" onclick="document.getElementById('add-fac-modal').remove()" class="px-3 py-2 text-slate-600 hover:bg-slate-100 rounded-lg font-semibold cursor-pointer">Hủy</button>
            <button type="submit" class="px-4 py-2 bg-blue-600 hover:bg-blue-700 text-white font-bold rounded-lg shadow-sm cursor-pointer">Lưu vào danh bạ</button>
          </div>
        </form>
      </div>
    </div>
  `;
  document.body.insertAdjacentHTML('beforeend', modalHtml);

  document.getElementById('new-fac-form').onsubmit = (e) => {
    e.preventDefault();
    const classId = state.currentUser.role === 'admin' ? '23E12' : state.currentUser.classId;
    const rawTitle = document.getElementById('fc-title').value.trim();
    const assignedTitle = rawTitle || 'Giảng viên';
    const rawSubj = document.getElementById('fc-subj').value.trim();
    const assignedSubj = rawSubj || 'Chưa cập nhật';

    const newFac = Storage.addCustomFaculty(classId, {
      name: document.getElementById('fc-name').value.trim(),
      title: assignedTitle,
      department: document.getElementById('fc-dept').value,
      subject: assignedSubj,
      phone: document.getElementById('fc-phone').value.trim(),
      email: document.getElementById('fc-email').value.trim(),
      note: 'Giảng viên lớp ' + classId
    });
    state.facultyUndoStack.push({
      type: 'ADD',
      facultyId: newFac.id,
      facultyName: newFac.name,
      description: `Hủy thêm giảng viên ${newFac.name}`
    });
    document.getElementById('add-fac-modal').remove();
    showToast(`Đã thêm liên lạc giảng viên <strong>${newFac.name}</strong> vào danh bạ!`, 'success', {
      label: 'Hoàn tác',
      onClick: () => window.undoLastFacultyAction()
    });
    renderApp();
  };
}

function openEditFacultyModal(facId) {
  const classId = state.currentUser.role === 'admin' ? '23E12' : state.currentUser.classId;
  const facultyList = Storage.getFaculty(classId);
  const fac = facultyList.find(f => f.id === facId);
  if (!fac) {
    showToast('Không tìm thấy thông tin giảng viên để chỉnh sửa', 'crimson');
    return;
  }

  const cleanVal = (val) => val ? String(val).replace(/"/g, '&quot;') : '';

  const modalHtml = `
    <div id="edit-fac-modal" class="fixed inset-0 z-50 modal-backdrop flex items-center justify-center p-4">
      <div class="bg-white rounded-xl shadow-2xl max-w-lg w-full border border-slate-200 overflow-hidden">
        <div class="p-4 bg-[#003B71] text-white flex justify-between items-center">
          <h3 class="font-bold text-sm flex items-center gap-2">
            <i class="fa-solid fa-pen-to-square text-xs"></i>
            Chỉnh Sửa Thông Tin Giảng Viên
          </h3>
          <button onclick="document.getElementById('edit-fac-modal').remove()" class="text-blue-200 hover:text-white cursor-pointer">
            <i class="fa-solid fa-xmark"></i>
          </button>
        </div>
        <form id="edit-fac-form" class="p-5 space-y-3.5 text-xs">
          <div>
            <label class="block font-bold text-slate-700 mb-1">
              Họ và tên giảng viên <span class="text-red-500">*</span>
            </label>
            <input type="text" id="fc-edit-name" required value="${cleanVal(fac.name)}" placeholder="Ví dụ: Nguyễn Văn A" class="w-full px-3 py-2 border border-slate-300 rounded-lg focus:outline-none focus:border-blue-600 bg-slate-50 focus:bg-white transition-colors">
          </div>

          <div>
            <label class="block font-bold text-slate-700 mb-1">
              Học hàm/Học vị
            </label>
            <input type="text" id="fc-edit-title" value="${cleanVal(fac.title === 'Giảng viên' ? '' : fac.title)}" placeholder="Ví dụ: GS.TS, PGS.TS, TS, ThS... (để trống sẽ tự động dùng 'Giảng viên')" class="w-full px-3 py-2 border border-slate-300 rounded-lg focus:outline-none focus:border-blue-600 bg-slate-50 focus:bg-white transition-colors">
          </div>

          <div>
            <label class="block font-bold text-slate-700 mb-1">
              Khoa <span class="text-red-500">*</span>
            </label>
            <select id="fc-edit-dept" required class="w-full px-3 py-2 border border-slate-300 rounded-lg focus:outline-none focus:border-blue-600 bg-slate-50 focus:bg-white transition-colors cursor-pointer">
              <option value="Khoa Ngôn ngữ và Văn hóa Anh" ${fac.department === 'Khoa Ngôn ngữ và Văn hóa Anh' ? 'selected' : ''}>Khoa Ngôn ngữ và Văn hóa Anh</option>
              <option value="Khoa Ngôn ngữ và Văn hóa Trung Quốc" ${fac.department === 'Khoa Ngôn ngữ và Văn hóa Trung Quốc' ? 'selected' : ''}>Khoa Ngôn ngữ và Văn hóa Trung Quốc</option>
              <option value="Khoa Ngôn ngữ và Văn hóa Pháp" ${fac.department === 'Khoa Ngôn ngữ và Văn hóa Pháp' ? 'selected' : ''}>Khoa Ngôn ngữ và Văn hóa Pháp</option>
              <option value="Khoa Ngôn ngữ và Văn hóa Đức" ${fac.department === 'Khoa Ngôn ngữ và Văn hóa Đức' ? 'selected' : ''}>Khoa Ngôn ngữ và Văn hóa Đức</option>
              <option value="Khoa Ngôn ngữ và Văn hóa Nga" ${fac.department === 'Khoa Ngôn ngữ và Văn hóa Nga' ? 'selected' : ''}>Khoa Ngôn ngữ và Văn hóa Nga</option>
              <option value="Khoa Ngôn ngữ và Văn hóa Nhật Bản" ${fac.department === 'Khoa Ngôn ngữ và Văn hóa Nhật Bản' ? 'selected' : ''}>Khoa Ngôn ngữ và Văn hóa Nhật Bản</option>
              <option value="Khoa Ngôn ngữ và Văn hóa Hàn Quốc" ${fac.department === 'Khoa Ngôn ngữ và Văn hóa Hàn Quốc' ? 'selected' : ''}>Khoa Ngôn ngữ và Văn hóa Hàn Quốc</option>
              <option value="Khoa Ngôn ngữ Việt Nam và Văn hóa Các nước Đông Nam Á" ${fac.department === 'Khoa Ngôn ngữ Việt Nam và Văn hóa Các nước Đông Nam Á' ? 'selected' : ''}>Khoa Ngôn ngữ Việt Nam và Văn hóa Các nước Đông Nam Á</option>
              <option value="Khoa Ngôn ngữ và Văn hóa Ả Rập" ${fac.department === 'Khoa Ngôn ngữ và Văn hóa Ả Rập' ? 'selected' : ''}>Khoa Ngôn ngữ và Văn hóa Ả Rập</option>
              <option value="Khoa Tâm lý - Giáo dục Khai phóng" ${fac.department === 'Khoa Tâm lý - Giáo dục Khai phóng' ? 'selected' : ''}>Khoa Tâm lý - Giáo dục Khai phóng</option>
              <option value="Khoa Giáo dục Quốc tế" ${fac.department === 'Khoa Giáo dục Quốc tế' ? 'selected' : ''}>Khoa Giáo dục Quốc tế</option>
            </select>
          </div>

          <div>
            <label class="block font-bold text-slate-700 mb-1">
              Môn học phụ trách
            </label>
            <input type="text" id="fc-edit-subj" value="${cleanVal(fac.subject === 'Chưa cập nhật' ? '' : fac.subject)}" placeholder="Ví dụ: Kỹ năng Nghe 3, Tiếng Anh chuyên ngành..." class="w-full px-3 py-2 border border-slate-300 rounded-lg focus:outline-none focus:border-blue-600 bg-slate-50 focus:bg-white transition-colors">
          </div>

          <div class="grid grid-cols-1 sm:grid-cols-2 gap-3">
            <div>
              <label class="block font-bold text-slate-700 mb-1">
                Số điện thoại (Zalo) <span class="text-red-500">*</span>
              </label>
              <input type="tel" id="fc-edit-phone" required value="${cleanVal(fac.phone)}" placeholder="0912xxxxxx" class="w-full px-3 py-2 border border-slate-300 rounded-lg focus:outline-none focus:border-blue-600 bg-slate-50 focus:bg-white transition-colors">
            </div>
            <div>
              <label class="block font-bold text-slate-700 mb-1">
                Email <span class="text-red-500">*</span>
              </label>
              <input type="email" id="fc-edit-email" required value="${cleanVal(fac.email)}" placeholder="tengv@domain.com" class="w-full px-3 py-2 border border-slate-300 rounded-lg focus:outline-none focus:border-blue-600 bg-slate-50 focus:bg-white transition-colors">
            </div>
          </div>

          <div class="pt-3 flex justify-end gap-2 border-t border-slate-100">
            <button type="button" onclick="document.getElementById('edit-fac-modal').remove()" class="px-3 py-2 text-slate-600 hover:bg-slate-100 rounded-lg font-semibold cursor-pointer">Hủy</button>
            <button type="submit" class="px-4 py-2 bg-blue-600 hover:bg-blue-700 text-white font-bold rounded-lg shadow-sm cursor-pointer">Lưu thay đổi</button>
          </div>
        </form>
      </div>
    </div>
  `;
  document.body.insertAdjacentHTML('beforeend', modalHtml);

  document.getElementById('edit-fac-form').onsubmit = (e) => {
    e.preventDefault();
    const rawTitle = document.getElementById('fc-edit-title').value.trim();
    const assignedTitle = rawTitle || 'Giảng viên';
    const rawSubj = document.getElementById('fc-edit-subj').value.trim();
    const assignedSubj = rawSubj || 'Chưa cập nhật';
    const newName = document.getElementById('fc-edit-name').value.trim();

    state.facultyUndoStack.push({
      type: 'EDIT',
      facultyId: facId,
      previousData: {
        name: fac.name,
        title: fac.title,
        department: fac.department,
        subject: fac.subject,
        phone: fac.phone,
        email: fac.email,
        note: fac.note
      },
      description: `Khôi phục thông tin cũ của ${fac.name}`
    });

    Storage.updateFaculty(classId, facId, {
      name: newName,
      title: assignedTitle,
      department: document.getElementById('fc-edit-dept').value,
      subject: assignedSubj,
      phone: document.getElementById('fc-edit-phone').value.trim(),
      email: document.getElementById('fc-edit-email').value.trim()
    });
    document.getElementById('edit-fac-modal').remove();
    showToast(`Đã cập nhật thông tin giảng viên <strong>${newName}</strong> thành công!`, 'success', {
      label: 'Hoàn tác',
      onClick: () => window.undoLastFacultyAction()
    });
    renderApp();
  };
}
window.openEditFacultyModal = openEditFacultyModal;


function saveCongressData() {
  const classId = state.currentUser.role === 'admin' ? '23E12' : state.currentUser.classId;
  const data = {
    branchName: document.getElementById('cg-branch').value.trim(),
    associationName: document.getElementById('cg-assoc').value.trim(),
    tenure: document.getElementById('cg-tenure').value.trim(),
    dateTime: document.getElementById('cg-time').value.trim(),
    location: document.getElementById('cg-location').value.trim(),
    totalDelegates: Number(document.getElementById('cg-total-del').value) || 35,
    presentDelegates: Number(document.getElementById('cg-present-del').value) || 35,
    seatsToElect: Number(document.getElementById('cg-seats').value) || 3,
    presidium: document.getElementById('cg-presidium').value.trim(),
    secretariat: document.getElementById('cg-secretariat').value.trim(),
    voteCountingCommittee: document.getElementById('cg-vote-comm').value.trim(),
    candidates: document.getElementById('cg-candidates').value.trim()
  };
  Storage.saveCongress(classId, data);
  showToast('Đã lưu và đồng bộ dữ liệu vào 6 văn bản Đại hội!', 'success');
  renderApp();
}

// -------------------------------------------------------------
// EXPORT ENGINES: EXCEL (SheetJS) & PDF (html2pdf)
// -------------------------------------------------------------
// Helper to convert 1-based column index to Excel column letter (1 -> A, 5 -> E, 6 -> F, 27 -> AA, etc.)
function getExcelColLetter(colIndex) {
  let temp, letter = '';
  while (colIndex > 0) {
    temp = (colIndex - 1) % 26;
    letter = String.fromCharCode(65 + temp) + letter;
    colIndex = Math.floor((colIndex - temp - 1) / 26);
  }
  return letter;
}

async function exportRosterToExcel() {
  const classId = state.currentUser.role === 'admin' ? '23E12' : state.currentUser.classId;
  const students = Storage.getStudents(classId);
  const customCols = Storage.getCustomColumns(classId);

  // If ExcelJS is available, use it for 100% pixel-perfect styling (Times New Roman, colors, borders, row heights, column widths)
  const ExcelLib = window.ExcelJS || (typeof ExcelJS !== 'undefined' ? ExcelJS : null);

  if (ExcelLib) {
    try {
      const workbook = new ExcelLib.Workbook();
      workbook.creator = 'ULIS - VNU';
      workbook.lastModifiedBy = 'ULIS Class Monitor Hub';
      workbook.created = new Date();
      workbook.modified = new Date();

      const worksheet = workbook.addWorksheet('DanhSachLop', {
        views: [{ showGridLines: true }]
      });

      const totalCols = 5 + customCols.length;
      const lastColLetter = getExcelColLetter(totalCols);

      // 1. Column Widths (A: 5.67, B: 24.33, C: 36.33, D: 22.89, E: 23.22, custom cols proportional)
      const colWidths = [
        { key: 'colA', width: 5.67 },
        { key: 'colB', width: 24.33 },
        { key: 'colC', width: 36.33 },
        { key: 'colD', width: 22.89 },
        { key: 'colE', width: 23.22 }
      ];
      customCols.forEach((c, idx) => {
        colWidths.push({
          key: 'colCustom_' + idx,
          width: Math.max(22, Math.min(36, (c.label || '').length * 1.8 + 6))
        });
      });
      worksheet.columns = colWidths;

      // Styling helpers
      const thinBorder = {
        top: { style: 'thin', color: { argb: 'FF000000' } },
        left: { style: 'thin', color: { argb: 'FF000000' } },
        bottom: { style: 'thin', color: { argb: 'FF000000' } },
        right: { style: 'thin', color: { argb: 'FF000000' } }
      };
      const bgHeaderBlue = { type: 'pattern', pattern: 'solid', fgColor: { argb: 'FFA4C2F4' } };
      const bgTableColHeader = { type: 'pattern', pattern: 'solid', fgColor: { argb: 'FFC9DAF8' } };
      const bgWhite = { type: 'pattern', pattern: 'solid', fgColor: { argb: 'FFFFFFFF' } };

      // ROW 1: Height 27pt
      worksheet.getRow(1).height = 27;
      worksheet.mergeCells('A1:B1');
      worksheet.mergeCells(`C1:${lastColLetter}1`);
      const cellA1 = worksheet.getCell('A1');
      cellA1.value = 'ĐẠI HỌC QUỐC GIA HÀ NỘI';
      cellA1.font = { name: 'Times New Roman', size: 11, bold: false, color: { argb: 'FF000000' } };
      cellA1.alignment = { vertical: 'middle', horizontal: 'center', wrapText: true };
      cellA1.fill = bgHeaderBlue;
      worksheet.getCell('B1').fill = bgHeaderBlue;

      const cellC1 = worksheet.getCell('C1');
      cellC1.value = `DANH SÁCH LỚP ${classId}`;
      cellC1.font = { name: 'Times New Roman', size: 14, bold: true, color: { argb: 'FF000000' } };
      cellC1.alignment = { vertical: 'middle', horizontal: 'center', wrapText: true };
      cellC1.fill = bgHeaderBlue;
      for (let c = 4; c <= totalCols; c++) {
        worksheet.getCell(getExcelColLetter(c) + '1').fill = bgHeaderBlue;
      }

      // ROW 2: Height 27pt
      worksheet.getRow(2).height = 27;
      worksheet.mergeCells('A2:B2');
      worksheet.mergeCells(`C2:${lastColLetter}2`);
      const cellA2 = worksheet.getCell('A2');
      cellA2.value = 'TRƯỜNG ĐẠI HỌC NGOẠI NGỮ';
      cellA2.font = { name: 'Times New Roman', size: 11, bold: true, color: { argb: 'FF000000' } };
      cellA2.alignment = { vertical: 'middle', horizontal: 'center', wrapText: true };
      cellA2.fill = bgHeaderBlue;
      worksheet.getCell('B2').fill = bgHeaderBlue;

      const cellC2 = worksheet.getCell('C2');
      cellC2.value = 'HỌC KỲ I NĂM HỌC: 2026 - 2027';
      cellC2.font = { name: 'Times New Roman', size: 14, bold: false, color: { argb: 'FF000000' } };
      cellC2.alignment = { vertical: 'middle', horizontal: 'center', wrapText: true };
      cellC2.fill = bgHeaderBlue;
      for (let c = 4; c <= totalCols; c++) {
        worksheet.getCell(getExcelColLetter(c) + '2').fill = bgHeaderBlue;
      }

      // ROW 3: Height 21pt
      worksheet.getRow(3).height = 21;
      worksheet.mergeCells(`C3:${lastColLetter}3`);
      const cellC3 = worksheet.getCell('C3');
      cellC3.value = `Lớp: ${classId}    Khoá: QH.2023    Khoa: Sư phạm tiếng Anh`;
      cellC3.font = { name: 'Times New Roman', size: 11, bold: true, color: { argb: 'FF000000' } };
      cellC3.alignment = { vertical: 'middle', horizontal: 'left', wrapText: true };

      // ROW 4: Height 14.25pt (blank separation row, no borders, no fill)
      worksheet.getRow(4).height = 14.25;

      // ROWS 5–6: Column Headers (Height 21pt each, merged vertically)
      worksheet.getRow(5).height = 21;
      worksheet.getRow(6).height = 21;

      const colHeaders = [
        { letter: 'A', text: 'STT' },
        { letter: 'B', text: 'MSSV' },
        { letter: 'C', text: 'HỌ VÀ TÊN' },
        { letter: 'D', text: 'NGÀY SINH' },
        { letter: 'E', text: 'NƠI SINH' }
      ];
      customCols.forEach((c, idx) => {
        colHeaders.push({
          letter: getExcelColLetter(6 + idx),
          text: (c.label || '').toUpperCase()
        });
      });

      colHeaders.forEach(h => {
        worksheet.mergeCells(`${h.letter}5:${h.letter}6`);
        const cellTop = worksheet.getCell(`${h.letter}5`);
        cellTop.value = h.text;
        cellTop.font = { name: 'Times New Roman', size: 12, bold: true, color: { argb: 'FF000000' } };
        cellTop.alignment = { vertical: 'middle', horizontal: 'center', wrapText: true };
        cellTop.fill = bgTableColHeader;
        cellTop.border = thinBorder;

        const cellBottom = worksheet.getCell(`${h.letter}6`);
        cellBottom.fill = bgTableColHeader;
        cellBottom.border = thinBorder;
      });

      // ROWS 7+: Student Records (Height 24pt)
      students.forEach((s, idx) => {
        const rowIdx = 7 + idx;
        worksheet.getRow(rowIdx).height = 24;

        // A: STT
        const cA = worksheet.getCell(`A${rowIdx}`);
        cA.value = s.order || (idx + 1);
        cA.font = { name: 'Times New Roman', size: 12, bold: false, color: { argb: 'FF000000' } };
        cA.alignment = { vertical: 'middle', horizontal: 'center', wrapText: true };
        cA.fill = bgWhite;
        cA.border = thinBorder;

        // B: MSSV (explicit string)
        const cB = worksheet.getCell(`B${rowIdx}`);
        cB.value = String(s.studentId || '');
        cB.numFmt = '@';
        cB.font = { name: 'Times New Roman', size: 12, bold: false, color: { argb: 'FF000000' } };
        cB.alignment = { vertical: 'middle', horizontal: 'center', wrapText: true };
        cB.fill = bgWhite;
        cB.border = thinBorder;

        // C: Họ và tên
        const cC = worksheet.getCell(`C${rowIdx}`);
        cC.value = s.fullName || '';
        cC.font = { name: 'Times New Roman', size: 12, bold: false, color: { argb: 'FF000000' } };
        cC.alignment = { vertical: 'middle', horizontal: 'left', wrapText: true };
        cC.fill = bgWhite;
        cC.border = thinBorder;

        // D: Ngày sinh
        const cD = worksheet.getCell(`D${rowIdx}`);
        cD.value = s.dob || '';
        cD.numFmt = '@';
        cD.font = { name: 'Times New Roman', size: 12, bold: false, color: { argb: 'FF000000' } };
        cD.alignment = { vertical: 'middle', horizontal: 'center', wrapText: true };
        cD.fill = bgWhite;
        cD.border = thinBorder;

        // E: Nơi sinh
        const cE = worksheet.getCell(`E${rowIdx}`);
        cE.value = s.pob || '';
        cE.font = { name: 'Times New Roman', size: 12, bold: false, color: { argb: 'FF000000' } };
        cE.alignment = { vertical: 'middle', horizontal: 'left', wrapText: true };
        cE.fill = bgWhite;
        cE.border = thinBorder;

        // Custom columns (Col F, G, ...)
        customCols.forEach((c, cIdx) => {
          const colLetter = getExcelColLetter(6 + cIdx);
          const cellCust = worksheet.getCell(`${colLetter}${rowIdx}`);
          const val = s.customFields ? s.customFields[c.key] : '';

          if (c.type === 'checkbox') {
            const isChecked = val === true || val === 'true' || val === 1 || val === '1' || val === '☑' || val === 'Đã hoàn thành';
            cellCust.value = isChecked ? '☑' : '☐';
            cellCust.font = {
              name: 'Segoe UI Symbol',
              size: 13,
              bold: isChecked,
              color: { argb: isChecked ? 'FF000000' : 'FF64748B' }
            };
            cellCust.alignment = { vertical: 'middle', horizontal: 'center' };
            cellCust.dataValidation = {
              type: 'list',
              allowBlank: false,
              formulae: ['"☑, ☐"'],
              showInputMessage: true,
              promptTitle: 'Hộp kiểm',
              prompt: 'Chọn ☑ để tick hoặc ☐ để bỏ tick',
              showErrorMessage: true,
              errorTitle: 'Giá trị không hợp lệ',
              error: 'Vui lòng chọn ☑ (Đã tick) hoặc ☐ (Bỏ tick)'
            };
          } else {
            cellCust.value = (val !== undefined && val !== null) ? String(val) : '';
            cellCust.font = { name: 'Times New Roman', size: 12, bold: false, color: { argb: 'FF000000' } };
            cellCust.alignment = { vertical: 'middle', horizontal: 'left', wrapText: true };
          }

          cellCust.fill = bgWhite;
          cellCust.border = thinBorder;
        });
      });

      // SUMMARY ROW: Immediately after last student (Height 15.75pt)
      const summaryRowIdx = 7 + students.length;
      worksheet.getRow(summaryRowIdx).height = 15.75;
      worksheet.mergeCells(`A${summaryRowIdx}:C${summaryRowIdx}`);

      const cellSumm = worksheet.getCell(`A${summaryRowIdx}`);
      cellSumm.value = `Danh sách này có ${students.length} sinh viên`;
      cellSumm.font = { name: 'Times New Roman', size: 12, italic: true, bold: false, color: { argb: 'FF000000' } };
      cellSumm.alignment = { vertical: 'middle', horizontal: 'left', wrapText: true };
      cellSumm.fill = bgWhite;

      // Blank out remaining cells in summary row without borders
      for (let c = 4; c <= totalCols; c++) {
        const cEmpty = worksheet.getCell(getExcelColLetter(c) + summaryRowIdx);
        cEmpty.value = '';
      }

      const buffer = await workbook.xlsx.writeBuffer();
      const blob = new Blob([buffer], { type: 'application/vnd.openxmlformats-officedocument.spreadsheetml.sheet' });
      const filename = `DanhSachSinhVien_${classId}_ULIS.xlsx`;

      if (typeof window.saveAs === 'function') {
        window.saveAs(blob, filename);
      } else {
        const url = window.URL.createObjectURL(blob);
        const a = document.createElement('a');
        a.href = url;
        a.download = filename;
        document.body.appendChild(a);
        a.click();
        a.remove();
        window.URL.revokeObjectURL(url);
      }

      showToast('Đã xuất file Excel thành công!', 'success');
      return;
    } catch (err) {
      console.warn('ExcelJS generation encountered an error, falling back to SheetJS:', err);
    }
  }

  // Fallback to SheetJS
  const aoa = [
    ['ĐẠI HỌC QUỐC GIA HÀ NỘI', '', `DANH SÁCH LỚP ${classId}`],
    ['TRƯỜNG ĐẠI HỌC NGOẠI NGỮ', '', 'HỌC KỲ I NĂM HỌC: 2026 - 2027'],
    ['', '', `Lớp: ${classId}    Khoá: QH.2023    Khoa: Sư phạm tiếng Anh`],
    ['', '', '', '', ''],
    ['STT', 'MSSV', 'HỌ VÀ TÊN', 'NGÀY SINH', 'NƠI SINH', ...customCols.map(c => (c.label || '').toUpperCase())],
    ['', '', '', '', '', ...customCols.map(() => '')]
  ];

  students.forEach((s, idx) => {
    const row = [s.order || (idx + 1), String(s.studentId || ''), s.fullName || '', s.dob || '', s.pob || ''];
    customCols.forEach(c => {
      const val = s.customFields ? s.customFields[c.key] : '';
      if (c.type === 'checkbox') {
        const isChecked = val === true || val === 'true' || val === 1 || val === '1' || val === '☑' || val === 'Đã hoàn thành';
        row.push(isChecked ? '☑' : '☐');
      } else {
        row.push(val !== undefined && val !== null ? String(val) : '');
      }
    });
    aoa.push(row);
  });

  aoa.push([`Danh sách này có ${students.length} sinh viên`, '', '']);

  const ws = XLSX.utils.aoa_to_sheet(aoa);
  const totalCols = 5 + customCols.length;
  ws['!merges'] = [
    { s: { r: 0, c: 0 }, e: { r: 0, c: 1 } },
    { s: { r: 0, c: 2 }, e: { r: 0, c: totalCols - 1 } },
    { s: { r: 1, c: 0 }, e: { r: 1, c: 1 } },
    { s: { r: 1, c: 2 }, e: { r: 1, c: totalCols - 1 } },
    { s: { r: 2, c: 2 }, e: { r: 2, c: totalCols - 1 } },
    { s: { r: 4, c: 0 }, e: { r: 5, c: 0 } },
    { s: { r: 4, c: 1 }, e: { r: 5, c: 1 } },
    { s: { r: 4, c: 2 }, e: { r: 5, c: 2 } },
    { s: { r: 4, c: 3 }, e: { r: 5, c: 3 } },
    { s: { r: 4, c: 4 }, e: { r: 5, c: 4 } }
  ];
  customCols.forEach((c, idx) => {
    ws['!merges'].push({ s: { r: 4, c: 5 + idx }, e: { r: 5, c: 5 + idx } });
  });
  ws['!merges'].push({ s: { r: aoa.length - 1, c: 0 }, e: { r: aoa.length - 1, c: 2 } });

  const wb = XLSX.utils.book_new();
  XLSX.utils.book_append_sheet(wb, ws, 'DanhSachLop');
  XLSX.writeFile(wb, `DanhSachSinhVien_${classId}_ULIS.xlsx`);
  showToast('Đã xuất file Excel thành công!', 'success');
}

function buildAttendanceSheetAoa(attendance, students, classId) {
  const totalWeeks = attendance.totalWeeks || 15;
  const titleRow = [`BẢNG THEO DÕI CHUYÊN CẦN - MÔN: ${attendance.courseName || 'Chưa đặt tên'} (Lớp ${classId})`];
  const header = ['STT', 'Họ và tên', 'MSSV'];
  for (let i = 1; i <= totalWeeks; i++) header.push(`Tuần ${i}`);
  header.push('Tổng vắng', 'Tỷ lệ %', 'Nguy cơ cấm thi');

  const dataRows = students.map((st, idx) => {
    const rec = (attendance.records && attendance.records[st.studentId]) || Array(totalWeeks).fill('P');
    const unexcused = rec.filter(x => x === 'U').length;
    const excused = rec.filter(x => x === 'A').length;
    const lates = rec.filter(x => x === 'L').length;
    const totalAbsent = unexcused + excused + (lates * 0.5);
    const pct = Math.round((totalAbsent / totalWeeks) * 100);
    const isDanger = pct >= (attendance.absenceThresholdPct || 20);

    return [idx + 1, st.fullName, st.studentId, ...rec, totalAbsent, `${pct}%`, isDanger ? 'NGUY CƠ CẤM THI' : 'Đủ điều kiện'];
  });

  const ws = XLSX.utils.aoa_to_sheet([titleRow, header, ...dataRows]);
  ws['!merges'] = [{ s: { r: 0, c: 0 }, e: { r: 0, c: header.length - 1 } }];
  return ws;
}

function sanitizeExcelName(str, fallback = 'MonHoc') {
  const clean = String(str || fallback)
    .replace(/[\\/?*[\]:]/g, ' ')
    .replace(/\s+/g, ' ')
    .trim();
  return clean || fallback;
}

function sanitizeFileSlug(str, fallback = 'MonHoc') {
  return String(str || fallback)
    .normalize('NFD')
    .replace(/[\u0300-\u036f]/g, '')
    .replace(/đ/g, 'd')
    .replace(/Đ/g, 'D')
    .replace(/[^a-zA-Z0-9]+/g, '_')
    .replace(/^_+|_+$/g, '') || fallback;
}

function exportAttendanceToExcel() {
  const classId = state.currentUser.role === 'admin' ? '23E12' : state.currentUser.classId;
  const attendance = Storage.getAttendance(classId);
  const students = Storage.getStudents(classId);

  const ws = buildAttendanceSheetAoa(attendance, students, classId);
  const wb = XLSX.utils.book_new();
  const sheetName = sanitizeExcelName(attendance.courseName, 'ChuyenCan').slice(0, 31);
  XLSX.utils.book_append_sheet(wb, ws, sheetName);
  const fileSlug = sanitizeFileSlug(attendance.courseName, 'ChuyenCan');
  XLSX.writeFile(wb, `BangChuyenCan_${fileSlug}_${classId}.xlsx`);
  showToast(`Đã xuất bảng chuyên cần môn "${attendance.courseName}" ra file Excel (.xlsx)!`, 'success');
}

function exportAllAttendanceToExcel() {
  const classId = state.currentUser.role === 'admin' ? '23E12' : state.currentUser.classId;
  const store = Storage.getAttendanceStore(classId);
  const students = Storage.getStudents(classId);

  const wb = XLSX.utils.book_new();
  const usedNames = new Set();

  store.courses.forEach((course, idx) => {
    const ws = buildAttendanceSheetAoa(course, students, classId);
    let baseName = sanitizeExcelName(course.courseName, `Mon_${idx + 1}`).slice(0, 27);
    let sheetName = baseName;
    let suffix = 2;
    while (usedNames.has(sheetName.toLowerCase())) {
      sheetName = `${baseName.slice(0, 27)}_${suffix++}`;
    }
    usedNames.add(sheetName.toLowerCase());
    XLSX.utils.book_append_sheet(wb, ws, sheetName);
  });

  XLSX.writeFile(wb, `BangChuyenCan_TatCaMon_${classId}.xlsx`);
  showToast(`Đã xuất file Excel gồm ${store.courses.length} sheet cho tất cả các môn học!`, 'success');
}

function exportDrlSummaryToExcel() {
  const classId = state.currentUser.role === 'admin' ? '23E12' : state.currentUser.classId;
  const drlList = Storage.getDrl(classId);

  const header = ['STT', 'Mã sinh viên', 'Họ và tên', 'Ngày sinh', 'Lớp', 'Mục 1 (20đ)', 'Mục 2 (25đ)', 'Mục 3 (20đ)', 'Mục 4 (25đ)', 'Mục 5 (10đ)', 'Tổng điểm', 'Xếp loại'];
  
  const dataRows = drlList.map((st, idx) => {
    const totals = Storage.calculateDrlTotals(st.monitorDetails || {});
    const tc1 = totals.tc1;
    const tc2 = totals.tc2;
    const tc3 = totals.tc3;
    const tc4 = totals.tc4;
    const tc5 = totals.tc5;
    const total = totals.total;

    let grade = 'Yếu';
    if (total >= 90) grade = 'Xuất sắc';
    else if (total >= 80) grade = 'Tốt';
    else if (total >= 65) grade = 'Khá';
    else if (total >= 50) grade = 'Trung bình';

    return [idx + 1, st.studentId, st.name, st.dob, st.classId || classId, tc1, tc2, tc3, tc4, tc5, total, grade];
  });

  const ws = XLSX.utils.aoa_to_sheet([header, ...dataRows]);
  const wb = XLSX.utils.book_new();
  XLSX.utils.book_append_sheet(wb, ws, 'TongHop_DRL');
  XLSX.writeFile(wb, `BangTongHop_DRL_${classId}_ULIS.xlsx`);
  showToast('Đã xuất bảng tổng hợp ĐRL ra file Excel theo mẫu CTSV ULIS', 'success');
}

function exportCongressBundle() {
  const element = document.getElementById('congress-doc-paper');
  if (!element) return;
  showToast('Đang tạo file PDF văn bản Đại hội Chi hội...', 'info');

  const opt = {
    margin: [10, 10, 10, 10],
    filename: `HoSo_DaiHoiChiHoi_${state.currentUser.classId || '23E12'}.pdf`,
    image: { type: 'jpeg', quality: 0.98 },
    html2canvas: { scale: 2, useCORS: true },
    jsPDF: { unit: 'mm', format: 'a4', orientation: 'portrait' }
  };

  html2pdf().set(opt).from(element).save().then(() => {
    showToast('Đã tải hồ sơ Đại hội Chi hội thành công!', 'success');
  });
}

// Global keyboard shortcuts (Ctrl+Z for Undo, Escape for closing modals)
window.addEventListener('keydown', (e) => {
  if (e.key === 'Escape') {
    const importModal = document.getElementById('import-modal');
    if (importModal) {
      importModal.remove();
      return;
    }
    const exportModal = document.getElementById('export-gsheet-modal');
    if (exportModal) {
      exportModal.remove();
      return;
    }
    const addColModal = document.getElementById('add-col-modal');
    if (addColModal) {
      addColModal.remove();
      return;
    }
    const addCourseModal = document.getElementById('add-course-modal');
    if (addCourseModal) {
      addCourseModal.remove();
      return;
    }
    const renameCourseModal = document.getElementById('rename-course-modal');
    if (renameCourseModal) {
      renameCourseModal.remove();
      return;
    }
  }

  if ((e.ctrlKey || e.metaKey) && e.key.toLowerCase() === 'z' && !e.shiftKey) {
    const activeEl = document.activeElement;
    const isInput = activeEl && (activeEl.tagName === 'INPUT' || activeEl.tagName === 'TEXTAREA' || activeEl.isContentEditable);
    if (!isInput) {
      if (state.currentView === 'roster' && state.rosterUndoStack && state.rosterUndoStack.length > 0) {
        e.preventDefault();
        window.undoLastRosterAction();
      } else if (state.currentView === 'faculty' && state.facultyUndoStack && state.facultyUndoStack.length > 0) {
        e.preventDefault();
        window.undoLastFacultyAction();
      }
    }
  }
});

// Start application when DOM is ready
document.addEventListener('DOMContentLoaded', initApp);
