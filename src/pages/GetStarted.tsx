import React, { useState, useEffect } from "react";
import { useLocation } from "react-router-dom";
import "../styles/GetStarted.css";
import { Product } from "../data/products";
import { productsApi } from "../services/productsApi";
import { BASE_URL } from "./Profile";
import { SocialButtons } from "../components/SocialButtons";
import { GoogleOneTap } from "../components/GoogleOneTap";
import { clearSocialSession, getSocialSession, SocialSession } from "../utils/cognitoSocial";

// Tenant ERP host suffix (erp-architecture TASK_PLAN 20): set by the build, else dev when onboarding runs on
// erp-dev.actecal.com, else live.
const ERP_DOMAIN =
  process.env.REACT_APP_ERP_DOMAIN ||
  (typeof window !== 'undefined' && window.location.hostname.startsWith('erp-dev.') ? 'erp-dev.actecal.com' : 'erp.actecal.com');

const INDUSTRY_OPTIONS = [
  { group: "Retail & Commerce", id: "medical-store", label: "Medical Store / Pharmacy", product: "erp", units: "Strip, Tab, Bottle, Box" },
  { group: "Retail & Commerce", id: "garments", label: "Garments & Apparel Store", product: "erp", units: "Pcs, Size (S–XXL), Set" },
  { group: "Retail & Commerce", id: "grocery", label: "Grocery, Kirana & Supermarket", product: "erp", units: "Kg, g, L, Pack" },
  { group: "Retail & Commerce", id: "jewellery", label: "Jewellery & Bullion", product: "erp", units: "Gm, Carat, Pcs" },
  { group: "Retail & Commerce", id: "electronics", label: "Electronics & Mobile Store", product: "erp", units: "Pcs, Serial / IMEI" },
  { group: "Retail & Commerce", id: "hardware", label: "Hardware, Paints & Sanitary", product: "erp", units: "Pcs, Box, Kg, Sqft" },
  { group: "Retail & Commerce", id: "ecommerce", label: "General Retail / D2C Brand", product: "erp", units: "Pcs, Pack, Box" },
  { group: "Healthcare & Labs", id: "hospital", label: "Multispecialty Hospital (OPD / IPD)", product: "hms", units: "Visit, Bed/Day, Lab Test" },
  { group: "Healthcare & Labs", id: "clinic", label: "Single-Doctor / Specialty Clinic", product: "hms", units: "Consultation, Procedure" },
  { group: "Healthcare & Labs", id: "pathology", label: "Pathology Lab & Radiology / PACS", product: "hms", units: "Test, DICOM Study" },
  { group: "Manufacturing & B2B", id: "oem-mfg", label: "OEM / Multi-Vendor BOM Manufacturing", product: "erp", units: "Kg, Nos, Meter, Set" },
  { group: "Manufacturing & B2B", id: "msme-mfg", label: "MSME Factory / Job Work", product: "erp", units: "Kg, Pcs, Batch" },
  { group: "Manufacturing & B2B", id: "distributor", label: "B2B Distributor / Warehouse (WMS)", product: "erp", units: "Case, Carton, Pallet" },
  { group: "Hospitality & Travel", id: "restaurant", label: "Restaurant, Cafe & Cloud Kitchen", product: "erp", units: "Plate, Portion, Kg" },
  { group: "Hospitality & Travel", id: "hotel", label: "Hotel, Resort & Stay Booking", product: "erp", units: "Room/Night, Package" },
  { group: "Hospitality & Travel", id: "taxi", label: "Taxi, Fleet & Mobility", product: "erp", units: "Km, Trip, Hour" },
  { group: "Education & Services", id: "coaching", label: "Coaching Institute & Exams", product: "exam", units: "Batch, Test, Course" },
  { group: "Education & Services", id: "school", label: "School / College / University", product: "exam", units: "Term, Student, Fee" },
  { group: "Education & Services", id: "services", label: "CA, Legal & Agency Services", product: "erp", units: "Hour, Milestone, Retainer" },
  { group: "Education & Services", id: "general", label: "General Business / Other", product: "erp", units: "Pcs, Unit, Service" },
];

const INDUSTRY_GROUPS = Array.from(new Set(INDUSTRY_OPTIONS.map((o) => o.group)));

const FREE_EMAIL_DOMAINS = new Set([
  "gmail.com", "googlemail.com", "yahoo.com", "yahoo.in", "outlook.com",
  "hotmail.com", "live.com", "icloud.com", "me.com", "proton.me", "protonmail.com",
]);

const inferCompanyFromEmail = (email: string) => {
  const parts = String(email || "").trim().toLowerCase().split("@");
  if (parts.length !== 2 || !parts[1] || FREE_EMAIL_DOMAINS.has(parts[1])) return "";
  const host = parts[1].split(".")[0] || "";
  if (host.length < 2) return "";
  return host
    .replace(/[-_]+/g, " ")
    .replace(/\b\w/g, (c) => c.toUpperCase());
};

// App selection logic refined for Elite++ grid

