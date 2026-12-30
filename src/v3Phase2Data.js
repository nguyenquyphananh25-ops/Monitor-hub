/**
 * ULIS Class Monitor Hub - Version 3.0 Phase 2 Seed Data (Menu 6–10)
 * Administrative Workflows, Institutional Surveys & Unit Performance,
 * Knowledge Base (synced to Smart Assistant), Permission Matrix,
 * Organizational Tree, Audit Log, and Integrations.
 * Strict Palette: Navy (#003B71), Royal Blue (#1D4ED8), Sky (#0284C7),
 * Indigo (#4F46E5), Emerald (#059669), Crimson (#DC2626), Slate neutrals.
 */

import { offsetDateISO } from './p0Data.js';

export function buildInitialWorkflows() {
  return [
    {
      id: 'wf_drl',
      name: 'Quy trình đánh giá & phê duyệt Điểm rèn luyện học kỳ',
      category: 'Chế độ chính sách / ĐRL / đời sống',
      ownerUnitId: 'ctcthssv',
      slaHours: 120,
      steps: [
        { id: 'st_1', title: 'Sinh viên tự chấm & nộp minh chứng', owner: 'Sinh viên', status: 'done', note: 'Hoàn tất biểu mẫu PĐG KQRL cá nhân' },
        { id: 'st_2', title: 'Ban cán sự họp lớp rà soát & thống nhất', owner: 'Lớp trưởng', status: 'in_progress', note: 'Đang đối chiếu 4 hồ sơ minh chứng hoạt động' },
        { id: 'st_3', title: 'Cố vấn học tập xác nhận biên bản lớp', owner: 'Cố vấn học tập', status: 'pending', note: '' },
        { id: 'st_4', title: 'Phòng CT&CTHSSV kiểm duyệt & công bố', owner: 'Phòng CTCTHSSV', status: 'pending', note: '' }
      ],
      history: [
        { actor: 'ThS. Vũ Thị Mai Anh', action: 'Khởi tạo quy trình HK2 2025–2026', at: new Date(Date.now() - 48 * 3600000).toISOString() },
        { actor: 'Nguyễn Thu Hà', action: 'Hoàn thành bước 1 cho 36/38 sinh viên lớp 23E12', at: new Date(Date.now() - 10 * 3600000).toISOString() }
      ]
    },
    {
      id: 'wf_tuition',
      name: 'Quy trình đối soát & xác nhận nộp học phí / lệ phí',
      category: 'Học phí / lệ phí',
      ownerUnitId: 'tai_chinh',
      slaHours: 48,
      steps: [
        { id: 'st_1', title: 'Tiếp nhận mã giao dịch & biên lai', owner: 'Đơn vị Tài chính', status: 'done', note: 'Đã nhận ảnh biên lai chuyển khoản từ SV' },
        { id: 'st_2', title: 'Đối soát sao kê ngân hàng VNU', owner: 'Kế toán viên', status: 'in_progress', note: 'Đang kiểm tra lô giao dịch ngày T-2' },
        { id: 'st_3', title: 'Cập nhật trạng thái & phản hồi SV', owner: 'Đơn vị Tài chính', status: 'pending', note: '' }
      ],
      history: [
        { actor: 'CN. Lê Thu Trang', action: 'Cập nhật trạng thái bước 2 sang Đang thực hiện', at: new Date(Date.now() - 6 * 3600000).toISOString() }
      ]
    },
    {
      id: 'wf_exam',
      name: 'Quy trình xử lý trùng lịch thi & đăng ký thi bổ sung',
      category: 'Đăng ký học phần / lịch thi / điểm',
      ownerUnitId: 'dao_tao',
      slaHours: 48,
      steps: [
        { id: 'st_1', title: 'Kiểm tra ảnh chụp lịch thi trên Portal', owner: 'Phòng Đào tạo', status: 'pending', note: '' },
        { id: 'st_2', title: 'Phối hợp Bộ môn / Khoa xếp ca thi dự phòng', owner: 'BCN Khoa / VP Khoa', status: 'pending', note: '' },
        { id: 'st_3', title: 'Thông báo ca thi mới qua Email @vnu.edu.vn', owner: 'Phòng Đào tạo', status: 'pending', note: '' }
      ],
      history: [
        { actor: 'ThS. Phạm Quốc Bảo', action: 'Thiết lập quy trình phối hợp liên phòng đợt thi giữa kỳ', at: new Date(Date.now() - 72 * 3600000).toISOString() }
      ]
    },
    {
      id: 'wf_congress',
      name: 'Quy trình duyệt hồ sơ Đại hội Chi hội',
      category: 'Hoạt động Đoàn – Hội',
      ownerUnitId: 'doan_hoi',
      slaHours: 72,
      steps: [
        { id: 'st_1', title: 'Chi hội nộp đủ 6 biểu mẫu dự thảo', owner: 'Lớp trưởng / Chi hội', status: 'done', note: 'Xuất tự động từ module Hồ sơ Đại hội' },
        { id: 'st_2', title: 'Đoàn – Hội rà soát kịch bản & nhân sự', owner: 'Đoàn – Hội', status: 'in_progress', note: 'Chờ xác nhận đại biểu mời từ Khoa' },
        { id: 'st_3', title: 'Phê duyệt lịch & cấp phép tổ chức', owner: 'Đoàn – Hội', status: 'pending', note: '' }
      ],
      history: [
        { actor: 'Đ/c Hoàng Minh Khôi', action: 'Đã tiếp nhận dự thảo lớp 23G4', at: new Date(Date.now() - 18 * 3600000).toISOString() }
      ]
    }
  ];
}

