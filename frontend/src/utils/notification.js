import Swal from "sweetalert2";

// Toast configuration
const Toast = Swal.mixin({
  toast: true,
  position: "top-end",
  showConfirmButton: false,
  timer: 3000,
  timerProgressBar: true,
  didOpen: (toast) => {
    toast.addEventListener("mouseenter", Swal.stopTimer);
    toast.addEventListener("mouseleave", Swal.resumeTimer);
  },
});

// Success notification
export const showSuccess = (message) => {
  return Toast.fire({
    icon: "success",
    title: message,
  });
};

// Error notification
export const showError = (message) => {
  return Toast.fire({
    icon: "error",
    title: message,
  });
};

// Warning notification
export const showWarning = (message) => {
  return Toast.fire({
    icon: "warning",
    title: message,
  });
};

// Info notification
export const showInfo = (message) => {
  return Toast.fire({
    icon: "info",
    title: message,
  });
};

// Confirmation dialog
export const showConfirm = (options = {}) => {
  return Swal.fire({
    title: options.title || "Bạn có chắc chắn?",
    text: options.text || "Hành động này không thể hoàn tác!",
    icon: options.icon || "warning",
    showCancelButton: true,
    confirmButtonColor: "#3085d6",
    cancelButtonColor: "#d33",
    confirmButtonText: options.confirmText || "Đồng ý",
    cancelButtonText: options.cancelText || "Hủy bỏ",
    reverseButtons: true,
  });
};

// Loading notification
export const showLoading = (message = "Đang xử lý...") => {
  return Swal.fire({
    title: message,
    allowOutsideClick: false,
    didOpen: () => {
      Swal.showLoading();
    },
  });
};

// Close loading
export const closeLoading = () => {
  Swal.close();
};

export default {
  success: showSuccess,
  error: showError,
  warning: showWarning,
  info: showInfo,
  confirm: showConfirm,
  loading: showLoading,
  close: closeLoading,
};
