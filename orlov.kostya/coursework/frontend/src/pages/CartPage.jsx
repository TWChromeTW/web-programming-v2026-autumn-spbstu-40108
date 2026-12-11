import { useEffect, useState } from "react";
import { Link } from "react-router-dom";
import { api } from "../api";
import { useCart } from "../context/CartContext";
import { priceLabel } from "../components/ProductCard";

export default function CartPage() {
  const { items, total, clearCart, changeQuantity, removeItems } = useCart();
  const [tab, setTab] = useState("cart");
  const [orders, setOrders] = useState([]);
  const [selected, setSelected] = useState([]);
  const [deleteTarget, setDeleteTarget] = useState(null);
  const [success, setSuccess] = useState(false);
  const [form, setForm] = useState({
    email: "",
    phone: "",
    delivery: "Самовывоз",
    address: "",
    payment: "По карте",
    packaging: false,
  });
  const [errors, setErrors] = useState({});

  useEffect(() => {
    if (tab === "history") {
      api.orders().then(setOrders).catch(() => setOrders([]));
    }
  }, [tab]);

  function toggleSelected(id) {
    setSelected((current) => current.includes(id) ? current.filter((item) => item !== id) : [...current, id]);
  }

  function confirmDelete() {
    removeItems(deleteTarget);
    setDeleteTarget(null);
    setSelected([]);
  }

  async function submitOrder(event) {
    event.preventDefault();
    const nextErrors = {};
    if (!form.phone.trim()) nextErrors.phone = "Заполните обязательное поле";
    if (form.delivery === "Доставка" && !form.address.trim()) nextErrors.address = "Заполните обязательное поле";
    setErrors(nextErrors);
    if (Object.keys(nextErrors).length) return;

    const payload = {
      ...form,
      items: items.map((item) => ({
        productId: item.id,
        name: item.name,
        price: item.price,
        quantity: item.quantity,
        image: item.image,
      })),
    };
    try {
      await api.createOrder(payload);
      clearCart();
      setSuccess(true);
    } catch (error) {
      setErrors({ server: error.message });
    }
  }

  return (
    <div className="cart-page">
      <p className="eyebrow">Gadget Hub / Корзина</p>
      <h1>Корзина</h1>
      <div className="cart-tabs" role="tablist">
        <button className={tab === "cart" ? "active" : ""} type="button" onClick={() => setTab("cart")}>Корзина</button>
        <button className={tab === "history" ? "active" : ""} type="button" onClick={() => setTab("history")}>История заказов</button>
      </div>

      {tab === "history" ? (
        <section className="order-history">
          {orders.length ? (
            <div className="order-list">
              {orders.map((order) => (
                <article className="order-row" key={order.id}>
                  <div><span>Заказ</span><strong>№ {order.id}</strong></div>
                  <div><span>Дата оформления</span><strong>{new Date(order.createdAt).toLocaleDateString("ru-RU")}</strong></div>
                  <div><span>Количество товаров</span><strong>{order.items.reduce((sum, item) => sum + item.quantity, 0)} шт.</strong></div>
                  <div><span>Стоимость</span><strong>{priceLabel(order.total)}</strong></div>
                </article>
              ))}
            </div>
          ) : (
            <div className="empty-history">История заказов пока пуста</div>
          )}
        </section>
      ) : success ? (
        <section className="order-success">
          <span className="success-mark">✓</span>
          <h2>Спасибо, ваш заказ успешно оформлен</h2>
          <Link className="primary-button" to="/catalog">Перейти в каталог</Link>
        </section>
      ) : items.length === 0 ? (
        <section className="empty-cart">
          <div className="empty-cart-icon">⌑</div>
          <p>Ознакомьтесь с новинками и хитами на главной или найдите нужное в каталоге</p>
          <Link className="primary-button" to="/catalog">Перейти в каталог</Link>
        </section>
      ) : (
        <div className="cart-layout">
          <section className="cart-items">
            <div className="cart-list-heading">
              <span>Товары в корзине</span>
              {selected.length > 0 && (
                <button type="button" onClick={() => setDeleteTarget(selected)}>Удалить выбранные ({selected.length})</button>
              )}
            </div>
            {items.map((item) => (
              <article className="cart-row" key={item.id}>
                <input type="checkbox" checked={selected.includes(item.id)} onChange={() => toggleSelected(item.id)} aria-label={`Выбрать ${item.name}`} />
                <img src={item.image} alt="" />
                <div className="cart-name"><h3>{item.name}</h3><button type="button" onClick={() => setDeleteTarget([item.id])}>Удалить</button></div>
                <div className="quantity-control large">
                  <button type="button" onClick={() => changeQuantity(item, item.quantity - 1)}>−</button>
                  <span>{item.quantity}</span>
                  <button type="button" onClick={() => changeQuantity(item, item.quantity + 1)}>+</button>
                </div>
                <strong>{priceLabel(item.price * item.quantity)}</strong>
              </article>
            ))}
          </section>
          <aside className="checkout">
            <h2>Оформление заказа</h2>
            <form onSubmit={submitOrder} noValidate>
              <label>Почта<input type="email" value={form.email} onChange={(event) => setForm({ ...form, email: event.target.value })} placeholder="mail@example.ru" /></label>
              <label>Номер телефона *<input value={form.phone} onChange={(event) => setForm({ ...form, phone: event.target.value })} className={errors.phone ? "invalid" : ""} placeholder="+7 999 000-00-00" />{errors.phone && <span className="field-error">{errors.phone}</span>}</label>
              <fieldset>
                <legend>Способ получения</legend>
                <label className="radio-row"><input type="radio" checked={form.delivery === "Самовывоз"} onChange={() => setForm({ ...form, delivery: "Самовывоз", address: "" })} />Самовывоз</label>
                <label className="radio-row"><input type="radio" checked={form.delivery === "Доставка"} onChange={() => setForm({ ...form, delivery: "Доставка" })} />Доставка</label>
              </fieldset>
              {form.delivery === "Доставка" && (
                <label>Адрес *<input value={form.address} onChange={(event) => setForm({ ...form, address: event.target.value })} className={errors.address ? "invalid" : ""} />{errors.address && <span className="field-error">{errors.address}</span>}</label>
              )}
              <label>Оплата
                <select value={form.payment} onChange={(event) => setForm({ ...form, payment: event.target.value })}>
                  <option>По карте</option>
                  <option>Наличными</option>
                </select>
              </label>
              <label className="check-row"><input type="checkbox" checked={form.packaging} onChange={(event) => setForm({ ...form, packaging: event.target.checked })} />Нужна упаковка</label>
              {errors.server && <div className="server-error">{errors.server}</div>}
              <div className="checkout-total"><span>Итого</span><strong>{priceLabel(total)}</strong></div>
              <button className="primary-button checkout-button" type="submit">Оформить заказ</button>
            </form>
          </aside>
        </div>
      )}

      {deleteTarget && (
        <div className="modal-backdrop" role="presentation">
          <section className="confirm-modal" role="dialog" aria-modal="true" aria-label="Подтверждение удаления">
            <h2>Удалить товар?</h2>
            <p>Вы уверены, что хотите удалить выбранные товары из корзины?</p>
            <div>
              <button className="secondary-button" type="button" onClick={() => setDeleteTarget(null)}>Отмена</button>
              <button className="danger-button" type="button" onClick={confirmDelete}>Удалить</button>
            </div>
          </section>
        </div>
      )}
    </div>
  );
}
