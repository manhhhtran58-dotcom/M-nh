export interface RuneInfo {
  id: number;
  symbol: string;
  name: string;
  phoneme: string;
  aett: 'Freyr' | 'Hagal' | 'Tyr';
  meaning: string;
  upright: string;
  reversed: string;
}

export const ELDER_FUTHARK: RuneInfo[] = [
  { id: 1, symbol: 'ᚠ', name: 'Fehu', phoneme: 'F', aett: 'Freyr', meaning: 'Gia súc, tài sản lưu động', upright: 'Tài lộc sinh sôi, khởi phát sung túc', reversed: 'Thất thoát tài nguyên, trì trệ vật chất' },
  { id: 2, symbol: 'ᚢ', name: 'Uruz', phoneme: 'U', aett: 'Freyr', meaning: 'Bò rừng nguyên thủy', upright: 'Sinh lực dồi dào, sức khỏe và bản lĩnh', reversed: 'Suy nhược, thiếu kiểm soát xung lực' },
  { id: 3, symbol: 'ᚦ', name: 'Thurisaz', phoneme: 'Th', aett: 'Freyr', meaning: 'Cái gai, người khổng lồ', upright: 'Phòng vệ chủ động, bước ngoặt tỉnh táo', reversed: 'Nóng vội tự gây tổn thương, bướng bỉnh' },
  { id: 4, symbol: 'ᚨ', name: 'Ansuz', phoneme: 'A', aett: 'Freyr', meaning: 'Khẩu khí thần linh', upright: 'Trí tuệ, truyền đạt sáng suốt, tin lành', reversed: 'Hiểu lầm ngôn từ, thiếu lắng nghe' },
  { id: 5, symbol: 'ᚱ', name: 'Raidho', phoneme: 'R', aett: 'Freyr', meaning: 'Cỗ xe, hành trình', upright: 'Dịch chuyển đúng nhịp, hành trình thuận lợi', reversed: 'Trễ hẹn, lệch hướng hoặc kẹt lịch trình' },
  { id: 6, symbol: 'ᚲ', name: 'Kenaz', phoneme: 'K', aett: 'Freyr', meaning: 'Ngọn đuốc', upright: 'Khai sáng tri thức, cảm hứng sáng tạo', reversed: 'Tắt lửa nhiệt huyết, mờ mịt phương hướng' },
  { id: 7, symbol: 'ᚷ', name: 'Gebo', phoneme: 'G', aett: 'Freyr', meaning: 'Món quà', upright: 'Trao đổi công bằng, hợp tác hài hòa', reversed: 'Trao đổi tương hỗ không đảo ngược (lưu ý điều kiện)' },
  { id: 8, symbol: 'ᚹ', name: 'Wunjo', phoneme: 'W', aett: 'Freyr', meaning: 'Niềm vui', upright: 'Hòa thuận, hài lòng và kết quả êm đẹp', reversed: 'Bất an ngầm, vui giả tạo hoặc chậm hòa hợp' },
  { id: 9, symbol: 'ᚺ', name: 'Hagalaz', phoneme: 'H', aett: 'Hagal', meaning: 'Mưa đá', upright: 'Biến cố thanh lọc ngoài ý muốn để tái lập trật tự', reversed: 'Biến cố bất khả kháng (cần bình tâm ứng phó)' },
  { id: 10, symbol: 'ᚾ', name: 'Nauthiz', phoneme: 'N', aett: 'Hagal', meaning: 'Nhu cầu thiết yếu', upright: 'Kỷ luật vượt thiếu thốn, nhận rõ điều cốt lõi', reversed: 'Áp lực tự tạo, cạn kiệt kiên nhẫn' },
  { id: 11, symbol: 'ᛁ', name: 'Isa', phoneme: 'I', aett: 'Hagal', meaning: 'Băng giá', upright: 'Tạm ngưng tĩnh tại để bảo toàn cấu trúc', reversed: 'Đóng băng kéo dài (khó đảo chiều ngay)' },
  { id: 12, symbol: 'ᛃ', name: 'Jera', phoneme: 'J', aett: 'Hagal', meaning: 'Mùa gặt', upright: 'Thành quả chín muồi theo đúng chu kỳ tự nhiên', reversed: 'Vụ mùa thuận quy luật (chỉ nhắc chờ đủ ngày)' },
  { id: 13, symbol: 'ᛇ', name: 'Eihwaz', phoneme: 'Ei', aett: 'Hagal', meaning: 'Cây thủy tùng', upright: 'Trục bền vững nối trời đất, vượt thử thách', reversed: 'Bền bỉ xuyên suốt (nhắc tránh dao động)' },
  { id: 14, symbol: 'ᛈ', name: 'Perthro', phoneme: 'P', aett: 'Hagal', meaning: 'Cốc gieo hạt định mệnh', upright: 'Bí ẩn dần hé lộ, cơ duyên bất ngờ', reversed: 'Che giấu sự thật, kỳ vọng thiếu thực tế' },
  { id: 15, symbol: 'ᛉ', name: 'Algiz', phoneme: 'Z', aett: 'Hagal', meaning: 'Sừng nai bảo hộ', upright: 'Che chở tâm linh, trực giác cảnh báo sớm', reversed: 'Lơ là phòng vệ, dễ tổn thương' },
  { id: 16, symbol: 'ᛊ', name: 'Sowilo', phoneme: 'S', aett: 'Hagal', meaning: 'Mặt trời', upright: 'Thắng lợi sáng rõ, sinh lực và tự tin', reversed: 'Ánh sáng nguyên vẹn (nhắc giữ khiêm tốn)' },
  { id: 17, symbol: 'ᛏ', name: 'Tiwaz', phoneme: 'T', aett: 'Tyr', meaning: 'Chiến thần công lý', upright: 'Chính nghĩa, danh dự và quyết tâm thắng lợi', reversed: 'Nóng nảy thiếu cân nhắc, lệch mục tiêu' },
  { id: 18, symbol: 'ᛒ', name: 'Berkano', phoneme: 'B', aett: 'Tyr', meaning: 'Cây bạch dương', upright: 'Sinh sôi, chữa lành và nuôi dưỡng mầm mới', reversed: 'Chậm phát triển, mâu thuẫn nội bộ' },
  { id: 19, symbol: 'ᛖ', name: 'Ehwaz', phoneme: 'E', aett: 'Tyr', meaning: 'Chiến mã', upright: 'Đồng hành tin cậy, tiến triển nhịp nhàng', reversed: 'Bất đồng bước tiến, muốn đổi hướng đột ngột' },
  { id: 20, symbol: 'ᛗ', name: 'Mannaz', phoneme: 'M', aett: 'Tyr', meaning: 'Con người', upright: 'Tự nhận thức, trí tuệ cộng đồng và hỗ trợ', reversed: 'Tự cô lập, thiên kiến cá nhân' },
  { id: 21, symbol: 'ᛚ', name: 'Laguz', phoneme: 'L', aett: 'Tyr', meaning: 'Dòng nước', upright: 'Thuận dòng trực giác, thích nghi mềm dẻo', reversed: 'Rối loạn cảm xúc, mất phương hướng' },
  { id: 22, symbol: 'ᛜ', name: 'Ingwaz', phoneme: 'Ng', aett: 'Tyr', meaning: 'Hạt giống tiềm năng', upright: 'Tích tụ nội lực trọn vẹn chuẩn bị khai hoa', reversed: 'Chu kỳ hoàn thiện nội tại' },
  { id: 23, symbol: 'ᛞ', name: 'Dagaz', phoneme: 'D', aett: 'Tyr', meaning: 'Bình minh', upright: 'Bước chuyển đột phá từ đêm sang ngày', reversed: 'Chuyển hóa tích cực (nhắc đón nhận đổi thay)' },
  { id: 24, symbol: 'ᛟ', name: 'Othala', phoneme: 'O', aett: 'Tyr', meaning: 'Di sản tổ tiên', upright: 'Nền tảng gia tộc, tài sản cố định, truyền thừa', reversed: 'Cố chấp khuôn cũ, tranh chấp di sản' },
];

