import { useFindMany } from "@gadgetinc/react";
import {
    Autocomplete,
    Badge,
    Banner,
    BlockStack,
    Button,
    Card,
    DataTable,
    InlineGrid,
    InlineStack,
    Layout,
    Page,
    RadioButton,
    Select,
    Text,
    TextField,
    Toast,
} from "@shopify/polaris";
import { SearchIcon } from "@shopify/polaris-icons";
import { useCallback, useState } from "react";
import { api } from "../api";

export default function ImageSEO() {
    const [altTemplate, setAltTemplate] = useState(
        "{product.title} - {color} | {shop.name}"
    );
    const [imagePosition, setImagePosition] = useState("all");
    const [selectedProducts, setSelectedProducts] = useState<string[]>([]);
    const [updating, setUpdating] = useState(false);
    const [showToast, setShowToast] = useState(false);
    const [toastMessage, setToastMessage] = useState("");
    const [toastError, setToastError] = useState(false);

    // Autocomplete state
    const [inputValue, setInputValue] = useState("");
    const [options, setOptions] = useState<{ value: string; label: string }[]>(
        []
    );

    // Fetch products
    const [{ data: products }] = useFindMany(api.shopifyProduct, {
        select: {
            id: true,
            title: true,
        },
        first: 100,
    });

    // Filter products based on input
    const updateText = useCallback(
        (value: string) => {
            setInputValue(value);

            if (!products || value === "") {
                setOptions([]);
                return;
            }

            const filterRegex = new RegExp(value, "i");
            const resultOptions = products
                .filter((product) => product.title?.match(filterRegex))
                .map((product) => ({
                    value: product.id,
                    label: product.title || "Untitled Product",
                }));

            setOptions(resultOptions);
        },
        [products]
    );

    const updateSelection = useCallback(
        (selected: string[]) => {
            setSelectedProducts(selected);
            if (selected.length > 0) {
                const lastSelected = selected[selected.length - 1];
                const product = products?.find((p) => p.id === lastSelected);
                setInputValue(product?.title || "");
            } else {
                setInputValue("");
            }
            setOptions([]);
        },
        [products]
    );

    const removeProduct = useCallback(
        (productId: string) => {
            setSelectedProducts(selectedProducts.filter((id) => id !== productId));
        },
        [selectedProducts]
    );

    // Handle bulk update
    const handleBulkUpdate = async () => {
        if (selectedProducts.length === 0) {
            setToastMessage("Please select at least one product");
            setToastError(true);
            setShowToast(true);
            return;
        }

        if (!altTemplate.trim()) {
            setToastMessage("Please enter an alt text template");
            setToastError(true);
            setShowToast(true);
            return;
        }

        setUpdating(true);

        try {
            const result = await api.bulkUpdateImageAltText({
                productIds: selectedProducts,
                altTemplate: altTemplate,
                imagePosition: imagePosition,
            });

            if (result.success) {
                setToastMessage(
                    `Successfully updated ${result.updated} images! ${result.failed > 0 ? `${result.failed} failed.` : ""}`
                );
                setToastError(false);
            } else {
                throw new Error("Update failed");
            }
        } catch (error: any) {
            console.error("Bulk update error:", error);
            setToastMessage(error.message || "Failed to update images");
            setToastError(true);
        } finally {
            setUpdating(false);
            setShowToast(true);
        }
    };

    const textField = (
        <Autocomplete.TextField
            onChange={updateText}
            label="Select products"
            value={inputValue}
            placeholder="Search products..."
            autoComplete="off"
        />
    );

    return (
        <Page
            title="Image SEO Automation"
            subtitle="Bulk-update image alt text using templates with dynamic variables"
            backAction={{ content: "Dashboard", url: "/seo-dashboard" }}
        >
            <Layout>
                {/* Info Banner */}
                <Layout.Section>
                    <Banner tone="info">
                        <p>
                            Improve your image SEO and accessibility by automatically
                            generating descriptive alt text for all product images. Use
                            variables to create dynamic, SEO-friendly descriptions.
                        </p>
                    </Banner>
                </Layout.Section>

                {/* Template Editor */}
                <Layout.Section>
                    <Card>
                        <BlockStack gap="400">
                            <Text variant="headingMd" as="h2">
                                Step 1: Create Alt Text Template
                            </Text>

                            <TextField
                                label="Alt Text Template"
                                value={altTemplate}
                                onChange={setAltTemplate}
                                autoComplete="off"
                                helpText="Use variables to create dynamic alt text for each image"
                                maxLength={125}
                                showCharacterCount
                            />

                            <BlockStack gap="200">
                                <Text variant="headingSm" as="h3">
                                    Available Variables:
                                </Text>
                                <InlineStack gap="200" wrap>
                                    <Badge tone="info">{"{product.title}"}</Badge>
                                    <Badge tone="info">{"{product.type}"}</Badge>
                                    <Badge tone="info">{"{color}"}</Badge>
                                    <Badge tone="info">{"{variant}"}</Badge>
                                    <Badge tone="info">{"{position}"}</Badge>
                                    <Badge tone="info">{"{shop.name}"}</Badge>
                                    <Badge tone="info">{"{vendor}"}</Badge>
                                </InlineStack>
                            </BlockStack>

                            <Banner tone="success">
                                <p>
                                    <strong>Preview:</strong>
                                    <br />
                                    <em>
                                        {altTemplate
                                            .replace("{product.title}", "Running Shoes")
                                            .replace("{product.type}", "Shoes")
                                            .replace("{color}", "Blue")
                                            .replace("{variant}", "Large / Blue")
                                            .replace("{position}", "1")
                                            .replace("{shop.name}", "Your Store")
                                            .replace("{vendor}", "Nike")}
                                    </em>
                                </p>
                            </Banner>
                        </BlockStack>
                    </Card>
                </Layout.Section>

                {/* Product Selector */}
                <Layout.Section>
                    <Card>
                        <BlockStack gap="400">
                            <Text variant="headingMd" as="h2">
                                Step 2: Select Products
                            </Text>

                            <Autocomplete
                                options={options}
                                selected={selectedProducts}
                                onSelect={updateSelection}
                                textField={textField}
                                allowMultiple
                            />

                            {selectedProducts.length > 0 && (
                                <BlockStack gap="200">
                                    <Text variant="bodyMd" as="p">
                                        Selected products ({selectedProducts.length}):
                                    </Text>
                                    <InlineStack gap="200" wrap>
                                        {selectedProducts.map((productId) => {
                                            const product = products?.find((p) => p.id === productId);
                                            return (
                                                <Badge
                                                    key={productId}
                                                    tone="info"
                                                    onDismiss={() => removeProduct(productId)}
                                                >
                                                    {product?.title || productId}
                                                </Badge>
                                            );
                                        })}
                                    </InlineStack>
                                </BlockStack>
                            )}
                        </BlockStack>
                    </Card>
                </Layout.Section>

                {/* Image Position Filter */}
                <Layout.Section>
                    <Card>
                        <BlockStack gap="400">
                            <Text variant="headingMd" as="h2">
                                Step 3: Choose Images to Update
                            </Text>

                            <BlockStack gap="300">
                                <RadioButton
                                    label="All images"
                                    checked={imagePosition === "all"}
                                    id="all"
                                    onChange={() => setImagePosition("all")}
                                />
                                <RadioButton
                                    label="Featured image only (first image)"
                                    checked={imagePosition === "featured"}
                                    id="featured"
                                    onChange={() => setImagePosition("featured")}
                                />
                            </BlockStack>
                        </BlockStack>
                    </Card>
                </Layout.Section>

                {/* Best Practices */}
                <Layout.Section>
                    <Card>
                        <BlockStack gap="300">
                            <Text variant="headingMd" as="h2">
                                ✅ Alt Text Best Practices
                            </Text>
                            <ul>
                                <li>
                                    <strong>Be descriptive:</strong> Describe what's in the image
                                </li>
                                <li>
                                    <strong>Keep it concise:</strong> Aim for 125 characters or
                                    less
                                </li>
                                <li>
                                    <strong>Include keywords:</strong> Naturally incorporate
                                    product name and type
                                </li>
                                <li>
                                    <strong>Avoid "image of":</strong> Screen readers already
                                    announce it's an image
                                </li>
                                <li>
                                    <strong>Be specific:</strong> Include color, variant, or
                                    other distinguishing features
                                </li>
                            </ul>
                        </BlockStack>
                    </Card>
                </Layout.Section>

                {/* Action Button */}
                <Layout.Section>
                    <Card>
                        <InlineStack align="space-between" blockAlign="center">
                            <div>
                                <Text variant="headingMd" as="h2">
                                    Step 4: Apply Changes
                                </Text>
                                <Text variant="bodyMd" as="p" tone="subdued">
                                    This will update images for {selectedProducts.length}{" "}
                                    product(s)
                                </Text>
                            </div>
                            <Button
                                variant="primary"
                                onClick={handleBulkUpdate}
                                loading={updating}
                                disabled={selectedProducts.length === 0 || !altTemplate.trim()}
                            >
                                Update Images
                            </Button>
                        </InlineStack>
                    </Card>
                </Layout.Section>
            </Layout>

            {showToast && (
                <Toast
                    content={toastMessage}
                    onDismiss={() => setShowToast(false)}
                    error={toastError}
                />
            )}
        </Page>
    );
}
