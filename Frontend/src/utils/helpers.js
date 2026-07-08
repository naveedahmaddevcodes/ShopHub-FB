export const formatPrice = (price) => {
  return new Intl.NumberFormat("en-US", {
    style: "currency",
    currency: "USD",
  }).format(price);
};

export const formatDate = (date) => {
  return new Intl.DateTimeFormat("en-US", {
    year: "numeric",
    month: "long",
    day: "numeric",
  }).format(new Date(date));
};

export const getErrorMessage = (error) => {
  if (!error) return "An error occurred";

  const candidates = [
    error?.data?.message,
    error?.data?.error,
    error?.error,
    error?.message,
    error?.status,
  ];

  const message = candidates.find(
    (value) => typeof value === "string" && value.trim(),
  );

  if (message) return message;

  if (typeof error?.data === "string") return error.data;

  if (error?.status && typeof error.status !== "number") {
    return String(error.status);
  }

  return "An error occurred";
};

export const calculateCartTotal = (cartItems) => {
  return cartItems.reduce((total, item) => {
    return total + item.price * item.quantity;
  }, 0);
};
