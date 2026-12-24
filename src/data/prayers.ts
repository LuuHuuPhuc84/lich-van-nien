/**
 * Offline collection of traditional Vietnamese prayers (Văn khấn cổ truyền).
 */
export interface PrayerItem {
  id: string;
  title: string;
  category: 'Thường nhật' | 'Lễ Tết' | 'Gia sự' | 'Kinh doanh';
  summary: string;
  content: string;
}

export const PRAYERS: readonly PrayerItem[] = [
  {
    id: 'mung1-ram',
    title: 'Văn khấn Mùng 1 và Ngày Rằm (Gia tiên)',
    category: 'Thường nhật',
    summary: 'Dùng cúng tổ tiên và chư vị tôn thần vào mùng 1 và rằm hàng tháng.',
    content: `Nam mô A Di Đà Phật! (3 lần)

Con lạy chín phương Trời, mười phương Chư Phật, Chư Phật mười phương.
Con kính lạy Hoàng Thiên Hậu Thổ chư vị Tôn thần.
Con kính lạy ngài Đông Trù Tư Mệnh Táo phủ Thần quân.
Con kính lạy ngài Bản gia Thổ địa Long mạch Tôn thần.
Con kính lạy các ngài Ngũ phương, Ngũ thổ, Phúc đức chính thần.
Con kính lạy các cụ Tổ khảo, Tổ tỷ, chư vị Hương linh nội ngoại họ...

Tín chủ (chúng) con là: ...
Ngụ tại: ...

Hôm nay là ngày ... tháng ... năm ... (Âm lịch).
Nhân tiết mùng Một / ngày Rằm, tín chủ con thành tâm sắm sửa hương hoa trà quả, thắp nén tâm hương dâng lên trước án.
Chúng con kính mời chư vị Tôn thần, chư vị Gia tiên giáng lâm trước án, chứng giám lòng thành, thụ hưởng lễ vật.
Cầu xin độ trì cho gia đình chúng con bình an mạnh khỏe, công việc hanh thông, vạn sự cát tường như ý.

Chúng con lễ bạc tâm thành, trước án kính lễ, cúi xin được phù hộ độ trì.
Nam mô A Di Đà Phật! (3 lần)`
  },
  {
    id: 'ong-tao',
    title: 'Văn khấn Tiễn ông Công ông Táo (23 tháng Chạp)',
    category: 'Lễ Tết',
    summary: 'Đọc vào trưa hoặc sáng 23 tháng Chạp trước khi hóa vàng, thả cá chép.',
    content: `Nam mô A Di Đà Phật! (3 lần)

Con lạy chín phương Trời, mười phương Chư Phật, Chư Phật mười phương.
Con kính lạy ngài Đông Trù Tư Mệnh Táo phủ Thần quân.

Tín chủ (chúng) con là: ...
Ngụ tại: ...

Hôm nay, ngày 23 tháng Chạp năm ... (Âm lịch), tín chủ con thành tâm sắp sửa hương hoa phẩm vật, xiêm hài áo mũ, kính dâng Tôn thần.
Cúi xin Tôn thần gia ân xá tội cho những lầm lỗi trong năm qua của gia chúng.
Kính chúc Ngài thượng thiên tâu bẩm những điều tốt lành, phù hộ cho gia đình chúng con sang năm mới an khang thịnh vượng, sức khỏe dồi dào, tài lộc hanh thông.

Chúng con lễ bạc tâm thành, cúi xin chứng giám.
Nam mô A Di Đà Phật! (3 lần)`
  },
  {
    id: 'giao-thua',
    title: 'Văn khấn Giao thừa (Trong nhà)',
    category: 'Lễ Tết',
    summary: 'Cúng vào thời khắc chuyển giao năm cũ sang năm mới.',
    content: `Nam mô A Di Đà Phật! (3 lần)

Con kính lạy chín phương Trời, mười phương Chư Phật, Chư Phật mười phương.
Con kính lạy ngài Đương niên Hành khiển, ngài Bản cảnh Thành hoàng chư vị Đại vương.
Con kính lạy ngài Đông Trù Tư Mệnh Táo phủ Thần quân.
Con kính lạy Tổ tiên nội ngoại họ ...

Hôm nay là phút Giao thừa năm ..., tín chủ con là ... cùng toàn thể gia quyến thành tâm sửa biện hương hoa lễ vật, dâng lên trước án.
Kính mời chư vị Tôn thần và Gia tiên về thụ hưởng lễ vật, chứng giám lòng thành.
Cầu xin năm mới gia đạo bình an, thuận hòa, phúc lộc viên mãn, mọi sự như ý.

Nam mô A Di Đà Phật! (3 lần)`
  },
  {
    id: 'cung-gio',
    title: 'Văn khấn Ngày Giỗ (Cúng cơm gia tiên)',
    category: 'Gia sự',
    summary: 'Dùng trong ngày giỗ ông bà, cha mẹ, người thân trong gia đình.',
    content: `Nam mô A Di Đà Phật! (3 lần)

Con kính lạy chín phương Trời, mười phương Chư Phật.
Con kính lạy chư vị Tôn thần cai quản trong khu vực này.
Hôm nay là ngày ... tháng ... năm ... (Âm lịch).
Chính ngày kỵ nhật (ngày giỗ) của: ...

Tín chủ con là: ... cùng toàn thể con cháu trong gia đình.
Nhớ ơn sinh thành dưỡng dục, hôm nay chúng con thành tâm chuẩn bị mâm cơm cúng, hương hoa trà quả dâng lên trước linh vị.
Kính mời Hương linh ... cùng chư vị Gia tiên nội ngoại về chứng giám, thụ hưởng lễ vật, phù hộ cho con cháu sức khỏe, bình an, học hành và công việc thuận lợi.

Nam mô A Di Đà Phật! (3 lần)`
  },
  {
    id: 'khai-truong',
    title: 'Văn khấn Khai trương cửa hàng / Công ty',
    category: 'Kinh doanh',
    summary: 'Dùng khi mở cửa hàng, văn phòng mới hoặc khai trương đầu năm.',
    content: `Nam mô A Di Đà Phật! (3 lần)

Con lạy chín phương Trời, mười phương Chư Phật, Chư Phật mười phương.
Con kính lạy Quan Đương niên Hành khiển, Quan Đương cảnh Thành hoàng.
Con kính lạy các ngài Thần linh, Thổ địa, Tài thần cai quản tại xứ này.

Tín chủ con là: ...
Hôm nay là ngày ... tháng ... năm ... (Âm lịch), tín chủ con chọn được ngày lành tháng tốt, khai trương (tên cửa hàng/công ty) tại địa chỉ: ...
Chúng con thành tâm sắm sửa lễ vật dâng lên trước án, kính mời chư vị giáng lâm chứng giám.
Cầu xin độ trì cho công việc kinh doanh thuận buồm xuôi gió, khách hàng đông đúc, tài lộc dồi dào, vạn sự cát tường.

Nam mô A Di Đà Phật! (3 lần)`
  },
  {
    id: 'nhap-trach',
    title: 'Văn khấn Nhập trạch (Về nhà mới)',
    category: 'Gia sự',
    summary: 'Đọc khi chuyển vào sinh sống tại ngôi nhà hoặc căn hộ mới.',
    content: `Nam mô A Di Đà Phật! (3 lần)

Con kính lạy Hoàng Thiên Hậu Thổ chư vị Tôn thần.
Con kính lạy các ngài Thần linh, Thổ công, Thổ địa, Táo quân cai quản trong xứ này.

Tín chủ con là: ... cùng gia quyến.
Hôm nay là ngày ... tháng ... năm ... (Âm lịch), gia đình chúng con hoàn tất nơi ở mới tại địa chỉ: ...
Chúng con thành tâm sắm sửa hương hoa lễ vật, xin phép chư vị Tôn thần cho gia đình chúng con được rước vong linh Gia tiên về nhập trạch, an cư tại nơi này.
Cầu xin độ trì cho cả gia đình mạnh khỏe, bình an, làm ăn tấn tới, gia đạo hưng thịnh.

Nam mô A Di Đà Phật! (3 lần)`
  },
  {
    id: 'dong-tho',
    title: 'Văn khấn Động thổ / Sửa chữa nhà cửa',
    category: 'Gia sự',
    summary: 'Xin phép Thần linh Thổ địa trước khi khởi công xây dựng hoặc sửa chữa lớn.',
    content: `Nam mô A Di Đà Phật! (3 lần)

Con lạy chín phương Trời, mười phương Chư Phật, Chư Phật mười phương.
Con kính lạy Hoàng Thiên Hậu Thổ chư vị Tôn thần.
Con kính lạy ngài Bản xứ Thần linh Thổ địa.

Tín chủ con là: ...
Ngụ tại: ...
Hôm nay là ngày ... tháng ... năm ... (Âm lịch), chúng con thành tâm sắm sửa lễ vật, xin phép chư vị Tôn thần cho phép khởi công xây dựng / sửa chữa tại địa chỉ: ...
Cầu xin phù hộ cho quá trình thi công thuận lợi, an toàn, suôn sẻ, công trình vững bền, gia chủ bình an.

Nam mô A Di Đà Phật! (3 lần)`
  }
];
