# UI guidelines

## Brand và tone

- Brand: **Lớp học cô Vy** — **Tiếng Anh lớp 1–9 tại Huế**.
- Homepage nhiều màu và giàu chất giáo dục; phù hợp dải lớp 1–9 nhưng không mang
  phong cách mầm non. Admin dùng palette teal, mint, sky blue, peach và coral ở
  mức bình tĩnh, ít trang trí hơn; palette Admin không thay thế quy tắc riêng của Homepage.
- Copy ngắn, thân thiện và chính xác; không dùng dữ liệu/testimonial chưa xác minh.

## Thiết kế theo người dùng

- **IPA và học tập** dành cho lớp 1–9, đặc biệt chú trọng trẻ tiểu học. Dùng
  chữ lớn dễ đọc, minh họa sinh động, nhân vật đồng hành nhất quán và màu vui
  vừa phải. Chia bài ngắn, thao tác rõ, phản hồi tích cực dễ hiểu. Dùng tương tác
  như trò chơi khi giúp học tốt hơn. Giữ nét vui, thân thiện và chỉn chu mà học
  sinh lớn vẫn thấy phù hợp. Tránh bố cục dashboard người lớn.
- **Homepage** thể hiện nét riêng của Lớp học cô Vy qua nội dung và hình ảnh lớp
  học, tạo tin tưởng cho phụ huynh bằng cách trình bày gần gũi, chuyên nghiệp.
  Tránh mẫu landing page SaaS chung chung.
- **Tủ sách** lấy bìa sách và trải nghiệm đọc làm trọng tâm. Giữ bố cục thư viện
  thoáng, dễ duyệt, trang trí không lấn át sách.
- **Admin** ưu tiên hoàn thành thao tác nhanh, rõ ràng, nhất quán và chuyên nghiệp.
  Hạn chế chuyển động và trang trí.

## Kiểm tra trực quan

Với thay đổi đáng kể, xem ở 390 và 1440 px, thêm 360 px khi có nguy cơ tràn
và tablet khi có breakpoint riêng. Với sửa nhỏ, chọn màn hình và kích thước
chịu tác động. Sau khi sửa, chỉ kiểm tra lại phần và trạng thái liên quan.

- Xác định một điểm nhấn chính, phân cấp chữ rõ, bố cục cân đối, màu có hệ thống.
  So căn lề, khoảng trắng, tỷ lệ ảnh và tính nhất quán giữa các màn hình.
  Kiểm tra chữ xuống dòng, nội dung bị cắt và tràn ngang.
- Thử thao tác chạm, bàn phím, focus, hover và phản hồi khi kích hoạt. Kiểm tra
  độ tương phản, nhãn truy cập và các trạng thái đang tải, trống, lỗi khi áp dụng.
  Không để nút giả hay chức năng giữ chỗ.
- Tránh nội dung dày đặc, section lặp cùng bố cục, biến mọi trang thành dashboard,
  lạm dụng card hoặc lồng card, quá nhiều viền, bóng, badge, gradient tùy tiện,
  icon vô nghĩa và animation thuần trang trí. Chỉ bo góc, thêm bóng và tô pastel
  chưa đủ để coi là redesign.

## Tương tác học tập

- Hai carousel dùng nút lùi, tiến, vị trí hiện tại và nút tạm dừng. Dừng tự chuyển khi ngoài màn hình, tab ẩn, trỏ chuột vào, nhận focus, vuốt hoặc đang mở trình phát. Tắt tự chuyển khi người dùng giảm chuyển động.
- Giữ chiều cao nội dung bằng các ô cùng vị trí trong CSS Grid. Panel không hiện dùng visibility hidden và aria-hidden. Không thay đổi vị trí nút nghe khi đổi trạng thái. Hover chỉ áp dụng cho thiết bị có con trỏ phù hợp.
- Bài chữ cái đặt chữ hoa, chữ thường và tên chữ trước hình từ mẫu. Tách nút nghe tên và nghe từ. Dùng chữ HTML, màu dịu và một hình từ mẫu. Cú Tím nhỏ ở thanh điều hướng.

