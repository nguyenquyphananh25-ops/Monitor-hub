/**
 * ULIS Class Monitor Hub - V2.0 Priority P2 Views & Handlers
 *  - Class Community (Feed, Categories, Docs Corner, Pin, Likes, Comments)
 *  - Smart Assistant (Server-side Gemini Interactions API via /api/assistant)
 * Strict Zero-Yellow Rule: Navy (#003B71), Royal Blue, Sky, Indigo, Emerald, Crimson, Slate.
 * FontAwesome 6 Free icons only.
 */

import {
  COMMUNITY_CATEGORIES,
  COMMUNITY_CATEGORY_MAP,
  ASSISTANT_PRESETS
} from './p2Data.js';
import { escHtml } from './p0Views.js';
import { offsetDateISO } from './p0Data.js';

function getActiveClassId(state) {
  if (!state.currentUser) return '23E12';
  return state.currentUser.role === 'admin' ? '23E12' : state.currentUser.classId;
}

function safeUrl(url) {
  const t = String(url || '').trim();
  return /^https?:\/\//i.test(t) ? t : '';
}

function formatViDateTime(isoTs) {
  if (!isoTs) return '';
  const d = new Date(isoTs);
  if (isNaN(d.getTime())) return '';
  return `${String(d.getHours()).padStart(2, '0')}:${String(d.getMinutes()).padStart(2, '0')} · ${String(d.getDate()).padStart(2, '0')}/${String(d.getMonth() + 1).padStart(2, '0')}`;
}

function getInitials(name) {
  if (!name) return 'SV';
  const parts = String(name).trim().split(/\s+/);
  if (parts.length === 1) return parts[0].charAt(0).toUpperCase();
  return (parts[parts.length - 2].charAt(0) + parts[parts.length - 1].charAt(0)).toUpperCase();
}

function getCurrentActor(Storage, state, classId) {
  if (state.roleMode === 'student') {
    const sid = state.demoStudentId || Storage.getDemoStudentId(classId);
    const st = Storage.getStudents(classId).find(s => s.studentId === sid);
    return { id: sid, name: st ? st.fullName : sid, role: 'Sinh viên', isMonitor: false };
  }
  return {
    id: state.currentUser?.studentId || '23040112',
    name: state.currentUser?.fullName || 'Lớp trưởng',
    role: state.currentUser?.role === 'admin' ? 'Quản trị viên' : 'Lớp trưởng',
    isMonitor: true
  };
}

/**
 * Safely renders lightweight markdown (**bold**, bullet lines, newlines)
 * AFTER escaping all HTML to prevent XSS.
 */
function formatSafeMarkdown(rawText) {
  const escaped = escHtml(rawText || '');
  const withBold = escaped.replace(/\*\*([^*\n]+)\*\*/g, '<strong class="font-bold text-slate-900">$1</strong>');
  const lines = withBold.split('\n');
  return lines.map(line => {
    const trimmed = line.trim();
    if (trimmed.startsWith('- ') || trimmed.startsWith('• ') || trimmed.startsWith('* ')) {
      return `<div class="flex items-start gap-2 pl-1"><span class="text-[#1D4ED8] font-bold mt-0.5">•</span><span>${trimmed.slice(2)}</span></div>`;
    }
    if (!trimmed) return '<div class="h-1.5"></div>';
    return `<div>${line}</div>`;
  }).join('');
}

function buildLiveClassContext(Storage, classId) {
  const students = Storage.getStudents(classId);
  const customCols = Storage.getCustomColumns(classId);
  const rosterVal = Storage.validateStudentRoster(students, customCols);
  const taskStats = Storage.computeTaskStats(classId);
  const tasks = Storage.getTasks(classId);
  const overdueTitles = tasks
    .filter(t => Storage.getEffectiveTaskStatus(t) === 'overdue')
    .slice(0, 5)
    .map(t => `- [Quá hạn ${t.deadline}] ${t.title}`)
    .join('\n');
  const dueSoonTitles = tasks
    .filter(t => {
      const eff = Storage.getEffectiveTaskStatus(t);
      return eff !== 'done' && eff !== 'overdue' && t.deadline && t.deadline <= offsetDateISO(3);
    })
    .slice(0, 5)
    .map(t => `- [Hạn ${t.deadline}] ${t.title}`)
    .join('\n');

  const store = Storage.getAttendanceStore(classId);
  let attRisk = 0;
  (store.courses || []).forEach(c => {
    const totalWeeks = c.totalWeeks || 15;
    const threshold = c.absenceThresholdPct || 20;
    Object.values(c.records || {}).forEach(arr => {
      const un = arr.filter(x => x === 'U').length;
      const ex = arr.filter(x => x === 'A').length;
      const la = arr.filter(x => x === 'L').length;
      if (Math.round(((un + ex + la * 0.5) / totalWeeks) * 100) >= threshold) attRisk++;
    });
  });

  const drlIssues = Storage.getDrl(classId).filter(d => !Storage.validateDrlRecord(d).isValid).length;
  const activities = Storage.getActivities(classId);

  return [
    `Lớp: ${classId}`,
    `Sĩ số: ${students.length} sinh viên (Lỗi dữ liệu danh sách lớp: ${rosterVal.invalidCount})`,
    `Công việc: Tổng ${taskStats.total}, Đang xử lý ${taskStats.activeCount}, Quá hạn ${taskStats.overdue}, Chờ duyệt ${taskStats.review}, Hoàn thành ${taskStats.done} (${taskStats.completionRate}%)`,
    `Cảnh báo chuyên cần chạm ngưỡng: ${attRisk} lượt sinh viên/học phần`,
    `Phiếu Điểm rèn luyện có cảnh báo cần rà: ${drlIssues}`,
    `Số hoạt động lớp đang mở đăng ký: ${activities.length}`,
    overdueTitles ? `Công việc quá hạn:\n${overdueTitles}` : 'Công việc quá hạn: Không có',
    dueSoonTitles ? `Công việc sắp đến hạn (<=3 ngày):\n${dueSoonTitles}` : 'Công việc sắp đến hạn: Không có'
  ].join('\n');
}

