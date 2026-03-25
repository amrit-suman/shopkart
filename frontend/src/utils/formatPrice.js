// frontend/src/utils/formatPrice.js

// Converts paise to rupees and formats as ₹29.99
export const formatPrice = (paise) => {
  return new Intl.NumberFormat("en-IN", {
    style: "currency",
    currency: "INR",
    minimumFractionDigits: 0,
  }).format(paise / 100);
};

// e.g. formatPrice(2999) → "₹2,999"
// e.g. formatPrice(649)  → "₹649"
