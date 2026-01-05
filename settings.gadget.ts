import type { GadgetSettings } from "gadget-server";

export const settings: GadgetSettings = {
  type: "gadget/settings/v1",
  frameworkVersion: "v1.5.0",
  plugins: {
    connections: {
      shopify: {
        apiVersion: "2025-10",
        enabledModels: [
          "shopifyCollection",
          "shopifyPage",
          "shopifyProduct",
          "shopifyTheme",
        ],
        type: "partner",
        scopes: [
          "read_content",
          "read_online_store_navigation",
          "read_online_store_pages",
          "read_products",
          "read_redirects",
          "read_themes",
          "write_online_store_pages",
          "write_products",
          "write_redirects",
        ],
        customerAuthenticationEnabled: false,
      },
    },
  },
};
