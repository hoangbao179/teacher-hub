# IPA-LAB · Ranh giới dữ liệu và tài nguyên

## Task level

Level 3. Trang công khai dùng micro, thêm Worker WebAssembly, tải trọng số từ bên ngoài và lưu kết quả trên thiết bị dùng chung.

## Problem và Decision

Học sinh cần nghe và tự kiểm tra mà không cần tài khoản. Chỉ khởi động MediaRecorder khi người học yêu cầu. Bản thu ở RAM, Object URL chỉ dùng để nghe lại, không tạo endpoint upload. Worker nhận mono 16 kHz và mục tiêu tĩnh. Không dùng nhận dạng văn bản để suy luận lỗi phát âm. Thiếu bằng chứng ở âm rời nên chỉ tự nghe. Các tình huống mất mạng, thiếu bộ nhớ hoặc lỗi model không khóa chức năng thu và nghe lại.

## Changes và vận hành

- Chỉ khi bấm chấm, trình duyệt tải WASM cùng origin và hai file công khai từ Hugging Face qua CORS, không kèm credentials. Nhà cung cấp tài nguyên có thể thấy IP và thông tin mạng. Không gửi bản thu hoặc điểm. Cache Storage pronunciada-1 phân biệt bằng URL có revision. Không coi cache là bền vững.
- Yêu cầu HTTPS hoặc localhost cho micro. Giao diện và đường dẫn công khai giữ nguyên ngoài entry Góc học và nhánh IPA. Không sửa Caddy, Nginx, Docker, auth hoặc database. File WASM làm tăng khoảng 13.2 MB tài sản chưa nén mỗi bản Web, không có model trong image. Cần tính thêm layer và các bản cũ khi phát hành. Inference không sử dụng RAM API.
- localStorage covy.ipa.en-US.v1 chỉ dành cho tiến độ dùng chung trong một hồ sơ trình duyệt. Nút reset không xóa cache model hoặc dữ liệu học từ vựng.

## Verification và Documentation updated

[Đặc tả và số đo](../../features/public-ipa-learning.md) ghi phiên bản, nguồn, kiểm thử, giới hạn và bước tiếp theo. [Trạng thái](../../implementation/status.md) phân loại DEVELOPING. E2E kiểm tra không tải AI trước hành động, từ chối micro, dừng track, hủy Worker và dùng cache sau khi chặn mạng model. Cập nhật kiểm tra điều hướng Góc học theo PublicHeader hiện hành, giữ kiểm tra không gọi API quản trị.

## Rollback

Revert commit tính năng trên nhánh phù hợp, build lại Web và xác minh /hoc, /sach và sitemap. Không có migration. Dữ liệu trình duyệt cũ sẽ không được sử dụng. Nếu cần xóa, dùng reset trước rollback hoặc xóa đúng key và hai URL cache của revision, tránh xóa dữ liệu khác cùng origin.

## Remaining risks

Giọng đọc và codec tùy thiết bị. Trình duyệt có thể thu hồi tab do thiếu RAM. Điểm AI không phải đánh giá chuyên môn. Không xác nhận sẵn sàng production hoặc khả năng chấm giọng trẻ từ PoC Windows.
