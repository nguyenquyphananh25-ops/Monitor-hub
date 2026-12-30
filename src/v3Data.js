/**
 * ULIS Class Monitor Hub - Version 3.0 Institutional Upgrade Data
 * 7 Institutional Admin Roles, Routing Rules Engine, Seed Requests,
 * Official Announcements, and Multi-Class Monitoring Catalog.
 * Strict Palette: Navy (#003B71), Royal Blue (#1D4ED8), Sky (#0284C7),
 * Indigo (#4F46E5), Emerald (#059669), Crimson (#DC2626), Slate neutrals.
 */

import { offsetDateISO } from './p0Data.js';

export const ADMIN_UNITS = [
  {
    id: 'super_admin',
    shortName: 'Super Admin',
    label: 'Quản trị toàn hệ thống (Super Admin)',
    username: 'superadmin_ulis',
    description: 'Quản trị tài khoản, phân quyền, cây tổ chức, cấu hình hệ thống & nhật ký Audit',
    icon: 'fa-solid fa-shield-halved',
    badgeClass: 'bg-[#003B71] text-white border-[#003B71]',
    softBadgeClass: 'bg-blue-50 text-[#003B71] border-blue-200',
    accentColor: '#003B71',
    scopeLabel: 'Toàn trường · Toàn quyền',
    isSuperAdmin: true,
    facultyScope: 'ALL'
  },
  {
    id: 'ctcthssv',
    shortName: 'Phòng CTCTHSSV',
    label: 'Phòng Chính trị & Công tác HSSV',
    username: 'admin_cthssv',
    description: 'Chế độ chính sách, học bổng, điểm rèn luyện (ĐRL), đời sống & hỗ trợ sinh viên',
    icon: 'fa-solid fa-people-group',
    badgeClass: 'bg-[#1D4ED8] text-white border-[#1D4ED8]',
    softBadgeClass: 'bg-blue-50 text-blue-800 border-blue-200',
    accentColor: '#1D4ED8',
    scopeLabel: 'Toàn trường · CT&CTHSSV',
    isSuperAdmin: false,
    facultyScope: 'ALL'
  },
  {
    id: 'dao_tao',
    shortName: 'Phòng Đào tạo',
    label: 'Phòng Đào tạo',
    username: 'admin_daotao',
    description: 'Chương trình đào tạo, đăng ký học phần, lịch học/thi, kết quả học tập',
    icon: 'fa-solid fa-graduation-cap',
    badgeClass: 'bg-[#0284C7] text-white border-[#0284C7]',
    softBadgeClass: 'bg-sky-50 text-sky-800 border-sky-200',
    accentColor: '#0284C7',
    scopeLabel: 'Toàn trường · Đào tạo',
    isSuperAdmin: false,
    facultyScope: 'ALL'
  },
  {
    id: 'tai_chinh',
    shortName: 'Đơn vị Tài chính',
    label: 'Phòng Kế hoạch – Tài chính',
    username: 'admin_taichinh',
    description: 'Học phí, lệ phí, biên lai điện tử và các khoản thu – chi sinh viên',
    icon: 'fa-solid fa-coins',
    badgeClass: 'bg-[#059669] text-white border-[#059669]',
    softBadgeClass: 'bg-emerald-50 text-emerald-800 border-emerald-200',
    accentColor: '#059669',
    scopeLabel: 'Toàn trường · Tài chính',
    isSuperAdmin: false,
    facultyScope: 'ALL'
  },
  {
    id: 'doan_hoi',
    shortName: 'Đoàn – Hội',
    label: 'Đoàn Thanh niên – Hội Sinh viên',
    username: 'admin_doanhoi',
    description: 'Hoạt động Đoàn – Hội, tình nguyện, câu lạc bộ và phong trào sinh viên',
    icon: 'fa-solid fa-flag',
    badgeClass: 'bg-[#4F46E5] text-white border-[#4F46E5]',
    softBadgeClass: 'bg-indigo-50 text-indigo-800 border-indigo-200',
    accentColor: '#4F46E5',
    scopeLabel: 'Toàn trường · Đoàn – Hội',
    isSuperAdmin: false,
    facultyScope: 'ALL'
  },
  {
    id: 'khoa_anh',
    shortName: 'BCN Khoa / VP Khoa',
    label: 'Ban Chủ nhiệm Khoa / Văn phòng Khoa NN&VH Anh',
    username: 'admin_khoa_anh',
    description: 'Theo dõi sinh viên, xử lý phản ánh cấp Khoa và xác nhận giấy tờ chuyên môn',
    icon: 'fa-solid fa-building-columns',
    badgeClass: 'bg-slate-800 text-white border-slate-800',
    softBadgeClass: 'bg-slate-100 text-slate-800 border-slate-300',
    accentColor: '#1E293B',
    scopeLabel: 'Khoa NN&VH Anh',
    isSuperAdmin: false,
    facultyScope: 'Khoa NN&VH Anh'
  },
  {
    id: 'cvht',
    shortName: 'Cố vấn học tập',
    label: 'Cố vấn học tập (CVHT)',
    username: 'admin_cvht_23e12',
    description: 'Theo dõi lớp phụ trách (23E12, 23E14), tư vấn học tập & phối hợp liên đơn vị',
    icon: 'fa-solid fa-chalkboard-user',
    badgeClass: 'bg-sky-700 text-white border-sky-700',
    softBadgeClass: 'bg-sky-50 text-sky-900 border-sky-200',
    accentColor: '#0369A1',
    scopeLabel: 'Lớp phụ trách: 23E12',
    isSuperAdmin: false,
    facultyScope: 'Khoa NN&VH Anh',
    classScope: ['23E12']
  }
];

