import type { RouteHandler } from "gadget-server";

/**
 * Generates a Google News-compliant sitemap for blog articles
 * Only includes articles published in the last 2 days
 * Accessible via: https://{store}/sitemap-news.xml (via App Proxy)
 */
const route: RouteHandler = async ({ api, logger, connections, request, reply }) => {
    try {
        const shopify = connections.shopify.current;
        if (!shopify) {
            return reply.code(500).send("Shopify connection not found");
        }

        logger.info("Generating news sitemap");

        // Calculate date 2 days ago
        const twoDaysAgo = new Date();
        twoDaysAgo.setDate(twoDaysAgo.getDate() - 2);
        const twoDaysAgoISO = twoDaysAgo.toISOString();

        // Fetch recent blog articles using GraphQL
        const query = `
      query getRecentArticles {
        articles(first: 100, query: "published_at:>='${twoDaysAgoISO}' AND published_status:published", sortKey: PUBLISHED_AT, reverse: true) {
          edges {
            node {
              id
              title
              handle
              publishedAt
              tags
              blog {
                id
                handle
                title
              }
              author {
                name
              }
            }
          }
        }
        shop {
          name
          primaryDomain {
            host
          }
        }
      }
    `;

        const result: any = await shopify.graphql(query);
        const articles = result.articles.edges.map((edge: any) => edge.node);
        const shop = result.shop;
        const domain = shop.primaryDomain.host;

        logger.info({ count: articles.length }, "Fetched recent articles for news sitemap");

        // Generate XML
        const urlEntries = articles
            .map((article: any) => {
                const articleUrl = `https://${domain}/blogs/${article.blog.handle}/${article.handle}`;
                const title = escapeXML(article.title);
                const pubDate = new Date(article.publishedAt).toISOString();
                const keywords = escapeXML(article.tags.join(", "));
                const shopName = escapeXML(shop.name);

                return `  <url>
    <loc>${articleUrl}</loc>
    <news:news>
      <news:publication>
        <news:name>${shopName}</news:name>
        <news:language>en</news:language>
      </news:publication>
      <news:publication_date>${pubDate}</news:publication_date>
      <news:title>${title}</news:title>${keywords ? `\n      <news:keywords>${keywords}</news:keywords>` : ""}
    </news:news>
  </url>`;
            })
            .join("\n");

        const xml = `<?xml version="1.0" encoding="UTF-8"?>
<urlset xmlns="http://www.sitemaps.org/schemas/sitemap/0.9"
        xmlns:news="http://www.google.com/schemas/sitemap-news/0.9">
${urlEntries}
</urlset>`;

        return reply
            .type("application/xml; charset=utf-8")
            .header("Cache-Control", "public, max-age=3600") // Cache for 1 hour
            .send(xml);
    } catch (error: any) {
        logger.error({ error }, "Error generating news sitemap");
        return reply.code(500).send("Error generating sitemap");
    }
};

/**
 * Escape XML special characters
 */
function escapeXML(str: string): string {
    if (!str) return "";
    return str
        .replace(/&/g, "&amp;")
        .replace(/</g, "&lt;")
        .replace(/>/g, "&gt;")
        .replace(/"/g, "&quot;")
        .replace(/'/g, "&apos;");
}

export default route;
