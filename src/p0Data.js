/**
 * ULIS Class Monitor Hub - V2.0 Priority P0 Data & Templates
 * Covers: Task statuses, categories, seed tasks, smart periodic templates,
 * institutional announcements, and upcoming class events.
 * Strict Zero-Yellow palette: Slate, Indigo, Sky, Emerald, Crimson, ULIS Navy.
 */

export const TASK_STATUSES = [
  {
    id: 'todo',
    label: 'Chưa bắt đầu',
    shortLabel: 'Chưa làm',
    badgeClass: 'bg-slate-100 text-slate-700 border-slate-300',
    dotClass: 'bg-slate-500',
    headerClass: 'bg-slate-50 border-slate-200 text-slate-700',
    ringClass: 'ring-slate-300',
    accentHex: '#475569',
    icon: 'fa-circle-dot'
  },
  {
    id: 'in_progress',
    label: 'Đang thực hiện',
    shortLabel: 'Đang làm',
    badgeClass: 'bg-indigo-50 text-indigo-700 border-indigo-200',
    dotClass: 'bg-indigo-600',
    headerClass: 'bg-indigo-50/70 border-indigo-200 text-indigo-800',
    ringClass: 'ring-indigo-300',
    accentHex: '#4F46E5',
    icon: 'fa-spinner'
  },
  {
    id: 'review',
    label: 'Chờ xác nhận',
    shortLabel: 'Chờ duyệt',
    badgeClass: 'bg-sky-50 text-sky-700 border-sky-200',
    dotClass: 'bg-sky-600',
    headerClass: 'bg-sky-50/80 border-sky-200 text-sky-800',
    ringClass: 'ring-sky-300',
    accentHex: '#0284C7',
    icon: 'fa-clipboard-check'
  },
  {
    id: 'done',
    label: 'Hoàn thành',
    shortLabel: 'Hoàn thành',
    badgeClass: 'bg-emerald-50 text-emerald-700 border-emerald-200',
    dotClass: 'bg-emerald-600',
    headerClass: 'bg-emerald-50/70 border-emerald-200 text-emerald-800',
    ringClass: 'ring-emerald-300',
    accentHex: '#059669',
    icon: 'fa-circle-check'
  },
  {
    id: 'overdue',
    label: 'Quá hạn',
    shortLabel: 'Quá hạn',
    badgeClass: 'bg-red-50 text-red-700 border-red-200',
    dotClass: 'bg-red-600',
    headerClass: 'bg-red-50/70 border-red-200 text-red-800',
    ringClass: 'ring-red-300',
    accentHex: '#DC2626',
    icon: 'fa-triangle-exclamation'
  }
];

export const TASK_STATUS_MAP = TASK_STATUSES.reduce((acc, s) => {
  acc[s.id] = s;
  return acc;
}, {});

export const TASK_CATEGORIES = [
  {
    id: 'hoc_tap',
    label: 'Học tập',
    badgeClass: 'bg-blue-50 text-blue-700 border-blue-200',
    icon: 'fa-book-open'
  },
  {
    id: 'hanh_chinh',
    label: 'Hành chính',
    badgeClass: 'bg-slate-100 text-slate-700 border-slate-300',
    icon: 'fa-file-signature'
  },
  {
    id: 'doan_hoi',
    label: 'Đoàn – Hội',
    badgeClass: 'bg-sky-50 text-sky-700 border-sky-200',
    icon: 'fa-users-gear'
  },
  {
    id: 'hoat_dong_lop',
    label: 'Hoạt động lớp',
    badgeClass: 'bg-indigo-50 text-indigo-700 border-indigo-200',
    icon: 'fa-calendar-check'
  }
];

export const TASK_CATEGORY_MAP = TASK_CATEGORIES.reduce((acc, c) => {
  acc[c.id] = c;
  return acc;
}, {});

/**
 * Helper to generate relative ISO date strings (YYYY-MM-DD) from today.
 */
export function offsetDateISO(days) {
  const d = new Date();
  d.setHours(12, 0, 0, 0);
  d.setDate(d.getDate() + days);
  const year = d.getFullYear();
  const month = String(d.getMonth() + 1).padStart(2, '0');
  const day = String(d.getDate()).padStart(2, '0');
  return `${year}-${month}-${day}`;
}