export const ADMIN_UNIT_MAP = Object.fromEntries(ADMIN_UNITS.map(u => [u.id, u]));

export const INSTITUTIONAL_ADMIN_USERS = [
  {
    username: 'superadmin_ulis',
    password: 'ulis',
    fullName: 'PGS.TS. Nguyễn Minh Đức',
    studentId: 'CB-SA-001',
    dob: '1980-03-10',
    classId: 'ALL',
    faculty: 'Ban Giám hiệu · Trung tâm CNTT',
    phone: '02437547200',
    email: 'superadmin@ulis.vnu.edu.vn',
    status: 'verified',
    role: 'admin',
    adminUnitId: 'super_admin',
    signature: null
  },
  {
    username: 'admin_daotao',
    password: 'ulis',
    fullName: 'ThS. Phạm Quốc Bảo',
    studentId: 'CB-DT-014',
    dob: '1987-08-22',
    classId: 'ALL',
    faculty: 'Phòng Đào tạo',
    phone: '02437547260',
    email: 'daotao@ulis.vnu.edu.vn',
    status: 'verified',
    role: 'admin',
    adminUnitId: 'dao_tao',
    signature: null
  },
  {
    username: 'admin_taichinh',
    password: 'ulis',
    fullName: 'CN. Lê Thu Trang',
    studentId: 'CB-TC-008',
    dob: '1990-02-14',
    classId: 'ALL',
    faculty: 'Phòng Kế hoạch – Tài chính',
    phone: '02437547272',
    email: 'taichinh@ulis.vnu.edu.vn',
    status: 'verified',
    role: 'admin',
    adminUnitId: 'tai_chinh',
    signature: null
  },
  {
    username: 'admin_doanhoi',
    password: 'ulis',
    fullName: 'Đ/c Hoàng Minh Khôi',
    studentId: 'CB-DH-005',
    dob: '1995-07-19',
    classId: 'ALL',
    faculty: 'Đoàn Thanh niên – Hội Sinh viên',
    phone: '02437547285',
    email: 'doanhoi@ulis.vnu.edu.vn',
    status: 'verified',
    role: 'admin',
    adminUnitId: 'doan_hoi',
    signature: null
  },
  {
    username: 'admin_khoa_anh',
    password: 'ulis',
    fullName: 'TS. Nguyễn Thị Minh Tâm',
    studentId: 'CB-KA-002',
    dob: '1982-10-05',
    classId: 'ALL',
    faculty: 'Khoa NN&VH Anh',
    phone: '0912834567',
    email: 'tam.ntm@vnu.edu.vn',
    status: 'verified',
    role: 'admin',
    adminUnitId: 'khoa_anh',
    signature: null
  },
  {
    username: 'admin_cvht_23e12',
    password: 'ulis',
    fullName: 'ThS. Trần Phương Anh',
    studentId: 'CB-CV-031',
    dob: '1991-05-28',
    classId: '23E12',
    faculty: 'Khoa NN&VH Anh',
    phone: '0904789012',
    email: 'anh.tp@vnu.edu.vn',
    status: 'verified',
    role: 'admin',
    adminUnitId: 'cvht',
    signature: null
  }
];

export const ADMIN_SIDEBAR_ITEMS = [
  { id: 'admin_dashboard', num: 1, label: 'Bảng điều khiển quản trị', short: 'Dashboard', icon: 'fa-solid fa-chart-line', phase: 1 },
  { id: 'admin_requests', num: 2, label: 'Trung tâm tiếp nhận yêu cầu', short: 'Request Center', icon: 'fa-solid fa-inbox', phase: 1 },
  { id: 'admin_routing', num: 3, label: 'Phân luồng & Chuyển tiếp', short: 'Routing & SLA', icon: 'fa-solid fa-route', phase: 1 },
  { id: 'admin_announcements', num: 4, label: 'Quản lý thông báo chính thức', short: 'Announcements', icon: 'fa-solid fa-bullhorn', phase: 1 },
  { id: 'admin_monitoring', num: 5, label: 'Theo dõi lớp & Sinh viên', short: 'Monitoring', icon: 'fa-solid fa-users-viewfinder', phase: 1 },
  { id: 'admin_workflows', num: 6, label: 'Quy trình hành chính', short: 'Workflows', icon: 'fa-solid fa-diagram-project', phase: 2 },
  { id: 'admin_analytics', num: 7, label: 'Báo cáo & Phân tích', short: 'Analytics', icon: 'fa-solid fa-chart-pie', phase: 2 },
  { id: 'admin_kb', num: 8, label: 'Kho tri thức & FAQ', short: 'Knowledge Base', icon: 'fa-solid fa-book-open', phase: 2 },
  { id: 'admin_orgs', num: 9, label: 'Người dùng, Vai trò & Đơn vị', short: 'Users & Orgs', icon: 'fa-solid fa-sitemap', phase: 2, superAdminOnly: true },
  { id: 'admin_settings', num: 10, label: 'Cấu hình hệ thống', short: 'Settings', icon: 'fa-solid fa-sliders', phase: 2, superAdminOnly: true }
];

