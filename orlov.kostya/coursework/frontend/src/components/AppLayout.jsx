import { Link, NavLink, Outlet, useLocation } from "react-router-dom";
import { useAuth } from "../context/AuthContext";
import { useCart } from "../context/CartContext";

export default function AppLayout() {
  const { user, logout } = useAuth();
  const { count } = useCart();
  const location = useLocation();

  return (
    <div className="app-shell">
      <header className="header">
        <div className="header-inner">
          <Link className="logo" to="/" aria-label="Gadget Hub — на главную">
            <span className="logo-mark">GH</span>
            <span>GADGET <b>HUB</b></span>
          </Link>
          <nav className="main-nav" aria-label="Основная навигация">
            {user && (
              <NavLink className={({ isActive }) => isActive ? "nav-link active" : "nav-link"} to="/catalog">
                <img src="/assets/catalog.svg" alt="" /> Каталог
              </NavLink>
            )}
          </nav>
          <div className="header-actions">
            {user ? (
              <>
                <button className="text-action" type="button" onClick={logout}>Выйти</button>
                <Link className="cart-link" to="/cart" aria-label={`Корзина, товаров: ${count}`}>
                  <span className="cart-icon">⌑</span>
                  {count > 0 && <span className="cart-count">{count}</span>}
                </Link>
              </>
            ) : (
              <Link className="text-action" to="/login">
                Войти
              </Link>
            )}
          </div>
        </div>
      </header>
      <main className={location.pathname === "/" ? "main home-main" : "main"}>
        <Outlet />
      </main>
      <footer className="footer">
        <div className="footer-inner">
          <Link className="logo footer-logo" to="/">
            <span className="logo-mark">GH</span>
            <span>GADGET <b>HUB</b></span>
          </Link>
          <div className="social-links">
            <a href="https://t.me" target="_blank" rel="noreferrer"><img src="/assets/telegram.png" alt="Telegram" /></a>
            <a href="https://vk.com" target="_blank" rel="noreferrer"><img src="/assets/vk.png" alt="ВКонтакте" /></a>
            <a href="https://wa.me" target="_blank" rel="noreferrer"><img src="/assets/whatsapp.png" alt="WhatsApp" /></a>
          </div>
          <div className="phones">
            <a href="tel:+78005553535">8 (800) 555-35-35</a>
            <a href="tel:+78125553535">+7 (812) 555-35-35</a>
          </div>
        </div>
      </footer>
    </div>
  );
}
