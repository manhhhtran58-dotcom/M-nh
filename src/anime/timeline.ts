// Quỷ Cẩu Anime - 5-Minute Cinematic Timeline Engine
// Total duration: 300 seconds (5 minutes)

export interface AnimeAct {
  id: number;
  actNumber: number;
  titleVi: string;
  titleEn: string;
  timeRange: string;
  startTime: number; // in seconds
  endTime: number; // in seconds
  imageKey: string;
  bgmTheme: 'eerie_ambient' | 'horror_suspense' | 'supernatural_omen' | 'epic_battle' | 'peaceful_dawn';
  synopsisVi: string;
  synopsisEn: string;
}

export interface AnimeScene {
  id: string;
  actId: number;
  startTime: number;
  endTime: number;
  nameVi: string;
  nameEn: string;
  imageKey: string;
  cameraEffect: 'zoom-in' | 'zoom-out' | 'pan-left' | 'pan-right' | 'shake' | 'dramatic-pulse' | 'steady';
  particles: 'none' | 'embers' | 'rain' | 'spirits' | 'lightning' | 'golden_lotus';
  lightingTint: string;
}

export interface AnimeSubtitle {
  id: string;
  startTime: number;
  endTime: number;
  speaker: string;
  textVi: string;
  textEn: string;
  voiceStyle: 'narrator' | 'hero' | 'demon' | 'monk' | 'whisper';
}

export const TOTAL_DURATION_SECONDS = 300; // 5 minutes

export const ANIME_ACTS: AnimeAct[] = [
  {
    id: 1,
    actNumber: 1,
    titleVi: "Hồi I: Khởi Đầu - Lò Mổ Đêm Trăng Máu",
    titleEn: "Act I: The Crimson Moon Over the Abattoir",
    timeRange: "00:00 - 00:45",
    startTime: 0,
    endTime: 45,
    imageKey: "act1",
    bgmTheme: "eerie_ambient",
    synopsisVi: "Ngôi làng ven sông chìm trong sương mù dày đặc. Lò mổ của gia đình ông Cường nhuộm đỏ dòng nước. Đêm rằm tháng Bảy, tiếng tru ai oán bắt đầu cất lên từ bóng tối rặng tre.",
    synopsisEn: "A mist-cloaked riverside village. The river runs crimson beneath the slaughterhouse. On the night of the full blood moon, a harrowing wail rises from the shadowy bamboo grove."
  },
  {
    id: 2,
    actNumber: 2,
    titleVi: "Hồi II: Dị Tượng - Chó Trắng Mũi Đỏ & Nón Mê",
    titleEn: "Act II: The Ominous White Dog of the Roofs",
    timeRange: "00:45 - 01:45",
    startTime: 45,
    endTime: 105,
    imageKey: "act2",
    bgmTheme: "supernatural_omen",
    synopsisVi: "Khôi nhìn lên mái ngói rêu phong giữa đêm khuya. Một con chó trắng muốt với chiếc mũi đỏ như máu, đầu đội nón mê rách rưới đang đứng bằng hai chân, nhìn trừng trừng xuống sân.",
    synopsisEn: "Khoi stares at the mossy tiled roof at midnight. A spectral white hound with a blood-red nose, wearing a ragged conical hat, stands upright on two hind legs staring into his soul."
  },
  {
    id: 3,
    actNumber: 3,
    titleVi: "Hồi III: Oán Linh - Lời Nguyền Huyết Mạch Trỗi Dậy",
    titleEn: "Act III: The Curse Unleashed & Ghostly Altar",
    timeRange: "01:45 - 02:45",
    startTime: 105,
    endTime: 165,
    imageKey: "act3",
    bgmTheme: "horror_suspense",
    synopsisVi: "Gian nhà chính rung chuyển dữ dội. Bàn thờ gia tiên bốc cháy ngọn lửa xanh ma quái, bùa chú bay tán loạn. Hàng trăm linh hồn khuyển khóc than vây hãm, đòi lại nợ máu truyền kiếp.",
    synopsisEn: "The ancestral hall violently trembles. Mystic blue flames engulf the altar as talismans flutter in chaos. Hundreds of spectral canine spirits circle Khoi, demanding karmic retribution."
  },
  {
    id: 4,
    actNumber: 4,
    titleVi: "Hồi IV: Trảm Ma - Trận Quyết Đấu Dưới Trăng Tà",
    titleEn: "Act IV: The Climax Battle - Blade of Karmic Light",
    timeRange: "02:45 - 04:00",
    startTime: 165,
    endTime: 240,
    imageKey: "act4",
    bgmTheme: "epic_battle",
    synopsisVi: "Quỷ cẩu hóa thân thành cự thú nanh đỏ hung hãn xé rách màn đêm. Khôi vung thanh Mộc Kiếm truyền thần khắc đạo bùa Bát Quái, phóng ra sấm sét hoàng kim để bảo vệ mạng sống và thức tỉnh lương tri.",
    synopsisEn: "The Demon Hound expands into a titanic raging beast clawing the dark. Khoi unleashes the sacred mahogany sword engraved with celestial talismans, summoning golden lightning to awaken redemption."
  },
  {
    id: 5,
    actNumber: 5,
    titleVi: "Hồi V: Viên Mãn - Bình Minh Siêu Thoát & Nhân Quả",
    titleEn: "Act V: Dawn of Karma & Celestial Rebirth",
    timeRange: "04:00 - 05:00",
    startTime: 240,
    endTime: 300,
    imageKey: "act5",
    bgmTheme: "peaceful_dawn",
    synopsisVi: "Bình minh rực rỡ xua tan bóng tối oán hận. Những linh hồn chó biến thành đàn đom đóm ánh vàng thanh tịnh bay về trời. Khôi chắp tay nguyện thề chấm dứt lò mổ, gieo mầm từ bi.",
    synopsisEn: "A radiant sunrise washes away the deep grudge. The freed animal souls dissolve into golden ascension lights. Khoi bows in solemn pledge to end slaughter and cultivate compassion."
  }
];

