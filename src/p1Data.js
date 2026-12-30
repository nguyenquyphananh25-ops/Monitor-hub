/**
 * ULIS Class Monitor Hub - V2.0 Priority P1 Data & Official Directories
 * Covers:
 *  - Student Portal (Polls, Activities, Student Requests)
 *  - ULIS Connection (Quick Links, Categorized Announcement Hub, Support Directory, Support Request workflow)
 *  - Leadership Development (6 Toolkit initial items, Communication templates, 5-stage Learning Path)
 * Strict Zero-Yellow Rule: Navy (#003B71), Royal Blue, Sky, Indigo, Emerald, Crimson, Slate.
 * FontAwesome 6 Free icons only.
 */

import { offsetDateISO, offsetTimestampISO } from './p0Data.js';

// -------------------------------------------------------------
// 1. STUDENT PORTAL SEED DATA (Polls, Activities, Requests)
// -------------------------------------------------------------

export function buildInitialPolls(classId) {
  const cLabel = classId || '23E12';
  return [
    {
      id: `poll_${cLabel}_01`,
      title: `Chọn khung giờ sinh hoạt lớp ${cLabel} cùng Cố vấn học tập`,
      description: 'Cả lớp biểu quyết 1 khung giờ phù hợp nhất để Ban cán sự chốt lịch phòng họp với CVHT.',
      deadline: offsetDateISO(3),
      status: 'open',
      createdBy: 'Nguyễn Thu Hà (Lớp trưởng)',
      createdAt: offsetTimestampISO(-18),
      options: [
        { id: 'opt_1', label: 'Chiều Thứ 4 (14:00 – 15:30)', votes: ['23040112', '23040115', '23040130', '23040142'] },
        { id: 'opt_2', label: 'Chiều Thứ 6 (15:00 – 16:30)', votes: ['23040125', '23040138'] },
        { id: 'opt_3', label: 'Tối Thứ 5 trực tuyến Google Meet (20:00)', votes: ['23040149', '23040155'] }
      ],
      feedback: [
        { studentId: '23040115', studentName: 'Lê Quang Minh', text: 'Chiều thứ 4 lớp mình vừa tan ca sáng nên rất thuận tiện ạ.', at: offsetTimestampISO(-10) }
      ]
    },
    {
      id: `poll_${cLabel}_02`,
      title: 'Đề xuất địa điểm buổi giao lưu gắn kết lớp cuối tháng',
      description: 'Mời các bạn chọn hoạt động ngoại khóa lớp mong muốn tổ chức sau đợt kiểm tra giữa kỳ.',
      deadline: offsetDateISO(7),
      status: 'open',
      createdBy: 'Nguyễn Thu Hà (Lớp trưởng)',
      createdAt: offsetTimestampISO(-40),
      options: [
        { id: 'opt_a', label: 'Picnic Công viên Cầu Giấy + Mini-game tiếng Anh', votes: ['23040112', '23040120', '23040160'] },
        { id: 'opt_b', label: 'Cà phê Boardgame khu vực Xuân Thủy', votes: ['23040125', '23040166'] },
        { id: 'opt_c', label: 'Workshop chia sẻ kinh nghiệm học bổng tại B2', votes: ['23040130', '23040172', '23040180', '23040188'] }
      ],
      feedback: []
    }
  ];
}

