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
          "write_content",
          "read_themes",
          "write_themes",
          "read_products",
          "write_products",
        ],
        customerAuthenticationEnabled: false,
      },
    },
  },
};
