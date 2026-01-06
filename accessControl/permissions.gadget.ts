import type { GadgetPermissions } from "gadget-server";

/**
 * This metadata describes the access control configuration available in your application.
 * Grants that are not defined here are set to false by default.
 *
 * View and edit your roles and permissions in the Gadget editor at https://seo-made-easy.gadget.app/edit/settings/permissions
 */
export const permissions: GadgetPermissions = {
  type: "gadget/permissions/v1",
  roles: {
    "shopify-app-users": {
      storageKey: "Role-Shopify-App",
      default: {
        read: true,
        action: true,
      },
      models: {
        allowedTag: {
          read: true,
          actions: {
            create: true,
            delete: true,
            update: true,
          },
        },
        errorLog404: {
          read: {
            filter: "accessControl/filters/shopify/errorLog404.gelly",
          },
        },
        indexNowSettings: {
          read: true,
        },
        indexNowSubmission: {
          read: true,
        },
        localBusinessSettings: {
          read: true,
        },
        seoOptimization: {
          read: {
            filter:
              "accessControl/filters/shopify/seoOptimization.gelly",
          },
          actions: {
            create: true,
            delete: true,
            update: true,
          },
        },
        shopifyCollection: {
          read: {
            filter:
              "accessControl/filters/shopify/shopifyCollection.gelly",
          },
          actions: {
            create: true,
            delete: true,
            update: true,
          },
        },
        shopifyGdprRequest: {
          read: {
            filter:
              "accessControl/filters/shopify/shopifyGdprRequest.gelly",
          },
          actions: {
            create: true,
            update: true,
          },
        },
        shopifyPage: {
          read: {
            filter: "accessControl/filters/shopify/shopifyPage.gelly",
          },
          actions: {
            create: true,
            delete: true,
            update: true,
          },
        },
        shopifyProduct: {
          read: {
            filter:
              "accessControl/filters/shopify/shopifyProduct.gelly",
          },
          actions: {
            create: true,
            delete: true,
            update: true,
          },
        },
        shopifyShop: {
          read: {
            filter: "accessControl/filters/shopify/shopifyShop.gelly",
          },
          actions: {
            install: true,
            reinstall: true,
            uninstall: true,
            update: true,
          },
        },
        shopifySync: {
          read: {
            filter: "accessControl/filters/shopify/shopifySync.gelly",
          },
          actions: {
            abort: true,
            complete: true,
            error: true,
            run: true,
          },
        },
        shopifyTheme: {
          read: {
            filter:
              "accessControl/filters/shopify/shopifyTheme.gelly",
          },
          actions: {
            create: true,
            update: true,
          },
        },
      },
      actions: {
        bulkUpdateCollectionMetaTitles: true,
        bulkUpdateImageAltText: true,
        createRedirect: true,
        fetchProductsWithMissingAltText: true,
        generateIndexNowKey: true,
        scheduledShopifySync: true,
        submitToIndexNow: true,
        suggestRedirectTargets: true,
      },
    },
    unauthenticated: {
      storageKey: "unauthenticated",
    },
  },
};
