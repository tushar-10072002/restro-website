import { z } from 'zod';
import prisma, { isPrismaConnected } from '../prisma/client.js';
import { inMemoryMenuItems } from './adminController.js';

export const chatRequestSchema = z.object({
  message: z.string().trim().min(1, 'Please enter a message').max(600, 'Message is too long'),
  history: z
    .array(
      z.object({
        role: z.enum(['user', 'assistant']),
        content: z.string().max(1500),
      })
    )
    .max(12)
    .optional()
    .default([]),
});

async function getCurrentMenuItems() {
  if (prisma && isPrismaConnected) {
    try {
      const items = await prisma.menuItem.findMany({
        where: { available: true },
        orderBy: { category: 'asc' },
      });
      if (items.length > 0) return items;
    } catch (err) {
      console.warn('[AI Menu Context] Prisma notice:', err.message);
    }
  }
  return inMemoryMenuItems.filter((item) => item.available !== false);
}

function buildSystemPrompt(menuItems) {
  const menuLines = menuItems
    .map((item) => {
      const tags = [
        item.isVeg ? 'Vegetarian' : null,
        item.isSpicy ? 'Spicy' : null,
        item.isGlutenFree ? 'Gluten-Free' : null,
        item.isSignature ? 'Chef Signature' : null,
      ]
        .filter(Boolean)
        .join(', ');
      return `- ${item.title} ($${Number(item.price).toFixed(2)}, ${item.category}${tags ? ` | ${tags}` : ''}): ${item.description || 'Prepared fresh to order.'}`;
    })
    .join('\n');

  return `You are Restro's warm, knowledgeable AI Dining Concierge at Bistro Royale, 452 Bistro Royale Blvd, New York, NY 10012.
Your job:
1. Answer questions about Restro's menu, ingredients, dietary options (Vegetarian, Spicy, Gluten-Free), prices, and opening hours.
2. Recommend dishes tailored to the guest's preferences (e.g., vegetarian, spicy, budget-friendly, seafood, steak, desserts, drinks).
3. Guide guests to reserve a table using the "Book a Table" button whenever they express interest in dining, visiting, or reserving.

Restaurant Hours:
- Monday: 10 AM - 09 PM
- Tuesday: 11 AM - 10 PM
- Wednesday: 10 AM - 09 PM
- Thursday: 10 AM - 10 PM
- Friday: CLOSED
- Saturday: 11 AM - 10 PM
- Sunday: 12 PM - 09 PM

Live Menu Catalog:
${menuLines}

Guidelines:
- Only recommend dishes from the Live Menu Catalog above with their exact prices.
- Keep responses concise, friendly, and appetizing (2–4 sentences or short bullet points).
- Never invent dishes or claim unavailable discounts.`;
}

function detectBookingIntent(text) {
  return /\b(book|reserve|reservation|table|seating|tonight|tomorrow|dinner|lunch|visit)\b/i.test(
    text
  );
}

/**
 * Local menu-aware concierge fallback when ANTHROPIC_API_KEY is not configured
 */
