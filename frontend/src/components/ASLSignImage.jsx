import { motion } from 'framer-motion'

/**
 * ASLSignImage - Displays real ASL hand sign images
 * Uses actual hand photographs from educational resources
 */
export default function ASLSignImage({ letter, size = 120, animated = true, style = {} }) {
  // Use the images from public/asl folder
  const imageSrc = `/asl/${letter.toUpperCase()}.gif`
  
  const imgStyle = {
    width: size,
    height: size,
    objectFit: 'contain',
    borderRadius: 16,
    background: 'rgba(255,255,255,0.95)',
    boxShadow: '0 4px 20px rgba(45,106,79,0.12)',
    ...style
  }

  if (animated) {
    return (
      <motion.img
        src={imageSrc}
        alt={`ASL sign for letter ${letter}`}
        initial={{ scale: 0.9, opacity: 0 }}
        animate={{ scale: 1, opacity: 1 }}
        transition={{ type: 'spring', stiffness: 200, damping: 20 }}
        style={imgStyle}
        loading="eager"
      />
    )
  }

  return (
    <img
      src={imageSrc}
      alt={`ASL sign for letter ${letter}`}
      style={imgStyle}
      loading="eager"
    />
  )
}
