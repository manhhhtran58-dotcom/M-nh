export interface TarotCard {
  id: number;
  name: string;
  viName: string;
  arcana: 'Major' | 'Minor';
  suit?: 'Wands' | 'Cups' | 'Swords' | 'Pentacles';
  element: 'Hỏa' | 'Thủy' | 'Khí' | 'Thổ' | 'Tinh thần';
  hebrewLetter?: string;
  astrology?: string;
  upright: string;
  reversed: string;
}

export const MAJOR_ARCANA: TarotCard[] = [
  { id: 0, name: 'The Fool', viName: 'Kẻ Khờ', arcana: 'Major', element: 'Khí', hebrewLetter: 'Aleph (א)', astrology: 'Thiên Vương Tinh', upright: 'Khởi đầu thuần khiết, bước nhảy niềm tin, tự do khám phá', reversed: 'Thiếu thận trọng, do dự hoặc liều lĩnh mù quáng' },
  { id: 1, name: 'The Magician', viName: 'Nhà Ảo Thuật', arcana: 'Major', element: 'Khí', hebrewLetter: 'Beth (ב)', astrology: 'Thủy Tinh', upright: 'Ý chí hiện thực hóa, làm chủ bốn nguyên tố, kỹ năng sắc bén', reversed: 'Thao túng, phân tán năng lượng hoặc thiếu tự tin' },
  { id: 2, name: 'The High Priestess', viName: 'Nữ Tư Tế', arcana: 'Major', element: 'Thủy', hebrewLetter: 'Gimel (ג)', astrology: 'Mặt Trăng', upright: 'Trực giác sâu thẳm, tri thức ẩn mật, tĩnh lặng quan sát', reversed: 'Bí mật bị che giấu, phớt lờ tiếng nói nội tâm' },
  { id: 3, name: 'The Empress', viName: 'Nữ Hoàng', arcana: 'Major', element: 'Thổ', hebrewLetter: 'Daleth (ד)', astrology: 'Kim Tinh', upright: 'Sinh sôi, trù phú, nuôi dưỡng sáng tạo và vẻ đẹp tự nhiên', reversed: 'Cạn kiệt sáng tạo, bảo bọc quá mức hoặc trì trệ' },
  { id: 4, name: 'The Emperor', viName: 'Hoàng Đế', arcana: 'Major', element: 'Hỏa', hebrewLetter: 'Heh (ה)', astrology: 'Bạch Dương', upright: 'Cấu trúc, kỷ luật, quyền uy ổn định và bảo hộ trật tự', reversed: 'Cứng nhắc, độc đoán hoặc thiếu kỷ luật bản thân' },
  { id: 5, name: 'The Hierophant', viName: 'Giáo Hoàng', arcana: 'Major', element: 'Thổ', hebrewLetter: 'Vav (ו)', astrology: 'Kim Ngưu', upright: 'Truyền thống, thầy dẫn đường, học thuật và chuẩn mực đạo đức', reversed: 'Giáo điều, phá vỡ khuôn sáo cũ hoặc nổi loạn' },
  { id: 6, name: 'The Lovers', viName: 'Tình Nhân', arcana: 'Major', element: 'Khí', hebrewLetter: 'Zayin (ז)', astrology: 'Song Tử', upright: 'Sự hòa hợp, lựa chọn từ trái tim, liên kết giá trị sâu sắc', reversed: 'Bất hòa, lưỡng lự giữa hai ngã rẽ, lệch pha giá trị' },
  { id: 7, name: 'The Chariot', viName: 'Chiến Xa', arcana: 'Major', element: 'Thủy', hebrewLetter: 'Cheth (ח)', astrology: 'Cự Giải', upright: 'Tiến bước quyết liệt, kiểm soát hai cực đối lập, chiến thắng', reversed: 'Mất lái, nóng vội hoặc thiếu định hướng rõ ràng' },
  { id: 8, name: 'Strength', viName: 'Sức Mạnh', arcana: 'Major', element: 'Hỏa', hebrewLetter: 'Teth (ט)', astrology: 'Sư Tử', upright: 'Nội lực dịu dàng, can đảm chế ngự bản năng bằng lòng từ bi', reversed: 'Tự ti, mất kiên nhẫn hoặc bị cảm xúc lấn át' },
  { id: 9, name: 'The Hermit', viName: 'Ẩn Sĩ', arcana: 'Major', element: 'Thổ', hebrewLetter: 'Yod (י)', astrology: 'Xử Nữ', upright: 'Chiêm nghiệm độc hành, ngọn đèn trí tuệ nội tại, tìm chân lý', reversed: 'Cô lập cực đoan, trốn tránh thực tại hoặc khép kín' },
  { id: 10, name: 'Wheel of Fortune', viName: 'Bánh Xe Số Phận', arcana: 'Major', element: 'Hỏa', hebrewLetter: 'Kaph (כ)', astrology: 'Mộc Tinh', upright: 'Bước ngoặt chu kỳ, vận hội xoay chiều, nhân duyên thời thế', reversed: 'Kháng cự thay đổi, chậm nhịp chu kỳ hoặc trắc trở tạm thời' },
  { id: 11, name: 'Justice', viName: 'Công Lý', arcana: 'Major', element: 'Khí', hebrewLetter: 'Lamed (ל)', astrology: 'Thiên Bình', upright: 'Công bằng, nhân quả minh bạch, quyết định lý trí khách quan', reversed: 'Thiên lệch, né tránh trách nhiệm hoặc thiếu công tâm' },
  { id: 12, name: 'The Hanged Man', viName: 'Người Treo Ngược', arcana: 'Major', element: 'Thủy', hebrewLetter: 'Mem (מ)', astrology: 'Hải Vương Tinh', upright: 'Tạm dừng tự nguyện, đảo ngược góc nhìn, buông bỏ để thấu suốt', reversed: 'Trì hoãn vô ích, hy sinh mù quáng hoặc mắc kẹt' },
  { id: 13, name: 'Death', viName: 'Chuyển Hóa', arcana: 'Major', element: 'Thủy', hebrewLetter: 'Nun (נ)', astrology: 'Bọ Cạp', upright: 'Kết thúc tất yếu một chu kỳ để tái sinh mạnh mẽ hơn', reversed: 'Bám víu quá khứ, sợ đổi thay làm kéo dài bế tắc' },
  { id: 14, name: 'Temperance', viName: 'Tiết Độ', arcana: 'Major', element: 'Hỏa', hebrewLetter: 'Samekh (ס)', astrology: 'Nhân Mã', upright: 'Giả kim dung hòa đối cực, chữa lành, kiên nhẫn điều độ', reversed: 'Mất cân bằng, thái quá hoặc nóng vội thiếu điều tiết' },
  { id: 15, name: 'The Devil', viName: 'Ác Quỷ', arcana: 'Major', element: 'Thổ', hebrewLetter: 'Ayin (ע)', astrology: 'Ma Kết', upright: 'Nhận diện ràng buộc vật chất, dục vọng và bóng tối tâm lý', reversed: 'Cởi trói xiềng xích, tỉnh thức thoát khỏi thói quen lệ thuộc' },
  { id: 16, name: 'The Tower', viName: 'Tòa Tháp', arcana: 'Major', element: 'Hỏa', hebrewLetter: 'Peh (פ)', astrology: 'Hỏa Tinh', upright: 'Chấn động bất ngờ phá vỡ ảo tưởng để lộ nền tảng thật', reversed: 'Trì hoãn sự sụp đổ tất yếu hoặc chuyển biến âm thầm bên trong' },
  { id: 17, name: 'The Star', viName: 'Ngôi Sao', arcana: 'Major', element: 'Khí', hebrewLetter: 'Tzaddi (צ)', astrology: 'Bảo Bình', upright: 'Hy vọng thuần khiết, hồi phục tâm hồn, cảm hứng dẫn đường', reversed: 'Nản lòng, mất niềm tin tạm thời hoặc xa rời lý tưởng' },
  { id: 18, name: 'The Moon', viName: 'Mặt Trăng', arcana: 'Major', element: 'Thủy', hebrewLetter: 'Qoph (ק)', astrology: 'Song Ngư', upright: 'Tiềm thức, giấc mơ, sương mù ảo ảnh cần bước đi cẩn trọng', reversed: 'Sương tan, sự thật ẩn giấu dần lộ diện, bớt hoang mang' },
  { id: 19, name: 'The Sun', viName: 'Mặt Trời', arcana: 'Major', element: 'Hỏa', hebrewLetter: 'Resh (ר)', astrology: 'Mặt Trời', upright: 'Rạng rỡ, thành công minh bạch, sinh khí và niềm vui thuần túy', reversed: 'Thành công chậm trễ nhẹ, cái tôi quá sáng che khuất chi tiết' },
  { id: 20, name: 'Judgement', viName: 'Phán Xét', arcana: 'Major', element: 'Hỏa', hebrewLetter: 'Shin (ש)', astrology: 'Diêm Vương Tinh', upright: 'Tiếng gọi thức tỉnh, tổng kết quá khứ và bước sang tầm mới', reversed: 'Tự phán xét khắt khe, nghi ngờ bản thân hoặc bỏ lỡ cơ hội' },
  { id: 21, name: 'The World', viName: 'Thế Giới', arcana: 'Major', element: 'Thổ', hebrewLetter: 'Tav (ת)', astrology: 'Thổ Tinh', upright: 'Hoàn tất viên mãn một hành trình lớn, hòa nhập toàn thể', reversed: 'Còn mảnh ghép dang dở trước khi khép lại chu kỳ' },
];