export const ANIME_SCENES: AnimeScene[] = [
  // Act 1
  {
    id: "s1",
    actId: 1,
    startTime: 0,
    endTime: 20,
    nameVi: "Màn sương đêm thôn dã",
    nameEn: "The Misty Rural Night",
    imageKey: "act1",
    cameraEffect: "zoom-in",
    particles: "rain",
    lightingTint: "rgba(180, 20, 20, 0.15)"
  },
  {
    id: "s2",
    actId: 1,
    startTime: 20,
    endTime: 45,
    nameVi: "Tiếng sủa vọng từ hư không",
    nameEn: "Echoing Howls from the Mist",
    imageKey: "act1",
    cameraEffect: "pan-left",
    particles: "embers",
    lightingTint: "rgba(220, 40, 40, 0.25)"
  },
  // Act 2
  {
    id: "s3",
    actId: 2,
    startTime: 45,
    endTime: 75,
    nameVi: "Bóng trắng trên mái ngói",
    nameEn: "The White Silhouette on Tiles",
    imageKey: "act2",
    cameraEffect: "zoom-in",
    particles: "none",
    lightingTint: "rgba(200, 30, 30, 0.2)"
  },
  {
    id: "s4",
    actId: 2,
    startTime: 75,
    endTime: 105,
    nameVi: "Ánh mắt đỏ thẫm và chiếc nón mê",
    nameEn: "The Red Nose & The Straw Hat",
    imageKey: "act2",
    cameraEffect: "dramatic-pulse",
    particles: "rain",
    lightingTint: "rgba(255, 0, 50, 0.3)"
  },
  // Act 3
  {
    id: "s5",
    actId: 3,
    startTime: 105,
    endTime: 135,
    nameVi: "Gian thờ chao đảo",
    nameEn: "The Altar Under Siege",
    imageKey: "act3",
    cameraEffect: "shake",
    particles: "spirits",
    lightingTint: "rgba(40, 100, 255, 0.2)"
  },
  {
    id: "s6",
    actId: 3,
    startTime: 135,
    endTime: 165,
    nameVi: "Lời tố cáo của muôn linh hồn",
    nameEn: "The Cry of a Thousand Souls",
    imageKey: "act3",
    cameraEffect: "pan-right",
    particles: "spirits",
    lightingTint: "rgba(255, 30, 30, 0.3)"
  },
  // Act 4
  {
    id: "s7",
    actId: 4,
    startTime: 165,
    endTime: 200,
    nameVi: "Cuồng nộ của Quỷ Cẩu",
    nameEn: "Fury of the Demon Beast",
    imageKey: "act4",
    cameraEffect: "shake",
    particles: "lightning",
    lightingTint: "rgba(255, 80, 0, 0.3)"
  },
  {
    id: "s8",
    actId: 4,
    startTime: 200,
    endTime: 240,
    nameVi: "Lôi Kiếm Trừ Tà phá tan tà niệm",
    nameEn: "The Sacred Lightning Strike",
    imageKey: "act4",
    cameraEffect: "dramatic-pulse",
    particles: "lightning",
    lightingTint: "rgba(255, 230, 100, 0.35)"
  },
  // Act 5
  {
    id: "s9",
    actId: 5,
    startTime: 240,
    endTime: 270,
    nameVi: "Ánh dương xua tan sương mù",
    nameEn: "Golden Sunlight Over the River",
    imageKey: "act5",
    cameraEffect: "zoom-out",
    particles: "golden_lotus",
    lightingTint: "rgba(255, 215, 120, 0.2)"
  },
  {
    id: "s10",
    actId: 5,
    startTime: 270,
    endTime: 300,
    nameVi: "Lời nguyện giải nghiệp an lành",
    nameEn: "Solemn Vow of Compassion",
    imageKey: "act5",
    cameraEffect: "pan-left",
    particles: "golden_lotus",
    lightingTint: "rgba(255, 240, 180, 0.15)"
  }
];

