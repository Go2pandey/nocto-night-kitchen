function FoodImage({ src, alt, className, loading = 'lazy', fetchPriority, objectPosition }) {
  return (
    <img
      src={src}
      alt={alt}
      loading={loading}
      fetchPriority={fetchPriority}
      decoding="async"
      style={objectPosition ? { objectPosition } : undefined}
      className={className}
    />
  )
}

export default FoodImage
