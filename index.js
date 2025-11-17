import React, { useState, useEffect } from 'react';

// Social Boost Hub — Single-file React starter (Production: split into components/files)
// - Branded UI
// - Reseller integration to provider API (configured via admin)
// - Admin markup (profit) settings
// - Demo cart + checkout (frontend only). Replace demo checkout with your backend integration.

// IMPORTANT: This file is a UI starter. Backend examples (Node.js/Express) and detailed setup
// are included at the bottom of this document (in the same file) as code blocks and README notes.

export default function SocialBoostHubPanel() {
  // Example services (in production, services come from your DB)
  const [services, setServices] = useState([
    {
      id: 1,
      title: 'Instagram Followers',
      desc: 'High-quality followers, steady delivery',
      provider_service_id: 101,
      base_price: 4.5,
      unit: '100 followers',
    },
    {
      id: 2,
      title: 'YouTube Views',
      desc: 'Real views with good retention',
      provider_service_id: 202,
      base_price: 6.0,
      unit: '1,000 views',
    },
    {
      id: 3,
      title: 'Twitter Retweets',
      desc: 'Organic-like retweets',
      provider_service_id: 303,
      base_price: 3.0,
      unit: '50 retweets',
    },
  ]);

  // Cart state
  const [cart, setCart] = useState([]);
  const [showOrder, setShowOrder] = useState(false);

  // Admin-configurable markup (percent). In production this should come from your backend config.
  const [markupPercent, setMarkupPercent] = useState(() => {
    // read from localStorage for demo convenience
    const s = localStorage.getItem('sbh_markup');
    return s ? Number(s) : 30; // default 30% markup
  });

  useEffect(() => {
    localStorage.setItem('sbh_markup', String(markupPercent));
  }, [markupPercent]);

  function addToCart(service, qty = 1) {
    setCart((prev) => {
      const found = prev.find((p) => p.id === service.id);
      if (found)
        return prev.map((p) =>
          p.id === service.id ? { ...p, qty: p.qty + qty } : p
        );
      return [...prev, { ...service, qty }];
    });
  }

  function removeFromCart(id) {
    setCart((prev) => prev.filter((p) => p.id !== id));
  }

  function computePrice(service) {
    // price = base_price * (1 + markupPercent/100)
    const price = service.base_price * (1 + markupPercent / 100);
    return Number(price.toFixed(2));
  }

  function cartTotal() {
    return cart.reduce((s, c) => s + computePrice(c) * c.qty, 0).toFixed(2);
  }

  async function placeOrderDemo() {
    // In production: call your backend /api/order endpoint which will:
    // 1) deduct user balance
    // 2) create order in DB
    // 3) forward to provider using provider API (with your provider API key)
    // 4) return order status
    alert(
      'Demo: Frontend would call your backend API to create the order and forward to provider.'
    );
    setCart([]);
    setShowOrder(false);
  }

  return (
    <div className="min-h-screen bg-gradient-to-b from-indigo-50 to-white text-gray-800">
      <Header brand="Social Boost Hub" cartCount={cart.length} />

      <main className="container mx-auto p-6">
        <Hero />

        <div className="mt-8 grid lg:grid-cols-3 gap-6">
          <div className="lg:col-span-2">
            <section
              className="grid sm:grid-cols-2 gap-4"
              aria-label="services"
            >
              {services.map((s) => (
                <div
                  key={s.id}
                  className="bg-white rounded-2xl p-4 shadow hover:shadow-lg transition"
                >
                  <div className="flex items-start justify-between">
                    <div>
                      <h3 className="font-semibold text-lg">{s.title}</h3>
                      <p className="text-sm text-gray-500 mt-1">{s.desc}</p>
                    </div>
                    <div className="text-right">
                      <div className="text-xl font-bold">
                        ${computePrice(s)}
                      </div>
                      <div className="text-xs text-gray-400">{s.unit}</div>
                    </div>
                  </div>

                  <div className="mt-4 flex gap-2">
                    <button
                      onClick={() => addToCart(s, 1)}
                      className="px-3 py-2 rounded-lg border text-sm"
                    >
                      Add
                    </button>
                    <button
                      onClick={() => {
                        addToCart(s, 1);
                        setShowOrder(true);
                      }}
                      className="px-3 py-2 rounded-lg bg-indigo-600 text-white text-sm"
                    >
                      Buy
                    </button>
                  </div>
                </div>
              ))}
            </section>

            <HowItWorks />
          </div>

          <aside>
            <div className="sticky top-6 space-y-4">
              <Cart
                cart={cart}
                computePrice={computePrice}
                onRemove={removeFromCart}
                total={cartTotal()}
                onCheckout={() => setShowOrder(true)}
              />

              <AdminCard
                markupPercent={markupPercent}
                setMarkupPercent={setMarkupPercent}
              />

              <div className="bg-white p-4 rounded-lg shadow text-sm text-gray-600">
                <div className="font-semibold">Provider Connection</div>
                <p className="mt-2">
                  Connect your reseller panel to any provider that exposes a
                  standard SMM API. The provider settings (API URL & key) are
                  configured on the backend.
                </p>
              </div>
            </div>
          </aside>
        </div>
      </main>

      {showOrder && (
        <OrderModal
          cart={cart}
          onClose={() => setShowOrder(false)}
          onPlaceOrder={placeOrderDemo}
          computePrice={computePrice}
          total={cartTotal()}
        />
      )}

      <footer className="mt-12 py-6 text-center text-sm text-gray-500">
        © {new Date().getFullYear()} Social Boost Hub — Built with care
      </footer>
    </div>
  );
}

