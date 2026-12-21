# Unit economics

All numbers are **assumptions** for a fictional company, chosen to be conservative and easy to challenge.

## What a converted customer is worth

- Typical converting customer: **$5,000/month LLM spend** on Meterline committed capacity ($60,000/year revenue). Meterline's 20% discount is on list price, so this is what they pay Meterline after the discount.
- Meterline gross margin: **10% of that spend** (it buys wholesale commitments below the price it charges). Gross profit = $6,000/year per customer.
- Average retention **18 months**, so **LTV = $9,000 gross profit** (revenue over the life: $90,000).

## Customer acquisition cost by channel

Cash CAC is near zero (no paid budget), so I count time at $30/hour.

| Channel | Cost to run | Expected paying customers | CAC |
|---|---|---|---|
| Direct outreach to interviewees and DMs | ~25 h = $750 | 1 | $750 |
| Show HN and community replies | ~20 h = $600 | 1-2 | $300-600 |
| Write-up / content | ~15 h = $450 | 1 | $450 |
| Meterline data benchmark (annual) | ~60 h = $1,800 | 3-4 | $450-600 |

All channels sit around **$300-750**, against an LTV of $9,000, a ratio above 10x. Time is the real constraint, not cash.

## Conversion rates needed (report to paying customer)

Funnel I need, with my assumed rates:

1. Visit to completed report: **40%** (the form is short and results are instant)
2. Report to saved email: **15%**
3. Saved email to "qualified" (savings over $1,000/month and a business email): **10%**
4. Qualified to call booked: **25%**
5. Call to paying customer: **20%**

That gives **0.15 x 0.10 x 0.25 x 0.20 = 0.075%** of reports becoming a customer, so about **1 customer per 1,330 reports** (and one per ~3,300 visits).

Profitability check: if each customer costs ~$450 in acquisition time and yields $6,000 a year of gross profit, the tool pays back on the first customer even at half these rates. The model only breaks if call-to-customer falls below roughly 2% or qualified share below 1%.

## What would have to be true for $1M ARR in 18 months

$1M ARR / $60,000 per customer = **~17 paying customers**.

- Calls needed at 20% close: 17 / 0.20 = **85 calls**
- Qualified leads at 25% booking: 85 / 0.25 = **340**
- Saved emails at 10% qualified: 340 / 0.10 = **3,400**
- Reports at 15% capture: 3,400 / 0.15 = **~22,700**
- Visits at 40% completion: 22,700 / 0.40 = **~57,000**, about **3,200 a month** for 18 months

Realistic only if one or two channels compound: the share loop (each qualified report link brings others), a Show HN or Product Hunt spike (5-10k visits once), and the Meterline benchmark report as a recurring asset. The weakest assumption is the **$5,000/month average**; if customers average $2,000, I need ~42 customers and about 2.5x the traffic. That is the number to learn first from real calls.
