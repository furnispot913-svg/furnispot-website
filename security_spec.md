# FurniSpot Security Specification

## Data Invariants
1. Only the verified store owner (`furnispot913@gmail.com` with `email_verified == true`, or a doc under `/admins/{uid}`) can create, update, or delete `/products/{productId}`.
2. Public shoppers may read `/products/{productId}` to browse the catalog without logging in.
3. Orders in `/orders/{orderId}` contain PII (`phone`, `address`, `customerName`). Only the authenticated owner (`resource.data.userId == request.auth.uid`) or verified admin can read them.
4. On order creation, `userId` must match `request.auth.uid`, `status` must be `'Pending'`, `total` must equal `subtotal + deliveryFee`, and `createdAt` must equal `request.time`.
5. Only the verified admin can transition order `status` (`Pending` → `Confirmed` → `Delivered`).
6. `/users/{userId}` forbids shadow/privilege fields (`role`, `isAdmin`).
7. `/admins/{uid}` is strictly read-only for the matching authenticated user and never writable via client SDK.

## Adversarial Payloads Checked
1. Unverified email spoof (`email: 'furnispot913@gmail.com'`, `email_verified: false`) writing `/products` → **Denied**.
2. Non-admin signed-in user updating product price or toggling stock → **Denied**.
3. Non-admin signed-in user listing all `/orders` → **Denied**.
4. Non-admin reading another customer's `/orders/{otherOrderId}` → **Denied**.
5. Creating an order with `userId` set to another user's UID → **Denied**.
6. Creating an order with `status: 'Delivered'` instead of `'Pending'` → **Denied**.
7. Creating an order with tampered `total != subtotal + deliveryFee` → **Denied**.
8. Injecting a ghost field (`isVerified: true` / `role: 'admin'`) into `/users/{uid}` or `/products/{id}` → **Denied**.
9. Client creating `/admins/{uid}` to escalate privileges → **Denied**.
10. Over-length string (`name` > 120 chars or `address` > 300 chars) → **Denied**.
11. Invalid ID characters (`../../etc/passwd` or 1.5KB junk ID) → **Denied**.
12. Modifying immutable `createdAt` or `orderNumber` on update → **Denied**.