export function offsetTimestampISO(hoursOffset) {
  const d = new Date();
  d.setTime(d.getTime() + hoursOffset * 3600 * 1000);
  return d.toISOString();
}

export const TASK_TEMPLATES = {
  congress: {
    id: 'congress',
    title: 'Tổ chức Đại hội Chi hội',
    subtitle: '6 đầu việc chuẩn từ hồ sơ nhân sự, báo cáo tổng kết đến nộp biên bản sau Đại hội.',
    category: 'doan_hoi',
    icon: 'fa-landmark',
    items: [
      {
        title: 'Rà soát danh sách Hội viên và xác nhận đủ điều kiện tham dự Đại hội',
        description: 'Đối chiếu sĩ số lớp trên Danh sách lớp, bổ sung các trường thông tin còn thiếu (SĐT, Email ULIS) và lập danh sách điểm danh đại biểu.',
        category: 'hanh_chinh',
        roleHint: 'Bí thư / Lớp phó',
        offsetDays: 2,
        attachment: 'Danh_sach_Hoi_vien_Dai_hoi.xlsx'
      },
      {
        title: 'Soạn thảo Báo cáo tổng kết công tác Hội và Phương hướng nhiệm kỳ mới',
        description: 'Tổng hợp số liệu phong trào, kết quả học tập, hoạt động tình nguyện và đề ra chỉ tiêu cụ thể cho nhiệm kỳ tới.',
        category: 'doan_hoi',
        roleHint: 'Lớp trưởng',
        offsetDays: 5,
        attachment: 'Mau_01_Bao_cao_tong_ket_Chi_hoi.docx'
      },
      {
        title: 'Chuẩn bị Đề án nhân sự BCH Chi hội nhiệm kỳ mới và phiếu bầu',
        description: 'Lập danh sách ứng cử viên BCH, kiểm tra tiêu chuẩn Hội viên và in ấn phiếu bầu cử, biên bản kiểm phiếu theo mẫu chuẩn.',
        category: 'doan_hoi',
        roleHint: 'Tổ trưởng tổ 1',
        offsetDays: 6,
        attachment: 'De_an_nhan_su_BCH_Chi_hoi.docx'
      },
      {
        title: 'Chốt kịch bản điều hành, hậu cần phòng họp và slide trình chiếu',
        description: 'Đặt phòng hội trường/lớp học, chuẩn bị backdrop, âm thanh, nước uống và phân công MC, thư ký ghi biên bản.',
        category: 'hoat_dong_lop',
        roleHint: 'Ủy viên hậu cần',
        offsetDays: 8,
        attachment: 'Kich_ban_dieu_hanh_Dai_hoi.pdf'
      },
      {
        title: 'Gửi giấy mời và thông báo lịch Đại hội đến Cố vấn học tập & Chi đoàn',
        description: 'Chuyển thư mời điện tử có chữ ký xác nhận tới CVHT, đại diện Liên chi hội Khoa và nhắc sinh viên có mặt đúng giờ.',
        category: 'hanh_chinh',
        roleHint: 'Lớp phó đời sống',
        offsetDays: 9,
        attachment: 'Giay_moi_Dai_hoi_Chi_hoi.pdf'
      },
      {
        title: 'Hoàn thiện Nghị quyết, Biên bản bầu cử và nộp trọn bộ Hồ sơ Đại hội về Khoa',
        description: 'Rà soát đầy đủ 6 văn bản trong mục Hồ sơ Đại hội Chi hội, ký xác nhận và nộp bản cứng/bản mềm đúng hạn.',
        category: 'hanh_chinh',
        roleHint: 'Thư ký / Lớp trưởng',
        offsetDays: 14,
        attachment: 'Ho_so_Dai_hoi_tron_bo.zip'
      }
    ]
  },
  drl_summary: {
    id: 'drl_summary',
    title: 'Tổng kết Điểm rèn luyện học kỳ',
    subtitle: '6 đầu việc theo quy trình chuẩn: thu phiếu tự chấm, minh chứng, họp BCS và nộp Khoa.',
    category: 'hanh_chinh',
    icon: 'fa-award',
    items: [
      {
        title: 'Thông báo mở đợt tự đánh giá Điểm rèn luyện học kỳ & hướng dẫn nộp minh chứng',
        description: 'Gửi mẫu phiếu ĐRL chính thức và quy định gắn minh chứng cho từng tiêu chí (1.1 đến 5.4) đến toàn thể sinh viên.',
        category: 'hanh_chinh',
        roleHint: 'Lớp trưởng',
        offsetDays: 1,
        attachment: 'Huong_dan_cham_DRL_ULIS.pdf'
      },
      {
        title: 'Thu thập phiếu tự chấm ĐRL và rà soát file minh chứng theo từng tổ',
        description: 'Tổ trưởng các tổ đôn đốc thành viên nộp đúng hạn, kiểm tra đầy đủ giấy chứng nhận hoạt động, tình nguyện, NCKH.',
        category: 'hoc_tap',
        roleHint: 'Các Tổ trưởng',
        offsetDays: 4,
        attachment: 'Thu_muc_minh_chung_DRL'
      },
      {
        title: 'Đối chiếu dữ liệu chuyên cần, điểm học tập và cộng/trừ điểm vi phạm',
        description: 'Kết xuất báo cáo Sổ điểm danh chuyên cần các môn học, đối soát danh sách vắng quá buổi hoặc đi muộn để cập nhật mục 1.',
        category: 'hoc_tap',
        roleHint: 'Lớp phó học tập',
        offsetDays: 6,
        attachment: 'Bao_cao_chuyen_can_hoc_ky.xlsx'
      },
      {
        title: 'Tổ chức họp Ban cán sự lớp thống nhất điểm đề xuất và giải quyết thắc mắc',
        description: 'Rà soát công khai các trường hợp có chênh lệch điểm, lập biên bản họp lớp xét ĐRL có mặt đại diện Ban cán sự.',
        category: 'hoat_dong_lop',
        roleHint: 'Ban cán sự lớp',
        offsetDays: 8,
        attachment: 'Bien_ban_hop_xet_DRL.docx'
      },
      {
        title: 'Công khai bảng điểm dự kiến để sinh viên đối soát lần cuối trong 48 giờ',
        description: 'Đăng bảng tổng hợp điểm ĐRL nội bộ, ghi nhận và xử lý kịp thời các phản hồi chính đáng của sinh viên trước khi khóa sổ.',
        category: 'hanh_chinh',
        roleHint: 'Lớp trưởng',
        offsetDays: 10,
        attachment: 'Bang_DRL_du_kien_cong_khai.xlsx'
      },
      {
        title: 'Xuất file Excel tổng hợp ĐRL có chữ ký Lớp trưởng và trình Cố vấn học tập ký duyệt',
        description: 'Xuất file từ mục Chấm Điểm Rèn Luyện, gắn chữ ký số chuẩn và gửi Cố vấn học tập xác nhận trước khi nộp Phòng CT&CTHSSV.',
        category: 'hanh_chinh',
        roleHint: 'Lớp trưởng',
        offsetDays: 13,
        attachment: 'Bang_tong_hop_DRL_chinh_thuc.xlsx'
      }
    ]
  }
};

