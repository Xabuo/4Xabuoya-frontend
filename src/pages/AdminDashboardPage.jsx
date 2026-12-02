
import { useEffect, useState, useCallback } from "react";
import { useNavigate } from "react-router-dom";
import Cropper from "react-easy-crop";

import {
  LayoutDashboard,
  ShoppingBag,
  Package,
  Tags,
  Users,
  ChartColumn,
  LogOut,
  ShieldCheck,
} from "lucide-react";

import api from "../api/axios";
import "./AdminDashboardPage.css";

// CREATE IMAGE
const createImage = (url) =>
  new Promise((resolve, reject) => {
    const image = new Image();

    image.onload = () => resolve(image);
    image.onerror = reject;
    image.src = url;
  });

// GET CROPPED IMAGE
const getCroppedImg = async (imageSrc, pixelCrop) => {
  const image = await createImage(imageSrc);

  const canvas = document.createElement("canvas");
  const context = canvas.getContext("2d");

  canvas.width = pixelCrop.width;
  canvas.height = pixelCrop.height;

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
        if (!blob) {
          reject(new Error("Unable to crop image."));
          return;
        }

        resolve(blob);
      },
      "image/jpeg",
      0.9
    );
  });
};

function AdminDashboardPage() {
  const navigate = useNavigate();

  const [admin, setAdmin] = useState(() => {
    const savedAdmin = localStorage.getItem("4xabuoya-admin");
    return savedAdmin ? JSON.parse(savedAdmin) : null;
  });

  // ADMIN PROFILE
  const [showProfileMenu, setShowProfileMenu] = useState(false);
  const [avatarLoading, setAvatarLoading] = useState(false);
  const [avatarError, setAvatarError] = useState("");

  // PROFILE PHOTO CROPPER
  const [showCropModal, setShowCropModal] = useState(false);
  const [selectedImage, setSelectedImage] = useState(null);
  const [crop, setCrop] = useState({ x: 0, y: 0 });
  const [zoom, setZoom] = useState(1);
  const [croppedAreaPixels, setCroppedAreaPixels] = useState(null);

  // ADMIN CHANGE PASSWORD
  const [showPasswordModal, setShowPasswordModal] = useState(false);

  const [passwordForm, setPasswordForm] = useState({
    current_password: "",
    new_password: "",
    new_password_confirmation: "",
  });

  const [passwordError, setPasswordError] = useState("");
  const [passwordMessage, setPasswordMessage] = useState("");
  const [passwordLoading, setPasswordLoading] = useState(false);

  const [loading, setLoading] = useState(true);

  const [stats, setStats] = useState({
    totalOrders: 0,
    totalProducts: 0,
    totalCustomers: 0,
    totalSales: 0,
  });

  const adminToken = localStorage.getItem("4xabuoya-admin-token");

  // VERIFY ADMIN TOKEN
  useEffect(() => {
    const verifyAdmin = async () => {
      if (!adminToken) {
        navigate("/admin/login", { replace: true });
        return;
      }

      try {
        await api.get("/admin", {
          headers: {
            Authorization: `Bearer ${adminToken}`,
          },
        });

        // FETCH DASHBOARD STATISTICS
        const results = await Promise.allSettled([
          api.get("/admin/sales-reports"),
          api.get("/products"),
          api.get("/admin/customers"),
        ]);

        const salesData =
          results[0].status === "fulfilled"
            ? results[0].value.data
            : {};

        const productsData =
          results[1].status === "fulfilled"
            ? results[1].value.data.data || results[1].value.data
            : [];

        const customersData =
          results[2].status === "fulfilled"
            ? results[2].value.data.data || results[2].value.data
            : [];

        setStats({
          totalOrders: salesData.total_orders ?? 0,
          totalProducts: Array.isArray(productsData)
            ? productsData.length
            : 0,
          totalCustomers: Array.isArray(customersData)
            ? customersData.length
            : 0,
          totalSales: Number(salesData.total_revenue ?? 0),
        });

        setLoading(false);
      } catch (error) {
        localStorage.removeItem("4xabuoya-admin");
        localStorage.removeItem("4xabuoya-admin-token");

        navigate("/admin/login", { replace: true });
      }
    };

    verifyAdmin();
  }, [adminToken, navigate]);

  // ADMIN LOGOUT
  const handleLogout = async () => {
    try {
      await api.post(
        "/admin/logout",
        {},
        {
          headers: {
            Authorization: `Bearer ${adminToken}`,
          },
        }
      );
    } catch (error) {
      console.error("Admin logout error:", error);
    } finally {
      localStorage.removeItem("4xabuoya-admin");
      localStorage.removeItem("4xabuoya-admin-token");

      navigate("/admin/login", { replace: true });
    }
  };

  // SELECT PROFILE PHOTO
  const handleAvatarSelect = (e) => {
    const file = e.target.files[0];

    // Allow selecting the same image again
    e.target.value = "";

    if (!file) return;

    if (!file.type.startsWith("image/")) {
      setAvatarError("Please select a valid image.");
      return;
    }

    setAvatarError("");

    const imageUrl = URL.createObjectURL(file);

    setSelectedImage(imageUrl);
    setCrop({ x: 0, y: 0 });
    setZoom(1);
    setCroppedAreaPixels(null);
    setShowCropModal(true);
    setShowProfileMenu(false);
  };

  // SAVE CROPPED AREA
  const onCropComplete = useCallback(
    (croppedArea, croppedAreaPixels) => {
      setCroppedAreaPixels(croppedAreaPixels);
    },
    []
  );

  // CLOSE CROPPER
  const closeCropModal = () => {
    if (selectedImage) {
      URL.revokeObjectURL(selectedImage);
    }

    setSelectedImage(null);
    setShowCropModal(false);
    setCrop({ x: 0, y: 0 });
    setZoom(1);
    setCroppedAreaPixels(null);
  };

  // UPLOAD CROPPED PROFILE PHOTO
  const handleAvatarUpload = async () => {
    if (!selectedImage || !croppedAreaPixels) {
      setAvatarError("Please select and crop an image first.");
      return;
    }

    setAvatarLoading(true);
    setAvatarError("");

    try {
      const croppedBlob = await getCroppedImg(
        selectedImage,
        croppedAreaPixels
      );

      const croppedFile = new File(
        [croppedBlob],
        "admin-profile.jpg",
        { type: "image/jpeg" }
      );

      const formData = new FormData();
      formData.append("avatar", croppedFile);

      const response = await api.post(
        "/admin/avatar",
        formData,
        {
          headers: {
            Authorization: `Bearer ${adminToken}`,
          },
        }
      );

      const updatedAdmin = {
        ...admin,
        profile_photo: response.data.profile_photo,
      };

      setAdmin(updatedAdmin);

      localStorage.setItem(
        "4xabuoya-admin",
        JSON.stringify(updatedAdmin)
      );

      closeCropModal();
    } catch (error) {
      setAvatarError(
        error.response?.data?.message ||
          error.message ||
          "Unable to upload profile photo."
      );
    } finally {
      setAvatarLoading(false);
    }
  };

  // ADMIN: CHANGE PASSWORD
  const handleChangePassword = async (e) => {
    e.preventDefault();

    setPasswordError("");
    setPasswordMessage("");
    setPasswordLoading(true);

    try {
      const response = await api.put(
        "/admin/change-password",
        passwordForm,
        {
          headers: {
            Authorization: `Bearer ${adminToken}`,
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
    } catch (error) {
      const validationErrors = error.response?.data?.errors;

      setPasswordError(
        validationErrors
          ? Object.values(validationErrors).flat().join(" ")
          : error.response?.data?.message ||
              "Unable to change password. Please try again."
      );
    } finally {
      setPasswordLoading(false);
    }
  };

  if (loading) {
    return <div className="admin-loading">Verifying Admin access...</div>;
  }

  return (
    <div className="admin-layout">

      {/* SIDEBAR */}
      <aside className="admin-sidebar">
        <div className="admin-brand">
          <ShieldCheck size={30} />
          <div>
            <h2>4Xabuoya</h2>
            <span>Admin Panel</span>
          </div>
        </div>

        <nav className="admin-navigation">
          <p className="admin-nav-label">MAIN MENU</p>

          <button
            type="button"
            className="admin-nav-item active"
            onClick={() => navigate("/admin")}
          >
            <LayoutDashboard size={19} />
            Dashboard
          </button>

          <button
            type="button"
            className="admin-nav-item"
            onClick={() => navigate("/admin/orders")}
          >
            <ShoppingBag size={19} />
            Orders
          </button>

          <button
            type="button"
            className="admin-nav-item"
            onClick={() => navigate("/admin/products")}
          >
            <Package size={19} />
            Products
          </button>

          <button
            type="button"
            className="admin-nav-item"
            onClick={() => navigate("/admin/categories")}
          >
            <Tags size={19} />
            Categories
          </button>

          <button
            type="button"
            className="admin-nav-item"
            onClick={() => navigate("/admin/customers")}
          >
            <Users size={19} />
            Customers
          </button>

          <button
            type="button"
            className="admin-nav-item"
            onClick={() => navigate("/admin/sales-reports")}
          >
            <ChartColumn size={19} />
            Sales Reports
          </button>
        </nav>

        <button
          className="admin-logout-button"
          onClick={handleLogout}
        >
          <LogOut size={19} />
          Log Out
        </button>
      </aside>

      {/* MAIN CONTENT */}
      <main className="admin-main">

        <header className="admin-topbar">
          <div>
            <span className="admin-eyebrow">ADMINISTRATION</span>
            <h1>Dashboard</h1>
          </div>

          {/* ADMIN PROFILE */}
          <div className="admin-profile-container">
            <button
              type="button"
              className="admin-profile"
              onClick={() => setShowProfileMenu(!showProfileMenu)}
            >
              <div className="admin-avatar">
                {admin?.profile_photo ? (
                  <img
                    src={admin.profile_photo}
                    alt="Admin Profile"
                  />
                ) : (
                  admin?.name?.charAt(0)?.toUpperCase() || "A"
                )}
              </div>

              <div>
                <strong>{admin?.name || "Administrator"}</strong>
                <span>Administrator</span>
              </div>
            </button>

            {showProfileMenu && (
              <div className="admin-profile-dropdown">
                <h3>My Account</h3>

                <div className="admin-account-photo">
                  <div className="admin-avatar">
                    {admin?.profile_photo ? (
                      <img
                        src={admin.profile_photo}
                        alt="Admin Profile"
                      />
                    ) : (
                      admin?.name?.charAt(0)?.toUpperCase() || "A"
                    )}
                  </div>

                  <label htmlFor="admin-avatar-upload">
                    Change Profile Photo
                  </label>

                  <input
                    id="admin-avatar-upload"
                    type="file"
                    accept="image/*"
                    onChange={handleAvatarSelect}
                    hidden
                  />

                  {avatarError && (
                    <p className="avatar-error">{avatarError}</p>
                  )}

                  {avatarLoading && <p>Uploading photo...</p>}
                </div>

                <p><strong>Name:</strong> {admin?.name}</p>
                <p><strong>Email:</strong> {admin?.email}</p>

                <button
                  type="button"
                  onClick={() => {
                    setShowPasswordModal(true);
                    setShowProfileMenu(false);
                    setPasswordError("");
                    setPasswordMessage("");
                  }}
                >
                  Change Password
                </button>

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

          {/* ADMIN CHANGE PASSWORD POPUP */}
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
                    <p style={{ color: "green" }}>
                      {passwordMessage}
                    </p>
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

                    <button
                      type="submit"
                      disabled={passwordLoading}
                    >
                      {passwordLoading
                        ? "Changing..."
                        : "Save Password"}
                    </button>
                  </div>
                </form>
              </div>
            </div>
          )}
        </header>

        {/* ADMIN PROFILE PHOTO CROPPER */}
        {showCropModal && selectedImage && (
          <div className="product-modal-overlay">
            <div className="admin-crop-modal">
              <h3>Adjust Profile Photo</h3>

              <div className="admin-crop-container">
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

              <div className="admin-zoom-control">
                <label htmlFor="admin-photo-zoom">
                  Zoom
                </label>

                <input
                  id="admin-photo-zoom"
                  type="range"
                  min={1}
                  max={3}
                  step={0.1}
                  value={zoom}
                  onChange={(e) =>
                    setZoom(Number(e.target.value))
                  }
                />
              </div>

              {avatarError && (
                <p className="avatar-error">{avatarError}</p>
              )}

              <div className="avatar-editor-buttons">
                <button
                  type="button"
                  onClick={closeCropModal}
                  disabled={avatarLoading}
                >
                  Cancel
                </button>

                <button
                  type="button"
                  onClick={handleAvatarUpload}
                  disabled={avatarLoading || !croppedAreaPixels}
                >
                  {avatarLoading ? "Uploading..." : "Save Photo"}
                </button>
              </div>
            </div>
          </div>
        )}

        {/* WELCOME SECTION */}
        <section className="admin-welcome">
          <div>
            <h2>Welcome back, {admin?.name || "Admin"}!</h2>
            <p>
              Manage your 4Xabuoya store from your admin dashboard.
            </p>
          </div>
        </section>

        {/* DASHBOARD STATISTICS */}
        <section className="admin-stats">
          <div className="admin-stat-card">
            <ShoppingBag size={24} />
            <span>Total Orders</span>
            <h2>{stats.totalOrders}</h2>
            <small>All registered orders</small>
          </div>

          <div className="admin-stat-card">
            <Package size={24} />
            <span>Total Products</span>
            <h2>{stats.totalProducts}</h2>
            <small>Products in your store</small>
          </div>

          <div className="admin-stat-card">
            <Users size={24} />
            <span>Total Customers</span>
            <h2>{stats.totalCustomers}</h2>
            <small>Registered customers</small>
          </div>

          <div className="admin-stat-card">
            <ChartColumn size={24} />
            <span>Total Sales</span>
            <h2>
              ₱{stats.totalSales.toLocaleString("en-PH", {
                minimumFractionDigits: 2,
                maximumFractionDigits: 2,
              })}
            </h2>
            <small>Revenue from delivered orders</small>
          </div>
        </section>

        {/* STORE OVERVIEW */}
        <section className="admin-content-card">
          <h2>Store Overview</h2>
          <p>
            Your dashboard displays your store's current orders,
            products, registered customers, and sales information.
          </p>
        </section>

      </main>
    </div>
  );
}

export default AdminDashboardPage;