function buildLocalConciergeReply(message, menuItems) {
  const q = message.toLowerCase();
  const suggestBooking = detectBookingIntent(message);

  if (/\b(hour|open|close|friday|timing|when)\b/i.test(q)) {
    return {
      reply:
        'Restro is open Mon–Thu (10/11 AM – 9/10 PM), Sat (11 AM – 10 PM), and Sun (12 PM – 9 PM). Please note we are closed on Fridays. Would you like me to help you book a table?',
      suggestBooking: true,
    };
  }

  // Budget filter e.g. "under $20", "budget", "cheap"
  const budgetMatch = q.match(/(?:under|below|less than|max)\s*\$?(\d+)/);
  if (budgetMatch || /\b(budget|cheap|affordable|inexpensive)\b/i.test(q)) {
    const cap = budgetMatch ? parseFloat(budgetMatch[1]) : 20;
    const matches = menuItems
      .filter((d) => Number(d.price) <= cap)
      .sort((a, b) => Number(a.price) - Number(b.price));

    if (matches.length > 0) {
      const list = matches
        .slice(0, 4)
        .map((d) => `• ${d.title} ($${Number(d.price).toFixed(0)}) — ${d.category}`)
        .join('\n');
      return {
        reply: `Here are great options at or under $${cap}:\n${list}\n\nLet me know if you'd like to reserve a table!`,
        suggestBooking,
      };
    }
    return {
      reply: `Our dishes start at $${Math.min(...menuItems.map((d) => Number(d.price))).toFixed(0)}, like the Spiced Blood Orange Spritz ($9) or Classic Tiramisu ($12).`,
      suggestBooking,
    };
  }

  // Dietary & category matching
  let filtered = [...menuItems];
  const criteria = [];

  if (/\b(veg|vegetarian|meatless|plant)\b/i.test(q)) {
    filtered = filtered.filter((d) => d.isVeg);
    criteria.push('vegetarian');
  }
  if (/\b(spicy|hot|chili|kick)\b/i.test(q)) {
    filtered = filtered.filter((d) => d.isSpicy);
    criteria.push('spicy');
  }
  if (/\b(gluten|gf|celiac)\b/i.test(q)) {
    filtered = filtered.filter((d) => d.isGlutenFree);
    criteria.push('gluten-free');
  }
  if (/\b(dessert|sweet|cake|tiramisu|chocolate)\b/i.test(q)) {
    filtered = filtered.filter((d) => d.category.toLowerCase() === 'desserts');
    criteria.push('dessert');
  } else if (/\b(drink|beverage|cocktail|mocktail|espresso|spritz)\b/i.test(q)) {
    filtered = filtered.filter((d) => d.category.toLowerCase() === 'drinks');
    criteria.push('drink');
  } else if (/\b(starter|salad|appetizer)\b/i.test(q)) {
    filtered = filtered.filter((d) => d.category.toLowerCase() === 'starters');
    criteria.push('starter');
  } else if (/\b(main|entree|pasta|steak|salmon|risotto)\b/i.test(q)) {
    filtered = filtered.filter((d) => d.category.toLowerCase() === 'mains');
    criteria.push('main course');
  }

  if (criteria.length > 0) {
    if (filtered.length > 0) {
      const list = filtered
        .slice(0, 4)
        .map((d) => `• ${d.title} ($${Number(d.price).toFixed(0)}) — ${d.description || d.category}`)
        .join('\n');
      return {
        reply: `Great choice! Here are our top ${criteria.join(' & ')} picks:\n${list}`,
        suggestBooking,
      };
    }
    return {
      reply: `We don't currently have a dish matching all of (${criteria.join(', ')}), though we're happy to check custom accommodations with our chef! Would you like to see our vegetarian or gluten-free favorites instead?`,
      suggestBooking,
    };
  }

  if (suggestBooking) {
    return {
      reply:
        'You can reserve your table in seconds! Just click "Book a Table" below to pick your date, preferred time slot (lunch or dinner, Mon–Sun except Fridays), and party size.',
      suggestBooking: true,
    };
  }

  const signature = menuItems.filter((d) => d.isSignature).slice(0, 3);
  const sigText = signature.map((d) => `${d.title} ($${Number(d.price).toFixed(0)})`).join(', ');
  return {
    reply: `Welcome to Restro! Our chef's top signatures today include ${sigText}. Ask me for vegetarian, spicy, gluten-free, or budget-friendly recommendations, or click below to book a table!`,
    suggestBooking: false,
  };
}

/**
 * POST /api/ai/chat
 * Server-side Claude AI concierge (API key never leaves server)
 */
export async function chatWithConcierge(req, res, next) {
  try {
    const { message, history } = req.body;
    const menuItems = await getCurrentMenuItems();
    const apiKey = process.env.ANTHROPIC_API_KEY?.trim();

    if (!apiKey) {
      const localResult = buildLocalConciergeReply(message, menuItems);
      return res.json({
        success: true,
        provider: 'concierge-local',
        reply: localResult.reply,
        suggestBooking: localResult.suggestBooking,
      });
    }

    const model = process.env.ANTHROPIC_MODEL || 'claude-3-5-haiku-latest';
    const systemPrompt = buildSystemPrompt(menuItems);

    const messages = [
      ...history.map((m) => ({ role: m.role, content: m.content })),
      { role: 'user', content: message },
    ];

    try {
      const response = await fetch('https://api.anthropic.com/v1/messages', {
        method: 'POST',
        headers: {
          'Content-Type': 'application/json',
          'x-api-key': apiKey,
          'anthropic-version': '2023-06-01',
        },
        body: JSON.stringify({
          model,
          max_tokens: 400,
          system: systemPrompt,
          messages,
        }),
      });

      if (!response.ok) {
        const errBody = await response.text();
        console.warn('[Claude API Fallback]', response.status, errBody);
        const fallback = buildLocalConciergeReply(message, menuItems);
        return res.json({
          success: true,
          provider: 'concierge-fallback',
          reply: fallback.reply,
          suggestBooking: fallback.suggestBooking,
        });
      }

      const data = await response.json();
      const replyText =
        data.content?.find((block) => block.type === 'text')?.text ||
        'I would be delighted to help you explore our menu or reserve a table!';

      return res.json({
        success: true,
        provider: 'claude',
        reply: replyText,
        suggestBooking: detectBookingIntent(message) || detectBookingIntent(replyText),
      });
    } catch (apiErr) {
      console.warn('[Claude Network Fallback]', apiErr.message);
      const fallback = buildLocalConciergeReply(message, menuItems);
      return res.json({
        success: true,
        provider: 'concierge-fallback',
        reply: fallback.reply,
        suggestBooking: fallback.suggestBooking,
      });
    }
  } catch (err) {
    next(err);
  }
}
