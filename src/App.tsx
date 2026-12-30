import { useEffect, useId, useMemo, useRef, useState } from 'react';
import { AddProductForm, type Product } from './AddProductForm';

interface InventoryItem extends Product {
  id: string;
}

type StockFilter = 'all' | 'in' | 'low' | 'out';
type SortKey = 'name' | 'price' | 'stock' | 'value';
type SortDirection = 'asc' | 'desc';
type ThemeMode = 'light' | 'dark';

const LOW_STOCK_THRESHOLD = 5;

const currencyFormatter = new Intl.NumberFormat('en-US', {
  style: 'currency',
  currency: 'USD',
});

const numberFormatter = new Intl.NumberFormat('en-US');

const SAMPLE_PRODUCTS: Product[] = [
  { name: 'Wireless Mechanical Keyboard', price: 129.99, stock: 18 },
  { name: 'USB-C 7-in-1 Hub', price: 49.5, stock: 4 },
  { name: 'Ergonomic Laptop Stand', price: 64.0, stock: 12 },
  { name: 'Noise-Canceling Headset', price: 189.0, stock: 0 },
  { name: '4K Webcam Pro', price: 149.95, stock: 3 },
];

function getStockStatus(stock: number) {
  if (stock === 0) {
    return { key: 'out' as const, label: 'Out of stock', className: 'status-out' };
  }
  if (stock < LOW_STOCK_THRESHOLD) {
    return { key: 'low' as const, label: 'Low stock', className: 'status-low' };
  }
  return { key: 'in' as const, label: 'In stock', className: 'status-ok' };
}

function getInitialTheme(): ThemeMode {
  if (typeof window !== 'undefined' && window.matchMedia) {
    return window.matchMedia('(prefers-color-scheme: dark)').matches
      ? 'dark'
      : 'light';
  }
  return 'light';
}

function BrandMark() {
  return (
    <svg viewBox="0 0 28 28" width="28" height="28" fill="none" aria-hidden="true">
      <rect width="28" height="28" rx="8" fill="currentColor" fillOpacity="0.12" />
      <path
        d="M14 6.5 21 10.5v7L14 21.5 7 17.5v-7L14 6.5Z"
        stroke="currentColor"
        strokeWidth="1.8"
        strokeLinejoin="round"
      />
      <path
        d="M7 10.5 14 14.5m0 0 7-4m-7 4v7"
        stroke="currentColor"
        strokeWidth="1.8"
        strokeLinejoin="round"
      />
    </svg>
  );
}

function SunIcon() {
  return (
    <svg viewBox="0 0 20 20" width="18" height="18" fill="none" aria-hidden="true">
      <circle cx="10" cy="10" r="3.5" stroke="currentColor" strokeWidth="1.6" />
      <path
        d="M10 2.5v1.75M10 15.75v1.75M2.5 10h1.75M15.75 10h1.75M4.7 4.7l1.25 1.25M14.05 14.05l1.25 1.25M15.3 4.7l-1.25 1.25M5.95 14.05 4.7 15.3"
        stroke="currentColor"
        strokeWidth="1.6"
        strokeLinecap="round"
      />
    </svg>
  );
}

function MoonIcon() {
  return (
    <svg viewBox="0 0 20 20" width="18" height="18" fill="none" aria-hidden="true">
      <path
        d="M16.4 11.7A6.75 6.75 0 0 1 8.3 3.6a6.75 6.75 0 1 0 8.1 8.1Z"
        stroke="currentColor"
        strokeWidth="1.6"
        strokeLinejoin="round"
      />
    </svg>
  );
}

function SearchIcon() {
  return (
    <svg viewBox="0 0 16 16" width="15" height="15" fill="none" aria-hidden="true">
      <circle cx="7" cy="7" r="4.5" stroke="currentColor" strokeWidth="1.5" />
      <path
        d="m10.5 10.5 3 3"
        stroke="currentColor"
        strokeWidth="1.5"
        strokeLinecap="round"
      />
    </svg>
  );
}