function Header({ brand, cartCount }) {
  return (
    <header className="bg-white/60 backdrop-blur-md border-b">
      <div className="container mx-auto px-6 py-4 flex items-center justify-between">
        <div className="flex items-center gap-4">
          <div className="rounded-full bg-indigo-600 w-10 h-10 flex items-center justify-center text-white font-bold">
            SB
          </div>
          <div className="text-lg font-bold">{brand}</div>
          <div className="text-xs text-gray-400">
            — Social services reseller panel
          </div>
        </div>
        <div className="flex items-center gap-3">
          <a className="text-sm px-3 py-2 rounded-lg border" href="#">
            Login
          </a>
          <div className="px-3 py-2 rounded-lg bg-indigo-600 text-white">
            Sign Up
          </div>
          <div className="text-sm">
            Cart: <strong>{cartCount}</strong>
          </div>
        </div>
      </div>
    </header>
  );
}

function Hero() {
  return (
    <section className="bg-white rounded-2xl p-6 shadow flex items-center justify-between gap-6">
      <div>
        <h1 className="text-2xl md:text-3xl font-extrabold">
          Social Boost Hub
        </h1>
        <p className="mt-2 text-gray-600">
          Reliable SMM reseller panel with automated order forwarding,
          customizable profit markup, and an easy admin interface.
        </p>
      </div>
      <div className="w-48 text-right">
        <div className="text-xs text-gray-500">Start selling today</div>
        <div className="mt-2 bg-indigo-50 rounded p-3">Branding preview</div>
      </div>
    </section>
  );
}

function HowItWorks() {
  return (
    <div className="mt-6 bg-white p-4 rounded-lg shadow">
      <h4 className="font-semibold">How it works</h4>
      <ol className="mt-3 list-decimal list-inside text-sm text-gray-600 space-y-2">
        <li>Add services (manually or sync with provider APIs).</li>
        <li>User places order — frontend calls your backend order endpoint.</li>
        <li>
          Backend forwards order to provider API and stores provider order id.
        </li>
        <li>Worker syncs statuses and updates user orders automatically.</li>
      </ol>
    </div>
  );
}