export interface GeomanticFigure {
  name: string;
  viName: string;
  bits: [1 | 2, 1 | 2, 1 | 2, 1 | 2]; // Fire, Air, Water, Earth (1=single dot, 2=double dot)
  element: 'Hỏa' | 'Khí' | 'Thủy' | 'Thổ';
  planet: string;
  polarity: 'Cát' | 'Trung tính' | 'Bất lợi';
  meaning: string;
}

export const GEOMANTIC_FIGURES: GeomanticFigure[] = [
  { name: 'Via', viName: 'Con Đường', bits: [1, 1, 1, 1], element: 'Thủy', planet: 'Mặt Trăng', polarity: 'Trung tính', meaning: 'Biến chuyển liên tục, hành trình, mở lối mới.' },
  { name: 'Populus', viName: 'Đám Đông', bits: [2, 2, 2, 2], element: 'Thủy', planet: 'Mặt Trăng', polarity: 'Trung tính', meaning: 'Quần chúng, phản chiếu môi trường xung quanh.' },
  { name: 'Fortuna Major', viName: 'Đại Cát', bits: [2, 2, 1, 1], element: 'Thổ', planet: 'Mặt Trời', polarity: 'Cát', meaning: 'Thành tựu lớn bền vững từ nội lực và danh chính.' },
  { name: 'Fortuna Minor', viName: 'Tiểu Cát', bits: [1, 1, 2, 2], element: 'Hỏa', planet: 'Mặt Trời', polarity: 'Cát', meaning: 'May mắn nhanh chóng nhờ ngoại lực, nên chốt sớm.' },
  { name: 'Acquisitio', viName: 'Thu Nhận', bits: [2, 1, 2, 1], element: 'Khí', planet: 'Mộc Tinh', polarity: 'Cát', meaning: 'Thu hoạch tài lộc, tri thức và tăng trưởng.' },
  { name: 'Amissio', viName: 'Mất Mát', bits: [1, 2, 1, 2], element: 'Thổ', planet: 'Kim Tinh', polarity: 'Bất lợi', meaning: 'Tiêu hao nguồn lực; tốt cho việc buông bỏ gánh nặng.' },
  { name: 'Laetitia', viName: 'Hoan Hỷ', bits: [1, 2, 2, 2], element: 'Khí', planet: 'Mộc Tinh', polarity: 'Cát', meaning: 'Niềm vui đi lên, sáng tạo và tinh thần lạc quan.' },
  { name: 'Tristitia', viName: 'Trầm Tư', bits: [2, 2, 2, 1], element: 'Thổ', planet: 'Thổ Tinh', polarity: 'Bất lợi', meaning: 'Nặng nề, chậm rãi; hợp nghiên cứu sâu hoặc đặt nền móng.' },
  { name: 'Puella', viName: 'Thiếu Nữ', bits: [1, 2, 1, 1], element: 'Khí', planet: 'Kim Tinh', polarity: 'Cát', meaning: 'Hòa nhã, nghệ thuật, thu hút thiện cảm tự nhiên.' },
  { name: 'Puer', viName: 'Chiến Binh', bits: [1, 1, 2, 1], element: 'Hỏa', planet: 'Hỏa Tinh', polarity: 'Bất lợi', meaning: 'Xung lực mạnh, thẳng thắn nhưng dễ nóng nảy.' },
  { name: 'Albus', viName: 'Thuần Khiết', bits: [2, 2, 1, 2], element: 'Thủy', planet: 'Thủy Tinh', polarity: 'Cát', meaning: 'Sáng suốt, hòa bình, học thuật và minh bạch.' },
  { name: 'Rubeus', viName: 'Đam Mê', bits: [2, 1, 2, 2], element: 'Hỏa', planet: 'Hỏa Tinh', polarity: 'Bất lợi', meaning: 'Cường độ cao, phản quy tắc; cẩn trọng bốc đồng.' },
  { name: 'Conjunction', viName: 'Hội Tụ', bits: [2, 1, 1, 2], element: 'Khí', planet: 'Thủy Tinh', polarity: 'Trung tính', meaning: 'Kết nối hai luồng lực, ký kết và giao thoa.' },
  { name: 'Carcer', viName: 'Ngục Tù', bits: [1, 2, 2, 1], element: 'Thổ', planet: 'Thổ Tinh', polarity: 'Bất lợi', meaning: 'Bó buộc, giới hạn phạm vi hoặc bảo mật tuyệt đối.' },
  { name: 'Caput Draconis', viName: 'Đầu Rồng', bits: [2, 1, 1, 1], element: 'Thổ', planet: 'La Hầu', polarity: 'Cát', meaning: 'Cánh cửa mở vào, khởi đầu tích cực và nâng tầm.' },
  { name: 'Cauda Draconis', viName: 'Đuôi Rồng', bits: [1, 1, 1, 2], element: 'Hỏa', planet: 'Kế Đô', polarity: 'Bất lợi', meaning: 'Cửa thoát ra, khép lại chu kỳ cũ dứt khoát.' },
];

