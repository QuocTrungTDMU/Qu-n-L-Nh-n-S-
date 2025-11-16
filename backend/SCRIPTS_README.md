# 🛠️ SCRIPTS QUẢN LÝ NHÂN VIÊN

Các script tiện ích để kiểm tra và sửa dữ liệu nhân viên trong hệ thống.

---

## 📋 DANH SÁCH SCRIPTS

### 1. **check-employee.js** - Kiểm tra chi tiết nhân viên

Kiểm tra thông tin chi tiết của một nhân viên cụ thể.

**Cách dùng:**

```bash
node check-employee.js <MA_NHAN_VIEN>
```

**Ví dụ:**

```bash
node check-employee.js MNV1569905940
```

**Kết quả:**

- Thông tin cơ bản (Mã, Tên, Trạng thái)
- Thông tin chức vụ (Mã CV, Tên CV, Lương ngày)
- Thông tin phòng ban (Mã PB, Tên PB)
- Kiểm tra xem có thể tính lương không
- Tính thử lương với 25 ngày công

---

### 2. **assign-position.js** - Gán chức vụ cho nhân viên

Gán chức vụ mặc định (chức vụ có lương ngày thấp nhất) cho một nhân viên cụ thể.

**Cách dùng:**

```bash
node assign-position.js <MA_NHAN_VIEN>
```

**Ví dụ:**

```bash
node assign-position.js MNV1569905940
```

**Chức năng:**

- Hiển thị danh sách tất cả chức vụ
- Hiển thị danh sách tất cả phòng ban
- Tự động gán chức vụ và phòng ban mặc định
- Hiển thị thông tin sau khi cập nhật

---

### 3. **fix-employee-data.js** - Kiểm tra và sửa dữ liệu toàn bộ

Kiểm tra và báo cáo tổng quan về dữ liệu nhân viên trong hệ thống.

**Cách dùng:**

```bash
# Chỉ kiểm tra (không sửa)
node fix-employee-data.js

# Kiểm tra và tự động sửa
node fix-employee-data.js --confirm
```

**Kết quả:**

- Số lượng nhân viên chưa có chức vụ
- Số lượng chức vụ chưa có lương ngày
- Tỷ lệ nhân viên đã có đầy đủ thông tin
- Tổng thống kê hệ thống

---

### 4. **fix-all-employees.js** - Tự động sửa tất cả nhân viên

Tự động gán chức vụ và phòng ban mặc định cho TẤT CẢ nhân viên chưa có.

**Cách dùng:**

```bash
node fix-all-employees.js
```

**Chức năng:**

- Tìm tất cả nhân viên chưa có chức vụ
- Tìm tất cả nhân viên chưa có phòng ban
- Tự động gán chức vụ mặc định (lương thấp nhất)
- Tự động gán phòng ban mặc định
- Hiển thị báo cáo kết quả

**⚠️ LƯU Ý:** Script này sẽ tự động sửa dữ liệu, hãy chắc chắn backup trước khi chạy!

---

## 🎯 WORKFLOW KHUYẾN NGHỊ

### Khi có lỗi "Nhân viên chưa có chức vụ":

1. **Kiểm tra nhân viên cụ thể:**

   ```bash
   node check-employee.js MNV1569905940
   ```

2. **Gán chức vụ cho nhân viên đó:**

   ```bash
   node assign-position.js MNV1569905940
   ```

3. **Kiểm tra lại:**

   ```bash
   node check-employee.js MNV1569905940
   ```

4. **Test tính lương trên web**

### Để fix toàn bộ hệ thống:

1. **Kiểm tra tổng quan:**

   ```bash
   node fix-employee-data.js
   ```

2. **Fix tất cả (nếu cần):**

   ```bash
   node fix-all-employees.js
   ```

3. **Verify lại:**
   ```bash
   node fix-employee-data.js
   ```

---

## 📊 OUTPUT MẪU

### check-employee.js

```
✅ Connected to MongoDB

🔍 Kiểm tra nhân viên: MNV1569905940

📋 THÔNG TIN NHÂN VIÊN:
============================================================
Mã NV: MNV1569905940
Tên NV: Nguyễn Minh Thông
Trạng thái: Đang làm việc

🏢 CHỨC VỤ:
   ✅ Có chức vụ
   Mã CV: MCV1569565377
   Tên CV: Nhân viên
   Lương ngày: 300.000 VNĐ

🏭 PHÒNG BAN:
   ✅ Có phòng ban
   Mã PB: MPB1569563282
   Tên PB: Phòng Hành chính

============================================================
✅ CÓ THỂ TÍNH LƯƠNG

💰 TÍNH THỬ LƯƠNG:
   Ngày công: 25
   Lương tháng: 7.500.000 VNĐ
```

### fix-employee-data.js

```
✅ Connected to MongoDB

📊 THỐNG KÊ:
Tổng nhân viên chưa có chức vụ: 0

✅ TẤT CẢ NHÂN VIÊN ĐÃ CÓ CHỨC VỤ!
✅ TẤT CẢ CHỨC VỤ ĐÃ CÓ LƯƠNG NGÀY!

============================================================
📈 TỔNG KẾT:
============================================================
Tổng số nhân viên đang làm việc: 9
Nhân viên đã có chức vụ: 9 (100.0%)
Nhân viên chưa có chức vụ: 0
Tổng số chức vụ trong hệ thống: 5
============================================================
```

---

## 🔧 YÊU CẦU

- Node.js >= 18
- MongoDB đang chạy
- File `.env` đã cấu hình đúng `MONGODB_URI`

---

## 📝 GHI CHÚ

- Tất cả scripts đều kết nối MongoDB và tự động ngắt kết nối khi hoàn thành
- Scripts an toàn, chỉ cập nhật dữ liệu khi cần thiết
- Luôn hiển thị thông tin trước khi thay đổi
- Có thể chạy nhiều lần mà không gây lỗi

---

**Tác giả:** Auto-generated  
**Ngày tạo:** 12/11/2025  
**Version:** 1.0.0
