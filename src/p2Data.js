/**
 * ULIS Class Monitor Hub - V2.0 Priority P2 Data & Presets
 * Covers: Class Community (categories, initial posts) & Smart Assistant quick-action presets.
 * Strict Zero-Yellow Rule: Navy (#003B71), Royal Blue, Sky, Indigo, Emerald, Crimson, Slate.
 * FontAwesome 6 Free icons only.
 */

import { offsetTimestampISO } from './p0Data.js';

export const COMMUNITY_CATEGORIES = [
  { id: 'all', label: 'Tất cả bài viết', icon: 'fa-layer-group', badgeClass: 'bg-slate-100 text-slate-700 border-slate-300' },
  { id: 'study_docs', label: 'Tài liệu học tập', icon: 'fa-book-open', badgeClass: 'bg-blue-50 text-blue-700 border-blue-200' },
  { id: 'experience', label: 'Chia sẻ kinh nghiệm', icon: 'fa-lightbulb', badgeClass: 'bg-indigo-50 text-indigo-700 border-indigo-200' },
  { id: 'study_buddy', label: 'Tìm bạn học chung', icon: 'fa-user-group', badgeClass: 'bg-sky-50 text-sky-700 border-sky-200' },
  { id: 'memories', label: 'Hoạt động & Kỷ niệm', icon: 'fa-camera-retro', badgeClass: 'bg-emerald-50 text-emerald-700 border-emerald-200' }
];

export const COMMUNITY_CATEGORY_MAP = COMMUNITY_CATEGORIES.reduce((acc, c) => {
  acc[c.id] = c;
  return acc;
}, {});

export function buildInitialCommunityPosts(classId) {
  const cLabel = classId || '23E12';
  return [
    {
      id: `post_${cLabel}_01`,
      category: 'study_docs',
      pinned: true,
      authorId: '23040112',
      authorName: 'Nguyễn Thu Hà',
      authorRole: 'Lớp trưởng',
      title: `[Tổng hợp] Bộ đề cương & mindmap ôn thi giữa kỳ Ngữ pháp thực hành (${cLabel})`,
      content: 'Mình đã tổng hợp lại toàn bộ slide của cô và phần ghi chú trọng tâm từ tuần 1 đến tuần 8 vào thư mục chung. Các bạn tải về ôn trước buổi thảo luận nhóm tối thứ 5 nhé. Ai có thêm bài tập tự luyện cứ bình luận đính kèm ở dưới để cả lớp cùng xem!',
      attachmentName: `De_cuong_Ngu_phap_${cLabel}.pdf`,
      attachmentUrl: 'https://drive.google.com',
      likes: ['23040115', '23040120', '23040125', '23040138', '23040149'],
      comments: [
        {
          id: 'pcmt_01',
          authorId: '23040120',
          authorName: 'Trần Bảo Ngọc',
          text: 'Cảm ơn lớp trưởng nhiều nha, phần mệnh đề quan hệ tóm tắt siêu dễ nhớ luôn!',
          at: offsetTimestampISO(-14)
        },
        {
          id: 'pcmt_02',
          authorId: '23040130',
          authorName: 'Hoàng Đức Anh',
          text: 'Mình bổ sung thêm 20 câu bài tập trắc nghiệm phần đảo ngữ gửi lên nhóm học tập tối nay nhé.',
          at: offsetTimestampISO(-8)
        }
      ],
      createdAt: offsetTimestampISO(-22)
    },
    {
      id: `post_${cLabel}_02`,
      category: 'experience',
      pinned: false,
      authorId: '23040115',
      authorName: 'Lê Quang Minh',
      authorRole: 'Lớp phó học tập',
      title: 'Chia sẻ kinh nghiệm luyện Speaking theo cặp để đạt điểm cao môn Nghe - Nói',
      content: 'Thay vì học thuộc lòng cả đoạn văn, mình thấy cách hiệu quả nhất là ghi nhanh 3 ý chính dạng keyword rồi tập bấm giờ 2 phút nói lại. Mỗi tuần đổi partner 1 lần giúp tự tin hơn hẳn khi cô gọi ngẫu nhiên.',
      attachmentName: '',
      attachmentUrl: '',
      likes: ['23040112', '23040142', '23040155'],
      comments: [
        {
          id: 'pcmt_03',
          authorId: '23040138',
          authorName: 'Đặng Thu Thảo',
          text: 'Mẹo dùng keyword hay quá, trước giờ mình hay bị quên bài khi học thuộc nguyên văn.',
          at: offsetTimestampISO(-18)
        }
      ],
      createdAt: offsetTimestampISO(-34)
    },
    {
      id: `post_${cLabel}_03`,
      category: 'study_buddy',
      pinned: false,
      authorId: '23040149',
      authorName: 'Đỗ Thùy Linh',
      authorRole: 'Sinh viên',
      title: 'Tìm 2 bạn học chung ở thư viện tầng 3 chiều Thứ 4 & Thứ 6',
      content: 'Mình đang ôn lại phần Ngôn ngữ học đại cương và luyện nghe IELTS. Có bạn nào rảnh khung 14:30 – 16:30 chiều Thứ 4, Thứ 6 thì tham gia cùng cho có động lực nhé. Mục tiêu học tập nghiêm túc, trao đổi 15 phút cuối buổi.',
      attachmentName: '',
      attachmentUrl: '',
      likes: ['23040125', '23040160'],
      comments: [],
      createdAt: offsetTimestampISO(-10)
    },
    {
      id: `post_${cLabel}_04`,
      category: 'memories',
      pinned: false,
      authorId: '23040120',
      authorName: 'Trần Bảo Ngọc',
      authorRole: 'Bí thư Chi đoàn',
      title: `Cảm ơn cả lớp ${cLabel} đã quyên góp 28 đầu sách cho tủ sách tình nguyện ULIS`,
      content: 'Chiều qua tụi mình đã phân loại và dán nhãn xong toàn bộ sách giáo trình, truyện thiếu nhi để sẵn sàng bàn giao cho Đoàn trường. Không khí cả nhóm cùng làm vui hết nấc! Hẹn mọi người ở buổi tổng kết tiếp theo.',
      attachmentName: 'Album_Tu_sach_tinh_nguyen.pdf',
      attachmentUrl: '',
      likes: ['23040112', '23040115', '23040130', '23040142', '23040166', '23040172'],
      comments: [
        {
          id: 'pcmt_04',
          authorId: '23040180',
          authorName: 'Trịnh Tiến Đạt',
          text: 'Lớp mình đỉnh quá ạ! Đợt sau có hoạt động cho mình đăng ký phụ vận chuyển nha.',
          at: offsetTimestampISO(-3)
        }
      ],
      createdAt: offsetTimestampISO(-6)
    }
  ];
}

