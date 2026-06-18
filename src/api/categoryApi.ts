import api from "./axios";

import type {
  Category
} from "../types/category";

export interface CreateCategoryRequest {
  name: string;
  description: string;
  active: boolean;
}

export interface UpdateCategoryRequest {
  name: string;
  description: string;
  active: boolean;
}

export const getCategories =
  async () => {

    const response =
      await api.get<Category[]>(
        "/categories/all"
      );

    return response.data;
  };

export const createCategory =
  async (
    request: CreateCategoryRequest,
    accessToken: string
  ) => {

    const response =
      await api.post(
        "/categories",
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

export const updateCategory =
  async (
    uuid: string,
    request: UpdateCategoryRequest,
    accessToken: string
  ) => {

    const response =
      await api.put(
        `/categories/${uuid}`,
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

export const deleteCategory =
  async (
    uuid: string,
    accessToken: string
  ) => {

    const response =
      await api.delete(
        `/categories/${uuid}`,
        {
          headers: {
            Authorization:
              `Bearer ${accessToken}`
          }
        }
      );

    return response.data;
  };