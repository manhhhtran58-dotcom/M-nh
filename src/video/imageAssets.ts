// Image Asset Mappings & Historical Dossiers for Ất Dậu 1945 10-Minute Documentary
import heroImg from '../assets/images/famine_hero_1945_1794707006212.jpg';
import act1Img from '../assets/images/famine_act1_winter_1794707007372.jpg';
import act2Img from '../assets/images/famine_act2_granary_1794707008309.jpg';
import act3Img from '../assets/images/famine_act3_exodus_1794707008143.jpg';
import act4Img from '../assets/images/famine_act4_solidarity_1794707008915.jpg';
import act5Img from '../assets/images/famine_act5_dawn_1794707009640.jpg';

export const DOCUMENTARY_IMAGES: Record<string, string> = {
  hero: heroImg,
  act1: act1Img,
  act2: act2Img,
  act3: act3Img,
  act4: act4Img,
  act5: act5Img
};

export interface HistoricalCause {
  index: string;
  titleVi: string;
  period: string;
  summaryVi: string;
  image: string;
  details: string[];
}

export const HISTORICAL_CAUSES: HistoricalCause[] = [
  {
    index: '01',
    titleVi: 'Thiên tai liên tiếp & mùa đông khắc nghiệt',
    period: 'Tháng 8 – 12/1944',
    summaryVi:
      'Hàng loạt trận bão lớn đổ bộ vào Bắc Bộ khiến nhiều đoạn đê sông Hồng bị vỡ, gây ngập úng nặng nề đúng thời điểm lúa mùa sắp thu hoạch, kèm theo cái rét đậm kéo dài sang đầu năm 1945.',
    image: act1Img,
    details: [
      'Vỡ đê gây mất trắng hàng trăm nghìn héc-ta lúa vụ mùa',
      'Sâu bệnh và rét đậm làm giảm mạnh sản lượng vụ chiêm',
      'Hệ thống thủy nông và giao thông vận tải bị đình trệ bởi bom đạn'
    ]
  },
  {
    index: '02',
    titleVi: 'Chính sách cưỡng bức thu mua lương thực & trồng đay',
    period: '1943 – Đầu năm 1945',
    summaryVi:
      'Chính quyền thực dân Pháp và phát xít Nhật ép nông dân nhổ lúa trồng đay, thầu dầu phục vụ chiến tranh, đồng thời thu mua thóc tạ với giá rẻ mạt và tích trữ trong các kho quân sự.',
    image: act2Img,
    details: [
      'Ép buộc chuyển đổi đất lúa sang cây công nghiệp chiến tranh (đay, gai, thầu dầu)',
      'Thu mua cưỡng bức theo định mức cao dù mùa màng thất bát',
      'Ngăn sông cấm chợ làm đứt gãy hoàn toàn nguồn tiếp tế gạo từ Nam Bộ ra Bắc'
    ]
  },
  {
    index: '03',
    titleVi: 'Thảm họa nhân đạo & tinh thần tương thân tương ái',
    period: 'Tháng 3 – 8/1945',
    summaryVi:
      'Khoảng hai triệu người dân Bắc Bộ và Bắc Trung Bộ thiệt mạng. Giữa tận cùng khốn khó, nhân dân cả nước đã dấy lên phong trào nhường cơm sẻ áo và phá kho thóc cứu đói.',
    image: act4Img,
    details: [
      'Phong trào "Hũ gạo cứu đói" lan rộng tại Hà Nội và nhiều địa phương',
      'Cao trào phá kho thóc Nhật giải quyết nạn đói trong Cách mạng Tháng Tám',
      'Tuyên ngôn Độc lập 2/9/1945 khẳng định nỗi đau hơn hai triệu đồng bào chết đói'
    ]
  }
];

export const HISTORICAL_KEY_FACTS = [
  {
    titleVi: 'Ước tính thiệt hại nhân mạng',
    metric: '~ 2.000.000 người',
    contentVi:
      'Trong bản Tuyên ngôn Độc lập ngày 2/9/1945, Chủ tịch Hồ Chí Minh đã nêu rõ: "Từ cuối năm ngoái đến đầu năm nay, từ Quảng Trị đến Bắc Kỳ, hơn hai triệu đồng bào ta bị chết đói."'
  },
  {
    titleVi: 'Địa bàn chịu ảnh hưởng nặng nề nhất',
    metric: 'Bắc Bộ & Bắc Trung Bộ',
    contentVi:
      'Các tỉnh đồng bằng sông Hồng và ven biển như Thái Bình, Nam Định, Ninh Bình, Hải Dương, Hưng Yên, Thanh Hóa, Nghệ An chịu tỷ lệ thương vong cao nhất do mất mùa kép và bị cắt nguồn lương thực.'
  },
  {
    titleVi: 'Phong trào phá kho thóc & Hũ gạo cứu đói',
    metric: 'Mùa Xuân – Thu 1945',
    contentVi:
      'Khẩu hiệu "Phá kho thóc, giải quyết nạn đói" đã huy động hàng triệu người đứng lên mở cửa kho lương thực, kết hợp với lời kêu gọi "Nhường cơm sẻ áo" 10 ngày nhịn ăn một bữa sau Cách mạng Tháng Tám.'
  }
];