export function buildInitialTasks(classId) {
  const cLabel = classId || '23E12';
  return [
    {
      id: `tsk_${cLabel}_01`,
      title: `Khóa sổ danh sách lớp ${cLabel} và bổ sung SĐT/Email bị thiếu`,
      description: 'Kiểm tra lại cảnh báo dữ liệu lỗi trong mục Danh sách lớp, liên hệ các bạn chưa điền đầy đủ email sinh viên @vnu.edu.vn và số điện thoại liên lạc khẩn cấp.',
      category: 'hanh_chinh',
      status: 'overdue',
      assigneeId: '23040115',
      collaboratorIds: ['23040120', '23040125'],
      deadline: offsetDateISO(-2),
      attachment: 'https://ulis.vnu.edu.vn',
      attachmentName: 'Quy_dinh_cap_nhat_thong_tin_SV.pdf',
      source: 'manual',
      createdAt: offsetTimestampISO(-120),
      updatedAt: offsetTimestampISO(-18),
      comments: [
        {
          id: 'cmt_01',
          authorName: 'Nguyễn Thu Hà (Lớp trưởng)',
          authorId: '23040112',
          role: 'monitor',
          text: 'Còn 2 bạn chưa bổ sung email trường, Minh nhắc các bạn hoàn tất trước 17h hôm nay để nộp Văn phòng Khoa nhé.',
          createdAt: offsetTimestampISO(-22)
        },
        {
          id: 'cmt_02',
          authorName: 'Lê Quang Minh',
          authorId: '23040115',
          role: 'student',
          text: 'Em đã nhắn trực tiếp cho 2 bạn rồi ạ, tối nay sẽ cập nhật xong vào bảng.',
          createdAt: offsetTimestampISO(-18)
        }
      ],
      history: [
        { id: 'his_01', actor: 'Nguyễn Thu Hà', action: 'Tạo công việc và giao cho Lê Quang Minh', at: offsetTimestampISO(-120) },
        { id: 'his_02', actor: 'Lê Quang Minh', action: 'Chuyển trạng thái sang Đang thực hiện', at: offsetTimestampISO(-72) }
      ]
    },
    {
      id: `tsk_${cLabel}_02`,
      title: 'Tổng hợp minh chứng Điểm rèn luyện đợt 1 học kỳ hiện tại',
      description: 'Thu thập các giấy chứng nhận hoạt động ngoại khóa, tình nguyện, hội thảo khoa học của thành viên trong lớp để chuẩn bị xét ĐRL đúng hạn.',
      category: 'hanh_chinh',
      status: 'in_progress',
      assigneeId: '23040120',
      collaboratorIds: ['23040130', '23040138'],
      deadline: offsetDateISO(1),
      attachment: 'https://drive.google.com',
      attachmentName: 'Thu_muc_minh_chung_DRL_dot1',
      source: 'drl',
      createdAt: offsetTimestampISO(-96),
      updatedAt: offsetTimestampISO(-10),
      comments: [
        {
          id: 'cmt_03',
          authorName: 'Trần Bảo Ngọc',
          authorId: '23040120',
          role: 'student',
          text: 'Tổ 1 và tổ 2 đã nộp đủ 85%, em đang đợi thêm tổ 3 gửi nốt ảnh giấy chứng nhận.',
          createdAt: offsetTimestampISO(-10)
        }
      ],
      history: [
        { id: 'his_03', actor: 'Nguyễn Thu Hà', action: 'Tạo công việc từ lịch tổng kết ĐRL', at: offsetTimestampISO(-96) },
        { id: 'his_04', actor: 'Trần Bảo Ngọc', action: 'Cập nhật trạng thái sang Đang thực hiện', at: offsetTimestampISO(-48) }
      ]
    },
    {
      id: `tsk_${cLabel}_03`,
      title: 'Rà soát chuyên cần tuần 10 và nhắc nhở sinh viên nghỉ quá 2 buổi',
      description: 'Kiểm tra bảng điểm danh các môn Ngữ pháp, Nghe-Nói và Kỹ năng học thuật; nhắn tin hỏi thăm và nhắc nhở các bạn có nguy cơ cấm thi.',
      category: 'hoc_tap',
      status: 'review',
      assigneeId: '23040125',
      collaboratorIds: ['23040112'],
      deadline: offsetDateISO(2),
      attachment: '',
      attachmentName: 'Thong_ke_chuyen_can_tuan10.xlsx',
      source: 'attendance',
      createdAt: offsetTimestampISO(-60),
      updatedAt: offsetTimestampISO(-4),
      comments: [
        {
          id: 'cmt_04',
          authorName: 'Phạm Thị Mai Trang',
          authorId: '23040125',
          role: 'student',
          text: 'Em đã đối soát xong cả 3 môn và gửi danh sách cần lưu ý cho Lớp trưởng duyệt ạ.',
          createdAt: offsetTimestampISO(-4)
        }
      ],
      history: [
        { id: 'his_05', actor: 'Nguyễn Thu Hà', action: 'Phân công công việc cho Phạm Thị Mai Trang', at: offsetTimestampISO(-60) },
        { id: 'his_06', actor: 'Phạm Thị Mai Trang', action: 'Gửi xác nhận hoàn thành (chờ Lớp trưởng duyệt)', at: offsetTimestampISO(-4) }
      ]
    },
    {
      id: `tsk_${cLabel}_04`,
      title: 'Chuẩn bị dự thảo Báo cáo tổng kết Chi hội phục vụ Đại hội',
      description: 'Soạn thảo nội dung Báo cáo kết quả công tác Hội năm học và dự thảo phương hướng nhiệm kỳ mới theo mẫu trong Hồ sơ Đại hội Chi hội.',
      category: 'doan_hoi',
      status: 'in_progress',
      assigneeId: '23040130',
      collaboratorIds: ['23040142', '23040149'],
      deadline: offsetDateISO(3),
      attachment: '',
      attachmentName: 'Du_thao_Bao_cao_Chi_hoi.docx',
      source: 'congress',
      createdAt: offsetTimestampISO(-80),
      updatedAt: offsetTimestampISO(-12),
      comments: [],
      history: [
        { id: 'his_07', actor: 'Nguyễn Thu Hà', action: 'Tạo công việc và giao cho Hoàng Đức Anh', at: offsetTimestampISO(-80) },
        { id: 'his_08', actor: 'Hoàng Đức Anh', action: 'Chuyển trạng thái sang Đang thực hiện', at: offsetTimestampISO(-24) }
      ]
    },
    {
      id: `tsk_${cLabel}_05`,
      title: 'Tổ chức khảo sát lịch họp lớp định kỳ với Cố vấn học tập',
      description: 'Lấy ý kiến biểu quyết khung giờ thuận tiện nhất trong tuần (chiều thứ 4 hoặc chiều thứ 6) để chốt lịch sinh hoạt lớp tại phòng 302B2.',
      category: 'hoat_dong_lop',
      status: 'todo',
      assigneeId: '23040138',
      collaboratorIds: ['23040155'],
      deadline: offsetDateISO(5),
      attachment: '',
      attachmentName: 'Phieu_khao_sat_lich_hop.xlsx',
      source: 'survey',
      createdAt: offsetTimestampISO(-30),
      updatedAt: offsetTimestampISO(-30),
      comments: [],
      history: [
        { id: 'his_09', actor: 'Nguyễn Thu Hà', action: 'Tạo công việc mới', at: offsetTimestampISO(-30) }
      ]
    },
    {
      id: `tsk_${cLabel}_06`,
      title: 'Đăng ký nhóm học tập ôn thi giữa kỳ môn Ngôn ngữ học đại cương',
      description: 'Chia lớp thành các nhóm 4–5 bạn học cùng nhau, tổng hợp đề cương câu hỏi trọng tâm và lịch trao đổi trực tuyến buổi tối.',
      category: 'hoc_tap',
      status: 'todo',
      assigneeId: '23040142',
      collaboratorIds: ['23040160', '23040166'],
      deadline: offsetDateISO(7),
      attachment: '',
      attachmentName: 'Danh_sach_nhom_on_thi.xlsx',
      source: 'manual',
      createdAt: offsetTimestampISO(-20),
      updatedAt: offsetTimestampISO(-20),
      comments: [],
      history: [
        { id: 'his_10', actor: 'Nguyễn Thu Hà', action: 'Tạo công việc mới', at: offsetTimestampISO(-20) }
      ]
    },
    {
      id: `tsk_${cLabel}_07`,
      title: 'Phát động quyên góp sách cũ cho tủ sách tình nguyện ULIS',
      description: 'Lập danh sách đăng ký đóng góp sách giáo trình và truyện thiếu nhi, thống kê số lượng trước khi bàn giao về Đoàn trường.',
      category: 'doan_hoi',
      status: 'review',
      assigneeId: '23040149',
      collaboratorIds: ['23040172'],
      deadline: offsetDateISO(6),
      attachment: '',
      attachmentName: 'Danh_sach_ung_ho_sach.xlsx',
      source: 'manual',
      createdAt: offsetTimestampISO(-48),
      updatedAt: offsetTimestampISO(-6),
      comments: [
        {
          id: 'cmt_05',
          authorName: 'Đỗ Thùy Linh',
          authorId: '23040149',
          role: 'student',
          text: 'Lớp mình đã gom được 28 đầu sách rồi ạ, nhờ Lớp trưởng kiểm tra danh sách để chiều thứ 5 mang nộp.',
          createdAt: offsetTimestampISO(-6)
        }
      ],
      history: [
        { id: 'his_11', actor: 'Nguyễn Thu Hà', action: 'Tạo công việc và giao cho Đỗ Thùy Linh', at: offsetTimestampISO(-48) },
        { id: 'his_12', actor: 'Đỗ Thùy Linh', action: 'Chuyển trạng thái sang Chờ xác nhận', at: offsetTimestampISO(-6) }
      ]
    },
    {
      id: `tsk_${cLabel}_08`,
      title: 'Cập nhật chữ ký số của Lớp trưởng trên các mẫu biểu hành chính',
      description: 'Thiết lập chữ ký điện tử kèm họ tên chuẩn tiếng Việt trong mục Chữ ký số để sẵn sàng ký xuất báo cáo điểm danh và bảng tổng hợp.',
      category: 'hanh_chinh',
      status: 'done',
      assigneeId: '23040112',
      collaboratorIds: [],
      deadline: offsetDateISO(-4),
      attachment: '',
      attachmentName: 'Chu_ky_so_Lop_truong.png',
      source: 'manual',
      createdAt: offsetTimestampISO(-140),
      updatedAt: offsetTimestampISO(-80),
      comments: [],
      history: [
        { id: 'his_13', actor: 'Nguyễn Thu Hà', action: 'Tạo công việc mới', at: offsetTimestampISO(-140) },
        { id: 'his_14', actor: 'Nguyễn Thu Hà', action: 'Đánh dấu Hoàn thành', at: offsetTimestampISO(-80) }
      ]
    },
    {
      id: `tsk_${cLabel}_09`,
      title: 'Tổng hợp danh sách sinh viên nhận tài trợ học bổng khuyến khích học tập',
      description: 'Xác nhận điểm trung bình học kỳ và thông tin tài khoản ngân hàng của các bạn đủ điều kiện gửi về Văn phòng Khoa.',
      category: 'hoc_tap',
      status: 'done',
      assigneeId: '23040155',
      collaboratorIds: ['23040180'],
      deadline: offsetDateISO(-1),
      attachment: '',
      attachmentName: 'DS_de_xuat_hoc_bong.xlsx',
      source: 'manual',
      createdAt: offsetTimestampISO(-100),
      updatedAt: offsetTimestampISO(-26),
      comments: [],
      history: [
        { id: 'his_15', actor: 'Nguyễn Thu Hà', action: 'Giao cho Bùi Gia Huy', at: offsetTimestampISO(-100) },
        { id: 'his_16', actor: 'Nguyễn Thu Hà', action: 'Xác nhận hoàn thành', at: offsetTimestampISO(-26) }
      ]
    },
    {
      id: `tsk_${cLabel}_10`,
      title: 'Lên kế hoạch buổi giao lưu đón tân sinh viên khóa mới của Chi hội',
      description: 'Đề xuất nội dung trò chơi kết nối, phân công người dẫn chương trình và dự toán kinh phí nước uống cho buổi gặp mặt.',
      category: 'hoat_dong_lop',
      status: 'done',
      assigneeId: '23040160',
      collaboratorIds: ['23040188'],
      deadline: offsetDateISO(-3),
      attachment: '',
      attachmentName: 'Ke_hoach_giao_luu_SV.pdf',
      source: 'manual',
      createdAt: offsetTimestampISO(-160),
      updatedAt: offsetTimestampISO(-50),
      comments: [],
      history: [
        { id: 'his_17', actor: 'Nguyễn Thu Hà', action: 'Tạo công việc mới', at: offsetTimestampISO(-160) },
        { id: 'his_18', actor: 'Nguyễn Thu Hà', action: 'Xác nhận hoàn thành', at: offsetTimestampISO(-50) }
      ]
    }
  ];
}