export interface PrincipalOdu {
  rank: number;
  name: string;
  bits: [1 | 2, 1 | 2, 1 | 2, 1 | 2]; // 1 = single line (I), 2 = double line (II)
  theme: string;
  counsel: string;
}

export const PRINCIPAL_ODU_16: PrincipalOdu[] = [
  { rank: 1, name: 'Eji Ogbe', bits: [1, 1, 1, 1], theme: 'Ánh sáng nguyên thủy & Thủ lĩnh', counsel: 'Giữ tâm ngay thẳng, con đường rộng mở nhưng tránh kiêu mạn.' },
  { rank: 2, name: 'Oyeku Meji', bits: [2, 2, 2, 2], theme: 'Bóng đêm, Tổ tiên & Chuyển hóa', counsel: 'Chú ý chu kỳ kết thúc, tôn trọng kinh nghiệm tiền nhân.' },
  { rank: 3, name: 'Iwori Meji', bits: [2, 1, 1, 2], theme: 'Thấu thị & Suy xét nội tâm', counsel: 'Nhìn sâu bản chất trước khi đánh giá bề ngoài.' },
  { rank: 4, name: 'Odi Meji', bits: [1, 2, 2, 1], theme: 'Phong tỏa & Tái sinh', counsel: 'Bảo vệ ranh giới cá nhân, chờ thời điểm phá kén.' },
  { rank: 5, name: 'Irosun Meji', bits: [1, 1, 2, 2], theme: 'Dòng máu & Ký ức gia tộc', counsel: 'Giữ gìn sức khỏe và hòa khí gia đình.' },
  { rank: 6, name: 'Owonrin Meji', bits: [2, 2, 1, 1], theme: 'Đảo chiều bất ngờ', counsel: 'Linh hoạt thích nghi trước biến động đột ngột.' },
  { rank: 7, name: 'Obara Meji', bits: [1, 2, 2, 2], theme: 'Ngôn từ & Sự sung túc ẩn giấu', counsel: 'Nói thật và kiên trì, quả ngọt đến ở chặng sau.' },
  { rank: 8, name: 'Okanran Meji', bits: [2, 2, 2, 1], theme: 'Cảnh báo xung đột', counsel: 'Kiềm chế nóng giận để không đánh mất thành quả.' },
  { rank: 9, name: 'Ogunda Meji', bits: [1, 1, 1, 2], theme: 'Sắt thép & Khai phá đường mới', counsel: 'Hành động dứt khoát nhưng đừng dùng sức mạnh mù quáng.' },
  { rank: 10, name: 'Osa Meji', bits: [2, 1, 1, 1], theme: 'Cơn gió & Trực giác', counsel: 'Tin vào linh cảm cảnh báo và giữ bí mật kế hoạch.' },
  { rank: 11, name: 'Ika Meji', bits: [2, 1, 2, 2], theme: 'Thử thách nhân tâm', counsel: 'Thận trọng trước lời hứa ngọt ngào, giữ kỷ luật.' },
  { rank: 12, name: 'Oturupon Meji', bits: [2, 2, 1, 2], theme: 'Đất mẹ & Chữa lành', counsel: 'Ưu tiên phục hồi thể lực và xây nền tảng bền.' },
  { rank: 13, name: 'Otura Meji', bits: [1, 2, 1, 1], theme: 'Bình an & Trí tuệ trời cao', counsel: 'Lấy hòa bình và tri thức làm kim chỉ nam.' },
  { rank: 14, name: 'Irete Meji', bits: [1, 1, 2, 1], theme: 'Kiên định & Chiến thắng', counsel: 'Giữ vững mục tiêu dài hạn dù gặp cản trở nhỏ.' },
  { rank: 15, name: 'Ose Meji', bits: [1, 2, 1, 2], theme: 'Dòng chảy & Chiến thắng ngọt ngào', counsel: 'Chiến thắng bằng sự khéo léo và lòng kiên nhẫn.' },
  { rank: 16, name: 'Ofun Meji', bits: [2, 1, 2, 1], theme: 'Thanh sạch & Ân phúc cuối chu kỳ', counsel: 'Giữ lòng biết ơn, rộng lượng và tôn trọng chuẩn mực.' },
];

