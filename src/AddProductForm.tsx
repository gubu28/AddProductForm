import {
  useId,
  useRef,
  useState,
  type ChangeEvent,
  type FocusEvent,
  type FormEvent,
} from 'react';

export interface Product {
  name: string;
  price: number;
  stock: number;
}

export interface ProductFormState {
  name: string;
  price: string;
  stock: string;
}

export interface AddProductFormProps {
  onAdd: (product: Product) => void;
}

type FormField = keyof ProductFormState;
type FormErrors = Partial<Record<FormField, string>>;
type TouchedState = Partial<Record<FormField, boolean>>;

const INITIAL_FORM_STATE: ProductFormState = {
  name: '',
  price: '',
  stock: '',
};

const previewCurrency = new Intl.NumberFormat('en-US', {
  style: 'currency',
  currency: 'USD',
});

function validateField(field: FormField, value: string): string | undefined {
  if (field === 'name') {
    if (!value.trim()) {
      return 'Enter a product name.';
    }
    return undefined;
  }

  if (field === 'price') {
    const trimmed = value.trim();
    const parsed = Number(trimmed);
    if (!trimmed || !Number.isFinite(parsed) || parsed < 0) {
      return 'Enter a valid price of 0.00 or higher.';
    }
    return undefined;
  }

  const trimmed = value.trim();
  const parsed = Number(trimmed);
  if (!trimmed || !Number.isInteger(parsed) || parsed < 0) {
    return 'Enter a whole number of 0 or higher.';
  }
  return undefined;
}

function validateForm(values: ProductFormState): FormErrors {
  const errors: FormErrors = {};
  const fields: FormField[] = ['name', 'price', 'stock'];

  for (const field of fields) {
    const message = validateField(field, values[field]);
    if (message) {
      errors[field] = message;
    }
  }

  return errors;
}

function ErrorIcon() {
  return (
    <svg
      className="inline-icon"
      viewBox="0 0 16 16"
      width="14"
      height="14"
      fill="none"
      aria-hidden="true"
    >
      <circle cx="8" cy="8" r="6.5" stroke="currentColor" strokeWidth="1.5" />
      <path
        d="M8 4.75v3.5M8 10.75h.01"
        stroke="currentColor"
        strokeWidth="1.5"
        strokeLinecap="round"
      />
    </svg>
  );
}

function PlusIcon() {
  return (
    <svg
      viewBox="0 0 16 16"
      width="16"
      height="16"
      fill="none"
      aria-hidden="true"
    >
      <path
        d="M8 3.25v9.5M3.25 8h9.5"
        stroke="currentColor"
        strokeWidth="1.75"
        strokeLinecap="round"
      />
    </svg>
  );
}

function BoxIcon() {
  return (
    <svg
      viewBox="0 0 20 20"
      width="18"
      height="18"
      fill="none"
      aria-hidden="true"
    >
      <path
        d="M10 2.5 16.5 6.25v7.5L10 17.5l-6.5-3.75v-7.5L10 2.5Z"
        stroke="currentColor"
        strokeWidth="1.5"
        strokeLinejoin="round"
      />
      <path
        d="m3.5 6.25 6.5 3.75m0 0 6.5-3.75M10 10v7.5"
        stroke="currentColor"
        strokeWidth="1.5"
        strokeLinejoin="round"
      />
    </svg>
  );
}

