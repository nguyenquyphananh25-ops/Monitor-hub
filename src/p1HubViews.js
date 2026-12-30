/**
 * ULIS Class Monitor Hub - V2.0 Priority P1:
 *  - ULIS Connection (Quick Links, Announcement Hub, Support Directory, Support Request workflow)
 *  - Leadership Development (6 interactive Toolkit tools + 5-stage Learning Path)
 * Strict Zero-Yellow Rule: Navy (#003B71), Royal Blue, Sky, Indigo, Emerald, Crimson, Slate.
 * FontAwesome 6 Free icons only.
 */

import {
  ULIS_QUICK_LINKS,
  ULIS_ANNOUNCEMENT_CATEGORIES,
  ULIS_ANNOUNCEMENT_HUB,
  ULIS_SUPPORT_DIRECTORY,
  SUPPORT_REQUEST_CATEGORIES,
  SUPPORT_REQUEST_STATUSES,
  SUPPORT_STATUS_MAP,
  COMMUNICATION_TEMPLATES,
  LEADERSHIP_LEARNING_PATH
} from './p1Data.js';
import { escHtml } from './p0Views.js';
import { offsetDateISO } from './p0Data.js';
import { openNewActivityModal, openNewPollModal } from './p1StudentViews.js';

function getActiveClassId(state) {
  if (!state.currentUser) return '23E12';
  return state.currentUser.role === 'admin' ? '23E12' : state.currentUser.classId;
}

function safeUrl(url) {
  const t = String(url || '').trim();
  return /^https?:\/\//i.test(t) ? t : '#';
}

function formatViDate(iso) {
  if (!iso) return '—';
  const p = String(iso).slice(0, 10).split('-');
  return p.length === 3 ? `${p[2]}/${p[1]}/${p[0]}` : escHtml(iso);
}

