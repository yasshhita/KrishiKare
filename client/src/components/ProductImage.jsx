export default function ProductImage({ image, category, className = '' }) {
  return (
    <div className={`produce produce-${category} ${className}`}>
      <img src={`/produce/${image}.png`} alt="" width="256" height="256" loading="lazy" />
    </div>
  );
}
