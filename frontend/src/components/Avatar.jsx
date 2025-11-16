import PropTypes from 'prop-types';
import { getImageUrl, handleImageError } from '../utils/imageHelper';

/**
 * Component hiển thị avatar người dùng/nhân viên
 */
const Avatar = ({
  imageName,
  alt = 'User Avatar',
  size = 'md',
  shape = 'circle',
  className = ''
}) => {
  // Xác định class size
  const sizeClass = {
    xs: 'img-xs',      // 32x32
    sm: 'img-sm',      // 45x45
    md: 'img-md',      // 64x64
    lg: 'img-lg',      // 96x96
    xl: 'img-xl',      // 128x128
  }[size] || 'img-md';

  // Xác định class shape
  const shapeClass = shape === 'circle' ? 'img-circle' : 'img-rounded';

  return (
    <img
      src={getImageUrl(imageName)}
      alt={alt}
      className={`${sizeClass} ${shapeClass} ${className}`.trim()}
      onError={handleImageError}
    />
  );
};

Avatar.propTypes = {
  imageName: PropTypes.string,
  alt: PropTypes.string,
  size: PropTypes.oneOf(['xs', 'sm', 'md', 'lg', 'xl']),
  shape: PropTypes.oneOf(['circle', 'rounded']),
  className: PropTypes.string,
};

export default Avatar;
