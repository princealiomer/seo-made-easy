import { useEffect } from "react";
import type { HeadersFunction } from "react-router";
import { Outlet, useRouteError, isRouteErrorResponse } from "react-router";
import { useGadget } from "@gadgetinc/react-shopify-app-bridge";
import { Page, Layout, Banner, Text, BlockStack } from "@shopify/polaris";
import { NavMenu } from "../components/NavMenu";

export default function () {
  const { isAuthenticated, loading } = useGadget();

  // Debug logging for authentication state
  useEffect(() => {
    console.log("Authentication state:", {
      isAuthenticated,
      loading,
    });
  }, [isAuthenticated, loading]);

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


