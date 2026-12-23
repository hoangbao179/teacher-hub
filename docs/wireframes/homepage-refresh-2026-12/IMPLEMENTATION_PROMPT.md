# Prompt triển khai — Codex 6.1 medium

Copy phần dưới vào Codex trong repository teacher-hub:

```text
Triển khai refresh Homepage cô Vy theo wireframe đã bàn giao.

1. Fetch và checkout docs/homepage-refresh-wireframe-2026-12, sau đó tạo nhánh
   feat/homepage-refresh từ nhánh này. Nếu nhánh feature đã tồn tại, kiểm tra HEAD
   và thay đổi đang có trước khi tiếp tục; không reset/ghi đè công việc khác.
   Đọc AGENTS.md và docs/wireframes/homepage-refresh-2026-12/README.md,
   mở homepage-wireframe.html và xem homepage-concept.png trong cùng thư mục.
   HTML + quyết định README giải thích cách triển khai; chữ/dữ liệu thực tế lấy từ
   client/src/content/publicHome.ts. Ảnh concept không phải screenshot đã test.

2. Sửa giao diện / bằng React + MUI hiện có, không dựng lại dự án. Nền trắng,
   hồng #FFF2F6 phủ hết chiều ngang ở hero/trust, chương trình và phản hồi;
   rose #AD597F cho CTA, chữ #173D3B, cùng một màu viền và cùng trục nội dung.
   Dùng Be Vietnam Pro đã có cho tiêu đề, bỏ Times New Roman riêng Homepage.
   Cô lập theme để /hoc và /sach không đổi theo.

3. Giữ header logo/brand, Liên hệ, Học tập; mobile logo + hai điều khiển,
   không hamburger. Hero dùng ảnh covy-image-v2-* hiện có, khung 4:3;
   giữ H1/SEO, hai link Góc tự học/Tủ sách, thêm CTA cuộn #contact.
   Hồ sơ giáo viên gọn hơn, giữ đủ experience/qualifications trong hai disclosure.
   Giữ thứ tự section, bốn trust items, ba chương trình, ba phương pháp,
   địa chỉ duy nhất, danh sách video, ba phản hồi đã xác minh, URL và footer.
   Contact là section trắng toàn chiều ngang; Zalo/Facebook cùng hàng trên mobile.

4. Giữ StudyCarousel: tự trôi, swipe, trước/sau, pause/resume, giảm chuyển động,
   dừng khi tương tác/tab ẩn/ngoài màn hình/đang phát. Giữ player click-to-play,
   ghi nguồn video. Maps có key thì dùng iframe hiện có; không key hoặc lỗi thì
   chỉ thông tin + link Maps, không ô bản đồ giả. Không copy JS mô phỏng từ HTML.
   Không thêm ảnh/claim/review giả, thư viện, API, game, AI hay chức năng mới.

5. Rà HomePage.tsx, PublicHeader.tsx, theme.ts, publicHome.ts và homepage E2E.
   Cập nhật tài liệu Homepage và assertion style/heading phù hợp; không bỏ test
   hành vi để đạt xanh. Không sửa backend, dữ liệu, auth hay deployment.

6. Mở browser, so thiết kế ở 360/390/768/1440px, sửa tràn/cắt chữ, khoảng cách,
   nền và ảnh. Thử menu/anchor/disclosure, carousel/video và hai chế độ Maps;
   smoke /hoc/alphabet, /hoc/ipa, /sach. Chạy typecheck/lint client và targeted
   homepage E2E theo AGENTS; không full suite nếu không có rủi ro mới.
   Commit tiếng Việt khi checks đạt. Không push/merge/deploy. Báo hash, file đổi,
   checks đã chạy và giới hạn chưa kiểm chứng. Nếu hết context, tiếp tục từ diff
   và tài liệu này, không tạo thêm chuỗi report dài.
```
