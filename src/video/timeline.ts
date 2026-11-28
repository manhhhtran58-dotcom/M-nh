// Phim Tài Liệu Lịch Sử: Nạn Đói Năm Ất Dậu 1945 (Thời lượng chuẩn: 10 phút = 600 giây)

export type BgmTheme =
  | 'winter_elegy'
  | 'requisition_tension'
  | 'exodus_lament'
  | 'solidarity_warmth'
  | 'memorial_dawn';

export type CameraEffect =
  | 'zoom-in'
  | 'zoom-out'
  | 'pan-left'
  | 'pan-right'
  | 'dramatic-pulse'
  | 'steady';

export type ParticleEffect =
  | 'none'
  | 'rain'
  | 'ash'
  | 'dust'
  | 'embers'
  | 'dawn_light';

export type VisualGradingPreset =
  | 'archival_sepia'
  | 'silver_gelatin'
  | 'warm_lantern'
  | 'color_restored';

export type VoiceProfileId = 'Charon' | 'Kore' | 'Fenrir' | 'Zephyr' | 'Puck';

export interface DocumentaryAct {
  id: number;
  actNumber: number;
  titleVi: string;
  titleEn: string;
  timeRange: string;
  startTime: number; // in seconds
  endTime: number; // in seconds
  imageKey: string;
  bgmTheme: BgmTheme;
  historicalDate: string;
  location: string;
  synopsisVi: string;
  synopsisEn: string;
}

export interface DocumentaryScene {
  id: string;
  actId: number;
  startTime: number;
  endTime: number;
  nameVi: string;
  nameEn: string;
  archivalStamp: string;
  imageKey: string;
  cameraEffect: CameraEffect;
  particles: ParticleEffect;
  lightingTint: string;
}

export interface DocumentarySubtitle {
  id: string;
  startTime: number;
  endTime: number;
  speaker: 'Người dẫn chuyện' | 'Nhân chứng lịch sử' | 'Nhà sử học';
  textVi: string;
  textEn: string;
  voiceStyle: 'narrator' | 'witness' | 'historian';
}

export const TOTAL_DURATION_SECONDS = 600; // 10 minutes exact

export const VOICE_PROFILES: {
  id: VoiceProfileId;
  label: string;
  description: string;
}[] = [
  {
    id: 'Charon',
    label: 'Nam trầm ấm (Charon)',
    description: 'Giọng nam trung trầm, điềm đạm, sâu lắng chuẩn phim tài liệu'
  },
  {
    id: 'Kore',
    label: 'Nữ truyền cảm (Kore)',
    description: 'Giọng nữ ấm áp, nhẹ nhàng, giàu cảm xúc tự sự'
  },
  {
    id: 'Fenrir',
    label: 'Nam sử gia (Fenrir)',
    description: 'Giọng nam chững chạc, rõ ràng, trang trọng'
  },
  {
    id: 'Zephyr',
    label: 'Nữ hồi ức (Zephyr)',
    description: 'Giọng nữ thanh dịu, chậm rãi như lời kể hồi ký'
  },
  {
    id: 'Puck',
    label: 'Nam kể chuyện (Puck)',
    description: 'Giọng nam tự nhiên, mạch lạc, gần gũi'
  }
];