export const REQUEST_STATUSES = [
  { id: 'pending', label: 'Chờ tiếp nhận', badgeClass: 'bg-slate-100 text-slate-700 border-slate-300', barColor: '#64748B' },
  { id: 'received', label: 'Đã tiếp nhận', badgeClass: 'bg-sky-50 text-sky-800 border-sky-200', barColor: '#0284C7' },
  { id: 'in_progress', label: 'Đang xử lý', badgeClass: 'bg-indigo-50 text-indigo-800 border-indigo-200', barColor: '#4F46E5' },
  { id: 'resolved', label: 'Đã hoàn thành', badgeClass: 'bg-emerald-50 text-emerald-800 border-emerald-200', barColor: '#059669' }
];

export const REQUEST_STATUS_MAP = Object.fromEntries(REQUEST_STATUSES.map(s => [s.id, s]));

export const REQUEST_PRIORITIES = [
  { id: 'high', label: 'Ưu tiên cao', badgeClass: 'bg-red-50 text-red-700 border-red-200' },
  { id: 'medium', label: 'Trung bình', badgeClass: 'bg-sky-50 text-sky-800 border-sky-200' },
  { id: 'low', label: 'Thấp', badgeClass: 'bg-slate-100 text-slate-600 border-slate-200' }
];

export const REQUEST_PRIORITY_MAP = Object.fromEntries(REQUEST_PRIORITIES.map(p => [p.id, p]));

export const REQUEST_CATEGORIES = [
  { id: 'tuition', label: 'Học phí / lệ phí', defaultUnitId: 'tai_chinh', slaHours: 48 },
  { id: 'academic', label: 'Đăng ký học phần / lịch thi / điểm', defaultUnitId: 'dao_tao', slaHours: 48 },
  { id: 'policy_drl', label: 'Chế độ chính sách / ĐRL / đời sống', defaultUnitId: 'ctcthssv', slaHours: 72 },
  { id: 'youth_union', label: 'Hoạt động Đoàn – Hội', defaultUnitId: 'doan_hoi', slaHours: 48 },
  { id: 'faculty_issue', label: 'Phản ánh cấp Khoa', defaultUnitId: 'khoa_anh', slaHours: 48 },
  { id: 'advisor', label: 'Tư vấn học tập / Lớp', defaultUnitId: 'cvht', slaHours: 24 }
];

export const REQUEST_CATEGORY_MAP = Object.fromEntries(REQUEST_CATEGORIES.map(c => [c.id, c]));

export const ROUTING_RULES = [
  {
    id: 'rule_tuition',
    name: 'Tài chính – Học phí & Lệ phí',
    categoryId: 'tuition',
    keywords: ['học phí', 'lệ phí', 'biên lai', 'nộp tiền', 'miễn giảm', 'chuyển khoản', 'tín chỉ thu', 'công nợ'],
    targetUnitId: 'tai_chinh',
    slaHours: 48,
    enabled: true
  },
  {
    id: 'rule_academic',
    name: 'Đào tạo – Học phần, Lịch thi & Điểm',
    categoryId: 'academic',
    keywords: ['đăng ký học phần', 'lịch thi', 'bảng điểm', 'phúc khảo', 'tín chỉ', 'hủy môn', 'chứng chỉ', 'bằng'],
    targetUnitId: 'dao_tao',
    slaHours: 48,
    enabled: true
  },
  {
    id: 'rule_policy',
    name: 'CT&CTHSSV – Chính sách, ĐRL & Đời sống',
    categoryId: 'policy_drl',
    keywords: ['điểm rèn luyện', 'đrl', 'chế độ', 'chính sách', 'học bổng', 'xác nhận sinh viên', 'ký túc xá', 'bhyt', 'bảo hiểm'],
    targetUnitId: 'ctcthssv',
    slaHours: 72,
    enabled: true
  },
  {
    id: 'rule_youth',
    name: 'Đoàn – Hội & Phong trào Sinh viên',
    categoryId: 'youth_union',
    keywords: ['đoàn', 'hội', 'sổ đoàn', 'sinh hoạt chi hội', 'tình nguyện', 'clb', 'giấy chứng nhận hoạt động', 'mùa hè xanh'],
    targetUnitId: 'doan_hoi',
    slaHours: 48,
    enabled: true
  },
  {
    id: 'rule_faculty',
    name: 'Ban Chủ nhiệm Khoa / Văn phòng Khoa',
    categoryId: 'faculty_issue',
    keywords: ['khoa', 'giảng viên', 'phòng học', 'bài tập lớn', 'đề cương', 'thực tập'],
    targetUnitId: 'khoa_anh',
    slaHours: 48,
    enabled: true
  },
  {
    id: 'rule_advisor',
    name: 'Cố vấn học tập – Tư vấn lớp',
    categoryId: 'advisor',
    keywords: ['cố vấn', 'chuyên cần', 'cảnh báo học vụ', 'nghỉ học', 'xin phép', 'tư vấn'],
    targetUnitId: 'cvht',
    slaHours: 24,
    enabled: true
  }
];

