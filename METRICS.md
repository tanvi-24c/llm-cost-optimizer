# Metrics

## North Star: qualified reports per month

A **qualified report** is a completed report with more than $1,000/month in estimated savings from someone who left a business email. This tool is used a few times a year per person, so daily active users would reward the wrong thing. Qualified reports count the one outcome that matters: a team with a big inefficient workload that Meterline can actually call. It is also the earliest measurable step before a paying customer.

## Three input metrics

1. **Visit-to-report rate** (visitors who press Calculate and see results). Measures whether the form and plain-English intake remove the hardest step, token counting.
2. **Email capture rate on high-savings reports.** Among reports showing over $1,000/month in savings, the share where the visitor saves the report. This tests whether the results are credible enough to trust with an email.
3. **Share rate**: reports whose link is opened by someone other than the creator, per 100 reports. This is the growth loop; below about 5 external opens per 100 reports it is not working.

## What I would instrument first

Add a small event log (a database table, no heavy analytics tool) with: page view, intake started, intake succeeded or fell back (and why), report generated (with savings band, not exact figures), report opened with a referrer flag, email saved, call booked. Everything is stored without email or company in the event rows so it can be analysed safely. Intake fallback rate and cost per intake call come with it, because they decide whether the AI feature is worth its spend.

## What number would make me change direction

- **After the first 500 reports, if fewer than 5% of high-savings reports leave an email**, the results are not trusted; I would stop adding features and fix credibility (benchmark-backed model tiers, clearer assumptions).
- **If external opens stay below 5 per 100 reports**, I would stop investing in the share page and rely on direct outreach.
- **If more than 30% of intake attempts fall back or are corrected heavily by the user**, I would improve the prompt or drop the feature and keep the manual form.
- **If qualified reports are under 2% of all reports**, my target user is wrong (traffic is mostly hobbyists), and I would change channels to engineers at funded startups.