export const DOCUMENTARY_ACTS: DocumentaryAct[] = [
  {
    id: 1,
    actNumber: 1,
    titleVi: 'Hồi I: Mùa Đông Khắc Nghiệt & Đê Vỡ Sông Hồng',
    titleEn: 'Act I: Harsh Winter & Broken Red River Dikes',
    timeRange: '00:00 - 02:00',
    startTime: 0,
    endTime: 120,
    imageKey: 'act1',
    bgmTheme: 'winter_elegy',
    historicalDate: 'Cuối năm 1944',
    location: 'Đồng bằng Bắc Bộ',
    synopsisVi:
      'Những trận bão lớn và lũ lụt liên tiếp cuối năm 1944 làm vỡ nhiều đoạn đê sông Hồng, nhấn chìm hàng trăm nghìn héc-ta lúa mùa cùng cái rét cắt da kéo dài sang đầu năm 1945.',
    synopsisEn:
      'Severe typhoons and floods in late 1944 breached Red River dikes, submerging vast rice harvests under an unusually bitter winter.'
  },
  {
    id: 2,
    actNumber: 2,
    titleVi: 'Hồi II: Chính Sách Nhổ Lúa Trồng Đay & Kho Thóc Đóng Kín',
    titleEn: 'Act II: Uprooted Rice & Locked Granaries',
    timeRange: '02:00 - 04:00',
    startTime: 120,
    endTime: 240,
    imageKey: 'act2',
    bgmTheme: 'requisition_tension',
    historicalDate: 'Đầu năm 1945',
    location: 'Bắc Bộ & Bắc Trung Bộ',
    synopsisVi:
      'Chính sách cưỡng bức thu mua lương thực, bắt dân nhổ lúa trồng đay, thầu dầu phục vụ chiến tranh và việc cắt đứt đường tiếp tế từ miền Nam khiến nông thôn cạn kiệt nguồn sống trong khi kho thóc vẫn khóa chặt.',
    synopsisEn:
      'Forced grain requisitions, wartime decrees uprooting rice for jute, and severed southern supply lines starved villages beside padlocked granaries.'
  },
  {
    id: 3,
    actNumber: 3,
    titleVi: 'Hồi III: Dòng Người Tha Hương & Thảm Kịch Ất Dậu',
    titleEn: 'Act III: The Exodus & Tragedy of 1945',
    timeRange: '04:00 - 06:30',
    startTime: 240,
    endTime: 390,
    imageKey: 'act3',
    bgmTheme: 'exodus_lament',
    historicalDate: 'Tháng 3 – 5 năm 1945',
    location: 'Thái Bình, Nam Định, Hà Nội',
    synopsisVi:
      'Từ những xóm làng tiêu điều, từng đoàn người gầy guộc dắt díu nhau đi dọc các con đê tìm miếng ăn. Chỉ trong vài tháng đầu năm 1945, thảm kịch đã cướp đi sinh mạng của khoảng hai triệu đồng bào.',
    synopsisEn:
      'From exhausted hamlets, long columns walked along earthen dikes toward Hanoi. Within months, approximately two million lives were lost.'
  },
  {
    id: 4,
    actNumber: 4,
    titleVi: 'Hồi IV: Hũ Gạo Cứu Đói & Cao Trào Phá Kho Thóc',
    titleEn: 'Act IV: Mutual Aid & Breaking the Granaries',
    timeRange: '06:30 - 08:30',
    startTime: 390,
    endTime: 510,
    imageKey: 'act4',
    bgmTheme: 'solidarity_warmth',
    historicalDate: 'Xuân – Hạ 1945',
    location: 'Khắp các tỉnh miền Bắc',
    synopsisVi:
      'Trong tận cùng bi thương, tình người tỏa sáng qua từng nắm gạo sẻ chia bên ánh đèn dầu và cao trào "Phá kho thóc giải quyết nạn đói", cứu sống hàng triệu con người.',
    synopsisEn:
      'Amidst unbearable hardship, compassion shone through shared rice jars and the grassroots movement to break open locked granaries for starving communities.'
  },
  {
    id: 5,
    actNumber: 5,
    titleVi: 'Hồi V: Mùa Thu Độc Lập & Ký Ức Hai Triệu Sinh Linh',
    titleEn: 'Act V: Dawn of Independence & Eternal Remembrance',
    timeRange: '08:30 - 10:00',
    startTime: 510,
    endTime: 600,
    imageKey: 'act5',
    bgmTheme: 'memorial_dawn',
    historicalDate: 'Mùa Thu 1945',
    location: 'Việt Nam',
    synopsisVi:
      'Mùa thu năm 1945, đất nước giành độc lập, phát động phong trào "Hũ gạo cứu đói" và tăng gia sản xuất, khép lại thảm họa và khắc ghi lời thề giữ gìn hòa bình, ấm no.',
    synopsisEn:
      'In autumn 1945, national independence sparked nationwide relief drives and harvests, forever honoring the two million souls lost to hunger.'
  }
];

