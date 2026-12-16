import { useEffect } from "react";

// Landing page for the ERP's Cognito logout: reads the non-HttpOnly `tenant` cookie set by erp-api
// and sends the user back to their workspace. Never log cookies here; they can carry session data.
const Logout = () => {
  useEffect(() => {
    // erp-api adds this environment's suffix to its cookie names (AUTH_COOKIE_SUFFIX: "_dev" on dev, none on live).
    const onDev = window.location.hostname.startsWith("erp-dev.");
    const cookieSuffix = process.env.REACT_APP_AUTH_COOKIE_SUFFIX ?? (onDev ? "_dev" : "");
    const tenantCookie = document.cookie
      .split(";")
      .map((cookie) => cookie.trim())
      .find((cookie) => cookie.startsWith(`tenant${cookieSuffix}=`));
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
            (onDev ? "erp-dev.actecal.com" : "erp.actecal.com")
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