export const SEPHIROT_TREE = [
  { id: 1, name: 'Keter', meaning: 'Vương miện (Ý chí tối cao)', x: 160, y: 36, color: '#f8fafc', pillar: 'Trung Đạo' },
  { id: 2, name: 'Chokhmah', meaning: 'Trí tuệ khởi phát', x: 255, y: 88, color: '#94a3b8', pillar: 'Từ Bi' },
  { id: 3, name: 'Binah', meaning: 'Thấu hiểu cấu trúc', x: 65, y: 88, color: '#475569', pillar: 'Nghiêm Khắc' },
  { id: 4, name: 'Chesed', meaning: 'Lòng nhân ái mở rộng', x: 255, y: 168, color: '#38bdf8', pillar: 'Từ Bi' },
  { id: 5, name: 'Gevurah', meaning: 'Kỷ luật & Giới hạn', x: 65, y: 168, color: '#f43f5e', pillar: 'Nghiêm Khắc' },
  { id: 6, name: 'Tiferet', meaning: 'Vẻ đẹp hài hòa (Trái tim)', x: 160, y: 215, color: '#eab308', pillar: 'Trung Đạo' },
  { id: 7, name: 'Netzach', meaning: 'Bền bỉ & Cảm hứng', x: 255, y: 270, color: '#34d399', pillar: 'Từ Bi' },
  { id: 8, name: 'Hod', meaning: 'Trí năng & Ngôn ngữ', x: 65, y: 270, color: '#fb923c', pillar: 'Nghiêm Khắc' },
  { id: 9, name: 'Yesod', meaning: 'Nền tảng tiềm thức', x: 160, y: 325, color: '#a78bfa', pillar: 'Trung Đạo' },
  { id: 10, name: 'Malkuth', meaning: 'Vương quốc vật chất', x: 160, y: 392, color: '#d4af37', pillar: 'Trung Đạo' },
];

