export interface CreateOrderDTO {
  orderId: string;
  customerId: string;
}

export interface CreateOrderResponseDTO {
  orderId: string;
}

export interface AddItemToOrderDTO {
  orderId: string;
  productId: string;
  quantity: number;
}

export interface AddItemToOrderResponseDTO {
  orderId: string;
  itemCount: number;
  orderTotal: {
    amount: number;
    currency: string;
  };
}