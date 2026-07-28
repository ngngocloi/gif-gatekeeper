# Hướng dẫn cài đặt và sử dụng GIF Gatekeeper

GIF Gatekeeper là extension nhắc bạn nghỉ sau khi sử dụng một trang web trong
khoảng thời gian đã đặt. Khi đến giờ nghỉ, extension hiển thị GIF do bạn chọn
trên toàn màn hình kèm đồng hồ đếm ngược.

GIF và các thiết lập chỉ được lưu trong trình duyệt trên máy của bạn, không được
tải lên máy chủ.

<p align="center">
  <img src="images/popup-vi.png" width="364" alt="Giao diện thiết lập GIF Gatekeeper bằng tiếng Việt">
</p>

## Mục lục

- [Tải mã nguồn](#1-tải-mã-nguồn)
- [Cài đặt trên Chrome, Edge, Brave và Cốc Cốc](#2-cài-đặt-trên-chrome-edge-brave-và-cốc-cốc)
- [Cài đặt tạm thời trên Firefox](#3-cài-đặt-tạm-thời-trên-firefox)
- [Thiết lập extension](#4-thiết-lập-extension)
- [Kiểm tra nhanh trong 1 phút](#5-kiểm-tra-nhanh-trong-1-phút)
- [Cách extension hoạt động](#6-cách-extension-hoạt-động)
- [Quyền truy cập và quyền riêng tư](#7-quyền-truy-cập-và-quyền-riêng-tư)
- [Cập nhật hoặc gỡ cài đặt](#8-cập-nhật-hoặc-gỡ-cài-đặt)
- [Xử lý lỗi thường gặp](#9-xử-lý-lỗi-thường-gặp)

## Yêu cầu

- Máy tính có Chrome, Edge, Brave, Cốc Cốc hoặc Firefox.
- Một file GIF hợp lệ có dung lượng không quá **5 MB** nếu muốn dùng hình riêng.
- Không cần cài Node.js và không cần chạy lệnh build.

## 1. Tải mã nguồn

Bạn có thể chọn một trong hai cách sau.

### Cách 1: Tải file ZIP

1. Mở [trang GitHub của GIF Gatekeeper](https://github.com/ngngocloi/gif-gatekeeper).
2. Nhấn **Code**, chọn **Download ZIP**.
3. Giải nén file vừa tải. Thư mục thường có tên `gif-gatekeeper-main`.
4. Mở thư mục và kiểm tra rằng file `manifest.json` nằm ngay bên trong.

Bạn cũng có thể [tải ZIP trực tiếp tại đây](https://github.com/ngngocloi/gif-gatekeeper/archive/refs/heads/main.zip).

### Cách 2: Dùng Git

Mở Terminal và chạy:

```bash
git clone https://github.com/ngngocloi/gif-gatekeeper.git
cd gif-gatekeeper
```

## 2. Cài đặt trên Chrome, Edge, Brave và Cốc Cốc

1. Mở trang quản lý extension:
   - Chrome: nhập `chrome://extensions` vào thanh địa chỉ.
   - Edge: nhập `edge://extensions` vào thanh địa chỉ.
   - Brave: nhập `brave://extensions` vào thanh địa chỉ.
   - Cốc Cốc: mở menu, chọn **Tiện ích** hoặc **Quản lý tiện ích**.
2. Bật **Chế độ dành cho nhà phát triển** (Developer mode).
3. Nhấn **Tải tiện ích đã giải nén** (Load unpacked).
4. Chọn đúng thư mục có file `manifest.json`, không chọn thư mục cha hoặc file
   `manifest.json` riêng lẻ.
5. Sau khi cài xong, mở menu tiện ích trên thanh công cụ và ghim
   **GIF Gatekeeper** để dễ sử dụng.
6. Tải lại các trang web đã mở trước khi cài extension.

> Không xóa hoặc di chuyển thư mục mã nguồn sau khi cài. Trình duyệt cần thư
> mục đó để nạp extension.

## 3. Cài đặt tạm thời trên Firefox

1. Đảm bảo bạn đang dùng Firefox 142 trở lên.
2. Nhập `about:debugging#/runtime/this-firefox` vào thanh địa chỉ.
3. Nhấn **Load Temporary Add-on**.
4. Chọn file `manifest.json` trong thư mục GIF Gatekeeper.
5. Tải lại các trang web đã mở trước khi cài extension.

Đây là cách cài dành cho phát triển nên extension sẽ bị gỡ khỏi Firefox sau khi
đóng hoặc khởi động lại trình duyệt. Khi đó, hãy thực hiện lại các bước trên.

## 4. Thiết lập extension

Nhấn biểu tượng **GIF Gatekeeper** trên thanh công cụ. Giao diện sẽ tự dùng ngôn
ngữ của trình duyệt nếu ngôn ngữ đó được hỗ trợ.

### Bật màn hình nghỉ

Đánh dấu **Hiển thị màn hình nghỉ**. Bỏ dấu chọn nếu muốn tạm ngừng extension mà
không cần gỡ cài đặt.

### Đặt thời gian sử dụng và thời gian nghỉ

- **Số phút trước khi màn hình nghỉ xuất hiện:** từ 1 đến 480 phút. Mặc định là
  10 phút.
- **Thời gian nghỉ:** từ 1 đến 60 phút. Mặc định là 5 phút.

### Chọn trang web áp dụng

Nhập mỗi tên miền trên một dòng hoặc phân tách bằng dấu phẩy, ví dụ:

```text
youtube.com
facebook.com
reddit.com
example.com
```

Bạn có thể nhập cả URL như `https://www.youtube.com/watch?v=...`; extension sẽ
tự lấy tên miền. Một tên miền chính cũng áp dụng cho tên miền con, vì vậy
`youtube.com` sẽ khớp với `www.youtube.com`.

Các trang mặc định gồm `x.com`, `youtube.com`, `facebook.com`, `reddit.com`,
`threads.net` và `bsky.app`. Nhập `twitter.com` sẽ được tự chuyển thành `x.com`.

### Chọn GIF từ máy

1. Nhấn **Chọn GIF từ máy này**.
2. Chọn file GIF có dung lượng tối đa 5 MB.
3. Chờ thông báo **Đã lưu GIF tùy chỉnh** và kiểm tra ảnh xem trước.

GIF được lưu ngay sau khi chọn, không cần nhấn **Lưu** thêm lần nữa. Muốn đổi
GIF, chỉ cần chọn một file khác. Muốn trở lại màn hình nghỉ mặc định, nhấn
**Xóa GIF tùy chỉnh**.

Extension kiểm tra nội dung file, vì vậy đổi đuôi một ảnh JPG hoặc PNG thành
`.gif` sẽ không được chấp nhận.

### Lưu thiết lập

Sau khi chỉnh thời gian, trạng thái bật/tắt hoặc danh sách trang web, nhấn
**Lưu**. Thay đổi sẽ được gửi tới các tab đang mở; nếu chưa thấy tác dụng, hãy
tải lại tab mục tiêu một lần.

## 5. Kiểm tra nhanh trong 1 phút

1. Mở cửa sổ GIF Gatekeeper.
2. Đánh dấu **Hiển thị màn hình nghỉ**.
3. Đặt thời gian sử dụng thành `1` phút và thời gian nghỉ thành `1` phút.
4. Thêm `youtube.com` vào danh sách trang áp dụng.
5. Nhấn **Lưu**.
6. Mở hoặc tải lại `https://www.youtube.com`.
7. Giữ tab YouTube hiển thị và được tập trung trong khoảng 1 phút.

Màn hình nghỉ phải xuất hiện cùng đồng hồ đếm ngược. Nếu đã chọn GIF, GIF đó sẽ
được hiển thị toàn màn hình; nếu chưa chọn, extension dùng màn hình nghỉ mặc
định.

![Màn hình nghỉ mặc định bằng tiếng Việt](images/break-screen-vi.png)

Khi màn hình nghỉ xuất hiện, trang sẽ bị khóa cuộn và video đang phát sẽ tạm
dừng. Bạn có thể chờ hết thời gian hoặc mở cửa sổ extension rồi nhấn
**Kết thúc nghỉ**.

Sau khi kiểm tra, hãy đổi thời gian về mức bạn muốn sử dụng hằng ngày.

## 6. Cách extension hoạt động

- Extension chỉ theo dõi các tên miền có trong danh sách **Trang web áp dụng**.
- Bộ đếm chỉ tăng khi tab mục tiêu đang hiển thị và cửa sổ/tab đó được tập
  trung.
- Khi chuyển sang tab khác hoặc ẩn tab mục tiêu, phiên đếm hiện tại có thể được
  đặt lại. Cơ chế này tránh tính thời gian khi bạn không thực sự xem trang.
- Mỗi tên miền được theo dõi riêng.
- Khi hết giờ nghỉ hoặc bạn nhấn **Kết thúc nghỉ**, bộ đếm bắt đầu lại.

## 7. Quyền truy cập và quyền riêng tư

GIF Gatekeeper không có máy chủ riêng, không gửi GIF, danh sách trang web hay
thiết lập của bạn lên Internet.

Extension sử dụng:

- Quyền truy cập các trang HTTP/HTTPS để nhận biết trang đang mở và hiển thị màn
  hình nghỉ trên trang đã chọn.
- Quyền `storage` để lưu thiết lập và GIF trong bộ nhớ cục bộ của extension.
- Quyền `unlimitedStorage` để có đủ chỗ lưu dữ liệu GIF dạng Base64; giới hạn
  file trong giao diện vẫn là 5 MB.

Dữ liệu thuộc riêng hồ sơ trình duyệt hiện tại và không được đồng bộ giữa các
máy. Khi gỡ extension, trình duyệt sẽ xóa dữ liệu cục bộ của extension, bao gồm
GIF đã lưu.

## 8. Cập nhật hoặc gỡ cài đặt

### Cập nhật nếu đã tải bằng Git

Trong thư mục dự án, chạy:

```bash
git pull
```

Sau đó mở trang quản lý extension, nhấn nút **Tải lại** (Reload) trên thẻ GIF
Gatekeeper và tải lại các tab mục tiêu.

### Cập nhật nếu đã tải bằng ZIP

1. Tải và giải nén bản ZIP mới nhất.
2. Nếu dùng một thư mục mới, gỡ bản unpacked cũ rồi chọn **Tải tiện ích đã giải
   nén** với thư mục mới.
3. Tải lại các tab mục tiêu.

### Gỡ cài đặt

Mở trang quản lý extension, tìm **GIF Gatekeeper** rồi nhấn **Xóa** (Remove).
GIF và thiết lập đã lưu trong extension sẽ bị xóa cùng extension.

## 9. Xử lý lỗi thường gặp

### Không thấy biểu tượng GIF Gatekeeper

Mở menu tiện ích của trình duyệt và ghim GIF Gatekeeper lên thanh công cụ.

### Không thấy màn hình nghỉ

Kiểm tra lần lượt:

1. **Hiển thị màn hình nghỉ** đã được bật.
2. Tên miền hiện tại có trong danh sách trang áp dụng.
3. Bạn đã nhấn **Lưu** sau khi chỉnh thời gian hoặc tên miền.
4. Tab mục tiêu đang hiển thị và được tập trung.
5. Trang đã được tải lại sau khi cài hoặc cập nhật extension.

Extension không chạy trên các trang nội bộ như `chrome://extensions`,
`edge://extensions` hoặc `about:debugging`.

### GIF không được lưu

- Kiểm tra file thực sự là GIF và có dung lượng không quá 5 MB.
- Thử tối ưu hoặc chọn một GIF nhỏ hơn.
- Không dùng file JPG, PNG hay video chỉ được đổi đuôi thành `.gif`.

### Cài extension nhưng trình duyệt báo thiếu `manifest.json`

Bạn đã chọn sai thư mục. Hãy chọn đúng thư mục mà khi mở ra có thể thấy ngay
file `manifest.json`.

### Firefox mất extension sau khi khởi động lại

Đây là hành vi bình thường của **Temporary Add-on**. Mở lại
`about:debugging#/runtime/this-firefox` và nạp lại file `manifest.json`.

## Mã nguồn và báo lỗi

- Mã nguồn: [github.com/ngngocloi/gif-gatekeeper](https://github.com/ngngocloi/gif-gatekeeper)
- Nếu phát hiện lỗi, hãy mở mục
  [Issues](https://github.com/ngngocloi/gif-gatekeeper/issues) và mô tả trình
  duyệt, phiên bản, trang đang sử dụng cùng các bước gây ra lỗi.
