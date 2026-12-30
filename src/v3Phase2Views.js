/**
 * ULIS Class Monitor Hub - Version 3.0 Phase 2 Views (Menu 6–10)
 * 6. Administrative Processes (Workflows)
 * 7. Reports & Analytics (Surveys & Unit Performance)
 * 8. Knowledge Base & FAQ (linked live to Smart Assistant)
 * 9. User, Role & Organization (Super Admin only)
 * 10. System Settings, Routing Config, Banner, Audit Log, Data & Integrations (Super Admin only)
 * Strict Helvetica + Zero-Yellow Palette. FontAwesome 6 Free icons only.
 */

import {
  ADMIN_UNITS,
  ADMIN_UNIT_MAP,
  REQUEST_CATEGORIES,
  getAdminUnitForUser
} from './v3Data.js';
import {
  PERMISSION_MODULES,
  PERMISSION_ROLES
} from './v3Phase2Data.js';
import { escHtml } from './p0Views.js';
import { offsetDateISO } from './p0Data.js';

function safeUrl(url) {
  const t = String(url || '').trim();
  return /^https?:\/\//i.test(t) ? t : '';
}

function formatViDateTime(iso) {
  if (!iso) return '—';
  const d = new Date(iso);
  if (isNaN(d.getTime())) return '—';
  return `${String(d.getHours()).padStart(2, '0')}:${String(d.getMinutes()).padStart(2, '0')} · ${String(d.getDate()).padStart(2, '0')}/${String(d.getMonth() + 1).padStart(2, '0')}/${d.getFullYear()}`;
}

function formatViDate(iso) {
  if (!iso) return '—';
  const p = String(iso).slice(0, 10).split('-');
  return p.length === 3 ? `${p[2]}/${p[1]}/${p[0]}` : escHtml(iso);
}

function renderHeader(unit, title, desc, rightHtml = '') {
  return `
    <div class="bg-[#003B71] rounded-2xl p-5 text-white shadow-md flex flex-col lg:flex-row lg:items-center justify-between gap-4">
      <div class="space-y-1.5">
        <div class="inline-flex items-center gap-2 px-2.5 py-1 rounded-md bg-white/15 border border-white/25 text-blue-100 text-[11px] font-bold uppercase tracking-wider">
          <i class="${unit.icon}"></i>
          <span>${escHtml(unit.shortName)} · ${escHtml(unit.scopeLabel)}</span>
        </div>
        <h1 class="text-xl sm:text-2xl font-bold tracking-tight">${escHtml(title)}</h1>
        <p class="text-xs text-blue-100 max-w-2xl">${escHtml(desc)}</p>
      </div>
      ${rightHtml ? `<div class="shrink-0 flex flex-wrap items-center gap-2">${rightHtml}</div>` : ''}
    </div>
  `;
}

function renderSuperAdminDenied(unit) {
  return `
    <div class="max-w-3xl mx-auto bg-white rounded-2xl border border-red-200 p-8 text-center shadow-xs space-y-3">
      <div class="w-12 h-12 rounded-xl bg-red-50 text-red-600 flex items-center justify-center text-xl mx-auto">
        <i class="fa-solid fa-lock"></i>
      </div>
      <h2 class="text-lg font-bold text-slate-900">Khu vực chỉ dành cho Super Admin</h2>
      <p class="text-xs text-slate-600">Tài khoản hiện tại (<strong>${escHtml(unit?.shortName || 'Đơn vị')}</strong>) không có quyền truy cập cấu hình toàn hệ thống và phân quyền. Vui lòng chuyển sang tài khoản <strong>Super Admin</strong> để thao tác.</p>
      <button type="button" onclick="window.v3GoView('admin_dashboard')" class="px-4 py-2 bg-[#003B71] text-white text-xs font-bold rounded-lg cursor-pointer">Quay về Dashboard</button>
    </div>
  `;
}

// -------------------------------------------------------------
// MENU 6: ADMINISTRATIVE PROCESSES (WORKFLOWS)
// -------------------------------------------------------------
export function renderAdminWorkflowsV3(ctx) {
  const { Storage, state } = ctx;
  const unit = getAdminUnitForUser(state.currentUser) || ADMIN_UNIT_MAP.super_admin;
  const workflows = Storage.getWorkflows();
  const activeWf = workflows.find(w => w.id === state.v3ActiveWfId) || workflows[0] || null;
  const stepBadge = {
    pending: { label: 'Chờ xử lý', cls: 'bg-slate-100 text-slate-600 border-slate-300' },
    in_progress: { label: 'Đang thực hiện', cls: 'bg-indigo-50 text-indigo-700 border-indigo-200' },
    done: { label: 'Đã duyệt', cls: 'bg-emerald-50 text-emerald-700 border-emerald-200' }
  };

  return `
    <div class="max-w-7xl mx-auto space-y-5">
      ${renderHeader(
        unit,
        '6. Quản lý quy trình hành chính',
        'Theo dõi tiến độ từng bước xử lý, phân công đơn vị phụ trách và lưu trữ lịch sử phối hợp phê duyệt.',
        `<button type="button" onclick="window.v3p2OpenNewWorkflowModal()" class="px-4 py-2 bg-white text-[#003B71] hover:bg-blue-50 text-xs font-bold rounded-lg shadow-xs cursor-pointer"><i class="fa-solid fa-plus mr-1.5"></i>Thêm quy trình</button>`
      )}

      <!-- Required Disclaimer Banner -->
      <div class="bg-sky-50 border border-sky-200 rounded-xl px-4 py-3 text-xs text-sky-900 flex items-start gap-2.5">
        <i class="fa-solid fa-circle-info text-[#0284C7] mt-0.5 shrink-0"></i>
        <span><strong>Lưu ý pháp lý:</strong> Hệ thống hỗ trợ theo dõi và phối hợp quy trình, không thay thế các quy trình phê duyệt chính thức của Nhà trường.</span>
      </div>

      <div class="grid grid-cols-1 lg:grid-cols-12 gap-5 items-start">
        <div class="lg:col-span-4 space-y-2.5">
          ${workflows.map(wf => {
            const doneCount = wf.steps.filter(s => s.status === 'done').length;
            const pct = wf.steps.length ? Math.round((doneCount / wf.steps.length) * 100) : 0;
            const isSel = activeWf && activeWf.id === wf.id;
            const u = ADMIN_UNIT_MAP[wf.ownerUnitId];
            return `
              <button type="button" onclick="window.v3p2SelectWf('${wf.id}')" class="w-full text-left p-4 rounded-xl border transition-all cursor-pointer space-y-2 ${isSel ? 'bg-blue-50/70 border-[#003B71] shadow-xs' : 'bg-white border-slate-200 hover:bg-slate-50'}">
                <div class="flex items-center justify-between gap-2">
                  <span class="px-2 py-0.5 text-[10px] font-bold rounded border ${u?.softBadgeClass || 'bg-slate-100 text-slate-700'}">${escHtml(u?.shortName || wf.ownerUnitId)}</span>
                  <span class="text-[11px] font-bold font-mono-num text-[#003B71]">${doneCount}/${wf.steps.length} bước</span>
                </div>
                <div class="text-xs font-bold text-slate-900 leading-snug">${escHtml(wf.name)}</div>
                <div class="h-1.5 bg-slate-100 rounded-full overflow-hidden">
                  <div class="h-full bg-[#059669] rounded-full" style="width:${pct}%"></div>
                </div>
              </button>
            `;
          }).join('')}
        </div>

        <div class="lg:col-span-8 bg-white rounded-xl border border-slate-200 shadow-xs overflow-hidden">
          ${!activeWf ? `<div class="p-10 text-center text-xs text-slate-500">Chưa có quy trình nào.</div>` : `
            <div class="p-5 border-b border-slate-100 bg-slate-50 flex flex-wrap items-start justify-between gap-3">
              <div>
                <div class="text-[11px] font-bold text-[#1D4ED8] uppercase tracking-wider">${escHtml(activeWf.category)} · SLA ${activeWf.slaHours}h</div>
                <h2 class="text-base font-bold text-slate-900 mt-0.5">${escHtml(activeWf.name)}</h2>
              </div>
              <button type="button" onclick="window.v3p2AddWfStep('${activeWf.id}')" class="px-3 py-1.5 bg-[#003B71] text-white text-xs font-bold rounded-lg cursor-pointer">+ Thêm bước</button>
            </div>
            <div class="p-5 space-y-3">
              ${activeWf.steps.map((st, idx) => {
                const sb = stepBadge[st.status] || stepBadge.pending;
                return `
                  <div class="border border-slate-200 rounded-xl p-4 space-y-2">
                    <div class="flex flex-wrap items-center justify-between gap-2">
                      <div class="flex items-center gap-2.5">
                        <span class="w-6 h-6 rounded-full bg-[#003B71] text-white text-xs font-bold flex items-center justify-center font-mono-num">${idx + 1}</span>
                        <div>
                          <div class="text-xs font-bold text-slate-900">${escHtml(st.title)}</div>
                          <div class="text-[11px] text-slate-500">Phụ trách: <strong>${escHtml(st.owner)}</strong></div>
                        </div>
                      </div>
                      <select onchange="window.v3p2UpdateWfStep('${activeWf.id}', '${st.id}', this.value)" class="px-2.5 py-1 text-[11px] font-bold rounded-lg border cursor-pointer ${sb.cls}">
                        <option value="pending" ${st.status === 'pending' ? 'selected' : ''}>Chờ xử lý</option>
                        <option value="in_progress" ${st.status === 'in_progress' ? 'selected' : ''}>Đang thực hiện</option>
                        <option value="done" ${st.status === 'done' ? 'selected' : ''}>Đã duyệt</option>
                      </select>
                    </div>
                    <form onsubmit="window.v3p2SaveWfNote(event, '${activeWf.id}', '${st.id}')" class="flex gap-2">
                      <input name="note" value="${escHtml(st.note || '')}" placeholder="Ghi nhận kết quả / biên bản xử lý bước này..." class="flex-1 px-3 py-1.5 text-xs border border-slate-200 rounded-lg bg-slate-50 focus:bg-white">
                      <button type="submit" class="px-3 py-1.5 bg-slate-100 hover:bg-slate-200 text-slate-700 text-xs font-bold rounded-lg cursor-pointer">Lưu</button>
                    </form>
                  </div>
                `;
              }).join('')}
            </div>
            <div class="p-5 bg-slate-50 border-t border-slate-100 space-y-2">
              <div class="text-xs font-bold text-slate-800 uppercase tracking-wider">Lịch sử phê duyệt (${(activeWf.history || []).length})</div>
              ${[...(activeWf.history || [])].reverse().map(h => `
                <div class="text-xs flex items-start gap-2">
                  <span class="w-2 h-2 rounded-full bg-[#1D4ED8] mt-1.5 shrink-0"></span>
                  <div><strong class="text-slate-900">${escHtml(h.actor)}:</strong> ${escHtml(h.action)} <span class="text-[10px] text-slate-400 font-mono-num ml-1">${formatViDateTime(h.at)}</span></div>
                </div>
              `).join('')}
            </div>
          `}
        </div>
      </div>
    </div>
  `;
}