export function routeRequestByRule({ title = '', description = '', categoryId = '' }, rules = ROUTING_RULES) {
  const activeRules = rules.filter(r => r.enabled);
  const text = `${title} ${description}`.toLowerCase();

  for (const r of activeRules) {
    if (r.keywords.some(kw => text.includes(kw.toLowerCase()))) {
      return {
        unitId: r.targetUnitId,
        categoryId: r.categoryId,
        slaHours: r.slaHours,
        matchedRule: r.name,
        reason: `Khớp từ khóa tự động thuộc quy tắc "${r.name}"`
      };
    }
  }

  if (categoryId && REQUEST_CATEGORY_MAP[categoryId]) {
    const cat = REQUEST_CATEGORY_MAP[categoryId];
    return {
      unitId: cat.defaultUnitId,
      categoryId: cat.id,
      slaHours: cat.slaHours,
      matchedRule: cat.label,
      reason: `Phân luồng mặc định theo lĩnh vực "${cat.label}"`
    };
  }

  return {
    unitId: 'ctcthssv',
    categoryId: 'policy_drl',
    slaHours: 72,
    matchedRule: 'Phân luồng chung CT&CTHSSV',
    reason: 'Không khớp từ khóa chuyên biệt — chuyển về đầu mối tiếp nhận chung Phòng CT&CTHSSV'
  };
}

export function getAdminUnitForUser(user) {
  if (!user || user.role !== 'admin') return null;
  if (user.adminUnitId && ADMIN_UNIT_MAP[user.adminUnitId]) {
    return ADMIN_UNIT_MAP[user.adminUnitId];
  }
  if (user.username === 'admin_cthssv') return ADMIN_UNIT_MAP.ctcthssv;
  return ADMIN_UNIT_MAP.super_admin;
}

export function mapSupportCategoryToV3(supportCatId) {
  const map = {
    hoc_vu: 'academic',
    hanh_chinh_sv: 'policy_drl',
    doan_hoi: 'youth_union',
    co_van: 'advisor',
    van_phong_khoa: 'faculty_issue',
    tai_chinh: 'tuition'
  };
  return map[supportCatId] || 'policy_drl';
}