export function buildInitialActivities(classId) {
  const cLabel = classId || '23E12';
  return [
    {
      id: `act_${cLabel}_01`,
      title: 'Chiến dịch Tủ sách tình nguyện ULIS & Quyên góp giáo trình cũ',
      category: 'Tình nguyện',
      categoryBadge: 'bg-sky-50 text-sky-700 border-sky-200',
      description: 'Đăng ký tham gia phân loại, đóng gói và bàn giao sách giáo trình cho tủ sách cộng đồng tại sảnh B2.',
      date: offsetDateISO(6),
      time: '14:00 – 16:30',
      location: 'Sảnh nhà B2 - ĐHNN',
      maxSlots: 20,
      pointsNote: '+3đ rèn luyện mục 4',
      status: 'open',
      createdBy: 'Nguyễn Thu Hà (Lớp trưởng)',
      createdAt: offsetTimestampISO(-28),
      registrations: [
        { studentId: '23040112', studentName: 'Nguyễn Thu Hà', note: 'Hỗ trợ điều phối', registeredAt: offsetTimestampISO(-26) },
        { studentId: '23040125', studentName: 'Phạm Thị Mai Trang', note: 'Mang theo 4 cuốn giáo trình', registeredAt: offsetTimestampISO(-20) },
        { studentId: '23040149', studentName: 'Đỗ Thùy Linh', note: 'Có mặt từ 13:45', registeredAt: offsetTimestampISO(-14) }
      ]
    },
    {
      id: `act_${cLabel}_02`,
      title: 'Tình nguyện viên hỗ trợ ULIS Youth Festival 2026',
      category: 'Đoàn – Hội',
      categoryBadge: 'bg-indigo-50 text-indigo-700 border-indigo-200',
      description: 'Đội ngũ hậu cần, đón tiếp đại biểu và check-in tại sân khấu chính chương trình Youth Festival.',
      date: offsetDateISO(12),
      time: '07:30 – 11:30',
      location: 'Sân vận động & Hội trường Vũ Đình Liên',
      maxSlots: 15,
      pointsNote: '+5đ rèn luyện mục 3',
      status: 'open',
      createdBy: 'Nguyễn Thu Hà (Lớp trưởng)',
      createdAt: offsetTimestampISO(-12),
      registrations: [
        { studentId: '23040115', studentName: 'Lê Quang Minh', note: 'Ban Hậu cần', registeredAt: offsetTimestampISO(-8) },
        { studentId: '23040130', studentName: 'Hoàng Đức Anh', note: 'Ban Truyền thông', registeredAt: offsetTimestampISO(-5) }
      ]
    },
    {
      id: `act_${cLabel}_03`,
      title: `Buổi chia sẻ: Phương pháp ôn thi giữa kỳ hiệu quả lớp ${cLabel}`,
      category: 'Học tập',
      categoryBadge: 'bg-blue-50 text-blue-700 border-blue-200',
      description: 'Trao đổi đề cương, luyện đề mẫu Ngữ pháp & Ngôn ngữ học đại cương theo nhóm 4–5 sinh viên.',
      date: offsetDateISO(8),
      time: '19:30 – 21:00',
      location: 'Google Meet (link gửi qua thông báo)',
      maxSlots: 40,
      pointsNote: '+2đ rèn luyện mục 1',
      status: 'open',
      createdBy: 'Lớp phó học tập',
      createdAt: offsetTimestampISO(-45),
      registrations: [
        { studentId: '23040112', studentName: 'Nguyễn Thu Hà', note: '', registeredAt: offsetTimestampISO(-40) },
        { studentId: '23040138', studentName: 'Đặng Thu Thảo', note: '', registeredAt: offsetTimestampISO(-32) },
        { studentId: '23040142', studentName: 'Vũ Nam Khánh', note: 'Hỏi phần cú pháp học', registeredAt: offsetTimestampISO(-22) }
      ]
    }
  ];
}

export function buildInitialStudentRequests(classId) {
  const cLabel = classId || '23E12';
  return [
    {
      id: `sreq_${cLabel}_01`,
      studentId: '23040138',
      studentName: 'Đặng Thu Thảo',
      type: 'Thắc mắc ĐRL',
      title: 'Hỏi về minh chứng tham gia hội thảo học thuật tuần 6',
      content: 'Em có ảnh chụp check-in và danh sách tham dự nhưng chưa nhận được giấy chứng nhận bản PDF. Cho em hỏi có dùng tạm ảnh check-in để tự chấm mục 1.3 được không ạ?',
      status: 'resolved',
      monitorReply: 'Bạn gửi tạm ảnh check-in kèm mail xác nhận vào thư mục minh chứng nhé, Lớp trưởng sẽ note lại để đối chiếu khi Khoa gửi danh sách.',
      createdAt: offsetTimestampISO(-30),
      updatedAt: offsetTimestampISO(-12)
    },
    {
      id: `sreq_${cLabel}_02`,
      studentId: '23040155',
      studentName: 'Bùi Gia Huy',
      type: 'Đề xuất lớp',
      title: 'Đề xuất lập nhóm chia sẻ tài liệu môn Nghe - Nói',
      content: 'Mình đề xuất lập một thư mục Drive chung để cả lớp cùng lưu transcript và bài nghe luyện tập chuẩn bị kiểm tra giữa kỳ.',
      status: 'pending',
      monitorReply: '',
      createdAt: offsetTimestampISO(-6),
      updatedAt: offsetTimestampISO(-6)
    }
  ];
}

// -------------------------------------------------------------
// 2. ULIS CONNECTION DATA
// -------------------------------------------------------------

