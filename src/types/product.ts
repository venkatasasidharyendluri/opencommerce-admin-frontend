export interface ProductImage {
    uuid: string;
    imageUrl: string;
    isPrimary: boolean;
}

export interface Product {
    uuid: string;
    name: string;
    description: string;
    price: number;
    stock: number;
    brand: string;
    sku: string;
    active: boolean;

    category: {
        uuid: string;
        name: string;
        description: string;
        active: boolean;
    };

    images: ProductImage[];
}