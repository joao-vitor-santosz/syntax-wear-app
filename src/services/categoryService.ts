import { notFound } from "@tanstack/react-router";
import type { Category } from "../interfaces/category";
import { API_BASE_URL } from "./api";

interface CategorySearchResponse {
    categories: Category[];
}

function normalizeCategoryIdentifier(value: string): string {
    return value
        .normalize("NFD")
        .replace(/[\u0300-\u036f]/g, "")
        .trim()
        .toLowerCase()
        .replace(/\s+/g, "-");
}

export async function getCategoryByName(name: string): Promise<Category> {
    const params = new URLSearchParams({
        page: "1",
        limit: "100",
        search: name,
    });

    const response = await fetch(`${API_BASE_URL}/categories?${params.toString()}`);

    if (response.status === 404) throw notFound();
    if (!response.ok) {
        throw new Error(`Erro ao buscar categoria: ${response.statusText}`);
    }

    const result: CategorySearchResponse = await response.json();
    const identifier = normalizeCategoryIdentifier(name);
    const category = result.categories.find(
        (item) =>
            normalizeCategoryIdentifier(item.slug) === identifier ||
            normalizeCategoryIdentifier(item.name) === identifier,
    );

    if (!category) throw notFound();

    return category;
}