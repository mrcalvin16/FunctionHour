import { v } from "convex/values";
import { mutation, query } from "./_generated/server";

function requireServer(secret: string) {
  const expected = process.env.STRIPE_WEBHOOK_SHARED_SECRET;
  if (!expected || secret !== expected) throw new Error("Unauthorized.");
}
export const recordCta = mutation({
  args: { serverSecret: v.string(), cta: v.string(), path: v.string() },
  handler: async (ctx, args) => {
    requireServer(args.serverSecret);
    if (!["create_event", "get_tickets", "ticket_checkout", "merch_checkout", "sign_in", "sign_up", "browse_events"].includes(args.cta) || args.path.length > 160 || !args.path.startsWith("/")) throw new Error("Invalid activity.");
    await ctx.db.insert("ctaActivity", { cta: args.cta, path: args.path, createdAt: Date.now() });
  },
});
export const overview = query({
  args: { serverSecret: v.string(), days: v.number() },
  handler: async (ctx, args) => {
    requireServer(args.serverSecret);
    if (![1, 7, 30].includes(args.days)) throw new Error("Invalid date range.");
    const since = Date.now() - args.days * 86400000;
    const users = await ctx.db.query("users").order("desc").take(2001);
    const recent = users.filter((user) => user._creationTime >= since).slice(0, 2000);
    const clicks = await ctx.db.query("ctaActivity").withIndex("by_createdAt", (q) => q.gte("createdAt", since)).order("desc").take(2001);
    const counts: Record<string, number> = {};
    for (const click of clicks.slice(0, 2000)) counts[click.cta] = (counts[click.cta] ?? 0) + 1;
    return {
      registrations: recent.length, organizers: recent.filter((user) => user.isOrganizer).length,
      onboardingCompleted: recent.filter((user) => user.attendeeOnboardingComplete || user.onboardingComplete).length,
      usersLimited: users.length > 2000 && users[2000]._creationTime >= since, clicksLimited: clicks.length > 2000,
      users: recent.slice(0, 100).map((user) => ({ id: user._id, name: user.name || user.organizerName || "New member", email: user.email || "", registeredAt: user._creationTime, organizer: user.isOrganizer === true, onboarded: Boolean(user.attendeeOnboardingComplete || user.onboardingComplete) })),
      counts, recentClicks: clicks.slice(0, 30).map((click) => ({ id: click._id, cta: click.cta, path: click.path, createdAt: click.createdAt })),
    };
  },
});

export const recordVisit = mutation({
  args: { serverSecret: v.string(), sessionId: v.string(), path: v.string() },
  handler: async (ctx, args) => {
    requireServer(args.serverSecret);
    if (!/^[a-f0-9-]{36}$/.test(args.sessionId) || !/^\/[a-zA-Z0-9/_:-]*$/.test(args.path) || args.path.length > 160) throw new Error("Invalid visit");
    const now = Date.now();
    const existing = await ctx.db.query("visitorSessions").withIndex("by_sessionId", (q) => q.eq("sessionId", args.sessionId)).first();
    if (existing) {
      if (now - existing.lastSeenAt < 10000) return;
      await ctx.db.patch(existing._id, { lastSeenAt: now, pageViews: existing.pageViews + 1 });
    } else {
      await ctx.db.insert("visitorSessions", { sessionId: args.sessionId, firstSeenAt: now, lastSeenAt: now, pageViews: 1, firstPath: args.path });
    }
  },
});
function rankLabels(labels: string[]) {
  const counts = new Map<string, number>();
  for (const label of labels) counts.set(label, (counts.get(label) ?? 0) + 1);
  return Array.from(counts, ([label, count]) => ({ label, count })).sort((a,b) => b.count - a.count).slice(0, 8);
}

