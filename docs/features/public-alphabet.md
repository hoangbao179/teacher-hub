# Góc tự học và bảng chữ cái Anh–Mỹ

Góc tự học tại `/hoc` dẫn tới `/hoc/alphabet` và [IPA](public-ipa-learning.md)
tại `/hoc/ipa`. Mỗi chương trình có liên kết học tiếp riêng. Không cần đăng nhập.

- Bảng A–Z cho phép chọn tự do, xem chữ hoa và thường, nghe tên chữ và xem dấu hoàn thành.
- Mỗi bài từ `/hoc/alphabet/a` tới `/hoc/alphabet/z` tách tên chữ khỏi cách đọc
  trong từ. Giọng en-US đọc “The letter …” để giữ ngữ cảnh tên chữ. Từ mẫu dùng
  bản thu sẵn khi có, còn lại dùng giọng en-US của trình duyệt. Báo lỗi nếu thiếu giọng.
- Phiên âm rộng theo [CMUdict](https://github.com/cmusphinx/cmudict).
  A dùng biến thể tên chữ EY, Z là /zi/. Chú ý C, G có nhiều cách đọc và X trong
  X-ray khác X trong box. Các biến thể giọng địa phương có thể khác bản ghi.
- `/hoc/alphabet/games` có nghe chọn chữ, ghép hoa và thường, tìm từ bắt đầu
  bằng chữ. Câu hỏi chữ đầu dựa trên chính tả. Trò chơi không chấm phát âm,
  không tự đánh dấu bài đã học và không tải mô hình AI.
- `covy.alphabet.en-US.v1` lưu chữ gần nhất và tập chữ đã chủ động hoàn thành
  trong localStorage. Chỉ nhận ký tự a–z, bỏ trùng. Dữ liệu biệt lập với IPA.
- Các trang ổn định được prerender, có canonical và sitemap. Đường dẫn chữ sai
  hiện thông báo, liên kết về bảng và noindex.
- Hình dùng bộ Color của [Microsoft Fluent Emoji](https://github.com/microsoft/fluentui-emoji/tree/main/assets)
  theo [MIT](../../client/public/ipa/art/LICENSE.txt), lưu trong `client/public/alphabet`
  và dùng chung một số hình trong `client/public/ipa/art`. Không tải ảnh từ bên thứ ba lúc học.

Chạy `npm -w client run test:alphabet` và sau khi build chạy
`npm -w client run test:e2e:alphabet`. Test trình duyệt mô phỏng speechSynthesis
để kiểm tra văn bản, chuyển bài, trò chơi và lưu tiến độ. Cần nghe trực tiếp
trên thiết bị để đánh giá chất lượng giọng.
