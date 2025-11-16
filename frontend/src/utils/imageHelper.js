/**
 * Lấy URL ảnh từ nhiều nguồn (local hoặc CDN fallback)
 * @param {string} imageName - Tên file ảnh
 * @returns {string} URL đầy đủ của ảnh
 */
export const getImageUrl = (imageName) => {
  // Nếu không có tên ảnh, trả về ảnh mặc định
  if (!imageName || imageName === "admin.png" || imageName === "demo-3x4.jpg") {
    return "https://adminlte.io/themes/AdminLTE/dist/img/user2-160x160.jpg";
  }

  // Danh sách ảnh từ AdminLTE demo CDN
  const adminLTEImages = [
    "user2-160x160.jpg",
    "user3-128x128.jpg",
    "user4-128x128.jpg",
    "user5-128x128.jpg",
    "user6-128x128.jpg",
    "user7-128x128.jpg",
    "user8-128x128.jpg",
  ];

  // Nếu là ảnh AdminLTE demo, dùng CDN
  if (adminLTEImages.includes(imageName)) {
    return `https://adminlte.io/themes/AdminLTE/dist/img/${imageName}`;
  }

  // Nếu không, dùng local (sẽ fallback về ảnh mặc định nếu không tồn tại)
  return `/uploads/images/${imageName}`;
};

/**
 * Lấy tên file ảnh từ URL
 * @param {string} url - URL đầy đủ của ảnh
 * @returns {string} Tên file
 */
export const getImageName = (url) => {
  if (!url) return null;
  return url.split("/").pop();
};

/**
 * Xử lý lỗi khi load ảnh (fallback về ảnh mặc định)
 * @param {Event} e - Event của img tag
 */
export const handleImageError = (e) => {
  e.target.src =
    "https://adminlte.io/themes/AdminLTE/dist/img/user2-160x160.jpg";
  e.target.onerror = null; // Ngăn vòng lặp vô hạn
};
