# Pronunciation Lab · Luyện phát âm cùng cô Vy

Mục tiêu là học và tự luyện en-US miễn phí ở /hoc/ipa cho lớp 1–9, không tài khoản, không gửi bản thu. Chỉ lưu tiến độ cục bộ. Không thay đổi API, hạ tầng hoặc nghiệp vụ cũ.

## Kiểm chứng IPA-01 · DONE

Chromium Windows, Playwright, một luồng, file phục vụ từ đĩa qua route local. npm pronunciada 1.4.0 (Apache-2.0), model.onnx 52.324 MB và pronunciada-en.bin 9.589 MB ở Hugging Face Space kimitonatsu/pronunciada revision 72972cb12db1f08c947906f96cade9fca1afb680. ZIPA của Zhu et al. CC BY 4.0, xem NOTICE upstream. Tải local và khởi tạo 1.99–2.17 s. performance.memory.usedJSHeapSize làm tròn 199 MB, không bao gồm đầy đủ WASM và RSS. Upstream ước tính khoảng 300 MB khi chấm.

- samples/en.wav và en.target.json cùng revision, nguyên bản 99.26 (1319 ms), cắt nửa sau 37.32 (667 ms), từ cuối omitted. Chưa xác nhận attribution riêng của clip Space này, không phân phối. Dùng mẫu speechocean762 ghi công bên dưới làm bằng chứng chính.
- Windows SAPI “I see a cat” 92.99 (359 ms), đổi thành dog 61.25, bỏ a cat 48.14. Cả hai đánh dấu cat omitted. Im lặng và nhiễu trắng 0.01/100. cat riêng 96.33, ee nhắm /i/ 97.37 nhưng chỉ khớp 40 ms. Không chứng minh độ chính xác cho âm rời hay giọng trẻ. Chỉ dùng điểm tham khảo từ/cụm/câu, không suy đoán âm thay thế. Bản WASM dùng sentence model cho từ đơn.
- Tham khảo [Pronunciada](https://github.com/moglearn/pronunciada) core.py, cpp/npm, [Schwa](https://github.com/Nico-Sanchez/schwa) src/logic.js (chọn vòng ôn), [Cadence](https://github.com/pstepanovum/Cadence) PracticeLesson (MIT, hàng đợi), [accent-coach](https://github.com/albertzhangz10/accent-coach) ScoreDisplay (CC BY-NC-SA, gợi ý từng âm). Không sao chép mã, học liệu hoặc hình ảnh của các ứng dụng. Schwa có giấy phép MIT ở data, không mặc định áp dụng cho toàn repo.
- Baseline Vite index 258.80 kB, gzip 80.98 kB, 177 trang prerender.

## Chuẩn học liệu · IPA-02

41 mục học, gồm 10 nguyên âm đơn kể cả schwa, 2 âm có màu r, 5 nguyên âm đôi và 24 phụ âm. Đây là phân nhóm sư phạm, không khẳng định số âm vị duy nhất. Tham khảo [bảng 5, NPTEL](https://archive.nptel.ac.in/content/storage2/courses/109106085/downloads/03-%20Phonetics%20and%20Phonology-%20week%203.pdf#page=8) và đối chiếu CMUdict en của Pronunciada. Phiên âm rộng. Model có g, l̴ và ɜ˞. Ký hiệu sư phạm tương ứng là /ɡ/, /l/ và /ɝ/ hoặc /ɚ/ theo trọng âm. STRUT trong cup được model biểu diễn bằng ə kèm biến thể ʌ. Cho phép cot–caught merger và dạng yếu can. Flap [ɾ] là biến thể /t, d/, không tách thành bài riêng. Ví dụ và hình SVG tự soạn, targets sinh từ Pronunciada và CMUdict, tách giọng hiển thị en-US khỏi mã en của model. Khi bổ sung en-GB cần bộ mục tiêu riêng.

## Trạng thái bàn giao

Các đường dẫn dưới đây tương đối với `client/src/features/ipa/`. DONE áp dụng cho phạm vi kiểm chứng trên Chromium Windows.

| Mốc | Trạng thái | Kết quả |
| --- | --- | --- |
| IPA-01 | DONE | PoC WASM, giới hạn và benchmark ở trên |
| IPA-02 | DONE | content/catalog, lexicon, targets và routes. Mẫu giọng en-US trong từ và câu qua Web Speech, không có bộ audio âm rời độc lập |
| IPA-03 | DONE | pages/IpaLab, components/Chart và Visuals. Trang chủ, bảng và 41 bài ở /hoc/ipa/sound/:slug dùng từ mẫu làm slug |
| IPA-04 | DONE | hooks/useRecorder, audio/recorder và ai/provider, worker. Thu tối đa 15 giây, một Worker mỗi phiên luyện, hủy khi đổi chế độ hoặc rời trang |
| IPA-05 | DONE | pages/Practice và ai/feedback. Điểm toàn bài, từ, âm, đoạn nghe gần đúng và gợi ý. Không xác định âm thay thế |
| IPA-06 | DONE | games/Game. Năm câu mỗi vòng, chọn từ nghe được, chọn phiên âm, ghép âm với từ, chuyển sang thử nói |
| IPA-07 | DONE | storage/progress và pages/Progress. Lưu 500 lượt gần nhất, trung bình tối đa 5 điểm mỗi âm, ôn dưới 80%, chuỗi ngày UTC+7, số lượt đạt 100 và reset |
| IPA-08 | IN_PROGRESS | Đã kiểm tra build, SEO, mobile giả lập và cache. Chưa kiểm chứng thiết bị di động thật hoặc hiệu chuẩn giọng trẻ |

## Tích hợp và cách kiểm tra

- Mốc gần nhất IPA-07 trên nhánh `feature/ipa-pronunciation-lab`. Bắt đầu từ App.tsx, entry-server.tsx, learning/seo/learningMetadata.ts và pages/IpaLab.tsx. /hoc/ipa và /chart cùng các bài học vào sitemap. /practice, /listen, /games, /progress và /review là noindex. Không truy cập micro hay tạo Worker lúc prerender.
- Khi sửa bài, dùng `pronunciada.core.phones_for(text, "en")` 1.4.0 ở môi trường riêng cho từ, “Say + từ” và câu. Giữ biến thể theo vị trí bằng khóa câu#chỉ_số, rồi so sánh JSON với prompts. Đã đối chiếu đủ 123/123 target, không sai khác. Không chạy Python khi build hoặc production. Giấy phép ở client/public/ipa/pronunciada.txt.
- Chạy `npm -w client run build`, `npm -w client run test:ipa` và `npm -w client run test:e2e:ipa`. Đặt IPA_TEST_WAV đến WAV tổng hợp đọc “cat” để kiểm tra inference và cache thật. Không có WAV chỉ kiểm tra UI và thu âm. Unit IPA và learning 24/24. Typecheck, build, E2E IPA và regression public-learning đạt trên Windows. Vite cảnh báo externalize module Node trong nhánh tương thích của Emscripten, Worker Chromium vẫn chạy. Đã review Chromium 360/390/430/1440 px, từ chối quyền, dừng track, hủy Worker, lưu và reset tiến độ. Không có POST trong smoke.
- Vite 220 trang. JS chính 260.84 kB, gzip 81.71 kB (+0.73 kB gzip). IPA lazy 38.66 kB JS và 4.45 kB CSS. Worker 49.47 kB, WASM 13.20 MB. Lần đầu từ bấm chấm tới điểm 97 mất 4919 ms gồm tải mạng, khởi tạo và inference, timer UI 50 ms chạy 98 lần. Tải lại trang và chặn HF, cache vẫn hoạt động trong 1900 ms. Không coi đây là benchmark VPS hay điện thoại.
- Bước tiếp theo dùng HTTPS trên Android RAM thấp và iOS Safari, xác minh en-US, MediaRecorder, phát lại, memory pressure, thu hồi quyền và chấm khi mạng yếu. Đánh giá giọng trẻ có đồng ý hợp lệ trước khi hiệu chuẩn. Nếu cần âm rời độc lập, phải thu hoặc cấp phép riêng, xác thực model với nhãn chuyên môn. Giữ tự nghe khi chưa đủ bằng chứng.


Mẫu có ghi công cụ thể [speechocean762](https://github.com/moglearn/pronunciada/blob/defd1d6678c1284cec377282aeb7a72b9412a28f/site/samples/ATTRIBUTION.md) CC BY 4.0, test 000240010, người lớn. Chromium local với target thủ công “It was good for me” 78.17 (378 ms), thay good bằng bad trong target 62.20 (307 ms), cắt nửa cuối audio 20.51 (274 ms), im lặng và nhiễu 0.01. Không kết luận model nhận diện được âm thay thế.