// -------------------------------------------------------------
// MENU 7: REPORTS & ANALYTICS (Surveys + Unit Performance)
// -------------------------------------------------------------
export function renderAdminAnalyticsV3(ctx) {
  const { Storage, state } = ctx;
  const unit = getAdminUnitForUser(state.currentUser) || ADMIN_UNIT_MAP.super_admin;
  const tab = state.v3AnalyticsTab || 'surveys';
  const surveys = Storage.getInstSurveys();
  const unitPerf = Storage.getUnitPerformanceStats();

  let body = '';
  if (tab === 'surveys') {
    const allResp = surveys.flatMap(s => s.responses || []);
    const avgRating = allResp.length > 0 ? (allResp.reduce((a, r) => a + r.rating, 0) / allResp.length).toFixed(1) : '0.0';
    const satPct = allResp.length > 0 ? Math.round((allResp.filter(r => r.rating >= 4).length / allResp.length) * 100) : 0;
    const topicCounts = {};
    allResp.forEach(r => { topicCounts[r.topic] = (topicCounts[r.topic] || 0) + 1; });
    const topTopics = Object.entries(topicCounts).sort((a, b) => b[1] - a[1]);
    const maxTopic = Math.max(1, ...topTopics.map(t => t[1]));

    body = `
      <div class="space-y-5">
        <div class="grid grid-cols-1 sm:grid-cols-3 gap-4">
          <div class="bg-white rounded-xl border border-slate-200 p-4 shadow-xs">
            <div class="text-xs font-bold text-slate-500 uppercase">Tổng phản hồi khảo sát</div>
            <div class="text-2xl font-black text-slate-900 mt-1 font-mono-num">${allResp.length}</div>
          </div>
          <div class="bg-white rounded-xl border border-slate-200 p-4 shadow-xs">
            <div class="text-xs font-bold text-slate-500 uppercase">Tỷ lệ hài lòng (4–5/5)</div>
            <div class="text-2xl font-black text-emerald-700 mt-1 font-mono-num">${satPct}%</div>
          </div>
          <div class="bg-white rounded-xl border border-slate-200 p-4 shadow-xs">
            <div class="text-xs font-bold text-slate-500 uppercase">Điểm trung bình</div>
            <div class="text-2xl font-black text-[#003B71] mt-1 font-mono-num">${avgRating} <span class="text-sm text-slate-500">/ 5.0</span></div>
          </div>
        </div>

        <div class="grid grid-cols-1 lg:grid-cols-12 gap-5">
          <div class="lg:col-span-5 bg-white rounded-xl border border-slate-200 p-5 shadow-xs space-y-3">
            <h2 class="text-sm font-bold text-slate-900">Chủ đề sinh viên quan tâm nhất</h2>
            <div class="space-y-2.5">
              ${topTopics.map(([t, cnt], idx) => {
                const cols = ['#003B71', '#1D4ED8', '#0284C7', '#4F46E5', '#059669'];
                return `
                  <div class="space-y-1 text-xs">
                    <div class="flex justify-between font-semibold text-slate-700"><span>${escHtml(t)}</span><span class="font-mono-num">${cnt}</span></div>
                    <div class="h-2 bg-slate-100 rounded-full overflow-hidden">
                      <div class="h-full rounded-full" style="width:${Math.round((cnt / maxTopic) * 100)}%; background-color:${cols[idx % cols.length]}"></div>
                    </div>
                  </div>
                `;
              }).join('')}
            </div>
          </div>

          <div class="lg:col-span-7 space-y-4">
            ${surveys.map(s => {
              const rs = s.responses || [];
              const sAvg = rs.length ? (rs.reduce((a, r) => a + r.rating, 0) / rs.length).toFixed(1) : '—';
              return `
                <div class="bg-white rounded-xl border border-slate-200 p-5 shadow-xs space-y-3">
                  <div class="flex flex-wrap items-start justify-between gap-2">
                    <div>
                      <span class="px-2 py-0.5 text-[10px] font-bold rounded bg-blue-50 text-[#003B71] border border-blue-200">${escHtml(s.targetValue)}</span>
                      <h3 class="text-sm font-bold text-slate-900 mt-1">${escHtml(s.title)}</h3>
                      <div class="text-[11px] text-slate-500 font-mono-num">Hạn: ${formatViDate(s.deadline)} · ${rs.length} lượt phản hồi · TB ${sAvg}/5</div>
                    </div>
                    <button type="button" onclick="window.v3p2AddSurveySampleResp('${s.id}')" class="px-2.5 py-1.5 bg-sky-50 hover:bg-sky-100 text-sky-800 border border-sky-200 text-[11px] font-bold rounded-lg cursor-pointer">
                      + Ghi nhận phản hồi thử
                    </button>
                  </div>
                  <div class="space-y-1.5">
                    ${rs.slice(0, 3).map(r => `
                      <div class="text-xs bg-slate-50 border border-slate-100 rounded-lg px-3 py-2 flex items-start justify-between gap-2">
                        <span class="text-slate-700">"${escHtml(r.comment)}"</span>
                        <span class="px-1.5 py-0.5 rounded bg-emerald-50 text-emerald-700 font-bold text-[10px] font-mono-num shrink-0">${r.rating}/5</span>
                      </div>
                    `).join('')}
                  </div>
                </div>
              `;
            }).join('')}
          </div>
        </div>
      </div>
    `;
  } else {
    body = `
      <div class="space-y-5">
        <div class="bg-white rounded-xl border border-slate-200 shadow-xs overflow-hidden">
          <div class="px-5 py-3.5 border-b border-slate-100">
            <h2 class="text-sm font-bold text-slate-900">Bảng đánh giá hiệu suất xử lý theo từng Đơn vị</h2>
            <p class="text-xs text-slate-500">Tổng hợp kết hợp dữ liệu thực tế trong Request Center và chỉ số vận hành định kỳ.</p>
          </div>
          <div class="overflow-x-auto">
            <table class="w-full text-xs">
              <thead class="bg-slate-50 border-b border-slate-200 text-slate-600 uppercase text-[10px]">
                <tr>
                  <th class="px-4 py-3 text-left">Đơn vị phụ trách</th>
                  <th class="px-4 py-3 text-center">Tổng tiếp nhận</th>
                  <th class="px-4 py-3 text-center">Tỷ lệ hoàn thành</th>
                  <th class="px-4 py-3 text-center">TG xử lý TB</th>
                  <th class="px-4 py-3 text-center">Quá hạn SLA</th>
                  <th class="px-4 py-3 text-center">Tỷ lệ chuyển tiếp</th>
                  <th class="px-4 py-3 text-center">Điểm hài lòng SV</th>
                </tr>
              </thead>
              <tbody class="divide-y divide-slate-100">
                ${unitPerf.map(u => `
                  <tr class="hover:bg-slate-50">
                    <td class="px-4 py-3 font-bold text-slate-900 flex items-center gap-2">
                      <span class="w-2.5 h-2.5 rounded-full" style="background-color:${u.accentColor}"></span>
                      ${escHtml(u.unitName)}
                    </td>
                    <td class="px-4 py-3 text-center font-mono-num font-bold">${u.total}</td>
                    <td class="px-4 py-3 text-center">
                      <div class="font-mono-num font-bold text-emerald-700">${u.successRate}%</div>
                      <div class="w-16 h-1.5 bg-slate-100 rounded-full mx-auto mt-1 overflow-hidden">
                        <div class="h-full bg-[#059669] rounded-full" style="width:${u.successRate}%"></div>
                      </div>
                    </td>
                    <td class="px-4 py-3 text-center font-mono-num text-slate-700">${u.avgHours} giờ</td>
                    <td class="px-4 py-3 text-center font-mono-num">
                      <span class="px-2 py-0.5 rounded font-bold ${u.overdue > 0 ? 'bg-red-100 text-red-700' : 'bg-emerald-50 text-emerald-700'}">${u.overdue}</span>
                    </td>
                    <td class="px-4 py-3 text-center font-mono-num text-slate-700">${u.forwardRate}%</td>
                    <td class="px-4 py-3 text-center font-mono-num font-bold text-[#003B71]">${u.satisfaction.toFixed(1)} / 5.0</td>
                  </tr>
                `).join('')}
              </tbody>
            </table>
          </div>
        </div>
      </div>
    `;
  }

  return `
    <div class="max-w-7xl mx-auto space-y-5">
      ${renderHeader(
        unit,
        '7. Báo cáo, Khảo sát & Phân tích hiệu suất',
        'Phân tích phản hồi sinh viên toàn trường và đo lường KPI xử lý yêu cầu của từng đơn vị phòng ban.',
        tab === 'surveys'
          ? `<button type="button" onclick="window.v3p2OpenNewSurveyModal()" class="px-4 py-2 bg-white text-[#003B71] hover:bg-blue-50 text-xs font-bold rounded-lg cursor-pointer"><i class="fa-solid fa-plus mr-1.5"></i>Tạo khảo sát mới</button>`
          : ''
      )}
      <div class="bg-white rounded-xl border border-slate-200 p-1.5 inline-flex gap-1 shadow-xs">
        <button type="button" onclick="window.v3p2SetAnalyticsTab('surveys')" class="px-4 py-2 rounded-lg text-xs font-bold cursor-pointer ${tab === 'surveys' ? 'bg-[#003B71] text-white' : 'text-slate-600 hover:bg-slate-100'}">Khảo sát & Phản hồi</button>
        <button type="button" onclick="window.v3p2SetAnalyticsTab('performance')" class="px-4 py-2 rounded-lg text-xs font-bold cursor-pointer ${tab === 'performance' ? 'bg-[#003B71] text-white' : 'text-slate-600 hover:bg-slate-100'}">Hiệu suất đơn vị</button>
      </div>
      ${body}
    </div>
  `;
}