export const DOCUMENTARY_SCENES: DocumentaryScene[] = [
  // Act 1 (0 - 120s)
  {
    id: 's1',
    actId: 1,
    startTime: 0,
    endTime: 40,
    nameVi: 'Chiều muộn trên đồng bằng Bắc Bộ cuối năm 1944',
    nameEn: 'Dusk Over the Red River Delta in Late 1944',
    archivalStamp: 'BẮC BỘ · CUỐI NĂM 1944',
    imageKey: 'hero',
    cameraEffect: 'zoom-in',
    particles: 'rain',
    lightingTint: 'rgba(18, 22, 28, 0.22)'
  },
  {
    id: 's2',
    actId: 1,
    startTime: 40,
    endTime: 80,
    nameVi: 'Mưa bão và những đoạn đê sông Hồng bị vỡ',
    nameEn: 'Typhoon Rains and Breached River Dikes',
    archivalStamp: 'LŨ LỤT SÔNG HỒNG · 1944',
    imageKey: 'act1',
    cameraEffect: 'pan-right',
    particles: 'rain',
    lightingTint: 'rgba(20, 24, 30, 0.24)'
  },
  {
    id: 's3',
    actId: 1,
    startTime: 80,
    endTime: 120,
    nameVi: 'Mùa đông giá rét và cánh đồng ngập trắng',
    nameEn: 'Bitter Winter Over Flooded Terraces',
    archivalStamp: 'MÙA ĐÔNG 1944 – 1945',
    imageKey: 'act1',
    cameraEffect: 'zoom-out',
    particles: 'rain',
    lightingTint: 'rgba(16, 20, 26, 0.28)'
  },

  // Act 2 (120 - 240s)
  {
    id: 's4',
    actId: 2,
    startTime: 120,
    endTime: 160,
    nameVi: 'Lệnh nhổ lúa trồng đay trên những thửa ruộng khô cằn',
    nameEn: 'Wartime Decrees Uprooting Rice for Jute',
    archivalStamp: 'CHÍNH SÁCH CHIẾN TRANH · 1944–1945',
    imageKey: 'act2',
    cameraEffect: 'pan-left',
    particles: 'ash',
    lightingTint: 'rgba(38, 24, 14, 0.22)'
  },
  {
    id: 's5',
    actId: 2,
    startTime: 160,
    endTime: 200,
    nameVi: 'Kho thóc khóa chặt dưới ánh đèn dầu mờ tối',
    nameEn: 'Padlocked Brick Granaries Under Lantern Light',
    archivalStamp: 'THU MUA CƯỠNG BỨC · ĐẦU 1945',
    imageKey: 'act2',
    cameraEffect: 'zoom-in',
    particles: 'dust',
    lightingTint: 'rgba(48, 28, 12, 0.24)'
  },
  {
    id: 's6',
    actId: 2,
    startTime: 200,
    endTime: 240,
    nameVi: 'Đường tiếp tế Nam – Bắc bị cắt đứt giữa cơn khốn cùng',
    nameEn: 'Severed Supply Lines and Locked Gates',
    archivalStamp: 'BẮC KỲ & BẮC TRUNG BỘ · 1945',
    imageKey: 'hero',
    cameraEffect: 'dramatic-pulse',
    particles: 'ash',
    lightingTint: 'rgba(32, 20, 12, 0.28)'
  },

  // Act 3 (240 - 390s)
  {
    id: 's7',
    actId: 3,
    startTime: 240,
    endTime: 290,
    nameVi: 'Những gia đình rời bỏ quê hương trong màn sương sớm',
    nameEn: 'Families Leaving Deserted Villages in Morning Mist',
    archivalStamp: 'THÁNG 3 NĂM ẤT DẬU 1945',
    imageKey: 'act3',
    cameraEffect: 'pan-left',
    particles: 'ash',
    lightingTint: 'rgba(26, 22, 18, 0.2)'
  },
  {
    id: 's8',
    actId: 3,
    startTime: 290,
    endTime: 340,
    nameVi: 'Dòng người bước chậm trên con đê dài Thái Bình – Nam Định',
    nameEn: 'Long Columns Along the Thái Bình and Nam Định Dikes',
    archivalStamp: 'THÁI BÌNH – NAM ĐỊNH · 1945',
    imageKey: 'act3',
    cameraEffect: 'zoom-in',
    particles: 'dust',
    lightingTint: 'rgba(22, 18, 16, 0.26)'
  },
  {
    id: 's9',
    actId: 3,
    startTime: 340,
    endTime: 390,
    nameVi: 'Nỗi lặng im bên bờ ruộng và ký ức hai triệu sinh linh',
    nameEn: 'Silence Beside the Fields and Two Million Souls',
    archivalStamp: 'HÀ NỘI & ĐỒNG BẰNG BẮC BỘ · 1945',
    imageKey: 'hero',
    cameraEffect: 'zoom-out',
    particles: 'ash',
    lightingTint: 'rgba(18, 16, 15, 0.3)'
  },

  // Act 4 (390 - 510s)
  {
    id: 's10',
    actId: 4,
    startTime: 390,
    endTime: 430,
    nameVi: 'Ngọn đèn dầu trong gian nhà tranh và nắm gạo sẻ chia',
    nameEn: 'An Oil Lamp and Shared Handfuls of Rice',
    archivalStamp: 'LÁ LÀNH ĐÙM LÁ RÁCH · 1945',
    imageKey: 'act4',
    cameraEffect: 'zoom-in',
    particles: 'embers',
    lightingTint: 'rgba(65, 35, 10, 0.16)'
  },
  {
    id: 's11',
    actId: 4,
    startTime: 430,
    endTime: 470,
    nameVi: 'Tình làng nghĩa xóm giữ lại sự sống qua đêm dài',
    nameEn: 'Community Solidarity Preserving Life',
    archivalStamp: 'HŨ GẠO NGHĨA TÌNH · 1945',
    imageKey: 'act4',
    cameraEffect: 'pan-right',
    particles: 'embers',
    lightingTint: 'rgba(72, 38, 10, 0.18)'
  },
  {
    id: 's12',
    actId: 4,
    startTime: 470,
    endTime: 510,
    nameVi: 'Cao trào phá kho thóc cứu đồng bào khắp các tỉnh',
    nameEn: 'Breaking Open Granaries Across the North',
    archivalStamp: 'PHÁ KHO THÓC CỨU ĐÓI · XUÂN–HẠ 1945',
    imageKey: 'act2',
    cameraEffect: 'dramatic-pulse',
    particles: 'embers',
    lightingTint: 'rgba(80, 42, 12, 0.2)'
  },

  // Act 5 (510 - 600s)
  {
    id: 's13',
    actId: 5,
    startTime: 510,
    endTime: 540,
    nameVi: 'Bình minh mùa thu 1945 trên dòng sông Hồng hồi sinh',
    nameEn: 'Autumn 1945 Sunrise Over the Red River',
    archivalStamp: 'MÙA THU NĂM 1945 · ĐỘC LẬP',
    imageKey: 'act5',
    cameraEffect: 'zoom-out',
    particles: 'dawn_light',
    lightingTint: 'rgba(120, 80, 20, 0.12)'
  },
  {
    id: 's14',
    actId: 5,
    startTime: 540,
    endTime: 570,
    nameVi: 'Phong trào tăng gia sản xuất và những cánh đồng xanh trở lại',
    nameEn: 'Renewed Harvests and Green Rice Paddies',
    archivalStamp: 'HŨ GẠO CỨU ĐÓI · TĂNG GIA SẢN XUẤT',
    imageKey: 'act5',
    cameraEffect: 'pan-left',
    particles: 'dawn_light',
    lightingTint: 'rgba(130, 88, 22, 0.1)'
  },
  {
    id: 's15',
    actId: 5,
    startTime: 570,
    endTime: 600,
    nameVi: 'Tưởng niệm hai triệu sinh linh và khát vọng ấm no muôn đời',
    nameEn: 'Memorial for Two Million Lives and Lasting Peace',
    archivalStamp: 'KÝ ỨC ẤT DẬU 1945 · KHÔNG BAO GIỜ QUÊN',
    imageKey: 'act5',
    cameraEffect: 'steady',
    particles: 'dawn_light',
    lightingTint: 'rgba(140, 95, 25, 0.08)'
  }
];