// -------------------------------------------------------------
// 1. CLASS COMMUNITY VIEW (Cộng đồng lớp học)
// -------------------------------------------------------------
export function renderCommunityView(ctx) {
  const { Storage, state } = ctx;
  const classId = getActiveClassId(state);
  const actor = getCurrentActor(Storage, state, classId);
  const posts = Storage.getCommunityPosts(classId);
  const activeCat = state.communityCategory || 'all';
  const subTab = state.communitySubTab || 'feed';
  const query = (state.communitySearch || '').trim().toLowerCase();

  let filtered = posts.filter(p => {
    if (subTab === 'docs' && !p.attachmentName && !p.attachmentUrl) return false;
    if (activeCat !== 'all' && p.category !== activeCat) return false;
    if (query) {
      const hay = `${p.title} ${p.content} ${p.authorName} ${p.attachmentName || ''}`.toLowerCase();
      if (!hay.includes(query)) return false;
    }
    return true;
  });

  // Pinned first, then newest
  filtered.sort((a, b) => {
    if (a.pinned !== b.pinned) return a.pinned ? -1 : 1;
    return (b.createdAt || '').localeCompare(a.createdAt || '');
  });

  const sharedDocsCount = posts.filter(p => p.attachmentName || p.attachmentUrl).length;
  const pinnedCount = posts.filter(p => p.pinned).length;

  return `
    <div class="max-w-6xl mx-auto space-y-5">
      <!-- Header Banner -->
      <div class="bg-[#003B71] rounded-2xl p-5 sm:p-6 text-white shadow-md flex flex-col lg:flex-row lg:items-center justify-between gap-4">
        <div class="space-y-1.5">
          <div class="inline-flex items-center gap-2 px-2.5 py-1 rounded-md bg-blue-900/70 border border-blue-700 text-[11px] font-bold uppercase tracking-wider text-blue-100">
            <i class="fa-solid fa-comments text-sky-300"></i> Không gian kết nối · Lớp ${escHtml(classId)}
          </div>
          <h1 class="text-xl sm:text-2xl font-bold">Cộng đồng Lớp học</h1>
          <p class="text-xs sm:text-sm text-blue-100 max-w-2xl">
            Chia sẻ tài liệu học tập, mẹo ôn thi, tìm bạn học nhóm và lưu giữ kỷ niệm chung của tập thể lớp.
          </p>
        </div>
        <button type="button" onclick="window.p2OpenNewPostModal()" class="px-4 py-2.5 bg-white hover:bg-blue-50 text-[#003B71] font-bold text-xs sm:text-sm rounded-xl shadow-sm shrink-0 cursor-pointer inline-flex items-center gap-2 self-start lg:self-auto">
          <i class="fa-solid fa-pen-to-square"></i> Đăng bài chia sẻ
        </button>
      </div>

      <!-- Mini Stats + Sub-tabs -->
      <div class="flex flex-col md:flex-row md:items-center justify-between gap-3">
        <div class="inline-flex items-center p-1 bg-white border border-slate-200 rounded-xl shadow-xs text-xs font-bold">
          <button type="button" onclick="window.p2SetCommunitySubTab('feed')" class="px-3.5 py-2 rounded-lg cursor-pointer flex items-center gap-1.5 ${subTab === 'feed' ? 'bg-[#003B71] text-white' : 'text-slate-600 hover:bg-slate-100'}">
            <i class="fa-solid fa-newspaper"></i> Bảng tin lớp (${posts.length})
          </button>
          <button type="button" onclick="window.p2SetCommunitySubTab('docs')" class="px-3.5 py-2 rounded-lg cursor-pointer flex items-center gap-1.5 ${subTab === 'docs' ? 'bg-[#003B71] text-white' : 'text-slate-600 hover:bg-slate-100'}">
            <i class="fa-solid fa-folder-open"></i> Góc tài liệu (${sharedDocsCount})
          </button>
        </div>
        <div class="flex items-center gap-2 text-xs text-slate-600">
          <span class="px-2.5 py-1.5 rounded-lg bg-white border border-slate-200 font-medium">
            <i class="fa-solid fa-thumbtack text-[#1D4ED8] mr-1"></i> ${pinnedCount} bài đang ghim
          </span>
          <span class="px-2.5 py-1.5 rounded-lg bg-white border border-slate-200 font-medium">
            Đang đăng nhập: <strong class="text-slate-900">${escHtml(actor.name)}</strong>
          </span>
        </div>
      </div>

      <!-- Filter Bar -->
      <div class="bg-white rounded-xl border border-slate-200 p-3.5 shadow-xs space-y-3">
        <div class="flex flex-wrap gap-1.5">
          ${COMMUNITY_CATEGORIES.map(c => `
            <button type="button" onclick="window.p2SetCommunityCat('${c.id}')" class="px-3 py-1.5 rounded-lg text-xs font-bold border transition-colors cursor-pointer flex items-center gap-1.5 ${activeCat === c.id ? 'bg-[#003B71] text-white border-[#003B71]' : 'bg-white text-slate-600 border-slate-200 hover:bg-slate-50'}">
              <i class="fa-solid ${c.icon}"></i>${escHtml(c.label)}
            </button>
          `).join('')}
        </div>
        <div class="relative">
          <i class="fa-solid fa-magnifying-glass absolute left-3 top-1/2 -translate-y-1/2 text-slate-400 text-xs"></i>
          <input type="text" value="${escHtml(state.communitySearch || '')}" oninput="window.p2SetCommunitySearch(this.value)" placeholder="Tìm tiêu đề bài viết, tài liệu hoặc tên thành viên..." class="w-full pl-8 pr-3 py-2 text-xs bg-slate-50 border border-slate-200 rounded-lg focus:outline-none focus:border-[#1D4ED8] focus:bg-white">
        </div>
      </div>

      <!-- Feed Content -->
      <div class="space-y-4">
        ${filtered.length === 0 ? `
          <div class="bg-white rounded-xl border border-slate-200 p-10 text-center text-xs text-slate-500">
            Chưa có bài viết nào phù hợp với bộ lọc hiện tại. Hãy là người đầu tiên chia sẻ nhé!
          </div>
        ` : filtered.map(post => {
          const cat = COMMUNITY_CATEGORY_MAP[post.category] || COMMUNITY_CATEGORIES[1];
          const likes = Array.isArray(post.likes) ? post.likes : [];
          const likedByMe = likes.includes(actor.id);
          const comments = Array.isArray(post.comments) ? post.comments : [];
          const attachUrl = safeUrl(post.attachmentUrl);
          const canDelete = actor.isMonitor || post.authorId === actor.id;

          return `
            <article class="bg-white rounded-xl border ${post.pinned ? 'border-[#1D4ED8]/50 ring-1 ring-blue-100' : 'border-slate-200'} shadow-xs p-5 space-y-3.5">
              <!-- Post Header -->
              <div class="flex items-start justify-between gap-3">
                <div class="flex items-center gap-3 min-w-0">
                  <span class="w-10 h-10 rounded-full bg-[#003B71] text-white text-xs font-bold flex items-center justify-center shrink-0">
                    ${getInitials(post.authorName)}
                  </span>
                  <div class="min-w-0">
                    <div class="flex flex-wrap items-center gap-1.5">
                      <span class="text-sm font-bold text-slate-900">${escHtml(post.authorName)}</span>
                      <span class="px-1.5 py-0.5 text-[10px] font-bold rounded bg-slate-100 text-slate-600 border border-slate-200">${escHtml(post.authorRole)}</span>
                      ${post.pinned ? `<span class="px-1.5 py-0.5 text-[10px] font-bold rounded bg-blue-50 text-[#1D4ED8] border border-blue-200"><i class="fa-solid fa-thumbtack mr-1"></i>Đã ghim</span>` : ''}
                    </div>
                    <div class="flex flex-wrap items-center gap-2 mt-0.5 text-[11px] text-slate-500">
                      <span class="px-1.5 py-0.5 text-[10px] font-bold rounded border ${cat.badgeClass}">${escHtml(cat.label)}</span>
                      <span class="font-mono-num">${formatViDateTime(post.createdAt)}</span>
                    </div>
                  </div>
                </div>
                <div class="flex items-center gap-1 shrink-0">
                  ${actor.isMonitor ? `
                    <button type="button" onclick="window.p2TogglePin('${post.id}')" class="p-1.5 rounded-lg text-xs cursor-pointer ${post.pinned ? 'text-[#1D4ED8] bg-blue-50' : 'text-slate-400 hover:bg-slate-100'}" title="${post.pinned ? 'Bỏ ghim' : 'Ghim bài viết'}">
                      <i class="fa-solid fa-thumbtack"></i>
                    </button>
                  ` : ''}
                  ${canDelete ? `
                    <button type="button" onclick="window.p2DeletePost('${post.id}')" class="p-1.5 rounded-lg text-xs text-slate-400 hover:text-red-600 hover:bg-red-50 cursor-pointer" title="Xóa bài viết">
                      <i class="fa-solid fa-trash-can"></i>
                    </button>
                  ` : ''}
                </div>
              </div>

              <!-- Body -->
              <div class="space-y-2">
                <h2 class="text-sm sm:text-base font-bold text-slate-900 leading-snug">${escHtml(post.title)}</h2>
                <p class="text-xs sm:text-sm text-slate-700 leading-relaxed whitespace-pre-line">${escHtml(post.content)}</p>
              </div>

              ${(post.attachmentName || attachUrl) ? `
                <div class="p-3 rounded-xl bg-blue-50/60 border border-blue-200 flex items-center justify-between gap-2 text-xs">
                  <span class="font-semibold text-[#003B71] truncate flex items-center gap-2">
                    <i class="fa-solid fa-paperclip"></i>
                    ${escHtml(post.attachmentName || attachUrl)}
                  </span>
                  ${attachUrl ? `
                    <a href="${escHtml(attachUrl)}" target="_blank" rel="noopener noreferrer" class="px-2.5 py-1 bg-white hover:bg-blue-100 text-[#1D4ED8] font-bold rounded-lg border border-blue-200 shrink-0">
                      Mở tài liệu →
                    </a>
                  ` : ''}
                </div>
              ` : ''}

              <!-- Actions -->
              <div class="pt-3 border-t border-slate-100 flex items-center gap-3 text-xs">
                <button type="button" onclick="window.p2ToggleLike('${post.id}')" class="px-3 py-1.5 rounded-lg border font-bold flex items-center gap-1.5 transition-colors cursor-pointer ${likedByMe ? 'bg-blue-50 text-[#1D4ED8] border-blue-300' : 'bg-white text-slate-600 border-slate-200 hover:bg-slate-50'}">
                  <i class="fa-${likedByMe ? 'solid' : 'regular'} fa-thumbs-up"></i>
                  Hữu ích <span class="font-mono-num">(${likes.length})</span>
                </button>
                <span class="text-slate-500 font-medium flex items-center gap-1.5">
                  <i class="fa-regular fa-comment-dots"></i>
                  <span class="font-mono-num">${comments.length}</span> bình luận
                </span>
              </div>

              <!-- Comments -->
              <div class="space-y-2 pt-1">
                ${comments.map(c => `
                  <div class="p-2.5 rounded-lg bg-slate-50 border border-slate-100 text-xs flex items-start gap-2.5">
                    <span class="w-6 h-6 rounded-full bg-slate-200 text-slate-700 text-[9px] font-bold flex items-center justify-center shrink-0 mt-0.5">${getInitials(c.authorName)}</span>
                    <div class="min-w-0 flex-1">
                      <div class="flex items-center justify-between gap-2">
                        <span class="font-bold text-slate-900">${escHtml(c.authorName)}</span>
                        <span class="text-[10px] text-slate-400 font-mono-num">${formatViDateTime(c.at)}</span>
                      </div>
                      <p class="text-slate-700 mt-0.5">${escHtml(c.text)}</p>
                    </div>
                  </div>
                `).join('')}

                <form onsubmit="window.p2SubmitComment(event, '${post.id}')" class="flex gap-2 pt-1">
                  <input name="commentText" type="text" required placeholder="Viết bình luận phản hồi hoặc bổ sung tài liệu..." class="flex-1 px-3 py-1.5 text-xs bg-slate-50 border border-slate-200 rounded-lg focus:outline-none focus:border-[#1D4ED8] focus:bg-white">
                  <button type="submit" class="px-3 py-1.5 bg-[#003B71] hover:bg-blue-900 text-white text-xs font-bold rounded-lg cursor-pointer shrink-0">Gửi</button>
                </form>
              </div>
            </article>
          `;
        }).join('')}
      </div>
    </div>
  `;
}