export function buildInitialInstSurveys() {
  return [
    {
      id: 'isur_001',
      title: 'Khảo sát mức độ hài lòng về hỗ trợ học vụ & điểm rèn luyện HK2',
      targetScope: 'all',
      targetValue: 'Toàn trường',
      deadline: offsetDateISO(10),
      status: 'open',
      topic: 'Học vụ & ĐRL',
      responses: [
        { id: 'r1', rating: 5, topic: 'Điểm rèn luyện', comment: 'Quy trình rõ ràng hơn khi có bảng tiêu chí mẫu trên hệ thống.' },
        { id: 'r2', rating: 4, topic: 'Lịch thi', comment: 'Mong có thông báo sớm hơn khi điều chỉnh ca thi giữa kỳ.' },
        { id: 'r3', rating: 5, topic: 'Điểm rèn luyện', comment: 'Rất tiện vì xem được thông báo chính thức tập trung một nơi.' },
        { id: 'r4', rating: 3, topic: 'Học phí', comment: 'Cần cập nhật trạng thái thanh toán học phí nhanh hơn sau khi chuyển khoản.' },
        { id: 'r5', rating: 4, topic: 'Thiết bị phòng học', comment: 'Phòng nghe B3 cần bảo trì micro định kỳ trước kỳ thi nói.' },
        { id: 'r6', rating: 5, topic: 'Hoạt động Đoàn – Hội', comment: 'Đăng ký tình nguyện trực tuyến rất thuận tiện.' }
      ],
      createdAt: new Date(Date.now() - 4 * 86400000).toISOString()
    },
    {
      id: 'isur_002',
      title: 'Đánh giá chất lượng hỗ trợ hành chính dành cho Ban cán sự khóa QH2023',
      targetScope: 'cohort',
      targetValue: 'QH2023',
      deadline: offsetDateISO(5),
      status: 'open',
      topic: 'Hỗ trợ Lớp trưởng',
      responses: [
        { id: 'r7', rating: 5, topic: 'Phân luồng yêu cầu', comment: 'Có mã REQ-2026 dễ theo dõi và báo lại cho các bạn trong lớp.' },
        { id: 'r8', rating: 4, topic: 'Tư vấn CVHT', comment: 'Cô cố vấn phản hồi rất nhanh và tận tình.' },
        { id: 'r9', rating: 4, topic: 'Học phí', comment: 'Hướng dẫn xuất hóa đơn điện tử rõ ràng, dễ hiểu.' },
        { id: 'r10', rating: 5, topic: 'Điểm rèn luyện', comment: 'Biểu mẫu thống nhất giảm rất nhiều thời gian tổng hợp Excel.' }
      ],
      createdAt: new Date(Date.now() - 2 * 86400000).toISOString()
    }
  ];
}

