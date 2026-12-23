import { Plus } from 'lucide-react';
import { Link } from 'react-router-dom';
import { useAuth } from '../lib/auth.jsx';
import { useCart } from '../lib/cart.jsx';
import { quantity, rupees } from '../lib/format.js';
import { useToast } from '../lib/toast.jsx';
import ProductImage from './ProductImage.jsx';
import Rating from './Rating.jsx';

export default function ProductCard({ product }) {
  const { user } = useAuth();
  const cart = useCart();
  const toast = useToast();
  const soldOut = product.stock < product.minOrder;
  const canBuy = !user || user.role === 'buyer';

  function addToCart() {
    cart.add(product._id, product.minOrder);
    toast(`${quantity(product.minOrder, product.unit)} of ${product.name} added to your cart`);
  }

  return (
    <article className="card product-card">
      <ProductImage image={product.image} category={product.category} />
      {product.organic && <span className="organic">Organic</span>}
      <div className="card-body">
        <h3><Link to={`/market/${product._id}`}>{product.name}</Link></h3>
        <p className="muted">{product.farmer.name}, {product.farmer.district}</p>
        <Rating value={product.ratingAvg} count={product.ratingCount} />
        <div className="card-foot">
          <p className="price">{rupees(product.price)} <span>/ {product.unit}</span></p>
          {soldOut ? (
            <span className="muted">Sold out</span>
          ) : canBuy && (
            <button type="button" className="add" onClick={addToCart} aria-label={`Add ${product.name} to cart`}><Plus size={22} /></button>
          )}
        </div>
      </div>
    </article>
  );
}