function Cart({ cart, computePrice, onRemove, total, onCheckout }) {
  return (
    <div className="bg-white p-4 rounded-lg shadow">
      <h4 className="font-semibold">Cart</h4>
      {cart.length === 0 ? (
        <p className="text-sm text-gray-500 mt-3">Your cart is empty.</p>
      ) : (
        <div className="mt-3 space-y-2">
          {cart.map((c) => (
            <div
              key={c.id}
              className="flex items-center justify-between text-sm"
            >
              <div>
                <div className="font-medium">
                  {c.title}{' '}
                  <span className="text-xs text-gray-500">x{c.qty}</span>
                </div>
                <div className="text-xs text-gray-500">{c.unit}</div>
              </div>
              <div className="flex items-center gap-2">
                <div>${(computePrice(c) * c.qty).toFixed(2)}</div>
                <button
                  onClick={() => onRemove(c.id)}
                  className="text-xs text-red-500"
                >
                  Remove
                </button>
              </div>
            </div>
          ))}

          <div className="border-t pt-3 flex items-center justify-between">
            <div className="font-semibold">Total</div>
            <div className="font-bold">${total}</div>
          </div>

          <button
            onClick={onCheckout}
            className="w-full mt-3 px-3 py-2 rounded bg-green-600 text-white"
          >
            Proceed to Checkout
          </button>
        </div>
      )}
    </div>
  );
}

function AdminCard({ markupPercent, setMarkupPercent }) {
  return (
    <div className="bg-white p-4 rounded-lg shadow">
      <div className="flex items-center justify-between">
        <div>
          <div className="text-sm text-gray-500">Admin — Profit Markup</div>
          <div className="font-semibold">Set Markup</div>
        </div>
      </div>

      <div className="mt-3">
        <label className="text-xs text-gray-500">Markup percentage (%)</label>
        <input
          type="number"
          value={markupPercent}
          onChange={(e) => setMarkupPercent(Number(e.target.value))}
          className="w-full mt-2 p-2 border rounded"
        />
        <div className="text-xs text-gray-400 mt-2">
          This adds a markup on top of the provider base price to form your
          public price.
        </div>
      </div>
    </div>
  );
}

function OrderModal({ cart, onClose, onPlaceOrder, computePrice, total }) {
  return (
    <div className="fixed inset-0 bg-black/40 flex items-center justify-center p-4 z-50">
      <div className="bg-white rounded-lg max-w-lg w-full p-6">
        <div className="flex items-center justify-between">
          <h3 className="font-semibold">Confirm Order</h3>
          <button onClick={onClose} className="text-gray-500">
            Close
          </button>
        </div>

        <div className="mt-4">
          {cart.map((c) => (
            <div
              key={c.id}
              className="flex items-center justify-between text-sm py-2"
            >
              <div>
                {c.title} x{c.qty}
              </div>
              <div>${(computePrice(c) * c.qty).toFixed(2)}</div>
            </div>
          ))}

          <div className="border-t pt-3 flex items-center justify-between font-bold">
            Total: <div>${total}</div>
          </div>

          <div className="mt-4 flex gap-2">
            <button
              onClick={onPlaceOrder}
              className="px-4 py-2 bg-indigo-600 text-white rounded"
            >
              Place Order
            </button>
            <button onClick={onClose} className="px-4 py-2 border rounded">
              Cancel
            </button>
          </div>
        </div>
      </div>
    </div>
  );
}

// -----------------------------
// Backend example (Node.js + Express)
// Save this as server/index.js (example)
// -----------------------------

