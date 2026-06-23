import { useState } from "react";
import { useNavigate } from "react-router-dom";
import { fetchFineByRollNo, createFinePayload } from "../utils/fineApi";
interface FieldState {
  value: string;
  touched: boolean;
}

const validate = (name: string, value: string): string | null => {
  if (!value.trim()) return "This field is required";
  switch (name) {
    case "fullName":
      return /^[a-zA-Z\s]+$/.test(value) ? null : "Only letters allowed";
    case "rollNumber":
      return /^\d{5,6}$/.test(value) ? null : "Must be 5-6 digits";
    case "className":
      return value.length <= 4 ? null : "Max 4 characters (e.g. AN4K)";
    case "email":
      return /^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(value)
        ? null
        : "Invalid email format";
    default:
      return null;
  }
};

const fields = [
  {
    name: "fullName",
    label: "Full Name",
    type: "text",
    placeholder: "John Doe",
  },
  {
    name: "rollNumber",
    label: "Roll Number",
    type: "text",
    placeholder: "12345",
  },
  { name: "className", label: "Class", type: "text", placeholder: "AN4K" },
  {
    name: "email",
    label: "Email",
    type: "email",
    placeholder: "john@example.com",
  },
] as const;

const FormPage = () => {
  const navigate = useNavigate();
  const [loading, setLoading] = useState(false);
  const [form, setForm] = useState<Record<string, FieldState>>({
    fullName: { value: "", touched: false },
    rollNumber: { value: "", touched: false },
    className: { value: "", touched: false },
    email: { value: "", touched: false },
  });

  const handleChange = (name: string, value: string) => {
    setForm((prev) => ({ ...prev, [name]: { value, touched: true } }));
  };

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();

    // Mark all fields as touched
    const touched = Object.fromEntries(
      Object.entries(form).map(([k, v]) => [k, { ...v, touched: true }]),
    );
    setForm(touched);

    const hasErrors = Object.entries(touched).some(
      ([k, v]) => validate(k, v.value) !== null,
    );
    if (hasErrors) return;

    setLoading(true);

    try {
      // 1. Prepare form data for API
      const formData = {
        fullName: form.fullName.value.trim(),
        rollNumber: form.rollNumber.value.trim(),
        className: form.className.value.trim().toUpperCase(),
        email: form.email.value.trim(),
      };

      // 2. Fetch fine using rollNumber
      const fineData = await fetchFineByRollNo(formData.rollNumber);

      if (fineData.amountToPay <= 0) {
        alert(fineData.message || "No pending fine for this month");
        setLoading(false);
        return;
      }

      // 3. Navigate to pay-confirm with all data
      const params = new URLSearchParams({
        name: encodeURIComponent(formData.fullName),
        rollNo: formData.rollNumber,
        class: formData.className,
        email: encodeURIComponent(formData.email),
        amount: fineData.amountToPay.toString(),
        count: fineData.count?.toString() || "0",
        monthYear: fineData.monthYear || "",
      });

      navigate(`/payment?${params.toString()}`);
    } catch (error) {
      console.error("Fine fetch error:", error);
      alert("Error checking fine. Please try again.");
    } finally {
      setLoading(false);
    }
  };

  return (
    <div className="container mx-auto max-w-lg px-4 py-8">
      <h1 className="mb-6 text-2xl font-bold text-primary md:text-3xl">
        Fill in your data:
      </h1>
      <form onSubmit={handleSubmit} className="space-y-5">
        {fields.map(({ name, label, type, placeholder }) => {
          const error = form[name].touched
            ? validate(name, form[name].value)
            : null;
          const valid = form[name].touched && !error && form[name].value;
          return (
            <div key={name}>
              <label className="mb-1 block text-sm font-medium text-foreground">
                {label} <span className="text-destructive">*</span>
              </label>
              <input
                type={type}
                placeholder={placeholder}
                value={form[name].value}
                onChange={(e) => handleChange(name, e.target.value)}
                className={`w-full rounded-lg border-2 px-4 py-3 text-foreground outline-none transition-colors bg-card
                  ${error ? "border-destructive" : valid ? "border-success" : "border-input"}
                  focus:border-primary focus:ring-1 focus:ring-ring`}
              />
              {error && (
                <p className="mt-1 text-sm text-destructive">{error}</p>
              )}
            </div>
          );
        })}
        <button
          type="submit"
          disabled={loading}
          className="w-full rounded-lg bg-primary py-3 font-semibold text-primary-foreground transition-opacity hover:opacity-90 disabled:opacity-60 flex items-center justify-center gap-2"
        >
          {loading && (
            <svg
              className="h-5 w-5 animate-spin"
              viewBox="0 0 24 24"
              fill="none"
            >
              <circle
                className="opacity-25"
                cx="12"
                cy="12"
                r="10"
                stroke="currentColor"
                strokeWidth="4"
              />
              <path
                className="opacity-75"
                fill="currentColor"
                d="M4 12a8 8 0 018-8v4a4 4 0 00-4 4H4z"
              />
            </svg>
          )}
          {loading ? "Submitting..." : "Submit"}
        </button>
      </form>
    </div>
  );
};

export default FormPage;
