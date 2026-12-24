/**
 * Traditional fortune sticks / I Ching inspired daily reflection (Gieo quẻ đầu ngày).
 * For entertainment and positive reflection.
 */
export interface FortuneHexagram {
  number: number;
  title: string;
  level: 'Đại cát' | 'Thượng cát' | 'Trung bình' | 'Tiểu cát' | 'Thận trọng';
  poem: string;
  interpretation: string;
  advice: string;
}

export const FORTUNE_LIST: readonly FortuneHexagram[] = [
  {
    number: 1,
    title: 'Quẻ Thuần Càn — Rồng bay trên trời',
    level: 'Đại cát',
    poem: 'Trời xanh rộng mở nắng chan hòa\nĐường lớn hanh thông bước chẳng xa.',
    interpretation: 'Vận khí sáng rõ, tinh thần vững vàng, thuận lợi khởi sự kế hoạch lớn.',
    advice: 'Tự tin hành động nhưng giữ lòng khiêm tốn để bền lâu.'
  },
  {
    number: 2,
    title: 'Quẻ Thuần Khôn — Đất dày chở vật',
    level: 'Thượng cát',
    poem: 'Đất lành nuôi dưỡng mầm xanh tốt\nChậm mà chắc chắn phúc đầy nhà.',
    interpretation: 'Nên kiên nhẫn, lắng nghe và vun đắp nền tảng thay vì nóng vội.',
    advice: 'Phù hợp hợp tác, chăm sóc gia đình và tích lũy.'
  },
  {
    number: 3,
    title: 'Quẻ Thái — Giao hòa hanh thông',
    level: 'Đại cát',
    poem: 'Âm dương hòa hợp vạn điều thông\nQuý nhân tương trợ thỏa ước mong.',
    interpretation: 'Mọi mối quan hệ dễ đạt đồng thuận, công việc suôn sẻ.',
    advice: 'Tận dụng thời điểm tốt để kết nối và chia sẻ ý tưởng.'
  },
  {
    number: 4,
    title: 'Quẻ Khiêm — Đức khiêm bền vững',
    level: 'Thượng cát',
    poem: 'Núi cao ẩn dưới đất bằng phẳng\nBiết nhún biết nhường phúc chẳng phai.',
    interpretation: 'Sự điềm đạm giúp bạn tránh rắc rối và được người khác tin cậy.',
    advice: 'Nói ít làm nhiều, giữ tâm thái cởi mở.'
  },
  {
    number: 5,
    title: 'Quẻ Tấn — Mặt trời mọc',
    level: 'Thượng cát',
    poem: 'Ánh dương vừa hé rạng chân mây\nCố gắng hôm nay lộc tới tay.',
    interpretation: 'Cơ hội tiến bộ đang mở ra trong công việc hoặc học tập.',
    advice: 'Chủ động nắm bắt nhưng kiểm tra kỹ chi tiết trước khi chốt.'
  },
  {
    number: 6,
    title: 'Quẻ Tiệm — Từng bước vững vàng',
    level: 'Tiểu cát',
    poem: 'Cây lớn sinh từ hạt giống nhỏ\nTuần tự tiến lên ắt thành công.',
    interpretation: 'Không nên đốt cháy giai đoạn; kết quả tốt sẽ đến theo từng bước.',
    advice: 'Chia nhỏ mục tiêu lớn thành việc cụ thể làm trong ngày.'
  },
  {
    number: 7,
    title: 'Quẻ Ký Tế — Đã xong nên giữ',
    level: 'Trung bình',
    poem: 'Thuyền vừa cập bến gió yên êm\nChớ vội buông lơi lại nổi chìm.',
    interpretation: 'Mọi việc đang tạm ổn nhưng cần duy trì sự cẩn trọng.',
    advice: 'Rà soát lại các cam kết cũ, tránh chủ quan.'
  },
  {
    number: 8,
    title: 'Quẻ Tùy — Thuận theo tự nhiên',
    level: 'Tiểu cát',
    poem: 'Nước chảy theo dòng không gượng ép\nLòng nhẹ thảnh thơi chuyện dễ thành.',
    interpretation: 'Linh hoạt thích nghi với hoàn cảnh sẽ mang lại kết quả nhẹ nhàng.',
    advice: 'Đừng cố tranh cãi điều nhỏ nhặt trong hôm nay.'
  },
  {
    number: 9,
    title: 'Quẻ Nhu — Chờ thời hợp lúc',
    level: 'Thận trọng',
    poem: 'Mưa chưa tới độ chớ vội gieo\nNuôi sức chờ thời ắt gặp may.',
    interpretation: 'Một số việc cần thêm thời gian chuẩn bị trước khi quyết định.',
    advice: 'Nghỉ ngơi hợp lý, quan sát thêm rồi hãy hành động.'
  },
  {
    number: 10,
    title: 'Quẻ Gia Nhân — Ấm êm gia đạo',
    level: 'Thượng cát',
    poem: 'Trong nhà hòa thuận ngoài yên ấm\nMột chén trà thơm ấm tình thân.',
    interpretation: 'Điểm sáng hôm nay nằm ở gia đình và những người thân yêu.',
    advice: 'Dành thời gian hỏi thăm bố mẹ, người thân hoặc ăn cơm cùng nhau.'
  },
  {
    number: 11,
    title: 'Quẻ Phong — Rực rỡ sung túc',
    level: 'Đại cát',
    poem: 'Sấm vang ánh chớp sáng phương Đông\nTâm trí minh mẫn việc hanh thông.',
    interpretation: 'Năng lượng dồi dào, rất hợp sáng tạo và giải quyết việc tồn đọng.',
    advice: 'Tập trung hoàn thành 1–2 việc quan trọng nhất trong ngày.'
  },
  {
    number: 12,
    title: 'Quẻ Tỉnh — Giếng nước trong lành',
    level: 'Trung bình',
    poem: 'Giếng sâu nước mát chẳng vơi cạn\nGiữ gốc vững bền dạ an nhiên.',
    interpretation: 'Nguồn lực sẵn có luôn ở quanh bạn nếu biết chăm chút đúng cách.',
    advice: 'Dọn dẹp không gian sống hoặc bàn làm việc để đón khí mới.'
  }
];

export function drawRandomFortune(): FortuneHexagram {
  const idx = Math.floor(Math.random() * FORTUNE_LIST.length);
  return FORTUNE_LIST[idx];
}