// -------------------------------------------------------------
// 1. ULIS CONNECTION (4 Sub-tabs)
// -------------------------------------------------------------
export function renderUlisConnectionView(ctx) {
  const { Storage, state } = ctx;
  const classId = getActiveClassId(state);
  const tab = state.ulisConnTab || 'links';
  const annCat = state.ulisAnnCategory || 'Tất cả';
  const supFilter = state.ulisSupportFilter || 'Tất cả';
  const requests = Storage.getSupportRequests(classId);
  const isStudentAccount = Boolean(state.currentUser && state.currentUser.role === 'student');

  const tabs = [
    { id: 'links', label: 'Cổng truy cập nhanh', icon: 'fa-compass' },
    { id: 'announcements', label: 'Trung tâm thông báo', icon: 'fa-newspaper' },
    { id: 'directory', label: 'Danh bạ hỗ trợ', icon: 'fa-address-card' },
    { id: 'requests', label: 'Gửi yêu cầu hỗ trợ', icon: 'fa-headset', badge: requests.length }
  ];

  let body = '';
  if (tab === 'links') {
    body = `
      <div class="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-4">
        ${ULIS_QUICK_LINKS.map(link => `
          <div class="bg-white rounded-xl border border-slate-200 hover:border-[#1D4ED8] hover:shadow-md transition-all p-5 flex flex-col justify-between space-y-4">
            <div class="space-y-3">
              <div class="flex items-start justify-between gap-2">
                <span class="w-11 h-11 rounded-xl border ${link.badgeClass} flex items-center justify-center text-lg shrink-0">
                  <i class="fa-solid ${link.icon}"></i>
                </span>
                <span class="text-[10px] font-bold text-slate-500 bg-slate-100 border border-slate-200 px-2 py-0.5 rounded">Chính thức</span>
              </div>
              <div>
                <h3 class="text-sm font-bold text-slate-900 leading-snug">${escHtml(link.name)}</h3>
                <p class="text-xs text-slate-600 mt-1.5 leading-relaxed">${escHtml(link.description)}</p>
              </div>
            </div>
            <div class="pt-3 border-t border-slate-100 flex items-center justify-between gap-2">
              <span class="text-[11px] font-medium text-slate-500 truncate">${escHtml(link.unit)}</span>
              <a href="${escHtml(safeUrl(link.url))}" target="_blank" rel="noopener noreferrer" class="px-3 py-1.5 bg-[#003B71] hover:bg-blue-900 text-white text-xs font-bold rounded-lg shrink-0 inline-flex items-center gap-1.5">
                Truy cập <i class="fa-solid fa-arrow-up-right-from-square text-[10px]"></i>
              </a>
            </div>
          </div>
        `).join('')}
      </div>
    `;
  } else if (tab === 'announcements') {
    const filtered = annCat === 'Tất cả' ? ULIS_ANNOUNCEMENT_HUB : ULIS_ANNOUNCEMENT_HUB.filter(a => a.category === annCat);
    const officialAnns = Storage.getAnnouncementsForTarget({ classId, faculty: 'Khoa NN&VH Anh', cohort: 'QH2023' });
    body = `
      <div class="space-y-4">
        <div class="bg-sky-50 border border-sky-200 rounded-xl px-4 py-2.5 text-xs text-sky-900 flex items-center gap-2">
          <i class="fa-solid fa-circle-info text-sky-600 shrink-0"></i>
          <span><strong>Lưu ý minh bạch dữ liệu:</strong> Dữ liệu nhập có kiểm duyệt, sẵn sàng tích hợp API khi được cho phép từ hệ thống nhà trường.</span>
        </div>

        ${officialAnns.length > 0 ? `
          <div class="bg-white rounded-xl border border-[#003B71]/25 shadow-xs overflow-hidden">
            <div class="px-5 py-2.5 bg-[#003B71] text-white text-xs font-bold flex items-center justify-between">
              <span><i class="fa-solid fa-bullhorn mr-1.5"></i>Thông báo chính thức đồng bộ từ Cổng Quản trị V3.0</span>
              <span class="font-mono-num text-blue-100">${officialAnns.length}</span>
            </div>
            <div class="divide-y divide-slate-100">
              ${officialAnns.map(a => `
                <div class="p-4 space-y-1.5 flex flex-col sm:flex-row sm:items-center justify-between gap-3">
                  <div class="space-y-1 min-w-0">
                    <div class="flex flex-wrap items-center gap-1.5">
                      <span class="px-2 py-0.5 text-[10px] font-bold rounded bg-blue-50 text-[#003B71] border border-blue-200">${escHtml(a.unitName)}</span>
                      <span class="px-2 py-0.5 text-[10px] font-semibold rounded bg-slate-100 text-slate-600">${escHtml(a.category)}</span>
                      <span class="text-[10px] text-slate-400 font-mono-num">${formatViDate(a.startDate)} → ${formatViDate(a.endDate)}</span>
                    </div>
                    <div class="text-sm font-bold text-slate-900">${escHtml(a.title)}</div>
                    <p class="text-xs text-slate-600 line-clamp-2">${escHtml(a.content)}</p>
                  </div>
                  <button type="button" onclick="window.v3MarkOfficialAnnRead('${a.id}')" class="px-3 py-1.5 bg-sky-50 hover:bg-sky-100 text-sky-800 border border-sky-200 text-xs font-bold rounded-lg shrink-0 cursor-pointer">
                    <i class="fa-regular fa-eye mr-1"></i>${a.views || 0} lượt xem
                  </button>
                </div>
              `).join('')}
            </div>
          </div>
        ` : ''}

        <div class="flex flex-wrap gap-1.5">
          ${ULIS_ANNOUNCEMENT_CATEGORIES.map(c => `
            <button type="button" onclick="window.p1SetUlisAnnCat('${escHtml(c)}')" class="px-3 py-1.5 rounded-lg text-xs font-bold border transition-colors cursor-pointer ${annCat === c ? 'bg-[#003B71] text-white border-[#003B71]' : 'bg-white text-slate-600 border-slate-200 hover:bg-slate-50'}">
              ${escHtml(c)}
            </button>
          `).join('')}
        </div>

        <div class="grid grid-cols-1 lg:grid-cols-2 gap-4">
          ${filtered.map(a => `
            <div class="bg-white rounded-xl border border-slate-200 p-5 shadow-xs flex flex-col justify-between space-y-3">
              <div class="space-y-2">
                <div class="flex flex-wrap items-center justify-between gap-2">
                  <div class="flex items-center gap-1.5">
                    <span class="px-2 py-0.5 text-[10px] font-bold rounded border ${a.badgeClass}">${escHtml(a.category)}</span>
                    <span class="px-2 py-0.5 text-[10px] font-semibold rounded bg-slate-100 text-slate-600 border border-slate-200">${escHtml(a.source)}</span>
                  </div>
                  <span class="text-[11px] text-slate-400 font-mono-num">${formatViDate(a.date)}</span>
                </div>
                <h3 class="text-sm font-bold text-slate-900 leading-snug">${escHtml(a.title)}</h3>
                <p class="text-xs text-slate-600 leading-relaxed">${escHtml(a.summary)}</p>
              </div>
              <div class="pt-3 border-t border-slate-100 flex flex-wrap items-center justify-between gap-2">
                <a href="${escHtml(safeUrl(a.url))}" target="_blank" rel="noopener noreferrer" class="text-xs font-semibold text-[#1D4ED8] hover:underline inline-flex items-center gap-1">
                  Xem nguồn gốc <i class="fa-solid fa-arrow-up-right-from-square text-[10px]"></i>
                </a>
                ${!isStudentAccount ? `
                  <button type="button" onclick="window.p1ConvertHubToTask('${a.id}')" class="px-3 py-1.5 bg-[#003B71] hover:bg-blue-900 text-white text-xs font-bold rounded-lg cursor-pointer inline-flex items-center gap-1.5">
                    <i class="fa-solid fa-share-from-square"></i> Chuyển thành nhiệm vụ lớp
                  </button>
                ` : ''}
              </div>
            </div>
          `).join('')}
        </div>
      </div>
    `;
  } else if (tab === 'directory') {
    const unitTypes = ['Tất cả', ...ULIS_SUPPORT_DIRECTORY.map(d => d.unitType)];
    const items = supFilter === 'Tất cả' ? ULIS_SUPPORT_DIRECTORY : ULIS_SUPPORT_DIRECTORY.filter(d => d.unitType === supFilter);
    body = `
      <div class="space-y-4">
        <div class="flex flex-wrap gap-1.5">
          ${unitTypes.map(u => `
            <button type="button" onclick="window.p1SetSupportFilter('${escHtml(u)}')" class="px-3 py-1.5 rounded-lg text-xs font-bold border transition-colors cursor-pointer ${supFilter === u ? 'bg-[#003B71] text-white border-[#003B71]' : 'bg-white text-slate-600 border-slate-200 hover:bg-slate-50'}">
              ${escHtml(u)}
            </button>
          `).join('')}
        </div>
        <div class="grid grid-cols-1 lg:grid-cols-2 gap-4">
          ${items.map(d => `
            <div class="bg-white rounded-xl border border-slate-200 p-5 shadow-xs space-y-3">
              <div class="flex items-start justify-between gap-2">
                <div>
                  <span class="px-2 py-0.5 text-[10px] font-bold rounded bg-blue-50 text-[#003B71] border border-blue-200">${escHtml(d.unitType)}</span>
                  <h3 class="text-sm font-bold text-slate-900 mt-1.5">${escHtml(d.name)}</h3>
                  <div class="text-xs text-slate-500">${escHtml(d.role)}</div>
                </div>
                <span class="w-9 h-9 rounded-lg bg-slate-100 text-[#003B71] flex items-center justify-center shrink-0"><i class="fa-solid fa-building-columns"></i></span>
              </div>
              <div class="grid grid-cols-1 sm:grid-cols-2 gap-2 text-xs bg-slate-50 border border-slate-100 rounded-lg p-3">
                <div class="flex items-center justify-between gap-1">
                  <span class="truncate"><i class="fa-regular fa-envelope text-[#1D4ED8] mr-1.5"></i>${escHtml(d.email)}</span>
                  <button type="button" onclick="window.p0CopyText('${escHtml(d.email)}', 'Đã sao chép email')" class="text-slate-400 hover:text-[#003B71] cursor-pointer"><i class="fa-regular fa-copy"></i></button>
                </div>
                <div class="flex items-center justify-between gap-1 font-mono-num">
                  <span><i class="fa-solid fa-phone text-[#1D4ED8] mr-1.5"></i>${escHtml(d.phone)}</span>
                  <button type="button" onclick="window.p0CopyText('${escHtml(d.phone)}', 'Đã sao chép SĐT')" class="text-slate-400 hover:text-[#003B71] cursor-pointer"><i class="fa-regular fa-copy"></i></button>
                </div>
                <div class="sm:col-span-2 text-slate-600"><i class="fa-solid fa-location-dot text-slate-400 mr-1.5"></i>${escHtml(d.office)} · ${escHtml(d.hours)}</div>
              </div>
              <div class="text-xs space-y-1.5">
                <div><strong class="text-slate-800">Phạm vi hỗ trợ:</strong> <span class="text-slate-600">${escHtml(d.scope)}</span></div>
                <div class="p-2.5 rounded-lg bg-sky-50/70 border border-sky-200 text-sky-900"><strong>Hướng dẫn liên hệ:</strong> ${escHtml(d.guide)}</div>
              </div>
            </div>
          `).join('')}
        </div>
      </div>
    `;
  } else {
    const selectedCatId = state.ulisReqCat || SUPPORT_REQUEST_CATEGORIES[0].id;
    const suggested = SUPPORT_REQUEST_CATEGORIES.find(c => c.id === selectedCatId) || SUPPORT_REQUEST_CATEGORIES[0];
    body = `
      <div class="grid grid-cols-1 lg:grid-cols-12 gap-5">
        <div class="lg:col-span-5 bg-white rounded-xl border border-slate-200 p-5 shadow-xs space-y-4">
          <div>
            <h2 class="text-sm font-bold text-slate-900">Gửi yêu cầu hỗ trợ đến đơn vị ULIS</h2>
            <p class="text-xs text-slate-500 mt-0.5">Chọn nhóm vấn đề — hệ thống sẽ tự động gợi ý đúng đơn vị đầu mối tiếp nhận.</p>
          </div>
          <form onsubmit="window.p1SubmitSupportRequest(event)" class="space-y-3 text-xs">
            <div>
              <label class="font-bold text-slate-700 block mb-1">Nhóm vấn đề</label>
              <select name="categoryId" onchange="window.p1SelectSupportCat(this.value)" class="w-full px-3 py-2 border border-slate-300 rounded-lg bg-white">
                ${SUPPORT_REQUEST_CATEGORIES.map(c => `<option value="${c.id}" ${c.id === selectedCatId ? 'selected' : ''}>${escHtml(c.label)}</option>`).join('')}
              </select>
            </div>
            <div class="p-3 rounded-lg bg-blue-50 border border-blue-200 text-[#003B71] space-y-1">
              <div class="text-[11px] font-bold uppercase tracking-wider">Đơn vị gợi ý tiếp nhận</div>
              <div class="text-sm font-bold"><i class="fa-solid fa-building-shield mr-1.5"></i>${escHtml(suggested.suggestedUnit)}</div>
              <div class="text-[11px] text-slate-600">${escHtml(suggested.reason)}</div>
            </div>
            <div>
              <label class="font-bold text-slate-700 block mb-1">Tiêu đề yêu cầu <span class="text-red-600">*</span></label>
              <input name="title" required placeholder="VD: Xin xác nhận lịch phòng họp lớp..." class="w-full px-3 py-2 border border-slate-300 rounded-lg">
            </div>
            <div>
              <label class="font-bold text-slate-700 block mb-1">Nội dung chi tiết <span class="text-red-600">*</span></label>
              <textarea name="description" rows="4" required placeholder="Nêu rõ MSSV, thời gian và tài liệu liên quan..." class="w-full px-3 py-2 border border-slate-300 rounded-lg"></textarea>
            </div>
            <button type="submit" class="w-full py-2.5 bg-[#003B71] hover:bg-blue-900 text-white font-bold rounded-lg cursor-pointer">
              <i class="fa-solid fa-paper-plane mr-1.5"></i> Gửi yêu cầu hỗ trợ
            </button>
          </form>
        </div>

        <div class="lg:col-span-7 bg-white rounded-xl border border-slate-200 shadow-xs overflow-hidden">
          <div class="px-5 py-3.5 border-b border-slate-100 flex items-center justify-between">
            <h2 class="text-sm font-bold text-slate-900">Theo dõi trạng thái xử lý (${requests.length})</h2>
          </div>
          <div class="divide-y divide-slate-100">
            ${requests.map(r => {
              const sm = SUPPORT_STATUS_MAP[r.status] || SUPPORT_STATUS_MAP.sent;
              return `
                <div class="p-4 space-y-2.5">
                  <div class="flex flex-wrap items-center justify-between gap-2">
                    <div class="flex flex-wrap items-center gap-1.5">
                      <span class="px-2 py-0.5 text-[10px] font-bold rounded border ${sm.badgeClass}">${escHtml(sm.label)}</span>
                      <span class="px-2 py-0.5 text-[10px] font-semibold rounded bg-blue-50 text-[#003B71] border border-blue-200">${escHtml(r.suggestedUnit)}</span>
                    </div>
                    ${!isStudentAccount ? `
                      <select onchange="window.p1UpdateSupportStatus('${r.id}', this.value)" class="px-2 py-1 text-[11px] font-bold rounded border border-slate-200 bg-slate-50 cursor-pointer">
                        ${SUPPORT_REQUEST_STATUSES.map(st => `<option value="${st.id}" ${st.id === r.status ? 'selected' : ''}>${escHtml(st.label)}</option>`).join('')}
                      </select>
                    ` : ''}
                  </div>
                  <div class="text-sm font-bold text-slate-900">${escHtml(r.title)}</div>
                  <p class="text-xs text-slate-600">${escHtml(r.description)}</p>
                  <div class="flex flex-wrap gap-1 pt-1">
                    ${SUPPORT_REQUEST_STATUSES.map((st, idx) => {
                      const curIdx = SUPPORT_REQUEST_STATUSES.findIndex(x => x.id === r.status);
                      const reached = idx <= curIdx;
                      return `<span class="px-1.5 py-0.5 text-[9px] font-bold rounded ${reached ? 'bg-[#003B71] text-white' : 'bg-slate-100 text-slate-400'}">${idx + 1}. ${escHtml(st.label)}</span>`;
                    }).join('')}
                  </div>
                  ${r.responseNote ? `
                    <div class="p-2.5 rounded-lg bg-emerald-50/70 border border-emerald-200 text-xs text-emerald-900">
                      <strong>Phản hồi:</strong> ${escHtml(r.responseNote)}
                    </div>
                  ` : ''}
                </div>
              `;
            }).join('')}
          </div>
        </div>
      </div>
    `;
  }

  return `
    <div class="max-w-7xl mx-auto space-y-5">
      <div class="bg-[#003B71] rounded-2xl p-5 sm:p-6 text-white shadow-md">
        <div class="inline-flex items-center gap-2 px-2.5 py-1 rounded-md bg-blue-900/70 border border-blue-700 text-[11px] font-bold uppercase tracking-wider text-blue-100 mb-2">
          <i class="fa-solid fa-globe text-sky-300"></i> Hệ sinh thái số ULIS
        </div>
        <h1 class="text-xl sm:text-2xl font-bold">Kết nối Hệ sinh thái Số ULIS</h1>
        <p class="text-xs sm:text-sm text-blue-100 mt-1 max-w-2xl">
          Truy cập nhanh các cổng chính thức của Nhà trường, tổng hợp thông báo có thể chuyển thẳng thành nhiệm vụ lớp, danh bạ đầu mối và luồng gửi yêu cầu hỗ trợ.
        </p>
      </div>

      <div class="bg-white rounded-xl border border-slate-200 p-1.5 shadow-xs overflow-x-auto">
        <div class="flex items-center gap-1 min-w-max">
          ${tabs.map(t => `
            <button type="button" onclick="window.p1SetUlisTab('${t.id}')" class="px-3.5 py-2 rounded-lg text-xs font-bold flex items-center gap-2 cursor-pointer transition-all ${tab === t.id ? 'bg-[#003B71] text-white shadow-xs' : 'text-slate-600 hover:bg-slate-100'}">
              <i class="fa-solid ${t.icon}"></i>${escHtml(t.label)}
              ${t.badge ? `<span class="px-1.5 py-0.5 text-[10px] rounded font-mono-num ${tab === t.id ? 'bg-white/20 text-white' : 'bg-sky-50 text-sky-700 border border-sky-200'}">${t.badge}</span>` : ''}
            </button>
          `).join('')}
        </div>
      </div>

      ${body}
    </div>
  `;
}

