import BuyerLayout from "../layouts/BuyerLayout";
import Cart from "../pages/buyer/Cart";
import Checkout from "../pages/buyer/Checkout";
import Favorites from "../pages/buyer/Favorites";
import Orders from "../pages/buyer/Orders";
import ProductDetail from "../pages/buyer/ProductDetail";
import Products from "../pages/buyer/Products";
import Profile from "../pages/buyer/Profile";
import Settings from "../pages/buyer/Settings";
import Shop from "../pages/buyer/Shop";
import StoreDetail from "../pages/buyer/StoreDetail";

export const buyerRoutes = {
  path: "/",
  Component: BuyerLayout,
  children: [
    { path: "shop", Component: Shop },
    { path: "products", Component: Products },
    { path: "products/:id", Component: ProductDetail },
    { path: "stores/:id", Component: StoreDetail },
    { path: "cart", Component: Cart },
    { path: "checkout", Component: Checkout },
    { path: "orders", Component: Orders },
    { path: "favorites", Component: Favorites },
    { path: "profile", Component: Profile },
    { path: "settings", Component: Settings },
  ],
};
