
export interface SeoAuditResult {
    score: number;
    issues: AuditItem[];
    passed: AuditItem[];
    details: {
        wordCount: number;
        keywordDensity: number;
        headingCount: number;
        imageCount: number;
        imagesMissingAlt: number;
    };
}

export interface AuditItem {
    id: string;
    label: string;
    status: "pass" | "fail" | "warning";
    message: string;
    impact: "high" | "medium" | "low";
}

export function analyzeProduct(product: any, focusKeyword?: string): SeoAuditResult {
    const issues: AuditItem[] = [];
    const passed: AuditItem[] = [];
    let score = 100;

    // 1. Meta Title Analysis
    const title = product.seo?.title || product.title || "";
    if (!title) {
        issues.push({
            id: "missing-title",
            label: "Meta Title",
            status: "fail",
            message: "Meta title is missing.",
            impact: "high",
        });
        score -= 20;
    } else if (title.length < 30) {
        issues.push({
            id: "short-title",
            label: "Meta Title Length",
            status: "warning",
            message: `Title is too short (${title.length} chars). Aim for 30-60 chars.`,
            impact: "medium",
        });
        score -= 5;
    } else if (title.length > 60) {
        issues.push({
            id: "long-title",
            label: "Meta Title Length",
            status: "warning",
            message: `Title is too long (${title.length} chars). Truncation may occur.`,
            impact: "low",
        });
        score -= 2;
    } else {
        passed.push({
            id: "good-title",
            label: "Meta Title Length",
            status: "pass",
            message: "Title length is optimal.",
            impact: "high",
        });
    }

    // 2. Meta Description Analysis
    const description = product.seo?.description || product.body_html?.replace(/<[^>]*>?/g, "").slice(0, 160) || "";
    if (!description) {
        issues.push({
            id: "missing-desc",
            label: "Meta Description",
            status: "fail",
            message: "Meta description is missing.",
            impact: "high",
        });
        score -= 15;
    } else if (description.length < 120) {
        issues.push({
            id: "short-desc",
            label: "Description Length",
            status: "warning",
            message: `Description is too short (${description.length} chars). Aim for 120-160 chars.`,
            impact: "medium",
        });
        score -= 5;
    } else if (description.length > 160) {
        issues.push({
            id: "long-desc",
            label: "Description Length",
            status: "warning",
            message: `Description is too long (${description.length} chars).`,
            impact: "low",
        });
        score -= 2;
    } else {
        passed.push({
            id: "good-desc",
            label: "Description Length",
            status: "pass",
            message: "Description length is optimal.",
            impact: "high",
        });
    }

    // 3. Content Analysis
    const content = product.body_html || "";
    const wordCount = content.replace(/<[^>]*>?/g, " ").trim().split(/\s+/).length;
    let headingCount = 0;
    let imageCount = 0;
    let imagesMissingAlt = 0;
    let keywordDensity = 0;

    // Word Count
    if (wordCount < 300) {
        issues.push({
            id: "thin-content",
            label: "Word Count",
            status: "warning",
            message: `Content is thin (${wordCount} words). Recommended: 300+ words.`,
            impact: "medium",
        });
        score -= 10;
    } else {
        passed.push({
            id: "good-content",
            label: "Word Count",
            status: "pass",
            message: `Good content length (${wordCount} words).`,
            impact: "medium",
        });
    }

    // Headings (H1-H6)
    const headings = content.match(/<h[1-6][^>]*>/gi);
    headingCount = headings ? headings.length : 0;
    if (headingCount === 0) {
        issues.push({
            id: "no-headings",
            label: "Heading Structure",
            status: "warning",
            message: "No headings found in content. Use H2/H3 for structure.",
            impact: "medium",
        });
        score -= 5;
    } else {
        passed.push({
            id: "has-headings",
            label: "Heading Structure",
            status: "pass",
            message: `Content uses headings (${headingCount} found).`,
            impact: "medium",
        });
    }

    // Image Alt Text (Regex parse)
    const imgTags = content.match(/<img[^>]+>/gi) || [];
    imageCount = imgTags.length;
    imagesMissingAlt = imgTags.filter((img: string) => !img.includes('alt=') || img.includes('alt=""') || img.includes("alt=''")).length;

    if (imagesMissingAlt > 0) {
        issues.push({
            id: "missing-alt",
            label: "Image Alt Text",
            status: "fail",
            message: `${imagesMissingAlt} images are missing alt text in description.`,
            impact: "high",
        });
        score -= (imagesMissingAlt * 5); // Deduct 5 points per missing alt
    } else if (imageCount > 0) {
        passed.push({
            id: "all-alt-present",
            label: "Image Alt Text",
            status: "pass",
            message: "All images in description have alt text.",
            impact: "high",
        });
    }

    // Focus Keyword Analysis
    if (focusKeyword) {
        const keywordLower = focusKeyword.toLowerCase();
        const contentLower = content.toLowerCase();
        const titleLower = title.toLowerCase();

        // Check in Title
        if (!titleLower.includes(keywordLower)) {
            issues.push({
                id: "keyword-title",
                label: "Keyword in Title",
                status: "fail",
                message: "Focus keyword not found in Meta Title.",
                impact: "high",
            });
            score -= 10;
        } else {
            passed.push({
                id: "keyword-title-pass",
                label: "Keyword in Title",
                status: "pass",
                message: "Focus keyword appears in Meta Title.",
                impact: "high",
            });
        }

        // Density
        const matches = contentLower.split(keywordLower).length - 1;
        keywordDensity = (matches / wordCount) * 100;

        if (matches === 0) {
            issues.push({
                id: "keyword-missing",
                label: "Keyword Density",
                status: "fail",
                message: "Focus keyword not found in content.",
                impact: "high",
            });
            score -= 10;
        } else {
            passed.push({
                id: "keyword-found",
                label: "Keyword Density",
                status: "pass",
                message: `Keyword appears ${matches} times (${keywordDensity.toFixed(1)}%).`,
                impact: "high",
            });
        }
    }

    // Normalize Score
    score = Math.max(0, Math.min(100, score));

    return {
        score,
        issues,
        passed,
        details: {
            wordCount,
            keywordDensity,
            headingCount,
            imageCount,
            imagesMissingAlt,
        },
    };
}
