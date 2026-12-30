// Pre-configured realistic mock data for ULIS Class Monitor Hub
export const INITIAL_USERS = [
  {
    username: 'loptruong_23e12',
    password: 'ulis',
    fullName: 'Nguyễn Thu Hà',
    studentId: '23040112',
    dob: '2005-04-12',
    classId: '23E12',
    faculty: 'Khoa Ngôn ngữ và Văn hóa Anh',
    phone: '0912345678',
    email: '23040112@vnu.edu.vn',
    status: 'verified', // 'verified' or 'pending'
    role: 'monitor',
    signature: null
  },
  {
    username: 'loptruong_23g4',
    password: 'ulis',
    fullName: 'Trần Hoàng Nam',
    studentId: '23040589',
    dob: '2005-09-24',
    classId: '23G4',
    faculty: 'Khoa NN&VH Đức',
    phone: '0987654321',
    email: '23040589@vnu.edu.vn',
    status: 'pending',
    role: 'monitor',
    activationCode: 'ULIS-8821',
    signature: null
  },
  {
    username: 'admin_cthssv',
    password: 'ulis',
    fullName: 'ThS. Vũ Thị Mai Anh',
    studentId: 'CB-ULIS-019',
    dob: '1988-11-15',
    classId: 'ALL',
    faculty: 'Phòng Chính trị & Công tác HSSV',
    phone: '02437547269',
    email: 'cthssv@ulis.vnu.edu.vn',
    status: 'verified',
    role: 'admin',
    signature: null
  },
  {
    username: 'sinhvien_23e12',
    password: 'ulis',
    fullName: 'Trần Bảo Ngọc',
    studentId: '23040120',
    dob: '2005-06-18',
    classId: '23E12',
    faculty: 'Khoa Ngôn ngữ và Văn hóa Anh',
    phone: '0912345690',
    email: '23040120@vnu.edu.vn',
    status: 'verified',
    role: 'student',
    signature: null
  }
];

export const INITIAL_FACULTY = [
  {
    id: 'fac-1',
    name: 'TS. Nguyễn Thị Minh Tâm',
    title: 'Tiến sĩ - Trưởng Khoa',
    department: 'Khoa Ngôn ngữ và Văn hóa Anh',
    subject: 'Phương pháp Giảng dạy Tiếng Anh (ELT Methodology)',
    email: 'tam.ntm@vnu.edu.vn',
    phone: '0912.834.567',
    note: 'Đã có sự đồng ý của giảng viên',
    isCustom: false
  },
  {
    id: 'fac-2',
    name: 'PGS.TS. Hà Lê Kim Anh',
    title: 'Phó Giáo sư, Tiến sĩ',
    department: 'Khoa NN&VH Anh',
    subject: 'Ngữ nghĩa học & Ngữ dụng học (Semantics & Pragmatics)',
    email: 'kimanh.hl@vnu.edu.vn',
    phone: '0983.123.456',
    note: 'Đã có sự đồng ý của giảng viên',
    isCustom: false
  },
  {
    id: 'fac-3',
    name: 'ThS. Trần Phương Anh',
    title: 'Thạc sĩ - Cố vấn học tập',
    department: 'Khoa NN&VH Anh',
    subject: 'Kỹ năng Viết 3 (Writing Skills 3 - ENG2012)',
    email: 'anh.tp@vnu.edu.vn',
    phone: '0904.789.012',
    note: 'Đã có sự đồng ý của giảng viên',
    isCustom: false
  },
  {
    id: 'fac-4',
    name: 'ThS. Đỗ Tuấn Long',
    title: 'Thạc sĩ',
    department: 'Khoa NN&VH Đức',
    subject: 'Tiếng Đức thực hành B1 & Văn hóa Đức',
    email: 'long.dt@vnu.edu.vn',
    phone: '0915.223.344',
    note: 'Đã có sự đồng ý của giảng viên',
    isCustom: false
  },
  {
    id: 'fac-5',
    name: 'TS. Lê Thị Bích Thủy',
    title: 'Tiến sĩ',
    department: 'Khoa NN&VH Nhật Bản',
    subject: 'Văn hóa & Đất nước học Nhật Bản',
    email: 'thuy.ltb@vnu.edu.vn',
    phone: '0978.556.677',
    note: 'Đã có sự đồng ý của giảng viên',
    isCustom: false
  },
  {
    id: 'fac-6',
    name: 'TS. Hoàng Trọng Nghĩa',
    title: 'Tiến sĩ',
    department: 'Khoa NN&VH Trung Quốc',
    subject: 'Hán ngữ thương mại & Dịch chuyên ngành',
    email: 'nghia.ht@vnu.edu.vn',
    phone: '0936.889.900',
    note: 'Đã có sự đồng ý của giảng viên',
    isCustom: false
  },
  {
    id: 'fac-7',
    name: 'ThS. Đặng Văn Cường',
    title: 'Thạc sĩ',
    department: 'Bộ môn Giáo dục Thể chất ĐHQGHN',
    subject: 'Giáo dục Thể chất 2 (Cầu lông / Bóng rổ)',
    email: 'cuong.dv@vnu.edu.vn',
    phone: '0903.445.566',
    note: 'Đã có sự đồng ý của giảng viên',
    isCustom: false
  },
  {
    id: 'fac-8',
    name: 'TS. Phạm Văn Hùng',
    title: 'Tiến sĩ',
    department: 'Bộ môn Lý luận Chính trị ĐHQGHN',
    subject: 'Triết học Mác - Lênin (PHI1006)',
    email: 'hung.pv@vnu.edu.vn',
    phone: '0918.778.899',
    note: 'Đã có sự đồng ý của giảng viên',
    isCustom: false
  }
];

