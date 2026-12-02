import api from "../api/axios";
import Cropper from "react-easy-crop";
import { useCallback } from "react";
import { useEffect, useState } from "react";
import { useNavigate } from "react-router-dom";
import {
  ShoppingCart,
  Search,
  Heart,
  X,
  Bell,
  CheckCheck,
  ClipboardList,
  UserRound,
} from "lucide-react";
import "../App.css";

// CREATE CROPPED IMAGE
const createCroppedImage = async (imageSrc, pixelCrop) => {
  const image = new Image();
  image.src = imageSrc;

  await new Promise((resolve, reject) => {
    image.onload = resolve;
    image.onerror = reject;
  });

  const canvas = document.createElement("canvas");
  canvas.width = pixelCrop.width;
  canvas.height = pixelCrop.height;

  const context = canvas.getContext("2d");
  
  context.drawImage(
    image,
    pixelCrop.x,
    pixelCrop.y,
    pixelCrop.width,
    pixelCrop.height,
    0,
    0,
    pixelCrop.width,
    pixelCrop.height
  );

  return new Promise((resolve, reject) => {
    canvas.toBlob(
      (blob) => {
        if (blob) {
          resolve(blob);
        } else {
          reject(new Error("Could not crop the image."));
        }
      },
      "image/jpeg",
      0.95
    );
  });
};

const categories = [
  "Cake",
  "Pasta",
  "Snacks",
  "Coffee",
  "Beverage",
  "Noodles",
  "Steak",
  "Japanese Cuisine",
  "Seafood",
  "Chicken",
];




// COUPONS
const coupons = [
  {
    id: 1,
    code: "WELCOME150",
    title: "₱150 Off Coupon",
    discount: "₱150",
    discountLabel: "OFF",
    minimumText: "₱1k+",
    expiration: "Expiring: 14 hours left",
  },
  {
    id: 2,
    code: "SAVE10",
    title: "10% Off Coupon",
    discount: "10%",
    discountLabel: "OFF",
    minimumText: "₱1,000",
    maximumText: "Maximum discount: ₱1,500",
    expiration: "Expiring: 9 hours left",
  },
  {
    id: 3,
    code: "SAVE12",
    title: "12% Off Coupon",
    discount: "12%",
    discountLabel: "OFF",
    minimumText: "₱499",
    maximumText: "Maximum discount: ₱100",
    expiration: "Expired: 17.09.2026",
  },
  {
    id: 4,
    code: "SAVE25",
    title: "25% Off Coupon",
    discount: "25%",
    discountLabel: "OFF",
    minimumText: "₱50",
    maximumText: "Maximum discount: ₱50",
    expiration: "Valid till: 18.11.2026",
  },
  {
    id: 5,
    code: "FREESHIP",
    title: "Free Shipping Coupon",
    discount: "FREE",
    discountLabel: "SHIPPING",
    minimumText: "₱150",
    expiration: "Expiring: 14 hours left",
  },
];


const formatPrice = (price) =>
  Number(price || 0).toLocaleString("en-PH", {
    style: "currency",
    currency: "PHP",
    maximumFractionDigits: 2,
  });

function readSavedData(key) {
  try {
    const data = JSON.parse(localStorage.getItem(key) || "[]");
    return Array.isArray(data) ? data : [];
  } catch {
    return [];
  }
}

function readWishlist() {
  return readSavedData("4xabuoya-wishlist");
}

function readSavedCart() {
  return readSavedData("4xabuoya-cart").filter(
    (item) =>
      item &&
      Number.isInteger(item.id) &&
      Number.isInteger(item.quantity) &&
      item.quantity > 0
  );
}

