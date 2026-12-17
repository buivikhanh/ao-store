import { useState, useEffect } from 'react';
import { Link, useParams, useNavigate } from 'react-router-dom';
import { ChevronRight, ShoppingCart, ShieldCheck, RefreshCw, BadgeCheck, Plus } from 'lucide-react';
import { useCart } from '../hooks/useCart';
import { useAuth } from '../hooks/useAuth';
import productService from '../services/productService';
import { getErrorMessage } from '../services/api';
import { formatCurrency } from '../utils/formatCurrency';
import { mapProduct } from '../utils/productMapper';
import { sampleProducts } from '../utils/sampleData';
import { ProductImageSlider } from '../components/sliders';
import ProductCard from '../components/product/ProductCard';
import ProductImage from '../components/product/ProductImage';

const PROMOTIONS = [
  'Tặng balo laptop và chuột không dây trị giá 590.000đ',
  'Giảm thêm 500.000đ khi thanh toán qua thẻ tín dụng',
  'Trả góp 0% lãi suất qua thẻ tín dụng kỳ hạn 6-12 tháng',
];

const POLICIES = [
  { icon: BadgeCheck, text: 'Phân phối chính hãng, hóa đơn VAT đầy đủ' },
  { icon: RefreshCw, text: 'Đổi trả miễn phí trong 30 ngày nếu có lỗi nhà sản xuất' },
  { icon: ShieldCheck, text: 'Bảo hành chính hãng tại hệ thống điểm dịch vụ AP Store' },
];

