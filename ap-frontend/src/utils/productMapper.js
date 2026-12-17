export function mapProduct(p) {
  const hasDiscount = Boolean(p.discount_price) && p.discount_price < p.price;
  const images = Array.isArray(p.images) ? p.images : [];
  return {
    id: p.id,
    name: p.name,
    brand: p.brand_name || p.brand || '',
    sku: p.sku || '',
    description: p.description || '',
    specifications: p.specifications || null,
    price: hasDiscount ? p.discount_price : p.price,
    originalPrice: hasDiscount ? p.price : null,
    discount: hasDiscount ? Math.round(((p.price - p.discount_price) / p.price) * 100) : 0,
    image: images[0] || '',
    images,
    rating: Number(p.rating) || 0,
    reviews: p.review_count || 0,
    stock: p.stock_quantity ?? 0,
    warrantyMonths: p.warranty_months || 12,
  };
}