## Responsive

Khi rà soát responsive toàn diện, kiểm tra đủ 360, 375, 390, 393, 400, 412 và
430 px, cộng tablet và desktop.
Mobile là ưu tiên: cards/lists thay bảng rộng, touch target tối thiểu 44 px, sticky
action không che nội dung. Admin legacy chỉ dùng sidebar từ 1200 px, tablet dùng layout
full-width và bottom navigation.
Admin desktop phân loại chiều rộng theo mục đích thay vì kéo mọi màn hình cùng cỡ:
FORM khoảng 620 px, DETAIL khoảng 920 px, OPERATION khoảng 1080 px, CONTENT khoảng
1160 px và WIDE tối đa 1360 px. Form nhập liệu giữ hẹp; màn vận hành nhiều bộ lọc
hoặc thao tác dùng OPERATION; Calendar có thể dùng WIDE. Baseline desktop ưu tiên
1366×768, sau đó 1920×1080 và 2560×1440.
Homepage dùng section padding khoảng 40 px trên mobile và 64 px trên desktop;
hero/trust gọn hơn. Trục nội dung tối đa 1152px, gutter mobile 16px mỗi bên.
Homepage bắt đầu bằng section giới thiệu responsive, không có hero chuyển cảnh.

## Typography

### Nhận diện Little English Studio

- Dùng `publicUiTokens` trong `client/src/theme.ts` cho nền giấy ngà, chữ xanh mực,
  tím mận và teal. Giữ màu hồng của lối vào Tự học ở header. Trong bài học,
  teal đánh dấu hành động chính. Không phủ texture lên ảnh cô Vy hoặc bìa sách.
- Tiêu đề lớn của Learning/Books dùng serif hệ thống hỗ trợ tiếng Việt. Nội dung,
  điều khiển và khu giáo viên giữ Be Vietnam Pro. Ký hiệu IPA dùng nhóm font
  riêng của bảng âm. Kiểm tra cả dấu kép trong “tiếng”, “tiến độ” khi đổi font.
- Trang chủ dùng `homepageTheme`/`homepageTokens` riêng: Be Vietnam Pro cả tiêu đề
  và brand, nền trắng `#FFFFFF`, hero/trust/chương trình/phản hồi hồng `#FFF2F6`
  phủ toàn chiều ngang. Chữ `#173D3B`/`#526663`, accent/nút `#AD597F`, hover
  `#94476A`, viền `#E6DFE2`. Không đổi token/theme dùng chung của Learning/Books.
  Ảnh lớp học khung 4:3 bo 10px mobile/12px desktop, không tint. Hai link học liệu
  nằm trong hero, CTA cuộn liên hệ; hồ sơ có hai disclosure. Chương trình/phương
  pháp ba cột mở trên desktop, một cột mobile. Contact trắng, căn giữa; hai nút
  Zalo/Facebook cùng hàng cả mobile. H1 38px mobile, 48–56px desktop; H2 29/36px.
- Tủ sách dành diện tích cho bìa, tách các
  nhóm bằng khoảng trắng. Không thêm trang trí vào vùng xem sách.
- Cú Tím dùng SVG trong `features/ipa/components/Visuals.tsx`, khung 240 × 210,
  thân gần tròn màu mận, bụng kem, tai nghe xanh xám và mỏ cam đất. Giữ mắt
  mở, má hồng nhẹ và nét cong ngắn trên bụng. Dáng nghiêng nhẹ ở trang học,
  dáng thẳng trong điều hướng. Dùng màu phẳng và không lặp chuyển động.

Ứng dụng tải Be Vietnam Pro có glyph tiếng Việt. Body chủ yếu 14–15 px, section
title 17–18 px, page title 20–22 px trên mobile và 24–26 px trên desktop. Admin ưu
tiên weight 400–800 và tránh 900 để không quá nặng; hierarchy phải rõ khi zoom và
trên màn hình hẹp.