export const INITIAL_STUDENTS_23E12 = [
  { id: 'st-01', order: 1, fullName: 'Nguyễn Thu Hà', studentId: '23040112', dob: '2005-04-12', pob: 'Hà Nội', classId: '23E12', customFields: { fund: true, book: true } },
  { id: 'st-02', order: 2, fullName: 'Lê Quang Minh', studentId: '23040115', dob: '2005-02-18', pob: 'Hải Phòng', classId: '23E12', customFields: { fund: true, book: true } },
  { id: 'st-03', order: 3, fullName: 'Trần Bảo Ngọc', studentId: '23040120', dob: '2005-07-29', pob: 'Nam Định', classId: '23E12', customFields: { fund: true, book: false } },
  { id: 'st-04', order: 4, fullName: 'Phạm Thị Mai Trang', studentId: '23040125', dob: '2005-01-14', pob: 'Nghệ An', classId: '23E12', customFields: { fund: true, book: true } },
  { id: 'st-05', order: 5, fullName: 'Hoàng Đức Anh', studentId: '23040130', dob: '2005-11-05', pob: 'Bắc Ninh', classId: '23E12', customFields: { fund: false, book: false } },
  { id: 'st-06', order: 6, fullName: 'Đặng Thu Thảo', studentId: '23040138', dob: '2005-08-22', pob: 'Thái Bình', classId: '23E12', customFields: { fund: true, book: true } },
  { id: 'st-07', order: 7, fullName: 'Vũ Nam Khánh', studentId: '23040142', dob: '2005-03-30', pob: 'Hải Dương', classId: '23E12', customFields: { fund: true, book: true } },
  { id: 'st-08', order: 8, fullName: 'Đỗ Thùy Linh', studentId: '23040149', dob: '2005-12-10', pob: 'Phú Thọ', classId: '23E12', customFields: { fund: true, book: false } },
  { id: 'st-09', order: 9, fullName: 'Bùi Gia Huy', studentId: '23040155', dob: '2005-05-19', pob: 'Quảng Ninh', classId: '23E12', customFields: { fund: false, book: false } },
  { id: 'st-10', order: 10, fullName: 'Ngô Phương Ly', studentId: '23040160', dob: '2005-10-02', pob: 'Hưng Yên', classId: '23E12', customFields: { fund: true, book: true } },
  { id: 'st-11', order: 11, fullName: 'Lý Quốc Bảo', studentId: '23040166', dob: '2005-06-15', pob: 'Thanh Hóa', classId: '23E12', customFields: { fund: true, book: true } },
  { id: 'st-12', order: 12, fullName: 'Dương Yến Nhi', studentId: '23040172', dob: '2005-06-25', pob: 'Hà Nam', classId: '23E12', customFields: { fund: false, book: true } },
  { id: 'st-13', order: 13, fullName: 'Trịnh Tiến Đạt', studentId: '23040180', dob: '2005-09-09', pob: 'Vĩnh Phúc', classId: '23E12', customFields: { fund: true, book: true } },
  { id: 'st-14', order: 14, fullName: 'Mai Thanh Vân', studentId: '23040188', dob: '2005-04-03', pob: 'Ninh Bình', classId: '23E12', customFields: { fund: true, book: false } }
];

