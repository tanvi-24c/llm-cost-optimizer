# Go-to-market

## Exact target user

A **founding engineer or CTO at a seed to Series A startup (5-30 engineers)** that ships an LLM feature to customers and pays an OpenAI, Anthropic or Google bill of roughly **$2,000-$20,000 a month**. They picked one frontier model at launch, nobody owns the bill, and the model they chose is now a line item their CEO or finance lead asks about. Secondary user: an engineering manager at a Series B company with several LLM features and no cost owner.

## The moment they need it

The invoice email arrives and the number is 2-3x last month's, or finance asks "why is AI our third biggest cost?". They search things like "reduce OpenAI API costs", "prompt caching savings", "Claude vs GPT cost per request", "is Haiku good enough for classification". They want a number and a reason within ten minutes, not a consulting call.

## Where they spend time

- Hacker News (Show HN, "Ask HN: how do you control LLM costs?")
- Reddit: r/OpenAI, r/ClaudeAI, r/LocalLLaMA, r/startups, r/ExperiencedDevs
- X/Twitter: lists of AI engineers and indie founders who post their API bills
- Discords and Slacks: Latent Space, MLOps Community, LangChain, Indie Hackers
- Newsletters (to verify current submission rules): TLDR AI, Ben's Bites, Latent Space
- Product Hunt and dev.to for launch-week reach

## First 100 users in 30 days, no paid budget

1. **Week 1: the people I already talked to.** Ask each customer-interview contact to run their real workload and share the report link with one teammate. Target 15-20 reports. *(Replace with what interviewees actually said and did.)*
2. **Week 1-2: answer live questions.** Find 20 existing threads (Reddit, HN, X) titled around reducing OpenAI or Claude bills. Reply with a specific, honest breakdown and the tool as the worked example, only where self-links are allowed. Target 25 users.
3. **Week 2: Show HN** with a concrete hook ("I priced 18 models across 6 providers so you do not have to"), the pricing sources and the tier caveats in the post. Honesty about limits is the hook for this audience. Target 30-40 users on a normal day.
4. **Week 3: one useful write-up.** "What 5 real LLM workloads would cost on 18 models" using anonymised reports. Post to dev.to and X. Target 15 users.
5. **Week 3-4: cold DMs.** Message 30 founders who publicly complained about an API bill with their own numbers pre-filled in a share link. Target 10 users.
6. **Product Hunt** only once the lead form and email report work; a half-finished launch burns the one shot.

## One channel only Meterline can use

Meterline runs a routing gateway, so it has **real, anonymised routing data**: which requests actually went to a small model and what quality complaints followed. Publish a quarterly "State of LLM spend" benchmark from that data and embed this calculator in it, and show customers on the gateway a one-click "apply these savings" button. A competitor with no traffic cannot make claims backed by real routing outcomes.

## What good week-1 numbers look like

- 300-500 visits and 100 completed reports (a visit-to-report rate of 20-30%)
- 15 saved reports with an email (15% of reports)
- 3-5 reports with more than $1,000/month in savings
- 1-2 calls booked, and at least 10 reports opened by someone other than their creator (the share loop working)
- Fewer than 20% of intake attempts falling back to the manual form

Below 30 reports in week 1 means the distribution is wrong, not the product; change channel before changing features.
