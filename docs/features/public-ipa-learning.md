# Pronunciation Lab · Luyện phát âm cùng cô Vy

Mục tiêu là học và tự luyện en-US miễn phí ở /hoc/ipa cho lớp 1–9, không tài khoản, không gửi bản thu. Chỉ lưu tiến độ cục bộ.

## Kiểm chứng IPA-01 · DONE

Chromium Windows, Playwright, một luồng, file phục vụ từ đĩa qua route local. npm pronunciada 1.4.0 (Apache-2.0), model.onnx 52.324 MB và pronunciada-en.bin 9.589 MB ở Hugging Face Space kimitonatsu/pronunciada revision 72972cb12db1f08c947906f96cade9fca1afb680. ZIPA của Zhu et al. CC BY 4.0, xem NOTICE upstream. Tải local và khởi tạo 1.99–2.17 s. performance.memory.usedJSHeapSize làm tròn 199 MB, không bao gồm đầy đủ WASM và RSS. Upstream ước tính khoảng 300 MB khi chấm.

- samples/en.wav và en.target.json cùng revision, nguyên bản 99.26 (1319 ms), cắt nửa sau 37.32 (667 ms), từ cuối omitted. Chưa xác nhận attribution riêng của clip Space này, không phân phối. Dùng mẫu speechocean762 ghi công bên dưới làm bằng chứng chính.
- Windows SAPI “I see a cat” 92.99 (359 ms), đổi thành dog 61.25, bỏ a cat 48.14. Cả hai đánh dấu cat omitted. Im lặng và nhiễu trắng 0.01/100. cat riêng 96.33, ee nhắm /i/ 97.37 nhưng chỉ khớp 40 ms. Không chứng minh độ chính xác cho âm rời hay giọng trẻ. Chỉ dùng điểm tham khảo từ/cụm/câu, không suy đoán âm thay thế. Bản WASM dùng sentence model cho từ đơn.
- Tham khảo [Pronunciada](https://github.com/moglearn/pronunciada) core.py, cpp/npm, [Schwa](https://github.com/Nico-Sanchez/schwa) src/logic.js (chọn vòng ôn), [Cadence](https://github.com/pstepanovum/Cadence) PracticeLesson (MIT, hàng đợi), [accent-coach](https://github.com/albertzhangz10/accent-coach) ScoreDisplay (CC BY-NC-SA, gợi ý từng âm). Không sao chép mã, học liệu hoặc hình ảnh của các ứng dụng. Schwa có giấy phép MIT ở data, không mặc định áp dụng cho toàn repo.
- Baseline Vite index 258.80 kB, gzip 80.98 kB, 177 trang prerender.

## Chuẩn học liệu · IPA-02

41 mục học, gồm 10 nguyên âm đơn kể cả schwa, 2 âm có màu r, 5 nguyên âm đôi và 24 phụ âm. Đây là phân nhóm sư phạm, không khẳng định số âm vị duy nhất. Tham khảo [bảng 5, NPTEL](https://archive.nptel.ac.in/content/storage2/courses/109106085/downloads/03-%20Phonetics%20and%20Phonology-%20week%203.pdf#page=8) và đối chiếu CMUdict en của Pronunciada. Phiên âm rộng. Model có g, l̴ và ɜ˞. Ký hiệu sư phạm tương ứng là /ɡ/, /l/ và /ɝ/ hoặc /ɚ/ theo trọng âm. STRUT trong cup được model biểu diễn bằng ə kèm biến thể ʌ. Cho phép cot–caught merger và dạng yếu can. Flap [ɾ] là biến thể /t, d/, không tách thành bài riêng. Ví dụ và hình SVG tự soạn, targets sinh từ Pronunciada và CMUdict, tách giọng hiển thị en-US khỏi mã en của model. Khi bổ sung en-GB cần bộ mục tiêu riêng.

## Luồng học

Mục Tiến độ và ôn tập chia 41 âm thành tám chặng theo thứ tự nhóm trong
catalog. Mỗi chặng hiển thị số bài trong `steps.done` trên tổng số bài của
nhóm, mở bài đầu tiên chưa hoàn thành hoặc bài đầu nhóm để ôn khi đã học đủ.
Các liên kết ôn từng từ đã hoàn thành vẫn có sẵn. Chọn chặng không tự đánh
dấu hoàn thành hay thay đổi cách lưu tiến độ.

Trang `/hoc/ipa` gợi ý bài chưa hoàn thành đầu tiên và cho học tiếp kể cả khi chưa chấm. Giữ `/hoc/ipa`, bảng và bài `/hoc/ipa/sound/:slug`. Chuyển giữa 17 nguyên âm và 24 phụ âm để xem tám nhóm. Trong bài, chọn Chậm, Bình thường hoặc Nhanh để đổi tốc độ. Chạm trực tiếp một trong ba từ để nghe riêng và xem nghĩa. “Nghe các ví dụ” phát từ gốc và hai từ bổ sung theo thứ tự, nghỉ 700 ms giữa các từ. Nghe riêng, đổi mục, tốc độ hoặc trang sẽ hủy lượt. Khi từ thay đổi, thẻ chữ thay cho hình của từ gốc. Hình [Fluent Emoji](../../client/public/ipa/art/LICENSE.txt) lưu cục bộ theo giấy phép MIT. Các nhóm Từ, Câu và Phân biệt dùng chung vùng nghe, có nút chuyển thủ công. Học liệu nghe thêm nằm trong examples.ts, mỗi bài thêm hai từ và một câu. Đối chiếu cách đọc Mỹ theo [CMUdict](https://github.com/cmusphinx/cmudict). Giữ từ mẫu gốc làm khóa bài và mục tiêu AI. Các từ nghe thêm không ghi tiến độ của bài khác. Một số giọng Mỹ không phân biệt /ɑ/ và /ɔ/.

Học sinh nhìn, bắt chước theo lời chỉ dẫn riêng của âm, cảm nhận rung ở cổ và nghe lại. Mẹo của cô Vy mở thêm thông tin về vị trí phát âm và lỗi thường gặp. Xem [Essentials of Linguistics, chương 3](https://ecampusontario.pressbooks.pub/essentialsoflinguistics2/chapter/3-5-describing-vowels/). Dùng video [Sounds American](https://www.youtube.com/@SoundsAmerican/videos) để xem khẩu hình. Khi bấm xem, dừng phát mẫu và mở trình phát youtube-nocookie.com trong hộp thoại. Đóng hộp thoại sẽ gỡ trình phát. Có liên kết mở trực tiếp khi nhúng bị chặn. Các máy chủ ngoài có thể nhận địa chỉ IP khi tải tài nguyên. Học sinh tự đánh dấu hoàn thành và nhận sao.

Bảng, bài học và phòng luyện dùng chung tốc độ 0,75 / 1 / 1,25 trong lần mở IPA. Bấm lại để dừng. 38/41 từ mẫu và bad, tin, right, pull có bản đọc Ogg gốc, tải theo yêu cầu. [Danh sách nguồn và điều khoản từng file](../../client/public/ipa/credits.txt). Còn thiếu pool, sip, fan. Web Speech ưu tiên giọng cục bộ en-US cho mục thiếu, cụm và câu, hoặc khi trình duyệt không phát được Ogg. Không đọc ký hiệu. Cả 41 âm rời chưa có bản thu riêng được duyệt. [Điều khoản IPA](https://www.internationalphoneticassociation.org/content/ipa-recordings-copyright) giới hạn mục đích sử dụng.

`/hoc/ipa/games` có ba trò, mỗi lượt năm câu. Nghe chọn hình và phân biệt sheep/ship, bed/bad, light/right dùng bản thu cố định, cần giải mã Ogg và nghe hết trước khi chọn. Chưa mở các cặp thiếu file hoặc khác người đọc. Ghép âm loại từ nhiễu chứa âm đích theo ranh giới âm trong danh mục. Được thử lại tự do.

Thu tối đa 15 giây. Xin quyền sẽ dừng mẫu và bỏ bản thu trước. Bản thu chỉ ở máy, giải phóng khi đổi bài hoặc chế độ. Một Worker khởi tạo khi chấm, hủy khi rời phòng, hủy phân tích, quá 150 giây hoặc nghỉ 60 giây. Cache trình duyệt có thể bị thu hồi. Điểm âm lấy trung bình xác suất các lần xuất hiện trong từ mẫu rồi làm tròn theo thang 100. Không ghi điểm nếu thiếu âm đích, bỏ từ đích hoặc xác suất không hợp lệ. Điểm toàn bài hiển thị riêng. Không suy diễn âm thay thế.

Giữ khóa `covy.ipa.en-US.v1` và hai trường last, history. Đọc tối đa 500 lượt AI hợp lệ, lấy trung bình tối đa 5 lần gần nhất từng âm, dưới 80 gợi ý ôn. Trường tùy chọn steps chứa các tập từ đã xem, nghe hết từ, hoàn thành và thu âm. games lưu số câu đúng ngay lần đầu ở lượt gần nhất mỗi trò. Khi đọc dữ liệu cũ, các tập thiếu mặc định rỗng, lịch sử AI vẫn tính vào số bài đã thu. Không ghi âm thanh vào kho này. Hồ sơ trình duyệt dùng chung sẽ chung tiến độ.

## Tích hợp

- Khi sửa bài, dùng `pronunciada.core.phones_for(text, "en")` 1.4.0 ở môi trường riêng cho từ, “Say + từ” và câu. Giữ biến thể theo vị trí bằng khóa câu#chỉ_số, rồi so sánh JSON với prompts. Đã đối chiếu đủ 123/123 target, không sai khác. Không chạy Python khi build hoặc production. Giấy phép ở client/public/ipa/pronunciada.txt.
- Bước tiếp theo dùng HTTPS trên Android RAM thấp và iOS Safari, xác minh en-US, MediaRecorder, phát lại, memory pressure, thu hồi quyền và chấm khi mạng yếu. Đánh giá giọng trẻ có đồng ý hợp lệ trước khi hiệu chuẩn. Nếu cần âm rời độc lập, phải thu hoặc cấp phép riêng, xác thực model với nhãn chuyên môn. Giữ tự nghe khi chưa đủ bằng chứng.
Mẫu có ghi công cụ thể [speechocean762](https://github.com/moglearn/pronunciada/blob/defd1d6678c1284cec377282aeb7a72b9412a28f/site/samples/ATTRIBUTION.md) CC BY 4.0, test 000240010, người lớn. Chromium local với target thủ công “It was good for me” 78.17 (378 ms), thay good bằng bad trong target 62.20 (307 ms), cắt nửa cuối audio 20.51 (274 ms), im lặng và nhiễu 0.01. Không kết luận model nhận diện được âm thay thế.

## Product Simplification

- [x] CLEAN-01 DONE · audit. CI 49566498566 lỗi test Worker. Google Drive còn cần cho Sheets. Auth, Excel và nghiệp vụ lớp giữ nguyên.
- [x] CLEAN-02 DONE · gỡ PDF và pipeline riêng
- [x] CLEAN-03 DONE · gỡ học từ vựng
- [x] CLEAN-04 DONE · tiến độ IPA
- [x] CLEAN-05 DONE · giao diện
- [x] CLEAN-06 DONE · dọn source
- [x] CLEAN-07 DONE · kiểm thử local, rà diff và lập hồ sơ bàn giao

Không có blocker local. Đã chạy build, typecheck, lint, unit, MySQL Sheets/mật khẩu, E2E trang chủ, sách, IPA và phiên đăng nhập. Dùng `IPA_TEST_WAV` với WAV “cat” khi chạy `npm -w client run test:e2e:ipa` để kiểm chứng inference và cache. Không có WAV thì smoke không chứng minh model chấm được.

Điểm tiếp tục khi bảo trì ở `client/src/features/ipa/pages/IpaLab.tsx`, `storage/progress.ts`, `client/src/features/learning/seo/learningMetadata.ts` và `deploy/nginx.conf`. Đối chiếu CI theo SHA trước khi phát hành. Xem [bàn giao và việc cần duyệt riêng](../changes/2026-12/PRODUCT-SIMPLIFICATION.md).
