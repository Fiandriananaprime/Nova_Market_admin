import SellerLayout from "../layouts/SellerLayout";
import SellerAddProduct from "../pages/seller/AddProduct";
import SellerAnalytics from "../pages/seller/Analytics";
import SellerCustomers from "../pages/seller/Customers";
import SellerDashboard from "../pages/seller/Dashboard";
import SellerInventory from "../pages/seller/Inventory";
import SellerOrders from "../pages/seller/Orders";
import SellerProducts from "../pages/seller/Products";
import SellerPromotions from "../pages/seller/Promotions";
import SellerReviews from "../pages/seller/Reviews";
import SellerStoreSettings from "../pages/seller/StoreSettings";

export const sellerRoutes = {
  path: "/seller",
  Component: SellerLayout,
  children: [
    { index: true, Component: SellerDashboard },
    { path: "products", Component: SellerProducts },
    { path: "products/new", Component: SellerAddProduct },
    { path: "inventory", Component: SellerInventory },
    { path: "orders", Component: SellerOrders },
    { path: "customers", Component: SellerCustomers },
    { path: "promotions", Component: SellerPromotions },
    { path: "reviews", Component: SellerReviews },
    { path: "analytics", Component: SellerAnalytics },
    { path: "store", Component: SellerStoreSettings },
    { path: "settings", Component: SellerStoreSettings },
  ],
};