// -------------------------------------------------------------
// MENU 8: KNOWLEDGE BASE & FAQ (Linked live to Smart Assistant)
// -------------------------------------------------------------
export function renderAdminKbV3(ctx) {
  const { Storage, state } = ctx;
  const unit = getAdminUnitForUser(state.currentUser) || ADMIN_UNIT_MAP.super_admin;
  const allKb = Storage.getKnowledgeBase();
  const q = (state.v3KbSearch || '').trim().toLowerCase();
  const filtered = q ? allKb.filter(k => `${k.title} ${k.question} ${k.answer} ${k.category}`.toLowerCase().includes(q)) : allKb;
  const activeCount = allKb.filter(k => k.active).length;

  return `
    <div class="max-w-7xl mx-auto space-y-5">
      ${renderHeader(
        unit,
        '8. Kho tri thức & Câu hỏi thường gặp (FAQ)',
        'Mọi hướng dẫn, quy định được kích hoạt tại đây sẽ tự động nạp vào Trợ lý thông minh AI để trả lời Lớp trưởng & Sinh viên.',
        `<button type="button" onclick="window.v3p2OpenKbModal()" class="px-4 py-2 bg-white text-[#003B71] hover:bg-blue-50 text-xs font-bold rounded-lg cursor-pointer"><i class="fa-solid fa-plus mr-1.5"></i>Thêm bài viết KB</button>`
      )}

      <div class="bg-emerald-50 border border-emerald-200 rounded-xl px-4 py-2.5 text-xs text-emerald-900 flex flex-wrap items-center justify-between gap-2">
        <span><i class="fa-solid fa-wand-magic-sparkles text-emerald-600 mr-1.5"></i><strong>Đã đồng bộ trực tiếp với Smart Assistant AI:</strong> ${activeCount}/${allKb.length} mục đang được kích hoạt làm dữ liệu trả lời chuẩn.</span>
        <button type="button" onclick="window.v3SwitchPersona('loptruong_23e12'); setTimeout(()=>window.p0GoToView('assistant'),50);" class="text-xs font-bold text-emerald-800 hover:underline cursor-pointer">Thử hỏi Trợ lý AI →</button>
      </div>

      <div class="bg-white rounded-xl border border-slate-200 p-3.5 shadow-xs">
        <input type="text" value="${escHtml(state.v3KbSearch || '')}" oninput="window.v3p2SetKbSearch(this.value)" placeholder="Tìm kiếm quy định, câu hỏi thường gặp..." class="w-full px-3.5 py-2 text-xs border border-slate-300 rounded-lg focus:outline-none focus:border-[#1D4ED8]">
      </div>

      <div class="grid grid-cols-1 lg:grid-cols-2 gap-4">
        ${filtered.map(k => {
          const url = safeUrl(k.formLink);
          return `
            <div class="bg-white rounded-xl border border-slate-200 p-5 shadow-xs flex flex-col justify-between space-y-3">
              <div class="space-y-2">
                <div class="flex flex-wrap items-center justify-between gap-2">
                  <div class="flex flex-wrap items-center gap-1.5">
                    <span class="px-2 py-0.5 text-[10px] font-bold rounded bg-blue-50 text-[#003B71] border border-blue-200">${escHtml(k.category)}</span>
                    <span class="px-2 py-0.5 text-[10px] font-semibold rounded bg-slate-100 text-slate-600">${escHtml(k.unitName)}</span>
                  </div>
                  <span class="px-2 py-0.5 text-[10px] font-bold rounded border ${k.active ? 'bg-emerald-50 text-emerald-700 border-emerald-200' : 'bg-slate-100 text-slate-500 border-slate-300'}">
                    ${k.active ? 'Đang đồng bộ AI' : 'Tạm ẩn'}
                  </span>
                </div>
                <h3 class="text-sm font-bold text-slate-900">${escHtml(k.title)}</h3>
                <div class="text-xs font-semibold text-[#1D4ED8]">Hỏi: ${escHtml(k.question)}</div>
                <p class="text-xs text-slate-600 leading-relaxed">${escHtml(k.answer)}</p>
                ${url ? `<a href="${escHtml(url)}" target="_blank" rel="noopener noreferrer" class="text-[11px] font-bold text-[#1D4ED8] hover:underline inline-block"><i class="fa-solid fa-link mr-1"></i>Biểu mẫu / Quy định đính kèm</a>` : ''}
              </div>
              <div class="pt-3 border-t border-slate-100 flex items-center justify-end gap-2">
                <button type="button" onclick="window.v3p2ToggleKb('${k.id}')" class="px-2.5 py-1.5 text-[11px] font-bold rounded-lg bg-slate-100 hover:bg-slate-200 text-slate-700 cursor-pointer">${k.active ? 'Tạm ẩn' : 'Kích hoạt AI'}</button>
                <button type="button" onclick="window.v3p2OpenKbModal('${k.id}')" class="px-2.5 py-1.5 text-[11px] font-bold rounded-lg bg-blue-50 text-[#003B71] cursor-pointer">Sửa</button>
                <button type="button" onclick="window.v3p2DeleteKb('${k.id}')" class="px-2.5 py-1.5 text-[11px] font-bold rounded-lg bg-red-50 text-red-700 cursor-pointer">Xóa</button>
              </div>
            </div>
          `;
        }).join('')}
      </div>
    </div>
  `;
}