export function openNewPostModal(ctx) {
  const { Storage, state, showToast, renderApp } = ctx;
  const classId = getActiveClassId(state);
  const actor = getCurrentActor(Storage, state, classId);
  document.getElementById('p2-post-modal')?.remove();

  const wrap = document.createElement('div');
  wrap.id = 'p2-post-modal';
  wrap.className = 'fixed inset-0 z-50 modal-backdrop flex items-center justify-center p-4';
  wrap.onclick = (e) => { if (e.target === wrap) wrap.remove(); };

  wrap.innerHTML = `
    <div class="bg-white rounded-2xl shadow-2xl border border-slate-200 max-w-xl w-full overflow-hidden">
      <div class="px-5 py-3.5 bg-[#003B71] text-white flex items-center justify-between">
        <div class="font-bold text-sm flex items-center gap-2"><i class="fa-solid fa-pen-to-square text-sky-300"></i> Đăng bài vào Cộng đồng lớp ${escHtml(classId)}</div>
        <button type="button" onclick="document.getElementById('p2-post-modal').remove()" class="cursor-pointer"><i class="fa-solid fa-xmark"></i></button>
      </div>
      <form id="p2-post-form" class="p-5 space-y-3.5 text-xs">
        <div>
          <label class="font-bold text-slate-700 block mb-1">Chuyên mục</label>
          <select name="category" class="w-full px-3 py-2 border border-slate-300 rounded-lg bg-white">
            ${COMMUNITY_CATEGORIES.filter(c => c.id !== 'all').map(c => `<option value="${c.id}">${escHtml(c.label)}</option>`).join('')}
          </select>
        </div>
        <div>
          <label class="font-bold text-slate-700 block mb-1">Tiêu đề <span class="text-red-600">*</span></label>
          <input name="title" required placeholder="VD: Tổng hợp đề mẫu giữa kỳ môn Ngôn ngữ học..." class="w-full px-3 py-2 border border-slate-300 rounded-lg">
        </div>
        <div>
          <label class="font-bold text-slate-700 block mb-1">Nội dung <span class="text-red-600">*</span></label>
          <textarea name="content" rows="4" required placeholder="Chia sẻ chi tiết kinh nghiệm, tài liệu hoặc thông tin nhóm học..." class="w-full px-3 py-2 border border-slate-300 rounded-lg"></textarea>
        </div>
        <div class="grid grid-cols-1 sm:grid-cols-2 gap-3">
          <div>
            <label class="font-bold text-slate-700 block mb-1">Tên tài liệu đính kèm (tuỳ chọn)</label>
            <input name="attachmentName" placeholder="VD: Slide_chuong_3.pdf" class="w-full px-3 py-2 border border-slate-300 rounded-lg">
          </div>
          <div>
            <label class="font-bold text-slate-700 block mb-1">Đường dẫn (URL)</label>
            <input name="attachmentUrl" type="url" placeholder="https://drive.google.com/..." class="w-full px-3 py-2 border border-slate-300 rounded-lg">
          </div>
        </div>
        ${actor.isMonitor ? `
          <label class="flex items-center gap-2 text-slate-700 font-semibold cursor-pointer">
            <input type="checkbox" name="pinned" class="rounded border-slate-300">
            Ghim bài viết lên đầu bảng tin lớp
          </label>
        ` : ''}
        <div class="pt-3 border-t border-slate-100 flex justify-end gap-2">
          <button type="button" onclick="document.getElementById('p2-post-modal').remove()" class="px-4 py-2 bg-slate-100 rounded-lg font-bold cursor-pointer">Hủy</button>
          <button type="submit" class="px-4 py-2 bg-[#003B71] text-white rounded-lg font-bold cursor-pointer">Đăng bài ngay</button>
        </div>
      </form>
    </div>
  `;
  document.body.appendChild(wrap);
  wrap.querySelector('#p2-post-form').onsubmit = (e) => {
    e.preventDefault();
    const fd = new FormData(e.target);
    Storage.addCommunityPost(classId, {
      category: String(fd.get('category') || 'experience'),
      title: String(fd.get('title') || ''),
      content: String(fd.get('content') || ''),
      attachmentName: String(fd.get('attachmentName') || ''),
      attachmentUrl: String(fd.get('attachmentUrl') || ''),
      pinned: Boolean(fd.get('pinned')),
      authorId: actor.id,
      authorName: actor.name,
      authorRole: actor.role
    });
    wrap.remove();
    showToast('Đã đăng bài vào Cộng đồng lớp!', 'success');
    renderApp();
  };
}