export const ULIS_QUICK_LINKS = [
  {
    id: 'ql_ulis',
    name: 'Cổng thông tin chính thức ULIS',
    description: 'Tin tức đào tạo, thông báo học vụ, lịch công tác tuần và văn bản chính thức của Trường Đại học Ngoại ngữ – ĐHQGHN.',
    unit: 'Trường Đại học Ngoại ngữ – ĐHQGHN',
    url: 'https://ulis.vnu.edu.vn',
    icon: 'fa-university',
    badgeClass: 'bg-blue-50 text-[#003B71] border-blue-200'
  },
  {
    id: 'ql_portal',
    name: 'Cổng thông tin Đào tạo / Sinh viên ĐHQGHN',
    description: 'Đăng ký tín chỉ, tra cứu thời khóa biểu, lịch thi, bảng điểm học kỳ và thông tin học phí.',
    unit: 'Phòng Đào tạo & ĐHQGHN',
    url: 'https://daotao.vnu.edu.vn',
    icon: 'fa-graduation-cap',
    badgeClass: 'bg-indigo-50 text-indigo-700 border-indigo-200'
  },
  {
    id: 'ql_lms',
    name: 'Hệ thống học tập trực tuyến ULIS LMS',
    description: 'Truy cập giáo trình điện tử, nộp bài tập, làm bài kiểm tra trực tuyến và trao đổi học phần với giảng viên.',
    unit: 'Trung tâm CNTT – Truyền thông & Học liệu',
    url: 'https://lms.ulis.vnu.edu.vn',
    icon: 'fa-laptop-code',
    badgeClass: 'bg-sky-50 text-sky-700 border-sky-200'
  },
  {
    id: 'ql_email',
    name: 'Email Sinh viên ĐHQGHN (@vnu.edu.vn)',
    description: 'Hòm thư chính thức nhận thông báo học bổng, học vụ, khảo sát đánh giá giảng dạy và liên hệ giảng viên.',
    unit: 'Đại học Quốc gia Hà Nội',
    url: 'https://mail.google.com',
    icon: 'fa-envelope',
    badgeClass: 'bg-emerald-50 text-emerald-700 border-emerald-200'
  },
  {
    id: 'ql_union',
    name: 'Kênh Đoàn Thanh niên – Hội Sinh viên ULIS',
    description: 'Cập nhật phong trào Sinh viên 5 tốt, hoạt động tình nguyện, câu lạc bộ và sự kiện văn hóa sinh viên.',
    unit: 'Đoàn TN – Hội SV Trường ĐHNN',
    url: 'https://doanhoi.ulis.vnu.edu.vn',
    icon: 'fa-users',
    badgeClass: 'bg-sky-50 text-sky-700 border-sky-200'
  },
  {
    id: 'ql_cthssv',
    name: 'Phòng Chính trị & Công tác Học sinh Sinh viên',
    description: 'Hỗ trợ chế độ chính sách, học bổng, điểm rèn luyện, xác nhận sinh viên, ký túc xá và bảo hiểm y tế.',
    unit: 'Phòng CT&CTHSSV – Nhà A1',
    url: 'https://cthssv.ulis.vnu.edu.vn',
    icon: 'fa-life-ring',
    badgeClass: 'bg-slate-100 text-slate-700 border-slate-300'
  }
];

export const ULIS_ANNOUNCEMENT_CATEGORIES = [
  'Tất cả',
  'Học vụ',
  'Hoạt động sinh viên',
  'Đoàn – Hội',
  'Học bổng',
  'Sự kiện'
];