export const ANIME_SUBTITLES: AnimeSubtitle[] = [
  // Act 1 (0 - 45s)
  {
    id: "sub-1",
    startTime: 2,
    endTime: 10,
    speaker: "Người Dẫn Truyện",
    textVi: "Dân gian xưa có câu: Đêm rằm tháng Bảy, chớ ngước nhìn nóc nhà khi nghe tiếng móng cào...",
    textEn: "Old folklore warns: On the night of the Blood Moon, never look at the roof when claws scrape the tiles...",
    voiceStyle: "whisper"
  },
  {
    id: "sub-2",
    startTime: 11,
    endTime: 22,
    speaker: "Người Dẫn Truyện",
    textVi: "Nơi cuối làng ven sông, lò mổ gia đình ông Cường đã vấy máu hàng vạn sinh linh vô tội suốt bốn đời.",
    textEn: "At the village edge, Old Cuong's slaughterhouse has spilled the blood of thousands of innocent beasts for four generations.",
    voiceStyle: "narrator"
  },
  {
    id: "sub-3",
    startTime: 23,
    endTime: 34,
    speaker: "Khôi",
    textVi: "Cha ơi... nước sông hôm nay đỏ quạch như máu. Con nghe thấy tiếng rên siết từ lòng đất!",
    textEn: "Father... the river water runs crimson like fresh blood today. I hear agonizing cries from beneath the ground!",
    voiceStyle: "hero"
  },
  {
    id: "sub-4",
    startTime: 35,
    endTime: 44,
    speaker: "Người Dẫn Truyện",
    textVi: "Lời nguyền oán hận tích tụ qua năm tháng, nay bắt đầu thành hình dưới ánh trăng máu lạnh lẽo...",
    textEn: "Centuries of accumulated hatred now congeal into form beneath the cold crimson moon...",
    voiceStyle: "whisper"
  },

  // Act 2 (45 - 105s)
  {
    id: "sub-5",
    startTime: 47,
    endTime: 56,
    speaker: "Khôi",
    textVi: "Cái gì trên nóc nhà thế kia?! Không... không thể nào!",
    textEn: "What is that standing on our roof?! No... this cannot be real!",
    voiceStyle: "hero"
  },
  {
    id: "sub-6",
    startTime: 57,
    endTime: 70,
    speaker: "Người Dẫn Truyện",
    textVi: "Đó là Quỷ Cẩu! Con chó lông trắng như tuyết, mũi đỏ lòm như lửa, đứng sừng sững bằng hai chân sau.",
    textEn: "It is the Quỷ Cẩu! A hound white as snow with a nose red as embers, standing upright upon its hind legs.",
    voiceStyle: "narrator"
  },
  {
    id: "sub-7",
    startTime: 71,
    endTime: 84,
    speaker: "Khôi",
    textVi: "Nó... nó đang đội chiếc nón mê rách của ông nội! Nó đang mỉm cười với ta?!",
    textEn: "It is wearing Grandfather's torn conical hat! And... it's smiling at me?!",
    voiceStyle: "hero"
  },
  {
    id: "sub-8",
    startTime: 85,
    endTime: 104,
    speaker: "Quỷ Cẩu (Tiếng thì thầm ma quái)",
    textVi: "Nợ máu phải trả bằng máu... Huyết mạch nhà ngươi, đêm nay sẽ chấm dứt!",
    textEn: "A debt of blood is paid with blood... Your lineage ends this very night!",
    voiceStyle: "demon"
  },

  // Act 3 (105 - 165s)
  {
    id: "sub-9",
    startTime: 107,
    endTime: 118,
    speaker: "Khôi",
    textVi: "Bàn thờ tổ tiên... tàn hương rơi ngược lên trời! Cứu con với!",
    textEn: "The ancestral altar... the incense ash is falling upwards! Somebody save me!",
    voiceStyle: "hero"
  },
  {
    id: "sub-10",
    startTime: 119,
    endTime: 134,
    speaker: "Người Dẫn Truyện",
    textVi: "Khắp gian nhà, đạo bùa vàng run rẩy bốc cháy. Hàng ngàn ánh mắt oán linh u minh hiện hình từ các góc tối.",
    textEn: "Throughout the hall, sacred talismans burst into spectral flames as thousands of ghost eyes manifest from darkness.",
    voiceStyle: "narrator"
  },
  {
    id: "sub-11",
    startTime: 135,
    endTime: 148,
    speaker: "Thầy Pháp Huyền Quang",
    textVi: "Khôi! Nghiệp chướng gia tộc con đã đạt đỉnh điểm. Không thể dùng hận thù để dập tắt oán linh!",
    textEn: "Khoi! Your family's karmic debt has peaked. Grudge cannot be extinguished with more hatred!",
    voiceStyle: "monk"
  },
  {
    id: "sub-12",
    startTime: 149,
    endTime: 164,
    speaker: "Khôi",
    textVi: "Con hiểu rồi... Con không muốn ai phải đổ máu nữa! Con xin đem thân mình tạ tội với muôn loài!",
    textEn: "I understand now... I want no more blood spilled! I offer my own heart to atone for every creature!",
    voiceStyle: "hero"
  },

  // Act 4 (165 - 240s)
  {
    id: "sub-13",
    startTime: 167,
    endTime: 180,
    speaker: "Quỷ Cẩu",
    textVi: "GẦM!! Muộn rồi! Cơn thịnh nộ của vạn linh hồn không thể dừng lại!",
    textEn: "ROOOAAAR!! Too late! The collective wrath of ten thousand souls cannot be halted!",
    voiceStyle: "demon"
  },
  {
    id: "sub-14",
    startTime: 181,
    endTime: 198,
    speaker: "Khôi",
    textVi: "Hỡi thanh kiếm Bát Quái gỗ đào thiêng! Hãy dẫn dắt ánh sáng của sự tỉnh thức, không phải hủy diệt!",
    textEn: "O sacred Peach-Wood Trigram Blade! Channel the light of awakening, not destruction!",
    voiceStyle: "hero"
  },
  {
    id: "sub-15",
    startTime: 199,
    endTime: 218,
    speaker: "Người Dẫn Truyện",
    textVi: "Luồng sét hoàng kim chém ngang bầu trời bão tố. Sức mạnh của lòng từ bi va chạm dữ dội với oán niệm nghìn năm!",
    textEn: "Golden lightning cleaves through the stormy skies. The force of compassion collides with a millennium of sorrow!",
    voiceStyle: "narrator"
  },
  {
    id: "sub-16",
    startTime: 219,
    endTime: 239,
    speaker: "Khôi",
    textVi: "Hóa giải đi! Ta xin nhận hết mọi đau đớn... Hãy được tự do và thanh thản!",
    textEn: "Be at peace! I absorb all pain and remorse... May you all be liberated and free!",
    voiceStyle: "hero"
  },

  // Act 5 (240 - 300s)
  {
    id: "sub-17",
    startTime: 242,
    endTime: 255,
    speaker: "Người Dẫn Truyện",
    textVi: "Tiếng nanh vuốt gầm rú tan dần. Quỷ Cẩu quỳ xuống, hóa lại thành chú chó trắng ngoan hiền trong ánh bình minh.",
    textEn: "The ferocious snarling fades away. The Demon Hound kneels, softening into a gentle white dog beneath dawn's rays.",
    voiceStyle: "narrator"
  },
  {
    id: "sub-18",
    startTime: 256,
    endTime: 272,
    speaker: "Linh Hồn Bạch Khuyển",
    textVi: "Cảm ơn người... Cuối cùng chiếc nón mê này cũng có thể rũ bỏ, trả lại linh hồn cho đất trời...",
    textEn: "Thank you... At last, this wretched hat can be laid to rest, returning our souls to the sky...",
    voiceStyle: "whisper"
  },
  {
    id: "sub-19",
    startTime: 273,
    endTime: 288,
    speaker: "Khôi",
    textVi: "Từ nay, nơi đây sẽ không còn lò mổ. Chỉ còn tiếng chuông chùa cầu an cho muôn loài muôn kiếp.",
    textEn: "From this day forward, no slaughterhouse shall stand here. Only temple bells ringing peace for all beings.",
    voiceStyle: "hero"
  },
  {
    id: "sub-20",
    startTime: 289,
    endTime: 299,
    speaker: "Người Dẫn Truyện",
    textVi: "Nhân sinh gieo nhân nào gặt quả nấy. Lòng trắc ẩn và sự sám hối chân thành là ánh sáng duy nhất phá tan mọi lời nguyền.",
    textEn: "As you sow, so shall you reap. Compassion and heartfelt repentance are the only dawn that dispels every curse.",
    voiceStyle: "narrator"
  }
];