const SUIT_META: Array<{
  suit: 'Wands' | 'Cups' | 'Swords' | 'Pentacles';
  viSuit: string;
  element: 'Hỏa' | 'Thủy' | 'Khí' | 'Thổ';
  theme: string;
}> = [
  { suit: 'Wands', viSuit: 'Gậy', element: 'Hỏa', theme: 'hành động, ý chí và sáng tạo' },
  { suit: 'Cups', viSuit: 'Cốc', element: 'Thủy', theme: 'cảm xúc, trực giác và quan hệ' },
  { suit: 'Swords', viSuit: 'Kiếm', element: 'Khí', theme: 'lý trí, ngôn từ và thử thách' },
  { suit: 'Pentacles', viSuit: 'Tiền', element: 'Thổ', theme: 'tài chính, sức khỏe và thành quả thực tế' },
];

const RANKS: Array<{ num: number; name: string; vi: string; upright: string; reversed: string }> = [
  { num: 1, name: 'Ace', vi: 'Át', upright: 'Hạt giống khởi nguyên thuần khiết', reversed: 'Chậm khởi phát hoặc nghẽn dòng năng lượng ban đầu' },
  { num: 2, name: 'Two', vi: 'Hai', upright: 'Cân bằng, lựa chọn hoặc hợp tác đôi bên', reversed: 'Do dự, mất cân đối hoặc chia rẽ' },
  { num: 3, name: 'Three', vi: 'Ba', upright: 'Mở rộng bước đầu, cộng hưởng sáng tạo', reversed: 'Trục trặc phối hợp hoặc kết quả chưa như ý' },
  { num: 4, name: 'Four', vi: 'Bốn', upright: 'Ổn định cấu trúc, nghỉ ngơi hoặc bảo toàn', reversed: 'Trì trệ, bảo thủ hoặc bức bối trong khuôn khổ' },
  { num: 5, name: 'Five', vi: 'Năm', upright: 'Cọ xát, biến động đòi hỏi thích nghi', reversed: 'Dần vượt qua xung đột, hàn gắn sau thử thách' },
  { num: 6, name: 'Six', vi: 'Sáu', upright: 'Hài hòa trở lại, ghi nhận hoặc sẻ chia', reversed: 'Bất công ngầm, bám víu quá khứ hoặc thiếu cân xứng' },
  { num: 7, name: 'Seven', vi: 'Bảy', upright: 'Đánh giá, kiên trì giữ vững lập trường', reversed: 'Hoài nghi, phân tâm hoặc buông xuôi sớm' },
  { num: 8, name: 'Eight', vi: 'Tám', upright: 'Vận động nhanh, chuyên tâm rèn luyện', reversed: 'Kẹt nhịp, lặp lại lối mòn hoặc nôn nóng' },
  { num: 9, name: 'Nine', vi: 'Chín', upright: 'Tiến gần viên mãn, chín muồi nội lực', reversed: 'Kiệt sức cận đích hoặc bất an không cần thiết' },
  { num: 10, name: 'Ten', vi: 'Mười', upright: 'Đạt đỉnh chu kỳ, gánh vác hoặc thành tựu trọn vẹn', reversed: 'Quá tải, buông bớt gánh nặng cũ để sang vòng mới' },
  { num: 11, name: 'Page', vi: 'Tiểu Đồng', upright: 'Tin tức mới, tâm thế học hỏi tò mò', reversed: 'Tin chậm, thiếu kinh nghiệm hoặc bồng bột' },
  { num: 12, name: 'Knight', vi: 'Hiệp Sĩ', upright: 'Xung lực tiến công, theo đuổi mục tiêu rõ rệt', reversed: 'Nóng nảy quá đà hoặc chững lại giữa chừng' },
  { num: 13, name: 'Queen', vi: 'Hoàng Hậu', upright: 'Thấu cảm trưởng thành, làm chủ nội tâm', reversed: 'Khép kín cảm xúc hoặc bất ổn nội tại' },
  { num: 14, name: 'King', vi: 'Quốc Vương', upright: 'Làm chủ đỉnh cao, tầm nhìn lãnh đạo vững chãi', reversed: 'Cứng nhắc quyền uy hoặc lạm dụng kiểm soát' },
];