export const HERMETIC_PRINCIPLES = [
  { num: 1, name: 'Nguyên lý Tâm thức (Mentalism)', quote: 'Tất cả là Tâm; vũ trụ là tinh thần.' },
  { num: 2, name: 'Nguyên lý Tương ứng (Correspondence)', quote: 'Trên sao dưới vậy; dưới sao trên vậy (Tabula Smaragdina).' },
  { num: 3, name: 'Nguyên lý Rung động (Vibration)', quote: 'Không có gì đứng yên; mọi sự đều chuyển động và rung động.' },
  { num: 4, name: 'Nguyên lý Lưỡng cực (Polarity)', quote: 'Mọi sự đều có hai mặt đối cực nhưng cùng một bản chất, chỉ khác độ.' },
  { num: 5, name: 'Nguyên lý Nhịp điệu (Rhythm)', quote: 'Mọi sự đều trôi vào và trôi ra như thủy triều và con lắc.' },
  { num: 6, name: 'Nguyên lý Nhân Quả (Cause & Effect)', quote: 'Mọi nguyên nhân đều có hệ quả; không có ngẫu nhiên thuần túy.' },
  { num: 7, name: 'Nguyên lý Giới tính / Tạo sinh (Gender)', quote: 'Nguyên lý chủ động và tiếp nhận hiện diện trên mọi bình diện sáng tạo.' },
];

