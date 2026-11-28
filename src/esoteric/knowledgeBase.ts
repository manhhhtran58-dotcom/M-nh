import { EsotericTradition, ModuleProgressItem, ScholarlyArticle } from './types';

export const ESOTERIC_TRADITIONS: EsotericTradition[] = [
  {
    id: 'iching',
    name: 'Trung tâm Kinh Dịch',
    englishName: 'I Ching (Zhouyi)',
    category: 'Dịch Học & Tam Thức',
    shortDesc: 'Hệ thống 64 quẻ Âm Dương biến dịch theo thứ tự Chu Văn Vương, hỗ trợ phép Bốc Phệ, 3 Đồng Xu và Cỏ Thi Đại Diễn.',
    origins: 'Khởi nguồn từ thời Tây Chu (thế kỷ XII–XI TCN), gắn với Phục Hy (Tiên Thiên Bát Quái), Chu Văn Vương (64 quẻ & Thoán từ), Chu Công Đán (Hào từ) và Khổng Tử / học phái Nho gia hệ thống hóa qua Thập Dực (Ten Wings).',
    references: [
      { title: 'Chu Dịch (周易) — Kinh & Thập Dực', author: 'Chu Văn Vương, Chu Công, Khổng Tử (tổng hợp Chiến Quốc)', period: 'Tây Chu – Chiến Quốc', note: 'Hệ từ Thượng ghi phép Đại Diễn 50 cọng cỏ thi.' },
      { title: 'Chu Dịch Bản Nghĩa', author: 'Chu Hy', period: 'Nam Tống (1177)', note: 'Chuẩn hóa chú giải và nghi thức lập quẻ.' }
    ],
    principles: [
      'Âm (6, 8) và Dương (7, 9) chuyển hóa lẫn nhau khi đạt cực điểm (Lão Âm 6 -> Dương; Lão Dương 9 -> Âm).',
      'Quẻ Gốc (Bản Quái) phản ánh hiện trạng; Quẻ Hỗ cho thấy diễn biến nội tại; Quẻ Biến chỉ xu hướng chuyển hóa.'
    ],
    formulas: [
      'Phép 3 Đồng Xu: Sấp/Mặt = 2 hoặc 3; Tổng 6 = Lão Âm (động), 7 = Thiếu Dương, 8 = Thiếu Âm, 9 = Lão Dương (động).',
      'Phép Đại Diễn: Dùng 49 cọng cỏ thi chia 3 biến cho mỗi hào, xác suất 6:7:8:9 là 1:5:7:3 (không đồng đều như đồng xu).'
    ],
    inputsRequired: ['Câu hỏi hoặc vấn đề cần soi chiếu', 'Phương pháp gieo: 3 Đồng Xu, Đại Diễn 50 cọng, hoặc 2 số định sẵn'],
    procedure: [
      'Định tâm và xác định rõ một câu hỏi cụ thể.',
      'Gieo 6 lần từ dưới lên (Hào Sơ -> Hào Thượng) để tạo Bản Quái.',
      'Xác định Quẻ Hỗ (lấy hào 2-3-4 làm Hạ, 3-4-5 làm Thượng) và Quẻ Biến nếu có hào động 6 hoặc 9.'
    ],
    workedExample: {
      title: 'Gieo được quẻ Thủy Lôi Truân động Hào Sơ',
      input: '6 hào từ dưới lên: [9, 8, 8, 8, 7, 8]',
      calculation: 'Hạ Chấn (100), Thượng Khảm (010) -> Quẻ #3 Thủy Lôi Truân. Hào 1 = 9 biến Dương thành Âm -> Quẻ Biến #8 Thủy Địa Tỷ.',
      conclusion: 'Khởi đầu còn gian nan (Truân), nhưng nếu biết đoàn kết tìm cộng sự tin cậy (Tỷ) thì thế cục hanh thông.'
    },
    variants: ['Chu Dịch Nghĩa Lý (đọc Thoán/Tượng từ)', 'Tượng Số học (Hán Dịch)', 'Hoàng Cực Kinh Thế (Thiệu Ung)'],
    limitations: ['Không thay thế hành động thực tế; câu hỏi mơ hồ dễ dẫn tới diễn giải chủ quan.']
  },
  {
    id: 'ziwei',
    name: 'Trung tâm Tử Vi',
    englishName: 'Zi Wei Dou Shu',
    category: 'Đông Phương Mệnh Lý',
    shortDesc: 'Hệ thống 12 cung thiên bàn phân bổ Tử Vi, Thiên Phủ và 14 Chính Tinh dựa trên âm lịch và giờ sinh.',
    origins: 'Truyền thuyết gắn với Đạo sĩ Trần Đoàn (Trần Hy Di, thời Ngũ Đại – Bắc Tống, 871–989). Văn bản hệ thống hóa hiện tồn sớm nhất là Tử Vi Đẩu Số Toàn Thư (cuối thời Minh).',
    references: [
      { title: 'Tử Vi Đẩu Số Toàn Thư (紫微斗數全書)', author: 'La Hồng Tiên (tựa thời Minh)', period: 'Thế kỷ XVI', note: 'Kinh điển an sao 12 cung.' },
      { title: 'Tử Vi Đẩu Số Tân Biên', author: 'Thái Minh Hoàng / Trung Châu Phái', period: 'Thế kỷ XX', note: 'Hệ thống hóa Tam Hợp và Tứ Hóa.' }
    ],
    principles: [
      'Lấy Cung Mệnh làm trục chủ đạo, phối hợp Tam Phương Tứ Chính (Mệnh - Tài - Quan - Di).',
      'Xác định Ngũ Hành Cục (Thủy 2, Mộc 3, Kim 4, Thổ 5, Hỏa 6) làm cơ sở an sao Tử Vi.'
    ],
    formulas: [
      'Cung Mệnh = Khởi từ Dần (tháng 1), thuận đến tháng sinh, nghịch về giờ sinh.',
      'Cung Thân = Khởi từ Dần (tháng 1), thuận đến tháng sinh, thuận tiếp đến giờ sinh.',
      'An Tử Vi: Nếu (Ngày + X) chia hết cho Cục = Thương Q -> tiến Q bước từ Dần (nếu X lẻ thì lùi, chẵn thì tiến).'
    ],
    inputsRequired: ['Ngày, tháng, năm sinh (Âm lịch hoặc quy đổi từ Dương lịch)', 'Giờ sinh (12 địa chi)', 'Giới tính'],
    procedure: [
      'Định 12 cung từ Cung Mệnh đi nghịch kim đồng hồ.',
      'Tìm Can của Cung Mệnh theo Ngũ Hổ Độn -> nạp âm để ra Ngũ Hành Cục.',
      'An Tử Vi -> Thiên Phủ đối xứng qua trục Dần-Thân -> an đủ 14 Chính Tinh.'
    ],
    workedExample: {
      title: 'Sinh tháng 3, ngày 15 Âm lịch, giờ Tý, tuổi Giáp',
      input: 'Tháng 3, ngày 15, giờ Tý, Can Giáp',
      calculation: 'Dần(1)->Mão(2)->Thìn(3), lùi giờ Tý (bước 0) -> Mệnh tại Thìn. Can Thìn theo Ngũ Hổ Độn Giáp-Kỷ khởi Bính Dần -> Mậu Thìn (Đại Lâm Mộc -> Mộc Tam Cục).',
      conclusion: 'Tử Vi an tại cung Ngọ (15/3=5 bước từ Dần), mở ra bố cục Tử Vi cư Ngọ miếu vượng.'
    },
    variants: ['Nam Phái (Tam Hợp Tinh Hệ)', 'Bắc Phái (Tứ Hóa Phi Tinh)', 'Trung Châu Phái'],
    limitations: ['Sai số giờ sinh (đặc biệt giao giờ) làm lệch toàn bộ 12 cung; cần phân biệt niên đại lịch.' ]
  },
  {
    id: 'bazi',
    name: 'Trung tâm Bát Tự',
    englishName: 'BaZi / Four Pillars',
    category: 'Đông Phương Mệnh Lý',
    shortDesc: 'Tứ Trụ Mệnh Lý tính chính xác theo 24 Tiết Khí, quy đổi Ngày Can Chi qua Julian Day Number và cân bằng Ngũ Hành.',
    origins: 'Hình thành từ thời Đường (Lý Hư Trung dùng Tam Mệnh: Năm-Tháng-Ngày) và hoàn thiện vào thời Ngũ Đại – Bắc Tống bởi Từ Tử Bình (thêm Trụ Giờ thành Tứ Trụ 8 chữ).',
    references: [
      { title: 'Uyên Hải Tử Bình (淵海子平)', author: 'Từ Đại Thăng (biên soạn thời Tống)', period: 'Thế kỷ XII–XIII', note: 'Nền tảng Thập Thần và Nhật Chủ.' },
      { title: 'Trích Thiên Tủy (滴天髓)', author: 'Tương truyền Lưu Bá Ôn, chú giải Nhậm Thiết Tiều', period: 'Minh – Thanh', note: 'Đỉnh cao luận khí thế và cân bằng Ngũ Hành.' }
    ],
    principles: [
      'Năm mới Tứ Trụ bắt đầu từ Tiết Lập Xuân (~4/2 dương lịch), không phải mùng 1 Tết Âm lịch.',
      'Lấy Can Ngày (Nhật Chủ) làm trung tâm để xét Sinh, Khắc, Tỷ, Tiết, Hào qua Thập Thần.'
    ],
    formulas: [
      'Trụ Năm: ((Năm - 4) mod 60) theo chu kỳ Lục Thập Hoa Giáp (sau Lập Xuân).',
      'Trụ Tháng: Ngũ Hổ Độn dựa trên Can Năm và 12 Tiết Khí (Dần..Sửu).',
      'Trụ Ngày: (JDN + 49) mod 60 tính chính xác tuyệt đối theo ngày Gregory.'
    ],
    inputsRequired: ['Ngày tháng năm sinh Dương lịch', 'Giờ sinh', 'Giới tính (cho Đại Vận)'],
    procedure: [
      'Tính kinh độ Mặt Trời / Tiết Khí để chốt ranh giới Năm và Tháng.',
      'Tính Trụ Ngày bằng chỉ số Julian Day Number chuẩn thiên văn.',
      'Áp dụng Ngũ Thử Độn tìm Trụ Giờ, sau đó thống kê tỷ trọng Ngũ Hành và Thập Thần.'
    ],
    workedExample: {
      title: 'Sinh ngày 15/08/1995 lúc 10:30',
      input: '1995-08-15 10:30',
      calculation: 'Sau Lập Thu -> Tháng Thân; Năm Ất Hợi, Tháng Giáp Thân, Ngày Bính Tý (JDN), Giờ Quý Tỵ.',
      conclusion: 'Nhật Chủ Bính Hỏa sinh tháng Thân (Kim vượng), cần Mộc/Hỏa trợ thân để cân bằng.'
    },
    variants: ['Tử Bình truyền thống (Dụng Thần cân bằng)', 'Manh Phái (tượng pháp & công chế)', 'Tân Phái'],
    limitations: ['Cần giờ mặt trời chân thực (True Solar Time) ở vùng biên múi giờ; không tính đến yếu tố xã hội/giáo dục.']
  },
  {
    id: 'tarot',
    name: 'Trung tâm Tarot',
    englishName: 'Tarot Divination',
    category: 'Bài Tiên Tri & Biểu Tượng',
    shortDesc: 'Bộ 78 lá chuẩn Rider-Waite-Smith (22 Ẩn Chính + 56 Ẩn Phụ), kết nối ký tự Do Thái Kabbalah và 4 nguyên tố.',
    origins: 'Khởi đầu là bộ bài trò chơi quý tộc Ý giữa thế kỷ XV (Visconti-Sforza Tarocchi). Cuối thế kỷ XVIII–XIX được Etteilla, Eliphas Levi và hội Hermetic Order of the Golden Dawn gắn kết với Kabbalah và chiêm tinh, đỉnh cao là bộ Rider-Waite-Smith (1909).',
    references: [
      { title: 'The Pictorial Key to the Tarot', author: 'Arthur Edward Waite', period: '1910', note: 'Giải mã hệ thống biểu tượng Rider-Waite-Smith.' },
      { title: 'Seventy-Eight Degrees of Wisdom', author: 'Rachel Pollack', period: '1980', note: 'Chuẩn mực Tarot tâm lý học hiện đại.' }
    ],
    principles: [
      '22 Ẩn Chính (Major Arcana) đại diện cho hành trình nguyên mẫu tâm thức và 22 đường dẫn trên Cây Sự Sống.',
      '56 Ẩn Phụ (Wands/Hỏa, Cups/Thủy, Swords/Khí, Pentacles/Thổ) phản ánh tình huống đời sống thường nhật.'
    ],
    formulas: [
      'Cân bằng Nguyên tố = Đếm tỷ trọng Hỏa / Thủy / Khí / Thổ trong trải bài.',
      'Lá Ngược (Reversed) = Năng lượng bị nén, trì hoãn hoặc quay vào nội tâm.'
    ],
    inputsRequired: ['Câu hỏi trọng tâm', 'Kiểu trải bài (1 lá, 3 lá Quá khứ-Hiện tại-Tương lai, hoặc 5 lá Phân tích)'],
    procedure: [
      'Xác định ngữ cảnh câu hỏi và chọn sơ đồ trải bài.',
      'Xáo bộ 78 lá (kèm trạng thái xuôi/ngược).',
      'Lật từng lá và tổng hợp nguyên tố trội + sự hiện diện của Ẩn Chính.'
    ],
    workedExample: {
      title: 'Trải 3 lá về chuyển hướng sự nghiệp',
      input: 'Quá khứ: The Hermit | Hiện tại: Eight of Pentacles | Tương lai: The Sun',
      calculation: '2 Ẩn Chính (Thổ + Hỏa) + 1 Ẩn Phụ Tiền (Thổ). Nguyên tố Thổ vững vàng chuyển sang Hỏa rạng rỡ.',
      conclusion: 'Giai đoạn chiêm nghiệm (Hermit) kết hợp rèn nghề tỉ mỉ (8 Tiền) dẫn tới thành công minh bạch (Sun).'
    },
    variants: ['Tarot de Marseille (cổ điển Pháp)', 'Rider-Waite-Smith (1909)', 'Thoth Tarot (Aleister Crowley, 1944)'],
    limitations: ['Mang tính phản chiếu tâm lý & biểu tượng học cao; phụ thuộc lớn vào khả năng đặt câu hỏi rõ ràng.']
  },
  {
    id: 'oracle',
    name: 'Trung tâm Oracle & Lenormand',
    englishName: 'Lenormand & Oracle',
    category: 'Bài Tiên Tri & Biểu Tượng',
    shortDesc: 'Hệ thống 36 lá Petit Lenormand đọc theo cú pháp ghép cặp Danh từ - Tính từ thực tế và rõ nét.',
    origins: 'Bắt nguồn từ trò chơi Das Spiel der Hoffnung (Trò chơi Hy vọng, Nuremberg ~1799) của Johann Kaspar Hechtel, được phát hành lại sau khi nhà tiên tri Marie Anne Lenormand qua đời (1843) thành hệ thống Petit Lenormand 36 lá.',
    references: [
      { title: 'The Complete Lenormand Oracle Handbook', author: 'Caitlín Matthews', period: '2014', note: 'Quy tắc ghép cặp và Grand Tableau.' }
    ],
    principles: [
      'Khác Tarot thiên về tâm lý, Lenormand đọc trực diện như câu văn: Lá 1 là Chủ ngữ, Lá 2 bổ nghĩa, Lá 3 là Bối cảnh.',
      'Mỗi lá mang cực tính rõ ràng (Tích cực / Trung tính / Cảnh báo).'
    ],
    formulas: [
      'Cú pháp 3 lá = [Chủ đề] + [Hành động/Tính chất] -> [Kết quả gần].',
      'Tổng số thẻ (Card Sum mod 36) gợi ý lá chủ đạo ẩn sau trải bài.'
    ],
    inputsRequired: ['Câu hỏi cụ thể về sự việc đời thực', 'Số lượng lá (3 lá hoặc 5 lá)'],
    procedure: [
      'Chọn câu hỏi thực tiễn (tin tức, hợp đồng, chuyến đi, mối quan hệ).',
      'Rút 3 hoặc 5 lá từ bộ 36 lá không dùng chiều ngược.',
      'Đọc nối tiếp từ trái sang phải theo cặp liên kết.'
    ],
    workedExample: {
      title: 'Rút 3 lá về cơ hội hợp tác: Key (33) + Ring (25) + Fish (34)',
      input: '33 - 25 - 34',
      calculation: 'Cả 3 lá đều mang cực tính Tích cực; tổng 33+25+34 = 92 -> rút gọn 20 (Garden - cộng đồng).',
      conclusion: 'Chìa khóa mở ra hợp đồng/cam kết (Ring) mang lại dòng tài chính lưu thông tốt (Fish) trong mạng lưới đối tác.'
    },
    variants: ['Petit Lenormand 36 lá', 'Grand Tableau 36 lá', 'Oracle nguyên mẫu tự do'],
    limitations: ['Không phù hợp cho câu hỏi triết học trừu tượng; cần đọc ghép cặp thay vì tách rời từng lá.']
  },
  {
    id: 'astrology',
    name: 'Trung tâm Chiêm tinh',
    englishName: 'Multi-Tradition Astrology',
    category: 'Chiêm Tinh & Số Học',
    shortDesc: 'Tính toán đa truyền thống: Tây phương Nhiệt đới, Vệ Đà Jyotish (27 Nakshatra & Dasha), Maya Tzolkin, Babylon Mul.Apin & Tây Tạng Jung-Tse.',
    origins: 'Khởi nguồn từ bảng sao Babylon Mul.Apin (~1000 TCN), hệ thống hóa tại Alexandria bởi Claudius Ptolemy trong Tetrabiblos (thế kỷ II SCN), phát triển song song với Jyotish Ấn Độ (Parashara), Tzolkin của người Maya và Jung-Tse Tây Tạng.',
    references: [
      { title: 'Tetrabiblos (Quả Cầu Bốn Sách)', author: 'Claudius Ptolemy', period: 'Thế kỷ II SCN', note: 'Nền tảng chiêm tinh phương Tây.' },
      { title: 'Brihat Parashara Hora Shastra', author: 'Hiền giả Parashara', period: 'Ấn Độ cổ – trung đại', note: 'Kinh điển Nakshatra và Vimshottari Dasha.' },
      { title: 'MUL.APIN Cuneiform Tablets', author: 'Thiên văn học Assyria-Babylon', period: '~1000 TCN', note: 'Danh mục chòm sao cổ nhất.' }
    ],
    principles: [
      'Tây phương dùng Hoàng đạo Nhiệt đới (Xuân phân = 0° Bạch Dương); Vệ Đà dùng Hoàng đạo Hằng tinh trừ đi tuế sai Ayanamsa (~24°).',
      'Maya Tzolkin kết hợp 13 Tông Vũ trụ x 20 Ấn Nhật tạo chu kỳ 260 ngày (Kin).'
    ],
    formulas: [
      'Kinh độ Hằng tinh (Jyotish) = Kinh độ Nhiệt đới - Lahiri Ayanamsa.',
      'Nakshatra = floor(MoonSiderealDeg / 13.3333°).',
      'Tzolkin Kin = ((JDN - 584283 + offset) mod 260) + 1 -> Tone (mod 13), Seal (mod 20).'
    ],
    inputsRequired: ['Ngày sinh Dương lịch', 'Giờ sinh (tùy chọn cho góc chi tiết)', 'Truyền thống đối chiếu'],
    procedure: [
      'Tính kinh độ Mặt Trời và Mặt Trăng tương đối theo Julian Ephemeris.',
      'Chuyển đổi sang cung Nhiệt đới, Nakshatra Vệ Đà, Kin Tzolkin và Can Chi Tây Tạng.',
      'Hiển thị trên vòng tròn Hoàng đạo xoay tương tác.'
    ],
    workedExample: {
      title: 'Ngày 15/05/1995',
      input: '1995-05-15',
      calculation: 'Mặt Trời ~54° (Kim Ngưu Nhiệt đới / Krittika-Rohini Vệ Đà), Tzolkin Kin tương ứng chu kỳ 260 ngày, năm Mộc Hợi Tây Tạng.',
      conclusion: 'Cung cấp góc nhìn đa văn hóa về khí chất nguyên tố và nhịp thời gian.'
    },
    variants: ['Hellenistic Whole Sign', 'Tropical Placidus', 'Vedic Jyotish Sidereal', 'Maya Tzolkin', 'Tibetan Jung-Tse'],
    limitations: ['Cần Ephemeris thiên văn đầy đủ (Swiss Ephemeris) để tính chính xác Cung Mọc (Ascendant) theo vĩ độ từng phút; công cụ hiện tính chính xác Mặt Trời/Mặt Trăng/Tzolkin/Lịch Tây Tạng theo thuật toán thiên văn chuẩn hóa.']
  },
  {
    id: 'numerology',
    name: 'Trung tâm Thần số học',
    englishName: 'Pythagorean, Chaldean & Gematria',
    category: 'Chiêm Tinh & Số Học',
    shortDesc: 'Bộ máy tính chuẩn xác 3 hệ thống: Pythagoras (1-9, Master 11/22/33), Chaldean (1-8 âm thanh cổ) và Gematria.',
    origins: 'Pythagoras (thế kỷ VI TCN) coi "Vạn vật là Số"; hệ Chaldean cổ đại Babylon gán trị số 1–8 theo rung động âm thanh (giữ số 9 thiêng liêng); Gematria là phép chuyển chữ Do Thái/Hy Lạp trong truyền thống Kabbalah.',
    references: [
      { title: 'The Complete Book of Numerology', author: 'David A. Phillips', period: '1992', note: 'Hệ thống Pythagoras hiện đại.' },
      { title: 'Cheiro’s Book of Numbers', author: 'Cheiro (William John Warner)', period: '1926', note: 'Chuẩn mực số học Chaldean.' }
    ],
    principles: [
      'Pythagoras ánh xạ A-Z tuần tự 1..9 và giữ nguyên các Số Bậc Thầy (11, 22, 33).',
      'Chaldean ánh xạ theo tần số âm thanh 1..8, coi trọng số kép (Compound Number) như 14, 19, 23, 24.'
    ],
    formulas: [
      'Số Chủ Đạo (Life Path) = Rút gọn từng thành phần Ngày + Tháng + Năm (giữ 11, 22, 33).',
      'Số Sứ Mệnh (Expression) = Tổng toàn bộ chữ cái họ tên không dấu.',
      'Số Linh Hồn (Soul Urge) = Tổng các nguyên âm (A, E, I, O, U).'
    ],
    inputsRequired: ['Họ và tên đầy đủ (hỗ trợ tiếng Việt có dấu tự động chuẩn hóa)', 'Ngày tháng năm sinh'],
    procedure: [
      'Chuẩn hóa ký tự tiếng Việt sang bảng chữ cái Latin.',
      'Tính song song 6 chỉ số Pythagoras, chỉ số Chaldean 1–8 và giá trị Gematria.',
      'Đối chiếu Năm Cá Nhân (Personal Year) cho năm hiện tại.'
    ],
    workedExample: {
      title: 'Nguyễn Minh Anh — 14/07/1996',
      input: 'Nguyen Minh Anh | 1996-07-14',
      calculation: 'Ngày 14->5, Tháng 7->7, Năm 1996->25->7. Tổng = 19->10->1 (hoặc cộng thẳng 37->10->1).',
      conclusion: 'Chỉ số Chủ đạo 1 kết hợp rung động 19 mang năng lượng dẫn đầu độc lập.'
    },
    variants: ['Pythagorean', 'Chaldean', 'Hebrew/English Gematria'],
    limitations: ['Cần lưu ý khi bỏ dấu tên tiếng Việt giữa các biến thể quy ước chữ Y (nguyên âm hay phụ âm).']
  },
  {
    id: 'fengshui',
    name: 'Trung tâm Phong thủy',
    englishName: 'Ba Zhai & Xuan Kong Flying Stars',
    category: 'Đông Phương Mệnh Lý',
    shortDesc: 'Tính Cung Phi Mệnh Quái Bát Trạch và lập Phi Tinh Đồ Huyền Không 9 cung theo Vận 1–9 và 24 Sơn Hướng.',
    origins: 'Kết hợp Hà Đồ – Lạc Thư thời Thượng Cổ, phái Bát Trạch (Bát Trạch Minh Kính) và phái Huyền Không Phi Tinh do Tưởng Đại Hồng (thời Minh-Thanh) và Thẩm Trúc Nhưng (Thẩm Thị Huyền Không Học, 1933) hệ thống hóa.',
    references: [
      { title: 'Thẩm Thị Huyền Không Học (沈氏玄空學)', author: 'Thẩm Trúc Nhưng', period: '1933', note: 'Kinh điển Huyền Không Phi Tinh.' },
      { title: 'Bát Trạch Minh Kính', author: 'Cổ thư dân gian', period: 'Minh – Thanh', note: 'Quy tắc Đông/Tây Tứ Mệnh.' }
    ],
    principles: [
      'Quái Số (1-9, bỏ 5 quy về 2 cho Nam và 8 cho Nữ) chia thành Đông Tứ Mệnh (1,3,4,9) và Tây Tứ Mệnh (2,6,7,8).',
      'Huyền Không Phi Tinh an Vận Tinh tại Trung Cung rồi bay thuận theo quỹ đạo Lạc Thư (5->6->7->8->9->1->2->3->4).'
    ],
    formulas: [
      'Trước 2000: Nam = (100 - YY) mod 9 (hoặc 11 - tổng chữ số); Nữ = (YY - 4) mod 9.',
      'Từ 2000 trở đi: Nam = (9 - (S mod 9)), Nữ = (S + 6) mod 9 (với S là tổng 2 số cuối).'
    ],
    inputsRequired: ['Năm sinh Âm lịch & Giới tính (cho Bát Trạch)', 'Vận nhà (1-9) & Hướng nhà 8 phương (cho Phi Tinh)'],
    procedure: [
      'Tính Quái Số và phân định 4 hướng Cát (Sinh Khí, Thiên Y, Diên Niên, Phục Vị) và 4 hướng Hung.',
      'Lập bảng Lạc Thư 3x3 cho Vận nhà để xác định Sao Vận, Sao Sơn (Tọa) và Sao Hướng tại từng cung.'
    ],
    workedExample: {
      title: 'Nam sinh 1990, nhà Vận 9 hướng Nam (Ngọ)',
      input: 'Nam 1990 | Vận 9 | Hướng Nam',
      calculation: 'Nam 1990: 1+9+9+0=19->1; 11-1=10->1 (Khảm Thủy - Đông Tứ Mệnh). Vận 9: Trung Cung 9.',
      conclusion: 'Hướng Nam (Ly) hợp Đông Tứ Mệnh, cần bố trí thủy pháp/ánh sáng đúng cung Vượng.'
    },
    variants: ['Bát Trạch (Ba Zhai)', 'Huyền Không Phi Tinh (Xuan Kong)', 'Tam Hợp Hình Thế'],
    limitations: ['Cần đo độ số La Kinh thực địa (tránh nhiễu từ trường sắt thép) và khảo sát Loan Đầu môi trường thực tế.']
  },
  {
    id: 'meihua',
    name: 'Trung tâm Mai Hoa Dịch Số',
    englishName: 'Mei Hua Yi Shu',
    category: 'Dịch Học & Tam Thức',
    shortDesc: 'Thuật toán Thiệu Khang Tiết lập quẻ tức thời qua Thời gian hoặc Con số, phân tích Thể - Dụng Ngũ Hành.',
    origins: 'Sáng lập bởi đại triết gia Bắc Tống Thiệu Ung (Thiệu Khang Tiết, 1011–1077), nổi tiếng với điển tích ngắm hoa mai đoán chim sẻ rơi cành.',
    references: [
      { title: 'Mai Hoa Dịch Số (梅花易數)', author: 'Tương truyền Thiệu Ung', period: 'Bắc Tống (thế kỷ XI)', note: 'Tiên Thiên số: Càn 1, Đoài 2, Ly 3, Chấn 4, Tốn 5, Khảm 6, Cấn 7, Khôn 8.' }
    ],
    principles: [
      'Dùng số Tiên Thiên Bát Quái (1 Càn .. 8 Khôn) làm cơ sở lập quẻ.',
      'Quẻ không có hào động là Thể (chủ thể); Quẻ chứa hào động là Dụng (khách thể/sự việc).',
      'Xét Ngũ Hành sinh khắc giữa Thể và Dụng ở Bản Quái, Hỗ Quái và Biến Quái.'
    ],
    formulas: [
      'Thượng Quái = (Chi Năm + Tháng + Ngày) mod 8 (0 -> 8 Khôn).',
      'Hạ Quái = (Chi Năm + Tháng + Ngày + Chi Giờ) mod 8.',
      'Hào Động = (Chi Năm + Tháng + Ngày + Chi Giờ) mod 6 (0 -> 6).'
    ],
    inputsRequired: ['Thời điểm khởi tâm hoặc 2 con số ngẫu nhiên', 'Ngữ cảnh câu hỏi'],
    procedure: [
      'Chuyển thời gian hoặc cặp số sang 2 quái Thượng/Hạ theo Tiên Thiên.',
      'Tìm Hào Động (1..6) để xác định Thể (quẻ tĩnh) và Dụng (quẻ động).',
      'Đánh giá: Dụng sinh Thể (Đại Cát), Thể khắc Dụng (Cát), Thể sinh Dụng (Hao), Dụng khắc Thể (Hung).'
    ],
    workedExample: {
      title: 'Gieo theo cặp số 12 và 25',
      input: 'Số 1 = 12, Số 2 = 25',
      calculation: '12 mod 8 = 4 (Chấn Mộc); 25 mod 8 = 1 (Càn Kim); (12+25) mod 6 = 1 (Hào 1 động -> Hạ Càn là Dụng, Thượng Chấn là Thể).',
      conclusion: 'Thiên Lôi Vô Vọng biến Hỏa Lôi -> Dụng (Kim) khắc Thể (Mộc), nhắc nhở thận trọng trước áp lực ngoại cảnh.'
    },
    variants: ['Lập quẻ theo Giờ', 'Lập quẻ theo Số/Chữ', 'Lập quẻ theo Vật tượng (Ngoại ứng)'],
    limitations: ['Độ chính xác truyền thống phụ thuộc mạnh vào sự nhất tâm tại thời điểm khởi quẻ (Tâm Dịch).']
  },
  {
    id: 'liuyao',
    name: 'Trung tâm Lục Hào',
    englishName: 'Liu Yao (Jing Fang Na Jia)',
    category: 'Dịch Học & Tam Thức',
    shortDesc: 'Phép Bốc Phệ Kinh Phòng Nạp Giáp: định Bát Cung, Thế/Ứng, Địa Chi, Lục Thân, Lục Thú và Tuần Không.',
    origins: 'Hệ thống hóa bởi học giả Tây Hán Kinh Phòng (78–37 TCN) qua tác phẩm Kinh Thị Dịch Truyện, kết hợp Dịch học với Lục Thập Hoa Giáp, Nạp Giáp và Ngũ Hành.',
    references: [
      { title: 'Kinh Thị Dịch Truyện (京氏易傳)', author: 'Kinh Phòng', period: 'Tây Hán (thế kỷ I TCN)', note: 'Khởi tổ Bát Cung Nạp Giáp.' },
      { title: 'Bốc Phệ Chính Tông & Tăng San Bốc Dịch', author: 'Vương Hồng Tự / Dã Hạc Lão Nhân', period: 'Nhà Thanh', note: 'Chuẩn mực Dụng Thần và Tuần Không.' }
    ],
    principles: [
      'Mỗi quẻ thuộc 1 trong 8 Cung (Ngũ Hành của Cung làm gốc để sinh ra Lục Thân).',
      'Hào Thế đại diện cho người hỏi; Hào Ứng đại diện cho đối tượng hoặc mục tiêu.'
    ],
    formulas: [
      'Nạp Địa Chi cho 6 hào dựa vào Hạ Quái và Thượng Quái (ví dụ Càn nội Tý-Dần-Thìn, ngoại Ngọ-Thân-Tuất).',
      'Lục Thân xác định từ Ngũ Hành Cung so với Ngũ Hành Địa Chi của hào.',
      'Lục Thú khởi từ Hào 1 theo Can Ngày (Giáp/Ất khởi Thanh Long; Bính/Đinh Chu Tước...).'
    ],
    inputsRequired: ['6 hào quẻ (từ đồng xu hoặc chọn sẵn)', 'Can Chi ngày gieo quẻ'],
    procedure: [
      'Tìm Cung gốc của quẻ và vị trí Thế / Ứng.',
      'Nạp Địa Chi cho cả Bản Quái và Biến Quái.',
      'Gán Lục Thân, Lục Thú và đánh dấu Tuần Không theo Nhật Thần.'
    ],
    workedExample: {
      title: 'Quẻ Thuần Càn vào ngày Giáp Tý',
      input: 'Quẻ #1 Thuần Càn | Ngày Giáp Tý',
      calculation: 'Cung Càn (Kim), Thế tại hào 6 (Tuất Thổ -> Phụ Mẫu), Ứng tại hào 3 (Thìn Thổ -> Phụ Mẫu). Giáp Tý Tuần Không tại Tuất-Hợi.',
      conclusion: 'Hào Thế lâm Tuất đang Tuần Không, cần chờ xuất tuần hoặc xung thực mới ứng nghiệm.'
    },
    variants: ['Tăng San Bốc Dịch (Dã Hạc)', 'Bốc Phệ Chính Tông', 'Hỏa Châu Lâm'],
    limitations: ['Việc chọn đúng Dụng Thần (Ví dụ Tài hay Quan Quỷ) đòi hỏi xác định chuẩn mục tiêu câu hỏi.']
  },
  {
    id: 'qimen',
    name: 'Trung tâm Kỳ Môn Độn Giáp',
    englishName: 'Qi Men Dun Jia',
    category: 'Dịch Học & Tam Thức',
    shortDesc: 'Đệ nhất trong Tam Thức: lập bàn 9 cung với Âm/Dương Độn, Cục số, Bát Môn, Cửu Tinh, Bát Thần và Tam Kỳ Lục Nghi.',
    origins: 'Thuộc Tam Thức (Thái Ất, Kỳ Môn, Lục Nhâm) truyền từ thời Hán – Lục Triều, gắn với truyền thuyết Cửu Thiên Huyền Nữ và các quân sư như Trương Lương, Gia Cát Lượng, Lưu Bá Ôn.',
    references: [
      { title: 'Ngự Định Kỳ Môn Bảo Giám', author: 'Hội đồng học giả Thanh đình', period: 'Nhà Thanh', note: 'Tổng tập Cục số Dương/Âm Độn.' },
      { title: 'Kỳ Môn Độn Giáp Thông Thư', author: 'Trì Vạn Xuân (tổng hợp)', period: 'Nhà Minh', note: 'Chuẩn hóa Bát Môn và Cửu Tinh.' }
    ],
    principles: [
      'Giáp (甲) là chủ soái được ẩn giấu dưới Lục Nghi (Mậu, Kỷ, Canh, Tân, Nhâm, Quý).',
      'Tam Kỳ (Ất, Bính, Đinh) kết hợp Bát Môn Cát (Khai, Hưu, Sinh) tạo phương vị thuận lợi về chiến lược và thời cơ.'
    ],
    formulas: [
      'Từ Đông Chí đến trước Hạ Chí -> Dương Độn (bay thuận 1..9); từ Hạ Chí đến trước Đông Chí -> Âm Độn (bay nghịch 9..1).',
      'Xác định Cục (1..9) theo Tiết Khí và Thượng/Trung/Hạ Nguyên.'
    ],
    inputsRequired: ['Ngày và giờ lập bàn', 'Mục tiêu chiến lược hoặc phương hướng dự định'],
    procedure: [
      'Xác định Tiết Khí -> Âm/Dương Độn và Cục số (1–9).',
      'Bố trí Địa Bàn Tam Kỳ Lục Nghi.',
      'Tìm Trực Phù (Sao) và Trực Sử (Cửa) xoay đến Can Giờ để hoàn tất 4 tầng Thiên-Địa-Nhân-Thần.'
    ],
    workedExample: {
      title: 'Dương Độn Cục 1, giờ Giáp Tý',
      input: 'Tiết Đông Chí Thượng Nguyên | Giờ Giáp Tý',
      calculation: 'Dương 1 Cục -> Mậu tại cung 1 (Khảm). Trực Phù Thiên Bồng, Trực Sử Hưu Môn đều tại cung 1 (Phục Ngâm).',
      conclusion: 'Cục diện Phục Ngâm khuyên nên giữ thế thủ ổn định, không nên đột kích vội vàng.'
    },
    variants: ['Chuyển Bàn Kỳ Môn (phổ biến)', 'Phi Bàn Kỳ Môn', 'Mệnh Lý Kỳ Môn'],
    limitations: ['Phép Sách Bổ (Chai Bu) và Nhuận Kỳ (Zhi Run) có điểm khác biệt ở thời điểm giao tiết khí.']
  },
  {
    id: 'liuren',
    name: 'Trung tâm Lục Nhâm',
    englishName: 'Da Liu Ren',
    category: 'Dịch Học & Tam Thức',
    shortDesc: 'Đại Lục Nhâm giải mã vi mô nhân sự qua Thiên Địa Bàn, Tứ Khóa, Tam Truyền và 12 Thiên Tướng.',
    origins: 'Hình thành từ thời Xuân Thu – Hán (Ngô Việt Xuân Thu ghi chép phép chiêm thời cổ), được hoàn thiện vào thời Đường – Tống như môn chiêm đoán nhân sự tinh vi nhất trong Tam Thức.',
    references: [
      { title: 'Đại Lục Nhâm Đại Toàn (大六壬大全)', author: 'Quách Tái Lai (hiệu đính thời Minh)', period: 'Thế kỷ XVI', note: 'Tổng hợp 9 tông môn Tam Truyền.' },
      { title: 'Nhâm Học Tỏa Chỉ', author: 'Trình Thụ Huân', period: 'Nhà Thanh', note: 'Phân tích Tứ Khóa và 12 Tướng.' }
    ],
    principles: [
      'Lấy Thiên Bàn (xoay theo Nguyệt Tướng gia lên Chi Giờ) chồng lên Địa Bàn cố định.',
      'Tứ Khóa trích xuất từ Can Ngày và Chi Ngày -> Tam Truyền (Sơ, Trung, Mạt) phản ánh Khởi đầu - Diễn biến - Kết cục.'
    ],
    formulas: [
      'Thiên Bàn bước dịch = (Vị trí Chi Giờ - Vị trí Nguyệt Tướng + 12) mod 12.',
      'Quý Nhân khởi theo Can Ngày (Giáp Mậu Canh Ngưu Dương...) đi thuận ban ngày / nghịch ban đêm.'
    ],
    inputsRequired: ['Ngày và giờ lập khóa', 'Tiết khí (xác định Nguyệt Tướng)'],
    procedure: [
      'Định Nguyệt Tướng theo Trung Khí rồi gia lên Chi Giờ tạo Thiên Địa Bàn.',
      'Lập 4 Khóa từ Can Ngày (Ký cung) và Chi Ngày.',
      'Chiết xuất Tam Truyền (Sơ-Trung-Mạt) theo luật Tặc Khắc / Tỷ Dụng và an 12 Thiên Tướng.'
    ],
    workedExample: {
      title: 'Ngày Giáp Tý, giờ Ngọ, Nguyệt Tướng Hợi',
      input: 'Giáp Tý | Giờ Ngọ | Nguyệt Tướng Hợi',
      calculation: 'Hợi gia Ngọ -> dịch +7 cung. Lập Tứ Khóa từ Dần (ký cung Giáp) và Tý -> rút Tam Truyền & an Quý Nhân.',
      conclusion: 'Tam Truyền chỉ rõ tiến trình từ khởi phát tới kết thúc của sự việc đang hỏi.'
    },
    variants: ['Đại Lục Nhâm (chính tông)', 'Tiểu Lục Nhâm (Lục Nhâm bấm tay 6 cung)'],
    limitations: ['9 tông môn trích Tam Truyền có nhiều lệ ngoại lệ phức tạp trong cổ thư.']
  },
  {
    id: 'taiyi',
    name: 'Trung tâm Thái Ất',
    englishName: 'Tai Yi Shen Shu',
    category: 'Dịch Học & Tam Thức',
    shortDesc: 'Thái Ất Thần Số dự báo vận hội vĩ mô, chu kỳ lịch sử và cán cân Chủ - Khách theo Thái Ất Tích Niên.',
    origins: 'Một trong Tam Thức cổ nhất, xuất hiện từ thời Tây Hán (khảo cổ phát hiện bàn thức Thái Ất tại mộ Hán ở Phụ Dương và Vũ Uy), dùng trong Khâm Thiên Giám để quan sát khí hậu và vận nước.',
    references: [
      { title: 'Thái Ất Kim Kính Thức Kinh', author: 'Vương Hy Minh', period: 'Nhà Đường (713–741)', note: 'Kinh điển Thái Ất còn nguyên vẹn.' },
      { title: 'Thái Ất Cục (Tứ Khố Toàn Thư)', author: 'Học giả Thanh đình', period: 'Thế kỷ XVIII', note: 'Quy tắc tính Tích Niên và 16 cung.' }
    ],
    principles: [
      'Dùng Thái Ất Tích Niên (tổng số năm kể từ Thượng Nguyên Giáp Tý) chia 360 để tìm Kỷ và Cục (1..72).',
      'Xét tương quan Chủ Toán (nội lực ổn định) và Khách Toán (biến động ngoại lai).'
    ],
    formulas: [
      'Tích Niên (tính từ mốc Thái Ất Thượng Nguyên) mod 72 -> Cục Thái Ất.',
      'Cung Thái Ất cư = ((Cục - 1) / 3) mod 8 (tránh Trung Cung 5).'
    ],
    inputsRequired: ['Năm dương lịch cần khảo sát', 'Lĩnh vực vĩ mô (Khí hậu / Xu thế xã hội / Chiến lược dài hạn)'],
    procedure: [
      'Tính Thái Ất Tích Niên và Cục số trong vòng 72 Cục.',
      'Xác định vị trí sao Thái Ất, Văn Xương và Thủy Kích trên 16 cung.',
      'So sánh Chủ Toán và Khách Toán để đánh giá thế ổn định hay biến động.'
    ],
    workedExample: {
      title: 'Khảo sát chu kỳ năm 2026 (Bính Ngọ)',
      input: 'Năm 2026',
      calculation: 'Tính số Cục trong vòng 72, định cung Thái Ất và cặp Chủ/Khách Toán tương ứng.',
      conclusion: 'Phản ánh tương quan giữa yếu tố bảo tồn nền tảng (Chủ) và xu hướng đổi mới (Khách).'
    },
    variants: ['Niên gia Thái Ất (Vĩ mô năm)', 'Nguyệt gia / Nhật gia / Thời gia Thái Ất'],
    limitations: ['Vốn thiết kế cho thiên văn lịch pháp và quốc sự vĩ mô; không phù hợp dự đoán chi tiết cá nhân nhỏ lẻ.']
  },
  {
    id: 'physiognomy',
    name: 'Trung tâm Nhân tướng học',
    englishName: 'Mian Xiang & Physiognomy',
    category: 'Tướng Pháp & Giải Mộng',
    shortDesc: 'Phân tích Tam Đình, Ngũ Quan và Thập Nhị Cung Diện Tướng kết hợp đối chiếu tướng pháp phương Tây.',
    origins: 'Phương Đông hình thành từ thời Xuân Thu – Hán, hệ thống hóa qua Ma Y Thần Tướng (Tống) và Liễu Trang Tướng Pháp (Minh); Phương Tây khởi nguồn từ truyền thống Hy Lạp cổ đại và Johann Caspar Lavater (thế kỷ XVIII).',
    references: [
      { title: 'Ma Y Thần Tướng (麻衣神相)', author: 'Tương truyền Ma Y Đạo Giả', period: 'Tống – Minh', note: 'Kinh điển Tam Đình, Ngũ Quan, 12 Cung.' },
      { title: 'Liễu Trang Tướng Pháp', author: 'Viên Liễu Trang', period: 'Nhà Minh', note: 'Phân tích thần thái và khí sắc.' }
    ],
    principles: [
      'Thần khí và ánh mắt (tâm tướng) quan trọng hơn hình thể tĩnh.',
      'Tam Đình (Thượng - Trung - Hạ) đại diện cho Tiền vận, Trung vận và Hậu vận.'
    ],
    formulas: [
      'Cân đối Tam Đình = Tỷ lệ chiều cao Trán : Mũi-Má : Nhân trung-Cằm (chuẩn cân bằng ~ 1:1:1).',
      'Tổng hợp điểm cân bằng Ngũ Quan (Nhĩ, My, Nhãn, Tỵ, Khẩu).'
    ],
    inputsRequired: ['Đặc điểm Tam Đình (Thượng/Trung/Hạ)', 'Hình thái Ngũ Quan & Thần sắc', 'Lưu ý tự quan sát'],
    procedure: [
      'Đánh giá tỷ lệ Tam Đình để xác định giai đoạn thuận lợi tự nhiên.',
      'Quan sát độ sáng, cân xứng của Ngũ Quan (Tai, Mày, Mắt, Mũi, Miệng).',
      'Liên kết với Thập Nhị Cung (Mệnh, Tài Bạch, Quan Lộc, Điền Trạch...) để tự rèn luyện khí chất.'
    ],
    workedExample: {
      title: 'Hồ sơ tự quan sát: Tam Đình cân đối, Ấn Đường rộng sáng, Mắt có thần',
      input: 'Thượng: Rộng | Trung: Đầy đặn | Hạ: Vuông vững | Mắt: Định thần',
      calculation: 'Tam Đình hài hòa + Mệnh Cung (Ấn Đường) quang nhuận -> chỉ số cân bằng cao.',
      conclusion: 'Thiên hướng tư duy mạch lạc, trung vận vững vàng và khả năng giữ bình tĩnh trước áp lực.'
    },
    variants: ['Ma Y Thần Tướng', 'Tướng Pháp Á Đông hiện đại', 'Western Physiognomy (Lavater)'],
    limitations: ['Tuyệt đối không dùng tướng mạo để phán xét đạo đức hay phân biệt đối xử; chỉ mang tính chiêm nghiệm hình thái và khí sắc sức khỏe.']
  },
  {
    id: 'palmistry',
    name: 'Trung tâm Chỉ tay',
    englishName: 'Chiromancy / Palmistry',
    category: 'Tướng Pháp & Giải Mộng',
    shortDesc: 'Bản đồ Thủ Tướng tương tác: 4 Hình dạng bàn tay nguyên tố, 4 Đường chỉ chính và 7 Gò hành tinh.',
    origins: 'Ghi nhận sớm tại Ấn Độ cổ (Samudrika Shastra), Trung Hoa (Thủ Tướng học) và Hy Lạp cổ đại (gắn các gò bàn tay với 7 hành tinh chiêm tinh: Kim, Mộc, Thổ, Thái Dương, Thủy, Thái Âm, Hỏa).',
    references: [
      { title: 'Samudrika Shastra', author: 'Truyền thống Vệ Đà', period: 'Ấn Độ cổ đại', note: 'Hệ thống dấu hiệu lòng bàn tay.' },
      { title: 'Cheiro’s Language of the Hand', author: 'Cheiro', period: '1897', note: 'Phổ cập chỉ tay phương Tây hiện đại.' }
    ],
    principles: [
      'Bàn tay không thuận phản ánh tiềm năng bẩm sinh; bàn tay thuận phản ánh hiện trạng và lựa chọn thực tế.',
      '4 hình tay: Thổ (lòng vuông, ngón ngắn), Khí (lòng vuông, ngón dài), Hỏa (lòng dài, ngón ngắn), Thủy (lòng dài, ngón dài).'
    ],
    formulas: [
      'Phân loại Nguyên tố bàn tay = Tỷ lệ [Chiều dài lòng bàn tay] vs [Chiều dài ngón giữa].',
      'Tổng hợp cường độ 7 Gò + độ liền mạch của Sinh Đạo, Trí Đạo, Tâm Đạo, Vận Mệnh.'
    ],
    inputsRequired: ['Hình dáng bàn tay', 'Đặc điểm 4 đường chỉ chính', 'Gò nổi trội nhất'],
    procedure: [
      'Xác định nhóm nguyên tố bàn tay (Thổ/Khí/Hỏa/Thủy).',
      'Quan sát độ sâu, liền mạch và nhánh rẽ của Sinh Đạo, Trí Đạo, Tâm Đạo.',
      'Đối chiếu gò hành tinh nổi bật để nhận diện thiên hướng năng lực.'
    ],
    workedExample: {
      title: 'Bàn tay Khí, Trí Đạo dài rõ, Gò Mộc Tinh đầy',
      input: 'Hình tay: Khí | Trí Đạo: Dài hướng Thái Âm | Gò nổi: Mộc Tinh',
      calculation: 'Khí + Trí Đạo hướng Nguyệt + Mộc Tinh -> tư duy phân tích kết hợp sáng tạo và khát vọng dẫn dắt.',
      conclusion: 'Phù hợp lĩnh vực nghiên cứu, chiến lược, giáo dục hoặc sáng tạo nội dung.'
    },
    variants: ['Western Chiromancy (7 gò hành tinh)', 'Indian Hast Samudrika', 'Chinese Thủ Tướng (Bát Quái lòng bàn tay)'],
    limitations: ['Đường chỉ tay thay đổi theo thời gian và thói quen lao động; không xem là định mệnh bất biến.']
  },
  {
    id: 'dreams',
    name: 'Trung tâm Giải mộng',
    englishName: 'Oneirocritica & Dream Synthesis',
    category: 'Tướng Pháp & Giải Mộng',
    shortDesc: 'Giải mã giấc mơ đối chiếu 2 hệ: Artemidorus (Hy-La thế kỷ II), Chu Công Giải Mộng và Tâm lý học biểu tượng.',
    origins: 'Tác phẩm Oneirocritica của Artemidorus xứ Daldis (thế kỷ II SCN) là bộ giải mộng hoàn chỉnh nhất cổ đại Địa Trung Hải; tại Á Đông lưu truyền Chu Công Giải Mộng gắn với văn hóa Chu-Hán.',
    references: [
      { title: 'Oneirocritica (The Interpretation of Dreams)', author: 'Artemidorus of Daldis', period: 'Thế kỷ II SCN', note: 'Nhấn mạnh hoàn cảnh sống của người mơ.' },
      { title: 'Chu Công Giải Mộng (周公解夢)', author: 'Tổng hợp dân gian Á Đông', period: 'Tống – Minh', note: 'Từ điển biểu tượng điềm mộng.' }
    ],
    principles: [
      'Cùng một biểu tượng (ví dụ Nước, Rắn, Bay) mang ý nghĩa khác nhau tùy cảm xúc trong mơ và bối cảnh thực tế của người mơ.',
      'Cần phân biệt giấc mơ sinh lý (lo âu ban ngày) với giấc mơ biểu tượng.'
    ],
    formulas: [
      'Chỉ số Phân tích Giấc Mơ = [Biểu tượng chính] x [Cảm xúc chủ đạo] x [Bối cảnh đời thực].'
    ],
    inputsRequired: ['Mô tả giấc mơ', 'Cảm xúc khi mơ (Bình tĩnh / Lo âu / Vui / Sợ)', 'Từ khóa biểu tượng'],
    procedure: [
      'Trích xuất các biểu tượng cốt lõi trong giấc mơ.',
      'Đối chiếu song song góc nhìn Artemidorus (ngữ cảnh) và Chu Công (điềm tượng).',
      'Liên hệ với tâm lý hiện tại (có thể mở rộng bằng AI Luận giải).'
    ],
    workedExample: {
      title: 'Mơ thấy nước sông dâng trong lành, tâm trạng bình tĩnh',
      input: 'Biểu tượng: Nước | Cảm xúc: Bình tĩnh',
      calculation: 'Khớp mục "Nước" với cực tính dương (trong, bình tĩnh).',
      conclusion: 'Phản ánh dòng cảm xúc ổn định và thuận lợi về nguồn lực sắp tới.'
    },
    variants: ['Oneirocritica (Cổ điển Hy-La)', 'Chu Công Giải Mộng', 'Jungian Archetypal Dreamwork'],
    limitations: ['Giấc mơ chịu ảnh hưởng trực tiếp từ ký ức ngắn hạn và giấc ngủ REM; không nên suy diễn cực đoan gây hoang mang.']
  },
  {
    id: 'cartomancy',
    name: 'Trung tâm Bói bài Tây & Bói Kiều',
    englishName: 'Cartomancy & Boi Kieu',
    category: 'Bài Tiên Tri & Biểu Tượng',
    shortDesc: 'Kết hợp bộ Bài Tây 52 lá (4 chất Cơ-Rô-Chuồn-Bích) và phép Bói Kiều thuần Việt từ Truyện Kiều của Nguyễn Du.',
    origins: 'Bài Tây 52 lá phát triển tại châu Âu thế kỷ XV (ảnh hưởng từ Mamluk Ai Cập) và dùng bói toán rộng rãi từ thế kỷ XVIII; Bói Kiều là sáng tạo văn hóa độc đáo của người Việt dựa trên 3.254 câu lục bát Truyện Kiều của đại thi hào Nguyễn Du (1765–1820).',
    references: [
      { title: 'Đoạn Trường Tân Thanh (Truyện Kiều)', author: 'Nguyễn Du', period: 'Đầu thế kỷ XIX', note: '3.254 câu lục bát phản chiếu nhân tình thế thái.' },
      { title: 'Cartomancy with Standard Playing Cards', author: 'Truyền thống châu Âu', period: 'Thế kỷ XVIII–XX', note: '4 chất tương ứng 4 nguyên tố.' }
    ],
    principles: [
      'Bài Tây: Cơ (Tình cảm/Thủy), Rô (Tài chính/Thổ), Chuồn (Công việc/Hỏa), Bích (Thử thách/Khí).',
      'Bói Kiều: Khấn vái trang trọng, mở ngẫu nhiên 4 câu thơ liên tiếp để soi chiếu tình huống cá nhân.'
    ],
    formulas: [
      'Bài Tây 3 lá = Tổng hợp Chất trội + Giá trị số (Át..10) hoặc Lá Hoàng Gia (J, Q, K).',
      'Bói Kiều = Chọn đoạn 4 câu lục bát theo trạng thái tâm tĩnh.'
    ],
    inputsRequired: ['Chọn phương thức: Bài Tây 52 lá hoặc Bói Kiều', 'Câu hỏi đang băn khoăn'],
    procedure: [
      'Với Bài Tây: Rút 3 lá đại diện Tình huống - Trở lực/Hỗ trợ - Hướng ra.',
      'Với Bói Kiều: Định tâm chọn một đoạn thơ từ Truyện Kiều và đọc nghĩa ẩn dụ theo câu hỏi.'
    ],
    workedExample: {
      title: 'Bói Kiều về hướng đi sự nghiệp',
      input: 'Khổ thơ: "Thiện căn ở tại lòng ta / Chữ tâm kia mới bằng ba chữ tài..."',
      calculation: 'Cực tính: Cát | Chủ đề: Đạo đức & Gốc rễ thành công.',
      conclusion: 'Khuyên lấy chữ Tâm và sự bền vững đạo đức làm nền tảng trước khi phô diễn tài năng.'
    },
    variants: ['Bài Tây 52 lá', 'Bài Tây 32 lá (Piquet)', 'Bói Kiều đầu xuân / Bói Kiều theo việc'],
    limitations: ['Mang tính gợi mở chiêm nghiệm văn hóa và tâm lý; không thay thế phân tích thực tế.']
  },
  {
    id: 'ancient',
    name: 'Trung tâm Tiên tri cổ đại',
    englishName: 'Runes, Geomancy & Ifá Odù',
    category: 'Huyền Học Cổ Đại & Phương Tây',
    shortDesc: 'Tái hiện chuẩn xác 3 hệ thống cổ đại: 24 Rune Elder Futhark, 16 hình Địa Mộng Geomancy (Shield Chart) và 256 Ifá Odù Yoruba.',
    origins: 'Elder Futhark là bảng chữ cổ Bắc Âu (thế kỷ II–VIII, Tacitus ghi nhận tục gieo thẻ gỗ trong Germania); Geomancy (ʿIlm al-Raml) hệ thống hóa tại thế giới Ả Rập trước khi dịch sang tiếng Latin thế kỷ XII; Ifá là di sản văn hóa phi vật thể Yoruba (Tây Phi) gồm 16 Odù chính x 16 = 256 Odù.',
    references: [
      { title: 'Germania & Bài thơ Rune (Old Norse / Anglo-Saxon)', author: 'Tacitus / Truyền khẩu Bắc Âu', period: 'Thế kỷ I–XIII', note: 'Ghi chép gieo thẻ gỗ.' },
      { title: 'De Geomantia / ʿIlm al-Raml', author: 'Hugh of Santalla (dịch thế kỷ XII)', period: 'Trung đại', note: 'Phép tính Shield Chart 15 hình.' },
      { title: 'Corpus Odù Ifá', author: 'Truyền thống Babaláwo Yoruba', period: 'Tây Phi cổ – hiện đại', note: 'Hệ nhị phân 256 tổ hợp.' }
    ],
    principles: [
      'Elder Futhark chia 3 nhóm (Aettir) x 8 ký tự.',
      'Geomancy lấy 4 hàng điểm chẵn/lẻ (1 hoặc 2 chấm) tạo 4 Mothers -> tính XOR nhị phân ra Daughters, Nieces, Witnesses và Judge.',
      'Ifá kết hợp cặp 4 dấu (đơn I hoặc đôi II) bên phải + bên trái tạo thành 1 trong 256 Odù.'
    ],
    formulas: [
      'Geomancy XOR: (1+1=2 chẵn, 2+2=2 chẵn, 1+2=1 lẻ) -> đảm bảo Judge luôn có tổng chấm chẵn (kiểm chứng toán học!).',
      'Ifá Odù = 16 Odù Phải x 16 Odù Trái = 256 tổ hợp.'
    ],
    inputsRequired: ['Chọn hệ thống: Elder Futhark, Geomancy Shield Chart, hoặc Ifá Odù', 'Câu hỏi trọng tâm'],
    procedure: [
      'Runes: Rút 3 viên (Quá khứ Norn - Hiện tại - Tương lai) kèm xuôi/ngược.',
      'Geomancy: Sinh 4 hình Mothers ngẫu nhiên có kiểm soát -> thuật toán Shield Chart tự dựng đủ 15 vị trí tới Judge.',
      'Ifá: Gieo 2 nửa chuỗi Opele (4+4 bit) xác định cặp Odù trong 256 tổ hợp.'
    ],
    workedExample: {
      title: 'Geomancy Shield Chart với Judge là Fortuna Major',
      input: '4 Mothers ngẫu nhiên -> 4 Daughters -> 4 Nieces -> 2 Witnesses -> Judge',
      calculation: 'Phép cộng modulo 2 theo từng hàng đảm bảo tính đối xứng toán học của Judge.',
      conclusion: 'Fortuna Major ở vị trí Judge biểu thị thành tựu vững vàng từ nội lực.'
    },
    variants: ['Elder Futhark (24)', 'Younger Futhark (16)', 'Arabic Ilm al-Raml', 'Yoruba Ikin / Opele'],
    limitations: ['Cần tôn trọng bối cảnh văn hóa bản địa (đặc biệt với truyền thống tôn giáo Ifá).']
  },
  {
    id: 'western_esoteric',
    name: 'Trung tâm Huyền học phương Tây',
    englishName: 'Kabbalah, Hermeticism & Alchemy',
    category: 'Huyền Học Cổ Đại & Phương Tây',
    shortDesc: 'Khám phá Cây Sự Sống 10 Sephirot & 22 Đường dẫn (Sefer Yetzirah), 7 Nguyên lý Hermetic và 4 giai đoạn Giả kim Magnum Opus.',
    origins: 'Hợp lưu từ Corpus Hermeticum (thế kỷ I–III tại Alexandria, quy cho Hermes Trismegistus), Sefer Yetzirah (thế kỷ II–VI, văn bản nền tảng Kabbalah), Ngọc Bích Biểu (Tabula Smaragdina) và hệ thống tổng hợp của Golden Dawn (thế kỷ XIX).',
    references: [
      { title: 'Sefer Yetzirah (Sách Sáng Tạo)', author: 'Vô danh (Do Thái huyền bí)', period: 'Thế kỷ II–VI', note: '32 con đường trí tuệ: 10 Sephirot + 22 chữ cái.' },
      { title: 'Corpus Hermeticum & Tabula Smaragdina', author: 'Truyền thống Hermetic', period: 'Thế kỷ I–VIII', note: '"As above, so below".' }
    ],
    principles: [
      '10 Sephirot phân bố trên 3 Trụ: Nghiêm khắc (Trái), Từ bi (Phải), Trung đạo (Giữa).',
      'Magnum Opus giả kim: Nigredo -> Albedo -> Citrinitas -> Rubedo là hành trình thanh lọc tâm thức.'
    ],
    formulas: [
      'Cây Sự Sống: 10 Sephirot + 22 Đường dẫn chữ cái Do Thái = 32 Con đường Trí tuệ.',
      'Tương ứng Tarot: 22 Đường dẫn <-> 22 lá Ẩn Chính.'
    ],
    inputsRequired: ['Chọn Sephirah trên Cây Sự Sống tương tác', 'Hoặc chọn Nguyên lý Hermetic / Giai đoạn Giả kim để chiêm nghiệm'],
    procedure: [
      'Nhấp vào một Sephirah trên sơ đồ Cây Sự Sống để xem nguyên lý, trụ cột và bài học thực hành.',
      'Đối chiếu câu hỏi hiện tại với 4 giai đoạn Magnum Opus để biết mình đang ở bước phân rã hay kết tinh.'
    ],
    workedExample: {
      title: 'Chiêm nghiệm Sephirah Tiferet (Trung tâm - Trái tim)',
      input: 'Sephirah #6 Tiferet | Trụ Trung Đạo',
      calculation: 'Giao điểm kết nối giữa Gevurah (Kỷ luật) và Chesed (Từ bi).',
      conclusion: 'Nhắc nhở cân bằng giữa lý trí kỷ luật và lòng nhân ái trong quyết định.'
    },
    variants: ['Jewish Kabbalah (Zohar / Lurianic)', 'Christian Cabala', 'Hermetic Qabalah', 'Spiritual Alchemy'],
    limitations: ['Đây là hệ thống triết học – tâm linh chiêm nghiệm sâu sắc, không phải công cụ bói toán sự kiện vụn vặt.']
  },
  {
    id: 'civilizations',
    name: 'Trung tâm Huyền học các nền văn minh',
    englishName: 'Comparative Ancient Cosmologies',
    category: 'Huyền Học Cổ Đại & Phương Tây',
    shortDesc: 'So sánh vũ trụ quan & lịch pháp cổ đại: Lưỡng Hà Babylon, Ai Cập Decans, Maya Tzolkin, Tây Tạng Jung-Tse, Ấn Độ & Á Đông.',
    origins: 'Tổng hợp khảo cổ – sử liệu học so sánh giữa các nền văn minh lớn về cách con người đo lường chu kỳ thời gian và biểu tượng hóa vũ trụ.',
    references: [
      { title: 'MUL.APIN & Enuma Anu Enlil', author: 'Lưỡng Hà cổ đại', period: '~1000 TCN', note: 'Thiên văn – điềm báo Babylon.' },
      { title: 'Tibetan Elemental Astrology (Jung-Tse)', author: 'Truyền thống Bon & Phật giáo Mật tông', period: 'Thế kỷ XI–XVII', note: 'Ngũ hành, 12 con giáp và 9 Mewa.' }
    ],
    principles: [
      'Mỗi nền văn minh đều xây dựng bản đồ nối Macrocosm (Vũ trụ) và Microcosm (Con người) theo hệ sinh thái địa phương.',
      'Chu kỳ phổ quát: 12 cung/con giáp (Mộc tinh 11.86 năm), 27–28 Tú/Nakshatra (chu kỳ Mặt Trăng ~27.3 ngày).'
    ],
    formulas: [
      'Tây Tạng Jung-Tse: Năm sinh -> Nguyên tố (Mộc, Hỏa, Thổ, Kim, Thủy) + Con Giáp + Mewa (1..9).',
      'Đối chiếu song song Lịch Can Chi Á Đông <-> Tzolkin 260 ngày <-> Jyotish Sidereal.'
    ],
    inputsRequired: ['Ngày tháng năm sinh để đối chiếu cùng lúc qua nhiều nền văn minh'],
    procedure: [
      'Nhập một ngày bất kỳ (hoặc ngày sinh).',
      'Hệ thống tính toán đồng thời chữ ký thời gian qua 5 nền văn minh cổ đại để so sánh.'
    ],
    workedExample: {
      title: 'Đối chiếu ngày 01/01/2000',
      input: '2000-01-01',
      calculation: 'Á Đông: Kỷ Mão (trước Lập Xuân) | Tây phương: Ma Kết | Maya: Kin tương ứng | Tây Tạng: Thổ Thỏ.',
      conclusion: 'Cho thấy cùng một khoảnh khắc nhưng mỗi nền văn hóa đọc bằng một lăng kính biểu tượng riêng.'
    },
    variants: ['Lưỡng Hà Babylon', 'Ai Cập Decans', 'Maya Mesoamerica', 'Tây Tạng Jung-Tse', 'Vệ Đà & Á Đông'],
    limitations: ['Cần cẩn trọng không đồng nhất khiên cưỡng các khái niệm vốn thuộc bối cảnh lịch sử khác nhau.']
  }
];

