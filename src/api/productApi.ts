import api from "./axios";

import type { Product } from "../types/product";

export interface CreateProductRequest {
    name: string;
    description: string;
    price: number;
    stock: number;
    brand: string;
    sku: string;
    categoryUuid: string;
}

export interface UpdateProductRequest {
    name: string;
    description: string;
    price: number;
    stock: number;
    brand: string;
    active: boolean;
}

export const getProducts = async () => {
    const response =
        await api.get<Product[]>(
            "/products/all"
        );

    return response.data;
};

export const createProduct = async (
    request: CreateProductRequest,
    accessToken: string
) => {

    const response =
        await api.post(
            "/products",
            request,
            {
                headers: {
                    Authorization:
                        `Bearer ${accessToken}`
                }
            }
        );

    return response.data;
};

export const updateProduct = async (
    uuid: string,
    request: UpdateProductRequest,
    accessToken: string
) => {

    const response =
        await api.put(
            `/products/${uuid}`,
            request,
            {
                headers: {
                    Authorization:
                        `Bearer ${accessToken}`
                }
            }
        );

    return response.data;
};

export const deleteProduct =
  async (
    uuid: string,
    accessToken: string
  ) => {

    const response =
      await api.delete(
        `/products/${uuid}`,
        {
          headers: {
            Authorization:
              `Bearer ${accessToken}`
          }
        }
      );

    return response.data;
  };