export function buildInitialNotifications(classId) {
  const cLabel = classId || '23E12';
  return [
    {
      id: `noti_${cLabel}_01`,
      source: 'Khoa',
      sourceBadgeClass: 'bg-blue-50 text-blue-800 border-blue-200',
      title: 'Hạn cuối nộp bảng tổng hợp Điểm rèn luyện học kỳ về Văn phòng Khoa',
      summary: 'Đề nghị Ban cán sự các lớp rà soát kỹ minh chứng, tổ chức họp xét ĐRL và nộp file Excel có xác nhận CVHT đúng thời hạn.',
      deadline: offsetDateISO(10),
      createdAt: offsetTimestampISO(-3),
      priority: 'high',
      read: false,
      sender: 'Văn phòng Khoa Sư phạm Tiếng Anh'
    },
    {
      id: `noti_${cLabel}_02`,
      source: 'Giảng viên',
      sourceBadgeClass: 'bg-indigo-50 text-indigo-800 border-indigo-200',
      title: `Thông báo đổi phòng học môn Ngữ pháp thực hành tuần này (${cLabel})`,
      summary: 'Buổi học chiều thứ 4 chuyển từ phòng 302B2 sang phòng 405B2 do bảo trì hệ thống máy chiếu. Lớp trưởng nhắc các bạn đến đúng giờ.',
      deadline: offsetDateISO(2),
      createdAt: offsetTimestampISO(-8),
      priority: 'normal',
      read: false,
      sender: 'TS. Nguyễn Minh Anh (CVHT)'
    },
    {
      id: `noti_${cLabel}_03`,
      source: 'Nhà trường',
      sourceBadgeClass: 'bg-sky-50 text-sky-800 border-sky-200',
      title: 'Phát động chuỗi hoạt động ULIS Youth Festival & đăng ký tình nguyện viên',
      summary: 'Sinh viên quan tâm có thể đăng ký tham gia hỗ trợ sự kiện qua cổng thông tin sinh viên hoặc trực tiếp qua BCH Chi hội lớp.',
      deadline: offsetDateISO(12),
      createdAt: offsetTimestampISO(-20),
      priority: 'normal',
      read: true,
      sender: 'Phòng CT&CTHSSV - ĐHNN'
    },
    {
      id: `noti_${cLabel}_04`,
      source: 'Giảng viên',
      sourceBadgeClass: 'bg-emerald-50 text-emerald-800 border-emerald-200',
      title: 'Mở đăng ký lịch tư vấn học vụ trực tiếp đầu tháng tới',
      summary: 'Sinh viên gặp khó khăn về tín chỉ hoặc kế hoạch học tập vui lòng tổng hợp câu hỏi qua Lớp trưởng trước buổi họp lớp định kỳ.',
      deadline: offsetDateISO(6),
      createdAt: offsetTimestampISO(-36),
      priority: 'normal',
      read: true,
      sender: 'ThS. Phạm Hoàng Lan'
    }
  ];
}