export default function ProductDetail() {
  const { id } = useParams();
  const navigate = useNavigate();
  const { addItem } = useCart();
  const { isAuthenticated } = useAuth();
  const [product, setProduct] = useState(null);
  const [related, setRelated] = useState([]);
  const [loading, setLoading] = useState(true);
  const [quantity, setQuantity] = useState(1);
  const [addedToCart, setAddedToCart] = useState(false);
  const [activeTab, setActiveTab] = useState('specs');
  const [bundleSelected, setBundleSelected] = useState({});
  const [reviews, setReviews] = useState([]);
  const [reviewForm, setReviewForm] = useState({ rating: 5, comment: '' });
  const [reviewMessage, setReviewMessage] = useState({ text: '', ok: true });

  useEffect(() => {
    let cancelled = false;

    const load = async () => {
      setLoading(true);
      setQuantity(1);
      setBundleSelected({});
      const demo = sampleProducts.find((item) => String(item.id) === String(id));
      try {
        const response = demo ? { data: null } : await productService.getById(id);
        const current = demo || (response.data ? mapProduct(response.data) : null);
        if (cancelled) return;
        setProduct(current);

        let relatedItems = [];
        if (!demo && current) {
          const relatedResponse = await productService.getRelated(id).catch(() => null);
          relatedItems = (relatedResponse?.data || []).map(mapProduct);
        }
        if (!relatedItems.length) {
          relatedItems = sampleProducts.filter((item) => String(item.id) !== String(id));
        }
        if (!cancelled) setRelated(relatedItems);

        if (!demo && current) {
          const reviewResponse = await productService
            .getReviews(id, { limit: 10 })
            .catch(() => null);
          if (!cancelled) setReviews(reviewResponse?.data || []);
        } else if (!cancelled) {
          setReviews([]);
        }
      } catch (error) {
        console.error('Error fetching product:', error);
        if (!cancelled) setProduct(null);
      } finally {
        if (!cancelled) setLoading(false);
      }
    };

    load();
    return () => {
      cancelled = true;
    };
  }, [id]);

  if (loading) {
    return <div className='py-16 text-center text-gray-500'>Đang tải chi tiết sản phẩm...</div>;
  }

  if (!product) {
    return (
      <div className='py-16 text-center'>
        <p className='mb-4 text-gray-500'>Sản phẩm không tìm thấy</p>
        <button
          type='button'
          onClick={() => navigate('/products')}
          className='rounded bg-brand px-6 py-2 text-white hover:bg-brand-dark'
        >
          Quay lại
        </button>
      </div>
    );
  }

  const maxQuantity = Math.max(1, product.stock || 1);
  const specs = product.specifications
    ? Object.entries(product.specifications)
    : [
        ['Thương hiệu', product.brand || '—'],
        ['Bảo hành', `${product.warrantyMonths} tháng`],
      ];
  const highlights = specs.slice(0, 6);
  const bundleItems = related.slice(0, 2);
  const bundleTotal =
    product.price +
    bundleItems.reduce((sum, item) => sum + (bundleSelected[item.id] ? item.price : 0), 0);

  const changeQuantity = (value) => setQuantity(Math.max(1, Math.min(value, maxQuantity)));

  const handleSubmitReview = async (e) => {
    e.preventDefault();
    try {
      await productService.addReview(product.id, reviewForm);
      setReviewMessage({ text: 'Cảm ơn bạn đã đánh giá!', ok: true });
      const [productResponse, reviewResponse] = await Promise.all([
        productService.getById(product.id),
        productService.getReviews(product.id, { limit: 10 }),
      ]);
      setProduct(mapProduct(productResponse.data));
      setReviews(reviewResponse.data || []);
    } catch (error) {
      setReviewMessage({ text: getErrorMessage(error), ok: false });
    }
  };

  const handleAddToCart = () => {
    addItem(product, quantity);
    setAddedToCart(true);
    setTimeout(() => setAddedToCart(false), 2000);
  };

  const handleBuyNow = () => {
    addItem(product, quantity);
    navigate('/cart');
  };

  const handleAddBundle = () => {
    addItem(product, 1);
    bundleItems.filter((item) => bundleSelected[item.id]).forEach((item) => addItem(item, 1));
    navigate('/cart');
  };

  return (
    <div className='mx-auto w-full max-w-[1200px] space-y-4 px-4 py-4'>
      <nav className='flex flex-wrap items-center gap-1 text-xs text-gray-500'>
        <Link to='/' className='hover:text-brand'>
          Trang chủ
        </Link>
        <ChevronRight size={12} />
        <Link to='/products' className='hover:text-brand'>
          Sản phẩm
        </Link>
        <ChevronRight size={12} />
        <span className='line-clamp-1 text-gray-700'>{product.name}</span>
      </nav>

      <section className='grid gap-6 rounded-lg bg-white p-4 lg:grid-cols-12'>
        <div className='space-y-4 lg:col-span-5'>
          <ProductImageSlider images={product.images.length ? product.images : [product.image]} />

          <div className='rounded-lg border border-gray-200 p-3'>
            <h3 className='mb-2 text-sm font-bold text-gray-900'>Đặc điểm nổi bật</h3>
            <ul className='space-y-1 text-xs text-gray-700'>
              {highlights.map(([key, value]) => (
                <li key={key}>
                  <span className='text-gray-500'>{key}:</span> {value}
                </li>
              ))}
            </ul>
          </div>
        </div>

        <div className='space-y-4 lg:col-span-7'>
          <div>
            {product.brand && (
              <span className='text-xs font-semibold uppercase text-gray-500'>
                Thương hiệu: {product.brand}
              </span>
            )}
            <h1 className='mt-1 text-xl font-bold leading-7 text-gray-900'>{product.name}</h1>
            <div className='mt-2 flex flex-wrap items-center gap-4 text-xs text-gray-500'>
              {product.sku && <span>SKU: {product.sku}</span>}
              <span className='flex items-center gap-1'>
                <span className='text-yellow-400'>★</span>
                {product.rating ? product.rating.toFixed(1) : '0.0'} ({product.reviews} đánh giá)
              </span>
            </div>
          </div>

          <div className='rounded-lg bg-brand-light p-4'>
            <div className='text-xs text-gray-500'>Giá khuyến mãi</div>
            <div className='mt-1 flex flex-wrap items-baseline gap-3'>
              <span className='text-3xl font-bold text-brand'>{formatCurrency(product.price)}</span>
              {product.originalPrice && (
                <>
                  <span className='text-sm text-gray-400 line-through'>
                    {formatCurrency(product.originalPrice)}
                  </span>
                  <span className='rounded bg-red-500 px-2 py-0.5 text-xs font-bold text-white'>
                    -{product.discount}%
                  </span>
                </>
              )}
            </div>
            {product.originalPrice && (
              <p className='mt-1 text-xs text-green-600'>
                Tiết kiệm {formatCurrency(product.originalPrice - product.price)}
              </p>
            )}
          </div>

          <div className='rounded-lg border border-gray-200'>
            <div className='border-b border-gray-200 bg-orange-50 px-3 py-2 text-sm font-bold text-flash'>
              Khuyến mãi - ưu đãi
            </div>
            <ul className='space-y-2 p-3 text-xs text-gray-700'>
              {PROMOTIONS.map((promotion) => (
                <li key={promotion} className='flex gap-2'>
                  <span className='mt-1 h-1.5 w-1.5 flex-shrink-0 rounded-full bg-flash' />
                  {promotion}
                </li>
              ))}
            </ul>
          </div>

          <div className='flex flex-wrap items-center gap-4'>
            <span className='text-sm text-gray-600'>Số lượng</span>
            <div className='flex items-center overflow-hidden rounded border border-gray-300'>
              <button
                type='button'
                onClick={() => changeQuantity(quantity - 1)}
                disabled={quantity <= 1}
                className='px-3 py-1.5 hover:bg-gray-100 disabled:opacity-40'
              >
                −
              </button>
              <input
                type='number'
                value={quantity}
                min='1'
                max={maxQuantity}
                onChange={(e) => changeQuantity(parseInt(e.target.value, 10) || 1)}
                className='w-12 border-x border-gray-300 py-1.5 text-center text-sm outline-none'
              />
              <button
                type='button'
                onClick={() => changeQuantity(quantity + 1)}
                disabled={quantity >= maxQuantity}
                className='px-3 py-1.5 hover:bg-gray-100 disabled:opacity-40'
              >
                +
              </button>
            </div>
            <span
              className={`text-xs font-semibold ${product.stock > 0 ? 'text-green-600' : 'text-red-600'}`}
            >
              {product.stock > 0 ? `Còn hàng (${product.stock})` : 'Hết hàng'}
            </span>
          </div>

          <div className='flex gap-3'>
            <button
              type='button'
              onClick={handleAddToCart}
              disabled={product.stock <= 0}
              aria-label='Thêm vào giỏ hàng'
              className={`flex w-14 items-center justify-center rounded border-2 transition disabled:cursor-not-allowed disabled:opacity-40 ${
                addedToCart
                  ? 'border-green-600 bg-green-600 text-white'
                  : 'border-brand text-brand hover:bg-brand-light'
              }`}
            >
              <ShoppingCart size={22} />
            </button>
            <button
              type='button'
              onClick={handleBuyNow}
              disabled={product.stock <= 0}
              className='flex-1 rounded bg-brand py-3 text-base font-bold text-white hover:bg-brand-dark disabled:cursor-not-allowed disabled:bg-gray-400'
            >
              MUA NGAY
              <span className='block text-xs font-normal'>Giao tận nơi hoặc nhận tại cửa hàng</span>
            </button>
          </div>

          <div className='flex flex-wrap items-center gap-2 border-t border-gray-100 pt-3 text-xs text-gray-500'>
            <span>Hỗ trợ thanh toán:</span>
            {['VISA', 'Mastercard', 'VNPay', 'MoMo'].map((payment) => (
              <span
                key={payment}
                className='rounded border border-gray-200 px-2 py-0.5 font-semibold'
              >
                {payment}
              </span>
            ))}
          </div>
        </div>
      </section>

      {bundleItems.length > 0 && (
        <section className='rounded-lg bg-white p-4'>
          <h2 className='mb-3 text-base font-bold text-gray-900'>Mua kèm ưu đãi</h2>
          <div className='flex flex-col items-stretch gap-3 lg:flex-row lg:items-center'>
            <div className='flex flex-1 flex-wrap items-center gap-3'>
              <div className='w-40 rounded-lg border border-brand p-2'>
                <ProductImage
                  src={product.image}
                  alt={product.name}
                  className='h-20 w-full object-contain'
                />
                <p className='mt-1 line-clamp-2 text-xs'>{product.name}</p>
                <p className='text-sm font-bold text-brand'>{formatCurrency(product.price)}</p>
              </div>
              {bundleItems.map((item) => (
                <div key={item.id} className='flex items-center gap-3'>
                  <Plus size={18} className='text-gray-400' />
                  <label className='block w-40 cursor-pointer rounded-lg border border-gray-200 p-2'>
                    <input
                      type='checkbox'
                      checked={Boolean(bundleSelected[item.id])}
                      onChange={(e) =>
                        setBundleSelected((prev) => ({ ...prev, [item.id]: e.target.checked }))
                      }
                      className='mb-1'
                    />
                    <ProductImage
                      src={item.image}
                      alt={item.name}
                      className='h-20 w-full object-contain'
                    />
                    <p className='mt-1 line-clamp-2 text-xs'>{item.name}</p>
                    <p className='text-sm font-bold text-brand'>{formatCurrency(item.price)}</p>
                  </label>
                </div>
              ))}
            </div>
            <div className='rounded-lg bg-brand-light p-4 text-sm lg:w-64'>
              <div className='text-gray-600'>Tổng tiền</div>
              <div className='text-xl font-bold text-brand'>{formatCurrency(bundleTotal)}</div>
              <button
                type='button'
                onClick={handleAddBundle}
                className='mt-3 w-full rounded border border-brand bg-white py-2 font-semibold text-brand hover:bg-brand hover:text-white'
              >
                Thêm vào giỏ hàng
              </button>
            </div>
          </div>
        </section>
      )}

      <section className='grid gap-3 rounded-lg bg-white p-4 md:grid-cols-3'>
        {POLICIES.map(({ icon: Icon, text }) => (
          <div key={text} className='flex items-start gap-3 text-xs text-gray-700'>
            <Icon size={22} className='flex-shrink-0 text-brand' />
            <span>{text}</span>
          </div>
        ))}
      </section>

      <section className='grid gap-4 lg:grid-cols-12'>
        <div className='rounded-lg bg-white lg:col-span-5'>
          <div className='flex border-b border-gray-200'>
            {[
              { key: 'specs', label: 'Thông số kỹ thuật' },
              { key: 'detail', label: 'Chi tiết sản phẩm' },
            ].map((tab) => (
              <button
                key={tab.key}
                type='button'
                onClick={() => setActiveTab(tab.key)}
                className={`flex-1 py-3 text-sm font-semibold ${
                  activeTab === tab.key
                    ? 'border-b-2 border-brand text-brand'
                    : 'text-gray-500 hover:text-brand'
                }`}
              >
                {tab.label}
              </button>
            ))}
          </div>

          {activeTab === 'specs' ? (
            <table className='w-full text-xs'>
              <tbody>
                {specs.map(([key, value]) => (
                  <tr key={key} className='border-b border-gray-100 last:border-0'>
                    <td className='w-2/5 bg-gray-50 px-3 py-2 font-medium text-gray-600'>{key}</td>
                    <td className='px-3 py-2 text-gray-800'>{String(value)}</td>
                  </tr>
                ))}
              </tbody>
            </table>
          ) : (
            <div className='whitespace-pre-line p-4 text-xs leading-6 text-gray-700'>
              {product.description || 'Thông tin chi tiết sản phẩm đang được cập nhật.'}
            </div>
          )}
        </div>

        <div className='rounded-lg bg-white p-4 lg:col-span-7'>
          <h2 className='mb-3 text-base font-bold text-gray-900'>Đánh giá sản phẩm</h2>
          <div className='flex items-center gap-4'>
            <div className='text-4xl font-bold text-brand'>
              {product.rating ? product.rating.toFixed(1) : '0.0'}
            </div>
            <div>
              <div className='text-yellow-400'>
                {'★'.repeat(Math.round(product.rating))}
                {'☆'.repeat(5 - Math.round(product.rating))}
              </div>
              <div className='text-xs text-gray-500'>{product.reviews} lượt đánh giá</div>
            </div>
          </div>

          {reviews.length > 0 && (
            <ul className='mt-4 divide-y divide-gray-100 text-sm'>
              {reviews.map((review) => (
                <li key={review.id} className='py-3'>
                  <div className='flex items-center gap-2'>
                    <span className='font-semibold text-gray-800'>{review.user_name}</span>
                    <span className='text-yellow-400'>{'★'.repeat(review.rating)}</span>
                  </div>
                  {review.comment && <p className='mt-1 text-gray-700'>{review.comment}</p>}
                </li>
              ))}
            </ul>
          )}

          {isAuthenticated && Number.isInteger(product.id) && (
            <form
              onSubmit={handleSubmitReview}
              className='mt-4 space-y-2 border-t border-gray-100 pt-4'
            >
              <p className='text-sm font-semibold text-gray-800'>Viết đánh giá của bạn</p>
              <select
                value={reviewForm.rating}
                onChange={(e) =>
                  setReviewForm((prev) => ({ ...prev, rating: Number(e.target.value) }))
                }
                className='rounded border border-gray-300 px-2 py-1 text-sm'
              >
                {[5, 4, 3, 2, 1].map((star) => (
                  <option key={star} value={star}>
                    {star} sao
                  </option>
                ))}
              </select>
              <textarea
                value={reviewForm.comment}
                onChange={(e) => setReviewForm((prev) => ({ ...prev, comment: e.target.value }))}
                rows={2}
                maxLength={2000}
                placeholder='Chia sẻ trải nghiệm sử dụng sản phẩm...'
                className='w-full rounded border border-gray-300 px-3 py-2 text-sm'
              />
              <button
                type='submit'
                className='rounded bg-brand px-4 py-1.5 text-sm font-semibold text-white hover:bg-brand-dark'
              >
                Gửi đánh giá
              </button>
              {reviewMessage.text && (
                <p className={`text-xs ${reviewMessage.ok ? 'text-green-600' : 'text-red-600'}`}>
                  {reviewMessage.text}
                </p>
              )}
            </form>
          )}
        </div>
      </section>

      {related.length > 0 && (
        <section className='rounded-lg bg-white p-4'>
          <h2 className='mb-3 text-base font-bold text-gray-900'>Sản phẩm liên quan</h2>
          <div className='grid grid-cols-2 gap-3 md:grid-cols-3 lg:grid-cols-5'>
            {related.slice(0, 5).map((item) => (
              <ProductCard key={item.id} product={item} />
            ))}
          </div>
        </section>
      )}
    </div>
  );
}