export const launchOverview = query({
  args: { serverSecret: v.string(), days: v.number() },
  handler: async (ctx, args) => {
    requireServer(args.serverSecret);
    if (![0, 1, 7, 30, 90].includes(args.days)) throw new Error("Invalid period");
    const now = Date.now(), since = args.days ? now - args.days * 86400000 : 0;
    const visitRows = await ctx.db.query("visitorSessions").withIndex("by_firstSeenAt", q => q.gte("firstSeenAt", since)).order("desc").take(5001);
    const visits = visitRows.slice(0, 5000);
    const recentUsers = await ctx.db.query("users").withIndex("by_creation_time", q => q.gte("_creationTime", since)).order("desc").take(2001);
    const registrations = recentUsers.slice(0, 2000).filter(u => u._creationTime >= since);
    const caseRows = await ctx.db.query("supportRequests").withIndex("by_createdAt", q => q.gte("createdAt", since)).order("desc").take(1001);
    const cases = caseRows.slice(0, 1000);
    const negative = cases.filter(item => ["refund", "payment", "report_event", "ticket_help"].includes(item.category) || item.priority === "urgent" || (item.category === "other" && item.message.startsWith("[Product Feedback] [negative]")));
    const daily = new Map<string, { date: string; visits: number; signups: number; orders: number; tickets: number; gross: number; events: number }>();
    function bucket(time: number) {
      const date = new Date(time).toISOString().slice(0, args.days ? 10 : 7);
      const row = daily.get(date) ?? { date, visits: 0, signups: 0, orders: 0, tickets: 0, gross: 0, events: 0 };
      daily.set(date, row);
      return row;
    }
    if (args.days) for (let t = since; t <= now; t += 86400000) bucket(t);
    for (const visit of visits) bucket(visit.firstSeenAt).visits++;
    for (const user of registrations) bucket(user._creationTime).signups++;
    const clickRows = await ctx.db.query("ctaActivity").withIndex("by_createdAt", q => q.gte("createdAt", since)).order("desc").take(2001);
    const ctas = clickRows.slice(0, 2000);
    const eventRecords = await ctx.db.query("events").order("desc").take(2001);
    const real = eventRecords.slice(0, 2000).filter(e => !e.isDemo && !e.demoHidden);
    const recentEvents = real.filter(e => (e.createdAt ?? e._creationTime) >= since);
    for (const event of recentEvents) bucket(event.createdAt ?? event._creationTime).events++;
    const names = new Map(real.map(e => [e._id, e.name] as const));
    const orders = await ctx.db.query("ticketOrders").order("desc").take(3001);
    const eligible = orders.slice(0, 3000).filter(o => o.paidAt >= since && names.has(o.eventId) && o.grossAmount > 0);
    const sales = eligible.filter(o => o.currency.toLowerCase() === "usd");
    const sellers = new Map<string, { name: string; tickets: number; gross: number }>();
    let gross = 0, tickets = 0, fees = 0, refunds = 0;
    for (const order of sales) {
      const row = bucket(order.paidAt);
      row.orders++;
      row.tickets += order.quantity;
      row.gross += order.grossAmount;
      gross += order.grossAmount;
      tickets += order.quantity;
      fees += order.platformFeeAmount ?? 0;
      refunds += order.refundedAmount;
      const item = sellers.get(order.eventId) ?? { name: names.get(order.eventId) ?? "Event", tickets: 0, gross: 0 };
      item.gross += order.grossAmount;
      item.tickets += order.quantity;
      sellers.set(order.eventId, item);
    }
    const paidOrders = sales.filter(o => o.status === "paid");
    const countCta = (key: string) => ctas.filter(click => click.cta === key).length;
    const feedback = cases.filter(item => item.category === "other" && item.message.startsWith("[Product Feedback]"));
    const owners = new Set(real.map(event => event.userId));
    const members = registrations.map(user => {
      const organizer = user.isOrganizer === true || user.role === "organizer" ||
        Boolean(user.clerkId && owners.has(user.clerkId)) || Boolean(user.userId && owners.has(user.userId));
      return {
        id: user._id, name: user.name?.trim() || user.organizerName?.trim() || "Name unavailable",
        email: user.email?.trim() || "", registeredAt: user._creationTime, organizer,
      };
    });
    const organizerIds = new Set(recentEvents.map(event => event.userId));
    const funnel = {
      browseClicks: countCta("browse_events"),
      signupClicks: countCta("sign_up"),
      createEventClicks: countCta("create_event"),
      ticketClicks: countCta("get_tickets") + countCta("ticket_checkout"),
      checkoutOrders: paidOrders.length,
      createdEvents: recentEvents.length,
      publishedEvents: recentEvents.length, // Legacy field; this is a creation count, not verified publication.
      publishingOrganizers: organizerIds.size,
    };
    return {
      asOf: now,
      commerce: { gross, tickets, fees, refunds, orders: sales.length,
        disputes: sales.filter(o => o.disputeStatus === "open").length,
        missingFees: sales.filter(o => o.platformFeeAmount === undefined).length,
        top: [...sellers.values()].sort((a,b) => b.gross - a.gross).slice(0, 8) },
      audience: {
        onboarded: registrations.filter(u => u.attendeeOnboardingComplete || u.onboardingComplete).length,
        verified: registrations.filter(u => u.isVerifiedOrganizer).length,
        connected: registrations.filter(u => u.stripeConnectAccountId).length,
        signIns: countCta("sign_in"), merchClicks: countCta("merch_checkout"),
        landing: rankLabels(visits.map(v => {
          const section = v.firstPath.split("/")[1];
          return !section ? "Home" : ["events", "host", "map", "sign-in", "sign-up", "preview-event", "organizer", "tickets"].includes(section) ? "/" + section : "Other";
        })),
      },
      recentCreatedEvents: recentEvents.slice(0, 20).map(event => ({
        id: event._id, name: event.name, city: event.city || "", state: event.state || "",
        createdAt: event.createdAt ?? event._creationTime,
      })),
      eventsByCity: Object.entries(recentEvents.reduce<Record<string, number>>((counts, event) => {
        const city = [event.city, event.state].filter(Boolean).join(", ") || "Unspecified";
        counts[city] = (counts[city] ?? 0) + 1;
        return counts;
      }, {})).sort((a, b) => b[1] - a[1]).slice(0, 10).map(([city, count]) => ({ city, count })),
      funnel, productFeedback: feedback.slice(0, 15).map(item => ({ id: item._id, message: item.message.slice(0, 300), status: item.status, createdAt: item.createdAt })),
      sessionEstimate: Math.min(visits.length, 5000), pageViews: visits.slice(0, 5000).reduce((n, v) => n + v.pageViews, 0),
      activeSessions30m: visits.filter(v => v.lastSeenAt >= now - 1800000).length,
      members, registrations: members.length, organizers: members.filter(u => u.organizer).length,
      supportRequests: cases.length, negativeSignals: negative.length,
      unresolvedNegative: negative.filter(item => item.status !== "resolved").length,
      urgent: cases.filter(item => item.priority === "urgent" && item.status !== "resolved").length,
      recentNegative: negative.slice(0, 12).map(item => ({
        id: item._id, category: item.category, message: item.message.slice(0, 220),
        status: item.status, priority: item.priority || "standard", createdAt: item.createdAt,
      })),
      daily: [...daily.values()].sort((a,b) => a.date.localeCompare(b.date)),
      limited: visitRows.length > 5000 || recentUsers.length > 2000 || caseRows.length > 1000 || clickRows.length > 2000 || eventRecords.length > 2000 || orders.length > 3000,
    };
  },
});

