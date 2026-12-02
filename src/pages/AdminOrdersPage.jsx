
import { useEffect, useState } from "react";
import { useNavigate } from "react-router-dom";

import {
  Box,
  Button,
  Typography,
  Alert,
  CircularProgress,
  Paper,
  Table,
  TableBody,
  TableCell,
  TableContainer,
  TableHead,
  TableRow,
  Chip,
} from "@mui/material";

import CloseIcon from "@mui/icons-material/Close";

import api from "../api/axios";

const orderStatuses = [
  "Pending",
  "Processing",
  "Packed",
  "Ready for Pickup",
  "Shipped",
  "Delivered",
  "Cancelled",
];

function AdminOrdersPage() {
  const navigate = useNavigate();

  const [orders, setOrders] = useState([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState("");
  const [message, setMessage] = useState("");
  const [savingId, setSavingId] = useState(null);

  // FETCH ALL ORDERS
  const fetchOrders = async () => {
    try {
      setLoading(true);
      setError("");

      const response = await api.get("/admin/orders");

      setOrders(response.data.data || []);
    } catch (err) {
      console.error("Error fetching orders:", err);

      setError(
        err.response?.data?.message ||
          "Unable to load customer orders."
      );
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    fetchOrders();
  }, []);

  // UPDATE ORDER STATUS
  const handleStatusChange = async (orderId, newStatus) => {
    try {
      setSavingId(orderId);
      setMessage("");
      setError("");

      const response = await api.patch(
        `/admin/orders/${orderId}/status`,
        {
          order_status: newStatus,
        }
      );

      const updatedOrder = response.data.data || response.data;

      setOrders((previousOrders) =>
        previousOrders.map((order) =>
          order.id === orderId
            ? { ...order, ...updatedOrder }
            : order
        )
      );

      setMessage(
        `Order #${orderId} updated to ${newStatus}.`
      );
    } catch (err) {
      console.error("Error updating order:", err);

      setError(
        err.response?.data?.message ||
          "Unable to update order status."
      );
    } finally {
      setSavingId(null);
    }
  };

  // FORMAT PRICE
  const formatPrice = (amount) => {
    return `₱${Number(amount || 0).toLocaleString("en-PH", {
      minimumFractionDigits: 2,
      maximumFractionDigits: 2,
    })}`;
  };

  // FORMAT DATE
  const formatDate = (date) => {
    if (!date) return "N/A";

    return new Date(date).toLocaleDateString("en-PH", {
      year: "numeric",
      month: "short",
      day: "numeric",
    });
  };

  // STATUS CHIP COLOR
  const getStatusColor = (status) => {
    switch (status) {
      case "Delivered":
        return "success";

      case "Cancelled":
        return "error";

      case "Processing":
      case "Packed":
      case "Shipped":
      case "Ready for Pickup":
        return "info";

      default:
        return "warning";
    }
  };

  return (
    <Box>
      {/* PAGE HEADER */}
      <Box
        sx={{
          display: "flex",
          justifyContent: "space-between",
          alignItems: { xs: "flex-start", sm: "center" },
          flexDirection: { xs: "column", sm: "row" },
          gap: 2,
          mb: 3,
        }}
      >
        <Box>
          <Button
            variant="outlined"
            color="inherit"
            startIcon={<CloseIcon />}
            onClick={() => navigate("/admin")}
            sx={{ mb: 2 }}
          >
            Back to Admin
          </Button>

          <Typography
            variant="h4"
            color="primary"
            fontWeight={800}
          >
            Orders Management
          </Typography>

          <Typography color="text.secondary">
            View and manage customer orders in 4Xabuoya.
          </Typography>
        </Box>

        <Button
          variant="contained"
          onClick={fetchOrders}
          disabled={loading}
        >
          Refresh Orders
        </Button>
      </Box>

      {/* SUCCESS MESSAGE */}
      {message && (
        <Alert
          severity="success"
          sx={{ mb: 2 }}
          onClose={() => setMessage("")}
        >
          {message}
        </Alert>
      )}

      {/* ERROR MESSAGE */}
      {error && (
        <Alert
          severity="error"
          sx={{ mb: 2 }}
          action={
            <Button
              color="inherit"
              size="small"
              onClick={fetchOrders}
            >
              Retry
            </Button>
          }
        >
          {error}
        </Alert>
      )}

      {/* LOADING */}
      {loading && (
        <Box
          sx={{
            display: "flex",
            justifyContent: "center",
            py: 5,
          }}
        >
          <CircularProgress />
        </Box>
      )}

      {/* ORDERS TABLE */}
      {!loading && !error && (
        <>
          <Typography
            variant="body2"
            color="text.secondary"
            sx={{ mb: 2 }}
          >
            Total Orders: {orders.length}
          </Typography>

          {orders.length === 0 ? (
            <Alert severity="info">
              No customer orders found.
            </Alert>
          ) : (
            <TableContainer
              component={Paper}
              sx={{
                borderRadius: 3,
                overflowX: "auto",
              }}
            >
              <Table sx={{ minWidth: 1200 }}>
                <TableHead>
                  <TableRow
                    sx={{ backgroundColor: "#fff0e6" }}
                  >
                    <TableCell>
                      <strong>Order ID</strong>
                    </TableCell>

                    <TableCell>
                      <strong>Customer</strong>
                    </TableCell>

                    <TableCell>
                      <strong>Products</strong>
                    </TableCell>

                    <TableCell>
                      <strong>Date</strong>
                    </TableCell>

                    <TableCell>
                      <strong>Total</strong>
                    </TableCell>

                    <TableCell>
                      <strong>Payment</strong>
                    </TableCell>

                    <TableCell>
                    <strong>Order Type</strong>
                    </TableCell>

                    <TableCell>
                      <strong>Status</strong>
                    </TableCell>

                    <TableCell>
                      <strong>Update Status</strong>
                    </TableCell>
                  </TableRow>
                </TableHead>

                <TableBody>
                  {orders.map((order) => (
                    <TableRow
                      key={order.id}
                      hover
                    >
                      {/* ORDER ID */}
                      <TableCell>
                        #{order.id}
                      </TableCell>

                      {/* CUSTOMER */}
                      <TableCell>
                        {order.customer
                          ? `${order.customer.first_name || ""} ${
                              order.customer.last_name || ""
                            }`.trim()
                          : "Unknown Customer"}

                        <Typography
                          variant="caption"
                          display="block"
                          color="text.secondary"
                        >
                          {order.customer?.email || ""}
                        </Typography>
                      </TableCell>

                      {/* PRODUCTS */}
                      <TableCell>
                        {order.items?.map((item) => (
                          <Typography
                            key={item.id}
                            variant="body2"
                            sx={{ mb: 0.5 }}
                          >
                            {item.product?.product_name ||
                              "Product"}{" "}
                            × {item.quantity}
                          </Typography>
                        ))}
                      </TableCell>

                      {/* DATE */}
                      <TableCell>
                        {formatDate(order.order_date)}
                      </TableCell>

                      {/* TOTAL */}
                      <TableCell>
                        <strong>
                          {formatPrice(
                            order.grand_total ??
                              order.total_amount
                          )}
                        </strong>
                      </TableCell>

                      {/* PAYMENT */}
                      <TableCell>
                        <Typography variant="body2" fontWeight={600}>
                          {order.payment_method || "N/A"}
                        </Typography>

                        <Chip
                          label={order.payment_status || "Pending"}
                          color={
                            order.payment_status === "Paid"
                              ? "success"
                              : order.payment_status === "Cancelled"
                              ? "error"
                              : "warning"
                          }
                          size="small"
                          sx={{ mt: 1 }}
                        />
                      </TableCell>

                      {/* ORDER TYPE */}
<TableCell>
  <Chip
    label={
      order.fulfillment_type === "Pickup"
        ? "Store Pickup"
        : "Home Delivery"
    }
    color={
      order.fulfillment_type === "Pickup"
        ? "info"
        : "success"
    }
    size="small"
  />
</TableCell>

                      {/* CURRENT STATUS */}
                      <TableCell>
                        <Chip
                          label={
                            order.order_status || "Pending"
                          }
                          color={getStatusColor(
                            order.order_status
                          )}
                          size="small"
                        />
                      </TableCell>

                      {/* UPDATE STATUS DROPDOWN */}
                      <TableCell>
                        
<select
  value={order.order_status || "Pending"}
  disabled={
    savingId === order.id ||
    order.order_status === "Cancelled"
  }
  onChange={(e) => {
    const newStatus = e.target.value;

    if (newStatus !== order.order_status) {
      handleStatusChange(order.id, newStatus);
    }
  }}
  style={{
    minWidth: "165px",
    padding: "10px 36px 10px 14px",
    borderRadius: "10px",
    border: "1.5px solid #a33a2b",
    backgroundColor: "#fff8f0",
    color: "#70291f",
    fontSize: "13px",
    fontWeight: 600,
    fontFamily: "inherit",
    cursor:
      savingId === order.id ||
      order.order_status === "Cancelled"
        ? "not-allowed"
        : "pointer",
    outline: "none",
    transition: "all 0.2s ease",
    opacity:
      savingId === order.id ||
      order.order_status === "Cancelled"
        ? 0.6
        : 1,
  }}
  onFocus={(e) => {
    e.target.style.boxShadow = "0 0 0 3px rgba(163, 58, 43, 0.15)";
  }}
  onBlur={(e) => {
    e.target.style.boxShadow = "none";
  }}
>
 {orderStatuses
  .filter((status) => {
    if (order.fulfillment_type === "Pickup") {
      return status !== "Shipped";
    }

    return status !== "Ready for Pickup";
  })
  .map((status) => (
    <option key={status} value={status}>
      {status}
    </option>
  ))}
</select>

                        {savingId === order.id && (
                          <CircularProgress
                            size={16}
                            sx={{ ml: 1 }}
                          />
                        )}
                      </TableCell>
                    </TableRow>
                  ))}
                </TableBody>
              </Table>
            </TableContainer>
          )}
        </>
      )}
    </Box>
  );
}

export default AdminOrdersPage;
