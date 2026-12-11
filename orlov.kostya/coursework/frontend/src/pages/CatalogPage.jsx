import { useEffect, useMemo, useState } from "react";
import { api } from "../api";
import ProductCard from "../components/ProductCard";
import ProductModal from "../components/ProductModal";

const emptyFilters = { minPrice: "", maxPrice: "", categories: [], colors: [] };

export default function CatalogPage() {
  const [products, setProducts] = useState([]);
  const [filterOptions, setFilterOptions] = useState({ categories: [], colors: [] });
  const [draft, setDraft] = useState(emptyFilters);
  const [applied, setApplied] = useState(emptyFilters);
  const [sort, setSort] = useState("new");
  const [direction, setDirection] = useState("desc");
  const [page, setPage] = useState(1);
  const [selected, setSelected] = useState(null);
  const pageSize = 9;

  useEffect(() => {
    api.filters().then(setFilterOptions).catch(() => {});
  }, []);

  useEffect(() => {
    const params = new URLSearchParams();
    if (applied.minPrice) params.set("minPrice", applied.minPrice);
    if (applied.maxPrice) params.set("maxPrice", applied.maxPrice);
    if (applied.categories.length === 1) params.set("category", applied.categories[0]);
    if (applied.colors.length === 1) params.set("color", applied.colors[0]);
    params.set("sort", sort);
    params.set("direction", direction);
    api.goods(`?${params}`).then(setProducts).catch(() => setProducts([]));
  }, [applied, sort, direction]);

  const filteredProducts = useMemo(() => {
    if (applied.categories.length > 1) return products.filter((item) => applied.categories.includes(item.category));
    if (applied.colors.length > 1) return products.filter((item) => applied.colors.includes(item.color));
    return products;
  }, [products, applied]);

  const pages = Math.max(1, Math.ceil(filteredProducts.length / pageSize));
  const visible = filteredProducts.slice((page - 1) * pageSize, page * pageSize);

  function toggleValue(field, value) {
    setDraft((current) => ({
      ...current,
      [field]: current[field].includes(value)
        ? current[field].filter((item) => item !== value)
        : [...current[field], value],
    }));
  }

  function apply() {
    setApplied(draft);
    setPage(1);
  }

  function reset() {
    setDraft(emptyFilters);
    setApplied(emptyFilters);
    setPage(1);
  }

  return (
    <div className="catalog-page">
      <p className="eyebrow">Gadget Hub / Каталог</p>
      <h1>Каталог</h1>
      <div className="catalog-toolbar">
        <span>Сортировка:</span>
        <select value={sort} onChange={(event) => setSort(event.target.value)}>
          <option value="new">Новизна</option>
          <option value="price">Цена</option>
          <option value="rating">Популярность</option>
        </select>
        <select value={direction} onChange={(event) => setDirection(event.target.value)}>
          <option value="desc">По убыванию</option>
          <option value="asc">По возрастанию</option>
        </select>
      </div>
      <div className="catalog-layout">
        <aside className="filters">
          <h2>Фильтры</h2>
          <fieldset>
            <legend>Цена</legend>
            <div className="price-fields">
              <input type="number" placeholder="От" value={draft.minPrice} onChange={(event) => setDraft({ ...draft, minPrice: event.target.value })} />
              <input type="number" placeholder="До" value={draft.maxPrice} onChange={(event) => setDraft({ ...draft, maxPrice: event.target.value })} />
            </div>
          </fieldset>
          <fieldset>
            <legend>Тип товара</legend>
            {filterOptions.categories.map((category) => (
              <label className="check-row" key={category}>
                <input type="checkbox" checked={draft.categories.includes(category)} onChange={() => toggleValue("categories", category)} />
                <span>{category}</span>
              </label>
            ))}
          </fieldset>
          <fieldset>
            <legend>Цвет</legend>
            {filterOptions.colors.map((color) => (
              <label className="check-row" key={color}>
                <input type="checkbox" checked={draft.colors.includes(color)} onChange={() => toggleValue("colors", color)} />
                <span>{color}</span>
              </label>
            ))}
          </fieldset>
          <button className="primary-button" type="button" onClick={apply}>Показать</button>
          <button className="secondary-button" type="button" onClick={reset}>Сбросить</button>
        </aside>
        <section className="catalog-results">
          {visible.length ? (
            <div className="catalog-grid">
              {visible.map((product) => <ProductCard product={product} onOpen={setSelected} key={product.id} />)}
            </div>
          ) : (
            <div className="no-results">Товары по вашему запросу не найдены</div>
          )}
          {pages > 1 && (
            <nav className="pagination" aria-label="Страницы каталога">
              {page > 1 && <button type="button" onClick={() => setPage(page - 1)}>←</button>}
              {Array.from({ length: pages }, (_, index) => index + 1).filter((number) => number <= 3 || number === pages).map((number) => (
                <button className={number === page ? "active" : ""} type="button" key={number} onClick={() => setPage(number)}>{number}</button>
              ))}
              {pages > 3 && <span>…</span>}
              {page < pages && <button type="button" onClick={() => setPage(page + 1)}>→</button>}
            </nav>
          )}
        </section>
      </div>
      <ProductModal product={selected} onClose={() => setSelected(null)} />
    </div>
  );
}