export const UNIT_PERF_BASELINES = {
  ctcthssv: { baseAvgHours: 19, baseSatisfaction: 4.6, baseForwardRate: 8, baseResolvedExtra: 24 },
  dao_tao: { baseAvgHours: 28, baseSatisfaction: 4.2, baseForwardRate: 14, baseResolvedExtra: 19 },
  tai_chinh: { baseAvgHours: 16, baseSatisfaction: 4.5, baseForwardRate: 5, baseResolvedExtra: 31 },
  doan_hoi: { baseAvgHours: 14, baseSatisfaction: 4.8, baseForwardRate: 6, baseResolvedExtra: 22 },
  khoa_anh: { baseAvgHours: 22, baseSatisfaction: 4.4, baseForwardRate: 11, baseResolvedExtra: 16 },
  cvht: { baseAvgHours: 9, baseSatisfaction: 4.9, baseForwardRate: 12, baseResolvedExtra: 28 }
};

export function buildInitialKnowledgeBase() {
  return [
    {
      id: 'kb_001',
      category: 'Điểm rèn luyện',
      unitId: 'ctcthssv',
      unitName: 'Phòng CTCTHSSV',
      title: 'Hướng dẫn chấm Điểm rèn luyện theo mẫu PĐG KQRL chính thức ULIS',
      question: 'Sinh viên và Lớp trưởng nộp hồ sơ Điểm rèn luyện gồm những gì và hạn chót khi nào?',
      answer: 'Mỗi sinh viên tự chấm trên mẫu 01 PĐG KQRL SV kèm minh chứng tham gia hoạt động (giấy chứng nhận, danh sách điểm danh). Ban cán sự tổ chức họp lớp thông qua biên bản, Cố vấn học tập xác nhận và nộp bản tổng hợp về Phòng CT&CTHSSV (Phòng 102 Nhà A1) đúng lịch từng học kỳ.',
      formLink: 'https://ulis.vnu.edu.vn/',
      active: true,
      updatedAt: offsetDateISO(-2)
    },
    {
      id: 'kb_002',
      category: 'Học phí / Tài chính',
      unitId: 'tai_chinh',
      unitName: 'Đơn vị Tài chính',
      title: 'Xử lý đã chuyển khoản học phí nhưng Portal vẫn báo nợ',
      question: 'Em đã chuyển khoản học phí qua QR nhưng hệ thống chưa cập nhật thì làm thế nào?',
      answer: 'Giữ lại ảnh chụp biên lai giao dịch thành công có mã FT/mã tham chiếu. Chờ 24–48 giờ làm việc để ngân hàng đối soát lô tự động. Nếu sau 48 giờ vẫn chưa cập nhật, gửi yêu cầu qua mục Gửi yêu cầu kèm biên lai để Phòng Kế hoạch – Tài chính đối soát thủ công.',
      formLink: 'https://daotao.vnu.edu.vn/',
      active: true,
      updatedAt: offsetDateISO(-1)
    },
    {
      id: 'kb_003',
      category: 'Đào tạo & Lịch thi',
      unitId: 'dao_tao',
      unitName: 'Phòng Đào tạo',
      title: 'Thủ tục báo trùng lịch thi và xin thi bổ sung',
      question: 'Phát hiện trùng ca thi giữa kỳ hoặc cuối kỳ cần báo trước bao lâu?',
      answer: 'Sinh viên cần chụp ảnh màn hình lịch thi hiển thị cả 2 môn trùng ca và gửi yêu cầu tới Phòng Đào tạo tối thiểu 05 ngày làm việc trước ngày thi. Phòng sẽ phối hợp Bộ môn bố trí ca thi dự phòng và thông báo qua email @vnu.edu.vn.',
      formLink: 'https://daotao.vnu.edu.vn/',
      active: true,
      updatedAt: offsetDateISO(-3)
    },
    {
      id: 'kb_004',
      category: 'Đoàn – Hội',
      unitId: 'doan_hoi',
      unitName: 'Đoàn – Hội',
      title: 'Hồ sơ tổ chức Đại hội Chi hội gồm 6 biểu mẫu chuẩn',
      question: 'Chi hội cần chuẩn bị hồ sơ gì khi gửi duyệt Đại hội Chi hội?',
      answer: 'Bộ hồ sơ chuẩn gồm 6 biểu mẫu (Kịch bản, Báo cáo tổng kết, Phương hướng, Danh sách nhân sự, Biên bản kiểm phiếu, Nghị quyết) được xuất trực tiếp từ mục Hồ sơ Đại hội Chi hội trên ULIS Class Monitor Hub và gửi trước ít nhất 07 ngày.',
      formLink: 'https://ulis.vnu.edu.vn/',
      active: true,
      updatedAt: offsetDateISO(-4)
    },
    {
      id: 'kb_005',
      category: 'Chuyên cần & Cố vấn',
      unitId: 'cvht',
      unitName: 'Cố vấn học tập',
      title: 'Quy định cảnh báo chuyên cần và thủ tục xin nghỉ ốm',
      question: 'Nghỉ quá bao nhiêu phần trăm số buổi học sẽ bị cảnh báo cấm thi?',
      answer: 'Theo quy định chung, sinh viên vắng từ 20% tổng số buổi học trở lên (bao gồm nghỉ không phép, có phép và đi muộn quy đổi) có nguy cơ bị cấm thi. Khi nghỉ ốm dài ngày, cần nộp giấy xác nhận y tế cho Giảng viên và báo ngay cho Cố vấn học tập để được hướng dẫn học bù.',
      formLink: '',
      active: true,
      updatedAt: offsetDateISO(-5)
    }
  ];
}

