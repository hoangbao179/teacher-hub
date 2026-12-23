# Homepage cô Vy — wireframe điều chỉnh

**Trạng thái:** đề xuất thiết kế để triển khai, chưa phải giao diện đang chạy hoặc
baseline kiểm thử đã duyệt. Nhánh này chỉ bổ sung tài liệu, không đổi application code.

Đối chiếu với `main` tại `fc4e754c5912cba3989d64b327da10e00e0b4e8c`.
Nội dung, địa điểm, liên hệ và media lấy từ
[`publicHome.ts`](../../../client/src/content/publicHome.ts).

## Bộ bàn giao

- [Ảnh tổng quan desktop và mobile](homepage-concept.png): xem bố cục và hướng màu.
- [Wireframe HTML responsive](homepage-wireframe.html): kích thước, nội dung đầy đủ,
  cách xếp cột và các điều khiển đơn giản. Mở trong trình duyệt sau khi checkout repo;
  GitHub chỉ hiển thị source HTML. Không cần npm install để mở file này.
- [Prompt cho Codex 6.1 medium](IMPLEMENTATION_PROMPT.md).

Ảnh tổng quan được tạo để phác bố cục, không phải screenshot từ ứng dụng. Ảnh có thể
rút gọn hoặc viết sai chữ; dùng nội dung trong source và quyết định bên dưới khi triển khai.
Đặc biệt phản hồi thứ hai thuộc **Mẹ bé N. — Học sinh lớp 6**, không phải Mẹ bé M.
Các đoạn chương trình/phương pháp không được rút xuống chỉ còn một dòng như ảnh.
HTML giữ nội dung đầy đủ và chưa được kiểm tra trực quan trên browser ở phiên bàn giao.

## Những điểm sửa để triển khai được

1. Dùng ảnh `covy-image-v2-*` đang có, giữ nguyên nền lớp học trong ảnh. Không cần
   ảnh mới, tách nền, ảnh lớp học khác hoặc chân dung minh họa. Khung ảnh 4:3, bo 12px;
   mobile bo 10px. Không phủ tint/texture lên ảnh.
2. Giữ header **logo/brand → Liên hệ → Học tập**; mobile giữ logo và hai điều khiển,
   ẩn tên brand như source hiện tại. Không thêm hamburger hay menu mới.
3. Giữ H1 `Cô Vy dạy tiếng Anh tại Huế`, metadata và SEO hiện có. Thêm đúng một nút
   `Trao đổi về lớp học` cuộn tới `#contact`; đây là điều hướng, không phải form đặt lịch.
4. Giữ cả hai lối vào Góc tự học và Tủ sách trong hero, không nhân đôi thành section
   lớn. Mobile vẫn xếp copy → ảnh → hai liên kết như layout hiện tại.
5. Giữ đủ bốn trust items. Chúng nằm trên cùng nền hồng của hero, không có dải xanh riêng.
6. Hồ sơ giáo viên không mất dữ liệu: hiển thị biography và hai điểm chuyên môn có sẵn;
   toàn bộ mảng `experience` và `qualifications` nằm trong hai disclosure mở/đóng.
   Heading đề xuất `Cô Uyên Vy` lấy từ `teacherName`, không đổi tên nguồn.
7. Địa điểm vẫn là section riêng trước video. Không có Maps key hoặc map lỗi: chỉ
   thông tin địa điểm và liên kết Maps, **không có ô bản đồ giả hoặc ô trống**.
8. Video là nguồn tham khảo bên ngoài; giữ mô tả kênh, danh sách video và logic player.
   Phản hồi dùng đúng ba mục đã xác minh, không sửa người viết/khối lớp hoặc tự thêm đánh giá.
9. Liên hệ là section trắng phủ toàn chiều ngang, nội dung căn giữa. Bỏ hình chữ nhật
   màu kem bên trong container. Hai nút Zalo/Facebook vẫn **cùng một hàng trên mobile**.

## Màu và typography riêng Homepage