function App() {
  
  const navigate = useNavigate();
  const [products, setProducts] = useState([]);

  const [productsLoading, setProductsLoading] = useState(true);
  const [productsError, setProductsError] = useState("");

  const [bestSellers, setBestSellers] = useState([]);

  const [showAvatarEditor, setShowAvatarEditor] = useState(false);
  // PRODUCT DETAILS AND REVIEWS
  const [selectedProduct, setSelectedProduct] = useState(null);
  const [productReviews, setProductReviews] = useState([]);
  const [reviewsLoading, setReviewsLoading] = useState(false);
  const [reviewScore, setReviewScore] = useState(5);
  const [reviewComment, setReviewComment] = useState("");
  const [reviewSubmitting, setReviewSubmitting] = useState(false);
  const [search, setSearch] = useState("");
  const [activeCategory, setActiveCategory] = useState("All");
  const [showAccountMenu, setShowAccountMenu] = useState(false);
  // AUTHENTICATION MODAL
const [showAuth, setShowAuth] = useState(false);
// CUSTOMER AUTHENTICATION
const [customer, setCustomer] = useState(() => {


  
  try {
    return JSON.parse(localStorage.getItem("4xabuoya-customer"));
  } catch {
    return null;
  }
});

const [authToken, setAuthToken] = useState(
  () => localStorage.getItem("4xabuoya-token") || ""
);

// CHANGE PASSWORD STATES
const [passwordForm, setPasswordForm] = useState({
  current_password: "",
  new_password: "",
  new_password_confirmation: "",
});

const [passwordMessage, setPasswordMessage] = useState("");
const [passwordError, setPasswordError] = useState("");
const [passwordLoading, setPasswordLoading] = useState(false);
const [showPasswordModal, setShowPasswordModal] = useState(false);
  // CUSTOMER AVATAR
  const [avatarLoading, setAvatarLoading] = useState(false);
  const [avatarError, setAvatarError] = useState("");
  // PHOTO CROPPER
  const [selectedImage, setSelectedImage] = useState(null);
  const [crop, setCrop] = useState({ x: 0, y: 0 });
  const [zoom, setZoom] = useState(1);
  const [croppedAreaPixels, setCroppedAreaPixels] = useState(null);
  const onCropComplete = useCallback((_, croppedAreaPixels) => {
  setCroppedAreaPixels(croppedAreaPixels);
}, []);
  const [activeOrderStatus, setActiveOrderStatus] = useState("All");
  
 
// CUSTOMER AUTHENTICATION
const handleLogout = async () => {
  try {
    await api.post(
      "/logout",
      {},
      {
        headers: {
          Authorization: `Bearer ${authToken}`,
        },
      }
    );


  } catch (error) {
    console.error("Logout error:", error);
    console.log("AUTH TOKEN:", authToken);
    console.log("CUSTOMER:", customer);
  }

  localStorage.removeItem("4xabuoya-customer");
  localStorage.removeItem("4xabuoya-token");
  localStorage.removeItem("4xabuoya-orders");

  setCustomer(null);
  setOrders([]);
  setAuthToken("");
  setShowAccountMenu(false);

  alert("You have logged out.");
};


 // CUSTOMER: CHANGE PASSWORD
const handleChangePassword = async (e) => {
  e.preventDefault();

  setPasswordMessage("");
  setPasswordError("");
  setPasswordLoading(true);

  try {
    const response = await api.put(
      "/change-password",
      passwordForm,
      {
        headers: {
          Authorization: `Bearer ${authToken}`,
        },
      }
    );

    setPasswordMessage(
      response.data.message || "Password changed successfully!"
    );

    setPasswordForm({
      current_password: "",
      new_password: "",
      new_password_confirmation: "",
    });

  } catch (err) {
    const validationErrors = err.response?.data?.errors;

    setPasswordError(
      validationErrors
        ? Object.values(validationErrors).flat().join(" ")
        : err.response?.data?.message ||
          "Unable to change password. Please try again."
    );

  } finally {
    setPasswordLoading(false);
  }
};


// SELECT CUSTOMER AVATAR
const handleAvatarUpload = (event) => {
  const file = event.target.files?.[0];

  if (!file) return;

  if (!file.type.startsWith("image/")) {
    setAvatarError("Please select a valid image.");
    return;
  }

  if (file.size > 5 * 1024 * 1024) {
    setAvatarError("Image must not exceed 5MB.");
    return;
  }

  setAvatarError("");
  setCrop({ x: 0, y: 0 });
  setZoom(1);

  setSelectedImage(URL.createObjectURL(file));

  // Open the photo editor separately
  setShowAvatarEditor(true);

  // Close the account dropdown
  setShowAccountMenu(false);

  event.target.value = "";
};

// SAVE CROPPED CUSTOMER AVATAR
const handleSaveAvatar = async () => {
  if (!selectedImage || !croppedAreaPixels) {
    setAvatarError("Please select and crop an image first.");
    return;
  }

  try {
    setAvatarLoading(true);
    setAvatarError("");

   const croppedBlob = await createCroppedImage(
  selectedImage,
  croppedAreaPixels
);

const croppedFile = new File(
  [croppedBlob],
  "avatar.jpg",
  { type: "image/jpeg" }
);

console.log("CROPPED BLOB:", croppedBlob);
console.log("BLOB TYPE:", croppedBlob.type);
console.log("BLOB SIZE:", croppedBlob.size);
console.log("CROPPED FILE:", croppedFile);
console.log("FILE TYPE:", croppedFile.type);
console.log("FILE NAME:", croppedFile.name);

const formData = new FormData();

formData.append("avatar", croppedFile);
formData.append("_method", "PUT");

    const response = await api.post(
      `/customer/${customer.id}`,
      formData,
      {
        headers: {
          Authorization: `Bearer ${authToken}`,
        },
      }
    );

    const updatedCustomer = response.data.customer;

    setCustomer(updatedCustomer);

    localStorage.setItem(
      "4xabuoya-customer",
      JSON.stringify(updatedCustomer)
    );

    URL.revokeObjectURL(selectedImage);
    setSelectedImage(null);
    setShowAvatarEditor(false);
    setShowAccountMenu(false);

  } catch (error) {
  console.error(
    "AVATAR UPLOAD ERROR:",
    error.response?.data || error
  );

  console.log(
  "VALIDATION ERRORS:",
  JSON.stringify(error.response?.data?.errors, null, 2)
);
  console.log("FULL ERROR:", error.response?.data);

  setAvatarError(
    error.response?.data?.message ||
    "Unable to upload your profile photo."
  );
} finally {
    setAvatarLoading(false);
  }
};


  

useEffect(() => {
  const fetchProducts = async () => {
    try {
      setProductsLoading(true);
      setProductsError("");

      // Load the main products first.
      const productResponse = await api.get("/products");

      const productData =
        productResponse.data?.data || [];

      // Load categories and best sellers separately.
      // Their errors will not stop the main products from loading.
      let categoryData = [];
      let bestSellerData = [];

      try {
        const categoryResponse = await api.get("/category");
        categoryData = categoryResponse.data?.data || [];
      } catch (error) {
        console.error(
          "CATEGORY API ERROR:",
          error.response?.data || error
        );
      }

      try {
        const bestSellerResponse = await api.get(
          "/products/best-sellers"
        );
        bestSellerData = bestSellerResponse.data?.data || [];
      } catch (error) {
        console.error(
          "BEST SELLERS API ERROR:",
          error.response?.data || error
        );
      }

      console.log("PRODUCT API RESPONSE:", productResponse.data);
      console.log("CATEGORY API RESPONSE:", categoryData);
      console.log("BEST SELLERS API RESPONSE:", bestSellerData);

      const formatProduct = (product) => {
        const category = categoryData.find(
          (item) =>
            Number(item.id) === Number(product.category_id)
        );

        return {
          ...product,
          id: Number(product.id),
          name: product.product_name || "",
          category:
            category?.name ||
            product.category_name ||
            "Uncategorized",
          description: product.product_description || "",
          image: product.image_url || "",
          rating: product.rating ?? null,
          sold: Number(
            product.sold ?? product.total_sold ?? 0
          ),
        };
      };

      setProducts(productData.map(formatProduct));
      setBestSellers(bestSellerData.map(formatProduct));

    } catch (error) {
      console.error(
        "PRODUCT API ERROR:",
        error.response?.data || error
      );

      console.error("ERROR STATUS:", error.response?.status);
      console.error("ERROR URL:", error.config?.url);

      setProductsError(
        "Unable to load products. Please try again."
      );
    } finally {
      setProductsLoading(false);
    }
  };

  fetchProducts();
}, []);



// LOAD REVIEWS WHEN A PRODUCT IS SELECTED
useEffect(() => {
  if (!selectedProduct) return;

  const fetchReviews = async () => {
    setReviewsLoading(true);

    try {
      const response = await api.get("/rating-and-review");

      const allReviews = response.data.data || [];

      console.log("REVIEW DATA:", JSON.stringify(allReviews, null, 2));
      console.log("SELECTED PRODUCT ID:", selectedProduct.id);

      console.log("ALL REVIEWS:", allReviews);
      console.log("SELECTED PRODUCT:", selectedProduct);
      console.log("SELECTED PRODUCT RATING:", selectedProduct?.rating);

      
      const filteredReviews = allReviews.filter(
  (review) =>
    Number(review.product_id) === Number(selectedProduct.id)
);

// CALCULATE AVERAGE RATING
const averageRating =
  filteredReviews.length > 0
    ? filteredReviews.reduce(
        (total, review) => total + Number(review.score),
        0
      ) / filteredReviews.length
    : null;

const roundedRating =
  averageRating !== null
    ? Number(averageRating.toFixed(1))
    : null;

if (selectedProduct.rating !== roundedRating) {
  setSelectedProduct({
    ...selectedProduct,
    rating: roundedRating,
  });
}

// UPDATE MAIN PRODUCT LIST
setProducts((prevProducts) =>
  prevProducts.map((product) =>
    Number(product.id) === Number(selectedProduct.id)
      ? { ...product, rating: roundedRating }
      : product
  )
);

// UPDATE BEST SELLERS
setBestSellers((prevProducts) =>
  prevProducts.map((product) =>
    Number(product.id) === Number(selectedProduct.id)
      ? { ...product, rating: roundedRating }
      : product
  )
);

setProductReviews(filteredReviews);
      
    } catch (error) {
      console.error(
        "FETCH REVIEWS ERROR:",
        error.response?.data || error
      );
      setProductReviews([]);
    } finally {
      setReviewsLoading(false);
    }
  };

  fetchReviews();
}, [selectedProduct]);

  // SAVED DATA
  const [wishlist, setWishlist] = useState(readWishlist);
  const [cart, setCart] = useState(readSavedCart);
 const [checkout, setCheckout] = useState({
  payment_method: "Cash on Delivery",
  fulfillment_type: "Delivery",
});

const [gcashNumber, setGcashNumber] = useState("");


const customerName = customer
  ? `${customer.first_name || ""} ${customer.last_name || ""}`.trim()
  : "";

const customerAddress = customer?.address || "";

const [placingOrder, setPlacingOrder] = useState(false);
const [checkoutError, setCheckoutError] = useState("");
const [selectedCoupon, setSelectedCoupon] = useState(null);
  const [notifications, setNotifications] = useState(() =>
    readSavedData("4xabuoya-notifications")
  );

  // PAGE AND PANEL STATE
  const [showWishlist, setShowWishlist] = useState(false);
  const [showCoupons, setShowCoupons] = useState(false);
  const [showCategories, setShowCategories] = useState(false);
  const [showOrders, setShowOrders] = useState(false);
  const [showCart, setShowCart] = useState(false);
  const [showNotifications, setShowNotifications] = useState(false);
  const [showCartMessage, setShowCartMessage] = useState(false);

  // KEEP THIS AFTER ALL STATE DECLARATIONS
  const isHomePage =
    !showCategories &&
    !showCoupons &&
    !showWishlist &&
    !showOrders &&
    !showCart &&
    !showNotifications;

    const openCart = () => {
  setShowCart(true);
  setShowNotifications(false);
  setShowWishlist(false);
  setShowCoupons(false);
  setShowCategories(false);
  setShowOrders(false);
};

const openNotifications = () => {
  setShowNotifications(true);
  setShowCart(false);
  setShowWishlist(false);
  setShowCoupons(false);
  setShowCategories(false);
  setShowOrders(false);
};
const [orders, setOrders] = useState(() =>
  customer ? readSavedData("4xabuoya-orders") : []
);

// FETCH CUSTOMER NOTIFICATIONS FROM LARAVEL
const fetchNotifications = async () => {
  try {
    const response = await api.get("/customer-notification", {
      headers: {
        Authorization: `Bearer ${authToken}`,
      },
    });

    const savedNotifications = response.data.data || [];

    const formattedNotifications = savedNotifications.map(
      (notification) => ({
        id: notification.id,
        title: notification.order_update,
        message: notification.admin_message || "",
        orderId: notification.order_id,
        createdAt: notification.sent_date,
        read: false,
      })
    );

   setNotifications((currentNotifications) =>
  formattedNotifications.map((notification) => {
    const existingNotification = currentNotifications.find(
      (item) => String(item.id) === String(notification.id)
    );

    return {
      ...notification,
      read: existingNotification?.read ?? false,
    };
  })
);

  } catch (error) {
    console.error(
      "FETCH NOTIFICATIONS ERROR:",
      error.response?.data || error
    );
  }
};

// FETCH CUSTOMER ORDERS FROM LARAVEL
const fetchOrders = async () => {
  try {
    const response = await api.get("/order", {
      headers: {
        Authorization: `Bearer ${authToken}`,
      },
    });

    const savedOrders = response.data.data || [];

    console.table(
  savedOrders.map((order) => ({
    id: order.id,
    order_status: order.order_status,
    payment_method: order.payment_method,
    payment_status: order.payment_status,
  }))
);

    console.log("ORDERS FROM LARAVEL:", savedOrders);

    const formattedOrders = savedOrders.map((savedOrder) => ({
  id: savedOrder.id,
  fulfillment_type: savedOrder.fulfillment_type || "Delivery",
  payment_method: savedOrder.payment_method || "Cash on Delivery",
      payment_status: savedOrder.payment_status || "pending",
      items: (savedOrder.items || []).map((item) => ({
        id: item.product_id,
        name: item.product?.product_name || "Product",
        price: Number(item.unit_price || 0),
        quantity: Number(item.quantity || 0),
      })),
      subtotal: Number(savedOrder.subtotal || 0),
      shipping_fee: Number(savedOrder.shipping_fee || 0),
      tax: Number(savedOrder.tax || 0),
      coupon_code: savedOrder.coupon_code || null,
      discount_amount: Number(savedOrder.discount_amount || 0),
      total: Number(
        savedOrder.grand_total ??
        savedOrder.total_amount ??
        0
      ),
      status: savedOrder.order_status || "Pending",
      order_status: savedOrder.order_status || "Pending",
      createdAt: savedOrder.created_at,
    }));

    setOrders(formattedOrders);


  } catch (error) {
    console.error(
      "FETCH ORDERS ERROR:",
      error.response?.data || error
    );
  }
};

// LOAD ORDERS WHEN CUSTOMER LOGS IN
useEffect(() => {
  if (authToken) {
    fetchOrders();
  }
}, [authToken]);

// LOAD NOTIFICATIONS WHEN CUSTOMER LOGS IN
useEffect(() => {
  if (authToken) {
    fetchNotifications();
  } else {
    setNotifications([]);
  }
}, [authToken]);

// CANCEL ORDER
const handleCancelOrder = async (orderId) => {
  console.log("CANCEL BUTTON CLICKED:", orderId);

  if (!window.confirm("Are you sure you want to cancel this order?")) {
    return;
  }

  try {
    const response = await api.post(
      `/order/${orderId}/cancel`,
      {},
      {
        headers: {
          Authorization: `Bearer ${authToken}`,
        },
      }
    );

    console.log("CANCEL RESPONSE:", response.data);

    setOrders((previousOrders) =>
      previousOrders.map((order) =>
        String(order.id) === String(orderId)
          ? {
              ...order,
              order_status: "Cancelled",
              status: "Cancelled",
            }
          : order
      )
    );

    alert("Order cancelled successfully!");
  } catch (error) {
    console.error("CANCEL ERROR:", error.response?.data || error);

    alert(
      error.response?.data?.message ||
      "Failed to cancel order."
    );
  }
};
  // COUNTS AND TOTALS
  const unreadCount = notifications.filter(
    (notification) => !notification.read
  ).length;

  
const cartTotal = cart.reduce((total, item) => {
  const product = products.find((p) => p.id === item.id);
  return total + (product ? product.price * item.quantity : 0);
}, 0);

// COUPON AND DELIVERY CALCULATIONS
const shippingFee =
  checkout.fulfillment_type === "Pickup"
    ? 0
    : selectedCoupon?.code === "FREESHIP" && cartTotal >= 150
    ? 0
    : 50;

const couponDiscount = (() => {
  if (!selectedCoupon) return 0;

  switch (selectedCoupon.code) {
    case "WELCOME150":
      return cartTotal >= 1000 ? 150 : 0;

    case "SAVE10":
      return cartTotal >= 1000
        ? Math.min(cartTotal * 0.10, 1500)
        : 0;

    case "SAVE25":
      return cartTotal >= 50
        ? Math.min(cartTotal * 0.25, 50)
        : 0;

    case "FREESHIP":
      return 0;

    default:
      return 0;
  }
})();

const finalCartTotal = Math.max(
  0,
  cartTotal + shippingFee - couponDiscount
);

const couponMinimum = {
  WELCOME150: 1000,
  SAVE10: 1000,
  SAVE25: 50,
  FREESHIP: 150,
};

const couponEligible =
  selectedCoupon &&
  cartTotal >= (couponMinimum[selectedCoupon.code] || 0);

const cartItemCount = cart.reduce(
  (total, item) => total + item.quantity,
  0
);


  // SAVE DATA
  useEffect(() => {
    localStorage.setItem(
      "4xabuoya-wishlist",
      JSON.stringify(wishlist)
    );
  }, [wishlist]);

  useEffect(() => {
    localStorage.setItem("4xabuoya-cart", JSON.stringify(cart));
  }, [cart]);

 useEffect(() => {
  if (customer) {
    localStorage.setItem(
      "4xabuoya-orders",
      JSON.stringify(orders)
    );
  } else {
    localStorage.removeItem("4xabuoya-orders");
  }
}, [orders, customer]);

  useEffect(() => {
    localStorage.setItem(
      "4xabuoya-notifications",
      JSON.stringify(notifications)
    );
  }, [notifications]);

  // CLOSE ALL OTHER PAGES
  const closeAllPages = () => {
    setShowCategories(false);
    setShowCoupons(false);
    setShowWishlist(false);
    setShowOrders(false);
    setShowCart(false);
    setShowNotifications(false);
  };

  // HOME PAGE
  const showHome = (event) => {
    if (event) event.preventDefault();

    closeAllPages();
    setActiveCategory("All");
    setSearch("");
    window.scrollTo({ top: 0, behavior: "smooth" });
  };

  // CATEGORIES PAGE
  // preserveSearch is used when submitting a product search.
  const openCategories = (preserveSearch = false) => {
    closeAllPages();
    setShowCategories(true);
    setActiveCategory("All");

    if (!preserveSearch) {
      setSearch("");
    }

    window.scrollTo({ top: 0, behavior: "smooth" });
  };

  const chooseCategory = (category) => {
    closeAllPages();
    setShowCategories(true);
    setActiveCategory(category);
    window.scrollTo({ top: 0, behavior: "smooth" });
  };

  const browseProducts = () => {
    openCategories();
  };

  // COUPONS PAGE
  const openCoupons = (event) => {
    if (event) event.preventDefault();

    closeAllPages();
    setShowCoupons(true);
    window.scrollTo({ top: 0, behavior: "smooth" });
  };

  const handleUseCoupon = (coupon) => {
  if (coupon.code === "SAVE12") {
    alert("Sorry, this coupon has expired.");
    return;
  }

  setSelectedCoupon(coupon);
  setShowCoupons(false);
  setShowCart(true);
};

  // WISHLIST PAGE
  const openWishlist = (event) => {
    if (event) event.preventDefault();

    closeAllPages();
    setShowWishlist(true);
    window.scrollTo({ top: 0, behavior: "smooth" });
  };

  const toggleWishlist = (product) => {
    setWishlist((currentWishlist) => {
      const alreadySaved = currentWishlist.some(
        (item) => item.id === product.id
      );

      if (alreadySaved) {
        return currentWishlist.filter(
          (item) => item.id !== product.id
        );
      }

      return [...currentWishlist, product];
    });
  };

  // NOTIFICATIONS
  
  const markAllNotificationsRead = () => {
    setNotifications((current) =>
      current.map((item) => ({ ...item, read: true }))
    );
  };

  const openNotification = (notification) => {
    setNotifications((current) =>
      current.map((item) =>
        item.id === notification.id
          ? { ...item, read: true }
          : item
      )
    );

    closeAllPages();

    if (notification.orderId) {
      setShowOrders(true);
    } else {
      setShowNotifications(true);
    }

    window.scrollTo({ top: 0, behavior: "smooth" });
  };

  // CART
  
const addToCart = (product) => {

  // Check if the user is logged in
  if (!customer) {
    alert("Please create an account or log in first before adding items to your cart.");
    return;
  }

  const alreadyExists = cart.some(
    (item) => item.id === product.id
  );

  const removeFromCart = (productId) => {
    setCart((current) =>
      current.filter((item) => item.id !== productId)
    );
  };


  if (!alreadyExists && cart.length >= 100) {
    alert("You can only add 100 different products to your cart.");
    return;
  }

  setCart((current) => {
    const existing = current.find(
      (item) => item.id === product.id
    );

    if (existing) {
      return current.map((item) =>
        item.id === product.id
          ? { ...item, quantity: item.quantity + 1 }
          : item
      );
    }

    return [...current, { id: product.id, quantity: 1 }];
  });

  setShowCartMessage(true);
};

const updateQuantity = (productId, change) => {
  const existing = cart.find(
    (item) => item.id === productId
  );

  if (!existing) return;

  if (change > 0 && existing.quantity >= 100) {
    alert("Maximum quantity is 100 per product.");
    return;
  }

  setCart((current) =>
    current
      .map((item) =>
        item.id === productId
          ? {
              ...item,
              quantity: Math.min(
                100,
                item.quantity + change
              ),
            }
          : item
      )
      .filter((item) => item.quantity > 0)
  );
};

const removeFromCart = (productId) => {
  setCart((current) =>
    current.filter((item) => item.id !== productId)
  );
};



  // ORDERS
  const openOrders = (event) => {
    if (event) event.preventDefault();

    closeAllPages();
    setShowOrders(true);
    window.scrollTo({ top: 0, behavior: "smooth" });
  };

  
const placeOrder = async (event) => {
  event.preventDefault();

if (checkout.payment_method === "GCash") {
  const normalizedNumber = gcashNumber.replace(/\s+/g, "");

  if (!/^09\d{9}$/.test(normalizedNumber)) {
    setCheckoutError(
      "Please enter a valid 11-digit GCash mobile number."
    );
    return;
  }
}
  if (cart.length === 0) return;

  setPlacingOrder(true);
  setCheckoutError("");

  try {
    const response = await api.post(
  "/order",
  {
  fulfillment_type: checkout.fulfillment_type,
  shipping_address:
    checkout.fulfillment_type === "Delivery"
      ? customer.address
      : null,
  payment_method: checkout.payment_method,
  coupon_code: selectedCoupon?.code || null,
  items: cart.map((item) => ({
    product_id: item.id,
    quantity: item.quantity,
  })),
},
  {
    headers: {
      Authorization: `Bearer ${authToken}`,
    },
  }
);

    const savedOrder = response.data.data;

    // Convert Laravel response to the format used by your Orders page
    
const order = {
  id: savedOrder.id,
  fulfillment_type: savedOrder.fulfillment_type || "Delivery",
  payment_method: savedOrder.payment_method || "Cash on Delivery",
  payment_status: savedOrder.payment_status || "pending",
  items: (savedOrder.items || []).map((item) => ({
    id: item.product_id,
    name: item.product?.product_name || "Product",
    price: Number(item.unit_price),
    quantity: item.quantity,
  })),
  subtotal: Number(savedOrder.subtotal || 0),
  shipping_fee: Number(savedOrder.shipping_fee || 0),
  tax: Number(savedOrder.tax || 0),
  coupon_code: savedOrder.coupon_code || null,
  discount_amount: Number(savedOrder.discount_amount || 0),
total: Number(
  savedOrder.grand_total ??
  savedOrder.total_amount ??
  0
),
  status: savedOrder.order_status || "Pending",
  order_status: savedOrder.order_status || "Pending",
  createdAt: savedOrder.created_at,
};


    setOrders((current) => [order, ...current]);

    setCart([]);

    setSelectedCoupon(null);
    setCheckout({
  payment_method: "Cash on Delivery",
  fulfillment_type: "Delivery",
});

    closeAllPages();
    setShowOrders(true);

    window.scrollTo({ top: 0, behavior: "smooth" });

  } catch (error) {
  console.error("ORDER ERROR:", error);
  console.error("STATUS:", error.response?.status);
  console.error("SERVER MESSAGE:", error.response?.data);


    const validationErrors = error.response?.data?.errors;

    if (validationErrors) {
      setCheckoutError(
        Object.values(validationErrors).flat().join(" ")
      );
    } else {
      setCheckoutError(
        error.response?.data?.message ||
        "Unable to place your order. Please try again."
      );
    }
  } finally {
    setPlacingOrder(false);
  }
};

  // PRODUCT SEARCH
const searchText = search.trim().toLowerCase();

const filteredProducts = products.filter((product) => {
  const productName = String(product.name || "").toLowerCase();
  const productDescription = String(product.description || "").toLowerCase();
  const productCategory = String(product.category || "").toLowerCase();

  const matchesCategory =
    activeCategory === "All" ||
    productCategory === activeCategory.toLowerCase();

  const matchesSearch =
    productName.includes(searchText) ||
    productDescription.includes(searchText) ||
    productCategory.includes(searchText);

  return matchesCategory && matchesSearch;
});

const displayedWishlist = wishlist.filter((product) => {
  const productName = String(product.name || "").toLowerCase();
  const productDescription = String(product.description || "").toLowerCase();
  const productCategory = String(product.category || "").toLowerCase();

  return (
    productName.includes(searchText) ||
    productDescription.includes(searchText) ||
    productCategory.includes(searchText)
  );
});

  // HERE
  const renderProductCards = (items) =>
    items.length > 0 ? (
      <div className="product-grid">
        {items.map((product) => {
          const isSaved = wishlist.some(
            (item) => item.id === product.id
          );

          return (
            <article className="product-card" key={product.id}>
              <div
                className="image-container"
                style={{
                  "--product-bg": `url("${product.image}")`,
                }}
              >
                <img
                  src={product.image}
                  alt={product.name}
                  className="product-image"
                  loading="lazy"
                />

                <span className="product-category">
                  {product.category}
                </span>
              </div>

              <div className="product-info">
                <h3>{product.name}</h3>

                <p className="description">
                  {product.description}
                </p>
                <button
  className="view-details-button"
  onClick={() => setSelectedProduct(product)}
>
  View Details
</button>
                <div className="product-rating">
  <span>★</span>{" "}
  {product.rating !== null && product.rating !== undefined
    ? Number(product.rating).toFixed(1)
    : "No rating yet"}

  <span className="rating-divider">|</span>

  <span className="sold-count">
    {product.sold ?? 0} sold
  </span>
</div>

                <div className="product-footer">
                  <strong className="product-price">
                    {formatPrice(product.price)}
                  </strong>

                  <div className="product-actions">
                    <button
                      type="button"
                      className={`wishlist-button ${
                        isSaved ? "is-saved" : ""
                      }`}
                      onClick={() => toggleWishlist(product)}
                      aria-label={
                        isSaved
                          ? `Remove ${product.name} from wishlist`
                          : `Add ${product.name} to wishlist`
                      }
                    >
                      <Heart
                        size={14}
                        fill={isSaved ? "currentColor" : "none"}
                      />
                      {isSaved ? "Saved" : "Wishlist"}
                    </button>

                    <button
                      type="button"
                      className="add-to-cart"
                      onClick={() => addToCart(product)}
                    >
                      Add to Cart
                    </button>
                  </div>
                </div>
              </div>
            </article>
          );
        })}
      </div>
    ) : (
      <div className="empty-state">
        <span className="empty-icon">
          {showWishlist ? "♡" : "⌕"}
        </span>

        <h3>
          {showWishlist
            ? "Your wishlist is empty"
            : "No products found"}
        </h3>

        <p>
          {showWishlist
            ? "Save the products you love by clicking the Wishlist button."
            : "Try another search term or choose a different category."}
        </p>

        {showWishlist && (
          <button
            type="button"
            className="shop-button"
            onClick={browseProducts}
          >
            Browse Products
          </button>
        )}
      </div>
    );


// HANDLES SUBMIT REVIEW

  const handleSubmitReview = async (event) => {
  event.preventDefault();

  if (!customer || !authToken) {
    alert("Please log in to submit a review.");
    return;
  }

  if (!selectedProduct) {
    alert("Please select a product first.");
    return;
  }

  if (!reviewComment.trim()) {
    alert("Please write a review first.");
    return;
  }

  try {
    setReviewSubmitting(true);

    await api.post(
      "/rating-and-review",
      {
        product_id: selectedProduct.id,
        score: reviewScore,
        comment: reviewComment,
      },
      {
        headers: {
          Authorization: `Bearer ${authToken}`,
        },
      }
    );

    alert("Your review has been submitted!");

    setReviewComment("");
    setReviewScore(5);

    // Reload product reviews
    const response = await api.get("/rating-and-review");

    const reviews = response.data.data || response.data;

    setProductReviews(
      reviews.filter(
        (review) =>
          Number(review.product_id) === Number(selectedProduct.id)
      )
    );

  } catch (error) {
    console.error("Review submission error:", error);

    alert(
      error.response?.data?.message ||
      "Unable to submit your review."
    );

  } finally {
    setReviewSubmitting(false);
  }
};

 return (
  <>
    {showAuth && (
  <div className="auth-overlay">
    <div className="auth-modal">
      <button
        type="button"
        className="auth-close"
        onClick={() => setShowAuth(false)}
      >
        <X size={22} />
      </button>

      <h2>
        {authMode === "register" ? "Create Your Account" : "Welcome Back!"}
      </h2>

      <p>
        {authMode === "register"
          ? "Sign up to start ordering your favorite food."
          : "Log in to continue ordering."}
      </p>

      <form onSubmit={handleAuthSubmit}>
        {authMode === "register" && (
          <>
            <input
              placeholder="First Name"
              value={authForm.first_name}
              onChange={(e) =>
                setAuthForm({ ...authForm, first_name: e.target.value })
              }
              required
            />

            <input
              placeholder="Last Name"
              value={authForm.last_name}
              onChange={(e) =>
                setAuthForm({ ...authForm, last_name: e.target.value })
              }
              required
            />

            <input
              placeholder="Contact Number"
              value={authForm.contact_number}
              onChange={(e) =>
                setAuthForm({ ...authForm, contact_number: e.target.value })
              }
              required
            />

            <textarea
              placeholder="Complete Delivery Address"
              value={authForm.address}
              onChange={(e) =>
                setAuthForm({ ...authForm, address: e.target.value })
              }
              required
            />
          </>
        )}

        <input
          type="email"
          placeholder="Email Address"
          value={authForm.email}
          onChange={(e) =>
            setAuthForm({ ...authForm, email: e.target.value })
          }
          required
        />

        <input
          type="password"
          placeholder="Password"
          value={authForm.password}
          onChange={(e) =>
            setAuthForm({ ...authForm, password: e.target.value })
          }
          required
        />

        {authMode === "register" && (
          <input
            type="password"
            placeholder="Confirm Password"
            value={authForm.password_confirmation}
            onChange={(e) =>
              setAuthForm({
                ...authForm,
                password_confirmation: e.target.value,
              })
            }
            required
          />
        )}

        {authError && <p className="auth-error">{authError}</p>}

        <button
          type="submit"
          className="auth-submit"
          disabled={authLoading}
        >
          {authLoading
            ? "Please wait..."
            : authMode === "register"
            ? "Create Account"
            : "Log In"}
        </button>
      </form>

      <p className="auth-switch">
        {authMode === "register"
          ? "Already have an account?"
          : "Don't have an account?"}

        <button
          type="button"
          onClick={() => {
            setAuthMode(authMode === "register" ? "login" : "register");
            setAuthError("");
          }}
        >
          {authMode === "register" ? "Log In" : "Sign Up"}
        </button>
      </p>
    </div>
  </div>
)}

    <div className="store">
      <header className="store-header" id="home">
        <div className="header-top">
          <a
            href="#home"
            className="logo"
            onClick={showHome}
          >
            <img src="/logo.jpg" alt="4Xabuoya Logo" />
            <span>4Xabuoya</span>
          </a>

          <form
            className="search-bar"
            onSubmit={(event) => {
              event.preventDefault();
              openCategories(true);
            }}
          >
            <Search size={20} />

            <input
              type="text"
              placeholder="Search for delicious food..."
              value={search}
              onChange={(event) => setSearch(event.target.value)}
              aria-label="Search products"
            />

            {search && (
              <button
                type="button"
                className="clear-search"
                onClick={() => setSearch("")}
                aria-label="Clear search"
              >
                <X size={17} />
              </button>
            )}

            <button type="submit" className="search-submit">
              Search
            </button>
          </form>

          <button
            type="button"
            className="cart-button"
            onClick={openCart}
            aria-label={`Cart, ${cartItemCount} items`}
          >
            <ShoppingCart size={21} />
            <span>Cart</span>
            <span className="cart-count">{cartItemCount}</span>
          </button>

          <button
            type="button"
            className="notification-button"
            aria-label={`Notifications, ${unreadCount} unread`}
            onClick={openNotifications}
          >
            <Bell size={21} />

            {unreadCount > 0 && (
              <span className="notification-count">
                {unreadCount > 99 ? "99+" : unreadCount}
              </span>
            )}
          </button>

         {customer ? (
  <div className="account-menu-wrapper">
   <button
  type="button"
  className="account-avatar"
  onClick={() => setShowAccountMenu(!showAccountMenu)}
>
  {customer?.avatar_url ? (
    <img
      src={
        customer.avatar_url.startsWith("http")
          ? customer.avatar_url
          : `http://127.0.0.1:8000${customer.avatar_url}`
      }
      alt="Profile"
      className="account-avatar-image"
    />
  ) : (
    <UserRound size={22} />
  )}
</button>

    {showAccountMenu && (
      <div className="account-dropdown">
        <h3>My Account</h3>
       <div className="account-photo-upload">
        <label htmlFor="avatar-upload">
          Change Profile Photo
        </label>

        <input
          id="avatar-upload"
          type="file"
          accept="image/*"
          onChange={handleAvatarUpload}
        />

        {avatarError && (
          <p className="avatar-error">{avatarError}</p>
        )}
      </div>

      <p><strong>Name:</strong> {customerName}</p>
      <p><strong>Email:</strong> {customer.email}</p>
      <p><strong>Contact:</strong> {customer.contact_number}</p>
      
<p><strong>Address:</strong> {customerAddress}</p>


{/* CHANGE PASSWORD BUTTON */}
<div className="change-password-section">
  <button
  type="button"
  className="change-password-button"
  onClick={() => setShowPasswordModal(true)}
>
  Change Password
</button>
</div>

{/* CHANGE PASSWORD POPUP */}
{showPasswordModal && (
  <div className="product-modal-overlay">
    <div className="avatar-editor-modal">
      <h3>Change Password</h3>

      <form onSubmit={handleChangePassword}>
        <input
          type="password"
          placeholder="Current Password"
          value={passwordForm.current_password}
          onChange={(e) =>
            setPasswordForm({
              ...passwordForm,
              current_password: e.target.value,
            })
          }
          required
        />

        <input
          type="password"
          placeholder="New Password (minimum 8 characters)"
          value={passwordForm.new_password}
          onChange={(e) =>
            setPasswordForm({
              ...passwordForm,
              new_password: e.target.value,
            })
          }
          minLength={8}
          required
        />

        <input
          type="password"
          placeholder="Confirm New Password"
          value={passwordForm.new_password_confirmation}
          onChange={(e) =>
            setPasswordForm({
              ...passwordForm,
              new_password_confirmation: e.target.value,
            })
          }
          required
        />

        {passwordError && (
          <p className="avatar-error">{passwordError}</p>
        )}

        {passwordMessage && (
          <p style={{ color: "green" }}>{passwordMessage}</p>
        )}

        <div className="avatar-editor-buttons">
          <button
            type="button"
            onClick={() => {
              setShowPasswordModal(false);
              setPasswordForm({
                current_password: "",
                new_password: "",
                new_password_confirmation: "",
              });
              setPasswordError("");
              setPasswordMessage("");
            }}
            disabled={passwordLoading}
          >
            Cancel
          </button>

          <button type="submit" disabled={passwordLoading}>
            {passwordLoading ? "Changing..." : "Save Password"}
          </button>
        </div>
      </form>
    </div>
  </div>
)}

<button
  type="button"
  onClick={handleLogout}
  className="account-logout"
>
  Log Out
</button>

      </div>
    )}
  </div>
) : (
  <button
    type="button"
    className="signup-button"
    onClick={() => navigate("/register")}
  >
    Sign Up
  </button>
)}
        </div>

        <nav className="navigation" aria-label="Main navigation">
          <a
            href="#home"
            className={isHomePage ? "active-link" : ""}
            onClick={showHome}
          >
            Home
          </a>

          <a
            href="#categories"
            className={showCategories ? "active-link" : ""}
            onClick={(event) => {
              event.preventDefault();
              openCategories();
            }}
          >
            All Categories
          </a>

          <a
            href="#coupons"
            className={showCoupons ? "active-link" : ""}
            onClick={openCoupons}
          >
            Coupons
          </a>

          <a
            href="#orders"
            className={showOrders ? "active-link" : ""}
            onClick={openOrders}
          >
            <ClipboardList size={15} /> Orders ({orders.length})
          </a>

          <a
            href="#wishlist"
            className={showWishlist ? "active-link" : ""}
            onClick={openWishlist}
          >
            <Heart size={15} /> Wishlist ({wishlist.length})
          </a>
        </nav>
      </header>

      {showAvatarEditor && selectedImage && (
  <div className="product-modal-overlay">
    <div className="avatar-editor-modal">
      <h4>Adjust Your Photo</h4>

      <div className="avatar-crop-container">
        <Cropper
          image={selectedImage}
          crop={crop}
          zoom={zoom}
          aspect={1}
          cropShape="round"
          showGrid={false}
          onCropChange={setCrop}
          onZoomChange={setZoom}
          onCropComplete={onCropComplete}
        />
      </div>

      <div className="avatar-zoom-control">
        <label>Zoom</label>
        <input
          type="range"
          min={1}
          max={3}
          step={0.1}
          value={zoom}
          onChange={(event) => setZoom(Number(event.target.value))}
        />
      </div>

      {avatarError && (
        <p className="avatar-error">{avatarError}</p>
      )}

      <div className="avatar-editor-buttons">
        <button
          type="button"
          onClick={() => {
            URL.revokeObjectURL(selectedImage);
            setSelectedImage(null);
            setShowAvatarEditor(false);
            setAvatarError("");
          }}
          disabled={avatarLoading}
        >
          Cancel
        </button>

        <button
          type="button"
          onClick={handleSaveAvatar}
          disabled={avatarLoading}
        >
          {avatarLoading ? "Saving..." : "Save Photo"}
        </button>
      </div>
    </div>
  </div>
)}

      <main>
        {/* HOME PAGE */}
        {isHomePage && (
          <>
            <section className="welcome-section">
              <div className="welcome-content">
                <span className="welcome-label">
                  WELCOME TO 4XABUOYA!
                </span>

                <h1>
                  Hungry? 4Xabuoya's got you!
                  <br />
                  Delicious food, delivered right to your doorstep.
                  Order now!
                </h1>

                <p>
                  Discover your favorite drinks, cakes, and meals
                  all in one place.
                </p>

                <button
                  type="button"
                  className="shop-button"
                  onClick={browseProducts}
                >
                  Explore Products
                </button>
              </div>
            </section>

            <section className="products-section" id="best-sellers">
              <div className="section-heading product-heading">
                <div>
                  <span className="eyebrow">
                    CUSTOMER FAVORITES
                  </span>
                  <h2>Best Sellers</h2>
                  <p>
                    Check out some of our most-loved products.
                  </p>
                </div>

                <span className="product-count">
                {Math.min(bestSellers.length, 3)} products
              </span>
              </div>

              {productsLoading ? (
              <p>Loading products...</p>
            ) : productsError ? (
              <p>{productsError}</p>
            ) : bestSellers.length === 0 ? (
              <p>No best-selling products yet.</p>
            ) : (
              renderProductCards(bestSellers.slice(0, 3))
            )}
            </section>
          </>
        )}

        {/* ALL CATEGORIES PAGE */}
        {showCategories && (
          <>
            <section className="category-section" id="categories">
              <div className="section-heading">
                <div>
                  <span className="eyebrow">
                    FIND YOUR FAVORITE
                  </span>
                  <h2>All Categories</h2>
                  <p>
                    Choose a category and find your cravings.
                  </p>
                </div>
              </div>

              <div className="category-list">
                <button
                  type="button"
                  className={
                    activeCategory === "All"
                      ? "category-button selected"
                      : "category-button"
                  }
                  onClick={() => chooseCategory("All")}
                >
                  All Products
                </button>

                {categories.map((category) => (
                  <button
                    type="button"
                    key={category}
                    className={
                      activeCategory === category
                        ? "category-button selected"
                        : "category-button"
                    }
                    onClick={() => chooseCategory(category)}
                  >
                    {category}
                  </button>
                ))}
              </div>
           
            </section>

            <section className="products-section" id="products">
              <div className="section-heading product-heading">
                <div>
                  <span className="eyebrow">MADE FOR YOU</span>
                  <h2>
                    {activeCategory === "All"
                      ? "All Products"
                      : activeCategory}
                  </h2>
                  <p>
                    {activeCategory === "All"
                      ? "Discover something delicious today."
                      : `Explore our ${activeCategory.toLowerCase()} products.`}
                  </p>
                </div>

                <span className="product-count">
                  {filteredProducts.length}{" "}
                  {filteredProducts.length === 1
                    ? "product"
                    : "products"}
                </span>
              </div>

              {filteredProducts.length > 0 ? (
  renderProductCards(filteredProducts)
) : (
  <p className="no-products-message">
    {searchText
      ? `No products found for "${search}".`
      : "No products available in this category."}
  </p>
)}
            </section>
          </>
        )}

        {/* WISHLIST PAGE */}
        {showWishlist && (
          <section className="products-section" id="wishlist">
            <div className="section-heading product-heading">
              <div>
                <span className="eyebrow">
                  YOUR SAVED FAVORITES
                </span>
                <h2>My Wishlist</h2>
                <p>Products you have saved for later.</p>
              </div>

              <span className="product-count">
                {displayedWishlist.length}{" "}
                {displayedWishlist.length === 1
                  ? "product"
                  : "products"}
              </span>
            </div>

            <button
              type="button"
              className="back-to-products"
              onClick={browseProducts}
            >
              ← Back to All Products
            </button>

            {renderProductCards(displayedWishlist)}
          </section>
        )}

        {/* COUPONS PAGE */}
        {showCoupons && (
          <section className="coupons-page" id="coupons">
            <div className="section-heading">
              <div>
                <span className="eyebrow">
                  SPECIAL OFFERS FOR YOU
                </span>
                <h2>My Coupons</h2>
                <p>
                  Save more on your favorite food and drinks!
                </p>
              </div>

              <span className="product-count">
                {coupons.length} coupons
              </span>
            </div>

            <div className="coupon-grid">
              {coupons.map((coupon) => (
                <article className="coupon-card" key={coupon.id}>
                  <div className="coupon-discount">
                    <strong>{coupon.discount}</strong>
                    <span>{coupon.discountLabel}</span>
                  </div>

                  <div className="coupon-details">
                    
                    <h3>{coupon.title}</h3>

                    {coupon.maximumText && (
                      <p>{coupon.maximumText}</p>
                    )}

                    <p>
                      Minimum spend: {coupon.minimumText}
                    </p>

                    <small>{coupon.expiration}</small>
                    <button
  type="button"
  className="shop-button"
  onClick={() => handleUseCoupon(coupon)}
  disabled={coupon.code === "SAVE12"}
>
  {selectedCoupon?.code === coupon.code
    ? "Selected"
    : coupon.code === "SAVE12"
    ? "Expired"
    : "Use Coupon"}
</button>
                  </div>
                </article>
              ))}
            </div>

            <button
              type="button"
              className="shop-button coupon-back-button"
              onClick={browseProducts}
            >
              ← Back to Products
            </button>
          </section>
        )}

        {/* NOTIFICATIONS PAGE */}
        {showNotifications && (
          <section className="account-page">
            <div className="section-heading">
              <div>
                <span className="eyebrow">STAY UPDATED</span>
                <h2>Notifications</h2>
                <p>Your order updates and recent activity.</p>
              </div>

              <button
                type="button"
                className="back-to-products"
                onClick={markAllNotificationsRead}
              >
                <CheckCheck size={15} />
                Mark all as read
              </button>
            </div>

            {notifications.length === 0 ? (
              <div className="empty-state">
                <Bell size={35} />
                <h3>No notifications yet</h3>
                <p>
                  Updates about your orders will appear here.
                </p>
              </div>
            ) : (
              <div className="notification-list">
                {notifications.map((notification) => (
                  <button
                    type="button"
                    key={notification.id}
                    className={`notification-item ${
                      notification.read ? "" : "unread"
                    }`}
                    onClick={() => openNotification(notification)}
                  >
                    <span className="notification-item-icon">
                      <Bell size={18} />
                    </span>

                    <span className="notification-item-content">
                      <strong>{notification.title}</strong>
                      <span>{notification.message}</span>
                      <small>
                        {notification.createdAt
                          ? new Date(
                              notification.createdAt
                            ).toLocaleString()
                          : ""}
                      </small>
                    </span>

                    {!notification.read && (
                      <span className="unread-dot" />
                    )}
                  </button>
                ))}
              </div>
            )}
          </section>
        )}

        
        {/* CART PAGE */}
        {showCart && (
          <section className="account-page">
            <div className="section-heading">
              <div>
                <span className="eyebrow">YOUR SELECTIONS</span>
                <h2>My Cart</h2>
                <p>
                  Review your items before placing your order.
                </p>
              </div>
            </div>

            {cart.length === 0 ? (
              <div className="empty-state">
                <ShoppingCart size={35} />
                <h3>Your cart is empty</h3>
                <p>
                  Add some delicious food and drinks to get started.
                </p>

                <button
                  type="button"
                  className="shop-button"
                  onClick={browseProducts}
                >
                  Browse Products
                </button>
              </div>
            ) : (
              <>
                <div className="order-item-list">
                  {cart.map((item) => {
                    const product = products.find(
                      (p) => p.id === item.id
                    );

                    if (!product) return null;

                    return (
                      <article
                        className="order-item"
                        key={item.id}
                      >
                        <img
                          src={product.image}
                          alt={product.name}
                        />

                        <div className="order-item-info">
                          <h3>{product.name}</h3>

                          <p>
                            {formatPrice(product.price)} each
                          </p>

                          <div className="quantity-controls">
                            <button
                              type="button"
                              onClick={() =>
                                updateQuantity(item.id, -1)
                              }
                              aria-label={`Decrease ${product.name} quantity`}
                            >
                              −
                            </button>

                            <span>{item.quantity}</span>

                            <button
                              type="button"
                              onClick={() =>
                                updateQuantity(item.id, 1)
                              }
                              aria-label={`Increase ${product.name} quantity`}
                            >
                              +
                            </button>
                          </div>
                        </div>

                        <div
  style={{
    display: "flex",
    flexDirection: "column",
    alignItems: "flex-end",
    gap: "10px",
  }}
>
  <div
  style={{
    display: "flex",
    flexDirection: "column",
    alignItems: "flex-end",
    gap: "10px",
  }}
>
  <strong>
    {formatPrice(product.price * item.quantity)}
  </strong>

  <button
    type="button"
    onClick={() => removeFromCart(item.id)}
    style={{
      color: "#d9534f",
      background: "none",
      border: "none",
      cursor: "pointer",
      fontWeight: "600",
    }}
  >
    Remove
  </button>
</div>
</div>
                      </article>
                    );
                  })}
                </div>

                <div className="cart-summary">
  <span>
    {checkout.fulfillment_type === "Pickup"
      ? "Pickup Fee"
      : "Delivery Fee"}
  </span>
  <strong>{formatPrice(shippingFee)}</strong>
</div>

<div className="cart-summary">
  <span>Delivery Fee</span>
  <strong>{formatPrice(shippingFee)}</strong>
</div>

{selectedCoupon && (
  <div className="cart-summary">
    <div>
      <strong>{selectedCoupon.title}</strong>
      <p>Code: {selectedCoupon.code}</p>

      <button
        type="button"
        onClick={() => setSelectedCoupon(null)}
        style={{
          color: "#dc3545",
          background: "none",
          border: "none",
          cursor: "pointer",
          padding: 0,
        }}
      >
        Remove Coupon
      </button>
    </div>

    <strong style={{ color: "green" }}>
      {couponEligible
        ? `-${formatPrice(couponDiscount)}`
        : "Not eligible"}
    </strong>
  </div>
)}

{selectedCoupon && !couponEligible && (
  <p style={{ color: "#dc3545" }}>
    Minimum spend is {formatPrice(
      couponMinimum[selectedCoupon.code]
    )}. Add more products to use this coupon.
  </p>
)}

<div className="cart-summary">
  <span>Grand Total</span>
  <strong>{formatPrice(finalCartTotal)}</strong>
</div>

                {/* CHECKOUT FORM */}
               {/* CHECKOUT DETAILS */}
{/* CHECKOUT DETAILS */}
<div className="checkout-details">

  <h3>Order Fulfillment</h3>

  <select
    value={checkout.fulfillment_type}
    onChange={(e) =>
      setCheckout({
        ...checkout,
        fulfillment_type: e.target.value,
      })
    }
  >
    <option value="Delivery">Home Delivery</option>
    <option value="Pickup">Store Pickup</option>
  </select>

  {checkout.fulfillment_type === "Delivery" ? (
    <>
      <h3>Delivery Information</h3>

      {!customer ? (
        <p>Please log in to continue with checkout.</p>
      ) : (
        <div className="customer-checkout-info">
          <p>
            <strong>Customer Name:</strong> {customerName}
          </p>

          <p>
            <strong>Email:</strong> {customer.email}
          </p>

          <p>
            <strong>Contact Number:</strong>{" "}
            {customer.contact_number}
          </p>

          <p>
            <strong>Delivery Address:</strong>{" "}
            {customerAddress}
          </p>
        </div>
      )}
    </>
  ) : (
    <div className="customer-checkout-info">
      <h3>Store Pickup Information</h3>
      <p>
        You selected Store Pickup. Please collect your order
        at our store when it is ready.
      </p>
      <p>
        <strong>Customer Name:</strong> {customerName}
      </p>
      <p>
        <strong>Contact Number:</strong>{" "}
        {customer?.contact_number}
      </p>
      <p>
        <strong>Pickup Fee:</strong> ₱0.00
      </p>
    </div>
  )}


  <h3>Payment Method</h3>

  <select
  
  value={checkout.payment_method}
  onChange={(e) =>
    setCheckout({
      ...checkout,
      payment_method: e.target.value,
    })
  }
>
  <option value="Cash on Delivery">
    Cash on Delivery
  </option>

  <option value="GCash">
    GCash
  </option>
</select>
{checkout.payment_method === "GCash" && (
  <div className="gcash-payment">
    <div className="gcash-header">
      <div>
        <span className="gcash-label">ONLINE PAYMENT</span>
        <h3>GCash Payment</h3>
      </div>

     
    </div>

    <p className="gcash-description">
      Enter your GCash mobile number to continue with
      your simulated payment.
    </p>

    <label htmlFor="gcashNumber">
      GCash Mobile Number
    </label>

    <div className="gcash-input-wrapper">
      <span>+63</span>

      <input
        id="gcashNumber"
        type="tel"
        placeholder="9XXXXXXXXX"
        value={gcashNumber}
        onChange={(e) => setGcashNumber(e.target.value)}
        maxLength={11}
      />
    </div>

    <p className="gcash-note">
     
    </p>
  </div>
)}

  {checkoutError && (
    <p style={{ color: "red" }}>{checkoutError}</p>
  )}

  <button
    type="button"
    className="shop-button"
    onClick={placeOrder}
    disabled={placingOrder || !customer}
  >
    {placingOrder
  ? "Placing Order..."
  : checkout.payment_method === "GCash"
    ? "Confirm Payment & Place Order"
    : "Place Order"}
  </button>
</div>
              </>
            )}
          </section>
        )}

        
{/* ORDERS PAGE */}
{showOrders && (
  <section className="account-page" id="orders">
    <div className="section-heading">
      <div>
        <span className="eyebrow">Order History</span>
        <h2>My Orders</h2>
        <p>View the orders you have placed.</p>
      </div>

      <div className="order-filters">
        {[
  "All",
  "Pending",
  "Processing",
  "Packed",
  "Ready for Pickup",
  "Out for Delivery",
  "Delivered",
  "Cancelled",
].map((status) => (
          <button
            key={status}
            type="button"
            className={activeOrderStatus === status ? "active" : ""}
            onClick={() => setActiveOrderStatus(status)}
          >
            {status}
          </button>
        ))}
      </div>
    </div>

    {orders.length === 0 ? (
      <div className="empty-state">
        <ClipboardList size={35} />
        <h3>No orders yet</h3>
        <p>Your placed orders will appear here.</p>

        <button
          type="button"
          className="shop-button"
          onClick={browseProducts}
        >
          Browse Products
        </button>
      </div>
    ) : (
      <div className="orders-list">
        {orders
          .filter((order) => {
            if (activeOrderStatus === "All") return true;

            const status =
              order.order_status || order.status || "Pending";

            return (
              status.toLowerCase() === activeOrderStatus.toLowerCase()
            );
          })
          .map((order) => {
            const status =
              order.order_status || order.status || "Pending";

            const canCancel =
              ["Pending", "Processing"].includes(status);

            const isDatabaseOrder =
              order.id !== null &&
              order.id !== undefined &&
              /^\d+$/.test(String(order.id));

            const orderNumber =
              order.order_number ||
              (isDatabaseOrder
                ? `ORD-${String(order.id).padStart(6, "0")}`
                : order.id);

            return (
              <article className="order-card" key={order.id}>
                <div className="order-card-heading">
                  <div>
                    <span className="eyebrow">
                      ORDER NUMBER
                    </span>

                    <h3>{orderNumber}</h3>

                    <small>
                      {order.createdAt || order.created_at
                        ? new Date(
                            order.createdAt || order.created_at
                          ).toLocaleString()
                        : ""}
                    </small>
                  </div>

                  <span
                    className={`order-status ${
                      status.toLowerCase().replace(/\s+/g, "-")
                    }`}
                  >
                    {status}
                  </span>
                </div>

                <div className="order-payment-info">
  <p>
    <strong>Order Type:</strong>{" "}
    {order.fulfillment_type === "Pickup"
      ? "Store Pickup"
      : "Home Delivery"}
  </p>

  <p>
    <strong>Payment Method:</strong>{" "}
    {order.payment_method || "Cash on Delivery"}
  </p>

  <p>
    <strong>Payment Status:</strong>{" "}
    {order.payment_status
      ? order.payment_status.charAt(0).toUpperCase() +
        order.payment_status.slice(1).toLowerCase()
      : "Pending"}
  </p>
</div>

                <div className="order-card-items">
                  {(Array.isArray(order.items) ? order.items : []).map(
                    (item, index) => (
                      <div
                        key={`${order.id}-${item.id || index}`}
                      >
                        <span>
                          {item.name} × {item.quantity}
                        </span>

                        <strong>
                          {formatPrice(
                            item.price * item.quantity
                          )}
                        </strong>
                      </div>
                    )
                  )}
                </div>

                

<div className="order-price-breakdown">
  <div className="cart-summary">
    <span>Subtotal</span>
    <strong>
      {formatPrice(order.subtotal ?? order.total ?? 0)}
    </strong>
  </div>

  <div className="cart-summary">
    <span>
  {order.fulfillment_type === "Pickup"
    ? "Pickup Fee"
    : "Delivery Fee"}
</span>
    <strong>
      {formatPrice(order.shipping_fee ?? 0)}
    </strong>
  </div>

  {order.coupon_code && (
    <div className="cart-summary">
      <span>Coupon ({order.coupon_code})</span>
      <strong style={{ color: "green" }}>
        -{formatPrice(order.discount_amount ?? 0)}
      </strong>
    </div>
  )}

  <div className="cart-summary">
    <span>Order Total</span>
    <strong>
      {formatPrice(
        order.total ??
        order.grand_total ??
        order.total_amount ??
        0
      )}
    </strong>
  </div>
</div>


                {canCancel && isDatabaseOrder && (
                  <div className="order-actions">
                    <button
                      type="button"
                      className="cancel-order-button"
                      onClick={() => handleCancelOrder(order.id)}
                    >
                      Cancel Order
                    </button>
                  </div>
                )}
              </article>
            );
          })}
      </div>
    )}
  </section>
)}
</main>

{/* PRODUCT DETAILS AND REVIEWS MODAL */}
{selectedProduct && (
  <div className="product-modal-overlay">
    <div className="product-modal">
      <button
        type="button"
        className="product-modal-close"
        onClick={() => {
          setSelectedProduct(null);
          setProductReviews([]);
        }}
        aria-label="Close product details"
      >
        <X size={22} />
      </button>

      <div className="product-modal-content">
        <img
          src={selectedProduct.image}
          alt={selectedProduct.name}
          className="product-modal-image"
        />

        <div className="product-modal-info">
          <span className="product-category">
            {selectedProduct.category}
          </span>

          <h2>{selectedProduct.name}</h2>

          <p>{selectedProduct.description}</p>

          <h3 className="product-modal-price">
            {formatPrice(selectedProduct.price)}
          </h3>

          <div className="product-rating">
            <span>★</span>{" "}
            {selectedProduct.rating ?? "No rating yet"}
            <span className="rating-divider">|</span>
            {selectedProduct.sold} sold
          </div>

          <button
            type="button"
            className="add-to-cart"
            onClick={() => addToCart(selectedProduct)}
          >
            Add to Cart
          </button>
        </div>
      </div>

      <div className="product-reviews-section">
        <h3>Customer Reviews</h3>

{/* CUSTOMER REVIEW FORM */}
<form
  className="review-form"
  onSubmit={handleSubmitReview}
>
  <h4>Write a Review</h4>

  {!customer ? (
    <p>Please log in to submit a review.</p>
  ) : (
    <>
      <label>Rate this product:</label>

      <div className="review-star-selector">
        {[1, 2, 3, 4, 5].map((star) => (
          <button
            key={star}
            type="button"
            onClick={() => setReviewScore(star)}
            className={star <= reviewScore ? "selected" : ""}
          >
            ★
          </button>
        ))}
      </div>

      <textarea
        placeholder="Share your experience with this product..."
        value={reviewComment}
        onChange={(e) => setReviewComment(e.target.value)}
        maxLength={1000}
      />

      <button
        type="submit"
        className="submit-review-button"
        disabled={reviewSubmitting}
      >
        {reviewSubmitting ? "Submitting..." : "Submit Review"}
      </button>

      <small>
        You can review a product only after its order is delivered.
        One review per product is allowed.
      </small>
    </>
  )}
</form>

        {reviewsLoading ? (
          <p>Loading reviews...</p>
        ) : productReviews.length === 0 ? (
          <p>No reviews yet for this product.</p>
        ) : (
          <div className="product-reviews-list">
            {productReviews.map((review) => (
              <div className="product-review-card" key={review.id}>
                <strong>
                  {review.customer
                    ? `${review.customer.first_name || ""} ${review.customer.last_name || ""}`.trim()
                    : "Customer"}
                </strong>

                <div className="review-stars">
                  {"★".repeat(Number(review.score))}
                  {"☆".repeat(5 - Number(review.score))}
                </div>

                <p>{review.comment || "No comment provided."}</p>

                <small>
                  {review.date
                    ? new Date(review.date).toLocaleDateString()
                    : ""}
                </small>
              </div>
            ))}
          </div>
        )}
      </div>
    </div>
  </div>
)}

      {/* ADD-TO-CART MESSAGE */}
      {showCartMessage && (
        <div className="toast-message" role="status">
          <ShoppingCart size={18} />

          You have {cartItemCount} item
          {cartItemCount === 1 ? "" : "s"} in your cart.

          <button
            type="button"
            onClick={() => setShowCartMessage(false)}
            aria-label="Close message"
          >
            <X size={16} />
          </button>
        </div>
      )}

      {/* FOOTER */}
      <footer className="store-footer">
        <a
          href="#home"
          className="logo"
          onClick={showHome}
        >
          <img src="/logo.jpg" alt="4Xabuoya Logo" />
          <span>4Xabuoya</span>
        </a>

        <p>
          Delicious food, delivered right to your doorstep.
        </p>

        <small>© 2026 4Xabuoya. All rights reserved.</small>
      </footer>
          </div>
    </>
  );
}

export default App;