export const PERMISSION_MODULES = [
  { id: 'view_dashboard', label: 'Xem Dashboard' },
  { id: 'handle_requests', label: 'Xử lý yêu cầu SV' },
  { id: 'route_escalate', label: 'Phân luồng & Escalate' },
  { id: 'publish_ann', label: 'Phát hành thông báo' },
  { id: 'monitor_classes', label: 'Theo dõi lớp & Risk' },
  { id: 'manage_workflows', label: 'Quản trị quy trình' },
  { id: 'manage_kb', label: 'Cập nhật Kho tri thức' },
  { id: 'manage_users', label: 'Quản trị User & Quyền' },
  { id: 'system_settings', label: 'Cấu hình hệ thống' }
];

export const PERMISSION_ROLES = [
  { id: 'super_admin', label: 'Super Admin' },
  { id: 'ctcthssv', label: 'Phòng CTCTHSSV' },
  { id: 'dao_tao', label: 'Phòng Đào tạo' },
  { id: 'tai_chinh', label: 'Đơn vị Tài chính' },
  { id: 'doan_hoi', label: 'Đoàn – Hội' },
  { id: 'khoa_anh', label: 'BCN Khoa' },
  { id: 'cvht', label: 'Cố vấn HT' },
  { id: 'monitor', label: 'Lớp trưởng' },
  { id: 'student', label: 'Sinh viên' }
];

export function buildInitialPermissionMatrix() {
  return {
    super_admin: ['view_dashboard', 'handle_requests', 'route_escalate', 'publish_ann', 'monitor_classes', 'manage_workflows', 'manage_kb', 'manage_users', 'system_settings'],
    ctcthssv: ['view_dashboard', 'handle_requests', 'route_escalate', 'publish_ann', 'monitor_classes', 'manage_workflows', 'manage_kb'],
    dao_tao: ['view_dashboard', 'handle_requests', 'route_escalate', 'publish_ann', 'monitor_classes', 'manage_workflows', 'manage_kb'],
    tai_chinh: ['view_dashboard', 'handle_requests', 'publish_ann', 'manage_workflows', 'manage_kb'],
    doan_hoi: ['view_dashboard', 'handle_requests', 'publish_ann', 'monitor_classes', 'manage_workflows', 'manage_kb'],
    khoa_anh: ['view_dashboard', 'handle_requests', 'route_escalate', 'publish_ann', 'monitor_classes', 'manage_kb'],
    cvht: ['view_dashboard', 'handle_requests', 'publish_ann', 'monitor_classes', 'manage_kb'],
    monitor: ['view_dashboard', 'publish_ann', 'monitor_classes'],
    student: ['view_dashboard']
  };
}