| Thành phần | Giá trị mục tiêu |
| --- | --- |
| Canvas, header, nội dung, liên hệ | `#FFFFFF` |
| Hero + trust, chương trình, phản hồi | `#FFF2F6` — cùng một màu, phủ toàn section |
| Chữ chính | `#173D3B` |
| Chữ phụ | `#526663` |
| Nút chính, accent | `#AD597F` |
| Hover nút chính | `#94476A` — không làm nhạt màu chữ/nút |
| Viền card phản hồi | `#E6DFE2` — một màu dùng chung |
| Font | Be Vietnam Pro đã có, gồm cả tiêu đề và brand Homepage |
| Radius | Nút 8px; ảnh/card 10px mobile, 12px desktop |

Không thay `publicUiTokens.displayFont`, palette hoặc theme dùng chung rồi khiến
`/hoc` và `/sach` đổi theo. Tách token/theme Homepage hoặc override theo variant
Homepage. Header dùng chung chỉ đổi diện mạo khi `active="home"`; giữ hành vi menu.
Không thêm font, framework hoặc dependency. HTML sử dụng sans-serif hệ thống dự
phòng khi mở riêng; ứng dụng phải dùng Be Vietnam Pro hiện có và kiểm tra dấu tiếng Việt.

## Kích thước và responsive

| Thuộc tính | Desktop ≥1024px | Mobile <768px |
| --- | --- | --- |
| Nội dung | Max 1152px, căn giữa | Gutter 16px mỗi bên |
| Header | Khoảng 68px | 56px; không hamburger |
| Padding section | Khoảng 64px | 40px |
| Hero | 2 cột, gap 48px; text/ảnh gần 1:1 | Copy → ảnh 4:3 → 2 liên kết xếp dọc |
| H1 | 48–56px, line-height khoảng 1.13 | 38px, cho xuống dòng tự nhiên |
| H2 | 32–36px | 28–30px |
| Body | 15–17px | 15–16px |
| Trust | 4 cột | 2 × 2; không cắt nhãn |
| Chương trình, phương pháp | 3 cột mở | 1 cột; giữ summary/topics |
| Carousel video | 3 mục; tablet 2 | 1 mục + phần mục kế tiếp |
| Carousel phản hồi | 2 mục từ 768px | 1 mục |
| Zalo/Facebook | Cùng hàng; max khoảng 440px | Cùng hàng; touch target ≥44px |

Tablet 768–1023px: giảm khoảng cột, trust bốn cột nếu đủ; chương trình và phương
pháp không ép chữ quá hẹp. Cho phép breakpoint thực tế khác HTML khi cần tránh
overflow, nhưng phải giữ màu, trục nội dung và phân cấp đã đề xuất. Không dùng
`overflow-x:hidden` để che lỗi kích thước; clip chỉ ở viewport carousel.

## Thứ tự section và nội dung

Giữ nguyên thứ tự ID hiện có để không gây hồi quy anchor/test:

`hero → trust → about → programs → method → locations → videos → feedback → contact`.

- Hero: nội dung hiện tại, ảnh local, hai resource links và CTA xuống liên hệ.
- About: tên + biography; hai disclosure hiện đầy đủ thông tin khi mở.
- Programs: heading đề xuất `Lớp học phù hợp với con`; ba chương trình hiện tại.
- Method: `Rõ ràng, vừa sức, đúng mục tiêu`; giữ ba phương pháp hiện tại.
- Locations: tên, địa chỉ đầy đủ, nhận dạy tại nhà học sinh, note và CTA Maps.
- Videos: heading đề xuất `Luyện nghe qua video tham khảo`; không ngụ ý video của cô Vy.
- Feedback: giữ heading `Những thay đổi phụ huynh nhận thấy` và dữ liệu đã xác minh.
- Contact: giữ heading/copy/URL hiện tại; footer nguyên văn
  `2026 — từ người hâm mộ cô Vy, with love ❤️`.

## Phân biệt HTML tài liệu và ứng dụng thật