export function buildInitialEvents(classId) {
  const cLabel = classId || '23E12';
  return [
    {
      id: `evt_${cLabel}_01`,
      title: `Họp Ban cán sự lớp ${cLabel} rà soát tiến độ ĐRL & Hồ sơ Chi hội`,
      date: offsetDateISO(2),
      time: '16:30 – 17:30',
      location: 'Phòng tự học B2 hoặc Google Meet',
      type: 'Nội bộ BCS',
      badgeClass: 'bg-indigo-50 text-indigo-700 border-indigo-200'
    },
    {
      id: `evt_${cLabel}_02`,
      title: 'Sinh hoạt lớp định kỳ cùng Cố vấn học tập tháng này',
      date: offsetDateISO(5),
      time: '14:00 – 15:30',
      location: 'Phòng 302B2 - ULIS',
      type: 'Sinh hoạt lớp',
      badgeClass: 'bg-blue-50 text-blue-700 border-blue-200'
    },
    {
      id: `evt_${cLabel}_03`,
      title: 'Hạn đăng ký tham gia ngày hội hiến máu & tủ sách tình nguyện',
      date: offsetDateISO(6),
      time: '23:59',
      location: 'Đăng ký qua BCH Chi hội',
      type: 'Đoàn – Hội',
      badgeClass: 'bg-sky-50 text-sky-700 border-sky-200'
    },
    {
      id: `evt_${cLabel}_04`,
      title: `Đại hội Chi hội lớp ${cLabel} nhiệm kỳ mới`,
      date: offsetDateISO(14),
      time: '08:30 – 11:00',
      location: 'Hội trường B3 - ĐHNN',
      type: 'Đại hội',
      badgeClass: 'bg-emerald-50 text-emerald-700 border-emerald-200'
    }
  ];
}