export function buildInitialInstitutionalRequests() {
  const now = Date.now();
  const h = (hrs) => new Date(now + hrs * 3600 * 1000).toISOString();

  return [
    {
      id: 'ireq_001',
      code: 'REQ-2026-001',
      sourceType: 'student_portal',
      senderId: '23040120',
      senderName: 'Trần Bảo Ngọc',
      senderRole: 'Sinh viên',
      classId: '23E12',
      faculty: 'Khoa NN&VH Anh',
      cohort: 'QH2023',
      categoryId: 'academic',
      assignedUnitId: 'dao_tao',
      priority: 'high',
      status: 'pending',
      escalated: false,
      title: 'Xin điều chỉnh trùng lịch thi môn Ngữ nghĩa học và Kỹ năng Viết 3',
      description: 'Hai học phần ENG2012 và ENG2025 hiện trùng ca sáng thứ Năm (08:00). Kính đề nghị Phòng Đào tạo kiểm tra và hỗ trợ xếp lại ca thi phù hợp.',
      attachmentName: 'Anh_chup_lich_thi_23040120.png',
      attachmentUrl: '',
      slaDeadline: h(-6),
      matchedRule: 'Đào tạo – Học phần, Lịch thi & Điểm',
      createdAt: h(-54),
      updatedAt: h(-54),
      messages: [
        {
          id: 'msg_101',
          senderName: 'Trần Bảo Ngọc',
          senderRole: 'Sinh viên',
          isStaff: false,
          text: 'Em gửi kèm thông tin lịch thi hiển thị trên Portal đào tạo. Mong thầy cô hỗ trợ sớm ạ.',
          at: h(-54)
        }
      ],
      timeline: [
        { id: 'tl_101', actor: 'Hệ thống phân luồng', action: 'Tiếp nhận & tự động phân luồng về Phòng Đào tạo (SLA 48h)', at: h(-54) }
      ]
    },
    {
      id: 'ireq_002',
      code: 'REQ-2026-002',
      sourceType: 'student_portal',
      senderId: '23040112',
      senderName: 'Nguyễn Thu Hà',
      senderRole: 'Lớp trưởng',
      classId: '23E12',
      faculty: 'Khoa NN&VH Anh',
      cohort: 'QH2023',
      categoryId: 'policy_drl',
      assignedUnitId: 'ctcthssv',
      priority: 'medium',
      status: 'in_progress',
      escalated: false,
      title: 'Xác nhận danh sách cộng điểm rèn luyện tình nguyện ULIS Green Day',
      description: 'Lớp 23E12 có 18 sinh viên tham gia hỗ trợ sự kiện ULIS Green Day nhưng trên bảng tổng hợp mới ghi nhận 14 bạn. Nhờ Phòng rà soát bổ sung.',
      attachmentName: 'Danh_sach_diem_danh_GreenDay_23E12.xlsx',
      attachmentUrl: '',
      slaDeadline: h(16),
      matchedRule: 'CT&CTHSSV – Chính sách, ĐRL & Đời sống',
      createdAt: h(-26),
      updatedAt: h(-5),
      messages: [
        {
          id: 'msg_201',
          senderName: 'Nguyễn Thu Hà',
          senderRole: 'Lớp trưởng',
          isStaff: false,
          text: 'Em gửi kèm danh sách 4 bạn chưa được cập nhật điểm minh chứng ạ.',
          at: h(-26)
        },
        {
          id: 'msg_202',
          senderName: 'ThS. Vũ Thị Mai Anh',
          senderRole: 'Phòng CTCTHSSV',
          isStaff: true,
          text: 'Phòng đã tiếp nhận và đang đối chiếu với Ban Tổ chức chương trình. Sẽ cập nhật lại trước ngày mai.',
          at: h(-5)
        }
      ],
      timeline: [
        { id: 'tl_201', actor: 'Hệ thống phân luồng', action: 'Phân luồng tự động về Phòng CT&CTHSSV (SLA 72h)', at: h(-26) },
        { id: 'tl_202', actor: 'ThS. Vũ Thị Mai Anh', action: 'Chuyển trạng thái sang "Đang xử lý"', at: h(-5) }
      ]
    },
    {
      id: 'ireq_003',
      code: 'REQ-2026-003',
      sourceType: 'student_portal',
      senderId: '23040115',
      senderName: 'Lê Minh Anh',
      senderRole: 'Sinh viên',
      classId: '23E12',
      faculty: 'Khoa NN&VH Anh',
      cohort: 'QH2023',
      categoryId: 'tuition',
      assignedUnitId: 'tai_chinh',
      priority: 'high',
      status: 'received',
      escalated: true,
      title: 'Đã chuyển khoản học phí HK2 nhưng Portal vẫn báo chưa hoàn thành',
      description: 'Em đã thanh toán học phí qua mã QR VNU từ 3 ngày trước nhưng tài khoản vẫn hiển thị nợ học phí, lo bị khóa đăng ký học phần.',
      attachmentName: 'Bien_lai_chuyen_khoan_23040115.jpg',
      attachmentUrl: '',
      slaDeadline: h(10),
      matchedRule: 'Tài chính – Học phí & Lệ phí',
      createdAt: h(-38),
      updatedAt: h(-2),
      messages: [
        {
          id: 'msg_301',
          senderName: 'Lê Minh Anh',
          senderRole: 'Sinh viên',
          isStaff: false,
          text: 'Mã giao dịch ngân hàng của em là FT2636389102 ạ.',
          at: h(-38)
        },
        {
          id: 'msg_302',
          senderName: 'CN. Lê Thu Trang',
          senderRole: 'Đơn vị Tài chính',
          isStaff: true,
          text: 'Đơn vị đã ghi nhận giao dịch và đang chờ ngân hàng đối soát lô ngày hôm kia.',
          at: h(-2)
        }
      ],
      timeline: [
        { id: 'tl_301', actor: 'Hệ thống phân luồng', action: 'Tự động chuyển về Đơn vị Tài chính (SLA 48h)', at: h(-38) },
        { id: 'tl_302', actor: 'ThS. Vũ Thị Mai Anh', action: 'Chuyển cấp xử lý (Escalate) do sát hạn khóa đăng ký học phần', at: h(-12) },
        { id: 'tl_303', actor: 'CN. Lê Thu Trang', action: 'Xác nhận Đã tiếp nhận & phản hồi trực tiếp', at: h(-2) }
      ]
    },
    {
      id: 'ireq_004',
      code: 'REQ-2026-004',
      sourceType: 'monitor_hub',
      senderId: '23040589',
      senderName: 'Trần Hoàng Nam',
      senderRole: 'Lớp trưởng',
      classId: '23G4',
      faculty: 'Khoa NN&VH Đức',
      cohort: 'QH2023',
      categoryId: 'youth_union',
      assignedUnitId: 'doan_hoi',
      priority: 'medium',
      status: 'pending',
      escalated: false,
      title: 'Đăng ký duyệt kế hoạch tổ chức Đại hội Chi hội lớp 23G4',
      description: 'Chi hội 23G4 gửi dự thảo kịch bản, danh sách nhân sự dự kiến và xin phê duyệt lịch tổ chức vào thứ Bảy tuần sau tại phòng 304B2.',
      attachmentName: 'Ho_so_Dai_hoi_Chi_hoi_23G4.pdf',
      attachmentUrl: '',
      slaDeadline: h(28),
      matchedRule: 'Đoàn – Hội & Phong trào Sinh viên',
      createdAt: h(-18),
      updatedAt: h(-18),
      messages: [],
      timeline: [
        { id: 'tl_401', actor: 'Hệ thống phân luồng', action: 'Phân luồng tự động về Đoàn – Hội (SLA 48h)', at: h(-18) }
      ]
    },
    {
      id: 'ireq_005',
      code: 'REQ-2026-005',
      sourceType: 'student_portal',
      senderId: '22040301',
      senderName: 'Phạm Khánh Linh',
      senderRole: 'Sinh viên',
      classId: '22J1',
      faculty: 'Khoa NN&VH Nhật Bản',
      cohort: 'QH2022',
      categoryId: 'faculty_issue',
      assignedUnitId: 'khoa_anh',
      priority: 'medium',
      status: 'in_progress',
      escalated: false,
      title: 'Phản ánh thiết bị âm thanh phòng nghe B3-204 bị rè khi thi nói',
      description: 'Đề nghị Văn phòng Khoa kiểm tra micro và loa phòng B3-204 trước đợt kiểm tra kỹ năng nghe – nói giữa kỳ.',
      attachmentName: '',
      attachmentUrl: '',
      slaDeadline: h(-3),
      matchedRule: 'Ban Chủ nhiệm Khoa / Văn phòng Khoa',
      createdAt: h(-52),
      updatedAt: h(-8),
      messages: [
        {
          id: 'msg_501',
          senderName: 'TS. Nguyễn Thị Minh Tâm',
          senderRole: 'BCN Khoa / VP Khoa',
          isStaff: true,
          text: 'Khoa đã chuyển thông tin cho bộ phận kỹ thuật kiểm tra thiết bị sáng mai.',
          at: h(-8)
        }
      ],
      timeline: [
        { id: 'tl_501', actor: 'Hệ thống phân luồng', action: 'Phân luồng về BCN Khoa / VP Khoa', at: h(-52) },
        { id: 'tl_502', actor: 'TS. Nguyễn Thị Minh Tâm', action: 'Đang phối hợp kỹ thuật xử lý', at: h(-8) }
      ]
    },
    {
      id: 'ireq_006',
      code: 'REQ-2026-006',
      sourceType: 'student_portal',
      senderId: '23040125',
      senderName: 'Đỗ Quang Huy',
      senderRole: 'Sinh viên',
      classId: '23E12',
      faculty: 'Khoa NN&VH Anh',
      cohort: 'QH2023',
      categoryId: 'advisor',
      assignedUnitId: 'cvht',
      priority: 'high',
      status: 'pending',
      escalated: false,
      title: 'Xin tư vấn lộ trình học bù khi nghỉ ốm 2 buổi môn Kỹ năng Viết 3',
      description: 'Em bị sốt xuất huyết có giấy xác nhận của bệnh viện. Nhờ Cô cố vấn hướng dẫn thủ tục nộp đơn xin phép và bài tập bù ạ.',
      attachmentName: 'Giay_xac_nhan_y_te_23040125.pdf',
      attachmentUrl: '',
      slaDeadline: h(8),
      matchedRule: 'Cố vấn học tập – Tư vấn lớp',
      createdAt: h(-15),
      updatedAt: h(-15),
      messages: [],
      timeline: [
        { id: 'tl_601', actor: 'Hệ thống phân luồng', action: 'Tự động gửi đến Cố vấn học tập lớp 23E12 (SLA 24h)', at: h(-15) }
      ]
    },
    {
      id: 'ireq_007',
      code: 'REQ-2026-007',
      sourceType: 'monitor_hub',
      senderId: '24040210',
      senderName: 'Vũ Gia Hân',
      senderRole: 'Lớp trưởng',
      classId: '24K3',
      faculty: 'Khoa NN&VH Hàn Quốc',
      cohort: 'QH2024',
      categoryId: 'policy_drl',
      assignedUnitId: 'ctcthssv',
      priority: 'low',
      status: 'resolved',
      escalated: false,
      title: 'Xin giấy xác nhận sinh viên vay vốn ngân hàng chính sách',
      description: 'Đề nghị cấp giấy xác nhận đang theo học tại trường cho 2 sinh viên lớp 24K3 làm hồ sơ vay vốn địa phương.',
      attachmentName: 'Don_xin_xac_nhan_24K3.docx',
      attachmentUrl: '',
      slaDeadline: h(40),
      matchedRule: 'CT&CTHSSV – Chính sách, ĐRL & Đời sống',
      createdAt: h(-72),
      updatedAt: h(-20),
      messages: [
        {
          id: 'msg_701',
          senderName: 'ThS. Vũ Thị Mai Anh',
          senderRole: 'Phòng CTCTHSSV',
          isStaff: true,
          text: 'Đã ký duyệt xong. Sinh viên mang thẻ SV qua phòng 102 Nhà A1 nhận bản cứng trong giờ hành chính nhé.',
          at: h(-20)
        }
      ],
      timeline: [
        { id: 'tl_701', actor: 'Hệ thống phân luồng', action: 'Phân luồng tự động về Phòng CT&CTHSSV', at: h(-72) },
        { id: 'tl_702', actor: 'ThS. Vũ Thị Mai Anh', action: 'Hoàn tất xử lý & đóng yêu cầu', at: h(-20) }
      ]
    },
    {
      id: 'ireq_008',
      code: 'REQ-2026-008',
      sourceType: 'student_portal',
      senderId: '23040132',
      senderName: 'Hoàng Thùy Dương',
      senderRole: 'Sinh viên',
      classId: '23F2',
      faculty: 'Khoa NN&VH Pháp',
      cohort: 'QH2023',
      categoryId: 'tuition',
      assignedUnitId: 'tai_chinh',
      priority: 'low',
      status: 'resolved',
      escalated: false,
      title: 'Hỏi cách xuất hóa đơn điện tử lệ phí thi đánh giá năng lực ngoại ngữ',
      description: 'Em cần hóa đơn điện tử ghi tên đơn vị hỗ trợ học bổng để quyết toán lệ phí thi.',
      attachmentName: '',
      attachmentUrl: '',
      slaDeadline: h(30),
      matchedRule: 'Tài chính – Học phí & Lệ phí',
      createdAt: h(-90),
      updatedAt: h(-30),
      messages: [
        {
          id: 'msg_801',
          senderName: 'CN. Lê Thu Trang',
          senderRole: 'Đơn vị Tài chính',
          isStaff: true,
          text: 'Đơn vị đã gửi hóa đơn điện tử qua email @vnu.edu.vn của bạn. Vui lòng kiểm tra hộp thư.',
          at: h(-30)
        }
      ],
      timeline: [
        { id: 'tl_801', actor: 'Hệ thống phân luồng', action: 'Phân luồng về Đơn vị Tài chính', at: h(-90) },
        { id: 'tl_802', actor: 'CN. Lê Thu Trang', action: 'Đã gửi hóa đơn & hoàn thành yêu cầu', at: h(-30) }
      ]
    }
  ];
}