/*

// server/index.js

const express = require('express');
const fetch = require('node-fetch'); // or axios
const bodyParser = require('body-parser');
const app = express();
app.use(bodyParser.json());

// ENV variables
// PROVIDER_API_URL=https://provider.example/api
// PROVIDER_API_KEY=your_provider_api_key
// MARKUP_PERCENT=30

const PROVIDER_API_URL = process.env.PROVIDER_API_URL;
const PROVIDER_API_KEY = process.env.PROVIDER_API_KEY;
const MARKUP_PERCENT = Number(process.env.MARKUP_PERCENT || '30');

// Utility: compute public price from provider base price
function applyMarkup(basePrice) {
  return +(basePrice * (1 + MARKUP_PERCENT / 100)).toFixed(2);
}

// Example endpoint: client requests to create an order
app.post('/api/order', async (req, res) => {
  // expected body: { serviceId, providerServiceId, quantity, link, userId }
  const { providerServiceId, quantity, link } = req.body;

  // 1) In production: validate user, check balance, deduct funds, create local order in DB

  // 2) Forward to provider
  try {
    const payload = {
      key: PROVIDER_API_KEY,
      action: 'add',
      service: providerServiceId,
      quantity,
      link
    };

    const r = await fetch(PROVIDER_API_URL, {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify(payload)
    });
    const data = await r.json();

    // provider response example: { order: 12345 }
    const providerOrderId = data.order || null;

    // 3) Save providerOrderId to your DB with status 'processing'

    return res.json({ ok: true, providerOrderId });
  } catch (err) {
    console.error('Provider order error', err);
    // In production: refund user if you already deducted balance
    return res.status(500).json({ ok: false, error: 'Provider request failed' });
  }
});

// Endpoint to let admin set markup (secure this route)
app.post('/api/admin/markup', (req, res) => {
  // validate admin auth
  // update MARKUP_PERCENT in your DB / config (do NOT rely solely on env var in production)
  res.json({ ok: true });
});

app.listen(4000, () => console.log('Server running on 4000'));

*/

// -----------------------------
// Webhook / Order status worker (example)
// - Run worker periodically or use provider webhooks to update order status
// -----------------------------

/*

// server/worker.js (simplified)

const fetch = require('node-fetch');
const PROVIDER_API_URL = process.env.PROVIDER_API_URL;
const PROVIDER_API_KEY = process.env.PROVIDER_API_KEY;

async function checkStatus(providerOrderId) {
  const payload = { key: PROVIDER_API_KEY, action: 'status', order: providerOrderId };
  const r = await fetch(PROVIDER_API_URL, { method: 'POST', headers: { 'Content-Type': 'application/json' }, body: JSON.stringify(payload) });
  const data = await r.json();
  // parse provider response and update your DB order status
}

*/

// -----------------------------
// README & Deployment Notes (copy into project README.md)
// -----------------------------

/*

# Social Boost Hub — Starter (React + Node.js)

This repo contains:
- Frontend: React + Tailwind single-file starter (split into components for production)
- Backend (example): Node.js + Express (server/index.js) — handles forwarding orders to provider
- Worker example for polling provider status or use provider webhooks

## Key configuration
- PROVIDER_API_URL: Provider API endpoint (e.g. https://provider.example/api)
- PROVIDER_API_KEY: API key given by provider
- MARKUP_PERCENT: Your profit markup (admin can set and store in DB)

## Order flow
1. User places order on frontend -> POST /api/order
2. Backend validates, deducts balance, creates local order
3. Backend forwards to provider API using PROVIDER_API_KEY
4. Save provider order id and status
5. Worker / webhook updates order status

## How to set your profit
- You control profit by setting `MARKUP_PERCENT` in admin panel (recommended to store this in DB)
- Public price = provider_base_price * (1 + MARKUP_PERCENT/100)
- Example: provider base = $5, markup = 30% → public price = $6.50

## Secure tips
- Store provider API keys securely (env vars or a secrets manager)
- Secure admin endpoints with strong auth (JWT + 2FA recommended)
- Implement webhooks to avoid heavy polling
- Log all provider responses for audit and refunds

## Deployment
- Frontend: Vercel / Netlify
- Backend: Render / Railway / DigitalOcean App Platform
- DB: Managed Postgres (Supabase / Neon) or Managed MySQL

*/