export function AddProductForm({ onAdd }: AddProductFormProps) {
  const [formState, setFormState] = useState<ProductFormState>(INITIAL_FORM_STATE);
  const [errors, setErrors] = useState<FormErrors>({});
  const [touched, setTouched] = useState<TouchedState>({});
  const [dirty, setDirty] = useState<TouchedState>({});

  const headingId = useId();
  const nameId = useId();
  const priceId = useId();
  const stockId = useId();
  const nameErrorId = useId();
  const priceHintId = useId();
  const priceErrorId = useId();
  const stockHintId = useId();
  const stockErrorId = useId();

  const nameInputRef = useRef<HTMLInputElement>(null);
  const priceInputRef = useRef<HTMLInputElement>(null);
  const stockInputRef = useRef<HTMLInputElement>(null);

  const handleChange = (event: ChangeEvent<HTMLInputElement>) => {
    const field = event.target.name as FormField;
    const { value } = event.target;

    setFormState((prev) => ({
      ...prev,
      [field]: value,
    }));

    setDirty((prev) => (prev[field] ? prev : { ...prev, [field]: true }));

    // Clear an existing error as soon as the field becomes valid while typing
    if (errors[field]) {
      const nextError = validateField(field, value);
      if (!nextError) {
        setErrors((prev) => ({
          ...prev,
          [field]: undefined,
        }));
      }
    }
  };

  const handleBlur = (event: FocusEvent<HTMLInputElement>) => {
    const field = event.target.name as FormField;
    setTouched((prev) => ({ ...prev, [field]: true }));

    if (dirty[field]) {
      const fieldError = validateField(field, event.target.value);
      setErrors((prev) => ({
        ...prev,
        [field]: fieldError,
      }));
    }
  };

  const handleReset = () => {
    setFormState(INITIAL_FORM_STATE);
    setErrors({});
    setTouched({});
    setDirty({});
    nameInputRef.current?.focus();
  };

  const handleSubmit = (event: FormEvent<HTMLFormElement>) => {
    event.preventDefault();

    const validationErrors = validateForm(formState);
    setTouched({ name: true, price: true, stock: true });
    setDirty({ name: true, price: true, stock: true });

    if (Object.keys(validationErrors).length > 0) {
      setErrors(validationErrors);
      if (validationErrors.name) {
        nameInputRef.current?.focus();
      } else if (validationErrors.price) {
        priceInputRef.current?.focus();
      } else if (validationErrors.stock) {
        stockInputRef.current?.focus();
      }
      return;
    }

    const product: Product = {
      name: formState.name.trim(),
      price: Number(formState.price),
      stock: Number(formState.stock),
    };

    onAdd(product);
    setFormState(INITIAL_FORM_STATE);
    setErrors({});
    setTouched({});
    setDirty({});
    nameInputRef.current?.focus();
  };

  const hasPreviewContent =
    formState.name.trim().length > 0 ||
    formState.price.trim().length > 0 ||
    formState.stock.trim().length > 0;

  const previewPrice = Number(formState.price);
  const previewStock = Number(formState.stock);
  const hasValidPrice =
    formState.price.trim() !== '' &&
    Number.isFinite(previewPrice) &&
    previewPrice >= 0;
  const hasValidStock =
    formState.stock.trim() !== '' &&
    Number.isInteger(previewStock) &&
    previewStock >= 0;

  const previewTotal =
    hasValidPrice && hasValidStock ? previewPrice * previewStock : null;

  const previewStockStatus = !hasValidStock
    ? null
    : previewStock === 0
      ? { label: 'Out of stock', className: 'status-out' }
      : previewStock < 5
        ? { label: 'Low stock', className: 'status-low' }
        : { label: 'In stock', className: 'status-ok' };

  const priceDescribedBy = [
    priceHintId,
    errors.price ? priceErrorId : null,
  ]
    .filter(Boolean)
    .join(' ');

  const stockDescribedBy = [
    stockHintId,
    errors.stock ? stockErrorId : null,
  ]
    .filter(Boolean)
    .join(' ');

  return (
    <form
      className="card form-card"
      onSubmit={handleSubmit}
      aria-labelledby={headingId}
      noValidate
    >
      <div className="card-heading">
        <div className="card-icon" aria-hidden="true">
          <BoxIcon />
        </div>
        <div>
          <h2 id={headingId}>Add Product</h2>
          <p className="muted-sm">Create a new SKU and track its stock value.</p>
        </div>
      </div>

      <div className="form-fields">
        <div className="field">
          <label htmlFor={nameId}>
            Product name <span className="req" aria-hidden="true">*</span>
          </label>
          <input
            ref={nameInputRef}
            id={nameId}
            name="name"
            type="text"
            value={formState.name}
            onChange={handleChange}
            onBlur={handleBlur}
            placeholder="e.g. Wireless Mechanical Keyboard"
            autoComplete="off"
            enterKeyHint="next"
            required
            aria-invalid={Boolean(errors.name)}
            aria-describedby={errors.name ? nameErrorId : undefined}
            className={
              touched.name && !errors.name && formState.name.trim()
                ? 'is-valid'
                : undefined
            }
          />
          {errors.name && (
            <span id={nameErrorId} className="error-text" role="alert">
              <ErrorIcon />
              <span>{errors.name}</span>
            </span>
          )}
        </div>

        <div className="field-row">
          <div className="field">
            <label htmlFor={priceId}>
              Unit price <span className="req" aria-hidden="true">*</span>
            </label>
            <span id={priceHintId} className="field-hint">
              USD, 0.00 or higher
            </span>
            <div className="input-adornment">
              <span className="adornment-prefix" aria-hidden="true">
                $
              </span>
              <input
                ref={priceInputRef}
                id={priceId}
                name="price"
                type="number"
                inputMode="decimal"
                min="0"
                step="0.01"
                value={formState.price}
                onChange={handleChange}
                onBlur={handleBlur}
                placeholder="0.00"
                enterKeyHint="next"
                required
                aria-invalid={Boolean(errors.price)}
                aria-describedby={priceDescribedBy}
                className={
                  touched.price && !errors.price && hasValidPrice
                    ? 'is-valid has-prefix'
                    : 'has-prefix'
                }
              />
            </div>
            {errors.price && (
              <span id={priceErrorId} className="error-text" role="alert">
                <ErrorIcon />
                <span>{errors.price}</span>
              </span>
            )}
          </div>

          <div className="field">
            <label htmlFor={stockId}>
              Initial stock <span className="req" aria-hidden="true">*</span>
            </label>
            <span id={stockHintId} className="field-hint">
              Whole units
            </span>
            <div className="input-adornment">
              <input
                ref={stockInputRef}
                id={stockId}
                name="stock"
                type="number"
                inputMode="numeric"
                min="0"
                step="1"
                value={formState.stock}
                onChange={handleChange}
                onBlur={handleBlur}
                placeholder="0"
                enterKeyHint="done"
                required
                aria-invalid={Boolean(errors.stock)}
                aria-describedby={stockDescribedBy}
                className={
                  touched.stock && !errors.stock && hasValidStock
                    ? 'is-valid has-suffix'
                    : 'has-suffix'
                }
              />
              <span className="adornment-suffix" aria-hidden="true">
                qty
              </span>
            </div>
            {errors.stock && (
              <span id={stockErrorId} className="error-text" role="alert">
                <ErrorIcon />
                <span>{errors.stock}</span>
              </span>
            )}
          </div>
        </div>
      </div>

      {hasPreviewContent && (
        <div className="preview-box" aria-live="polite">
          <div className="preview-top">
            <span className="preview-label">Live preview</span>
            {previewStockStatus && (
              <span className={`status-pill ${previewStockStatus.className}`}>
                <span className="status-dot" aria-hidden="true" />
                {previewStockStatus.label}
              </span>
            )}
          </div>
          <div className="preview-body">
            <span className="preview-name">
              {formState.name.trim() || 'Untitled product'}
            </span>
            <div className="preview-metrics">
              <span>
                Unit:{' '}
                <strong>
                  {hasValidPrice ? previewCurrency.format(previewPrice) : '—'}
                </strong>
              </span>
              <span>
                Line value:{' '}
                <strong>
                  {previewTotal !== null
                    ? previewCurrency.format(previewTotal)
                    : '—'}
                </strong>
              </span>
            </div>
          </div>
        </div>
      )}

      <div className="form-actions">
        <button type="submit" className="btn btn-primary">
          <PlusIcon />
          <span>Add to inventory</span>
        </button>
        {hasPreviewContent && (
          <button
            type="button"
            className="btn btn-ghost"
            onClick={handleReset}
          >
            Clear
          </button>
        )}
      </div>
    </form>
  );
}

export default AddProductForm;
