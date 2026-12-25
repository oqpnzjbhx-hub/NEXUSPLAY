import {describe,it,expect} from 'vitest'; import {canTransition} from '../src/lib/order-state';
describe('order lifecycle',()=>{it('allows payment review from pending',()=>expect(canTransition('PENDING_PAYMENT','PAYMENT_REVIEW')).toBe(true));it('rejects completed to pending',()=>expect(canTransition('COMPLETED','PENDING_PAYMENT')).toBe(false));});