// -------------------------------------------------------------
// 2. LEADERSHIP DEVELOPMENT (6 Toolkit Tools + 5-stage Path)
// -------------------------------------------------------------
export function renderLeadershipView(ctx) {
  const { Storage, state } = ctx;
  const classId = getActiveClassId(state);
  const data = Storage.getLeadershipState(classId);
  const mainTab = state.leadershipTab || 'toolkit';
  const toolTab = state.leadershipTool || 'goals';
  const completedStages = Array.isArray(data.completedStages) ? data.completedStages : [];
  const pathPct = Math.round((completedStages.length / LEADERSHIP_LEARNING_PATH.length) * 100);

  return `
    <div class="max-w-7xl mx-auto space-y-5">
      <div class="bg-[#003B71] rounded-2xl p-5 sm:p-6 text-white shadow-md flex flex-col lg:flex-row lg:items-center justify-between gap-4">
        <div class="space-y-1.5">
          <div class="inline-flex items-center gap-2 px-2.5 py-1 rounded-md bg-blue-900/70 border border-blue-700 text-[11px] font-bold uppercase tracking-wider text-blue-100">
            <i class="fa-solid fa-compass text-sky-300"></i> Nâng cao năng lực Cán bộ lớp
          </div>
          <h1 class="text-xl sm:text-2xl font-bold">Phát triển Năng lực Lãnh đạo Lớp trưởng</h1>
          <p class="text-xs sm:text-sm text-blue-100 max-w-2xl">
            Bộ 6 công cụ quản trị thực chiến cho Ban cán sự và lộ trình rèn luyện 5 giai đoạn gắn với tình huống thực tế tại ULIS.
          </p>
        </div>
        <div class="bg-blue-900/70 border border-blue-700 rounded-xl p-3.5 min-w-[220px] space-y-1.5 shrink-0">
          <div class="flex justify-between text-xs font-bold"><span class="text-blue-100">Tiến độ lộ trình</span><span class="font-mono-num text-emerald-300">${completedStages.length}/${LEADERSHIP_LEARNING_PATH.length} (${pathPct}%)</span></div>
          <div class="h-2 bg-blue-950 rounded-full overflow-hidden"><div class="h-full bg-emerald-400 rounded-full transition-all" style="width:${pathPct}%"></div></div>
        </div>
      </div>

      <div class="bg-white rounded-xl border border-slate-200 p-1.5 shadow-xs inline-flex gap-1">
        <button type="button" onclick="window.p1SetLeadershipTab('toolkit')" class="px-4 py-2 rounded-lg text-xs font-bold cursor-pointer ${mainTab === 'toolkit' ? 'bg-[#003B71] text-white' : 'text-slate-600 hover:bg-slate-100'}"><i class="fa-solid fa-toolbox mr-1.5"></i>Bộ công cụ (6 tiện ích)</button>
        <button type="button" onclick="window.p1SetLeadershipTab('path')" class="px-4 py-2 rounded-lg text-xs font-bold cursor-pointer ${mainTab === 'path' ? 'bg-[#003B71] text-white' : 'text-slate-600 hover:bg-slate-100'}"><i class="fa-solid fa-route mr-1.5"></i>Lộ trình học tập (5 giai đoạn)</button>
      </div>

      ${mainTab === 'toolkit' ? renderLeadershipToolkit(data, toolTab, state) : renderLeadershipPath(completedStages)}
    </div>
  `;
}