export const ULIS_ANNOUNCEMENT_HUB = [
  {
    id: 'hub_01',
    category: 'Học vụ',
    badgeClass: 'bg-blue-50 text-blue-700 border-blue-200',
    source: 'Phòng Đào tạo',
    title: 'Kế hoạch rà soát đăng ký học phần và xác nhận danh sách lớp học kỳ mới',
    summary: 'Lớp trưởng nhắc sinh viên kiểm tra lại mã học phần, lịch học và phản hồi các trường hợp trùng lịch hoặc thiếu môn bắt buộc về Văn phòng Khoa trước cuối tuần.',
    date: offsetDateISO(-1),
    deadline: offsetDateISO(4),
    url: 'https://ulis.vnu.edu.vn'
  },
  {
    id: 'hub_02',
    category: 'Học bổng',
    badgeClass: 'bg-emerald-50 text-emerald-700 border-emerald-200',
    source: 'Phòng CT&CTHSSV',
    title: 'Mở hồ sơ xét Học bổng khuyến khích học tập & Học bổng tài trợ doanh nghiệp',
    summary: 'Sinh viên đạt điểm GPA khá trở lên và ĐRL đạt loại Tốt trở lên chuẩn bị bảng điểm, minh chứng hoạt động và xác nhận tài khoản ngân hàng theo mẫu.',
    date: offsetDateISO(-2),
    deadline: offsetDateISO(9),
    url: 'https://cthssv.ulis.vnu.edu.vn'
  },
  {
    id: 'hub_03',
    category: 'Đoàn – Hội',
    badgeClass: 'bg-sky-50 text-sky-700 border-sky-200',
    source: 'Hội Sinh viên ULIS',
    title: 'Hướng dẫn tổ chức Đại hội Chi hội nhiệm kỳ mới và tiêu chuẩn Sinh viên 5 tốt',
    summary: 'Các Chi hội hoàn thiện bộ 6 văn bản Đại hội theo mẫu chuẩn, tổ chức hiệp thương bầu BCH mới và nộp hồ sơ tổng hợp về Liên chi hội Khoa.',
    date: offsetDateISO(-3),
    deadline: offsetDateISO(14),
    url: 'https://doanhoi.ulis.vnu.edu.vn'
  },
  {
    id: 'hub_04',
    category: 'Hoạt động sinh viên',
    badgeClass: 'bg-indigo-50 text-indigo-700 border-indigo-200',
    source: 'Phòng CT&CTHSSV',
    title: 'Khảo sát mức độ hài lòng về cơ sở vật chất và dịch vụ hỗ trợ sinh viên',
    summary: 'Đề nghị Ban cán sự vận động tối thiểu 85% sinh viên lớp hoàn thành phiếu khảo sát trực tuyến bằng tài khoản email @vnu.edu.vn.',
    date: offsetDateISO(-1),
    deadline: offsetDateISO(6),
    url: 'https://ulis.vnu.edu.vn'
  },
  {
    id: 'hub_05',
    category: 'Sự kiện',
    badgeClass: 'bg-slate-100 text-slate-700 border-slate-300',
    source: 'Đoàn TN Trường',
    title: 'Đăng ký tiết mục và gian hàng cho Ngày hội ULIS Youth Festival 2026',
    summary: 'Các lớp và câu lạc bộ có thể đăng ký tham gia giao lưu văn nghệ, gian hàng trải nghiệm văn hóa ngoại ngữ và tuyển tình nguyện viên hỗ trợ.',
    date: offsetDateISO(0),
    deadline: offsetDateISO(10),
    url: 'https://doanhoi.ulis.vnu.edu.vn'
  },
  {
    id: 'hub_06',
    category: 'Học vụ',
    badgeClass: 'bg-blue-50 text-blue-700 border-blue-200',
    source: 'Khoa Sư phạm Tiếng Anh',
    title: 'Lịch nộp báo cáo thực hành và kiểm tra chuyên cần đợt giữa học kỳ',
    summary: 'Giảng viên các học phần sẽ khóa danh sách chuyên cần giữa kỳ; sinh viên nghỉ học có phép cần gửi đơn kèm minh chứng cho Lớp trưởng để tổng hợp.',
    date: offsetDateISO(-2),
    deadline: offsetDateISO(3),
    url: 'https://ulis.vnu.edu.vn'
  }
];

export const ULIS_SUPPORT_DIRECTORY = [
  {
    id: 'sup_cvht',
    unitType: 'Cố vấn học tập',
    name: 'TS. Nguyễn Minh Anh',
    role: 'Cố vấn học tập lớp 23E12',
    email: 'minhanh.ulis@vnu.edu.vn',
    phone: '0912 345 678',
    office: 'Phòng 305 – Nhà A2',
    hours: 'Thứ 3 & Thứ 5 (08:30 – 11:30)',
    scope: 'Tư vấn lộ trình học tập, đăng ký tín chỉ, học vụ cá nhân, xác nhận ĐRL & cảnh báo kết quả học tập.',
    guide: 'Gửi email tiêu đề [23E12 - MSSV - Họ tên] tóm tắt rõ nội dung; đặt lịch gặp trực tiếp trước ít nhất 1 ngày.'
  },
  {
    id: 'sup_khoa',
    unitType: 'Văn phòng Khoa',
    name: 'Văn phòng Khoa Sư phạm Tiếng Anh',
    role: 'Bộ phận giáo vụ & hành chính Khoa',
    email: 'vpk.spta@vnu.edu.vn',
    phone: '024 3754 8120',
    office: 'Phòng 201 – Nhà B2',
    hours: 'Thứ 2 – Thứ 6 (08:00 – 11:30; 13:30 – 17:00)',
    scope: 'Nộp danh sách lớp, bảng tổng hợp ĐRL, lịch đổi phòng học, bảng điểm học phần và hồ sơ sinh viên của Khoa.',
    guide: 'Lớp trưởng tổng hợp tập trung danh sách thay vì gửi lẻ nhiều email để được phản hồi nhanh.'
  },
  {
    id: 'sup_cthssv',
    unitType: 'Phòng CT&CTHSSV',
    name: 'Phòng Chính trị & Công tác HSSV',
    role: 'Đơn vị hỗ trợ người học cấp Trường',
    email: 'cthssv.ulis@vnu.edu.vn',
    phone: '024 3754 7269',
    office: 'Phòng 104 – Nhà A1',
    hours: 'Thứ 2 – Thứ 6 (08:00 – 16:30)',
    scope: 'Giấy xác nhận sinh viên, học bổng, miễn giảm học phí, chế độ chính sách, BHYT, KTX và quy chế ĐRL.',
    guide: 'Mang theo thẻ sinh viên khi đến làm việc trực tiếp; nộp hồ sơ học bổng theo đúng mốc thông báo.'
  },
  {
    id: 'sup_union',
    unitType: 'Đoàn Thanh niên – Hội Sinh viên',
    name: 'Văn phòng Đoàn TN – Hội SV ULIS',
    role: 'Hỗ trợ phong trào & Đại hội Chi hội',
    email: 'doanthanhnien@vnu.edu.vn',
    phone: '024 3754 9012',
    office: 'Phòng 108 – Nhà A1',
    hours: 'Thứ 2 – Thứ 6 (08:30 – 17:00)',
    scope: 'Hướng dẫn tổ chức Đại hội Chi hội/Chi đoàn, cấp giấy chứng nhận hoạt động, Sinh viên 5 tốt và kinh phí sự kiện.',
    guide: 'Nộp hồ sơ Đại hội hoặc kế hoạch sự kiện trước tối thiểu 7 ngày làm việc để duyệt dấu và hỗ trợ truyền thông.'
  }
];