- HTML chứa snapshot nội dung từ source, không phải CMS/data source mới. Không import
  HTML hoặc PNG vào application. Khi triển khai vẫn render từ `publicHome.ts`.
- Link học liệu trong HTML trỏ về website để mở được từ tài liệu; ứng dụng vẫn dùng
  React Router và các path `/hoc`, `/hoc/alphabet`, `/hoc/ipa`, `/sach` hiện có.
- Video HTML dùng thumbnail trung tính có ghi nguồn, click mở YouTube. **Ứng dụng
  vẫn giữ thumbnail thật + iframe click-to-play + fallback**, không đổi thành placeholder.
- Carousel HTML chỉ là mô phỏng duyệt nội dung, mặc định tạm dừng để xem wireframe.
  Không dùng code này thay `StudyCarousel`; ứng dụng phải giữ tự trôi liên tục,
  swipe, previous/next, pause/resume và các điều kiện tạm dừng hiện có.
- Mở HTML với `?map=1` để xem bố cục map đã cấu hình. Ô được ghi rõ là wireframe,
  không gọi Google, không chứa API key. Ứng dụng dùng `showMap` và cơ chế xử lý lỗi hiện có.
- Icon vẽ trong tài liệu chỉ để hiểu vai trò. Ứng dụng dùng `@mui/icons-material` đã có.

## Phạm vi source dự kiến cho bước triển khai

- `client/src/pages/HomePage.tsx`: composition, nền section, font, spacing, disclosure.
- `client/src/components/PublicHeader.tsx`: styling riêng Homepage nếu cần; không đổi menu/routes.
- `client/src/theme.ts`: chỉ bổ sung token/theme riêng Homepage nếu cần, không sửa giá trị chung.
- `client/src/content/publicHome.ts`: nhãn heading đã nêu nếu cần; giữ dữ liệu/chứng chỉ/URL/media.
- `client/scripts/public-homepage.e2e.mjs`: cập nhật assertion về style/heading đã đổi,
  giữ mọi assertion hành vi, carousel, dữ liệu, Maps, SEO và routes.
- `docs/features/public-homepage.md`, phần Homepage của `docs/design/ui-guidelines.md`:
  cập nhật theo kết quả thực tế **khi có implementation**. Chưa mô tả đề xuất như đã chạy.

Không sửa backend, database, auth, deployment hoặc mở lại module đang ẩn.
Không thêm trò chơi, AI, tài khoản học sinh, form lead, học phí hay lịch đặt chỗ.

## Kiểm tra trước khi coi implementation hoàn tất

1. Đọc AGENTS và source mới nhất trên nhánh đang làm. Tạo feature branch từ nhánh
   tài liệu; không ghi code vào main hoặc xóa baseline cũ.
2. Xem ứng dụng ở 360, 390, 768 và 1440px; so với HTML và quyết định trong README.
   Nền section phủ viewport, cùng trục nội dung, ảnh không méo, không tràn ngang.
3. Kiểm tra menu bằng chạm/bàn phím/Escape; CTA anchor; disclosure; hai link học liệu;
   Zalo/Facebook; carousel và player; Maps cả có/không key và map lỗi.
4. Kiểm tra `/hoc`, `/hoc/ipa`, `/hoc/alphabet`, `/sach` không bị đổi màu/font ngoài scope.
5. Chạy typecheck/lint client và targeted homepage E2E. Không chạy full suite hay đổi
   CI chỉ vì thay màu/bố cục. Nếu targeted check phát hiện rủi ro mới, xử lý đúng AGENTS.

## Kiểm tra của nhánh tài liệu

Chỉ kiểm tra cấu trúc HTML/CSS/JavaScript, nội dung đối chiếu source, đường dẫn
asset/tài liệu và diff. Không chạy build/test ứng dụng vì không đổi application code.
Chưa có kết quả browser ở desktop/mobile: cloud browser không kết nối localhost;
Chromium của môi trường thiếu binary và tải binary bị HTTP 403. Không coi PNG concept
là bằng chứng HTML đã render đúng. Cần hoàn thành kiểm tra trực quan ở bước triển khai.