function renderLeadershipToolkit(data, toolTab, state) {
  const tools = [
    { id: 'goals', label: '1. Goal Setting', icon: 'fa-bullseye' },
    { id: 'team', label: '2. Team Management', icon: 'fa-users-gear' },
    { id: 'meetings', label: '3. Meeting Planner', icon: 'fa-handshake' },
    { id: 'comm', label: '4. Communication', icon: 'fa-comment-dots' },
    { id: 'problem', label: '5. Problem Solving', icon: 'fa-diagram-project' },
    { id: 'event', label: '6. Event Planner', icon: 'fa-calendar-check' }
  ];

  let toolBody = '';
  if (toolTab === 'goals') {
    toolBody = `
      <div class="space-y-4">
        <form onsubmit="window.p1AddGoal(event)" class="grid grid-cols-1 md:grid-cols-12 gap-2.5 bg-slate-50 p-3.5 rounded-xl border border-slate-200 text-xs">
          <select name="period" class="md:col-span-2 px-3 py-2 border border-slate-300 rounded-lg bg-white"><option>Tháng này</option><option>Học kỳ hiện tại</option></select>
          <input name="title" required placeholder="Mục tiêu cụ thể cần đạt..." class="md:col-span-5 px-3 py-2 border border-slate-300 rounded-lg">
          <input name="metric" placeholder="Chỉ số đo lường (KPI)" class="md:col-span-3 px-3 py-2 border border-slate-300 rounded-lg">
          <button type="submit" class="md:col-span-2 px-3 py-2 bg-[#003B71] text-white font-bold rounded-lg cursor-pointer">+ Thêm mục tiêu</button>
        </form>
        <div class="space-y-2.5">
          ${(data.goals || []).map(g => `
            <div class="p-4 rounded-xl border border-slate-200 bg-white flex flex-col sm:flex-row sm:items-center justify-between gap-3">
              <div class="flex items-start gap-3 min-w-0">
                <input type="checkbox" ${g.done ? 'checked' : ''} onchange="window.p1ToggleGoal('${g.id}')" class="mt-1 w-4 h-4 cursor-pointer">
                <div class="min-w-0">
                  <span class="px-1.5 py-0.5 text-[10px] font-bold rounded bg-blue-50 text-[#003B71] border border-blue-200">${escHtml(g.period)}</span>
                  <div class="text-sm font-bold mt-1 ${g.done ? 'line-through text-slate-400' : 'text-slate-900'}">${escHtml(g.title)}</div>
                  <div class="text-xs text-slate-500">${escHtml(g.metric || '')}</div>
                </div>
              </div>
              <div class="flex items-center gap-3 shrink-0">
                <input type="range" min="0" max="100" step="5" value="${g.progress || 0}" onchange="window.p1UpdateGoalProgress('${g.id}', this.value)" class="w-24 cursor-pointer">
                <span class="font-mono-num text-xs font-bold text-[#003B71] w-10 text-right">${g.done ? 100 : g.progress}%</span>
                <button type="button" onclick="window.p1DeleteGoal('${g.id}')" class="text-slate-400 hover:text-red-600 cursor-pointer"><i class="fa-solid fa-trash-can"></i></button>
              </div>
            </div>
          `).join('')}
        </div>
      </div>
    `;
  } else if (toolTab === 'team') {
    toolBody = `
      <div class="grid grid-cols-1 md:grid-cols-2 gap-4">
        ${(data.bcsRoles || []).map(r => `
          <div class="p-4 rounded-xl border border-slate-200 bg-white space-y-2.5">
            <div class="flex items-center justify-between gap-2">
              <span class="px-2 py-0.5 text-[11px] font-bold rounded bg-[#003B71] text-white">${escHtml(r.roleTitle)}</span>
              <span class="font-mono-num text-[11px] text-slate-500">${escHtml(r.studentId)}</span>
            </div>
            <div class="text-sm font-bold text-slate-900">${escHtml(r.assigneeName)}</div>
            <textarea onchange="window.p1UpdateBcsDuty('${r.id}', this.value)" rows="2" class="w-full px-3 py-2 text-xs bg-slate-50 border border-slate-200 rounded-lg focus:outline-none focus:border-[#1D4ED8]">${escHtml(r.duties)}</textarea>
          </div>
        `).join('')}
      </div>
    `;
  } else if (toolTab === 'meetings') {
    toolBody = `
      <div class="space-y-4">
        <form onsubmit="window.p1AddMeeting(event)" class="bg-slate-50 p-4 rounded-xl border border-slate-200 space-y-2.5 text-xs">
          <div class="grid grid-cols-1 sm:grid-cols-3 gap-2.5">
            <input name="title" required placeholder="Tiêu đề cuộc họp..." class="sm:col-span-2 px-3 py-2 border border-slate-300 rounded-lg">
            <input name="date" type="date" value="${offsetDateISO(3)}" class="px-3 py-2 border border-slate-300 rounded-lg font-mono-num">
          </div>
          <div class="grid grid-cols-1 md:grid-cols-3 gap-2.5">
            <textarea name="agenda" rows="2" placeholder="Agenda (Nội dung dự kiến)..." class="px-3 py-2 border border-slate-300 rounded-lg"></textarea>
            <textarea name="minutes" rows="2" placeholder="Biên bản ghi nhận..." class="px-3 py-2 border border-slate-300 rounded-lg"></textarea>
            <textarea name="conclusions" rows="2" placeholder="Kết luận & người thực hiện..." class="px-3 py-2 border border-slate-300 rounded-lg"></textarea>
          </div>
          <div class="flex justify-end"><button type="submit" class="px-4 py-2 bg-[#003B71] text-white font-bold rounded-lg cursor-pointer">+ Lưu biên bản họp</button></div>
        </form>
        <div class="space-y-3">
          ${(data.meetings || []).map(m => `
            <div class="p-4 rounded-xl border border-slate-200 bg-white space-y-2 text-xs">
              <div class="flex items-center justify-between gap-2">
                <div class="text-sm font-bold text-slate-900">${escHtml(m.title)}</div>
                <div class="flex items-center gap-2"><span class="font-mono-num text-slate-500">${formatViDate(m.date)}</span><button type="button" onclick="window.p1DeleteMeeting('${m.id}')" class="text-slate-400 hover:text-red-600 cursor-pointer"><i class="fa-solid fa-trash-can"></i></button></div>
              </div>
              <div class="grid grid-cols-1 md:grid-cols-3 gap-3 pt-2 border-t border-slate-100">
                <div class="p-2.5 rounded-lg bg-slate-50"><div class="font-bold text-slate-700 mb-1">Agenda</div><div class="whitespace-pre-line text-slate-600">${escHtml(m.agenda)}</div></div>
                <div class="p-2.5 rounded-lg bg-blue-50/50"><div class="font-bold text-[#003B71] mb-1">Biên bản</div><div class="whitespace-pre-line text-slate-700">${escHtml(m.minutes)}</div></div>
                <div class="p-2.5 rounded-lg bg-emerald-50/60"><div class="font-bold text-emerald-800 mb-1">Kết luận & Hành động</div><div class="whitespace-pre-line text-emerald-900">${escHtml(m.conclusions)}</div></div>
              </div>
            </div>
          `).join('')}
        </div>
      </div>
    `;
  } else if (toolTab === 'comm') {
    const selId = state.leadershipCommId || COMMUNICATION_TEMPLATES[0].id;
    const tpl = COMMUNICATION_TEMPLATES.find(t => t.id === selId) || COMMUNICATION_TEMPLATES[0];
    toolBody = `
      <div class="grid grid-cols-1 lg:grid-cols-12 gap-4">
        <div class="lg:col-span-4 space-y-2">
          ${COMMUNICATION_TEMPLATES.map(t => `
            <button type="button" onclick="window.p1SelectCommTpl('${t.id}')" class="w-full text-left p-3.5 rounded-xl border transition-all cursor-pointer ${t.id === tpl.id ? 'bg-[#003B71] text-white border-[#003B71]' : 'bg-white text-slate-800 border-slate-200 hover:bg-slate-50'}">
              <div class="text-xs font-bold">${escHtml(t.title)}</div>
              <div class="text-[11px] mt-1 ${t.id === tpl.id ? 'text-blue-200' : 'text-slate-500'}">${escHtml(t.audience)}</div>
            </button>
          `).join('')}
        </div>
        <div class="lg:col-span-8 bg-white rounded-xl border border-slate-200 p-4 space-y-3">
          <div class="flex items-center justify-between gap-2">
            <div>
              <div class="text-sm font-bold text-slate-900">${escHtml(tpl.title)}</div>
              <div class="text-[11px] text-slate-500">Chỉnh sửa trực tiếp nội dung bên dưới rồi sao chép gửi lớp / giảng viên.</div>
            </div>
            <button type="button" onclick="window.p1CopyCommTextarea()" class="px-3.5 py-2 bg-[#1D4ED8] hover:bg-blue-800 text-white text-xs font-bold rounded-lg cursor-pointer shrink-0">
              <i class="fa-regular fa-copy mr-1"></i> Sao chép mẫu
            </button>
          </div>
          <textarea id="p1-comm-textarea" rows="10" class="w-full p-3.5 text-xs bg-slate-50 border border-slate-200 rounded-xl leading-relaxed focus:outline-none focus:border-[#1D4ED8]">${escHtml(tpl.body)}</textarea>
        </div>
      </div>
    `;
  } else if (toolTab === 'problem') {
    toolBody = `
      <div class="space-y-4">
        <form onsubmit="window.p1AddProblem(event)" class="bg-slate-50 p-4 rounded-xl border border-slate-200 space-y-2.5 text-xs">
          <input name="title" required placeholder="Vấn đề cần giải quyết (Mô tả khách quan)..." class="w-full px-3 py-2 border border-slate-300 rounded-lg">
          <div class="grid grid-cols-1 md:grid-cols-2 gap-2.5">
            <textarea name="rootCause" rows="2" required placeholder="Nguyên nhân gốc rễ..." class="px-3 py-2 border border-slate-300 rounded-lg"></textarea>
            <textarea name="solution" rows="2" required placeholder="Giải pháp đề xuất & cách thực thi..." class="px-3 py-2 border border-slate-300 rounded-lg"></textarea>
          </div>
          <div class="flex flex-col sm:flex-row gap-2.5 justify-between">
            <input name="owner" placeholder="Người phụ trách xử lý" class="sm:w-72 px-3 py-2 border border-slate-300 rounded-lg">
            <button type="submit" class="px-4 py-2 bg-[#003B71] text-white font-bold rounded-lg cursor-pointer">+ Lưu phân tích</button>
          </div>
        </form>
        <div class="grid grid-cols-1 lg:grid-cols-2 gap-4">
          ${(data.problems || []).map(p => `
            <div class="p-4 rounded-xl border border-slate-200 bg-white space-y-2.5 text-xs">
              <div class="flex items-start justify-between gap-2">
                <div class="text-sm font-bold text-slate-900">${escHtml(p.title)}</div>
                <button type="button" onclick="window.p1DeleteProblem('${p.id}')" class="text-slate-400 hover:text-red-600 cursor-pointer"><i class="fa-solid fa-trash-can"></i></button>
              </div>
              <div class="p-2.5 rounded-lg bg-red-50/50 border border-red-200 text-red-900"><strong>Nguyên nhân:</strong> ${escHtml(p.rootCause)}</div>
              <div class="p-2.5 rounded-lg bg-emerald-50/60 border border-emerald-200 text-emerald-900"><strong>Giải pháp:</strong> ${escHtml(p.solution)}</div>
              <div class="text-[11px] text-slate-500">Phụ trách: <strong class="text-slate-800">${escHtml(p.owner || 'Ban cán sự')}</strong></div>
            </div>
          `).join('')}
        </div>
      </div>
    `;
  } else {
    const ev = data.eventPlan || { name: '', date: '', location: '', headcount: '', progress: 0, staffing: '', budgetItems: [] };
    const totalBudget = (ev.budgetItems || []).reduce((s, i) => s + (Number(i.qty) || 0) * (Number(i.unitCost) || 0), 0);
    toolBody = `
      <div class="space-y-4">
        <div class="bg-white rounded-xl border border-slate-200 p-4 grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-3 text-xs">
          <div class="lg:col-span-2"><div class="text-slate-500 font-medium">Tên sự kiện</div><div class="text-sm font-bold text-slate-900 mt-0.5">${escHtml(ev.name)}</div></div>
          <div><div class="text-slate-500 font-medium">Thời gian & Địa điểm</div><div class="font-bold text-slate-900 mt-0.5">${formatViDate(ev.date)} · ${escHtml(ev.location)}</div></div>
          <div><div class="text-slate-500 font-medium">Tiến độ chuẩn bị</div><div class="flex items-center gap-2 mt-1"><div class="flex-1 h-2 bg-slate-100 rounded-full overflow-hidden"><div class="h-full bg-indigo-600" style="width:${ev.progress}%"></div></div><strong class="font-mono-num">${ev.progress}%</strong></div></div>
          <div class="sm:col-span-2 lg:col-span-4 pt-2 border-t border-slate-100 text-slate-600"><strong class="text-slate-800">Nhân sự:</strong> ${escHtml(ev.staffing)}</div>
        </div>

        <div class="bg-white rounded-xl border border-slate-200 overflow-hidden">
          <div class="px-4 py-3 bg-slate-50 border-b border-slate-200 flex items-center justify-between">
            <h3 class="text-xs font-bold uppercase tracking-wider text-slate-700">Ngân sách dự kiến</h3>
            <span class="text-sm font-bold text-[#003B71] font-mono-num">Tổng: ${totalBudget.toLocaleString('vi-VN')} đ</span>
          </div>
          <div class="overflow-x-auto">
            <table class="w-full text-left text-xs">
              <thead><tr class="border-b border-slate-200 text-slate-500"><th class="py-2.5 px-4">Hạng mục</th><th class="py-2.5 px-3 text-right">SL</th><th class="py-2.5 px-3 text-right">Đơn giá (đ)</th><th class="py-2.5 px-3 text-right">Thành tiền (đ)</th><th class="py-2.5 px-3"></th></tr></thead>
              <tbody class="divide-y divide-slate-100">
                ${(ev.budgetItems || []).map(item => `
                  <tr>
                    <td class="py-2.5 px-4 font-semibold text-slate-800">${escHtml(item.item)}</td>
                    <td class="py-2.5 px-3 text-right font-mono-num">${item.qty}</td>
                    <td class="py-2.5 px-3 text-right font-mono-num">${Number(item.unitCost).toLocaleString('vi-VN')}</td>
                    <td class="py-2.5 px-3 text-right font-mono-num font-bold text-slate-900">${(Number(item.qty) * Number(item.unitCost)).toLocaleString('vi-VN')}</td>
                    <td class="py-2.5 px-3 text-right"><button type="button" onclick="window.p1DeleteBudgetItem('${item.id}')" class="text-slate-400 hover:text-red-600 cursor-pointer"><i class="fa-solid fa-xmark"></i></button></td>
                  </tr>
                `).join('')}
              </tbody>
            </table>
          </div>
          <form onsubmit="window.p1AddBudgetItem(event)" class="p-3 bg-slate-50 border-t border-slate-200 grid grid-cols-1 sm:grid-cols-12 gap-2 text-xs">
            <input name="item" required placeholder="Tên hạng mục chi phí..." class="sm:col-span-6 px-3 py-1.5 border border-slate-300 rounded-lg bg-white">
            <input name="qty" type="number" min="1" value="1" required class="sm:col-span-2 px-3 py-1.5 border border-slate-300 rounded-lg bg-white font-mono-num">
            <input name="unitCost" type="number" min="0" step="1000" value="50000" required class="sm:col-span-2 px-3 py-1.5 border border-slate-300 rounded-lg bg-white font-mono-num">
            <button type="submit" class="sm:col-span-2 px-3 py-1.5 bg-[#003B71] text-white font-bold rounded-lg cursor-pointer">+ Thêm</button>
          </form>
        </div>
      </div>
    `;
  }

  return `
    <div class="space-y-4">
      <div class="bg-white rounded-xl border border-slate-200 p-1.5 shadow-xs overflow-x-auto">
        <div class="flex items-center gap-1 min-w-max">
          ${tools.map(t => `
            <button type="button" onclick="window.p1SetLeadershipTool('${t.id}')" class="px-3 py-2 rounded-lg text-xs font-bold flex items-center gap-1.5 cursor-pointer ${toolTab === t.id ? 'bg-indigo-600 text-white shadow-xs' : 'text-slate-600 hover:bg-slate-100'}">
              <i class="fa-solid ${t.icon}"></i>${escHtml(t.label)}
            </button>
          `).join('')}
        </div>
      </div>
      ${toolBody}
    </div>
  `;
}