export const MINOR_ARCANA: TarotCard[] = SUIT_META.flatMap((s, suitIdx) =>
  RANKS.map((r, rankIdx) => ({
    id: 22 + suitIdx * 14 + rankIdx,
    name: `${r.name} of ${s.suit}`,
    viName: `${r.vi} ${s.viSuit}`,
    arcana: 'Minor' as const,
    suit: s.suit,
    element: s.element,
    upright: `${r.upright} trong phương diện ${s.theme}.`,
    reversed: `${r.reversed} trong phương diện ${s.theme}.`,
  }))
);

export const FULL_TAROT_DECK: TarotCard[] = [...MAJOR_ARCANA, ...MINOR_ARCANA];

export interface LenormandCard {
  number: number;
  name: string;
  viName: string;
  polarity: 'Tích cực' | 'Trung tính' | 'Cảnh báo';
  meaning: string;
}

export const LENORMAND_DECK: LenormandCard[] = [
  { number: 1, name: 'Rider', viName: 'Kỵ Sĩ', polarity: 'Tích cực', meaning: 'Tin tức đang đến nhanh, chuyển động, vị khách hoặc khởi đầu mới.' },
  { number: 2, name: 'Clover', viName: 'Cỏ Bốn Lá', polarity: 'Tích cực', meaning: 'May mắn ngắn hạn, cơ hội bất ngờ, niềm vui nhẹ nhàng.' },
  { number: 3, name: 'Ship', viName: 'Con Tàu', polarity: 'Tích cực', meaning: 'Hành trình xa, giao thương quốc tế, thay đổi tầm nhìn.' },
  { number: 4, name: 'House', viName: 'Ngôi Nhà', polarity: 'Tích cực', meaning: 'Gia đình, bất động sản, sự ổn định và chốn an cư.' },
  { number: 5, name: 'Tree', viName: 'Cây Cổ Thụ', polarity: 'Trung tính', meaning: 'Sức khỏe, gốc rễ lâu năm, tăng trưởng chậm mà chắc.' },
  { number: 6, name: 'Clouds', viName: 'Đám Mây', polarity: 'Cảnh báo', meaning: 'Mơ hồ, hiểu lầm tạm thời, thiếu thông tin rõ ràng.' },
  { number: 7, name: 'Snake', viName: 'Con Rắn', polarity: 'Cảnh báo', meaning: 'Đường vòng phức tạp, khôn khéo hoặc sự đố kỵ quanh co.' },
  { number: 8, name: 'Coffin', viName: 'Quan Tài', polarity: 'Cảnh báo', meaning: 'Chấm dứt dứt điểm một giai đoạn để chuyển hóa.' },
  { number: 9, name: 'Bouquet', viName: 'Bó Hoa', polarity: 'Tích cực', meaning: 'Lời mời, quà tặng, thiện cảm xã giao và cái đẹp.' },
  { number: 10, name: 'Scythe', viName: 'Lưỡi Hái', polarity: 'Cảnh báo', meaning: 'Quyết định cắt đứt nhanh, thu hoạch hoặc thay đổi đột ngột.' },
  { number: 11, name: 'Whip', viName: 'Cây Roi', polarity: 'Cảnh báo', meaning: 'Tranh luận lặp lại, áp lực rèn luyện hoặc bất đồng lời nói.' },
  { number: 12, name: 'Birds', viName: 'Đàn Chim', polarity: 'Trung tính', meaning: 'Đối thoại, tin đồn, cuộc gọi hoặc hai luồng suy nghĩ.' },
  { number: 13, name: 'Child', viName: 'Đứa Trẻ', polarity: 'Tích cực', meaning: 'Khởi đầu mới mẻ, quy mô nhỏ, sự hồn nhiên.' },
  { number: 14, name: 'Fox', viName: 'Con Cáo', polarity: 'Cảnh báo', meaning: 'Cần tinh ý trong công việc, tự bảo vệ quyền lợi.' },
  { number: 15, name: 'Bear', viName: 'Con Gấu', polarity: 'Trung tính', meaning: 'Tài chính lớn, người bảo trợ quyền lực, sức mạnh.' },
  { number: 16, name: 'Stars', viName: 'Những Vì Sao', polarity: 'Tích cực', meaning: 'Định hướng sáng rõ, mạng lưới lan tỏa, ước vọng thành.' },
  { number: 17, name: 'Stork', viName: 'Con Cò', polarity: 'Tích cực', meaning: 'Dịch chuyển chỗ ở, nâng cấp trạng thái, đổi mới.' },
  { number: 18, name: 'Dog', viName: 'Con Chó', polarity: 'Tích cực', meaning: 'Người bạn trung thành, đồng minh đáng tin cậy.' },
  { number: 19, name: 'Tower', viName: 'Tháp Cao', polarity: 'Trung tính', meaning: 'Cơ quan pháp lý, tổ chức lớn, ranh giới độc lập.' },
  { number: 20, name: 'Garden', viName: 'Khu Vườn', polarity: 'Tích cực', meaning: 'Cộng đồng, sự kiện công chúng, kết nối xã hội.' },
  { number: 21, name: 'Mountain', viName: 'Ngọn Núi', polarity: 'Cảnh báo', meaning: 'Trở ngại lớn đòi hỏi đi vòng hoặc kiên trì vượt dốc.' },
  { number: 22, name: 'Crossroads', viName: 'Ngã Tư Đường', polarity: 'Trung tính', meaning: 'Ngã rẽ quyết định, nhiều lựa chọn song song.' },
  { number: 23, name: 'Mice', viName: 'Đàn Chuột', polarity: 'Cảnh báo', meaning: 'Hao mòn dần, lo âu lặt vặt làm giảm năng lượng.' },
  { number: 24, name: 'Heart', viName: 'Trái Tim', polarity: 'Tích cực', meaning: 'Tình yêu, đam mê, sự gắn bó chân thành.' },
  { number: 25, name: 'Ring', viName: 'Chiếc Nhẫn', polarity: 'Tích cực', meaning: 'Hợp đồng, cam kết lâu dài, vòng lặp thỏa thuận.' },
  { number: 26, name: 'Book', viName: 'Cuốn Sách', polarity: 'Trung tính', meaning: 'Học thuật, hồ sơ mật, tri thức chưa mở hết.' },
  { number: 27, name: 'Letter', viName: 'Lá Thư', polarity: 'Trung tính', meaning: 'Văn bản chính thức, hợp đồng giấy, thông điệp viết.' },
  { number: 28, name: 'Man', viName: 'Quý Ông', polarity: 'Trung tính', meaning: 'Người nam trung tâm hoặc năng lượng chủ động.' },
  { number: 29, name: 'Lady', viName: 'Quý Bà', polarity: 'Trung tính', meaning: 'Người nữ trung tâm hoặc năng lượng tiếp nhận.' },
  { number: 30, name: 'Lily', viName: 'Hoa Bách Hợp', polarity: 'Tích cực', meaning: 'Bình an, chín chắn, đạo đức và thời gian dài hạn.' },
  { number: 31, name: 'Sun', viName: 'Mặt Trời', polarity: 'Tích cực', meaning: 'Thành công rực rỡ, minh bạch, thắng lợi lớn.' },
  { number: 32, name: 'Moon', viName: 'Mặt Trăng', polarity: 'Tích cực', meaning: 'Danh tiếng, trực giác, sáng tạo nghệ thuật.' },
  { number: 33, name: 'Key', viName: 'Chìa Khóa', polarity: 'Tích cực', meaning: 'Giải pháp chắc chắn, mở khóa vấn đề then chốt.' },
  { number: 34, name: 'Fish', viName: 'Đàn Cá', polarity: 'Tích cực', meaning: 'Dòng tiền lưu thông, tự do kinh doanh, dồi dào.' },
  { number: 35, name: 'Anchor', viName: 'Mỏ Neo', polarity: 'Tích cực', meaning: 'Bền vững lâu dài, neo đậu an toàn tại bến đỗ.' },
  { number: 36, name: 'Cross', viName: 'Thập Tự', polarity: 'Cảnh báo', meaning: 'Gánh nặng định mệnh, bài học thử thách sâu sắc.' },
];