export const SUPPORT_REQUEST_CATEGORIES = [
  { id: 'hoc_vu', label: 'Học vụ / Tín chỉ / Lịch thi', suggestedUnit: 'Cố vấn học tập', reason: 'Liên quan đến kế hoạch học tập và đăng ký tín chỉ cá nhân.' },
  { id: 'giay_to_khoa', label: 'Nộp hồ sơ / Điểm danh / Đổi phòng', suggestedUnit: 'Văn phòng Khoa', reason: 'Giáo vụ Khoa trực tiếp quản lý lịch học và hồ sơ lớp.' },
  { id: 'hoc_bong_che_do', label: 'Học bổng / BHYT / Xác nhận sinh viên', suggestedUnit: 'Phòng CT&CTHSSV', reason: 'Đầu mối giải quyết chế độ chính sách và giấy tờ sinh viên.' },
  { id: 'doan_hoi', label: 'Đại hội Chi hội / Chứng nhận hoạt động', suggestedUnit: 'Đoàn Thanh niên – Hội Sinh viên', reason: 'Quản lý công tác Chi hội, tình nguyện và Sinh viên 5 tốt.' },
  { id: 'drl', label: 'Thắc mắc quy chế Điểm rèn luyện', suggestedUnit: 'Phòng CT&CTHSSV', reason: 'Đơn vị ban hành và thẩm định kết quả ĐRL cấp Trường (qua CVHT/Khoa).' }
];

export const SUPPORT_REQUEST_STATUSES = [
  { id: 'sent', label: 'Đã gửi', badgeClass: 'bg-slate-100 text-slate-700 border-slate-300' },
  { id: 'received', label: 'Đã tiếp nhận', badgeClass: 'bg-sky-50 text-sky-700 border-sky-200' },
  { id: 'processing', label: 'Đang xử lý', badgeClass: 'bg-indigo-50 text-indigo-700 border-indigo-200' },
  { id: 'replied', label: 'Đã phản hồi', badgeClass: 'bg-blue-50 text-blue-700 border-blue-200' },
  { id: 'done', label: 'Đã hoàn thành', badgeClass: 'bg-emerald-50 text-emerald-700 border-emerald-200' }
];

export const SUPPORT_STATUS_MAP = SUPPORT_REQUEST_STATUSES.reduce((acc, s) => {
  acc[s.id] = s;
  return acc;
}, {});

export function buildInitialSupportRequests(classId) {
  const cLabel = classId || '23E12';
  return [
    {
      id: `supreq_${cLabel}_01`,
      requesterName: 'Nguyễn Thu Hà (Lớp trưởng)',
      categoryId: 'giay_to_khoa',
      suggestedUnit: 'Văn phòng Khoa',
      title: `Xin xác nhận lịch mượn hội trường tổ chức Đại hội Chi hội ${cLabel}`,
      description: 'Lớp dự kiến tổ chức Đại hội vào sáng Thứ 7 (2 tuần tới), sĩ số khoảng 40 sinh viên. Kính đề nghị Văn phòng Khoa hỗ trợ xác nhận phòng.',
      status: 'processing',
      responseNote: 'Văn phòng Khoa đã tiếp nhận, đang kiểm tra lịch trống hội trường B3 và sẽ phản hồi trong ngày mai.',
      createdAt: offsetTimestampISO(-24),
      updatedAt: offsetTimestampISO(-6)
    },
    {
      id: `supreq_${cLabel}_02`,
      requesterName: 'Trần Bảo Ngọc',
      categoryId: 'hoc_bong_che_do',
      suggestedUnit: 'Phòng CT&CTHSSV',
      title: 'Hỏi thời hạn bổ sung giấy xác nhận hoàn cảnh khó khăn đợt 1',
      description: 'Em đã có giấy xác nhận từ địa phương nhưng chưa kịp nộp bản cứng. Em có thể nộp bản scan qua email trước không ạ?',
      status: 'replied',
      responseNote: 'Bạn có thể gửi bản scan trước qua email cthssv.ulis@vnu.edu.vn và bổ sung bản cứng tại phòng 104A1 trong vòng 5 ngày.',
      createdAt: offsetTimestampISO(-48),
      updatedAt: offsetTimestampISO(-16)
    }
  ];
}

