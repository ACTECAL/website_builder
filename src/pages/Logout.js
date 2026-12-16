import { useEffect } from "react";

// Landing page for the ERP's Cognito logout: reads the non-HttpOnly `tenant` cookie set by erp-api
// and sends the user back to their workspace. Never log cookies here; they can carry session data.
const Logout = () => {
  useEffect(() => {
    const tenantCookie = document.cookie
      .split(";")
      .map((cookie) => cookie.trim())
      .find((cookie) => cookie.startsWith("tenant="));
    const tenantName = tenantCookie ? decodeURIComponent(tenantCookie.split("=")[1] || "") : "";

    // Only a plain tenant code may become part of the redirect host.
    if (!/^[a-z0-9-]+$/i.test(tenantName)) {
      window.location.replace("/");
      return;
    }

    const redirectUrl =
      process.env.REACT_APP_ENV === "local"
        ? "http://localhost:3000"
        : `https://${tenantName.toLowerCase()}.${
            process.env.REACT_APP_ERP_DOMAIN ||
            (window.location.hostname.startsWith("erp-dev.") ? "erp-dev.actecal.com" : "erp.actecal.com")
          }`; // dev onboarding (erp-dev) returns to dev's ERP, like GetStarted.tsx
    window.location.replace(redirectUrl);
  }, []);

  return (
    <div
      style={{
        height: "100vh",
        display: "flex",
        justifyContent: "center",
        alignItems: "center",
        fontSize: "18px",
      }}
    >
      Logging out...
    </div>
  );
};

export default Logout;
