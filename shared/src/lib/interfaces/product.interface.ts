export interface ProductResponse {
    id: number,
    name: unknown,
    description: unknown,
    price: number,
    stock?: number,
    sku?: string,
    isActive: boolean,
    sectionId?: number,
    metaData?: unknown,
    createdAt: Date,
    updatedAt?: Date,
}

export interface ProductListResponse {
    data: ProductResponse[],
    total: number,
    page: number,
    limit: number,
}

export interface ProductQueryParams {
    page?: number,
    limit?: number,
    search?: string,
}