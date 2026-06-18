import api from "./axios";

export interface ProductImage {
    uuid: string;
    imageUrl: string;
    isPrimary: boolean;
}

export const getProductImages =
    async (
        productUuid: string
    ) => {

        const response =
            await api.get<ProductImage[]>(
                `/products/${productUuid}/images`
            );

        return response.data;
    };

export const uploadProductImage =
    async (
        productUuid: string,
        imageUrl: string,
        isPrimary: boolean,
        accessToken: string
    ) => {

        const response =
            await api.post(
                `/products/${productUuid}/images`,
                {
                    imageUrl,
                    isPrimary
                },
                {
                    headers: {
                        Authorization:
                            `Bearer ${accessToken}`
                    }
                }
            );

        return response.data;
    };

export const deleteProductImage =
    async (
        imageUuid: string,
        accessToken: string
    ) => {

        const response =
            await api.delete(
                `/products/images/${imageUuid}`,
                {
                    headers: {
                        Authorization:
                            `Bearer ${accessToken}`
                    }
                }
            );

        return response.data;
    };