// Pure Helper Functions
export function formatTime(seconds: number): string {
  if (isNaN(seconds) || seconds < 0) return "00:00";
  const clamped = Math.min(seconds, TOTAL_DURATION_SECONDS);
  const mins = Math.floor(clamped / 60);
  const secs = Math.floor(clamped % 60);
  return `${mins.toString().padStart(2, '0')}:${secs.toString().padStart(2, '0')}`;
}

export function formatTimeWithMs(seconds: number): string {
  if (isNaN(seconds) || seconds < 0) return "00:00.0";
  const clamped = Math.min(seconds, TOTAL_DURATION_SECONDS);
  const mins = Math.floor(clamped / 60);
  const secs = Math.floor(clamped % 60);
  const tenths = Math.floor(Math.round((clamped % 1) * 100) / 10) % 10;
  return `${mins.toString().padStart(2, '0')}:${secs.toString().padStart(2, '0')}.${tenths}`;
}

export function getCurrentAct(timeSeconds: number): AnimeAct {
  const clamped = Math.max(0, Math.min(timeSeconds, TOTAL_DURATION_SECONDS));
  for (const act of ANIME_ACTS) {
    if (clamped >= act.startTime && clamped <= act.endTime) {
      return act;
    }
  }
  return ANIME_ACTS[ANIME_ACTS.length - 1];
}

export function getCurrentScene(timeSeconds: number): AnimeScene {
  const clamped = Math.max(0, Math.min(timeSeconds, TOTAL_DURATION_SECONDS));
  for (const scene of ANIME_SCENES) {
    if (clamped >= scene.startTime && clamped <= scene.endTime) {
      return scene;
    }
  }
  return ANIME_SCENES[ANIME_SCENES.length - 1];
}

export function getActiveSubtitle(timeSeconds: number): AnimeSubtitle | null {
  const clamped = Math.max(0, Math.min(timeSeconds, TOTAL_DURATION_SECONDS));
  return ANIME_SUBTITLES.find(sub => clamped >= sub.startTime && clamped <= sub.endTime) || null;
}

export function getProgressPercentage(timeSeconds: number, total: number = TOTAL_DURATION_SECONDS): number {
  if (total <= 0) return 0;
  const clamped = Math.max(0, Math.min(timeSeconds, total));
  return Number(((clamped / total) * 100).toFixed(2));
}

export function clampTime(timeSeconds: number, max: number = TOTAL_DURATION_SECONDS): number {
  return Math.max(0, Math.min(timeSeconds, max));
}
