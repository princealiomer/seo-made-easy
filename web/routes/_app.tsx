import { useState, useEffect } from "react";
import type { HeadersFunction, LoaderFunctionArgs } from "react-router";
import { Link, Outlet, useLoaderData, useLocation } from "react-router";
import { Provider as GadgetProvider, useGadget } from "@gadgetinc/react-shopify-app-bridge";
import { Boundary } from "@shopify/polaris/build/esm/components/Boundary";
import { NavMenu } from "../components/NavMenu";
import { FullPageSpinner } from "../components/FullPageSpinner";

export default function () {
  const [isHydrated, setIsHydrated] = useState(false);
  const { isAuthenticated, loading } = useGadget();

  useEffect(() => {
    setIsHydrated(true);
  }, []);

  if (loading || !isHydrated) {
    return <FullPageSpinner />;
  }

  return (
    <>
      <NavMenu />
      <Outlet />
    </>
  );
}

export function ErrorBoundary() {
  return <Boundary />;
}

export const headers: HeadersFunction = (args) => {
  return {
    "Server-Timing": "app;desc=\"Shopify App\"",
  };
};

export const loader = async ({ request }: LoaderFunctionArgs) => {
  const url = new URL(request.url);
  if (url.searchParams.get("shop")) {
    return null;
  }
  return null;
};