// -------------------------------------------------------------
// 3. LEADERSHIP DEVELOPMENT DATA
// -------------------------------------------------------------

export const COMMUNICATION_TEMPLATES = [
  {
    id: 'comm_announce',
    title: 'Mẫu thông báo lớp (Rõ ràng – Hành động ngay)',
    audience: 'Toàn lớp (Zalo / Nhóm Facebook)',
    body: `[THÔNG BÁO] {CHỦ ĐỀ}\n\nChào cả lớp {LỚP},\nMình gửi thông tin quan trọng về {NỘI DUNG CHÍNH}:\n• Thời hạn: {HẠN CHÓT}\n• Yêu cầu cần làm: {VIỆC CẦN LÀM}\n• Đường dẫn / Biểu mẫu: {LINK}\n\nCác bạn hoàn thành xong vui lòng bấm "Xác nhận đã đọc / Đã hoàn thành" trên Student Portal hoặc thả tim tin nhắn này nhé. Nếu có vướng mắc, nhắn trực tiếp cho mình hoặc Ban cán sự trước {HẠN HỎI}.\nCảm ơn cả lớp rất nhiều!`
  },
  {
    id: 'comm_lecturer',
    title: 'Mẫu email gửi Giảng viên / Cố vấn học tập',
    audience: 'Giảng viên / Khoa',
    body: `Tiêu đề: [{LỚP}] {TÓM TẮT VẤN ĐỀ} – {HỌ TÊN LỚP TRƯỞNG}\n\nKính gửi Thầy/Cô {TÊN GIẢNG VIÊN},\n\nEm là {HỌ TÊN LỚP TRƯỞNG} (MSSV: {MSSV}), Lớp trưởng lớp {LỚP}.\nEm viết email này xin phép báo cáo và trao đổi về {NỘI DUNG CỤ THỂ}.\n\nĐính kèm email là {TÀI LIỆU ĐÍNH KÈM} để Thầy/Cô tiện theo dõi.\nChúng em rất mong nhận được ý kiến chỉ đạo và hướng dẫn từ Thầy/Cô ạ.\n\nEm xin chân thành cảm ơn Thầy/Cô!\nTrân trọng,\n{HỌ TÊN LỚP TRƯỞNG} – SĐT: {SĐT}`
  },
  {
    id: 'comm_feedback',
    title: 'Mẫu xử lý phản hồi / bất đồng trong lớp',
    audience: 'Sinh viên cần trao đổi riêng',
    body: `Chào {TÊN BẠN},\nMình đã đọc kỹ chia sẻ của bạn về {VẤN ĐỀ}. Mình rất ghi nhận góp ý thẳng thắn để lớp mình làm việc tốt hơn.\n\nHiện tại tình hình thực tế là {THÔNG TIN KHÁCH QUAN}. Để vừa đảm bảo công bằng cho cả lớp vừa hỗ trợ được bạn, mình đề xuất hướng xử lý: {GIẢI PHÁP ĐỀ XUẤT}.\n\nBạn xem phương án này có ổn không? Mình luôn sẵn sàng trao đổi thêm trực tiếp nếu cần nhé.`
  },
  {
    id: 'comm_reminder',
    title: 'Mẫu nhắc deadline khéo léo (Không gây áp lực tiêu cực)',
    audience: 'Nhóm chưa hoàn thành nhiệm vụ',
    body: `[NHẮC HẠN – CÒN 24H] {TÊN ĐẦU VIỆC}\n\nChào các bạn,\nChỉ còn khoảng 24 giờ nữa là đến hạn nộp {TÊN ĐẦU VIỆC} ({HẠN CHÓT}) để mình tổng hợp gửi Khoa đúng tiến độ.\nHiện còn {SỐ LƯỢNG} bạn chưa gửi. Nếu bạn đang vướng ở bước nào (thiếu minh chứng, lỗi form...), cứ nhắn mình ngay trong tối nay để mình hỗ trợ kịp nhé!\nCảm ơn mọi người đã phối hợp.`
  }
];