export const INITIAL_CUSTOM_COLUMNS_23E12 = [
  { key: 'fund', label: 'Đóng quỹ lớp (50k)', type: 'checkbox' },
  { key: 'book', label: 'Mua giáo trình Writing 3', type: 'checkbox' }
];

export const INITIAL_ATTENDANCE_DATA = {
  courseId: 'ENG2012',
  courseName: 'Kỹ năng Viết 3 (ENG2012)',
  totalWeeks: 15,
  absenceThresholdPct: 20, // default 20%
  // records: studentId -> array of 15 strings: 'P' (present), 'A' (excused absent), 'U' (unexcused absent), 'L' (late)
  records: {
    '23040112': ['P','P','P','P','P','P','P','P','P','P','P','P','P','P','P'],
    '23040115': ['P','P','A','P','P','P','P','P','P','P','P','P','P','P','P'],
    '23040120': ['P','P','P','P','P','P','P','P','P','P','P','P','P','P','P'],
    '23040125': ['P','P','P','P','L','P','P','P','P','P','P','P','P','P','P'],
    '23040130': ['P','U','U','P','U','P','U','P','P','P','P','P','P','P','P'], // 4 unexcused absences -> 26.7% > 20% -> triggers danger warning!
    '23040138': ['P','P','P','P','P','P','P','P','P','P','P','P','P','P','P'],
    '23040142': ['P','P','P','P','P','A','P','P','P','P','P','P','P','P','P'],
    '23040149': ['P','P','P','P','P','P','P','P','P','P','P','P','P','P','P'],
    '23040155': ['P','P','P','P','P','P','P','P','P','P','P','P','P','P','P'],
    '23040160': ['P','P','P','P','P','P','P','P','P','P','P','P','P','P','P'],
    '23040166': ['P','P','P','P','P','P','P','P','P','P','P','P','P','P','P'],
    '23040172': ['P','P','P','P','P','P','P','P','P','P','P','P','P','P','P'],
    '23040180': ['P','P','P','P','P','P','P','P','P','P','P','P','P','P','P'],
    '23040188': ['P','P','P','P','P','P','P','P','P','P','P','P','P','P','P']
  }
};

export const INITIAL_CONGRESS_DATA = {
  branchName: 'Chi hội 23E12',
  associationName: 'Liên chi Hội Khoa NN&VH Anh',
  tenure: '2026 - 2027',
  dateTime: '14h00, Ngày 18 tháng 10 năm 2026',
  location: 'Phòng 302 - Giảng đường B2, Trường Đại học Ngoại ngữ – ĐHQGHN',
  totalDelegates: 35,
  presentDelegates: 35,
  presidium: 'Nguyễn Thu Hà, Lê Quang Minh, Trần Bảo Ngọc',
  secretariat: 'Phạm Thị Mai Trang, Hoàng Đức Anh',
  voteCountingCommittee: 'Đặng Thu Thảo (Trưởng ban), Vũ Nam Khánh, Đỗ Thùy Linh',
  candidates: 'Nguyễn Thu Hà, Lê Quang Minh, Trần Bảo Ngọc, Phạm Thị Mai Trang, Hoàng Đức Anh',
  seatsToElect: 3
};