export const DOCUMENTARY_SUBTITLES: DocumentarySubtitle[] = [
  // Act 1 (0 - 120s) - 6 narration beats
  {
    id: 'sub-1',
    startTime: 2,
    endTime: 19,
    speaker: 'Người dẫn chuyện',
    textVi:
      'Năm 1945 đi vào lịch sử dân tộc Việt Nam như một năm của những bước ngoặt vĩ đại, nhưng mở đầu bằng một bi kịch đau thương tột cùng: Nạn đói năm Ất Dậu.',
    textEn:
      'The year 1945 entered Vietnamese history as a turning point of independence, yet it began with an unthinkable tragedy: the Great Famine of At Dau.',
    voiceStyle: 'narrator'
  },
  {
    id: 'sub-2',
    startTime: 21,
    endTime: 39,
    speaker: 'Người dẫn chuyện',
    textVi:
      'Mọi chuyện khởi phát từ nửa cuối năm 1944, khi những cơn bão nhiệt đới dữ dội liên tiếp đổ bộ vào đồng bằng Bắc Bộ và Bắc Trung Bộ.',
    textEn:
      'The crisis began in late 1944, when successive violent typhoons battered the Red River Delta and north-central coastal provinces.',
    voiceStyle: 'narrator'
  },
  {
    id: 'sub-3',
    startTime: 41,
    endTime: 59,
    speaker: 'Nhà sử học',
    textVi:
      'Nước lũ sông Hồng dâng cao làm vỡ nhiều đoạn đê xung yếu. Hàng trăm nghìn héc-ta lúa mùa sắp đến kỳ thu hoạch bị nhấn chìm hoàn toàn trong biển nước.',
    textEn:
      'Swollen Red River waters breached critical dikes, submerging hundreds of thousands of hectares of ripening rice beneath vast floodwaters.',
    voiceStyle: 'historian'
  },
  {
    id: 'sub-4',
    startTime: 61,
    endTime: 79,
    speaker: 'Người dẫn chuyện',
    textVi:
      'Khi nước rút chưa kịp hồi sức cho đất, một mùa đông giá rét kỷ lục lại ập xuống, kéo dài lê thê qua những tháng đầu năm 1945.',
    textEn:
      'Before the soaked earth could recover, an unusually bitter winter descended, lingering relentlessly into the early months of 1945.',
    voiceStyle: 'narrator'
  },
  {
    id: 'sub-5',
    startTime: 81,
    endTime: 99,
    speaker: 'Nhân chứng lịch sử',
    textVi:
      'Gió bấc thổi rát mặt trên những cánh đồng trống trơ bùn lầy. Mạ chiêm gieo xuống gặp rét đậm cứ lụi dần, không sao bén rễ được.',
    textEn:
      'Freezing north winds swept across muddy, barren fields. Newly planted winter seedlings withered before they could ever take root.',
    voiceStyle: 'witness'
  },
  {
    id: 'sub-6',
    startTime: 101,
    endTime: 118,
    speaker: 'Nhà sử học',
    textVi:
      'Thiên tai kép đã tước đi vụ mùa chính, đẩy hàng triệu gia đình nông dân vào cảnh trắng tay khi trong nhà không còn lấy một thúng thóc dự trữ.',
    textEn:
      'Twin natural disasters wiped out the main harvest, leaving millions of rural households completely without a single basket of reserve grain.',
    voiceStyle: 'historian'
  },

  // Act 2 (120 - 240s) - 6 narration beats
  {
    id: 'sub-7',
    startTime: 121,
    endTime: 139,
    speaker: 'Người dẫn chuyện',
    textVi:
      'Nhưng thiên tai không phải là nguyên nhân duy nhất. Chính bàn tay của chế độ thực dân và phát xít đã biến một năm mất mùa thành thảm họa diệt vong.',
    textEn:
      'Yet nature alone did not cause this catastrophe. Colonial and wartime policies turned a failed harvest into an unprecedented human disaster.',
    voiceStyle: 'narrator'
  },
  {
    id: 'sub-8',
    startTime: 141,
    endTime: 159,
    speaker: 'Nhà sử học',
    textVi:
      'Để phục vụ bộ máy chiến tranh, chính quyền chiếm đóng bắt nông dân phải nhổ bỏ lúa màu, chuyển sang trồng đay, trồng gai và cây thầu dầu lấy dầu bôi trơn.',
    textEn:
      'To fuel their war machine, occupying authorities forced farmers to uproot food crops and plant industrial jute and castor oil instead.',
    voiceStyle: 'historian'
  },
  {
    id: 'sub-9',
    startTime: 161,
    endTime: 179,
    speaker: 'Người dẫn chuyện',
    textVi:
      'Ngay cả trên những phần ruộng còn sót lại, người nông dân vẫn bị ép nộp thóc tạ theo định mức cưỡng bức với giá rẻ mạt, bất chấp đồng ruộng đã kiệt quệ.',
    textEn:
      'Even on the remaining paddies, villagers were forced to surrender grain quotas at fixed, negligible prices regardless of crop failure.',
    voiceStyle: 'narrator'
  },
  {
    id: 'sub-10',
    startTime: 181,
    endTime: 199,
    speaker: 'Nhân chứng lịch sử',
    textVi:
      'Thóc gạo bị thu gom chở đầy vào các kho gạch đầu tỉnh, khóa kín bằng xích sắt. Có nơi người ta còn đem thóc gạo đổ vào lò đốt thay than cho nhà máy điện.',
    textEn:
      'Requisitioned rice filled brick warehouses secured with heavy iron chains. In some places, grain was even burned as fuel in power plants.',
    voiceStyle: 'witness'
  },
  {
    id: 'sub-11',
    startTime: 201,
    endTime: 219,
    speaker: 'Nhà sử học',
    textVi:
      'Trong khi miền Nam vẫn còn lúa gạo, hệ thống đường sắt và đường biển lại bị đánh phá dữ dội, kèm theo lệnh ngăn sông cấm chợ khiến Bắc Bộ hoàn toàn cô lập.',
    textEn:
      'While rice existed in southern Vietnam, bombed railways, blockaded coastal routes, and internal trade bans completely isolated the north.',
    voiceStyle: 'historian'
  },
  {
    id: 'sub-12',
    startTime: 221,
    endTime: 238,
    speaker: 'Người dẫn chuyện',
    textVi:
      'Giá gạo tăng vọt gấp hàng chục lần chỉ trong vài tuần. Khi hạt gạo biến mất khỏi chợ quê, cả vùng đồng bằng rộng lớn bước vào những tháng ngày tăm tối nhất.',
    textEn:
      'Rice prices surged tenfold in mere weeks. As grain vanished from village markets, the entire delta entered its darkest season.',
    voiceStyle: 'narrator'
  },

  // Act 3 (240 - 390s) - 7 narration beats
  {
    id: 'sub-13',
    startTime: 241,
    endTime: 261,
    speaker: 'Người dẫn chuyện',
    textVi:
      'Tháng Giêng, tháng Hai rồi tháng Ba năm Ất Dậu 1945, cái đói lan nhanh như một cơn bão lặng lẽ từ các vùng ven biển Thái Bình, Nam Định, Ninh Bình.',
    textEn:
      'Through the first three months of 1945, hunger swept silently across coastal provinces from Thai Binh to Nam Dinh and Ninh Binh.',
    voiceStyle: 'narrator'
  },
  {
    id: 'sub-14',
    startTime: 263,
    endTime: 283,
    speaker: 'Nhân chứng lịch sử',
    textVi:
      'Ban đầu người ta ăn độn khoai sắn, rồi đến cám gạo, củ chuối, rau dại. Đến khi ngoài đồng không còn một ngọn cỏ, cả làng phải dắt díu nhau tha hương cầu thực.',
    textEn:
      'First families stretched meals with cassava, then bran, banana roots, and wild weeds. When fields were stripped bare, whole villages took to the road.',
    voiceStyle: 'witness'
  },
  {
    id: 'sub-15',
    startTime: 285,
    endTime: 305,
    speaker: 'Người dẫn chuyện',
    textVi:
      'Dọc theo các con đê dài hun hút trong sương sớm, những đoàn người áo nâu sờn rách lặng lẽ nối đuôi nhau hướng về phía Hà Nội và các thị xã.',
    textEn:
      'Along misty earthen dikes stretching to the horizon, long lines of villagers in worn brown clothes trudged silently toward Hanoi and provincial towns.',
    voiceStyle: 'narrator'
  },
  {
    id: 'sub-16',
    startTime: 307,
    endTime: 327,
    speaker: 'Nhân chứng lịch sử',
    textVi:
      'Trên những chặng đường ấy, tiếng khóc dần thưa đi vì không ai còn đủ sức để khóc nữa. Nhiều ngôi làng trở nên vắng lặng, khói bếp không còn bay lên vào mỗi buổi chiều.',
    textEn:
      'Along those roads, even weeping faded as travelers lost the strength to cry. Entire hamlets fell quiet without a wisp of cooking smoke at dusk.',
    voiceStyle: 'witness'
  },
  {
    id: 'sub-17',
    startTime: 329,
    endTime: 349,
    speaker: 'Nhà sử học',
    textVi:
      'Tại Hà Nội và các đô thị lớn, hàng vạn người từ các tỉnh đổ về tìm sự cứu giúp. Nạn đói đạt đến đỉnh điểm khốc liệt nhất vào tháng Ba và tháng Tư năm 1945.',
    textEn:
      'In Hanoi and other cities, tens of thousands arrived seeking relief. The famine reached its most devastating peak in March and April 1945.',
    voiceStyle: 'historian'
  },
  {
    id: 'sub-18',
    startTime: 351,
    endTime: 370,
    speaker: 'Nhà sử học',
    textVi:
      'Theo các tài liệu lịch sử và bản Tuyên ngôn Độc lập sau này, hơn hai triệu người dân Việt Nam đã ngã xuống trong thảm họa kinh hoàng ấy.',
    textEn:
      'Historical records and the subsequent Declaration of Independence document that over two million Vietnamese perished in that catastrophe.',
    voiceStyle: 'historian'
  },
  {
    id: 'sub-19',
    startTime: 372,
    endTime: 388,
    speaker: 'Người dẫn chuyện',
    textVi:
      'Mỗi con số thống kê là một phận người, một mái nhà, một ký ức không thể nào phai mờ trong tâm thức của bao thế hệ người Việt.',
    textEn:
      'Behind every number stood a human life, a family hearth, and an indelible sorrow carried in the memory of generations.',
    voiceStyle: 'narrator'
  },

  // Act 4 (390 - 510s) - 6 narration beats
  {
    id: 'sub-20',
    startTime: 391,
    endTime: 410,
    speaker: 'Người dẫn chuyện',
    textVi:
      'Thế nhưng, ngay giữa bóng tối tăm tối nhất của lịch sử, ngọn lửa nhân ái của con người Việt Nam chưa bao giờ tắt lịm.',
    textEn:
      'Yet even in history’s darkest hour, the quiet flame of Vietnamese compassion refused to go out.',
    voiceStyle: 'narrator'
  },
  {
    id: 'sub-21',
    startTime: 412,
    endTime: 431,
    speaker: 'Nhân chứng lịch sử',
    textVi:
      'Dưới ánh đèn dầu leo lét, nhiều gia đình còn chút lương thực đã tự nguyện bớt khẩu phần, nấu từng nồi cháo loãng chia cho những người lỡ bước qua làng.',
    textEn:
      'Beneath flickering oil lamps, families who still held a little grain quietly spared portions, cooking thin porridge for exhausted strangers.',
    voiceStyle: 'witness'
  },
  {
    id: 'sub-22',
    startTime: 433,
    endTime: 452,
    speaker: 'Người dẫn chuyện',
    textVi:
      'Tại các thành thị, nhiều hội cứu tế, thanh niên, sinh viên và các nhà hảo tâm đã quyên góp tiền bạc, lập trạm phát cơm và chăm sóc những em nhỏ cơ nhỡ.',
    textEn:
      'In cities, relief committees, students, and citizens organized food kitchens, gathered donations, and sheltered orphaned children.',
    voiceStyle: 'narrator'
  },
  {
    id: 'sub-23',
    startTime: 454,
    endTime: 472,
    speaker: 'Nhà sử học',
    textVi:
      'Cùng với sự sẻ chia tự phát ấy, phong trào đấu tranh đòi sự sống bùng lên mạnh mẽ với khẩu hiệu đi thẳng vào lòng người: "Phá kho thóc, giải quyết nạn đói".',
    textEn:
      'Alongside charitable relief, a powerful grassroots movement erupted around a single urgent call: break open the locked granaries to end the famine.',
    voiceStyle: 'historian'
  },
  {
    id: 'sub-24',
    startTime: 474,
    endTime: 492,
    speaker: 'Người dẫn chuyện',
    textVi:
      'Từ tháng Ba đến mùa hè năm 1945, hàng trăm kho thóc ở Bắc Giang, Bắc Ninh, Thái Bình, Nam Định, Hưng Yên đã được nhân dân mở cửa chia đều cho người đói.',
    textEn:
      'From spring into summer 1945, hundreds of grain depots across northern provinces were opened by the people and distributed to starving families.',
    voiceStyle: 'narrator'
  },
  {
    id: 'sub-25',
    startTime: 494,
    endTime: 509,
    speaker: 'Nhân chứng lịch sử',
    textVi:
      'Khi những cánh cửa kho bật mở, từng bao thóc được chuyển tới tay bà con. Không chỉ cứu sống hàng triệu mạng người, phong trào ấy đã thắp lên ý chí tự cứu lấy mình.',
    textEn:
      'As heavy depot doors swung open, grain finally reached hungry hands—saving countless lives and awakening a collective will for freedom.',
    voiceStyle: 'witness'
  },

  // Act 5 (510 - 600s) - 5 narration beats
  {
    id: 'sub-26',
    startTime: 511,
    endTime: 529,
    speaker: 'Người dẫn chuyện',
    textVi:
      'Mùa thu tháng Tám năm 1945, Cách mạng thành công. Ngày mồng 2 tháng 9 tại Quảng trường Ba Đình, nước Việt Nam Dân chủ Cộng hòa ra đời.',
    textEn:
      'In the autumn of August 1945, revolution succeeded. On September 2 at Ba Dinh Square, an independent Vietnam was proclaimed.',
    voiceStyle: 'narrator'
  },
  {
    id: 'sub-27',
    startTime: 531,
    endTime: 549,
    speaker: 'Nhà sử học',
    textVi:
      'Ngay trong những ngày đầu độc lập, Chính phủ lâm thời coi việc diệt giặc đói ngang hàng với diệt giặc dốt và giặc ngoại xâm.',
    textEn:
      'In the very first days of independence, the new government placed fighting hunger on equal footing with fighting illiteracy and foreign invasion.',
    voiceStyle: 'historian'
  },
  {
    id: 'sub-28',
    startTime: 551,
    endTime: 569,
    speaker: 'Người dẫn chuyện',
    textVi:
      'Lời kêu gọi "Mười ngày nhịn ăn một bữa" lập nên Hũ gạo cứu đói cùng phong trào "Tấc đất tấc vàng" đã lan tỏa khắp từ thành thị đến nông thôn.',
    textEn:
      'The nationwide call to skip one meal every ten days for the Relief Rice Jar, alongside urgent land cultivation drives, united the entire country.',
    voiceStyle: 'narrator'
  },
  {
    id: 'sub-29',
    startTime: 571,
    endTime: 586,
    speaker: 'Người dẫn chuyện',
    textVi:
      'Chỉ vài tháng sau, những cánh đồng chiêm xuân xanh mướt trở lại trên lưu vực sông Hồng, chính thức đẩy lùi bóng ma của nạn đói kinh hoàng.',
    textEn:
      'Within months, lush green rice paddies returned across the Red River basin, finally pushing back the shadow of famine.',
    voiceStyle: 'narrator'
  },
  {
    id: 'sub-30',
    startTime: 587,
    endTime: 599,
    speaker: 'Người dẫn chuyện',
    textVi:
      'Tám thập kỷ đã trôi qua, ký ức về hai triệu sinh linh năm Ất Dậu vẫn nhắc nhở chúng ta trân quý từng hạt gạo và giá trị thiêng liêng của độc lập, hòa bình.',
    textEn:
      'Decades later, the memory of two million souls from 1945 reminds us to cherish every grain of rice and safeguard peace and independence forever.',
    voiceStyle: 'narrator'
  }
];