export const LEADERSHIP_LEARNING_PATH = [
  {
    id: 'stage_1',
    step: 1,
    title: 'Tự nhận thức (Self-awareness)',
    subtitle: 'Hiểu phong cách lãnh đạo, điểm mạnh và giới hạn năng lượng của bản thân.',
    guide: 'Trước khi dẫn dắt 35–40 sinh viên, lớp trưởng cần nhận diện rõ mình mạnh ở việc nào (tổ chức, kết nối hay xử lý giấy tờ) và điều gì dễ khiến mình quá tải. Hãy học cách nói "mình cần hỗ trợ" thay vì tự ôm toàn bộ công việc.',
    scenario: 'Tình huống ULIS: Sát tuần thi giữa kỳ, cả Khoa gửi hạn nộp ĐRL, Chi hội nhắc kế hoạch Đại hội, đồng thời 3 bạn nhắn tin hỏi chuyện điểm danh. Bạn bắt đầu thấy căng thẳng và muốn tự làm hết cho nhanh.',
    actionTask: 'Viết ra 2 điểm mạnh nhất của bạn trong vai trò lớp trưởng và 2 đầu việc bạn sẽ ưu tiên ủy quyền cho Lớp phó/Tổ trưởng trong tháng này.'
  },
  {
    id: 'stage_2',
    step: 2,
    title: 'Lập kế hoạch (Planning)',
    subtitle: 'Chuyển yêu cầu từ Khoa/Nhà trường thành lộ trình rõ người, rõ hạn, rõ đầu ra.',
    guide: 'Một thông báo hay không chỉ là chuyển tiếp nguyên văn. Hãy luôn tách yêu cầu lớn thành các bước nhỏ (checklist) có hạn nội bộ sớm hơn hạn của Khoa ít nhất 24–48 giờ để kịp rà soát lỗi.',
    scenario: 'Tình huống ULIS: Văn phòng Khoa thông báo nộp bảng ĐRL trong 12 ngày. Nếu đợi đến ngày thứ 10 mới nhắc lớp, chắc chắn sẽ thiếu minh chứng và cộng sai điểm.',
    actionTask: 'Thử dùng nút "+ Tạo từ mẫu" trong mục Quản lý công việc để tạo lộ trình 6 bước chuẩn cho kỳ ĐRL hoặc Đại hội Chi hội.'
  },
  {
    id: 'stage_3',
    step: 3,
    title: 'Dẫn dắt đội ngũ (Team Leadership)',
    subtitle: 'Phân vai công bằng, tin tưởng và ghi nhận kịp thời đóng góp của Ban cán sự.',
    guide: 'Phân công hiệu quả cần 3 yếu tố: đúng người đúng sở trường, hướng dẫn đầu ra rõ ràng (file mẫu + deadline), và lời cảm ơn công khai sau khi hoàn thành để giữ tinh thần gắn kết lâu dài.',
    scenario: 'Tình huống ULIS: Một tổ trưởng nhận việc thu minh chứng nhưng im lặng suốt 4 ngày. Khi bạn nhắn hỏi, bạn ấy mới nói chưa hiểu rõ tiêu chí nào được tính điểm.',
    actionTask: 'Cập nhật lại bảng phân vai Ban cán sự trong Bộ công cụ (Team Management) và xác định kênh cập nhật tiến độ giữa tuần.'
  },
  {
    id: 'stage_4',
    step: 4,
    title: 'Giải quyết vấn đề (Problem Solving)',
    subtitle: 'Bình tĩnh tách cảm xúc khỏi sự kiện để tìm nguyên nhân gốc rễ và giải pháp.',
    guide: 'Khi phát sinh mâu thuẫn (ví dụ: không đồng tình lịch họp lớp hoặc tranh luận điểm rèn luyện), luôn áp dụng khung: Mô tả sự việc khách quan → Tìm nguyên nhân gốc → Đề xuất 2 phương án khả thi → Chốt hành động.',
    scenario: 'Tình huống ULIS: Hai nhóm trong lớp tranh cãi gay gắt trên nhóm chat vì một nhóm muốn đi tình nguyện cuối tuần còn nhóm khác bận học thêm ngoại ngữ.',
    actionTask: 'Mở công cụ Problem Solving trong Bộ công cụ và điền thử một vấn đề thực tế lớp bạn đang gặp trong tháng này.'
  },
  {
    id: 'stage_5',
    step: 5,
    title: 'Phản tư & Phát triển (Reflection)',
    subtitle: 'Nhìn lại sau mỗi sự kiện để tích lũy kinh nghiệm và chuyển giao tốt cho khóa sau.',
    guide: 'Sau mỗi đợt nộp hồ sơ hoặc Đại hội, dành 10 phút trả lời: Điều gì làm tốt? Điều gì trễ hạn? Lần sau sẽ cải thiện quy trình nào? Ghi chép ngắn gọn giúp bạn trưởng thành rõ rệt qua từng học kỳ.',
    scenario: 'Tình huống ULIS: Đại hội Chi hội vừa kết thúc tốt đẹp nhưng khâu điểm danh đầu giờ hơi ùn tắc vì thiếu người hỗ trợ bàn check-in.',
    actionTask: 'Ghi lại 1 bài học rút ra sau công việc gần nhất và cập nhật vào mẫu biên bản họp lớp để lưu trữ.'
  }
];

