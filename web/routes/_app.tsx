import { useState, useEffect } from "react";
import type { HeadersFunction, LoaderFunctionArgs } from "react-router";
import { Link, Outlet, useLoaderData, useLocation, useRouteError, isRouteErrorResponse } from "react-router";
import { Provider as GadgetProvider, useGadget } from "@gadgetinc/react-shopify-app-bridge";
import { Page, Layout, Banner, Text, BlockStack } from "@shopify/polaris";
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
  const error = useRouteError();
  console.error(error);

  return (
    <Page title="Error">
      <Layout>
        <Layout.Section>
          <Banner tone="critical">
            <BlockStack gap="200">
              <Text variant="headingMd" as="h2">Something went wrong</Text>
              <Text variant="bodyMd" as="p">
                {isRouteErrorResponse(error)
                  ? `${error.status} ${error.statusText}`
                  : error instanceof Error
                    ? error.message
                    : "An unexpected error occurred"}
              </Text>
            </BlockStack>
          </Banner>
        </Layout.Section>
      </Layout>
    </Page>
  );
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
