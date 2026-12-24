/**
 * Offline Vietnamese daily proverbs, folk verses (ca dao / tục ngữ), and wisdom quotes.
 * Mapped deterministically using the Julian Day Number so each day always shows its own quote.
 */
export interface DailyQuote {
  text: string;
  author: string;
}

export const DAILY_QUOTES: readonly DailyQuote[] = [
  { text: 'Có công mài sắt, có ngày nên kim.', author: 'Tục ngữ Việt Nam' },
  { text: 'Uống nước nhớ nguồn, ăn quả nhớ kẻ trồng cây.', author: 'Tục ngữ Việt Nam' },
  { text: 'Tâm an thì vạn sự an, lòng tĩnh thì đường đời thông.', author: 'Ngạn ngữ phương Đông' },
  { text: 'Đi một ngày đàng, học một sàng khôn.', author: 'Tục ngữ Việt Nam' },
  { text: 'Chớ thấy sóng cả mà ngã tay chèo.', author: 'Tục ngữ Việt Nam' },
  { text: 'Một cây làm chẳng nên non, ba cây chụm lại nên hòn núi cao.', author: 'Ca dao Việt Nam' },
  { text: 'Lời nói chẳng mất tiền mua, lựa lời mà nói cho vừa lòng nhau.', author: 'Ca dao Việt Nam' },
  { text: 'Thuận vợ thuận chồng, tát biển Đông cũng cạn.', author: 'Tục ngữ Việt Nam' },
  { text: 'Cái nết đánh chết cái đẹp.', author: 'Tục ngữ Việt Nam' },
  { text: 'Gần mực thì đen, gần đèn thì rạng.', author: 'Tục ngữ Việt Nam' },
  { text: 'Tốt gỗ hơn tốt nước sơn.', author: 'Tục ngữ Việt Nam' },
  { text: 'Thất bại là mẹ thành công.', author: 'Tục ngữ Việt Nam' },
  { text: 'Học, học nữa, học mãi.', author: 'Lênin' },
  { text: 'Hành trình vạn dặm bắt đầu từ một bước chân.', author: 'Lão Tử' },
  { text: 'Biết người biết ta, trăm trận trăm thắng.', author: 'Tôn Tử' },
  { text: 'Đừng bao giờ trì hoãn việc tốt hôm nay sang ngày mai.', author: 'Danh ngôn' },
  { text: 'Nước chảy đá mòn.', author: 'Tục ngữ Việt Nam' },
  { text: 'Lá lành đùm lá rách.', author: 'Tục ngữ Việt Nam' },
  { text: 'Tiên học lễ, hậu học văn.', author: 'Thành ngữ Việt Nam' },
  { text: 'Trăm nghe không bằng một thấy.', author: 'Tục ngữ Việt Nam' },
  { text: 'Thời gian là tài sản quý giá nhất của đời người.', author: 'Danh ngôn' },
  { text: 'Bình tĩnh trước sóng gió là bản lĩnh của người trưởng thành.', author: 'Danh ngôn' },
  { text: 'Mỗi ngày mới là một cơ hội để bắt đầu tốt đẹp hơn.', author: 'Danh ngôn' },
  { text: 'Khiêm tốn là nền tảng của mọi đức hạnh.', author: 'Khổng Tử' },
  { text: 'Cho đi là còn mãi.', author: 'Danh ngôn' },
  { text: 'Thương người như thể thương thân.', author: 'Tục ngữ Việt Nam' },
  { text: 'Đức năng thắng số.', author: 'Tục ngữ Việt Nam' },
  { text: 'Nhân vô thập toàn — hiểu để bao dung.', author: 'Ngạn ngữ' },
  { text: 'Sức khỏe là vàng, bình an là ngọc.', author: 'Danh ngôn' },
  { text: 'Đường dài mới biết ngựa hay, ở lâu mới biết người ngay kẻ tà.', author: 'Tục ngữ Việt Nam' },
  { text: 'Kiến tha lâu cũng đầy tổ.', author: 'Tục ngữ Việt Nam' },
  { text: 'Không thầy đố mày làm nên.', author: 'Tục ngữ Việt Nam' },
  { text: 'Cần cù bù thông minh.', author: 'Tục ngữ Việt Nam' },
  { text: 'Mọi thành tựu lớn đều được xây từ những việc nhỏ làm đều đặn mỗi ngày.', author: 'Danh ngôn' },
  { text: 'Hãy mỉm cười với hiện tại và biết ơn những gì mình đang có.', author: 'Danh ngôn' },
  { text: 'Vạn sự khởi đầu nan, gian nan đừng nản.', author: 'Ngạn ngữ' },
  { text: 'Gia hòa vạn sự hưng.', author: 'Ngạn ngữ phương Đông' },
  { text: 'Sống chậm lại một chút để cảm nhận trọn vẹn niềm vui giản dị.', author: 'Danh ngôn' },
  { text: 'Trí tuệ nảy nở trong tĩnh lặng.', author: 'Danh ngôn' },
  { text: 'Người khôn nói ít hiểu nhiều.', author: 'Tục ngữ Việt Nam' },
  { text: 'Thua keo này ta bày keo khác.', author: 'Tục ngữ Việt Nam' },
  { text: 'Lửa thử vàng, gian nan thử sức.', author: 'Tục ngữ Việt Nam' },
  { text: 'Có chí thì nên.', author: 'Tục ngữ Việt Nam' },
  { text: 'Gieo nhân nào gặt quả nấy.', author: 'Tục ngữ Việt Nam' },
  { text: 'Tâm sáng thì đời nhẹ, lòng rộng thì phúc dày.', author: 'Ngạn ngữ' },
  { text: 'Giữ chữ tín hơn giữ vàng.', author: 'Tục ngữ Việt Nam' },
  { text: 'Biết đủ là giàu, biết dừng là khôn.', author: 'Lão Tử' },
  { text: 'Đoàn kết là sức mạnh vô địch.', author: 'Danh ngôn' },
  { text: 'Bầu ơi thương lấy bí cùng, tuy rằng khác giống nhưng chung một giàn.', author: 'Ca dao Việt Nam' },
  { text: 'Nhất tự vi sư, bán tự vi sư.', author: 'Thành ngữ Việt Nam' },
  { text: 'Hạnh phúc không phải là đích đến, mà là cách ta bước đi mỗi ngày.', author: 'Danh ngôn' },
  { text: 'Ở hiền gặp lành.', author: 'Tục ngữ Việt Nam' },
  { text: 'Một nụ cười bằng mười thang thuốc bổ.', author: 'Tục ngữ Việt Nam' },
  { text: 'Kiên nhẫn là chìa khóa mở cánh cửa của những điều tốt đẹp.', author: 'Danh ngôn' },
  { text: 'Hãy lắng nghe nhiều hơn để thấu hiểu sâu hơn.', author: 'Danh ngôn' },
  { text: 'Cây ngay không sợ chết đứng.', author: 'Tục ngữ Việt Nam' },
  { text: 'Chín bỏ làm mười.', author: 'Tục ngữ Việt Nam' },
  { text: 'Dục tốc bất đạt.', author: 'Thành ngữ' },
  { text: 'Thật thà là cha quỷ quái.', author: 'Tục ngữ Việt Nam' },
  { text: 'Một điều nhịn, chín điều lành.', author: 'Tục ngữ Việt Nam' }
];

export function getQuoteForJD(jd: number): DailyQuote {
  const idx = ((jd % DAILY_QUOTES.length) + DAILY_QUOTES.length) % DAILY_QUOTES.length;
  return DAILY_QUOTES[idx];
}
