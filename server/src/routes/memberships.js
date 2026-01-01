const express = require('express');
let Stripe = null;
try { Stripe = require('stripe'); } catch (e) { Stripe = null; }
const { auth, permit } = require('../middleware/auth');
const OwnerMembership = require('../models/OwnerMembership');
const { listPlans, getPlan, addMonths } = require('../utils/memberships');

const router = express.Router();

const stripeSecret = process.env.STRIPE_SECRET_KEY || '';
const stripe = (Stripe && stripeSecret) ? new Stripe(stripeSecret) : null;
const FRONTEND_BASE_URL = process.env.FRONTEND_BASE_URL || 'http://localhost:4000';

// List available plans
router.get('/plans', (req, res) => {
  return res.json({ plans: listPlans() });
});

// Get current user's membership and usage
router.get('/me', auth, permit('owner', 'admin'), async (req, res) => {
  try {
    const now = new Date();
    const m = await OwnerMembership.findOne({ ownerId: req.user.id, status: 'active', endAt: { $gte: now } }).sort({ endAt: -1 });
    const Property = require('../models/Property');
    const totalProps = await Property.countDocuments({ ownerId: req.user.id });
    let plan = null;
    if (m) plan = getPlan(m.planKey);
    res.json({
      active: !!m,
      membership: m ? {
        planKey: m.planKey,
        cycle: m.cycle,
        startAt: m.startAt,
        endAt: m.endAt
      } : null,
      plan: plan ? {
        key: plan.key, name: plan.name, maxProperties: plan.maxProperties, canShowcase: plan.canShowcase, canAdvertise: plan.canAdvertise
      } : null,
      usage: { totalProperties: totalProps, limit: plan ? plan.maxProperties : 0 }
    });
  } catch (e) {
    console.error(e);
    res.status(500).json({ error: 'Failed to load membership' });
  }
});

// Create a checkout session
router.post('/checkout', auth, permit('owner', 'admin'), async (req, res) => {
  try {
    const { planKey, cycle } = req.body || {};
    const plan = getPlan(planKey);
    if (!plan) return res.status(400).json({ error: 'Invalid plan' });
    if (!['month', 'year'].includes(cycle)) return res.status(400).json({ error: 'Invalid billing cycle' });

    if (!stripe) return res.status(500).json({ error: 'Stripe not configured on server' });

    const price = plan.prices[cycle];
    const session = await stripe.checkout.sessions.create({
      mode: 'payment',
      payment_method_types: ['card'],
      line_items: [
        {
          price_data: {
            currency: 'inr',
            product_data: {
              name: `${plan.name} Membership (${cycle === 'month' ? '1 Month' : '1 Year'})`,
              metadata: { planKey: plan.key }
            },
            unit_amount: price
          },
          quantity: 1
        }
      ],
      metadata: { userId: req.user.id, planKey: plan.key, cycle },
      success_url: `${FRONTEND_BASE_URL}/membership.html?status=success&session_id={CHECKOUT_SESSION_ID}`,
      cancel_url: `${FRONTEND_BASE_URL}/membership.html?status=cancel`
    });

    res.json({ url: session.url });
  } catch (e) {
    console.error('Stripe checkout error:', e && (e.message || e));
    res.status(500).json({ error: e && e.message ? e.message : 'Failed to create checkout session' });
  }
});

// Confirm a successful checkout and activate membership (no webhook needed)
router.post('/confirm', auth, permit('owner', 'admin'), async (req, res) => {
  try {
    if (!stripe) return res.status(500).json({ error: 'Stripe not configured on server' });
    const { sessionId } = req.body || {};
    if (!sessionId) return res.status(400).json({ error: 'Missing sessionId' });
    const session = await stripe.checkout.sessions.retrieve(sessionId);
    if (!session || session.payment_status !== 'paid') {
      return res.status(400).json({ error: 'Payment not completed' });
    }
    const meta = session.metadata || {};
    if (!meta.planKey || !meta.cycle) return res.status(400).json({ error: 'Missing session metadata' });
    if (meta.userId && String(meta.userId) !== String(req.user.id)) return res.status(403).json({ error: 'Session user mismatch' });

    const plan = getPlan(meta.planKey);
    if (!plan) return res.status(400).json({ error: 'Invalid plan' });

    const now = new Date();
    const months = meta.cycle === 'year' ? 12 : 1;
    const endAt = addMonths(now, months);

    // Mark existing active membership as expired if overlapping
    await OwnerMembership.updateMany({ ownerId: req.user.id, status: 'active', endAt: { $gte: now } }, { $set: { status: 'expired' } });

    const created = await OwnerMembership.create({
      ownerId: req.user.id,
      planKey: plan.key,
      cycle: meta.cycle,
      pricePaid: session.amount_total || plan.prices[meta.cycle],
      currency: (session.currency || 'inr').toLowerCase(),
      status: 'active',
      startAt: now,
      endAt,
      provider: 'stripe',
      providerSessionId: session.id,
      providerPaymentIntentId: session.payment_intent || null
    });

    res.json({ ok: true, membership: { planKey: created.planKey, cycle: created.cycle, startAt: created.startAt, endAt: created.endAt } });
  } catch (e) {
    console.error('Stripe confirm error:', e && (e.message || e));
    res.status(500).json({ error: e && e.message ? e.message : 'Failed to confirm membership' });
  }
});

// Demo activation (no real payment). Activates membership immediately.
router.post('/demo-activate', auth, permit('owner', 'admin'), async (req, res) => {
  try {
    const { planKey, cycle } = req.body || {};
    const plan = getPlan(planKey);
    if (!plan) return res.status(400).json({ error: 'Invalid plan' });
    if (!['month', 'year'].includes(cycle)) return res.status(400).json({ error: 'Invalid billing cycle' });

    const now = new Date();
    const months = cycle === 'year' ? 12 : 1;
    const endAt = addMonths(now, months);

    await OwnerMembership.updateMany({ ownerId: req.user.id, status: 'active', endAt: { $gte: now } }, { $set: { status: 'expired' } });

    const created = await OwnerMembership.create({
      ownerId: req.user.id,
      planKey: plan.key,
      cycle,
      pricePaid: 0,
      currency: 'inr',
      status: 'active',
      startAt: now,
      endAt,
      provider: 'demo',
      providerSessionId: null,
      providerPaymentIntentId: null
    });

    res.json({ ok: true, membership: { planKey: created.planKey, cycle: created.cycle, startAt: created.startAt, endAt: created.endAt } });
  } catch (e) {
    console.error('Demo activate error:', e && (e.message || e));
    res.status(500).json({ error: 'Failed to activate demo membership' });
  }
});

module.exports = router;