function renderLeadershipPath(completedStages) {
  return `
    <div class="space-y-4">
      ${LEADERSHIP_LEARNING_PATH.map(stage => {
        const done = completedStages.includes(stage.id);
        return `
          <div class="bg-white rounded-xl border ${done ? 'border-emerald-300 bg-emerald-50/15' : 'border-slate-200'} p-5 shadow-xs space-y-3">
            <div class="flex flex-col sm:flex-row sm:items-center justify-between gap-3">
              <div class="flex items-center gap-3">
                <span class="w-10 h-10 rounded-xl font-bold text-sm flex items-center justify-center shrink-0 ${done ? 'bg-emerald-600 text-white' : 'bg-[#003B71] text-white'}">
                  ${done ? '<i class="fa-solid fa-check"></i>' : stage.step}
                </span>
                <div>
                  <h3 class="text-sm font-bold text-slate-900">Giai đoạn ${stage.step}: ${escHtml(stage.title)}</h3>
                  <p class="text-xs text-slate-500">${escHtml(stage.subtitle)}</p>
                </div>
              </div>
              <button type="button" onclick="window.p1ToggleStage('${stage.id}')" class="px-3.5 py-2 text-xs font-bold rounded-lg border shrink-0 cursor-pointer ${done ? 'bg-emerald-50 text-emerald-700 border-emerald-200 hover:bg-emerald-100' : 'bg-[#003B71] text-white border-[#003B71] hover:bg-blue-900'}">
                ${done ? '<i class="fa-solid fa-circle-check mr-1"></i>Đã hoàn thành' : 'Đánh dấu hoàn thành'}
              </button>
            </div>
            <div class="grid grid-cols-1 md:grid-cols-3 gap-3 text-xs pt-2 border-t border-slate-100">
              <div class="p-3 rounded-lg bg-slate-50 border border-slate-200">
                <div class="font-bold text-slate-800 mb-1"><i class="fa-solid fa-book-open text-[#1D4ED8] mr-1"></i>Hướng dẫn cốt lõi</div>
                <p class="text-slate-600 leading-relaxed">${escHtml(stage.guide)}</p>
              </div>
              <div class="p-3 rounded-lg bg-blue-50/60 border border-blue-200">
                <div class="font-bold text-[#003B71] mb-1"><i class="fa-solid fa-lightbulb text-[#1D4ED8] mr-1"></i>Tình huống thực tế ULIS</div>
                <p class="text-slate-700 leading-relaxed">${escHtml(stage.scenario)}</p>
              </div>
              <div class="p-3 rounded-lg bg-indigo-50/60 border border-indigo-200">
                <div class="font-bold text-indigo-900 mb-1"><i class="fa-solid fa-list-check text-indigo-600 mr-1"></i>Bài tập thực hành</div>
                <p class="text-indigo-900 leading-relaxed">${escHtml(stage.actionTask)}</p>
              </div>
            </div>
          </div>
        `;
      }).join('')}
    </div>
  `;
}