// Pure Helper Functions
export function formatTime(seconds: number): string {
  if (Number.isNaN(seconds) || seconds < 0) return '00:00';
  const clamped = Math.min(seconds, TOTAL_DURATION_SECONDS);
  const mins = Math.floor(clamped / 60);
  const secs = Math.floor(clamped % 60);
  return `${mins.toString().padStart(2, '0')}:${secs.toString().padStart(2, '0')}`;
}

export function formatTimeWithMs(seconds: number): string {
  if (Number.isNaN(seconds) || seconds < 0) return '00:00.0';
  const clamped = Math.min(seconds, TOTAL_DURATION_SECONDS);
  const mins = Math.floor(clamped / 60);
  const secs = Math.floor(clamped % 60);
  const tenths = Math.floor(Math.round((clamped % 1) * 100) / 10) % 10;
  return `${mins.toString().padStart(2, '0')}:${secs.toString().padStart(2, '0')}.${tenths}`;
}

export function getCurrentAct(timeSeconds: number): DocumentaryAct {
  const clamped = clampTime(timeSeconds);
  for (const act of DOCUMENTARY_ACTS) {
    if (clamped >= act.startTime && clamped < act.endTime) {
      return act;
    }
  }
  return DOCUMENTARY_ACTS[DOCUMENTARY_ACTS.length - 1];
}