export const DRL_CRITERIA_SCHEMA = [
  {
    id: 'tc1',
    code: '1',
    title: 'Ý thức và kết quả học tập, nghiên cứu khoa học',
    max: 20,
    items: [
      { id: 'c1_1', code: '1.1', title: 'Ý thức và thái độ trong học tập', max: 3, type: 'number' },
      { id: 'c1_2', code: '1.2', title: 'Ý thức, thái độ tham gia các CLB học thuật, các hoạt động học thuật, hoạt động ngoại khóa, hoạt động NCKH.', max: 3, type: 'number' },
      { id: 'c1_3', code: '1.3', title: 'Ý thức và thái độ tham gia các kỳ thi, cuộc thi', max: 3, type: 'number' },
      { id: 'c1_4', code: '1.4', title: 'Tinh thần vượt khó, phấn đấu vươn lên trong học tập', max: 3, type: 'number' },
      {
        id: 'c1_5',
        code: '1.5',
        title: 'Kết quả học tập, nghiên cứu',
        max: 8,
        type: 'composite',
        subControls: [
          {
            id: 'c1_5_kqht',
            label: '- Kết quả học tập:',
            max: 4,
            type: 'select',
            options: [
              { value: 0, label: 'Chưa đạt mức Khá trở lên (0đ)' },
              { value: 2, label: '+ Khá (2đ)' },
              { value: 3, label: '+ Giỏi (3đ)' },
              { value: 4, label: '+ Xuất sắc (4đ)' }
            ]
          },
          {
            id: 'c1_5_nckh',
            label: '- Đạt giải nghiên cứu khoa học:',
            max: 4,
            type: 'select',
            options: [
              { value: 0, label: 'Không có giải NCKH (0đ)' },
              { value: 2, label: '+ Cấp Khoa (2đ)' },
              { value: 3, label: '+ Cấp Trường (3đ)' },
              { value: 4, label: '+ Cấp ĐHQGHN (4đ)' }
            ]
          }
        ]
      }
    ]
  },
  {
    id: 'tc2',
    code: '2',
    title: 'Ý thức chấp hành các nội quy, quy chế, quy định của Trường và ĐHQGHN',
    max: 25,
    items: [
      { id: 'c2_1', code: '2.1', title: 'Ý thức chấp hành các văn bản chỉ đạo của Đảng, Nhà nước, Bộ Giáo dục và Đào tạo và ĐHQGHN.', max: 15, type: 'number' },
      { id: 'c2_2', code: '2.2', title: 'Ý thức chấp hành các nội quy, quy chế, quy định của đơn vị đào tạo và các đơn vị liên quan.', max: 10, type: 'number' }
    ],
    deductions: [
      {
        id: 'c2_vp_thi',
        label: '- Vi phạm quy chế thi',
        points: -10,
        type: 'toggle'
      },
      {
        id: 'c2_kl',
        label: '- Các vi phạm khác bị xử lý kỷ luật dưới hình thức:',
        type: 'select',
        options: [
          { value: 0, label: 'Không bị xử lý kỷ luật (0đ)' },
          { value: -20, label: '+ Khiển trách (-20đ)' },
          { value: -25, label: '+ Cảnh cáo (-25đ)' }
        ]
      }
    ]
  },
  {
    id: 'tc3',
    code: '3',
    title: 'Ý thức tham gia các hoạt động chính trị - xã hội, văn hoá, văn nghệ, thể thao, phòng chống các tệ nạn xã hội',
    max: 20,
    items: [
      {
        id: 'c3_1',
        code: '3.1',
        title: 'Ý thức và hiệu quả tham gia các hoạt động rèn luyện về chính trị, xã hội, văn hóa, nghệ thuật, thể thao.',
        max: 10,
        type: 'number',
        deductions: [
          {
            id: 'c3_1_shcd',
            label: '- Không tham gia Tuần Sinh hoạt công dân sinh viên',
            points: -10,
            type: 'toggle'
          },
          {
            id: 'c3_1_khong_tg',
            label: '- Không tham gia các hoạt động khác do Nhà trường tổ chức hoặc được yêu cầu tham gia:',
            type: 'select',
            options: [
              { value: 0, label: 'Tham gia đầy đủ (0đ)' },
              { value: -5, label: '+ Không tham gia 01 hoạt động (-5đ)' },
              { value: -10, label: '+ Không tham gia từ 02 hoạt động trở lên (-10đ)' }
            ]
          }
        ]
      },
      { id: 'c3_2', code: '3.2', title: 'Ý thức tham gia các hoạt động công ích, tình nguyện, công tác xã hội', max: 5, type: 'number' },
      { id: 'c3_3', code: '3.3', title: 'Tham gia tuyên truyền, phòng chống tội phạm và các tệ nạn xã hội', max: 5, type: 'number' }
    ]
  },
  {
    id: 'tc4',
    code: '4',
    title: 'Ý thức công dân và quan hệ với cộng đồng',
    max: 25,
    items: [
      { id: 'c4_1', code: '4.1', title: 'Ý thức chấp hành và tham gia tuyên truyền các chủ trương của Đảng, chính sách, pháp luật của Nhà nước trong cộng đồng', max: 10, type: 'number' },
      { id: 'c4_2', code: '4.2', title: 'Ý thức tham gia các hoạt động xã hội có thành tích được ghi nhận, biểu dương, khen thưởng. (có minh chứng kèm theo: giấy chứng nhận, giấy khen...)', max: 10, type: 'number' },
      { id: 'c4_3', code: '4.3', title: 'Có tinh thần chia sẻ, giúp đỡ người thân, người gặp khó khăn, hoạn nạn.', max: 5, type: 'number' }
    ]
  },
  {
    id: 'tc5',
    code: '5',
    title: 'Ý thức và kết quả tham gia công tác lớp, đoàn thể, các tổ chức khác trong đơn vị, các thành tích đặc biệt trong học tập, nghiên cứu khoa học, rèn luyện của sinh viên góp phần vào hoạt động nâng cao, quảng bá hình ảnh của ĐHQGHN.',
    max: 10,
    items: [
      { id: 'c5_1', code: '5.1', title: 'Ý thức, tinh thần, thái độ, uy tín và hiệu quả công việc của sinh viên khi được phân công nhiệm vụ quản lý lớp, các tổ chức Đảng, Đoàn Thanh niên, Hội Sinh viên, các Câu lạc bộ và các tổ chức khác của đơn vị;', max: 3, type: 'number' },
      { id: 'c5_2', code: '5.2', title: 'Kỹ năng tổ chức, quản lý lớp, quản lý các tổ chức Đảng, Đoàn Thanh niên, Hội Sinh viên, các Câu lạc bộ và các tổ chức khác của đơn vị;', max: 2, type: 'number' },
      { id: 'c5_3', code: '5.3', title: 'Hỗ trợ và tham gia tích cực vào các hoạt động chung của lớp, tập thể, khoa và đơn vị đào tạo;', max: 2, type: 'number' },
      { id: 'c5_4', code: '5.4', title: 'Thành tích đặc biệt trong học tập, rèn luyện của sinh viên góp phần vào hoạt động nâng cao, quảng bá hình ảnh của ĐHQGHN (có minh chứng kèm theo: giấy chứng nhận, giấy khen...)', max: 3, type: 'number' }
    ]
  }
];

