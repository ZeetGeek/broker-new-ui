/**
 * A broker's client deal needs an owner to call, so a listing without an owner
 * blocks attaching clients. Every "Attach clients" control shows this instead.
 */
export const ATTACH_OWNER_FIRST_MESSAGE =
    "Attach an owner first, then you can attach clients to this listing.";
