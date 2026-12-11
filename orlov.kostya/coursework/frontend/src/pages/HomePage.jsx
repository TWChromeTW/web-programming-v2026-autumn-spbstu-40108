import { useEffect, useState } from "react";
import { Link } from "react-router-dom";
import { api } from "../api";
import ProductCard from "../components/ProductCard";
import ProductModal from "../components/ProductModal";

function Carousel({ title, products }) {
  const [start, setStart] = useState(0);
  const [selected, setSelected] = useState(null);
  const visible = products.length ? Array.from({ length: 4 }, (_, index) => products[(start + index) % products.length]) : [];

  return (
    <section className="carousel-section">
      <div className="section-heading">
        <h2>{title}</h2>
        <div className="carousel-controls">
          <button type="button" aria-label="Предыдущие товары" onClick={() => setStart((start - 1 + products.length) % products.length)}>←</button>
          <button type="button" aria-label="Следующие товары" onClick={() => setStart((start + 1) % products.length)}>→</button>
        </div>
      </div>
      <div className="carousel-grid">
        {visible.map((product, index) => <ProductCard product={product} onOpen={setSelected} key={`${product.id}-${index}`} />)}
      </div>
      <ProductModal product={selected} onClose={() => setSelected(null)} />
    </section>
  );
}

export default function HomePage() {
  const [products, setProducts] = useState([]);

  useEffect(() => {
    api.goods("").then(setProducts).catch(() => setProducts([]));
  }, []);

  const hits = products.filter((product) => product.isHit);
  const news = products.filter((product) => product.isNew);

  return (
    <>
      <section className="hero">
        <div className="hero-copy">
          <p className="eyebrow">Новые технологии уже здесь</p>
          <h1>Гаджеты для<br />современной жизни</h1>
          <p>Оригинальная техника, быстрый сервис и доставка в день заказа.</p>
          <Link className="primary-button hero-button" to="/catalog">Перейти в каталог</Link>
        </div>
        <div className="hero-banner">
          <img src="/assets/goods/image_29.png" alt="Gadget Hub" />
        </div>
      </section>
      <Carousel title="Хиты продаж" products={hits.length ? hits : products} />
      <Carousel title="Новинки" products={news.length ? news : products} />
      <section className="benefits" aria-label="Преимущества">
        <article><span>🚚</span><div><h3>Доставка в день заказа</h3><p>При оформлении до 14:00</p></div></article>
        <article><span>◆</span><div><h3>Оригинальные товары</h3><p>Только проверенные бренды</p></div></article>
        <article><span>↩</span><div><h3>Возврат 14 дней</h3><p>Без лишних вопросов</p></div></article>
      </section>
      <section className="contacts">
        <h2>Контакты</h2>
        <div><p>Санкт-Петербург, Невский проспект, 28</p><p>Пн–Вс: 10:00–21:00</p></div>
        <a href="mailto:hello@gadgethub.ru">hello@gadgethub.ru</a>
      </section>
    </>
  );
}