// -------------------------------------------------------------
// 3. REGISTER ALL P1 GLOBAL HANDLERS
// -------------------------------------------------------------
export function registerP1Globals(ctx) {
  const { Storage, state, showToast, renderApp } = ctx;
  const isStudentAccount = () => Boolean(state.currentUser && state.currentUser.role === 'student');
  const blockStudent = (msg = 'Chức năng này chỉ dành cho Lớp trưởng / Quản trị viên') => {
    if (isStudentAccount()) {
      showToast(msg, 'crimson');
      return true;
    }
    return false;
  };

  // Student Portal tabs & actions
  window.p1SetStudentTab = (tab) => { state.studentPortalTab = tab; renderApp(); };
  window.p1SetStudentTabAndView = (tab) => {
    state.studentPortalTab = tab;
    state.currentView = 'student_portal';
    state.roleMode = 'student';
    renderApp();
  };
  window.p1SetMonitorHubTab = (tab) => {
    if (blockStudent()) return;
    state.monitorHubTab = tab;
    renderApp();
  };
  window.p1OpenNewActivityModal = () => {
    if (blockStudent()) return;
    openNewActivityModal(ctx);
  };
  window.p1OpenNewPollModal = () => {
    if (blockStudent()) return;
    openNewPollModal(ctx);
  };

  window.p1StudentAckNoti = (notiId) => {
    const classId = getActiveClassId(state);
    const sid = state.demoStudentId || Storage.getDemoStudentId(classId);
    Storage.markNotificationRead(classId, notiId, sid);
    showToast('Đã xác nhận đã đọc thông báo', 'success');
    renderApp();
  };

  window.p1VotePoll = (pollId, optionId) => {
    const classId = getActiveClassId(state);
    const sid = state.demoStudentId || Storage.getDemoStudentId(classId);
    Storage.votePoll(classId, pollId, optionId, sid);
    showToast('Đã ghi nhận lựa chọn bình chọn của bạn!', 'success');
    renderApp();
  };

  window.p1SubmitPollFeedback = (evt, pollId) => {
    evt.preventDefault();
    const text = String(new FormData(evt.target).get('feedbackText') || '').trim();
    if (!text) return;
    const classId = getActiveClassId(state);
    const sid = state.demoStudentId || Storage.getDemoStudentId(classId);
    const st = Storage.getStudents(classId).find(s => s.studentId === sid);
    Storage.addPollFeedback(classId, pollId, { studentId: sid, studentName: st ? st.fullName : sid, text });
    showToast('Đã gửi ý kiến đóng góp', 'success');
    renderApp();
  };

  window.p1TogglePollStatus = (pollId) => {
    if (blockStudent()) return;
    Storage.togglePollStatus(getActiveClassId(state), pollId);
    renderApp();
  };

  window.p1ToggleActivityReg = (actId) => {
    const classId = getActiveClassId(state);
    const sid = state.demoStudentId || Storage.getDemoStudentId(classId);
    const st = Storage.getStudents(classId).find(s => s.studentId === sid);
    const res = Storage.toggleActivityRegistration(classId, actId, { studentId: sid, studentName: st ? st.fullName : sid });
    if (res?.error === 'full') {
      showToast('Hoạt động đã đủ số lượng đăng ký', 'crimson');
    } else if (res?.action === 'registered') {
      showToast('Đăng ký tham gia thành công! Danh sách Lớp trưởng đã tự động cập nhật.', 'success');
    } else {
      showToast('Đã hủy đăng ký hoạt động', 'info');
    }
    renderApp();
  };

  window.p1DeleteActivity = (actId) => {
    if (blockStudent()) return;
    Storage.deleteActivity(getActiveClassId(state), actId);
    showToast('Đã xóa hoạt động', 'info');
    renderApp();
  };

  window.p1SubmitStudentRequest = (evt) => {
    evt.preventDefault();
    const fd = new FormData(evt.target);
    const classId = getActiveClassId(state);
    const sid = state.demoStudentId || Storage.getDemoStudentId(classId);
    const st = Storage.getStudents(classId).find(s => s.studentId === sid);
    Storage.addStudentRequest(classId, {
      studentId: sid,
      studentName: st ? st.fullName : sid,
      type: String(fd.get('type') || 'Khác'),
      title: String(fd.get('title') || ''),
      content: String(fd.get('content') || '')
    });
    showToast('Đã gửi yêu cầu tới Ban cán sự lớp!', 'success');
    renderApp();
  };

  window.p1ReplyStudentRequest = (evt, reqId) => {
    evt.preventDefault();
    if (blockStudent()) return;
    const reply = String(new FormData(evt.target).get('reply') || '').trim();
    if (!reply) return;
    Storage.replyStudentRequest(getActiveClassId(state), reqId, reply, 'resolved');
    showToast('Đã lưu phản hồi gửi tới sinh viên', 'success');
    renderApp();
  };

  // ULIS Connection handlers
  window.p1SetUlisTab = (t) => { state.ulisConnTab = t; renderApp(); };
  window.p1SetUlisAnnCat = (c) => { state.ulisAnnCategory = c; renderApp(); };
  window.p1SetSupportFilter = (u) => { state.ulisSupportFilter = u; renderApp(); };
  window.p1SelectSupportCat = (catId) => { state.ulisReqCat = catId; renderApp(); };

  window.p1ConvertHubToTask = (hubId) => {
    if (blockStudent()) return;
    const ann = ULIS_ANNOUNCEMENT_HUB.find(a => a.id === hubId);
    if (!ann || typeof window.p0OpenTaskModal !== 'function') return;
    const catMap = { 'Học vụ': 'hoc_tap', 'Đoàn – Hội': 'doan_hoi', 'Hoạt động sinh viên': 'hoat_dong_lop', 'Sự kiện': 'hoat_dong_lop', 'Học bổng': 'hanh_chinh' };
    window.p0OpenTaskModal(null, {
      title: ann.title,
      description: `${ann.summary}\n\nNguồn: ${ann.source}`,
      category: catMap[ann.category] || 'hanh_chinh',
      deadline: ann.deadline || offsetDateISO(5),
      attachment: ann.url,
      attachmentName: `Thong_bao_${ann.source.replace(/\s+/g, '_')}`,
      source: 'manual'
    });
  };

  window.p1SubmitSupportRequest = (evt) => {
    evt.preventDefault();
    const fd = new FormData(evt.target);
    Storage.addSupportRequest(getActiveClassId(state), {
      requesterName: state.currentUser?.fullName || 'Lớp trưởng',
      categoryId: String(fd.get('categoryId') || 'hoc_vu'),
      title: String(fd.get('title') || ''),
      description: String(fd.get('description') || '')
    });
    showToast('Đã gửi yêu cầu hỗ trợ đến đơn vị gợi ý!', 'success');
    renderApp();
  };

  window.p1UpdateSupportStatus = (reqId, status) => {
    if (blockStudent()) return;
    Storage.updateSupportRequest(getActiveClassId(state), reqId, { status });
    showToast('Đã cập nhật trạng thái yêu cầu hỗ trợ', 'success');
    renderApp();
  };

  // Leadership handlers
  window.p1SetLeadershipTab = (t) => { state.leadershipTab = t; renderApp(); };
  window.p1SetLeadershipTool = (t) => { state.leadershipTool = t; renderApp(); };
  window.p1SelectCommTpl = (id) => { state.leadershipCommId = id; renderApp(); };
  window.p1CopyCommTextarea = () => {
    const el = document.getElementById('p1-comm-textarea');
    if (el && navigator.clipboard) {
      navigator.clipboard.writeText(el.value).then(() => showToast('Đã sao chép mẫu thông điệp!', 'success'));
    }
  };

  const mutateLeadership = (fn, toastMsg) => {
    const classId = getActiveClassId(state);
    const data = Storage.getLeadershipState(classId);
    fn(data);
    Storage.saveLeadershipState(classId, data);
    if (toastMsg) showToast(toastMsg, 'success');
    renderApp();
  };

  window.p1AddGoal = (e) => {
    e.preventDefault();
    const fd = new FormData(e.target);
    mutateLeadership(d => {
      d.goals = d.goals || [];
      d.goals.unshift({ id: `goal_${Date.now()}`, period: String(fd.get('period') || 'Tháng này'), title: String(fd.get('title') || ''), metric: String(fd.get('metric') || ''), progress: 0, done: false });
    }, 'Đã thêm mục tiêu mới');
  };
  window.p1ToggleGoal = (id) => mutateLeadership(d => {
    d.goals = (d.goals || []).map(g => g.id === id ? { ...g, done: !g.done, progress: !g.done ? 100 : g.progress } : g);
  });
  window.p1UpdateGoalProgress = (id, val) => mutateLeadership(d => {
    const n = Number(val);
    d.goals = (d.goals || []).map(g => g.id === id ? { ...g, progress: n, done: n >= 100 } : g);
  });
  window.p1DeleteGoal = (id) => mutateLeadership(d => { d.goals = (d.goals || []).filter(g => g.id !== id); }, 'Đã xóa mục tiêu');

  window.p1UpdateBcsDuty = (id, duties) => mutateLeadership(d => {
    d.bcsRoles = (d.bcsRoles || []).map(r => r.id === id ? { ...r, duties } : r);
  }, 'Đã cập nhật phân vai Ban cán sự');

  window.p1AddMeeting = (e) => {
    e.preventDefault();
    const fd = new FormData(e.target);
    mutateLeadership(d => {
      d.meetings = d.meetings || [];
      d.meetings.unshift({ id: `mtg_${Date.now()}`, title: String(fd.get('title') || ''), date: String(fd.get('date') || offsetDateISO(0)), agenda: String(fd.get('agenda') || ''), minutes: String(fd.get('minutes') || ''), conclusions: String(fd.get('conclusions') || '') });
    }, 'Đã lưu biên bản họp');
  };
  window.p1DeleteMeeting = (id) => mutateLeadership(d => { d.meetings = (d.meetings || []).filter(m => m.id !== id); });

  window.p1AddProblem = (e) => {
    e.preventDefault();
    const fd = new FormData(e.target);
    mutateLeadership(d => {
      d.problems = d.problems || [];
      d.problems.unshift({ id: `prob_${Date.now()}`, title: String(fd.get('title') || ''), rootCause: String(fd.get('rootCause') || ''), solution: String(fd.get('solution') || ''), owner: String(fd.get('owner') || '') });
    }, 'Đã lưu phân tích vấn đề');
  };
  window.p1DeleteProblem = (id) => mutateLeadership(d => { d.problems = (d.problems || []).filter(p => p.id !== id); });

  window.p1AddBudgetItem = (e) => {
    e.preventDefault();
    const fd = new FormData(e.target);
    mutateLeadership(d => {
      d.eventPlan = d.eventPlan || { budgetItems: [] };
      d.eventPlan.budgetItems = d.eventPlan.budgetItems || [];
      d.eventPlan.budgetItems.push({ id: `bdg_${Date.now()}`, item: String(fd.get('item') || ''), qty: Number(fd.get('qty') || 1), unitCost: Number(fd.get('unitCost') || 0) });
    }, 'Đã thêm hạng mục ngân sách');
  };
  window.p1DeleteBudgetItem = (id) => mutateLeadership(d => {
    if (d.eventPlan) d.eventPlan.budgetItems = (d.eventPlan.budgetItems || []).filter(i => i.id !== id);
  });

  window.p1ToggleStage = (stageId) => mutateLeadership(d => {
    const arr = Array.isArray(d.completedStages) ? [...d.completedStages] : [];
    const idx = arr.indexOf(stageId);
    if (idx === -1) arr.push(stageId); else arr.splice(idx, 1);
    d.completedStages = arr;
  }, 'Đã cập nhật tiến độ lộ trình học tập');
}