export function buildInitialLeadershipState(classId) {
  const cLabel = classId || '23E12';
  return {
    goals: [
      {
        id: 'goal_1',
        period: 'Tháng này',
        title: `Hoàn tất 100% rà soát dữ liệu lỗi Danh sách lớp ${cLabel}`,
        metric: '0 sinh viên thiếu SĐT/Email hoặc trùng MSSV',
        progress: 75,
        done: false
      },
      {
        id: 'goal_2',
        period: 'Học kỳ hiện tại',
        title: 'Nộp bảng Điểm rèn luyện đúng hạn, không có sai sót cộng điểm',
        metric: '100% phiếu tự chấm có minh chứng rõ ràng',
        progress: 50,
        done: false
      },
      {
        id: 'goal_3',
        period: 'Tháng này',
        title: 'Tổ chức thành công Đại hội Chi hội nhiệm kỳ mới',
        metric: 'Đủ 6 văn bản chuẩn & >= 85% hội viên tham dự',
        progress: 35,
        done: false
      }
    ],
    bcsRoles: [
      { id: 'role_1', roleTitle: 'Lớp trưởng', assigneeName: 'Nguyễn Thu Hà', studentId: '23040112', duties: 'Điều phối chung, liên hệ CVHT/Khoa, duyệt báo cáo & chủ trì họp BCS.' },
      { id: 'role_2', roleTitle: 'Lớp phó học tập', assigneeName: 'Lê Quang Minh', studentId: '23040115', duties: 'Theo dõi chuyên cần các môn, chia sẻ đề cương ôn tập & hỗ trợ học vụ.' },
      { id: 'role_3', roleTitle: 'Bí thư Chi đoàn / Chi hội trưởng', assigneeName: 'Trần Bảo Ngọc', studentId: '23040120', duties: 'Quản lý hồ sơ Đại hội Chi hội, phong trào tình nguyện & Sinh viên 5 tốt.' },
      { id: 'role_4', roleTitle: 'Lớp phó đời sống / Thủ quỹ', assigneeName: 'Phạm Thị Mai Trang', studentId: '23040125', duties: 'Hậu cần sự kiện, khảo sát lịch họp lớp & chăm lo đời sống thành viên.' }
    ],
    meetings: [
      {
        id: 'mtg_1',
        title: `Họp Ban cán sự rà soát ĐRL & Chuyên cần tuần 10`,
        date: offsetDateISO(2),
        agenda: '1. Báo cáo tỷ lệ vắng học các môn\n2. Tiến độ thu minh chứng ĐRL\n3. Chốt kịch bản Đại hội Chi hội',
        minutes: 'Các tổ trưởng cập nhật tiến độ thu minh chứng trực tiếp trên Task Management.',
        conclusions: 'Gửi danh sách nhắc nhở trước thứ 6; hoàn tất dự thảo Báo cáo Chi hội trong 3 ngày.'
      }
    ],
    problems: [
      {
        id: 'prob_1',
        title: 'Sinh viên nộp minh chứng ĐRL sát giờ hoặc thiếu chữ ký',
        rootCause: 'Chưa có mốc nhắc hạn nội bộ sớm hơn hạn Khoa và một số bạn chưa hiểu rõ cách gắn minh chứng từng mục.',
        solution: 'Áp dụng checklist 6 bước từ mẫu ĐRL, mở hạn nội bộ sớm hơn 3 ngày và ghim hướng dẫn ngắn trong Student Portal.',
        owner: 'Lớp trưởng & Tổ trưởng các tổ'
      }
    ],
    eventPlan: {
      name: `Đại hội Chi hội lớp ${cLabel} nhiệm kỳ mới`,
      date: offsetDateISO(14),
      location: 'Hội trường B3 - ĐHNN',
      headcount: '40 sinh viên + khách mời',
      progress: 40,
      budgetItems: [
        { id: 'bdg_1', item: 'Nước uống cho đại biểu & khách mời', qty: 45, unitCost: 8000 },
        { id: 'bdg_2', item: 'In ấn hồ sơ, phiếu bầu & backdrop', qty: 1, unitCost: 250000 },
        { id: 'bdg_3', item: 'Quà lưu niệm / hoa cảm ơn khách mời', qty: 2, unitCost: 120000 }
      ],
      staffing: 'MC: Trần Bảo Ngọc · Thư ký: Đặng Thu Thảo · Check-in: Vũ Nam Khánh · Media: Hoàng Đức Anh'
    },
    completedStages: ['stage_1']
  };
}