export function buildInitialOfficialAnnouncements() {
  return [
    {
      id: 'oann_001',
      title: 'Kế hoạch đánh giá Điểm rèn luyện Học kỳ II năm học 2025–2026',
      category: 'Học vụ & ĐRL',
      unitId: 'ctcthssv',
      unitName: 'Phòng CTCTHSSV',
      targetScope: 'all', // 'all' | 'faculty' | 'cohort' | 'class'
      targetValue: 'Toàn trường',
      content: 'Đề nghị Ban cán sự các lớp hướng dẫn sinh viên tự chấm phiếu ĐRL, đối chiếu minh chứng hoạt động và hoàn tất biên bản họp lớp trước hạn quy định. Hồ sơ bản mềm gửi qua hệ thống đúng thời gian.',
      attachmentName: 'Huong_dan_DRL_HK2_2025_2026.pdf',
      attachmentUrl: 'https://ulis.vnu.edu.vn/',
      startDate: offsetDateISO(-3),
      endDate: offsetDateISO(14),
      status: 'published', // 'published' | 'draft'
      views: 428,
      viewedBy: ['23040112'],
      createdAt: new Date(Date.now() - 3 * 86400000).toISOString()
    },
    {
      id: 'oann_002',
      title: 'Thông báo rà soát trùng lịch thi & đăng ký thi bổ sung đợt giữa kỳ',
      category: 'Đào tạo',
      unitId: 'dao_tao',
      unitName: 'Phòng Đào tạo',
      targetScope: 'cohort',
      targetValue: 'QH2023',
      content: 'Sinh viên khóa QH2023 phát hiện trùng ca thi trên Portal Đào tạo cần gửi yêu cầu kèm ảnh chụp màn hình qua mục Gửi yêu cầu trước 17h00 ngày thứ Sáu để Phòng xử lý.',
      attachmentName: 'Lich_thi_giua_ky_QH2023.xlsx',
      attachmentUrl: 'https://daotao.vnu.edu.vn/',
      startDate: offsetDateISO(-1),
      endDate: offsetDateISO(10),
      status: 'published',
      views: 215,
      viewedBy: [],
      createdAt: new Date(Date.now() - 1 * 86400000).toISOString()
    },
    {
      id: 'oann_003',
      title: 'Triển khai Tuần lễ Văn hóa Ngoại ngữ & Ngày hội Tình nguyện ULIS 2026',
      category: 'Đoàn – Hội',
      unitId: 'doan_hoi',
      unitName: 'Đoàn – Hội',
      targetScope: 'all',
      targetValue: 'Toàn trường',
      content: 'Các Chi hội chủ động đăng ký gian hàng và cử lực lượng tình nguyện viên tham gia hỗ trợ sự kiện. Thành viên tham gia đầy đủ được xác nhận giấy chứng nhận hoạt động cộng đồng.',
      attachmentName: 'Ke_hoach_ULIS_Festival_2026.pdf',
      attachmentUrl: 'https://ulis.vnu.edu.vn/',
      startDate: offsetDateISO(-2),
      endDate: offsetDateISO(20),
      status: 'published',
      views: 312,
      viewedBy: [],
      createdAt: new Date(Date.now() - 2 * 86400000).toISOString()
    },
    {
      id: 'oann_004',
      title: 'Nhắc lịch họp sinh hoạt lớp 23E12 đánh giá chuyên cần giữa kỳ',
      category: 'Khoa / Cố vấn',
      unitId: 'cvht',
      unitName: 'Cố vấn học tập',
      targetScope: 'class',
      targetValue: '23E12',
      content: 'Lớp trưởng chuẩn bị báo cáo chuyên cần các học phần tính đến tuần 8 và danh sách sinh viên cần hỗ trợ học tập gửi Cố vấn học tập trước buổi họp lúc 14:00 thứ Ba tại phòng 205B2.',
      attachmentName: '',
      attachmentUrl: '',
      startDate: offsetDateISO(0),
      endDate: offsetDateISO(7),
      status: 'published',
      views: 38,
      viewedBy: ['23040120'],
      createdAt: new Date(Date.now() - 6 * 3600000).toISOString()
    }
  ];
}

