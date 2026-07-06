const express = require("express");
const { R } = require("redbean-node");
const { log } = require("../src/util");

/**
 * Initialize billing routes and webhook handlers
 * @param {express.Application} app Express application instance
 */
function initBilling(app) {
    // Stripe Webhook Endpoint
    // In production, this receives events from Stripe when a user subscribes or changes tier
    app.post("/api/stripe-webhook", express.json(), async (req, res) => {
        const event = req.body;

        try {
            log.info("stripe", `Received stripe webhook: ${event.type}`);

            switch (event.type) {
                case "customer.subscription.created":
                case "customer.subscription.updated": {
                    const subscription = event.data.object;
                    const stripeCustomerId = subscription.customer;
                    
                    // Determine plan and limit based on price ID
                    // Customize these price IDs to match your Stripe dashboard
                    const priceId = subscription.items.data[0]?.price.id;
                    let maxMonitors = 5; // Default free limit

                    if (priceId === "price_pro_tier") {
                        maxMonitors = 50;
                    } else if (priceId === "price_enterprise_tier") {
                        maxMonitors = 1000;
                    }

                    // Update user limits in the database
                    const user = await R.findOne("user", " stripe_customer_id = ? ", [stripeCustomerId]);
                    if (user) {
                        user.stripe_subscription_id = subscription.id;
                        user.max_monitors = maxMonitors;
                        await R.store(user);
                        log.info("stripe", `Updated user ${user.username} (ID: ${user.id}) limit to ${maxMonitors} monitors.`);
                    }
                    break;
                }
                case "customer.subscription.deleted": {
                    const subscription = event.data.object;
                    const stripeCustomerId = subscription.customer;

                    // Revert to free tier limits
                    const user = await R.findOne("user", " stripe_customer_id = ? ", [stripeCustomerId]);
                    if (user) {
                        user.stripe_subscription_id = null;
                        user.max_monitors = 5; // Revert to free
                        await R.store(user);
                        log.info("stripe", `Cancelled subscription for ${user.username}. Reset limit to 5 monitors.`);
                    }
                    break;
                }
            }

            res.json({ received: true });
        } catch (error) {
            log.error("stripe", `Webhook error: ${error.message}`);
            res.status(400).send(`Webhook Error: ${error.message}`);
        }
    });
}

module.exports = {
    initBilling,
};