export const MAGNUM_OPUS_STAGES = [
  { stage: 'Nigredo (Hắc Hóa)', element: 'Thổ / Chì', color: '#334155', desc: 'Phân rã cái cũ, đối diện bóng tối nội tâm (Shadow) và buông bỏ ngụy tạo.' },
  { stage: 'Albedo (Bạch Hóa)', element: 'Thủy / Bạc', color: '#e2e8f0', desc: 'Thanh lọc nhận thức, gột rửa tạp niệm để đạt độ trong sáng.' },
  { stage: 'Citrinitas (Hoàng Hóa)', element: 'Khí / Vàng non', color: '#facc15', desc: 'Ánh sáng trí tuệ bình minh chuyển hóa tri thức thành tuệ giác sống.' },
  { stage: 'Rubedo (Hồng Hóa)', element: 'Hỏa / Hòn đá Triết gia', color: '#ef4444', desc: 'Hợp nhất toàn vẹn giữa tinh thần và hành động thực tiễn trong đời sống.' },
];

export const DREAM_SYMBOLS = [
  { key: 'nước', title: 'Nước / Sông biển', artemidorus: 'Nước trong báo hiệu dòng chảy tài lộc và cảm xúc ổn định; nước đục hoặc lũ cuộn cảnh báo xáo trộn nội tâm.', zhougong: 'Chu Công: Nước dâng từ từ là tài khí tụ; nước lũ tràn nhà cần đề phòng khẩu thiệt.' },
  { key: 'rắn', title: 'Rắn', artemidorus: 'Biểu tượng chuyển hóa, bệnh tật hoặc trí tuệ ẩn mật tùy thái độ bình tĩnh hay sợ hãi trong mơ.', zhougong: 'Chu Công: Mơ thấy rắn lớn thường ứng với cơ hội tài chính hoặc người có mưu lược.' },
  { key: 'bay', title: 'Bay trên không', artemidorus: 'Khát vọng vượt giới hạn, thăng tiến vị thế; bay quá cao thiếu kiểm soát nhắc giữ thực tế.', zhougong: 'Chu Công: Bay nhẹ nhàng lên cao chủ về danh vọng hoặc thoát khỏi gò bó.' },
  { key: 'răng', title: 'Rụng răng', artemidorus: 'Lo âu về mất kiểm soát, tài chính hoặc người thân lớn tuổi (theo ngữ cảnh xã hội của người mơ).', zhougong: 'Chu Công: Thường phản ánh áp lực tinh thần, sự thay đổi nhân sự hoặc sức khỏe răng miệng.' },
  { key: 'lửa', title: 'Ngọn lửa', artemidorus: 'Nhiệt huyết, danh tiếng hoặc xung đột nóng nảy tùy ngọn lửa sưởi ấm hay thiêu rụi.', zhougong: 'Chu Công: Lửa sáng rõ là điềm hanh thông công danh; khói mù mịt là tâm phiền.' },
  { key: 'nhà', title: 'Ngôi nhà', artemidorus: 'Phản ánh cấu trúc bản thân, gia đình và nền tảng an toàn hiện tại.', zhougong: 'Chu Công: Sửa nhà hoặc nhà sáng rộng là dấu hiệu củng cố nền tảng cuộc sống.' },
];