// -------------------------------------------------------------
// MENU 9: USER, ROLE & ORGANIZATION (SUPER ADMIN ONLY)
// -------------------------------------------------------------
export function renderAdminOrgsV3(ctx) {
  const { Storage, state } = ctx;
  const unit = getAdminUnitForUser(state.currentUser) || ADMIN_UNIT_MAP.super_admin;
  if (!unit.isSuperAdmin) return renderSuperAdminDenied(unit);

  const tab = state.v3OrgsTab || 'users';
  const users = Storage.getUsers();
  const matrix = Storage.getPermissionMatrix();
  const orgs = Storage.getOrgUnits();

  let body = '';
  if (tab === 'users') {
    body = `
      <div class="bg-white rounded-xl border border-slate-200 shadow-xs overflow-hidden">
        <div class="px-5 py-3.5 border-b border-slate-100 flex flex-wrap items-center justify-between gap-2">
          <h2 class="text-sm font-bold text-slate-900">Danh sách tài khoản toàn hệ thống (${users.length})</h2>
          <button type="button" onclick="window.v3p2OpenAddUserModal()" class="px-3 py-1.5 bg-[#003B71] text-white text-xs font-bold rounded-lg cursor-pointer">+ Tạo tài khoản</button>
        </div>
        <div class="overflow-x-auto">
          <table class="w-full text-xs">
            <thead class="bg-slate-50 border-b border-slate-200 text-slate-600 uppercase text-[10px]">
              <tr>
                <th class="px-4 py-3 text-left">Họ tên / Tài khoản</th>
                <th class="px-4 py-3 text-left">Vai trò / Đơn vị</th>
                <th class="px-4 py-3 text-left">Lớp / Khoa</th>
                <th class="px-4 py-3 text-center">Trạng thái</th>
                <th class="px-4 py-3 text-right">Thao tác</th>
              </tr>
            </thead>
            <tbody class="divide-y divide-slate-100">
              ${users.map(u => {
                const statusBadge = u.status === 'locked'
                  ? `<span class="px-2 py-0.5 text-[10px] font-bold rounded bg-red-100 text-red-700 border border-red-200">Đã khóa</span>`
                  : u.status === 'pending'
                    ? `<span class="px-2 py-0.5 text-[10px] font-bold rounded bg-indigo-50 text-indigo-700 border border-indigo-200">Chờ duyệt</span>`
                    : `<span class="px-2 py-0.5 text-[10px] font-bold rounded bg-emerald-50 text-emerald-700 border border-emerald-200">Hoạt động</span>`;
                return `
                  <tr class="hover:bg-slate-50">
                    <td class="px-4 py-3">
                      <div class="font-bold text-slate-900">${escHtml(u.fullName)}</div>
                      <div class="text-[11px] text-slate-500 font-mono-num">${escHtml(u.username)} · ${escHtml(u.studentId || '')}</div>
                    </td>
                    <td class="px-4 py-3">
                      <span class="px-2 py-0.5 text-[10px] font-bold rounded bg-blue-50 text-[#003B71] border border-blue-200">
                        ${u.role === 'admin' ? (ADMIN_UNIT_MAP[u.adminUnitId]?.shortName || 'Admin') : u.role === 'student' ? 'Sinh viên' : 'Lớp trưởng'}
                      </span>
                    </td>
                    <td class="px-4 py-3 text-slate-600">${escHtml(u.classId || '')} · ${escHtml(u.faculty || '')}</td>
                    <td class="px-4 py-3 text-center">${statusBadge}</td>
                    <td class="px-4 py-3 text-right whitespace-nowrap">
                      ${u.status !== 'verified' ? `<button type="button" onclick="window.v3p2SetUserStatus('${escHtml(u.username)}', 'verified')" class="px-2 py-1 text-[10px] font-bold rounded bg-emerald-600 text-white cursor-pointer mr-1">Duyệt / Mở</button>` : ''}
                      ${u.status !== 'locked' && u.username !== 'superadmin_ulis' ? `<button type="button" onclick="window.v3p2SetUserStatus('${escHtml(u.username)}', 'locked')" class="px-2 py-1 text-[10px] font-bold rounded bg-red-50 text-red-700 border border-red-200 cursor-pointer">Khóa</button>` : ''}
                    </td>
                  </tr>
                `;
              }).join('')}
            </tbody>
          </table>
        </div>
      </div>
    `;
  } else if (tab === 'matrix') {
    body = `
      <div class="bg-white rounded-xl border border-slate-200 shadow-xs overflow-hidden">
        <div class="px-5 py-3.5 border-b border-slate-100">
          <h2 class="text-sm font-bold text-slate-900">Ma trận phân quyền RBAC (9 nhóm vai trò)</h2>
          <p class="text-xs text-slate-500">Nhấn vào từng ô để bật/tắt quyền hạn. Thay đổi được ghi nhận ngay vào Audit Log.</p>
        </div>
        <div class="overflow-x-auto">
          <table class="w-full text-[11px]">
            <thead class="bg-slate-50 border-b border-slate-200 text-slate-600">
              <tr>
                <th class="px-3 py-3 text-left sticky left-0 bg-slate-50">Chức năng / Quyền</th>
                ${PERMISSION_ROLES.map(r => `<th class="px-2 py-3 text-center min-w-[82px]">${escHtml(r.label)}</th>`).join('')}
              </tr>
            </thead>
            <tbody class="divide-y divide-slate-100">
              ${PERMISSION_MODULES.map(m => `
                <tr class="hover:bg-slate-50">
                  <td class="px-3 py-2.5 font-semibold text-slate-800 sticky left-0 bg-white">${escHtml(m.label)}</td>
                  ${PERMISSION_ROLES.map(r => {
                    const checked = (matrix[r.id] || []).includes(m.id);
                    const disabled = r.id === 'super_admin' && (m.id === 'manage_users' || m.id === 'system_settings');
                    return `
                      <td class="px-2 py-2.5 text-center">
                        <input type="checkbox" ${checked ? 'checked' : ''} ${disabled ? 'disabled' : ''} onchange="window.v3p2TogglePermission('${r.id}', '${m.id}')" class="w-4 h-4 accent-[#003B71] cursor-pointer">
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
  } else {
    body = `
      <div class="bg-white rounded-xl border border-slate-200 shadow-xs overflow-hidden">
        <div class="px-5 py-3.5 border-b border-slate-100 flex items-center justify-between">
          <h2 class="text-sm font-bold text-slate-900">Cây cơ cấu tổ chức Khoa / Phòng ban / Đơn vị (${orgs.length})</h2>
          <button type="button" onclick="window.v3p2OpenAddOrgModal()" class="px-3 py-1.5 bg-[#003B71] text-white text-xs font-bold rounded-lg cursor-pointer">+ Thêm đơn vị</button>
        </div>
        <div class="divide-y divide-slate-100">
          ${orgs.map(o => `
            <div class="px-5 py-3.5 flex flex-wrap items-center justify-between gap-3 text-xs">
              <div class="space-y-0.5">
                <div class="flex items-center gap-2">
                  <span class="font-bold text-slate-900">${escHtml(o.name)}</span>
                  <span class="px-2 py-0.5 text-[10px] font-bold rounded bg-blue-50 text-[#003B71] border border-blue-200">${escHtml(o.type)}</span>
                </div>
                <div class="text-[11px] text-slate-500">Trực thuộc: ${escHtml(o.parent)} · Phụ trách: <strong>${escHtml(o.head)}</strong> · ${escHtml(o.contact)}</div>
              </div>
              <button type="button" onclick="window.v3p2DeleteOrg('${o.id}')" class="px-2.5 py-1 text-[11px] font-bold rounded bg-red-50 text-red-700 cursor-pointer">Xóa</button>
            </div>
          `).join('')}
        </div>
      </div>
    `;
  }

  return `
    <div class="max-w-7xl mx-auto space-y-5">
      ${renderHeader(unit, '9. Người dùng, Vai trò & Cơ cấu tổ chức', 'Quản trị toàn bộ tài khoản, ma trận phân quyền RBAC 9 nhóm vai trò và cây đơn vị trường Đại học Ngoại ngữ.')}
      <div class="bg-white rounded-xl border border-slate-200 p-1.5 inline-flex flex-wrap gap-1 shadow-xs">
        <button type="button" onclick="window.v3p2SetOrgsTab('users')" class="px-4 py-2 rounded-lg text-xs font-bold cursor-pointer ${tab === 'users' ? 'bg-[#003B71] text-white' : 'text-slate-600 hover:bg-slate-100'}">Người dùng</button>
        <button type="button" onclick="window.v3p2SetOrgsTab('matrix')" class="px-4 py-2 rounded-lg text-xs font-bold cursor-pointer ${tab === 'matrix' ? 'bg-[#003B71] text-white' : 'text-slate-600 hover:bg-slate-100'}">Ma trận phân quyền</button>
        <button type="button" onclick="window.v3p2SetOrgsTab('orgs')" class="px-4 py-2 rounded-lg text-xs font-bold cursor-pointer ${tab === 'orgs' ? 'bg-[#003B71] text-white' : 'text-slate-600 hover:bg-slate-100'}">Cơ cấu đơn vị</button>
      </div>
      ${body}
    </div>
  `;
}

// -------------------------------------------------------------
// MENU 10: SYSTEM SETTINGS & AUDIT LOG (SUPER ADMIN ONLY)
// -------------------------------------------------------------
export function renderAdminSettingsV3(ctx) {
  const { Storage, state } = ctx;
  const unit = getAdminUnitForUser(state.currentUser) || ADMIN_UNIT_MAP.super_admin;
  if (!unit.isSuperAdmin) return renderSuperAdminDenied(unit);

  const tab = state.v3SettingsTab || 'routing';
  const rules = Storage.getRoutingRules();
  const banner = Storage.getSystemBanner();
  const logs = Storage.getAuditLogs();
  const integrations = Storage.getIntegrations();

  let body = '';
  if (tab === 'routing') {
    body = `
      <div class="bg-white rounded-xl border border-slate-200 shadow-xs overflow-hidden">
        <div class="px-5 py-3.5 border-b border-slate-100">
          <h2 class="text-sm font-bold text-slate-900">Cấu hình quy tắc phân luồng tự động & SLA</h2>
          <p class="text-xs text-slate-500">Bật/tắt hoặc điều chỉnh thời hạn SLA trực tiếp. Áp dụng ngay cho Request Center và Menu 3.</p>
        </div>
        <div class="divide-y divide-slate-100">
          ${rules.map(r => `
            <div class="p-4 flex flex-col md:flex-row md:items-center justify-between gap-3 text-xs">
              <div class="space-y-1 flex-1">
                <div class="flex items-center gap-2">
                  <input type="checkbox" ${r.enabled ? 'checked' : ''} onchange="window.v3p2ToggleRule('${r.id}')" class="w-4 h-4 accent-[#003B71] cursor-pointer">
                  <span class="font-bold text-slate-900">${escHtml(r.name)}</span>
                </div>
                <div class="text-[11px] text-slate-500 pl-6">Từ khóa: ${escHtml(r.keywords.join(', '))}</div>
              </div>
              <div class="flex items-center gap-2 shrink-0">
                <select onchange="window.v3p2UpdateRuleUnit('${r.id}', this.value)" class="px-2 py-1.5 border border-slate-300 rounded-lg bg-white text-[11px] font-semibold">
                  ${ADMIN_UNITS.filter(u => !u.isSuperAdmin).map(u => `<option value="${u.id}" ${u.id === r.targetUnitId ? 'selected' : ''}>${escHtml(u.shortName)}</option>`).join('')}
                </select>
                <div class="flex items-center gap-1">
                  <span class="text-slate-500">SLA:</span>
                  <input type="number" min="6" max="240" value="${r.slaHours}" onchange="window.v3p2UpdateRuleSla('${r.id}', this.value)" class="w-16 px-2 py-1.5 border border-slate-300 rounded-lg text-[11px] font-mono-num text-center">
                  <span class="text-slate-500">h</span>
                </div>
              </div>
            </div>
          `).join('')}
        </div>
      </div>
    `;
  } else if (tab === 'banner') {
    body = `
      <div class="bg-white rounded-xl border border-slate-200 p-5 shadow-xs space-y-4 max-w-2xl">
        <h2 class="text-sm font-bold text-slate-900">Phát thông báo hệ thống / bảo trì</h2>
        <p class="text-xs text-slate-500">Thông báo hiển thị thành thanh banner nổi bật ở đầu màn hình làm việc của tất cả người dùng.</p>
        <form onsubmit="window.v3p2SaveBanner(event)" class="space-y-3 text-xs">
          <label class="flex items-center gap-2 font-bold text-slate-800 cursor-pointer">
            <input type="checkbox" name="active" ${banner.active ? 'checked' : ''} class="w-4 h-4 accent-[#003B71]">
            Kích hoạt hiển thị banner hệ thống
          </label>
          <select name="severity" class="w-full px-3 py-2 border border-slate-300 rounded-lg bg-white">
            <option value="info" ${banner.severity === 'info' ? 'selected' : ''}>Thông tin (Xanh dương)</option>
            <option value="critical" ${banner.severity === 'critical' ? 'selected' : ''}>Cảnh báo bảo trì (Đỏ)</option>
          </select>
          <textarea name="message" rows="3" placeholder="VD: Hệ thống sẽ bảo trì nâng cấp định kỳ từ 23:00–23:30 Chủ nhật..." class="w-full px-3 py-2 border border-slate-300 rounded-lg">${escHtml(banner.message || '')}</textarea>
          <button type="submit" class="px-4 py-2 bg-[#003B71] text-white font-bold rounded-lg cursor-pointer">Lưu cấu hình thông báo</button>
        </form>
      </div>
    `;
  } else if (tab === 'audit') {
    body = `
      <div class="bg-white rounded-xl border border-slate-200 shadow-xs overflow-hidden">
        <div class="px-5 py-3.5 border-b border-slate-100 flex items-center justify-between">
          <h2 class="text-sm font-bold text-slate-900">Nhật ký hệ thống — Audit Log (${logs.length} bản ghi)</h2>
        </div>
        <div class="overflow-x-auto max-h-[520px] overflow-y-auto">
          <table class="w-full text-xs">
            <thead class="bg-slate-50 border-b border-slate-200 text-slate-600 uppercase text-[10px] sticky top-0">
              <tr>
                <th class="px-4 py-3 text-left">Thời gian</th>
                <th class="px-4 py-3 text-left">Người thực hiện</th>
                <th class="px-4 py-3 text-left">Hành động</th>
                <th class="px-4 py-3 text-left">Đối tượng</th>
                <th class="px-4 py-3 text-left">Chi tiết</th>
              </tr>
            </thead>
            <tbody class="divide-y divide-slate-100">
              ${logs.map(l => `
                <tr class="hover:bg-slate-50">
                  <td class="px-4 py-2.5 font-mono-num text-[11px] text-slate-500 whitespace-nowrap">${formatViDateTime(l.at)}</td>
                  <td class="px-4 py-2.5"><div class="font-bold text-slate-800">${escHtml(l.actor)}</div><div class="text-[10px] text-slate-500">${escHtml(l.role)}</div></td>
                  <td class="px-4 py-2.5"><span class="px-2 py-0.5 text-[10px] font-bold rounded bg-blue-50 text-[#003B71] border border-blue-200">${escHtml(l.action)}</span></td>
                  <td class="px-4 py-2.5 font-mono-num text-[11px] font-semibold text-slate-700">${escHtml(l.target)}</td>
                  <td class="px-4 py-2.5 text-slate-600">${escHtml(l.details)}</td>
                </tr>
              `).join('')}
            </tbody>
          </table>
        </div>
      </div>
    `;
  } else if (tab === 'data') {
    body = `
      <div class="grid grid-cols-1 md:grid-cols-3 gap-4">
        <div class="bg-white rounded-xl border border-slate-200 p-5 shadow-xs space-y-3">
          <div class="w-10 h-10 rounded-lg bg-blue-50 text-[#003B71] flex items-center justify-center"><i class="fa-solid fa-file-export"></i></div>
          <h3 class="text-sm font-bold text-slate-900">Sao lưu dữ liệu JSON</h3>
          <p class="text-xs text-slate-600">Tải toàn bộ dữ liệu hệ thống (lớp học, yêu cầu, thông báo, kho tri thức, cấu hình) ra tệp JSON.</p>
          <button type="button" onclick="window.v3p2ExportJson()" class="w-full py-2 bg-[#003B71] text-white text-xs font-bold rounded-lg cursor-pointer">Tải bản sao lưu JSON</button>
        </div>
        <div class="bg-white rounded-xl border border-slate-200 p-5 shadow-xs space-y-3">
          <div class="w-10 h-10 rounded-lg bg-emerald-50 text-emerald-700 flex items-center justify-center"><i class="fa-solid fa-file-csv"></i></div>
          <h3 class="text-sm font-bold text-slate-900">Xuất báo cáo yêu cầu CSV</h3>
          <p class="text-xs text-slate-600">Xuất danh sách yêu cầu REQ-2026 hỗ trợ tiếng Việt UTF-8 để mở trực tiếp trong Microsoft Excel.</p>
          <button type="button" onclick="window.v3p2ExportRequestsCsv()" class="w-full py-2 bg-[#059669] text-white text-xs font-bold rounded-lg cursor-pointer">Xuất file CSV (Excel)</button>
        </div>
        <div class="bg-white rounded-xl border border-red-200 p-5 shadow-xs space-y-3">
          <div class="w-10 h-10 rounded-lg bg-red-50 text-red-600 flex items-center justify-center"><i class="fa-solid fa-rotate-left"></i></div>
          <h3 class="text-sm font-bold text-slate-900">Đặt lại dữ liệu mẫu V3.0</h3>
          <p class="text-xs text-slate-600">Khôi phục lại yêu cầu, thông báo, quy trình, khảo sát, kho tri thức & cấu hình mặc định (giữ nguyên danh sách lớp).</p>
          <button type="button" onclick="window.v3p2ResetV3Demo()" class="w-full py-2 bg-red-600 hover:bg-red-700 text-white text-xs font-bold rounded-lg cursor-pointer">Reset dữ liệu V3.0</button>
        </div>
      </div>
    `;
  } else {
    body = `
      <div class="space-y-3">
        <div class="bg-sky-50 border border-sky-200 rounded-xl px-4 py-2.5 text-xs text-sky-900">
          <i class="fa-solid fa-circle-info text-[#0284C7] mr-1.5"></i>Trạng thái kết nối mô phỏng — sẵn sàng kích hoạt tích hợp API chính thức khi được cấp khóa truy cập từ Nhà trường.
        </div>
        <div class="grid grid-cols-1 md:grid-cols-2 gap-4">
          ${integrations.map(it => `
            <div class="bg-white rounded-xl border border-slate-200 p-5 shadow-xs space-y-3">
              <div class="flex items-start justify-between gap-2">
                <div>
                  <h3 class="text-sm font-bold text-slate-900">${escHtml(it.name)}</h3>
                  <div class="text-[11px] font-mono-num text-slate-500 mt-0.5">${escHtml(it.endpoint)}</div>
                </div>
                <span class="px-2 py-0.5 text-[10px] font-bold rounded border ${it.enabled ? 'bg-emerald-50 text-emerald-700 border-emerald-200' : 'bg-slate-100 text-slate-500 border-slate-300'}">${it.enabled ? 'Sẵn sàng' : 'Đã tắt'}</span>
              </div>
              <p class="text-xs text-slate-600">${escHtml(it.desc)}</p>
              <div class="pt-2 border-t border-slate-100 flex items-center justify-between text-xs">
                <span class="font-mono-num text-slate-500">Độ trễ mô phỏng: <strong>${it.latencyMs}ms</strong></span>
                <button type="button" onclick="window.v3p2ToggleIntegration('${it.id}')" class="px-3 py-1 bg-slate-100 hover:bg-slate-200 text-slate-800 text-[11px] font-bold rounded-lg cursor-pointer">${it.enabled ? 'Tạm ngắt' : 'Kích hoạt'}</button>
              </div>
            </div>
          `).join('')}
        </div>
      </div>
    `;
  }

  return `
    <div class="max-w-7xl mx-auto space-y-5">
      ${renderHeader(unit, '10. Cấu hình hệ thống & Nhật ký Audit', 'Quản trị quy tắc phân luồng, thông báo bảo trì, Audit Log, sao lưu dữ liệu và tích hợp cổng dịch vụ.')}
      <div class="bg-white rounded-xl border border-slate-200 p-1.5 inline-flex flex-wrap gap-1 shadow-xs">
        ${[
          { id: 'routing', label: 'Quy tắc phân luồng & SLA' },
          { id: 'banner', label: 'Thông báo hệ thống' },
          { id: 'audit', label: 'Audit Log' },
          { id: 'data', label: 'Sao lưu & Dữ liệu' },
          { id: 'integrations', label: 'Tích hợp API' }
        ].map(t => `<button type="button" onclick="window.v3p2SetSettingsTab('${t.id}')" class="px-3.5 py-2 rounded-lg text-xs font-bold cursor-pointer ${tab === t.id ? 'bg-[#003B71] text-white' : 'text-slate-600 hover:bg-slate-100'}">${t.label}</button>`).join('')}
      </div>
      ${body}
    </div>
  `;
}

// -------------------------------------------------------------
// MODALS & GLOBAL HANDLERS FOR MENU 6–10
// -------------------------------------------------------------
function triggerDownload(filename, content, mimeType) {
  const blob = new Blob([content], { type: mimeType });
  const url = URL.createObjectURL(blob);
  const a = document.createElement('a');
  a.href = url;
  a.download = filename;
  document.body.appendChild(a);
  a.click();
  a.remove();
  URL.revokeObjectURL(url);
}

export function registerV3Phase2Globals(ctx) {
  const { Storage, state, showToast, showConfirm, renderApp } = ctx;
  const actorInfo = () => {
    const unit = getAdminUnitForUser(state.currentUser);
    return { name: state.currentUser?.fullName || 'Admin', role: unit?.shortName || 'Admin' };
  };
  const guardSuperAdmin = () => {
    const unit = getAdminUnitForUser(state.currentUser);
    if (!unit?.isSuperAdmin) {
      showToast('Chỉ Super Admin mới có quyền thực hiện thao tác này', 'crimson');
      return true;
    }
    return false;
  };

  // Menu 6 handlers
  window.v3p2SelectWf = (id) => { state.v3ActiveWfId = id; renderApp(); };
  window.v3p2UpdateWfStep = (wfId, stepId, status) => {
    const list = Storage.getWorkflows();
    const wf = list.find(w => w.id === wfId);
    if (!wf) return;
    const st = wf.steps.find(s => s.id === stepId);
    if (!st) return;
    st.status = status;
    const a = actorInfo();
    wf.history.push({ actor: a.name, action: `Chuyển bước "${st.title}" sang ${status === 'done' ? 'Đã duyệt' : status === 'in_progress' ? 'Đang thực hiện' : 'Chờ xử lý'}`, at: new Date().toISOString() });
    Storage.saveWorkflows(list);
    Storage.logAudit(a.name, a.role, 'Cập nhật quy trình', wf.name, st.title);
    showToast('Đã cập nhật tiến độ bước quy trình', 'success');
    renderApp();
  };
  window.v3p2SaveWfNote = (evt, wfId, stepId) => {
    evt.preventDefault();
    const note = String(new FormData(evt.target).get('note') || '').trim();
    const list = Storage.getWorkflows();
    const wf = list.find(w => w.id === wfId);
    const st = wf?.steps.find(s => s.id === stepId);
    if (!st) return;
    st.note = note;
    Storage.saveWorkflows(list);
    showToast('Đã lưu ghi chú bước xử lý', 'success');
    renderApp();
  };
  window.v3p2AddWfStep = (wfId) => {
    document.getElementById('v3p2-modal')?.remove();
    const wrap = document.createElement('div');
    wrap.id = 'v3p2-modal';
    wrap.className = 'fixed inset-0 z-50 modal-backdrop flex items-center justify-center p-4';
    wrap.onclick = (e) => { if (e.target === wrap) wrap.remove(); };
    wrap.innerHTML = `
      <div class="bg-white rounded-2xl shadow-2xl border border-slate-200 max-w-md w-full overflow-hidden">
        <div class="px-5 py-3.5 bg-[#003B71] text-white font-bold text-sm flex justify-between"><span>Thêm bước vào quy trình</span><button type="button" onclick="document.getElementById('v3p2-modal').remove()" class="cursor-pointer"><i class="fa-solid fa-xmark"></i></button></div>
        <form id="v3p2-step-form" class="p-5 space-y-3 text-xs">
          <input name="title" required placeholder="Tên bước xử lý..." class="w-full px-3 py-2 border border-slate-300 rounded-lg">
          <input name="owner" required placeholder="Đơn vị / người phụ trách..." class="w-full px-3 py-2 border border-slate-300 rounded-lg">
          <div class="flex justify-end gap-2"><button type="button" onclick="document.getElementById('v3p2-modal').remove()" class="px-3 py-2 bg-slate-100 rounded-lg font-bold cursor-pointer">Hủy</button><button type="submit" class="px-3 py-2 bg-[#003B71] text-white rounded-lg font-bold cursor-pointer">Thêm</button></div>
        </form>
      </div>`;
    document.body.appendChild(wrap);
    wrap.querySelector('#v3p2-step-form').onsubmit = (e) => {
      e.preventDefault();
      const fd = new FormData(e.target);
      const list = Storage.getWorkflows();
      const wf = list.find(w => w.id === wfId);
      if (wf) {
        wf.steps.push({ id: `st_${Date.now()}`, title: String(fd.get('title')), owner: String(fd.get('owner')), status: 'pending', note: '' });
        Storage.saveWorkflows(list);
      }
      wrap.remove();
      showToast('Đã thêm bước quy trình mới', 'success');
      renderApp();
    };
  };
  window.v3p2OpenNewWorkflowModal = () => {
    document.getElementById('v3p2-modal')?.remove();
    const wrap = document.createElement('div');
    wrap.id = 'v3p2-modal';
    wrap.className = 'fixed inset-0 z-50 modal-backdrop flex items-center justify-center p-4';
    wrap.onclick = (e) => { if (e.target === wrap) wrap.remove(); };
    wrap.innerHTML = `
      <div class="bg-white rounded-2xl shadow-2xl border border-slate-200 max-w-md w-full overflow-hidden">
        <div class="px-5 py-3.5 bg-[#003B71] text-white font-bold text-sm flex justify-between"><span>Tạo quy trình hành chính mới</span><button type="button" onclick="document.getElementById('v3p2-modal').remove()" class="cursor-pointer"><i class="fa-solid fa-xmark"></i></button></div>
        <form id="v3p2-wf-form" class="p-5 space-y-3 text-xs">
          <input name="name" required placeholder="Tên quy trình..." class="w-full px-3 py-2 border border-slate-300 rounded-lg">
          <select name="category" class="w-full px-3 py-2 border border-slate-300 rounded-lg bg-white">${REQUEST_CATEGORIES.map(c => `<option value="${escHtml(c.label)}">${escHtml(c.label)}</option>`).join('')}</select>
          <select name="ownerUnitId" class="w-full px-3 py-2 border border-slate-300 rounded-lg bg-white">${ADMIN_UNITS.filter(u => !u.isSuperAdmin).map(u => `<option value="${u.id}">${escHtml(u.label)}</option>`).join('')}</select>
          <input name="slaHours" type="number" value="48" class="w-full px-3 py-2 border border-slate-300 rounded-lg">
          <div class="flex justify-end gap-2"><button type="button" onclick="document.getElementById('v3p2-modal').remove()" class="px-3 py-2 bg-slate-100 rounded-lg font-bold cursor-pointer">Hủy</button><button type="submit" class="px-3 py-2 bg-[#003B71] text-white rounded-lg font-bold cursor-pointer">Tạo quy trình</button></div>
        </form>
      </div>`;
    document.body.appendChild(wrap);
    wrap.querySelector('#v3p2-wf-form').onsubmit = (e) => {
      e.preventDefault();
      const fd = new FormData(e.target);
      const list = Storage.getWorkflows();
      const a = actorInfo();
      const wf = {
        id: `wf_${Date.now()}`,
        name: String(fd.get('name')),
        category: String(fd.get('category')),
        ownerUnitId: String(fd.get('ownerUnitId')),
        slaHours: Number(fd.get('slaHours') || 48),
        steps: [
          { id: 'st_1', title: 'Tiếp nhận hồ sơ đầu vào', owner: 'Đơn vị tiếp nhận', status: 'pending', note: '' },
          { id: 'st_2', title: 'Thẩm định & xử lý chuyên môn', owner: 'Cán bộ phụ trách', status: 'pending', note: '' },
          { id: 'st_3', title: 'Phản hồi kết quả cho sinh viên', owner: 'Đơn vị phụ trách', status: 'pending', note: '' }
        ],
        history: [{ actor: a.name, action: 'Tạo quy trình mới', at: new Date().toISOString() }]
      };
      list.unshift(wf);
      Storage.saveWorkflows(list);
      state.v3ActiveWfId = wf.id;
      Storage.logAudit(a.name, a.role, 'Tạo quy trình', wf.name, '');
      wrap.remove();
      showToast('Đã tạo quy trình mới', 'success');
      renderApp();
    };
  };

  // Menu 7 handlers
  window.v3p2SetAnalyticsTab = (tab) => { state.v3AnalyticsTab = tab; renderApp(); };
  window.v3p2AddSurveySampleResp = (surId) => {
    const list = Storage.getInstSurveys();
    const s = list.find(x => x.id === surId);
    if (!s) return;
    s.responses.unshift({ id: `r_${Date.now()}`, rating: 5, topic: s.topic || 'Học vụ', comment: 'Phản hồi mới được ghi nhận trực tuyến từ sinh viên.' });
    Storage.saveInstSurveys(list);
    showToast('Đã ghi nhận phản hồi khảo sát mới', 'success');
    renderApp();
  };
  window.v3p2OpenNewSurveyModal = () => {
    document.getElementById('v3p2-modal')?.remove();
    const wrap = document.createElement('div');
    wrap.id = 'v3p2-modal';
    wrap.className = 'fixed inset-0 z-50 modal-backdrop flex items-center justify-center p-4';
    wrap.onclick = (e) => { if (e.target === wrap) wrap.remove(); };
    wrap.innerHTML = `
      <div class="bg-white rounded-2xl shadow-2xl border border-slate-200 max-w-md w-full overflow-hidden">
        <div class="px-5 py-3.5 bg-[#003B71] text-white font-bold text-sm flex justify-between"><span>Tạo khảo sát toàn trường / lớp</span><button type="button" onclick="document.getElementById('v3p2-modal').remove()" class="cursor-pointer"><i class="fa-solid fa-xmark"></i></button></div>
        <form id="v3p2-sur-form" class="p-5 space-y-3 text-xs">
          <input name="title" required placeholder="Tên khảo sát..." class="w-full px-3 py-2 border border-slate-300 rounded-lg">
          <input name="targetValue" value="Toàn trường" placeholder="Toàn trường / QH2023 / 23E12" class="w-full px-3 py-2 border border-slate-300 rounded-lg">
          <input name="topic" value="Hỗ trợ sinh viên" placeholder="Chủ đề chính" class="w-full px-3 py-2 border border-slate-300 rounded-lg">
          <input name="deadline" type="date" value="${offsetDateISO(10)}" class="w-full px-3 py-2 border border-slate-300 rounded-lg font-mono-num">
          <div class="flex justify-end gap-2"><button type="button" onclick="document.getElementById('v3p2-modal').remove()" class="px-3 py-2 bg-slate-100 rounded-lg font-bold cursor-pointer">Hủy</button><button type="submit" class="px-3 py-2 bg-[#003B71] text-white rounded-lg font-bold cursor-pointer">Phát hành</button></div>
        </form>
      </div>`;
    document.body.appendChild(wrap);
    wrap.querySelector('#v3p2-sur-form').onsubmit = (e) => {
      e.preventDefault();
      const fd = new FormData(e.target);
      const list = Storage.getInstSurveys();
      list.unshift({ id: `isur_${Date.now()}`, title: String(fd.get('title')), targetScope: 'all', targetValue: String(fd.get('targetValue')), topic: String(fd.get('topic')), deadline: String(fd.get('deadline')), status: 'open', responses: [], createdAt: new Date().toISOString() });
      Storage.saveInstSurveys(list);
      wrap.remove();
      showToast('Đã tạo khảo sát mới', 'success');
      renderApp();
    };
  };

  // Menu 8 handlers (Knowledge Base)
  window.v3p2SetKbSearch = (val) => {
    state.v3KbSearch = val;
    const input = document.querySelector('input[oninput*="v3p2SetKbSearch"]');
    const pos = input ? input.selectionStart : val.length;
    renderApp();
    requestAnimationFrame(() => {
      const next = document.querySelector('input[oninput*="v3p2SetKbSearch"]');
      if (next) { next.focus(); try { next.setSelectionRange(pos, pos); } catch {} }
    });
  };
  window.v3p2ToggleKb = (id) => {
    const list = Storage.getKnowledgeBase().map(k => k.id === id ? { ...k, active: !k.active } : k);
    Storage.saveKnowledgeBase(list);
    showToast('Đã cập nhật trạng thái đồng bộ AI cho bài viết', 'info');
    renderApp();
  };
  window.v3p2DeleteKb = (id) => {
    showConfirm({
      title: 'Xóa mục Kho tri thức',
      message: 'Bài viết sẽ bị gỡ khỏi Smart Assistant AI. Tiếp tục?',
      confirmText: 'Xóa ngay',
      confirmClass: 'bg-red-600 hover:bg-red-700',
      onConfirm: () => {
        Storage.saveKnowledgeBase(Storage.getKnowledgeBase().filter(k => k.id !== id));
        showToast('Đã xóa bài viết KB', 'info');
        renderApp();
      }
    });
  };
  window.v3p2OpenKbModal = (id = null) => {
    const existing = id ? Storage.getKnowledgeBase().find(k => k.id === id) : null;
    const unit = getAdminUnitForUser(state.currentUser) || ADMIN_UNIT_MAP.super_admin;
    document.getElementById('v3p2-modal')?.remove();
    const wrap = document.createElement('div');
    wrap.id = 'v3p2-modal';
    wrap.className = 'fixed inset-0 z-50 modal-backdrop flex items-center justify-center p-4';
    wrap.onclick = (e) => { if (e.target === wrap) wrap.remove(); };
    wrap.innerHTML = `
      <div class="bg-white rounded-2xl shadow-2xl border border-slate-200 max-w-lg w-full overflow-hidden">
        <div class="px-5 py-3.5 bg-[#003B71] text-white font-bold text-sm flex justify-between"><span>${existing ? 'Chỉnh sửa Kho tri thức' : 'Thêm hướng dẫn / FAQ vào Kho tri thức'}</span><button type="button" onclick="document.getElementById('v3p2-modal').remove()" class="cursor-pointer"><i class="fa-solid fa-xmark"></i></button></div>
        <form id="v3p2-kb-form" class="p-5 space-y-3 text-xs">
          <input name="title" required value="${escHtml(existing?.title || '')}" placeholder="Tiêu đề hướng dẫn..." class="w-full px-3 py-2 border border-slate-300 rounded-lg">
          <input name="category" value="${escHtml(existing?.category || 'Học vụ & ĐRL')}" placeholder="Lĩnh vực" class="w-full px-3 py-2 border border-slate-300 rounded-lg">
          <input name="question" required value="${escHtml(existing?.question || '')}" placeholder="Câu hỏi thường gặp (FAQ)..." class="w-full px-3 py-2 border border-slate-300 rounded-lg">
          <textarea name="answer" rows="4" required placeholder="Nội dung hướng dẫn chính thức..." class="w-full px-3 py-2 border border-slate-300 rounded-lg">${escHtml(existing?.answer || '')}</textarea>
          <input name="formLink" type="url" value="${escHtml(existing?.formLink || '')}" placeholder="Đường dẫn biểu mẫu (tùy chọn)" class="w-full px-3 py-2 border border-slate-300 rounded-lg">
          <div class="flex justify-end gap-2"><button type="button" onclick="document.getElementById('v3p2-modal').remove()" class="px-3 py-2 bg-slate-100 rounded-lg font-bold cursor-pointer">Hủy</button><button type="submit" class="px-3 py-2 bg-[#003B71] text-white rounded-lg font-bold cursor-pointer">Lưu & đồng bộ AI</button></div>
        </form>
      </div>`;
    document.body.appendChild(wrap);
    wrap.querySelector('#v3p2-kb-form').onsubmit = (e) => {
      e.preventDefault();
      const fd = new FormData(e.target);
      const list = Storage.getKnowledgeBase();
      const a = actorInfo();
      const payload = {
        title: String(fd.get('title')),
        category: String(fd.get('category')),
        question: String(fd.get('question')),
        answer: String(fd.get('answer')),
        formLink: String(fd.get('formLink') || ''),
        unitId: existing ? existing.unitId : unit.id,
        unitName: existing ? existing.unitName : unit.shortName,
        active: true,
        updatedAt: offsetDateISO(0)
      };
      if (existing) {
        Storage.saveKnowledgeBase(list.map(k => k.id === existing.id ? { ...k, ...payload } : k));
      } else {
        list.unshift({ id: `kb_${Date.now()}`, ...payload });
        Storage.saveKnowledgeBase(list);
      }
      Storage.logAudit(a.name, a.role, existing ? 'Sửa Kho tri thức' : 'Thêm Kho tri thức', payload.title, 'Đồng bộ sang Smart Assistant AI');
      wrap.remove();
      showToast('Đã lưu & đồng bộ ngay sang Smart Assistant AI!', 'success');
      renderApp();
    };
  };

  // Menu 9 handlers (Super Admin)
  window.v3p2SetOrgsTab = (tab) => { state.v3OrgsTab = tab; renderApp(); };
  window.v3p2SetUserStatus = (username, status) => {
    if (guardSuperAdmin()) return;
    const users = Storage.getUsers();
    const u = users.find(x => x.username === username);
    if (!u) return;
    Storage.updateUser({ ...u, status });
    const a = actorInfo();
    Storage.logAudit(a.name, a.role, status === 'locked' ? 'Khóa tài khoản' : 'Duyệt tài khoản', username, u.fullName);
    showToast(`Đã cập nhật trạng thái tài khoản ${username}`, 'success');
    renderApp();
  };
  window.v3p2OpenAddUserModal = () => {
    if (guardSuperAdmin()) return;
    document.getElementById('v3p2-modal')?.remove();
    const wrap = document.createElement('div');
    wrap.id = 'v3p2-modal';
    wrap.className = 'fixed inset-0 z-50 modal-backdrop flex items-center justify-center p-4';
    wrap.onclick = (e) => { if (e.target === wrap) wrap.remove(); };
    wrap.innerHTML = `
      <div class="bg-white rounded-2xl shadow-2xl border border-slate-200 max-w-md w-full overflow-hidden">
        <div class="px-5 py-3.5 bg-[#003B71] text-white font-bold text-sm flex justify-between"><span>Tạo tài khoản mới</span><button type="button" onclick="document.getElementById('v3p2-modal').remove()" class="cursor-pointer"><i class="fa-solid fa-xmark"></i></button></div>
        <form id="v3p2-user-form" class="p-5 space-y-3 text-xs">
          <input name="fullName" required placeholder="Họ và tên..." class="w-full px-3 py-2 border border-slate-300 rounded-lg">
          <input name="username" required placeholder="Tên đăng nhập..." class="w-full px-3 py-2 border border-slate-300 rounded-lg">
          <input name="studentId" required placeholder="MSSV / Mã cán bộ..." class="w-full px-3 py-2 border border-slate-300 rounded-lg">
          <input name="classId" value="23E12" placeholder="Lớp / ALL" class="w-full px-3 py-2 border border-slate-300 rounded-lg">
          <select name="role" class="w-full px-3 py-2 border border-slate-300 rounded-lg bg-white"><option value="student">Sinh viên</option><option value="monitor">Lớp trưởng</option><option value="admin">Cán bộ quản trị</option></select>
          <div class="flex justify-end gap-2"><button type="button" onclick="document.getElementById('v3p2-modal').remove()" class="px-3 py-2 bg-slate-100 rounded-lg font-bold cursor-pointer">Hủy</button><button type="submit" class="px-3 py-2 bg-[#003B71] text-white rounded-lg font-bold cursor-pointer">Tạo ngay</button></div>
        </form>
      </div>`;
    document.body.appendChild(wrap);
    wrap.querySelector('#v3p2-user-form').onsubmit = (e) => {
      e.preventDefault();
      const fd = new FormData(e.target);
      const users = Storage.getUsers();
      const uname = String(fd.get('username')).trim();
      if (users.some(u => u.username === uname)) {
        showToast('Tên đăng nhập đã tồn tại', 'crimson');
        return;
      }
      const role = String(fd.get('role'));
      users.push({
        username: uname,
        password: 'ulis',
        fullName: String(fd.get('fullName')),
        studentId: String(fd.get('studentId')),
        classId: String(fd.get('classId') || '23E12'),
        faculty: 'Khoa NN&VH Anh',
        email: `${uname}@vnu.edu.vn`,
        status: 'verified',
        role,
        adminUnitId: role === 'admin' ? 'ctcthssv' : undefined
      });
      localStorage.setItem('ulis_users', JSON.stringify(users));
      const a = actorInfo();
      Storage.logAudit(a.name, a.role, 'Tạo tài khoản', uname, `Vai trò: ${role}`);
      wrap.remove();
      showToast('Đã tạo tài khoản (mật khẩu mặc định: ulis)', 'success');
      renderApp();
    };
  };
  window.v3p2TogglePermission = (roleId, permId) => {
    if (guardSuperAdmin()) return;
    const matrix = Storage.getPermissionMatrix();
    const arr = Array.isArray(matrix[roleId]) ? [...matrix[roleId]] : [];
    const idx = arr.indexOf(permId);
    if (idx === -1) arr.push(permId); else arr.splice(idx, 1);
    matrix[roleId] = arr;
    Storage.savePermissionMatrix(matrix);
    const a = actorInfo();
    Storage.logAudit(a.name, a.role, 'Cập nhật phân quyền', roleId, `${idx === -1 ? 'Bật' : 'Tắt'} quyền ${permId}`);
    showToast('Đã cập nhật ma trận phân quyền', 'success');
    renderApp();
  };
  window.v3p2OpenAddOrgModal = () => {
    if (guardSuperAdmin()) return;
    document.getElementById('v3p2-modal')?.remove();
    const wrap = document.createElement('div');
    wrap.id = 'v3p2-modal';
    wrap.className = 'fixed inset-0 z-50 modal-backdrop flex items-center justify-center p-4';
    wrap.onclick = (e) => { if (e.target === wrap) wrap.remove(); };
    wrap.innerHTML = `
      <div class="bg-white rounded-2xl shadow-2xl border border-slate-200 max-w-md w-full overflow-hidden">
        <div class="px-5 py-3.5 bg-[#003B71] text-white font-bold text-sm flex justify-between"><span>Thêm đơn vị / Khoa / Phòng ban</span><button type="button" onclick="document.getElementById('v3p2-modal').remove()" class="cursor-pointer"><i class="fa-solid fa-xmark"></i></button></div>
        <form id="v3p2-org-form" class="p-5 space-y-3 text-xs">
          <input name="name" required placeholder="Tên đơn vị..." class="w-full px-3 py-2 border border-slate-300 rounded-lg">
          <select name="type" class="w-full px-3 py-2 border border-slate-300 rounded-lg bg-white"><option>Khoa chuyên môn</option><option>Phòng ban</option><option>Trung tâm</option><option>Đoàn thể</option></select>
          <input name="head" placeholder="Người phụ trách..." class="w-full px-3 py-2 border border-slate-300 rounded-lg">
          <input name="contact" placeholder="Email liên hệ..." class="w-full px-3 py-2 border border-slate-300 rounded-lg">
          <div class="flex justify-end gap-2"><button type="button" onclick="document.getElementById('v3p2-modal').remove()" class="px-3 py-2 bg-slate-100 rounded-lg font-bold cursor-pointer">Hủy</button><button type="submit" class="px-3 py-2 bg-[#003B71] text-white rounded-lg font-bold cursor-pointer">Thêm</button></div>
        </form>
      </div>`;
    document.body.appendChild(wrap);
    wrap.querySelector('#v3p2-org-form').onsubmit = (e) => {
      e.preventDefault();
      const fd = new FormData(e.target);
      const list = Storage.getOrgUnits();
      list.push({ id: `org_${Date.now()}`, name: String(fd.get('name')), type: String(fd.get('type')), parent: 'Ban Giám hiệu ULIS', head: String(fd.get('head') || 'Đang cập nhật'), contact: String(fd.get('contact') || ''), status: 'active' });
      Storage.saveOrgUnits(list);
      const a = actorInfo();
      Storage.logAudit(a.name, a.role, 'Thêm đơn vị', String(fd.get('name')), '');
      wrap.remove();
      showToast('Đã thêm đơn vị vào cây tổ chức', 'success');
      renderApp();
    };
  };
  window.v3p2DeleteOrg = (id) => {
    if (guardSuperAdmin()) return;
    Storage.saveOrgUnits(Storage.getOrgUnits().filter(o => o.id !== id));
    showToast('Đã xóa đơn vị khỏi cây tổ chức', 'info');
    renderApp();
  };

  // Menu 10 handlers (Super Admin)
  window.v3p2SetSettingsTab = (tab) => { state.v3SettingsTab = tab; renderApp(); };
  window.v3p2ToggleRule = (id) => {
    if (guardSuperAdmin()) return;
    const rules = Storage.getRoutingRules().map(r => r.id === id ? { ...r, enabled: !r.enabled } : r);
    Storage.saveRoutingRules(rules);
    const a = actorInfo();
    Storage.logAudit(a.name, a.role, 'Cấu hình phân luồng', id, 'Bật/tắt quy tắc tự động');
    renderApp();
  };
  window.v3p2UpdateRuleUnit = (id, targetUnitId) => {
    if (guardSuperAdmin()) return;
    Storage.saveRoutingRules(Storage.getRoutingRules().map(r => r.id === id ? { ...r, targetUnitId } : r));
    showToast('Đã cập nhật đơn vị đích', 'success');
    renderApp();
  };
  window.v3p2UpdateRuleSla = (id, hours) => {
    if (guardSuperAdmin()) return;
    Storage.saveRoutingRules(Storage.getRoutingRules().map(r => r.id === id ? { ...r, slaHours: Math.max(6, Number(hours) || 48) } : r));
    showToast('Đã cập nhật SLA mặc định', 'success');
    renderApp();
  };
  window.v3p2SaveBanner = (evt) => {
    evt.preventDefault();
    if (guardSuperAdmin()) return;
    const fd = new FormData(evt.target);
    const banner = { active: Boolean(fd.get('active')), severity: String(fd.get('severity') || 'info'), message: String(fd.get('message') || '').trim() };
    Storage.saveSystemBanner(banner);
    const a = actorInfo();
    Storage.logAudit(a.name, a.role, 'Thông báo hệ thống', banner.active ? 'Kích hoạt banner' : 'Tắt banner', banner.message);
    showToast('Đã lưu cấu hình thông báo hệ thống', 'success');
    renderApp();
  };
  window.v3p2ToggleIntegration = (id) => {
    if (guardSuperAdmin()) return;
    Storage.saveIntegrations(Storage.getIntegrations().map(it => it.id === id ? { ...it, enabled: !it.enabled } : it));
    showToast('Đã cập nhật trạng thái tích hợp mô phỏng', 'info');
    renderApp();
  };
  window.v3p2ExportJson = () => {
    if (guardSuperAdmin()) return;
    triggerDownload(`ULIS_Hub_Backup_${offsetDateISO(0)}.json`, Storage.exportFullBackupJson(), 'application/json');
    showToast('Đã tải bản sao lưu JSON', 'success');
  };
  window.v3p2ExportRequestsCsv = () => {
    if (guardSuperAdmin()) return;
    const rows = Storage.getInstitutionalRequests();
    const header = ['Mã', 'Tiêu đề', 'Người gửi', 'Lớp', 'Khoa', 'Đơn vị xử lý', 'Ưu tiên', 'Trạng thái', 'Hạn SLA'];
    const escCsv = (v) => `"${String(v ?? '').replace(/"/g, '""')}"`;
    const csv = '\uFEFF' + [header.map(escCsv).join(','), ...rows.map(r => [r.code, r.title, r.senderName, r.classId, r.faculty, ADMIN_UNIT_MAP[r.assignedUnitId]?.shortName || r.assignedUnitId, r.priority, r.status, r.slaDeadline].map(escCsv).join(','))].join('\n');
    triggerDownload(`ULIS_Requests_${offsetDateISO(0)}.csv`, csv, 'text/csv;charset=utf-8');
    showToast('Đã xuất báo cáo CSV (Excel UTF-8)', 'success');
  };
  window.v3p2ResetV3Demo = () => {
    if (guardSuperAdmin()) return;
    showConfirm({
      title: 'Đặt lại dữ liệu V3.0',
      message: 'Khôi phục toàn bộ yêu cầu, thông báo, quy trình, khảo sát, Kho tri thức và cấu hình V3.0 về mẫu ban đầu?',
      confirmText: 'Đặt lại ngay',
      confirmClass: 'bg-red-600 hover:bg-red-700',
      onConfirm: () => {
        Storage.resetV3DemoData();
        showToast('Đã đặt lại dữ liệu mẫu V3.0', 'success');
        renderApp();
      }
    });
  };
}
