# Góc tự học và bảng chữ cái Anh–Mỹ

Góc tự học tại `/hoc` dẫn tới `/hoc/alphabet` và [IPA](public-ipa-learning.md)
tại `/hoc/ipa`. Mỗi chương trình có liên kết học tiếp riêng. Không cần đăng nhập.

- Bảng A–Z cho phép chọn tự do, xem chữ hoa và thường, nghe tên chữ và xem dấu hoàn thành.
- “Nghe toàn bộ A–Z” phát lần lượt 26 tên chữ, tô sáng và cuộn tới chữ đang nghe. “Nghe và nhắc lại” trong bài phát tên chữ rồi từ mẫu. Sau mỗi âm thanh, chờ 700 ms trước mục tiếp theo. Nút Dừng, nghe riêng, chuyển trang hoặc lỗi phát sẽ hủy lượt đang chạy. Nghe không tự đánh dấu hoàn thành.
- Bảng có 4, 6, 7 hoặc 9 cột theo chiều rộng. Mỗi hình có từ mẫu đi kèm. Trong bài, trẻ có thể ghép chữ thường ngay và chọn bài khác mà không cần đánh dấu hoàn thành.
- Mỗi bài từ `/hoc/alphabet/a` tới `/hoc/alphabet/z` tách tên chữ khỏi cách đọc
  trong từ. Nút loa cạnh chữ chỉ phát tên chữ, không đọc câu dẫn.
  Dùng bản thu cục bộ trong [names](../../client/public/alphabet/names/credits.txt).
  Nếu trình duyệt không phát được Ogg, dùng giọng en-US với cách viết đồng âm
  của tên chữ (F → eff, Z → zee), không đọc ký hiệu IPA. Từ mẫu dùng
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
`npm -w client run test:e2e:alphabet`. Test trình duyệt chờ sự kiện phát thực của cả 26 bản thu, kiểm tra đường dẫn, chuyển bài, trò chơi và lưu tiến độ. Chỉ mô phỏng speechSynthesis cho giọng dự phòng và từ mẫu. Cần nghe trực tiếp
trên thiết bị để đánh giá chất lượng giọng.