export const SCHOLARLY_ARTICLES: ScholarlyArticle[] = [
  {
    id: 'art-yarrow-vs-coin',
    title: 'So sánh phân phối xác suất giữa Cỏ Thi Đại Diễn và Gieo 3 Đồng Xu trong Kinh Dịch',
    traditionId: 'iching',
    category: 'Dịch Học & Toán Học',
    date: '2026-11-10',
    readTime: '5 phút đọc',
    summary: 'Tại sao phép 50 cọng cỏ thi trong Hệ Từ Thượng không cho xác suất đều 1/8 như tung đồng xu, và điều này ảnh hưởng thế nào đến tỷ lệ Hào Động?',
    content: [
      'Trong phép gieo 3 đồng xu hiện đại, xác suất ra Lão Âm (6) và Lão Dương (9) đều là 1/8 (12.5%), tổng cộng 25% khả năng một hào trở thành hào động. Hai hào tĩnh (7 và 8) đều có xác suất 3/8 (37.5%).',
      'Ngược lại, phép Đại Diễn 50 cọng cỏ thi (lấy 49 cọng chia làm 3 biến) tạo ra phân phối bất đối xứng kinh điển: Lão Âm (6) chỉ chiếm 1/16 (6.25%), Lão Dương (9) chiếm 3/16 (18.75%), Thiếu Dương (7) chiếm 5/16 (31.25%), và Thiếu Âm (8) chiếm 7/16 (43.75%).',
      'Trong Huyền Tàng AI, Trung tâm Kinh Dịch mô phỏng chính xác cả hai thuật toán cổ điển này thay vì dùng hàm ngẫu nhiên đồng nhất giả lập.'
    ],
    sources: ['Chu Dịch — Hệ Từ Thượng', 'Chu Hy — Chu Dịch Bản Nghĩa']
  },
  {
    id: 'art-san-shi',
    title: 'Tam Thức (Thái Ất, Kỳ Môn, Lục Nhâm): Ba tầng quy mô Vĩ mô — Chiến thuật — Vi mô',
    traditionId: 'qimen',
    category: 'Tam Thức Cổ Học',
    date: '2026-11-14',
    readTime: '6 phút đọc',
    summary: 'Phân biệt rạch ròi phạm vi ứng dụng của ba bộ môn cao cấp nhất trong Khâm Thiên Giám cổ đại: Thiên thời (Thái Ất), Địa lợi (Kỳ Môn) và Nhân hòa (Lục Nhâm).',
    content: [
      'Cổ nhân Trung Hoa chia Tam Thức theo ba tầng không gian và thời gian rõ rệt: Thái Ất Thần Số tính theo Tích Niên và 72 Cục để quan sát khí vận vĩ mô, quốc gia và thiên tai.',
      'Kỳ Môn Độn Giáp sử dụng 9 Cung, Bát Môn, Cửu Tinh và Tam Kỳ Lục Nghi để chọn thời khắc và phương hướng hành động chiến lược.',
      'Đại Lục Nhâm xoay Nguyệt Tướng gia Giờ Chiếu để lập Tứ Khóa và chiết xuất Tam Truyền (Sơ - Trung - Mạt), đi sâu vào tâm lý và chi tiết nhân sự hàng ngày.'
    ],
    sources: ['Thái Ất Kim Kính Thức Kinh', 'Ngự Định Kỳ Môn Bảo Giám', 'Đại Lục Nhâm Đại Toàn']
  },
  {
    id: 'art-tarot-kabbalah',
    title: 'Từ trò chơi Tarocchi thế kỷ XV đến Cây Sự Sống Kabbalah của Golden Dawn',
    traditionId: 'tarot',
    category: 'Huyền Học Phương Tây',
    date: '2026-11-17',
    readTime: '5 phút đọc',
    summary: 'Lịch sử xác thực sự chuyển mình của Tarot từ bộ bài quý tộc Visconti-Sforza ở Milan thành bản đồ biểu tượng Hermetic trong Rider-Waite-Smith.',
    content: [
      'Các sử liệu hiện tồn khẳng định bộ bài Visconti-Sforza giữa thế kỷ XV tại Bắc Ý ban đầu được chế tác để chơi trò trionfi (tarocchi), chưa mang hệ thống bói toán Kabbalah.',
      'Phải đến cuối thế kỷ XVIII–XIX, các học giả và hội kín phương Tây như Eliphas Levi và Hermetic Order of the Golden Dawn mới đối chiếu 22 lá Ẩn Chính với 22 chữ cái Do Thái trong Sefer Yetzirah.',
      'Đến năm 1909, A.E. Waite và họa sĩ Pamela Colman Smith xuất bản bộ Rider-Waite-Smith, đưa biểu tượng chiêm tinh và nguyên tố vào cả 56 lá Ẩn Phụ.'
    ],
    sources: ['A.E. Waite — The Pictorial Key to the Tarot', 'Sefer Yetzirah']
  }
];

export const INITIAL_MODULE_PROGRESS: ModuleProgressItem[] = ESOTERIC_TRADITIONS.map((t) => ({
  moduleId: t.id,
  moduleName: t.name,
  researchStatus: 'Hoàn tất',
  codeStatus: 'Hoạt động thực tế',
  completionPct: 100,
  knownGaps:
    t.id === 'astrology'
      ? 'Mặt Trời/Mặt Trăng/Tzolkin/Lịch Tây Tạng tính thực; Cung Mọc (Ascendant) cần bảng Ephemeris đầy đủ theo vĩ độ.'
      : t.id === 'ziwei'
        ? 'An đủ 12 cung, Cục, Tử Vi & 14 Chính Tinh chuẩn xác; các sao phụ lưu niên có thể mở rộng thêm.'
        : 'Đầy đủ thuật toán lõi, hướng dẫn, lịch sử và tài liệu tham khảo.',
  updatedAt: new Date().toISOString()
}));