// -------------------------------------------------------------
// 2. SMART ASSISTANT VIEW (Trợ lý thông minh lớp trưởng)
// -------------------------------------------------------------
export function renderSmartAssistantView(ctx) {
  const { Storage, state } = ctx;
  const classId = getActiveClassId(state);
  const messages = Storage.getAssistantMessages(classId);
  const taskStats = Storage.computeTaskStats(classId);
  const rosterVal = Storage.validateStudentRoster(Storage.getStudents(classId), Storage.getCustomColumns(classId));
  const loading = Boolean(state.assistantLoading);
  const activeMode = state.assistantMode || 'announce';

  return `
    <div class="max-w-7xl mx-auto space-y-5">
      <!-- Header -->
      <div class="bg-[#003B71] rounded-2xl p-5 sm:p-6 text-white shadow-md flex flex-col lg:flex-row lg:items-center justify-between gap-4">
        <div class="space-y-1.5">
          <div class="inline-flex items-center gap-2 px-2.5 py-1 rounded-md bg-blue-900/70 border border-blue-700 text-[11px] font-bold uppercase tracking-wider text-blue-100">
            <i class="fa-solid fa-wand-magic-sparkles text-sky-300"></i> Trợ lý điều hành · Lớp ${escHtml(classId)}
          </div>
          <h1 class="text-xl sm:text-2xl font-bold">Trợ lý Thông minh Lớp trưởng</h1>
          <p class="text-xs sm:text-sm text-blue-100 max-w-2xl">
            Tự động đọc số liệu thật từ Dashboard, Quản lý công việc, Danh sách lớp & Chuyên cần để hỗ trợ soạn thông báo, email giảng viên, tóm tắt văn bản và gợi ý ưu tiên.
          </p>
        </div>
        <div class="flex flex-wrap gap-2 shrink-0 text-[11px] font-bold">
          <span class="px-2.5 py-1.5 rounded-lg bg-blue-900/70 border border-blue-700 text-blue-100 font-mono-num">
            ${taskStats.overdue} việc trễ · ${taskStats.activeCount} đang làm
          </span>
          <span class="px-2.5 py-1.5 rounded-lg bg-blue-900/70 border border-blue-700 text-blue-100 font-mono-num">
            ${rosterVal.invalidCount} dữ liệu lỗi
          </span>
          ${typeof Storage.getKnowledgeBase === 'function' ? `
            <span class="px-2.5 py-1.5 rounded-lg bg-emerald-600/90 border border-emerald-400/50 text-white font-mono-num inline-flex items-center gap-1">
              <i class="fa-solid fa-book-open text-[10px]"></i> ${Storage.getKnowledgeBase().filter(k => k.active).length} mục Kho tri thức
            </span>
          ` : ''}
          ${messages.length > 0 ? `
            <button type="button" onclick="window.p2ClearAssistantChat()" class="px-2.5 py-1.5 rounded-lg bg-white/15 hover:bg-white/25 border border-white/25 text-white cursor-pointer">
              <i class="fa-solid fa-rotate-left mr-1"></i> Xóa hội thoại
            </button>
          ` : ''}
        </div>
      </div>

      <div class="grid grid-cols-1 lg:grid-cols-12 gap-5 items-start">
        <!-- Left: Quick Action Presets -->
        <div class="lg:col-span-4 space-y-3">
          <div class="bg-white rounded-xl border border-slate-200 p-4 shadow-xs space-y-2.5">
            <h2 class="text-xs font-bold uppercase tracking-wider text-slate-500">Tác vụ gợi ý nhanh</h2>
            <div class="space-y-2">
              ${ASSISTANT_PRESETS.map(p => `
                <button type="button" onclick="window.p2SelectAssistantPreset('${p.id}')" class="w-full text-left p-3 rounded-xl border transition-all cursor-pointer flex items-start gap-2.5 ${activeMode === p.id ? 'bg-blue-50 border-[#1D4ED8] shadow-xs' : 'bg-white border-slate-200 hover:bg-slate-50 hover:border-blue-200'}">
                  <span class="w-8 h-8 rounded-lg ${activeMode === p.id ? 'bg-[#003B71] text-white' : 'bg-slate-100 text-[#003B71]'} flex items-center justify-center shrink-0">
                    <i class="fa-solid ${p.icon} text-xs"></i>
                  </span>
                  <div class="min-w-0">
                    <div class="text-xs font-bold text-slate-900">${escHtml(p.label)}</div>
                    <div class="text-[11px] text-slate-500 leading-snug mt-0.5">${escHtml(p.desc)}</div>
                  </div>
                </button>
              `).join('')}
            </div>
          </div>

          <div class="bg-sky-50 border border-sky-200 rounded-xl p-4 text-xs text-sky-900 space-y-1">
            <div class="font-bold flex items-center gap-1.5"><i class="fa-solid fa-shield-halved text-sky-600"></i> Nguyên tắc sử dụng</div>
            <p class="leading-relaxed text-[11px]">
              Trợ lý AI chỉ hỗ trợ soạn thảo và tổng hợp thông tin dựa trên dữ liệu lớp cục bộ được đính kèm trong yêu cầu. Lớp trưởng luôn kiểm tra lại trước khi gửi chính thức cho Khoa hoặc cả lớp.
            </p>
          </div>
        </div>

        <!-- Right: Conversation + Composer -->
        <div class="lg:col-span-8 bg-white rounded-xl border border-slate-200 shadow-xs flex flex-col min-h-[540px] max-h-[72vh] overflow-hidden">
          <div id="p2-assistant-scroll" class="flex-1 overflow-y-auto p-5 space-y-4">
            ${messages.length === 0 ? `
              <div class="h-full flex flex-col items-center justify-center text-center py-12 px-4 space-y-3">
                <span class="w-14 h-14 rounded-2xl bg-blue-50 text-[#003B71] border border-blue-200 flex items-center justify-center text-2xl">
                  <i class="fa-solid fa-wand-magic-sparkles"></i>
                </span>
                <h3 class="text-base font-bold text-slate-900">Sẵn sàng hỗ trợ công việc lớp trưởng ${escHtml(classId)}</h3>
                <p class="text-xs text-slate-500 max-w-md leading-relaxed">
                  Chọn một tác vụ gợi ý nhanh ở cột bên trái hoặc nhập yêu cầu trực tiếp bên dưới. Nội dung phản hồi có thể đăng ngay thành thông báo lớp hoặc chuyển thành nhiệm vụ mới.
                </p>
              </div>
            ` : messages.map((m, idx) => {
              if (m.role === 'user') {
                return `
                  <div class="flex justify-end">
                    <div class="max-w-[85%] bg-[#003B71] text-white rounded-2xl rounded-tr-sm px-4 py-3 text-xs leading-relaxed whitespace-pre-line shadow-xs">
                      ${escHtml(m.text)}
                    </div>
                  </div>
                `;
              }
              if (m.isError) {
                return `
                  <div class="flex justify-start">
                    <div class="max-w-[90%] bg-red-50 text-red-800 border border-red-200 rounded-2xl rounded-tl-sm px-4 py-3 text-xs space-y-1">
                      <div class="font-bold flex items-center gap-1.5"><i class="fa-solid fa-circle-exclamation"></i> Không thể xử lý yêu cầu</div>
                      <div>${escHtml(m.text)}</div>
                    </div>
                  </div>
                `;
              }
              return `
                <div class="flex justify-start">
                  <div class="max-w-[92%] bg-slate-50 border border-slate-200 rounded-2xl rounded-tl-sm p-4 space-y-3 text-xs text-slate-800 shadow-xs">
                    <div class="flex items-center justify-between gap-2 pb-1.5 border-b border-slate-200/80">
                      <span class="font-bold text-[#003B71] flex items-center gap-1.5">
                        <i class="fa-solid fa-wand-magic-sparkles text-[#1D4ED8]"></i> Trợ lý Lớp trưởng
                      </span>
                      <span class="text-[10px] text-slate-400 font-mono-num">${formatViDateTime(m.at)}</span>
                    </div>
                    <div class="space-y-1 leading-relaxed">${formatSafeMarkdown(m.text)}</div>
                    <div class="pt-2 border-t border-slate-200/80 flex flex-wrap gap-1.5">
                      <button type="button" onclick="window.p2CopyAssistantMsg(${idx})" class="px-2.5 py-1 bg-white hover:bg-blue-50 text-slate-700 hover:text-[#003B71] border border-slate-200 rounded-lg font-semibold cursor-pointer">
                        <i class="fa-regular fa-copy mr-1"></i> Sao chép
                      </button>
                      <button type="button" onclick="window.p2PublishAssistantToNoti(${idx})" class="px-2.5 py-1 bg-sky-50 hover:bg-sky-100 text-sky-800 border border-sky-200 rounded-lg font-bold cursor-pointer">
                        <i class="fa-solid fa-bullhorn mr-1"></i> Đăng thông báo lớp
                      </button>
                      <button type="button" onclick="window.p2CreateTaskFromAssistant(${idx})" class="px-2.5 py-1 bg-indigo-50 hover:bg-indigo-100 text-indigo-800 border border-indigo-200 rounded-lg font-bold cursor-pointer">
                        <i class="fa-solid fa-list-check mr-1"></i> Tạo nhiệm vụ
                      </button>
                    </div>
                  </div>
                </div>
              `;
            }).join('')}

            ${loading ? `
              <div class="flex justify-start">
                <div class="bg-blue-50 border border-blue-200 rounded-2xl rounded-tl-sm px-4 py-3 text-xs text-[#003B71] font-semibold flex items-center gap-2">
                  <i class="fa-solid fa-spinner fa-spin"></i> Trợ lý đang phân tích dữ liệu lớp và soạn thảo...
                </div>
              </div>
            ` : ''}
          </div>

          <form onsubmit="window.p2SendAssistantPrompt(event)" class="p-4 bg-slate-50 border-t border-slate-200 space-y-2.5 shrink-0">
            <textarea id="p2-assistant-input" rows="3" placeholder="Nhập yêu cầu hoặc dán thông báo Khoa cần tóm tắt..." ${loading ? 'disabled' : ''} class="w-full p-3 text-xs bg-white border border-slate-300 rounded-xl focus:outline-none focus:border-[#1D4ED8] leading-relaxed">${escHtml(state.assistantDraft || '')}</textarea>
            <div class="flex items-center justify-between gap-2">
              <span class="text-[11px] text-slate-500">
                <i class="fa-solid fa-database text-[#1D4ED8] mr-1"></i> Đã đính kèm bối cảnh số liệu thực tế lớp ${escHtml(classId)}
              </span>
              <button type="submit" ${loading ? 'disabled' : ''} class="px-4 py-2 bg-[#003B71] hover:bg-blue-900 disabled:opacity-60 text-white text-xs font-bold rounded-xl cursor-pointer inline-flex items-center gap-1.5">
                <i class="fa-solid ${loading ? 'fa-spinner fa-spin' : 'fa-paper-plane'}"></i>
                ${loading ? 'Đang xử lý...' : 'Gửi yêu cầu'}
              </button>
            </div>
          </form>
        </div>
      </div>
    </div>
  `;
}