export const GetStarted: React.FC = () => {
  const location = useLocation();

  // Parse query params for pre-selected modules and product
  const searchParams = new URLSearchParams(location.search);
  const selectedAppsParam = searchParams.get("selected");
  const selectedProductParam = searchParams.get("product");
  const initialModules = selectedAppsParam ? selectedAppsParam.split(",") : [];

  const [products, setProducts] = useState<Product[]>([]);
  const [productsLoading, setProductsLoading] = useState(true);
  const [subscriptionPlans, setSubscriptionPlans] = useState<any[]>([]);
  const [selectedPlan, setSelectedPlan] = useState<any>(null);
  const [domainSuggestions, setDomainSuggestions] = useState<any>(null);
  const [isEditMode, setIsEditMode] = useState(false);
  const [showModulesCustomizer, setShowModulesCustomizer] = useState(false);
  const [domainTouchedManually, setDomainTouchedManually] = useState(false);
  const [formData, setFormData] = useState({
    domain: "",
    companyName: "",
    industry: "",
    contactEmail: "",
    contactPhone: "",
    projectDescription: "",
    selectedApps: [] as string[],
    name: "",
    accountType: "demo" as "demo" | "paid",
    subscription: "basic" as "basic" | "standard" | "premium" | "enterprise",
    modules: initialModules,
    selectedProduct: selectedProductParam || "",
  });

  // Find selected product from form state (reactive)
  const selectedProduct = products.find(
    (p) => p.name.toLowerCase() === formData.selectedProduct?.toLowerCase(),
  );

  // Remove AVAILABLE_MODULES - use only from products.ts

  const [isCreatingAccount, setIsCreatingAccount] = useState(false);
  const [showProcessingPopup, setShowProcessingPopup] = useState(false);
  const [processingProgress, setProcessingProgress] = useState(0);
  const [statusMessage, setStatusMessage] = useState(
    "Initializing Configuration...",
  );
  const [showSuccessState, setShowSuccessState] = useState(false);

  // Fetch subscription plans from API
  const fetchSubscriptionPlans = async () => {
    try {
      const response = await fetch(`${BASE_URL}/api/subscriptions/plans`, {
        method: 'GET',
        headers: {
          'Content-Type': 'application/json',
        }
      });

      if (response.ok) {
        const data = await response.json();
        setSubscriptionPlans(data.data || []);
      } else {
        console.error('Failed to fetch plans:', response.status, response.statusText);
      }
    } catch (error) {
      console.error('Error fetching subscription plans:', error);
    }
  };

  // Generate domain suggestions from API
  const generateDomainSuggestions = async (companyName: string) => {
    try {
      const response = await fetch(`${BASE_URL}/api/domains/generate`, {
        method: 'POST',
        headers: {
          'Content-Type': 'application/json',
        },
        body: JSON.stringify({
          company_name: companyName
        })
      });

      if (response.ok) {
        const data = await response.json();
        setDomainSuggestions(data.data);
        return data.data;
      } else {
        console.error('Failed to generate domains:', response.status, response.statusText);
        setDomainSuggestions(null);
        return null;
      }
    } catch (error) {
      console.error('Error generating domains:', error);
      setDomainSuggestions(null);
      return null;
    }
  };

  const [errors, setErrors] = useState<Record<string, string>>({});
  const [touched, setTouched] = useState<Record<string, boolean>>({});
  // Address of the workspace created by this form, shown as a link in the success state.
  const [workspaceUrl, setWorkspaceUrl] = useState<string | null>(null);

  // API Loading States
  const [isSubmitting, setIsSubmitting] = useState(false);
  const [apiError, setApiError] = useState<string | null>(null);

  // Email verification (tenant_be POST /admin/erp/email-code): the workspace is created only with the code
  // that was emailed to the contact address.
  const [emailChallenge, setEmailChallenge] = useState<string | null>(null);
  const [codeSentTo, setCodeSentTo] = useState<string | null>(null);
  const [emailCode, setEmailCode] = useState("");
  const [sendingCode, setSendingCode] = useState(false);
  const [socialSession, setSocialSession] = useState<SocialSession | null>(() => getSocialSession());

  useEffect(() => {
    const s = getSocialSession();
    if (s) {
      setSocialSession(s);
      setFormData((prev) => ({
        ...prev,
        name: prev.name || s.name || "",
        contactEmail: prev.contactEmail || s.email || "",
      }));
    }
  }, []);

  const socialVerified =
    !!socialSession?.idToken &&
    !!socialSession?.email &&
    socialSession.email.trim().toLowerCase() === formData.contactEmail.trim().toLowerCase();

  const sendEmailCode = async () => {
    const email = formData.contactEmail.trim();
    setApiError(null);
    setSendingCode(true);
    try {
      const response = await fetch(`${BASE_URL}/admin/erp/email-code`, {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ email }),
      });
      const result = await response.json().catch(() => ({}));
      if (!response.ok || !result.challenge) {
        setApiError(result.error || "We could not send the code. Try again shortly.");
        return;
      }
      setEmailChallenge(result.challenge);
      setCodeSentTo(email.toLowerCase());
      setEmailCode("");
    } catch (err) {
      setApiError("We could not send the code. Check your connection and try again.");
    } finally {
      setSendingCode(false);
    }
  };

  // A code belongs to the address it was sent to; changing the address needs a new code.
  const emailVerified = !!emailChallenge && codeSentTo === formData.contactEmail.trim().toLowerCase();

  const [currentStep] = useState(1);
  
  // Fetch products and subscription plans on component mount
  useEffect(() => {
    const loadProducts = async () => {
      try {
        setProductsLoading(true);
        const fetchedProducts = await productsApi.getCachedProducts();
        setProducts(fetchedProducts);
        if (!selectedProductParam && fetchedProducts.length > 0) {
          const defProd =
            fetchedProducts.find((p: Product) => p.name.toLowerCase() === "erp") ||
            fetchedProducts[0];
          setFormData((prev) =>
            prev.selectedProduct
              ? prev
              : {
                  ...prev,
                  selectedProduct: defProd.name,
                  modules:
                    prev.modules.length > 0
                      ? prev.modules
                      : (defProd.modules || []).map((m: any) => m.id),
                },
          );
        }
      } catch (error) {
        console.error('Failed to load products:', error);
      } finally {
        setProductsLoading(false);
      }
    };

    loadProducts();
    fetchSubscriptionPlans();
  }, []);

  // Auto-select modules when product is selected from URL
  useEffect(() => {
    if (selectedProduct && selectedProduct.modules && formData.modules.length === 0) {
      // Auto-select all modules for the selected product
      const moduleIds = selectedProduct.modules.map(module => module.id);
      setFormData(prev => ({
        ...prev,
        modules: moduleIds
      }));
    }
  }, [selectedProduct, formData.modules.length]);

  // Validation
  const validateField = (name: string, value: any) => {
    const newErrors = { ...errors };
    if (
      [
        "domain",
        "companyName",
        "name",
        "contactEmail",
        "contactPhone",
      ].includes(name)
    ) {
      if (!value || (typeof value === "string" && !value.trim())) {
        newErrors[name] = "This field is required";
      } else if (
        name === "contactEmail" &&
        !/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(value)
      ) {
        newErrors[name] = "Invalid email";
      } else {
        delete newErrors[name];
      }
    }
    // Product validation
    if (name === "selectedProduct") {
      if (!value) {
        newErrors[name] = "Please select a product";
      } else {
        delete newErrors[name];
      }
    }

    // Modules validation
    if (name === "modules") {
      if (!Array.isArray(value) || value.length === 0) {
        newErrors[name] = "Please select at least one module";
      } else {
        delete newErrors[name];
      }
    }

    setErrors(newErrors);
  };

  const slugifyCompany = (raw: string) =>
    raw
      .toLowerCase()
      .replace(/[^a-z0-9]+/g, "-")
      .replace(/^-+|-+$/g, "")
      .slice(0, 32);

  const [selectedIndustryId, setSelectedIndustryId] = useState<string>("general");
  const selectedIndustryOpt =
    INDUSTRY_OPTIONS.find((o) => o.id === selectedIndustryId) || INDUSTRY_OPTIONS[INDUSTRY_OPTIONS.length - 1];

  const handleIndustrySelect = (industryId: string) => {
    setSelectedIndustryId(industryId);
    const opt = INDUSTRY_OPTIONS.find((o) => o.id === industryId);
    if (!opt) return;
    const matched =
      products.find((p) => p.name.toLowerCase() === opt.product.toLowerCase()) ||
      products.find((p) => p.name.toLowerCase() === "erp") ||
      products[0];
    setFormData((prev) => ({
      ...prev,
      industry: opt.label,
      selectedProduct: matched ? matched.name : prev.selectedProduct,
      modules: matched?.modules?.length ? matched.modules.map((m) => m.id) : prev.modules,
    }));
  };

  const handleInputChange = (name: string, value: any) => {
    setFormData((prev) => {
      const next = { ...prev, [name]: value };
      if (name === "contactEmail" && !prev.companyName.trim()) {
        const inferred = inferCompanyFromEmail(String(value || ""));
        if (inferred) {
          next.companyName = inferred;
          if (!domainTouchedManually) {
            const slug = slugifyCompany(inferred);
            next.domain = slug ? `${slug}.${ERP_DOMAIN}` : "";
          }
        }
      }
      if (name === "companyName" && !domainTouchedManually) {
        const slug = slugifyCompany(String(value || ""));
        next.domain = slug ? `${slug}.${ERP_DOMAIN}` : "";
      }
      if (name === "selectedProduct") {
        const matched = products.find(
          (p) => p.name.toLowerCase() === String(value || "").toLowerCase(),
        );
        if (matched?.modules?.length) {
          next.modules = matched.modules.map((m) => m.id);
        }
      }
      return next;
    });
    if (name === "domain") {
      setDomainTouchedManually(true);
    }
    // Validate the new value: formData still holds the previous one until the next render.
    if (touched[name]) validateField(name, value);
    
    // Generate domain suggestions when company name changes (with debounce)
    if (name === 'companyName' && value.trim().length >= 2) {
      if ((window as any).domainTimeout) {
        clearTimeout((window as any).domainTimeout);
      }
      (window as any).domainTimeout = setTimeout(() => {
        generateDomainSuggestions(value.trim());
      }, 1500);
    }
  };

  const handleBlur = (name: string) => {
    setTouched((prev) => ({ ...prev, [name]: true }));
    validateField(name, formData[name as keyof typeof formData]);
  };

  const handleInputMouseMove = (e: React.MouseEvent<HTMLDivElement>) => {
    const rect = e.currentTarget.getBoundingClientRect();
    const x = ((e.clientX - rect.left) / rect.width) * 100;
    const y = ((e.clientY - rect.top) / rect.height) * 100;
    e.currentTarget.style.setProperty("--mouse-x", `${x}%`);
    e.currentTarget.style.setProperty("--mouse-y", `${y}%`);
  };

  // Step 1 Validation
  const isStep1Valid = () => {
    // tenant_be createErp requires email and domain; PayU checkout needs the phone number.
    return (
      formData.name.trim() &&
      formData.companyName.trim() &&
      formData.contactEmail.trim() &&
      formData.contactPhone.trim() &&
      formData.domain.trim() &&
      formData.selectedProduct &&
      formData.modules.length > 0 &&
      !errors.name &&
      !errors.companyName &&
      !errors.contactEmail &&
      !errors.contactPhone &&
      !errors.domain &&
      !errors.selectedProduct &&
      !errors.modules
    );
  };

  // const handleStep1Next = async () => {
  //   if (!isStep1Valid()) return;

  //   // Reset previous errors
  //   setApiError(null);
  //   setIsSubmitting(true);
  //   setIsCreatingAccount(true);
  //   setShowProcessingPopup(true);
  //   setProcessingProgress(15);
  //   setStatusMessage("Initializing Configuration...");
  //   setShowSuccessState(false);

  //   try {
  //     const payload = {
  //       name: formData.name.trim(),
  //       email: formData.contactEmail?.trim() || null,
  //       company_name: formData.companyName.trim(),
  //       // domain: formData.domain || undefined,     // agar backend domain generate kar raha hai toh bhejo mat
  //       industry: formData.selectedProduct?.trim() || "Others",
        
  //       account_type: formData.accountType,
  //       subscription: formData.subscription,
  //       modules: formData.modules,
  //     };

  //     const response =
  //       // await fetch("http://localhost:4000/admin/erp/create", {
  //       await fetch("https://api-admindev.actecal.com/admin/erp/create", {
  //         method: "POST",
  //         headers: { "Content-Type": "application/json" },
  //         body: JSON.stringify(payload),
  //       });

  //     // Simulate realistic progress
  //     await new Promise((resolve) => setTimeout(resolve, 800));
  //     setProcessingProgress(40);
  //     setStatusMessage("Creating Database & Domain...");

  //     await new Promise((resolve) => setTimeout(resolve, 1000));
  //     setProcessingProgress(70);
  //     setStatusMessage("Setting up Modules & Admin Account...");

  //     await new Promise((resolve) => setTimeout(resolve, 800));
  //     setProcessingProgress(95);
  //     setStatusMessage("Finalizing Configuration...");

  //     const result = await response.json();

  //     if (!response.ok) {
  //       // ==================== ERROR HANDLING ====================
  //       let errorMsg = result.error || result.message || "Failed to create ERP";

  //       // Special case: Domain already taken
  //       if (
  //         result.error?.includes("Domain already taken") &&
  //         result.suggestions
  //       ) {
  //         errorMsg = `Domain already taken. Suggestions: ${result.suggestions.join(", ")}`;
  //       }

  //       setApiError(errorMsg);

  //       // Close processing modal after small delay so user can see error
  //       setTimeout(() => {
  //         setShowProcessingPopup(false);
  //         setIsSubmitting(false);
  //         setIsCreatingAccount(false);
  //         setProcessingProgress(0);
  //       }, 1200);

  //       return;
  //     }

  //     // ==================== SUCCESS CASE ====================
  //     setProcessingProgress(100);
  //     setStatusMessage("ERP Created Successfully!");
  //     setShowSuccessState(true);

  //     const domain = result.data?.domain;

  //     // Open ERP in new tab
  //     if (domain) {
  //       setTimeout(() => {
  //         window.open(`https://${domain}`, "_blank");
  //       }, 1500);
  //     }

  //     // Show success message with email instruction
  //     setTimeout(() => {
  //       setStatusMessage(
  //         `Your ERP is ready! 🎉\nCheck your email (${formData.contactEmail}) for login details.`,
  //       );
  //     }, 800);

  //     // Auto close modal after 4 seconds and reset
  //     setTimeout(() => {
  //       setShowProcessingPopup(false);
  //       setIsSubmitting(false);
  //       setIsCreatingAccount(false);
  //       setShowSuccessState(false);
  //       setProcessingProgress(0);

  //       // Optional: Navigate to dashboard or success page
  //       // navigate("/success");   // agar success page bana hai toh
  //     }, 4500);
  //   } catch (err: any) {
  //     console.error("Create ERP Error:", err);

  //     const errorMessage =
  //       err.message ||
  //       "Network error. Please check your connection and try again.";

  //     setApiError(errorMessage);

  //     setTimeout(() => {
  //       setShowProcessingPopup(false);
  //       setIsSubmitting(false);
  //       setIsCreatingAccount(false);
  //       setProcessingProgress(0);
  //     }, 1500);
  //   }
  // };

  // Icon mapping helper for modules
  
  const handleStep1Next = async () => {
  if (!isStep1Valid()) return;

  // First press: email the code unless social OAuth already verified this exact email.
  if (!socialVerified && !emailVerified) {
    await sendEmailCode();
    return;
  }
  if (!socialVerified && !/^\d{6}$/.test(emailCode.trim())) {
    setApiError("Enter the 6-digit code we emailed you.");
    return;
  }

  setApiError(null);
  setIsSubmitting(true);
  setIsCreatingAccount(true);
  setShowProcessingPopup(true);
  setProcessingProgress(15);
  setStatusMessage("Initializing Configuration...");
  setShowSuccessState(false);

  try {
    // Ensure selectedProduct is properly taken
    const selectedProductName = formData.selectedProduct?.trim();

    if (!selectedProductName) {
      setApiError("Please select a product");
      setTimeout(() => setShowProcessingPopup(false), 1000);
      setIsSubmitting(false);
      setIsCreatingAccount(false);
      return;
    }

    // The plan select starts on "basic" without firing onChange, so fall back to the matching plan.
    const plan =
      selectedPlan ||
      subscriptionPlans.find((p: any) => p.name?.toLowerCase() === formData.subscription);
    // The subdomain becomes the tenant code (database, SSM paths, hostname), so keep it strict.
    const enteredDomain = formData.domain.trim().toLowerCase();
    const subdomain = enteredDomain.split('.')[0];
    const workspaceDomain = enteredDomain.includes('.') ? enteredDomain : `${subdomain}.${ERP_DOMAIN}`;
    let validationError: string | null = null;
    if (!plan) {
      validationError = "Please choose a plan.";
    } else if (!/^[a-z][a-z0-9-]{1,30}[a-z0-9]$/.test(subdomain)) {
      validationError =
        "Choose a workspace address of 3 to 32 lowercase letters, numbers or hyphens, starting with a letter.";
    }
    if (validationError) {
      setApiError(validationError);
      setShowProcessingPopup(false);
      setIsSubmitting(false);
      setIsCreatingAccount(false);
      return;
    }

    const payload = {
      name: formData.name.trim(),
      email: formData.contactEmail.trim(),
      company_name: formData.companyName.trim(),
      domain: workspaceDomain,
      subdomain,
      industry: formData.industry || selectedProductName,
      product: selectedProductName,            // ← Extra safety (agar backend product field maangta hai)
      account_type: formData.accountType,
      subscription: formData.subscription,
      modules: formData.modules,
      subscription_id: plan.id,
      ...(socialVerified && socialSession
        ? { social_id_token: socialSession.idToken }
        : { email_challenge: emailChallenge, email_code: emailCode.trim() }),
    };

    // Handle demo account - create normally
    const headers: Record<string, string> = { "Content-Type": "application/json" };
    if (socialVerified && socialSession?.accessToken) {
      headers.Authorization = `Bearer ${socialSession.accessToken}`;
    }
    const response = await fetch(
      `${BASE_URL}/admin/erp/create`,
      {
        method: "POST",
        headers,
        body: JSON.stringify(payload),
      }
    );

    // Progress simulation
    await new Promise((resolve) => setTimeout(resolve, 800));
    setProcessingProgress(40);
    setStatusMessage("Creating Database & Domain...");

    await new Promise((resolve) => setTimeout(resolve, 1000));
    setProcessingProgress(70);
    setStatusMessage("Setting up Modules & Admin Account...");

    await new Promise((resolve) => setTimeout(resolve, 800));
    setProcessingProgress(95);
    setStatusMessage("Finalizing Configuration...");

    const result = await response.json().catch(() => ({}));

    if (!response.ok) {
      let errorMsg = result.error || result.message || "Failed to create ERP";

      // tenant_be answers a duplicate email with HTTP 500 and alreadyExists: true.
      if (result.alreadyExists) {
        const existingDomain = result.data?.domain;
        errorMsg = `An account already exists for ${formData.contactEmail.trim()}.${
          existingDomain ? ` Sign in to your workspace at https://${existingDomain}.` : ""
        }`;
      }

      // Wrong or expired code: the code field stays, and "Send a new code" gets another one.
      if (result.code === "EMAIL_NOT_VERIFIED") {
        errorMsg = "That code is wrong or has expired. Check the email, or send a new code.";
      }

      if (result.error?.includes("Domain already taken") && result.suggestions) {
        errorMsg = `Domain already taken. Suggestions: ${result.suggestions.join(", ")}`;
      }

      setApiError(errorMsg);
      setTimeout(() => {
        setShowProcessingPopup(false);
        setIsSubmitting(false);
        setIsCreatingAccount(false);
        setProcessingProgress(0);
      }, 1200);
      return;
    }

    // Success - the workspace exists. The success state stays open with a link, because a
    // window.open() after these awaits would be blocked as a popup.
    const created = result.data || {};
    const createdDomain = created.domain || workspaceDomain;
    setWorkspaceUrl(`https://${createdDomain}`);
    setProcessingProgress(100);
    setStatusMessage(
      `Your workspace is ready at ${createdDomain}. Sign-in details are sent to ${formData.contactEmail.trim()}.`
    );
    setShowSuccessState(true);
    setIsSubmitting(false);
    setIsCreatingAccount(false);

    // Handle paid account - initiate payment after ERP creation
    if (formData.accountType === "paid" && plan) {
      try {
        // Use the id from this response; React state set above is not visible until the next render.
        const paymentPayload = {
          subscription_id: plan.id,
          company_id: created.erpId,
          amount: parseFloat(plan.price),
          customer_name: formData.name.trim(),
          customer_email: formData.contactEmail.trim(),
          customer_phone: formData.contactPhone.trim(),
          product_info: `${plan.name} - ${plan.billing_cycle || 'Monthly'} Subscription`
        };

        const paymentResponse = await fetch(`${BASE_URL}/api/subscriptions/payu/create`, {
          method: 'POST',
          headers: {
            'Content-Type': 'application/json',
          },
          body: JSON.stringify(paymentPayload)
        });

        const paymentResult = await paymentResponse.json();

        if (!paymentResult.success || !paymentResult.data?.form_data) {
          throw new Error(paymentResult.error || 'Failed to initiate payment with PayU');
        }

        const { payment_url, form_data } = paymentResult.data;

        // === Create & Submit Form to PayU ===
        const form = document.createElement('form');
        form.action = payment_url;
        form.method = 'POST';
        form.style.display = 'none';

        Object.keys(form_data).forEach(key => {
          if (form_data[key] !== undefined && form_data[key] !== null) {
            const input = document.createElement('input');
            input.type = 'hidden';
            input.name = key;
            input.value = String(form_data[key]);
            form.appendChild(input);
          }
        });

        document.body.appendChild(form);
        
        // Submit form
        setTimeout(() => {
          form.submit();
        }, 150);

        return;
      } catch (paymentError) {
        console.error('Payment error:', paymentError);
        setApiError('Payment failed. Please try again.');
        setTimeout(() => setShowProcessingPopup(false), 1000);
        setIsSubmitting(false);
        setIsCreatingAccount(false);
        return;
      }
    }

    } catch (err: any) {
    console.error("Create ERP Error:", err);
    setApiError(err.message || "Network error. Please try again.");
    
    setTimeout(() => {
      setShowProcessingPopup(false);
      setIsSubmitting(false);
      setIsCreatingAccount(false);
    }, 1500);
  }
};
  
  const getModuleIcon = (id: string, name: string) => {
    const n = name.toLowerCase();
    const i = id.toLowerCase();
    
    if (n.includes('finance') || n.includes('accounting') || n.includes('ledger')) return 'fa-calculator';
    if (n.includes('hr') || n.includes('employee') || n.includes('payroll')) return 'fa-users-gears';
    if (n.includes('inventory') || n.includes('stock')) return 'fa-boxes-stacked';
    if (n.includes('sales')) return 'fa-chart-line';
    if (n.includes('crm') || n.includes('customer')) return 'fa-user-tie';
    if (n.includes('procurement') || n.includes('purchase')) return 'fa-cart-shopping';
    if (n.includes('manufacturing') || n.includes('production') || i.includes('mrp')) return 'fa-industry';
    if (n.includes('supply chain') || n.includes('logistics')) return 'fa-truck-fast';
    if (n.includes('warehouse')) return 'fa-warehouse';
    if (n.includes('project')) return 'fa-list-check';
    if (n.includes('asset')) return 'fa-tags';
    if (n.includes('quality')) return 'fa-clipboard-check';
    if (n.includes('maintenance')) return 'fa-screwdriver-wrench';
    if (n.includes('document')) return 'fa-file-invoice';
    if (n.includes('bi') || n.includes('intelligence') || n.includes('analytics')) return 'fa-magnifying-glass-chart';
    if (n.includes('reporting') || n.includes('dashboard')) return 'fa-gauge-high';
    if (n.includes('workflow') || n.includes('automation')) return 'fa-bolt-lightning';
    if (n.includes('compliance') || n.includes('risk')) return 'fa-shield-halved';
    if (n.includes('pos')) return 'fa-cash-register';
    if (n.includes('ecommerce') || n.includes('market')) return 'fa-shop';
    
    // Exam specific
    if (n.includes('exam') || n.includes('grading')) return 'fa-graduation-cap';
    if (n.includes('qbank') || n.includes('question')) return 'fa-file-lines';
    if (n.includes('proctor')) return 'fa-eye';
    
    // Website specific
    if (n.includes('website') || n.includes('landing')) return 'fa-globe';
    if (n.includes('auth')) return 'fa-lock';
    if (n.includes('seo')) return 'fa-rocket';

    return 'fa-cube'; // Fallback
  };

  const getModuleCategoryColor = (id: string) => {
    const i = id.toLowerCase();
    if (i.includes('finance') || i.includes('accounting') || i.includes('budget') || i.includes('ledger') || i.includes('bi')) return '#EAB308'; // Gold
    if (i.includes('hr') || i.includes('employee') || i.includes('payroll')) return '#22C55E'; // Green
    if (i.includes('sales') || i.includes('crm') || i.includes('pos')) return '#3B82F6'; // Blue
    if (i.includes('inventory') || i.includes('warehouse') || i.includes('stock') || i.includes('material')) return '#F97316'; // Orange
    if (i.includes('manufactur') || i.includes('product') || i.includes('supply')) return '#EF4444'; // Red
    if (i.includes('project') || i.includes('asset') || i.includes('maintenance')) return '#8B5CF6'; // Purple
    if (i.includes('exam') || i.includes('school') || i.includes('grad')) return '#06B6D4'; // Cyan
    if (i.includes('website') || i.includes('blog') || i.includes('seo')) return '#EC4899'; // Pink
    return '#64748B'; // Default Slate
  };

  const handleCardMouseMove = (e: React.MouseEvent<HTMLDivElement>) => {
    const card = e.currentTarget;
    const rect = card.getBoundingClientRect();
    const x = e.clientX - rect.left;
    const y = e.clientY - rect.top;
    
    // Normalizing coordinates for tilt
    const centerX = rect.width / 2;
    const centerY = rect.height / 2;
    const rotateX = (centerY - y) / 10;
    const rotateY = (x - centerX) / 10;
    
    card.style.setProperty('--mouse-x', `${x}px`);
    card.style.setProperty('--mouse-y', `${y}px`);
    card.style.setProperty('--rotate-x', `${rotateX}deg`);
    card.style.setProperty('--rotate-y', `${rotateY}deg`);
  };

  const handleCardMouseLeave = (e: React.MouseEvent<HTMLDivElement>) => {
    const card = e.currentTarget;
    card.style.setProperty('--rotate-x', `0deg`);
    card.style.setProperty('--rotate-y', `0deg`);
  };

  const getFieldError = (fieldName: string) => {
    return touched[fieldName] && errors[fieldName] ? errors[fieldName] : "";
  };

  // getSelectedAppsCount and other app selection functions removed as they are no longer used in the new module grid logic

  return (
    <main className="getstarted-fullpage">
      {isCreatingAccount && (
        <div className="full-screen-loading">
          <div className="loading-card">
            <div className="spinner">
              <i className="fas fa-cog fa-spin fa-3x"></i>
            </div>
         <h2>Please wait...</h2>
<p className="loading-title">We're preparing your workspace...</p>
<p className="loading-subtitle">
  This process may take 2-3 minutes.
</p>
            <div className="progress-bar-small">
              <div className="progress-fill-small"></div>
            </div>
          </div>
        </div>
      )}

      <div className="getstarted-page auth-page">
        {/* Compact Live Workspace Preview Sidebar */}
        <div className="auth-sidebar">
          <div className="auth-sidebar-content" style={{ display: "grid", gap: 18 }}>
            <div style={{ display: "inline-flex", alignItems: "center", gap: 6, padding: "4px 10px", borderRadius: 99, width: "fit-content", background: "rgba(59,130,246,0.16)", border: "1px solid rgba(96,165,250,0.3)", fontSize: 10.5, fontWeight: 700, letterSpacing: "0.08em", textTransform: "uppercase", color: "#93c5fd" }}>
              Actecal Enterprise Cloud
            </div>

            <div>
              <h2 style={{ margin: "0 0 6px", fontSize: 22, fontWeight: 800, lineHeight: 1.25, color: "#ffffff" }}>
                Your isolated workspace, live in 2 minutes.
              </h2>
              <p style={{ margin: 0, fontSize: 12.5, lineHeight: 1.5, color: "#94a3b8" }}>
                Dedicated tenant DB, Cognito SSO, GST e-invoicing, WhatsApp commerce &amp; AI workflows.
              </p>
            </div>

            <div style={{ padding: 14, borderRadius: 12, background: "rgba(255,255,255,0.06)", border: "1px solid rgba(255,255,255,0.12)", display: "grid", gap: 9 }}>
              <div style={{ fontSize: 10.5, fontWeight: 700, color: "#94a3b8", textTransform: "uppercase", letterSpacing: "0.07em" }}>
                Live Workspace Preview
              </div>
              <div style={{ fontSize: 12.5, fontWeight: 700, color: "#60a5fa", wordBreak: "break-all" }}>
                https://{formData.domain || `your-company.${ERP_DOMAIN}`}
              </div>
              <div style={{ display: "flex", justifyContent: "space-between", fontSize: 12, color: "#cbd5e1", borderTop: "1px solid rgba(255,255,255,0.08)", paddingTop: 8 }}>
                <span>Industry</span>
                <strong style={{ color: "#ffffff", textAlign: "right", maxWidth: 180 }}>{selectedIndustryOpt.label}</strong>
              </div>
              <div style={{ display: "flex", justifyContent: "space-between", fontSize: 12, color: "#cbd5e1" }}>
                <span>Default Units</span>
                <span style={{ color: "#e2e8f0", textAlign: "right" }}>{selectedIndustryOpt.units}</span>
              </div>
              <div style={{ display: "flex", justifyContent: "space-between", fontSize: 12, color: "#cbd5e1" }}>
                <span>Suite</span>
                <strong style={{ color: "#ffffff" }}>{(formData.selectedProduct || "ERP").toUpperCase()} ({formData.modules.length} modules)</strong>
              </div>
              <div style={{ display: "flex", justifyContent: "space-between", fontSize: 12, color: "#cbd5e1" }}>
                <span>Mode</span>
                <strong style={{ color: "#4ade80" }}>
                  {formData.accountType === "demo" ? "90-Day Free Demo (₹0 today)" : "Paid Production"}
                </strong>
              </div>
            </div>

            <div style={{ display: "grid", gap: 8 }}>
              {[
                { icon: "fa-database", text: "Strict per-tenant DB isolation" },
                { icon: "fa-shield-halved", text: "MFA, DPDP privacy & Cognito SSO" },
                { icon: "fa-file-export", text: "30-day export & revival grace" },
              ].map((b) => (
                <div key={b.text} style={{ display: "flex", alignItems: "center", gap: 10, fontSize: 12.5, color: "#cbd5e1" }}>
                  <i className={`fa-solid ${b.icon}`} style={{ color: "#60a5fa", width: 14, textAlign: "center" }} />
                  <span>{b.text}</span>
                </div>
              ))}
            </div>
          </div>
        </div>

        {/* Form Section */}
        <div className="auth-form-container getstarted-content-wrapper">
          <div className="auth-form-box getstarted-form-box">
            <header style={{ marginBottom: 14 }}>
              <div style={{ display: "flex", justifyContent: "space-between", alignItems: "center", flexWrap: "wrap", gap: 8, marginBottom: 6 }}>
                <span style={{ display: "inline-flex", alignItems: "center", gap: 6, fontSize: 11, fontWeight: 700, color: "#1d4ed8", background: "#eff6ff", border: "1px solid #bfdbfe", padding: "3px 10px", borderRadius: 99 }}>
                  <i className="fa-solid fa-bolt" /> Instant 2-Min Workspace Setup
                </span>
                <a href="/login" style={{ fontSize: 12, fontWeight: 600, color: "#475569", textDecoration: "none" }}>
                  Already have an account? <span style={{ color: "#2563eb" }}>Sign in →</span>
                </a>
              </div>
              <h1 className="auth-title text-shimmer" style={{ fontSize: "1.45rem", margin: 0 }}>
                Start your <span className="auth-title-accent">90-day free demo</span>
              </h1>
              <p className="auth-subtitle" style={{ margin: "3px 0 0", fontSize: 12.5 }}>
                Select your industry or continue with social sign-in — workspace URL &amp; starter units set up cleanly.
              </p>
              {apiError && (
                <div className="auth-api-error" style={{ marginTop: 8, padding: "8px 12px", fontSize: 12.5 }}>
                  <i className="fas fa-exclamation-circle"></i> {apiError}
                </div>
              )}
            </header>

            <div style={{ marginBottom: 12 }}>
              {socialVerified && socialSession ? (
                <div
                  style={{
                    display: "flex",
                    alignItems: "center",
                    justifyContent: "space-between",
                    gap: 10,
                    padding: "8px 12px",
                    borderRadius: 9,
                    background: "#ecfdf5",
                    border: "1px solid #a7f3d0",
                    color: "#065f46",
                    fontSize: 12.5,
                  }}
                >
                  <span>
                    <i className="fa-solid fa-circle-check" style={{ marginRight: 6 }}></i>
                    Signed in via <strong>{socialSession.provider}</strong> ({socialSession.email}) — verified
                  </span>
                  <button
                    type="button"
                    onClick={() => {
                      clearSocialSession();
                      setSocialSession(null);
                    }}
                    style={{
                      background: "none",
                      border: 0,
                      color: "#047857",
                      textDecoration: "underline",
                      cursor: "pointer",
                      fontSize: 12,
                      fontWeight: 600,
                      padding: 0,
                    }}
                  >
                    Switch
                  </button>
                </div>
              ) : (
                <div style={{ display: "grid", gap: 6 }}>
                  <GoogleOneTap
                    nextPath="/get-started"
                    showButton={false}
                    disabled={isSubmitting || sendingCode}
                    onError={(msg) => setApiError(msg)}
                  />
                  <SocialButtons
                    nextPath="/get-started"
                    compactPills={true}
                    disabled={isSubmitting || sendingCode}
                    onError={(msg) => setApiError(msg)}
                  />
                </div>
              )}
            </div>

            <div style={{ marginBottom: 10 }}>
              <div style={{ display: "grid", gridTemplateColumns: "1fr auto", gap: 10, alignItems: "center" }}>
                <div className="auth-input-group" style={{ marginBottom: 0 }}>
                  <i className="fa-solid fa-briefcase auth-input-icon"></i>
                  <select
                    id="industry"
                    title="Industry / Business Type"
                    className="auth-input-max field-select with-icon"
                    value={selectedIndustryId}
                    onChange={(e) => handleIndustrySelect(e.target.value)}
                  >
                    {INDUSTRY_GROUPS.map((grp) => (
                      <optgroup key={grp} label={grp}>
                        {INDUSTRY_OPTIONS.filter((o) => o.group === grp).map((opt) => (
                          <option key={opt.id} value={opt.id}>
                            {opt.label}
                          </option>
                        ))}
                      </optgroup>
                    ))}
                  </select>
                  <label htmlFor="industry" className="auth-label-max">
                    Industry / Business Type
                  </label>
                </div>
                <span style={{ fontSize: 11.5, color: "#64748b", background: "#ffffff", border: "1px solid #e2e8f0", borderRadius: 8, padding: "9px 11px", whiteSpace: "nowrap" }}>
                  Units: <strong style={{ color: "#0f172a" }}>{selectedIndustryOpt.units}</strong>
                </span>
              </div>
            </div>

            <form className="auth-form" onSubmit={(e) => e.preventDefault()}>
              {/* STEP 1 - Company Details */}
              {currentStep === 1 && (
                <div className="step-fields animate-fade-in">
                  <div className="form-row">
                    <div
                      className="auth-input-group"
                      onMouseMove={handleInputMouseMove}
                    >
                      <i className="fa-regular fa-user auth-input-icon"></i>
                      <input
                        id="name"
                        className={`auth-input-max with-icon ${touched.name && !formData.name ? "error" : ""}`}
                        placeholder=" "
                        value={formData.name}
                        onChange={(e) =>
                          handleInputChange("name", e.target.value)
                        }
                        onBlur={() => handleBlur("name")}
                      />
                      <label htmlFor="name" className="auth-label-max">
                        Your Name *
                      </label>
                    </div>

                    <div
                      className="auth-input-group"
                      onMouseMove={handleInputMouseMove}
                    >
                      <i className="fa-regular fa-envelope auth-input-icon"></i>
                      <input
                        id="contactEmail"
                        type="email"
                        className={`auth-input-max with-icon ${getFieldError("contactEmail") ? "error" : ""}`}
                        placeholder=" "
                        value={formData.contactEmail}
                        onChange={(e) =>
                          handleInputChange("contactEmail", e.target.value)
                        }
                        onBlur={() => handleBlur("contactEmail")}
                      />
                      <label htmlFor="contactEmail" className="auth-label-max">
                        Work / Business Email *
                      </label>
                    </div>
                  </div>

                  <div className="form-row">
                    <div
                      className="auth-input-group"
                      onMouseMove={handleInputMouseMove}
                    >
                      <i className="fa-solid fa-phone auth-input-icon"></i>
                      <input
                        id="contactPhone"
                        type="tel"
                        inputMode="tel"
                        autoComplete="tel"
                        className={`auth-input-max with-icon ${getFieldError("contactPhone") ? "error" : ""}`}
                        placeholder=" "
                        value={formData.contactPhone}
                        onChange={(e) =>
                          handleInputChange("contactPhone", e.target.value)
                        }
                        onBlur={() => handleBlur("contactPhone")}
                      />
                      <label htmlFor="contactPhone" className="auth-label-max">
                        Mobile Number *
                      </label>
                    </div>

                    <div
                      className="auth-input-group"
                      onMouseMove={handleInputMouseMove}
                    >
                      <i className="fa-regular fa-building auth-input-icon"></i>
                      <input
                        id="companyName"
                        className={`auth-input-max with-icon ${touched.companyName && !formData.companyName ? "error" : ""}`}
                        placeholder=" "
                        value={formData.companyName}
                        onChange={(e) =>
                          handleInputChange("companyName", e.target.value)
                        }
                        onBlur={() => handleBlur("companyName")}
                      />
                      <label htmlFor="companyName" className="auth-label-max">
                        Company / Business Name *
                      </label>
                    </div>
                  </div>

                  {/* Inline Workspace URL Pill */}
                  <div style={{ display: "flex", alignItems: "center", justifyContent: "space-between", flexWrap: "wrap", gap: 8, padding: "8px 12px", borderRadius: 9, background: "#ffffff", border: `1.5px solid ${touched.domain && !formData.domain ? "#ef4444" : "#e2e8f0"}`, marginBottom: 10 }}>
                    <div style={{ display: "flex", alignItems: "center", gap: 8, flex: 1, minWidth: 220 }}>
                      <i className="fa-solid fa-globe" style={{ color: "#2563eb", fontSize: 13 }} />
                      <span style={{ fontSize: 11.5, fontWeight: 700, color: "#64748b", whiteSpace: "nowrap" }}>URL:</span>
                      {isEditMode ? (
                        <input
                          id="domain"
                          value={formData.domain}
                          onChange={(e) => handleInputChange("domain", e.target.value)}
                          onBlur={() => handleBlur("domain")}
                          placeholder={`your-slug.${ERP_DOMAIN}`}
                          style={{ border: "1px solid #93c5fd", borderRadius: 6, padding: "3px 8px", fontSize: 12.5, fontWeight: 600, color: "#0f172a", flex: 1, minWidth: 160 }}
                        />
                      ) : (
                        <span style={{ fontSize: 12.5, fontWeight: 700, color: formData.domain ? "#0f172a" : "#94a3b8" }}>
                          {formData.domain ? `https://${formData.domain}` : `https://your-company.${ERP_DOMAIN} (auto)`}
                        </span>
                      )}
                    </div>
                    <button
                      type="button"
                      onClick={() => setIsEditMode((v) => !v)}
                      style={{ background: "none", border: 0, color: "#2563eb", cursor: "pointer", padding: 0, fontSize: 12, fontWeight: 600 }}
                    >
                      {isEditMode ? "Done" : "Edit URL"}
                    </button>
                  </div>

                  {domainSuggestions && isEditMode && (
                    <div className="domain-suggestions animate-slide-up" style={{ animationDelay: "0.4s" }}>
                      <div className="suggestions-header">
                        <label className="suggestions-label">Suggested Domains:</label>
                        <button 
                          className="edit-company-btn"
                          onClick={() => setIsEditMode(true)}
                        >
                          <i className="fa-regular fa-edit"></i>
                          Edit Company Name
                        </button>
                      </div>
                      <div className="suggestions-list">
                        <div 
                          className="suggestion-item primary"
                          onClick={() => {
                            handleInputChange("domain", domainSuggestions.recommended.domain);
                            setDomainSuggestions(null);
                          }}
                        >
                          <div className="suggestion-domain">{domainSuggestions.recommended.domain}</div>
                          <div className="suggestion-label">Recommended</div>
                          <button className="select-btn">
                            <i className="fa-solid fa-check"></i>
                            Select
                          </button>
                        </div>
                        {domainSuggestions.suggestions.slice(0, 6).map((suggestion: any, index: number) => (
                          <div 
                            key={index}
                            className="suggestion-item variation"
                            onClick={() => {
                              handleInputChange("domain", suggestion.domain);
                              setDomainSuggestions(null);
                            }}
                          >
                            <div className="suggestion-domain">{suggestion.domain}</div>
                            <div className="suggestion-label">Option {index + 1}</div>
                            <button className="select-btn">
                              <i className="fa-solid fa-check"></i>
                              Select
                            </button>
                          </div>
                        ))}
                      </div>
                    </div>
                  )}

                  {isEditMode && (
                    <div className="edit-mode-actions animate-slide-up" style={{ animationDelay: "0.4s" }}>
                      <div className="edit-mode-info">
                        <p>Edit your company name to generate new domain suggestions</p>
                      </div>
                      <div className="edit-mode-buttons">
                        <button 
                          className="cancel-edit-btn"
                          onClick={() => {
                            setIsEditMode(false);
                            setDomainSuggestions(null);
                          }}
                        >
                          <i className="fa-solid fa-times"></i>
                          Cancel
                        </button>
                        <button 
                          className="generate-new-btn"
                          onClick={() => {
                            if (formData.companyName.trim().length >= 2) {
                              generateDomainSuggestions(formData.companyName.trim());
                              setIsEditMode(false);
                            }
                          }}
                        >
                          <i className="fa-solid fa-sync"></i>
                          Generate New
                        </button>
                      </div>
                    </div>
                  )}

                  <div style={{ display: "grid", gridTemplateColumns: formData.accountType === "paid" ? "1fr 1fr 1fr" : "1fr 1.2fr", gap: 10, marginBottom: 10, alignItems: "center" }}>
                    <div className="auth-input-group" style={{ marginBottom: 0 }}>
                      <i className="fa-solid fa-layer-group auth-input-icon"></i>
                      <select
                        id="selectedProduct"
                        title="Select Product"
                        className={`auth-input-max field-select with-icon ${getFieldError("selectedProduct") ? "error" : ""}`}
                        value={formData.selectedProduct}
                        onChange={(e) =>
                          handleInputChange("selectedProduct", e.target.value)
                        }
                        onBlur={() => handleBlur("selectedProduct")}
                      >
                        <option value="">Select Suite</option>
                        {productsLoading ? (
                          <option value="" disabled>Loading suites...</option>
                        ) : (
                          products.map((product) => (
                            <option key={product.name} value={product.name}>
                              {product.name.toUpperCase()}
                            </option>
                          ))
                        )}
                      </select>
                      <label htmlFor="selectedProduct" className="auth-label-max">
                        Suite *
                      </label>
                    </div>

                    <div style={{ display: "grid", gridTemplateColumns: "1fr 1fr", gap: 4, padding: 3, borderRadius: 9, background: "#e2e8f0" }}>
                      {[
                        { id: "demo" as const, label: "90-Day Free Demo" },
                        { id: "paid" as const, label: "Paid Plan" },
                      ].map((opt) => {
                        const active = formData.accountType === opt.id;
                        return (
                          <button
                            key={opt.id}
                            type="button"
                            onClick={() => handleInputChange("accountType", opt.id)}
                            style={{
                              padding: "8px 8px",
                              borderRadius: 7,
                              border: "none",
                              background: active ? "#ffffff" : "transparent",
                              color: active ? "#1d4ed8" : "#475569",
                              fontWeight: 700,
                              fontSize: 12,
                              cursor: "pointer",
                              boxShadow: active ? "0 1px 3px rgba(15,23,42,0.12)" : "none",
                              whiteSpace: "nowrap",
                            }}
                          >
                            {opt.label}
                          </button>
                        );
                      })}
                    </div>

                    {formData.accountType === "paid" && (
                      <div className="auth-input-group" style={{ marginBottom: 0 }}>
                        <i className="fa-regular fa-credit-card auth-input-icon"></i>
                        <select
                          id="subscription"
                          title="Choose Subscription Plan"
                          className="auth-input-max field-select with-icon"
                          value={formData.subscription}
                          onChange={(e) => {
                            const selectedValue = e.target.value;
                            handleInputChange("subscription", selectedValue);
                            const plan = subscriptionPlans.find(p => p.name.toLowerCase() === selectedValue.toLowerCase());
                            setSelectedPlan(plan);
                          }}
                        >
                          <option value="">Select plan</option>
                          {subscriptionPlans.map((plan: any) => (
                            <option key={plan.id} value={plan.name.toLowerCase()}>
                              {plan.name} - ₹{plan.price}/{plan.billing_cycle}
                            </option>
                          ))}
                        </select>
                        <label htmlFor="subscription" className="auth-label-max">
                          Plan
                        </label>
                      </div>
                    )}
                  </div>

                  <div style={{ padding: "8px 12px", borderRadius: 9, background: "#ffffff", border: "1px solid #e2e8f0", marginBottom: 10 }}>
                    <div style={{ display: "flex", justifyContent: "space-between", alignItems: "center", gap: 8 }}>
                      <div style={{ display: "flex", alignItems: "center", gap: 8, fontSize: 12.5 }}>
                        <strong style={{ color: "#0f172a" }}>Modules Included</strong>
                        <span style={{ fontSize: 11, fontWeight: 700, padding: "2px 8px", borderRadius: 99, background: "#eff6ff", color: "#1d4ed8" }}>
                          {formData.modules.length} active
                        </span>
                      </div>
                      <button
                        type="button"
                        onClick={() => setShowModulesCustomizer((v) => !v)}
                        style={{ background: "#eff6ff", border: "1px solid #bfdbfe", color: "#1d4ed8", borderRadius: 7, padding: "4px 10px", fontSize: 11.5, fontWeight: 600, cursor: "pointer" }}
                      >
                        {showModulesCustomizer ? "Hide Picker" : "Customize"}
                      </button>
                    </div>

                    {showModulesCustomizer && (
                    <div className="module-grid-elite">
                      {selectedProduct?.modules ? (
                        selectedProduct.modules.map((mod: any, index: number) => {
                          const isSel = formData.modules.includes(mod.id);
                          return (
                            <div
                              key={mod.id}
                              className={`module-tile-elite ${isSel ? "tile-selected" : ""} animate-scale-in`}
                              style={
                                {
                                  animationDelay: `${0.7 + index * 0.05}s`,
                                  "--module-accent": getModuleCategoryColor(mod.id),
                                  "--product-color": selectedProduct?.color || "#0f172a",
                                } as React.CSSProperties
                              }
                              onClick={() => {
                                const newModules = isSel
                                  ? formData.modules.filter((v) => v !== mod.id)
                                  : [...formData.modules, mod.id];
                                handleInputChange("modules", newModules);
                              }}
                              onMouseMove={handleCardMouseMove}
                              onMouseLeave={handleCardMouseLeave}
                            >
                              <div className="module-tile-gloss"></div>
                              <div className="module-tile-shimmer"></div>
                              <div className="module-tile-interactive-glow"></div>
                              <div className="module-tile-background-glow"></div>

                              <div className="module-icon-wrapper">
                                <div
                                  className="module-icon-glow"
                                  style={{
                                    backgroundColor: isSel
                                      ? getModuleCategoryColor(mod.id)
                                      : "transparent",
                                  }}
                                ></div>
                                <div
                                  className="module-icon"
                                  style={{
                                    borderColor: isSel
                                      ? getModuleCategoryColor(mod.id)
                                      : "rgba(226, 232, 240, 0.8)",
                                  }}
                                >
                                  <i
                                    className={`fa-solid ${getModuleIcon(mod.id, mod.name)}`}
                                    style={{
                                      color: isSel
                                        ? getModuleCategoryColor(mod.id)
                                        : "#64748b",
                                    }}
                                    aria-hidden="true"
                                  ></i>
                                </div>
                              </div>
                              <div className="module-info-stack">
                                <div className="module-label">{mod.name}</div>
                              </div>

                              {isSel && (
                                <>
                                  <div className="module-holographic-sweep"></div>
                                  <div
                                    className="module-selection-badge"
                                    style={{
                                      backgroundColor: getModuleCategoryColor(mod.id),
                                    }}
                                  >
                                    <i className="fa-solid fa-check"></i>
                                  </div>
                                </>
                              )}

                              <div className="module-tile-border-highlight"></div>
                            </div>
                          );
                        })
                      ) : (
                        <div className="no-modules-message">
                          <p>Please select a product first to see available modules</p>
                        </div>
                      )}
                    </div>
                    )}
                  </div>
                </div>
              )}

              {!socialVerified && codeSentTo && emailVerified && (
                <div className="auth-input-group animate-slide-up" style={{ marginTop: "8px" }}>
                  <i className="fa-solid fa-shield-halved auth-input-icon"></i>
                  <input
                    id="emailCode"
                    className="auth-input-max with-icon"
                    placeholder=" "
                    inputMode="numeric"
                    autoComplete="one-time-code"
                    maxLength={6}
                    value={emailCode}
                    onChange={(e) => setEmailCode(e.target.value.replace(/\D/g, "").slice(0, 6))}
                  />
                  <label htmlFor="emailCode" className="auth-label-max">
                    6-digit code sent to {codeSentTo}
                  </label>
                  <button
                    type="button"
                    onClick={sendEmailCode}
                    disabled={sendingCode}
                    style={{ background: "none", border: "none", color: "inherit", textDecoration: "underline", cursor: "pointer", fontSize: "13px", marginTop: "6px", padding: 0 }}
                  >
                    {sendingCode ? "Sending…" : "Send a new code"}
                  </button>
                </div>
              )}

              {/* Navigation Buttons */}
              <div
                className="form-actions-full animate-slide-up"
                style={{ animationDelay: "0.7s" }}
              >
                {currentStep === 1 && (
                  <button
                    type="button"
                    className="getstarted-btn-max"
                    onClick={handleStep1Next}
                    disabled={!isStep1Valid() || isSubmitting || sendingCode}
                  >
                    {sendingCode ? (
                      <>
                        Sending the code <i className="fas fa-spinner fa-spin"></i>
                      </>
                    ) : !socialVerified && !emailVerified ? (
                      <>
                        Verify email <i className="fa-regular fa-envelope"></i>
                      </>
                    ) : isSubmitting ? (
                      <>
                        Processing Your Setup{" "}
                        <i className="fas fa-spinner fa-spin"></i>
                      </>
                    ) : (
                      <>
                        Complete Setup{" "}
                        <i className="fa-solid fa-check-circle"></i>
                      </>
                    )}
                  </button>
                )}
              </div>
            </form>
          </div>
        </div>
      </div>

      {showProcessingPopup && (
        <div className="processing-modal-overlay">
          <div className="processing-modal-content">
            {!showSuccessState ? (
              <>
                <div className="processing-spinner"></div>
                <h2 className="processing-text">Wait for few minutes</h2>
                <div className="processing-progress-container">
                  <div className="processing-progress-bar">
                    <div
                      className="processing-progress-fill"
                      style={{ width: `${processingProgress}%` }}
                    ></div>
                  </div>
                  <p className="processing-status-text">{statusMessage}</p>
                </div>
              </>
            ) : (
              <div className="success-state">

                <div className="success-checkmark-container">
               <i className="fa-solid fa-circle-check success-icon"></i>
                </div>
                <h2 className="success-title">Your workspace is ready</h2>
                <p className="success-subtitle">{statusMessage}</p>
                {workspaceUrl && formData.accountType !== "paid" && (
                  <a
                    className="getstarted-btn-max"
                    href={workspaceUrl}
                    target="_blank"
                    rel="noopener noreferrer"
                    style={{ marginTop: 24, display: "inline-flex", textDecoration: "none" }}
                  >
                    Open your workspace
                  </a>
                )}
                {formData.accountType === "paid" && (
                  <p className="success-subtitle">Taking you to secure payment…</p>
                )}
                <button
                  type="button"
                  onClick={() => {
                    setShowProcessingPopup(false);
                    setShowSuccessState(false);
                    setProcessingProgress(0);
                  }}
                  style={{ marginTop: 16, background: "none", border: 0, color: "inherit", textDecoration: "underline", cursor: "pointer" }}
                >
                  Close
                </button>
              </div>
            )}
          </div>
        </div>
      )}
    </main>
  );
};

export default GetStarted;
