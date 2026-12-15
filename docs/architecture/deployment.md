# Deployment architecture

Luyện phát âm chạy cục bộ. Worker trình duyệt nhận WASM từ Web và mô hình ghim phiên bản qua HTTPS. Nginx chỉ cho phép micro cùng origin trên web public, phát bản thu qua blob và tải model từ Worker. API giữ mạng egress riêng cho Google Sheets.

Production mục tiêu là một VPS 1 core, 1.5 GB RAM, 15 GB SSD. GitHub Actions build API
và Web song song sau bốn gate quality/integration/smoke/schedule-regression, lưu image trong GHCR rồi triển
khai full commit SHA; VPS chỉ chạy Docker Engine và Compose. Full regression được giữ
ở workflow thủ công riêng và không deploy.

- `caddy`: edge TLS/HTTP3, publish 80/443, khoảng 96 MB.
- `web`: Nginx static và proxy `/api`, `/health`, `/ready`, khoảng 96 MB.
- `api`: một Node process, heap 256 MB, container khoảng 384 MB, DB pool 5.
- `mysql`: MySQL 8, buffer pool 192 MB, tối đa 30 connection, khoảng 512 MB.

MySQL/API/Web dùng network backend nội bộ; Web/Caddy dùng network edge. Chỉ Caddy có
host ports. Volume có tên giữ dữ liệu MySQL và trạng thái certificate/config Caddy. Không
thêm Redis, queue, worker hoặc API replica trong V1.

Mỗi deploy tạo backup trước khi chạy forward-only migration.
Migration chạy đúng một lần trong one-off API container. Rollback tự động chỉ đưa
image về SHA trước, không rollback database/media. Deployment fail-closed khi env mới
không đầy đủ hoặc filesystem còn dưới 1 GiB/10.000 inode; snapshot env được khôi phục
nguyên tử trước khi rollback image để lỗi hết dung lượng không làm mất runtime secrets.
Local image retention xóa các application SHA cũ trước pull nhưng giữ SHA active; sau
readiness giữ đúng SHA mới và một SHA rollback cho từng image API/Web. Cleanup giới hạn
theo repository, không force image còn được container tham chiếu và không tác động MySQL,
Caddy hay image ngoài ứng dụng.
Chi tiết vận hành ở
`docs/operations/production.md` và `docs/operations/backup-and-restore.md`.

Google Sheets dùng template version cố định `v5`. Khi tạo lại nội dung, existing
spreadsheet được nâng cấp tại chỗ: đổi `Nhật ký học tập` thành `Quá trình học tập`, xóa
tab `Tổng quan` và `Ôn từ vựng`, rồi giữ nguyên spreadsheet ID/URL. Chỉ hai tab nghiệp vụ
giống file Excel tải xuống được hiển thị; `_TeacherHub` vẫn ẩn để phục vụ đồng bộ. Mỗi
event lesson cập nhật cả lịch sử và snapshot Học phí để hai tab không lệch nhau.