export interface KieuVerseEntry {
  index: number;
  lines: [string, string, string, string];
  theme: string;
  polarity: 'Cát' | 'Bình' | 'Thận trọng';
  meaning: string;
}

// Curated authentic passages from Truyện Kiều (Nguyễn Du, 1765–1820)
export const KIEU_VERSES: KieuVerseEntry[] = [
  {
    index: 1,
    lines: [
      'Trăm năm trong cõi người ta,',
      'Chữ tài chữ mệnh khéo là ghét nhau.',
      'Trải qua một cuộc bể dâu,',
      'Những điều trông thấy mà đau đớn lòng.'
    ],
    theme: 'Nhân sinh & Nghiệp duyên',
    polarity: 'Thận trọng',
    meaning: 'Nhắc nhở người có tài cần giữ đức khiêm nhường trước biến chuyển vô thường của thời cuộc.'
  },
  {
    index: 2,
    lines: [
      'Thiện căn ở tại lòng ta,',
      'Chữ tâm kia mới bằng ba chữ tài.',
      'Có tài mà cậy chi tài,',
      'Chữ tài liền với chữ tai một vần.'
    ],
    theme: 'Đạo đức & Gốc rễ thành công',
    polarity: 'Cát',
    meaning: 'Lấy tâm thiện làm gốc trong mọi quyết định; tránh phô trương hay cậy tài mà sinh trắc trở.'
  },
  {
    index: 3,
    lines: [
      'Cỏ non xanh tận chân trời,',
      'Cành lê trắng điểm một vài bông hoa.',
      'Thanh minh trong tiết tháng ba,',
      'Lễ là tảo mộ hội là đạp thanh.'
    ],
    theme: 'Khởi đầu tươi sáng',
    polarity: 'Cát',
    meaning: 'Khí xuân hanh thông, thích hợp khởi sự mới, gặp gỡ bạn hiền hoặc gắn kết gia phong.'
  },
  {
    index: 4,
    lines: [
      'Bâng khuâng đỉnh Giáp non Thần,',
      'Còn ngờ giấc mộng đêm xuân mơ màng.',
      'Nàng rằng: Phận thiếp đã đành,',
      'Có làm chi nữa cái mình bỏ đi.'
    ],
    theme: 'Tâm lý & Nghi vấn',
    polarity: 'Thận trọng',
    meaning: 'Tâm trạng còn nhiều băn khoăn chưa rõ thực hư; nên kiểm chứng kỹ trước khi tin hay hứa hẹn.'
  },
  {
    index: 5,
    lines: [
      'Vầng trăng vằng vặc giữa trời,',
      'Đinh ninh hai miệng một lời song song.',
      'Tóc tơ căn dặn tấc lòng,',
      'Trăm năm tạc một chữ đồng đến xương.'
    ],
    theme: 'Tình cảm & Cam kết',
    polarity: 'Cát',
    meaning: 'Lời ước hẹn chân thành và minh bạch; thuận lợi cho tình duyên, hợp tác hoặc ký kết tin cậy.'
  },
  {
    index: 6,
    lines: [
      'Ma đưa lối, quỷ dẫn đường,',
      'Lại tìm những chốn đoạn trường mà đi.',
      'Hết nạn ấy đến nạn kia,',
      'Thanh lâu hai lượt, thanh y hai lần.'
    ],
    theme: 'Cảnh báo sai lầm',
    polarity: 'Thận trọng',
    meaning: 'Cảnh báo việc chọn nhầm hướng đi hoặc bị cảm xúc nhất thời dẫn dắt; cần dừng lại kiểm tra.'
  },
  {
    index: 7,
    lines: [
      'Đường xa chớ ngại Ngô Lào,',
      'Trăm điều hãy cứ trông vào một ta.',
      'Đã cam chút phận bồ liễu,',
      'Nổi trôi cũng mặc sóng đào từ đây.'
    ],
    theme: 'Ý chí tự lập',
    polarity: 'Bình',
    meaning: 'Không nên ỷ lại người ngoài; tự chủ hành động và chuẩn bị tâm thế vững vàng trước đường xa.'
  },
  {
    index: 8,
    lines: [
      'Rắp mong treo ấn từ quan,',
      'Mấy sông cũng lội, mấy ngàn cũng qua.',
      'Dấn mình trong áng phong ba,',
      'Quyết lòng tìm đến cho ra người hiền.'
    ],
    theme: 'Quyết tâm đột phá',
    polarity: 'Cát',
    meaning: 'Ý chí dứt khoát vượt khó sẽ tìm được quý nhân hoặc mở ra bước chuyển lớn.'
  },
  {
    index: 9,
    lines: [
      'Hoa trôi bèo dạt đã đành,',
      'Biết duyên mình biết phận mình thế thôi.',
      'Nỗi riêng lớp lớp sóng dồi,',
      'Nghĩ đòi cơn lại sụt sùi đòi cơn.'
    ],
    theme: 'Chờ thời chuyển biến',
    polarity: 'Thận trọng',
    meaning: 'Hoàn cảnh hiện tại còn bị động; nên tĩnh dưỡng nội tâm và tránh quyết định vội vàng.'
  },
  {
    index: 10,
    lines: [
      'Gương trong chẳng chút bụi trần,',
      'Một lời đã biết đến ngàn dặm xa.',
      'Nghe ra giọng đã thảnh thơi,',
      'Tấm lòng tri kỷ mấy người hiểu cho.'
    ],
    theme: 'Tri kỷ & Minh bạch',
    polarity: 'Cát',
    meaning: 'Sự ngay thẳng giúp hóa giải nghi kỵ, gặp được người đồng điệu thấu hiểu bản chất vấn đề.'
  },
  {
    index: 11,
    lines: [
      'Xưa nay nhân định thắng thiên cũng nhiều.',
      'Đã lòng quyết chẳng ngại ngần,',
      'Dầu cho sông cạn đá mòn cũng cam.',
      'Trời còn để có hôm nay!'
    ],
    theme: 'Đoàn tụ & Tái sinh',
    polarity: 'Cát',
    meaning: 'Nỗ lực bền bỉ của con người có thể xoay chuyển cục diện; hy vọng phục hồi rõ rệt.'
  },
  {
    index: 12,
    lines: [
      'Sen tàn cúc lại nở hoa,',
      'Sầu dài ngày ngắn đông đà sang xuân.',
      'Tìm đâu cho thấy cố nhân,',
      'Lấy câu vận mệnh khuây dần nhớ thương.'
    ],
    theme: 'Chu kỳ đổi mùa',
    polarity: 'Cát',
    meaning: 'Hết bĩ cực đến thái lai; mùa cũ khép lại tự nhiên để mở ra chu kỳ sinh trưởng mới.'
  },
];
