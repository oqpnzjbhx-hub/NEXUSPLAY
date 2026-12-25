export const orderStates = ['NEW','PENDING_PAYMENT','PAYMENT_REVIEW','PAID','APPROVED','PROCESSING','COMPLETED','REJECTED','CANCELLED','REFUNDED','PARTIALLY_REFUNDED'] as const;
export type OrderState = typeof orderStates[number];
const transitions: Record<OrderState, readonly OrderState[]> = { NEW:['PENDING_PAYMENT','CANCELLED'], PENDING_PAYMENT:['PAYMENT_REVIEW','PAID','CANCELLED'], PAYMENT_REVIEW:['PAID','REJECTED','CANCELLED'], PAID:['APPROVED','PROCESSING','REFUNDED','PARTIALLY_REFUNDED'], APPROVED:['PROCESSING','CANCELLED'], PROCESSING:['COMPLETED','REFUNDED','PARTIALLY_REFUNDED'], COMPLETED:['REFUNDED','PARTIALLY_REFUNDED'], REJECTED:[], CANCELLED:[], REFUNDED:[], PARTIALLY_REFUNDED:['REFUNDED'] };
export function canTransition(from:OrderState,to:OrderState):boolean { return transitions[from].includes(to); }
export function assertTransition(from:OrderState,to:OrderState):void { if(!canTransition(from,to)) throw new Error(`Invalid order transition: ${from} -> ${to}`); }
