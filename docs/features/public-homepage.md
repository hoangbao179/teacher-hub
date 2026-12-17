# Public Homepage

Trang `/` giới thiệu **Lớp tiếng Anh cô Vy** tại Huế. Trang không cần đăng nhập,
không gọi API quản trị và không công khai học phí.

## Nội dung và cấu trúc

- `client/src/content/publicHome.ts` là source of truth cho nội dung, liên hệ,
  địa điểm, chương trình và đường dẫn media của Homepage.
- Homepage marketing chỉ giới thiệu dịch vụ dạy học sinh lớp 1–9, gồm tiểu học và
  THCS. Điều hướng gồm logo về trang chủ, Liên hệ và menu Học tập ở ngoài cùng bên phải. Menu mở bằng phím hoặc chạm, dẫn thẳng đến bảng A–Z, IPA và Tủ sách. Thẻ Góc tự học trên trang chủ vẫn dẫn đến `/hoc`. Escape, chọn mục hoặc nhấn bên ngoài sẽ đóng menu.
- Homepage có đúng một H1: `Cô Vy dạy tiếng Anh tại Huế`.
- Hero có hai liên kết học liệu duy nhất dẫn tới `/hoc` và `/sach`; không lặp lại hai
  CTA này thành section lớn phía dưới.
- Nội dung công khai gồm hero, hồ sơ giáo viên, ba nhóm chương trình, phương pháp,
  hình thức và địa điểm học, video tham khảo, phản hồi phụ huynh và liên hệ.
- Ba nhóm chương trình gồm tiếng Anh nền tảng, tiếng Anh THCS và luyện thi theo
  mục tiêu.
- Testimonial chỉ dùng phản hồi ẩn danh dựa trên chia sẻ thực tế đã được chủ
  website xác nhận; hiển thị một hoặc hai phản hồi trên nền xanh toàn chiều rộng, không dùng avatar
  giả, số sao, điểm số hoặc review schema. Tự chuyển được tắt khi người dùng bật
  `prefers-reduced-motion`.
- Video hiển thị một phần mục kế tiếp trên điện thoại, hai mục từ 768 px và ba mục từ 1024 px. Các thẻ trôi liên tục theo vòng, phản hồi chậm hơn video. Có thể vuốt, lùi, tiến hoặc tắt tự chuyển. Dừng khi ngoài màn hình, tab ẩn, có tương tác, focus bàn phím hoặc đang mở video. Chế độ giảm chuyển động chỉ cho chuyển thủ công. Gỡ trình phát khi đổi trang video.
- Video hiện tại là tài liệu tham khảo bên ngoài, không được mô tả là video hoặc
  phương pháp giảng dạy do cô Vy thực hiện. Iframe YouTube chỉ tải sau tương tác.

## Liên hệ và địa điểm

- Zalo: `https://zalo.me/0971697759`.
- Facebook: `https://www.facebook.com/uyenvy.le.12`.
- Học sinh có thể học tại nhà cô Vy ở `101 Kiệt 245 Bùi Thị Xuân, Huế`.
- Cô Vy cũng nhận dạy tại nhà học sinh trong khu vực Huế.
- Phụ huynh liên hệ trước để trao đổi lịch và hình thức học phù hợp.
- External link dùng `noopener noreferrer`; địa chỉ luôn có text crawlable.

## SEO và accessibility

Metadata public, canonical, Open Graph, Twitter và JSON-LD `@graph` có sẵn trong
`client/index.html`. Graph chỉ gồm `WebSite`, `LocalBusiness` và `Person`, không
có review/rating. Title, description và `LocalBusiness.description` cùng mô tả
dịch vụ Tiếng Anh lớp 1–9 tại Huế, không quảng bá dịch vụ mầm non. `RouteMetadata`
chỉ chuyển metadata sang `noindex` cho route admin sau khi SPA chạy.

Build client prerender riêng route `/` vào `client/dist/index.html`; admin vẫn
là SPA. Nginx gửi `X-Robots-Tag: noindex, nofollow, noarchive` cho `/admin` và
`/admin/*`.

Trang giữ heading tuần tự, landmark, focus-visible, touch target phù hợp, ảnh
responsive có kích thước cố định và không có page-level horizontal scroll tại
các viewport 360–430 px.

Header dùng logo/brand làm đường về `/`, không render nút `Trang chủ` riêng và
không đổi màu/nền brand khi tương tác. Homepage chỉ có hai text link `Liên hệ` và
`Quản trị` ở mọi viewport. Header `/hoc` và `/sach` có section switcher cùng text
link `Quản trị`; chỉ section active được dùng nền nhấn mạnh.

Footer công khai giữ nguyên:
`2026 — từ người hâm mộ cô Vy, with love ❤️`. Link quản trị chỉ nằm ở header.

## V19A — Một cơ sở và Google Maps

Homepage trình bày một cơ sở duy nhất, coi nhận dạy tại nhà học sinh là dịch vụ
và hỗ trợ Google Maps Embed tùy chọn. Khi không có API key, section chỉ hiển thị
một location card với link mở Maps, không dựng fallback panel lặp địa chỉ.
Structured data dùng cùng địa chỉ/map URL và không có review/rating giả. Chi tiết xem
[Homepage một cơ sở và Google Maps](public-homepage-single-location-google-maps.md).