export const watchEngagement = query({
  args: { serverSecret: v.string(), days: v.number() },
  handler: async (ctx, args) => {
    requireServer(args.serverSecret);
    if (![0, 1, 7, 30, 90].includes(args.days)) throw new Error("Invalid period");
    const since = args.days ? Date.now() - args.days * 86400000 : 0;
    const events = await ctx.db.query("events").order("desc").take(2001);
    const names = new Map(events.slice(0, 2000).filter(e => !e.isDemo && !e.demoHidden).map(e => [e._id, e.name] as const));
    const views = await ctx.db.query("eventViews").withIndex("by_createdAt", q => q.gte("createdAt", since)).order("desc").take(6001);
    const realViews = views.slice(0, 6000).filter(v => names.has(v.eventId));
    const scans = await ctx.db.query("checkInActivity").order("desc").take(4001);
    const merch = await ctx.db.query("merchOrders").order("desc").take(2501);
    const paid = merch.slice(0, 2500).filter(o => (o.paidAt ?? o.createdAt ?? o._creationTime) >= since &&
      (!o.eventId || names.has(o.eventId)) && o.currency?.toLowerCase() === "usd" &&
      ["paid", "partially_refunded", "refunded"].includes(o.status ?? ""));
    return {
      views: realViews.length,
      sources: rankLabels(realViews.map(v => v.source || "Unknown")),
      popular: rankLabels(realViews.map(v => names.get(v.eventId) || "Untitled")),
      checkIns: scans.slice(0, 4000).filter(s => s.checkedInAt >= since && names.has(s.eventId)).reduce((sum,s) => sum + (s.quantity ?? 1), 0),
      merchOrders: paid.length, units: paid.reduce((sum,o) => sum + o.quantity, 0),
      gross: paid.reduce((sum,o) => sum + o.total, 0),
      refunds: paid.reduce((sum,o) => sum + (o.refundedAmount ?? 0), 0),
      limited: events.length > 2000 || views.length > 6000 || scans.length > 4000 || merch.length > 2500,
    };
  },
});
