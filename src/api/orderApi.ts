import api from "./axios";

import type {
    Order
} from "../types/order";

export const getOrders =
    async (
        accessToken: string
    ) => {

        const response =
            await api.get<Order[]>(
                "/orders/all",
                {
                    headers: {
                        Authorization:
                            `Bearer ${accessToken}`
                    }
                }
            );

        return response.data;
    };

export const getOrder =
  async (
    uuid: string,
    accessToken: string
  ) => {

    const response =
      await api.get(
        `/orders/admin/${uuid}`,
        {
          headers: {
            Authorization:
              `Bearer ${accessToken}`
          }
        }
      );

    return response.data;
};

export const updateOrderStatus =
    async (
        uuid: string,
        status: string,
        accessToken: string
    ) => {

        const response =
            await api.patch(
                `/orders/${uuid}/status`,
                {
                    status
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