export function getCurrentScene(timeSeconds: number): DocumentaryScene {
  const clamped = clampTime(timeSeconds);
  for (const scene of DOCUMENTARY_SCENES) {
    if (clamped >= scene.startTime && clamped < scene.endTime) {
      return scene;
    }
  }
  return DOCUMENTARY_SCENES[DOCUMENTARY_SCENES.length - 1];
}

export function getActiveSubtitle(timeSeconds: number): DocumentarySubtitle | null {
  const clamped = clampTime(timeSeconds);
  return (
    DOCUMENTARY_SUBTITLES.find(
      (sub) => clamped >= sub.startTime && clamped <= sub.endTime
    ) || null
  );
}

export function getNextSubtitle(timeSeconds: number): DocumentarySubtitle | null {
  const clamped = clampTime(timeSeconds);
  return DOCUMENTARY_SUBTITLES.find((sub) => sub.startTime > clamped) || null;
}

export function getProgressPercentage(
  timeSeconds: number,
  total: number = TOTAL_DURATION_SECONDS
): number {
  if (total <= 0) return 0;
  const clamped = Math.max(0, Math.min(timeSeconds, total));
  return Number(((clamped / total) * 100).toFixed(2));
}

export function clampTime(
  timeSeconds: number,
  max: number = TOTAL_DURATION_SECONDS
): number {
  if (Number.isNaN(timeSeconds)) return 0;
  return Math.max(0, Math.min(timeSeconds, max));
}

