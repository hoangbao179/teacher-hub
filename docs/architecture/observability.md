# Observability

Ứng dụng dùng JSON log hiện có, không thêm metrics stack riêng cho V1. Mọi request có
`x-request-id`, method, path đã redact, status và duration; error log chỉ có error
class/code an toàn.

Không ghi token, tên học sinh, bản thu hoặc điểm IPA vào log. Theo dõi 4xx/5xx, lỗi đồng bộ Sheets, bộ nhớ và dung lượng đĩa.