function SortIcon({ active, direction }: { active: boolean; direction: SortDirection }) {
  return (
    <svg
      className={`sort-icon ${active ? 'is-active' : ''}`}
      viewBox="0 0 12 12"
      width="12"
      height="12"
      fill="none"
      aria-hidden="true"
    >
      <path
        d="M3.5 4.5 6 2l2.5 2.5"
        stroke="currentColor"
        strokeWidth="1.35"
        strokeLinecap="round"
        strokeLinejoin="round"
        opacity={active && direction === 'desc' ? 0.25 : 1}
      />
      <path
        d="M3.5 7.5 6 10l2.5-2.5"
        stroke="currentColor"
        strokeWidth="1.35"
        strokeLinecap="round"
        strokeLinejoin="round"
        opacity={active && direction === 'asc' ? 0.25 : 1}
      />
    </svg>
  );
}

function TrashIcon() {
  return (
    <svg viewBox="0 0 16 16" width="15" height="15" fill="none" aria-hidden="true">
      <path
        d="M2.5 4h11M6 4V2.75h4V4M4.25 4l.5 9.25h6.5L11.75 4"
        stroke="currentColor"
        strokeWidth="1.4"
        strokeLinecap="round"
        strokeLinejoin="round"
      />
    </svg>
  );
}

function DownloadIcon() {
  return (
    <svg viewBox="0 0 16 16" width="15" height="15" fill="none" aria-hidden="true">
      <path
        d="M8 2.5v7.25m0 0-2.75-2.75M8 9.75l2.75-2.75M2.75 11.75v1a.75.75 0 0 0 .75.75h9a.75.75 0 0 0 .75-.75v-1"
        stroke="currentColor"
        strokeWidth="1.4"
        strokeLinecap="round"
        strokeLinejoin="round"
      />
    </svg>
  );
}

function SparkIcon() {
  return (
    <svg viewBox="0 0 16 16" width="15" height="15" fill="none" aria-hidden="true">
      <path
        d="M8 2 9.4 6.6 14 8l-4.6 1.4L8 14l-1.4-4.6L2 8l4.6-1.4L8 2Z"
        stroke="currentColor"
        strokeWidth="1.4"
        strokeLinejoin="round"
      />
    </svg>
  );
}

function EmptyIllustration() {
  return (
    <svg
      className="empty-illustration"
      viewBox="0 0 72 72"
      width="68"
      height="68"
      fill="none"
      aria-hidden="true"
    >
      <circle cx="36" cy="36" r="30" fill="currentColor" fillOpacity="0.06" />
      <path
        d="M36 18 51 26.5v19L36 54l-15-8.5v-19L36 18Z"
        stroke="currentColor"
        strokeWidth="2"
        strokeLinejoin="round"
        strokeOpacity="0.6"
      />
      <path
        d="M21 26.5 36 35m0 0 15-8.5M36 35v19"
        stroke="currentColor"
        strokeWidth="2"
        strokeLinejoin="round"
        strokeOpacity="0.4"
      />
      <circle cx="51" cy="23" r="6" fill="var(--surface)" stroke="currentColor" strokeWidth="2" />
      <path
        d="M51 20.5v5M48.5 23h5"
        stroke="currentColor"
        strokeWidth="1.8"
        strokeLinecap="round"
      />
    </svg>
  );
}

