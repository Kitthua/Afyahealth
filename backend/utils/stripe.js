const Stripe = require('stripe');
const stripe = Stripe(process.env.STRIPE_SECRET_KEY);

exports.stripePayment = async (amount, token) => {
  const charge = await stripe.charges.create({
    amount: Math.round(amount * 100), // in cents
    currency: 'kes',
    source: token,
    description: 'AfyaHealth Payment'
  });
  return { status: 'success', charge };
};
