// Image Asset Mappings for Quỷ Cẩu Anime Video
import posterImg from '../assets/images/quy_cau_anime_poster_1794394706798.jpg';
import act1Img from '../assets/images/quy_cau_act1_abattoir_1794394614025.jpg';
import act2Img from '../assets/images/quy_cau_act2_roof_dog_1794394630072.jpg';
import act3Img from '../assets/images/quy_cau_act3_curse_1794394648076.jpg';
import act4Img from '../assets/images/quy_cau_act4_battle_1794394671822.jpg';
import act5Img from '../assets/images/quy_cau_act5_dawn_1794394689293.jpg';

export const ANIME_IMAGES: Record<string, string> = {
  poster: posterImg,
  act1: act1Img,
  act2: act2Img,
  act3: act3Img,
  act4: act4Img,
  act5: act5Img
};

export const CHARACTER_PROFILES = [
  {
    nameVi: "Bạch Cẩu (Quỷ Cẩu)",
    nameEn: "The Demon Hound (White Dog of the Roof)",
    archetype: "Tà Linh Báo Oán / Linh Thú Tái Sinh",
    descriptionVi: "Một con chó đực lông trắng như tuyết nhưng mũi đỏ như máu. Ban ngày nằm ngoan ngoãn dưới gầm bàn, nửa đêm trèo lên nóc ngói nhà mổ đứng bằng hai chân sau, đội nón mê rách rưới kêu gào oán hận, triệu hồi tai ương trừng phạt kẻ bạc ác.",
    descriptionEn: "A white hound with a blood-crimson nose. By day quiet beneath tables; by midnight walking upright on tiled roofs wearing a ragged conical hat, summoning karmic doom upon cruel butchers.",
    image: act2Img,
    traits: ["Bộ lông trắng muốt", "Mũi đỏ huyết ngọc", "Đội nón mê rách", "Đi bằng hai chân sau", "Mắt đỏ rực lửa ma"]
  },
  {
    nameVi: "Khôi (Nhân vật chính)",
    nameEn: "Khoi (The Protagonist)",
    archetype: "Thiếu Niên Thức Tỉnh & Giác Ngộ",
    descriptionVi: "Con trai trưởng của gia đình họ Lê - chủ lò mổ gia truyền. Cậu là người duy nhất thấu cảm nỗi đau của loài vật và dũng cảm đối diện với nghiệp chướng dòng họ để chuộc tội và thức tỉnh từ bi.",
    descriptionEn: "Eldest son of the butcher clan. The sole soul who empathizes with innocent beasts, bravely bearing the family's karmic retribution to awaken compassion.",
    image: act4Img,
    traits: ["Áo chàm truyền thống", "Tâm hồn nhân ái", "Kiếm gỗ đào Bát Quái", "Ý chí phá tan nghiệp chướng"]
  },
  {
    nameVi: "Thầy Pháp Huyền Quang",
    nameEn: "Master Huyen Quang",
    archetype: "Đạo Sĩ Trừ Tà Hóa Giải",
    descriptionVi: "Vị chân sư ẩn dật trên núi Thạch Tuyền, người nắm giữ bí thuật phong ấn bùa chú Bát Quái nhưng luôn răn dạy: 'Oán thù chỉ dập tắt được bằng lòng từ bi, kiếm bén chỉ cứu được người tỉnh ngộ'.",
    descriptionEn: "Hermit Taoist master from Stone Spring Mountain. Keeper of ancient talismanic arts who teaches that grudge is quenched only by compassion, not violence.",
    image: act3Img,
    traits: ["Bùa chú hoàng kim", "Gương Bát Quái thanh tẩy", "Lời răn nhân quả"]
  }
];

export const FOLKLORE_FACTS = [
  {
    titleVi: "Nguồn gốc truyền thuyết Quỷ Cẩu dân gian",
    contentVi: "Theo quan niệm dân gian Nam Bộ và Trung Bộ Việt Nam, 'Chó đội nón mê' là một trong những dị tượng kinh hoàng nhất. Dân gian tin rằng nếu nuôi một con chó trắng mũi đỏ hoặc để chó trèo lên nóc nhà đội nón mê sủa trăng, gia đình đó sẽ gặp đại họa hoặc chịu quả báo nặng nề từ nghề sát sinh."
  },
  {
    titleVi: "Chiếc Nón Mê Rách tượng trưng cho điều gì?",
    contentVi: "Nón mê (nón lá rách nát mục nát) biểu trưng cho sự u ám, nghèo nàn và linh hồn vất vưởng không nơi nương tựa. Khi con vật đội nón mê đứng trên mái nhà, nó tượng trưng cho sự trớ trêu: súc vật đội vật phẩm của con người để đứng phán xét tội lỗi của loài người."
  },
  {
    titleVi: "Ý nghĩa Triết lý Nhân Quả trong phim",
    contentVi: "Bộ phim không đơn thuần là kinh dị, mà là bản trường ca thức tỉnh về lòng trắc ẩn đối với sinh mệnh. Cái kết không phải là sự tiêu diệt tàn bạo, mà là sự hòa giải, sám hối chân thành từ đáy lòng con người để linh hồn siêu thoát."
  }
];
