export const permissions = ['catalog.read','catalog.write','orders.read','orders.manage','payments.review','wallet.manage','cms.manage','users.manage','reports.read','settings.manage','audit.read'] as const;
export type Permission = typeof permissions[number];
export function hasPermission(granted: readonly string[], required: Permission): boolean { return granted.includes('ALL') || granted.includes(required); }
export function assertPermission(granted: readonly string[], required: Permission): void { if(!hasPermission(granted,required)) throw new Error('FORBIDDEN'); }
