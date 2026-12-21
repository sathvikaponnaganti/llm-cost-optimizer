# Metrics

This tool is used a few times a year, by people who arrive from a link, get an answer and leave. Daily active users would measure the wrong thing, so these metrics follow the lead funnel instead.

## North Star

**Qualified leads per month:** visitors who saved a report showing at least $1,000 a month in savings and left an email.

Why: it is the point where the tool's value (a big, believable saving) meets Meterline's value (a customer worth contacting). It rises only when traffic, trust and the offer all work, and it ties straight to revenue through the funnel in `UNIT_ECONOMICS.md`.

## Three input metrics

1. **Completion rate:** visitors who see a results page, divided by all visitors. Target 40%. It shows whether the intake is easy and whether the first screen earns trust.
2. **Email rate:** emails left, divided by completed reports. Target 10%. It shows whether the report is worth saving.
3. **Viral rate:** new visitors who arrive from a shared report link, per saved report. Target 0.3. It shows whether the share page and preview image work as a growth loop.

## What I would instrument first

Count these events in one table, with no personal data in the event itself:

- a visit, with the referrer and whether it landed on a shared report page
- the plain-English box used, and whether it succeeded or fell back to the manual form
- Calculate pressed, with the savings band
- report saved
- email submitted, with the savings band
- call requested
- the daily AI cap being hit, and email delivery failures

The first dashboard is just the funnel: visits, completed reports, saved reports, emails, qualified leads.

## What number would make me change direction

- **Completion below 25% after 500 visitors:** the intake is too hard or too slow. Fix the form and the AI box before any more promotion.
- **Email rate below 3% after 500 completed reports:** the offer is wrong. Test a different reason to leave an email, such as price-drop alerts or a downloadable report.
- **Under 10% of emails qualify:** the audience is too small a spender. Move to communities and companies with larger bills.
- **Viral rate below 0.1:** the share page does not travel. Redesign the preview image and the headline on the report.
- **The daily AI cap hit most days:** demand is real. Raise the cap only with actual per-token spend tracking in place.