export const MANAGED_CLASSES_CATALOG = [
  {
    classId: '23E12',
    faculty: 'Khoa NN&VH Anh',
    cohort: 'QH2023',
    monitorName: 'Nguyễn Thu Hà',
    monitorId: '23040112',
    advisorName: 'ThS. Trần Phương Anh',
    baseStudentCount: 38,
    baseTaskDonePct: 72,
    baseActivityRate: 84,
    baseAttendanceRisk: 2,
    latestReport: 'Đã gửi báo cáo chuyên cần Tuần 7 & dự thảo phiếu ĐRL lớp'
  },
  {
    classId: '23G4',
    faculty: 'Khoa NN&VH Đức',
    cohort: 'QH2023',
    monitorName: 'Trần Hoàng Nam',
    monitorId: '23040589',
    advisorName: 'ThS. Đỗ Tuấn Long',
    baseStudentCount: 32,
    baseTaskDonePct: 61,
    baseActivityRate: 75,
    baseAttendanceRisk: 3,
    latestReport: 'Đang chờ duyệt kế hoạch Đại hội Chi hội nhiệm kỳ mới'
  },
  {
    classId: '22J1',
    faculty: 'Khoa NN&VH Nhật Bản',
    cohort: 'QH2022',
    monitorName: 'Phạm Minh Tuấn',
    monitorId: '22040105',
    advisorName: 'TS. Lê Thị Bích Thủy',
    baseStudentCount: 35,
    baseTaskDonePct: 86,
    baseActivityRate: 91,
    baseAttendanceRisk: 1,
    latestReport: 'Hoàn tất khảo sát thực tập sư phạm & biên dịch doanh nghiệp'
  },
  {
    classId: '24K3',
    faculty: 'Khoa NN&VH Hàn Quốc',
    cohort: 'QH2024',
    monitorName: 'Vũ Gia Hân',
    monitorId: '24040210',
    advisorName: 'ThS. Nguyễn Mai Phương',
    baseStudentCount: 40,
    baseTaskDonePct: 90,
    baseActivityRate: 88,
    baseAttendanceRisk: 0,
    latestReport: 'Đã nộp danh sách xác nhận sinh viên vay vốn học tập'
  },
  {
    classId: '23F2',
    faculty: 'Khoa NN&VH Pháp',
    cohort: 'QH2023',
    monitorName: 'Nguyễn Bảo Châu',
    monitorId: '23040412',
    advisorName: 'TS. Hoàng Việt Dũng',
    baseStudentCount: 30,
    baseTaskDonePct: 54,
    baseActivityRate: 67,
    baseAttendanceRisk: 4,
    latestReport: 'Cảnh báo tỷ lệ vắng không phép tăng nhẹ ở học phần Ngữ âm 2'
  },
  {
    classId: '23E14',
    faculty: 'Khoa NN&VH Anh',
    cohort: 'QH2023',
    monitorName: 'Đinh Tuấn Anh',
    monitorId: '23040188',
    advisorName: 'ThS. Trần Phương Anh',
    baseStudentCount: 36,
    baseTaskDonePct: 68,
    baseActivityRate: 79,
    baseAttendanceRisk: 2,
    latestReport: 'Đã thu thập xong 33/36 phiếu khảo sát lịch ôn tập giữa kỳ'
  }
];
