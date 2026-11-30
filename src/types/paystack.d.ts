// @paystack/inline-js (v2) ships no TypeScript types. These declarations cover
// the subset of the API used in this app; see
// node_modules/@paystack/inline-js/README.md for the full reference.
declare module "@paystack/inline-js" {
  export interface PaystackSuccessResponse {
    id: number;
    reference: string;
    message: string;
  }

  export interface PaystackLoadResponse {
    id: number;
    customer: Record<string, unknown>;
    accessCode: string;
  }

  export interface PaystackCallbacks {
    onSuccess?: (transaction: PaystackSuccessResponse) => void;
    onCancel?: () => void;
    onError?: (error: { message: string }) => void;
    onLoad?: (response: PaystackLoadResponse) => void;
  }

  export interface PaystackNewTransactionOptions extends PaystackCallbacks {
    key: string;
    email: string;
    amount: number;
    currency?: string;
    firstName?: string;
    lastName?: string;
    phone?: string;
    customerCode?: string;
    channels?: string[];
    metadata?: Record<string, unknown>;
    reference?: string;
  }

  /** Returned by newTransaction / resumeTransaction. */
  export interface PopupTransaction {
    id: string;
    [key: string]: unknown;
  }

  export default class PaystackPop {
    constructor();
    isLoaded(): boolean;
    newTransaction(options: PaystackNewTransactionOptions): PopupTransaction;
    /** Resume a transaction initialised server-side (POST /transaction/initialize). */
    resumeTransaction(accessCode: string, callbacks?: PaystackCallbacks): PopupTransaction;
    cancelTransaction(idOrTransaction: string | PopupTransaction): void;
  }
}