export const INITIAL_DRL_STUDENTS = [
  {
    id: 'drl-01',
    studentId: '23040112',
    name: 'Nguyễn Thu Hà',
    dob: '2005-04-12',
    classId: '23E12',
    selfDetails: {
      c1_1: 3, c1_2: 3, c1_3: 3, c1_4: 3, c1_5_kqht: 4, c1_5_nckh: 3,
      c2_1: 15, c2_2: 10, c2_vp_thi: 0, c2_kl: 0,
      c3_1: 10, c3_1_shcd: 0, c3_1_khong_tg: 0, c3_2: 5, c3_3: 4,
      c4_1: 10, c4_2: 9, c4_3: 5,
      c5_1: 3, c5_2: 2, c5_3: 2, c5_4: 3
    },
    selfScores: { tc1: 19, tc2: 25, tc3: 19, tc4: 24, tc5: 10 },
    selfReportedTotal: 97,
    monitorDetails: {
      c1_1: 3, c1_2: 3, c1_3: 3, c1_4: 3, c1_5_kqht: 4, c1_5_nckh: 3,
      c2_1: 15, c2_2: 10, c2_vp_thi: 0, c2_kl: 0,
      c3_1: 10, c3_1_shcd: 0, c3_1_khong_tg: 0, c3_2: 5, c3_3: 4,
      c4_1: 10, c4_2: 9, c4_3: 5,
      c5_1: 3, c5_2: 2, c5_3: 2, c5_4: 3
    },
    monitorScores: { tc1: 19, tc2: 25, tc3: 19, tc4: 24, tc5: 10 },
    studentSigned: true,
    monitorSigned: true,
    evidenceLink: 'https://drive.google.com/drive/folders/ulis-drl-23040112'
  },
  {
    id: 'drl-02',
    studentId: '23040115',
    name: 'Lê Quang Minh',
    dob: '2005-02-18',
    classId: '23E12',
    selfDetails: {
      c1_1: 3, c1_2: 3, c1_3: 3, c1_4: 3, c1_5_kqht: 3, c1_5_nckh: 2,
      c2_1: 14, c2_2: 10, c2_vp_thi: 0, c2_kl: 0,
      c3_1: 9, c3_1_shcd: 0, c3_1_khong_tg: 0, c3_2: 5, c3_3: 4,
      c4_1: 10, c4_2: 8, c4_3: 5,
      c5_1: 2, c5_2: 2, c5_3: 2, c5_4: 2
    },
    selfScores: { tc1: 17, tc2: 24, tc3: 18, tc4: 23, tc5: 8 },
    selfReportedTotal: 90,
    monitorDetails: {
      c1_1: 3, c1_2: 3, c1_3: 3, c1_4: 3, c1_5_kqht: 3, c1_5_nckh: 2,
      c2_1: 14, c2_2: 10, c2_vp_thi: 0, c2_kl: 0,
      c3_1: 9, c3_1_shcd: 0, c3_1_khong_tg: 0, c3_2: 5, c3_3: 4,
      c4_1: 10, c4_2: 8, c4_3: 5,
      c5_1: 2, c5_2: 2, c5_3: 2, c5_4: 2
    },
    monitorScores: { tc1: 17, tc2: 24, tc3: 18, tc4: 23, tc5: 8 },
    studentSigned: true,
    monitorSigned: true,
    evidenceLink: 'https://drive.google.com/drive/folders/ulis-drl-23040115'
  },
  {
    id: 'drl-03',
    studentId: '23040120',
    name: 'Trần Bảo Ngọc',
    dob: '2005-07-29',
    classId: '23E12',
    // Anomaly: Student wrote selfReportedTotal = 90, but actual sum is 17+22+16+20+5 = 80!
    selfDetails: {
      c1_1: 3, c1_2: 3, c1_3: 3, c1_4: 3, c1_5_kqht: 3, c1_5_nckh: 2,
      c2_1: 13, c2_2: 9, c2_vp_thi: 0, c2_kl: 0,
      c3_1: 8, c3_1_shcd: 0, c3_1_khong_tg: 0, c3_2: 4, c3_3: 4,
      c4_1: 9, c4_2: 7, c4_3: 4,
      c5_1: 2, c5_2: 1, c5_3: 2, c5_4: 0
    },
    selfScores: { tc1: 17, tc2: 22, tc3: 16, tc4: 20, tc5: 5 },
    selfReportedTotal: 90, // Mismatch with actual sum (80)
    monitorDetails: {
      c1_1: 3, c1_2: 3, c1_3: 3, c1_4: 3, c1_5_kqht: 3, c1_5_nckh: 2,
      c2_1: 13, c2_2: 9, c2_vp_thi: 0, c2_kl: 0,
      c3_1: 8, c3_1_shcd: 0, c3_1_khong_tg: 0, c3_2: 4, c3_3: 4,
      c4_1: 9, c4_2: 7, c4_3: 4,
      c5_1: 2, c5_2: 1, c5_3: 2, c5_4: 0
    },
    monitorScores: { tc1: 17, tc2: 22, tc3: 16, tc4: 20, tc5: 5 },
    studentSigned: true,
    monitorSigned: false,
    evidenceLink: 'https://drive.google.com/drive/folders/ulis-drl-23040120'
  },
  {
    id: 'drl-04',
    studentId: '23040130',
    name: 'Hoàng Đức Anh',
    dob: '2005-11-05',
    classId: '23E12',
    // Anomaly: Student missed 3.1/3.2/3.3 scores and didn't sign!
    selfDetails: {
      c1_1: 3, c1_2: 2, c1_3: 3, c1_4: 3, c1_5_kqht: 2, c1_5_nckh: 2,
      c2_1: 11, c2_2: 7, c2_vp_thi: 0, c2_kl: 0,
      c3_1: null, c3_1_shcd: 0, c3_1_khong_tg: 0, c3_2: null, c3_3: null,
      c4_1: 8, c4_2: 6, c4_3: 4,
      c5_1: 0, c5_2: 0, c5_3: 0, c5_4: 0
    },
    selfScores: { tc1: 15, tc2: 18, tc3: null, tc4: 18, tc5: 0 },
    selfReportedTotal: 51,
    monitorDetails: {
      c1_1: 3, c1_2: 2, c1_3: 3, c1_4: 3, c1_5_kqht: 2, c1_5_nckh: 2,
      c2_1: 11, c2_2: 7, c2_vp_thi: 0, c2_kl: 0,
      c3_1: 8, c3_1_shcd: 0, c3_1_khong_tg: -5, c3_2: 5, c3_3: 4,
      c4_1: 8, c4_2: 6, c4_3: 4,
      c5_1: 0, c5_2: 0, c5_3: 0, c5_4: 0
    },
    monitorScores: { tc1: 15, tc2: 18, tc3: 12, tc4: 18, tc5: 0 },
    studentSigned: false, // Unsigned!
    monitorSigned: false,
    evidenceLink: 'https://drive.google.com/drive/folders/ulis-drl-23040130'
  }
];
