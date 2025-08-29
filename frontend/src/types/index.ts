export interface Item {
  id: string;
  title: string;
  description: string;
  price: number;
  imageUrl?: string;
  sellerName: string;
  sellerContact: string;
  status: 'available' | 'sold';
  createdAt?: string;
  updatedAt?: string;
  soldAt?: string;
}

export interface Transaction {
  id: string;
  itemId: string;
  buyerEmail: string;
  amount: number;
  commission?: number;
  sellerPayout?: number;
  status: 'paid' | 'pending' | 'failed';
  reference: string;
  date: string;
  sellerName?: string;
  sellerContact?: string;
}

export interface PostItemFormData {
  title: string;
  description: string;
  price: number;
  sellerName: string;
  sellerContact: string;
  sellerEmail: string;
  image?: File;
}

export interface PaymentInitResponse {
  success: boolean;
  authorizationUrl: string;
  reference: string;
  item?: Item;
}
