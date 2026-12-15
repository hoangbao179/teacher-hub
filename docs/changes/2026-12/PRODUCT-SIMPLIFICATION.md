# Tinh gọn Teacher Hub

## Task level

Level 3 do gỡ API, cấu hình triển khai, quyền trình duyệt và luồng sau đăng nhập. Mốc đối chiếu là `9db152af`.

## Problem

Công cụ PDF và học từ vựng đã ngừng phục vụ nhu cầu sản phẩm. CI 49566498566 dừng tại INVALID_PDF của Worker. Điểm game trước đây có thể làm sai tiến độ nói.

## Decision

Giữ trang giới thiệu và liên hệ, IPA tại /hoc, Tủ sách cùng preview. Chỉ gỡ pipeline của chức năng đã bỏ. Không đổi hosting, tài nguyên VPS, migration hoặc dữ liệu đã lưu. Không suy ra chi phí cloud đã giảm từ việc xóa source.

## Changes

- Gỡ công cụ PDF, Worker, Gateway, PoC, recovery, API, contracts, game, kho từ, giao bài, học liệu và media riêng. Bỏ sharp, qrcode và @types/qrcode ở server. Gỡ các package riêng dùng pdf-lib, pdfjs-dist, @napi-rs/canvas, sharp và Playwright. Giữ Playwright cho kiểm thử web.
- Dùng chung LearningShell và SEO cho IPA. Bỏ game, lọc lịch sử trên thiết bị và gộp ôn tập. Nginx cho phép micro cùng origin và Worker chạy WASM tải model. Bản thu ở trình duyệt.
- /admin/account là đích sau đăng nhập khi giao diện quản trị cũ đóng. Giữ giới hạn đăng nhập sau proxy, mạng ra ngoài cho Google Sheets và truy vấn kết quả từ vựng lịch sử của Sheets.

## Verification

Build shared, server, client production (66 trang), typecheck, ESLint và unit client/server. MySQL riêng chạy 20 ca Google Sheets và mật khẩu. Chromium Windows kiểm tra trang chủ, sách, phiên đăng nhập, IPA từ 360 đến 1440 px. Smoke áp dụng header từ cấu hình Nginx. Mẫu tổng hợp “cat” đạt 97 sau 4969 ms, tải lại chặn Hugging Face dùng cache sau 1905 ms. Không dùng số này để dự báo trên điện thoại. Đã kiểm tra cú pháp Bash, deploy-env, redirect và Compose config bằng giá trị mẫu. Xem [CI theo nhánh](https://github.com/hoangbao179/teacher-hub/actions/workflows/ci.yml?query=branch%3Afeature%2Fipa-pronunciation-lab) cho kết quả theo commit.

## Documentation updated

Cập nhật quy tắc repo, README, trạng thái, đặc tả IPA, OpenAPI, kiến trúc, bảo mật, vận hành và checklist phát hành.

## Tài nguyên cần duyệt riêng

Danh mục theo cấu hình cũ, chưa kiểm kê trực tiếp tài khoản. Chưa ngừng hoặc xóa tài nguyên nào. Trước khi chuyển phiên bản, kiểm tra job đang chạy, ngừng nhận việc mới theo kế hoạch được duyệt, chờ hàng đợi và retry kết thúc, đối chiếu bản sao lưu và thời hạn lưu dữ liệu.

- Project `teacher-hub-pdf`, vùng `asia-southeast1`. Kiểm tra Cloud Run `teacher-pdf-worker`, `teacher-pdf-gateway`, revision, traffic, URL, Cloud Tasks `teacher-pdf-queue`, bucket `teacher-hub-pdf-results-2026` và lifecycle.
- Artifact Registry `teacher-pdf`, hai image cùng tên dịch vụ. Giữ digest cần cho rollback. Rà chi phí log, cảnh báo và lưu trữ.
- Rà IAM hai tài khoản runtime, `teacher-pdf-invoker`, `teacher-pdf-deployer`, quyền actAs, OIDC, WIF, Secret Manager và các phiên bản khóa HMAC. Chỉ thu hồi quyền riêng khi đã kiểm tra phụ thuộc.
- GitHub Actions rà `PDF_DEPLOY_WIF_PROVIDER`, `PDF_DEPLOYER_SA`, `PDF_WORKER_AUTO_PROMOTE_ENABLED`, `PDF_WORKER_AUTO_DEPLOY_ENABLED`, biến và secret PDF, khóa Pixabay. Giữ OAuth Drive/Sheets, GHCR và quyền triển khai website.
- Trên VPS rà `teacher-pdf-recovery.timer` và service tương ứng, script, snapshot readiness, `/opt/teacher-hub/pdf-runtime/`, biến PDF và Pixabay trong env, volume vocabulary-media và bản backup cũ. Không prune volume hay xóa bảng lịch sử.

## Rollback

Trước phát hành giữ cặp image Web/API cũ, cấu hình Compose, env riêng, volume và quyền cloud tương ứng. Nếu cần quay lại, phục hồi đồng bộ bộ cấu hình và image đã xác minh, kiểm tra health, đăng nhập, Sheets và job tồn trước khi bật lại producer. Không chạy down migration. Điểm game đã lọc khỏi localStorage sau lần ghi tiếp theo không được khôi phục tự động.

## Remaining risks

Chưa thử trên VPS, Safari iOS và Android RAM thấp. Model cần mạng lần đầu và giọng mẫu phụ thuộc thiết bị. Điểm tham khảo chưa hiệu chuẩn cho trẻ em.

Đợt sau cần xác nhận nhu cầu xuất và lưu hồ sơ trước khi gỡ admin. Tách đồng bộ Sheets và hàng đợi khỏi luồng ghi trước, sau đó đánh giá lịch dự kiến và nhập Excel. Học sinh, lớp và enrollment liên kết điểm danh, buổi học và chu kỳ học phí. Giữ lịch sử thanh toán bất biến, thử khôi phục backup và đối soát trước mọi thay đổi dữ liệu. Chỉ xét bỏ auth sau khi không còn API riêng tư hoặc tác vụ quản trị.
