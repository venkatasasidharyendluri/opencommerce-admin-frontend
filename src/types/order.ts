export interface OrderItem {
    productUuid: string;
    productName: string;
    productImage: string;
    productPrice: number;
    quantity: number;
    subTotal: number;
}

export interface Order {
    uuid: string;
    orderNumber: string;
    status: string;
    totalAmount: number;
    estimatedDeliveryDate: string;

    fullName: string;
    mobileNumber: string;

    addressLine1: string;
    addressLine2: string;

    city: string;
    state: string;
    country: string;
    postalCode: string;

    items: OrderItem[];
}