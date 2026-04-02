function PriceDisplay({
  price,
  previousPrice,
  currentClassName = "font-extrabold text-[#24324A]",
  oldClassName = "text-sm font-semibold text-[#8CA0B8] line-through",
}) {
  const currentPrice = Number(price || 0);
  const oldPrice = Number(previousPrice || 0);
  const showReducedPrice = oldPrice > currentPrice;

  return (
    <span className="inline-flex items-baseline gap-2">
      <span className={currentClassName}>${currentPrice.toFixed(2)}</span>
      {showReducedPrice && (
        <span className={oldClassName}>${oldPrice.toFixed(2)}</span>
      )}
    </span>
  );
}

export default PriceDisplay;