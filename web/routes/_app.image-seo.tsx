import { useFindMany } from "@gadgetinc/react";
import {
    Autocomplete,
    Badge,
    Banner,
    BlockStack,
    Box,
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
    Tag,
} from "@shopify/polaris";
import { SearchIcon } from "@shopify/polaris-icons";
import { useCallback, useState } from "react";
import { api } from "../api";

export default function ImageSEO() {
    const [altTemplate, setAltTemplate] = useState(
        "#product_name# - #shop_name#"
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
    const [{ data: products, fetching }] = useFindMany(api.shopifyProduct, {
        select: {
            id: true,
            title: true,
        },
        first: 250,
    });

    // Initialize options when products load
    const [initialized, setInitialized] = useState(false);
    if (products && !initialized && options.length === 0) {
       setOptions(products.map((product) => ({
            value: product.id,
            label: product.title || "Untitled Product",
       })));
       setInitialized(true);
    }

    // Filter products based on input
    const updateText = useCallback(
        (value: string) => {
            setInputValue(value);

            if (!products) {
                setOptions([]);
                return;
            }

            if (value === "") {
                setOptions(
                    products.map((product) => ({
                        value: product.id,
                        label: product.title || "Untitled Product",
                    }))
                );
                return;
            }

            const escapedValue = value.replace(/[.*+?^${}()|[\]\\]/g, '\\$&');
            const filterRegex = new RegExp(escapedValue, "i");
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
            setInputValue("");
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
                productIds: selectedProducts as any,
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
            backAction={{ content: "Home", url: "/" }}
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
                                label="Image ALT text template"
                                value={altTemplate}
                                onChange={setAltTemplate}
                                autoComplete="off"
                            />
                            <Box
                                padding="400"
                                background="bg-surface-secondary"
                                borderRadius="200"
                            >
                                <BlockStack gap="200">
                                    <Text variant="bodyMd" as="p" tone="subdued">
                                        Template variables:
                                    </Text>
                                    <InlineStack gap="200" wrap>
                                        {[
                                            "#product_name#",
                                            "#product_type#",
                                            "#product_vendor#",
                                            "#shop_name#",
                                            "#variant_sku#",
                                            "#variant_barcode#",
                                            "#option1#",
                                            "#option2#",
                                            "#option3#",
                                            "#original_value#",
                                        ].map((variable) => (
                                            <div
                                                key={variable}
                                                onClick={() => setAltTemplate((prev) => `${prev} ${variable}`)}
                                                style={{ cursor: "pointer" }}
                                            >
                                                <Tag>{variable}</Tag>
                                            </div>
                                        ))}
                                        <Tag>Need more ? Contact support</Tag>
                                    </InlineStack>
                                </BlockStack>
                            </Box>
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
                                loading={fetching}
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
                                                <Tag
                                                    key={productId}
                                                    onRemove={() => removeProduct(productId)}
                                                >
                                                    {product?.title || productId}
                                                </Tag>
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