## Colors

- Trong Admin, teal là primary action, active navigation, focus accent và progress;
  không dùng purple/violet cho các vai trò này.
- Public Learning, Books và Play cùng dùng teal đậm `#0F766E` cho primary action,
  `#0B625C` cho hover, `#14B8A6` cho accent và các surface pastel dùng chung.
- Mint, sky blue và peach dùng cho grouping/metric/class type của Admin.
- Warm yellow/orange báo cần chú ý hoặc paused/payment due.
- Coral chỉ là accent nhỏ; green dùng cho success/active/paid.
- Màu không được là tín hiệu duy nhất: luôn kèm nhãn, icon hoặc cấu trúc.

## Surfaces và illustration

- Admin dùng grid cơ sở 8 px, cho phép 4 px để tinh chỉnh icon/badge; card padding
  16 px trên mobile và 18–24 px trên desktop; khoảng cách section tương ứng 16–20 px
  và 20–24 px.
- Radius mặc định 12 px, card chính 16 px, banner lớn tối đa 20–24 px. Card dùng
  border rất nhẹ kết hợp shadow/elevation nhất quán, không dùng glow màu.
- Minh họa theo hướng giáo dục thân thiện, có chọn lọc ở greeting banner, sidebar
  desktop hoặc empty state; không phủ minh họa lên mọi card.
- Asset trang trí Admin phải được bundle/local và tối ưu trước khi đưa vào production;
  không gọi API ảnh bên ngoài ở runtime.
- Ảnh chỉ để trang trí dùng `alt=""` và `aria-hidden="true"`; không đặt text quan
  trọng trong ảnh và không dùng ảnh handoff thay icon từ `@mui/icons-material`.

### Nguồn và chất lượng hình ảnh

Khi cần mascot, minh họa hoặc ảnh nền, ưu tiên công cụ tạo ảnh khả dụng như
ImageGen. Có thể dùng SVG tự thiết kế, minh họa có giấy phép hợp lệ hoặc asset
user cung cấp. Không mặc định thay minh họa bằng icon MUI hay emoji. Giữ phong
cách đồng nhất, chọn ảnh giúp hiểu nội dung và tối ưu dung lượng. Không sao chép
mascot, nhận diện thương hiệu khác hay dùng ảnh không rõ quyền sử dụng.
Phải kiểm chứng độ chính xác chuyên môn trước khi dùng ảnh AI để dạy học,
đặc biệt về giải phẫu khẩu hình IPA.

Chỉ đưa asset thực sự dùng trong sản phẩm vào source. Với Homepage, theo
[hướng dẫn thay media](../content/replacing-public-media.md). Mockup, screenshot
và ảnh kiểm tra tạm tuân theo [mục 8 của AGENTS.md](../../AGENTS.md#8-screenshot-và-artifact).

## Motion

Motion phải tiết chế, không có animation liên tục gây phân tâm.
`prefers-reduced-motion` tắt autoplay và transition không thiết yếu nhưng vẫn giữ
điều khiển thủ công.
Anchor trên Homepage dùng smooth scroll, chừa khoảng cho sticky header và trở về cuộn
bình thường khi `prefers-reduced-motion: reduce`.

## Navigation

Chỉ khi `LEGACY_ADMIN_ENABLED = true`, mobile bottom navigation của Admin có
năm mục: Hôm nay, Lịch, Lớp học, Học phí, Học sinh.
Nhãn luôn một dòng, vùng bấm bằng nhau và cộng safe-area bottom. Sticky button nằm
trên navigation. Desktop sidebar giữ cùng thứ tự/nhãn tại breakpoint phù hợp.

Filter dài trên mobile mở trong dialog/bottom sheet; search chính vẫn nhìn thấy trực tiếp.
Date/time dùng native picker, không cố style popup desktop của trình duyệt.