export const ASSISTANT_PRESETS = [
  {
    id: 'announce',
    label: 'Soạn thông báo lớp',
    icon: 'fa-bullhorn',
    desc: 'Viết thông báo Zalo/Facebook rõ hạn, rõ việc',
    prompt: 'Soạn giúp mình một thông báo gửi nhóm lớp về việc hoàn thiện phiếu tự chấm Điểm rèn luyện học kỳ và nộp minh chứng trước hạn nội bộ [Ngày giờ]. Nhắc các bạn xác nhận trên Student Portal sau khi nộp xong.'
  },
  {
    id: 'remind',
    label: 'Nhắc việc quá hạn',
    icon: 'fa-bell',
    desc: 'Tự đọc deadline trễ từ Quản lý công việc',
    prompt: 'Dựa trên dữ liệu công việc quá hạn và sắp đến hạn hiện tại của lớp, hãy soạn giúp mình một tin nhắn nhắc tiến độ thật khéo léo, tích cực để gửi cho Ban cán sự và các bạn phụ trách.'
  },
  {
    id: 'summarize',
    label: 'Tóm tắt văn bản Khoa',
    icon: 'fa-file-lines',
    desc: 'Rút gọn ý chính, việc cần làm & deadline',
    prompt: 'Hãy tóm tắt văn bản sau thành 3 phần (Ý chính, Việc cần làm, Deadline cần nhớ):\n[Dán nội dung thông báo dài từ Khoa / Nhà trường vào đây]'
  },
  {
    id: 'email',
    label: 'Viết email Giảng viên',
    icon: 'fa-envelope',
    desc: 'Email chuẩn văn phong ULIS gửi CVHT / Khoa',
    prompt: 'Soạn giúp mình email trang trọng gửi Cố vấn học tập báo cáo tình hình chuyên cần và xin ý kiến duyệt lịch tổ chức Đại hội Chi hội lớp vào sáng Thứ 7 tuần tới.'
  },
  {
    id: 'analyze',
    label: 'Phân tích tình hình lớp',
    icon: 'fa-chart-line',
    desc: 'Gợi ý 3 ưu tiên tuần này từ số liệu thật',
    prompt: 'Dựa trên các chỉ số thực tế hiện tại của lớp (công việc, dữ liệu lỗi danh sách lớp, chuyên cần, ĐRL), hãy phân tích ngắn gọn tình hình lớp và đề xuất 3 việc ưu tiên nhất mình nên xử lý ngay trong tuần này.'
  }
];