export function buildInitialOrgUnits() {
  return [
    { id: 'org_bgh', name: 'Ban Giám hiệu ULIS', type: 'Ban Giám hiệu', parent: '—', head: 'PGS.TS. Nguyễn Minh Đức', contact: 'bgh@ulis.vnu.edu.vn', status: 'active' },
    { id: 'org_ctct', name: 'Phòng Chính trị & Công tác HSSV', type: 'Phòng ban', parent: 'Ban Giám hiệu ULIS', head: 'ThS. Vũ Thị Mai Anh', contact: 'cthssv@ulis.vnu.edu.vn', status: 'active' },
    { id: 'org_dt', name: 'Phòng Đào tạo', type: 'Phòng ban', parent: 'Ban Giám hiệu ULIS', head: 'ThS. Phạm Quốc Bảo', contact: 'daotao@ulis.vnu.edu.vn', status: 'active' },
    { id: 'org_tc', name: 'Phòng Kế hoạch – Tài chính', type: 'Phòng ban', parent: 'Ban Giám hiệu ULIS', head: 'CN. Lê Thu Trang', contact: 'taichinh@ulis.vnu.edu.vn', status: 'active' },
    { id: 'org_dh', name: 'Đoàn Thanh niên – Hội Sinh viên', type: 'Đoàn thể', parent: 'Ban Giám hiệu ULIS', head: 'Đ/c Hoàng Minh Khôi', contact: 'doanhoi@ulis.vnu.edu.vn', status: 'active' },
    { id: 'org_ka', name: 'Khoa Ngôn ngữ và Văn hóa Anh', type: 'Khoa chuyên môn', parent: 'Ban Giám hiệu ULIS', head: 'TS. Nguyễn Thị Minh Tâm', contact: 'khoaanh@ulis.vnu.edu.vn', status: 'active' },
    { id: 'org_kd', name: 'Khoa Ngôn ngữ và Văn hóa Đức', type: 'Khoa chuyên môn', parent: 'Ban Giám hiệu ULIS', head: 'ThS. Đỗ Tuấn Long', contact: 'khoaduc@ulis.vnu.edu.vn', status: 'active' },
    { id: 'org_kn', name: 'Khoa Ngôn ngữ và Văn hóa Nhật Bản', type: 'Khoa chuyên môn', parent: 'Ban Giám hiệu ULIS', head: 'TS. Lê Thị Bích Thủy', contact: 'khoanhat@ulis.vnu.edu.vn', status: 'active' }
  ];
}

export function buildInitialAuditLogs() {
  const h = (hrs) => new Date(Date.now() - hrs * 3600 * 1000).toISOString();
  return [
    { id: 'aud_1', actor: 'PGS.TS. Nguyễn Minh Đức', role: 'Super Admin', action: 'Đăng nhập hệ thống', target: 'Cổng quản trị V3.0', details: 'Xác thực thành công vai trò Super Admin', at: h(1) },
    { id: 'aud_2', actor: 'CN. Lê Thu Trang', role: 'Đơn vị Tài chính', action: 'Phản hồi yêu cầu', target: 'REQ-2026-003', details: 'Xác nhận đã ghi nhận giao dịch FT2636389102', at: h(2) },
    { id: 'aud_3', actor: 'ThS. Vũ Thị Mai Anh', role: 'Phòng CTCTHSSV', action: 'Cập nhật trạng thái', target: 'REQ-2026-002', details: 'Chuyển sang "Đang xử lý"', at: h(5) },
    { id: 'aud_4', actor: 'ThS. Vũ Thị Mai Anh', role: 'Phòng CTCTHSSV', action: 'Escalate yêu cầu', target: 'REQ-2026-003', details: 'Ưu tiên cao do sát hạn khóa đăng ký học phần', at: h(12) },
    { id: 'aud_5', actor: 'ThS. Phạm Quốc Bảo', role: 'Phòng Đào tạo', action: 'Phát hành thông báo', target: 'Lịch thi giữa kỳ QH2023', details: 'Đồng bộ tới Cổng Sinh viên & ULIS Connection', at: h(24) }
  ];
}

export function buildInitialIntegrations() {
  return [
    { id: 'int_portal', name: 'Portal Đào tạo (daotao.vnu.edu.vn)', desc: 'Đồng bộ lịch học, lịch thi và danh sách học phần theo mã lớp.', endpoint: 'https://daotao.vnu.edu.vn/api/v1', status: 'simulated_ready', latencyMs: 142, enabled: true },
    { id: 'int_lms', name: 'Hệ thống LMS ULIS', desc: 'Liên kết bài tập, chuyên cần trực tuyến và thông báo giảng viên.', endpoint: 'https://lms.ulis.vnu.edu.vn/api', status: 'simulated_ready', latencyMs: 168, enabled: true },
    { id: 'int_email', name: 'Email giáo dục @vnu.edu.vn', desc: 'Gửi xác nhận trạng thái yêu cầu REQ-2026 và nhắc hạn SLA.', endpoint: 'smtp://mail.vnu.edu.vn:587', status: 'simulated_ready', latencyMs: 95, enabled: true },
    { id: 'int_gws', name: 'Google Workspace (Sheets / Drive)', desc: 'Nhập danh sách lớp qua Google Sheets proxy và lưu minh chứng.', endpoint: '/api/fetch-gsheet', status: 'connected', latencyMs: 118, enabled: true }
  ];
}