export function App() {
  const [products, setProducts] = useState<InventoryItem[]>([]);
  const [query, setQuery] = useState('');
  const [filter, setFilter] = useState<StockFilter>('all');
  const [sortKey, setSortKey] = useState<SortKey>('name');
  const [sortDirection, setSortDirection] = useState<SortDirection>('asc');
  const [theme, setTheme] = useState<ThemeMode>(getInitialTheme);
  const [notice, setNotice] = useState<{
    message: string;
    undoItem?: InventoryItem;
  } | null>(null);

  const idCounter = useRef(1);
  const noticeTimerRef = useRef<number | null>(null);
  const headingId = useId();
  const searchId = useId();

  useEffect(() => {
    document.documentElement.dataset.theme = theme;
  }, [theme]);

  useEffect(() => {
    return () => {
      if (noticeTimerRef.current !== null) {
        window.clearTimeout(noticeTimerRef.current);
      }
    };
  }, []);

  const showNotice = (message: string, undoItem?: InventoryItem) => {
    if (noticeTimerRef.current !== null) {
      window.clearTimeout(noticeTimerRef.current);
    }
    setNotice({ message, undoItem });
    noticeTimerRef.current = window.setTimeout(() => {
      setNotice(null);
      noticeTimerRef.current = null;
    }, 4500);
  };

  const makeId = () => {
    const next = idCounter.current;
    idCounter.current += 1;
    return `sku-${next}`;
  };

  const handleAddProduct = (product: Product) => {
    const item: InventoryItem = { ...product, id: makeId() };
    setProducts((prev) => [item, ...prev]);
    showNotice(`Added "${product.name}" to inventory.`);
  };

  const handleLoadSamples = () => {
    const seeded = SAMPLE_PRODUCTS.map((item) => ({
      ...item,
      id: makeId(),
    }));
    setProducts(seeded);
    setFilter('all');
    setQuery('');
    showNotice(`Loaded ${seeded.length} sample products.`);
  };

  const handleAdjustStock = (id: string, delta: number) => {
    setProducts((prev) =>
      prev.map((item) =>
        item.id === id
          ? { ...item, stock: Math.max(0, item.stock + delta) }
          : item,
      ),
    );
  };

  const handleRemoveProduct = (item: InventoryItem) => {
    setProducts((prev) => prev.filter((entry) => entry.id !== item.id));
    showNotice(`Removed "${item.name}".`, item);
  };

  const handleUndoRemove = () => {
    if (!notice?.undoItem) return;
    const restored = notice.undoItem;
    setProducts((prev) => [restored, ...prev]);
    showNotice(`Restored "${restored.name}".`);
  };

  const handleSort = (nextKey: SortKey) => {
    if (sortKey === nextKey) {
      setSortDirection((prev) => (prev === 'asc' ? 'desc' : 'asc'));
    } else {
      setSortKey(nextKey);
      setSortDirection(nextKey === 'name' ? 'asc' : 'desc');
    }
  };

  const handleExportCsv = () => {
    if (products.length === 0) return;

    const escapeCsv = (value: string) =>
      /[",\n]/.test(value) ? `"${value.replace(/"/g, '""')}"` : value;

    const header = 'Name,Price,Stock,Line Value,Status';
    const rows = products.map((item) => {
      const status = getStockStatus(item.stock).label;
      return [
        escapeCsv(item.name),
        item.price.toFixed(2),
        String(item.stock),
        (item.price * item.stock).toFixed(2),
        status,
      ].join(',');
    });

    const blob = new Blob([[header, ...rows].join('\n')], {
      type: 'text/csv;charset=utf-8;',
    });
    const url = URL.createObjectURL(blob);
    const link = document.createElement('a');
    link.href = url;
    link.download = 'product-inventory.csv';
    document.body.appendChild(link);
    link.click();
    link.remove();
    URL.revokeObjectURL(url);
    showNotice('Exported inventory as CSV.');
  };

  const stats = useMemo(() => {
    let totalUnits = 0;
    let totalValue = 0;
    let inStockCount = 0;
    let lowStockCount = 0;
    let outOfStockCount = 0;

    for (const item of products) {
      totalUnits += item.stock;
      totalValue += item.price * item.stock;
      if (item.stock === 0) {
        outOfStockCount += 1;
      } else if (item.stock < LOW_STOCK_THRESHOLD) {
        lowStockCount += 1;
      } else {
        inStockCount += 1;
      }
    }

    return {
      totalUnits,
      totalValue,
      inStockCount,
      lowStockCount,
      outOfStockCount,
      attentionCount: lowStockCount + outOfStockCount,
    };
  }, [products]);

  const maxStock = useMemo(
    () => Math.max(10, ...products.map((item) => item.stock)),
    [products],
  );

  const visibleProducts = useMemo(() => {
    const normalizedQuery = query.trim().toLowerCase();

    const filtered = products.filter((item) => {
      if (normalizedQuery && !item.name.toLowerCase().includes(normalizedQuery)) {
        return false;
      }
      if (filter === 'all') return true;
      return getStockStatus(item.stock).key === filter;
    });

    const sorted = [...filtered].sort((a, b) => {
      let comparison = 0;
      if (sortKey === 'name') {
        comparison = a.name.localeCompare(b.name);
      } else if (sortKey === 'price') {
        comparison = a.price - b.price;
      } else if (sortKey === 'stock') {
        comparison = a.stock - b.stock;
      } else {
        comparison = a.price * a.stock - b.price * b.stock;
      }
      return sortDirection === 'asc' ? comparison : -comparison;
    });

    return sorted;
  }, [products, query, filter, sortKey, sortDirection]);

  const ariaSortFor = (key: SortKey) => {
    if (sortKey !== key) return 'none' as const;
    return sortDirection === 'asc' ? ('ascending' as const) : ('descending' as const);
  };

  return (
    <div className="app-shell">
      <header className="topbar">
        <div className="topbar-inner">
          <div className="brand">
            <div className="brand-mark">
              <BrandMark />
            </div>
            <div>
              <h1>Product Inventory</h1>
              <p className="brand-subtitle">
                Catalog management &amp; real-time stock valuation
              </p>
            </div>
          </div>

          <div className="topbar-actions">
            <span className="session-pill">
              <span className="session-dot" aria-hidden="true" />
              {products.length} {products.length === 1 ? 'SKU' : 'SKUs'}
            </span>
            <button
              type="button"
              className="btn btn-icon"
              onClick={() => setTheme((prev) => (prev === 'light' ? 'dark' : 'light'))}
              aria-label={`Switch to ${theme === 'light' ? 'dark' : 'light'} theme`}
              aria-pressed={theme === 'dark'}
              title={`Switch to ${theme === 'light' ? 'dark' : 'light'} theme`}
            >
              {theme === 'light' ? <MoonIcon /> : <SunIcon />}
            </button>
          </div>
        </div>
      </header>

      <main className="page">
        <section className="kpi-grid" aria-label="Inventory summary">
          <article className="kpi-card">
            <span className="kpi-label">Total Products</span>
            <strong className="kpi-value">{numberFormatter.format(products.length)}</strong>
            <span className="kpi-meta">Active catalog SKUs</span>
          </article>

          <article className="kpi-card">
            <span className="kpi-label">Total Units</span>
            <strong className="kpi-value">{numberFormatter.format(stats.totalUnits)}</strong>
            <span className="kpi-meta">Across all inventory items</span>
          </article>

          <article className="kpi-card">
            <span className="kpi-label">Inventory Value</span>
            <strong className="kpi-value">
              {currencyFormatter.format(stats.totalValue)}
            </strong>
            <span className="kpi-meta">Estimated retail value</span>
          </article>

          <article className={`kpi-card ${stats.attentionCount > 0 ? 'kpi-warn' : ''}`}>
            <span className="kpi-label">Needs Attention</span>
            <strong className="kpi-value">
              {numberFormatter.format(stats.attentionCount)}
            </strong>
            <span className="kpi-meta">
              {stats.attentionCount === 0
                ? 'All items well stocked'
                : `${stats.lowStockCount} low, ${stats.outOfStockCount} out`}
            </span>
          </article>
        </section>

        <div className="workspace-grid">
          <aside className="form-column">
            <AddProductForm onAdd={handleAddProduct} />
          </aside>

          <section className="card table-card" aria-labelledby={headingId}>
            <div className="table-card-header">
              <div>
                <h2 id={headingId}>Inventory Catalog</h2>
                <p className="muted-sm">
                  Search, filter, sort, or adjust stock quantities inline.
                </p>
              </div>
              <div className="header-actions">
                {products.length > 0 && (
                  <button
                    type="button"
                    className="btn btn-secondary btn-sm"
                    onClick={handleExportCsv}
                  >
                    <DownloadIcon />
                    <span>Export CSV</span>
                  </button>
                )}
              </div>
            </div>

            {products.length > 0 && (
              <div className="toolbar">
                <search className="search-wrap" aria-label="Filter inventory">
                  <label htmlFor={searchId} className="visually-hidden">
                    Search products by name
                  </label>
                  <span className="search-icon" aria-hidden="true">
                    <SearchIcon />
                  </span>
                  <input
                    id={searchId}
                    type="search"
                    value={query}
                    onChange={(event) => setQuery(event.target.value)}
                    placeholder="Search products…"
                    autoCorrect="off"
                    autoCapitalize="none"
                    spellCheck={false}
                  />
                </search>

                <div className="filter-group" role="group" aria-label="Stock status filter">
                  {(
                    [
                      { key: 'all', label: 'All', count: products.length },
                      { key: 'in', label: 'In stock', count: stats.inStockCount },
                      { key: 'low', label: 'Low', count: stats.lowStockCount },
                      { key: 'out', label: 'Out', count: stats.outOfStockCount },
                    ] as const
                  ).map((option) => (
                    <button
                      key={option.key}
                      type="button"
                      className={`filter-pill ${filter === option.key ? 'is-active' : ''}`}
                      onClick={() => setFilter(option.key)}
                      aria-pressed={filter === option.key}
                    >
                      <span>{option.label}</span>
                      <span className="filter-count">{option.count}</span>
                    </button>
                  ))}
                </div>
              </div>
            )}

            {products.length === 0 ? (
              <div className="empty-state">
                <EmptyIllustration />
                <h3>No products in inventory yet</h3>
                <p className="muted-sm">
                  Use the form on the left to add your first item, or populate the table
                  with realistic sample products.
                </p>
                <button
                  type="button"
                  className="btn btn-secondary"
                  onClick={handleLoadSamples}
                >
                  <SparkIcon />
                  <span>Load sample items</span>
                </button>
              </div>
            ) : visibleProducts.length === 0 ? (
              <div className="empty-state empty-state-compact">
                <h3>No matching products</h3>
                <p className="muted-sm">
                  Try adjusting your search query or switching the stock filter.
                </p>
                <button
                  type="button"
                  className="btn btn-secondary btn-sm"
                  onClick={() => {
                    setQuery('');
                    setFilter('all');
                  }}
                >
                  Reset filters
                </button>
              </div>
            ) : (
              <div
                className="table-wrapper"
                tabIndex={0}
                role="region"
                aria-labelledby={headingId}
              >
                <table className="inventory-table">
                  <thead>
                    <tr>
                      <th scope="col" aria-sort={ariaSortFor('name')}>
                        <button
                          type="button"
                          className="sort-btn"
                          onClick={() => handleSort('name')}
                        >
                          <span>Product</span>
                          <SortIcon
                            active={sortKey === 'name'}
                            direction={sortDirection}
                          />
                        </button>
                      </th>
                      <th scope="col" className="num" aria-sort={ariaSortFor('price')}>
                        <button
                          type="button"
                          className="sort-btn sort-btn-end"
                          onClick={() => handleSort('price')}
                        >
                          <span>Price</span>
                          <SortIcon
                            active={sortKey === 'price'}
                            direction={sortDirection}
                          />
                        </button>
                      </th>
                      <th scope="col" aria-sort={ariaSortFor('stock')}>
                        <button
                          type="button"
                          className="sort-btn"
                          onClick={() => handleSort('stock')}
                        >
                          <span>Stock</span>
                          <SortIcon
                            active={sortKey === 'stock'}
                            direction={sortDirection}
                          />
                        </button>
                      </th>
                      <th scope="col" className="num" aria-sort={ariaSortFor('value')}>
                        <button
                          type="button"
                          className="sort-btn sort-btn-end"
                          onClick={() => handleSort('value')}
                        >
                          <span>Total</span>
                          <SortIcon
                            active={sortKey === 'value'}
                            direction={sortDirection}
                          />
                        </button>
                      </th>
                      <th scope="col" className="actions-col">
                        <span className="visually-hidden">Actions</span>
                      </th>
                    </tr>
                  </thead>
                  <tbody>
                    {visibleProducts.map((product) => {
                      const status = getStockStatus(product.stock);
                      const fillPercent = Math.min(
                        100,
                        Math.round((product.stock / maxStock) * 100),
                      );
                      return (
                        <tr key={product.id}>
                          <th scope="row" className="product-cell">
                            <span className="product-title">{product.name}</span>
                            <span className="product-sku">{product.id.toUpperCase()}</span>
                          </th>
                          <td className="num mono-cell">
                            {currencyFormatter.format(product.price)}
                          </td>
                          <td className="stock-cell">
                            <div className="stock-stack">
                              <div className="stock-top">
                                <span className={`status-pill ${status.className}`}>
                                  <span className="status-dot" aria-hidden="true" />
                                  {status.label}
                                </span>
                                <div className="stepper" role="group" aria-label={`Adjust stock for ${product.name}`}>
                                  <button
                                    type="button"
                                    className="stepper-btn"
                                    onClick={() => handleAdjustStock(product.id, -1)}
                                    disabled={product.stock === 0}
                                    aria-label={`Decrease stock of ${product.name}`}
                                  >
                                    −
                                  </button>
                                  <span className="stepper-value">
                                    {product.stock}
                                  </span>
                                  <button
                                    type="button"
                                    className="stepper-btn"
                                    onClick={() => handleAdjustStock(product.id, 1)}
                                    aria-label={`Increase stock of ${product.name}`}
                                  >
                                    +
                                  </button>
                                </div>
                              </div>
                              <div className="stock-bar" aria-hidden="true">
                                <div
                                  className={`stock-bar-fill ${status.className}`}
                                  style={{ inlineSize: `${fillPercent}%` }}
                                />
                              </div>
                            </div>
                          </td>
                          <td className="num mono-cell total-cell">
                            {currencyFormatter.format(product.price * product.stock)}
                          </td>
                          <td className="actions-col">
                            <button
                              type="button"
                              className="btn-row-delete"
                              onClick={() => handleRemoveProduct(product)}
                              aria-label={`Remove ${product.name}`}
                              title={`Remove ${product.name}`}
                            >
                              <TrashIcon />
                            </button>
                          </td>
                        </tr>
                      );
                    })}
                  </tbody>
                </table>
              </div>
            )}

            {products.length > 0 && (
              <footer className="table-footer">
                <span>
                  Showing <strong>{visibleProducts.length}</strong> of{' '}
                  <strong>{products.length}</strong> products
                </span>
                <div className="footer-totals">
                  <span>
                    Units: <strong>{numberFormatter.format(stats.totalUnits)}</strong>
                  </span>
                  <span>
                    Total value:{' '}
                    <strong>{currencyFormatter.format(stats.totalValue)}</strong>
                  </span>
                </div>
              </footer>
            )}
          </section>
        </div>
      </main>

      {notice && (
        <div className="toast" role="status" aria-live="polite">
          <span>{notice.message}</span>
          {notice.undoItem && (
            <button
              type="button"
              className="toast-action"
              onClick={handleUndoRemove}
            >
              Undo
            </button>
          )}
        </div>
      )}
    </div>
  );
}

export default App;