// -------------------------------------------------------------
// 3. REGISTER GLOBAL P2 HANDLERS
// -------------------------------------------------------------
export function registerP2Globals(ctx) {
  const { Storage, state, showToast, renderApp } = ctx;

  // Class Community
  window.p2SetCommunityCat = (c) => { state.communityCategory = c; renderApp(); };
  window.p2SetCommunitySubTab = (t) => { state.communitySubTab = t; renderApp(); };
  window.p2SetCommunitySearch = (val) => {
    state.communitySearch = val;
    const input = document.querySelector('input[oninput*="p2SetCommunitySearch"]');
    const pos = input ? input.selectionStart : val.length;
    renderApp();
    requestAnimationFrame(() => {
      const next = document.querySelector('input[oninput*="p2SetCommunitySearch"]');
      if (next) { next.focus(); try { next.setSelectionRange(pos, pos); } catch {} }
    });
  };
  window.p2OpenNewPostModal = () => openNewPostModal(ctx);

  window.p2ToggleLike = (postId) => {
    const classId = getActiveClassId(state);
    const actor = getCurrentActor(Storage, state, classId);
    Storage.toggleCommunityLike(classId, postId, actor.id);
    renderApp();
  };

  window.p2TogglePin = (postId) => {
    Storage.toggleCommunityPin(getActiveClassId(state), postId);
    showToast('Đã cập nhật trạng thái ghim bài viết', 'info');
    renderApp();
  };

  window.p2DeletePost = (postId) => {
    Storage.deleteCommunityPost(getActiveClassId(state), postId);
    showToast('Đã xóa bài viết khỏi Cộng đồng lớp', 'info');
    renderApp();
  };

  window.p2SubmitComment = (evt, postId) => {
    evt.preventDefault();
    const text = String(new FormData(evt.target).get('commentText') || '').trim();
    if (!text) return;
    const classId = getActiveClassId(state);
    const actor = getCurrentActor(Storage, state, classId);
    Storage.addCommunityComment(classId, postId, { authorId: actor.id, authorName: actor.name, text });
    showToast('Đã đăng bình luận', 'success');
    renderApp();
  };

  // Smart Assistant
  window.p2SelectAssistantPreset = (presetId) => {
    const p = ASSISTANT_PRESETS.find(x => x.id === presetId);
    if (!p) return;
    state.assistantMode = p.id;
    state.assistantDraft = p.prompt;
    renderApp();
    requestAnimationFrame(() => {
      const el = document.getElementById('p2-assistant-input');
      if (el) { el.focus(); el.scrollIntoView({ behavior: 'smooth', block: 'center' }); }
    });
  };

  window.p2ClearAssistantChat = () => {
    Storage.saveAssistantMessages(getActiveClassId(state), []);
    state.assistantDraft = '';
    showToast('Đã xóa lịch sử trò chuyện', 'info');
    renderApp();
  };

  window.p2SendAssistantPrompt = async (evt) => {
    evt.preventDefault();
    if (state.assistantLoading) return;
    const inputEl = document.getElementById('p2-assistant-input');
    const prompt = String(inputEl ? inputEl.value : '').trim();
    if (!prompt) return;

    const classId = getActiveClassId(state);
    const msgs = Storage.getAssistantMessages(classId);
    const userMsg = { role: 'user', text: prompt, at: new Date().toISOString() };
    msgs.push(userMsg);
    Storage.saveAssistantMessages(classId, msgs);
    state.assistantDraft = '';
    state.assistantLoading = true;
    renderApp();

    try {
      const res = await fetch('/api/assistant', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({
          prompt,
          mode: state.assistantMode || 'general',
          classContext: buildLiveClassContext(Storage, classId),
          knowledgeBase: typeof Storage.getKnowledgeBaseSummaryForAI === 'function' ? Storage.getKnowledgeBaseSummaryForAI() : '',
          history: msgs.slice(-5, -1)
        })
      });
      const data = await res.json().catch(() => ({}));
      if (!res.ok || !data.reply) {
        throw new Error(data.error || `Lỗi máy chủ (${res.status})`);
      }
      const next = Storage.getAssistantMessages(classId);
      next.push({ role: 'assistant', text: data.reply, at: new Date().toISOString() });
      Storage.saveAssistantMessages(classId, next);
    } catch (err) {
      const next = Storage.getAssistantMessages(classId);
      next.push({
        role: 'assistant',
        isError: true,
        text: err && err.message ? err.message : 'Không thể kết nối tới trợ lý AI. Vui lòng thử lại.',
        at: new Date().toISOString()
      });
      Storage.saveAssistantMessages(classId, next);
    } finally {
      state.assistantLoading = false;
      renderApp();
      requestAnimationFrame(() => {
        const sc = document.getElementById('p2-assistant-scroll');
        if (sc) sc.scrollTop = sc.scrollHeight;
      });
    }
  };

  window.p2CopyAssistantMsg = (idx) => {
    const msgs = Storage.getAssistantMessages(getActiveClassId(state));
    const m = msgs[idx];
    if (m && navigator.clipboard) {
      navigator.clipboard.writeText(m.text).then(() => showToast('Đã sao chép nội dung!', 'success'));
    }
  };

  window.p2PublishAssistantToNoti = (idx) => {
    const classId = getActiveClassId(state);
    const m = Storage.getAssistantMessages(classId)[idx];
    if (!m) return;
    const firstLine = m.text.split('\n').map(l => l.replace(/\*\*/g, '').trim()).find(Boolean) || 'Thông báo mới từ Lớp trưởng';
    Storage.addClassNotification(classId, {
      source: 'Lớp trưởng',
      sourceBadgeClass: 'bg-blue-50 text-blue-800 border-blue-200',
      title: firstLine.slice(0, 120),
      summary: m.text.replace(/\*\*/g, '').slice(0, 450),
      sender: state.currentUser?.fullName || 'Lớp trưởng'
    });
    showToast('Đã đăng lên Thông báo lớp (đồng bộ Dashboard & Student Portal)!', 'success');
  };

  window.p2CreateTaskFromAssistant = (idx) => {
    const classId = getActiveClassId(state);
    const m = Storage.getAssistantMessages(classId)[idx];
    if (!m || typeof window.p0OpenTaskModal !== 'function') return;
    const firstLine = m.text.split('\n').map(l => l.replace(/\*\*/g, '').trim()).find(Boolean) || 'Nhiệm vụ mới';
    window.p0OpenTaskModal(null, {
      title: firstLine.slice(0, 120),
      description: m.text.replace(/\*\*/g, ''),
      category: 'hanh_chinh',
      deadline: offsetDateISO(5),
      source: 'manual'
    });
  };
}
