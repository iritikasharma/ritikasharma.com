/* Storefront configuration.
 *
 * Everything in this file is PUBLIC. Only paste hosted checkout links here
 * (Payhip / Stripe Payment Link / Amazon). Never paste an API key or a webhook secret.
 *
 * Buy buttons stay switched off unless mode is exactly 'live' AND the link is an
 * https URL on the matching provider's domain.
 */
window.SHOP_CONFIG = {
  mode: 'staging',            // 'staging' | 'live'
  digital: {
    checkoutUrl: ''           // e.g. https://payhip.com/b/XXXXX  or  https://buy.stripe.com/XXXXX
  },
  paperback: {
    amazonUrl: ''             // e.g. https://www.amazon.com/dp/XXXXXXXXXX
  }
};