export interface CameraTransform {
  scale: number;
  offsetX: number;
  offsetY: number;
}

export function getCameraTransform(
  scene: DocumentaryScene,
  currentTime: number,
  localFrame: number = 0
): CameraTransform {
  const duration = Math.max(0.5, scene.endTime - scene.startTime);
  const rawProgress = Math.min(
    1,
    Math.max(0, (currentTime - scene.startTime) / duration)
  );
  // Smooth cosine ease-in-out for cinematic camera movement
  const progress = 0.5 - 0.5 * Math.cos(Math.PI * rawProgress);
  const gentleDriftY = Math.sin(rawProgress * Math.PI) * -10;

  switch (scene.cameraEffect) {
    case 'zoom-in':
      return {
        scale: 1.0 + progress * 0.14,
        offsetX: (progress - 0.5) * 16,
        offsetY: gentleDriftY
      };
    case 'zoom-out':
      return {
        scale: 1.15 - progress * 0.13,
        offsetX: (0.5 - progress) * 16,
        offsetY: gentleDriftY
      };
    case 'pan-left':
      return {
        scale: 1.11,
        offsetX: (progress - 0.5) * 64,
        offsetY: gentleDriftY * 0.6
      };
    case 'pan-right':
      return {
        scale: 1.11,
        offsetX: (0.5 - progress) * 64,
        offsetY: gentleDriftY * 0.6
      };
    case 'dramatic-pulse':
      return {
        scale: 1.06 + Math.sin(localFrame * 0.035) * 0.025 + progress * 0.04,
        offsetX: Math.sin(localFrame * 0.02) * 8,
        offsetY: Math.cos(localFrame * 0.02) * 5
      };
    case 'steady':
    default:
      return {
        scale: 1.03 + progress * 0.04,
        offsetX: 0,
        offsetY: gentleDriftY * 0.5
      };
  }
}
